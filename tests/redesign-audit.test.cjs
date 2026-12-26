"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const { captureVisual, reviewRedesign } = require("../saas-ui-composer/scripts/visual-audit.js");

// Run captureVisual as a standalone page function, without a browser dependency.
function sample(name, { stacked = false, swap = false, scale = 1, width = 200,
  size = 30, extra = false, offscreen = false, selector = ".sales", color = "#fff" } = {}) {
  function element(left, top, w, h, font = 18) {
    return {
      css: { visibility: "visible", fontSize: font + "px", fontWeight: "500", backgroundColor: color },
      getBoundingClientRect: () => ({ left, top, width: w, height: h, right: left + w, bottom: top + h }),
      contains: () => false,
    };
  }
  const x = swap ? 220 : 0, y = offscreen ? 800 : 0;
  const primary = element(x, y, 80, size, size);
  const sales = element(x, y, width * scale, 100 * scale);
  sales.contains = n => n === primary;
  const index = element(stacked || swap ? 0 : width * scale + 20, y + (stacked ? 120 : 0), 200 * scale, 100 * scale);
  const nodes = { [selector]: sales, ".index": index, ".primary": primary,
    ".peer": element(0, 0, 70, 20, 20), ".more": element(0, 350, 400, 80) };
  const main = { querySelectorAll: s => [nodes[s]], css: { getPropertyValue: () => "#123" } };
  const capture = vm.runInNewContext("(" + captureVisual.toString() + ")", {
    document: { querySelectorAll: () => [main] }, getComputedStyle: el => el.css,
    innerWidth: 1200, innerHeight: 800,
  });
  const sections = swap ? { index: ".index", sales: selector } : { sales: selector, index: ".index" };
  if (extra) sections.shortcuts = ".more";
  return {
    ...capture({ name, sections, primary: ".primary", secondary: ".peer", palette: ["ink"] }),
    records: [{ id: "a" }, { id: "b" }], actions: ["open", "filter"], state: { permission: "read", day: 1 },
  };
}

test("旧版主次薄弱仅作诊断，重构按稳定业务分区验收，保留原始记录与权限", () => {
  const a = sample("之前", { size: 20 });
  const b = sample("之后", { selector: "#revenue", stacked: true });
  b.records.reverse();
  b.actions.reverse();
  const result = reviewRedesign(a, b);
  assert.equal(result.pass, true);
  assert.equal(result.changes.reflow, true);
  assert.match(result.warnings.join(), /之前.*层级/);
  assert(result.manual.length);
  assert.equal(reviewRedesign(a, sample("加宽", { width: 500 }), { level: "L4" }).pass, true);
  assert.match(reviewRedesign(a, sample("弱", { stacked: true, size: 18 })).issues.join(), /层级/);
  assert.match(reviewRedesign(a, sample("屏外", { stacked: true, offscreen: true })).issues.join(), /首屏/);
  assert.match(reviewRedesign(a, sample("重叠", { swap: true, scale: 1.5 })).issues.join(), /重叠/);
});

test("仅调色、换选择器、调整字号、交换顺序、整体缩放或附加快捷区均不算深度改版", () => {
  const a = sample("原");
  for (const options of [{ color: "#ccc" }, { selector: ".new" }, { size: 38 },
    { swap: true }, { scale: 1.4 }, { extra: true }, { width: 510, extra: true }]) {
    const result = reviewRedesign(a, sample("新", options));
    assert.match(result.issues.join(), /重构/);
  }
  assert(reviewRedesign(a, sample("新", { size: 32 }), { level: "L1" }).pass);
  assert(reviewRedesign(a, sample("新", { color: "#ddd" }), { level: "L2" }).pass);
  assert(!reviewRedesign(a, sample("新"), { level: "L2" }).pass);
});

test("数据、操作、权限、视口、共享状态不可漂移，色板变化须明确放开", () => {
  const a = sample("原"), b = sample("新", { stacked: true });
  for (const delta of [{ actions: ["open"] }, { state: { ...a.state, permission: "admin" } },
    { state: { ...a.state, day: 2 } }, { viewport: [900, 600] }, { records: [{ id: "private-id" }] }]) {
    const result = reviewRedesign(a, { ...b, ...delta }, { preservePalette: false });
    assert(!result.pass);
    assert(!JSON.stringify(result).includes("private-id"));
  }
  const recolored = { ...b, palette: { "--ink": "#222" } };
  assert(!reviewRedesign(a, recolored).pass);
  assert(reviewRedesign(a, recolored, { preservePalette: false }).pass);
  assert.throws(() => reviewRedesign(a, b, { level: "strong" }), /level/);
  assert.throws(() => reviewRedesign(a, { ...b, state: {} }), /permission/);
  assert(!reviewRedesign(a, { ...b, focus: undefined }).pass);
  assert(!reviewRedesign(a, { ...b, layout: { ...b.layout, order: [0, 1] } }).pass);
});

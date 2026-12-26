"use strict";
const assert = require("node:assert/strict");
const test = require("node:test");
const vm = require("node:vm");
const { captureVisual, reviewVisuals } = require("../saas-ui-composer/scripts/visual-audit.js");

// Keep the Node suite independent of browser packages. The launch suite also runs the
// same serialized capture against actual CSS in the four rendered treatments.
function sample(name, { size = 40, secondary = 26, weight = 550, stacked = false, missing = false } = {}) {
  function node(left, top, style = {}) {
    return {
      contains: () => false, matches: () => false, tagName: "DIV", getAttribute: () => null,
      getBoundingClientRect: () => ({ left, top, right: left + 120, bottom: top + 90, width: 120, height: 90 }),
      css: { visibility: "visible", ...style },
    };
  }
  const elements = {
    ".result": [node(0, 0, { backgroundImage: "url(https://example.test/private)" })],
    ".tasks": stacked ? [node(0, 110)] : [node(144, 0)],
    "h2": [node(0, 0, { fontSize: "17px" })],
    ".selected": [node(0, 24, { fontSize: size + "px", fontWeight: String(weight) })],
    ".secondary": missing ? [] : [node(40, 24, { fontSize: secondary + "px", fontWeight: "550" })],
    "button": [node(165, 12)],
  };
  const main = node(0, 0, { colorScheme: "light", getPropertyValue: () => "#243544" });
  main.querySelectorAll = selector => elements[selector] || [];
  const take = vm.runInNewContext("(" + captureVisual.toString() + ")", {
    document: { querySelectorAll: () => [main] }, getComputedStyle: el => el.css,
    innerWidth: 1512, innerHeight: 922,
  });
  const result = take({ name, sections: [".result", ".tasks"], primary: ".selected",
    secondary: ".secondary", title: "h2", actions: "button", palette: ["ink"] });
  return {
    ...JSON.parse(JSON.stringify(result)), records: [{ id: 1, amount: 20 }, { id: 2, amount: 10 }],
    actions: ["inspect", "create"], state: { selected: 1, days: 30 },
  };
}

test("同版式对照允许视觉变更、无序操作与记录，另列需人眼复核的事项", () => {
  const a = sample("原型"), b = sample("精简", { size: 36 });
  b.actions.reverse();
  b.records = [{ amount: 10, id: 2 }, { amount: 20, id: 1 }];
  const report = reviewVisuals([a, b]);
  assert.equal(report.pass, true);
  assert.equal(report.warnings.length, 1);
  assert(report.manual.length);
  assert(!JSON.stringify(a).includes("example.test"));
  assert.throws(() => reviewVisuals([a, a]));
  assert.throws(() => reviewVisuals([a, { ...b, actions: [] }]));
});

test("名称或方案说明无法掩盖实测样式重复，任意两版都要区分", () => {
  const a = sample("一"), b = sample("二", { size: 39 });
  const report = reviewVisuals([a, b, { ...b, name: "三", description: "完全不同" }]);
  assert(!report.pass);
  assert.match(report.issues.join(" "), /三 与 二.*视觉样式相同/);
});

test("主值与辅助值都必须可测量，字重可以区分同字号的读数", () => {
  const a = sample("一");
  for (const invalid of [{ size: 26 }, { size: 24 }, { missing: true }])
    assert(!reviewVisuals([a, sample("二", invalid)]).pass);
  assert(reviewVisuals([a, sample("二", { size: 26, weight: 650 })]).pass);
});

test("改动列关系、业务范围、能力、筛选或色板均会失败，报告中不会抄录数据", () => {
  const a = sample("一"), b = sample("二", { stacked: true, weight: 650 });
  assert.match(reviewVisuals([a, b]).issues.join(" "), /分区布局/);
  for (const change of [
    { viewport: [390, 850] }, { records: [{ name: "不应出现在报告" }] }, { palette: { ink: "#000" } },
    { actions: ["inspect"] }, { state: { days: 7 } }, { controls: [] },
  ]) {
    const report = reviewVisuals([a, { ...sample("二", { size: 36 }), ...change }]);
    assert(!report.pass);
    assert(!JSON.stringify(report).includes("不应出现在报告"));
  }
});

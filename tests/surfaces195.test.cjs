"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), vm = require("node:vm");
const file = require.resolve("../saas-ui-composer/scripts/surfaces.js");
const source = fs.readFileSync(file, "utf8");

test("surface checks can be bundled or loaded twice without a DOM", () => {
  const context = {};
  vm.runInNewContext(source, context);
  const api = context.OrbitSurfaces;
  assert.equal(api.inspect().length, 0);
  vm.runInNewContext(source, context);
  assert.equal(context.OrbitSurfaces, api);
});

const engine = process.env.ORBIT_BROWSER || (process.env.DELIVERY_BROWSER === "1" && (process.env.ENGINE || "chromium"));
if (engine) test("check real content at desktop and phone sizes, preserving host sizing and full-height drawers", async t => {
  const browser = await require("playwright")[engine].launch({
    executablePath: engine === "webkit" ? process.env.WEBKIT_PATH : process.env.CHROMIUM_PATH
  });
  t.after(() => browser.close());
  const page = await browser.newPage({ reducedMotion:"reduce" });
  await page.setContent(`<!doctype html><meta charset=utf-8><style>
    dialog {position:fixed; width:360px; margin:auto; padding:0; height:auto; max-height:90dvh}
    dialog[open] {display:flex; flex-direction:column}
    dialog[data-o-overlay=drawer] {height:100dvh; max-height:100dvh; margin:0 0 0 auto}
    header,footer,[data-o-body] {padding:15px}
    [data-o-body] {flex:1}
    [data-o-row] {background:#eee}
    .roomy span {display:block; padding:12px}
  </style><div data-o-row id="near">starts at edge</div>
    <div data-o-row class="roomy"><span>safe inset</span></div>
    <div data-o-row style="background:transparent">unpainted</div>
    <div data-o-row hidden>not visible</div>
    <div data-o-row id="cut" style="padding:10px;height:10px;overflow:hidden"><div style="height:100px">too tall</div></div>
    <button id="launch">Open</button>
    <dialog id="task"><header>Confirm</header><form data-o-body><p>Proceed?</p><div role="alert"></div></form>
      <footer><button autofocus>Cancel</button></footer></dialog>`);
  await page.addScriptTag({ path:file });
  await page.addScriptTag({ path:file });
  assert.deepEqual(await page.evaluate(() => OrbitSurfaces.inspect().map(i => [i.code, i.target])), [
    ["row-edge","#near"], ["clipped","#cut"]
  ]);
  for (const [width,height] of [[1440,960],[390,844],[680,365]]) {
    await page.setViewportSize({width,height});
    const data = await page.evaluate(() => {
      const d = document.querySelector("dialog"), body = d.querySelector("form");
      document.querySelector("#launch").focus();
      delete d.dataset.oOverlay;
      d.showModal();
      const original = d.offsetHeight;
      d.dataset.oSurface = "host";
      d.dataset.oOverlay = "dialog";
      const host = d.offsetHeight, before = OrbitSurfaces.inspect();
      delete d.dataset.oSurface;
      const compact = d.offsetHeight, after = OrbitSurfaces.inspect();
      d.dataset.oOverlay = "drawer";
      const drawer = d.offsetHeight, drawerIssues = OrbitSurfaces.inspect();
      d.dataset.oOverlay = "dialog";
      const list = document.createElement("div");
      list.innerHTML = "<p><input></p>".repeat(60);
      body.append(list);
      body.scrollTop = body.scrollHeight;
      const button = d.querySelector("button").getBoundingClientRect();
      const end = list.lastElementChild.getBoundingClientRect();
      const scrolled = body.scrollTop > 0 && end.bottom <= button.top && button.bottom <= innerHeight;
      const longIssues = OrbitSurfaces.inspect();
      list.remove();
      d.close();
      return {original, host, before, compact, after, drawer, drawerIssues, scrolled, longIssues,
        restored: document.activeElement.id, copies:document.querySelectorAll("style[data-o-surfaces]").length};
    });
    assert.equal(data.copies, 1);
    assert.equal(data.host, data.original);
    assert.equal(data.before[0]?.code, "content-gap");
    assert.ok(data.compact < data.original);
    assert.deepEqual(data.after, []);
    assert.equal(data.drawer, height);
    assert.deepEqual(data.drawerIssues, []);
    assert.equal(data.scrolled, true);
    assert.deepEqual(data.longIssues, []);
    assert.equal(data.restored, "launch");
  }
});

"use strict";
const assert = require("node:assert/strict");
const audit = require("../saas-ui-composer/scripts/geometry-audit.js");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");
const url = pathToFileURL(
  resolve(__dirname, "../saas-ui-composer/assets/medical.html"),
).href;
async function projections(p) {
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(3900);
  const count = (s) => p.locator(s).count();
  const click = (s) => p.locator(s).first().click();
  const wait = (s) => p.locator(s).first().waitFor();
  const action = (k) => click(`[data-ward-act="${k}"]`);
  const view = (k) => click(`[data-ward-view="${k}"]`);
  const place = (k) => click(`[data-place="${k}"]`);
  await p.goto(url + "#beds");
  await wait(".wc-towers");
  assert.deepEqual(
    await Promise.all([".wc-house", ".wc-floor", ".wc-tile"].map(count)),
    [3, 12, 24],
  );
  assert.deepEqual(await p.locator(".wb-counts strong").allTextContents(), [
    "441",
    "69",
    "36",
    "24",
    "6",
  ]);
  await place("tower-1");
  assert.equal(await count(".wc-tile"), 8);
  await place("floor-1-5");
  assert.equal(await count(".wc-minirooms"), 2);
  await place("zone-W05");
  await click('[data-ward-status="已预留"]');
  assert.equal(await count("[data-bed]:enabled"), 2);
  await click("[data-bed]:enabled");
  const selected = await p.getAttribute(".wb-side", "data-detail");
  for (const m of ["cards", "time", "map"]) {
    await view(m);
    assert.equal(
      await p.getAttribute("[data-bed][aria-pressed=true]", "data-bed"),
      selected,
    );
    assert.equal(await p.getAttribute(".wb-side", "data-detail"), selected);
  }
  await click('[data-ward-status="可分配"]');
  assert.equal(await count(".wb-side"), 0);
  await action("clear");
  await place("all");
  await view("cards");
  assert.equal(await count("[data-bed]"), 24);
  await click("[data-wc-option=compact]");
  assert.equal(await count("[data-bed]"), 48);
  await click(".wb-board [data-page-step=next]");
  await click("[data-fold=W03]");
  assert.equal(await count("[data-bed]"), 24);
  await click("[data-bed]");
  await action("return");
  assert.equal(await count("[data-fold=W03][aria-expanded=false]"), 1);
  await p.fill("#bed-search", "303-02");
  assert.equal(await count("[data-bed]"), 3);
  await click('[data-bed="W09-303-02"]');
  assert.match(await p.innerText(".wb-side"), /2 号楼/);
  await action("return");
  assert.equal(await p.inputValue("#bed-search"), "303-02");
  await action("clear");
  await view("time");
  assert.equal(await count("[data-expand]"), 24);
  await click("[data-wc-option=next]");
  assert.equal(await count(".wc-aggregate:first-of-type .wc-heat i"), 24);
  await click("[data-wc-option=three]");
  assert.equal(await count(".wc-aggregate:first-of-type .wc-heat i"), 12);
  await click("[data-expand=W01]");
  assert.equal(await count(".wc-open [data-bed]"), 24);
  await click('.wc-open [data-bed="301-01"]');
  await action("return");
  assert.equal(await count("[data-expand=W01][aria-expanded=true]"), 1);
  await action("picker");
  await p.fill("#wc-query", "呼吸一");
  assert.equal(await count("#wc-locations button"), 1);
  await p.keyboard.press("Escape");
  assert.equal(await count("[data-ward-act=picker]:focus"), 1);
  await action("picker");
  await p.fill("#wc-query", "W05");
  await click("#wc-locations button");
  assert.match(await p.innerText(".wc-path"), /呼吸一/);
  for (const [role, selector] of [
    ["nurse", ".wb-plan"],
    ["desk", ".wb-directory"],
    ["coord", ".wc-towers"],
  ]) {
    await click("#top [data-action=settings]");
    await p.selectOption("#wc-role", role);
    if (role === "nurse") {
      await p.selectOption("#wc-home", "W05");
      const check = await p.evaluate(audit, {
        workspace: "#workspace",
        main: "#content",
        minInset: 12,
        minGap: 8,
        requiredControls: ["#wc-home", "#wc-role"],
      });
      assert.deepEqual(check.controlIssues, []);
    }
    await action("role");
    await wait(selector);
    if (role === "nurse") assert.match(await p.innerText(".wc-path"), /呼吸一/);
    if (role === "desk")
      assert.equal(
        await count('[data-ward-status="可分配"][aria-pressed=true]'),
        1,
      );
  }
  assert.deepEqual(errors, []);
}
(async () => {
  const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
  const b = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    for (const width of [1440, 390]) {
      const p = await b.newPage({
        viewport: { width, height: 940 },
        reducedMotion: "reduce",
      });
      await projections(p);
      console.log(
        engine.name(),
        width,
        "分层、同名资源、密度、视图返回、岗位入口通过",
      );
      await p.close();
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

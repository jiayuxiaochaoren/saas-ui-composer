"use strict";
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");
const { chromium, webkit } = require("playwright");
const audit = require("../saas-ui-composer/scripts/geometry-audit.js");
const url = pathToFileURL(
  resolve(__dirname, "../saas-ui-composer/assets/medical.html"),
).href;
async function exercise(browser, width) {
  const ctx = await browser.newContext({
    viewport: { width, height: 930 },
    reducedMotion: "reduce",
  });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(3900);
  const click = (s) => p.locator(s).first().click();
  const show = (s) => p.locator(s).first().waitFor();
  const text = (s) => p.locator(s).first().innerText();
  const act = (k) => click(`[data-ward-act="${k}"]`);
  const view = async (mode) => {
    await click(`[data-ward-view="${mode}"]`);
    await show(
      { map: ".wb-plan", cards: ".wb-directory", time: ".wb-time" }[mode],
    );
  };
  const same = async (b) => {
    assert.equal(
      await p.getAttribute("[data-bed][aria-pressed=true]", "data-bed"),
      b,
    );
    assert.equal(await p.getAttribute(".wb-side", "data-detail"), b);
  };
  const counts = async (numbers) =>
    assert.deepEqual(
      (await p.locator(".wb-counts strong").allInnerTexts()).map(Number),
      numbers,
    );
  await p.goto(url);
  await show("[data-view=hospital]");
  assert.equal(await p.locator(".hp-beds a").count(), 24);
  await click(".hp-beds a[href='#beds?bed=303-02']");
  await show(".wb-side");
  await same("303-02");
  await counts([15, 4, 2, 2, 1]);
  await click('[data-ward-status="可分配"]');
  await click('[data-applicant="ZY061821"]');
  for (const mode of ["cards", "time", "map"]) {
    await view(mode);
    await same("303-02");
    assert.equal(await p.locator("[data-bed]:enabled").count(), 4);
    assert.match(await text(".wb-actions"), /周＊宜/);
  }
  await act("reserve");
  await counts([15, 3, 3, 2, 1]);
  await same("303-02");
  await view("time");
  await act("undo");
  await counts([15, 4, 2, 2, 1]);
  await click('[data-bed="302-02"]');
  assert.equal(await p.locator("[data-ward-act=reserve]").count(), 0);
  await act("clean");
  await counts([15, 5, 2, 1, 1]);
  await view("cards");
  await p.fill("#bed-search", "无匹配");
  await show(".wb-board .empty");
  assert.equal(await p.locator("[data-applicant]").count(), 0);
  await p.fill("#bed-search", "301-01");
  await click('[data-bed="301-01"]');
  await same("301-01");
  await click(".wb-person + .wb-actions a");
  await show(".wb-transfer");
  await click('[data-bed="301-03"]');
  await act("transfer");
  await counts([15, 4, 2, 2, 1]);
  await same("301-03");
  assert.match(await text(".wb-person"), /13:20/);
  await click(".wb-side .more");
  await show("#ad-current[data-ad-stay=ZY061801]");
  await click('[data-ad-act="discharge"]');
  await click('[data-ad-confirm="discharge"]');
  await click('.ad-actions a[href^="#billing"]');
  await show(".svc-bill");
  assert.match(await text(".svc-bill"), /沈＊青/);
  await p.goto(url + "#admissions");
  await click("[data-ad-new]");
  const result = await p.evaluate(audit, {
    workspace: "#workspace",
    main: "#content",
    minInset: 12,
    minGap: 8,
    requiredControls: ["sex", "doctor", "source"].map(
      (k) => '#ad-form select[name="' + k + '"]',
    ),
  });
  assert.deepEqual(result.controlIssues, []);
  await p.fill("#ad-form [name=name]", "易小安");
  await p.fill("#ad-form [name=age]", "36");
  await p.selectOption("#ad-form [name=sex]", "女");
  await click("#ad-form [type=submit]");
  await click('.ad-actions a[href^="#beds"]');
  await show(".wb-directory");
  await click('[data-bed="303-02"]');
  assert.match(await text(".wb-actions"), /易小安/);
  await act("reserve");
  await act("admit");
  await show(".wb-person");
  assert.match(await text(".wb-person"), /易小安/);
  const bed = await p.getAttribute(".wb-side", "data-detail");
  for (const theme of ["violet", "glass", "teal"]) {
    await click("#top [data-action=settings]");
    await click(`[data-theme="${theme}"]`);
    await p.keyboard.press("Escape");
    await same(bed);
  }
  await p.keyboard.press("Control+k");
  await p.fill("#lookup", "易小安");
  await click('.matches [href^="#admissions"]');
  await show("#ad-current[data-ad-stay=ZY061823]");
  await click("#top [data-action=settings]");
  await click("dialog [data-action=reset]");
  await click("dialog [data-action=confirm-reset]");
  await show("[data-view=hospital]");
  await click(".hp-resource .more");
  await show(".wb-plan");
  await counts([15, 4, 2, 2, 1]);
  await p.focus("[data-ward-view=cards]");
  await p.keyboard.press("Enter");
  await show(".wb-directory");
  assert.deepEqual(errors, []);
  await ctx.close();
}
(async () => {
  const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
  const b = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    for (const w of [1440, 390]) {
      await exercise(b, w);
      console.log(
        engine.name(),
        w,
        "bed projections, admission, turnover, statement and reset passed",
      );
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

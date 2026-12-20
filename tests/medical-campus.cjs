// Exercise the public UI, including patient and bed links, in one local session.
"use strict";
const assert = require("node:assert/strict");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");
const url = pathToFileURL(
  process.argv[2] ||
    resolve(__dirname, "../saas-ui-composer/assets/medical.html"),
).href;

async function exercise(page) {
  const errors = [];
  page.setDefaultTimeout(4500);
  page.on("pageerror", (error) => errors.push(error.message));
  const click = (s) => page.locator(s).click();
  const show = (s) => page.locator(s).waitFor();
  const text = (s) => page.locator(s).innerText();
  const numbers = async (s) =>
    (await page.locator(s).allTextContents()).map(Number);
  const act = (key) => click(`[data-ward-act="${key}"]`);
  const showBed = (id) => show(`.wb-side[data-detail="${id}"]`);
  const openBed = async (zone, bed) => {
    await act("picker");
    await page.fill("#wc-query", zone);
    await click(`#wc-locations [data-place=zone-${zone}]`);
    await click(`[data-bed="${bed}"]`);
    await showBed(bed);
  };
  const hospital = async (occupied, free, cleaning, waiting = 9) => {
    await page.goto(url + "#hospital");
    await show("#hp-zone");
    assert.equal(
      Number(await text(".hp-metrics [href^='#beds'] .value")),
      occupied,
    );
    assert.match(
      await text(".hp-metrics [href^='#beds']"),
      new RegExp("可分配 " + free + " 张床"),
    );
    assert.deepEqual((await numbers(".hp-tasks a b")).slice(0, 3), [
      waiting,
      36,
      cleaning,
    ]);
  };
  const live = async (occupied, free, cleaning) => {
    await page.goto(url + "#reports?view=live");
    await show(".mr-legend");
    assert.deepEqual(await numbers(".mr-legend b"), [
      occupied,
      free,
      36,
      cleaning,
      6,
    ]);
    assert.deepEqual(await numbers(".mr-tiles .value"), [
      Number(((occupied * 100) / 570).toFixed(1)),
      free,
      36,
      cleaning,
    ]);
  };
  await hospital(441, 69, 24);
  await click(".hp-tasks [href^='#admissions']");
  await click("[data-ad-new]");
  await page.fill("#ad-form [name=name]", "夏小宁");
  await page.fill("#ad-form [name=age]", "35");
  await page.selectOption("#ad-form [name=sex]", "女");
  await page.selectOption("#ad-form [name=zone]", "W13");
  await click("#ad-form [type=submit]");
  const record = '#ad-current[data-ad-stay="ZY061823"]';
  await show(record);
  assert.match(await text(".ad-place"), /胸外一病区/);
  assert.equal(await text(".ad-place strong"), "0张");
  assert.match(await text(".ad-place"), /查找其他病区/);
  await hospital(441, 69, 24, 10);
  await page.goBack();
  await show(record);
  assert.match(await text(".ad-title"), /夏小宁/);

  // W13 is full. W14 has one available bed under the same receiving team.
  const first = "W14-509-02",
    next = "W23-602-03";
  await click(".ad-place");
  await openBed("W14", first);
  assert.match(await text(".wb-person"), /夏小宁/);
  await act("reserve");
  assert.deepEqual(await numbers(".wb-counts strong"), [21, 0, 2, 1, 0]);
  await act("undo");
  assert.deepEqual(await numbers(".wb-counts strong"), [21, 1, 1, 1, 0]);
  await show('[data-applicant="ZY061823"][aria-pressed=true]');
  await act("reserve");
  await act("admit");
  await click(".wb-side .more");
  await show(record);
  assert.match(await text(".ad-place"), /胸外二病区/);
  assert.match(await text(".ad-record"), /撤销预留/);
  assert.equal(await text(".ad-title .tag"), "在院");

  // Cancelling the transfer must leave both locations unchanged.
  await click(".ad-actions a");
  await openBed("W23", next);
  assert.match(await text(".wb-person"), /胸外二病区.*509-02/);
  assert.match(await text(".wb-person"), /康复一病区.*602-03/);
  await click(".wb-transfer a");
  await show(record);
  assert.equal(
    await page.getAttribute(".ad-place", "href"),
    "#beds?bed=" + first,
  );
  await click(".ad-actions a");
  await openBed("W23", next);
  await act("transfer");
  assert.deepEqual(await numbers(".wb-counts strong"), [20, 1, 2, 1, 0]);
  await click(".wb-side .more");
  await show(record);
  assert.equal(
    await page.getAttribute(".ad-place", "href"),
    "#beds?bed=" + next,
  );
  assert.match(await text(".ad-place"), /康复一病区/);
  assert.match(await text(".ad-facts"), /胸外科/);
  assert.match(
    await text(".ad-record li:first-child"),
    /转床[\s\S]*509-02[\s\S]*602-03/,
  );

  // The source bed becomes available only after cleaning is confirmed.
  await live(442, 67, 25);
  assert.match(
    await page.getAttribute('.mr-place[href="#beds?zone=W14"]', "aria-label"),
    /待清洁 2 张/,
  );
  await hospital(442, 67, 25);
  await page.selectOption("#hp-zone", "W14");
  assert.deepEqual(await numbers(".hp-keys b"), [21, 0, 1, 2, 0]);
  await click(`.hp-beds a[href="#beds?bed=${first}"]`);
  await showBed(first);
  assert.equal(await text(".wb-chip"), "待清洁");
  assert.equal(await page.locator("[data-ward-act=reserve]").count(), 0);
  await act("clean");
  await live(442, 68, 24);
  await hospital(442, 68, 24);
  await page.selectOption("#hp-zone", "W23");
  assert.deepEqual(await numbers(".hp-keys b"), [20, 1, 2, 1, 0]);
  await click(`.hp-beds a[href="#beds?bed=${next}"]`);
  await showBed(next);
  assert.match(await text(".wb-person"), /夏小宁/);
  await page.goto(url + "#activity?view=wards");
  await show(".ward-log:first-child");
  assert.match(await text(".ward-log:first-child"), /清洁确认/);
  await page.fill("#query", "ZY061823");
  await page.selectOption("#event-type", "转床");
  assert.equal(await page.locator(".ward-log").count(), 1);
  assert.match(
    (await text(".ward-log")).replaceAll("\n", " "),
    /胸外二病区.*509-02.*康复一病区.*602-03/,
  );
  await click(".ward-log");
  await show(record);
  assert.deepEqual(errors, []);
}

(async () => {
  const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
  const b = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const page = await b.newPage({
      viewport: { width: 1440, height: 960 },
      reducedMotion: "reduce",
    });
    await exercise(page);
    console.log(
      engine.name(),
      "满床申请、预留撤销、跨楼转床与全院实况联动通过",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

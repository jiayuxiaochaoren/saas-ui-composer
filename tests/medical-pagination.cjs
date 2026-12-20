"use strict";
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");
const { chromium, webkit } = require("playwright");
const url = pathToFileURL(resolve(__dirname, "../saas-ui-composer/assets/medical.html")).href;

async function check(browser, width) {
  const p = await browser.newPage({ viewport: { width, height: 940 }, reducedMotion: "reduce" });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(3500);
  const go = async (route) => {
    await p.goto(url + "#" + route);
    await p.locator("#main[data-view=" + route.split("?")[0] + "]").waitFor();
  };
  const main = p.locator("#main .orbit-pager");
  const next = main.locator("[data-page-step=next]");
  const size = main.locator("[data-page-size]");
  const current = main.locator("[aria-current=page]");
  const fits = async () => assert(await p.evaluate(() =>
    document.documentElement.scrollWidth <= innerWidth &&
    [...document.querySelectorAll(".orbit-pager,.op-bar,.op-pages")].every(
      (el) => el.scrollWidth <= el.clientWidth + 1,
    )
  ), width + " " + p.url());
  for (const route of ["appointments", "patients", "activity"]) {
    await go(route);
    const rows = p.locator(".directory tbody tr,.directory .file-row");
    assert.equal(await rows.count(), 10);
    const first = await rows.first().innerText();
    await next.click();
    assert.notEqual(await rows.first().innerText(), first);
    assert.equal(await current.innerText(), "2");
    await p.fill("#query", "zzzz");
    assert.equal(await main.count(), 0);
    await p.fill("#query", "");
    assert.equal(await current.innerText(), "1");
    await fits();
  }

  await go("billing?view=ledger");
  const title = p.locator(".svc-inventory .headline");
  const total = await title.innerText();
  const entries = p.locator(".svc-journal tbody tr");
  assert.equal(await entries.count(), 10);
  await next.click();
  assert.equal(await title.innerText(), total);
  await size.selectOption("20");
  assert.equal(await entries.count(), 20);
  assert.equal(await current.innerText(), "1");
  await next.press("Enter");
  assert(await next.isDisabled());
  assert(await current.evaluate((el) => el === document.activeElement));
  const last = await entries.first().innerText();
  await entries.first().locator("a").click();
  await p.waitForSelector("#svc-detail");
  await p.goBack();
  await entries.first().waitFor();
  assert.equal(await entries.first().innerText(), last);
  await p.click('[data-svc="tab"][data-key="退款"]');
  assert.equal(await main.count(), 0);
  await fits();

  for (const [route, tab] of [["admissions", ""], ["billing", "在院记账"], ["pharmacy", "已完成"]]) {
    await go(route);
    if (tab) await p.click('[data-svc="tab"][data-key="' + tab + '"]');
    const rows = p.locator(".ad-rows [data-ad-row],.svc-rows .svc-choice");
    assert.equal(await rows.count(), 12, route);
    await next.click();
    const id = await rows.first().getAttribute(tab ? "data-key" : "data-ad-row");
    assert.equal(await rows.first().getAttribute("aria-pressed"), "true");
    await size.selectOption("24");
    assert.equal(await current.innerText(), "1");
    assert.equal(await rows.nth(12).getAttribute("aria-pressed"), "true");
    if (tab) {
      assert((await p.innerText("#svc-detail .svc-pair")).includes(id));
      await p.fill("#svc-query", "zzzz");
      assert.equal(await main.count(), 0);
    } else {
      assert.equal(await p.getAttribute("#ad-current", "data-ad-stay"), id);
    }
    await fits();
  }

  await go("beds?view=cards");
  await next.click();
  await size.selectOption("48");
  const beds = p.locator(".wb-board [data-bed]");
  assert.equal(await beds.count(), 48);
  await next.click();
  const bed = await beds.first().getAttribute("data-bed");
  await beds.first().click();
  await p.click('[data-ward-act="return"]');
  assert.equal(await size.inputValue(), "48");
  assert.equal(await beds.first().getAttribute("data-bed"), bed);
  await fits();

  await go("reports");
  const ranking = p.locator("button.mr-row");
  const top = await ranking.first().innerText();
  assert.equal(await ranking.count(), 5);
  await next.click();
  assert.notEqual(await ranking.first().innerText(), top);
  await p.keyboard.press("Control+k");
  await p.fill("#lookup", "ZY");
  const search = p.locator("dialog .orbit-pager");
  await search.locator("[data-page-step=next]").click();
  assert.equal(await search.locator("[aria-current=page]").innerText(), "2");
  await p.keyboard.press("Escape");
  assert.equal(await current.innerText(), "2");
  await next.click();
  assert.equal(await current.innerText(), "3");
  await fits();
  assert.deepEqual(errors, []);
  await p.close();
  console.log(browser.browserType().name(), width, "医疗分页、选中联动、返回和键盘操作通过");
}

(async () => {
  const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
  const b = await engine.launch(engine === chromium ? { executablePath: process.env.CHROMIUM } : {});
  try {
    for (const width of [1440, 320, 390, 2560]) await check(b, width);
  } finally {
    await b.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

// Test the actual offline workspace in fresh browser contexts, including touch navigation.
"use strict";
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");
const url = pathToFileURL(resolve(__dirname, "../saas-ui-composer/assets/crm.html")).href + "?preview=1#";
const engine = process.env.ENGINE || "chromium";

// Measure painted text, since the cell boxes align even when one value is left-aligned.
async function moneyAxes(p) {
  const bands = await p.locator(".cp-contract-list tr").evaluateAll(rows =>
    rows.map(row => Array.from(row.querySelectorAll(".cp-money"), cell => {
      const range = document.createRange();
      range.selectNodeContents(cell);
      return range.getBoundingClientRect().right;
    })));
  assert.equal(bands[0].length, 3);
  for (const axis of bands) {
    assert.equal(axis.length, 3);
    assert(axis.every((x, i) => x > 0 && Math.abs(x - bands[0][i]) <= 1),
      "金额未对齐 " + JSON.stringify([bands[0], axis]));
  }
  return bands[0];
}

async function exercise(browser, width) {
  const touch = width < 800, errors = [];
  const p = await browser.newPage({
    viewport: { width, height: touch ? 844 : 1200 }, hasTouch: touch, isMobile: touch, reducedMotion: "reduce",
  });
  p.setDefaultTimeout(4000);
  p.on("pageerror", e => errors.push(e.message));
  const open = async key => {
    await p.goto(url + key);
    await p.waitForFunction(name => document.body.dataset.page === name, key);
  };
  const activate = el => touch ? el.tap() : el.click();
  const pager = p.locator("#main .orbit-pager");
  const prev = pager.locator('[aria-label="上一页"]');
  const next = pager.locator('[aria-label="下一页"]');
  const size = pager.locator("select[data-page-size]");
  async function checkPage(n) {
    assert.equal(await pager.locator('[aria-current="page"]').getAttribute("data-page-to"), String(n), p.url());
    assert.equal(await prev.isDisabled(), n === 1);
    assert(await pager.evaluate(el => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.left >= -1 && r.right <= innerWidth + 1 &&
        el.scrollWidth <= el.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1;
    }), p.url() + " " + width + " pager overflow");
  }
  try {
    await open("contracts");
    const rows = p.locator(".cp-contract-list .cp-company");
    const ids = () => rows.evaluateAll(nodes => nodes.map(el => el.dataset.id));
    const contracts = await p.evaluate(() => C.db.contracts.slice().sort((a,b) => b.signed.localeCompare(a.signed)).map(c => c.id));
    const totals = await p.locator(".cp-stats").innerText();
    await checkPage(1);
    assert.deepEqual(await ids(), contracts.slice(0, 10));
    const axes = !touch && await moneyAxes(p);
    if (touch) await activate(next);
    else await next.press("Enter");
    await checkPage(2);
    assert.deepEqual(await ids(), contracts.slice(10, 20));
    assert.equal(await p.locator(".cp-stats").innerText(), totals);
    await activate(rows.first());
    assert((await p.locator("#dialog[open]").innerText()).includes(contracts[10]));
    await activate(p.locator("#dialog header [data-act=close]"));
    await checkPage(2);
    if (touch) {
      await activate(next);
      await activate(next);
    } else {
      const [download] = await Promise.all([p.waitForEvent("download"), p.click("[data-act=cp-export]")]);
      const csv = readFileSync(await download.path(), "utf8").split("\r\n");
      assert.deepEqual(csv.slice(1).map(line => line.split('"')[1]), contracts);
      await activate(pager.locator('button[data-page-to="4"]:visible').first());
    }
    await checkPage(4);
    assert.deepEqual(await ids(), contracts.slice(30));
    if (!touch) {
      const last = await moneyAxes(p);
      assert(last.every((x, i) => Math.abs(x - axes[i]) <= 1), "翻页后金额列偏移");
    }
    assert(await next.isDisabled());
    await p.fill("#cp-query", contracts[0]);
    assert.deepEqual(await ids(), [contracts[0]]);
    await p.fill("#cp-query", "没有这份合同");
    assert.equal(await rows.count(), 0);
    assert.equal(await pager.locator("button:enabled").count(), 0);
    await p.fill("#cp-query", "");
    await checkPage(1);
    await size.selectOption("20");
    assert.deepEqual(await ids(), contracts.slice(0, 20));
    await activate(next);
    assert.deepEqual(await ids(), contracts.slice(20));
    await activate(p.locator("[data-act=cp-filter][data-id=overdue]"));
    assert.deepEqual(await ids(), await p.evaluate(() =>
      C.db.contracts.filter(c => c.due < C.db.today && C.remaining(c) > 0).map(c => c.id)));

    await open("customers");
    const queue = p.locator(".ac-rows [data-act=ac-pick]");
    const selected = p.locator(".ac-rows [aria-pressed=true]");
    const customer = await p.evaluate(() => C.db.customers[8].id);
    await checkPage(1);
    assert.equal(await queue.count(), 8);
    await activate(queue.last());
    await activate(p.locator("#ac-step-1"));
    assert.equal(await p.locator(".ac-case:visible").getAttribute("data-customer"), customer);
    if (touch) await activate(p.locator("[data-act=ac-back]"));
    await checkPage(2);
    assert.equal(await selected.getAttribute("data-id"), customer);
    await activate(prev);
    await activate(next);
    await checkPage(2);
    assert.equal(await queue.first().getAttribute("data-id"), customer);
    if (!touch) assert.equal(await p.locator(".ac-case").getAttribute("data-customer"), customer);
    await size.selectOption("16");
    await checkPage(1);
    assert.equal(await selected.getAttribute("data-id"), customer);
    await size.selectOption("8");
    await checkPage(2);
    assert.equal(await selected.getAttribute("data-id"), customer);
    await p.selectOption("#ac-level", "A");
    await checkPage(1);
    assert.deepEqual(await queue.evaluateAll(nodes => nodes.map(el => el.dataset.id)),
      await p.evaluate(() => C.db.customers.filter(c => c.level === "A").slice(0, 8).map(c => c.id)));
    await activate(next);
    await p.selectOption("#crm-scope", "林悦");
    assert.deepEqual(await queue.evaluateAll(nodes => nodes.map(el => el.dataset.id)),
      await p.evaluate(() => C.db.customers.filter(c => c.owner === "林悦").map(c => c.id)));
    await p.selectOption("#crm-scope", "");

    for (const [page, selector, toggle] of [
      ["leads", "[data-lead]"], ["contacts", "[data-contact]"],
      ["pipeline", ".cp-deal-list tbody tr", "#cp-view-list"],
      ["payments", ".cp-receipt-list tbody tr", "#cp-cash-view-ledger"],
      ["log", "#main tbody tr"],
    ]) {
      await open(page);
      if (toggle) await activate(p.locator(toggle));
      await checkPage(1);
      const first = p.locator(selector).first();
      const initial = await first.innerText();
      if (page === "leads") {
        await activate(p.locator("#ac-all"));
        assert(await p.locator(".ac-lead-check:checked").count() > 0);
      }
      await activate(next);
      await checkPage(2);
      assert.notEqual(await first.innerText(), initial, page);
      if (page === "leads") assert.equal(await p.locator(".ac-lead-check:checked").count(), 0);
      await activate(prev);
      assert.equal(await first.innerText(), initial, page);
    }
    assert.deepEqual(errors, []);
    console.log(engine, width, "CRM pagination passed");
  } finally { await p.close(); }
}

(async () => {
  const browser = await require("playwright")[engine].launch({ executablePath: process.env[engine.toUpperCase()] });
  try { for (const width of [2560, 1440, 390, 320]) await exercise(browser, width); }
  finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });

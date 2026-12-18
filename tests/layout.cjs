// Run against the shipped offline app. Compare only the edges declared by each task.
"use strict";
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const { chromium, webkit } = require("playwright");
const audit = require("../saas-ui-composer/scripts/geometry-audit.js");
const url =
  pathToFileURL(path.resolve(__dirname, "../saas-ui-composer/assets/orbit.html")).href +
  "?theme=production";
const relations = {
  customer: {
    source: '.rn-ticket[aria-current="true"]',
    sourceKey: "data-ticket",
    detail: ".rn-profile",
    detailKey: "data-customer",
  },
};
const pair = (...selectors) => ({ selectors, edges: ["top", "bottom"] });
const narrow = { account: pair(".rn-usage", ".rn-payments") };
const compact = {
  decision: pair(".rn-entry", ".rn-usage"),
  evidence: pair(".rn-history", ".rn-payments"),
};
const wide = {
  summary: pair(".rn-profile", ".rn-batch"),
  decision: pair(".rn-entry", ".rn-usage", ".rn-month"),
  evidence: pair(".rn-history", ".rn-payments", ".rn-agenda"),
};
async function run() {
  const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const page = await browser.newPage({
      viewport: { width: 2542, height: 1277 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(4000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const el = (selector) => page.locator(selector);
    const text = (selector) => el(selector).innerText();
    const resize = async (width) => {
      await page.setViewportSize({ width, height: width < 760 ? 844 : 1200 });
      await page.evaluate(
        () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
      );
    };
    const measure = (bands) =>
      page.evaluate(audit, {
        scope: ".rn-grid",
        main: "#content",
        workspace: "#workspace",
        bands,
        relations,
      });
    let largestSpread = 0;
    const current = async (bands) => {
      const result = await measure(bands);
      assert.deepEqual(result.layoutIssues, []);
      assert.equal(result.pageOverflow, 0);
      assert.equal(result.relations.customer, true);
      for (const band of Object.values(result.bands))
        largestSpread = Math.max(largestSpread, ...Object.values(band));
      const name = await text(relations.customer.source + " .rn-id > span");
      assert.ok(
        (await text("#rn-customer")).includes(name) && (await text(".rn-pay-label")).includes(name),
      );
      return name;
    };

    await page.goto(url + "#renewal");
    await page.evaluate(() => document.fonts.ready);
    assert.match(await text(".rn-queue-head"), /选择客户查看详情/);
    assert.ok(await el(".rn-current-title").isVisible());
    assert.ok(await el(".rn-ticket .rn-cue").first().isVisible());
    assert.equal(await el(".rn-ticket").first().getAttribute("aria-controls"), "case");
    const first = await current(wide);
    const all = await text(".rn-batch");
    const fullHeight = (await el(".rn-list").boundingBox()).height;
    const prev = '[data-rn-step="-1"]',
      next = '[data-rn-step="1"]';
    assert.ok(await el(prev).isDisabled());
    await el("#note").fill("已约定下周核对报价");
    await el(next).press("Enter");
    assert.notEqual(first, await current(wide));
    assert.equal(await el("#note").inputValue(), "");
    await el(prev).click();
    assert.equal(first, await current(wide));
    assert.equal(await el("#note").inputValue(), "已约定下周核对报价");
    await el(".rn-ticket").last().click();
    assert.ok(await el(next).isDisabled());
    await current(wide);
    await el("#rn-search").fill("无界");
    assert.equal(await el(".rn-ticket").count(), 1);
    assert.match(await current(wide), /无界/);
    assert.ok((await el(next).isDisabled()) && (await el(prev).isDisabled()));
    assert.match(await text(".rn-subtotal"), /1 家/);
    assert.equal(await text(".rn-batch"), all);
    assert.ok(
      (await el(".rn-list").boundingBox()).height < fullHeight - 80,
      "short queue should shrink",
    );
    await el("#rn-search").fill("无结果的筛选");
    assert.equal(await el(".rn-profile, #note, .rn-ticket").count(), 0);
    await el("[data-rn-reset]").click();
    await el('.rn-tabs [data-tab="done"]').click();
    const saved = {
      summary: wide.summary,
      top: { selectors: [".rn-complete", ".rn-usage", ".rn-month"], edges: ["top"] },
      bottom: { selectors: [".rn-history", ".rn-payments", ".rn-agenda"], edges: ["bottom"] },
      month: pair(".rn-usage", ".rn-month"),
      agenda: pair(".rn-payments", ".rn-agenda"),
    };
    await current(saved);
    assert.equal(await el("#note").count(), 0);
    assert.ok(
      (await el(".rn-complete").boundingBox()).height <
        (await el(".rn-usage").boundingBox()).height,
    );
    await el("[data-rn-edit]").click();
    await current(wide);
    await el("[data-rn-cancel]").click();
    await current(saved);
    await el(".rn-agenda [data-rn-jump]").first().click();
    await current(wide);
    assert.equal(await el('.rn-tabs [data-tab="todo"]').getAttribute("aria-pressed"), "true");

    // Negative controls: a shifted panel, an incorrect binding and a missing peer must all fail.
    const drift = await page.addStyleTag({
      content: ".rn-payments { transform: translateY(8px) }",
    });
    await el(".rn-profile").evaluate((node) => (node.dataset.customer = "wrong"));
    const bad = await measure({ ...wide, missing: pair(".rn-profile", ".missing-peer") });
    for (const key of ["evidence", "customer", "missing"])
      assert.ok(bad.layoutIssues.some((issue) => issue.startsWith(key)));
    assert.equal(bad.relations.customer, false);
    await drift.evaluate((node) => node.remove());
    await el(next).click();

    // Pin the actual container on each side of its two grid transitions.
    for (const width of [975, 976, 1629, 1630]) {
      await el(".rn-desk").evaluate((node, w) => {
        node.style.width = w + "px";
      }, width);
      assert.equal(await el(".rn-batch").isVisible(), width >= 1630);
      await current(width >= 1630 ? wide : width >= 976 ? compact : narrow);
      const entry = await el(".rn-entry").boundingBox();
      const usage = await el(".rn-usage").boundingBox();
      assert.equal(usage.x >= entry.x + entry.width - 1, width >= 976);
    }
    await el(".rn-desk").evaluate((node) => node.style.removeProperty("width"));
    for (const width of [3440, 2560, 1920, 1440, 1024, 820, 761]) {
      await resize(width);
      const available = await el(".rn-desk").evaluate((node) => node.clientWidth);
      await current(available >= 1630 ? wide : available >= 976 ? compact : narrow);
    }
    for (const width of [390, 320]) {
      await resize(width);
      const ticket = el(".rn-ticket").first();
      assert.equal(await ticket.getAttribute("aria-controls"), "sheet");
      const name = await ticket.locator(".rn-id > span").innerText();
      await ticket.click();
      assert.ok((await text("#rn-sheet #rn-customer")).includes(name));
      assert.equal(await el("#note").count(), 1);
      await page.keyboard.press("Escape");
      await el("#rn-sheet").waitFor({ state: "detached" });
      assert.ok(await ticket.evaluate((n) => n === document.activeElement));
    }

    await el(".rn-ticket").first().click();
    await el("#rn-sheet #note").fill("跨断点保留当前草稿");
    await resize(2542);
    await el("#rn-sheet").waitFor({ state: "detached" });
    await current(wide);
    assert.equal(await el("#note").inputValue(), "跨断点保留当前草稿");
    await page.goto(url + "#pipeline");
    await el(".board").waitFor();
    const heads = await page.evaluate(audit, {
      scope: ".board",
      bands: {
        starts: {
          selectors: [0, 1, 2, 3].map((i) => '[data-stage="' + i + '"] .stage-head'),
          edges: ["top"],
        },
      },
    });
    assert.deepEqual(heads.layoutIssues, []);
    const heights = await el(".board .column").evaluateAll((nodes) =>
      nodes.map((n) => Math.round(n.getBoundingClientRect().height)),
    );
    assert.ok(new Set(heights).size > 1, "board columns must follow work volume");
    const totals = await text(".pipe-side .card:first-child");
    const seller = el("[data-seller]").first();
    const name = await seller.getAttribute("data-seller");
    await seller.click();
    assert.equal(await text(".pipe-side .card:first-child"), totals);
    assert.ok((await text(".pipe-side .card:last-child .tit small")).includes(name));
    await page.goto(url + "#overview");
    await el('.money-tiles [data-money="续费"]').click();
    for (const selector of [".trend", ".breakdown", ".ranking", ".recent-list"])
      assert.match(await text(selector + " .tit"), /续费/);
    assert.equal(await text(".movement .tit small"), "全部类型");
    await page.goto(url + "#schedule");
    await el('[data-sc="pick"][data-offset="1"]').first().click();
    assert.match(await text(".sc-agenda-side .sc-availability .sc-heading"), /12月1日/);
    assert.deepEqual(errors, []);
    console.log(
      engine.name(),
      "layout checks passed. Largest declared edge spread:",
      largestSpread,
      "CSS px. Board column heights:",
      heights,
    );
  } finally {
    await browser.close();
  }
}
run().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

// Integration checks for the portable skill, independent of demo/* at runtime.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const audit = require("../saas-ui-composer/scripts/geometry-audit.js");
async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    await require("../saas-ui-composer/scripts/workspace-width.cjs")(browser);
    const page = await browser.newPage({
      viewport: { width: 1920, height: 1080 },
      reducedMotion: "reduce",
    });
    const errors = [];
    page.setDefaultTimeout(3600);
    page.on("pageerror", (error) => errors.push(String(error)));
    page.on("request", (request) => {
      if (
        !request.url().startsWith("file:") ||
        !request.url().split(/[?#]/)[0].endsWith("/orbit.html")
      )
        errors.push(request.url());
    });
    const url = pathToFileURL(
      path.resolve(__dirname, "../saas-ui-composer/assets/orbit.html"),
    ).href;
    const click = (sel) => page.locator(sel).first().click();
    const txt = (sel) => page.locator(sel).first().innerText();
    const nav = (view) => click(`#rail nav [data-view="${view}"]`);
    const close = () => page.keyboard.press("Escape");
    const checkControls = async () => {
      const result = await page.evaluate(audit, { workspace: "#workspace", main: "#content" });
      assert.equal(result.pageOverflow, 0);
      for (const c of result.controls)
        assert.ok(c.inset === 12 && c.overflow <= 1 && c.notes.length === 0, JSON.stringify(c));
    };
    await page.goto(url + "?tool=catalog");
    await page.waitForSelector("#catalog .lib-panel");
    await click("#live-event [data-sc=details]");
    assert.match(await txt("#sheet"), /采购进度回访/);
    await page.keyboard.press("ArrowRight");
    assert.doesNotMatch(await txt("#sheet"), /采购进度回访/);
    await page.keyboard.press("ArrowLeft");
    assert.match(await txt("#sheet"), /采购进度回访/);
    await close();
    await click("#live-deal button");
    await page.selectOption("#stage", "2");
    await click("#sheet [data-do=move]");
    assert.equal(await page.locator("#live-deal .filled").count(), 3);
    assert.equal(
      await page.locator("#catalog svg[viewBox='0 0 440 185'], dialog[open]").count(),
      0,
    );
    await click("[data-lib-find]");
    await page.fill(".lib-find-body input", "列表分页");
    await page.keyboard.press("Enter");
    assert.equal(await page.evaluate(() => document.activeElement.id), "list-pagination");
    await click("#lib-switch");
    assert.equal(await page.locator(".lib-signal:visible").count(), 2);
    const entries = page.locator("#lib-matches [data-receipt]");
    const firstId = () => entries.first().getAttribute("data-receipt");
    const total = await txt("#lib-total");
    assert.equal(await entries.count(), 5);
    assert.ok(await page.isDisabled('#lib-matches [data-page-step="prev"]'));
    await click('#lib-matches [data-page-step="next"]');
    await page.keyboard.press("Enter");
    assert.equal(await txt('#lib-matches [aria-current="page"]'), "3");
    const firstOnThird = await firstId();
    await page.selectOption("#lib-matches [data-page-size]", "10");
    assert.equal(await txt('#lib-matches [aria-current="page"]'), "2");
    assert.equal(await firstId(), firstOnThird);
    assert.equal(await entries.count(), 10);
    assert.equal(await txt("#lib-total"), total);
    await page.selectOption("#lib-matches [data-page-size]", "20");
    const anchor = page.locator(`#lib-matches [data-receipt="${firstOnThird}"]`);
    assert.ok(await anchor.evaluate(row => {
      const area = row.parentElement.getBoundingClientRect();
      const rect = row.getBoundingClientRect();
      return rect.top >= area.top - 1 && rect.bottom <= area.bottom + 1;
    }));
    await page.selectOption("#lib-matches [data-page-size]", "10");
    await click('#lib-matches .op-number[data-page-to="9"]');
    assert.ok(await page.isDisabled('#lib-matches [data-page-step="next"]'));
    await page.fill("#lib-filter [name=term]", firstOnThird);
    assert.equal(await entries.count(), 1);
    assert.equal(await firstId(), firstOnThird);
    assert.equal(await txt('#lib-matches [aria-current="page"]'), "1");
    await page.fill("#lib-filter [name=term]", "不存在的回款");
    assert.match(await txt("#lib-matches"), /没有匹配/);
    assert.ok(await page.isDisabled("#lib-filter [type=submit]"));
    await click("#lib-filter [type=reset]");
    assert.equal(await entries.count(), 10);
    assert.equal(await txt("#lib-total"), total);
    await click("[data-lib-tab=feedback]");
    assert.equal(
      await page.getAttribute("[data-lib-tab][aria-current]", "data-lib-tab"),
      "feedback",
    );
    await click("[data-lib=retry]");
    await page.waitForSelector("#lib-fail [data-receipt]");
    await click("[data-lib=fill]");
    await page.waitForSelector("#lib-message [data-receipt]");
    await click("[data-lib-tab=layouts]");
    assert.equal(
      await page.getAttribute("[data-lib-tab][aria-current]", "data-lib-tab"),
      "layouts",
    );
    const layouts = await page
      .locator("[data-layout-choice]")
      .evaluateAll((bs) => bs.map((b) => b.dataset.layoutChoice));
    assert.equal(layouts.length, 27);
    for (const id of layouts) {
      await click(`[data-layout-choice="${id}"]`);
      const expected = { home: "space", dispatch: "queue", medical: "queue", finance: "allocation", crm: "board" }[id] || id;
      assert.equal(await page.evaluate(() => activePlan.layout), expected);
      if (id === "finance") {
        assert.match(await page.getAttribute("#result .example-shot", "href"), /finance\.html#budget$/);
        await page.locator("#result .example-shot img").evaluate(img => img.decode());
      }
      if (id === "crm") {
        assert.match(await page.getAttribute("#result .example-shot", "href"), /crm\.html#pipeline$/);
        assert.match(await page.getAttribute("#result .plan-theme a", "href"), /scene=crmPipeline/);
        await page.locator("#result .example-shot img").evaluate(img => img.decode());
      }
      if (id === "dispatch") {
        assert.match(await txt("#result"), /物流调度参考/);
        assert.equal(await page.inputValue('[name="entity"]'), "异常运单");
      }
      if (id === "home") {
        assert.match(await page.getAttribute("#result .example-shot","href"), /home\.html$/);
        assert.match(await txt("#result"), /智能家居/);
      }
      if (id === "medical") {
        assert.match(await page.getAttribute("#result .example-shot", "href"), /medical\.html#queue$/);
        assert.equal(await page.evaluate(() => activePlan.palette.key), "teal");
        await page.locator("#result .example-shot img").evaluate((img) => img.decode());
      }
      if (id === "trend") {
        await page.selectOption("#brief-theme", "commerce");
        assert.equal(
          await page.locator("#result > svg > rect").first().getAttribute("fill"),
          require("../saas-ui-composer/scripts/themes.js").themes.commerce.tokens.soft,
        );
        assert.equal(await page.locator("html").getAttribute("data-palette"), "glass");
      }
      assert.ok((await page.locator("#result .recipe span").count()) >= 3);
      assert.match(await txt("#result"), /宽屏/);
      await checkControls();
      await close();
      assert.ok(await page.isVisible("#catalog"));
    }
    assert.ok(layouts.includes("home") && layouts.includes("medical") && layouts.includes("dispatch") && !layouts.includes("studio"));
    await click("[data-layout-choice=home]");
    await page.selectOption("#examples", "19");
    await page.waitForSelector("#result .example-shot");
    assert.equal(await page.evaluate(() => activePlan.layout), "studio");
    await close();
    await click("#top [data-do=appearance]");
    await click("[data-palette-choice=teal]");
    await click("[data-density-choice=compact]");
    assert.equal(await page.locator("html").getAttribute("data-density"), "compact");
    const [palette] = await Promise.all([
      page.waitForEvent("download"),
      click("#sheet [data-lib=tokens]"),
    ]);
    assert.ok(fs.readFileSync(await palette.path(), "utf8").includes("--accent: " + require("../saas-ui-composer/scripts/themes.js").themes.teal.tokens.accent));
    await close();
    await nav("overview");
    await click("#rail [data-do=explain]");
    assert.equal(await page.locator("#sheet #brief-theme").count(), 0);
    await close();
    await click('[data-money="续费"]');
    await click('[data-plot="bar"]');
    assert.equal(await page.locator("#plot rect").count(), 60);
    const amount = await txt(".money-tiles [aria-pressed=true] strong");
    await click("[data-current-receipts]");
    assert.equal(await txt(".total b"), amount);
    assert.equal(await page.inputValue("#filter-type"), "续费");
    await click("#display-ledger");
    await click("#column-panel [data-col='2']");
    assert.equal(await page.locator("td.rc-id:visible").count(), 0);
    await click("#column-panel [data-reset-columns]");
    assert.ok((await page.locator("td.rc-id:visible").count()) > 0);
    await close();
    await nav("pipeline");
    await click('[data-pipe="list"]');
    await page.fill("#deal-query", "折线");
    assert.equal(await page.locator(".deal-list button").count(), 1);
    await page.fill("#deal-query", "");
    await click('[data-pipe="board"]');
    await page.dragAndDrop('.deal[data-lead="0"]', '[data-stage="1"] .stage-head');
    assert.match(await txt('[data-stage="1"] .stage-sum'), /90,200/);
    await click("[data-pipe=due]");
    assert.ok((await page.locator(".deal").count()) < 12);
    await click(".urgent-card");
    await click(".actions [data-create-deal]");
    await checkControls();
    await page.fill("#new-lead [name=topic]", "设备扩容测试");
    await page.fill("#new-lead [name=amount]", "1000");
    await click("#new-lead .primary");
    assert.equal(await page.locator(".deal").count(), 13);
    assert.match(await txt(".pipe-rollup"), /296,800/);
    await nav("schedule");
    await click('[data-sc="agenda"]');
    await click('.actions [data-sc="new"]');
    await page.fill("#sc-form [name=title]", "合同审批跟进");
    await checkControls();
    const start = await page.inputValue("#sc-form [name=start]");
    await click("#sc-form [type=submit]");
    assert.match(await txt(".sc-main"), /合同审批跟进/);
    await click('.actions [data-sc="new"]');
    await page.fill("#sc-form [name=title]", "同人同时间");
    await page.selectOption("#sc-form [name=start]", start);
    assert.ok(await page.isDisabled("#sc-form [type=submit]"));
    assert.match(await txt(".sc-validation"), /已有/);
    await close();
    await page.goto(url + "?tool=planner#pipeline");
    await page.waitForSelector("#sheet.planner");
    assert.match(await txt(".plan-title"), /阶段看板/);
    await page.setViewportSize({ width: 390, height: 844 });
    await checkControls();
    await close();
    await page.setViewportSize({ width: 320, height: 780 });
    for (const sel of [".actions [data-create-deal]", ".deal:visible"]) {
      await click(sel);
      await checkControls();
      await close();
    }
    assert.deepEqual(errors, []);
    console.log(
      "Offline bundle passed: 27 layout recipes, filters, validation, retry, theme export, chart drill-through, drag/drop, create deal, schedule conflicts, mobile dialogs.",
    );
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

// Run with Playwright installed or on NODE_PATH. Set CHROMIUM to use a local executable.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const { compose } = require("../saas-ui-composer/scripts/compose.js");

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    p.setDefaultTimeout(3500);
    const errors = [];
    p.on("pageerror", (e) => errors.push(String(e)));
    p.on("request", (r) => {
      if (/^https?:/.test(r.url())) errors.push("external request " + r.url());
    });
    const click = (selector) => p.locator(selector).first().click();
    const act = (name) => click(`[data-do="${name}"]:visible`);
    const nav = (name) =>
      click(`#rail [data-view="${name}"]:visible,dialog[open] [data-view="${name}"]`);
    const text = (selector) => p.locator(selector).first().innerText();
    const select = (id, v) => p.selectOption("#" + id, v);
    const size = async (width) => {
      await p.setViewportSize({ width, height: 860 });
      await p.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))),
          ),
      );
    };
    const checkWidth = async () => {
      const overflow = await p.evaluate(() =>
        [
          document.documentElement,
          ...document.querySelectorAll("main,.table-wrap,.card,dialog[open],.editor,footer"),
        ]
          .filter((e) => e.offsetWidth && e.scrollWidth > e.clientWidth + 1)
          .map((e) => [e.tagName, e.className, e.scrollWidth - e.clientWidth]),
      );
      assert.deepEqual(
        overflow,
        [],
        `width ${p.viewportSize().width} overflow ${JSON.stringify(overflow)}`,
      );
    };
    await p.goto(pathToFileURL(path.resolve(__dirname, "../index.html")).href);
    assert.equal(await text(".headline strong"), "¥395,600");
    assert.equal(await text(".delta"), "29.3%");
    assert.deepEqual(await p.locator(".keys strong").allTextContents(), [
      "¥214,790",
      "¥118,540",
      "¥62,270",
    ]);
    await click('.keys [data-plan="0"]');
    assert.equal(await text(".total b"), "¥214,790");
    await click(".transactions [data-page-step=next]");
    assert.equal(await text(".transactions [aria-current=page]"), "2");
    assert.match(await text(".transactions .op-range"), /11–20/);
    await act("clear");
    await p.fill("#query", "查无此项");
    assert.equal(await p.locator("tbody tr").count(), 0);
    await p.fill("#query", "RC-60500");
    assert.equal(await text(".total b"), "¥10,860");
    await click("td .client");
    assert.match(await text(".detail"), /RC-60500/);
    await p.keyboard.press("Escape");
    await nav("overview");
    await select("period", "7");
    assert.equal(await text(".headline strong"), "¥117,100");
    await p.hover('[data-day="0"]');
    assert.match(await text(".tip"), /¥18,100/);
    await click('[data-day="0"]');
    assert.equal(await text(".total b"), "¥18,100");
    const [csv] = await Promise.all([p.waitForEvent("download"), act("export")]);
    const lines = readFileSync(await csv.path(), "utf8").split("\r\n");
    assert.equal(lines.length, 4);
    assert.equal(
      lines.slice(1).reduce((n, l) => n + Number(l.split(",").at(-1)), 0),
      18100,
    );
    await act("sort");
    assert.equal(await text("tbody td:nth-last-child(2)"), "¥10,860");
    await p.keyboard.press("Control+k");
    await p.fill("#global", "RC-60500");
    await click("#suggest button");
    assert.match(await text(".detail"), /云杉科技/);
    await act("same-client");
    assert.equal(await p.inputValue("#query"), "云杉科技");

    await nav("renewal");
    await p.fill("#note", "已联系甲方");
    await click('[data-ticket="1"]');
    assert.equal(await p.inputValue("#note"), "");
    await click('[data-ticket="0"]');
    assert.equal(await p.inputValue("#note"), "已联系甲方");
    await act("done");
    assert.equal(await p.locator(".ticket").count(), 5);
    await click('[data-tab="done"]');
    assert.match(await text("#case"), /已联系甲方/);
    await nav("pipeline");
    await click('[data-lead="0"]');
    await select("stage", "1");
    await act("move");
    assert.match(await text('[data-stage="1"]'), /146,200/);
    await select("owner", "秦舟");
    assert.equal(await p.locator(".deal").count(), 4);
    await act("explain");
    await act("adapt");
    await p.selectOption('select[name="volume"]', "large");
    assert.equal(await text(".plan-title h3"), "明细表");
    const layouts = new Set();
    assert.equal(await p.locator("#examples option:not([disabled])").count(), 36);
    for (let i = 0; i < 22; i++) {
      await select("examples", String(i));
      layouts.add(await text(".plan-title h3"));
      const roles = (await p.locator("#examples option:checked").innerText()).includes("角色权限");
      if (roles)
        assert.match(
          await p.locator("#result .example-shot").getAttribute("href"),
          /hiring\.html#access$/,
        );
      if (i === 12 || i === 13) {
        const href = await p.locator("#result .example-shot").getAttribute("href");
        const url = new URL(href, p.url());
        assert.ok(url.pathname.endsWith("/orbit.html"));
        assert.equal(url.searchParams.get("tool"), "motion");
        assert.equal(url.searchParams.get("case"), i === 12 ? "space" : "cash");
        assert.equal(url.searchParams.get("theme"), await p.evaluate(() => activePlan.palette.key));
        assert.match(await text("#result"), /弱动效/);
      }
      const preview = i < 12 || i === 15 ? "#result>svg" : "#result .example-shot img";
      assert.equal(await p.locator(preview).count(), 1);
    }
    assert.equal(layouts.size, 18);
    assert.match(await p.locator("#result .example-shot").getAttribute("href"), /home\.html$/);
    await p.selectOption("#examples", { label: "医疗 · 门诊分诊叫号" });
    assert.equal(await p.evaluate(() => activePlan.palette.key), "teal");
    assert.match(await p.getAttribute("#result .example-shot", "href"), /medical\.html#queue$/);
    await p.fill('[name="field-record"]', "");
    assert.equal(await p.locator("#result .example-shot").count(), 0);
    await select("examples", "22");
    const cardLinks = p.locator('#result nav[aria-label="卡片组合示例"] a');
    assert.equal(await cardLinks.count(), 3);
    assert.match(await cardLinks.nth(0).getAttribute("href"), /tool=cards&item=card-solid&theme=logistics/);
    assert.match(await cardLinks.nth(1).getAttribute("href"), /tool=cards&item=card-integrated/);
    assert.match(await cardLinks.nth(2).getAttribute("href"), /dispatch\.html#exceptions$/);
    await p.fill('[name="field-time"]', "");
    assert.equal(await cardLinks.count(), 2);
    await select("examples", "20");
    assert.match(
      await p.locator("#result .example-shot").getAttribute("href"),
      /production\.html#log$/,
    );
    assert.match(await text("#result"), /独立列表页/);
    for (const [i, field] of [["12", "setting"], ["13", "committed"]]) {
      await select("examples", i);
      await p.fill('[name="field-' + field + '"]', "");
      assert.equal(await p.locator("#result .example-shot").count(), 0);
      assert.match(await text("#result"), /只读/);
    }
    await select("examples", "6");
    assert.equal(await text(".plan-title h3"), "区间排程");
    await p.fill('[name="field-end"]', "");
    assert.equal(await text(".plan-title h3"), "日程安排");
    const [json] = await Promise.all([p.waitForEvent("download"), act("save-brief")]);
    const plan = compose(JSON.parse(readFileSync(await json.path(), "utf8")));
    assert.equal(plan.layout, "calendar");
    await p.fill('[name="field-start"]', "<b>time</b>");
    assert.equal(await p.locator("#result p b").count(), 0);
    await act("clear-fields");
    assert.equal(await text(".plan-title h3"), "明细表");
    await p.fill('[name="role"]', "");
    assert.ok(await p.isDisabled('[data-do="copy"]'));
    await act("reset-brief");
    await act("copy");
    await p.waitForFunction(
      () =>
        document.querySelector('[data-do="copy"]')?.innerText.includes("已复制") ||
        document.querySelector("#sheet textarea[readonly]"),
    );
    await p.keyboard.press("Escape");
    for (const width of [1440, 1024, 820, 390, 320]) {
      await size(width);
      for (const view of ["ledger", "renewal", "pipeline", "overview"]) {
        if (width <= 980) await act("menu");
        await nav(view);
        await checkWidth();
      }
      await act("planner");
      await checkWidth();
      if (width <= 760) {
        await act("view-plan");
        assert.ok(
          await p
            .locator(".plan-title")
            .evaluate((e) => e.getBoundingClientRect().bottom < innerHeight),
        );
      }
      await p.keyboard.press("Escape");
    }
    await size(390);
    await act("roles");
    await nav("renewal");
    await click('[data-tab="todo"]');
    await click(".ticket");
    await p.fill("#note", "手机测试记录");
    await act("done");
    assert.equal(await p.locator(".ticket").count(), 4);
    await act("menu");
    await nav("pipeline");
    await select("stage-filter", "1");
    await click(".deal:visible");
    await select("stage", "2");
    await act("move");
    assert.equal(await p.inputValue("#stage-filter"), "2");
    assert.deepEqual(errors, []);
    console.log(
      "Passed: metrics, drill-through, search, CSV, follow-up, pipeline, 36 brief options including operations and clinic, 18 baseline layouts, card plans, JSON/clipboard, narrow-screen flows, 5 viewport widths.",
    );
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

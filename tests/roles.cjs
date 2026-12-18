// Exercise the actual role comparison, independently of the shared navigation tests.
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const domains = {
  production: {
    role: "产线值班长",
    target: "alerts",
    query: "登记处理并复核",
    total: 9,
    differences: 2,
    variants: [
      { params: "history=off", omit: ["查看历史趋势"], keep: "查看设备读数" },
      {
        params: "line=fixed&metric=off",
        omit: ["查看历史趋势", "查看设备读数"],
        keep: "当前产线，可切换班次",
      },
    ],
  },
  commerce: {
    role: "店铺运营",
    target: "fulfillment",
    query: "确认发货",
    total: 9,
    differences: 2,
    variants: [
      {
        params: "product=off&channel=off",
        omit: ["查看商品排行", "追溯商品订单", "分析销售渠道"],
        keep: "导出订单",
      },
    ],
  },
  hiring: {
    role: "招聘专员",
    target: "candidates",
    query: "推进招聘阶段",
    total: 10,
    differences: 5,
    variants: [
      {
        params: "schedule=view",
        blocked: ["安排、改期或取消面试"],
        keep: "当前日程仅查看",
        diffCount: 4,
      },
      {
        params: "schedule=off",
        diffCount: 4,
        omit: ["查看面试日程", "安排、改期或取消面试"],
        keep: "调整招聘名额",
      },
    ],
  },
  studio: {
    role: "视频编辑",
    target: "timeline",
    query: "修改字幕",
    total: 9,
    differences: 5,
    variants: [
      {
        params: "rights=off",
        blocked: ["收藏曲目", "替换背景音乐"],
        keep: "当前缺少配乐授权依据",
        diffCount: 3,
      },
      {
        params: "music=off",
        diffCount: 2,
        omit: ["试听配乐", "收藏曲目", "替换背景音乐", "调整配乐音量"],
        keep: "保存草稿",
      },
      {
        params: "frames=off",
        diffCount: 0,
        omit: ["播放分镜", "修改字幕", "调整配乐音量", "保存草稿"],
        blocked: ["收藏曲目", "替换背景音乐"],
        keep: "当前缺少时间轴数据",
      },
    ],
  },
};

async function checkLayout(page, key) {
  for (const width of [320, 390, 768, 935, 999, 1000, 1440, 1920, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    // Let the responsive navigation redraw and the reduced-motion transitions settle.
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
    );
    const issues = await page.locator(".ar-layout").evaluate((layout) => {
      const failures = [];
      const box = (selector) => layout.querySelector(selector).getBoundingClientRect();
      const main = box(".ar-main");
      const side = box(".ar-side");
      const matrix = box(".ar-matrix");
      if (document.documentElement.scrollWidth > innerWidth + 1) failures.push("document overflow");
      if (main.left < side.right - 1 && main.top < side.bottom - 1) failures.push("panel overlap");
      if (matrix.left < main.left - 1 || matrix.right > main.right + 1)
        failures.push("table overflow");
      if (innerWidth >= 1440 && main.left < side.right) failures.push("unused desktop width");
      if (innerWidth <= 390 && main.top < side.bottom) failures.push("unstacked mobile panels");
      for (const node of layout.querySelectorAll("button, .ar-meter-label, th, td, .ar-tools")) {
        if (node.clientWidth && node.scrollWidth > node.clientWidth + 2)
          failures.push(node.tagName + " " + node.textContent.trim());
      }
      // Compact cells show their conditions under the action instead of a separate column.
      for (const row of layout.querySelectorAll("[data-ar-row]")) {
        const notes = [...row.querySelectorAll("th small, td.ar-note")];
        if (notes.filter((el) => el.getBoundingClientRect().width > 0).length !== 1)
          failures.push("missing or duplicate conditions");
      }
      return failures;
    });
    assert.deepEqual(issues, [], key + " at " + width + "px: " + issues.join(", "));
  }
}

async function exercise(browser, key, { role, target, query, total, differences, variants }) {
  const url = pathToFileURL(
    path.resolve(__dirname, "../saas-ui-composer/assets", key + ".html"),
  ).href;
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const matrix = page.locator(".ar-matrix");
  const rows = matrix.locator("[data-ar-row]");
  const search = page.locator("[data-ar-search]");
  const diff = page.locator('[data-ar-filter="diff"]');
  const moduleFilter = page.locator(`[data-ar-module="${target}"]`);
  const states = (row) =>
    row.locator(".ar-state").evaluateAll((cells) => cells.map((el) => el.textContent.trim()));
  async function open(params, count, allowed) {
    await page.goto(url + (params ? "?" + params : "") + "#access");
    await matrix.waitFor();
    assert.equal(await page.locator("dialog[open]").count(), 0);
    const active = params === "access=read" ? "只读成员" : role;
    assert.equal(await page.innerText(".ar-current-role"), active);
    assert.equal(
      (await matrix.locator('thead [aria-current="true"]').textContent()).trim(),
      active + "当前",
    );
    assert.equal(await rows.count(), count);
    assert.equal(await page.locator(".ar-meter .is-on").count(), allowed);
    assert.equal(await matrix.locator(".ar-mine .is-allowed").count(), allowed);
    const nav = await page
      .locator("[data-admin-page]:not([data-admin-log],[data-admin-access])")
      .evaluateAll((els) => els.map((el) => el.dataset.adminPage));
    const menu = await page
      .locator("[data-ar-module]")
      .evaluateAll((els) => els.map((el) => el.dataset.arModule));
    assert.deepEqual(menu, ["all", ...nav], key + " " + params);
  }
  try {
    await open("", total, total);
    await checkLayout(page, key);
    await diff.click();
    assert.equal(await rows.count(), differences);
    for (const row of await rows.all()) assert.deepEqual(await states(row), ["允许", "无权限"]);
    await moduleFilter.click();
    const moduleName = await moduleFilter.locator("span").innerText();
    assert.ok((await page.innerText(".ar-count")).includes(moduleName));
    assert.equal(await matrix.locator("tbody").count(), 1);
    await search.fill(query);
    assert.equal(await rows.count(), 1);
    assert.match(await page.innerText(".ar-difference"), /1 项权限不同/);
    assert.equal(await page.locator(".ar-meter .is-on").count(), total);
    await matrix.locator(`[data-ar-go="${target}"]`).click();
    await page.locator("#scene").waitFor();
    assert.equal(new URL(page.url()).hash, "#" + target);
    await page.goBack();
    await matrix.waitFor();
    assert.equal(await moduleFilter.getAttribute("aria-pressed"), "true");
    assert.equal(await diff.getAttribute("aria-pressed"), "true");
    assert.equal(await search.inputValue(), query);
    assert.equal(await rows.count(), 1);
    await search.fill("无此权限");
    assert.equal(await rows.count(), 0);
    await page.locator("[data-ar-reset]").click();
    assert.equal(await rows.count(), total);
    assert.equal(await search.inputValue(), "");
    assert.equal(await diff.getAttribute("aria-pressed"), "false");
    assert.equal(await page.getAttribute('[data-ar-module="all"]', "aria-pressed"), "true");

    await page.setViewportSize({ width: 320, height: 780 });
    await open("access=read", total, total - differences);
    await diff.press("Enter");
    assert.equal(await rows.count(), differences);
    assert.equal(await matrix.locator(".ar-mine .is-allowed").count(), 0);
    for (const { params, omit = [], blocked = [], keep, diffCount = differences } of variants) {
      await open(params, total - omit.length, total - omit.length - blocked.length);
      const shown = await matrix.innerText();
      assert(shown.includes(keep), key + " " + params + " missing " + keep);
      for (const label of omit) assert(!shown.includes(label), key + " unexpected " + label);
      for (const label of blocked)
        assert.deepEqual(await states(rows.filter({ hasText: label })), ["未开放", "未开放"]);
      await diff.click();
      assert.equal(await rows.count(), diffCount, key + " " + params);
      if (!diffCount) assert(await page.isVisible(".ar-empty"));
      for (const row of await rows.all()) assert.deepEqual(await states(row), ["允许", "无权限"]);
    }
    assert.deepEqual(errors, []);
    console.log(key + " role matrix, filters, history, availability and responsive layout passed.");
  } finally {
    await page.close();
  }
}

async function run() {
  const browser =
    process.env.ENGINE === "webkit"
      ? await webkit.launch()
      : await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    await Promise.all(
      Object.entries(domains).map(([key, domain]) => exercise(browser, key, domain)),
    );
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

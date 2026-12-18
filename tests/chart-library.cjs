const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

(async () => {
  const browser =
    process.env.ENGINE === "webkit"
      ? await webkit.launch()
      : await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const p = await browser.newPage({ reducedMotion: "reduce" });
    p.setDefaultTimeout(3600);
    const errors = [];
    p.on("pageerror", (error) => errors.push(error.message));
    const base = pathToFileURL(path.resolve(__dirname, "../index.html")).href;
    const open = async (theme) => {
      await p.goto(base + "?theme=" + theme + "#catalog");
      await p.waitForSelector("#oc-analysis button");
    };
    const widths = [320, 375, 390, 768, 1024, 1150, 1350, 1440, 1920, 2560, 3440];
    const themes = [
      "production",
      "commerce",
      "hiring",
      "glass",
      "fleet",
      "robot",
      "logistics",
      "flight",
      "paper",
      "stats",
    ];
    const close = () => p.keyboard.press("Escape");
    const geometry = async (width) => {
      const broken = await p.evaluate(async () => {
        await document.fonts.ready;
        return [
          ...document.querySelectorAll("#oc-analysis, #oc-analysis *,#sheet.oc-dialog[open] *"),
        ]
          .filter(
            (el) =>
              el.clientWidth > 1 &&
              el.scrollWidth > el.clientWidth + 2 &&
              !el.matches(".oc-step span,.oc-step"),
          )
          .map((el) => el.outerHTML.slice(0, 112));
      });
      assert.deepEqual(broken, [], "chart overflow at " + width + " " + JSON.stringify(broken));
    };
    for (const [i, width] of widths.entries()) {
      await p.setViewportSize({ width, height: 900 });
      await open(themes[i % themes.length]);
      await geometry(width);
      assert.equal(await p.locator("[data-chart-source]").count(), 23);
      await p.click(".oc-cross button:enabled");
      await geometry(width);
      await close();
    }
    await p.setViewportSize({ width: 1440, height: 980 });
    const keys = (rows) => rows.map((r) => r.id).sort();
    const sum = (rows) => rows.reduce((a, r) => a + r.amount, 0);
    const money = (amount) => "¥" + amount.toLocaleString("zh-CN");
    const receipts = await p.evaluate(() => receipts);
    const detail = async (rows) => {
      assert.equal(await p.innerText(".oc-detail > strong"), money(sum(rows)));
      const actual = await p
        .locator("[data-oc-receipt]")
        .evaluateAll((items) => items.map((el) => el.dataset.ocReceipt).sort());
      assert.deepEqual(actual, keys(rows));
    };
    for (const n of [7, 14, 30]) {
      await p.click(n === 14 ? '[data-lib-days="14"]' : '[data-chart-span="' + n + '"]');
      for (const attr of ["lib-days", "chart-span"])
        assert.equal(
          await p.getAttribute("[data-" + attr + "][aria-pressed=true]", "data-" + attr),
          String(n),
        );
      assert.equal(await p.locator("#lib-charts [data-lib-date]").count(), n);
      const now = receipts.filter((r) => r.day > -n);
      const prev = receipts.filter((r) => r.day <= -n && r.day > -n * 2);
      assert.equal(
        await p.innerText(".oc-gauge strong"),
        ((sum(now) / (15000 * n)) * 100).toFixed(1) + "%",
      );
      const buttons = p.locator("[data-chart-source]");
      const buckets = Array.from({ length: 6 }, (_, i) =>
        now.filter((r) => Math.min(5, Math.floor(r.amount / 2000)) === i),
      );
      const plans = [0, 1, 2].map((i) => now.filter((r) => r.plan === i));
      const split = (list) => ["新购", "增购", "续费"].map((t) => list.filter((r) => r.type === t));
      const groups = [now, ...split(now), now, ...buckets, ...plans, ...plans.flatMap(split)];
      const past = [null, ...split(prev), prev];
      for (const [i, list] of groups.entries()) {
        const b = buttons.nth(i);
        assert.equal(await b.isEnabled(), Boolean(list.length));
        if (!list.length) continue;
        if (n !== 14 && i > 4) continue;
        await b.focus();
        await p.keyboard.press("Enter");
        await detail(list);
        if (past[i]) {
          await p.click("[data-oc-compare='1']");
          await detail(past[i]);
        }
        if (i === 2) {
          const id = await p.getAttribute("[data-oc-receipt]", "data-oc-receipt");
          await p.locator("[data-oc-receipt]").first().click();
          assert.ok((await p.innerText("#sheet")).includes(id));
          await p.click("[data-oc-back]");
          await detail(past[i]);
          assert.ok(await p.locator('[data-oc-receipt="' + id + '"]:focus').count());
        }
        await close();
      }
    }
    assert.deepEqual(errors, []);
    console.log(
      "Chart library passed: 5 charts, 23 marks, 3 periods, 10 palettes, 11 widths, keyboard and grouped receipt drill-down.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

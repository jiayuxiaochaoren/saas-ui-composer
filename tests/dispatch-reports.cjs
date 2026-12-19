"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");
const audit = require("../saas-ui-composer/scripts/geometry-audit.js");
const url = pathToFileURL(path.resolve(__dirname, "../saas-ui-composer/assets/dispatch.html")).href;
const widths = [320, 390, 768, 1024, 1440, 1920, 2512, 2560, 3440];

async function run() {
  const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("request", (request) => {
      if (request.url().split(/[?#]/)[0] !== url) errors.push(request.url());
    });
    const key = (name) => page.locator('[data-key="' + name + '"]');
    const select = async (name) => {
      await key(name).click();
      await page.locator('[data-key="' + name + '"][aria-current=true]').waitFor();
    };
    const clear = async () => {
      await key("clear").click();
      await key("clear").waitFor({ state: "detached" });
    };
    const cells = page.locator(".rp-cell[href]");
    const scope = async (count, onTime) => {
      // Count signed orders, including late deliveries. Never average daily percentages.
      await page.waitForFunction(
        (n) => parseFloat(document.querySelector("[data-stat=count]")?.textContent) === n,
        count,
      );
      const rate = await page.locator("[data-stat=rate]").textContent();
      assert.equal(parseFloat(rate), Number(((onTime / count) * 100).toFixed(1)));
      const amounts = (await cells.allTextContents()).map(Number);
      assert.equal(
        amounts.reduce((a, b) => a + b, 0),
        count,
      );
      assert.equal(await page.locator(".rp-tiles i").count(), count);
      assert.equal(await page.locator(".rp-tiles .delayed").count(), count - onTime);
    };
    const exportRows = async (count) => {
      const [download] = await Promise.all([
        page.waitForEvent("download"),
        page.locator("[data-act=export]").click(),
      ]);
      const csv = await fs.readFile(await download.path(), "utf8");
      const rows = csv.trim().split(/\r?\n/).slice(1);
      assert.equal(rows.length, count);
      assert.equal(new Set(rows.map((line) => line.split(",")[0])).size, count);
      return rows;
    };
    await page.goto(url + "#reports");
    await scope(226, 214);
    const first = page.locator('.report-bars [href="#reports?day=0"]');
    await first.hover();
    await first.focus();
    await scope(226, 214);
    await first.press("Enter");
    await scope(31, 30);
    assert.match(await page.locator(".summary").textContent(), /06\/12/);
    await page.reload();
    await scope(31, 30);
    assert((await exportRows(31)).every((line) => line.includes("XC0612")));
    const record = page.locator("#rp-records [data-act=report-row]").first();
    await record.press("Enter");
    assert.match(await page.locator("dialog").textContent(), /模拟历史/);
    assert.equal(await page.locator("dialog [data-act=detail]").count(), 0);
    await page.keyboard.press("Escape");
    await select("today");
    await scope(25, 24);
    assert.equal(await page.locator("[data-stat=money]").textContent(), "¥9,005");
    await key("late").click();
    await key("clear").waitFor();
    assert.match((await exportRows(1))[0], /XC06181022/);
    await record.click();
    assert.match(await page.locator("dialog").textContent(), /当班记录.*晚到 9 分钟/s);
    await page.keyboard.press("Escape");
    await select("week");
    await scope(226, 214);
    await select("punctual");
    const signed = ["31", "28", "35", "32", "39", "36", "25"];
    assert.deepEqual(await page.locator(".rp-column b").allTextContents(), signed);
    const cell = cells.first();
    const expected = Number(await cell.textContent());
    const route = (await cell.getAttribute("aria-label")).split("，")[0];
    await cell.press("Enter");
    await key("clear").waitFor();
    await scope(226, 214);
    const column = (index) =>
      page.locator("#rp-records tbody td:nth-child(" + index + ")").allTextContents();
    assert.deepEqual(await column(4), Array(Math.min(10, expected)).fill(route));
    assert((await exportRows(expected)).every((line) => line.includes(route)));
    await clear();
    await key("late").click();
    await key("clear").waitFor();
    assert((await exportRows(12)).every((line) => line.includes("晚到")));
    await clear();
    await exportRows(226);
    await select("daily");
    assert.deepEqual((await column(2)).reverse(), signed);
    assert((await exportRows(7)).every((line, i) => line.includes("06/" + (18 - i))));
    await select("rank-from");
    await key("pos-0").click();
    await key("late-only").waitFor();
    await select("late-only");
    assert.deepEqual(await column(7).then((values) => values.map((v) => v.slice(0, 2))), ["晚到"]);
    assert((await exportRows(1))[0].includes("晚到"));
    await key("late-only").click();
    await page.locator(".rp-scope:has-text('共 56 单')").waitFor();
    await clear();
    await select("rank-client");
    await key("pos-0").click();
    await key("clear").waitFor();
    const client = (await key("clear").textContent()).trim();
    assert.deepEqual([...new Set(await column(3))], [client]);
    await clear();
    await select("mix-number");
    const counts = (await page.locator(".rp-piece b").allTextContents()).map(parseFloat);
    assert.equal(
      counts.reduce((a, b) => a + b, 0),
      226,
    );

    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      });
      const { issues } = await page.evaluate(audit, { workspace: ".work", main: "#main" });
      assert.deepEqual(issues, [], width + "px " + issues.join(", "));
      const clipped = await page.evaluate(() => {
        // Source records may scroll inside their own table. The charts and cards must fit.
        const selector =
          ".box,.report-bars,.rp-cell,[data-stat],#rp-records" +
          (innerWidth <= 760 ? ",#rp-records .scroll" : "");
        return [...document.querySelectorAll(selector)].flatMap((el) => {
          const rect = el.getBoundingClientRect();
          if (!rect.width) return [];
          return rect.left < -1 ||
            rect.right > innerWidth + 1 ||
            el.scrollWidth > el.clientWidth + 1
            ? [el.className || el.id]
            : [];
        });
      });
      assert.deepEqual(clipped, [], width + "px " + clipped.join(", "));
    }
    assert.deepEqual(errors, []);
    console.log(
      engine.name() +
        " dispatch reports: KPIs, drill-down, CSV, keyboard and " +
        widths.length +
        " widths OK",
    );
  } finally {
    await browser.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

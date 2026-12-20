// Verify against the exported department-day ledger instead of the renderer.
"use strict";
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");
const audit = require("../saas-ui-composer/scripts/geometry-audit.js");
const url = pathToFileURL(
  resolve(__dirname, "../saas-ui-composer/assets/medical.html"),
).href;

async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  try {
    const p = await browser.newPage({ reducedMotion: "reduce" });
    const errors = [];
    p.setDefaultTimeout(5000);
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(url + "#reports");
    const click = (k) => p.click('[data-mr="' + k + '"]');
    const num = async (selector) =>
      Number((await p.innerText(selector)).replace(/[¥,]/g, ""));
    const exportRows = async () => {
      const [download] = await Promise.all([
        p.waitForEvent("download"),
        click("export"),
      ]);
      const rows = readFileSync(await download.path(), "utf8")
        .trim()
        .split(/\r?\n/)
        .slice(1);
      return rows.map((row) =>
        row.split(",").map((cell, i) => (i < 2 ? cell : Number(cell))),
      );
    };
    const verify = async (size) => {
      const rows = await exportRows();
      assert.equal(rows.length, size);
      const sum = (k) => rows.reduce((n, row) => n + row[k], 0);
      for (const row of rows) {
        assert.equal(
          row[2],
          row.slice(15, 25).reduce((n, x) => n + x, 0),
        );
        assert.equal(
          row[13],
          row.slice(25).reduce((n, x) => n + x, 0),
        );
        assert.equal(row[6], row[4] + row[5]);
        assert.equal(row[6], row[7] + row[8] + row[9] + row[10]);
        assert.ok(row[12] <= row[11]);
      }
      assert.equal(await num(".mr-wheel strong"), sum(6));
      const totals = await p.locator(".mr-key b").allTextContents();
      assert.equal(
        totals.reduce((n, v) => n + Number(v.replace(/[¥,]/g, "")), 0),
        sum(6),
      );
      if (size > 1) {
        const values = await p.locator(".mr-tiles .value").allTextContents();
        assert.equal(values[0], (sum(6) / 10000).toFixed(2));
        assert.equal(
          Number(values[1].replace(/,/g, "")),
          sum(2) || Number((sum(14) / sum(13)).toFixed(1)),
        );
        if (sum(11)) {
          assert.equal(Number(values[2].replace(/,/g, "")), sum(13));
          assert.equal(values[3], ((sum(12) / sum(11)) * 100).toFixed(1));
        } else {
          assert.equal(Number(values[2].replace(/,/g, "")), sum(3));
          assert.equal(Number(values[3]), Number((sum(4) / sum(2)).toFixed(1)));
        }
      }
      return rows;
    };
    const rows = await verify(14 * 15);
    await click("metric-usage");
    await click("prev");
    await click("slice-source");
    await click("dept-内科");
    const [last] = await verify(1);
    assert.deepEqual(
      last,
      rows.find((r) => r[0] === "2026/06/17" && r[1] === "内科"),
    );
    await click("clear");
    await p.selectOption("#mr-days", "30");
    await verify(30);
    await p.selectOption("#mr-dept", "全科医学科");
    await click("metric-average");
    await click("hour-15");
    await p.reload();
    assert.equal(await p.inputValue("#mr-dept"), "全科医学科");
    assert.ok(
      await p.locator('[data-mr="hour-15"][aria-pressed=true]').count(),
    );
    assert.equal(await p.locator('[data-mr="metric-usage"]').count(), 0);
    const filtered = await verify(30);
    assert.equal(
      await num(".mr-kicker strong"),
      filtered.reduce((n, r) => n + r[22], 0),
    );
    for (const width of [
      320, 370, 390, 650, 851, 995, 1200, 1366, 1920, 2560, 3440,
    ]) {
      await p.setViewportSize({ width, height: 930 });
      for (const folded of width >= 1920 ? [true, false] : [false]) {
        await p.evaluate(
          (collapsed) => document.body.classList.toggle("collapsed", collapsed),
          folded,
        );
        const check = await p.evaluate(audit, {
          workspace: "#workspace",
          main: ".mr-grid",
          requiredControls: ["#mr-days", "#mr-dept"],
          minInset: 12,
          minGap: 8,
        });
        assert.deepEqual(check.workspaceIssues, [], width);
        assert.deepEqual(check.controlIssues, [], width);
      }
    }
    await p.selectOption("#mr-days", "7");
    await click("all");
    const week = await verify(7 * 15);
    await click("basis");
    await p.keyboard.press("Escape");
    await p.selectOption("#mr-dept", "骨科");
    await click("metric-los");
    await verify(7);
    assert.equal(await p.locator('[data-mr="slice-source"]').count(), 0);
    assert.equal(await p.locator(".mr-traffic h2").innerText(), "出院时段分布");
    await p.click('.mr-tools a[href="#reports?view=live"]');
    await p.waitForSelector(".mr-legend");
    const counts = () =>
      p
        .locator(".mr-legend b")
        .evaluateAll((nodes) => nodes.map((n) => Number(n.textContent)));
    const before = await counts();
    assert.deepEqual(before, [441, 69, 36, 24, 6]);
    assert.equal(await p.locator(".mr-place").count(), 24);
    assert.equal(
      await num(".mr-tiles .value"),
      Number((44100 / 570).toFixed(1)),
    );
    for (const width of [320, 390, 650, 851, 1000, 1150, 1440, 1920, 2560]) {
      await p.setViewportSize({ width, height: 930 });
      const check = await p.evaluate(audit, {
        workspace: "#workspace",
        main: ".mr-live-grid",
        requiredControls: ["#mr-tower", "#mr-floor", "#mr-zone"],
        minInset: 12,
        minGap: 8,
      });
      assert.deepEqual(check.workspaceIssues, [], width);
      assert.deepEqual(check.controlIssues, [], width);
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        width,
      );
    }
    await p.selectOption("#mr-tower", "2");
    await p.waitForSelector(".mr-live-grid.levels");
    assert.equal(await p.locator(".mr-place").count(), 8);
    await p.selectOption("#mr-floor", "3");
    await p.waitForSelector('.mr-room a[href^="#beds?bed="]');
    assert.equal(await p.locator(".mr-room").count(), 16);
    await p.selectOption("#mr-zone", "W09");
    await p.waitForFunction(
      () => document.querySelectorAll(".mr-room").length === 8,
    );
    assert.equal(
      await p.locator('.mr-room a[href^="#beds?bed=W09-"]').count(),
      24,
    );
    const scope = await counts();
    await p.evaluate(() => {
      const target = ward.beds.find(
        (b) => b.zone === "W09" && b.status === "可分配",
      );
      Ward.act(
        ward,
        "transfer",
        target.id,
        ward.patients.find((p) => p.status === "在院").id,
      );
      content();
    });
    scope[0]++;
    scope[1]--;
    assert.deepEqual(await counts(), scope);
    assert.match(await p.getAttribute(".mr-legend .more", "href"), /zone=W09/);
    await p.click(".mr-legend .more");
    await p.waitForSelector(".wb-over");
    await p.goto(url + "#reports?view=live");
    await p.waitForSelector(".mr-legend");
    before[1]--;
    before[3]++;
    assert.deepEqual(await counts(), before);
    await p.click('.mr-tools a[href="#reports"]');
    await p.waitForSelector("#mr-days");
    await p.selectOption("#mr-days", "7");
    assert.deepEqual(await verify(7 * 15), week, "实时转床不得改写日结报表");
    assert.deepEqual(errors, []);
    console.log("经营分析 · 日期、科室、日结明细核算与宽度检查通过");
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

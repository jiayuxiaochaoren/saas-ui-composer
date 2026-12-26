// Serve the independent shop at BASE_URL. Use the unchanged commerce page as a CSV oracle.
"use strict";
const engine = process.env.ENGINE || "chromium";
const audit = require("../saas-ui-composer/scripts/geometry-audit.js");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const base = new URL(process.env.BASE_URL || "http://127.0.0.1:55209/");
const reference = pathToFileURL(path.resolve(__dirname, "../saas-ui-composer/assets/commerce.html"));
const desktop = { width: 1440, height: 960 };
const views = ["overview", "products", "orders", "fulfillment"];
const labels = ["店铺概览", "商品表现", "订单管理", "订单履约"];

async function exportRows(page) {
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.locator("[data-shop=export]:visible").first().click(),
  ]);
  const lines = (await fs.readFile(await file.path(), "utf8")).trim().split(/\r?\n/);
  const header = lines.shift();
  assert.match(header, /实付金额/);
  return { header, rows: lines.map((line) => line.split(",")) };
}

async function run() {
  const browser = await require("playwright")[engine].launch({ executablePath: process.env[engine.toUpperCase()] });
  try {
    const context = await browser.newContext({ viewport: desktop, reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto(reference.href);
    const { header, rows: all } = await exportRows(page);
    assert.equal(all.length, 627);
    assert.equal(all.reduce((sum, row) => sum + Number(row[6]), 0), 493497);
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on("pageerror", e => errors.push(String(e)));
    page.on("response", response => {
      if (response.status() >= 400) errors.push(response.status() + " " + response.url());
    });
    await page.route("**/*", route => {
      const url = new URL(route.request().url());
      if (url.origin !== base.origin || /\/(orbit|commerce)\.html$/.test(url.pathname) && url.pathname !== base.pathname) {
        errors.push("Unexpected dependency " + url.href);
        return route.abort();
      }
      return route.continue();
    });
    const find = (key, value) => page.locator('[data-shop="' + key + '"]' +
      (value == null ? "" : '[data-value="' + value + '"]') + ":visible").first();
    const click = (key, value) => find(key, value).click();
    const switchTo = async edition => {
      await page.locator('[data-edition="' + edition + '"]:visible').first().click();
      await find("export").waitFor();
    };
    const visit = async (params = {}) => {
      const url = new URL(base);
      url.search = new URLSearchParams(params);
      await page.goto(url.href);
      await find("export").waitFor();
      assert.equal(page.frames().length, 1);
    };
    const view = async i => {
      const nav = page.locator('[data-admin-page="' + views[i] + '"]:visible').first();
      if (await nav.count()) await nav.click();
      else if (await find("view", i).count()) await click("view", i);
      else await page.getByRole("button", { name: labels[i], exact: true }).first().click();
      await page.getByRole("heading", { name: labels[i], exact: true }).first().waitFor();
    };
    const checkCSV = async expected => {
      const csv = await exportRows(page);
      assert.equal(csv.header, header);
      assert.equal(csv.rows.length, expected.length);
      expected.forEach((row, index) => assert.deepEqual(csv.rows[index], row, "Order " + row[0]));
    };
    const checkWidths = async widths => {
      for (const width of widths) {
        await page.setViewportSize({ width, height: desktop.height });
        const overflow = await page.evaluate(async () => {
          await document.fonts.ready;
          await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
          return document.documentElement.scrollWidth - innerWidth;
        });
        assert(overflow <= 1, width + "px viewport overflowed by " + overflow + "px");
        const report=await page.evaluate(audit, {main:"#shop",workspace:"#scene"});
        assert.deepEqual(report.issues, [], width+"px "+JSON.stringify(report.issues));
      }
      await page.setViewportSize(desktop);
    };
    const orderIds = () => page.locator("[data-shop=order]:visible")
      .evaluateAll(buttons => [...new Set(buttons.map(btn => btn.dataset.value))]);
    const selectDays = async days => {
      if (await find("days", days).count()) return click("days", days);
      await page.locator('[data-ck-last="' + days + '"]').click();
    };

    // The original and new layout share one account, one time range and all chart preferences.
    await visit();
    await click("reuse");
    assert.match(await page.innerText("#receipt"), /ui-trend/);
    await page.keyboard.press("Escape");
    await switchTo("new");
    await checkCSV(all);
    await click("reuse");
    assert.doesNotMatch(await page.innerText("#receipt"), /ui-trend/);
    await page.keyboard.press("Escape");
    await switchTo("library");
    const amount=page.locator('[data-orbit-item="card-texture"]');
    assert.equal(await amount.locator("strong").textContent(), "¥493,497.00");
    await amount.getByRole("button").click();
    assert.match(await amount.locator("strong").textContent(), /•/);
    await amount.getByRole("button").click();
    assert.equal(await amount.locator("strong").textContent(), "¥493,497.00");
    const verifyChannel = async (rows) => {
      const card = page.locator('[data-orbit-item="dc-money"] [data-dc-type="0"]');
      const expected = rows.filter(row=>row[2]==="品牌官网").reduce((sum,row)=>sum+Number(row[6]),0);
      assert.equal(await card.locator("strong").textContent(), "¥"+expected.toLocaleString("zh-CN"));
      return card;
    };
    await view(2);
    await verifyChannel(all);
    await page.fill("#query","Arc 01");
    const arc = all.filter(row=>row[3]==="Arc 01");
    await (await verifyChannel(arc)).click();
    await checkCSV(arc.filter(row=>row[2]==="品牌官网"));
    await page.selectOption("#channel","-1");
    await click("reset");
    await view(1);
    await page.locator('[data-orbit-item="live-income"] button').click();
    await checkCSV(arc);
    await view(0);
    await checkCSV(all);
    await checkWidths([320, 390, 680, 718, 748, 768, 1024, 1366, 1920, 2560, 3440]);
    await click("about");
    assert.match(await page.innerText("#receipt"), /模拟订单/);
    await page.keyboard.press("Escape");
    await selectDays(7);
    await page.selectOption("#channel", "1");
    const wechat = all.filter(row => row[1] >= "2026-11-24" && row[2] === "微信小店");
    await checkCSV(wechat);
    await click("metric", 1);
    await click("bars", 1);
    await click("compare");
    await switchTo("original");
    assert.equal(await page.inputValue("#channel"), "1");
    for (const [key, value, expected] of [["days", 7, true], ["metric", 1, true], ["bars", 1, true], ["compare", 0, false]])
      assert.equal(await find(key, value).getAttribute("aria-pressed"), String(expected), key);
    await checkCSV(wechat);
    await switchTo("new");
    await switchTo("library");
    await find("day", 59).focus();
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("Enter");
    await checkCSV(wechat.filter(row => row[1].startsWith("2026-11-29")));
    await click("clear", "day");

    // Pagination is on the filtered ledger. A page turn must not limit the export.
    const pager = page.locator('[data-orbit-item="list-pagination"]');
    await pager.locator("[data-page-step=next]").click();
    const second = wechat.slice(12, 24).map(row => row[0]);
    assert.deepEqual(await orderIds(), second);
    await switchTo("original");
    assert.deepEqual(await orderIds(), second);
    await checkCSV(wechat);
    await switchTo("new");
    await switchTo("library");
    assert.deepEqual(await orderIds(), second);
    await click("order", second[0]);
    assert.ok((await page.innerText("#receipt")).includes(second[0]));
    await page.keyboard.press("Escape");
    await pager.locator("[data-page-size]").selectOption("24");
    assert.deepEqual(await orderIds(), wechat.slice(0, 24).map(row => row[0]));
    await page.fill("#query", "无此订单");
    assert(await find("export").isDisabled());
    await click("reset");
    await checkCSV(wechat);

    await view(1);
    await click("sort", 1);
    await checkWidths([390, 1024, 1920]);
    await switchTo("original");
    assert.equal(await find("sort", 1).getAttribute("aria-pressed"), "true");
    await switchTo("new");
    await switchTo("library");
    await click("product", 0);
    await checkCSV(wechat.filter(row => row[3] === "Arc 01"));
    await switchTo("original");
    await checkCSV(wechat.filter(row => row[3] === "Arc 01"));
    await click("clear", "product");
    await view(0);
    await page.selectOption("#channel", "-1");
    await selectDays(30);
    await switchTo("new");
    await switchTo("library");
    await click("channel", 0);
    await checkCSV(all.filter(row => row[2] === "品牌官网"));

    // Confirm shipment on the new dashboard and complete the same order in the original layout.
    await page.selectOption("#channel", "-1");
    await view(3);
    await checkWidths([390, 1280, 1920]);
    const pending = all.filter(row => row[7] === "待发货");
    const hourly = page.locator('[data-orbit-item="card-integrated"]');
    await hourly.locator("[data-hour-index='0']").click();
    assert.match(await page.locator(".bucket.highlight").getAttribute("data-hour"), /^07:00/);
    await page.keyboard.press("ArrowRight");
    assert.match(await page.locator(".bucket.highlight").getAttribute("data-hour"), /^08:00/);
    const id = pending[0][0];
    const dot = page.locator('.order-dot[data-value="' + id + '"]');
    assert.equal(await page.locator(".order-dot").count(), all.length);
    await dot.focus();
    await page.keyboard.press("Enter");
    await click("advance", id);
    assert.match(await dot.getAttribute("aria-label"), /配送中/);
    await switchTo("original");
    assert.match(await dot.getAttribute("aria-label"), /配送中/);
    await click("stage", 0);
    await checkCSV(pending.slice(1));
    await click("reset");
    await page.fill("#query", id);
    await click("order", id);
    await click("advance", id);
    await switchTo("new");
    await switchTo("library");
    assert.equal(await page.inputValue("#query"), id);
    await checkCSV([[...pending[0].slice(0, -1), "已完成"]]);
    await click("order", id);
    assert.equal(await find("advance").count(), 0);
    await page.keyboard.press("Escape");
    await view(0);
    await view(2);
    await checkWidths([320, 390, 1280, 1920]);
    await page.reload();
    await checkCSV(all);

    // Missing dimensions change both the permitted controls and the CSV schema.
    await visit({ edition: "original", view: "orders", access: "read" });
    for (const edition of ["original", "new", "library"]) {
      if (edition !== "original") await switchTo(edition);
      await click("order", id);
      assert.match(await page.innerText("#receipt"), /只读/);
      assert.equal(await find("advance").count(), 0);
      await page.keyboard.press("Escape");
    }
    for (const params of [{ product: "off" }, { channel: "off" }, { product: "off", channel: "off" }]) {
      await visit(params);
      if (params.product) assert.equal(await find("product").count(), 0);
      if (params.channel) assert.equal(await page.locator("#channel").count(), 0);
      const keep = (_, i) => !(params.channel && i === 2 || params.product && [3, 4].includes(i));
      const expected = { header: header.split(",").filter(keep).join(","), rows: all.map(row => row.filter(keep)) };
      assert.deepEqual(await exportRows(page), expected);
      await checkWidths([390, 1440]);
      await switchTo("original");
      assert.deepEqual(await exportRows(page), expected);
    }
    assert.deepEqual(errors, []);
    console.log("Commerce comparison passed: all four views, filtered exports, state transfer, fulfillment, read-only and missing fields.");
  } finally {
    await browser.close();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});

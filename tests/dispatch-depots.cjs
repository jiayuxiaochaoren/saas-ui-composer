"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");
const url = pathToFileURL(path.resolve(__dirname, "../saas-ui-composer/assets/dispatch.html")).href;
async function run() {
  const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const p = await browser.newPage({
      viewport: { width: 1440, height: 960 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(4000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const get = (selector) => p.locator(selector);
    const option = (key) => get(`[data-depot-key="${key}"]`);
    const rows = get(".wh-client");
    async function pick(key, keyboard = false) {
      const a = option(key),
        old = await a.elementHandle();
      if (keyboard) await a.press("Enter");
      else await a.click();
      await old.waitForElementState("hidden");
    }
    await p.goto(url + "#depots");
    assert.equal(await get(".wh-site").count(), 5);
    assert.equal(await get(".wh-id h2").textContent(), "西湖转运仓");
    assert.equal(await rows.count(), 6);
    assert.equal(await get(".wh-volume b").textContent(), "26,840");
    assert.equal(await get(".dsx-meter [data-free]").count(), 1);
    await option("time-1").focus();
    assert.match(await get(".wh-hint").textContent(), /10:00–12:00 · 2 单/);
    await pick("time-1", true);
    assert.equal(await rows.count(), 2);
    assert.equal(await get(".wh-volume b").textContent(), "26,840");
    await pick("time-1");
    assert.equal(await rows.count(), 6);
    await pick("status-异常");
    assert.equal(await rows.count(), 1);
    assert.match(
      await get(".wh-orders tbody .text").getAttribute("href"),
      /^#exceptions\?id=XC06181038/,
    );
    await pick("clear", true);
    await pick("peer-east");
    assert.equal(await rows.count(), 2);
    await rows.first().click();
    assert.match(await get("dialog[open]").innerText(), /云杉电子/);
    await p.keyboard.press("Escape");
    await pick("in");
    assert.equal(await rows.count(), 9);
    assert.equal(await get(".wh-filter").count(), 0);
    assert.equal(await get(".wh-volume h3").textContent(), "到货总重");
    assert.match(await get(".wh-ranks h2").textContent(), /来自各仓/);
    await get(".wh-tools a:last-child").click();
    await get("#filters").waitFor();
    assert.equal(await get("#filters select[name=to]").inputValue(), "west");
    assert.equal(await get("tbody tr").count(), 9);
    await p.goBack();
    await pick("site-east", true);
    assert.equal(await get(".wh-id h2").textContent(), "钱塘物流园");
    assert.equal(await get(".wh-site:focus").count(), 1);
    assert.equal(await get(".wh-dir [aria-current]").textContent(), "发货 11");
    await get(".wh-orders [data-page-step=next]").click();
    await p.waitForFunction(() => document.querySelectorAll(".wh-client").length === 1);
    await pick("site-west");
    await get(".wh-free").click();
    await get("#filters").waitFor();
    assert.equal(await get("#filters select[name=from]").inputValue(), "west");
    assert.equal(await get("tbody tr").count(), 1);
    await p.goBack();
    await get(".wh-truck:has(.good)").click();
    await get('dialog [data-act="rest"]').click();
    await get("dialog").waitFor({ state: "hidden" });
    assert.equal(await get(".wh-free b").textContent(), "0");
    assert.equal(await get(".dsx-meter [data-free]").count(), 0);
    await get(".wh-truck").last().click();
    await get('dialog [data-act="rest"]').click();
    await get("dialog").waitFor({ state: "hidden" });
    assert.equal(await get(".wh-free b").textContent(), "1");
    // Resizing an already selected station must not hide it off the horizontal rail.
    await pick("site-center");
    await p.setViewportSize({ width: 390, height: 800 });
    await p.waitForFunction(() => {
      const selected = document.querySelector(".wh-site[aria-current]").getBoundingClientRect();
      const rail = document.querySelector(".wh-list").getBoundingClientRect();
      return selected.left >= rail.left && selected.right <= rail.right + 1;
    });
    await pick("site-west");
    for (const width of [320, 390, 610, 840, 945, 1024, 1160, 1366, 1440, 1920, 2512, 3440]) {
      await p.setViewportSize({ width, height: 800 });
      await pick("site-center");
      await pick("site-west");
      const issues = await p.evaluate(() => {
        const errors = [],
          rect = (s) => document.querySelector(s).getBoundingClientRect();
        const meter = rect(".dsx-meter"),
          cut = rect(".dc-entry");
        if (document.documentElement.scrollWidth > innerWidth + 1) errors.push("page");
        if (meter.bottom > cut.top - 2) errors.push("meter");
        if (rect(".wh-load").right > cut.left - 3) errors.push("capacity");
        for (const n of document.querySelectorAll(
          ".wh-card,.wh-truck,.wh-client,.wh-site,.wh-orders td,.wh-bin",
        )) {
          if (n.scrollWidth > n.clientWidth + 1) errors.push(n.className || n.tagName);
        }
        const site = rect(".wh-site[aria-current]"),
          list = rect(".wh-list");
        if (site.left < list.left || site.right > list.right + 1) errors.push("site");
        return errors;
      });
      assert.deepEqual(issues, [], String(width) + " " + issues.join(","));
      if (width <= 390) {
        await pick("peer-east");
        assert.equal(await rows.count(), 2);
        assert(
          await get("#wh-orders").evaluate((n) => n.getBoundingClientRect().top < innerHeight / 2),
        );
        await pick("clear");
      }
    }
    assert.deepEqual(errors, []);
    console.log(
      engine.name(),
      "depot selection, direction, period, status, flow, fleet, pagination, keyboard and 12 widths OK",
    );
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

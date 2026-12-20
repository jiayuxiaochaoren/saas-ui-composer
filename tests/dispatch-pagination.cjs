"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");
const { chromium, webkit } = require("playwright");
const url = pathToFileURL(resolve(__dirname, "../saas-ui-composer/assets/dispatch.html")).href;

async function run() {
  const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
  const browser = await engine.launch(engine === chromium ? { executablePath: process.env.CHROMIUM } : {});
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 940 }, reducedMotion: "reduce" });
    p.setDefaultTimeout(4000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const get = (s) => p.locator(s);
    const go = async (key) => {
      await p.goto(url + "#" + key);
      await get('main[data-view="' + key.split("?")[0] + '"]').waitFor();
    };
    const sheet = (key) => get('[data-sheet="' + key + '"] .orbit-pager');
    const at = (key, n) => sheet(key).locator('[aria-current="page"][data-page-to="' + n + '"]').waitFor();
    const resize = (key, size) => sheet(key).locator("[data-page-size]").selectOption(String(size));
    const axes = () => get("thead th").evaluateAll((nodes) =>
      nodes.map((n) => Math.round(n.getBoundingClientRect().left)));
    const total = (key) => sheet(key).locator(".op-range").textContent();
    for (const name of ["orders", "receipts", "fleet", "drivers", "activity", "reports"]) {
      await go(name);
      await at("records", 1);
      const pager = sheet("records");
      const n = Number((await total("records")).match(/共 (\d+)/)[1]);
      assert(n > 10);
      const header = await axes();
      const last = Math.ceil(n / 10);
      await pager.locator(".op-number").last().press("Enter");
      await at("records", last);
      assert.equal(await get("tbody tr").count(), n - (last - 1) * 10);
      assert.deepEqual(await axes(), header, name + " column drift");
      assert(await pager.locator("[data-page-step=next]").isDisabled());
      assert.equal(await pager.locator('[aria-current="page"]:focus').count(), 1);
      await resize("records", 20);
      await at("records", Math.ceil(n / 20));
      assert.equal(await get("tbody tr").count(), (n - 1) % 20 + 1);
      await p.setViewportSize({ width: 320, height: 790 });
      assert(await get(".scroll").evaluate((el) => el.scrollWidth <= el.clientWidth + 1), name);
      assert(await pager.evaluate((el) => el.scrollWidth <= el.clientWidth + 1), name);
      await p.setViewportSize({ width: 1440, height: 940 });
      if (name === "orders" || name === "reports") {
        const [file] = await Promise.all([p.waitForEvent("download"), get('[data-act="export"]').click()]);
        const csv = await fs.readFile(await file.path(), "utf8");
        assert.equal(csv.trim().split(/\r?\n/).length, n + 1);
      }
      if (name === "orders") {
        await get("tbody .ref").first().click();
        await get("#dialog[open]").waitFor();
        await p.keyboard.press("Escape");
        await at("records", 2);
        await get("#filters input").fill("无对应记录");
        await get("#filters input").press("Enter");
        await get(".empty").waitFor();
        assert.equal(await pager.count(), 0);
        await p.goBack();
        await at("records", 2);
        await get(".tabs a").nth(1).click();
        await at("records", 1);
        assert.equal(await pager.locator("select").inputValue(), "20");
      }
    }
    // One filtered route group contains many orders while the map still has every direction.
    await go("routes");
    await p.evaluate(() => {
      const pending = db.orders.find((o) => o.status === "待调度");
      for (let i = 0; i < 18; i++) {
        db.orders.push({ ...pending, from: "west", to: "east", due: db.tick + 50 + i, id: "MORE" + i });
      }
      render(false);
    });
    await sheet("jobs").locator("[data-page-step=next]").click();
    await at("jobs", 2);
    await at("cards", 1);
    await resize("cards", 6);
    await at("jobs", 2);
    await sheet("cards").locator("[data-page-step=next]").click();
    await at("cards", 2);
    assert.equal(await get(".rt-card").count(), 4);
    assert.equal(await sheet("jobs").count(), 0);
    const active = () => get(".rt-lane[aria-current]").getAttribute("data-rt-key");
    const id = await active();
    await resize("cards", 12);
    await at("cards", 1);
    assert.equal(await active(), id);
    for (const width of [320, 390, 1024, 1440, 1920, 2560, 3440]) {
      await p.setViewportSize({ width, height: 920 });
      const issues = await p.evaluate(() => {
        const errors = [];
        const cards = [...document.querySelectorAll(".rt-card")].map((el) => el.getBoundingClientRect());
        for (const a of cards) {
          for (const b of cards) {
            if (a.top === b.top && Math.abs(a.bottom - b.bottom) > 1) errors.push("misaligned cards");
          }
        }
        for (const el of document.querySelectorAll(".rt-card, .rt-lane, .op-bar, .orbit-pager, .rt-summary")) {
          if (el.scrollWidth > el.clientWidth + 1) errors.push(el.className);
        }
        return errors;
      });
      assert.deepEqual(issues, [], String(width));
    }
    await go("dispatch?id=MORE16");
    await get('.option[data-order="MORE16"][aria-current]').waitFor();
    const checkQueue = async () => {
      const name = await get(".option[aria-current]").getAttribute("data-order");
      assert.equal(await get("#selection form").getAttribute("data-id"), name);
    };
    await checkQueue();
    await resize("queue", 12);
    await at("queue", 2);
    await checkQueue();
    assert.equal(await get(".option[aria-current]").getAttribute("data-order"), "MORE16");
    await sheet("queue").locator("[data-page-step=prev]").click();
    await at("queue", 1);
    await checkQueue();
    await go("overview");
    await get('.shift-windows [data-window="1"]').click();
    await sheet("shift").locator("[data-page-step=next]").press("Enter");
    await at("shift", 2);
    await resize("shift", 20);
    await at("shift", 1);
    assert.equal(await get(".shift-detail").count(), 20);
    assert.deepEqual(errors, []);
    console.log(engine.name(), "dispatch pagination, full exports, axes, hash history and nested queues passed");
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

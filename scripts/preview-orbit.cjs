"use strict";

// Capture the same UI and screenshot-only gallery that readers see on Pages.
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");
const { captureRenewal } = require("./capture-renewal.cjs");
const { captureDetails } = require("./capture-details.cjs");
const dir = path.resolve(__dirname, "../previews");
const base = pathToFileURL(path.resolve(__dirname, "../dist/pages/index.html")).href;

async function captureCatalog(page) {
  async function open(route, width = 1440, height = 1080) {
    await page.setViewportSize({ width, height });
    await page.mouse.move(1, 1);
    await page.goto(base + route);
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.getAttribute("html", "data-palette"), "glass");
  }
  async function save(name, clip) {
    await page.mouse.move(1, 1);
    await page.screenshot({ path: path.join(dir, name + ".png"), animations: "disabled", clip });
  }
  await open("#catalog", 1560, 1130);
  const bottom = await page
    .locator("#jump-cards")
    .evaluate((el) => el.getBoundingClientRect().bottom);
  await page.setViewportSize({ width: 1560, height: Math.ceil(bottom) + 24 });
  await save("catalog");
  if (!process.argv.includes("--components")) {
    await open("#overview", 1560, 1140);
    await page.waitForSelector("body[data-view=overview]");
    await save("orbit-overview");
    await open("?tool=appearance", 1440, 1050);
    await page.waitForSelector(".look-dialog [data-palette-choice=glass][aria-pressed=true]");
    await save("appearance");
  }

  // Keep the directory and current section together. Size the shot to the actual content.
  async function section(key, name, width = 1440) {
    await open("?tool=" + key, width, 1160);
    await page.waitForSelector(`[data-lib-tab=${key}][aria-current]`);
    if (key === "actions") await page.click("[data-qa=menu]");
    const height = await page
      .locator(key === "actions" ? "#tk-wave" : "#jump-" + key)
      .evaluate((el) => Math.ceil(el.getBoundingClientRect().bottom) + 16);
    assert(height > 160 && height <= 5000, name + " exceeds viewport");
    await page.setViewportSize({ width, height });
    await save(name);
  }
  await section("cards", "card-library", 1480);
  await page.locator(".dsx-grid").screenshot({
    path: path.join(dir, "dispatch-cards.png"), animations: "disabled",
  });
  await section("operations", "operations", 1480);
  await open("?tool=planner&scene=routes", 1480, 1120);
  await page.locator(".plan-reuse a").first().waitFor();
  await page.locator("#result img").evaluate((img) => img.decode());
  await save("planner-routes");
  await section("tactile", "kit-tactile", 1480);
  for (const kind of ["precision", "choice", "flow"]) await section(kind, "kit-" + kind, 1480);
  await section("actions", "components-actions", 1480);
  await section("loading", "components-loading");
  await section("loading", "components-loading-mobile", 390);
  if (process.argv.includes("--components")) return;
  // Frame shorter examples around their panels so that the sidebar is never cut off.
  for (const [key, name, selector] of [
    ["batch", "components-batch"],
    ["imports", "components-import"],
    ["icons", "icons"],
    ["access", "access"],
    ["charts", "charts", "#oc-analysis"],
  ]) {
    await open("?tool=" + key, 1560);
    await page.waitForSelector(`[data-lib-tab=${key}][aria-current]`);
    const panel = page.locator(selector || "#jump-" + key);
    if (key === "imports") {
      await page.click("#om-sample");
      await page.waitForSelector("#om-finish");
    }
    if (key === "batch") {
      const boxes = panel.locator("[data-bx-id]:enabled");
      await boxes.first().check();
      await boxes.nth(1).check();
    }
    await panel.evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 95));
    const { x, y, width, height } = await panel.boundingBox();
    const pad = name === "charts" ? 10 : 16;
    await save(name, { x: x - pad, y: y - pad, width: width + 2 * pad, height: height + 2 * pad });
  }
}

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(6000);
    await captureCatalog(page);
    if (process.argv.includes("--components")) return;
    await captureRenewal(page, base, dir);
    await captureDetails(page, base, dir);
    console.log("Orbit README previews captured in 黑透白");
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

"use strict";

const assert = require("node:assert/strict");
const path = require("node:path");

async function captureRenewal(page, base, dir) {
  const shot = (name) => ({ path: path.join(dir, name + ".png"), animations: "disabled" });
  async function open(target, route, width, height) {
    // Reset the queue and filters even when navigation would only change the hash.
    await target.goto("about:blank");
    await target.setViewportSize({ width, height });
    await target.mouse.move(1, 1);
    await target.goto(base + route);
    await target.evaluate(() => document.fonts.ready);
    assert.equal(await target.locator("html").getAttribute("data-palette"), "glass");
  }
  async function selectLast() {
    await page.locator(".rn-ticket").last().click();
    await page.mouse.move(1, 1);
    await page.locator("#rn-customer").filter({ hasText: "无界互动" }).waitFor();
  }
  const grid = page.locator(".rn-grid");
  await open(page, "#renewal", 2542, 1277);
  await selectLast();
  await page.screenshot(shot("renewal-wide"));
  await grid.screenshot(shot("renewal-aligned"));
  await page.locator('.rn-tabs [data-tab="done"]').click();
  await page.mouse.move(1, 1);
  await page.locator(".rn-complete").waitFor();
  await grid.screenshot(shot("renewal-done"));

  await open(page, "#pipeline", 2542, 1277);
  const side = page.locator(".pipe-side");
  await side.waitFor();
  await page.screenshot(shot("pipeline-wide"));
  await side.locator(".pipe-task").first().hover();
  await side.screenshot(shot("orbit-pipeline-hover"));

  await open(page, "#renewal", 1440, 960);
  await selectLast();
  await page.screenshot(shot("renewal-desktop"));
  await page.setViewportSize({ width: 1024, height: 1300 });
  await page.locator(".rn-ticket").first().click();
  await page.mouse.move(1, 1);
  await grid.screenshot(shot("renewal-narrow"));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator(".rn-ticket").first().click();
  await page.mouse.move(1, 1);
  await page.locator("#rn-sheet #note").waitFor();
  await page.screenshot(shot("renewal-mobile"));

  const detail = await page
    .context()
    .browser()
    .newPage({ deviceScaleFactor: 2, reducedMotion: "reduce" });
  try {
    await open(detail, "?tool=planner", 1440, 960);
    await detail.locator("#examples").waitFor();
    const clip = await detail
      .locator("#brief .field-grid")
      .first()
      .evaluate((grid) => {
        const first = grid.children[0].getBoundingClientRect();
        const second = grid.children[1].getBoundingClientRect();
        return {
          x: first.left - 13,
          y: first.top - 12,
          width: second.right - first.left + 26,
          height: first.height + 24,
        };
      });
    await detail.screenshot({ ...shot("select-2x"), clip });
  } finally {
    await detail.close();
  }
}

module.exports = { captureRenewal };

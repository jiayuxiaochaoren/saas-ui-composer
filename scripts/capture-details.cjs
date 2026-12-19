"use strict";

const assert = require("node:assert/strict");
const path = require("node:path");

async function captureDetails(page, base, dir) {
  const viewport = { width: 1440, height: 1040 };
  const shot = (name) => ({ path: path.join(dir, name + ".png"), animations: "disabled" });
  async function open(target, route) {
    await target.goto(base + route);
    await target.evaluate(() => document.fonts.ready);
    assert.equal(await target.locator("html").getAttribute("data-palette"), "glass");
  }

  const detail = await page
    .context()
    .browser()
    .newPage({ viewport, deviceScaleFactor: 2, reducedMotion: "reduce" });
  try {
    const dialog = detail.locator("dialog.od-dialog[open]");
    for (const [name, route, trigger, label] of [
      ["schedule", "#schedule", '.sc-block[aria-label*="采购进度回访"]', "采购进度回访"],
      ["lead", "#pipeline", '.deal[data-lead="3"]', "折线实验室"],
      ["receipt", "#overview", "td .client", "RC-60500"],
    ]) {
      await open(detail, route);
      await detail.locator(trigger).first().click();
      await detail.mouse.move(1, 1);
      await dialog.filter({ hasText: label }).waitFor();
      const { x, y, width, height } = await dialog.boundingBox();
      const inset = 5;
      await detail.screenshot({
        ...shot(name + "-detail"),
        clip: { x: x - inset, y: y - inset, width: width + 2 * inset, height: height + 2 * inset },
      });
      await detail.keyboard.press("Escape");
      await dialog.waitFor({ state: "hidden" });
    }
  } finally {
    await detail.close();
  }

  await page.setViewportSize({ width: 1440, height: 1060 });
  await open(page, "?tool=planner&scene=studio");
  const form = page.locator("#brief .component-form");
  await form.locator("summary").click();
  await form.locator('[name="customName"]').waitFor();
  await page.mouse.move(1, 1);
  await page.locator("#result .example-shot img").evaluate((image) => image.decode());
  await page.screenshot(shot("studio-planner"));

  await form.locator('[name="customName"]').fill("旁白音量");
  await form.locator('[name="customKind"]').selectOption("range");
  await form.locator('[name="customAnchor"]').fill("混音面板的音量滑块");
  await page.selectOption("#brief-theme", "glass");
  await page.locator(".plan-bindings").waitFor();
  await page.locator("#result .plan-theme").evaluate(el => el.scrollIntoView({ block: "start" }));
  await page.mouse.move(1, 1);
  await page.locator("#sheet").screenshot(shot("planner-colors"));
}

module.exports = { captureDetails };

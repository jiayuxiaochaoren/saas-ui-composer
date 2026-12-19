"use strict";
const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
const url =
  pathToFileURL(path.resolve(__dirname, "../saas-ui-composer/assets/orbit.html")).href +
  "?tool=cards";
const ids = ["solid", "cutout", "glow", "gradient", "texture", "integrated"];
async function run() {
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const p = await browser.newPage({
      viewport: { width: 1440, height: 920 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(6000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    for (const id of ids) {
      await p.goto(url + "&item=card-" + id);
      await p.waitForSelector("#card-" + id + ":focus");
    }
    await p.goto(url);
    const text = (selector) => p.locator(selector).textContent();
    assert.equal(await p.locator(".dsx-grid article").count(), 6);
    await p.click("#card-cutout button");
    assert.match(await text("[data-send]"), /王彬/);
    assert.match(await text(".dsx-car"), /王彬/);
    const deadlineMarks = () => p.locator("#ops-deadlines .dsx-meter [data-free]").count();
    const originalMarks = await deadlineMarks();
    assert.ok(originalMarks > 0);
    for (const remaining of [2, 1, 0]) {
      await p.click("[data-send]");
      for (const name of ["solid", "cutout"])
        assert.equal(await text("#card-" + name + " strong"), "0" + remaining);
      assert.equal(await p.locator("#card-cutout .dsx-meter [data-free]").count(), remaining);
      assert.equal(await deadlineMarks(), originalMarks);
    }
    assert.ok(await p.isDisabled("[data-send]"));
    for (let i = 0; i < 3; i++) await p.click("[data-recall]");
    assert.match(await text(".dsx-car"), /王彬/);
    const toggle = "#card-glow button";
    await p.click(toggle);
    assert.equal(await p.getAttribute(toggle, "aria-checked"), "false");
    assert.ok(await p.isDisabled("#card-glow input"));
    assert.equal(await text("#card-glow strong"), "0");
    await p.click(toggle);
    await p.locator("#card-glow input").press("ArrowRight");
    assert.equal(await text("#card-glow strong"), "69");
    await p.locator(".dsx-period button").last().click();
    assert.equal(await text("#card-gradient strong"), "¥252,340");
    assert.equal(await p.locator(".dsx-bars i").count(), 6);
    await p.click("#card-texture button");
    assert.doesNotMatch(await text("#card-texture strong"), /\d/);
    await p.click("#card-texture button");
    assert.match(await text("#card-texture strong"), /26,840/);
    await p.click('[data-hour-index="3"]');
    await p.keyboard.press("ArrowRight");
    await p.mouse.move(0, 0);
    assert.equal(await text("#card-integrated strong"), "248");
    await p.hover('[data-hour-index="5"]');
    assert.equal(await text("#card-integrated strong"), "183");
    await p.mouse.move(0, 0);
    assert.equal(await text("#card-integrated strong"), "248");
    const paint = () =>
      p.evaluate(() => [
        getComputedStyle(document.querySelector("#card-solid .dsx-face")).backgroundColor,
        getComputedStyle(document.querySelector("#card-cutout .dc-entry")).backgroundColor,
        getComputedStyle(document.querySelector("#card-glow .dsx-face"), "::before")
          .backgroundImage,
        getComputedStyle(document.querySelector("#card-gradient .dsx-face")).backgroundImage,
        getComputedStyle(document.querySelector(".dsx-foil")).stroke,
        getComputedStyle(document.querySelector(".dsx-chart")).color,
      ]);
    const initial = await paint();
    await p.click('#top [data-do="appearance"]');
    await p.click('.look-dialog [data-palette-choice="logistics"]');
    await p.keyboard.press("Escape");
    const after = await paint();
    initial.forEach((color, i) => assert.notEqual(color, after[i], ids[i]));
    assert.equal(await text("#card-glow strong"), "69");
    for (const width of [320, 375, 640, 740, 890, 1024, 1230, 1440, 1920]) {
      await p.setViewportSize({ width, height: 850 });
      const problems = await p.evaluate(() => {
        const result = [];
        for (const el of document.querySelectorAll(
          ".dsx-face,.dsx-head,.dsx-grid,.dsx-value,.dsx-plot",
        )) {
          if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
            result.push(el.className);
        }
        const rect = (s) => document.querySelector(s).getBoundingClientRect();
        const button = rect("#card-cutout button"),
          entry = rect("#card-cutout .dc-entry");
        if (
          Math.abs(button.right - entry.right) > 1 ||
          Math.abs(button.bottom - entry.bottom) > 1 ||
          rect(".dsx-meter").bottom > entry.top - 4
        )
          result.push("vehicle picker");
        const label = rect("#card-glow .dsx-caption"),
          sun = rect("#card-glow label");
        if (label.bottom > sun.top - 4) result.push("lighting control");
        return result;
      });
      assert.deepEqual(problems, [], "width " + width + " " + problems.join(" "));
    }
    assert.deepEqual(errors, []);
    console.log(
      engine.name() +
        " six card scenarios, deep links, interactions, theme and responsive checks passed",
    );
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

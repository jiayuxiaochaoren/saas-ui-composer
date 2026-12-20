"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");
const { themes } = require("../saas-ui-composer/scripts/themes.js");
const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
const url = pathToFileURL(path.resolve(__dirname, "../saas-ui-composer/assets/orbit.html")).href;

// Inspect rendered paint, not the variables on <html>. In particular, gradient stops
// can still contain their own hard-coded colors after a successful palette change.
function paint() {
  const style = (s) => getComputedStyle(document.querySelector(s));
  const surface = (s) => [style(s).backgroundColor, style(s).backgroundImage].join(" ");
  const selected = '[data-dc-case][aria-pressed="true"]';
  return {
    flag: surface("#dc-flag"),
    summary: surface("#dc-summary"),
    ribbon: Array.from(
      document.querySelectorAll(".dc-ribbon stop"),
      (stop) => getComputedStyle(stop).stopColor,
    ).join(" "),
    action: surface("[data-dc-claim]"),
    selected: surface(selected) + style(selected).borderTopColor,
    trend: style("#dc-volume svg path[stroke]").stroke,
  };
}

async function run() {
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const p = await browser.newPage({
      viewport: { width: 1440, height: 950 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(10000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(url + "?tool=cards", { timeout: 30000 });
    const claim = p.locator("[data-dc-claim]");
    const flag = p.locator("#dc-flag");
    const counts = () => p.locator("#dc-flag strong,.dc-hero strong").allTextContents();
    const appearance = p.locator('#top [data-do="appearance"]');
    const choice = (key) => p.locator(`.look-dialog [data-palette-choice="${key}"]`);
    async function closeAppearance() {
      await p.keyboard.press("Escape");
      await p.locator("dialog[open]").waitFor({ state: "hidden" });
    }
    await claim.press("Enter");
    await flag.press("Enter");
    await p.waitForSelector('[data-dc-case="1"]:focus');
    await appearance.click();
    assert.equal(await p.locator(".look-dialog [data-palette-choice]").count(), Object.keys(themes).length);
    const samples = [];
    for (const [key, theme] of Object.entries(themes)) {
      await choice(key).click();
      assert.equal(await choice(key).getAttribute("aria-pressed"), "true", key);
      assert.equal(await p.getAttribute("html", "data-palette"), key);
      assert.equal(await p.getAttribute("html", "data-mode"), theme.mode);
      assert.deepEqual(await counts(), ["02", "02"], key);
      assert.equal(await p.locator('[data-dc-case="0"][data-mine]').count(), 1, key);
      assert.equal(await p.getAttribute('[data-dc-case="1"]', "aria-pressed"), "true", key);
      // Read final paint after the live palette change.
      await p.evaluate(() =>
        Promise.allSettled(
          document
            .querySelector(".dc-service")
            .getAnimations({ subtree: true })
            .filter((a) => a instanceof CSSTransition)
            .map((a) => a.finished),
        ),
      );
      samples.push(await p.evaluate(paint));
    }
    const accents = new Set(Object.values(themes).map((t) => t.tokens.accent));
    for (const part of Object.keys(samples[0])) {
      const unique = new Set(samples.map((s) => s[part]));
      assert.ok(unique.size >= accents.size, part + " only has " + unique.size + " color schemes");
    }
    await closeAppearance();
    await claim.press("Space");
    await flag.press("Enter");
    await p.waitForSelector('[data-dc-case="2"]:focus');
    await claim.press("Enter");
    assert.deepEqual(await counts(), ["00", "00"]);
    await appearance.click();
    await choice("glass").click();
    await closeAppearance();
    assert.equal(await p.textContent("#dc-flag small"), "全部已接手");
    assert.deepEqual(await counts(), ["00", "00"]);
    await claim.press("Enter");
    assert.deepEqual(await counts(), ["01", "01"]);
    assert.equal(await p.locator("[data-dc-case][data-mine]").count(), 2);
    assert.deepEqual(errors, []);
    console.log(engine.name(), samples.length, "live palettes, card paints, queue and undo passed");
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

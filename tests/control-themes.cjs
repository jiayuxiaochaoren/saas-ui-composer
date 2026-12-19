"use strict";
const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const { themes } = require("../saas-ui-composer/scripts/themes.js");

// Check final rendered paint including derived elements, SVG and dynamic job states.
// Content artwork in the comparison slider retains its original media colors.
const marks = [
  [".pk-track button", "backgroundColor", "on-primary", "::before"],
  [".pk-track button", "borderTopColor", "primary", "::before"],
  [".pk-stars [aria-checked=true] svg", "fill", "primary"],
  [".pk-segments i", "backgroundColor", "chart-2-ink", "::after"],
  [".pk-art b", "borderTopColor", "chart-2-ink"],
  [".tk-bars .tk-before", "backgroundColor", "chart-2-ink"],
  [".tk-divider svg", "backgroundColor", "primary"],
  [".tk-divider svg", "color", "on-primary"],
  [".tk-divider", "backgroundColor", "primary", "::before"],
  [".tk-server", "color", "accent"],
  [".tk-tick input:checked + span", "backgroundColor", "accent"],
  [".tk-toggle input:checked", "backgroundColor", "accent"],
  [".ck-stripe .ck-on", "backgroundColor", "primary"],
  [".ck-arc", "stroke", "chart-2-ink"],
  [".ck-hand:last-child", "fill", "chart-2-ink"],
  [".ck-options [aria-pressed=true]", "color", "accent"],
  [".ck-options [aria-pressed=true]", "backgroundColor", "tint"],
  [".fk-name svg", "color", "accent"],
  [".fk-file .fk-icon", "color", "accent"],
  [".ld-job .ld-file svg", "color", "primary"],
  [".ld-stages [data-filled] b", "backgroundColor", "primary"],
  [".ld-stages [data-filled] b", "color", "on-primary"],
  [".ld-matrix i:not(.ld-failed)", "backgroundColor", "chart-2-ink"],
  [".ld-matrix .ld-failed", "backgroundColor", "warning-ink"],
  [".ld-signal i", "backgroundColor", "chart-3-ink"],
  [".ld-spark i", "backgroundColor", "chart-2-ink"],
  [".ld-symbol .ui-scan", "backgroundColor", "primary", "::after"],
  [".ld-symbol .ui-orbit i:nth-child(2)", "backgroundColor", "chart-2-ink"],
  [".qa-badge[data-state=draft]", "color", "accent"],
  ["#ax-stream [data-notice=export] i", "color", "accent"],
  [".om-head [aria-current] span", "backgroundColor", "primary"],
  [".bx-picked", "backgroundColor", "tint"],
  [".oc-gauge path", "stroke", "accent"],
];

async function inspect({ marks, key, tokens }) {
  orbitLook.apply(key);
  const catalog = document.querySelector("#catalog");
  await Promise.allSettled(
    catalog
      .getAnimations({ subtree: true })
      .filter((a) => a instanceof CSSTransition)
      .map((a) => a.finished),
  );
  const errors = [];
  for (const [selector, property, role, pseudo] of marks) {
    const element = catalog.querySelector(selector);
    if (!element || !element.getClientRects().length) {
      errors.push("missing " + selector);
      continue;
    }
    const actual = getComputedStyle(element, pseudo)[property];
    const expected =
      "rgb(" +
      tokens[role]
        .slice(1)
        .match(/../g)
        .map((x) => parseInt(x, 16))
        .join(", ") +
      ")";
    if (actual !== expected) errors.push([selector, property, role, expected, actual]);
  }
  return errors;
}

async function run() {
  const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(10000);
    await page.goto(
      pathToFileURL(path.resolve(__dirname, "../index.html")).href + "?tool=precision",
    );
    await page.locator(".pk-stars button").nth(2).press("Enter");
    await page.locator("[data-bx-id]:enabled").first().check();
    await page.click("#ld-stages .ld-foot button");
    await page.mouse.move(1, 1);
    await page.waitForSelector('#ld-stages[data-state="done"]');
    const widths = [1440, 390];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      for (const [key, { tokens }] of Object.entries(themes)) {
        const issues = await page.evaluate(inspect, { marks, key, tokens });
        assert.deepEqual(issues, [], width + " / " + key + " " + JSON.stringify(issues));
      }
      assert.equal(await page.textContent(".pk-stars + .pk-line output"), "3 / 5");
      assert.equal(await page.locator("[data-bx-id]:checked").count(), 1);
    }
    assert.deepEqual(errors, []);
    console.log(
      engine.name(),
      Object.keys(themes).length,
      "palettes x",
      widths.length,
      "widths x",
      marks.length,
      "control colors passed",
    );
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

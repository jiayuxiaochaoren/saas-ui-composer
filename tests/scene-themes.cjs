"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");
const { themes } = require("../saas-ui-composer/scripts/themes.js");
const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
const url = pathToFileURL(path.resolve(__dirname, "../index.html")).href;

function inspect({ scene, tokens }) {
  const root = document.querySelector("#ml-" + scene);
  const one = (selector) => root.querySelector(selector);
  const errors = [];
  const probe = document.createElement("span");
  document.body.append(probe);
  const check = (selector, property, expected) => {
    probe.style.color = expected;
    const color = getComputedStyle(probe).color;
    const actual = getComputedStyle(one(selector))[property];
    if (actual !== color) errors.push({ selector, property, actual, color });
  };
  if (scene === "revenue") {
    check(".rev-current", "stroke", tokens.primary);
    check("#rev-wash stop", "stopColor", tokens.primary);
    check(".rev-history", "stroke", tokens.muted);
    check(".rev-cursor i", "backgroundColor", tokens.primary);
    check(".rev-ratio i:nth-child(2)", "backgroundColor", tokens["chart-2-ink"]);
    check(".rev-ratio i:nth-child(3)", "backgroundColor", tokens["chart-3-ink"]);
  } else if (scene === "space") {
    const pin = '.sl-marker[aria-pressed="true"] > span';
    check(pin, "backgroundColor", tokens.primary);
    check(pin, "color", tokens["on-primary"]);
    check('.sl-room[aria-pressed="true"]', "backgroundColor", tokens.tint);
    check(".sl-progress", "stroke", tokens.accent);
    check(".sl-knob", "fill", tokens.accent);
  } else {
    check(".cl-piece:nth-of-type(2)", "stroke", tokens.primary);
    check(".cl-piece:nth-of-type(3)", "stroke", tokens["chart-2-ink"]);
    check(".cl-piece:nth-of-type(4)", "stroke", tokens["chart-3-ink"]);
    const neutral = tokens["chart-neutral-ink"];
    check(
      ".cl-piece:nth-of-type(5)",
      "stroke",
      `color-mix(in srgb, ${neutral} 48%, ${tokens.ink})`,
    );
    check(".cl-needle path", "fill", tokens.ink);
    check('[data-cl-filter="unpaid"]', "color", tokens.accent);
  }
  probe.remove();
  // The selected object, filters, measurements and unsaved edits must survive in place.
  const state = Array.from(
    root.querySelectorAll("button[aria-pressed=true],input,[role=slider]"),
    (el) => [el.textContent, el.value, el.checked, el.getAttribute("aria-valuetext")],
  );
  return { errors, state };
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
    p.setDefaultTimeout(8000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(url + "?tool=motion&case=revenue");
    const press = (s, key = "Enter") => p.locator(s).press(key);
    async function cycle(scene) {
      const snapshot = (key) => p.evaluate(inspect, { scene, tokens: themes[key].tokens });
      const initial = await snapshot("glass");
      await press('#top [data-do="appearance"]');
      for (const key of [...Object.keys(themes), "glass"]) {
        await press(`.look-dialog [data-palette-choice="${key}"]`);
        assert.equal(await p.getAttribute("html", "data-palette"), key);
        const { errors, state } = await snapshot(key);
        assert.deepEqual(errors, [], scene + " " + key + ": " + JSON.stringify(errors));
        assert.deepEqual(state, initial.state, scene + " changed on " + key);
      }
      await p.keyboard.press("Escape");
      await p.locator("dialog[open]").waitFor({ state: "hidden" });
    }

    await press('[data-rev-type="新购"]');
    await press(".rev-plot", "Home");
    await cycle("revenue");
    assert.match(await p.innerText(".rev-rows h3"), /^11\/01/);
    await press("[data-ml-scene=space]");
    await press('[data-sl-room="1"]');
    await press(".sl-dial", "End");
    await cycle("space");
    assert.equal(await p.innerText(".sl-name"), "云杉工位区");
    await press(".sl-undo");
    assert.equal(await p.getAttribute(".sl-dial", "aria-valuenow"), "23");
    await press("[data-ml-scene=cash]");
    await press('[data-cl-group="1"]');
    await press("[data-cl-filter=unpaid]");
    await press(".cl-range", "ArrowRight");
    await cycle("cash");
    assert.equal(await p.inputValue(".cl-range"), "28500");
    await press("[data-cl-undo]");
    assert.equal(await p.inputValue(".cl-range"), "28000");
    assert.deepEqual(errors, []);
    console.log(
      engine.name(),
      Object.keys(themes).length,
      "live palettes × 3 scenes, SVG paints, filters, drafts and undo passed",
    );
  } finally {
    await browser.close();
  }
}

run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

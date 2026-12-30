"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const file = require("node:path").resolve(process.env.TEST_COMPOSER_DIR || __dirname+"/../saas-ui-composer","scripts/plot.js");
const engine = process.env.ORBIT_BROWSER || (process.env.DELIVERY_BROWSER === "1" && (process.env.ENGINE || "chromium"));

test("static charts and sparklines still scale proportionally", () => {
  const plot = require(file);
  for (const svg of [plot.svg({ values:[1,2] }), plot.spark([1,2])])
    assert.match(svg, /max-width:100%;height:auto/);
});

if (engine) test("mounted charts fit successive container widths without resize errors", async t => {
  const browser = await require("playwright")[engine].launch({
    executablePath: engine === "webkit" ? process.env.WEBKIT_PATH : process.env.CHROMIUM_PATH
  });
  t.after(() => browser.close());
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.setContent('<!doctype html><main style="width:640px"></main>');
  await page.addScriptTag({ path:file });
  const widths = [640,420,320.65,853.25,244,375,640];
  const result = await page.evaluate(async widths => {
    const notices = [], sizes = [];
    // Some engines report observer loops only to the window.
    window.addEventListener("error", e => notices.push(e.message));
    const host = document.querySelector("main");
    const chart = OrbitPlot.mount(host, { values:[0,1,2], compare:[3,2,4], height:216 });
    for (const width of widths) {
      host.style.width = width + "px";
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const svg = host.querySelector("svg");
      sizes.push([svg.viewBox.baseVal.width, svg.clientWidth, svg.clientHeight, svg.querySelectorAll("[data-o-series] path").length]);
    }
    chart.destroy();
    return { notices, sizes };
  }, widths);
  assert.deepEqual({ errors, notices:result.notices }, { errors:[], notices:[] });
  assert.deepEqual(result.sizes, widths.map(Math.round).map(w => [w,w,216,2]));
});

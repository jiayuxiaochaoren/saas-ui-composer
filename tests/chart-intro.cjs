"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");
const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
const asset = (name) =>
  pathToFileURL(path.resolve(__dirname, "../saas-ui-composer/assets/", name + ".html")).href;
async function run() {
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const p = await browser.newPage({
      reducedMotion: "no-preference",
      viewport: { width: 1440, height: 880 },
    });
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on("pageerror", (error) => errors.push(error.message));
    await p.addInitScript(() => {
      const observed = new WeakSet();
      window.intros = [];
      const sample = () => {
        for (const a of document.getAnimations()) {
          if (!a.id.startsWith("orbit-intro-") || observed.has(a)) continue;
          observed.add(a);
          const target = a.effect.target;
          intros.push([
            a.id.slice(12),
            a.effect.getComputedTiming().endTime,
            target.matches("button,output,text,input"),
          ]);
        }
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    const open = async (route) => p.goto(asset("orbit") + route);
    const wait = (key) => p.waitForFunction((k) => intros.some(([id]) => id === k), key);
    const count = (key) => p.evaluate((k) => intros.filter(([id]) => !k || id === k).length, key);
    const settle = () =>
      p.waitForFunction(
        () => !document.getAnimations().some((a) => a.id.startsWith("orbit-intro-")),
      );
    const frames = () =>
      p.evaluate(
        () =>
          new Promise((r) =>
            requestAnimationFrame(() =>
              requestAnimationFrame(() => requestAnimationFrame(() => r(true))),
            ),
          ),
      );
    const replay = p.locator("[data-chart-replay]");
    await open("?tool=charts");
    await wait("library-mix");
    await settle();
    for (const name of ["line", "mix", "days", "plans", "goal", "bridge"])
      assert((await count("library-" + name)) > 0, name);
    assert.equal(await count("desk-volume"), 0);
    assert.equal(await count("library-bins"), 0);
    assert(
      await p.evaluate(() => intros.every(([, ms, interactive]) => ms <= 600 && !interactive)),
    );
    const boxes = () =>
      p.locator(".lib-columns button,.lib-ring b,.lib-kpi").evaluateAll((nodes) =>
        nodes.map((el) => {
          const r = el.getBoundingClientRect();
          return [r.x, r.y, r.width, r.height, el.textContent];
        }),
      );
    const before = await boxes();
    await replay.click();
    await p.waitForFunction(() => intros.filter(([id]) => id === "library-mix").length === 2);
    assert.deepEqual(await boxes(), before);
    await p.locator(".lib-columns button").first().focus();
    assert.equal(
      await p
        .locator(".lib-columns")
        .evaluate(
          (el) =>
            el.getAnimations({ subtree: true }).filter((a) => a.id.startsWith("orbit-intro"))
              .length,
        ),
      0,
    );
    await p.click('[data-lib-days="7"]');
    await frames();
    assert.equal(await p.locator(".lib-columns button").count(), 7);
    assert.equal(await count("library-mix"), 2);
    await p.locator(".oc-bins").scrollIntoViewIfNeeded();
    await wait("library-bins");
    await p.click('[data-lib-tab="cards"]');
    await wait("dock-revenue");
    await wait("dock-inbound");
    await p.locator(".dc-dots").scrollIntoViewIfNeeded();
    await wait("desk-wait");
    await settle();
    assert.equal(await count("desk-volume"), 1);
    await p.click('[data-lib-tab="charts"]');
    await frames();
    assert.equal(await count("library-mix"), 2);
    await p.setViewportSize({ width: 390, height: 810 });
    await replay.scrollIntoViewIfNeeded();
    await replay.click();
    await frames();
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1),
      false,
    );
    await p.emulateMedia({ reducedMotion: "reduce" });
    await settle();
    assert(!(await replay.isVisible()));
    await open("?tool=charts");
    await frames();
    assert.equal(await count(), 0);
    await p.emulateMedia({ reducedMotion: "no-preference" });
    await open("#overview");
    await wait("overview-trend");
    await settle();
    assert.equal(await count("overview-mix"), 1);
    await p.click('[data-plot="bar"]');
    await p.click('[data-plot="line"]');
    await frames();
    assert.equal(await count("overview-trend"), 1);
    await p.goto(asset("home"));
    await p.locator(".usage .chart").scrollIntoViewIfNeeded();
    await wait("home-overview");
    assert.deepEqual(errors, []);
    console.log(
      engine.name(),
      "chart intros: first view + scroll, stable labels, replay, interaction cancel, filter and navigation, mobile, reduced motion, overview and energy passed",
    );
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

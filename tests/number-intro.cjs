"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");
const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
const url = pathToFileURL(path.resolve(__dirname, "../saas-ui-composer/assets/orbit.html")).href;
const overview = ".money-tiles .headline strong";
const cards = "#dc-money .dc-account strong";
const income = "#lib-charts .lib-kpi > b";
const count = "#lib-charts .lib-ring > b";

async function run() {
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const p = await browser.newPage({
      reducedMotion: "no-preference",
      viewport: { width: 1440, height: 900 },
    });
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on("pageerror", (error) => errors.push(error.message));
    // Sample the live document. A scheduled entrance that never paints does not count.
    await p.addInitScript(
      (selectors) => {
        const seen = new WeakSet();
        window.rolls = [];
        window.running = () =>
          document.getAnimations().filter((a) => a.id.startsWith("orbit-number-"));
        window.values = (sel) =>
          Array.from(document.querySelectorAll(sel), (el) => [
            el.textContent,
            el.offsetWidth,
            el.offsetHeight,
          ]);
        function sample() {
          for (const a of running()) {
            if (seen.has(a) || a.playState !== "running") continue;
            seen.add(a);
            const target = a.effect.target;
            const sel = selectors.find((s) => target.closest(s));
            const duration = a.effect.getComputedTiming().duration;
            rolls.push({
              sel,
              source: sel && values(sel),
              animated: duration > 0 && duration < Infinity && a.effect.getKeyframes().length > 1,
            });
          }
          requestAnimationFrame(sample);
        }
        requestAnimationFrame(sample);
      },
      [overview, cards, income, count],
    );
    const idle = async () => {
      // Give IntersectionObserver and the next paint a chance to run after each navigation.
      await p.evaluate(async () => {
        for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
      });
      await p.waitForFunction(() => !running().length);
    };
    const total = (sel) => p.evaluate((s) => rolls.filter((r) => r.sel === s).length, sel);
    const check = async (sel, prior = 0) => {
      await p.waitForFunction(
        ([s, n]) => rolls.filter((r) => r.sel === s).length > n,
        [sel, prior],
      );
      await idle();
      const result = await p.evaluate(
        ([s, n]) => ({ end: values(s), samples: rolls.filter((r) => r.sel === s).slice(n) }),
        [sel, prior],
      );
      for (const item of result.samples) {
        assert(item.animated, sel + " needs real keyframes");
        assert.deepEqual(item.source, result.end, sel + " text and reserved space during motion");
      }
      return result.end.map(([value]) => value);
    };
    await p.goto(url + "#overview");
    const amounts = await check(overview);
    assert.equal(amounts.length, 4);
    const first = await total(overview);
    await p.click('.money-tiles [data-money="续费"]');
    await idle();
    assert.equal(await total(overview), first);

    // Exercise the ledger and service queue in a single visible replay, below the depot samples.
    await p.setViewportSize({ width: 1440, height: 1650 });
    await p.goto(url + "?tool=cards");
    assert.deepEqual(await check(cards), amounts);
    assert.equal(await total(income), 0);
    // Pause a real replay mid-frame. Only the decorative reel may show intermediate digits.
    const original = await total(cards);
    await p.click("[data-card-replay]");
    await p.waitForFunction(
      ([sel, prior]) => rolls.filter((r) => r.sel === sel).length > prior && running().length > 0,
      [cards, original],
    );
    const mid = await p.evaluate((selector) => {
      for (const a of running()) {
        a.pause();
        a.currentTime = 130;
      }
      const target = document.querySelector(selector);
      const queue = document.querySelector(".dc-hero strong");
      const reels = [...target.querySelectorAll("[data-roll]")];
      const result = {
        text: target.textContent,
        rolls: reels.some((el) => el.dataset.roll.length > 0),
        masked:
          reels.length > 0 &&
          reels.every(
            (el) =>
              el.closest("[aria-hidden=true]") &&
              getComputedStyle(el.parentNode).clipPath !== "none",
          ),
        queue: queue.textContent,
        live: [...queue.querySelectorAll("[data-roll]")].map((el) => el.dataset.roll),
      };
      target.closest("button").focus({ preventScroll: true });
      result.settled = !target.querySelector(".orbit-figure");
      document.querySelector("[data-dc-claim]").click();
      for (const a of running()) a.finish();
      return result;
    }, cards);
    assert.deepEqual(mid, {
      text: amounts[0],
      rolls: true,
      masked: true,
      queue: "03",
      live: ["", ""],
      settled: true,
    });
    assert.deepEqual(await check(cards, original), amounts);
    assert.equal(await p.textContent(".dc-hero strong"), "02");
    assert.equal(await p.textContent("#dc-flag strong"), "02");
    await p.click("[data-card-replay]");
    await idle();
    assert.equal(await p.textContent(".dc-hero strong"), "02");
    assert.equal(await p.locator(".orbit-figure").count(), 0);
    const entries = await total(cards);
    await p.setViewportSize({ width: 1440, height: 900 });
    await p.click('[data-lib-tab="charts"]');
    const before = await check(income);
    assert.match(before[0], /^¥[\d,]+$/);
    const rows = await check(count);
    assert.match(rows[0], /^\d+ 笔$/);
    const n = await total(income);
    const m = await total(count);
    await p.click("[data-chart-replay]");
    assert.deepEqual(await check(income, n), before);
    assert.deepEqual(await check(count, m), rows);
    const previous = [await total(income), await total(count)];
    await p.click('[data-lib-days="7"]');
    await idle();
    assert.notEqual(await p.textContent(income), before[0]);
    assert.notEqual(await p.textContent(count), rows[0]);
    assert.deepEqual([await total(income), await total(count)], previous);
    await p.click('[data-lib-tab="cards"]');
    await idle();
    assert.equal(await total(cards), entries);
    await p.click('[data-lib-tab="charts"]');
    await idle();
    assert.deepEqual([await total(income), await total(count)], previous);

    await p.setViewportSize({ width: 390, height: 850 });
    await p.goto(url + "?tool=charts");
    assert.deepEqual(await check(income), before);
    await p.emulateMedia({ reducedMotion: "reduce" });
    for (const route of ["#overview", "?tool=cards", "?tool=charts"]) {
      await p.goto(url + route);
      await idle();
      assert.equal(await p.evaluate(() => rolls.length), 0, route);
      assert.equal(await p.locator(".lib-replay:visible").count(), 0);
    }
    assert.equal(await p.textContent(income), before[0]);
    assert.deepEqual(errors, []);
    console.log(
      engine.name(),
      "Number entrances: stable totals, replay, filters, return, mobile and reduced motion passed",
    );
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

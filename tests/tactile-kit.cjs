"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");
const engine = process.env.ENGINE === "webkit" ? webkit : chromium;

async function run() {
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const p = await browser.newPage({
      viewport: { width: 1440, height: 970 },
      reducedMotion: "no-preference",
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    p.setDefaultTimeout(3800);
    const url = pathToFileURL(
      path.resolve(
        __dirname,
        process.env.OFFLINE ? "../saas-ui-composer/assets/orbit.html" : "../index.html",
      ),
    );
    const open = async (theme) => {
      await p.goto(`${url.href}?tool=tactile&theme=${theme}`);
      await p.waitForSelector("#jump-tactile .kit-cell");
      assert.equal(await p.locator("#jump-tactile .kit-cell").count(), 12);
    };
    const get = (s) => p.locator("#tk-" + s);
    const value = (s) => get(s).textContent();
    await open("glass");
    const sw = get("focus input");
    const before = await sw.boundingBox();
    await sw.press("Space");
    assert.match(await value("focus small"), /恢复/);
    assert(
      await get("focus .tk-sky").evaluate((el) => el.getAnimations({ subtree: true }).length > 0),
    );
    assert.deepEqual(await sw.boundingBox(), before);
    await sw.press("Space");
    assert.match(await value("focus small"), /静音/);

    const tasks = get("steps input"),
      all = tasks.first();
    assert(await all.evaluate((el) => el.indeterminate));
    await all.press("Space");
    assert.equal(await value("steps output"), "3 / 3");
    await all.press("Space");
    assert.equal(await value("steps output"), "0 / 3");
    await tasks.nth(2).check();
    assert(await all.evaluate((el) => el.indeterminate));

    const seek = get("wave input");
    await seek.press("End");
    assert.equal(await value("wave output"), "02:00");
    assert(await get("wave button").last().isDisabled());
    await get("wave button").first().click();
    assert.equal(await value("wave output"), "01:55");
    await seek.press("Home");
    assert.equal(await value("wave output"), "00:00");
    assert(await get("wave button").first().isDisabled());
    await seek.click();
    assert.equal(await value("wave output"), "01:00");

    const hold = get("hold .tk-hold");
    await hold.click();
    assert.match(await hold.textContent(), /确认暂停/);
    await get("hold button").last().click();
    await hold.press("Enter");
    await p.keyboard.press("Escape");
    assert.match(await hold.textContent(), /长按暂停/);
    await hold.hover();
    await p.mouse.down();
    await p.waitForSelector(".tk-hold[data-progress=ready]");
    assert.equal(await value("hold .tk-state"), "分配中");
    await p.mouse.up();
    assert.equal(await value("hold .tk-state"), "已暂停");
    await hold.hover();
    await p.mouse.down();
    await p.mouse.move(10, 10, { steps: 4 });
    await p.mouse.up();
    assert.match(await hold.textContent(), /长按恢复/);
    await hold.press("Enter");
    await hold.press("Enter");
    assert.equal(await value("hold .tk-state"), "分配中");

    const sync = get("sync input");
    await sync.press("Space");
    assert.equal(await sync.getAttribute("aria-busy"), "true");
    await p.keyboard.press("Space");
    assert(await sync.isChecked());
    await p.waitForSelector("#tk-sync[data-backup=failed]");
    assert(!(await sync.isChecked()));
    await get("sync button").click();
    await p.waitForSelector("#tk-sync[data-backup=enabled]");
    assert(await sync.isChecked());
    assert.equal(await sync.getAttribute("aria-busy"), null);
    await sync.press("Space");
    await p.waitForSelector("#tk-sync[data-backup=off]");

    const boxes = get("cap input");
    await boxes.nth(1).check();
    assert(await boxes.nth(2).isDisabled());
    await boxes.nth(0).uncheck();
    assert(await boxes.nth(2).isEnabled());
    await boxes.nth(2).check();
    assert(await boxes.nth(0).isDisabled());

    const tier = get("tier input");
    await tier.press("End");
    assert.equal(await tier.getAttribute("aria-valuetext"), "90 天");
    assert.match(await value("tier .tk-estimate small"), /180 GB/);
    await tier.press("Home");
    assert.equal(await value("tier output"), "1 天");
    await tier.click();
    assert.equal(await value("tier output"), "14 天");

    const dial = get("tools .tk-open");
    await dial.press("Enter");
    assert.equal(await dial.getAttribute("aria-expanded"), "true");
    await get("dates button").first().press("Escape");
    assert.equal(await dial.getAttribute("aria-expanded"), "false");
    await dial.click();
    await get("dates button").last().click();
    assert.equal(await value("tools output"), "提前 7 天提醒");
    assert.equal(await dial.getAttribute("aria-expanded"), "false");

    const chain = get("linked input");
    await chain.last().check();
    await chain.first().uncheck();
    assert(await chain.last().isDisabled());
    await chain.first().check();
    assert(await chain.last().isChecked());
    assert.match(await value("linked [role=status]"), /2 类/);

    const deps = get("deps input");
    await deps.first().uncheck();
    assert(!(await deps.last().isChecked()));
    assert(await deps.last().isDisabled());
    await deps.first().check();
    assert(!(await deps.last().isChecked()));
    await deps.last().check();

    const split = get("split input");
    const handleFits = () =>
      get("split .tk-divider svg").evaluate((el) => {
        const grip = el.getBoundingClientRect(),
          card = el.closest(".kit-cell").getBoundingClientRect();
        return grip.left - card.left >= 12 && card.right - grip.right >= 12;
      });
    await split.press("End");
    assert(await handleFits());
    assert.equal(await value("split output"), "100% · 0%");
    await split.press("Home");
    assert(await handleFits());
    assert.equal(await value("split output"), "0% · 100%");
    await split.press("ArrowRight");
    assert.equal(await value("split output"), "1% · 99%");
    const plus = get("vote button").first();
    for (let i = 0; i < 6; i++) await plus.press("Space");
    assert.equal(await value("vote output"), "33 票");
    assert.equal(await plus.getAttribute("aria-disabled"), "true");
    await get("vote button").last().click();
    assert.equal(await value("vote output"), "32 票");
    assert.equal(await get("vote .tk-vote span").count(), 0);
    await p.emulateMedia({ reducedMotion: "reduce" });
    await open("stats");
    await sw.press("Space");
    await plus.press("Space");
    assert.equal(await get("vote .tk-vote span").count(), 0);
    assert.equal(
      await get("focus .tk-sky").evaluate((el) => el.getAnimations({ subtree: true }).length),
      0,
    );
    await dial.click();
    for (const width of [320, 390, 641, 768, 979, 1024, 1280, 1440, 1680, 2560]) {
      await p.setViewportSize({ width, height: 830 });
      const faults = await p.evaluate(async () => {
        await document.fonts.ready;
        const errors = [];
        for (const card of document.querySelectorAll("#jump-tactile .kit-cell")) {
          const box = card.getBoundingClientRect();
          if (box.left < 0 || box.right > innerWidth + 1 || card.scrollWidth > card.clientWidth + 1)
            errors.push(card.id + " overflow");
          for (const el of card.querySelectorAll(
            "input,button,label,output,.tk-row,.tk-estimate,.tk-state",
          )) {
            const r = el.getBoundingClientRect();
            if (!r.width) continue;
            if (
              r.left < box.left + 12 ||
              r.right > box.right - 12 ||
              el.scrollWidth > el.clientWidth + 1
            )
              errors.push(card.id + " " + el.outerHTML.slice(0, 78));
          }
        }
        return errors;
      });
      assert.deepEqual(faults, [], JSON.stringify({ width, faults }));
    }
    if (engine === chromium) {
      await p.emulateMedia({ forcedColors: "active" });
      const display = await seek.evaluate((input) => getComputedStyle(input).opacity);
      assert.equal(display, "1");
      await seek.press("End");
      assert.equal(await value("wave output"), "02:00");
    }
    assert.deepEqual(errors, []);
    console.log(
      engine.name(),
      "12 tactile controls, motion + reduced motion, retry, keyboard, holds and 10 widths passed",
    );
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

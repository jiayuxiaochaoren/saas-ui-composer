"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

const url = pathToFileURL(path.resolve(__dirname, "../index.html")).href + "?tool=motion&case=";
async function run() {
  const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(3800);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.route(/^https?:/, (route) => {
      errors.push(route.request().url());
      return route.abort();
    });
    const lab = page.locator("#jump-motion");
    const one = (selector) => lab.locator(selector);
    const enter = (selector) => one(selector).press("Enter");
    const text = (selector) => one(selector).innerText();
    async function checkScene(id) {
      assert.equal(await one(".ml-screen:visible").getAttribute("id"), "ml-" + id);
      assert.equal(
        await one("[data-ml-scene][aria-pressed=true]").getAttribute("aria-controls"),
        "ml-" + id,
      );
      const hazards = await lab.evaluate(async (root) => {
        await document.fonts.ready;
        const { left, right } = root.getBoundingClientRect();
        const problems = [];
        if (document.documentElement.scrollWidth > innerWidth + 1) problems.push("document");
        for (const el of [root, ...root.querySelectorAll("*")]) {
          if (!el.clientWidth) continue;
          const rect = el.getBoundingClientRect();
          if (
            el.scrollWidth > el.clientWidth + 1 ||
            rect.left < left - 1 ||
            rect.right > right + 1
          ) {
            problems.push(el.outerHTML.slice(0, 64));
          }
        }
        return problems;
      });
      assert.deepEqual(
        hazards,
        [],
        id + " at " + page.viewportSize().width + "px: " + hazards.join(", "),
      );
    }
    async function open(id) {
      await page.goto(url + id);
      await page.waitForSelector("[data-lib-tab=motion][aria-current]");
      await checkScene(id);
    }
    async function select(id) {
      await enter("[data-ml-scene=" + id + "]");
      await checkScene(id);
    }
    const dial = one(".sl-dial");
    const level = one(".sl-level");
    const range = one(".cl-range");
    const undo = one("[data-cl-undo]");
    const pins = "button[data-sl-pin]";
    const cards = ".sl-room[data-sl-room]";
    async function checkRoom(index) {
      const [name, light, temp] = [
        ["远山会议室", "85", "24"],
        ["云杉工位区", "30", "23"],
        ["海湾会客区", "0", null],
      ][index];
      for (const [selector, key] of [
        [pins, "data-sl-pin"],
        [cards, "data-sl-room"],
      ]) {
        const active = one(selector + '[aria-pressed="true"]');
        assert.equal(await active.count(), 1, selector);
        assert.equal(await active.getAttribute(key), String(index), selector);
      }
      assert.equal(await text(".sl-name"), name);
      assert.equal(await level.inputValue(), light);
      assert.equal(await dial.getAttribute("aria-disabled"), String(temp === null));
      if (temp) assert.equal(await dial.getAttribute("aria-valuenow"), temp);
    }
    async function checkPlan(width) {
      const image = one(".sl-plan img").first();
      await image.waitFor({ state: "visible" });
      await image.scrollIntoViewIfNeeded();
      assert(
        await image.evaluate(async (img) => {
          await img.decode();
          return img.naturalWidth && img.naturalHeight && img.clientWidth && img.clientHeight;
        }),
        "Missing floor image at " + width,
      );
      assert.equal(await one(cards).count(), 3);
      const boxes = await one(pins).evaluateAll((buttons) =>
        buttons.map((btn) => {
          const { x, y, width, height } = btn.getBoundingClientRect();
          return { x, y, width, height, tabIndex: btn.tabIndex };
        }),
      );
      assert.equal(boxes.length, 3);
      const minimum = width <= 390 ? 40 : 1;
      for (const [i, a] of boxes.entries()) {
        assert.ok(a.tabIndex >= 0, "Unreachable pin " + i);
        assert.ok(a.width >= minimum && a.height >= minimum, "Small pin " + i + " at " + width);
        for (const b of boxes.slice(i + 1)) {
          assert.ok(
            a.x + a.width <= b.x ||
              b.x + b.width <= a.x ||
              a.y + a.height <= b.y ||
              b.y + b.height <= a.y,
            "Overlapping pin targets at " + width,
          );
        }
      }
      await checkRoom(0);
      // Furniture itself is selectable, even outside the numbered marker.
      const plan = one(".sl-plan");
      for (const [index, fraction] of [
        [2, 0.81],
        [1, 0.48],
        [0, 0.2],
      ]) {
        const box = await plan.boundingBox();
        await plan.click({ position: { x: box.width * fraction, y: box.height * 0.59 } });
        await checkRoom(index);
      }
      const lights = () =>
        one(".sl-beam img").evaluateAll((imgs) => imgs.map((img) => getComputedStyle(img).filter));
      const initial = await lights();
      await one(".sl-light").press("Space");
      const changed = await lights();
      assert.notEqual(changed[0], initial[0]);
      assert.deepEqual(changed.slice(1), initial.slice(1));
      await enter(".sl-undo");
      assert.deepEqual(await lights(), initial);
      await checkRoom(0);
      await one('button[data-sl-pin="1"]').click();
      await checkRoom(1);
      await enter('.sl-room[data-sl-room="2"]');
      await checkRoom(2);
      await one('button[data-sl-pin="0"]').press("Space");
      await checkRoom(0);
      await one('button[data-sl-pin="2"]').click();
      await checkRoom(2);
      await one('.sl-room[data-sl-room="0"]').click();
      await checkRoom(0);
    }
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 940 });
      await open("space");
      await checkPlan(width);
      assert.equal(await text(".sl-name"), "远山会议室");
      await enter('[data-sl-room="2"]');
      assert.equal(await text(".sl-name"), "海湾会客区");
      assert.equal(await dial.getAttribute("aria-disabled"), "true");
      assert(await one('[data-sl-step="1"]').isDisabled());
      await one('[data-sl-mode="0"]').click();
      assert.equal(await level.inputValue(), "85");
      assert.equal(await text(".sl-lights"), "3 / 3");
      await level.press("ArrowLeft");
      assert.match(await text('[data-sl-room="2"]'), /84%/);
      await one(".sl-light").press("Space");
      assert.equal(await level.inputValue(), "0");
      await enter(".sl-undo");
      assert.equal(await level.inputValue(), "84");
      assert(await one(".sl-light").isChecked());
      await dial.press("End");
      assert.equal(await dial.getAttribute("aria-valuenow"), "30");
      await dial.press("ArrowDown");
      assert.equal(await dial.getAttribute("aria-valuenow"), "29");
      await enter('[data-sl-room="0"]');
      assert.equal(await level.inputValue(), "85");
      assert.equal(await dial.getAttribute("aria-valuenow"), "24");
      await enter('[data-sl-room="2"]');
      await select("cash");

      // The budget preview must not change the saved total or the invoice ledger.
      assert.equal(await text(".cl-reserve"), "¥18,000");
      await enter('[data-cl-group="1"]');
      assert.match(await text(".cl-name"), /市场推广/);
      await enter("[data-cl-filter=unpaid]");
      assert.equal(await one(".cl-list li").count(), 2);
      assert.equal(await text(".cl-foot strong"), "¥4,600");
      await range.press("ArrowRight");
      assert.equal(await text(".cl-budget"), "¥28,500");
      assert.equal(await text(".cl-reserve"), "¥17,500");
      assert.match(await text(".cl-start"), /¥28,000/);
      await select("space");
      assert.equal(await text(".sl-name"), "海湾会客区");
      assert.equal(await level.inputValue(), "84");
      assert.equal(await dial.getAttribute("aria-valuenow"), "29");
      await enter(".sl-undo");
      assert.equal(await dial.getAttribute("aria-valuenow"), "30");
      await select("cash");
      assert.equal(await range.inputValue(), "28500");
      assert.equal(await text(".cl-foot strong"), "¥4,600");
      await one("[data-cl-save]").click();
      assert.match(await text(".cl-start"), /¥28,500/);
      await range.press("End");
      assert.equal(await text(".cl-reserve"), "¥0");
      await undo.click();
      assert.equal(await range.inputValue(), "28500");
      await undo.press("Enter");
      assert.equal(await range.inputValue(), "28000");
      assert.equal(await text(".cl-reserve"), "¥18,000");
      assert(await undo.isDisabled());
      await checkScene("cash");
    }
    await page.setViewportSize({ width: 320, height: 700 });
    await open("cash");
    await select("space");
    await checkPlan(320);
    await page.setViewportSize({ width: 2560, height: 1280 });
    await open("space");
    await checkPlan(2560);
    assert.deepEqual(errors, []);
    console.log(
      engine.name() +
        ": space and cash deep links, room pins, keyboard input, scene isolation, undo and 320/390/1440/2560px geometry passed.",
    );
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

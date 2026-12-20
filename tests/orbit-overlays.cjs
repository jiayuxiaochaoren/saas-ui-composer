// Offline Orbit overlays should keep their triggers, chart marks and keyboard focus visible.
"use strict";
const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const url = pathToFileURL(path.resolve(__dirname, "../saas-ui-composer/assets/orbit.html")).href;
const engine = process.env.ENGINE === "webkit" ? webkit : chromium;

async function run() {
  const browser = await engine.launch({
    executablePath: engine === webkit ? process.env.WEBKIT : process.env.CHROMIUM,
  });
  try {
    const p = await browser.newPage({ reducedMotion: "reduce" });
    p.setDefaultTimeout(4000);
    const errors = [];
    p.on("pageerror", (error) => errors.push(error.message));
    const tab = (back = false) =>
      p.keyboard.press((engine === webkit ? "Alt+" : "") + (back ? "Shift+" : "") + "Tab");

    async function popover(selector, block) {
      const trigger = p.locator(selector);
      const panel = p.locator("#" + await trigger.getAttribute("popovertarget"));
      await trigger.evaluate((el, position) => el.scrollIntoView({ block: position }), block);
      await trigger.click();
      await panel.waitFor();
      const geometry = await panel.evaluate((menu, selector) => {
        const t = document.querySelector(selector).getBoundingClientRect();
        const r = menu.getBoundingClientRect();
        return {
          inside: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth,
          separate: r.bottom <= t.top || r.top >= t.bottom,
          reachable: menu.clientHeight >= 40 && (menu.scrollHeight <= menu.clientHeight ||
            ["auto", "scroll"].includes(getComputedStyle(menu).overflowY)),
        };
      }, selector);
      assert.deepEqual(geometry, { inside: true, separate: true, reachable: true },
        selector + " " + JSON.stringify(geometry));
      await p.keyboard.press("Escape");
      await panel.waitFor({ state: "hidden" });
    }
    for (const width of [320, 390, 1440]) {
      await p.setViewportSize({ width, height: 720 });
      await p.goto(url + (width === 390 ? "?theme=ink" : "?theme=production"));
      const days = p.locator("#plot [data-day]");
      assert.equal(await days.count(), 30);
      for (const i of [0, 9, 10, 14, 15, 29]) {
        const day = days.nth(i);
        await day.hover();
        await p.mouse.down();
        const outcome = await day.evaluate((button) => {
          const mark = document.querySelector("#plot .guide i").getBoundingClientRect();
          const tip = document.querySelector("#plot .tip").getBoundingClientRect();
          const plot = button.parentElement.getBoundingClientRect();
          return {
            separate: tip.top >= mark.bottom || tip.bottom <= mark.top ||
              tip.right <= mark.left || tip.left >= mark.right,
            inside: tip.left >= plot.left - 1 && tip.right <= plot.right + 1 &&
              tip.top >= plot.top - 1 && tip.bottom <= plot.bottom + 1,
            clear: getComputedStyle(button).backgroundColor === "rgba(0, 0, 0, 0)",
          };
        });
        assert.deepEqual(outcome, { separate: true, inside: true, clear: true },
          width + " day " + i + " " + JSON.stringify(outcome));
        await p.mouse.move(0, 0);
        await p.mouse.up();
        await p.locator("#plot .tip").waitFor({ state: "hidden" });
      }

      await p.goto(url + "#catalog");
      const index = p.locator(".lib-index");
      await index.locator("button").first().focus();
      for (let i = 1; i < await index.locator("button").count(); ++i) {
        await tab();
        assert(await index.evaluate((bar) => {
          const target = document.activeElement;
          const box = bar.getBoundingClientRect(), b = target.getBoundingClientRect();
          return bar.contains(target) && b.left >= box.left - 1 && b.right <= box.right + 1;
        }), "directory clipped at " + width + ", tab " + i);
      }
      // Reverse tabbing used to leave the icon style buttons behind the sticky directory.
      const styles = p.locator("#jump-icons button");
      await styles.nth(1).evaluate((el) => {
        el.scrollIntoView({ block: "start" });
        window.scrollBy(0, el.getBoundingClientRect().top);
        el.focus({ preventScroll: true });
      });
      await tab(true);
      await p.waitForFunction(() => {
        const el = document.activeElement, box = el.getBoundingClientRect();
        return el.closest("#jump-icons") && box.top >=
          document.querySelector(".lib-directory").getBoundingClientRect().bottom;
      });
      await p.locator(".pk-digits input").evaluate((el) => {
        el.scrollIntoView({ block: "start" });
        el.focus({ preventScroll: true });
      });
      await p.waitForFunction(() => document.querySelector(".pk-digits input")
        .getBoundingClientRect().top >= document.querySelector(".lib-directory").getBoundingClientRect().bottom);
      await popover("#bx-columns", "end");
      await p.setViewportSize({ width, height: 360 });
      await popover(".fk-stack", "center");
      if (width === 1440) {
        await p.goto(url + "#ledger");
        await popover("#display-ledger", "center");
      }
    }
    assert.deepEqual(errors, []);
    console.log(engine.name() + " Orbit chart, sticky directory and 3 popovers passed");
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

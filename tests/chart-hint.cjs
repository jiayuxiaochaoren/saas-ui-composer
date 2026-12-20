// Real pointer + keyboard checks against the standalone examples, including stale focus.
"use strict";
const assert = require("node:assert/strict");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");
const engine = process.env.ENGINE || "chromium";
const base = pathToFileURL(resolve(__dirname, "../saas-ui-composer/assets")).href;
const charts = [
  ["finance.html#overview", ".hd-plot", ".hd-bin", ".hd-tip"],
  ["finance.html#reports", ".hd-plot", ".hd-bin", ".hd-tip"],
  ["medical.html#overview", ".trend", ".point", ".tip"],
  ["medical.html#reports?days=30", ".trend", ".point", ".tip"],
  ["dispatch.html#reports", ".rp-plot", ".rp-day", ".rp-tip"],
  ["dispatch.html#reports?trend=punctual", ".rp-plot", ".rp-day", ".rp-tip"],
];

function inspect(button, [plot, hint]) {
  const rect = node => node.getBoundingClientRect();
  const frame = button.closest(plot);
  const bubbles = [...frame.querySelectorAll(hint)].filter(
    el => el.offsetWidth && getComputedStyle(el).visibility === "visible",
  );
  if (bubbles.length !== 1 || !button.contains(bubbles[0])) return "wrong or duplicate readout";
  const bubble = bubbles[0], area = rect(frame), box = rect(bubble);
  if (getComputedStyle(bubble).pointerEvents !== "none") return "intercepts the next point";
  if (box.left < area.left - 1 || box.right > area.right + 1 ||
      box.top < area.top - 1 || box.bottom > area.bottom + 1) return "outside plot";
  for (const mark of button.querySelectorAll("i, .rp-column b")) {
    const r = rect(mark);
    if (box.left < r.right && r.left < box.right &&
        box.top < r.bottom && r.top < box.bottom) return "mark obscured";
  }
  return "";
}

async function run() {
  const browser = await require("playwright")[engine].launch({ executablePath: process.env[engine.toUpperCase()] });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(4000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const focus = async el => {
      await page.mouse.move(0, 0);
      await page.keyboard.press("Tab");
      await el.focus();
      assert(await el.evaluate(node => node.matches(":focus-visible")));
    };
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const [route, plot, selector, hint] of charts) {
        await page.goto(base + "/" + route);
        const points = page.locator(plot + " " + selector);
        await points.first().waitFor();
        const count = await points.count();
        assert(count > 1, route);
        await focus(points.first());
        const check = async (index, state) => {
          const issue = await points.nth(index).evaluate(inspect, [plot, hint]);
          assert.equal(issue, "", [width, route, state, index, issue].join(" "));
        };
        await check(0, "focus");
        for (const i of [count - 1, Math.floor(count / 2), 0]) {
          const el = points.nth(i);
          await el.hover();
          await check(i, "hover");
        }
        await page.mouse.down();
        await check(0, "pressed");
        await page.mouse.up();
        const result = route.startsWith("finance") ? "#jl-filter" :
          route.startsWith("dispatch") ? '.rp-day[aria-current]' :
          route.endsWith("overview") ? "dialog[open]" : '.point[aria-pressed=true]';
        await page.locator(result).waitFor();
      }
      await page.goto(base + "/finance.html#accounts");
      const point = page.locator(".jl-plot button").nth(11);
      await point.hover();
      const before = await point.boundingBox();
      await page.mouse.down();
      const pressed = await point.boundingBox();
      assert(Math.abs(before.x - pressed.x) < 1 && Math.abs(before.y - pressed.y) < 1);
      await page.mouse.up();
      await page.locator(".jl-plot button[aria-pressed=true]").waitFor();
      assert.equal(await point.getAttribute("aria-pressed"), "true");

      await page.goto(base + "/dispatch.html#overview");
      const trucks = page.locator(".dm-truck[aria-pressed=false]");
      await focus(trucks.first());
      await trucks.nth(1).hover();
      const labels = () => page.locator(".dm-tag").evaluateAll(nodes =>
        nodes.filter(el => getComputedStyle(el).opacity === "1").map(el => el.previousElementSibling.dataset.dmId));
      const id = await trucks.nth(1).getAttribute("data-dm-id");
      assert.deepEqual(await labels(), [id]);
      await page.mouse.move(0, 0);
      assert.deepEqual(await labels(), [await trucks.first().getAttribute("data-dm-id")]);
      await trucks.nth(1).click();
      await page.locator('.dm-truck[data-dm-id="' + id + '"][aria-pressed=true]').waitFor();
    }
    assert.deepEqual(errors, []);
    console.log("Chart readouts, account-day pointer capture and vehicle labels passed (" + engine + ")");
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });

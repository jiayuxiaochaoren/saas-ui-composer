// Exercise only the local, simulated HTML templates. No generic clicks in the host project.
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const audit = require("./interaction-audit.js");

const assets = path.resolve(__dirname, "../assets");
const selected = '[aria-pressed="true"]';
// Separate the chart hit layer, the current mark and the floating readout.
const charts = [
  ["crm", "overview", ".cs-point"],
  ["crm", "reports", ".cs-point"],
  ["orbit", "overview", ".points button", ".plot .tip", null, ".guide i"],
  ["production", "monitor", "[data-station]"],
  ["commerce", "overview", ".points button", ".day-tip", "i"],
  ["hiring", "overview", "[data-point]", "#h-pop"],
  ["finance", "overview", ".hd-bin", ".hd-tip", "i"],
  ["finance", "reports", ".hd-bin", ".hd-tip", "i"],
  ["finance", "accounts", ".jl-plot button"],
  ["medical", "hospital", ".trend .point", ".trend .tip", "i"],
  ["medical", "reports", ".trend .point", ".trend .tip", "i"],
  ["dispatch", "reports", ".rp-day", ".rp-tip", "i, .rp-column b"],
  ["orbit", "catalog", "[data-hour-index]"],
];
// Hover a known live example per group. Adding a group requires an explicit probe.
const catalog = {
  featured: "[data-lib-jump]", cards: "[data-hour-index]", actions: "[data-qa-row]",
  tactile: ".tk-vote", precision: ".pk-qty button", choice: "[data-ck-last]", flow: ".fk-mask",
  operations: "[data-pin]", resources: "[data-rk-density]",
  prism: "#prism-factory button[data-step]", weft: '[data-wf^="strand:"]',
  loading: "[data-ld-mode]",
  motion: "[data-ml-scene]", fields: "#lib-switch", batch: "#bx-columns", imports: "#om-sample",
  charts: "[data-chart-span]", access: "#ax-reveal", widgets: "[data-lib-lead]",
  feedback: "[data-lib=retry]", icons: "[data-weight]", templates: "[data-demo-module]",
  layouts: "[data-layout-choice]",
};
// Select a different item and verify the same control after any rerender.
const picks = [
  ["project", "board", ".ports [data-act=slice]"],
  ["project", "board", ".variants [data-act=view]"],
  ["agent", "workspace", ".lens [data-act=view]"],
  ["agent", "workspace", ".station[data-act=step]", 0],
  ["launch", "", "#variants [data-view]"],
  ["crm", "overview", ".cs-point", 0],
  ["crm", "pipeline", "[data-act=cp-view]"],
  ["production", "monitor", "[data-station]", 0],
  ["commerce", "overview", "[data-shop=bars]"],
  ["hiring", "overview", "[data-span]"],
  ["medical", "overview", "[data-interval]"],
  ["home", "overview", ".pin"],
  ["studio", "music", "[data-vm-pick]"],
  ["dispatch", "overview", ".dm-truck"],
  ["finance", "accounts", ".jl-plot button", 0],
  ["orbit", "catalog", "[data-lib-jump]"],
  ["orbit", "catalog", "[data-hour-index]", 0],
  ["orbit", "catalog", "[data-dc-hour]"],
  ["orbit", "catalog", "[data-ck-last]"],
  ["orbit", "catalog", "[data-pin]"],
  ["orbit", "catalog", ".ops-bars button"],
  ["orbit", "catalog", "[data-rk-density]"],
  ["orbit", "catalog", "#prism-factory button[data-step]", 0],
  ["orbit", "catalog", "#prism-spectrum [data-prism=tokens], #prism-spectrum [data-prism=ms]"],
  ["orbit", "catalog", "#weft-board [data-wf^='card:']"],
  ["orbit", "catalog", "#weft-load [data-wf^='cell:']"],
  ["orbit", "catalog", "[data-lib-days]"],
  ["orbit", "catalog", "[data-weight]"],
];

async function checkTouch(browser, failures) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, hasTouch: true,
    isMobile: browser.browserType().name() !== "firefox",
  });
  page.setDefaultTimeout(4000);
  page.on("pageerror", error => failures.push(error.message));
  let count = 0;
  try {
    for (const [name, route, target, maxAlpha] of picks) {
      if (name === "orbit" && target !== "[data-hour-index]") continue;
      try {
        await page.goto(pathToFileURL(path.join(assets, name + ".html")).href + "#" + route);
        await page.evaluate(() => document.fonts.ready);
        const list = page.locator(target);
        await list.first().waitFor();
        const index = await list.evaluateAll(nodes =>
          nodes.findIndex(n => n.matches('[aria-pressed="false"]:enabled') && n.getClientRects().length));
        assert.ok(index >= 0, "没有可切换的 " + target);
        const control = list.nth(index);
        await control.tap();
        // Wait for the new state without scrolling the target back into view.
        await page.waitForFunction(([selector, i]) =>
          document.querySelectorAll(selector)[i]?.getAttribute("aria-pressed") === "true", [target, index]);
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
        const options = name === "studio" ? { target: "#vm-detail .vm-title h2" }
          : { target, index, maxAlpha, expect: selected };
        const { issues } = await page.evaluate(audit, options);
        assert.deepEqual(issues, []);
        count++;
      } catch (e) { failures.push([name, route, "touch", target, e.message].join(" ")); }
    }
  } finally { await page.close(); }
  return count;
}

async function checkInteractions(browser) {
  const files = fs.readdirSync(assets).filter(name => name.endsWith(".html")).sort();
  const registered = new Set([...charts, ...picks].map(([key]) => key + ".html"));
  assert.deepEqual(files, [...registered].sort(), "新模板须登记交互验收");
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const failures = [];
  let count = 0;
  page.setDefaultTimeout(4000);
  page.on("pageerror", error => failures.push(error.message));
  // File URLs may share the same document when only the hash changes.
  let current;
  async function visit(name, route) {
    const url = pathToFileURL(path.join(assets, name + ".html")).href + "#" + route;
    if (url === current) return;
    await page.goto("about:blank");
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    current = url;
  }
  const tab = browser.browserType().name() === "webkit" ? "Alt+Tab" : "Tab";
  const away = () => page.mouse.move(1, 1);
  async function center(loc) {
    await away();
    await loc.evaluate(el => el.scrollIntoView({ block: "center", inline: "center", behavior: "instant" }));
  }
  async function measure(options) {
    const { box, issues } = await page.evaluate(audit, options);
    if (issues.length) throw Error((options.expect || "常态") + " " + issues.join(" / "));
    count++;
    return box;
  }
  try {
    for (const width of [1440, 390, 320]) {
      current = null;
      await page.setViewportSize({ width, height: 940 });
      for (const [name, route, target, overlay, marks, protect] of charts) {
        try {
          await visit(name, route);
          const list = page.locator(target);
          await list.first().waitFor();
          const n = await list.count();
          for (const index of new Set([0, Math.floor(n / 2), n - 1])) {
            const loc = list.nth(index);
            await center(loc);
            const opts = { target, index, maxAlpha: ["medical", "dispatch"].includes(name) ? .08 : 0 };
            const previous = await measure(opts);
            await loc.hover();
            const popup = { overlay, marks, protect, passive: true };
            await measure({ ...opts, ...popup, previous, expect: ":hover" });
            // Keep the button held for a paint, then release away from the navigation target.
            await page.mouse.down();
            try {
              await page.evaluate(() => new Promise(r => requestAnimationFrame(() => r())));
              await measure({ ...opts, previous, expect: ":active" });
            } finally {
              await away();
              await page.mouse.up();
            }
            await loc.blur();
            await measure({ ...opts, overlay: name === "hiring" ? null : overlay, cleared: true, expect: ":not(:hover)" });
          }
        } catch (e) { failures.push([name, route, width, e.message].join(" ")); }
      }
      await visit("orbit", "catalog");
      const tabs = await page.locator("[data-lib-tab]").evaluateAll(items => items.map(el => el.dataset.libTab));
      assert.deepEqual(tabs.sort(), Object.keys(catalog).sort(), "请为每组组件登记交互检查");
      for (const [group, selector] of Object.entries(catalog)) {
        try {
          const target = "#jump-" + group + " " + selector;
          const control = page.locator(target).first();
          await center(control);
          await control.hover();
          await measure({ target, expect: ":hover" });
        } catch (e) { failures.push(["catalog", group, width, e.message].join(" ")); }
      }
      for (const target of ["#bx-columns", ".fk-stack", "#display-ledger"]) {
        try {
          await visit("orbit", target === "#display-ledger" ? "ledger" : "catalog");
          const trigger = page.locator(target);
          // The ledger switches to cards with no column chooser below 910px.
          if (target === "#display-ledger" && width < 910) {
            assert.equal(await trigger.count(), 1);
            assert.ok(await trigger.isHidden());
            continue;
          }
          const overlay = "#" + await trigger.getAttribute("popovertarget");
          await center(trigger);
          await trigger.press("Enter");
          await page.locator(overlay).waitFor();
          await measure({ target, overlay, avoidTarget: true });
          await page.keyboard.press("Escape");
          await page.locator(overlay).waitFor({ state: "hidden" });
          await measure({ target, overlay, cleared: true, expect: ":focus" });
        } catch (e) { failures.push(["popover", target, width, e.message].join(" ")); }
      }
      for (const [name, route, target, maxAlpha] of picks) {
        try {
          await visit(name, route);
          const list = page.locator(target);
          await list.first().waitFor();
          const index = await list.evaluateAll(nodes =>
            nodes.findIndex(n => n.matches('[aria-pressed="false"]:enabled') && n.getClientRects().length));
          assert.ok(index >= 0, "没有可切换的 " + target);
          // Selecting a visit recenters the visible slice of the timeline.
          const key = await list.nth(index).getAttribute("data-lib-jump");
          const opts = key ? { target: '[data-lib-jump="' + key + '"]', index: 0 } : { target, index, maxAlpha };
          const loc = page.locator(opts.target).nth(opts.index);
          await center(loc);
          await loc.click();
          await away();
          // Narrow layouts intentionally take the user to the linked detail.
          if (width < 980 && (key || name === "studio")) {
            if (name === "studio") await measure({ target: "#vm-detail .vm-title h2", expect: ":focus" });
            else await measure({ target: "#live-event" });
            await center(loc);
          }
          await measure({ ...opts, expect: selected });
          // Real keyboard traversal, including the reverse path back to the selected button.
          await loc.focus();
          await page.keyboard.press(tab);
          await page.keyboard.press("Shift+" + tab);
          await measure({ ...opts, expect: selected + ":focus-visible" });
          if (target === ".dm-truck") {
            const next = (index + 1) % await list.count();
            await list.nth(next).hover();
            await measure({ target, index: next, expect: ":hover", overlay: ".dm-tag", passive: true, avoidTarget: true });
          }
        } catch (e) { failures.push([name, route, width, target, e.message].join(" ")); }
      }
    }
    count += await checkTouch(browser, failures);
    if (failures.length) throw Error(failures.join("\n"));
    console.log(files.length + " 份模板，" + count + " 次交互检查通过");
  } finally { await page.close(); }
}

module.exports = checkInteractions;
if (require.main === module) (async () => {
  const engine = process.env.ENGINE || "chromium";
  const browser = await require("playwright")[engine].launch({ executablePath: process.env[engine.toUpperCase()] });
  try { await checkInteractions(browser); } finally { await browser.close(); }
})().catch(e => { console.error(e.message); process.exitCode = 1; });

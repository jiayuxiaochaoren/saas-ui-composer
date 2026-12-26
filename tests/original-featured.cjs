"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium, webkit } = require("playwright");
const { catalog, entry } = require("../saas-ui-composer/scripts/library.js");
const featured = catalog.filter((c) => c.group === "featured");

async function run() {
  const browser = await (process.env.ENGINE === "webkit" ? webkit : chromium).launch();
  try {
    const p = await browser.newPage({ reducedMotion: "reduce" });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    // Exercise the selective browser entry with no server, Orbit page, or parent CSS.
    await p.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.pathname === "/")
        return route.fulfill({ contentType: "text/html", body: "<!DOCTYPE html><main></main>" });
      const contentType = "text/javascript";
      if (url.pathname === "/index.mjs") return route.fulfill({ contentType, body: entry(featured) });
      if (!/^\/original\/(shared|runtime|featured)\.mjs$/.test(url.pathname)) return route.abort();
      return route.fulfill({
        contentType,
        path: path.join(__dirname, "../saas-ui-composer/components", url.pathname),
      });
    });
    await p.goto("http://featured.invalid/");
    const results = await p.evaluate(async () => {
      const { mount, catalog } = await import("/index.mjs");
      const host = document.querySelector("main");
      const events = [];
      const onEvent = (type, detail) => events.push([type, detail]);
      const check = (condition, message) => {
        if (!condition) throw Error(message);
      };
      for (const [theme, width] of [
        ["glass", 340],
        ["ink", 720],
      ]) {
        host.style.width = width + "px";
        for (const { id } of catalog) {
          const instance = mount(id, host, { theme });
          const one = instance.root.querySelector("#" + id);
          check(one?.getBoundingClientRect().height > 60, id + " failed to render in " + theme);
          check(host.scrollWidth <= width + 1, id + " overflow in " + theme);
          for (const other of catalog)
            if (other.id !== id) {
              check(
                !instance.root.getElementById(other.id),
                id + " mounted neighboring card " + other.id,
              );
            }
          instance.destroy();
          check(!host.childElementCount, "stale card " + id);
        }
      }
      const click = (instance, selector) => instance.root.querySelector(selector).click();
      const card = (id, props) => mount(id, host, { onEvent, ...props });
      const ledger = card("live-income", { values: [120, 0, 980], previous: 2200, label: "净收款" });
      check(ledger.root.textContent.includes("50.0%"), "comparison did not use previous period");
      click(ledger, "button");
      const grid = card("live-calendar", { values: [280, 0, 305], month: "2026-12" });
      check(grid.root.querySelector("button").style.gridColumn === "2", "wrong weekday");
      click(grid, "button:last-child");
      grid.update({ values: [] });
      check(!grid.root.querySelector("button"), "empty month shows samples");
      const deal = card("live-deal", {
        deal: { id: "N9", topic: "<em>项目</em>", stage: 2, amount: 26000, client: "山海网络" },
      });
      check(
        deal.root.querySelectorAll(".filled").length === 3 && !deal.root.querySelector("em"),
        "wrong stage or unescaped input",
      );
      click(deal, "button");
      const meetings = Array.from({ length: 7 }, (_, i) => ({
        id: "A" + i,
        client: "中山科技",
        owner: "贝宁",
        title: "会谈" + i,
        kind: i % 4,
        date: "2026-12-01",
        start: "1" + i + ":00",
        minutes: 45,
      }));
      const timeline = card("live-timeline", { events: meetings, selectedId: "A4" });
      check(
        timeline.root.querySelector("[aria-pressed=true]").dataset.libJump === "A4",
        "selection lost",
      );
      click(timeline, '[data-lib-jump="A6"]');
      check(
        timeline.root.querySelector("[aria-pressed=true]").dataset.libJump === "A6",
        "selection not changed",
      );
      click(timeline, "[data-sc=new]");
      const detail = card("live-event", { events: meetings, selectedId: "A6" });
      check(detail.root.textContent.includes("16:00–16:45"), "wrong appointment duration");
      click(detail, "[data-sc=details]");
      click(detail, "[data-view=schedule]");
      click(detail, "[data-sc=edit]");
      detail.update({ event: null });
      check(!detail.root.querySelector("button"), "stale event controls");
      detail.destroy();
      return events;
    });
    assert.equal(featured.length, 5);
    assert.deepEqual(errors, []);
    assert.deepEqual(results, [
      ["select", { days: 3, total: 1100 }],
      ["select", { date: "2026-12-03", amount: 305 }],
      ["select", { id: "N9" }],
      ["select", { id: "A6" }],
      ["open", { action: "new" }],
      ["open", { action: "details", id: "A6" }],
      ["open", { action: "schedule", id: "A6" }],
      ["open", { action: "edit", id: "A6" }],
    ]);
    console.log("Five featured Orbit cards passed independent mounting, data and event checks.");
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

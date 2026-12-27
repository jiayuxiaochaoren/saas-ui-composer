"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium, webkit } = require("playwright");
const { catalog, entry } = require("../saas-ui-composer/scripts/library.js");
const cards = catalog.filter((c) => c.group === "cards");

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
      if (url.pathname === "/index.mjs") return route.fulfill({ contentType, body: entry(cards) });
      if (!/^\/(content|original\/(shared|runtime|cards))\.mjs$/.test(url.pathname)) return route.abort();
      return route.fulfill({
        contentType,
        path: path.join(__dirname, "../saas-ui-composer/components", url.pathname),
      });
    });
    await p.goto("http://cards.invalid/");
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
      const fleet = [
        { id: 1, label: "张琪" },
        { id: 2, label: "许晨" },
      ];
      const hours = [
        [3, 4],
        [1, 12],
      ];
      const card = (id, props) => mount(id, host, { onEvent, ...props });
      const click = (inst, selector) => inst.root.querySelector(selector).click();
      click(card("card-cutout", { fleet }), ".dsx-face");
      check(fleet[0].id === 1, "changed the caller's fleet");
      const task = card("card-solid", { fleet, jobs: [{ id: "A", label: "沪北" }] });
      click(task, "[data-send]");
      check(task.root.textContent.includes("沪北"), "request changed state without confirmation");
      const lamp = card("card-glow", { value: 42, showTitle: false });
      check(!lamp.root.querySelector("h4"), "gallery title should be hidden");
      const old = lamp.root.querySelector("button");
      old.click();
      lamp.update({ enabled: true, value: 72 });
      old.click();
      check(lamp.root.querySelector("strong").textContent === "72", "failed to update");
      click(
        card("card-gradient", {
          revenue: [
            [1, 2],
            [4, 5],
          ],
          previous: [2, 8],
        }),
        ".dsx-period button:last-child",
      );
      click(card("card-texture", { amount: "¥52", reference: "A-102" }), "button");
      click(card("card-integrated", { values: [0, 9, 7], startHour: 23 }), "[data-hour-index='2']");
      const money = card("dc-money", {
        items: [{ id: 9, label: "<i>余额</i>", count: 2, value: 500, previous: 400 }],
      });
      check(money.root.querySelector(".dc-name").textContent.includes("<i>余额</i>"), "unsafe label");
      click(money, "[data-dc-type]");
      money.update({ items: [] });
      check(money.root.textContent.includes("暂无数据"), "missing empty state");
      const volume = card("dc-volume", { hours });
      check(volume.root.querySelector("strong").textContent === "4", "wrong total");
      const wait = card("dc-wait", { hours });
      check(wait.root.querySelector("strong").textContent === "6.0", "wrong weighted response time");
      click(wait, "[data-dc-hour='0']");
      const cap = card("dc-capacity", { used: 5, capacity: 8 });
      check(cap.root.querySelector("[role=meter]").getAttribute("aria-valuenow") === "5", "wrong usage");
      click(card("dc-flag", { count: 9 }), "#dc-flag");
      const summary = card("dc-summary", {
        cases: [{ id: 88, customer: "企业", label: "咨询", age: "18 分钟", note: "跟进" }],
      });
      click(summary, "[data-dc-claim]");
      check(
        summary.root.querySelector(".dc-hero strong").textContent === "01",
        "claim modified external queue",
      );
      summary.update({ readOnly: true });
      click(summary, "[data-dc-claim]");
      summary.destroy();
      return events;
    });
    assert.equal(cards.length, 12);
    assert.deepEqual(errors, []);
    assert.deepEqual(results, [
      ["select", { id: 2 }],
      ["request", { id: "A", vehicle: 1 }],
      ["change", { enabled: false, value: 42 }],
      ["change", { period: 1 }],
      ["change", { hidden: true }],
      ["select", { index: 2, time: "01:00", value: 7 }],
      ["select", { id: 9 }],
      ["select", { index: 0, time: "07:00", count: 3, minutes: 4 }],
      ["select", { count: 9 }],
      ["request", { id: 88, action: "claim" }],
    ]);
    console.log("12 standalone Orbit cards passed independent mounting, data and event checks.");
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

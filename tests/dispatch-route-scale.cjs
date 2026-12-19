"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");
const audit = require("../saas-ui-composer/scripts/geometry-audit.js");
const url = pathToFileURL(path.resolve(__dirname, "../saas-ui-composer/assets/dispatch.html")).href;

// Add a sparse network to a fresh page only. Never persist the stress data.
function addSpokes(count) {
  const hub = depot("west");
  Object.assign(hub, { lng: 120.1, lat: 30.25 });
  const pending = db.orders.find((o) => o.status === "待调度");
  for (let i = 0; i < count; i++) {
    // Several peers coincide with the hub, others share a very small area.
    const radius = i < 4 ? 0 : i < 10 ? 0.00001 : 0.05 + (i % 3) * 0.08;
    const suffix = String(i).padStart(2, "0");
    const id = "spoke" + suffix;
    const site = {
      ...hub,
      id,
      short: "星港" + suffix,
      name: "星港" + suffix + "华东大件冷链运输综合分拨中心北区长途转运站",
      lng: hub.lng + radius * Math.cos(i),
      lat: hub.lat + radius * Math.sin(i),
    };
    const index = depots.push(site) - 1;
    kmTable[index] = [];
    kmTable[0][index] = kmTable[index][0] = 8 + i;
    db.orders.push(
      { ...pending, id: "OUT" + suffix, from: hub.id, to: id },
      { ...pending, id: "IN" + suffix, from: id, to: hub.id },
    );
  }
}

function pinIssues() {
  const box = document.querySelector(".rt-plot").getBoundingClientRect();
  const legend = document.querySelector(".rt-plot .rt-key").getBoundingClientRect();
  const fit = document.querySelector(".rt-plot .rt-fit").getBoundingClientRect();
  const pins = Array.from(document.querySelectorAll(".rt-plot .rt-pin"))
    .filter((pin) => pin.getClientRects().length && getComputedStyle(pin).visibility === "visible")
    .map((pin) => pin.getBoundingClientRect());
  const problems = [];
  if (legend.right > fit.left) problems.push("legend covers the focus button");
  if (pins.length < 2) problems.push("missing hub or selected peer");
  for (const [i, a] of pins.entries()) {
    if (
      a.left < box.left - 1 ||
      a.top < box.top - 1 ||
      a.right > box.right + 1 ||
      a.bottom > box.bottom + 1
    )
      problems.push("pin outside plot " + i);
    for (const b of pins.slice(i + 1)) {
      const dx = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const dy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (dx > 1 && dy > 1) problems.push("overlapping pins " + i);
    }
  }
  return problems;
}

async function run() {
  const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const p = await browser.newPage({
      viewport: { width: 1440, height: 960 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(4000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (r.url().split(/[?#]/)[0] !== url) errors.push(r.url());
    });
    const get = (selector) => p.locator(selector);
    const cards = get('.rt-card a[data-route-from="west"]');
    const detail = (id) => get(`#rt-detail[data-from="west"][data-to="${id}"]`);
    const open = async (params) => {
      await p.evaluate((args) => go("routes", args), params);
    };
    const verifyLayout = async (map) => {
      for (const width of [320, 390, 840, 1024, 1440, 1920, 2512, 2560, 3440]) {
        await p.setViewportSize({ width, height: 900 });
        await p.evaluate(
          () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
        );
        const { workspaceIssues } = await p.evaluate(audit, {
          workspace: ".work",
          main: ".rt-work",
        });
        const label = (map ? "map" : "cards") + " " + width;
        assert.deepEqual(workspaceIssues, [], label);
        if (map) assert.deepEqual(await p.evaluate(pinIssues), [], label);
      }
    };
    await p.goto(url + "#routes");
    await p.evaluate(addSpokes, 48);
    // 48 pairs, not all possible combinations between the new stations.
    await open({ q: "星港" });
    await get('.rt-work[data-pairs="48"]').waitFor();
    assert.equal(await get(".rt-card a[data-route-from]").count(), 24);
    const filters = { from: "west", q: "星港" };
    await open(filters);
    await get('.rt-card a[data-route-from^="spoke"]').first().waitFor({ state: "detached" });
    const seen = new Set();
    for (let i = 0; i < 4; i++) {
      const pageIds = await cards.evaluateAll((links) => links.map((a) => a.dataset.routeTo));
      assert.equal(pageIds.length, 12);
      for (const id of pageIds) {
        assert.match(id, /^spoke\d\d$/);
        assert(!seen.has(id), "repeated direction " + id);
        seen.add(id);
      }
      if (i === 3) break;
      const previous = await cards.first().elementHandle();
      await get(".rt-pager a").filter({ hasText: "下一页" }).click();
      await previous.waitForElementState("hidden");
    }
    assert.equal(seen.size, 48);
    const selected = await cards.last().getAttribute("data-route-to");
    await cards.last().press("Enter");
    await detail(selected).waitFor();
    await verifyLayout(false);
    await get("[data-route-view=map]").click();
    await get(`[data-route-pin="${selected}"][aria-pressed=true]`).waitFor();
    await detail(selected).waitFor();
    await get("[data-route-view=cards]").click();
    await get(`.rt-card [data-route-to="${selected}"]`).waitFor();
    await detail(selected).waitFor();

    // The selected station should stay reachable even when another pin has the exact same coordinates.
    const map = { ...filters, view: "map", start: "west", end: "spoke00" };
    await open(map);
    await get('[data-route-pin="spoke00"][aria-pressed=true]').waitFor();
    assert.equal(await get('.rt-plot [data-plot-mode="coordinates"]').count(), 1);
    assert.equal(await get(".rt-peer[data-route-from=west]").count(), 48);
    assert.match(await get(".rt-key").innerText(), /坐标重合/);
    await verifyLayout(true);
    await get(".rt-fit").click();
    assert.equal(await get(".rt-pin:visible").count(), 2);
    await get(".rt-fit").click();
    const other = get(".rt-plot [data-route-pin][aria-pressed=false]:visible").first();
    const peer = await other.getAttribute("data-route-pin");
    await other.press("Enter");
    await detail(peer).waitFor();
    await p.evaluate(() => delete depot("spoke00").lng);
    await open(map);
    await get(".rt-plot .rt-unmapped").waitFor();
    await detail("spoke00").waitFor();
    assert.equal(await get('[data-route-pin="spoke00"]').count(), 0);
    await p.evaluate(() => {
      depot("west").lat = 91;
    });
    await open({ ...map, end: peer });
    await detail(peer).waitFor();
    assert.equal(await get(".rt-plot .rt-unmapped").count(), 1);
    await open({ ...map, q: "无匹配站点" });
    await get("#rt-detail").waitFor({ state: "detached" });
    assert.equal(await get(".rt-card, .rt-plot, [data-route-pin]").count(), 0);
    assert.deepEqual(errors, []);
    console.log(
      engine.name(),
      "48 pairs, paging, map selection, coincident/missing coordinates and 9 widths OK",
    );
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

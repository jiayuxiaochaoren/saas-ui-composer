"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

const url = pathToFileURL(path.resolve(__dirname, "../saas-ui-composer/assets/dispatch.html")).href;

async function run() {
  const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const p = await browser.newPage({
      viewport: { width: 1440, height: 960 },
      hasTouch: true,
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(4000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (r.url().split(/[?#]/)[0] !== url) errors.push(r.url());
    });
    const get = (s) => p.locator(s);
    const lane = (from, to) => get(`a[data-route-from="${from}"][data-route-to="${to}"]`);
    const selected = async (from, to) => {
      await get(`#rt-detail[data-from="${from}"][data-to="${to}"]`).waitFor();
      assert.equal(await get("[data-route-from][aria-current]").count(), 1);
      assert.equal(await lane(from, to).getAttribute("aria-current"), "true");
      const jobs = await p.evaluate(
        ([a, b]) =>
          db.orders
            .filter((o) => o.from === a && o.to === b)
            .map((o) => o.id)
            .sort(),
        [from, to],
      );
      assert.deepEqual(
        await get(".rt-job .rt-client").evaluateAll((nodes) =>
          nodes.map((n) => n.dataset.id).sort(),
        ),
        jobs,
      );
    };
    const view = async (mode) => {
      await get(`[data-route-view="${mode}"]`).click();
      await get(`.rt-work[data-mode="${mode}"]`).waitFor();
    };
    const query = get("#filters [name=q]");
    const hub = get("#rt-hub");
    const reset = get("[data-rt-key=reset]");
    const reverse = get("[data-rt-key=reverse]");
    const editor = get("[data-act=coordinates]");
    const preview = get("#dialog button[type=submit]");

    await p.goto(url + "#routes");
    await selected("west", "east");
    assert.equal(await get(".rt-card").count(), 10);
    assert.equal(await get("a.rt-lane").count(), 20);
    await get(".rt-job .rt-client").first().click();
    assert.match(await get("#dialog-title").innerText(), /XC06181038/);
    await p.keyboard.press("Escape");
    await reverse.click();
    await selected("east", "west");

    // Each filter constrains the direction. Reversing must not escape the result set.
    await query.fill("钱塘");
    await query.press("Enter");
    await get('.rt-work[data-pairs="4"]').waitFor();
    await get("#filters [name=from]").selectOption("east");
    await reverse.waitFor({ state: "detached" });
    await get("#filters [name=to]").selectOption("west");
    await get('.rt-work[data-pairs="1"]').waitFor();
    await get('[data-rt-key="status-待调度"]').click();
    await get('[data-rt-key="status-待调度"][aria-current]').waitFor();
    for (const mode of ["map", "cards", "map"]) {
      await view(mode);
      await selected("east", "west");
      assert.equal(await query.inputValue(), "钱塘");
      assert.equal(await get("#filters [name=from]").inputValue(), "east");
      assert.equal(await get("#filters [name=to]").inputValue(), "west");
      assert.equal(await get('[data-rt-key="status-待调度"][aria-current]').count(), 1);
      assert.equal(await get("[data-route-from]").count(), 1);
      assert.equal(await reverse.count(), 0);
    }
    await query.fill("不存在的站点");
    await query.press("Enter");
    await p.getByText("没有匹配的线路").waitFor();
    assert.equal(await get("#rt-detail,.rt-plot").count(), 0);
    await reset.click();
    await selected("west", "east");
    assert.equal(await query.inputValue(), "");
    assert.equal(await hub.inputValue(), "west");
    assert.equal(await get(".rt-peer").count(), 4);

    await hub.selectOption("north");
    await get('#rt-detail[data-from="north"]').waitFor();
    await get('[data-route-pin="east"]').click();
    await selected("north", "east");
    await get('[data-rt-key="basis-in"]').click();
    await get('#rt-hub[aria-label="中心到达仓"]').waitFor();
    assert.equal(await hub.inputValue(), "east");
    await lane("west", "east").click();
    await selected("west", "east");
    assert.equal(await get('[data-route-pin="west"][aria-pressed=true]').count(), 1);

    // Reject half a point and impossible degrees, then preview both endpoints.
    await editor.click();
    const field = (name) => get(`.rt-editor [name="${name}"]`);
    await field("lng0").fill("120.09");
    await preview.click();
    await get("#dialog .error").waitFor();
    assert.match(await get("#dialog .error").innerText(), /西湖/);
    await field("lat0").fill("30.26");
    await preview.click();
    assert.match(await get("#dialog .error").innerText(), /两个站点/);
    await field("lng2").fill("120.41");
    await field("lat2").fill("91");
    await preview.click();
    assert.equal(await get("#dialog[open] input:invalid").count(), 1);
    await field("lat2").fill("30.29");
    await preview.click();
    await get('[data-plot-mode="coordinates"]').waitFor();
    await selected("west", "east");
    await view("cards");
    await view("map");
    assert.equal(await get('[data-plot-mode="coordinates"]').count(), 1);
    await editor.click();
    assert.equal(await field("lng2").inputValue(), "120.41");
    await get("#rt-restore").click();
    await get('[data-plot-mode="schematic"]').waitFor();
    await selected("west", "east");

    // A valid pair away from the active route should select an actual connected direction.
    await editor.click();
    await field("lng1").fill("120.16");
    await field("lat1").fill("30.37");
    await field("lng4").fill("120.21");
    await field("lat4").fill("30.2");
    await preview.click();
    await get('[data-plot-mode="coordinates"]').waitFor();
    await selected("north", "center");
    assert(await editor.evaluate((node) => node === document.activeElement));
    assert.equal(await hub.inputValue(), "center");
    await get('[data-route-pin="north"][aria-pressed=true]').waitFor();
    await editor.click();
    await get("#rt-restore").click();
    await get('[data-plot-mode="schematic"]').waitFor();
    await hub.selectOption("east");
    await get('#rt-detail[data-to="east"]').waitFor();
    await lane("west", "east").click();
    await selected("west", "east");

    // Test touch navigation through both the card and map lists.
    await p.setViewportSize({ width: 390, height: 844 });
    for (const [mode, from, to] of [
      ["cards", "east", "west"],
      ["map", "north", "west"],
    ]) {
      await view(mode);
      const choice = lane(from, to);
      const back = get(".rt-back");
      const inViewport = (node) => {
        const rect = node.getBoundingClientRect();
        return rect.top >= 0 && rect.bottom <= innerHeight;
      };
      // Repeat the same tap once the row is already active and the URL won't change.
      for (let tap = 0; tap < 2; tap++) {
        await choice.tap();
        await selected(from, to);
        await get("#rt-detail:focus").waitFor();
        assert(await back.evaluate(inViewport), mode + " detail outside viewport");
        await back.tap();
        assert(await choice.evaluate(inViewport), mode + " selection outside viewport");
        assert(
          await choice.evaluate((node) => node === document.activeElement),
          mode + " missing return focus",
        );
      }
    }
    assert.deepEqual(errors, []);
    console.log(
      engine.name(),
      "cards, route filtering, map hubs, coordinate preview and mobile return OK",
    );
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

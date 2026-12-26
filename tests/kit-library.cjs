"use strict";
const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright"),
  { pathToFileURL } = require("node:url"),
  path = require("node:path");
const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
async function run() {
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const p = await browser.newPage({
        viewport: { width: 1440, height: 940 },
        reducedMotion: "reduce",
      }),
      errors = [];
    p.setDefaultTimeout(4200);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.text().includes("Missing Phosphor")) errors.push(m.text());
    });
    const url = pathToFileURL(
      path.resolve(__dirname, "../saas-ui-composer/assets/orbit.html"),
    ).href;
    await p.goto(url + "?tool=precision");
    const items = await p
      .locator(".kit-cell")
      .evaluateAll((els) =>
        els.map((el) => [
          el.id,
          el.querySelector("h3").textContent.trim(),
          el.closest(".lib-group").id.slice(5),
        ]),
      );
    assert.equal(new Set(items.map((i) => i[0])).size, 64);
    assert.equal(new Set(items.map((i) => i[1])).size, 64);
    const extra = await p.evaluate(() =>
      [
        ["cards", orbitCardLibrary],
        ["featured", orbitFeatured],
        ["loading", orbitLoading],
      ].flatMap(([key, lib]) =>
        lib.items.map(({ id, title }) => [id, title, key]),
      ),
    );
    assert.equal(extra.length, 25);
    items.push(...extra);
    assert.equal(new Set(items.map((i) => i[0])).size, 89);
    assert.equal(new Set(items.map((i) => i[1])).size, 89);
    const {
      compose,
      presets,
      resourcePresets,
      workflowPresets,
    } = require("../saas-ui-composer/scripts/compose.js");
    const operationBriefs = {
      "ops-routes": presets.routes,
      "ops-map": presets.routes,
      "ops-volume": presets.depots,
      "ops-capacity": presets.capacity,
      "ops-deadlines": presets.shift,
      "ops-exceptions": presets.shift,
    };
    for (const [id, title, group] of items) {
      const brief =
        group === "prism" ? workflowPresets.agent :
        group === "weft" ? {
          ...workflowPresets.collaboration,
          ...(["weft-flow", "weft-board"].includes(id) ? { intent: "advance" } : {}),
        } :
        group === "resources"
          ? id === "res-transfer"
            ? resourcePresets.transfer
            : resourcePresets.beds
          : group === "operations"
            ? operationBriefs[id]
            : {
                role: "管理员",
                goal: "校对",
                entity: "成员",
                intent: "lookup",
              };
      assert.ok(brief, id);
      const kinds = Object.keys(
        require("../saas-ui-composer/scripts/component.js").kinds,
      );
      assert.ok(
        kinds.some(
          (kind) =>
            compose({
              ...brief,
              // Brand-only visualizations are deliberately gated in the default mode.
              ...(["prism-factory","prism-spectrum","prism-ring","weft-flow","weft-ridge","weft-swatches"].includes(id)
                ? {designMode:"brand"} : {}),
              component: { name: title, kind },
            }).design.component.example ===
            group + "&item=" + id,
        ),
        title,
      );
      await p.click("[data-lib-find]");
      const q = p.locator(".lib-find-body input");
      await q.fill(title);
      assert.equal(
        await p
          .locator(".lib-found button")
          .first()
          .getAttribute("data-found-item"),
        id,
      );
      await q.press("Enter");
      await p.waitForFunction((id) => document.activeElement.id === id, id);
      assert.equal(
        await p.getAttribute("[data-lib-tab][aria-current]", "data-lib-tab"),
        group,
      );
      const rect = await p.locator("#" + id).boundingBox();
      assert.ok(rect.y > 0 && rect.y < 300, JSON.stringify([id, rect]));
    }
    for (const w of [320, 390, 768, 1280, 1680, 2560]) {
      await p.setViewportSize({ width: w, height: 850 });
      await p.goto(url + "?tool=flow&item=fk-team");
      await p.waitForSelector("#fk-team:focus");
      assert.equal(
        await p.evaluate(
          () => document.documentElement.scrollWidth > innerWidth + 1,
        ),
        false,
        "overflow " + w,
      );
    }
    await p.goto(url + "#catalog");
    await p.click("[data-template-jump]");
    await p.waitForSelector("[data-lib-tab=templates][aria-current]");
    const dispatch = p.locator(".domain-grid article").first();
    const href = (ending) => new RegExp("dispatch[.]html#" + ending + "$");
    assert.equal(
      await dispatch.locator("[data-layout-choice=dispatch]").count(),
      1,
    );
    for (const key of [
      "overview",
      "dispatch",
      "tracking",
      "orders",
      "exceptions",
      "depots",
      "routes",
      "route-map",
      "reports",
    ]) {
      await dispatch.locator(`[data-demo-module="dispatch#${key}"]`).click();
      const preview = dispatch.locator(":scope > a");
      assert.match(
        await preview.getAttribute("href"),
        href(key === "route-map" ? "routes\\?view=map" : key),
      );
      await preview.locator("img").evaluate((img) => img.decode());
    }
    for (const key of ["activity", "fleet"])
      assert.equal(
        await dispatch.locator(`a[href$="dispatch.html#${key}"]`).count(),
        1,
      );
    await p.click("[data-layout-choice=dispatch]");
    assert.match(
      await p.getAttribute(
        '#result [aria-label="卡片组合"] a[href*="dispatch.html"]',
        "href",
      ),
      href("exceptions"),
    );
    await p.keyboard.press("Escape");
    await p.click("[data-layout-choice=home]");
    assert.match(
      await p.getAttribute("#result .example-shot", "href"),
      /home\.html$/,
    );
    await p.fill('[name="field-geo"]', "");
    assert.equal(await p.locator("#result .example-shot").count(), 0);
    assert.deepEqual(errors, []);
    console.log(
      engine.name(),
      "89 distinct searchable examples, focus, width, deep links, dispatch and residential previews and field fallback passed",
    );
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

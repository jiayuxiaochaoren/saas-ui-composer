"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");
const audit = require("../saas-ui-composer/scripts/theme-audit");
const { themes } = require("../saas-ui-composer/scripts/themes");
const { compose } = require("../saas-ui-composer/scripts/compose");
const { css } = require("../saas-ui-composer/scripts/component");
const base = pathToFileURL(path.resolve(__dirname, "../saas-ui-composer/assets/orbit.html")).href;
const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
async function run() {
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const checks = [
      { selector: ".brand circle:first-child", property: "fill", token: "--accent" },
      { selector: "#dc-thread stop:nth-child(2)", property: "stop-color", token: "--accent" },
      { selector: "#dc-flag", pseudo: "::before", property: "background-image", change: true },
      { selector: "#dc-summary", property: "background-image", change: true },
      {
        selector: ".pk-track button",
        pseudo: "::before",
        property: "background-color",
        token: "--on-primary",
      },
    ];
    await page.goto(base + "?tool=cards");
    let previous;
    for (const k of ["glass", "ink", "fleet", "hiring", "blue", "glass"]) {
      await page.evaluate((key) => orbitLook.apply(key), k);
      const result = await page.evaluate(audit, { checks, previous });
      assert.deepEqual(result.issues, [], k + " " + result.issues);
      previous = result.paint;
      const arrow = await page
        .locator("#catalog select:not([multiple])")
        .first()
        .evaluate((el) => decodeURIComponent(getComputedStyle(el).backgroundImage));
      assert.ok(arrow.toLowerCase().includes(themes[k].tokens.muted.toLowerCase()), arrow);
    }
    // Negative controls: fixed SVG stop, frozen gradient and a missing target.
    await page.addStyleTag({ content: "#dc-thread stop {stop-color: red!important}" });
    const broken = await page.evaluate(audit, {
      checks: [checks[1], checks[3], { selector: "#no-widget", property: "color", token: "--ink" }],
      previous,
    });
    assert.equal(broken.issues.length, 3, JSON.stringify(broken.issues));
    await page.goto(base + "?tool=planner");
    await page.evaluate(() => orbitLook.apply("glass"));
    const phase = page.locator('[name="projectMode"]');
    await phase.selectOption("existing");
    assert.equal(await page.evaluate(() => activePlan.palette.source), "project");
    assert.equal(await page.evaluate(() => activePlan.design.system.brand), themes.glass.tokens.primary);
    await page.selectOption("#brief-theme", "hiring");
    await page.selectOption("#examples", "1");
    assert.equal(await phase.inputValue(), "existing");
    assert.equal(await page.evaluate(() => activePlan.palette.key), "hiring");
    await page.selectOption("#brief-theme", "auto");
    await phase.selectOption("redesign");
    assert.ok(await page.evaluate(() => activePlan.palette.key && !activePlan.palette.provisional));
    await page.locator(".component-form summary").click();
    await page.fill('[name="customName"]', "货位湿度");
    await page.selectOption('[name="customKind"]', "range");
    for (const key of Object.keys(themes)) {
      await page.selectOption("#brief-theme", key);
      const brief = await page.evaluate(() => activePlan.brief);
      const plan = compose(brief);
      assert.equal(brief.theme, key);
      assert.equal(plan.design.component.kind, "range");
      const swatches = await page
        .locator(".plan-bindings i")
        .evaluateAll((nodes) => nodes.map((n) => getComputedStyle(n).backgroundColor));
      const expected = Object.values(plan.design.color.bindings).map((variable) => {
        const role = variable.slice(2);
        const hex = plan.design.color.page[role === "primary" ? "brand" : role] || themes[key].tokens[role];
        return (
          "rgb(" +
          hex
            .slice(1)
            .match(/../g)
            .map((v) => parseInt(v, 16))
            .join(", ") +
          ")"
        );
      });
      assert.deepEqual(swatches, expected);
      // Verify each browser export and download a light and a dark file via the visible button.
      const generated = await page.evaluate(() => OrbitComponents.css(activePlan.design.system, activePlan.design));
      assert.equal(generated, css(plan.design.system, plan.design));
      assert.match(generated, /--component-max-inline-size:/);
      assert.match(generated, /--component-bg:/);
      assert.equal(await page.getAttribute("html", "data-palette"), "glass");
      if (!["ink", "glass", "hiring"].includes(key)) continue;
      const [download] = await Promise.all([
        page.waitForEvent("download"),
        page.click("#system-export"),
      ]);
      const file = fs.readFileSync(await download.path(), "utf8");
      assert.equal(file, generated);
    }
    assert.deepEqual(errors, []);
    console.log(
      engine.name(),
      "theme audit, negative controls, " + Object.keys(themes).length + " planner previews and exports passed",
    );
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

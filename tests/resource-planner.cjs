"use strict";
const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");
const {
  compose,
  resourcePresets,
} = require("../saas-ui-composer/scripts/compose.js");
const root =
  process.argv[2] ||
  pathToFileURL(resolve(__dirname, "../saas-ui-composer/assets") + "/").href;
const url = (f) => new URL(f, root).href;
(async () => {
  const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
  const b = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  const errors = [];
  try {
    const page = await b.newPage({
      viewport: { width: 1440, height: 960 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(4200);
    page.on("pageerror", (e) => errors.push(e.message));
    for (const [key, seed] of Object.entries(resourcePresets)) {
      await page.goto(url("orbit.html?tool=planner&scene=" + key));
      const plan = compose(seed);
      const link = page.locator("#result .example-shot");
      await link.locator("img").evaluate((el) => el.decode());
      assert.equal(await page.inputValue("[name=entity]"), seed.entity);
      assert.match(await link.getAttribute("href"), /medical\.html#beds/);
      assert.deepEqual(
        await page
          .locator("#result .plan-reuse a")
          .evaluateAll((as) =>
            as.map((a) => new URL(a.href).searchParams.get("item")),
          ),
        plan.design.reuse.items.map((i) => i.example.split("=")[1]),
      );
      const target = await page
        .locator("#result .plan-reuse a")
        .first()
        .evaluate((el) => el.href);
      const preview = await link.evaluate((el) => el.href);
      for (const width of [320, 390, 820, 2560]) {
        await page.setViewportSize({ width, height: 900 });
        const problems = await page.evaluate(() =>
          [
            document.documentElement,
            ...document.querySelectorAll(
              "#brief,#result,.plan-reuse,.plan-reuse>div",
            ),
          ]
            .filter((el) => el.scrollWidth > el.clientWidth + 2)
            .map((el) => el.id || el.tagName),
        );
        assert.deepEqual(problems, [], key + " " + width + " " + problems);
      }
      const drop = {
        beds: "available",
        turnover: "forecast",
        transfer: "sourceResource",
      }[key];
      await page.fill('[name="field-' + drop + '"]', "");
      assert.equal(
        await page
          .locator("#result .plan-reuse a[href*='" + plan.resourceView + "']")
          .count(),
        0,
      );
      await page.goto(target);
      await page.waitForSelector("#" + plan.resourceView + ":focus");
      await page.goto(preview);
      await page.waitForSelector(
        {
          beds: ".wc-towers",
          turnover: ".wc-aggregate",
          transfer: ".wb-transfer",
        }[key],
      );
    }
    await page.goto(url("medical.html#beds?zone=W05&status=已预留"));
    await page.waitForSelector(".wb-plan");
    assert.equal(await page.locator("[data-bed]:enabled").count(), 2);
    await page.goto(url("medical.html#reports?view=live"));
    await page.waitForSelector(".mr-legend");
    assert.deepEqual(errors, []);
    console.log(
      engine.name(),
      root,
      "编排器、字段降级、组件深链与清和医疗预览通过",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

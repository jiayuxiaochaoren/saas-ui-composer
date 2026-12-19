"use strict";
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { compose, presets } = require("../saas-ui-composer/scripts/compose.js");

async function run() {
  const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const p = await browser.newPage({ reducedMotion: "reduce" });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(6000);
    const links = () =>
      p.locator("#result .plan-reuse a").evaluateAll((nodes) =>
        nodes.map((a) => {
          const u = new URL(a.href);
          return (
            u.searchParams.get("tool") +
            (u.searchParams.has("item") ? "&item=" + u.searchParams.get("item") : "")
          );
        }),
      );
    for (const file of ["saas-ui-composer/assets/orbit.html", "dist/pages/index.html"]) {
      const base = pathToFileURL(path.join(__dirname, "..", file)).href;
      const online = file.startsWith("dist/");
      for (const [key, seed] of Object.entries(presets)) {
        const expected = compose(seed);
        await p.setViewportSize({ width: 1440, height: 950 });
        await p.goto(base + "?tool=planner&scene=" + key);
        await p.waitForSelector("#result .plan-reuse");
        const image = p.locator("#result .example-shot img");
        await image.evaluate((el) => el.decode());
        assert.match(await p.locator("#examples option:checked").innerText(), /物流/);
        assert.deepEqual(
          await links(),
          expected.design.reuse.items.map((i) => i.example),
        );
        const page = expected.design.cards.reference.page;
        const href = await p.getAttribute("#result .example-shot", "href");
        assert.ok(
          href.endsWith(online ? "dispatch-" + page + ".png" : "dispatch.html#" + page),
          href,
        );
        for (const width of [320, 390, 820, 2560]) {
          await p.setViewportSize({ width, height: 850 });
          const overflow = await p.evaluate(() =>
            [
              document.documentElement,
              ...document.querySelectorAll(
                "#sheet,.editor,#brief,#result,.plan-reuse,.plan-reuse>div",
              ),
            ]
              .filter((el) => el.scrollWidth > el.clientWidth + 2)
              .map((el) => el.id || el.tagName),
          );
          assert.deepEqual(overflow, [], key + " " + width + " " + overflow);
        }
        const drop = async (k) => p.fill('[name="field-' + k + '"]', "");
        if (key === "routes") {
          await p.selectOption("#brief [name=intent]", "locate");
          assert.equal((await links())[0], "operations&item=ops-map");
          assert.match(
            await p.getAttribute("#result .example-shot", "href"),
            online ? /dispatch-route-map.png$/ : /dispatch.html#routes[?]view=map$/,
          );
          await drop("geo");
          assert.deepEqual(await links(), ["operations&item=ops-routes"]);
          await p.selectOption("#brief [name=intent]", "lookup");
          assert.deepEqual(await links(), ["fields"]);
        } else if (key === "depots") {
          await drop("load");
          assert.deepEqual(await links(), ["widgets"]);
        } else if (key === "capacity") {
          await drop("available");
          assert.deepEqual(await links(), ["widgets"]);
          assert.match(await p.innerText(".plan-reuse"), /隐藏写入/);
        } else if (key === "shift") {
          await drop("now");
          assert.deepEqual(await links(), ["operations&item=ops-exceptions"]);
        } else {
          await drop("time");
          assert.deepEqual(await links(), ["charts"]);
        }
        await p.click('[data-do="reset-brief"]');
        assert.deepEqual(
          await links(),
          expected.design.reuse.items.map((i) => i.example),
        );
        if (key === "depots") {
          const target = await p.locator(".plan-reuse a").first().getAttribute("href");
          await p.goto(new URL(target, base).href);
          await p.waitForSelector("#ops-volume:focus");
        }
      }
    }
    assert.deepEqual(errors, []);
    console.log(
      engine.name(),
      "5 planner presets, field removal, recipe links and mobile layout passed offline and on Pages build",
    );
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

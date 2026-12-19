// Capture the fixture in a fresh context so previous dispatches never enter previews.
const { chromium } = require("playwright");
const { pathToFileURL } = require("node:url");
const path = require("node:path"),
  fs = require("node:fs");
const root = path.resolve(__dirname, "..");
const url = pathToFileURL(path.join(root, "saas-ui-composer/assets/dispatch.html")).href;
const pages = ["overview", "dispatch", "orders", "tracking", "exceptions", "depots", "routes", "reports"];
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const shots = {};
    for (const scale of [1, 0.7]) {
      const context = await browser.newContext({
        viewport: { width: 1440, height: 1024 },
        deviceScaleFactor: scale,
        reducedMotion: "reduce",
      });
      const p = await context.newPage();
      const errors = [];
      p.on("pageerror", (e) => errors.push(e));
      for (const slug of pages) {
        await p.goto(url + "#" + slug);
        await p.waitForSelector('nav a[href="#' + slug + '"][aria-current]', { timeout: 2500 });
        await p.evaluate(() => document.fonts.ready);
        await p.waitForTimeout(120);
        if (errors.length) throw errors[0];
        if (scale === 1)
          await p.screenshot({ path: path.join(root, "previews", "dispatch-" + slug + ".png") });
        else
          shots[slug] =
            "data:image/jpeg;base64," +
            (await p.screenshot({ type: "jpeg", quality: 86 })).toString("base64");
      }
      await p.goto(url + "#routes?view=map");
      if (scale === 1) {
        await p.locator(".rt-pin").first().waitFor({ timeout: 2500 });
        await p.evaluate(() => document.fonts.ready);
        await p.waitForTimeout(180);
        if (errors.length) throw errors[0];
        await p.screenshot({ path: path.join(root, "previews", "dispatch-route-map.png") });
        await p.setViewportSize({ width: 2512, height: 1304 });
        await p.goto(url + "#overview");
        await p.locator(".capacity").waitFor();
        await p.evaluate(() => document.fonts.ready);
        if (errors.length) throw errors[0];
        await p.screenshot({ path: path.join(root, "previews", "dispatch-wide.png") });
        await p.goto(url + "#reports");
        await p.locator(".rp-km").waitFor({ timeout: 2500 });
        await p.evaluate(() => document.fonts.ready);
        if (errors.length) throw errors[0];
        await p.screenshot({ path: path.join(root, "previews", "dispatch-reports-wide.png") });
      } else {
        await p.locator(".rt-pin").first().waitFor({ timeout: 2500 });
        await p.evaluate(() => document.fonts.ready);
        shots["route-map"] = "data:image/jpeg;base64," + (await p.screenshot({ type:"jpeg",quality:86 })).toString("base64");
      }
      await context.close();
    }
    fs.writeFileSync(
      path.join(root, "demo/dispatch-shots.js"),
      "const dispatchShots = " + JSON.stringify(shots) + ";\n",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

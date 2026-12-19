// Run against a local build or the exact same GitHub Pages project URL from README.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");
const { gallery } = require("../scripts/pages-gallery.cjs");
const output = path.resolve(__dirname, "../dist/pages");
const live = process.argv.includes("--live");
const home = live
  ? "https://jiayuxiaochaoren.github.io/saas-ui-composer/"
  : pathToFileURL(path.join(output, "index.html")).href;
async function run() {
  if (!live) {
    const entries = fs.readdirSync(output).filter((f) => f !== ".git");
    assert.deepEqual(entries.sort(), [".nojekyll", "LICENSE", "index.html", "previews"]);
    const actual = fs.readdirSync(path.join(output, "previews")).map((x) => "previews/" + x);
    assert.deepEqual(actual.sort(), [...new Set(Object.values(gallery))].sort());
    for (const f of actual)
      assert.deepEqual(
        fs.readFileSync(path.join(output, f)),
        fs.readFileSync(path.resolve(__dirname, "..", f)),
      );
  }
  const browser =
    process.env.ENGINE === "webkit"
      ? await webkit.launch()
      : await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const c = await browser.newContext({
      viewport: { width: 1440, height: 980 },
      reducedMotion: "reduce",
    });
    const errors = [];
    c.on("page", (p) => p.on("pageerror", (e) => errors.push(e.message)));
    c.on("response", (r) => {
      if (r.status() >= 400) errors.push([r.url(), r.status()]);
    });
    const p = await c.newPage();
    p.setDefaultTimeout(live ? 45000 : 4000);
    async function goto(suffix = "") {
      const res = await p.goto(home + suffix);
      if (live && res) assert.equal(res.status(), 200, home + suffix);
      await p.waitForSelector("#workspace");
    }
    await goto();
    const palette = () => p.getAttribute("html", "data-palette");
    assert.equal(await palette(), "glass");
    assert.equal(await p.title(), "回款概览 · Orbit");
    await p.click("#rail [data-view=renewal]");
    await p.fill("#note", "演示记录");
    await p.click('[data-ticket="1"]');
    assert.equal(await p.inputValue("#note"), "");
    await p.click('[data-ticket="0"]');
    assert.equal(await p.inputValue("#note"), "演示记录");
    const plannerKeys = ["production", "commerce", "hiring", "studio"];
    const keys = [...plannerKeys, "dispatch"];
    await p.click("[data-scene-menu]");
    assert.deepEqual(
      await p
        .locator("#scene-picker a:not([aria-current])")
        .evaluateAll((els) => els.map((el) => el.getAttribute("href"))),
      keys.map((k) => gallery[k]),
    );
    await p.keyboard.press("Escape");
    const verified = new Set();
    for (const key of keys) {
      const [child] = await Promise.all([
        c.waitForEvent("page"),
        p.click(`#rail [data-template-link=${key}]`),
      ]);
      await child.waitForURL(new URL(gallery[key], home).href);
      assert.equal(await child.evaluate(() => document.contentType), "image/png");
      await child
        .locator("img")
        .first()
        .evaluate((img) => img.decode());
      verified.add(child.url());
      await child.close();
    }
    assert.equal(await p.inputValue("#note"), "演示记录");
    await goto("?tool=appearance");
    await p.click(".look-dialog [data-palette-choice=hiring]");
    assert.equal(await palette(), "hiring");
    await p.click(".look-dialog [data-look-reset]");
    assert.equal(await palette(), "glass");
    await goto("?theme=production");
    assert.equal(await palette(), "production");
    await goto("?theme=unknown");
    assert.equal(await palette(), "glass");
    await goto("#catalog");
    assert.equal(await palette(), "glass");
    await p.waitForSelector("#catalog");
    await p.locator("#lib-switch").check();
    assert(await p.isChecked("#lib-switch"));
    await goto("?tool=cards");
    await p.click("[data-dc-claim]");
    await p.click('#top [data-do="appearance"]');
    await p.click('.look-dialog [data-palette-choice="hiring"]');
    await p.keyboard.press("Escape");
    assert.equal(await p.textContent("#dc-flag strong"), "02");
    assert.equal(await p.locator("[data-dc-case][data-mine]").count(), 1);
    const report = await p.evaluate(require("../saas-ui-composer/scripts/theme-audit.js"), {
      checks: [
        { selector: "#dc-flag", property: "background-color", token: "--accent" },
        { selector: "#dc-thread stop:nth-child(2)", property: "stop-color", token: "--accent" },
        { selector: ".pk-stars [aria-checked=true] svg", property: "fill", token: "--primary" },
      ]
    });
    assert.deepEqual(report.issues, []);
    await goto("?tool=planner");
    await p.locator(".component-form summary").click();
    await p.fill('[name="customName"]', "旁白音量");
    await p.selectOption('[name="customKind"]', "range");
    await p.selectOption('#brief-theme', 'hiring');
    assert.match(await p.innerText('.plan-bindings'), /--on-primary/);
    assert.equal(await palette(), "glass");
    await goto("?tool=templates");
    await p.waitForSelector("[data-lib-tab=templates][aria-current]");
    const buttons = await p.locator("[data-demo-module]").all();
    assert.equal(buttons.length, 25);
    assert.equal(await buttons[0].getAttribute("data-demo-module"), "dispatch#overview");
    assert.equal(await p.locator('[data-demo-module^="dispatch#"]').count(),9);
    assert.equal(await p.locator(".domain-links").count(),0);
    assert.equal(await p.locator('[data-demo-module^="studio#"]').count(),0);
    assert.equal(await p.locator('[data-demo-module^="home#"]').count(),4);
    for (const b of buttons) {
      await b.click();
      const key = await b.getAttribute("data-demo-module");
      const link = b.locator("xpath=ancestor::article/a");
      assert.equal(await link.getAttribute("href"), gallery[key]);
      assert.equal(await link.locator("img").getAttribute("src"), gallery[key]);
      await link.locator("img").evaluate((el) => el.decode());
      verified.add(new URL(gallery[key], home).href);
    }
    await p.click('[data-layout-choice="dispatch"]');
    assert.equal(await p.getAttribute('#result [aria-label="卡片组合"] a[href*="dispatch-"]', "href"), gallery["dispatch#exceptions"]);
    await p.keyboard.press("Escape");
    await p.click('[data-layout-choice="home"]');
    assert.equal(await p.getAttribute("#result .example-shot","href"), gallery.home);
    await p.keyboard.press("Escape");
    for (const width of [390, 1440, 2560]) {
      await p.setViewportSize({ width, height: 980 });
      assert(
        await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        "Overflow at " + width,
      );
    }
    for (const key of plannerKeys) {
      await goto("?tool=planner&scene=" + key);
      await p.waitForSelector("#result .example-shot");
      for (const v of await p
        .locator("#result .example-shot,#result nav[aria-label=其他后台入口] a")
        .evaluateAll((els) => els.map((a) => a.getAttribute("href")))) {
        assert(Object.values(gallery).includes(v), v);
      }
    }
    if (live) {
      const targets = [
        ...new Set(
          [
            ...fs
              .readFileSync(path.join(__dirname, "../README.md"), "utf8")
              .matchAll(/\]\((https:\/\/jiayuxiaochaoren\.github\.io\/saas-ui-composer\/[^)]*)\)/g),
          ].map((m) => m[1]),
        ),
      ];
      assert(targets.length >= 5);
      for (const url of targets) {
        if (url.endsWith(".png")) {
          assert(verified.has(url), "Expected the same screenshot opened from Orbit: " + url);
          continue;
        }
        await goto(url.slice(home.length));
        assert.equal(await palette(), "glass", url);
        const { hash, searchParams } = new URL(url);
        const tool = searchParams.get("tool");
        if (tool === "appearance" || tool === "planner") await p.waitForSelector("dialog[open]");
        else if (tool) await p.waitForSelector(`[data-lib-tab="${tool}"][aria-current]`);
        else if (hash) await p.waitForSelector(`body[data-view="${hash.slice(1)}"]`);
      }
      console.log(targets.length, "README entries verified");
    }
    assert.deepEqual(errors, []);
    console.log(home, "Orbit workflow, themes, catalog, planner and 6 screenshot sets passed");
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

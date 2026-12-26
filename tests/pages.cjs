// Run against a local build or the exact same GitHub Pages project URL from README.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const { gallery, publish } = require("../scripts/pages-gallery.cjs");
const output = path.resolve(__dirname, "../dist/pages");
const live = process.argv.includes("--live");
const home = "https://jiayuxiaochaoren.github.io/saas-ui-composer/";
const dispatch = new URL("dispatch.html", home);
const routeMap = "dispatch.html#routes?view=map";
const shop = new URL("sono/", home);
const crm = new URL("xg/", home);

// Exercise ESM imports and directory indexes under the real project prefix
// without opening a server or sending requests to GitHub in the default run.
async function fromBuild(route) {
  const url = new URL(route.request().url());
  url.search = url.hash = "";
  if (!url.href.startsWith(home)) return route.fulfill({ status: 403 });
  const relative = url.href.slice(home.length) + (url.pathname.endsWith("/") ? "index.html" : "");
  const file = path.join(output, relative);
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return route.fulfill({ status: 404 });
  await route.fulfill({ path: file });
}

async function run() {
  if (!live) {
    publish(path.resolve(__dirname, ".."), output, true);
    const entries = fs.readdirSync(output).filter((f) => f !== ".git");
    assert.deepEqual(entries.sort(), [".nojekyll", "LICENSE", "dispatch.html", "index.html", "previews", "sono", "xg"]);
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
      serviceWorkers: "block",
    });
    if (!live) await c.route("**/*", fromBuild);
    const errors = [];
    c.on("page", (p) => p.on("pageerror", (e) => errors.push(e.message)));
    c.on("response", (r) => {
      if (r.status() >= 400) errors.push([r.url(), r.status()]);
    });
    c.setDefaultTimeout(live ? 45000 : 4000);
    const p = await c.newPage();
    async function goto(target = "") {
      const url = new URL(target, home);
      const res = await p.goto(url.href);
      if (res) assert.equal(res.status(), 200, url.href);
      if (url.pathname === dispatch.pathname) {
        const [view, query] = url.hash.slice(1).split("?");
        await p.waitForSelector(`#main[data-view="${view || "overview"}"]`);
        if (view === "routes") {
          const mode = new URLSearchParams(query).get("view") || "cards";
          await p.waitForSelector(`.rt-work[data-mode="${mode}"]`);
        }
      } else if (url.pathname === shop.pathname || url.pathname === crm.pathname) {
        const edition = url.searchParams.get("edition") || "library";
        await p.waitForSelector(`[data-edition="${edition}"][aria-pressed=true]`);
        if (url.pathname === shop.pathname) {
          const view = url.searchParams.get("view") || "overview";
          const region = { overview: ".workbench", products: ".catalog", orders: ".orders", fulfillment: ".operations" }[view];
          await p.waitForSelector("#shop " + region);
        } else {
          const page = url.hash.slice(1).split("?")[0] || "overview";
          await p.waitForSelector(`body[data-page="${page}"] #main h1`);
        }
      } else await p.waitForSelector("#workspace");
      return url;
    }
    async function checkWidth(width) {
      await p.setViewportSize({ width, height: 980 });
      // Native charts remeasure their containers in a ResizeObserver.
      await p.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
      assert(
        await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        "Overflow at " + width + " on " + p.url(),
      );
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
    const stills = ["production", "commerce", "hiring"];
    const plannerKeys = [...stills, "studio"];
    assert.equal(await p.locator("#rail [data-template-link=studio]").count(), 0);
    assert.doesNotMatch(await p.innerText("#rail"), /视频解说/);
    assert.match(await p.innerText("#rail [data-template-link=dispatch]"), /可交互/);
    for (const width of [1024, 1440, 1920]) {
      await checkWidth(width);
      const insets = await p.locator("#rail [data-template-link]").evaluateAll((buttons) =>
        buttons.map((b) => b.getBoundingClientRect().right - b.querySelector("svg:last-child").getBoundingClientRect().right),
      );
      assert.ok(Math.min(...insets) >= 10 && Math.max(...insets) - Math.min(...insets) < 1, width + "px right insets " + insets);
    }
    await checkWidth(1440);
    await p.click("[data-scene-menu]");
    assert.deepEqual(
      await p
        .locator("#scene-picker a:not([aria-current])")
        .evaluateAll((els) => els.map((el) => el.getAttribute("href"))),
      [...plannerKeys.map((k) => gallery[k]), "dispatch.html", gallery.home, gallery.medical],
    );
    const verified = new Set();
    async function openShot(key, selector) {
      const [child] = await Promise.all([c.waitForEvent("page"), p.click(selector)]);
      await child.waitForURL(new URL(gallery[key], home).href);
      assert.equal(await child.evaluate(() => document.contentType), "image/png");
      await child
        .locator("img")
        .first()
        .evaluate((img) => img.decode());
      verified.add(child.url());
      await child.close();
    }
    await openShot("studio", `#scene-picker a[href="${gallery.studio}"]`);
    await p.keyboard.press("Escape");
    for (const key of [...stills, "home", "medical"]) await openShot(key, `#rail [data-template-link=${key}]`);
    const [logistics] = await Promise.all([
      c.waitForEvent("page"),
      p.click("#rail [data-template-link=dispatch]"),
    ]);
    await logistics.waitForURL(dispatch.href);
    await logistics.click('.shift-windows [data-window="1"]');
    await logistics.waitForSelector("#shift-details .shift-detail");
    await logistics.click("#top [data-act=demo]");
    await logistics.click('dialog a[href="index.html?tool=templates"]');
    await logistics.waitForSelector("[data-lib-tab=templates][aria-current]");
    await logistics.close();
    assert.equal(await p.inputValue("#note"), "演示记录");
    await goto(routeMap);
    await checkWidth(390);
    await p.click("[data-route-view=cards]");
    await p.waitForSelector(".rt-work[data-mode=cards]");
    await checkWidth(1440);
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
    assert.equal(buttons.length, 29);
    assert.equal(await buttons[0].getAttribute("data-demo-module"), "dispatch#overview");
    assert.equal(await p.locator('[data-demo-module^="dispatch#"]').count(),9);
    assert.deepEqual(
      await p.locator(".domain-links a").evaluateAll((els) => els.map((a) => a.getAttribute("href"))),
      ["dispatch.html#activity", "dispatch.html#fleet"],
    );
    assert.equal(await p.locator('[data-demo-module^="studio#"]').count(),0);
    assert.equal(await p.locator('[data-demo-module^="home#"]').count(),4);
    for (const b of buttons) {
      await b.click();
      const key = await b.getAttribute("data-demo-module");
      const link = b.locator("xpath=ancestor::article/a");
      const [scene, id] = key.split("#");
      const href = scene === "dispatch"
        ? (id === "route-map" ? routeMap : "dispatch.html#" + id)
        : gallery[key];
      assert.equal(await link.getAttribute("href"), href);
      assert.equal(await link.locator("img").getAttribute("src"), gallery[key]);
      await link.locator("img").evaluate((el) => el.decode());
      verified.add(new URL(gallery[key], home).href);
    }
    await p.click('[data-layout-choice="dispatch"]');
    assert.equal(await p.getAttribute("#result .example-shot", "href"), "dispatch.html#exceptions");
    assert.equal(await p.getAttribute("#result .example-shot img", "src"), gallery["dispatch#exceptions"]);
    assert.equal(
      await p.getAttribute('#result [aria-label="卡片组合"] a[href^="dispatch.html"]', "href"),
      "dispatch.html#exceptions",
    );
    await p.keyboard.press("Escape");
    await p.click('[data-layout-choice="medical"]');
    assert.equal(await p.getAttribute("#result .example-shot","href"), gallery["medical#queue"]);
    await p.keyboard.press("Escape");
    await p.click('[data-layout-choice="home"]');
    assert.equal(await p.getAttribute("#result .example-shot","href"), gallery.home);
    await p.keyboard.press("Escape");
    for (const width of [390, 1440, 2560]) await checkWidth(width);
    for (const key of plannerKeys) {
      await goto("?tool=planner&scene=" + key);
      await p.waitForSelector("#result .example-shot");
      for (const v of await p
        .locator("#result .example-shot,#result nav[aria-label=其他后台入口] a")
        .evaluateAll((els) => els.map((a) => a.getAttribute("href")))) {
        assert(Object.values(gallery).includes(v), v);
      }
    }
    for (const target of ["sono/?edition=library", "xg/?edition=library#reports"]) {
      const url = await goto(target);
      const commerce = url.pathname === shop.pathname;
      await checkWidth(1440);
      for (const edition of ["original", "library"]) {
        await p.click(`[data-edition="${edition}"]`);
        await p.waitForSelector(`[data-edition="${edition}"][aria-pressed=true]`);
        assert.equal(new URL(p.url()).searchParams.get("edition"), edition);
        assert.equal(new URL(p.url()).hash, url.hash);
      }
      await p.click(commerce ? "[data-shop=reuse]" : "[data-act=usage]");
      await p.waitForSelector(commerce ? "dialog[open] .usage" : "#dialog .xg-audit code");
      await p.keyboard.press("Escape");
      await checkWidth(390);
      await checkWidth(1440);
    }
    {
      const targets = [
        ...new Set(
          [
            ...fs
              .readFileSync(path.join(__dirname, "../README.md"), "utf8")
              .matchAll(/\]\((https:\/\/jiayuxiaochaoren\.github\.io\/saas-ui-composer\/[^)]*)\)/g),
          ].map((m) => m[1]),
        ),
      ];
      assert(targets.length, "No project preview links in README");
      for (const url of targets) {
        if (url.endsWith(".png")) {
          assert(verified.has(url), "Expected the same screenshot opened from Orbit: " + url);
          continue;
        }
        const { pathname, hash, searchParams } = await goto(url);
        if ([dispatch.pathname, shop.pathname, crm.pathname].includes(pathname)) continue;
        assert.equal(await palette(), "glass", url);
        const tool = searchParams.get("tool");
        if (tool === "appearance" || tool === "planner") await p.waitForSelector("dialog[open]");
        else if (tool) await p.waitForSelector(`[data-lib-tab="${tool}"][aria-current]`);
        else if (hash) await p.waitForSelector(`body[data-view="${hash.slice(1)}"]`);
      }
      console.log(targets.length, "README entries verified");
    }
    assert.deepEqual(errors, []);
    console.log(live ? home : output, "Orbit, dispatch, SONO, CRM, themes, catalog, planner and previews passed");
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

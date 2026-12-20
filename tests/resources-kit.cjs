"use strict";
const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const audit = require("../saas-ui-composer/scripts/geometry-audit.js");
const url = pathToFileURL(
  path.resolve(
    process.argv[2] ||
      path.join(__dirname, "../saas-ui-composer/assets/orbit.html"),
  ),
).href;
const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
async function run() {
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const p = await browser.newPage({
      viewport: { width: 1630, height: 940 },
      reducedMotion: "reduce",
    });
    const errors = [];
    p.setDefaultTimeout(5500);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await p.goto(url + "?tool=resources&item=res-capacity");
    await p.waitForSelector("#res-capacity:focus");
    const find = (key, val) =>
      p.locator(
        val === undefined
          ? "[data-rk-" + key + "]"
          : `[data-rk-${key}="${val}"]`,
      );
    const chosen = async (id) => {
      const buttons = p.locator("[data-rk-bed][aria-pressed=true]");
      const items = await buttons.evaluateAll((nodes) =>
        nodes.map((n) => +n.dataset.rkBed),
      );
      assert.deepEqual(items, [id, id, id]);
    };
    const text = (s) => p.locator(s).textContent();
    const cap = async () => text("#res-capacity .rk-line b");
    const target = find("target");
    const measure = async (width) => {
      const issues = await p.evaluate(audit, {
        scope: "#jump-resources",
        discoverRows: true,
        minInset: 12,
        minGap: 8,
        requiredControls: [
          "[data-rk-storey]",
          "[data-rk-tower]",
          "[data-rk-target]",
        ],
      });
      assert.deepEqual(
        [...issues.rowIssues, ...issues.controlIssues],
        [],
        width +
          " " +
          JSON.stringify([...issues.rowIssues, ...issues.controlIssues]),
      );
      assert.ok(issues.pageOverflow <= 1);
      const overflow = await p.evaluate(() =>
        [...document.querySelectorAll("#jump-resources *")]
          .filter(
            (el) =>
              !el.matches(".rk-live") &&
              el.clientWidth > 0 &&
              el.scrollWidth > el.clientWidth + 1,
          )
          .map((el) => el.id || el.className),
      );
      assert.deepEqual(
        overflow,
        [],
        "overflow " + width + " " + overflow.join(", "),
      );
    };
    if (!(await p.evaluate(() => Scene.online)))
      assert.match(
        await p.getAttribute(".rk-open", "href"),
        /medical[.]html#beds$/,
      );
    assert.equal(await p.locator("#jump-resources .kit-cell").count(), 6);
    const ids = await p
      .locator("#jump-resources .kit-cell")
      .evaluateAll((nodes) =>
        nodes.map((el) => [el.id, el.querySelector("h3").textContent]),
      );
    for (const [id, title] of ids) {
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
      await p.waitForSelector("#" + id + ":focus");
      await p.waitForSelector("[data-lib-tab=resources][aria-current]");
      assert.equal(
        await p.getAttribute("[data-lib-tab][aria-current]", "data-lib-tab"),
        "resources",
      );
    }
    assert.equal(await cap(), "19 / 69 床");
    await chosen(0);
    await find("floor", 24).press("Enter");
    assert.equal(await find("tower").inputValue(), "2");
    assert.equal(await find("storey").inputValue(), "4");
    assert.equal(
      await p.locator("[data-rk-bed][aria-pressed=true]").count(),
      0,
    );
    const tower = await find("tower").elementHandle();
    await tower.focus();
    await tower.selectOption("1");
    assert.ok(await tower.evaluate((el) => document.activeElement === el));
    await find("storey").selectOption("3");
    await find("zone", 1).press("Space");
    await find("jump", "map").first().press("Enter");
    await p.waitForSelector("#res-map:focus");
    await p.locator('[data-rk-bed="7"][data-rk-slot=map]').click();
    await chosen(7);
    await find("density", 1).click();
    await chosen(7);
    assert.equal(await target.inputValue(), "7");
    await find("room", 3).press("Enter");
    assert.equal(await find("room", 0).getAttribute("aria-expanded"), "false");
    await p.locator('[data-rk-bed="11"][data-rk-slot=time]').press("Space");
    assert.ok(await find("review").isDisabled());
    assert.equal(await target.inputValue(), "");
    await chosen(11);
    await target.selectOption("37");
    await chosen(37);
    const line = await text(".rk-source");
    assert.match(line, /1 号楼 · 3 层 · 内科三病区 · 301-01/);
    await find("review").press("Enter");
    assert.match(
      await text(".rk-target"),
      /2 号楼 · 3 层 · 普外一病区 · 301-02/,
    );
    await find("cancel").press("Space");
    assert.equal(await target.inputValue(), "37");
    await find("review").click();
    await find("zone", 7).click();
    assert.equal(await find("confirm").count(), 0);
    assert.ok(await find("review").isDisabled());
    await target.selectOption("37");
    await find("review").click();
    await find("confirm").press("Space");
    assert.equal(await cap(), "18 / 69 床");
    assert.match(await text(".rk-summary"), /沈＊青 已转床/);
    await find("show", 0).click();
    await chosen(0);
    await p.waitForSelector('[data-rk-bed="0"][data-rk-slot=map]:focus');
    assert.equal(
      await p
        .locator('[data-rk-bed="0"][data-rk-slot=cards]')
        .getAttribute("data-rk-state"),
      "3",
    );
    await find("show", 37).click();
    await chosen(37);
    assert.match(
      await text('[data-rk-bed="37"][data-rk-slot=cards]'),
      /沈＊青/,
    );
    assert.ok(await p.locator('[data-rk-bed="37"] .rk-plan-time').count());
    await find("reset").press("Enter");
    assert.equal(await cap(), "19 / 69 床");
    await p.locator('[data-rk-bed="1"][data-rk-slot=cards]').press("Enter");
    await find("source").click();
    assert.match(await text(".rk-source"), /301-02/);
    await target.selectOption("37");
    await chosen(37);
    const colors = new Set();
    for (const palette of ["glass", "teal", "violet"]) {
      await p.click('#top [data-do="appearance"]');
      await p.click(`.look-dialog [data-palette-choice="${palette}"]`);
      await p.keyboard.press("Escape");
      await chosen(37);
      colors.add(
        await p
          .locator('.rk-meter [data-rk-state="1"]')
          .first()
          .evaluate((el) => getComputedStyle(el).backgroundColor),
      );
      for (const width of [
        320, 390, 768, 1024, 1280, 1440, 1544, 1680, 1920, 2560, 3440,
      ]) {
        await p.setViewportSize({ width, height: 960 });
        await p.click("[data-lib-tab=resources]");
        await measure(width);
      }
    }
    assert.equal(colors.size, 3);
    assert.deepEqual(errors, []);
    console.log(
      engine.name(),
      "6 resource examples, search, selection, move, reset, 3 themes and 11 widths OK",
    );
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

"use strict";
const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const audit = require("../saas-ui-composer/scripts/geometry-audit.js");

async function run() {
  const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const url = pathToFileURL(
      path.resolve(
        process.argv[2] || path.join(__dirname, "../saas-ui-composer/assets/orbit.html"),
      ),
    ).href;
    const p = await browser.newPage({
      viewport: { width: 1440, height: 920 },
      reducedMotion: "reduce",
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.text().includes("Missing Phosphor")) errors.push(m.text());
    });
    p.setDefaultTimeout(4500);
    await p.goto(url + "?tool=operations&item=ops-routes");
    await p.waitForSelector("#ops-routes:focus");
    const text = (s) => p.locator(s).textContent();
    const online = await p.evaluate(() => Scene.online);
    assert.match(
      await p.getAttribute("#ops-map a", "href"),
      online ? /dispatch-route-map[.]png$/ : /dispatch[.]html#routes\?view=map$/,
    );
    await p.locator("[data-leg='1']").press("Enter");
    assert.match(await text("#ops-map [role=status]"), /钱塘 → 西湖 · 4 单/);
    await p.selectOption("#ops-peer", "1");
    assert.match(await text("#ops-map [role=status]"), /拱墅 → 西湖/);
    await p.locator("#ops-routes .ops-heading button").press("Enter");
    await p.waitForSelector("#ops-map:focus");
    await p.locator("[data-pin='2']").press("Space");
    assert.equal(await p.inputValue("#ops-peer"), "2");
    await p.click("[data-reverse]");
    assert.match(await text("[data-leg][aria-pressed=true]"), /西湖 → 萧山/);
    const enabled = p.locator("#ops-capacity [data-action-row]:enabled");
    assert.equal(await enabled.count(), 1);
    await enabled.first().click();
    assert.match(await text("#ops-capacity [role=status]"), /已预选/);
    await p.locator(".ops-bars button").nth(4).press("Space");
    assert.equal(await enabled.count(), 0);
    assert.match(await text("#ops-capacity [role=status]"), /无匹配/);
    await p.locator(".ops-bars button").first().click();
    assert.equal(await enabled.count(), 2);
    await enabled.first().click();
    await enabled.first().click();
    assert.equal(await p.locator("#ops-capacity [aria-pressed=true]").count(), 0);
    await p.click("[data-next]");
    assert.match(await text(".ops-ticket"), /定位中断/);
    await p.locator("[data-claim]").press("Enter");
    assert.equal(await text("#ops-deadlines [role=status]"), "3 单");
    await p.locator("#ops-deadlines [data-action-row]").first().click();
    assert.match(await text(".ops-ticket"), /车辆故障/);
    assert.ok(await p.isDisabled("[data-next]"));
    await p.locator("#ops-deadlines [data-action-row]").nth(1).click();
    await p.click("[data-next]");
    assert.equal(await text("[data-claim]"), "撤销接手");
    await p.click("[data-claim]");
    assert.equal(await text("#ops-deadlines [role=status]"), "4 单");
    const stroke = () =>
      p.locator(".ops-map .ops-selected").evaluate((el) => getComputedStyle(el).stroke);
    const initial = await stroke();
    await p.click('#top [data-do="appearance"]');
    await p.click('.look-dialog [data-palette-choice="logistics"]');
    await p.keyboard.press("Escape");
    assert.notEqual(await stroke(), initial);
    assert.equal(await p.inputValue("#ops-peer"), "2");
    for (const width of [320, 390, 768, 1024, 1280, 1440, 1920, 2560, 3440]) {
      await p.setViewportSize({ width, height: 900 });
      await p.click("[data-lib-tab=operations]");
      const result = await p.evaluate(audit, {
        scope: "#jump-operations",
        discoverRows: true,
        requiredControls: ["#ops-peer"],
        minInset: 12,
        minGap: 8,
      });
      assert.deepEqual([...result.rowIssues, ...result.controlIssues], [], String(width));
      assert.ok(result.pageOverflow <= 1);
      const overflow = await p.evaluate(() =>
        [...document.querySelectorAll("#jump-operations *")]
          .filter((el) => el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1)
          .map((el) => el.id || el.className),
      );
      assert.deepEqual(overflow, [], "width " + width + " " + overflow.join(" "));
    }
    assert.deepEqual(errors, []);
    console.log(
      engine.name(),
      "route, dispatch, exception pairs, deep links, themes and widths passed",
      online ? "Pages" : "offline",
    );
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

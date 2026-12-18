"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");
const { themes } = require("../saas-ui-composer/scripts/themes.js");

async function exercise(page, file) {
  const base = pathToFileURL(path.resolve(__dirname, "..", file)).href;
  await page.goto(base + "?tool=actions");
  await page.waitForSelector("[data-lib-tab=actions][aria-current]");
  const loc = (selector) => page.locator(selector);
  const btn = (key) => loc(`[data-qa="${key}"]`);
  const row = (i) => loc(`[data-qa-row="${i}"]`);
  const choice = (i) => loc(`[data-qa-choice="${i}"]`);
  const press = (key) => page.keyboard.press(key);
  const input = loc("#qa-add input");
  const tagNames = () => loc("#qa-tags [data-qa-remove]").allTextContents();
  const labels = await tagNames();

  assert.equal(await loc(".qa-list button").count(), 4);
  assert.equal(await loc("#qa-count b").innerText(), "1");
  await btn("save").focus();
  await press("Enter");
  assert.equal(await btn("save").getAttribute("aria-pressed"), "true");
  await btn("details").click();
  assert.match(await loc("#qa-detail").innerText(), /30 个席位/);
  await btn("details").click();
  assert.equal(await loc(".qa-team .avatar").count(), 2);

  // The split action must work without a pointer, including escape and focus return.
  await btn("menu").focus();
  await press("ArrowUp");
  assert.equal(await loc("[data-qa=urgent]:focus").count(), 1);
  await press("Home");
  assert.equal(await loc("[data-qa=standard]:focus").count(), 1);
  await press("Escape");
  assert.equal(await loc("[data-qa=menu]:focus").count(), 1);
  await btn("menu").click();
  await btn("details").click();
  assert.ok(await loc("#qa-menu").isHidden());
  await btn("menu").click();
  await press("ArrowDown");
  await press("Enter");
  assert.ok(await btn("submit").isDisabled());
  assert.equal(await btn("submit").getAttribute("aria-busy"), "true");
  assert.ok(await btn("cancel").isDisabled());
  await page.waitForSelector("#qa-message:has-text('已加急')");
  assert.equal(await loc("#qa-count b").innerText(), "2");
  assert.ok(await btn("submit").isDisabled());
  await btn("cancel").click();
  assert.equal(await loc("#qa-count b").innerText(), "1");
  await btn("cancel").click();
  assert.match(await row(0).innerText(), /已作废/);
  await btn("cancel").click();
  assert.match(await row(0).innerText(), /草稿/);

  await btn("new").click();
  await input.fill(labels[0]);
  await press("Enter");
  assert.equal(await input.getAttribute("aria-invalid"), "true");
  await input.fill("<img src=x>");
  await press("Enter");
  assert.equal(await loc("#qa-tags img").count(), 0);
  assert.ok((await tagNames()).includes("<img src=x>"));
  await loc("[data-qa-remove='3']").click();
  assert.deepEqual(await tagNames(), labels);
  await choice(0).click();
  assert.equal(await choice(0).getAttribute("aria-pressed"), "false");
  await btn("new").click();
  await press("Escape");
  assert.equal(await loc("[data-qa=new]:focus").count(), 1);
  await btn("reset").click();
  for (const i of [1, 3, 4]) await choice(i).click();
  assert.equal(await loc("#qa-limit").innerText(), "6 / 6");
  assert.ok(await btn("new").isDisabled());
  assert.ok(await choice(5).isDisabled());

  await btn("submit").click();
  await row(2).click();
  await row(2).focus();
  await page.waitForSelector("[data-qa-row='0'] [data-state=pending]");
  assert.equal(await loc("[data-qa-row='2']:focus").count(), 1);
  assert.match(await loc("#qa-client").innerText(), /北辰物流/);
  assert.ok(await btn("submit").isDisabled());
  assert.ok(await btn("cancel").isHidden());
  assert.equal(await btn("save").getAttribute("aria-pressed"), "false");
  await row(0).click();
  assert.equal(await btn("save").getAttribute("aria-pressed"), "true");
  assert.equal(await loc("#qa-limit").innerText(), "6 / 6");
  await btn("reset").click();
  await btn("cancel").click();
  assert.ok(await btn("submit").isEnabled());
  assert.deepEqual(await tagNames(), labels);
}

async function geometry(page) {
  const widths = [320, 375, 390, 768, 960, 1024, 1280, 1440, 1920, 2560];
  await page.click("[data-qa=new]");
  await page.fill("#qa-add input", "大客户续费与服务合同评估");
  await page.keyboard.press("Enter");
  await page.click("[data-qa=new]");
  await page.click("[data-qa=menu]");
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    const errors = await page.evaluate(async () => {
      await document.fonts.ready;
      const issues = [];
      const root = document.querySelector(".qa-demo");
      for (const el of root.querySelectorAll("*")) {
        if (!el.clientWidth || el.tagName === "INPUT") continue;
        const rect = el.getBoundingClientRect(),
          panel = el.closest(".lib-panel").getBoundingClientRect();
        if (
          el.scrollWidth > el.clientWidth + 1 ||
          rect.left < panel.left - 1 ||
          rect.right > panel.right + 1
        )
          issues.push(el.outerHTML.slice(0, 80));
      }
      for (const row of root.querySelectorAll("[data-qa-row]")) {
        const box = row.getBoundingClientRect();
        const a = row.firstElementChild.getBoundingClientRect().left - box.left;
        const b = box.right - row.lastElementChild.getBoundingClientRect().right;
        if (a < 10 || Math.abs(a - b) > 1) issues.push("asymmetric row");
      }
      return issues;
    });
    assert.deepEqual(errors, [], width + "px " + JSON.stringify(errors));
  }
}
async function run() {
  const b =
    process.env.ENGINE === "webkit"
      ? await webkit.launch()
      : await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    p.setDefaultTimeout(4000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    p.on("request", (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    await exercise(p, "index.html");
    await geometry(p);
    for (const key of Object.keys(themes)) {
      await p.evaluate((k) => orbitLook.apply(k), key);
      const primary = await p
        .locator("[data-qa=submit]")
        .evaluate((el) => getComputedStyle(el).getPropertyValue("--primary"));
      assert.equal(primary.trim().toLowerCase(), themes[key].tokens.primary.toLowerCase());
    }
    await p.setViewportSize({ width: 390, height: 844 });
    await exercise(p, "saas-ui-composer/assets/orbit.html");
    assert.deepEqual(errors, []);
    console.log(
      "Quote buttons, split menu, keyboard, statuses, tag limits and escaping, two offline entries, ten widths and theme tokens passed.",
    );
  } finally {
    await b.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

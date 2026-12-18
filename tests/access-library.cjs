"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");
const url = pathToFileURL(path.resolve(__dirname, "../index.html")).href;
const { themes } = require("../saas-ui-composer/scripts/themes.js");

async function run() {
  const useWebKit = process.env.ENGINE === "webkit";
  const browser = useWebKit
    ? await webkit.launch()
    : await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(3800);
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("request", (r) => {
      if (/^https?:/.test(r.url())) errors.push("unexpected network request");
    });
    const open = async (theme) => {
      await page.goto(url + "?theme=" + theme + "#catalog");
      await page.waitForSelector(".access-demo");
      await page.click("[data-lib-tab=access]");
    };
    const geometry = async () => {
      const failed = await page.evaluate(async () => {
        await document.fonts.ready;
        const box = (el) => el.getBoundingClientRect();
        const root = document.querySelector(".access-demo");
        const failures = [];
        for (const el of root.querySelectorAll("*")) {
          if (!el.clientWidth || !el.checkVisibility?.({ visibilityProperty: true })) continue;
          if (
            el.scrollWidth > el.clientWidth + 1 ||
            box(el).left < box(root).left - 1 ||
            box(el).right > box(root).right + 1
          )
            failures.push(el.outerHTML.slice(0, 70));
        }
        for (const sw of root.querySelectorAll(".ui-switch")) {
          const label = sw.closest("label"),
            bounds = box(label),
            icon = box(sw),
            first = box(label.firstElementChild);
          const delta = bounds.right - icon.right - (first.left - bounds.left);
          if (
            bounds.height < 44 ||
            Math.abs(delta) > 1 ||
            bounds.right - icon.right < 12 ||
            icon.width !== 40 ||
            icon.height !== 24
          )
            failures.push("switch geometry " + delta);
        }
        return failures;
      });
      assert.deepEqual(
        failed,
        [],
        "overflow or touch target issue at " +
          page.viewportSize().width +
          "px: " +
          failed.join(", "),
      );
    };
    await open("production");
    const submit = "#ax-login-form [type=submit]";
    const dest = page.url();
    assert.equal(await page.locator("#ax-login-form [name]").count(), 0);
    await page.click(submit);
    assert.match(await page.innerText("#ax-error"), /请先/);
    assert.equal(await page.getAttribute("#ax-code", "aria-invalid"), "true");
    await page.fill("#ax-code", "000000");
    await page.press("#ax-code", "Enter");
    assert.match(await page.innerText("#ax-error"), /不符/);
    assert.equal(await page.inputValue("#ax-code"), "");
    await page.click("#ax-fill");
    assert.equal(await page.getAttribute("#ax-code", "type"), "password");
    await page.click("#ax-reveal");
    assert.equal(await page.getAttribute("#ax-code", "type"), "text");
    await page.press("#ax-code", "Enter");
    assert.equal(await page.getAttribute("#ax-login-form", "aria-busy"), "true");
    assert.equal(await page.inputValue("#ax-code"), "");
    await page.waitForSelector("#ax-signed:visible");
    await geometry();
    assert.equal(page.url(), dest);
    await page.click("#ax-logout");
    assert.equal(await page.getAttribute("#ax-code", "type"), "password");
    assert.ok(await page.locator("#ax-code:focus").count());
    const toggle = page.getByRole("switch", { name: "经营周报" });
    assert.ok(await page.getByRole("switch", { name: "新设备登录" }).isDisabled());
    const count = () => page.locator("#ax-stream details:visible").count();
    assert.equal(await count(), 3);
    await page.click("#ax-failure");
    await toggle.press("Space");
    assert.equal(await toggle.getAttribute("aria-busy"), "true");
    assert.equal(await count(), 3);
    await toggle.press("Space");
    assert.ok(await toggle.isChecked());
    await page.waitForSelector(".ax-feedback:visible");
    assert.equal(await count(), 3);
    assert.ok(!(await toggle.isChecked()));
    await page.getByRole("button", { name: "重试保存经营周报" }).click();
    await page.waitForSelector("[data-notice=report]:visible");
    assert.equal(await count(), 4);
    assert.ok(await toggle.isChecked());
    await page.click("[data-notice=report] summary");
    assert.ok(await page.isVisible("[data-notice=report] p"));
    await Promise.all([
      toggle.press("Space"),
      page.locator("[data-ax=renew]").evaluate((el) => el.click()),
    ]);
    await page.waitForSelector(".ui-switch[aria-busy]", { state: "detached" });
    assert.equal(await count(), 2);
    for (const [i, theme] of Object.keys(themes).entries()) {
      const width = [320, 390, 660, 900, 1024, 1200, 1280, 1440, 1920, 2560][i % 10];
      await page.setViewportSize({ width, height: 815 });
      await open(theme);
      await geometry();
      if (width <= 390) {
        await page.click("#ax-failure");
        await geometry();
        await toggle.press("Space");
        await page.waitForSelector(".ax-feedback:visible");
        await geometry();
      }
    }
    assert.deepEqual(errors, []);
    console.log(
      "Access passed: demo-only login validation, mask, submit and sign-out; locked switch, double-toggle prevention, rollback, retry, independent saves, keyboard, preview and responsive sizing.",
    );
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

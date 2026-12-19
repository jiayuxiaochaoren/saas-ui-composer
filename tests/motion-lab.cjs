"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

async function run() {
  const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
    const url = pathToFileURL(
      path.resolve(__dirname, "../saas-ui-composer/assets/orbit.html"),
    ).href;
    const errors = [];
    page.setDefaultTimeout(4600);
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route(/^https?:/, (r) => {
      errors.push(r.request().url());
      return r.abort();
    });
    const lab = page.locator("#jump-motion");
    const one = (s) => lab.locator(s);
    const control = one(".rev-plot");
    const date = () => one(".rev-rows h3").innerText();
    const amount = () => one(".rev-kpi strong").innerText();
    const selected = (scene) => one(`[data-ml-scene="${scene}"]`);
    await page.goto(url + "?tool=motion&case=revenue");
    await control.waitFor();
    assert.equal(await amount(), "¥395,600");
    assert.match(await date(), /11\/28.*18,700/);
    const receipt = one(".rev-records button").first();
    const id = await receipt.getAttribute("data-receipt");
    await receipt.click();
    assert.equal(await page.locator("#sheet .od-id").innerText(), id);
    await page.keyboard.press("Escape");
    await page.locator("#sheet").waitFor({ state: "hidden" });
    assert.equal(await receipt.evaluate((el) => el === document.activeElement), true);
    await control.hover({ position: { x: 1, y: 8 } });
    assert.match(await one(".rev-tip").innerText(), /^11\/01/);
    assert.match(await date(), /^11\/28/);
    await page.mouse.move(1, 1);
    assert.match(await one(".rev-tip").innerText(), /^11\/28/);
    await control.click({ position: { x: 1, y: 8 } });
    assert.match(await date(), /^11\/01/);
    await control.press("End");
    assert.match(await date(), /^11\/30/);
    await one("[data-rev-span='7']").click();
    await control.press("Home");
    assert.match(await date(), /^11\/24/);
    await control.press("ArrowRight");
    assert.match(await date(), /^11\/25/);
    await one("[data-rev-span='30']").click();
    await one("[data-rev-type='续费']").click();
    assert.equal(await amount(), "¥191,120");
    await one("[data-rev-type='新购']").click();
    await one("[data-rev-type='增购']").click();
    assert.match(await one(".rev-caption").innerText(), /至少/);
    assert.equal(await amount(), "¥97,820");
    await one("[data-rev-all]").click();
    assert.equal(await amount(), "¥395,600");
    await selected("space").click();
    const brightness = one(".sl-level");
    await brightness.press("ArrowLeft");
    const starting = await brightness.inputValue();
    await brightness.evaluate((el) => {
      el.dispatchEvent(new PointerEvent("pointerdown"));
      el.value = "20";
      el.dispatchEvent(new Event("input"));
      el.dispatchEvent(new PointerEvent("pointercancel"));
    });
    assert.equal(await brightness.inputValue(), starting);
    await one(".sl-undo").click();
    assert.equal(await brightness.inputValue(), "85");
    await selected("revenue").click();
    assert.match(await date(), /^11\/25/);
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const [keyword, key] of [
      ["预算", "cash"],
      ["温控", "space"],
      ["订阅分析", "revenue"],
    ]) {
      await page.locator("[data-lib-find]").click();
      const input = page.locator(".lib-find-body input");
      await input.fill(keyword);
      await input.press("Enter");
      assert.equal(await selected(key).getAttribute("aria-pressed"), "true");
    }
    for (const width of [320, 390, 768, 1024, 1440, 2560, 3440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const key of ["revenue", "space", "cash"]) {
        await selected(key).press("Enter");
        const issues = await lab.evaluate(async (root) => {
          await document.fonts.ready;
          const errors = [];
          for (const el of root.querySelectorAll(
            ".ml-screen:not([hidden]),.ml-toggle,.ml-screen:not([hidden]) button,.rev-tip,.rev-type span,.rev-records strong",
          )) {
            const r = el.getBoundingClientRect();
            if (!r.width) continue;
            if (r.left < -1 || r.right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 2)
              errors.push([
                el.className,
                el.textContent.slice(0, 18),
                r.left,
                r.right,
                el.scrollWidth,
                el.clientWidth,
              ]);
          }
          for (const el of root.querySelectorAll(
            ".ml-screen:not([hidden]), .ml-scenes,.rev-cursor",
          )) {
            for (const pseudo of [null, "::before"]) {
              const style = getComputedStyle(el, pseudo);
              if (
                parseFloat(style.animationDuration) > 0 ||
                parseFloat(style.transitionDuration) > 0
              )
                errors.push([el.className, style.animationDuration, style.transitionDuration]);
            }
          }
          return errors;
        });
        assert.deepEqual(issues, [], `${width}px ${key}: ${JSON.stringify(issues).slice(0, 350)}`);
      }
    }
    assert.deepEqual(errors, []);
    console.log(
      `${engine.name()} offline revenue selection, original receipts, room cancellation, search and reduced motion passed at seven widths.`,
    );
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

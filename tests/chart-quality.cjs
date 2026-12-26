"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

(async () => {
  const browser = process.env.ENGINE === "webkit"
    ? await webkit.launch({ executablePath: process.env.WEBKIT })
    : await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 940 }, reducedMotion: "reduce" });
    const errors = [];
    p.on("pageerror", e => errors.push(e.message));
    p.setDefaultTimeout(5000);
    const base = pathToFileURL(path.resolve(__dirname, "../index.html")).href + "?tool=charts";
    const direct = base + "&item=chart-quality";
    const card = p.locator("#oc-quality");
    const slider = card.locator("[role=slider]");
    const shown = () => card.locator(".oq-day b").innerText();
    const scenario = value => p.selectOption("#oq-scenario", value);
    const kind = key => card.locator(`[data-oq-kind="${key}"]`).click();
    const sum = list => "¥" + list.reduce((n, row) => n + row.amount, 0).toLocaleString("zh-CN");
    const ready = () => p.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    });
    const geometry = async width => {
      await ready();
      const broken = await card.evaluate(root => {
        const nodes = [root, ...root.querySelectorAll("*")];
        const bad = nodes.filter(el => el.clientWidth > 1 && el.scrollWidth > el.clientWidth + 2)
          .map(el => el.outerHTML.slice(0, 80));
        const area = root.querySelector(".oq-plot").getBoundingClientRect();
        const labels = [...root.querySelectorAll("svg text")].map(t => t.getBoundingClientRect());
        labels.forEach((rect, i) => {
          if (rect.left < area.left-1 || rect.right > area.right+1) bad.push("cut label " + i);
          if (labels.slice(i+1).some(r => r.left < rect.right && r.right > rect.left
            && r.top < rect.bottom && r.bottom > rect.top)) bad.push("label collision " + i);
        });
        return bad;
      });
      assert.deepEqual(broken, [], "geometry at " + width + " " + broken);
    };
    await p.goto(base);
    assert.equal(await p.locator("[data-chart-source]").count(), 23);
    // A pointer press on a manually revealed tab must not scroll back to the
    // previous tab between pointerdown and pointerup. Check keyboard return too.
    await p.locator(".lib-index").evaluate(el => el.scrollLeft = 0);
    await p.click('[data-lib-tab="cards"]');
    await p.waitForSelector('[data-lib-tab="cards"][aria-current]');
    await p.locator('[data-lib-tab="charts"]').press("Enter");
    await p.waitForSelector('[data-lib-tab="charts"][aria-current]');
    await p.click(".oq-jump");
    assert(await card.evaluate(el => document.activeElement === el));
    await p.goto(direct + "&expression=brand&kind=line&scenario=normal&theme=paper");
    assert.equal(await p.inputValue("#oq-expression"), "brand");
    assert.equal(await card.locator(".oq-area").count(), 0);
    assert((await card.boundingBox()).y < 220);
    const rows = await p.evaluate(() => receipts);
    assert.equal(await card.locator(".oq-summary strong").innerText(), sum(rows.filter(r => r.day > -14)));
    assert.equal(await card.locator(".oq-amount strong").innerText(), sum(rows.filter(r => !r.day)));
    const languages = await p.evaluate(() => Object.keys(OrbitComponents.expressions));
    assert.equal(languages.length, 13);
    for (const lang of languages) {
      await p.selectOption("#oq-expression", lang);
      const checks = await card.evaluate((root, key) => {
        const marks = OrbitComponents.chartTokens(key);
        const path = root.querySelector(".oq-line");
        return [
          getComputedStyle(path).strokeWidth === marks["chart-stroke"],
          path.getAttribute("d").includes("C") === (marks["chart-curve"] === "monotone"),
          getComputedStyle(root.querySelector(".oq-summary strong")).fontSize
            === OrbitComponents.expressions[key].tokens["expr-figure"],
        ];
      }, lang);
      assert(checks.every(Boolean), lang + " " + checks);
    }
    await kind("area");
    assert.equal(await card.locator(".oq-area").count(), 1);
    const point = await slider.boundingBox();
    await slider.hover({ position: { x: 45, y: point.height / 2 } });
    assert.equal(await shown(), "11/17 · 预览");
    assert.equal(await slider.getAttribute("aria-valuenow"), "14");
    await p.mouse.move(5, 5);
    assert.equal(await shown(), "11/30 · 已选");
    await slider.click({ position: { x: 45, y: 100 } });
    await p.mouse.move(5, 5);
    assert.equal(await shown(), "11/17 · 已选");
    await slider.press("ArrowRight");
    assert.equal(await shown(), "11/18 · 已选");
    await slider.press("Enter");
    const source = rows.filter(row => row.day === -12);
    assert.equal(await p.innerText(".oc-detail > strong"), sum(source));
    assert.equal(await p.innerText(".oc-detail > small"), "11/18 · 3 笔");
    assert.deepEqual(await p.locator("[data-oc-receipt]").evaluateAll(all =>
      all.map(el => el.dataset.ocReceipt)), source.map(r => r.id));
    await p.keyboard.press("Escape");
    await slider.press("Home");
    await slider.press("Shift+End");
    const windowRows = rows.filter(r=>r.day > -14);
    const summary = card.locator(".oq-window span");
    assert.ok((await summary.innerText()).includes(sum(windowRows)));
    await kind("line");
    assert.equal(await card.locator(".oq-band rect").count(),1);
    await slider.press("Enter");
    assert.equal(await p.innerText(".oc-detail > strong"),sum(windowRows));
    assert.equal(await p.locator("[data-oc-receipt]").count(),10);
    await p.locator(".oc-detail [data-page-step=next]").click();
    const receipt = p.locator("[data-oc-receipt]").first();
    const id = await receipt.getAttribute("data-oc-receipt");
    await receipt.click();
    await p.locator("[data-oc-back]").click();
    assert.equal(await receipt.getAttribute("data-oc-receipt"),id);
    await p.keyboard.press("Escape");
    await slider.press("Escape");
    assert.equal(await card.locator(".oq-band rect").count(),0);
    await kind("area");
    await scenario("gaps");
    assert.equal(await card.locator(".oq-area").count(), 3);
    assert.equal(await card.locator(".oq-summary strong").innerText(),
      sum(rows.filter(r => r.day > -14 && ![-9, -8, -3].includes(r.day))));
    await slider.press("End");
    for (let i = 0; i < 3; i++) await slider.press("ArrowLeft");
    assert.match(await slider.getAttribute("aria-valuetext"), /缺报/);
    assert(await card.locator(".oq-drill").isDisabled());
    await card.locator(".oq-anchor").click();
    await slider.press("End");
    assert.match(await summary.innerText(),/缺报 1 天/);
    await slider.press("Enter");
    assert.equal(await p.innerText(".oc-detail > strong"),sum(rows.filter(r=>r.day > -3)));
    await p.keyboard.press("Escape");
    await slider.press("Escape");
    await slider.press("Home");
    await ready();
    const rect = await slider.boundingBox();
    const y = rect.y + rect.height / 2;
    await p.mouse.move(rect.x+40,y);
    await p.mouse.down();
    await p.mouse.move(rect.x+rect.width-18,y,{steps:10});
    await p.mouse.up();
    assert.match(await summary.innerText(), /缺报 3 天/);
    await slider.press("Escape");
    for (let i = 0; i < 3; i++) await slider.press("ArrowLeft");
    await kind("bar");
    assert.equal(await card.locator(".oq-bar").count(), 11);
    await scenario("dense");
    assert.equal(await card.locator(".oq-bar").count(), 60);
    assert.equal(await card.locator(".oq-summary strong").innerText(), sum(rows));
    assert.equal(await shown(), "11/27 · 已选");
    await scenario("empty");
    assert(await slider.isHidden());
    await card.getByText("恢复常规数据").click();
    assert(await slider.isVisible());
    assert.equal(await slider.getAttribute("aria-valuemax"), "14");
    await p.goto(direct + "&expression=instrument&kind=bar&scenario=dense&theme=glass");
    assert.equal(await card.locator(".oq-bar").count(), 60);
    for (const width of [320, 375, 540, 614, 780, 840, 1024, 1280, 1600, 2560]) {
      await p.setViewportSize({ width, height: 900 });
      await geometry(width);
    }
    await p.setViewportSize({ width: 390, height: 860 });
    await card.locator('[data-oq-step="-1"]').click();
    assert.equal(await shown(), "11/29 · 已选");
    await card.locator(".oq-drill").click();
    assert.equal(await p.innerText(".oc-detail > strong"), sum(rows.filter(r => r.day === -1)));
    await p.keyboard.press("Escape");
    await p.goto(direct + "&expression=constructor&kind=unknown&scenario=__proto__");
    assert.equal(await p.inputValue("#oq-expression"), "airy");
    assert.equal(await p.inputValue("#oq-scenario"), "normal");
    assert.equal(await card.locator(".oq-area").count(), 1);
    assert.deepEqual(errors, []);
    console.log("Chart comparison passed: 13 languages, 3 marks, 4 data states, 2 palettes, 10 widths, keyboard, hover and receipt links.");
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});

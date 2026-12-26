// Drive the shipped workspace through its own controls. A5 and A6 share data, not previews.
"use strict";
const assert = require("node:assert/strict");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");
const engine = process.env.ENGINE || "chromium";
const url = pathToFileURL(resolve(__dirname, "../saas-ui-composer/assets/launch.html")).href;

async function exercise(browser, mobile) {
  const viewport = mobile ? { width: 390, height: 844 } : { width: 1512, height: 982 };
  const page = await browser.newPage({ viewport, isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("request", request => { if (/^https?:/.test(request.url())) errors.push(request.url()); });
  page.setDefaultTimeout(4000);
  const ui = selector => page.locator(selector);
  const act = selector => mobile ? ui(selector).tap() : ui(selector).click();
  const view = key => act("#variants [data-view=" + key + "]");
  const panes = () => ui(".pane").evaluateAll(nodes => nodes.map(n => n.dataset.composition));
  const pair = [".vA5", ".vA6"];
  async function stages(root, counts, waiting) {
    const rows = ui(root + " .stage-row");
    const groups = await rows.evaluateAll(nodes => nodes.map(row => ({
      count: Number(row.querySelector(".stage-name strong").textContent),
      ids: [...row.querySelectorAll(".dot")].map(el => el.dataset.id),
    })));
    assert.deepEqual(groups.map(g => g.count), counts);
    assert.deepEqual(groups.map(g => g.ids.length), counts);
    assert.equal(new Set(groups.flatMap(g => g.ids)).size, counts.reduce((a,b) => a+b));
    if (!waiting) {
      assert.equal(await ui(root + " :is(.stage-label,.stage-lead,.longest)").count(), 0);
      return;
    }
    const [id, name, days] = waiting;
    assert.equal(await ui(root + " .stage-label").textContent(), "变现前停留最久");
    assert.equal(await ui(root + " .stage-lead").getAttribute("data-id"), id);
    assert.equal(await ui(root + " .stage-pick").textContent(), name);
    assert.ok((await ui(root + " .stage-lead").textContent()).includes(days + " 天"));
    assert.equal(await ui(root + " .longest").getAttribute("data-id"), id);
  }
  async function previewStation(root) {
    const foot = ui(root + " .matrix-foot");
    const summary = await foot.textContent();
    const target = ui(root + " .dot[data-id=p2]");
    await target.hover();
    assert.match(await foot.textContent(), /Skills\.lc.*增长.*8 天/);
    assert.equal(await ui(root + " .stage-pick").textContent(), "Cropdeck");
    assert.equal(await ui(root + " .stage-label").textContent(), "变现前停留最久");
    assert.ok(await foot.evaluate(n => n.scrollWidth <= n.clientWidth + 1));
    await page.mouse.move(0, 0);
    assert.equal(await foot.textContent(), summary);
  }
  async function inspectDate(root) {
    const selector = root + ' .column[data-id="2"]';
    const target = ui(selector);
    if (mobile) await target.tap();
    else {
      await page.mouse.move(0, 0);
      // macOS WebKit can skip buttons during sequential Tab navigation.
      if (engine === "webkit") await target.focus();
      else await ui(root + ' .column[data-id="1"]').press("Tab");
      assert.ok(await target.evaluate(el => el.matches(":focus")));
      assert.match(await ui(root + " .bar-readout").textContent(), /01\/26.*80.*上期.*01\/19.*57/);
      await target.press("Enter");
    }
    assert.match(await ui("#box-title").textContent(), /2025-01-26.*当日表现/);
    assert.deepEqual(await ui("#box .facts dd").allTextContents(), ["80", "3,620", "$19"]);
    assert.equal(await ui("#box .result").getAttribute("data-id"), "p5");
    if (mobile) await act("#box [aria-label=关闭]");
    else {
      await page.keyboard.press("Escape");
      await ui(selector + ":focus").waitFor();
    }
  }

  try {
    await page.goto(url + "?view=A5");
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await ui(".pane").getAttribute("data-expression"), "productivity");
    assert.equal(await ui(".period-bar .column").count(), 30);
    assert.equal(await ui(".metric[aria-pressed=true] strong").textContent(), "12,800");
    for (const key of ["A5", "A6"]) {
      if (key === "A6") {
        await act(".metric[data-id=impressions]");
        await view(key);
        assert.equal(await ui(".pane").getAttribute("data-expression"), "brand");
        assert.equal(await ui(".metric[aria-pressed=true] strong").textContent(), "628,000");
        assert.ok(await ui(".period-line .current-line").isVisible());
      }
      assert.ok(await ui(".period .prior-line").isVisible());
      await stages(".pane", [4,6,6,8], ["p18","Cropdeck",31]);
      if (!mobile) {
        const lead = await ui(".stage-lead").boundingBox();
        assert.ok(lead.y >= 0 && lead.y + lead.height <= viewport.height, key + " hides the longest wait below the fold");
        await previewStation(".pane");
      }
      await act(".stage-lead");
      assert.match(await ui("#box").innerText(), /Cropdeck[\s\S]*当前阶段 31 天/);
      await act("#box [aria-label=关闭]");
    }

    await act(".metric[data-id=revenue]");
    await ui("#scope").selectOption("p5");
    assert.equal(await ui(".metric[aria-pressed=true] strong").textContent(), "$342");
    await ui("#days").selectOption("7");
    await view("A5");
    await act("#top .compare");
    assert.deepEqual(await panes(), ["A5","A6"]);
    for (const root of pair) {
      await stages(root, [0,0,0,1]);
      assert.equal(await ui(root + " .column").count(), 7);
      assert.equal(await ui(root + " .metric[aria-pressed=true] strong").textContent(), "$114");
    }
    await act(".vA6 .metric[data-id=impressions]");
    assert.deepEqual(await ui(".metric[aria-pressed=true] strong").allTextContents(), ["24,220","24,220"]);
    await act(".vA5 .metric[data-id=clicks]");
    assert.deepEqual(await ui(".metric[aria-pressed=true] strong").allTextContents(), ["543","543"]);
    for (const root of pair) await inspectDate(root);

    await ui("#scope").selectOption("");
    await ui("#days").selectOption("14");
    assert.equal(await ui(".column").count(), 28);
    if (!mobile) await previewStation(".vA6");
    await act(".vA6 .dot.longest");
    await act("#box [data-act=advance]");
    await ui("#box [name=task]").fill("核对首批订单");
    await act("#box [data-form=advance] .primary");
    for (const root of pair) {
      await stages(root, [4,6,5,9], ["p4","RandNext",23]);
      assert.match(await ui(root + " .dot[data-id=p18]").getAttribute("aria-label"), /Cropdeck.*变现.*0 天/);
    }
    await act(".vA5 .dot[data-id=p18]");
    assert.match(await ui("#box").innerText(), /核对首批订单/);
    assert.equal(await ui("#box [aria-current=step]").textContent(), "4 变现");
    await act("#box [aria-label=关闭]");
    await act(".vA5 [data-task=t3]");
    assert.ok(await ui(".vA6 [data-task=t3]").isChecked());
    await act("#top .compare");
    await view("A6");
    await stages(".vA6", [4,6,5,9], ["p4","RandNext",23]);
    assert.ok(await ui(".vA6 [data-task=t3]").isChecked());
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await require("playwright")[engine].launch({ executablePath: process.env[engine.toUpperCase()] });
  try {
    await exercise(browser, false);
    await exercise(browser, true);
    console.log(engine, "A5/A6 desktop and touch · periods, station previews, date details and shared workflow passed");
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });

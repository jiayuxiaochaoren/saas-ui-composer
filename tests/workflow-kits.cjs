// Exercise the real bundled controls, including linked state and planner fallbacks.
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");
const audit = require("../saas-ui-composer/scripts/geometry-audit.js");
const engine = process.env.ENGINE || "chromium";
const base = process.env.ORBIT_URL ||
  pathToFileURL(resolve(__dirname, "../saas-ui-composer/assets/orbit.html")).href;

async function checkGrid(page, group) {
  const scope = "#jump-" + group;
  assert.equal(await page.locator(scope + " .kit-cell").count(), 8);
  for (const width of [320, 390, 768, 1024, 1280, 1440, 1680, 2560]) {
    await page.setViewportSize({width, height:900});
    // WebKit commits container queries and scroll extents on the next paint.
    await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
    const {rowIssues, pageOverflow} = await page.evaluate(audit, {scope,discoverRows:true,minInset:12,minGap:8});
    assert.deepEqual(rowIssues, [], group + " " + width + " " + JSON.stringify(rowIssues));
    assert.ok(pageOverflow <= 1, group + " " + width + " overflow " + pageOverflow);
    const clipped = await page.locator(scope + " :is(.kit-cell,.kit-body)").evaluateAll(parts =>
      parts.filter(el => el.scrollWidth > el.clientWidth + 2).map(el => el.id || el.parentElement.id));
    assert.deepEqual(clipped, [], group + " " + width + " " + clipped.join(", "));
  }
  await page.setViewportSize({width:1440,height:940});
}
async function prism(p) {
  await p.goto(base + "?tool=prism&item=prism-factory&theme=ink");
  await p.waitForSelector("#prism-factory:focus");
  await checkGrid(p, "prism");
  const act = key => p.locator('[data-prism="' + key + '"]');
  const step = p.locator("#prism-factory button[data-step]").nth(1);
  await step.press("Enter");
  const id = await step.getAttribute("data-step");
  const pressed = "#jump-prism button[data-step][aria-pressed=true]";
  assert.deepEqual(await p.locator(pressed).evaluateAll(set => set.map(el=>el.dataset.step)), Array(4).fill(id));
  assert.equal(await p.inputValue("[data-prism-step]"), id);
  await act("tokens").click();
  assert.match(await p.innerText("#prism-spectrum"), /tokens/i);
  await act("input").click();
  const params = await p.innerText("#prism-receipt [role=region]");
  await act("output").click();
  assert.notEqual(await p.innerText("#prism-receipt [role=region]"), params);
  await p.locator("#prism-steps button[data-step]").first().press("Space");
  assert.notEqual(await p.inputValue("[data-prism-step]"), id);
  await act("full").click();
  const [download] = await Promise.all([p.waitForEvent("download"), act("download").click()]);
  assert.equal(await fs.readFile(await download.path(), "utf8"), await p.textContent("#prism-artifact [role=region]"));
  await act("reject").click();
  await p.fill("#prism-review textarea", "核对环比口径");
  await act("confirm-reject").click();
  assert.match(await p.innerText("#prism-review"), /已退回/);
  await p.click("#prism-review [data-prism=reset]");
  await act("approve").click();
  assert.match(await p.innerText("#prism-review"), /FS-260618-1024/);
  await act("retry").click();
  assert.match(await p.innerText("#prism-receipt"), /上次调用.*8\.00 s/);
  assert.equal(await act("approve").count(), 1);
  await act("verify").click();
  assert.match(await p.innerText("#prism-receipt"), /FS-260618-1005/);
  assert.match(await p.innerText("#prism-receipt"), /1 次/);
  assert.equal(await act("approve").count(), 0);
}
async function weft(p) {
  await p.goto(base + "?tool=weft&item=weft-flow&theme=glass");
  await p.waitForSelector("#weft-flow:focus");
  await checkGrid(p, "weft");
  const el = key => p.locator('[data-wf="' + key + '"]');
  const selected = async key => assert.equal(await el(key).getAttribute("aria-pressed"), "true");
  await el("strand:SN-114").press("Enter");
  await selected("card:SN-114");
  await el("advance").click();
  assert.match(await p.innerText("#weft-flow [role=status]"), /进行中/);
  await el("reset-board").click();
  await el("day:2026-09-17").click();
  assert.equal(await p.locator('[data-wf^="bar:"]').count(),4);
  await el("bar:SN-111").click();
  assert.match(await p.innerText("#weft-ridge [role=status]"), /SN-111/);
  await el("swatch:SN-111").click();
  await selected("cell:u4:2026-09-14");
  await el("cell:u2:2026-09-15").click();
  assert.match(await p.innerText("#weft-load [role=status]"), /超出 4 h/);
  await el("node:SN-115").click();
  const preview = await p.innerText("#weft-impact [role=status]");
  assert.match(preview, /顺延 2 项/);
  await el("apply").press("Enter");
  assert.match(await p.innerText("#weft-impact [role=status]"), /已应用/);
  await el("undo").click();
  assert.equal(await p.innerText("#weft-impact [role=status]"),preview);
}
async function planner(p) {
  const links = p.locator("#result .brand-review a");
  const samples = () => links.evaluateAll(nodes => nodes.map(n => n.href));
  const reuse = key => p.locator('#result .plan-reuse a[href*="item=' + key + '"]');
  const choose = (name,value) => p.selectOption('#brief [name="'+name+'"]',value);
  const omit = key => p.fill('#brief [name="field-'+key+'"]',"");
  for (const [scene,hrefs] of [
    ["agent",["A","B","C"].map(key => "agent.html?view=" + key)],
    ["collaboration",["B","A","C"].map(key => "project.html?view=" + key + "#gantt")],
  ]) {
    await p.goto(base + "?tool=planner&scene=" + scene);
    await p.waitForSelector("#result .plan-reuse");
    if (!await p.locator(".visual-form").evaluate(e=>e.open)) await p.click(".visual-form>summary");
    await choose("designMode","brand");
    assert.deepEqual(await samples(), hrefs.map(href => new URL(href,base).href));
    assert.equal(await p.locator('#result [aria-label="业务交互参考"] a[href*="compare="]').count(),1);
    await choose("access","read");
    assert.ok((await samples()).every(href => href.includes("&access=read")));
    assert.equal(await reuse(scene==="agent" ? "prism-review" : "weft-impact").count(),0);
    if (scene==="agent") {
      await omit("elapsed");
      await omit("tokens");
      assert.equal(await reuse("prism-spectrum").count(),0);
      assert.equal((await samples()).length,2);
      await choose("device","mobile");
      assert.match((await samples())[0],/tool=prism&item=prism-steps/);
      await choose("intent","lookup");
      assert.deepEqual(await samples(),[]);
    } else {
      await omit("workCalendar");
      assert.equal(await reuse("weft-load").count(),0);
      assert.equal(await reuse("weft-ridge").count(),0);
      assert.equal(await reuse("weft-gantt").count(),1);
      await choose("intent","advance");
      assert.equal(await reuse("weft-board").count(),1);
      assert.equal(await reuse("weft-gantt").count(),0);
    }
  }
}
(async()=>{
  const browser = await require("playwright")[engine].launch({executablePath:process.env[engine.toUpperCase()]});
  try {
    const p = await browser.newPage({reducedMotion:"reduce"});
    const errors = [];
    p.setDefaultTimeout(5500);
    p.on("pageerror",e=>errors.push(e.message));
    p.on("console",m=>{if (/Missing Phosphor/.test(m.text())) errors.push(m.text())});
    await prism(p);
    await weft(p);
    await planner(p);
    assert.deepEqual(await p.evaluate(() => ["orbit-prism-local-v1","weft-demo-v1"].map(k => localStorage.getItem(k))),[null,null]);
    assert.deepEqual(errors, []);
    console.log(engine + " · Prism and Weft interaction, geometry, storage isolation and planning passed");
  } finally { await browser.close() }
})().catch(e=>{console.error(e);process.exitCode=1});

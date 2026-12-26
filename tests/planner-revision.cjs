"use strict";
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");

async function exercise(page, file) {
  await page.goto(pathToFileURL(resolve(__dirname, "..", file)).href + "?tool=planner&scene=agent");
  const phase = page.locator('[name="projectMode"]');
  const request = page.locator('[name="designRequest"]');
  const compare = page.locator('[name="compareLayouts"]');
  const result = page.locator(".revision-result");
  const brief = () => page.evaluate(() => activePlan.brief);
  const checkLevel = async level => {
    const revision = await page.evaluate(() => activePlan.design.revision);
    assert.equal(revision.level, level);
    const text = await result.textContent();
    for (const value of [level, revision.name, revision.reason, revision.verify])
      assert.ok(text.includes(value), value);
    assert.equal(await result.locator(".revision-direction").count(), revision.directions.length);
    for (const { focus, structure, entry, craft } of revision.directions)
      for (const value of [focus, structure, entry, craft]) assert.ok(text.includes(value), value);
  };
  await page.waitForSelector(".mode-result");
  assert.equal(await phase.inputValue(), "new");
  assert.ok(await request.isHidden());
  assert.equal(await result.count(), 0);
  const original = await brief();
  await phase.selectOption("redesign");
  await checkLevel("L3");
  await phase.selectOption("existing");
  assert.ok(await request.isVisible());
  for (const [level, prompt] of [
    ["L1", "只微调间距"], ["L2", "保留布局，提升质感"],
    ["L3", "优化一下这个 ERP 工作台"], ["L4", "大胆探索全新布局"],
  ]) {
    await request.fill("  " + prompt + "  ");
    await checkLevel(level);
    const b = await brief();
    assert.equal(b.designRequest, prompt);
    for (const key of ["goal", "fields", "intent", "access"]) assert.deepEqual(b[key], original[key]);
  }
  if (!await page.locator(".visual-form").evaluate(el => el.open))
    await page.click(".visual-form > summary");
  await compare.selectOption("off");
  assert.equal((await brief()).compareLayouts, false);
  assert.equal(await page.locator(".layout-option").count(), 0);
  await compare.selectOption("compare");
  assert.equal((await brief()).compareLayouts, true);
  await compare.selectOption("");
  assert.ok(!Object.hasOwn(await brief(), "compareLayouts"));
  await result.locator(".revision-direction").evaluateAll(nodes => nodes.forEach(el => el.open = true));
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const overflow = await page.locator("#sheet,#brief,#result,.revision-result")
      .evaluateAll(nodes => nodes.filter(el => el.scrollWidth > el.clientWidth + 2).map(el => el.id || el.className));
    assert.deepEqual(overflow, [], "horizontal overflow at " + width);
  }
  await request.fill('优化一下这个 ERP 工作台 <img id="test-injection">');
  assert.equal(await page.locator("#test-injection").count(), 0);
  await phase.selectOption("new");
  assert.ok(await request.isHidden());
  assert.equal(await result.count(), 0);
  assert.ok(!Object.hasOwn(await brief(), "designRequest"));
  await phase.selectOption("existing");
  assert.equal(await request.inputValue(), "");
  await request.fill("  ");
  assert.ok(!Object.hasOwn(await brief(), "designRequest"));
  await request.fill("大胆探索全新布局");
  await page.click("#profile-toggle");
  await page.fill("#profile-name", "改版测试");
  await page.click("#profile-lock");
  assert.ok(await phase.isDisabled());
  await checkLevel("L2");
  assert.ok(!await page.evaluate(() => JSON.stringify(localStorage).includes("大胆探索全新布局")));
  await page.selectOption("#examples", { label: "系统 · 操作记录" });
  assert.equal(await request.inputValue(), "");
  assert.ok(!Object.hasOwn(await brief(), "designRequest"));
}

(async () => {
  const engine = process.env.ENGINE || "chromium";
  const browser = await require("playwright")[engine].launch({ executablePath: process.env[engine.toUpperCase()] });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on("pageerror", err => errors.push(err.message));
    for (const file of ["index.html", "saas-ui-composer/assets/orbit.html"]) await exercise(page, file);
    assert.deepEqual(errors, []);
    console.log("Planner revision levels, comparison, locks, page isolation and responsive layout passed");
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });

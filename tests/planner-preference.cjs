// Run on a source checkout with Playwright available on NODE_PATH.
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");
const engine = process.env.ENGINE || "chromium";
const url = pathToFileURL(resolve(__dirname,"../index.html")).href + "?tool=planner";

async function test() {
  const browser = await require("playwright")[engine].launch({ executablePath: process.env[engine.toUpperCase()] });
  try {
    const page = await browser.newPage({ viewport:{width:1440,height:900} });
    page.setDefaultTimeout(3500);
    const errors = [];
    page.on("pageerror", error => errors.push(String(error)));
    const open = async selector => {
      if (selector === ".plan-preferences") {
        if (await page.isHidden("#profile-details")) await page.click("#profile-toggle");
        return;
      }
      if (!await page.locator(selector).evaluate(el=>el.open)) await page.click(selector+">summary");
    };
    const load = async () => {
      await page.goto(url);
      assert.deepEqual(errors, []);
      await page.waitForSelector("#result .plan-visual");
      await open(".visual-form");
      await open(".plan-preferences");
    };
    const input = '[name="expression"]';
    const profile = "#profile-expression";
    const project = "#visual-project";
    const source = () => page.evaluate(()=>activePlan.design.expression.source);
    const state = () => page.evaluate(()=>activePlan.design.system.preferences);
    await load();
    assert.equal(await source(), "recommended");
    const original = await page.evaluate(()=>[activePlan.brief.goal,activePlan.layout,activePlan.palette.key]);
    assert.equal(await page.locator(input+" option").count(),14);
    await page.fill("#profile-name", "工作台");
    await page.selectOption(profile, "airy");
    await page.check('.profile-exclude [value="swiss"]');
    await page.fill("#profile-likes", "文字层级、轻边界");
    await page.click("#profile-save");
    const saved = {preferredExpression:"airy",avoidExpressions:["swiss"],likes:["文字层级","轻边界"]};
    assert.equal(await page.inputValue(project), "工作台");
    assert.equal(await source(), "project");
    assert.deepEqual(await state(),saved);
    assert.equal(await page.locator(input+' option[value="swiss"]').evaluate(el=>el.disabled),true);
    const entries = {refined:"A1",airy:"A2",finance:"A3",productivity:"A5",brand:"A6",data:"A4"};
    for (const [key,sample] of Object.entries(entries)) {
      await page.selectOption(input,key);
      assert.equal(await source(),"page");
      assert.equal(await page.evaluate(()=>activePlan.design.expression.key),key);
      assert.deepEqual(await state(),saved);
      const link = await page.locator('.plan-visual nav[aria-label="出海工作台视觉参考"] a').first().getAttribute("href");
      assert.ok(link.endsWith("launch.html?view="+sample));
      assert.deepEqual(await page.evaluate(()=>[activePlan.brief.goal,activePlan.layout,activePlan.palette.key]),original);
      assert.equal(await page.locator(".profile-sample strong").evaluate(el=>getComputedStyle(el).fontSize),
        await page.evaluate(()=>activePlan.design.expression.tokens["expr-figure"]));
      const family = await page.locator(".profile-sample strong").evaluate(el=>getComputedStyle(el).fontFamily);
      assert.ok(family.endsWith(({A3:", serif", A4:", monospace", A5:", monospace", A6:", serif"})[sample] || ", sans-serif"),family);
    }
    assert.deepEqual(await page.evaluate(()=>activePlan.brief.preferences),saved);
    assert.equal(await page.evaluate(()=>activePlan.brief.expression),"data");
    await page.selectOption("#examples","1");
    assert.equal(await page.inputValue(input),"");
    assert.equal(await source(),"project");
    assert.deepEqual(await state(),saved);
    assert.equal(await page.evaluate(()=>activePlan.design.expression.key),"airy");
    await open(".visual-form");
    await open(".plan-preferences");
    await page.selectOption('[name="compareLayouts"]',"compare");
    assert.equal(await page.evaluate(()=>activePlan.brief.compareLayouts),true);
    assert.equal(await page.locator(".layout-option").count(),await page.evaluate(()=>activePlan.design.composition.alternatives.length));
    for (const el of await page.locator(".visual-review summary").all()) await el.click();
    assert.doesNotMatch(await page.textContent(".plan-visual"),/undefined/);
    assert.doesNotMatch(await page.textContent(".plan-visual"),/undefined/);
    assert.ok(await page.locator(".visual-review ol li").count());
    for (const width of [1440,768,390,320]) {
      await page.setViewportSize({width,height:900});
      const overflow = await page.evaluate(()=>
        [...document.querySelectorAll("#sheet,#brief,#result,.profile-sample,.profile-exclude")].filter(el=>
          el.scrollWidth>el.clientWidth+2).map(el=>[el.id||el.className,el.scrollWidth,el.clientWidth]));
      assert.deepEqual(overflow,[],"overflow at "+width+": "+JSON.stringify(overflow));
    }
    await page.setViewportSize({width:1440,height:900});
    const scenes = await page.locator("#examples option:not([disabled])").evaluateAll(options=>options.map(el=>el.value));
    for (const index of scenes) {
      await page.selectOption("#examples",index);
      assert.equal(await source(),"project");
      assert.doesNotMatch(await page.textContent(".plan-visual"),/undefined/);
    }
    await open(".plan-preferences");
    await page.selectOption(project,"");
    assert.equal(await source(),"recommended");
    assert.equal(await state(),undefined);
    await page.fill("#profile-name","另一个项目");
    await page.selectOption(profile,"refined");
    await page.click("#profile-save");
    await page.selectOption(input,"data");
    await page.reload();
    await open(".visual-form");
    assert.equal(await page.inputValue(project),"");
    await page.selectOption(project,"工作台");
    assert.deepEqual(await state(),saved);
    await open(".plan-preferences");
    await page.click("#profile-remove");
    await page.click("#profile-remove");
    assert.equal(await page.locator(project+' option[value="工作台"]').count(),0);
    await page.selectOption(project,"另一个项目");
    assert.deepEqual(await state(),{preferredExpression:"refined"});
    assert.deepEqual(errors, []);
    console.log(engine+" · project preference isolation, page overrides, visual links and responsive layout passed");
  } finally {
    await browser.close();
  }
}
test().catch(error=>{console.error(error);process.exitCode = 1});

// Run on a source checkout with Playwright available on NODE_PATH.
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");
const engine = process.env.ENGINE || "chromium";
const url = pathToFileURL(resolve(__dirname,"../index.html")).href + "?tool=planner";

async function test() {
  const browser = await require("playwright")[engine].launch({executablePath:process.env[engine.toUpperCase()]});
  try {
    const page = await browser.newPage({viewport:{width:1440,height:900}});
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on("pageerror", error => errors.push(String(error)));
    await page.goto(url);
    const review = page.locator("#result .brand-review");
    const input = page.locator("#profile-brandMotif");
    const reports = () => page.selectOption("#examples",{label:"物流 · 经营分析"});
    const profile = async () => {
      if (!await page.locator(".visual-form").evaluate(el=>el.open)) await page.click(".visual-form>summary");
      if (await page.isHidden("#profile-details")) await page.click("#profile-toggle");
    };
    await reports();
    await profile();
    await page.selectOption("#profile-mode","brand");
    assert.equal(await input.getAttribute("maxlength"),"100");
    await review.locator(":scope > summary").click();
    for (const option of await review.locator("details summary").all()) await option.click();
    const motif = '帆影、<img id="test-brand"> & 折角';
    await input.fill(" " + motif + " ");
    await page.fill("#profile-name","运营");
    await page.click("#profile-save");
    assert.equal(await review.evaluate(el=>el.open),true);
    assert.equal(await page.locator("#test-brand").count(),0);
    const graphic = await page.evaluate(()=>activePlan.design.brandGraphic);
    assert.equal(graphic.mode,"integrated");
    assert.equal(graphic.motif,motif);
    const copy = await review.innerText();
    assert.ok(copy.includes(motif));
    assert.ok(graphic.variants.length>1);
    for (const v of graphic.variants) {
      for (const value of [v.name,...Object.values(v.bindings),...v.keys,v.interaction,v.fallback])
        assert.ok(copy.includes(value),value);
      assert.equal(await review.locator('a[href$="launch.html?view='+v.example+'"]').count(),1);
    }
    assert.equal(await review.locator('a[href*="&compare=A6."]').count(),1);
    for (const width of [1440,768,390,320]) {
      await page.setViewportSize({width,height:900});
      assert.ok(await review.evaluate(el=>el.scrollWidth<=el.clientWidth+2),"brand overflow at "+width);
    }
    await page.setViewportSize({width:1440,height:900});
    await page.selectOption("#examples",{label:"系统 · 操作记录"});
    assert.equal(await input.inputValue(),motif);
    assert.equal(await review.locator("a").count(),0);
    await reports();
    await profile();
    await page.selectOption("#visual-project","");
    assert.equal(await input.inputValue(),"");
    await page.selectOption("#visual-project","运营");
    assert.equal(await input.inputValue(),motif);
    await input.fill("  ");
    await page.selectOption("#examples",{label:"物流 · 运输线路"});
    await profile();
    assert.equal(await input.inputValue(),"");
    await page.click("#profile-save");
    assert.equal(await page.evaluate(()=>activePlan.brief.preferences?.brandMotif),undefined);
    await page.reload();
    await profile();
    await page.selectOption("#visual-project","运营");
    assert.equal(await input.inputValue(),"");
    assert.deepEqual(errors,[]);
    console.log(engine+" · brand graphic bindings, references, preference isolation and responsive layout passed");
  } finally {
    await browser.close();
  }
}
test().catch(error=>{console.error(error);process.exitCode=1});

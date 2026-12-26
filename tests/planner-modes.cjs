"use strict";
const assert=require("node:assert/strict");
const {pathToFileURL}=require("node:url");
const {resolve}=require("node:path");
(async()=>{
  const browser=await require("playwright").chromium.launch();
  try {
    const page=await browser.newPage({viewport:{width:1344,height:910},reducedMotion:"reduce"});
    page.setDefaultTimeout(4500);
    const errors=[];
    page.on("pageerror",err=>errors.push(err.message));
    const read=()=>page.evaluate(()=>({
      mode:activePlan.design.mode, palette:activePlan.palette.colors, system:activePlan.design.system,
      primary:activePlan.design.brandGraphic.activeKey
    }));
    const open=async()=>{
      await page.waitForSelector(".mode-result");
      if(!await page.locator(".visual-form").evaluate(e=>e.open))await page.click(".visual-form>summary");
      if(await page.isHidden("#profile-details"))await page.click("#profile-toggle");
    };
    await page.goto(pathToFileURL(resolve(__dirname,"../saas-ui-composer/assets/orbit.html")).href+"?tool=planner&scene=agent");
    await open();
    assert.equal((await read()).mode.effective,"modern");
    assert.equal((await read()).primary,null);
    const refs = page.locator(".benchmark-review");
    await refs.locator("summary").click();
    assert.equal(await refs.locator("nav a").count(),3);
    for(const [theme,material] of [["ink","白透黑"],["commerce","黑透白"],["glass","黑透白"],["ink","白透黑"]]){
      await page.selectOption("#brief-theme",theme);
      assert.equal(await refs.locator("summary").textContent(),"审美基准 · 电商仪表盘 / "+material);
      assert.ok(await refs.evaluate(el=>el.open));
    }
    for (const link of await refs.locator("a").all()) {
      const label=(await link.textContent()).trim();
      const [tab]=await Promise.all([page.waitForEvent("popup"),link.click()]);
      await tab.waitForLoadState();
      if(label==="电商仪表盘") await tab.waitForSelector(".dashboard [data-shop=metric]");
      else {
        await tab.waitForSelector('[data-lib-tab="precision"]');
        assert.equal(await tab.getAttribute("html","data-palette"),label==="白透黑"?"ink":"glass");
      }
      await tab.close();
    }
    await page.selectOption("#profile-mode","brand");
    assert.equal(await refs.count(),0);
    await page.fill("#profile-name","项目甲");
    await page.fill("#profile-dislikes","荧光底座");
    await page.selectOption("#profile-scope","overview,execution");
    await page.selectOption("#brief-theme","ink");
    assert.equal((await read()).primary,"execution");
    await page.selectOption('[name="designMode"]',"classic");
    await page.click("#profile-lock");
    const locked=await read();
    assert.equal(locked.mode.effective,"classic");
    assert.equal(locked.system.preferences.designMode,"brand");
    assert.ok(locked.system.designLock);
    assert(await page.isDisabled("#profile-mode"));
    await page.selectOption('[name="designMode"]',"");
    assert.equal((await read()).mode.effective,"brand");
    await page.selectOption("#examples",{label:"系统 · 操作记录"});
    assert.equal((await read()).mode.effective,"classic");
    assert.deepEqual((await read()).system,locked.system);
    await page.reload();
    await open();
    await page.selectOption("#visual-project","项目甲");
    const after=await read();
    assert.deepEqual(after.system,locked.system);
    assert.equal(after.mode.effective,"brand");
    assert.equal(after.mode.source,"locked");
    assert.equal(after.primary,"execution");
    await page.selectOption("#visual-project","");
    assert.equal((await read()).mode.effective,"modern");
    assert.equal((await read()).system.designLock,undefined);
    await page.selectOption("#visual-project","项目甲");
    await page.click("#profile-lock");
    assert(await page.isEnabled("#profile-mode"));
    assert.equal((await read()).system.designLock,undefined);
    await page.selectOption("#profile-scope","none");
    assert.equal((await read()).mode.effective,"modern");
    await refs.locator("summary").click();
    for(const width of [320,390,820,1440]){
      await page.setViewportSize({width,height:890});
      assert(await page.locator("#sheet").evaluate(el=>el.scrollWidth<=el.clientWidth+2),"planner overflow "+width);
    }
    assert.deepEqual(errors,[]);
    console.log("Planner project lock, trial, page inheritance, scope, reload, unlock and sizes passed");
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

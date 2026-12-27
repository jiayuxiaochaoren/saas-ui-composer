"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const path=require("node:path");
const {catalog,entry}=require("../saas-ui-composer/scripts/library.js");
const {inspectOriginals}=require("../saas-ui-composer/scripts/original-probe.js");
const {discover}=require("../saas-ui-composer/scripts/delivery-audit.js");

test("原件降级和业务页回归", {skip:process.env.DELIVERY_BROWSER!=="1"}, async t=>{
  const browser=await require("playwright")[process.env.ENGINE||"chromium"].launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({reducedMotion:"reduce"});
  const ids=["dc-money","card-cutout","dc-flag","card-texture","list-pagination","ui-status","live-income","dc-volume"];
  await page.route("**/*",r=>{
    const file=new URL(r.request().url()).pathname;
    if(file==="/") return r.fulfill({contentType:"text/html",body:'<!DOCTYPE html><style>body{background:#f4f4fb}#pager{border:1px solid #eee;border-radius:14px}</style><main><div data-region="ledger"></div><div id="pager"></div><div id="extra"></div></main>'});
    if(file==="/index.mjs") return r.fulfill({contentType:"text/javascript",body:entry(catalog.filter(x=>ids.includes(x.id)))});
    return /^\/(content|original\/(fields|runtime|shared|cards|business|featured))\.mjs$/.test(file)?
      r.fulfill({contentType:"text/javascript",path:path.join(__dirname,"../saas-ui-composer/components",file)}):r.abort();
  });
  await page.goto("http://protection.invalid");
  await page.evaluate(async()=>{
    const {mount}=await import("/index.mjs");
    const items=["待收款","待付款","已收款","已付款"].map((label,i)=>({
      id:String(i),label,count:[15,0,225,20][i],value:[343176,0,3727050,738150][i]
    }));
    window.money=mount("dc-money",document.querySelector("[data-region]"),{
      items,selectedId:"",onEvent:(type,{id})=>money.update({selectedId:id})
    });
    window.pages=mount("list-pagination",document.querySelector("#pager"),{total:261,placement:"standalone"});
    window.widget=(id,p)=>mount(id,document.querySelector("#extra"),p);
  });
  const probe=()=>page.evaluate(inspectOriginals);
  const issues=async()=>(await probe()).flatMap(c=>c.issues);
  const clean=async state=>assert.deepEqual(await issues(),[],state);
  assert.equal((await probe())[0].region,"ledger");
  await page.evaluate(()=>{window.income=widget("live-income",{values:[5,12,8],previous:5});});
  const readCharts=async()=>(await page.evaluate(discover,{scope:"#extra"})).manual.filter(c=>c.kind==="chart");
  assert.deepEqual(await readCharts(),[]);
  await page.evaluate(()=>{
    const line=income.root.querySelector("button#live-income > svg");
    if(line.getBoundingClientRect().width<64) throw Error("未渲染原件趋势");
    const chart=document.createElement("canvas");
    income.root.querySelector("#jump-featured").append(chart);
  });
  assert.equal((await readCharts())[0].at,"canvas");
  await page.evaluate(()=>income.destroy());
  await page.evaluate(()=>{window.volume=widget("dc-volume",{daily:[5,12,8],unit:"件"});});
  assert.deepEqual(await readCharts(),[]);
  await page.evaluate(()=>{
    const line=volume.root.querySelector("section#dc-volume > svg");
    if(line.getBoundingClientRect().width<64) throw Error("未渲染原件微趋势");
    line.after(document.createElement("canvas"));
  });
  assert.equal((await readCharts())[0].at,"canvas");
  await page.evaluate(()=>volume.destroy());
  for(const width of [390,768,1060,1440,2560]) {
    await page.setViewportSize({width,height:900});
    for(const mode of ["light","dark"]) {
      await page.evaluate(mode=>{
        const env={mode,density:mode==="dark"?"compact":"normal"};
        money.update(env);
        pages.update(env);
      },mode);
      await clean(mode+width);
      if(width===768) assert.equal(await page.locator(".dc-account").evaluateAll(cards=>
        new Set(cards.map(card=>card.getBoundingClientRect().left)).size),2);
      assert.equal(await page.locator(".orbit-pager").evaluate(node=>getComputedStyle(node).borderTopWidth),"0px");
      assert.equal(await page.locator(".dc-account").first().evaluate(node=>node.closest(".original-root").dataset.mode),mode);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    }
  }
  await page.evaluate(()=>{widget("ui-status",{region:"order-state",stage:1,label:"配送中"})});
  assert.equal((await probe()).find(x=>x.id==="ui-status").region,"order-state");
  for(const id of ["dc-flag","card-cutout","card-texture"]) {
    await page.evaluate(id=>{widget(id)},id);
    await clean(id);
  }
  await page.keyboard.press("Tab");
  const first=page.locator(".dc-account").first();
  // macOS WebKit may skip buttons when full keyboard access is off.
  await first.focus();
  assert.equal(await first.evaluate(x=>x.matches(":focus-visible")),true);
  await clean("focus");
  await first.hover();
  await clean("hover");
  await first.click();
  assert.equal(await first.getAttribute("aria-pressed"),"true");
  await clean("selected");
  await page.locator('[data-page-step=next]').click();
  assert.equal(await page.locator('[aria-current="page"]').textContent(),"2");
  await page.evaluate(()=>{pages.update({placement:"inline"})});
  assert.match((await issues()).join(),/重复绘制/);
  await page.evaluate(()=>{document.querySelector("#pager").style.border="none"});
  await clean("inline");
  await page.evaluate(()=>{
    const sheet=new CSSStyleSheet();
    sheet.replaceSync("#dc-money .dc-account{background:#fff;border:1px solid blue}#dc-money .dc-entry{top:12px;bottom:auto;right:12px}");
    money.root.adoptedStyleSheets=[...money.root.adoptedStyleSheets,sheet];
  });
  const after=(await issues()).join();
  assert.match(after,/原件样式表/);
  assert.doesNotMatch(after,/右下凹角|封住/);
  await page.evaluate(()=>{
    money.update({selectedId:"1"});
    money.root.querySelector(".dc-entry").style.setProperty("top","5px","important");
    money.root.querySelector(".dc-account").onclick=null;
    money.root.querySelector(".dc-skin").style.filter="none";
    document.querySelector("#extra").firstChild.shadowRoot.querySelector(".dsx-foil").remove();
  });
  const failures=(await issues()).join();
  for(const check of [/右下凹角/,/交互绑定/,/阴影/,/纹理层/]) assert.match(failures,check);
  await page.evaluate(()=>pages.root.adoptedStyleSheets[1].insertRule(".orbit-pager {color: red}"));
  assert.match((await probe()).find(x=>x.id==="list-pagination").issues.join(),/原件样式表/);
});

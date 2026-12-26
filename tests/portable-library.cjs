// Verify the original entry page and a separate, offline consumer with no Orbit globals.
"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),os=require("node:os");
const {pathToFileURL}=require("node:url");
const {addTo,catalog}=require("../saas-ui-composer/scripts/library.js");
const engine=process.env.ENGINE||"chromium";
(async()=>{
  const browser=await require("playwright")[engine].launch({executablePath:process.env[engine.toUpperCase()]});
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"orbit-original-"));
  try {
    const page=await browser.newPage({viewport:{width:1540,height:960},reducedMotion:"reduce"});
    page.setDefaultTimeout(5000);
    const errors=[];
    page.on("pageerror",e=>errors.push(page.url()+" "+e.message));
    page.on("console",m=>{if(m.type()==="error") errors.push(m.text().slice(0,160))});
    const url=pathToFileURL(path.resolve(process.env.ORBIT_FILE||"saas-ui-composer/assets/orbit.html")).href;
    await page.goto(url+"?tool=library&item=pk-price&theme=glass");
    await page.waitForSelector("#catalog #pk-price");
    assert.equal(await page.locator(".oui-window").count(),0);
    assert.equal(await page.locator(".kit-cell").count(),64);
    assert.ok(await page.locator("#pk-price").evaluate(el=>el.getBoundingClientRect().top<innerHeight));
    for(const file of ["index.html","gallery.mjs","gallery.css"])
      fs.copyFileSync(path.resolve(__dirname,"../examples/original-catalog",file),path.join(tmp,file));
    addTo(catalog.map(c=>c.id),path.join(tmp,"ui"));
    await page.route("**/*",route=>{
      const file=new URL(route.request().url()).pathname.slice(1)||"index.html";
      if(!/^(ui\/(original\/)?[a-z-]+\.mjs|gallery\.mjs|index\.html|gallery\.css)$/.test(file)) return route.abort();
      return route.fulfill({path:path.join(tmp,file),contentType:file.endsWith(".mjs")?"text/javascript":file.endsWith(".css")?"text/css":"text/html"});
    });
    await page.goto("http://catalog.invalid/#jump-precision");
    for(const [width,theme] of [[1540,"ink"],[990,"glass"],[375,"ink"]]) {
      await page.setViewportSize({width,height:930});
      if(await page.inputValue("#theme")!==theme) await page.selectOption("#theme",theme);
      await page.waitForTimeout(160);
      const audit=await page.evaluate(()=>{
        const parts=[...document.querySelectorAll(".item")];
        return [!window.OrbitUI&&!window.SaaSComposer,parts.length,document.body.scrollWidth,
          parts.filter(el=>el.clientHeight<12||el.scrollWidth>el.clientWidth+2||!el.firstChild?.shadowRoot?.querySelector("section")?.children.length).map(el=>el.id)];
      });
      assert.deepEqual(audit,[true,catalog.length,width,[]],JSON.stringify(audit)+" "+errors.join(","));
    }
    await page.setViewportSize({width:1410,height:900});
    await page.locator('.item#icons [data-weight="bold"]').click();
    assert.equal(await page.locator('.item#icons [data-weight="bold"]').getAttribute("aria-pressed"),"true");
    await page.locator('.item#receipt-filter [name="term"]').fill("不存在");
    await page.locator('.item#receipt-filter .lib-empty').waitFor();
    await page.locator('.item#receipt-filter form [type="reset"]').click();
    await page.locator('.item#receipt-filter [data-page-step="next"]').click();
    await page.locator('.item#receipt-filter [aria-current="page"][data-page-to="2"]').waitFor();
    await page.locator('.item#list-pagination [aria-current="page"][data-page-to="1"]').waitFor();
    await page.locator('.item#actions [data-qa="menu"]').click();
    await page.locator('.item#actions [role="menuitem"]').first().waitFor();
    await page.keyboard.press("Escape");
    await page.locator('.item#imports #om-sample').click();
    const results=await page.evaluate(async()=>{
      const {mount}=await import("./ui/index.mjs");
      const host=document.createElement("div");
      document.body.prepend(host);
      const events=[];
      const onEvent=(type,d)=>events.push([type,d]);
      const pager=mount("list-pagination",host,{total:33,page:2,size:10,controlled:true,onEvent});
      pager.root.querySelector('[data-page-step="next"]').click();
      const page=pager.root.querySelector("[aria-current]").textContent;
      pager.update({page:3,disabled:true});
      if(!pager.root.querySelector("section").inert) throw Error("not disabled");
      const chart=mount("chart-quality",host,{rows:[{id:"B76",plan:0,amount:516,day:0}],plans:["专线","铁路","公路"],asOf:"2026-02-02",onEvent});
      if(pager.element.isConnected) throw Error("stale component");
      const summary=chart.root.querySelector(".oq-summary").textContent;
      chart.root.querySelector('[role="slider"]').dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true}));
      chart.update({rows:[]});
      if(!chart.root.querySelector(".oq-body").hidden) throw Error("stale chart");
      chart.destroy();
      return {events,page,summary};
    });
    assert.equal(results.page,"2");
    assert.deepEqual(results.events[0],["change",{page:3,size:10,start:20,end:30}]);
    assert.match(results.summary,/516/);
    assert.match(results.summary,/专线/);
    assert.deepEqual(results.events[1]?.[1].ids,["B76"]);
    assert.deepEqual(errors,[]);
    console.log(engine,catalog.length,"Orbit original mounts, filters, menus, events, paging and themes passed");
  } finally {
    await browser.close();
    fs.rmSync(tmp,{recursive:true,force:true});
  }
})().catch(e=>{console.error(e.stack.slice(0,1300));process.exitCode=1});

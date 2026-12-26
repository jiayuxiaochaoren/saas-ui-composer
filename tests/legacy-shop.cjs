// Run with Playwright available. Validate both the file:// experience and a separate consumer.
"use strict";
const assert=require("node:assert/strict");
const path=require("node:path"), fs=require("node:fs");
const {pathToFileURL}=require("node:url");
const {addTo,catalog}=require("../examples/standalone-shop/legacy/library.cjs");
const engine=process.env.ENGINE||"chromium";
(async()=>{
  const browser=await require("playwright")[engine].launch({executablePath:process.env[engine.toUpperCase()]});
  const dest=fs.mkdtempSync(path.join(require("node:os").tmpdir(),"orbit-shop-"));
  try {
    const page=await browser.newPage({viewport:{width:1400,height:920},reducedMotion:"reduce"});
    page.setDefaultTimeout(4200);
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    const folder=path.resolve(__dirname,"../examples/standalone-shop");
    for (const f of ["app.mjs","index.html","shop.css"]) fs.copyFileSync(path.join(folder,f),path.join(dest,f));
    addTo(["trend","metric","pagination","data-table"],path.join(dest,"ui"));
    await page.route("**/*",route=>{
      const file=new URL(route.request().url()).pathname.slice(1)||"index.html";
      if(!/^(ui\/[a-z-]+\.mjs|app\.mjs|index\.html|shop\.css|ui\/style\.css)$/.test(file)) return route.abort();
      return route.fulfill({path:path.join(dest,file),contentType:file.endsWith(".mjs")?"text/javascript":file.endsWith(".css")?"text/css":"text/html"});
    });
    for(const width of [1380,360]) {
      await page.setViewportSize({width,height:860});
      await page.goto("http://shop.test/");
      await page.locator("#trend [role=slider]").waitFor();
      assert.ok(await page.evaluate(()=>!globalThis.OrbitUI && !globalThis.SaaSComposer && document.documentElement.scrollWidth<=innerWidth));
      const scope=()=>page.locator("#selection").innerText();
      assert.match(await scope(),/132 笔/);
      await page.locator("#trend [role=slider]").press("Home");
      await page.locator("#trend [role=slider]").press("Enter");
      assert.match(await scope(),/23 日 · 13 笔/);
      await page.locator("#pager [aria-label=下一页]").click();
      assert.equal(await page.locator("#table tbody tr").count(),3);
      await page.locator("#table button").first().click();
      assert.match(await page.locator("dialog[open]").innerText(),/ZY261123/);
      await page.keyboard.press("Escape");
      await page.locator("#reset").click();
      assert.match(await scope(),/132 笔/);
      assert.equal(await page.locator("#table tbody tr").count(),10);
    }
    assert.deepEqual(errors,[]);
    console.log(engine,"legacy isolated order flow passed");
  } finally {
    await browser.close();
    fs.rmSync(dest,{recursive:true,force:true});
  }
})().catch(e=>{console.error(e);process.exitCode=1;});

// Capture real routes, retaining compact thumbnails for Orbit's offline catalog.
"use strict";
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const root = path.join(__dirname,"..");
const url = pathToFileURL(path.join(root,"saas-ui-composer/assets/finance.html"));
const dest = path.join(root,"previews");
async function run() {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM});
  try {
    const small = await browser.newPage({viewport:{width:1440,height:920},deviceScaleFactor:0.5,reducedMotion:"reduce"});
    const shots = {};
    for(const id of ["overview","accounts","reconcile","budget","assets"]) {
      await small.goto(url.href+"#"+id);
      await small.waitForSelector('nav [aria-current][data-id="'+id+'"]');
      await small.evaluate(()=>document.fonts.ready);
      const bytes = await small.screenshot({type:"jpeg",quality:80,animations:"disabled"});
      shots[id]="data:image/jpeg;base64,"+bytes.toString("base64");
    }
    fs.writeFileSync(path.join(root,"demo/finance-shots.js"),"const financeShots = "+JSON.stringify(shots)+";\n");
    if(process.argv.includes("--previews")) {
      fs.mkdirSync(dest,{recursive:true});
      const page = await browser.newPage({viewport:{width:1536,height:1130},reducedMotion:"reduce"});
      for(const id of ["overview","assets","budget","approvals","reports","reconcile"]) {
        await page.goto(url.href+"#"+id);
        await page.waitForSelector('nav [aria-current][data-id="'+id+'"]');
        await page.evaluate(()=>document.fonts.ready);
        await page.screenshot({path:path.join(dest,"finance-"+id+".png"),animations:"disabled",fullPage:id==="overview"});
      }
    }
  } finally { await browser.close(); }
}
run().catch(error=>{console.error(error);process.exitCode=1});

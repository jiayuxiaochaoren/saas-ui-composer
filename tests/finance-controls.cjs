// Audit actual select arrows, label fit, and field coverage in the standalone file.
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const audit = require("../saas-ui-composer/scripts/geometry-audit.js");
const engine = process.env.ENGINE || "chromium";
const url = pathToFileURL(path.resolve(__dirname, "../saas-ui-composer/assets/finance.html")).href;
const select = list => list.split(" ").map(name => "select[name=" + name + "]");
const screens = [
  ["overview", ["#dash-period"]],
  ["reports", ["#report-month"]],
  ["ledger", [...select("account type cat matched sort"),"[data-page-size]"]],
  ["log", ["[data-page-size]"]],
  ["inventory", ["[data-page-size]"]],
  ["depreciation", ["[data-page-size]"]],
  ["reconcile", select("jl-account")],
  ["reports?by=name", ["#report-month","[data-page-size]"]],
  ["reconcile?matched=1", [...select("jl-account"),"[data-page-size]"]],
  ["bills", ["#hb-category"]],
  ["assets", ["select[data-ha=cat]","select[data-ha=dept]","select[data-ha=status]","[data-page-size]"]],
  ["overview", ["#quick [data-page-size]"], "search"],
  ["ledger", select("type account cat"), "new-row"],
  ["approvals", select("cat"), "hb-apply"],
  ["bills", select("cat"), "hb-new"],
  ["bills", select("account"), "hb-settle"],
  ["assets", select("cat life source account dept status"), "new-asset"],
  ["assets", select("dept status"), "asset-detail", "ha-change"],
  ["inventory", select("dept"), "ha-cycle"],
  ["inventory", select("result"), "ha-count-note"]
];
(async()=>{
  const browser = await require("playwright")[engine].launch({executablePath:process.env[engine.toUpperCase()]});
  try {
    const page = await browser.newPage({reducedMotion:"reduce"});
    page.setDefaultTimeout(3500);
    const errors=[];
    let count=0;
    for(const width of [320,390,768,1440]) {
      await page.setViewportSize({width,height:850});
      for(const [key,requiredControls,...actions] of screens) {
        await page.goto(url+"#"+key);
        await page.waitForFunction(k=>document.querySelector("#rail [aria-current=page]")?.dataset.id===k,key.split("?")[0]);
        for(const action of actions) {
          await page.locator('[data-act="'+action+'"]:visible').first().click();
        }
        if(actions.length) {
          await page.locator("dialog[open]").waitFor();
          await page.evaluate(async()=>{
            await document.fonts.ready;
            await Promise.all(document.querySelector("dialog[open]").getAnimations().map(a=>a.finished));
            await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
          });
        }
        const result=await page.evaluate(audit,{requiredControls});
        count+=result.controls.length;
        if(result.controlIssues.length) errors.push([width,key,...actions,...result.controlIssues]);
        if(actions.length) await page.keyboard.press("Escape");
      }
    }
    console.log(engine,count,"select controls measured",errors);
    assert.deepEqual(errors,[]);
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

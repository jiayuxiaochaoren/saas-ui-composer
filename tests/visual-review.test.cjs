"use strict";
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const gate = require("../saas-ui-composer/scripts/delivery-audit.js");
const {recommend} = require("../saas-ui-composer/scripts/library.js");
function initial(capability,bindings) {
  const candidates=recommend(capability,bindings);
  return {key:"receipts",id:candidates[0].id,status:"planned",capability,bindings,candidates};
}
const amounts=initial("group-amounts",{stage:"收款状态",metric:"金额"});
const trend=initial("daily-amount",{time:"日期",metric:"金额"});
const region={key:"receipts",id:"dc-money"};
const interaction={key:"receipts",selector:".dc-account",states:["idle","hover","focus","selected"]};
const plan=()=>({visualReview:true,routes:["cash"],widths:[1280],pages:[{
  id:"cash",task:"按结算状态查看收付款",states:["initial"],regions:[region],automatic:[amounts],interactions:[interaction]
}]});
test("强制视觉计划保留初始选型和可操作回放，旧计划可以回放但不能替代新版证据",()=>{
  assert.deepEqual(gate.preflight(plan()).issues,[]);
  for (const opt of [{automatic:undefined},{automatic:[]},{automatic:[trend]},
      {interactions:[]},{interactions:[{...interaction,states:["idle"]}]}]) {
    const p=plan();Object.assign(p.pages[0],opt);
    assert.equal(gate.preflight(p).ok,false);
  }
  const p=plan();p.pages[0].automatic=[trend];
  p.pages[0].decisions={receipts:"按互斥收付分类核对单据，缺乏每日流水"};
  assert.deepEqual(gate.preflight(p).issues,[]);
});
test("按页和区域统计独立挂载、原生结构、内部子控件与未测保真，重复行和宽度不增计",()=>{
  const positions=[{id:"dc-money",region:"accounts",mode:"mount"},{id:"ui-search",region:"q",mode:"structure"},
    {id:"ui-segment",region:"change",mode:"nested"}];
  const pages=[{id:"cash",regions:positions.map(r=>({...r,status:"reused"}))}];
  const originals=[{id:"dc-money",region:"accounts",tested:true,issues:[]}];
  const r={route:"cash",observations:positions,visual:{positions,originals}};
  const summary=gate.summarizeReuse(pages,[r,r]);
  assert.deepEqual(summary.mode,{mount:1,structure:1,nested:1,unknown:0});
  assert.deepEqual(summary.category,{business:1,basic:2});
  assert.deepEqual(summary.fidelity,{passed:1,failed:0,untested:2});
  assert.equal(gate.summarizeReuse(pages,[{...r,visual:null},r]).fidelity.untested,3);
  originals[0].issues.push("箭头偏离");assert.equal(gate.summarizeReuse(pages,[r]).fidelity.failed,1);
});

if(process.env.DELIVERY_BROWSER==="1") test("业务页四态实测、真实挂载分层、排名口径及独立图形重复",async t=>{
  const engine=process.env.ENGINE||"chromium";
  const browser=await require("playwright")[engine].launch();
  t.after(()=>browser.close());
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"visual-review-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const page=await browser.newPage({viewport:{width:1280,height:900}});
  const root=path.resolve(__dirname,"../saas-ui-composer/components");
  await page.route("**/*",route=>{
    const name=new URL(route.request().url()).pathname.slice(1);
    if(!name)return route.fulfill({contentType:"text/html",body:'<!doctype html><body style="background:#efefef"><main style="padding:24px"><div data-region="receipts" id="cash"></div></main>'});
    if(!/^(original\/)?[a-z-]+\.mjs$/.test(name))return route.abort();
    return route.fulfill({contentType:"text/javascript",path:path.join(root,name)});
  });
  await page.goto("http://example.test/");
  await page.evaluate(async()=>{
    const {mount,renderBusiness}=await import("/index.mjs");
    window.ui=renderBusiness;
    window.instance=mount("dc-money",document.querySelector("#cash"),{
      items:[{id:"one",label:"待收款",count:1,value:343176},{id:"two",label:"已付款",count:2,value:2426}],
      selectedId:"",showTitle:false,onEvent(t,d){if(t==="select") window.instance.update({selectedId:d.id})}
    });
  });
  const p=plan();
  const row=await gate.capture(page,{plan:p,route:"cash",state:"initial",screenshot:path.join(dir,"cash.png")});
  assert.deepEqual(row.issues,[]);
  assert.equal(gate.audit(p,[row]).ok,false);
  await gate.replay(page,{row,plan:p,select:loc=>loc.click()});
  const result=gate.audit(p,[row]);
  assert.deepEqual(result.issues,[]);
  assert.equal(result.reuse.mode.mount,1);
  assert.equal(result.reuse.fidelity.passed,1);
  assert.equal(row.interactions.length,4);
  fs.appendFileSync(row.interactions[1].screenshot,"changed");
  assert.equal(gate.audit(p,[row]).ok,false);
  await page.evaluate(()=>{
    const main=document.querySelector("main");
    main.insertAdjacentHTML("beforeend",
      '<style>.strip,.meter{display:block;width:80px;height:6px;background:red}.kpi{display:inline-block;width:120px;height:65px}</style>'+
      ui("ui-progress",{region:"channel",used:3,total:5})+
      ui("ui-ranking",{region:"rank",labels:{guide:"按件数"},sort:1,showSort:false,items:[{sku:"A",id:"a",amount:10,qty:1}]})+
      '<div data-region="a" class="kpi">A</div><div data-region="b" class="kpi">B</div><div data-region="filters" id="filter"></div>');
    instance.root.querySelector(".dc-entry").style.cssText="top:0!important;bottom:auto!important";
  });
  const visual=await page.evaluate(gate.collectVisual);
  assert.match(visual.issues.join(),/排序口径/);
  assert.match(visual.warnings.join(),/重复图形/);
  assert.match(visual.warnings.join(),/相邻同类/);
  const broken=await gate.capture(page,{plan:p,route:"cash",state:"initial",screenshot:path.join(dir,"bad.png")});
  assert.match(broken.issues.join(),/凹角/);
  await page.evaluate(async()=>{
    const {mount}=await import("/index.mjs");
    mount("ui-filters",document.querySelector("#filter"),{search:{region:"q",label:"关键词"}});
    document.querySelector("main").dataset.comparisonGroup="orders";
  });
  const grouped=await page.evaluate(gate.collectVisual);
  assert.deepEqual(grouped.warnings,[]);
  assert.equal(grouped.positions.find(x=>x.id==="ui-filters").mode,"mount");
  assert.equal(grouped.positions.find(x=>x.id==="ui-search").mode,"nested");
  assert.equal(grouped.positions.find(x=>x.id==="ui-ranking").mode,"structure");
});

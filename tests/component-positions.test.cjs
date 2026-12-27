"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const gate = require("../saas-ui-composer/scripts/delivery-audit.js");
const {compose} = require("../saas-ui-composer/scripts/compose.js");
const kept = {key:"suppliers",status:"project",source:"orders.mjs#groups",selector:".suppliers",
  reason:"按供应商分组，保留已有跨单收货操作"};
const explicit = {...kept,key:"tag",selector:".suppliers td .tag",kind:"status",candidate:"ui-status",
  reason:"标签含多次验收的字段级批注",attempt:"状态原件只接受文本，无法保留批注操作",repeat:true};
const plan = (...regions) => ({routes:["orders"],widths:[1440],pages:[{
  id:"orders",task:"比较各供应商单据",states:["home"],regions
}]});

test("保留布局与表格不能跳过两层内的控件，选型时共享同一原件仍保留位置",()=>{
  const regions=[{key:"group",capability:"unmapped",fields:[],children:[
    {key:"q",capability:"search",fields:[]},
    {key:"body",capability:"unmapped",fields:[],children:[
      {key:"rowState",capability:"status",fields:["stage"]},
      {key:"detailState",capability:"status",fields:["stage"]}
    ]}
  ]}];
  const run=()=>compose({role:"库管",intent:"lookup",entity:"采购单",goal:"查收货",fields:{stage:"阶段"},regions}).design.library;
  const result=run();
  assert.deepEqual(result.regions.map(r=>r.id),[null,"ui-search",null,"ui-status","ui-status"]);
  assert.deepEqual(result.items.find(x=>x.id==="ui-status").regions,["rowState","detailState"]);
  assert.equal(result.regions.at(-1).parent,"body");
  regions[0].children[1].children[1].key="q";
  assert.throws(run,/唯一/);
});

test("拒绝父级豁免、多种类或未尝试适配的手写实现",()=>{
  assert.ok(gate.preflight(plan(kept,explicit)).ok);
  for (const diff of [{covers:["table","status"]},{covers:["status"]},{selector:"td,span"},
    {kind:"unknown"},{candidate:"ui-trend"},{attempt:""}]) {
    assert.equal(gate.preflight(plan(kept,{...explicit,...diff})).ok,false);
  }
});

if (process.env.DELIVERY_BROWSER==="1") test("浏览器反查真实表格中的手写单元格、影子控件和重复行",async t=>{
  const {renderBusiness}=await import("../saas-ui-composer/components/index.mjs");
  const browser=await require("playwright")[process.env.ENGINE || "chromium"].launch();
  t.after(()=>browser.close());
  const p=await browser.newPage();
  const inspect=projects=>p.evaluate(gate.discover,{projects,scope:".suppliers"});
  await p.setContent('<main><section class="suppliers">'+
    renderBusiness("ui-search",{region:"q"})+
    renderBusiness("ui-table",{region:"rows",rows:[{id:1},{id:2}],columns:[{key:"id",label:"单号"}]})+
    '<div id="shadow"></div><button data-act="reset">重置</button></section></main>');
  await p.evaluate(()=>{
    for (const el of document.querySelectorAll("td")) el.innerHTML='<span class="tag">待收货</span>';
    document.querySelector("#shadow").attachShadow({mode:"open"}).innerHTML='<select id="scope"><option>全部</option></select>';
  });
  const s=await inspect([{...kept,covers:["status","select"]}]);
  assert.deepEqual(s.manual.map(x=>[x.kind,x.count,x.project]),[["status",2,undefined],["select",1,undefined]]);
  assert.ok(s.inventory.some(c=>c.action==="reset"));
  const a=await inspect([kept,explicit]);
  assert.equal(a.manual[0].project,"tag");
  assert.deepEqual(a.issues,[]);
  assert.equal(a.manual[1].project,undefined);
  assert.match((await inspect([{...explicit,repeat:false}])).issues.join(),/多个位置/);
  await p.evaluate(()=>{
    const el=document.querySelector("#shadow");
    el.dataset.orbitItem="list-pagination";
    el.shadowRoot.innerHTML='<div class="original-root"><section class="lib-group"><div class="orbit-pager" aria-label="列表分页">'+
      '<span class="op-range" role="status">1–9</span><select data-page-size><option>10</option></select>'+
      '<select id="custom"><option>自定义</option></select></div></section></div>';
    document.querySelector(".suppliers").insertAdjacentHTML("beforeend",'<div data-orbit-item="ui-search"><input id="fake" type="search"></div>');
  });
  const again=await inspect([kept,explicit]);
  assert.deepEqual(again.manual.filter(x=>!x.project).map(x=>x.at),["#custom","#fake"]);
});

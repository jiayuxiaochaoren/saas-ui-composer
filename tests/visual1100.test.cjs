"use strict";
const {test,before}=require("node:test"),assert=require("node:assert/strict"),path=require("node:path");
const root=path.resolve(process.env.TEST_COMPOSER_DIR||__dirname+"/../saas-ui-composer");
const trend={title:"用量",days:[0,1,2,3].map(id=>({id,label:"D"+id,previousLabel:"P"+id})),
  metrics:[{title:"采样",value:"汇总",values:[0,5,null,11],previous:[4,3,8,7]}],showToolbar:false};
const table={mobileLabels:true,mobileLayout:"adaptive",sortMode:"external",sort:{key:"qty",direction:"desc"},readOnly:true,
  columns:[{key:"object",label:"项目"},{key:"qty",label:"件数",sortable:true},{key:"group",label:"归属"},
    {key:"detail",label:"说明"},{key:"stamp",label:"日期"},{key:"owner",label:"负责人"},
    {key:"internal",authorized:false,label:"不可见"},{label:"动作",key:"next",action:"open"}],
  rows:[{id:0,object:"Obj",qty:7,group:"第 1 组",detail:"a".repeat(64),stamp:"02-12",owner:"王",internal:"未授权字段",next:"查阅"},
    {id:1,object:"Hidden",readable:false}]};
let render;
before(async()=>({renderBusiness:render}=await import(path.join(root,"components/original/business.mjs"))));
test("1100 原件直线保留零点、缺测和两期，图上、图下和图外读数互斥",()=>{
  const plot=extra=>render("ui-trend",{...trend,...extra});
  const line=plot({curve:"linear",area:false,selectedReadout:"top",selectedId:0});
  assert.match(line,/D0 <strong>0<\/strong>.*P0 <strong>4/);
  assert.ok(line.indexOf("<output")<line.indexOf('class="plot"'));
  assert.doesNotMatch(line,/汇总|linearGradient/);
  const paths=[...line.matchAll(/<path d="([^"]+)" stroke=/g)].map(m=>m[1]);
  assert.equal(paths.length,2);
  assert.ok(paths.every(d=>d.includes("L")&&!d.includes("C")));
  assert.equal((paths[0].match(/M/g)||[]).length,2);
  const bottom=plot({selectedReadout:"bottom",selectedId:2});
  assert.ok(bottom.indexOf("<output")>bottom.indexOf('class="plot"'));
  assert.match(bottom,/D2 <strong>—<\/strong>.*P2 <strong>8/);
  assert.match(bottom,/linearGradient/);
  assert.doesNotMatch(plot({selectedReadout:"host"}),/<output|class="measures"/);
  assert.match(plot({selectedReadout:"host",metrics:[...trend.metrics,trend.metrics[0]]}),/data-shop="metric"/);
  assert.match(plot({selectedReadout:"top",selectedId:null}),/<output [^>]*><\/output>/);
});
test("1100 外置排序保留表头语义和权限，内置排序、缺少标签的表不折叠",()=>{
  const grid=patch=>render("ui-table",{...table,...patch});
  assert.match(grid(),/data-adaptive/);
  assert.match(grid(),/aria-sort="descending"/);
  assert.match(grid(),/data-row-select/);
  assert.doesNotMatch(grid(),/data-shop="sort"|不可见|未授权字段|Hidden/);
  assert.doesNotMatch(grid({sortMode:undefined}),/data-mobile/);
  assert.match(grid({sortMode:undefined}),/data-shop="sort"/);
  assert.doesNotMatch(grid({columns:[...table.columns,{key:"unknown"}]}),/data-mobile/);
});
const engine=process.env.ORBIT_BROWSER||(process.env.DELIVERY_BROWSER==="1"&&(process.env.ENGINE||"chromium"));
if(engine)test("1100 原件常驻读数随确认、切换、回写，重排列保留动作与稳定行键",async t=>{
  const browser=await require("playwright")[engine].launch({executablePath:engine==="webkit"?process.env.WEBKIT_PATH:process.env.CHROMIUM_PATH});
  t.after(()=>browser.close());
  const page=await browser.newPage({reducedMotion:"reduce"});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.setContent('<!doctype html><main style="width:640px"><div id="plot"></div><div id="grid"></div></main>');
  await page.addScriptTag({content:require(path.join(root,"scripts/offline-controls.cjs"))(["ui-trend","ui-table"])});
  await page.evaluate(({trend,table})=>{
    window.events=[];
    window.graph=OrbitUI.mount("ui-trend",document.getElementById("plot"),{...trend,selectedReadout:"bottom",curve:"linear",selectedId:0});
    window.rows=OrbitUI.embedBusiness("ui-table",document.getElementById("grid"),{...table,
      appearance:{spacing:12,controlHeight:42},onEvent:(t,d)=>events.push([t,d.id])});
  },{trend,table});
  const read=()=>page.locator("#plot output").textContent();
  const days=page.locator("#plot [data-shop=day]");
  await days.first().press("ArrowRight");
  assert.match(await read(),/D0 0/);
  await page.keyboard.press("Enter");
  assert.match(await read(),/D1 5/);
  await page.evaluate(()=>graph.update({controlled:true,selectedReadout:"top",compare:false}));
  await days.last().click();
  assert.equal(await read(),"D1 5");
  await page.evaluate(()=>graph.update({selectedId:3}));
  assert.equal(await read(),"D3 11");
  for(const width of [930,840,641,561,560,320]){
    const state=await page.evaluate(async width=>{
      document.querySelector("main").style.width=width+"px";
      await new Promise(requestAnimationFrame);
      const r=rows.root.querySelector("tbody tr[data-id]");
      const cols=getComputedStyle(r).gridTemplateColumns;
      const b=r.getBoundingClientRect(),last=r.querySelector("button").getBoundingClientRect();
      return [getComputedStyle(r).display,cols==="none"?0:cols.split(" ").length,
        last.right<=b.right+1&&last.left>=b.left-1&&r.scrollWidth<=r.clientWidth+1,
        [...r.querySelectorAll("td")].every(el=>el.getBoundingClientRect().width>0)];
    },width);
    assert.equal(state[0],width>840?"table-row":"grid");
    if(width<=840)assert.ok(width<=560?state[1]===2:state[1]>2);
    assert.deepEqual(state.slice(2),[true,true],JSON.stringify({width,state}));
  }
  await page.locator("#grid [data-row-select]").click();
  assert.deepEqual(await page.evaluate(()=>events),[["select",0]]);
  assert.deepEqual(errors,[]);
});

"use strict";
const {test,before}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),os=require("node:os");
const {addTo}=require("../saas-ui-composer/scripts/library.js");
const zones={
  kind:"zones",label:"展区开放",rows:[
    {id:0,label:"常设展",enabled:true,editable:true,x:26,y:41,note:"二层 · 东廊"},
    {id:"temp",label:"专题展",enabled:false,x:67,y:49}
  ]
};
const allocation={
  kind:"allocation",label:"观测时长分配",unit:"小时",limit:100,
  groups:[
    {id:0,label:"沿岸观测",amount:44,min:30,items:[{label:"航次甲",value:12,note:"东岸"},{label:"航次乙",value:16}]},
    {id:"open",label:"远洋观测",amount:20,items:[{label:"航次丙",value:16}]}
  ]
};
let create;
before(async()=>{({create}=await import("../saas-ui-composer/components/original/motion.mjs"));});
function bind(id,data) {
  const kit=create({originalProps:{data}});
  const root={};
  kit.bindItem({querySelector:()=>root},id);
  return root;
}
test("185 分区可为空，禁止歧义编号、隐蔽记录、无状态以及错位图片",()=>{
  const show=patch=>bind("motion-space",{...zones,...patch});
  assert.equal(show({rows:[]}).textContent,"暂无分区");
  const row=zones.rows[0];
  for(const rows of [[row,{...row,id:"0"}],[{...row,enabled:1}],[{...row,authorized:false}]])
    assert.throws(()=>show({rows}),/分区/);
  assert.throws(()=>show({picture:{src:"javascript:void(0)",alt:"平面"}}),/分区图/);
  assert.throws(()=>show({picture:{src:"floor.jpg",alt:"平面"},rows:[{...row,x:101}]}),/坐标/);
});
test("185 分配额须守恒，拒绝混合单位、隐含缺数和已占额冲突",()=>{
  const show=patch=>bind("motion-cash",{...allocation,...patch});
  for(const patch of [{unit:""},{mixedUnits:true},{additive:false},{limit:63},{limit:0},{complete:false},{groups:[]}])
    assert.throws(()=>show(patch),/分配/);
  for(const patch of [{amount:2},{min:45},{amount:2.5},{unit:"天"},{items:[{label:"试验",value:12,unit:"天"}]},{items:[{value:10}]}])
    assert.throws(()=>show({groups:[{...allocation.groups[0],...patch}]}),/分配|分组/);
});
if(process.env.ORBIT_BROWSER)test("185 跨场景分区和额度保留原件交互，写入前核权，回执后提交，销毁后忽略迟到回执",async t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"labs185-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  addTo(["motion-space","motion-cash"],dir);
  const browser=await require("playwright")[process.env.ORBIT_BROWSER].launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:1180,height:1050},reducedMotion:"reduce"});
  page.setDefaultTimeout(4000);
  const errors=[];
  page.on("pageerror",err=>errors.push(err.message));
  page.on("console",msg=>{if(msg.type()==="error")errors.push(msg.text());});
  await page.route("**/*",r=>{
    const file=new URL(r.request().url()).pathname.slice(1);
    if(!file)return r.fulfill({contentType:"text/html",body:'<!doctype html><meta charset="utf-8"><style>body{font-family:system-ui;background:#f5f6fa}main{margin-top:18px}</style><aside></aside><main></main>'});
    if(file==="exhibit.jpg")return r.fulfill({contentType:"image/jpeg",path:path.resolve(__dirname,"../demo/home-floor.jpg")});
    if(!/^(original\/)?[\w-]+\.mjs$/.test(file))return r.abort();
    return r.fulfill({contentType:"text/javascript",path:path.join(dir,file)});
  });
  await page.goto("http://lab.invalid/");
  await page.evaluate(async ({zones,allocation})=>{
    const {mount}=await import("/index.mjs");
    window.requests=[];
    window.events=[];
    window.areas=zones;
    function save({signal,...payload}){
      window.currentSignal=signal;
      requests.push(payload);
      return new Promise(resolve=>{window.reply=resolve;});
    }
    const onEvent=(type,payload)=>events.push({type,...payload});
    window.space=mount("motion-space",document.querySelector("aside"),{data:zones,save,onEvent,theme:"violet"});
    window.cash=mount("motion-cash",document.querySelector("main"),{data:allocation,save,onEvent,theme:"violet"});
  },{zones,allocation});
  const toggle=page.locator(".sl-zones input"),range=page.locator(".cl-range");
  assert.equal(await page.locator(".sl-zones img,.sl-plan,.sl-dial,.cl-state,.cl-filter").count(),0);
  assert.equal(await page.locator(".sl-room").count(),2);
  assert.ok(await toggle.isDisabled());
  assert.ok(await page.locator("[data-cl-save]").isHidden());
  assert.equal(await range.getAttribute("min"),"30");
  assert.equal(await range.getAttribute("max"),"80");
  assert.equal(await page.locator(".cl-reserve").textContent(),"36 小时");
  assert.doesNotMatch(await page.locator(".cl-wrap").innerText(),/应付|已付|¥|本月|待付|已保存/);
  await range.press("End");
  assert.equal(await page.locator(".cl-reserve").textContent(),"0 小时");
  await page.locator("[data-cl-undo]").click();
  assert.equal(await range.inputValue(),"44");
  assert.deepEqual(await page.evaluate(()=>requests),[]);
  for(const width of [320,390,768,1120,1920]){
    await page.setViewportSize({width,height:1050});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),String(width));
  }
  await page.setViewportSize({width:1180,height:1050});
  const box=selector=>page.locator(selector).boundingBox();
  assert.ok(Math.abs((await box(".sl-board")).height-(await box(".sl-inspector")).height)<2);
  if(process.env.ORBIT_LABS_EVIDENCE)await page.screenshot({fullPage:true,path:path.join(process.env.ORBIT_LABS_EVIDENCE,"labs-"+process.env.ORBIT_BROWSER+".png")});
  await page.evaluate(()=>{
    space.update({authorized:true,data:{...areas,picture:{src:"exhibit.jpg",alt:"展区分布"}}});
    cash.update({authorized:true});
  });
  await page.locator(".sl-plan img").evaluate(img=>img.decode());
  await page.locator("[data-sl-pin='1']").press("Enter");
  assert.equal(await page.locator(".sl-name").textContent(),"专题展");
  assert.ok(await toggle.isDisabled());
  if(process.env.ORBIT_LABS_EVIDENCE)await page.screenshot({fullPage:true,path:path.join(process.env.ORBIT_LABS_EVIDENCE,"labs-map-"+process.env.ORBIT_BROWSER+".png")});
  await page.locator("[data-sl-room='0']").press("Space");
  await toggle.press("Space");
  assert.equal(await toggle.isChecked(),true);
  assert.ok(await toggle.isDisabled());
  assert.deepEqual(await page.evaluate(()=>requests.at(-1)),{action:"toggle",id:0,enabled:false});
  await page.evaluate(()=>reply({ok:false}));
  assert.equal(await toggle.isChecked(),true);
  assert.equal(await page.evaluate(()=>events.at(-1).type),"error");
  await toggle.press("Space");
  await page.evaluate(()=>reply({ok:true}));
  assert.equal(await toggle.isChecked(),false);
  assert.equal(await page.evaluate(()=>events.at(-1).type),"change");
  assert.equal(await page.evaluate(()=>areas.rows[0].enabled),true);
  await range.press("ArrowRight");
  const commit=page.locator("[data-cl-save]");
  await commit.click();
  assert.ok(await range.isDisabled());
  assert.ok(await commit.isDisabled());
  assert.match(await page.locator(".cl-start").textContent(),/44 小时/);
  assert.deepEqual(await page.evaluate(()=>requests.at(-1)),{action:"allocate",unit:"小时",groups:[{id:0,amount:45},{id:"open",amount:20}]});
  await page.evaluate(()=>reply({}));
  assert.match(await page.locator(".cl-start").textContent(),/44 小时/);
  assert.equal(await range.inputValue(),"45");
  assert.ok(await commit.isEnabled());
  await commit.click();
  await page.evaluate(()=>reply({ok:true}));
  assert.match(await page.locator(".cl-start").textContent(),/45 小时/);
  assert.ok(await commit.isDisabled());
  await page.evaluate(()=>cash.update({readOnly:true}));
  await page.locator("[data-cl-group='1']").click();
  assert.equal(await range.getAttribute("min"),"16");
  assert.ok(await range.isDisabled());
  await toggle.press("Space");
  const before=await page.evaluate(()=>events.length);
  assert.ok(await page.evaluate(()=>{space.destroy();reply({ok:true});return currentSignal.aborted;}));
  assert.equal(await page.evaluate(()=>events.length),before);
  assert.deepEqual(errors,[]);
});

"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {catalog,inspect}=require("../saas-ui-composer/scripts/library.js");
const bundle=require("../saas-ui-composer/scripts/offline-controls.cjs");
const ids=catalog.map(c=>c.id).filter(id=>inspect(id).usage==="component");
function load(script){
  const scope={};
  vm.runInNewContext(script,scope,{contextCodeGeneration:{strings:false,wasm:false}});
  return scope.OrbitUI;
}

test("离线原件与可用清单一致，混入仅演示项或未知 ID 时拒绝整次导出",()=>{
  const api=load(bundle(ids));
  assert.deepEqual(Object.keys(api.components),ids);
  for(const {id} of catalog){
    if(inspect(id).usage==="component")assert.equal(api.components[id].meta.id,id);
    else assert.throws(()=>bundle(["ui-search",id]),/仅供演示/);
  }
  assert.throws(()=>bundle([]));
  assert.throws(()=>bundle(["pk-price","../workflows"]),/未注册/);
});

test("同组样式只打包一次，不引入无关组，流程按清单补齐依赖",async()=>{
  const {styles}=await import("../saas-ui-composer/components/original/precision.mjs");
  const business=await import("../saas-ui-composer/components/original/business.mjs");
  const script=bundle(["pk-price","pk-money","pk-price"]);
  assert.equal(script.split(JSON.stringify(styles)).length,2);
  assert.ok(!script.includes(JSON.stringify(business.styles)));
  const api=load(script);
  assert.deepEqual(Object.keys(api.components),["pk-price","pk-money"]);
  assert.throws(()=>api.mount("pk-code"),/未知组件/);
  const flows=load(bundle(["ui-trace","ui-document","ui-table"]));
  assert.deepEqual(Object.keys(flows.components),["ui-trace","ui-document",...inspect("ui-trace").dependencies]);
});

if(process.env.ORBIT_BROWSER)test("file:// 逐项挂载并核对原件样式，窄屏键盘操作和流程跳转",async t=>{
  const fs=require("node:fs"),path=require("node:path"),{pathToFileURL}=require("node:url");
  const dir=fs.mkdtempSync(path.join(require("node:os").tmpdir(),"orbit-offline-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const html=path.join(dir,"index.html");
  fs.writeFileSync(path.join(dir,"controls.js"),bundle(ids));
  fs.writeFileSync(html,'<!doctype html><meta charset="utf-8"><script src="controls.js"></script><main></main>');
  const engine=process.env.ORBIT_BROWSER;
  const browser=await require("playwright")[engine].launch({executablePath:process.env[engine.toUpperCase()+"_PATH"]||process.env[engine.toUpperCase()]});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:"reduce"}),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("request",r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  await page.goto(pathToFileURL(html).href);
  await page.evaluate(()=>{
    const host=document.querySelector("main"),checked=new WeakMap();
    for(const {id,workflow} of OrbitUI.catalog){
      const props=id==="ui-document"?{columns:[{name:"qty",label:"数量"}],rows:[{id:"A",qty:2}]}:workflow?{rows:[]}:{};
      const part=OrbitUI.mount(id,host,props);
      if(!part.element[Symbol.for("orbit.original.integrity")](checked))throw Error(id+" 样式异常");
      part.destroy();
      if(host.firstChild)throw Error(id+" 未释放");
    }
    window.range=OrbitUI.mount("pk-price",host,{min:10,max:50,step:10,bins:[1,2,3,4],value:[10,30],
      onEvent(type,{value}){if(type==="change")window.result=value}});
  });
  await page.getByRole("slider").last().press("ArrowRight");
  assert.deepEqual(await page.evaluate(()=>window.result),[10,40]);
  await page.evaluate(()=>{
    window.range.destroy();
    window.trace=OrbitUI.mount("ui-trace",document.querySelector("main"),{rows:[
      {id:"A",title:"申请",related:[{value:"B",label:"查看出库单"}]},{id:"B",title:"出库单"}]});
  });
  await page.getByRole("button",{name:"查看出库单"}).click();
  assert.equal(await page.evaluate(()=>window.trace.getState().selectedId),"B");
  assert.deepEqual(errors,[]);
});

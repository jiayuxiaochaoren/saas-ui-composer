"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),os=require("node:os");
const {addTo}=require("../saas-ui-composer/scripts/library.js");
const ids=["ui-document","ui-master-detail","ui-work-queue","ui-allocation","ui-trace"];
test("183 业务适配随任意完整流程一起离线导出",t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),"adapter-export-"));
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 addTo(["ui-document"],dir);
 assert.ok(fs.readFileSync(path.join(dir,"workflows.mjs"),"utf8").includes("adapter.flat"));
});
if(process.env.ORBIT_BROWSER)test("183 端到端试接完整流程与宿主，操作回执独立验证",async t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),"adapter-183-"));
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 addTo(ids,dir);
 const browser=await require("playwright")[process.env.ORBIT_BROWSER].launch();
 t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width:390,height:900}}),errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 await page.route("**/*",r=>{
  const file=new URL(r.request().url()).pathname.slice(1);
  if(!file)return r.fulfill({contentType:"text/html",body:'<!doctype html><meta charset="utf-8"><form id="outer"><input name="warehouse" value="杭州"><main></main><button>创建</button></form><article></article>'});
  if(!/^(original\/)?[\w-]+\.mjs$/.test(file))return r.abort();
  return r.fulfill({contentType:"text/javascript",path:path.join(dir,file)});
 });
 await page.goto("http://adapter.local/");
 await page.evaluate(async()=>{
  window.mount=(await import("/index.mjs")).mountWorkflow;
  window.host=document.querySelector('main');
  window.other=document.querySelector('article');
  window.wait=()=>new Promise(r=>setTimeout(r,0));
 });
 await t.test("原字段名、分码、原生提交、失败重试、回执与清理",async()=>{
  const r=await page.evaluate(async()=>{
   const calls=[],events=[];
   const doc=mount("ui-document",host,{
    fields:[{name:"item",label:"款色",required:true,choices:[{value:"A",label:"大衣",description:"沙色"},{value:"B",label:"衬衫"}]},
      {name:"price",type:"money",submitUnit:"cents"},{name:"due",type:"date",min:"2026-12-18"},{name:"secret",visible:false}],
    header:{item:"A",price:15.5,due:"2026-12-31",secret:"隐去"},
    matrix:{minTotal:1,dimensions:[{name:"S",value:0},{name:"M",value:0}]},
    adapter:{flat:true,form:outer,externalActions:true,hideTitle:true},authorized:true,
    summary:({header,dimensions})=>"合计 "+header.price*dimensions.reduce((n,d)=>n+d.value,0),
    async onSubmit(payload,{signal,formData,form}){
     calls.push([payload.header.price,Object.fromEntries(formData),form===outer,signal.aborted]);
     await wait(); return calls.length===1?{ok:false,message:"库存已变化"}:{ok:true};
    },onEvent:type=>events.push(type)});
   const q=s=>doc.root.querySelector(s);
   const read=()=>Object.fromEntries(new FormData(outer));
   const initial=read();
   outer.requestSubmit();
   const blocked=calls.length;
   const set=(n,v)=>{const el=q('[name="'+n+'"]');el.value=v;el.dispatchEvent(new Event("input",{bubbles:true,composed:true}))};
   set("S",3);set("item","B");
   const preview=[q("output.wf-muted").value,doc.getState().dirty,read().S,!!q('[data-kind="date"]'),q(".wf-title")===null];
   outer.requestSubmit();outer.requestSubmit();await wait();await wait();
   const failed=[doc.getState().dirty,q(".wf-message").textContent];
   outer.requestSubmit();await wait();await wait();outer.requestSubmit();await wait();
   const clean=doc.getState().dirty;
   outer.elements.warehouse.value="上海";
   outer.elements.warehouse.dispatchEvent(new Event("input",{bubbles:true}));
   const hostDirty=doc.getState().dirty;
   outer.reset();await wait();const reset=read().S;
   doc.destroy();
   return {initial,blocked,preview,calls,failed,success:events.filter(t=>t==="success").length,clean,hostDirty,reset,after:read()};
  });
  assert.deepEqual(r.initial,{warehouse:"杭州",item:"A",price:"15.5",due:"2026-12-31",S:"0",M:"0"});
  assert.equal(r.blocked,0);assert.deepEqual(r.preview,["合计 46.5",true,"3",true,true]);
  assert.equal(r.calls.length,2);assert.deepEqual(r.calls[0],[1550,{...r.initial,item:"B",price:"1550",S:"3"},true,false]);
  assert.deepEqual(r.failed,[true,"库存已变化"]);assert.equal(r.success,1);assert.equal(r.clean,false);
  assert.equal(r.hostDirty,true);assert.equal(r.reset,"0");assert.deepEqual(r.after,{warehouse:"杭州"});
 });
 await t.test("拒绝覆盖宿主或重复字段，权限不足禁止写入",async()=>{
  const r=await page.evaluate(async()=>{
   const calls=[];
   const create=name=>mount("ui-document",host,{adapter:{flat:true,form:outer,externalActions:true},fields:[{name}],matrix:{dimensions:[{name:"S",value:1}]},onSubmit:()=>calls.push("write")});
   const reject=name=>{try{create(name)}catch(e){return /重名|重复/.test(e.message)}return false};
   const a=reject("warehouse"),b=reject("S");
   const doc=create("sku");outer.requestSubmit();await wait();doc.destroy();
   return [a,b,calls];
  });
  assert.deepEqual(r,[true,true,[]]);
 });
 await t.test("行键不受排序影响，回查时复核授权，申请与库存须同单位",async()=>{
  const r=await page.evaluate(()=>{
   let granted=true;const events=[],a={key:r=>r.code,canOpen:()=>granted};
   const rows=[{code:"B",title:"乙",related:[{value:"X",label:"来源"}]},{code:"A",title:"甲"},{code:"C",authorized:false}];
   const m=mount("ui-master-detail",other,{rows,adapter:a,selectedId:"B",onNavigate:v=>events.push(v)});
   if(!m.root.querySelector(".wf-search")||!m.root.textContent.includes("共 2 条"))throw Error("默认检索与计数未显示");
   m.update({rows:[...rows].reverse(),search:false,showCount:false});
   if(m.root.querySelector(".wf-search")||m.root.textContent.includes("共 2 条"))throw Error("外部分页仍有重复计数");
   const selected=m.getState().selectedId,button=m.root.querySelector(".wf-links button");
   button.click();granted=false;button.click();m.focusSelected();
   const focus=m.root.activeElement.getAttribute("aria-current");
   const traceRows=[{code:"Z",events:[{seq:"event-1",title:"出库",time:"2026-01-01",target:{external:true,authorized:true,value:"SO-1",label:"回单"}}]}];
   granted=true;
   const d=mount("ui-trace",other,{rows:traceRows,adapter:{...a,eventKey:e=>e.seq},onExternal:v=>events.push(v)});
   const target=d.root.querySelector('[data-wf-history] button');
   target.click();granted=false;target.click();
   let failed=false;
   const allocation=unit=>mount("ui-allocation",other,{adapter:{...a,dimensions:r=>[{name:"S",requiredQty:r.need,availableQty:2,availableUnit:unit}]},rows:[{code:"D",need:3,unit:"件"}],checkOnly:true});
   try{allocation("米")}catch(e){failed=/单位/.test(e.message)}
   const q=allocation("件");return [selected,focus,events,failed,q.getState().rows];
  });
  assert.deepEqual(r,["B","true",["X","SO-1"],true,[{id:"D",dimensions:[{name:"S",requiredQty:3,availableQty:2}]}]]);
 });
 assert.deepEqual(errors,[]);
});

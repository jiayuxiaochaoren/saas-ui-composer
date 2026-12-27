"use strict";
const test=require("node:test"), assert=require("node:assert/strict"),path=require("node:path");
const lib=require("../saas-ui-composer/scripts/library.js");
const {experience,decisions}=require("../saas-ui-composer/scripts/quality-review.js");

test("外观层复用不强加原领域的写操作或数据",()=>{
  const summary={capability:"amount-summary",bindings:{metric:"待收款"}};
  assert(lib.visualTreatments(summary).some(t=>t.style==="cutout"&&!t.id));
  assert.deepEqual(lib.visualTreatments({...summary,write:true}),[]);
  assert.deepEqual(lib.visualTreatments(summary,{hiddenFields:["待收款"]}),[]);
  assert(!lib.visualTreatments({...summary,width:170}).some(t=>t.style==="cutout"));
});
test("同 ID 不能替代位置证据，未试接应单列",()=>{
 const p=[{id:"ops",automatic:[{key:"backlog",id:"ui-table",candidates:[{id:"ui-table"}]}]}];
 const a={route:"ops",key:"backlog",id:"ui-table",mode:"mount",region:"backlog"};
 assert.equal(decisions(p,[a],[{...a,region:"history"}]).observed,0);
 const ok=decisions(p,[a],[a]);assert.equal(ok.observed,1);assert.equal(ok.untried,1);
 assert(decisions(p,[{...a,trials:[{id:"ui-table"}]}],[a]).issues.length);
 assert(decisions(p,[a],[{...a,fidelity:"failed"}]).issues.length);
});
test("外观凹口与入口、真实值、授权、弹层、分页顶线",{skip:process.env.DELIVERY_BROWSER!=="1"},async t=>{
 const b=await require("playwright")[process.env.ENGINE||"chromium"].launch();
 t.after(()=>b.close());
 const p=await b.newPage();
 await p.route("**/*",r=>{
   const part=new URL(r.request().url()).pathname;
   if(part==="/")return r.fulfill({contentType:"text/html",body:'<!doctype html><main style="width:260px"></main><div id="pager" style="border-top:1px solid #ddd"></div><button id="open" aria-expanded="true">Open</button><div id="panel"><button>Option</button></div>'});
   if(part==="/index.mjs")return r.fulfill({contentType:"text/javascript",body:lib.entry(lib.catalog.filter(x=>["list-pagination","ui-field"].includes(x.id)))});
   if(!/^\/original\/[\w-]+\.mjs$/.test(part))return r.abort();
   return r.fulfill({contentType:"text/javascript",path:path.join(__dirname,"../saas-ui-composer/components",part)});
 });
 await p.goto("https://offline.test/");
 await p.evaluate(async()=>{
   const a=await import("/index.mjs");
   window.view=a.mountSurface(document.querySelector("main"),{label:"待收款",value:"¥343,176",key:"open",count:"15 笔",authorized:true,style:"cutout",onOpen:k=>window.opened=k});
   a.mount("list-pagination",document.querySelector("#pager"),{page:1,total:52,pageSize:10,placement:"inline"});
 });
 const entry=p.locator(".dc-entry"), face=p.locator(".face");
 await entry.click();assert.equal(await p.evaluate(()=>window.opened),"open");
 assert.equal(await p.locator(".orbit-pager").evaluate(n=>getComputedStyle(n).borderTopWidth),"0px");
 for(const width of [216,340,480]){
   await p.evaluate(w=>document.querySelector("main").style.width=w+"px",width);
   const r=await entry.boundingBox(),f=await face.boundingBox();assert(Math.abs(f.width+f.x-r.x-r.width)<1);assert(Math.abs(f.height+f.y-r.y-r.height)<1);
 }
 await p.evaluate(()=>view.update({label:"空闲车辆",value:"12",key:"free",count:"共 18 辆"}));
 await entry.click();assert.equal(await p.evaluate(()=>window.opened),"free");
 await p.evaluate(()=>{const host=document.createElement("div");host.id="collapsed";host.style.width="0";host.innerHTML='<div data-orbit-item="ui-segment"><button style="width:120px">近 30 天</button></div>';document.body.append(host)});
 assert((await p.evaluate(experience,{})).issues.some(x=>x.includes("容器宽度为零")));
 await p.locator("#collapsed").evaluate(n=>n.remove());
 const spec={popup:{trigger:"#open",panel:"#panel",choice:"button"}};
 assert((await p.evaluate(experience,spec)).passed);
 await p.evaluate(()=>document.querySelector("#panel").hidden=true);
 assert(!(await p.evaluate(experience,spec)).passed);
 await p.evaluate(()=>view.update({style:"paper",authorized:false,value:0}));
 assert.equal(await face.locator("strong").innerText(),"0");
 assert.equal(await p.locator("button.face").count(),0);
});

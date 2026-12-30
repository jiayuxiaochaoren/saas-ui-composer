"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const path=require("node:path");
const dir=path.resolve(process.env.TEST_COMPOSER_DIR||__dirname+"/../saas-ui-composer");
const {inspectOriginals}=require(path.join(dir,"scripts/original-probe.js"));
const engine=process.env.ORBIT_BROWSER||(process.env.DELIVERY_BROWSER==="1"&&(process.env.ENGINE||"chromium"));

test("197 原件身份查询只读，伪造属性无效",async()=>{
  const {createLibrary}=await import(path.join(dir,"components/original/runtime.mjs"));
  const lib=createLibrary([],{});
  assert.throws(()=>{lib.identify=()=>true;},TypeError);
  assert.equal(lib.identify({dataset:{orbitItem:"ui-trend"}}),undefined);
});

if(engine)test("197 受控样式保留响应式原件、真实交互与样式校验",async t=>{
  const browser=await require("playwright")[engine].launch({executablePath:engine==="webkit"?process.env.WEBKIT_PATH:process.env.CHROMIUM_PATH});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:920,height:960},reducedMotion:"reduce"});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.route("**/*",r=>{
    const file=new URL(r.request().url()).pathname;
    if(file==="/")return r.fulfill({contentType:"text/html",body:'<!doctype html><main><div id="chart"></div><div id="table"></div><div id="pages"></div><div id="other"></div></main>'});
    return /^\/(original\/)?[\w-]+\.mjs$/.test(file)?
      r.fulfill({path:path.join(dir,"components",file),contentType:"text/javascript"}):r.abort();
  });
  await page.goto("http://appearance.invalid");
  await page.evaluate(async()=>{
    const {createLibrary}=await import("/original/runtime.mjs");
    const business=await import("/original/business.mjs"),fields=await import("/original/fields.mjs");
    const workflowPack=await import("/workflows.mjs");
    window.lib=createLibrary([{id:"ui-trend",group:"business"},{id:"ui-table",group:"business"},{id:"ui-detail",group:"business"},
      {id:"list-pagination",group:"fields"},{id:"ui-master-detail",group:"business",workflow:true}],{business,fields,workflowPack});
    window.events=[];
    const appearance={fontFamily:'Manrope, "PingFang SC", sans-serif',valueSize:26,spacing:8,radius:11,controlHeight:38,plotHeight:172};
    const props={appearance,mode:"dark",tokens:{accent:"#a296ff",muted:"#a1a2b1"},onEvent:(type,data)=>events.push([type,data])};
    window.trend=lib.mount("ui-trend",document.querySelector("#chart"),{...props,placement:"inline",showTitle:false,
      days:[{id:"d1",label:"01"},{id:"d2",label:"02"}],
      metrics:[{title:"次数",value:31,values:[10,21]},{title:"时长",value:0,values:[0,0]}]});
    window.grid=lib.embedBusiness("ui-table",document.querySelector("#table"),{...props,appearance:{...appearance,valueSize:16},
      mobileLabels:true,mobileLayout:"records",columns:[{key:"name",label:"名称",action:"open"},{key:"n",label:"次数"}],
      rows:[{id:"r1",name:"示例",n:0}]});
    window.pager=lib.mount("list-pagination",document.querySelector("#pages"),{...props,appearance:{...appearance,valueSize:14},total:200});
    window.css=(instance,selector,property)=>getComputedStyle(instance.root.querySelector(selector))[property];
  });
  assert.deepEqual(await page.evaluate(()=>[
    css(trend,".measures strong","fontSize"),css(trend,".measures strong","fontFamily").includes("Manrope"),
    css(trend,".measures button","borderRadius"),css(trend,".measures","gap"),css(trend,".plot","height"),
    css(trend,".trend","padding"),css(trend,".measures strong","color"),css(grid,"td","fontSize"),css(grid,"td","padding"),
    css(pager,"button","height"),css(pager,"button","borderRadius"),css(pager,"button","fontSize")
  ]),["26px",true,"11px","8px","172px","0px","rgb(162, 150, 255)","16px","8px","38px","11px","14px"]);
  assert.deepEqual(await page.evaluate(()=>{
    const before=trend.root.querySelector("button");
    const invalid=[{radius:-1},{valueSize:Infinity},{spacing:"6px"},{controlHeight:5},{plotHeight:9999},{css:"body{}"},
      {fontFamily:"serif; color:red"},{fontFamily:"url(https://invalid)"}];
    return invalid.map(appearance=>{
      try {trend.update({appearance});return false;}
      catch(e) {return e.message.includes("appearance")&&trend.root.querySelector("button")===before;}
    });
  }),Array(8).fill(true));
  await page.locator(".measures button").nth(1).click();
  await page.locator("td button").click();
  await page.locator("[data-page-step=next]").click();
  assert.deepEqual(await page.evaluate(()=>[events[0][1].value,events[1][1].id,events[2][1].page]),[1,"r1",2]);
  await page.setViewportSize({width:360,height:900});
  assert.deepEqual(await page.evaluate(()=>[document.documentElement.scrollWidth<=innerWidth,css(grid,"td","display"),
    css(trend,".plot","height"),css(pager,"[aria-current]","height")]),[true,"flex","172px","38px"]);
  const probe=await page.evaluate(inspectOriginals);
  assert.deepEqual(probe.map(x=>x.id).sort(),["list-pagination","ui-segment","ui-table","ui-trend"]);
  assert.deepEqual(probe.flatMap(x=>x.issues),[]);
  await page.evaluate(()=>{trend.root.append(document.createElement("style"));});
  assert.match((await page.evaluate(inspectOriginals)).flatMap(x=>x.issues).join(),/原件样式表/);
  assert.deepEqual(await page.evaluate(()=>{
    trend.update({appearance:null});
    const id=lib.identify;
    const result=[id(trend.element),id(grid.element),id(pager.element),trend.root.querySelector(".original-root").hasAttribute("data-appearance")];
    const host=document.querySelector("#other");
    const wf=lib.mount("ui-master-detail",host,{readOnly:true,rows:[{id:0,title:"示例"}]});
    result.push(id(wf.element));
    const next=lib.mount("list-pagination",host,{total:10});
    result.push(id(wf.element)===undefined,id(next.element));
    next.element.dataset.orbitItem="ui-trend";
    result.push(id(next.element));
    next.destroy();
    result.push(id(next.element)===undefined);
    return result;
  }),["ui-trend","ui-table","list-pagination",false,"ui-master-detail",true,"list-pagination","list-pagination",true]);
  assert.deepEqual(errors,[]);
});

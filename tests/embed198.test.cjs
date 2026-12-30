"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const path=require("node:path");
const dir=path.resolve(process.env.TEST_COMPOSER_DIR||__dirname+"/../saas-ui-composer");
const {catalog,entry}=require(path.join(dir,"scripts/library.js"));
const {inspectOriginals}=require(path.join(dir,"scripts/original-probe.js"));
const engine=process.env.ORBIT_BROWSER||(process.env.DELIVERY_BROWSER==="1"&&(process.env.ENGINE||"chromium"));
const ids=["ck-period","ui-search","ui-select","ui-filters","ui-ranking","ui-trend"];

async function fixture(t,markup) {
  const browser=await require("playwright")[engine].launch({executablePath:engine==="webkit"?process.env.WEBKIT_PATH:process.env.CHROMIUM_PATH});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:1120,height:810},reducedMotion:"reduce"});
  const errors=[];
  page.on("pageerror",err=>errors.push(err.message));
  t.after(()=>assert.deepEqual(errors,[]));
  await page.route("**/*",route=>{
    const file=new URL(route.request().url()).pathname;
    const contentType="text/javascript";
    if(file==="/") return route.fulfill({contentType:"text/html",body:'<!doctype html><meta charset="utf-8">'+markup});
    if(file==="/index.mjs") return route.fulfill({contentType,body:entry(catalog.filter(item=>ids.includes(item.id)))});
    return /^\/(original\/)?[\w-]+\.mjs$/.test(file)?
      route.fulfill({contentType,path:path.join(dir,"components",file)}):route.abort();
  });
  await page.goto("http://embed.invalid");
  await page.evaluate(async()=>{
    window.lib=await import("/index.mjs");
    window.events=[];
    window.get=id=>document.getElementById(id);
    window.css=(widget,selector,key)=>getComputedStyle(widget.root.querySelector(selector))[key];
    window.appearance={fontFamily:'Manrope, "PingFang SC", sans-serif',controlHeight:36,valueSize:14,radius:6,spacing:9};
    window.props={appearance,tokens:{ink:"#1a2449",control:"#f5f7fe",line:"#c5c6de"},onEvent:(type,data)=>events.push([type,data])};
  });
  return page;
}

if(engine)test("198 日期工具栏共用原范围、日历、快捷期和回执，支持更新、禁用和跨年窄栏",async t=>{
  const page=await fixture(t,`<style>main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,225px),1fr));gap:8px}</style>
    <main><div id="date"></div><div id="search"></div><div id="filters"></div><div id="choice"></div></main>`);
  await page.evaluate(()=>{
    window.period=lib.mount("ck-period",get("date"),{...props,density:"compact",label:"计费范围",
      min:"2027-12-28",max:"2028-02-29",value:["2028-01-31","2028-02-05"],presets:[7,14,80]});
    lib.mount("ui-search",get("search"),{...props,label:"资源编号"});
    lib.embedBusiness("ui-filters",get("filters"),{...props,select:{choices:["活动","归档"]}});
    lib.mount("ui-select",get("choice"),{...props,enhanced:true,choices:["项目","团队"]});
  });
  const trigger=page.locator(".ck-period-open"),dialog=page.locator(".ck-dialog");
  assert.match(await trigger.getAttribute("aria-label"),/计费范围.*01\/31.*02\/05/);
  assert.equal(await page.locator("#date button:visible").count(),1);
  const controls=page.locator("main :is(.ck-period-open,input[type=search],.order-filters>select,[data-shop=reset],.oe-trigger)");
  assert.deepEqual(await controls.evaluateAll(nodes=>nodes.map(node=>[node.offsetHeight,getComputedStyle(node).borderRadius])),
    Array(5).fill([36,"6px"]));
  assert.deepEqual(await page.evaluate(()=>[get("date").offsetHeight,css(period,".ck-period-open b","fontSize"),
    css(period,".ck-period-open","paddingLeft"),css(period,".ck-period-open","backgroundColor"),
    css(period,".ck-period-open","fontFamily").includes("Manrope")]),[36,"14px","9px","rgb(245, 247, 254)",true]);
  await trigger.press("Enter");
  assert.ok(await dialog.isVisible());
  assert.ok(await dialog.locator('[data-ck-last="80"]').isDisabled());
  assert.equal(await dialog.locator("[data-ck-day]:focus").innerText(),"31");
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowRight");
  assert.equal(await dialog.locator("[data-ck-day]:focus").innerText(),"1");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Escape");
  await page.locator(".ck-period-open:focus").waitFor();
  assert.deepEqual(await page.evaluate(()=>events),[]);
  await trigger.click();
  await dialog.locator('[data-ck-day="31"]').click();
  await dialog.locator('[aria-label="下个月"]').click();
  await dialog.locator('[data-ck-day="29"]').click();
  await dialog.locator("[data-ck-confirm]").click();
  assert.deepEqual(await page.evaluate(()=>events),[["change",{value:["2028-01-31","2028-02-29"],days:30}]]);
  await page.setViewportSize({width:320,height:640});
  await trigger.press("Enter");
  await dialog.locator('[data-ck-last="7"]').press("Enter");
  await page.locator(".ck-period-open:focus").waitFor();
  assert.equal(await dialog.isVisible(),false);
  assert.deepEqual(await page.evaluate(()=>events.slice(1)),[["change",{value:["2028-02-23","2028-02-29"],days:7}]]);
  assert.deepEqual(await page.evaluate(()=>{
    period.update({appearance:null,presets:[],value:["2027-12-30","2028-01-04"]});
    return [get("date").offsetHeight,period.root.querySelectorAll("[data-ck-last]").length];
  }),[38,0]);
  await page.evaluate(()=>get("date").style.width="158px");
  assert.match(await trigger.innerText(),/2027-12-30.*2028-01-04/);
  assert.ok(await trigger.evaluate(b=>b.scrollWidth<=b.clientWidth && b.scrollHeight<=b.clientHeight));
  await trigger.press("Enter");
  assert.ok(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth && d.getBoundingClientRect().right<=innerWidth));
  assert.deepEqual((await page.evaluate(inspectOriginals)).flatMap(item=>item.issues),[]);
  await page.evaluate(()=>period.update({readOnly:true}));
  assert.equal(await dialog.isVisible(),false);
  assert.ok(await trigger.isDisabled());
  await page.evaluate(()=>period.update({readOnly:false,disabled:true}));
  assert.ok(await trigger.isDisabled());
  await page.evaluate(()=>period.update({disabled:false,density:"normal",presets:[7]}));
  assert.ok(await page.locator(".kit-body>.ck-three [data-ck-last]").isVisible());
  assert.ok(await page.locator(".ck-stripe").isVisible());
  assert.equal(await page.evaluate(()=>events.length),2);
  await page.evaluate(()=>period.destroy());
  assert.equal(await trigger.count(),0);
});

if(engine)test("198 趋势与排行独立切换内嵌表面，保留排印、选择、原生样式隔离和完整性",async t=>{
  const page=await fixture(t,'<div id="ranking"></div><div id="native"></div><div id="chart"></div>');
  await page.evaluate(()=>{
    const basis={placement:"inline",title:"资源增量",metric:{field:"delta",label:"增量"},
      items:[{id:"01",sku:"网关",delta:125},{id:"02",sku:"存储",delta:45}]};
    window.rank=lib.mount("ui-ranking",get("ranking"),{...basis,onEvent:props.onEvent});
    window.shadowless=lib.embedBusiness("ui-ranking",get("native"),{...props,...basis});
    window.trend=lib.mount("ui-trend",get("chart"),{placement:"inline",controlled:true,selectedId:2,
      onEvent(type,{id}) { if(type==="select") trend.update({selectedId:id}); },
      days:[{id:1,label:"01"},{id:2,label:"02"}],metrics:[{title:"成本",values:[125,45],value:170}]});
    window.frame=widget=>["borderTopWidth","paddingLeft","backgroundColor","boxShadow"].map(key=>css(widget,".panel",key));
  });
  assert.deepEqual(await page.evaluate(()=>[frame(rank),frame(shadowless),frame(trend)]),
    Array(3).fill(["0px","0px","rgba(0, 0, 0, 0)","none"]));
  await page.locator(".points button[aria-current]").press("ArrowLeft");
  await page.keyboard.press("Enter");
  assert.equal(await page.locator(".points button[aria-current]:focus").getAttribute("data-value"),"1");
  assert.deepEqual(await page.evaluate(()=>[css(shadowless,".ranked button","paddingTop"),
    css(shadowless,".pvalue b","fontSize"),css(shadowless,".pvalue b","color"),
    css(shadowless,".pvalue b","fontFamily").includes("Manrope")]),["9px","14px","rgb(26, 36, 73)",true]);
  await page.locator("#native .ranked button").first().click();
  assert.deepEqual(await page.evaluate(()=>events),[["select",{action:"product",id:"01"}]]);
  await page.evaluate(()=>rank.update({placement:"standalone",showTitle:false,appearance}));
  assert.equal(await page.locator("#ranking .headline").count(),0);
  assert.deepEqual(await page.evaluate(()=>[css(rank,".panel","borderTopWidth"),css(rank,".panel","borderRadius"),
    css(shadowless,".panel","borderTopWidth")]),["1px","6px","0px"]);
  await assert.rejects(page.evaluate(()=>rank.update({appearance:{spacing:"0;display:none"}})),/appearance/);
  await page.locator("#ranking .ranked button").last().press("Enter");
  assert.equal(await page.evaluate(()=>events.at(-1)[1].id),"02");
  await page.setViewportSize({width:360,height:840});
  assert.deepEqual((await page.evaluate(inspectOriginals)).flatMap(item=>item.issues),[]);
  await page.evaluate(()=>rank.root.append(document.createElement("style")));
  assert.match((await page.evaluate(inspectOriginals)).flatMap(item=>item.issues).join(),/原件样式表/);
});

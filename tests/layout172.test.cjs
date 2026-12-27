"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const audit = require("../saas-ui-composer/scripts/geometry-audit.js");

const wide = {container:".charts", minWidth:1500};
const bands = {
  cards:{...wide,selectors:[".first","#channel >>> .panel.split"],surface:true},
  titles:{...wide,selectors:[".first h2","#channel >>> h2"],edges:["baseline"]},
  values:{...wide,selectors:[".first strong","#channel >>> strong"],edges:["baseline"]},
  actions:{...wide,selectors:[".first button","#channel >>> button"],edges:["centerY"]}
};
test("对齐声明拒绝重复、无效目标、倒置断点、放宽容差",()=>{
  assert.deepEqual(audit.validateBands(bands),[]);
  for(const patch of [{minWidth:1500,maxWidth:1480},{edges:["middle"]},{selectors:["a","a"]},
    {selectors:["a","x >>> "]},{selectors:["a"]},{tolerance:2},{tolerance:-1}]){
    assert.ok(audit.validateBands({pair:{...bands.cards,...patch}}).length);
  }
});
test("离线复审从坐标核对 1px 容差，断点外和未测分列",()=>{
  const spec = {cards:bands.cards};
  const sample = {bands:{cards:{top:1}},layoutIssues:[],bandChecks:{cards:{...bands.cards,width:1500,status:"passed",points:{top:[20,21]}}}};
  assert.deepEqual(audit.reviewBands(spec,sample),[]);
  assert.ok(audit.reviewBands(spec,null).length);
  for(const patch of [{status:"skipped"},{width:1499},{selectors:["a","b"]},{surface:false},
    {points:{top:[20]}},{points:{top:[20,21.01]}},{status:"untested"}]){
    assert.ok(audit.reviewBands(spec,{...sample,bandChecks:{cards:{...sample.bandChecks.cards,...patch}}}).length);
  }
  assert.deepEqual(audit.reviewBands(spec,{...sample,bands:{},bandChecks:{cards:{...bands.cards,width:1499,status:"skipped"}}}),[]);
});

if(process.env.DELIVERY_BROWSER==="1") test("实测 Shadow DOM 的卡面、标题、读数与行动区，验证历史错位不会漏检",async t=>{
  const browser=await require("playwright")[process.env.ENGINE||"chromium"].launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:1790,height:1040},reducedMotion:"reduce"});
  await page.route("**/*",r=>r.abort());
  const css=fs.readFileSync(path.resolve(__dirname,"../demo/business-surface.css"),"utf8");
  await page.setContent('<!doctype html><style>main{box-sizing:content-box;display:grid;grid-template-columns:1fr 1fr;gap:18px; padding:0 30px} .first{margin:0;background:white;padding:20px 22px} h2{margin:0;font-size:16px;line-height:24px} .headline{min-height:32px;display:flex;align-items:center} button{display:block}</style><main class="charts"><section class="first"></section><div id="channel"></div></main>');
  await page.evaluate(css=>{
    const content='<div class="headline"><h2>左侧标题</h2></div><strong>38,215</strong><button>筛选</button>';
    document.querySelector(".first").innerHTML=content;
    const host=document.createElement("div");
    document.querySelector("#channel").append(host);
    const shadow=host.attachShadow({mode:"open"});
    shadow.innerHTML='<style>.split{margin-top:18px;background:white}.headline{display:flex;align-items:center;margin-top:6px}button{display:block}'+css+
      '#scene[data-kind]{font:inherit;--business-pad-block:20px;--business-pad-inline:22px}</style><div id="scene" data-kind="ui-donut"><div class="ui-frame"><section class="panel split">'+content+'</section></div></div>';
    window.root=shadow;
  },css);
  for (const width of [1499,1500,1501]) {
    await page.evaluate(w=>document.querySelector("main").style.width=w+"px",width);
    const sample = await page.evaluate(audit,{bands});
    assert.deepEqual(audit.reviewBands(bands,sample),[]);
    assert.equal(sample.bandChecks.cards.width,width);
    assert.equal(sample.bandChecks.cards.status,width<1500?"skipped":"passed");
    assert.equal(await page.evaluate(()=>root.querySelector("strong").childNodes.length),1);
    assert.ok(!JSON.stringify(sample.bandChecks).includes("38,215"));
  }
  const failure = async (part,prop,value,key) => {
    await page.evaluate(([part,prop,value])=>root.querySelector(part).style.setProperty(prop,value),[part,prop,value]);
    const sample=await page.evaluate(audit,{bands});
    assert.ok(audit.reviewBands(bands,sample).length);
    assert.equal(sample.bandChecks[key].status,"failed");
    await page.evaluate(([part,prop])=>root.querySelector(part).style.removeProperty(prop),[part,prop]);
    return sample;
  };
  const shifted=await failure(".split","margin-top","18px","cards");
  assert.equal(shifted.bands.cards.top,18);
  await failure("h2","transform","translateY(4px)","titles");
  await failure("strong","font-size","24px","values");
  await failure("button","transform","translateY(5px)","actions");
  for(const target of ["#channel","#channel >>> .missing","#channel >>> .panel >>> .hidden"]){
    const result=await page.evaluate(audit,{bands:{x:{selectors:[".first",target],surface:true}}});
    assert.equal(result.bandChecks.x.status,"untested");
    assert.ok(result.layoutIssues.length);
  }
});

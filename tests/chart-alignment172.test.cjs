"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const path=require("node:path");
const lib=require("../saas-ui-composer/scripts/library");
const audit=require("../saas-ui-composer/scripts/geometry-audit");
if(process.env.DELIVERY_BROWSER==="1") test("双期趋势原件 · 四项指标、末日期与邻接渠道卡实际基线",async t=>{
  const browser=await require("playwright")[process.env.ENGINE||"chromium"].launch();
  t.after(()=>browser.close());
  const p=await browser.newPage({viewport:{width:2500,height:1000},reducedMotion:"reduce"});
  await p.route("**/*",r=>{
    const file=new URL(r.request().url()).pathname;
    if(file==="/")return r.fulfill({contentType:"text/html",body:'<!DOCTYPE html><style>body{display:flex;align-items:flex-start;gap:18px}#a{width:762px}#b{width:390px}</style><div id="a"></div><div id="b"></div>'});
    if(file==="/entry.mjs")return r.fulfill({contentType:"text/javascript",body:lib.entry(lib.catalog.filter(x=>["ui-trend","ui-donut"].includes(x.id)))});
    if(/^\/(panel-layout|original\/[a-z-]+)\.mjs$/.test(file))return r.fulfill({contentType:"text/javascript",path:path.join(__dirname,"../saas-ui-composer/components",file)});
    return r.abort();
  });
  await p.goto("http://trend.invalid/");
  await p.evaluate(async()=>{
    const {mount}=await import("/entry.mjs");
    const days=Array.from({length:30},(_,i)=>({id:String(i),label:"12/"+String(i+1).padStart(2,"0")}));
    const values=days.map((d,i)=>1000+i);
    const metrics=["销售额","销售件数 · 件","销售订单 · 笔","生产入库 · 件"].map((title,i)=>({
      title,value:i?"4,285":"¥2,616,455",values,previous:values,delta:55.8
    }));
    mount("ui-trend",document.querySelector("#a"),{days,metrics,showTitle:true,title:"产销趋势"});
    mount("ui-donut",document.querySelector("#b"),{items:[{id:"a",value:123,label:"门店"}],showTitle:true,title:"渠道销售构成"});
    await document.fonts.ready;
  });
  for(const width of [320,390,520,521,699,700,762,916,1450]){
    const result=await p.evaluate(w=>{
      const a=document.querySelector("#a");
      a.style.width=w+"px";
      const root=a.shadowRoot||a.querySelector("[data-orbit-item]").shadowRoot;
      const v=Array.from(root.querySelectorAll(".measures button")).map(b=>b.getBoundingClientRect().top);
      const days=[...root.querySelectorAll(".datelines span")],last=days.at(-1),range=document.createRange();
      range.selectNodeContents(last);
      const chart=root.querySelector(".panel").getBoundingClientRect();
      return {rows:new Set(v).size,count:v.length,lines:range.getClientRects().length,
        overflow:last.getBoundingClientRect().right-chart.right};
    },width);
    assert.equal(result.count,4);
    assert.equal(result.rows,width<=520?4:width<700?2:1,String(width));
    assert.equal(result.lines,1);assert(result.overflow<=1);
    const bands={head:{selectors:["#a >>> h2","#b >>> h2"],edges:["baseline"]}};
    if(width>=700) for(const [key,selector] of [["labels","span"],["values","strong"]]){
      bands[key]={selectors:[1,2,3,4].map(i=>"#a >>> .measures button:nth-child("+i+") > "+selector),edges:["baseline"]};
    }
    const m=await p.evaluate(audit,{bands});
    assert.deepEqual(m.layoutIssues,[],String(width)+" "+m.layoutIssues.join(" / "));
  }
  await p.evaluate(()=>{
    document.body.style.cssText="display:grid;grid-template-columns:1450px 680px;align-items:stretch;--business-fill-height:100%;--business-donut-layout:flex";
    document.querySelector("#b").style.width="680px";
  });
  const pair=await p.evaluate(audit,{bands:{faces:{selectors:["#a >>> .panel","#b >>> .panel"],surface:true,edges:["top","bottom"]}}});
  assert.deepEqual(pair.layoutIssues,[]);
  const ring=await p.locator("#b .donut").boundingBox(),legend=await p.locator("#b .by-channel").boundingBox();
  assert(legend.y>=ring.y+ring.height-1);
});

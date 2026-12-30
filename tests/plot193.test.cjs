"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), vm = require("node:vm");
const file = require.resolve("../saas-ui-composer/scripts/plot");
const plot = require(file);
const source = fs.readFileSync(file,"utf8");
const options = {
  label:"每日读数", names:["本期","上期"], labels:["一","二","三","四","五"],
  values:[0,3,null,4,5], compare:[1,2,3,4,5]
};

test("plot is standalone in a classic script, and reusable from Node", () => {
  const page = vm.createContext({});
  vm.runInContext(source,page);
  const kit = page.OrbitPlot;
  vm.runInContext(source,page);
  assert.equal(page.OrbitPlot,kit);
  assert.equal(kit.spark(options.values),plot.spark(options.values));
  const a = kit.svg(options), b = kit.svg(options);
  const id = s => s.match(/linearGradient id="([^"]+)"/)[1];
  assert.notEqual(id(a),id(b));
  assert.ok(a.includes("url(#"+id(a)+")"));
  for (const key of ["--chart-stroke","--chart-dash","--accent","--chart-2-ink","--expr-numeric","--chart-area-opacity"]) assert.ok(a.includes(key));
  assert.ok(a.indexOf("<text") < a.indexOf("data-o-chart"));
  assert.doesNotMatch(a,/<(?:script|button|div|foreignObject)\b/);
});

test("paired observations share a scale, zero is real and each gap closes its own fill", () => {
  const svg = plot.svg(options);
  const [area,previous,current] = Array.from(svg.matchAll(/<path d="([^"]+)"/g),m=>m[1]);
  assert.match(area,/^M[^Z]+ZM[^Z]+Z$/);
  assert.match(current,/^M[\d.,]+L[\d.,]+M[\d.,]+L[\d.,]+$/);
  assert.equal(current.split("L").at(-1),previous.split("L").at(-1));
  assert.doesNotMatch(previous.slice(1),/M/);
  assert.throws(()=>plot.svg({...options,compare:[2]}),/等长/);
  assert.throws(()=>plot.svg({...options,labels:[]}),/等长/);
  assert.doesNotMatch(plot.svg({...options,compare:options.values.map(()=>null),area:false}),/linearGradient|上期|data-o-series="2"/);
  assert.doesNotMatch(plot.svg({values:[-3,3]}),/linearGradient/);
});

test("sparklines respect original positions, isolated samples and empty states", () => {
  const s = plot.spark([0,1,2,null,1],{width:88,height:28,label:"变化",curve:"monotone"});
  assert.match(s,/d="M4,24C[^"]+44,4"/);
  assert.match(s,/<circle cx="84" cy="14"/);
  assert.doesNotMatch(s,/<text|<line\b/);
  assert.match(plot.svg({values:[null,0,null]}),/<circle /);
  assert.match(plot.svg({values:[null,false,"",NaN,Infinity]}),/暂无数据/);
  assert.doesNotMatch(plot.svg({values:[]}),/<path|<circle|data-o-chart/);
  for (const values of [[0,0],[.02,.08],[-1,1],[Number.MIN_VALUE],[Number.MAX_VALUE,-Number.MAX_VALUE]]) {
    assert.doesNotMatch(plot.svg({values})+plot.spark(values),/NaN|Infinity/);
  }
});

test("dense axis labels thin out without dropping endpoint values or interpreting HTML", () => {
  const labels = Array.from({length:60},(_,i)=>"W"+(i+1));
  const chart = width => plot.svg({width,labels,values:labels.map((_,i)=>i)});
  const mobile = chart(250);
  assert.match(mobile,/>W1</);
  assert.match(mobile,/>W60</);
  assert.ok(mobile.match(/>W/g).length < chart(960).match(/>W/g).length);
  assert.equal(mobile.match(/stroke="currentColor" stroke-width="var\(--chart-stroke/g).length,1);
  const bad = '"><img src=x>';
  const html = plot.svg({...options,label:bad,labels:options.labels.map(()=>bad),names:[bad,bad],format:()=>bad});
  assert.doesNotMatch(html,/<img/);
  assert.match(html,/&quot;&gt;&lt;img/);
});

if (process.env.DELIVERY_BROWSER==="1") test("offline chart keyboard, pointer, responsive redraw and lifecycle",async t=>{
  const engine = process.env.ENGINE || "chromium";
  const browser = await require("playwright")[engine].launch({executablePath:engine==="webkit" ? process.env.WEBKIT_PATH : process.env.CHROMIUM_PATH});
  t.after(()=>browser.close());
  const page = await browser.newPage({reducedMotion:"reduce"});
  const errors = [];
  page.on("pageerror",e=>errors.push(e.message));
  await page.setContent('<!doctype html><div id="target" style="width:660px;--chart-curve:monotone;--accent:#174545"></div>');
  await page.addScriptTag({path:file});
  await page.evaluate(o=>{
    window.rows = [];
    window.chart = OrbitPlot.mount(target,{...o,onSelect:d=>rows.push(d)});
  }, options);
  const root = page.getByRole("slider");
  await root.focus();
  await root.press("Enter");
  await root.press("ArrowRight");
  await root.press("ArrowRight");
  assert.match(await root.getAttribute("aria-valuetext"),/三，本期 —，上期 3/);
  await root.press("End");
  await root.press("Space");
  await root.press("Home");
  await root.press("Escape");
  assert.equal(await root.locator("div[aria-hidden]").isVisible(),false);
  assert.deepEqual(await page.evaluate(()=>rows),[
    {index:0,label:"一",value:0,compare:1},{index:4,label:"五",value:5,compare:5}
  ]);
  await root.hover({position:{x:654,y:88}});
  assert.equal(await root.locator("div[aria-hidden]").isVisible(),true);
  await root.click({position:{x:654,y:88}});
  assert.equal(await page.evaluate(()=>rows.at(-1).index),4);
  await page.evaluate(()=>{
    target.style.width="225px";
    chart.update({values:[5,6,7,8,9],labels:["2026年12月11日","二","三","四","2026年12月15日"]});
    target.style.width="250px";
  });
  await page.waitForFunction(()=>target.querySelector("svg").viewBox.baseVal.width===250);
  const current = root.locator('[data-o-series="1"] path');
  assert.match(await current.getAttribute("d"),/C/);
  assert.equal(await current.evaluate(el=>getComputedStyle(el).stroke),"rgb(23, 69, 69)");
  assert.equal(await root.evaluate(el=>el===document.activeElement),true);
  assert.equal(await root.evaluate(el=>{
    const svg = el.querySelector("svg").getBoundingClientRect();
    const rects = [...el.querySelectorAll("text")].map(t=>t.getBoundingClientRect());
    return rects.every((r,i)=>r.left>=svg.left && r.right<=svg.right && rects.slice(i+1).every(s=>
      r.left>=s.right || r.right<=s.left || r.bottom<=s.top || r.top>=s.bottom));
  }),true);
  await page.evaluate(()=>chart.update({values:[null,null,null,null,null],compare:null}));
  assert.equal(await root.count(),0);
  await page.evaluate(()=>chart.destroy());
  assert.equal(await page.locator("#target > *").count(),0);
  assert.deepEqual(errors,[]);
});

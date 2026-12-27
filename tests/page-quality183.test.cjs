"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
const fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const {measurePage,capturePage,reviewPages,diversity}=require("../saas-ui-composer/scripts/page-quality.js");

test("183 空抽样、无截图、无逐图评语不能验收",()=>{
  for(const p of [{},{expected:["page"],samples:[]},{expected:["page"],samples:[{id:"page",passed:true}]}])
    assert.equal(reviewPages(p).passed,false);
});

test("183 类型、流程、变体与业务覆盖分别去重，同源子件不能冒充完整流程",()=>{
  const a={route:"receive",region:"one",id:"ui-work-queue",mode:"mount",variant:"split"};
  const b={route:"review",region:"one",id:"ui-table",mode:"native",variant:"grouped"};
  const r=diversity([a,{...a,width:390},{...a,variant:"list"},b,{...b,theme:"dark"},
    {...b,id:"ui-trace",mode:"nested",variant:null},{...a,id:"custom",mode:"custom"},
    {...a,id:"ui-document",mode:"structure"},{...a,id:"ui-allocation",visible:false}]);
  assert.equal(r.components.types,3);
  assert.equal(r.components.positions,3);
  assert.deepEqual(r.workflows.ids,["ui-work-queue"]);
  assert.equal(r.workflows.positions,1);
  assert.equal(r.variants.types,3);
  assert.equal(r.business.types,3);
  assert.equal(r.byMode.mount,1);
  assert.equal(r.byMode.native,1);
});

test("183 实测开放阴影树内的选中边界、间距、遮挡、控件降级、留白与配色",{
  skip:process.env.DELIVERY_BROWSER!=="1"
},async t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"orbit-page-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const browser=await require("playwright")[process.env.ENGINE||"chromium"].launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:700,height:650}});
  await page.setContent(`<style>body{--primary:#5845dc;margin:20px}</style>
  <main><div id="host"></div></main><aside><button id="x">unrelated</button></aside>`);
  await page.evaluate(()=>{
    document.querySelector("#host").attachShadow({mode:"open"}).innerHTML=`
    <style>
    .row{display:flex;gap:10px}
    button{background:#eee;padding:8px 12px;border:0;border-radius:9px;font:14px/24px sans-serif}
    #choice{background:var(--primary);color:white}
    #popup{margin:8px 0;padding:8px;width:150px;border:1px solid #ddd}
    </style>
    <div class="row"><button id="choice" aria-pressed="true">Current</button>
    <button id="open" aria-expanded="true">Options</button><button id="next">Next</button></div>
    <div id="popup"><button>Apply</button></div>
    <section id="summary">Quarterly summary</section>
    <div id="field"><input name="due" type="date"><button aria-haspopup="dialog">Choose</button></div>`;
  });
  const spec={id:"demo",scope:"main",file:path.join(dir,"demo.png"),required:["#summary"],
    bands:[{selector:".row button",edge:"top",gap:{axis:"x",min:6,max:15,spread:1}}],
    selected:[{selector:"#choice",minX:8,minY:3}],actions:["#next"],
    popups:[{trigger:"#open",panel:"#popup",choice:"button"}],
    density:[{selector:"#summary",maxBlank:80,minFill:.2}],
    colors:[{selector:"#choice",property:"background-color",value:"--primary"}],
    controls:[{selector:"#field",enhanced:"[aria-haspopup=dialog]"}]};
  const a=await capturePage(page,spec);
  assert(a.passed,JSON.stringify(a.issues));
  const plan={expected:["demo"],samples:[a]};
  assert(reviewPages(plan).geometryPassed);
  assert(!reviewPages(plan).passed);
  plan.reviews=[{id:a.id,sha256:a.sha256,verdict:"pass",note:"选项位置、对齐和对比度已检查。"}];
  assert(reviewPages(plan).passed);
  assert(!reviewPages({...plan,expected:["demo","missing"]}).passed);
  assert(!reviewPages({...plan,samples:[a,a]}).passed);
  assert(!reviewPages({...plan,reviews:[{...plan.reviews[0],sha256:"old"}]}).passed);
  fs.appendFileSync(a.file,"stale");
  assert(!reviewPages(plan).passed);
  const inspect=extra=>page.evaluate(measurePage,{...spec,...extra});
  assert(!(await inspect({required:["#x"]})).passed);
  assert(!(await inspect({scope:".absent"})).passed);
  await page.evaluate(()=>{
    const root=document.querySelector("#host").shadowRoot;
    root.querySelector("#choice").style.cssText="padding:0;background:blue";
    root.querySelector("#next").style.cssText="transform:translate(14px,12px)";
    root.querySelector("#summary").style.height="280px";
    root.querySelector("#popup").style.cssText="position:absolute;left:650px;top:620px";
    root.querySelector("#field button").remove();
    const mask=document.createElement("div");
    mask.style.cssText="position:fixed;inset:0;background:white;z-index:2";
    document.body.append(mask);
  });
  const bad=await inspect({});
  for(const code of ["alignment","spacing","selected","unreachable","popup","density","color","native"])
    assert(bad.issues.some(x=>x.code===code),JSON.stringify([code,bad.issues]));
  const fallback=await inspect({controls:[{selector:"#field",enhanced:"button",allowNative:"已核验旧引擎兼容"}]});
  assert(!fallback.issues.some(x=>x.code==="native"));
  assert.equal(fallback.fallbacks.length,1);
});

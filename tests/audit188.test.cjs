"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
const fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const audit=require("../saas-ui-composer/scripts/delivery-audit");
const custom=require("../saas-ui-composer/scripts/custom-review");
const front=require("../saas-ui-composer/scripts/foreground-review");
const diagnostics=require("../saas-ui-composer/scripts/audit-diagnostics");
const semantic=require("../saas-ui-composer/scripts/semantic-audit");
const browser={skip:!process.env.ORBIT_BROWSER&&process.env.DELIVERY_BROWSER!=="1"};
const fixture=async t=>{
  const b=await require("playwright")[process.env.ORBIT_BROWSER||"chromium"].launch({executablePath:process.env[(process.env.ORBIT_BROWSER||"chromium").toUpperCase()+"_PATH"]});
  t.after(()=>b.close());
  const p=await b.newPage({viewport:{width:960,height:820}});
  p.setDefaultTimeout(2500);
  await p.route("**/*",r=>{
    const name=new URL(r.request().url()).pathname.slice(1);
    if(!name)return r.fulfill({contentType:"text/html",body:'<!doctype html><meta charset="utf-8"><main></main>'});
    if(!/^(original\/)?[a-z-]+\.mjs$/.test(name))return r.abort();
    return r.fulfill({contentType:"text/javascript",path:path.join(__dirname,"../saas-ui-composer/components",name)});
  });
  await p.goto("http://audit.test/");
  return p;
};
const plan=()=>({routes:["items"],widths:[960],pages:[{
  id:"items",task:"复核读数",states:["ready"],regions:[{key:"qty",id:"ui-field"}]
}]});
const scene=()=>({
  route:"items",state:"ready",region:"panel",width:960,selector:"#panel",rows:"article",rowKey:"data-key",
  title:"h2",reference:"header h2",rowRole:"record",
  groups:{selector:"section",key:"data-group",byRow:{A1:"red",A2:"blue",A3:"blue"}},
  records:{A1:{n:2,gross:18},A2:{n:0,gross:9},A3:{n:3,gross:6}},
  fields:[
    {key:"item",selector:"span",expectedByKey:{A1:"a",A2:"b",A3:"c"}},
    {key:"batch",selector:"h3",scope:"group",expectedByKey:{red:"甲",blue:"乙"}},
    {key:"subtotal",selector:"output",scope:"group",derived:{field:"n",op:"sum",suffix:" 件"}},
    {key:"total",selector:"b",scope:"region",derived:{field:"n",op:"sum",suffix:" 件"}},
    {key:"owner",selector:"header em",scope:"page",expected:"二组"},
    {key:"balance",selector:"strong",scope:"linked",link:{selector:"aside",key:"data-ref",value:"A1",selected:"[aria-selected=true]"},
      derived:{op:"subtract",field:"gross",other:"n"}}
  ]
});
const markup=`<!doctype html><style>body{font:14px/20px sans-serif}h2{font:600 20px/26px sans-serif}
#panel{background:#162231;color:white;padding:10px}#panel h2{letter-spacing:.5px}article{display:flex;gap:12px}</style>
<header><h2>汇总</h2><em>二组</em></header>
<main id="panel"><h2>项目</h2>
<section data-group="red"><h3>甲</h3><article data-key="A1" aria-selected="true"><span>a</span><button data-action="open">查看</button></article><output>2 件</output></section>
<section data-group="blue"><h3>乙</h3><article data-key="A2"><span>b</span><button tabindex="-1" data-action="open">查看</button></article>
<article data-key="A3"><span>c</span><button tabindex="-1" data-action="open">查看</button></article><output>3 件</output></section>
<b>5 件</b></main><aside data-ref="A1"><strong>16</strong></aside>`;

test("188 依照独立样本复算，拒绝组键、来源、对象与复算结果缺失",()=>{
  const s=scene();
  assert.deepEqual(custom.validateScene(s),[]);
  assert.equal(semantic.compile(s).fields.at(-1).expected,"16");
  for(const change of [
    s=>delete s.groups.byRow.A2,s=>delete s.fields[1].expectedByKey.blue,s=>delete s.records.A2.n,
    s=>s.fields[3].expected="5 件",s=>s.fields.at(-1).link.value="A9",s=>s.fields[4].scope="unrestricted",
    s=>s.fields[3].derived.op="evaluate",s=>s.fields[0].expectedByKey.A1="",
    s=>s.fields[3].derived.field="missing",s=>s.records.A2.n="0"
  ]){
    const copy=scene();change(copy);
    assert(custom.validateScene(copy).length,String(change));
  }
  const p={...plan(),customScenes:[s]};
  p.pages[0].regions=[{key:s.region,status:"project",selector:s.selector}];
  p.pages[0].automatic=[{key:s.region,bindings:{owner:"归属",item:"对象",subtotal:"小计",total:"合计",record:"编号"}}];
  assert.deepEqual(custom.validatePlan(p),[]);
  s.fields.splice(4,1);
  assert.match(custom.validatePlan(p).join(),/缺少定制字段断言 owner/);
});

test("188 预检失败继续独立阶段，区分未测、待复核、工具异常与根因",async()=>{
  const p=plan();
  assert.equal(audit.preflight(p).status,"PASS");
  const missing=audit.audit(p,[]);
  assert.equal(missing.status,"UNVERIFIED");
  assert(missing.diagnostics.unexecuted.includes("delivery/items"));
  p.pages[0].task="";
  const report=audit.audit(p,[]);
  assert.equal(report.status,"FAIL");
  assert(report.diagnostics.stages.some(x=>x.name==="quality"&&x.executed));
  const run=diagnostics.create();
  run.add("design",["未签读图意见"],{status:"REVIEW"});
  assert.equal(run.finish({ok:true}).status,"REVIEW");
  run.add("custom",["x · 390px · ready · 字段不符","x · 960px · ready · 字段不符"]);
  assert.equal(run.finish({ok:true}).diagnostics.causes.at(-1).count,2);
  let calls=0;
  const failed=await audit.capture({evaluate(){calls++;throw Error("offline")},viewportSize(){return {width:960,height:820}}},
    {plan:p,route:"items",state:"ready"});
  assert(calls>1);
  assert.equal(audit.audit(p,[failed]).status,"TOOL_ERROR");
  assert.equal(audit.audit(p,[failed]).ok,false);
});

test("188 实测同源增强控件、隔离字段和日期区间，拒绝失去来源的复制品",browser,async t=>{
  const p=await fixture(t);
  await p.evaluate(async()=>{
    const {embedBusiness,mount}=await import("/index.mjs");
    const add=(name,id,props,draw=embedBusiness)=>{
      const box=document.createElement("div");box.dataset.region=name;document.querySelector("main").append(box);
      draw(id,box,{name,enhanced:true,...props});
    };
    add("qty","ui-field",{type:"quantity"});
    add("time","ui-field",{type:"date-range",endName:"end"});
    add("choice","ui-select",{choices:["甲","乙"],searchable:true});
    add("money","ui-field",{type:"money"},mount);
  });
  const scan=await p.evaluate(audit.discover);
  assert.deepEqual([...scan.issues,...scan.manual,...scan.inventory],[]);
  const visual=await p.evaluate(audit.collectVisual);
  assert.deepEqual(visual.issues,[]);
  assert.deepEqual(visual.positions.map(x=>x.mode).sort(),["mount","native","native","native"]);
  const s={route:"items",state:"ready",width:960,layer:"page",selector:"main",
    targets:visual.positions.map(({region,id})=>({region,id,selector:'[data-region="'+region+'"]'}))};
  assert.deepEqual((await front.captureForeground(p,s)).issues,[]);
  await p.locator(".oe-trigger").click();
  assert.equal((await p.evaluate(audit.discover)).manual.some(x=>x.kind==="search"),false);
  await p.keyboard.press("Escape");
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"audit-188-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const row={route:"items",state:"ready",issues:[],screenshot:path.join(dir,"base.png")};
  const spec={key:"time",selector:".oe-clock",states:["idle","expanded"],panel:".oe-pop"};
  const page={id:"items",states:["ready"],regions:[{key:"time",id:"ui-field"}],interactions:[spec]};
  await audit.replay(p,{row,plan:{pages:[page]},expand:l=>l.click()});
  assert.equal(row.interactions.at(-1).returned,true,row.issues.join());
  await p.evaluate(()=>{
    const n=document.querySelector("[data-orbit-native]");
    n.replaceWith(n.cloneNode(true));
    document.querySelector("main").insertAdjacentHTML("beforeend",'<div data-orbit-item="ui-select"><select><option>y</option></select></div>');
  });
  const bad=await p.evaluate(audit.discover);
  assert(bad.issues.length>=2);
  assert(bad.manual.some(x=>x.kind==="select"));
  assert((await p.evaluate(audit.collectVisual)).positions.some(x=>x.mode==="unknown"));
  assert((await front.captureForeground(p,s)).issues.length);
});

test("188 静态回执允许指针穿透，遮挡、隐藏、错对象和不可点击动作失败",browser,async t=>{
  const p=await fixture(t);
  const s={route:"items",state:"done",width:960,layer:"page",selector:"main",
    object:{selector:"h1",attr:"data-key",value:"A"},
    actions:[{key:"save",selector:"button",attr:"data-action"}],
    targets:[{id:"ui-feedback",region:"notice",selector:"#notice"}],
    receipt:{selector:"#notice",value:"done",attr:"data-result",action:"save",objectAttr:"data-key"}};
  await p.evaluate(async()=>{
    const {embedBusiness}=await import("/index.mjs");
    document.querySelector("main").innerHTML='<h1 data-key="A">记录</h1><button data-action="save">确认</button>'+
      '<div id="notice" data-region="notice" data-result="done" data-action="save" data-key="A"></div>'+
      '<div role="status" style="position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden">读屏播报</div>';
    embedBusiness("ui-feedback",document.querySelector("#notice"),{inline:true,text:"已确认",duration:0});
    document.querySelector("#notice").style.pointerEvents="none";
  });
  assert.deepEqual((await p.evaluate(audit.discover)).manual,[]);
  const sample=await front.captureForeground(p,s);
  assert.deepEqual(sample.issues,[]);
  assert.equal(await p.locator("#notice").evaluate(n=>n.style.pointerEvents),"none");
  for(const [selector,style] of [["button","pointer-events:none"],["#notice","opacity:0"],["#notice","clip-path:inset(50%)"]]){
    const old=await p.locator(selector).evaluate((n,v)=>{const s=n.style.cssText;n.style.cssText=v;return s},style);
    assert((await front.captureForeground(p,s)).issues.length,selector+style);
    await p.locator(selector).evaluate((n,v)=>n.style.cssText=v,old);
  }
  await p.locator("#notice").evaluate(n=>n.dataset.key="B");
  assert((await front.captureForeground(p,s)).issues.length);
  await p.locator("#notice").evaluate(n=>{
    n.dataset.key="A";
    const cover=document.createElement("div");
    cover.style.cssText="position:absolute;inset:0;background:white;z-index:99";
    document.body.append(cover);
  });
  assert((await front.captureForeground(p,s)).issues.length);
});

test("188 跨行、组、区、页与联动逐层验算，错组、旧结果、伪复用和低对比均拒绝",browser,async t=>{
  const p=await fixture(t),s=scene();
  await p.setContent(markup);
  const good=await custom.capture(p,s);
  assert.deepEqual(good.issues,[]);
  assert(!JSON.stringify(good).includes("A1"));
  for(const mutate of [
    ()=>document.querySelectorAll("section")[1].append(document.querySelector("article")),
    ()=>document.querySelector("output").remove(),
    ()=>document.querySelector("b").textContent="9 件",
    ()=>document.querySelector("aside").dataset.ref="A3",
    ()=>document.querySelector("strong").textContent="17",
    ()=>document.querySelector("main h2").style.color="#182435",
    ()=>document.querySelector("header em").remove()
  ]){
    await p.setContent(markup);await p.evaluate(mutate);
    assert((await custom.capture(p,s)).issues.length,String(mutate));
  }
  await p.setContent(markup);
  const changed=scene();changed.records.A3.n=2;
  assert(!custom.review([changed],[good]).ok);
  assert((await custom.capture(p,changed)).issues.length);
  const dup=scene();dup.fields.push({...dup.fields[0],key:"duplicate"});
  assert((await custom.capture(p,dup)).issues.length);
  s.reference="header h1";
  await p.setContent(markup.replace("<h2>汇总</h2>","<h1>汇总</h1>"));
  assert.deepEqual((await custom.capture(p,s)).issues,[]);
  await p.locator("h1").evaluate(n=>n.style.fontSize="12px");
  assert((await custom.capture(p,s)).issues.length);
});

test("188 复合控件以真实 Tab 和方向键逐对象复核，单纯声明或丢失导航失败",browser,async t=>{
  const p=await fixture(t),s=scene();
  await p.setContent(markup);
  s.actions=[{key:"open",selector:"button",keyboard:{entry:'button:not([tabindex="-1"])',paths:{A1:[],A2:["ArrowDown"],A3:["ArrowDown","ArrowDown"]}}}];
  assert((await custom.capture(p,s)).issues.length);
  await p.evaluate(()=>{
    document.onkeydown=e=>{
      if(!["ArrowUp","ArrowDown"].includes(e.key))return;
      const rows=[...document.querySelectorAll("button")];
      const next=rows[rows.indexOf(e.target)+(e.key==="ArrowDown"?1:-1)];
      if(next){e.target.tabIndex=-1;next.tabIndex=0;next.focus()}
    };
  });
  assert.deepEqual((await custom.capture(p,s)).issues,[]);
  delete s.actions[0].keyboard.paths.A3;
  assert(custom.validateScene(s).length);
});

// Minimal single-route, single-viewport integration fixture. The same plan is
// replayed with pending, simulated positive and missing evidence.
function editorPlan(){
  const {compose}=require("../saas-ui-composer/scripts/compose");
  const brief={selectionMode:"business",intent:"lookup",access:"write",role:"值班员",entity:"任务",
    goal:"核对当前任务并编辑备注",evidence:{surface:"form",form:[{key:"memo",label:"备注",type:"text"}]}};
  const design=compose(brief).design,automatic=JSON.parse(JSON.stringify(design.library.automatic));
  const [{id,key}]=automatic;
  const context={route:"items",state:"ready",width:960};
  return {
    reviewVersion:"1.8.8",contentReview:true,businessReview:true,pageReview:true,visualReview:true,layoutReview:true,
    routes:["items"],widths:[960],pages:[{id:"items",task:brief.goal,brief,automatic,states:["ready"],
      regions:[{key,id}],decisions:{},review:{main:"#editor",action:"input",decision:"edit",
        naturalReason:"单独编辑区由字段内容决定高度"},
      interactions:[{key,selector:"input",states:["idle","focus"]}]
    }],
    review184:{
      scenes:[{...context,layer:"page",selector:"main",object:{selector:"h2",attr:"data-id",value:"A1"},
        targets:[{region:key,id,selector:"#editor"}]}],
      environments:[{key:"normal",width:420,sample:"A1",semantics:["input"]}]
    },
    requiredScenes:[{...context,spec:{items:[{key:"target",kind:"field",selector:"h2",expected:"A1"}]}}]
  };
}
test("188 新计划完整门槛不能通过删除标志、场景或前景绕过",()=>{
  const source=editorPlan();
  assert.deepEqual(audit.preflight(source).issues,[]);
  for(const key of ["review184","requiredScenes","businessReview","contentReview","pageReview","visualReview","layoutReview"]){
    const broken=structuredClone(source);delete broken[key];
    assert(!audit.preflight(broken).ok,key);
  }
});
test("188 最小交付实测，待评不遮蔽已通过阶段，预检失败仍复核任务和前景",browser,async t=>{
  const page=await fixture(t),plan=editorPlan();
  const gate=require("../saas-ui-composer/scripts/selection-gate");
  const {capturePage}=require("../saas-ui-composer/scripts/page-quality");
  const base=fs.mkdtempSync(path.join(os.tmpdir(),"audit-188-final-"));
  t.after(()=>fs.rmSync(base,{recursive:true,force:true}));
  const records=gate.prepare(plan.pages,[],plan);
  const [job]=gate.jobs(records);
  await page.evaluate(async job=>{
    document.querySelector("main").innerHTML='<h2 data-id="A1">A1</h2><div id="editor" style="width:420px"></div>';
    const host=document.querySelector("#editor");
    host.dataset.region=job.key;host.dataset.trialSample=job.environment.sample;
    const {mount}=await import("/index.mjs");
    mount(job.id,host,{...job.props,name:"memo",label:"备注",enhanced:true});
  },job);
  const script="probe.cjs";
  fs.copyFileSync(__filename,path.join(base,script));
  const trial=await gate.captureTrial({base,script,job,locator:page.locator("#editor"),exercise:async host=>{
    const input=host.locator("input");await input.fill("完成核对");
    return [{key:"input",name:"输入后确认同一任务备注",pass:await input.inputValue()==="完成核对"}];
  }});
  plan.selectionEvidence={records,trials:[trial]};
  await page.locator("input").blur();
  const sample=await capturePage(page,{id:"ready",scope:"main",file:path.join(base,"quality.png")});
  plan.pageEvidence={expected:["ready"],samples:[sample],reviews:[]};
  const row=await audit.capture(page,{plan,route:"items",state:"ready",screenshot:path.join(base,"final.png")});
  await audit.replay(page,{row,plan});
  const pending=audit.audit(plan,[row],{base});
  assert.equal(pending.status,"REVIEW",pending.issues.join(" / "));
  assert(!pending.ok&&pending.selection.foreground.ok&&pending.tasks.ok);
  // This is a unit-test fixture only. Production reviews come from a reader.
  plan.pageEvidence.reviews=[{id:"ready",sha256:sample.sha256,verdict:"pass",note:"测试夹具的通过记录"}];
  const result=audit.audit(plan,[row],{base});
  assert.equal(result.status,"PASS",result.issues.join(" / "));
  assert(result.ok);
  delete plan.pages[0].task;
  const broken=audit.audit(plan,[row],{base});
  assert.equal(broken.status,"FAIL");
  assert(broken.selection.foreground.ok&&broken.tasks.ok&&broken.selection.pageQuality.passed);
});

test("188 真实行内回执无需虚构标题，普通区域和错误文案不可冒用",browser,async t=>{
  const page=await fixture(t);
  await page.setContent('<!doctype html><main><div id="notice" role="status" style="pointer-events:none">已确认</div></main>');
  const spec={route:"items",state:"ready",width:960,selector:"#notice",region:"notice",kind:"receipt",
    fields:[{key:"result",selector:":scope",scope:"region",expected:"已确认"}]};
  const good=await custom.capture(page,spec);
  assert(custom.review([spec],[good]).ok,good.issues.join());
  await page.locator("#notice").evaluate(n=>n.removeAttribute("role"));
  assert((await custom.capture(page,spec)).issues.length);
  await page.locator("#notice").evaluate(n=>{n.setAttribute("role","status");n.textContent="未提交"});
  assert((await custom.capture(page,spec)).issues.length);
});

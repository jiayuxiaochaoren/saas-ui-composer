"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const q=require("../saas-ui-composer/scripts/quality-review");
const gate=require("../saas-ui-composer/scripts/delivery-audit");
const env={engine:"chromium",theme:"slate",dataset:"seed",role:"buyer",permissions:["read"]};
const scene={route:"work",state:"list",width:390,height:720};
const amount={kind:"field",key:"document.amount",record:"D1",status:"passed",value:"¥32"};
const row=(...checks)=>({...scene,task:{width:390,height:720,checks},visual:{positions:[],originals:[]}});
const planFixture=()=>({
  routes:["work"],widths:[390],pilots:["work"],pages:[{id:"work",task:"核对金额",states:["list"],
    regions:[{key:"statement",status:"project",source:"statement.js",selector:".summary",reason:"按原账套读取金额与单据摘要"}]}],
  requiredScenes:[{...scene,spec:{items:[{kind:"field",key:amount.key,selector:".amount",region:"statement"}]}}]
});
test("任务场景按计划核对入口、状态、视口和自有区，空断言或错区域不能过",()=>{
  const plan=planFixture(), required=plan.requiredScenes[0];
  assert.equal(gate.preflight(plan).ok,true);
  for (const scenes of [[],[required,required],[{...required,width:460}],[{...required,state:"other"}],
    [{...required,spec:{}}],[{...required,checks:[{kind:"field",key:"total",region:"other"}]}]])
    assert.equal(gate.preflight({...plan,requiredScenes:scenes}).ok,false);
  assert.equal(gate.reviewTasks([row({...amount,regions:["other"]})],[required]).ok,false);
  const before=row({...amount,regions:["statement"]});
  assert.equal(gate.reviewTasks([before],[required]).ok,true);
  const old=q.snapshot([{...before,retained:["statement"]}],env);
  assert.equal(q.compare(old,q.snapshot([before],env)).regressions.length,1);
});
function snapshot(region,id,checks=[amount]) {
  const r=row(...checks.map(c=>({regions:[region],...c})));
  if(id) {
    r.visual.positions.push({id,region,mode:"mount",instances:1});
    r.visual.originals.push({id,region,tested:true,checks:["sheets","lines"],issues:[]});
  }
  return q.snapshot([r],env);
}
test("消失、改名、换件或完全替代逐一核对，旧业务证据不能靠复用数量抵消",()=>{
  const a=snapshot("related","table");
  for(const [key,id] of [[null,null],["new","table"],["related","list"],["new","list"]]){
    const c=q.compare(a,snapshot(key,id));
    assert.equal(c.ok,false);
    assert.equal(c.regressions.length,1);
    assert.ok(c.details.some(d=>d.kind==="position" && d.key==="related"));
  }
  const b=snapshot("new","list");
  const rule={route:"work",from:{key:"related",id:"table"},to:{key:"new",id:"list"},
    reason:"按单逐笔办理，显示同一组单据",checks:[{kind:"field",key:"document.amount"}]};
  const options={replacements:[rule]};
  const pass=q.compare(a,b,options);
  assert.deepEqual(pass.details,[]);
  assert.equal(pass.verified.length,1);
  assert.equal(q.compare(a,b,{replacements:[{...rule,checks:[]}]}).ok,false);
  assert.equal(q.compare(a,snapshot("new","list",[{...amount,regions:["other"]}]),options).ok,false);
  assert.equal(q.compare(a,snapshot("new","list",[{...amount,value:"¥33"}]),options).ok,false);
  assert.throws(()=>q.compare(a,{...b,env:{...env,permissions:[]}}));
});
test("行键、金额、跳转、权限、批量操作和校验逐项保留，重复、空值与缺测不通过",()=>{
  const facts=[amount,{...amount,record:"D2",value:"¥70"},...[["link","open","D1"],["permission","edit","disabled"],
    ["batch","post",{enabled:true,target:null}],["validation","qty",{min:"1"}],["outcome","cancel","已撤销"]]
    .map(([kind,key,value])=>({kind,key,value,status:"passed"}))];
  const snap=data=>snapshot("book","list",data);
  const a=snap(facts);
  assert.equal(q.compare(a,snap(facts.toReversed())).ok,true);
  for (const fact of facts) for (const change of [()=>[],f=>[{...f,key:"other"}],f=>[{...f,value:"wrong"}]]) {
    const c=q.compare(a,snap(facts.flatMap(x=>x===fact?change(x):[x])));
    assert.equal(c.ok,false);
    assert.ok(c.details.some(x=>x.key===fact.key && x.record===fact.record));
  }
  assert.equal(q.reviewTasks([row(amount,amount)]).ok,false);
  assert.equal(q.reviewTasks([row({...amount,value:undefined})]).ok,false);
  const noTask=q.snapshot([{...scene,visual:{positions:[]}}],env);
  assert.ok(q.compare(noTask,noTask).untested.length);
  const live=row({...amount}), frozen=q.snapshot([live],env);
  live.task.checks[0].value="¥46";
  assert.equal(q.compare(frozen,q.snapshot([live],env)).ok,false);
  assert.equal(q.compare(a,a,{requiredScenes:[{...scene,state:"error"}]}).ok,false);
  assert.equal(q.reviewTasks([row(amount)],[{...scene,checks:[{kind:"action",key:"submit"}]}]).ok,false);
});
test("同一视口分开核对交互、滚动首中尾，普通样本不能替代状态回放",()=>{
  const controls=["idle","hover","focus","selected","disabled","error","loading"];
  const samples=controls.map(state=>({...row({kind:"control",key:"run",state,status:"passed",fingerprint:state}),state}));
  assert.equal(q.reviewTasks(samples,samples).ok,true);
  assert.equal(q.reviewTasks(samples.slice(1),samples).ok,false);
  assert.equal(q.reviewTasks(samples.slice(0,-1),samples).ok,false);
  samples[3].task.checks[0].fingerprint="hover";
  assert.match(q.reviewTasks(samples).issues.join(),/不可区分/);
  const scroll=["start","middle","end"].map(point=>({...row({kind:"scroll",key:"grid",state:"x-"+point,status:"passed",
    value:"D1",offset:{start:0,middle:20,end:40}[point],extent:40}),state:point}));
  assert.equal(q.reviewTasks(scroll).ok,true);
  assert.match(q.reviewTasks(scroll.slice(1)).untested.join(),/x-start/);
  const a=row(amount),record={key:"sort",state:"selected",actual:{ok:true,hit:true},sha256:"a".repeat(64)};
  const b={...a,interactions:[record]};
  assert.equal(q.compare(q.snapshot([b],env),q.snapshot([a],env)).regressions.length,1);
});

if(process.env.DELIVERY_BROWSER==="1") {
  async function fixture(t,html) {
    const browser=await require("playwright")[process.env.ENGINE || "chromium"].launch();
    t.after(()=>browser.close());
    const page=await browser.newPage({viewport:{width:390,height:720}});
    await page.setContent("<!doctype html>"+html);
    return page;
  }
  test("真实交付 · 项目自有区从采集到试点和最终报告，拒绝缺失、过期或错位的字段证据",async t=>{
    const page=await fixture(t,'<main><div class="summary"><span class="amount">¥32</span></div></main>');
    const fs=require("node:fs"), path=require("node:path"), os=require("node:os");
    const dir=fs.mkdtempSync(path.join(os.tmpdir(),"task181-"));
    t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
    const plan=planFixture(), capture=()=>gate.capture(page,{plan,...scene,screenshot:path.join(dir,"work.png")});
    const sample=await capture();
    assert.deepEqual(sample.task.checks[0].regions,["statement"]);
    for (const phase of ["pilot","final"]) {
      const result=gate.audit(plan,[sample],{phase});
      assert.deepEqual(result.issues,[]);
      assert.equal(result.tasks.ok,true);
      assert.equal(result.adoption.scope,phase);
      assert.equal(result.adoption.usage.positions,0);
    }
    assert.equal(gate.audit(plan,[{...sample,task:undefined}]).ok,false);
    plan.requiredScenes[0].spec.items[0].selector="main .amount";
    assert.equal(gate.audit(plan,[sample]).tasks.ok,false);
    await page.evaluate(()=>document.querySelector("main").append(document.querySelector(".amount")));
    const moved=await capture();
    const failed=gate.audit(plan,[moved]);
    assert.equal(failed.ok,false);
    assert.match(failed.tasks.issues.join(),/指定区域/);
    assert.equal(failed.pages[0].ok,false);
  });
  test("真实页面 · 按数量排序却突出金额、关联单据缺金额、跳转错单和权限放宽",async t=>{
    const page=await fixture(t,`
      <button aria-pressed="true">按销量</button>
      <div id="list"></div>
      <section data-id="D1"><span>¥32</span><a href="#D1">关联单据</a></section>
      <button id="post" disabled>提交</button>
      <input type="number" value="1234567" required min="1"><aside id="readonly"></aside>`);
    await page.evaluate(()=>document.querySelector("#list").attachShadow({mode:"open"}).innerHTML=
      '<article data-id="A"><b>8 件</b><small>¥32</small></article><article data-id="B"><b>3 件</b><small>¥42</small></article>');
    const items=[
      {kind:"field",key:"document.amount",rows:"section",selector:"span",expectedByKey:{D1:"¥32"}},
      {kind:"link",key:"open",rows:"section",selector:"a"},
      {kind:"permission",key:"post",selector:"#post",expected:"disabled"},
      {kind:"permission",key:"delete",selector:"#delete",expected:"hidden"},
      {kind:"validation",key:"qty",selector:"input"}
    ];
    const rankings=[{key:"popular",field:"qty",unit:"件",rows:"#list >>> article",sort:"[aria-pressed=true]",
      sortLabel:"按销量",main:"b",secondary:"small",values:{A:8,B:3}}];
    const get=async()=>page.evaluate(q.inspectTask,{items,rankings});
    const before=await get();
    assert.deepEqual(before.issues,[]);
    assert.ok(!JSON.stringify(before).includes("1234567"));
    await page.evaluate(()=>{
      document.querySelector("section span").hidden=true;
      document.querySelector("a").href="#D2";
      document.querySelector("input").min="0";
      document.querySelector("#post").disabled=false;
      const root=document.querySelector("#list").shadowRoot;
      root.querySelector("b").textContent="¥32";
      root.querySelectorAll("small")[1].style.fontSize="25px";
    });
    const after=await get();
    assert.match(after.issues.join(),/主读数/);
    assert.match(after.issues.join(),/次读数/);
    const snap=task=>q.snapshot([{...scene,task,visual:{positions:[]}}],env);
    const c=q.compare(snap(before),snap(after));
    for(const key of ["document.amount","open","post","qty","popular"]) assert.ok(c.details.some(d=>d.key===key),key);
  });
  test("真实页面 · 首屏需含第一笔可办记录，规格不能 3+1，样式与独立原件并排比较",async t=>{
    const page=await fixture(t,`
      <style>button{box-shadow:0 1px 2px black;padding:6px;border-radius:6px}
      article{display:grid;grid-template-columns:1fr 1fr;gap:8px}</style>
      <header></header><div data-id="S1"><span>工单</span><button>办理</button></div>
      <article><i>S</i><i>M</i><i>L</i><i>XL</i></article>
      <button id="reference">办理</button>`);
    const spec={first:[{key:"work",rows:"div",columns:["span"],action:"button"}],
      matrices:[{key:"sizes",cells:"i",count:4}],
      surfaces:[{key:"apply",selector:"div button",reference:"#reference"}]};
    const ok=await page.evaluate(q.inspectTask,spec);
    assert.deepEqual(ok.issues,[]);
    await page.addStyleTag({content:"header{height:750px}article{grid-template-columns:repeat(3,1fr)}div button{box-shadow:none}"});
    const bad=await page.evaluate(q.inspectTask,spec);
    assert.match(bad.issues.join(),/首屏/);
    assert.match(bad.issues.join(),/3\+1/);
    assert.match(bad.issues.join(),/boxShadow/);
  });
  test("真实页面 · 移动端滚动后检查可点击、关键列固定和长表中段、末笔",async t=>{
    const page=await fixture(t,`
      <style>main{height:160px;width:320px;overflow:auto}
      .row{height:40px;width:700px;display:flex;justify-content:space-between}
      .row span{position:sticky;left:0;width:72px;background:white}
      .row button{position:sticky;right:0}</style><main>`+
      Array.from({length:16},(_,n)=>'<div class="row" data-id="R'+n+'"><span>R'+n+'</span><button>详情</button></div>').join("")+"</main>");
    const samples=[];
    for (const axis of ["x","y"]) for(const point of ["start","middle","end"]) {
      await page.evaluate(({axis,point})=>{
        const el=document.querySelector("main");
        const ratio={start:0,middle:.5,end:1}[point];
        el.scrollLeft=axis==="x"?ratio*(el.scrollWidth-el.clientWidth):0;
        el.scrollTop=axis==="y"?ratio*(el.scrollHeight-el.clientHeight):0;
      },{axis,point});
      const scroll=[{key:"records",container:"main",rows:".row",action:"button",columns:["span"],point,axis}];
      const task=await page.evaluate(q.inspectTask,{scroll});
      assert.deepEqual(task.issues,[]);
      if (axis==="y" && point==="end") assert.equal(task.checks[0].value,"R15");
      samples.push({...scene,state:axis+"-"+point,task});
    }
    assert.deepEqual(q.reviewTasks(samples).details,[]);
    await page.addStyleTag({content:".row span{position:static}"});
    await page.locator("main").evaluate(el=>{el.scrollTop=0;el.scrollLeft=el.scrollWidth;});
    const scroll=[{key:"records",container:"main",rows:".row",action:"button",columns:["span"],point:"end",axis:"x"}];
    assert.match((await page.evaluate(q.inspectTask,{scroll})).issues.join(),/关键列/);
  });
  test("真实页面 · 常态、悬停、焦点、选中、禁用、错误和加载按状态逐项核验",async t=>{
    const page=await fixture(t,`<style>button:hover{background:blue}button:focus-visible{outline:2px solid red}
      button[aria-pressed=true]{background:green}button:disabled{opacity:.4}
      button[aria-busy=true]{color:blue}button[aria-invalid=true]{color:red}</style><button>检查</button>`);
    const samples=[];
    async function capture(state) {
      const controls=[{key:"filter",state,selector:"button"}];
      const task=await page.evaluate(q.inspectTask,{controls});
      assert.deepEqual(task.issues,[]);
      samples.push({...scene,state,task});
    }
    await capture("idle");
    await page.hover("button"); await capture("hover");
    await page.mouse.move(0,0); await page.keyboard.press("Tab");await page.focus("button");await capture("focus");
    await page.locator("button").evaluate(el=>{el.blur();el.setAttribute("aria-pressed","true");});
    await capture("selected");
    await page.locator("button").evaluate(el=>{el.removeAttribute("aria-pressed");el.disabled=true;});
    await capture("disabled");
    await page.locator("button").evaluate(el=>{el.disabled=false;el.setAttribute("aria-invalid","true");});
    await capture("error");
    await page.locator("button").evaluate(el=>{el.removeAttribute("aria-invalid");el.setAttribute("aria-busy","true");});
    await capture("loading");
    assert.deepEqual(q.reviewTasks(samples).details,[]);
  });
}

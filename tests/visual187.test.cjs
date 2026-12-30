"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const {blind}=require("../saas-ui-composer/scripts/visual-review");
const custom=require("../saas-ui-composer/scripts/custom-review");
const audit=require("../saas-ui-composer/scripts/delivery-audit");

const sample=[{id:"a",qty:2},{id:"b",qty:6},{id:"c",qty:12}];
const spec={route:"picking",state:"ready",region:"picks",width:880,theme:"light",
  task:"查找发货数量最多的拣配单",sampleHash:blind.hash(sample),reference:"项目出库单的数量列与主操作位置"};
const customScene={...spec,selector:"#picks",title:"h2",reference:"#other",rows:"article",rowKey:"data-key",
  fields:[{key:"quantity",selector:".quantity",expectedByKey:{a:2,b:6,c:12}}]};
const project={status:"project",key:"picks",source:"ship.js#picks",selector:"#picks",reason:"按站点分组逐单核对发货数量"};
const plan={designReview:true,routes:["picking"],pages:[{id:"picking",task:spec.task,
  states:["ready"],regions:[project]}],widths:[spec.width],customScenes:[customScene],designScenes:[spec]};

test("187 主定制区的视觉计划与普通回归分开，不能省略实测和参照",()=>{
  const p={...plan,reviewVersion:"1.8.7",designReview:false};
  assert(custom.enabled(p));assert(blind.enabled(p));
  assert.equal(Object.values(blind.weights).reduce((a,b)=>a+b),100);
  assert.deepEqual(blind.validatePlan(p),[]);
  assert(audit.preflight(plan).ok);
  assert(!audit.preflight({...plan,designScenes:[]}).ok);
  const missing=blind.auditPlan(p,[]);
  assert(!missing.ok);assert.match(missing.issues.join(),/缺少独立截图评审/);
  for(const patch of [{width:1212},{sampleHash:""},{state:"else"},{region:"not-here"},{reference:null},{theme:"dark"}])
    assert(blind.validatePlan({...p,designScenes:[{...spec,...patch}]}).length);
  assert.deepEqual(blind.validatePlan({...p,reviewVersion:"1.8.6",designScenes:[]}),[]);
  assert.deepEqual(blind.validatePlan({...p,designScenes:[],pages:[{...plan.pages[0],regions:[{...project,kind:"action"}]}]}),[]);
});

const browser={skip:process.env.DELIVERY_BROWSER!=="1"&&!process.env.ORBIT_BROWSER};
async function render(t){
  const engine=process.env.ORBIT_BROWSER||process.env.ENGINE||"chromium";
  const b=await require("playwright")[engine].launch({executablePath:process.env[(engine).toUpperCase()+"_PATH"]});
  t.after(()=>b.close());
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"blind-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const page=await b.newPage({viewport:{width:880,height:680}});
  const renderPage=async variant=>{
    await page.setContent(`<!doctype html><html data-theme="light"><style>
    body{font:14px/1.5 sans-serif;color:#142334; margin:0}
    main{padding:24px}h2{font:600 18px/1.5 sans-serif}
    section{padding:10px}
    article{padding:12px 0;border-top:1px solid #ccc}
    article span{display:inline-block;margin-right:14px}
    .quantity{font-weight:bold}
    .columns .records{display:grid;grid-template-columns:repeat(3,1fr)}
    .vertical article{display:grid;gap:4px}
    .duplicate {color:purple}
    .revise article{display:grid;grid-template-columns:2fr repeat(5,1fr)}
    .overflow{width:1200px}
    </style><main><h2 id="other">物流中心</h2>
    <section id="picks" class="${variant}"><h2>拣配核对</h2><div class="records">
    ${sample.map(x=>`<article data-key="${x.id}"><span class="label">订单</span><span>${x.id}</span><span class="label">件数</span><span class="quantity">${x.qty}</span><span class="label">已分配</span><span>是</span></article>`).join("")}</div></section></main></html>`);
  };
  const capture=async (id,patch={})=>{
    await renderPage(id);
    return blind.capture(page,{id,file:path.join(dir,id+".png"),structure:"结构"+id,sample,
      scope:"#picks",rows:"article",...patch});
  };
  const candidates=[];
  for(const id of ["line","columns","vertical"])candidates.push(await capture(id));
  const prepare=(name,cs=candidates)=>blind.prepare({...spec,sample,author:"creator",dir:path.join(dir,name),candidates:cs});
  return {candidates,prepare,capture,page,renderPage,dir};
}
const ballot=(pack,id="line")=>({
  reviewer:"separate-reader",pick:pack.public.shots[pack.candidates.findIndex(c=>c.id===id)]?.code??null,
  reason:"逐单比较时，数量放在同一列更好查找",
  notes:{A:"上方留白会挤掉第二行",B:"拣配量与单号间距清楚",C:"下方区块的文字行距偏宽"}
});
test("187 盲评输出不带作者和稿名，检查截图、测量、更名换色、同数据和独立理由",browser,async t=>{
  const {candidates,prepare,capture,page}=await render(t);
  const pack=JSON.parse(JSON.stringify(prepare("anon")));
  assert.deepEqual(Object.keys(pack.public).sort(),["shots","task"]);
  assert.deepEqual(pack.public.shots.map(x=>path.basename(x.file)),["A.png","B.png","C.png"]);
  assert(!JSON.stringify(pack.public).includes("creator"));
  const verdict=ballot(pack),res=blind.review(pack,verdict);
  assert(res.ok,res.issues.join());assert.equal(res.selected,"line");
  assert(res.warnings.some(x=>x.includes("重复")));
  assert(!blind.review(pack,{}).ok);
  assert(!blind.review(pack,{...verdict,reviewer:"CREATOR"}).ok);
  assert(!blind.review(pack,{...verdict,notes:{A:"都挺好呀",B:"都挺好呀",C:"都挺好呀"}}).ok);
  assert(!blind.review(pack,{...verdict,reason:"高分",scores:{A:100}}).ok);
  assert.equal(blind.review(pack,{...verdict,pick:null}).status,"revise");
  const wrong=structuredClone(pack);wrong.candidates[0].metrics.height+=5;
  assert(!blind.review(wrong,verdict).ok);
  assert.throws(()=>prepare("same",candidates.slice(0,2)),/3 份/);
  const duplicate=await capture("duplicate");
  assert.throws(()=>prepare("duplicate",[...candidates.slice(0,2),duplicate]),/重复/);
  const bad=await capture("overflow");
  const mixed=prepare("wide",[...candidates.slice(0,2),bad]);
  assert(!blind.review(mixed,ballot(mixed,"overflow")).ok);
  const other=await capture("other",{sample:[{id:"changed"}]});
  assert.throws(()=>prepare("other",[...candidates.slice(1),other]),/数据/);
  await page.setViewportSize({width:760,height:680});
  const small=await capture("small");
  assert.throws(()=>prepare("size",[...candidates.slice(1),small]),/视口/);
  assert.throws(()=>prepare("anon"),/覆盖/);
  fs.appendFileSync(pack.public.shots[0].file,"change");
  assert(!blind.review(pack,verdict).ok);
});
test("187 整页交付复核选中稿真实截图，保留风险处理与评审凭据",browser,async t=>{
  const {prepare,page,renderPage,dir}=await render(t);
  const pack=prepare("neutral"),round=blind.record(pack,ballot(pack));
  const p={...plan,designScenes:[{...spec,rounds:[round],disposition:"标签在小屏可复用，数字列保持对齐"}]};
  await renderPage("line");
  const row=await audit.capture(page,{plan:p,route:spec.route,state:spec.state,screenshot:path.join(dir,"rendered.png")});
  const a=audit.audit(p,[row]);
  assert(a.ok,a.issues.join(" / "));assert(a.design.ok);
  const stale={...round,ballot:{...round.ballot,reason:"换成经过加工的其他理由"}};
  assert(!blind.history([stale]).ok);
  const b=structuredClone(p);delete b.designScenes[0].disposition;
  assert(!audit.audit(b,[row]).ok);
  await renderPage("vertical");
  const changed=await audit.capture(page,{plan:p,route:spec.route,state:spec.state,screenshot:path.join(dir,"changed.png")});
  assert.match(audit.audit(p,[changed]).design.issues.join(),/选中稿/);
  fs.appendFileSync(pack.candidates[0].file,"change");
  assert(!audit.audit(p,[row]).ok);
});
test("187 仅在有返工意见后重试，拒绝复用被淘汰截图和超限重试",browser,async t=>{
  const {prepare,capture,candidates}=await render(t),draft=await capture("revise");
  const p1=prepare("round1"),p2=prepare("round2",[...candidates.slice(1),draft]);
  let index=0;
  const done=await blind.iterate({render:({round})=>[p1,p2][round-1],read:pub=>{
    assert(!pub.author);return index++?ballot(p2,"revise"):ballot(p1,null);
  }});
  assert(done.ok,done.issues.join());assert.equal(done.selected,"revise");
  assert(!blind.history([done.rounds[0],blind.record(p2,ballot(p2,"vertical"))]).ok);
  assert(!blind.history([done.rounds[0],blind.record(p1,ballot(p1))]).ok);
  const stopped=await blind.iterate({limit:1,render:()=>p1,read:()=>ballot(p1,null)});
  assert(!stopped.ok);assert.equal(stopped.rounds.length,1);
  const awaiting=await blind.iterate({render:()=>p1,read:()=>null});
  assert.equal(awaiting.status,"pending");assert.equal(awaiting.rounds.length,1);
});

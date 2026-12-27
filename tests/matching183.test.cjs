"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const lib=require("../saas-ui-composer/scripts/library.js");
const matcher=require("../saas-ui-composer/scripts/matching.js");
const {compose}=require("../saas-ui-composer/scripts/compose.js");
const pages=require("./fixtures/briefs.cjs");
const components=lib.capabilities.filter(c=>c.usage==="component").map(c=>lib.inspect(c.id));
const input=(id,mutate=()=>{})=>{
  const brief=structuredClone(pages.find(p=>p.id===id).brief);
  mutate(brief.evidence,brief);
  return compose(brief).design.library;
};
const slot=(page,key)=>page.automatic.find(s=>s.key===key);
const pick=fn=>slot(input("distribution",fn),"picking");
const trace=fn=>slot(input("events",fn),"history-list");
const seen=(row,id)=>row?.candidates.some(c=>c.id===id)===true;
test("183 对馆藏业务的所有位置，倒序、旋转目录均不改变组件与方案排序",()=>{
  let count=0;
  const orders=[[...components].reverse(),[...components.slice(37),...components.slice(0,37)]];
  for (const raw of pages) {
    const l=input(raw.id);
    assert(lib.reviewSelection(l.automatic,l.regions).ok,raw.id);
    assert.ok(l.automatic.length,raw.id);
    count+=l.automatic.length;
    for(const s of l.automatic){
      const result=matcher.match(components,s.request,s.context);
      for(const order of orders){
        const actual=matcher.match(order,s.request,s.context);
        assert.deepEqual(actual.candidates,result.candidates,raw.id+"/"+s.key);
        assert.deepEqual(actual.plans,result.plans);
        assert.deepEqual(actual.responsive,result.responsive);
      }
      const plan=result.plans.find(p=>p.fit==="full");
      assert.equal(result.recommendedPlan,plan?.id||null);
      if(plan){
        assert.equal(plan.component,result.candidates[0].id);
        assert.equal(plan.id,result.candidates[0].planId);
        assert.equal(plan.score,result.candidates[0].score);
      }
    }
  }
  assert.equal(count,42);
});
test("183 同键同范围只读定位优先联动，独立动作不移交写权限，手机可单独返回",()=>{
  const l=input("inventory");
  for (const k of ["table","detail"]) {
    const s=slot(l,k);
    assert.equal(s.id,"ui-master-detail");
    assert.equal(s.recommendedPlan,"ui-master-detail");
    assert.equal(s.responsive.mobile,"ui-"+k);
    assert(!s.request.rowActions?.some(a=>!a.readOnly));
    assert(!seen(lib.match({...s.request,scope:"other"}),"ui-master-detail"));
  }
  const w=input("inventory",e=>e.actions.push({key:"save",target:"row",receipt:true}));
  const ro=input("inventory",e=>e.actions[0].authorized=false);
  assert.notEqual(slot(ro,"table").id,"ui-master-detail");
  const wr=input("requests",e=>e.actions[1].target="row");
  assert.notEqual(slot(wr,"table").id,"ui-master-detail");
  assert.equal(slot(wr,"table").candidates.find(c=>c.id==="ui-master-detail").partial,true);
  assert(!slot(w,"table").request.rowActions?.some(a=>a.key==="save"));
});
test("183 逐规格需求、现存量与普通单据数量分离，英中同义词及列序不改变结果",()=>{
  const page=input("distribution"), p=slot(page,"picking");
  assert.equal(p?.recommendedPlan,"ui-allocation");
  assert.equal(p.bindings.quantity,"需求量");
  assert.equal(p.bindings.available,"库存量");
  assert.equal(slot(page,"table").bindings.quantity,"数量");
  assert(p.plans[0].props.checkOnly);
  assert.equal(slot(input("assets"),"gallery").bindings.preview,"藏品图");
  const alt=pick(e=>{
    const {requiredQty:r,availableQty:a,...rest}=e.schema;
    e.schema={stock_available:{...a,label:"可用库存"},demand_qty:{...r,label:"需求件数"},...rest};
  });
  assert.equal(alt?.recommendedPlan,p.recommendedPlan);
  assert.equal(alt.bindings.quantity,"需求件数");
  assert.equal(alt.bindings.available,"可用库存");
  for (const change of [
    e=>e.schema.availableQty.unit="米",
    e=>e.schema.availableQty.grain="warehouse",
    e=>e.schema.requiredQty.private=true,
    e=>e.schema.availableQty.hidden=true,
    e=>e.schema.requestedQty={label:"申请件数",unit:"件"},
    e=>e.rows=[{requiredQty:[2,0],availableQty:[-1,1]}],
    e=>e.rows=[{requiredQty:[2,0],availableQty:[1]}]
  ])assert(!seen(pick(change),"ui-allocation"),String(change));
});
test("183 日志不能拿单据、操作说明、页序替代事件键。独立来源需授权与实际事件",()=>{
  const old=input("events");
  assert(!seen(slot(old,"history-list"),"ui-trace"));
  const fallback=slot(old,"history-list");
  assert.equal(fallback.id,"ui-table");
  assert.equal(fallback.recommendedPlan,null);
  assert(fallback.plans[0].props.disabled);
  assert(old.warnings.some(s=>/事件键/.test(s)));
  const link=e=>Object.assign(e.schema,{eventId:"事件编号",sourceKey:"来源键"});
  const t=trace(link);
  assert.equal(t.recommendedPlan,"ui-trace");
  assert(t.plans[0].props.external||t.request.external);
  for(const change of [
    e=>e.slots.trace.authorized=false,
    e=>e.slots.trace.events=[],
    e=>e.schema.eventId={label:"事件编号",hidden:true},
    e=>e.rows=[{eventId:"a"},{eventId:"a"}],
    e=>e.rows=[{eventId:"a"},{eventId:""}],
    e=>delete e.schema.sourceKey
  ])assert(!seen(trace(e=>{link(e);change(e)}),"ui-trace"),String(change));
  const local=trace(e=>{delete e.slots;e.schema.auditKey={role:"event",label:"事件标识"}});
  assert.equal(local.recommendedPlan,"ui-trace");
});

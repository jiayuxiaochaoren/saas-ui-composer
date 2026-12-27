"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const lib=require("../saas-ui-composer/scripts/library.js");
const {compose}=require("../saas-ui-composer/scripts/compose.js");
const brief={role:"复核员",entity:"设备借用",intent:"lookup",access:"review",goal:"逐项核对申请记录",
  selectionMode:"business",scene:{action:"compare"}};
const plan=(evidence,extra={})=>compose({...brief,...extra,evidence}).design.library;
const at=(l,key)=>l.automatic.find(s=>s.key===key);
const ids=s=>s.candidates.map(c=>c.id);
const clock={
  schema:Object.fromEntries(["record","alert","claimed","deadline","now","title","path","next"].map(role=>[role,{role}])),
  tasks:["inspect"],clock:{sameDay:true,grain:"minute"},
  actions:["claim","release"].map(operation=>({operation,key:"do-"+operation,target:"row",feedback:true}))
};

test("接手、撤销和时限独立验证。无写权限、隐去事件、跨日和分钟样本异常都不得误接",()=>{
  const queue=(e,extra)=>at(plan(e,extra),"queue");
  const valid=queue(clock), take=valid.candidates.find(c=>c.id==="ops-exceptions");
  assert.deepEqual(take.contract.events,["select","request"]);
  assert.equal(take.contract.receipt,true);
  assert.equal(take.contract.permission,"write");
  assert.deepEqual(take.contract.fields.deadline,{grain:"minute",unit:"minute"});
  assert(valid.candidates.find(c=>c.id==="ops-deadlines").partial);
  assert(!ids(queue(clock,{access:"read"})).includes("ops-exceptions"));
  for (const patch of [
    {target:"page"},{readOnly:true},{disabled:true},{authorized:false},{operation:"other"},
    {feedback:false},{receipt:false}
  ]) {
    const changed=structuredClone(clock);
    Object.assign(changed.actions[1],patch);
    assert(!ids(queue(changed)).includes("ops-exceptions"),JSON.stringify(patch));
  }
  for(const variation of [
    {clock:{sameDay:false,grain:"minute"}},
    {clock:{sameDay:true,grain:"day"}},
    {schema:{...clock.schema,deadline:{role:"deadline",type:"date",label:"交期"}}},
    {schema:{...clock.schema,deadline:{role:"deadline",unit:"秒"}}},
    {rows:[{deadline:1440,now:1}]},{rows:[{deadline:"2026-01-01"}]},{rows:[{now:-5}]}
  ]){
    const q=queue({...clock,...variation});
    assert(!ids(q).some(id=>id.startsWith("ops-")));
    assert(q.rejected.some(r=>r.id==="ops-deadlines" && /分钟/.test(r.reason)));
    assert(ids(q).includes("ui-table"));
  }
  const read=queue({schema:{id:"物资编号",stock:"存量"},tasks:["inspect"],
    alert:{field:"stock",op:"<",value:20}},{access:"read"});
  assert(!ids(read).includes("ops-exceptions"));
  assert.equal(read.plans.find(p=>p.component==="ui-work-queue").props.authorized,false);
  assert(!lib.recommend("exceptions",valid.bindings,{permission:"read"}).length);
});

test("主从、操作、容器与关系多入口召回保留单一 ID。缺失授权回执时不能提升为可提交",()=>{
  const evidence={schema:{id:"申请号",status:"进度",qty:{type:"quantity",unit:"台"}},tasks:["inspect"],
    actions:[{key:"return",target:"row",feedback:true}]};
  const l=plan(evidence), q=at(l,"queue");
  const candidate=q.candidates.find(c=>c.id==="ui-work-queue");
  assert(candidate.sources.includes("workflow:work-queue"));
  assert(candidate.sources.includes("relation:exceptions/inspect"));
  assert.equal(new Set(ids(q)).size,ids(q).length);
  assert.deepEqual(candidate.contract.events,["select","onSubmit"]);
  assert.equal(q.plans.find(p=>p.component===candidate.id).props.authorized,true);
  assert(at(l,"table").candidates.find(c=>c.id==="ui-master-detail").partial);
  const readonly=at(plan(evidence,{access:"read"}),"table");
  assert(!readonly.candidates.find(c=>c.id==="ui-master-detail").partial);
  assert.equal(readonly.plans.find(p=>p.component==="ui-master-detail").combineWith,"detail");
  const without=at(plan({...evidence,actions:[{key:"return",target:"row"}]}),"queue");
  assert(!ids(without).includes("ui-work-queue"));
  assert.match(without.rejected.find(r=>r.id==="ui-work-queue").reason,/回执/);
  const missingEvent=at(plan({...evidence,slots:{queue:{events:["select"]}}}),"queue");
  assert.equal(missingEvent.status,"adapt");
  assert(missingEvent.rejected.some(r=>r.reason.includes("onSubmit")));
  const onlyQueue=at(plan({...evidence,slots:{table:{container:"queue"}}}),"table");
  assert.deepEqual(ids(onlyQueue),["ui-work-queue"]);
  assert(onlyQueue.candidates[0].sources.includes("container:queue"));
  assert.match(onlyQueue.singleReason,/局部/);
  assert.equal(onlyQueue.responsive.desktop,null);
  assert.equal(lib.match(q.request,{permission:"none"}).plans.length,0);
  assert(!ids(lib.match({...q.request,events:["onSubmit","select"]},{events:[]})).includes("ui-work-queue"));
});

test("真实回执可以常驻在详情，强制瞬时位置回退。试接分开记录失败、缺测与通过",async()=>{
  const e={schema:{id:"登记号"},actions:[{key:"approve",label:"批准",feedback:true}]};
  const l=plan(e), slot=at(l,"feedback-approve"), id="ui-detail";
  assert.deepEqual(ids(slot),["ui-feedback","ui-detail"]);
  assert(slot.candidates[1].sources.includes("operation:receipt"));
  const {renderBusiness}=await import("../saas-ui-composer/components/original/business.mjs");
  const p=slot.plans.find(p=>p.component===id);
  const before=JSON.stringify(slot);
  const observation=async()=>{
    const html=renderBusiness(id,{...p.props,receipt:"申请已登记"});
    return {key:slot.key,candidate:id,source:"recall181.test.cjs#receipt",mounted:html.includes("批准"),
      permission:"read",fields:{action:{binding:"批准"}},events:[],receipt:html.includes('role="status">申请已登记')};
  };
  assert.equal((await lib.trial(slot,id,observation)).status,"passed");
  assert.equal((await lib.trial(slot,id)).status,"untested");
  assert.equal((await lib.trial(slot,id,()=>({}))).status,"untested");
  for(const patch of [{key:"other"},{receipt:false},{fields:{action:{binding:"退回"}}},{candidate:"ui-feedback"}])
    assert.equal((await lib.trial(slot,id,async()=>({...await observation(),...patch}))).status,"failed");
  assert.equal(JSON.stringify(slot),before);
  await assert.rejects(lib.trial(slot,"ui-status",observation),/首轮候选/);
  const transient=at(plan({...e,slots:{[slot.key]:{transient:true}}}),slot.key);
  assert.deepEqual(ids(transient),["ui-feedback"]);
  assert.match(transient.singleReason,/临时播报/);
  assert.equal(at(plan({...e,slots:{[slot.key]:{receipt:false}}}),slot.key).status,"adapt");
  assert.deepEqual(ids(at(l,"feedback")),["ui-feedback"]);
  const stale=structuredClone(l.automatic);
  stale.find(r=>r.key==="feedback").rejected=[];
  assert(!lib.reviewSelection(stale,l.regions).ok);
});

test("拣配按维度、数据类型和单位收窄，失配不生成完整对照；试接校验单位和精度",async()=>{
  const schema={id:"借用单",variant:"规格",quantity:{type:"quantity",unit:"副",precision:0},
    available:{role:"available",type:"quantity",label:"可借",unit:"副"}};
  const pick=change=>at(plan({schema:{...schema,...change},tasks:["pick"]}),"picking");
  const s=pick({}), id="ui-allocation";
  const c=s.candidates.find(c=>c.id===id);
  assert(c && !c.partial);
  assert.equal(c.contract.fields.quantity.precision,0);
  for(const patch of [{type:"string"},{unit:"盒"},{unit:""},{grain:"month"},{nonNegative:false}]){
    const changed=pick({available:{...schema.available,...patch}});
    assert(!ids(changed).includes(id));
    assert(!changed.plans.some(p=>p.fit==="full"));
  }
  const failed=await lib.trial(s,id,()=>({key:s.key,candidate:id,source:"sample.mjs#grid",mounted:true,
    fields:{quantity:{binding:s.bindings.quantity,type:"quantity",unit:"盒",precision:2}},permission:"read"}));
  assert.equal(failed.status,"failed");
  assert(failed.issues.some(x=>x.includes("precision")));
  assert(failed.issues.some(x=>x.includes("unit")));
});

test("表头明细不得借用其他表单的提交权限。关联追溯和事件追溯分别核验",()=>{
  const e={schema:{id:"检验批",items:{role:"items",label:"样本组"},qty:{type:"quantity",editable:true,label:"数量"}},
    actions:[{key:"submit",target:"form",receipt:true}],
    relations:[{key:"batch",shape:"documents",operation:"edit",fields:["record","items"],columns:["qty"],actions:["submit"]}]};
  const doc=(data,extra)=>at(plan(data,extra),"relation-batch");
  assert.equal(doc(e).id,"ui-document");
  assert.equal(doc(e).plans[0].props.columns[0].name,"qty");
  assert(!at(plan(e),"form-qty"));
  assert.equal(doc(e,{access:"read"}).status,"adapt");
  assert.equal(doc({...e,actions:[{key:"submit",target:"row",receipt:true}]}).status,"adapt");
  assert.equal(doc({...e,schema:{...e.schema,qty:{...e.schema.qty,visible:false}}}).status,"adapt");
  const trace={schema:{id:"批次号",event:{role:"event",label:"事件编号"},time:"发生时间",
    related:{role:"related",label:"关联批次"}},tasks:["trace"],relations:[
      {key:"link",shape:"links",operation:"trace",fields:["record","related"]}]};
  assert(ids(at(plan(trace),"history-list")).includes("ui-trace"));
  assert.equal(at(plan(trace),"relation-link").id,"ui-trace");
  const dup=plan({...trace,rows:[{event:"private-id"},{event:"private-id"}]});
  assert(!ids(at(dup,"history-list")).includes("ui-trace"));
  assert(!JSON.stringify(dup).includes("private-id"));
  assert(!ids(at(plan({...trace,schema:{...trace.schema,event:{role:"event",visible:false}}}),"history-list")).includes("ui-trace"));
});

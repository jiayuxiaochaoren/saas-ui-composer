"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const lib=require("../saas-ui-composer/scripts/library.js");
const {compose}=require("../saas-ui-composer/scripts/compose.js");
const source={role:"照护主管",entity:"物资配送",intent:"lookup",access:"review",goal:"按单据核对库存",selectionMode:"business"};
function select(evidence,extra={}) {
  return compose({...source,scene:{action:"compare"},evidence,...extra}).design.library;
}
const indexed=l=>Object.fromEntries(l.automatic.map(x=>[x.key,x]));
const schema={id:"单据编号",preview:"照片",status:{label:"状态",options:["待办","完成"]},time:"时间",
  variant:"规格",quantity:{label:"需求",unit:"瓶"},available:{role:"available",label:"可用",unit:"瓶"}};

test("同一可见关系允许操作与数据关系共同召回，所有来源共用权限与单位校验",()=>{
  const input={capability:"picking",bindings:{record:"编号",variant:"规格",quantity:"需求",available:"可用"}};
  const result=lib.match(input);
  assert.deepEqual(result.candidates.map(x=>x.id),["ui-table","ui-matrix"]);
  assert(result.candidates[0].sources.includes("alias"));
  assert(result.candidates[0].sources.includes("relation:dimensions/pick"));
  assert.deepEqual(result.candidates[1].sources,["relation:dimensions/pick"]);
  assert(result.candidates.every(c=>c.partial));
  assert.deepEqual(result.checked,["ui-table","ui-matrix","ui-allocation"]);
  assert.equal(result.plans.filter(p=>p.fit==="full").length,0,"未核实单位时不能承诺完整拣配");
  const verified=lib.match({...input,sameUnit:true});
  const full=verified.plans.filter(p=>p.fit==="full");
  assert.equal(full.length,3);
  assert.equal(full.filter(p=>p.component==="ui-table").length,2);
  assert.equal(full.filter(p=>p.component==="ui-allocation").length,1);
  assert(full.every(p=>p.evidence.includes("available")));
  assert.equal(result.plans.find(p=>p.id==="ui-matrix").fit,"partial");
  for(const ctx of [{permission:"none"},{hiddenFields:["规格"]},{hiddenFields:["available"]},{visible:false}])
    assert.equal(lib.match(input,ctx).plans.length,0);
  assert.equal(lib.match({...input,bindings:{variant:"规格",quantity:"需求"}}).plans.length,0);
  assert.equal(lib.match({...input,capability:"relation",shape:"invalid",operation:"pick"}).plans.length,0);
  const hidden=indexed(select({schema:{...schema,available:{...schema.available,hidden:true}},tasks:["pick"]})).picking;
  assert(!hidden.bindings.available);
  assert(hidden.plans.every(p=>p.fit==="partial"));
  assert.equal(hidden.responsive.mobile,null);
  assert.match(hidden.unavailable[0].reason,/可用量/);
  for(const e of [{schema:{...schema,available:{...schema.available,unit:"箱"}}},{schema,rows:[{available:-1}]}]){
    const pick=indexed(select({...e,tasks:["pick"]})).picking;
    assert(!pick.plans.some(p=>p.fit==="full"));
  }
});

test("四类业务方案贯通发现、排序与真实渲染，屏宽变化不重复统计组件",async()=>{
  const {renderWorkflow,renderBusiness}=await import("../saas-ui-composer/components/original/business.mjs");
  const evidence={schema,tasks:["pick","identify","inspect","trace"],actions:[
    {key:"open",target:"row",label:"查看",readOnly:true},{key:"update",target:"row",label:"更新"},
    {key:"new",label:"新建"},{key:"other",target:"row",label:"删除",authorized:false}]};
  const l=select(evidence), rows=indexed(l);
  const item={id:"item1",pictureHTML:()=>"<img alt='普通商品'>",time:"12:30",status:{label:"审核中"},
    dimensions:[{name:"M",label:"中",requiredQty:1,availableQty:0}],actions:[{action:"open",readOnly:true,label:"查看"}]};
  for (const [key,view] of Object.entries({gallery:"gallery",queue:"queue",picking:"picking","history-list":"timeline"})) {
    const r=rows[key], expected="ui-table:"+view;
    assert.equal(r.responsive.desktop,expected);
    const p=r.plans.find(x=>x.id===expected);
    assert.equal(p.renderer,"renderWorkflow");
    assert.equal(p.fit,"full");
    assert.deepEqual(p.rowActionKeys,["open","update"]);
    assert.equal(r.plans.find(x=>x.id===expected+"-columns").fit,"full");
    for(const mode of ["desktop","narrow","mobile"]) {
      const html=renderWorkflow(view,{...p.props,...r.variants[mode],rows:[item]});
      assert(html.includes('data-view="'+view+'"'));
      assert.equal(html.includes('data-layout="compact"'),mode!=="desktop");
      for(const id of p.parts) assert(html.includes('data-orbit-item="'+id+'"'));
    }
  }
  const columns=rows.picking.plans.find(p=>p.id==="ui-table:picking-columns");
  const table=renderBusiness("ui-table",{...columns.props,rows:[item],
    columns:[{label:"分项核对",kind:"matrix",props:r=>({dimensions:r.dimensions})}]});
  assert(table.includes('data-orbit-item="ui-matrix"'));
  const ro=indexed(select(evidence,{access:"read"}));
  assert.deepEqual(ro.queue.plans[0].rowActionKeys,["open"]);
  const report=lib.funnel([rows.picking,rows.picking]);
  assert.equal(report.candidates,3);
  assert.equal(report.slots.partialOnly,2);
  assert.equal(report.plans.multiple,2);
});

test("同范围列表与详情、搜索与筛选按证据组合，手机保留对话框，失去证据时撤回组合",()=>{
  const data={schema,search:["id"],filters:["status"]};
  const l=select(data), {table,detail,search,stage}=indexed(l);
  assert.equal(table.responsive.desktop,"ui-table:master-detail");
  assert.equal(detail.responsive.desktop,"ui-detail:master-detail");
  assert.equal(detail.responsive.mobile,"ui-detail");
  assert.equal(detail.plans.find(p=>p.id===detail.responsive.mobile).props.embedded,false);
  assert.equal(stage.responsive.desktop,"ui-segment");
  assert.equal(stage.responsive.narrow,"ui-select");
  assert.equal(search.plans.find(p=>p.component==="ui-filters").combineWith,"stage");
  assert(!indexed(select({...data,filters:false})).search.candidates.some(c=>c.id==="ui-filters"));
  assert.deepEqual(lib.reviewSelection(l.automatic,l.regions).issues,[]);
  const broken=structuredClone(l.automatic);
  broken[0].plans[0].fit="invented";
  assert(!lib.reviewSelection(broken,l.regions).ok);
});

test("同一维度组的原生表单和逐项录入区分完整与局部，真实成组待办可进入排行",()=>{
  const rows=indexed(select({schema,form:[{key:"A",type:"quantity"},{key:"B",type:"quantity"}],
    matrices:[{key:"parts",fields:["A","B"],editable:true,minTotal:1}],queue:{group:"类别",count:"待办数量"}}));
  const matrix=rows["matrix-parts"];
  assert.deepEqual(matrix.candidates.map(c=>c.id),["ui-matrix","ui-field"]);
  assert.equal(matrix.plans.find(p=>p.id==="ui-field").fit,"partial");
  assert.equal(matrix.plans[0].props.minTotal,1);
  const alt=rows.inbox.plans.find(p=>p.id==="ui-ranking");
  assert.deepEqual(alt.evidence,["group","count"]);
  assert.equal(alt.props.metric.additive,false);
  assert(!lib.match({capability:"inbox",inboxMode:"queue",bindings:{record:"工单",stage:"阶段"}})
    .plans.some(p=>p.component==="ui-ranking"));
});

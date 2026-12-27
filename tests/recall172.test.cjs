"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {compose,fields} = require("../saas-ui-composer/scripts/compose.js");
const lib = require("../saas-ui-composer/scripts/library.js");
const seed = {role:"复核人", entity:"业务记录", goal:"核对明细", access:"review",
  intent:"lookup", selectionMode:"business"};
function plan(evidence,extra={}) {return compose({...seed,evidence,...extra}).design.library;}
const byKey = l=>Object.fromEntries(l.automatic.map(r=>[r.key,r]));
const ids = l=>[...new Set(l.automatic.flatMap(r=>r.candidates.map(c=>c.id)))];

test("匹配所需角色均可显式传入，常见列名的已有含义不被覆盖",()=>{
  const keys=[...new Set(lib.profiles().filter(c=>c.auto).flatMap(c=>c.requires.flat()))];
  const schema=keys.map(role=>({key:role,role}));
  const available=lib.discover({evidence:{schema}}).fields;
  for (const key of keys) {
    assert(Object.hasOwn(fields,key),key);
    assert.equal(available[key],key);
  }
  const basic=lib.discover({evidence:{schema:{amount:"销售额",status:"状态"}}});
  assert.deepEqual(basic.fields,{metric:"销售额",stage:"状态"});
  assert(lib.discover({evidence:{schema:[{key:"x",role:"invalid"}]}}).warnings.length);
});

test("工序批次与工具记录的两种字段输入路径给出相同建议，隐藏回执不得被别名带回",()=>{
  const keys="run step stage tool receipt".split(" ");
  const schema=keys.map(key=>({key,role:key}));
  const explicit=Object.fromEntries(keys.map(k=>[k,k]));
  const a=plan({schema},{access:"read"});
  const b=plan({}, {access:"read",fields:explicit});
  assert.deepEqual(ids(a),ids(b));
  for(const id of ["prism-steps","prism-receipt"]) assert(ids(a).includes(id));
  schema.at(-1).visible=false;
  assert(!ids(plan({schema},{fields:explicit})).includes("prism-receipt"));
});

test("核对与推进入口独立，只有实际阶段满足条件才出现看板",()=>{
  const e={schema:{id:"对象",status:{label:"工序",options:["初审","复核"]}},tasks:["compare","advance","advance"]};
  const l=plan(e,{scene:{action:"compare"}});
  assert.equal(byKey(l).table.id,"ui-table");
  assert.equal(byKey(l).board.id,"weft-board");
  assert.equal(l.automatic.filter(r=>r.key==="board").length,1);
  e.schema.status.authorized=false;
  assert(!byKey(plan(e)).board);
  assert.throws(()=>plan({tasks:{}}),/tasks/);
});

test("对象和行业名称不干预关系候选，未提供或被屏蔽的角色不能补猜",()=>{
  const e={schema:{id:"对象",variant:"分项",quantity:"数量"},relations:[
    {key:"alloc",shape:"dimensions",operation:"inspect",fields:["record","variant","quantity"]}]};
  for(const entity of ["尺码库存","各仓可调量","班组分配"]) {
    const a=byKey(plan(e,{entity}))["relation-alloc"];
    assert.equal(a.id,"ui-matrix");
    assert(a.candidates.find(c=>c.id==="ui-table").partial);
  }
  e.schema.variant={hidden:true};
  assert(!byKey(plan(e))["relation-alloc"]);
  e.schema.variant="分项";
  e.relations[0].operation="unknown";
  assert.equal(byKey(plan(e))["relation-alloc"].candidates.length,0);
  e.relations[0].operation="inspect";
  e.relations[0].sameUnit=false;
  assert.equal(byKey(plan(e))["relation-alloc"].candidates.length,0);
});

test("订单和库位分配共用新建流程。矩阵合并字段，单日、金额、多动作保留原生行为",()=>{
  for (const names of [["S","M","L","XL"],["主仓","分仓"]]) {
    const form=names.map(key=>({key,type:"number",min:0,unit:"件"}));
    const e={schema:{id:"订单号"},form:[...form,{key:"due",type:"date"},
      {key:"cost",label:"加工费",type:"number",live:true},{key:"label",type:"text"}],
      matrices:[{key:"units",fields:names,editable:true,label:"分配",minTotal:1}],
      actions:[{key:"select",label:"查看原单",readOnly:true},{key:"transfer",label:"移库",confirm:true}]};
    const a=byKey(plan(e));
    assert.equal(a["matrix-units"].id,"ui-matrix");
    assert.deepEqual(a["matrix-units"].request.dimensions,names);
    assert.equal(a["matrix-units"].request.minTotal,1);
    for (const name of names) assert(!a["form-"+name]);
    for (const name of ["due","cost","label"]) assert.equal(a["form-"+name].id,"ui-field");
    assert(!a["form-cost"].candidates.some(c=>c.id==="pk-money"));
    assert.equal(a.actions.id,"ui-actions");
    assert.deepEqual(a.actions.request.actionKeys,["select","transfer"]);
    assert(a["confirm-transfer"]);
    const ro=byKey(plan(e,{access:"read"}));
    assert.deepEqual(ro.actions.request.actionKeys,["select"]);
    assert(!ro["matrix-units"] && !ro["form-due"] && !ro["confirm-transfer"]);
    form[0].unit="米";
    assert(!byKey(plan(e))["matrix-units"]);
    form[0].visible=false;
    assert(!byKey(plan(e))["form-"+names[0]]);
  }
});

test("只读动作与字段、隐式确认、非原生类型和汇总币种不得越过校验",()=>{
  const e={actions:[{key:"accept",label:"确认收货"}],form:[{key:"blob",type:"file"}]};
  assert(!byKey(plan(e))["confirm-accept"]);
  assert.equal(byKey(plan(e))["form-blob"].id,null);
  assert(!byKey(plan(e,{access:"read"})).actions);
  for (const q of [{capability:"actions",bindings:{action:"发布"}},{capability:"field",bindings:{value:"金额"}},
    {capability:"matrix",bindings:{variant:"品牌",quantity:"数量"},editable:true}])
    assert.equal(lib.match(q,{permission:"read"}).candidates.length,0);
  const t={tasks:["group-trend"],days:30,schema:{date:"业务日",group:"渠道",amount:"金额",currency:"币种"}};
  assert.equal(byKey(plan(t))["group-trend"].id,"chart-panels");
  t.rows=[{currency:"EUR"},{currency:"USD"}];
  assert(!byKey(plan(t))["group-trend"]);
});

test("多页漏斗按 ID 去重，局部、单选、无候选与未触发分别记录",()=>{
  const item=plan({schema:{id:"编号",preview:"图片"},tasks:["identify"],form:[{key:"x",type:"file"}]});
  const f=lib.funnel([...item.automatic,...item.automatic]);
  assert.equal(item.funnel.slots.partialOnly,1);
  assert.equal(f.slots.total,item.automatic.length*2);
  assert.equal(f.slots.none,2);
  assert.equal(f.eligible,f.untriggered.length+f.checked);
  assert.equal(f.checked,f.rejectedOnly.length+f.candidates);
  assert.equal(f.candidates,item.funnel.candidates);
  assert(f.candidates>=f.nonPartial);
  assert.equal(f.slots.total,f.slots.none+f.slots.single+f.slots.multiple);
});

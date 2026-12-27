"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
const lib=require("../saas-ui-composer/scripts/library");
const {compose}=require("../saas-ui-composer/scripts/compose");
const {fixtures}=require("./fixtures/transfer.cjs");
const modes=q=>lib.match(q).plans.filter(p=>p.portable);
const names=q=>lib.match(q).plans.map(p=>p.component);
const bindings={record:"编号",title:"展品",origin:"发出馆",destination:"接收馆"};
const request={operation:"display",bindings,events:["onOpen"]};
test("跨行业首轮在可见角色与定位动作相同的情况下不依赖行业、字段名和组件名",()=>{
  for(const [entity,labels] of [["展览",["展品号","品名","本馆","借调馆"]],["实验室",["编码","试剂","仓库","实验室"]]]){
    const schema=Object.fromEntries(Object.keys(bindings).map((role,i)=>["col"+i,{role,label:labels[i]}]));
    const brief={role:"管理员",entity,goal:"查看流向",intent:"lookup",selectionMode:"business",access:"read",evidence:{
      schema,relations:[{key:"flow",operation:"display",fields:Object.keys(bindings)}],slots:{"relation-flow":{events:["onOpen"]}}}};
    const get=()=>compose(structuredClone(brief)).design.library.automatic.find(r=>r.key==="relation-flow");
    assert.deepEqual(get().plans.map(p=>p.component).sort(),["ops-routes","weft-flow"]);
    assert(get().plans.every(p=>p.portable.navigate));
    schema.col1.hidden=true;
    assert.equal(get(),undefined);
  }
});
test("全部登记的展示原件都可由实际字段得到且能接入不同来源，不预选 ID",async()=>{
  const {bindSource}=await import("../saas-ui-composer/components/content.mjs");
  const ids=new Set();
  for(const f of await fixtures()){
    for(const p of f.plans){
      ids.add(p.component);
      const result=bindSource(p,f.rows,f.columns,{open(){}});
      assert.equal(result.readOnly,true);
      assert.equal(result.content[Symbol.for("orbit.content.binding")](p.component,result.content),true);
    }
    for(const extra of [{write:true},{events:["request"]},{receipt:true},{permission:"none"},{sensitive:true},{hiddenFields:[Object.keys(f.columns)[0]]}]){
      assert.deepEqual(modes({...f.request,...extra}).map(p=>p.id),[],f.name+JSON.stringify(extra));
    }
  }
  assert.equal(ids.size,44);
  assert.deepEqual([...ids].sort(),lib.profiles().filter(p=>p.auto&&p.presentations.length).map(p=>p.id).sort());
});
test("字段投影先核权，按已选角色读取，不透传整行。数值零键保持原类型",async()=>{
 const {bindSource}=await import("../saas-ui-composer/components/content.mjs");
 const p=modes(request)[0],calls=[],options={open:v=>calls.push(v)};
 const columns={record:"SKU",title:"item",origin:"from",destination:"to"};
 const rows=[{SKU:0,item:"样本",from:"南",to:"北",get pii(){throw Error("不应读整行")}},
   {authorized:false,get SKU(){throw Error("不应读无权行")}}];
 const r=bindSource(p,rows,columns,options);
 assert.equal(r.content.rows.length,1);
 r.onEvent("navigate",{id:"open",value:"0"});
 assert.deepEqual(calls,[0]);
 for(const invalid of [{...columns,record:"from"},{...columns,title:"absent"},{}])assert.throws(()=>bindSource(p,rows,invalid,options));
 assert.throws(()=>bindSource(p,rows,columns,{...options,hiddenFields:["from"]}));
 assert.throws(()=>bindSource(p,rows,columns,{}));
 assert.deepEqual(modes({...request,bindings:{...bindings,extra:"成本"}}),[]);
});
test("保留维度约束和回执。已知用途下的不同组件均可达",()=>{
 const q={task:"trend",bindings:{time:"日期",group:"馆别",metric:"册数"},unit:"册",metricType:"count",exclusive:true,additive:true,count:14,grain:"day",groupCount:3};
 for(const id of ["chart-quality","chart-panels"]){
   assert(names(q).includes(id));
   for(const change of [{additive:false},{grain:"hour"},{sameUnit:false}])assert(!names({...q,...change}).includes(id));
 }
 const workflows=[["reassign","record sourceResource resource available version","res-transfer"],
   ["review-changes","record before after version","weft-impact"],
   ["zone-switch","zone enabled","motion-space"],["allocate-budget","budget group allocated","motion-cash"]];
 for(const [task,keys,id] of workflows){
   const req={task,bindings:Object.fromEntries(keys.split(" ").map(k=>[k,k])),events:["request","save"],write:true,receipt:true,authorized:true,unit:"小时",sameUnit:true};
   assert(names(req).includes(id),task);
   for(const change of [{receipt:false},{authorized:false},{readOnly:true},{events:[]}])assert(!names({...req,...change}).includes(id),id);
 }
});

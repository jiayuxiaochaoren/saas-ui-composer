"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const lib=require("../saas-ui-composer/scripts/library.js");
const {compose}=require("../saas-ui-composer/scripts/compose.js");
const plan=(evidence,access="review")=>compose({selectionMode:"business",role:"经办",entity:"工单",goal:"核对并办理",intent:"lookup",scene:{action:"compare"},access,evidence}).design.library;
const at=(l,k)=>l.automatic.find(r=>r.key===k);
const ids=s=>s.candidates.map(c=>c.id);
const schema={id:"工单号",status:"阶段"};
test("182 轻量分区不重复，别名保留权限，联合评分和回放相符",()=>{
 const page=plan({schema,actions:[{key:"open",target:"row",readOnly:true}]});
 for(const s of page.automatic){
   const scanned=[...s.checked,...s.scan.taskMismatch,...Object.keys(s.scan.missingRoles)];
   assert.equal(scanned.length,s.scan.total);
   assert.deepEqual(new Set(scanned),new Set(lib.profiles().filter(c=>c.auto).map(c=>c.id)));
   for(const p of s.plans)assert.equal(p.score,60+p.reasons.reduce((n,x)=>n+x.points,0));
 }
 assert.equal(at(page,"table").recommendedPlan,"ui-master-detail");
 assert.equal(at(page,"detail").id,"ui-master-detail");
 assert.equal(at(page,"detail").responsive.mobile,"ui-detail");
 assert(lib.reviewSelection(page.automatic,page.regions).ok);
 const s=structuredClone(page.automatic);s[0].scan.total--;
 assert(!lib.reviewSelection(s,page.regions).ok);
 const q={...at(page,"detail").request,bindings:{record:"工单号",product:"工单号",stage:"状态"}};
 assert.deepEqual(lib.match(q).scan.aliases,["product"]);
 assert.equal(lib.match(q,{hiddenFields:["product"]}).candidates.length,0);
 assert.equal(lib.match({...q,scope:"other"}).plans.some(p=>p.combineWith),false);
 assert.equal(lib.match({capability:"progress",bindings:{completed:"件",total:"件"}}).candidates.length,0);
});
test("182 完成比例来自同口径完整数据，重复冲突、未授权与残缺样本均不生成",()=>{
 const rows=[{id:"private-id",status:"private-stage"},{id:"second",status:"other"}];
 const e={schema,rows,complete:true,aggregates:[{key:"done",label:"已完成",totalLabel:"全部",unit:"张",distinct:"id",when:{field:"status",in:["private-stage"]}}]};
 const q=at(plan(e),"aggregate-done");
 assert.equal(q.id,"ui-progress");assert(!JSON.stringify(q).includes("private-"));
 for(const patch of [{rows:[]},{complete:false},{pagination:true},{schema:{id:"编号",status:{hidden:true}}},
   {rows:[...rows,{id:"private-id",status:"other"}]}])assert(!at(plan({...e,...patch}),"aggregate-done"));
});
test("182 只读核对保留动作归属，外部追溯逐项核验",()=>{
 const e={schema:{...schema,variant:"规格",quantity:{unit:"台"},available:{unit:"台"}},tasks:["pick"],
  actions:[{key:"open",target:"row",readOnly:true},{key:"send",target:"row",feedback:true,slots:["table"]}]};
 const l=plan(e),p=at(l,"picking");
 assert.equal(p.recommendedPlan,"ui-allocation");
 assert.equal(p.plans[0].props.checkOnly,true);
 assert.equal(at(l,"table").request.rowActions.length,2);
 assert.deepEqual(p.request.rowActions.map(a=>a.key),["open"]);
 assert(at(l,"feedback-send"));
 const link={schema:{id:"业务编号",related:{role:"related"}},relations:[{key:"src",operation:"trace",fields:["record","related"]}]};
 const trace=patch=>at(plan({...link,slots:{"relation-src":{external:true,...patch}}}),"relation-src");
 assert(!ids(trace({authorized:true})).length);
 assert(!ids(trace({events:["onExternal"]})).length);
 assert.equal(trace({authorized:true,events:["onExternal"]}).recommendedPlan,"ui-trace");
});
test("182 表头和分项整体比较，表单独立，单据禁止越权并保留数量约束",()=>{
 const e={surface:"form",schema,form:[{key:"due",type:"date"},{key:"name",type:"text"},
   ...["left","right"].map(key=>({key,type:"number",unit:"件",step:1,min:0}))],
   matrices:[{key:"qty",fields:["left","right"],editable:true,minTotal:1}],
   actions:[{key:"save",target:"form",feedback:true}]};
 const l=plan(e),unit=at(l,"matrix-qty");
 assert.equal(unit.id,"ui-document");assert.equal(unit.plans[0].props.matrix.dimensions[1].min,0);
 assert(at(l,"form-due").plans[0].props.enhanced);
 for(const key of ["detail","table","pagination","search","feedback"])assert(!at(l,key));
 assert(!at(plan(e,"read"),"matrix-qty"));
 for(const patch of [{target:"page"},{target:"row"},{receipt:false},{authorized:false},{readOnly:true}])
   assert(!ids(at(plan({...e,actions:[{...e.actions[0],...patch}]}),"matrix-qty")).includes("ui-document"));
 assert(!ids(lib.match(unit.request,{hiddenFields:["name"]})).includes("ui-document"));
 assert(!ids(at(plan({...e,slots:{"form-due":{visible:false}}}),"matrix-qty")).includes("ui-document"));
 const multi=plan({surface:"form",form:[{key:"period",type:"date-range",endName:"end"},{key:"tags",type:"multi"},{key:"dt",type:"datetime-local"}]});
 assert.equal(at(multi,"form-period").plans[0].props.endName,"end");
 assert(at(multi,"form-tags").plans[0].props.multiple);
 assert.equal(at(multi,"form-dt").plans[0].props.type,"datetime-local");
});

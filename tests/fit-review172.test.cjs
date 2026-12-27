const test=require("node:test");
const assert=require("node:assert/strict");
const gate=require("../saas-ui-composer/scripts/delivery-audit.js");
const {compose}=require("../saas-ui-composer/scripts/compose.js");
const fit=require("../saas-ui-composer/scripts/fit-review.js");

test("复算的字段不能错绑环图、无试接、误报失败或遗漏结构路径",async()=>{
 const brief={role:"计划员",entity:"数量",goal:"登记申请数量",access:"write",intent:"lookup",selectionMode:"business",
  evidence:{schema:{id:"单据编号"},form:[{key:"qty",type:"number",label:"数量"}]}};
 const {automatic}=compose(brief).design.library;
 const s=automatic.find(x=>x.key==="form-qty");
 const r={key:s.key,status:"project",kind:"field",source:"editor.js#quantity",selector:"[name=qty]",
  reason:"数量输入还需专用键盘确认",attempt:"隔离输入无法直接挂接原表单",candidate:s.id};
 const plan={businessReview:true,routes:["demo"],widths:[1440],pages:[{id:"demo",task:brief.goal,brief,automatic,
  states:["view"],regions:automatic.map(x=>x===s?r:{key:x.key,id:x.id})}]};
 assert.equal(gate.preflight(plan).ok,false);
 const receipt=await gate.measureTrial({candidate:s.id,mode:"structure",source:"test.cjs#keyboard",
   check:"专用回车确认",expected:true},()=>false);
 plan.trials={key:receipt};
 r.trials={structure:"key",mount:{skip:"必须留在原生表单"},behavior:{skip:"必须使用原生控件"}};
 assert.deepEqual(gate.preflight(plan).issues,[]);
 for(const bad of [{candidate:"ui-donut"},{candidate:undefined},{kind:undefined,candidate:undefined},
   {attempt:"未试用任何接入方式"},{trials:{mount:"key"}},{trials:{...r.trials,structure:{skip:"不支持当前格式"}}}]){
   const v=structuredClone(plan);
   Object.assign(v.pages[0].regions.find(x=>x.key===r.key),bad);
   assert.equal(gate.preflight(v).ok,false,JSON.stringify(bad));
 }
 receipt.actual="tampered";
 assert.equal(gate.preflight(plan).ok,false);
});
test("新版计划需要分组或自然高度理由，使用次数和局部适配分开",()=>{
 const p={routes:["demo"],layoutReview:true,widths:[390],pages:[{id:"demo",task:"复核对象",states:["one"],regions:[{id:"ui-table",key:"rows"}]}]};
 assert.ok(gate.preflight(p).issues.some(s=>s.includes("bands")));
 const x=fit.summarize([{id:"a",regions:[],automatic:[{key:"items",candidates:[{id:"ui-table",partial:true}],id:"ui-table"}]}],
   [{route:"a",key:"items",id:"ui-table",mode:"structure",category:"business"}]);
 assert.deepEqual([x.partial,x.partialOnly,x.matches,x.observed],[1,1,1,1]);
});

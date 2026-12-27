"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const {compose}=require("../saas-ui-composer/scripts/compose.js");
const lib=require("../saas-ui-composer/scripts/library.js");
const gate=require("../saas-ui-composer/scripts/delivery-audit.js");
const brief={
  role:"对账员",entity:"核销登记",goal:"按收付状态核对实际入账金额",intent:"lookup",scene:{action:"reconcile"},
  selectionMode:"business",fields:{record:"凭证号",group:"合同方",stage:"收付状态",metric:"成交额",time:"入账日"},
  evidence:{pagination:true,search:true,currency:"CNY"}
};
const selection=b=>compose(b).design.library;
function fixture(){
 const {automatic}=selection(brief);
 const regions=automatic.map(({key,id})=>({key,id}));
 return {businessReview:true,routes:["A"],widths:[1440],pages:[{id:"A",task:brief.goal,states:["view"],brief,automatic,regions,decisions:{}}]};
}
test("双向验收不接受删首轮、换无关组件、篡改评分或漏报新增位置",()=>{
 const original=fixture();
 assert.deepEqual(gate.preflight(original).issues,[]);
 for(const change of [
   p=>p.automatic.splice(p.automatic.findIndex(r=>r.key==="search"),1),
   p=>{p.regions.find(r=>r.key==="search").id="ui-progress";p.decisions.search="计划改用另一种方式呈现该信息"},
   p=>p.automatic[0].candidates[0].score++,
   p=>p.regions.push({key:"other",id:"ui-status"}),
   p=>delete p.brief, p=>p.brief.evidence.pagination=false
 ]) {
   const plan=structuredClone(original);
   change(plan.pages[0]);
   assert.equal(gate.preflight(plan).ok,false,String(change));
 }
 const r={key:"detailState",id:"ui-status",decision:"详情需要额外显示核销状态",need:{capability:"status",bindings:{stage:"收付状态"}}};
 original.pages[0].regions.push(r);
 assert.deepEqual(gate.preflight(original).issues,[]);
 assert.deepEqual(lib.reviewSelection(original.pages[0].automatic,original.pages[0].regions).added.map(r=>r.key),["detailState"]);
});
test("统计自动、追加、替换、明确关闭，旧空数组仍有效，摘要不产生分页",()=>{
 const metric={key:"gross",kind:"amount",fields:["metric"]};
 function run(config){return selection({...brief,scene:{...brief.scene,...config}})}
 const auto=run({metricsMode:"auto"});
 assert.equal(auto.automatic.find(x=>x.key==="amounts").bindings.stage,"收付状态");
 assert.equal(auto.automatic.find(x=>x.key==="amounts").id,"dc-money");
 assert.equal(auto.automatic.find(x=>x.key==="pagination").id,"list-pagination");
 for(const mode of ["append","replace"]){
    const {automatic}=run({metricsMode:mode,metrics:[metric]});
    assert.equal(automatic.some(r=>r.key==="amounts"),mode==="append");
    assert.equal(automatic.some(r=>r.key==="gross"),true);
 }
 for(const config of [{metricsMode:"off"},{metrics:[]}]){
   const r=run(config);
   assert(!r.automatic.some(x=>x.key==="amounts"));
   assert(r.warnings.some(s=>s.includes("关闭")));
 }
 assert(!selection({...brief,evidence:{summary:true,pagination:true}}).automatic.some(x=>x.key==="pagination"));
});
test("独立业务样例按实际币种核验，样本值不写入输出",()=>{
 const spec={...brief,fields:{...brief.fields,currency:"币种"},evidence:{
   schema:{currency:{role:"currency",label:"币种"},record:"凭证号"},rows:[{currency:"CNY",record:"绝不外传"},{currency:"USD"}]
 }};
 const p=compose(spec);
 assert(!JSON.stringify(p).includes("绝不外传"));
 assert(!p.design.library.automatic.some(x=>x.id==="dc-money"));
 const explicit=selection({...spec,scene:{action:"reconcile",metrics:[{key:"gross",kind:"amount",fields:["metric"]}]}});
 assert(!explicit.automatic.find(x=>x.key==="gross").candidates.some(c=>c.id==="card-texture"));
});
test("相同操作跨页保持一致，不同任务重复图形提供同位置候选",()=>{
 const row=(id,metric)=>({id,automatic:[{key:"main",capability:"ranking",bindings:{metric},candidates:[{id:"ui-ranking"},{id:"ui-table"}]}],
    regions:[{key:"main",id:"ui-ranking"},{key:"search",id:"ui-search"}]});
 const a=row("A","营业额");
 assert.deepEqual(lib.reviewPortfolio([a,row("B","营业额")]).warnings,[]);
 const checked=lib.reviewPortfolio([a,row("B","产量")]);
 assert.equal(checked.findings.length,1);
 assert.deepEqual(checked.findings[0].entries[0].alternatives,["ui-table"]);
});

"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const {compose}=require("../saas-ui-composer/scripts/compose.js");
const {recommend,reviewSelection,inspect}=require("../saas-ui-composer/scripts/library.js");
const report={
  role:"经营主管", entity:"销售分析", intent:"lookup", goal:"按日、渠道、款色定位销售来源",
  fields:{record:"单号",time:"开单日",metric:"销售额",group:"渠道",product:"款号",quantity:"件数",
    completed:"渠道销售额",total:"期间销售额"},
  scene:{action:"analyze",metrics:[{key:"sales",kind:"daily",fields:["time","metric"]}]}
};
const library=brief=>compose(brief).design.library;
const ids=items=>items.map(c=>c.id);

test("显式选型保留首轮渠道构成与统计卡，按款号排列的商品与渠道分开",()=>{
  const initial=library(report).automatic;
  const {scene,library:result}=compose({...report,regions:[{
    key:"channels",capability:"progress",fields:["completed","total"],from:"breakdown"
  }]}).design;
  assert.deepEqual(result.automatic,initial);
  assert.deepEqual(ids(result.items),["ui-progress"]);
  assert.deepEqual(ids(scene.cards[0].candidates),["live-income","ui-trend"]);
  const candidates=initial.find(r=>r.key==="breakdown").candidates;
  assert.equal(candidates[0].id,"ui-donut");
  assert.deepEqual(ids(candidates).sort(),["dc-money","ui-donut","ui-ranking","ui-table"]);
  assert.ok(candidates.every((c,i)=>i===0||c.score<=candidates[i-1].score));
  assert.equal(initial.find(r=>r.key==="ranking").bindings.product,"款号");
  assert.ok(result.selection.unselected.includes("ui-donut"));
  assert.ok(result.selection.issues.some(x=>x.includes("breakdown")));
  assert.equal(result.selection.rows.find(r=>r.key==="breakdown").finalId,"ui-progress");
  assert.equal(result.selection.ok,false);
});

test("改选只导入实际选择，首轮与最终记录独立，遗漏不能由另一处同名原件代替",()=>{
  const initial=library(report).automatic;
  const regions=initial.map(({key,capability,bindings})=>({key,capability,fields:Object.keys(bindings)}));
  const target=regions.find(r=>r.key==="breakdown");
  Object.assign(target,{key:"channels",from:"breakdown",choice:"ui-ranking"});
  const plan=library({...report,regions});
  assert.equal(plan.selection.ok,false);
  assert.ok(!ids(plan.items).includes("ui-donut"));
  target.reason="渠道贡献接近，需要逐项核对金额和顺序。";
  const final=library({...report,regions});
  assert.equal(final.selection.ok,true);
  assert.deepEqual(final.selection.unselected,["ui-donut"]);
  assert.equal(final.selection.rows.find(r=>r.key==="breakdown").reason,target.reason);
  final.regions[0].candidates.length=0;
  assert.ok(final.automatic[0].candidates.length>0);
  const kept=initial.filter(r=>r.key!=="period");
  assert.deepEqual(reviewSelection(initial,kept).unselected,["ui-segment"]);
  assert.equal(reviewSelection(initial,kept,{period:"采用页面已有日期预设，与全局期间联动。"}).ok,true);
  assert.equal(reviewSelection(initial,kept,{period:{key:"unknown",reason:target.reason}}).ok,false);
  assert.equal(reviewSelection([],kept).ok,false);
  assert.equal(reviewSelection(initial.map(({key,id})=>({key,id})),initial).ok,false);
  const changed=initial.map(r=>r.key==="period"?{...r,candidates:r.candidates.slice(0,1)}:r);
  assert.equal(reviewSelection(changed,initial).ok,false);
  const replaced=initial.map(r=>r.key==="period"?{...r,id:"ui-select"}:r);
  assert.equal(reviewSelection(replaced,replaced).ok,false);
});

test("候选仅按本位置字段、权限与布局匹配，不凑数，不导入参考项或候选外的预选",()=>{
  const picks=recommend("ranking",{product:"款号",metric:"销售额"});
  assert.deepEqual(ids(picks),["ui-ranking","ui-donut","dc-money","ui-table"]);
  for (const c of picks) {
    assert.ok(c.fit);
    assert.equal(inspect(c.id).usage,"component");
  }
  assert.deepEqual(ids(recommend("ranking",{product:"款号",metric:"签收率"})),["ui-ranking","ui-table"]);
  assert.deepEqual(ids(recommend("ranking",{product:"款号",metric:"销售额"},{layout:"chart"})),["ui-donut"]);
  assert.deepEqual(ids(recommend("donut",{group:"渠道",metric:"占比"})),[]);
  assert.deepEqual(ids(recommend("capacity",{used:"已用",capacity:"总量"})),["dc-capacity","ui-progress"]);
  assert.deepEqual(ids(recommend("pagination",{record:"单号"})),["list-pagination"]);
  assert.deepEqual(ids(recommend("amount-summary",{metric:"件数"})),[]);
  assert.deepEqual(ids(recommend("capacity",{used:"总量",capacity:"总量"})),[]);
  assert.deepEqual(ids(recommend("selection-demo",{})),[]);
  const regions=[{key:"period",capability:"segment",fields:["time"],choice:"ck-period"}];
  const result=library({...report,regions});
  assert.deepEqual(result.items,[]);
  assert.equal(result.regions[0].status,"adapt");
  assert.deepEqual(ids(result.regions[0].candidates),["ui-segment","ui-select"]);
});

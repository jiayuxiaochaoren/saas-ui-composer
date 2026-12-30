"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),path=require("node:path");
const skill=process.env.TEST_COMPOSER_DIR||path.resolve(__dirname,"../saas-ui-composer"),lib=k=>require(path.resolve(skill,"scripts",k));
const {design}=lib("design"),{guide}=lib("product");
const version="1.10.11";
test("11011 参照来自对象关系，根据数据关系选择参考方向",()=>{
 function reference(scopes,goal="后台"){
  const b={version,goal,scopes};
  const a=guide(b,{suggest:true}).routes[0].reference;
  assert.equal(design(b).plan.page.benchmark.id,a);
  return a;
 }
 const main={id:"main",primary:true,task:"浏览资产",object:"asset",fields:{resource:"资产",image:"封面"}};
 const metric={...main,fields:{...main.fields,quantity:"数量"}};
 assert.equal(reference({区:metric}),"ranked-object");assert.equal(reference({区:metric},"商贸"),"ranked-object");
 const trend={id:"history",task:"按天比较",fields:{time:"日期",metric:"次数"},grain:"day"};
 assert.equal(reference({区:main}),"reelink");
 assert.equal(reference({区:{...main,revisit:true},历史:trend}),"object-history");
 assert.equal(reference({趋势:trend}),"waveon");
 assert.equal(reference({区:{id:"money",task:"比较总量",fields:{total:"总数",used:"已用"},decisive:"total"}}),"commerce");
 assert.equal(reference({区:{id:"base",task:"对照预算",fields:{baseline:"基准",forecast:"预计",amount:"收入"}}}),"strata");
});
test("11011 视觉结论须包含可复核的第一眼、依据与下一步，脚本不打美感分",()=>{
 const assess=lib("page-evidence"),visual={status:"verified",revision:"q",reviewer:"B",source:"screen.png",findings:"通过"};
 const run=()=>assess({version,revision:"q",visual}).checks.visual;
 assert.equal(run(),"unverified");
 const prefixed=assess({version:"v"+version,revision:"q",visual});assert.equal(prefixed.checks.visual,"unverified");assert.equal(prefixed.checks.origin,"unverified");
 visual.findings={first:"预算差额",support:"目标与预计值共轴",next:"选日后能回查该期账单"};
 assert.equal(run(),"verified");
 visual.status="failed";assert.equal(run(),"failed");
});

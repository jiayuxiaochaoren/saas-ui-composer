"use strict";
const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
const root=process.env.TEST_COMPOSER_DIR||path.resolve(__dirname,'../saas-ui-composer');
const {design}=require(root+'/scripts/design'),{guide}=require(root+'/scripts/product');
const brief={goal:"查找记录，按对象回访档案和历史",frequency:"high",access:"local",version:"1.10.8",
 pages:{records:{name:"记录库",scopes:{记录:{id:"source",task:"搜索记录",fields:{record:"名称",query:"关键字"}}}},
  timeline:{name:"历程",scopes:{日志:{id:"events",fields:{time:"时间",event:"操作"}}}},
  team:{name:"团队",scopes:{成员:{id:"members",fields:{record:"姓名",owner:"主管"}}}}}};
test("1.10.8 详情全量编译，导引和运行时共用归属，菜单选择不受详情数量影响",()=>{
 const b=structuredClone(brief),ref=design(b,{}).plan;
 for(const id of ['object','history','analytics'])b.pages[id]={parent:"records",name:id,access:"read",scopes:{档案:{id:"profile",fields:{record:"对象",detail:"说明"}}}};
 const g=guide(b),n=design(b,{}).plan;
 assert.equal(g.product.navigation,guide(brief).product.navigation);
 assert.equal(n.page.navigation,ref.page.navigation);
 assert.equal(n.page.routes.length,6);
 for(const p of [g.routes,n.product.pages,n.page.routes])assert.deepEqual(p.map(r=>r.parent),[undefined,undefined,undefined,"records","records","records"]);
 assert.equal(n.page.routes[3].access,"read");
 assert.ok(n.page.routes[3].visible.includes("profile"));
});
test("拒绝缺失、循环、详情起始页、提升权限和旧版 parent",()=>{
 for(const cb of [b=>b.pages.team.parent="typo",b=>b.pages.team.parent="team",b=>b.pages.records.parent="team",b=>b.entry="team",b=>b.pages.records.access="read",b=>b.version="1.10.7"]){
  const b=structuredClone(brief);b.pages.team.parent="records";cb(b);
  for(const run of [guide,b=>design(b,{})])assert.throws(()=>run(b),/详情/);
 }
});

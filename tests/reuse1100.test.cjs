"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),path=require("node:path");
const root=process.env.TEST_COMPOSER_DIR||path.resolve(__dirname,"../saas-ui-composer");
const lib=id=>require(path.join(root,"scripts",id));
const {design}=lib("design");
const brief={version:"1.10.0",goal:"复查逐日数量并回看相关记录",access:"local",scopes:{
  统计:{id:"dates",task:"切换对比逐日趋势",primary:true,fields:{time:"日",metric:"数量",baseline:"上期"},grain:"day",count:14,optionCount:2,nonNegative:true},
  清单:{id:"items",task:"分页查阅记录",fields:{record:"编号",name:"名称"},count:35,pageSize:10,placement:"same"}
}};
const trend={key:"dates",capability:"trend",mode:"parts",parts:["ui-segment"],why:"需要在图中拖选起止点"};
const gap={kind:"interaction",field:"time",check:"确认拖动两个端点后都保留读数"};
const compile=(change,b=brief)=>design(b,{adapt:[change]}).plan.page;
test("1100 适配留存原始候选、同区依据和最终选用，旧版沿用原接口",()=>{
  const old=compile(trend,{...brief,version:"1.9.9"});
  assert.ok(!("candidates" in old));
  const before=design(brief).plan.page;
  const after=compile({...trend,gap});
  assert.deepEqual(after.reuse,old.reuse);
  assert.deepEqual(before.candidates.map(c=>c.id),after.candidates.map(c=>c.id));
  assert.equal(before.candidates.find(c=>c.id==="ui-trend").mode,"inline");
  const alternatives=after.candidates.filter(c=>!c.retained);
  assert.deepEqual(alternatives,[{key:"dates",id:"ui-trend",capability:"trend",mode:"parts",
    why:trend.why,source:"task",retained:false,gap}]);
  assert.ok(after.reuse.some(c=>c.id==="ui-segment"));
  assert.ok(!after.reuse.some(c=>c.id==="ui-trend"));
  assert.equal(compile({...trend,parts:undefined,mode:"inline"}).reuse.find(c=>c.id==="ui-trend").props.placement,"inline");
  assert.deepEqual(compile({...trend,capability:"range-plot"}).reuse,before.reuse);
  assert.equal(compile({...trend,gap:{kind:"space",field:"metric",check:"检查固定宽度",available:160,required:210}}).candidates.find(c=>!c.retained).gap.required,210);
  assert.deepEqual(compile({...trend,parts:undefined,mode:"custom",gap}).reuse,after.reuse);
});
test("1100 仅偏好、越区、冒名和杜撰空间缺口不能让匹配主体退出",()=>{
  for(const g of [undefined,null,{}, {...gap,kind:"style"},{...gap,field:"name"},{...gap,field:"constructor"},
    {...gap,check:" "},{...gap,check:trend.why},{...gap,kind:"space"},{...gap,kind:"space",available:220,required:170}]){
    assert.throws(()=>compile({...trend,gap:g}),/gap|空间缺口/);
  }
  const locked=structuredClone(brief);
  locked.scopes.统计.authorized=false;
  assert.throws(()=>design(locked),/当前角色可见/);
  assert.throws(()=>compile({...trend,gap},locked),/当前角色可见/);
});
test("1100 跨业务只读绑定与候选身份和原始来源一致",async()=>{
  const examples=await require("./fixtures/transfer.cjs").fixtures();
  const {projection}=lib("regional-match");
  assert.equal(examples.length,30);
  for(const {name,request:{bindings,operation,...facts},plans} of examples){
    const b={version:"1.10.0",access:"read",goal:"核对记录",scopes:{记录:{fields:bindings,task:"展示",...facts}}};
    const {plan}=design(b),[c]=plan.page.candidates;
    const mapping=projection(b,plan.parts[0]);
    assert.ok(plans.some(p=>p.id===mapping?.id),name);
    assert.ok(c.retained&&c.portable&&c.id===plan.parts[0].id&&c.key===plan.parts[0].region,name);
    assert.deepEqual(plan.page.reuse,design({...b,version:"1.9.9"}).plan.page.reuse,name);
  }
});
const engine=process.env.ORBIT_BROWSER;
if(engine)test("1100 实点须来自受信操作和完整原件，限定当前路由，不记录输入内容",async t=>{
  const browser=await require("playwright")[engine].launch({executablePath:process.env[engine.toUpperCase()+"_PATH"]});
  t.after(()=>browser.close());
  const page=await browser.newPage({reducedMotion:"reduce"});
  const plan=compile({...trend,gap});
  const controls=lib("offline-controls.cjs")(plan.reuse.map(r=>r.id));
  await page.setContent('<div class="o-page"><div class="o-shell"><aside data-o-nav></aside><main data-o-body><div data-o-layout><div data-o-region="dates"><p data-o-custom="trend">测试</p><div id="seg"></div></div><div data-o-region="items"><div id="table"></div><div id="pager"></div></div></div></main></div></div>');
  await page.addScriptTag({content:controls});
  await page.addScriptTag({content:lib("page-plan").bundle(plan)});
  await page.evaluate(()=>{
    const el=id=>document.getElementById(id);
    OrbitMount("ui-segment",el("seg"),{label:"条件",value:1,items:[{label:"甲",value:1},{label:"乙",value:2}]});
    OrbitMount("ui-table",el("table"),{rows:[{id:"sensitive-999"}],columns:[{key:"id",label:"编号",action:"open"}],readOnly:true});
    OrbitMount("list-pagination",el("pager"),{total:35,size:10});
  });
  const inspect=()=>page.evaluate(()=>OrbitCheck().reuse);
  const start=await inspect();
  assert.equal(start.candidates.length,4);assert.equal(start.planned.length,3);
  assert.equal(start.mounted.filter(x=>x.visible&&x.integrity).length,3);
  assert.deepEqual(start.interactions,[]);
  await page.locator("#seg button").last().evaluate(el=>el.click());
  assert.deepEqual((await inspect()).interactions,[]);
  await page.locator("#seg button").first().click();
  await page.locator("#table [data-row-select]").click();
  await page.locator("#pager [data-page-step=next]").click();
  const active=await inspect();
  assert.ok(!JSON.stringify(active).includes("sensitive-999"));
  assert.deepEqual(active.interactions,[
    {key:"dates",id:"ui-segment",type:"change"},{key:"items",id:"ui-table",type:"select"},
    {key:"items",id:"list-pagination",type:"change"}
  ]);
  await page.evaluate(()=>OrbitPage.apply({...OrbitPagePlan,route:"other"}));
  assert.deepEqual((await inspect()).interactions,[]);
  await page.locator("#seg [data-orbit-item]").first().evaluate(el=>el.dataset.orbitItem="ui-label");
  await page.locator("#seg button").last().click();
  const invalid=await inspect();
  assert.deepEqual(invalid.interactions,[]);
  assert.ok(invalid.issues.some(i=>i.code==="modified-original"));
});

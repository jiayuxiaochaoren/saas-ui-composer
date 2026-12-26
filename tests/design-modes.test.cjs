"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const {compose,describe,lockProject,workflowPresets} = require("../saas-ui-composer/scripts/compose.js");
const {resolve,forTemplate} = require("../saas-ui-composer/scripts/design-modes.js");
const agent={...workflowPresets.agent, projectMode:"new",theme:"ink"};
const board={...workflowPresets.collaboration,intent:"advance"};
test("不从行业、形状、语言、主题或形容词推断创意需求",()=>{
  for (const base of [agent,board]) for (const b of [{},{expression:"brand",theme:"glass"},
    {goal:"更高级更现代",preferences:{brandMotif:"折角",preferredExpression:"brand"}}]) {
    const p=compose({...base,...b});
    assert.equal(p.design.mode.effective,"modern");
    assert.equal(p.design.mode.maxFeatureAreas,0);
    assert.equal(p.design.brandGraphic.activeKey,null);
    assert.deepEqual(p.design.brandGraphic.variants,[]);
    assert.ok(!p.design.reuse.items.some(i=>/prism-(factory|spectrum|ring)|weft-(flow|ridge|swatches)/.test(i.id)));
    assert.doesNotMatch(describe(p),/图形推荐/);
  }
});
test("四档表达不改配色、任务、权限和实际状态，主图只能选一个",()=>{
  for (const [brief,keys] of [[agent,[null,null,"execution","spectrum"]],[board,[null,null,"flow","swatches"]]]){
    const plans=["classic","modern","brand","explore"].map(designMode=>compose({...brief,designMode}));
    assert.deepEqual(plans.map(p=>p.design.brandGraphic.activeKey),keys);
    assert.equal(new Set(plans.map(p=>p.design.mode.presentation)).size,4);
    assert.deepEqual(plans.map(p=>p.design.mode.maxFeatureAreas),[0,0,1,1]);
    for (const p of plans){
      assert.deepEqual(p.palette.colors,plans[0].palette.colors);
      assert.deepEqual(p.brief.fields,plans[0].brief.fields);
      assert.equal(p.permission,plans[0].permission);
      assert.equal(p.layout,plans[0].layout);
      assert.ok(describe(p).includes(p.design.mode.name));
    }
  }
});
test("页面上限、证据不足与排除项先于特色请求，普通页面不能升级",()=>{
  for (const pageType of ["ledger","settings","log","review","form"]){
    const p=compose({...agent,pageType,designMode:"explore"});
    assert.equal(p.design.mode.effective,"classic");
    assert.equal(p.design.mode.pageType,pageType);
    assert.equal(p.design.brandGraphic.mode,"none");
    assert.ok(p.design.mode.reason);
  }
  for (const options of [{pageType:"list"},{pageType:"detail"},{volume:"large"},{device:"mobile"},
    {preferences:{brandPages:[]}},{preferences:{avoidExpressions:["brand"]}},{frequency:"high"}]) {
    const p=compose({...agent,designMode:"brand",...options});
    assert.equal(p.design.mode.effective,"modern");
    assert.equal(p.design.brandGraphic.activeKey,null);
  }
  assert.equal(compose({...agent,intent:"lookup",pageType:"overview",designMode:"brand"}).design.mode.effective,"classic");
  assert.equal(resolve({requested:"classic",pageType:"execution"}).effective,"classic");
  assert.equal(forTemplate("agent","runs","explore").effective,"classic");
  assert.equal(forTemplate("project","board","modern").effective,"modern");
  assert.equal(forTemplate("launch","overview","brand").effective,"brand");
  const p=compose({role:"售后",entity:"每日记录",goal:"核对数量",intent:"analyze",fields:{metric:"数量"},designMode:"brand"});
  assert.equal(p.design.mode.maxFeatureAreas,0);
});
test("确认的视觉基准可序列化、本页试用不写回、继承时不带业务和权限",()=>{
  const p=compose({...agent,designMode:"explore",expression:"airy",preferences:{
    designMode:"brand",brandPages:["execution"],preferredExpression:"refined",dislikes:["霓虹"],brandMotif:"棱镜"}});
  const system=lockProject(p,{navigation:"一级侧栏",type:"沿用既有字阶"});
  assert.equal(system.preferences.designMode,"brand");
  assert.equal(system.preferences.preferredExpression,"refined");
  assert.equal(system.designLock.navigation,"一级侧栏");
  assert.ok(!JSON.stringify(system).includes(agent.goal));
  const original=JSON.stringify(system);
  const next={...agent,system,theme:"glass",access:"read",style:"soft",preferences:{designMode:"explore"}};
  for (const [options,effective] of [[{},"brand"],[{designMode:"classic"},"classic"],[{intent:"lookup"},"classic"],
      [{pageType:"analysis"},"modern"],[{designMode:"explore"},"explore"],[{},"brand"]]){
    const plan=compose({...next,...options});
    assert.equal(plan.design.mode.effective,effective);
    assert.deepEqual(plan.design.system,system);
    assert.equal(plan.design.style.key,p.design.style.key);
    assert.equal(plan.permission,"read");
    assert.equal(plan.design.expression.key,"refined");
    assert.equal(JSON.stringify(system),original);
  }
  assert.equal(lockProject(compose({...agent,designMode:"brand"})).preferences.designMode,"modern");
  assert.throws(()=>lockProject(compose(next)),/解/);
  assert.throws(()=>lockProject(p,{badKey:"unknown"}),/designLock/);
});
test("拒绝不支持的模式、页面和项目范围",()=>{
  for (const options of [{designMode:"custom"},{designMode:null},{pageType:["analysis"]},
    {preferences:{designMode:"custom"}},{preferences:{brandPages:"all"}},{preferences:{brandPages:["invalid"]}}]){
    assert.throws(()=>compose({...agent,...options}),/designMode|brandPages|pageType/);
  }
});

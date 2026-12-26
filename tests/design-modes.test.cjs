"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const {compose,describe,lockProject,workflowPresets,templates} = require("../saas-ui-composer/scripts/compose.js");
const {themes} = require("../saas-ui-composer/scripts/themes.js");
const {resolve,forTemplate} = require("../saas-ui-composer/scripts/design-modes.js");
const agent={...workflowPresets.agent, projectMode:"new",theme:"ink"};
const board={...workflowPresets.collaboration,intent:"advance"};
const active = p => p.design.mode.benchmarks.filter(ref => ref.active).map(ref=>ref.key);
test("现代精致沿用实际主题，只参考电商的层级与当前明暗材质",()=>{
  for (const [theme,palette] of Object.entries(themes)){
    const p=compose({...templates.commerce,theme,projectMode:"new"});
    const dark=palette.mode==="dark";
    assert.deepEqual(active(p),["commerce",dark?"glass":"ink"],theme);
    assert.equal(p.design.mode.benchmarks.length,3);
    assert.equal(p.design.system.brand,palette.tokens.primary);
    assert.equal(p.design.system.canvas,palette.tokens.canvas);
    const rules=describe(p).split("\n").filter(line=>line.startsWith("审美基准"));
    assert.equal(rules.length,2);
    assert.match(rules[0],/电商仪表盘.*主图与明细.*双强调/);
    assert.ok(rules[1].includes(dark?"黑透白":"白透黑"));
    assert.doesNotMatch(rules.join(""),/#[a-f0-9]{6}|酸黄绿/i);
    assert.ok(p.design.acceptance.quality.some(item=>item.includes("悬停相邻项")));
  }
});
test("项目锁定与页面限制优先，其他模式不添加现代精致的要求",()=>{
  const custom={name:"夜间经营",canvas:"#16111A",ink:"#FFF9F3",brand:"#ED9B97",controlHeight:40};
  const p=compose({...templates.commerce,projectMode:"existing",system:custom});
  const system=lockProject(p);
  const locked=compose({...agent,system,theme:"ink"});
  assert.deepEqual(active(locked),["commerce","glass"]);
  for(const [key,value] of Object.entries(custom)) assert.equal(locked.design.system[key],value);
  assert.deepEqual(active(compose({...agent,designMode:"brand",pageType:"detail"})),["commerce","ink"]);
  for (const b of [{...templates.commerce,intent:"triage"}, {...templates.commerce,intent:"lookup"},
    ...["classic","brand","explore"].map(designMode=>({...agent,designMode}))]){
    const trial=compose(b);
    assert.deepEqual(trial.design.mode.benchmarks,[]);
    assert.doesNotMatch(describe(trial),/审美基准 · /);
  }
});
test("单个控件、局部修改和缺少比较字段的页面保持原有范围",()=>{
  const widget=compose({...templates.commerce,component:{name:"开关",kind:"switch"}});
  assert.match(widget.design.mode.benchmarks[0].rule,/只对齐控件内/);
  const edit=compose({...templates.commerce,designRequest:"只修按钮错位",revisionLevel:"L1"});
  assert.match(edit.design.mode.benchmarks[0].rule,/指定部位/);
  assert.match(edit.design.mode.benchmarks.find(ref=>ref.active&&ref.key!=="commerce").rule,/试排/);
  const {group,...fields}=templates.commerce.fields;
  const single=compose({...templates.commerce,fields});
  assert.match(single.design.mode.benchmarks[0].rule,/微强调/);
});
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

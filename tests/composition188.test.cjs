"use strict";
const {test}=require("node:test"), assert=require("node:assert/strict");
const {compose,describe,lockProject,reviewVariants}=require("../saas-ui-composer/scripts/compose");
const {reviewPortfolio,designAlternative}=require("../saas-ui-composer/scripts/library");
const similarity=require("../saas-ui-composer/scripts/layout-similarity");
const schema={id:"编号",resource:"资源",start:"开始",end:"结束",stage:"状态",group:"分组",
  metric:"读数",time:"观测日",dependency:"前序键",alert:"异常",title:{role:"title",label:"名称"}};
const actions=[{key:"open",target:"row",readOnly:true},{key:"update",target:"row",authorized:true,receipt:true},
  {key:"unknown",target:"row",receipt:true},{key:"export",target:"page",readOnly:true}];
const brief={role:"操作人",entity:"对象",intent:"lookup",goal:"按资源核对占用和空闲时间",
  selectionMode:"business",access:"read",evidence:{schema,actions}};
const run=(options={})=>compose({...brief,...options});

test("188 先定业务关系，再决定主体和表现，保留记录复核入口",()=>{
  const p=run(),s=p.design.layoutStudy;
  assert.equal(p.layout,"occupancy");
  assert.equal(p.rendererFamily,"table");
  assert.equal(s.applied,true);
  assert.equal(s.model.objectKey,"record");
  assert.deepEqual(s.model.relation.axes,["resource","start","end"]);
  assert.equal(p.pageLayout.structure,p.design.scene.layout);
  assert.equal(p.design.scene.action,"occupancy");
  assert.equal(s.origin,"need-occupancy");
  assert.equal(p.design.mode.pageType,"workspace");
  assert.equal(p.design.expression.key,"instrument");
  assert(p.design.library.automatic.find(r=>r.key==="table")?.id);
  const region=p.design.library.contentPlan.find(r=>r.key===s.origin);
  assert.deepEqual(region.design.layoutStudy.model,s.model);
  assert.equal(p.design.composition.primary.key,s.shortlist[0].key);
  assert.deepEqual(p.design.composition.alternatives.map(c=>c.key),s.shortlist.slice(1).map(c=>c.key));
  assert.equal(p.design.hierarchy.primary.title,s.model.relation.title);
  assert.equal(p.main,s.shortlist[0].structure);
  assert.match(describe(p),/结构试排 · [456] 种思路，3 种待渲染/);
  const renamed=run({role:"另一个角色",entity:"另一类对象",theme:"glass",expression:"japanese"});
  assert.deepEqual(renamed.design.layoutStudy,s);
  assert.equal(renamed.design.visualDirection.expression,"japanese");
  for(const [goal,kind] of [["从前序依赖检查下游影响","dependency"],["按资源检查冲突","conflict"],
    ["核对异常和处置依据","triage"],["查看读数变化趋势","trend"],["查找对象编号","identify"]]){
    const x=run({goal});
    assert.equal(x.design.layoutStudy.model.relation.kind,kind);
    assert.equal(x.layout,kind);
  }
});

test("188 同一范围试排，所有字段与授权都保留，入围方案按分组、证据、联动和实际路径区分",()=>{
  const p=run({goal:"逐项比较不同对象的读数",access:"write"});
  const {model,ideas,shortlist,constraints}=p.design.layoutStudy;
  assert(ideas.length>=4&&ideas.length<=6);
  assert.equal(shortlist.length,3);
  assert.deepEqual(model.actions.map(a=>a.key),["open","update"]);
  assert.deepEqual(model.actions,constraints.actions);
  for(const property of ["grouping","evidencePosition","links","actionPath"]){
    assert.equal(new Set(shortlist.map(c=>JSON.stringify(c[property]))).size,3,property);
  }
  for(const idea of ideas){
    assert.equal(idea.permission,p.permission);
    assert.deepEqual(new Set(idea.regions.flatMap(r=>r.fields)),new Set(model.roles));
    assert.deepEqual(idea.regions.flatMap(r=>r.actionKeys),["open","update"]);
    assert.deepEqual(idea.desktop.flat(),idea.compact);
    assert(idea.tracks.every(row=>row.reduce((n,v)=>n+v)===12));
    assert(idea.actionPath.includes("receipt"));
    const main=idea.regions.find(r=>r.emphasis==="primary");
    assert(model.judgment.every(k=>main.fields.includes(k)));
  }
  for(const [i,a] of shortlist.entries())for(const b of shortlist.slice(i+1)){
    const result=similarity.compare(a,b);
    assert(!result.nearDuplicate);
    assert(result.changed.length>=3);
  }
  const read=run({goal:"逐项比较不同对象的读数"}).design.layoutStudy;
  assert.deepEqual(read.model.actions.map(a=>a.key),["open"]);
  assert(read.ideas.every(c=>!c.actionPath.includes("receipt")));
});

test("188 权限、原始值、数字标识、密度与不充分证据互不混用",()=>{
  const rows=Array.from({length:35},(_,i)=>({id:i,resource:i,stage:i%2,group:i%5,time:i,metric:i,
    title:"private-row-value-0123456789-not-a-label"}));
  rows.push({id:51,authorized:false});
  const plan=run({goal:"比较不同观测日的读数",evidence:{schema,rows}});
  const {model}=plan.design.layoutStudy;
  assert.equal(model.density,"compact");
  assert.equal(model.profile.count,35);
  assert.deepEqual(model.types.numeric,["metric"]);
  assert.doesNotMatch(JSON.stringify(plan),/private-row-value/);
  const denied=run({evidence:{schema:{...schema,end:{label:"不可见端点",authorized:false}}}});
  assert.equal(denied.design.layoutStudy.shortlist.length,0);
  assert.match(denied.design.layoutStudy.limitation,/缺少/);
  assert.doesNotMatch(JSON.stringify(denied.design.layoutStudy),/不可见端点/);
  const only=run({goal:"核对编号",evidence:{schema:{id:"编号"}}});
  assert.equal(only.design.layoutStudy.ideas.length,1);
  assert.match(only.design.layoutStudy.limitation,/仅有 1/);
  assert(!only.design.composition.alternatives.length);
  const narrow=run({device:"mobile"}).design.layoutStudy;
  assert(narrow.ideas.every(c=>c.desktop.every(row=>row.length===1)));
  assert(!run({goal:"核对状态，无需推断依赖"}).design.layoutStudy.model.relation.axes.includes("dependency"));
  const hidden=designAlternative({key:"custom",requiresMask:true,bindings:{record:"内部键",title:"私密内容"}},
    {goal:"按名称查找对象"});
  assert(!hidden.layoutStudy.ideas.length);
  assert.doesNotMatch(JSON.stringify(hidden.layoutStudy),/内部键|私密内容/);
});

test("188 仅推荐首选结构仍保留业务关系，锁定和局部优化不重排",()=>{
  const p=run({theme:"paper"}),single=run({compareLayouts:false});
  assert.equal(single.layout,p.layout);
  assert.equal(single.design.layoutStudy.shortlist.length,1);
  assert.equal(single.design.composition.alternatives.length,0);
  const system=lockProject(p);
  const retained=run({system,theme:"glass",preferences:{preferredExpression:"nordic"}});
  assert.deepEqual(retained.design.system,system);
  assert(retained.design.visualDirection.locked);
  assert.equal(retained.design.layoutStudy.ideas.length,0);
  const local=run({designRequest:"只改间距"});
  assert.equal(local.design.layoutStudy.ideas.length,0);
  assert.equal(run({component:{name:"开关",kind:"switch"}}).design.layoutStudy,undefined);
});

test("188 微移、换色、改标题和换稿名都不能通过查重，实测区域和语义可分别比较",()=>{
  const [a,b]=run().design.layoutStudy.shortlist;
  const atoms=[["text",0,0,4,1],["text",0,4,5,1],["text",0,8,5,1],["control",11,10,3,2]];
  const shifted=atoms.map(([kind,x,y,w,h])=>[kind,x+1,y+1,w,h]);
  const other=[["text",8,0,8,2],["text",9,6,6,1],["text",5,14,8,1],["control",0,0,5,1]];
  assert(similarity.compare({atoms},{atoms:shifted}).nearDuplicate);
  assert(!similarity.compare({atoms},{atoms:other}).nearDuplicate);
  assert(similarity.compare({...a,key:"renamed",structure:"另一稿",color:"blue"},a).nearDuplicate);
  assert(similarity.compare({atoms,composition:a},{atoms:shifted,composition:b}).nearDuplicate);
  assert(!similarity.compare({layout:"a"},{layout:"b"}).comparable);
  const sample={focus:"A",entry:"A",structure:"A",palette:"light",actions:["open"],state:{},records:[]};
  const check=reviewVariants([{...sample,name:"X",atoms},{...sample,name:"Y",structure:"B",entry:"B",atoms:shifted}]);
  assert(!check.pass);
});

test("188 各项目可使用独立区域名，同任务一致无需重做，跨断点单列",()=>{
  const [c]=run().design.layoutStudy.shortlist;
  const pages=["a","b","c","d"].map((project,i)=>({project,id:"main",regions:[{
    key:"custom-"+i,status:"project",width:i===3?390:1280,task:i<2?"inspect":"trace",composition:c
  }]}));
  const result=reviewPortfolio(pages);
  assert.equal(result.layouts.pairs.length,3);
  assert.equal(result.layouts.skipped.length,3);
  assert.equal(result.warnings.length,2);
  assert(result.layouts.pairs.find(p=>p.sameTask&&!p.flag));
});

test("188 离线编排器按实际构图展示可选草图，窄屏无横向溢出",{skip:!process.env.ORBIT_BROWSER},async t=>{
  const browser=await require("playwright")[process.env.ORBIT_BROWSER].launch({executablePath:process.env[(process.env.ORBIT_BROWSER).toUpperCase()+"_PATH"]});
  t.after(()=>browser.close());
  const page=await browser.newPage();
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.goto(require("node:url").pathToFileURL(require("node:path").resolve(__dirname,"../index.html")).href+"?tool=planner");
  const seed={role:brief.role,entity:brief.entity,goal:brief.goal,intent:"lookup",fields:{record:"编号",...Object.fromEntries(
    ["start","end","resource","group","stage"].map(k=>[k,schema[k]]))}};
  await page.evaluate(seed=>planner(seed),seed);
  assert.equal(await page.locator("#result [aria-label=结构草图]").count(),3);
  await page.locator(".layout-option").evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  for(const width of [320,390,768,1280]){
    await page.setViewportSize({width,height:900});
    assert.deepEqual(await page.locator("#result,#sheet,.layout-option,[aria-label=结构草图]")
      .evaluateAll(xs=>xs.filter(x=>x.scrollWidth>x.clientWidth+1||x.innerText.includes("undefined")).map(x=>x.className)),[]);
  }
  await page.locator(".visual-form").evaluate(n=>n.open=true);
  await page.selectOption('[name="compareLayouts"]',"off");
  assert.equal(await page.locator("#result [aria-label=结构草图]").count(),1);
  assert.deepEqual(errors,[]);
});

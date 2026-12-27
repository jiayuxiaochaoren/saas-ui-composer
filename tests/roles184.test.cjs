"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const {inventory}=require("../saas-ui-composer/scripts/surface-inventory.js");
const {compose}=require("../saas-ui-composer/scripts/compose");
const library=require("../saas-ui-composer/scripts/library");
const archive=require("./fixtures/briefs.cjs");
const pages=id=>structuredClone(archive.find(e=>e.id===id));
const modes=h=>library.match(h).plans.filter(p=>p.portable);
const role={task:"gallery",bindings:{record:"资产号",preview:"外观图",stage:"阶段"},hasNavigation:true};
test("图册、表格、确认和回执使用独立位置，父级只读阻断子级写入",()=>{
  const page=pages("assets"),form=pages("create-assets");
  page.brief.evidence.views=["gallery",{key:"list"},{key:"board",authorized:false}];
  form.brief.evidence.actions=[{key:"reset",label:"重置样本",target:"form",confirm:true,receipt:true,feedback:true,authorized:true}];
  page.surfaces=[{state:"confirm",layer:"dialog",brief:form.brief}];
  const marks=["gallery","list"].map(view=>({route:"assets",visible:true,view,layer:"page"}));
  marks.push({route:"assets",state:"confirm",visible:true,layer:"dialog",actions:["reset"],slots:["confirm-reset","feedback-reset"]});
  const output=inventory([page],marks);
  assert.deepEqual(output.issues,[]);
  assert(!output.pages[0].automatic.some(s=>s.key==="board"));
  const rows=output.pages[1].automatic;
  assert.equal(rows.find(x=>x.key==="actions").request.submitKey,"reset");
  assert(rows.find(x=>x.key==="confirm-reset").candidates.some(c=>c.id==="fk-guard"));
  assert(!inventory([page],marks.slice(1)).ok);
  assert(!inventory([page],marks.slice(0,2)).ok);
  page.brief.access="read";
  const no=inventory([page],marks);
  assert(!no.ok);
  assert(!no.pages[1].automatic.some(s=>s.request.write || s.key==="confirm-reset"));
});
test("仅限确认允许的内容、动作与同口径数据。图文导航不能替代写入",()=>{
  assert(modes(role).length);
  for(const x of [{permission:"none"},{hiddenFields:["外观图"]},{visible:false},{events:[]},{write:true},{requiresMask:true},
    {rowActions:[{key:"approve",readOnly:false}],permission:"write"},{container:"chart"}])
    assert.deepEqual(modes({...role,...x}),[],JSON.stringify(x));
  const summary={task:"amount-summary",bindings:{metric:"支出"},metricType:"amount",currency:"EUR"};
  assert(modes(summary).every(p=>p.fit==="partial"));
  for(const x of [{mixedCurrency:true},{additive:false},{sensitive:true},{metricType:"rate"}])
    assert.deepEqual(modes({...summary,...x}),[]);
  const trend={task:"trend",bindings:{metric:"入库数",time:"登记日"},metricType:"count",grain:"day"};
  assert(modes(trend).length===2 && modes(trend).every(p=>p.fit==="partial"));
  assert(!modes({...trend,count:32}).length);
  assert(!modes({...trend,nonNegative:false}).length);
  assert(!modes({task:"capacity",bindings:{capacity:"上限",used:"使用"},sameUnit:true,numeratorUnit:"m",denominatorUnit:"kg"}).length);
});
test("预警按对象去重，拒绝字符串判定，保留零值和禁用对象",async()=>{
  const {bindContent}=await import("../saas-ui-composer/components/content.mjs");
  const plan=modes({task:"overdue",bindings:{resource:"仪器编号",alert:"需维护"},statistic:true})[0];
  const chosen=[],opts={open:v=>chosen.push(v)};
  const rows=[{resource:0,alert:true},{resource:0,alert:true},{resource:2,alert:false},{resource:4,alert:true,authorized:false}];
  const state=bindContent(plan,rows,opts);
  assert.equal(state.content.value,1);
  state.onEvent("request",{id:"open",value:"alert"});
  state.onEvent("navigate",{id:"open",value:"alert"});
  assert.deepEqual(chosen,[[0]]);
  const locked=bindContent(plan,[...rows,{resource:5,alert:true,busy:true}],opts);
  assert.equal(locked.content.value,2);
  assert(locked.content.disabled);
  locked.onEvent("navigate",{id:"open",value:"alert"});
  assert.equal(chosen.length,1);
  assert.throws(()=>bindContent(plan,[{resource:1,alert:"false"}],opts),/布尔/);
  const q=modes(role)[0],row={record:0,stage:"入库",preview:"image.png",disabled:true};
  assert.throws(()=>bindContent(q,[row,row],opts),/唯一/);
  const g=bindContent(q,[row],opts);
  g.onEvent("navigate",{id:"open",value:"0"});
  assert.equal(chosen.length,1);
  assert.throws(()=>bindContent(q,[row],{...opts,hiddenFields:["stage"]}),/不可见/);
});
test("固定业务首轮能从声明的图册和详情生成双向联动，改换范围后不再合并",()=>{
  const out=compose(pages("assets").brief).design.library.automatic;
  for(const key of ["gallery","detail"]){
    const r=out.find(x=>x.key===key),linked=r.plans.find(x=>x.component==="ui-master-detail");
    assert.equal(linked.props.masterView,"gallery");
    assert.equal(linked.combineWith,key==="gallery"?"detail":"gallery");
    assert(!library.match({...r.request,scope:"other"}).plans.some(x=>x.component==="ui-master-detail"));
  }
});
test("馆藏业务简报的候选覆盖、局部展示和业务操作分开统计",()=>{
  const rows=archive.flatMap(({brief})=>compose(structuredClone(brief)).design.library.automatic),f=library.funnel(rows);
  assert.equal(f.slots.total,rows.length);
  assert.equal(f.slots.none,0);
  assert(f.checked>=20 && f.candidates>=18 && f.slots.single<=24);
  assert(f.checked>=f.candidates && f.candidates>=f.top);
  assert.equal(rows.filter(s=>s.key==="exception-count"&&s.plans.some(p=>p.portable?.kind==="flag")).length,1);
  const groups=library.breakdown(rows);
  assert.equal(groups.single.length,f.slots.single);
  assert.equal(groups.tasks.reduce((n,t)=>n+t.total,0),rows.length);
  assert(groups.partial.length);
});
test("独立展示区以角色选型。档案、设备与商品换字段名后使用相同原件，隐藏一列不自动降级",()=>{
  const runs=[["档案","馆藏签","扫描件"],["设备","资产码","铭牌照"],["商品","款号","服装图"]].map(([entity,id,preview])=>{
    const brief={role:"管理员",entity,goal:"查看"+entity,selectionMode:"business",intent:"lookup",access:"read",evidence:{
      schema:{reference:{role:"record",label:id},picture:{role:"preview",label:preview}},
      presentations:[{key:"archive",roles:["record","preview"]}],slots:{"display-archive":{events:["onOpen"]}}
    }};
    const result=()=>compose(structuredClone(brief)).design.library.automatic.find(x=>x.key==="display-archive");
    const s=result();
    assert.deepEqual(s.bindings,{record:id,preview});
    brief.evidence.events=[];
    assert.equal(result().plans.length,0);
    brief.evidence.schema.picture.hidden=true;
    assert.equal(result(),undefined);
    return s.recommendedPlan;
  });
  assert.deepEqual(runs,Array(3).fill("res-cards:content"));
});
test("六类只读展示按完整角色集直接匹配，显式要求写入、额外字段、币种或比较时不冒充完整解法",async()=>{
  const {bindContent}=await import("../saas-ui-composer/components/content.mjs");
  const cases=[
    ["pictures",{record:"书目",preview:"封面"},{events:["onOpen"]},[{record:"P",preview:"cover.png"}]],
    ["scalar",{value:"海拔"},{metricType:"number",unit:"米"},[{value:650}]],
    ["flag",{resource:"供水点",alert:"需复查"},{fieldMeta:{alert:{type:"boolean"}},events:["navigate"]},[{resource:0,alert:true}]],
    ["scale",{used:"实装",capacity:"限量"},{fieldMeta:{used:{unit:"kg"},capacity:{unit:"kg"}}},[{used:0,capacity:24}]],
    ["groups",{group:"馆区",count:"在架"},{exclusive:true,events:["onOpen"],fieldMeta:{count:{type:"integer"}}},[{group:"南库",count:56}]],
    ["series",{metric:"产量",time:"批次"},{metricType:"quantity",grain:"day"},[{metric:0,time:"D1"},{metric:311,time:"D2"}]],
  ];
  const ids=new Set();
  for(const [kind,bindings,opts,data] of cases){
    const h={task:"presentation",bindings,...opts},plans=modes(h);
    assert(plans.length,kind);
    for(const p of plans){
      assert.equal(p.portable.kind,kind);
      assert.equal(p.fit,"full");
      ids.add(p.component);
      assert(bindContent(p,data,{open(){}}).readOnly);
    }
    for(const change of [{compare:true},{write:true},{events:["onSubmit"]},{requiresMask:true},
      {bindings:{...bindings,owner:"归属人"}},{authorized:false}]){
      assert.deepEqual(modes({...h,...change}),[],kind);
    }
  }
  assert.deepEqual([...ids].sort(),["card-solid","card-texture","card-cutout","card-integrated","card-gradient","card-glow","res-cards","widgets","dc-flag","dc-capacity","pk-storage","res-location","ops-deadlines"].sort());
  for(const change of [{metricType:"string"},{metricType:"money"},{metricType:"money",mixedCurrency:true,currency:"JPY"}])
    assert.deepEqual(modes({task:"presentation",bindings:{value:"读数"},...change}),[]);
  assert.deepEqual(modes({task:"presentation",bindings:{used:"在库",capacity:"总量"},fieldMeta:{used:{unit:"件"},capacity:{unit:"千克"}}}),[]);
});

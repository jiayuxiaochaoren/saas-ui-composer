"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {readFileSync} = require("node:fs");
const {runInNewContext} = require("node:vm");
const matcher = require("../saas-ui-composer/scripts/matching.js");
const {capabilities} = require("../saas-ui-composer/scripts/library.js");
const resolve = (capability, bindings, extra = {}, ctx = {}) =>
  matcher.match(capabilities, {key:"slot", capability, bindings, ...extra}, ctx);
const ids = (...args) => resolve(...args).candidates.map(c=>c.id);

test("全库登记用途和真实接入边界，不把仅供参考或固定样例导入业务", () => {
  const profiles = matcher.profiles(capabilities);
  assert.deepEqual(profiles.map(p=>p.id),capabilities.filter(c=>c.usage==="component").map(c=>c.id));
  assert.equal(profiles.length,109);
  assert.equal(new Set(profiles.map(p=>p.id)).size,profiles.length);
  for (const p of profiles) {
    assert.ok(p.tasks.includes(p.capability) && p.requires.length && p.limits,p.id);
    const b = Object.fromEntries(p.requires[0].map(k=>[k,k==="metric"?"成交额":k==="time"?"日期":k]));
    const h = {groupCount:3,count:p.id==="motion-space"?3:14};
    if (["card-integrated","dc-wait"].includes(p.id)) h.grain="hour";
    if (["ops-deadlines","ops-exceptions"].includes(p.id)) {
      Object.assign(h,{deadlineGrain:"minute",nowGrain:"minute",sameDay:true});
      if(p.id==="ops-exceptions") Object.assign(h,{permission:"write",
        rowActions:["claim","release"].map(operation=>({operation,key:operation,readOnly:false,receipt:true}))});
    }
    if (p.id==="ui-master-detail") b.stage="状态";
    if (p.id==="ui-document") h.columns=[{name:"qty",label:"数量"}];
    if (p.id==="ui-allocation") h.sameUnit=true;
    const out = resolve(p.capability,b,h);
    if (p.auto) assert.ok(out.candidates.some(c=>c.id===p.id),p.id);
    else assert.ok(out.rejected.some(c=>c.id===p.id && c.reason.includes(p.limits)),p.id);
  }
  assert.ok(!ids("bounded-check",{value:"可见分组"}).includes("tk-cap"));
  assert.ok(!ids("selection-demo",{record:"序号"}).length);
  assert.deepEqual(ids("text-input",{value:"摘要"}),["ui-field"]);
});

test("按任务多对多比较，金额同义词、计件主读数、比率和收付分组互不混用", () => {
  const b = {group:"区域",metric:"销售额",record:"单号"};
  const cash = {stage:"收付状态",metric:"记账金额",record:"业务编号"};
  assert.deepEqual(ids("ranking",b),ids("ranking",{...b,metric:"成交额"}));
  assert.deepEqual(ids("donut",b),["ui-donut","ui-ranking","dc-money","ui-table"]);
  assert.equal(ids("group-amounts",cash,{task:"reconcile"})[0],"dc-money");
  assert.equal(ids("group-amounts",{direction:"方向",metric:"金额"})[0],"dc-money");
  assert.deepEqual(ids("ranking",{product:"型号",metric:"出库件数"}),["ui-ranking","ui-donut","ui-table"]);
  const result=resolve("ranking",{...b,metric:"完工率"});
  assert.deepEqual(result.candidates.map(c=>c.id),["ui-ranking","ui-table"]);
  assert.match(result.candidates[0].fit,/禁用占比/);
  assert.ok(result.rejected.some(c=>c.id==="dc-money"));
  assert.ok(!ids("donut",b,{additive:false}).includes("ui-donut"));
  assert.ok(!ids("donut",b,{exclusive:false}).includes("ui-donut"));
  assert.ok(!ids("group-amounts",cash,{currency:"USD"}).includes("dc-money"));
  assert.ok(!ids("donut",b,{mixedCurrency:true}).includes("dc-money"));
  assert.ok(!ids("ranking",b,{nonNegative:false}).includes("ui-ranking"));
  assert.ok(!ids("ranking",{group:"区域",metric:"指标"},{metricType:"quantity"}).includes("dc-money"));
});

test("逐候选核实角色、总量、单位和日期粒度，主候选不符时仍检查其余可用方案", () => {
  const b={time:"观测日期",metric:"成交额"};
  assert.deepEqual(ids("daily-amount",b),["live-income","ui-trend"]);
  assert.deepEqual(ids("daily-amount",b,{count:60}),["ui-trend"]);
  assert.deepEqual(ids("trend",{...b,metric:"件数"}),["ui-trend","dc-volume"]);
  assert.deepEqual(ids("trend",{...b,metric:"件数"},{grain:"hour",count:24}),["ui-trend","card-integrated"]);
  assert.ok(!ids("hourly",{time:"日期",record:"单号"}).includes("card-integrated"));
  assert.ok(!ids("hourly",{time:"逐时",record:"单号"},{count:25}).includes("card-integrated"));
  assert.deepEqual(ids("capacity",{used:"已用工位",capacity:"工位总数"}),["dc-capacity","ui-progress"]);
  assert.deepEqual(ids("capacity",{used:"已用工位",capacity:"工位总数"},{numeratorUnit:"米",denominatorUnit:"件"}),[]);
  assert.deepEqual(ids("capacity",{used:"总工时",capacity:"总工时"}),[]);
  assert.deepEqual(ids("progress",{record:"工单",stage:"阶段"}),[]);
  assert.deepEqual(ids("pagination",{order:"单号"},{cursor:true}),[]);
  assert.deepEqual(ids("pagination",{order:"单号"},{summary:true}),[]);
});

test("不同工作区的真实主体与局部替代不能混为一谈", () => {
  const b={record:"案件号",stage:"处理阶段"};
  const board=resolve("board",b,{task:"advance",stageCount:6});
  assert.equal(board.candidates[0].id,"weft-board");
  assert.equal(board.candidates.find(c=>c.id==="ui-table").partial,true);
  assert.ok(!ids("board",b,{exclusive:false}).includes("weft-board"));
  assert.ok(!ids("queue",b).includes("weft-board"));
  assert.deepEqual(ids("gallery",b),[]);
  assert.equal(resolve("gallery",{...b,preview:"相片"}).candidates[0].partial,true);
  assert.deepEqual(ids("history-list",b),[]);
  assert.deepEqual(ids("history-list",{...b,time:"时间"}),["ui-table"]);
  assert.deepEqual(ids("inbox",b,{inboxMode:"queue"},{permission:"read"}),["fk-inbox"]);
  assert.deepEqual(ids("inbox",b,{}, {permission:"read"}),[]);
});

test("字段级发现的写操作、反馈、加载和敏感权限由同一个候选校验器把关", () => {
  const field={value:"入库数量"}, b={action:"入库"};
  assert.deepEqual(ids("quantity",field),["pk-quantity","ui-field"]);
  assert.deepEqual(ids("quantity",field,{step:0}),[]);
  assert.deepEqual(ids("money-input",{value:"销售单价"}),["pk-money","ui-field"]);
  assert.deepEqual(ids("money-input",field),[]);
  assert.deepEqual(ids("confirm",b),["fk-guard","tk-hold"]);
  assert.deepEqual(ids("confirm",b,{permission:"write"},{permission:"read"}),[]);
  assert.deepEqual(ids("money-input",{value:"金额"},{},{hiddenFields:["金额"]}),[]);
  assert.deepEqual(ids("select",{stage:"状态"},{write:true},{permission:"read"}),[]);
  assert.deepEqual(ids("multi-select",{value:"类别"}),["ck-tags"]);
  assert.deepEqual(ids("reviewers",{owner:"复核人"}),["fk-team","ck-tags","ck-team"]);
  assert.deepEqual(ids("feedback",b),["ui-feedback"]);
  assert.equal(ids("loading",{request:"首次查询"},{initial:true})[0],"ld-skeleton");
  assert.deepEqual(ids("loading",b),["ld-spinner"]);
  assert.deepEqual(ids("loading",{request:"刷新"},{refresh:true}),["ld-spinner"]);
  assert.deepEqual(ids("search",{}),[]);
});

test("同一输入在浏览器和本地结果一致且可序列化，密度、主次与场景权重影响排序", () => {
  const b={stage:"状态"};
  assert.equal(ids("select",b,{optionCount:3})[0],"ui-segment");
  assert.equal(ids("select",b,{optionCount:3},{density:"compact"})[0],"ui-select");
  assert.deepEqual(ids("segment",b,{optionCount:9}),["ui-select"]);
  const q={capability:"daily-amount",bindings:{time:"业务日",metric:"金额"},task:"analyze",priority:"primary",compare:true};
  const ctx={}, browser={};
  runInNewContext(readFileSync(require.resolve("../saas-ui-composer/scripts/matching.js"),"utf8"),browser);
  const answer=matcher.match(capabilities,q,ctx);
  assert.equal(answer.candidates[0].id,"ui-trend");
  assert.ok(answer.candidates.every(x=>x.score===60+x.reasons.reduce((t,r)=>t+r.points,0)));
  assert.deepEqual(JSON.parse(JSON.stringify(browser.OrbitMatching.match(capabilities,q,ctx))),answer);
});

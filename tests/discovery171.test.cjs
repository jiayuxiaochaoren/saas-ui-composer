"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const modulePath = require.resolve("../saas-ui-composer/scripts/discovery.js");
const {discover} = require(modulePath);
const {match} = require("../saas-ui-composer/scripts/matching.js");
const {capabilities} = require("../saas-ui-composer/scripts/library.js");
const byKey = d => Object.fromEntries(d.requests.map(r=>[r.key,r]));
const ids = (request,permission="read")=>match(capabilities,request,{permission}).candidates.map(c=>c.id);
const report = {
  role:"运营", entity:"报告", intent:"analyze", goal:"按渠道查金额，按款号核对件数",
  scene:{action:"analyze"},
  evidence:{
    schema:{id:"订单号", date:"业务日", channel:{label:"销售渠道",exclusive:true},
      sku:"款号", amount:{label:"成交额",type:"money",currency:"CNY",additive:true},
      qty:{label:"件数",type:"quantity",unit:"件"}},
    rows:[{id:"private-1",sku:"private-sku",amount:17,qty:4,date:"2026-02-03",channel:"private-channel"}],
    summary:true,
  },
};

test("组合需求从同一张业务表区分渠道金额和款号件数，不输出样本值",()=>{
  const before=structuredClone(report), d=discover(report), r=byKey(d);
  assert.deepEqual(report,before);
  assert.equal(d.metadata.time.grain,"day");
  assert.equal(d.metadata.metric.nonNegative,undefined);
  assert.equal(r.breakdown.bindings.group,"销售渠道");
  assert.equal(r.breakdown.bindings.metric,"成交额");
  assert.equal(r.breakdown.metricType,"amount");
  assert.equal(r.ranking.bindings.product,"款号");
  assert.equal(r.ranking.bindings.metric,"件数");
  assert.equal(r.ranking.metricType,"quantity");
  assert.equal(r.ranking.unit,"件");
  assert.equal(r.ranking.currency,undefined);
  assert.equal(ids(r.breakdown)[0],"ui-donut");
  assert.equal(ids(r.ranking)[0],"ui-ranking");
  assert(!ids(r.ranking).includes("dc-money"));
  assert(!JSON.stringify(d).includes("private-"));
  assert(d.suppress.includes("pagination"));
});

test("没有独立排行需求或维度缺失时阻止重复推荐，明确的双重任务保留",()=>{
  const brief = structuredClone(report);
  delete brief.evidence.schema.sku;
  let d=discover(brief);
  assert(!byKey(d).ranking && d.suppress.includes("ranking"));
  assert(d.warnings.some(x=>x.includes("排行")));
  d=discover({...brief,goal:"按日核对收入与渠道构成"});
  assert(!byKey(d).ranking && d.suppress.includes("ranking"));
  const r=byKey(discover({...brief,goal:"按渠道对比金额构成和金额排行"}));
  assert(r.ranking && r.breakdown);
  assert.equal(r.ranking.bindings.group,"销售渠道");
});

test("样本只能反证。负额、混币和跨规格不能硬算贡献",()=>{
  const brief = structuredClone(report);
  const rows=brief.evidence.rows;
  rows[0].amount=-1;
  let d=discover(brief);
  assert.equal(d.metadata.metric.nonNegative,false);
  assert(!byKey(d).breakdown && d.suppress.includes("breakdown"));
  rows[0].amount=0;
  rows[0].currency="CNY";
  rows.push({...rows[0],currency:"GBP"});
  brief.evidence.schema.currency="币种";
  d=discover(brief);
  assert.equal(d.metadata.currency.mixed,true);
  assert(!byKey(d).breakdown && d.suppress.includes("breakdown"));
  const progress=byKey(discover({evidence:{schema:{completed:{unit:"件"},total:{unit:"米"}}}})).progress;
  assert.equal(progress.sameUnit,false);
  assert(!ids(progress).includes("ui-progress"));
});

test("收付汇总保留零分类和状态，不能用交易对方代替",()=>{
  const brief={scene:{action:"reconcile"},evidence:{schema:{id:"单号",vendor:"供应商",amount:"金额",
    status:{label:"收付状态",options:["待收款","待付款","已收款","已付款"]}}}};
  let d=discover(brief);
  const r=byKey(d);
  assert.deepEqual(r.amounts.bindings,{stage:"收付状态",metric:"金额",record:"单号"});
  assert.equal(r.amounts.optionCount,4);
  assert.equal(r.amounts.statistic,true);
  assert.equal(ids(r.amounts)[0],"dc-money");
  delete brief.evidence.schema.status;
  d=discover(brief);
  assert(d.suppress.includes("amounts") && !byKey(d).amounts);
});

test("预警取显式规则，现有阈值和对象去重键保留，列不可见时抑制",()=>{
  const evidence={schema:{id:"仓位号",stock:"各规格库存"},alert:{field:"stock",mode:"any",op:"<",value:20}};
  let d=discover({evidence});
  assert.equal(d.metadata.alert.value,20);
  assert.equal(d.metadata.alert.mode,"any");
  assert.deepEqual(byKey(d)["exception-count"].bindings,{record:"仓位号",alert:"各规格库存中任一值低于 20"});
  assert(ids(byKey(d)["exception-count"]).includes("dc-flag"));
  evidence.schema.stock={label:"各规格库存",authorized:false};
  d=discover({evidence});
  assert(!byKey(d)["exception-count"] && !d.fields.alert);
  assert(!JSON.stringify(d).includes("各规格库存"));
});

test("同一批可见字段独立识别看板、队列、事件轨迹、图册和分拣",()=>{
  const brief={fields:{record:"编号",time:"时间",preview:"封面",stage:"当前阶段",variant:"规格",quantity:"数量"},
    evidence:{stages:["A","B","C","D","返工","已办结"],pagination:true}};
  for (const [action,cap] of Object.entries({advance:"board",inspect:"queue",trace:"history-list",identify:"gallery",pick:"picking"})) {
    const d=discover(brief,{action,scope:"page"}),r=byKey(d);
    assert.equal(r[cap].task,action);
    assert.equal(r[cap].scope,"page");
    assert(ids(r[cap]).includes("ui-table"));
    assert.equal(ids(r.pagination)[0],"list-pagination");
    assert(!r.progress);
    if (action==="advance") {
      assert.equal(r.board.stageCount,6);
      assert.equal(ids(r.board)[0],"weft-board");
    }
  }
  const inbox=byKey(discover({...brief,evidence:{queue:true}})).inbox;
  assert.equal(inbox.inboxMode,"queue");
  assert(ids(inbox).includes("fk-inbox"));
});

test("摘要、未知总量和游标列表不得生成数字分页，零条结果和真实页容量仍支持",()=>{
  const fields={record:"编号"};
  for (const evidence of [{summary:true,pagination:true},{pagination:"cursor"},{pagination:false},{pagination:{mode:"page",pageSize:0}},
    {pagination:{mode:"page",knownTotal:false}}, {pagination:{mode:"page",total:null}}]){
    const d=discover({fields,evidence});
    assert(!byKey(d).pagination && d.suppress.includes("pagination"));
  }
  assert(byKey(discover({fields,evidence:{pagination:{total:0,pageSize:10}}})).pagination);
  assert(!byKey(discover({evidence:{pagination:true}})).pagination);
});

test("数字表单按货币语义选原件，单日交期不能冒充区间，厘级单价不截断",()=>{
  const form=["面料单价","零售价","加工费","采购数量","交付日期","原料单价","单价折扣率"].map((label,i)=>({
    key:"f"+i,label,type:i===4?"date":"number",step:i===5?0.001:1
  }));
  const r=byKey(discover({access:"write",evidence:{form}}));
  for(const i of [0,1,2]) assert.deepEqual(ids(r["form-f"+i],"write"),["ui-field","pk-money"]);
  assert.deepEqual(ids(r["form-f3"],"write"),["ui-field","pk-quantity"]);
  assert.equal(r["form-f4"].capability,"date-input");
  assert.deepEqual(ids(r["form-f4"],"write"),["ui-field"]);
  for(const i of [5,6]) assert.deepEqual(ids(r["form-f"+i],"write"),[]);
});

test("把筛选、表单字段、确认、等待与回执分开处理，写权限不随字段放大",()=>{
  const brief={access:"write",evidence:{
    schema:{id:"编号",qty:{label:"件数",type:"number",editable:true,min:1,step:1},
      amount:{label:"预算金额",type:"money",editable:true},stage:{label:"阶段",options:["A","B"],filterable:true}},
    search:["id"],loading:"initial",actions:[{key:"approve",label:"审批",confirm:true,async:true}]}};
  const r=byKey(discover(brief));
  assert.equal(r.stage.optionCount,2);
  assert.equal(r.search.bindings.query,"编号");
  assert.equal(r["form-qty"].min,1);
  assert.equal(ids(r["form-qty"],"write")[0],"ui-field");
  assert.equal(ids(r["form-amount"],"write")[0],"ui-field");
  assert.equal(ids(r["form-amount"],"read").length,0);
  assert.equal(ids(r.loading)[0],"ld-skeleton");
  assert.equal(ids(r["loading-approve"])[0],"ld-spinner");
  assert.equal(ids(r["feedback-approve"])[0],"ui-feedback");
  assert(ids(r["confirm-approve"],"write").includes("fk-guard"));
  for(const d of [discover({...brief,access:"read"}),discover(brief,null,{permission:"read"})]){
    const read=byKey(d);
    assert(!read["form-qty"] && !read["confirm-approve"]);
    assert(read.stage && read.search && read.loading);
  }
});

test("排除不可见字段、负责人别名、回传表单泄漏和非授权列",()=>{
  const d=discover({access:"write",scope:"self",fields:{record:"编号",owner:"负责人",group:"负责人",metric:"敏感总额"},
    evidence:{schema:{owner:"负责人",amount:{label:"敏感总额",sensitive:true},id:"编号"},
      form:[{key:"owner",type:"select"},{key:"amount",type:"money"}],
      rows:[{id:"private-key",owner:"private-owner",amount:100,sku:"private-sku"}],
      filters:["owner","group","amount"],search:["owner","amount"]}});
  assert.deepEqual(d.fields,{record:"编号"});
  assert(!JSON.stringify(d).match(/敏感总额|负责人|private-/));
  assert(!d.requests.length);
  assert.throws(()=>discover({evidence:{rows:[null]}}),/rows/);
  assert.throws(()=>discover({evidence:{schema:["id","id"]}}),/schema/);
});

test("只有原始样本时识别已知角色，拒绝歧义，自定义字段必须提供来源",()=>{
  const rows=[{id:"private-id",qty:4,amount:700,channel:"private-a",category:"private-b",secret:123}];
  const d=discover({evidence:{rows}});
  assert.deepEqual(d.fields,{record:"id",quantity:"qty",metric:"amount"});
  assert(d.warnings.some(x=>x.includes("group")));
  assert(!JSON.stringify(d).match(/private-|secret/));
  const explicit=discover({fields:{group:"channel"},evidence:{rows}});
  assert.equal(explicit.metadata.group.key,"channel");
});

test("浏览器与 Node 结果一致，离线实现没有宿主依赖",()=>{
  const context={};
  vm.runInNewContext(fs.readFileSync(modulePath,"utf8"),context);
  const d=JSON.parse(JSON.stringify(context.OrbitDiscovery.discover(report)));
  assert.deepEqual(d,discover(report));
});

test("从业务列复用表单语义，不能把只读的动作改写为提交入口",()=>{
  const r=byKey(discover({access:"write",evidence:{schema:{amount:"金额",qty:"件数"},form:["amount","qty"],
    actions:[{key:"open",readOnly:true,confirm:true}]}}));
  assert.equal(r["form-amount"].capability,"money-input");
  assert.equal(r["form-qty"].capability,"quantity");
  assert(!r["confirm-open"]);
});

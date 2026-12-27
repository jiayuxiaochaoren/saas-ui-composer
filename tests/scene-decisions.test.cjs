"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { runInNewContext } = require("node:vm");
const { compose, describe } = require("../saas-ui-composer/scripts/compose.js");
const { inspect } = require("../saas-ui-composer/scripts/library.js");
const fields = { record:"调拨号", product:"料件编号", preview:"实物图", stage:"业务阶段",
  deadline:"交期", group:"站点", metric:"已付金额", quantity:"数量", variant:"规格",
  time:"日期", direction:"资金方向", used:"占用工位", capacity:"可用工位总数" };
const base = { role:"物资主管", entity:"物资记录", intent:"lookup", goal:"按行核对原单", fields };
const ids = plan => plan.design.library.items.map(x => x.id);

test("同一份 lookup 简报随首要动作改变工作区，不按行业、色板或页面名称选型", () => {
  for (const [goal,layout] of [
    ["看图识别物资","gallery"], ["逐件检验后核查返工情况","queue"], ["按工序查看积压","board"],
    ["按站点分组收货","grouped"], ["按规格拣货","picking"], ["核对付款与收款","ledger"],
    ["按时间追溯操作","history"], ["按行核对余额","table"],
  ]) {
    const p = compose({...base, goal, volume:"large"});
    assert.equal(p.design.scene.layout,layout);
    assert.equal(p.pageLayout.structure,layout);
    assert.equal(p.design.scene.candidates.filter(c => c.selected).length,1);
    assert.ok(p.design.scene.evidence.length && p.pageLayout.verify.includes(p.design.scene.checks[0]));
    assert.ok(p.design.composition.primary.entry.includes(goal));
    const head=p.design.library.automatic;
    assert.equal(head.some(x=>x.key==="table"&&x.id==="ui-table"),["ledger","table"].includes(layout));
    if(!["ledger","table"].includes(layout)) {
      const body=head.find(x=>x.request?.task===p.design.scene.action);
      assert.ok(body,layout);
      assert.equal(body.capability,layout==="history"?"history-list":layout);
    }
    assert.ok(ids(p).includes("list-pagination"));
    assert.equal(compose({...base, goal, role:"运营", entity:"未命名",theme:"glass"}).design.scene.layout,layout);
  }
  const override = compose({...base, goal:"看图识别物资", scene:{action:"compare"}});
  assert.equal(override.design.scene.layout,"table");
  assert.equal(compose({...base,goal:"不做检验，按规格拣货"}).design.scene.layout,"picking");
});

test("字段、权限与范围先于页面偏好，缺图、同名字段和私有键都不能支持专用视图", () => {
  for (const missing of [{record:"id"},{record:"id",preview:"id"},{record:"id",preview:"图",owner:"图"}]) {
    const p = compose({...base,fields:missing,goal:"看图识别物资",scope:"self",access:"write"});
    assert.equal(p.design.scene.layout,"table");
    assert.equal(p.permission,"read");
    assert.match(p.design.scene.fallback,/preview/);
    assert.equal(p.design.scene.candidates[0].supported,false);
  }
  const local = compose({...base, goal:"按规格拣货",designRequest:"只调整间距"});
  assert.equal(local.design.scene,undefined);
  const named = compose({...base,component:{kind:"collection",name:"列表分页"}});
  assert.deepEqual(ids(named),["list-pagination"]);
  const manual = compose({...base,regions:[{key:"local",capability:"search",fields:["record"]}]});
  assert.deepEqual(ids(manual),["ui-search"]);
});

test("不同统计口径采用真实卡片原件，保留同一原件在多个区域的独立归属", () => {
  const metrics = [
    ["orders","volume",["time","quantity"],"dc-volume"],["cases","flag",["record","stage"],"dc-flag"],
    ["daily","daily",["time","metric"],"live-income"],["cash","amount",["metric"],"card-texture"],
    ["cycle","period",["weekMetric","monthMetric"],"card-gradient"],
    ["grouped","groups",["group","metric"],"dc-money"],["single","groups",["record","metric"],"dc-money"],
    ["used","capacity",["used","capacity"],"dc-capacity"],["progress","progress",["completed","total"],"ui-progress"],
  ];
  const p=compose({...base,intent:"analyze",fields:{...fields,weekMetric:"本周收入",monthMetric:"本月收入",completed:"已完工",total:"总任务"},
    scene:{action:"overview",metrics:metrics.map(([key,kind,fields])=>({key,kind,fields,scope:key==="single"?"selected":"all"}))}});
  assert.deepEqual(p.design.scene.rejected,[]);
  assert.equal(p.design.cards.data.length,metrics.length);
  for (const [key,,,id] of metrics) {
    const region=p.design.library.regions.find(x=>x.key===key);
    assert.equal(region.id,id);
    assert.equal(region.scope,key==="single"?"selected":"all");
    assert.equal(inspect(id).usage,"component");
    assert.ok(describe(p).includes(id));
  }
  assert.deepEqual(p.design.library.items.find(x=>x.id==="dc-money").regions,["grouped","single"]);
  assert.equal(new Set(ids(p)).size,ids(p).length);
  const auto=compose({...base,goal:"逐日核对数量与容量"});
  assert.ok(ids(auto).includes("dc-capacity") && ids(auto).includes("dc-volume"));
});

test("拒绝把日期伪装成小时、把比例当金额或用同一列充当分子和分母", () => {
  const metrics=[
    {key:"t",kind:"hourly",fields:["record","time"]},
    {key:"money",kind:"amount",fields:["metric"]},
    {key:"capacity",kind:"capacity",fields:["used","capacity"]},
    {key:"private",kind:"groups",fields:["group","metric"]},
  ];
  const p=compose({...base,scope:"self",fields:{...fields,metric:"退款率",capacity:fields.used,owner:fields.group},scene:{metrics}});
  assert.deepEqual(p.design.scene.cards,[]);
  assert.deepEqual(p.design.scene.rejected.map(x=>x.key),["t","money","capacity","private"]);
  assert.ok(!ids(p).some(id=>["card-integrated","card-texture","dc-capacity","dc-money"].includes(id)));
  for (const scene of [{action:"constructor"},{metrics:[metrics[0],metrics[0]]},{scope:"unknown"},{metrics:[{key:"a",kind:"flag",fields:["missing"]}]}])
    assert.throws(()=>compose({...base,scene}),/scene/);
});

test("离线编排与命令行对相同任务提供相同主体、卡片和字段约束", () => {
  const context={};
  for (const id of ["themes","patterns","component","brand-graphics","design-modes","revision","bundle","discovery","portability-audit","transfer","matching","library","scenes","compose"]) {
    const file=id==="bundle" ? "../demo/component-bundle.js" : "../saas-ui-composer/scripts/"+id+".js";
    runInNewContext(readFileSync(require.resolve(file),"utf8"),context);
  }
  const brief={...base,goal:"按站点分组收货",scene:{scope:"page",metrics:[{key:"usage",kind:"capacity",fields:["used","capacity"]}]}};
  const p=context.SaaSComposer.compose(brief);
  assert.deepEqual(JSON.parse(JSON.stringify(p)),JSON.parse(JSON.stringify(compose(brief))));
  assert.equal(context.SaaSComposer.describe(p),describe(compose(brief)));
});

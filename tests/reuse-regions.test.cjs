"use strict";
const assert = require("node:assert/strict");
const test = require("node:test");
const { readFileSync } = require("node:fs");
const { runInNewContext } = require("node:vm");
const { spawnSync } = require("node:child_process");
const { compose, presets, workflowPresets } = require("../saas-ui-composer/scripts/compose.js");
const cli = require.resolve("../saas-ui-composer/scripts/library.js");
const { audit, capabilities, catalog, inspect } = require(cli);
const shop = require("../examples/sono/brief.json");
const library = brief => compose(brief).design.library;
const regions = brief => Object.fromEntries(library(brief).regions.map(r => [r.key, r.id]));

test("每个参考页 ID 都有可查询的关系、字段、交互、布局和用途，离线版本一致", () => {
  assert.deepEqual(capabilities.map(c => c.id), catalog.map(c => c.id));
  assert.equal(new Set(capabilities.map(c => c.capability)).size, catalog.length);
  for (const c of capabilities) {
    assert.ok(c.capability && c.relation && c.fields.length && c.interaction && c.layout, c.id);
    assert.equal(inspect(c.id).usage, c.usage);
  }
  assert.equal(inspect("feedback").usage, "reference");
  assert.equal(inspect("ui-feedback").usage, "component");
  assert.match(inspect("dc-wait").relation, /分钟/);
  assert.match(inspect("chart-quality").relation, /14.*60/);
  const context = {};
  for (const file of [require.resolve("../demo/component-bundle.js"),cli])
    runInNewContext(readFileSync(file,"utf8"),context);
  const browser = context.OrbitLibrary;
  assert.deepEqual(JSON.parse(JSON.stringify(browser.capabilities)), capabilities);
  assert.equal(browser.inspect("ui-progress").capability, "progress");
  assert.equal(browser.audit(browser.select(compose(shop)), []).counts.omitted, library(shop).regions.length);
});

test("四种入口按实际关系选择，预设期间、双期趋势和单据数量均有对应原件", () => {
  const pages = Object.fromEntries(["analyze","browse","lookup","triage"].map(intent => [intent, regions({...shop,intent})]));
  for (const r of Object.values(pages)) {
    assert.equal(r.period, "ui-segment");
    assert.equal(r.channel, "ui-select");
    assert.equal(r.feedback, "ui-feedback");
    assert.ok(!Object.values(r).some(id => ["chart-quality","ck-period","dc-wait"].includes(id)));
  }
  assert.equal(pages.analyze.summary, "card-texture");
  assert.equal(pages.analyze.trend, "ui-trend");
  assert.equal(pages.analyze.breakdown, "ui-donut");
  assert.equal(pages.analyze.progress, "ui-progress");
  assert.equal(pages.analyze.pagination, undefined);
  assert.equal(pages.browse.leader, "live-income");
  assert.equal(pages.browse.ranking, "ui-ranking");
  assert.equal(pages.browse.table, undefined);
  assert.equal(pages.lookup.amounts, "dc-money");
  assert.equal(pages.lookup.search, "ui-search");
  assert.equal(pages.lookup.stage, "ui-select");
  assert.equal(pages.lookup.pagination, "list-pagination");
  assert.equal(pages.triage.hourly, "card-integrated");
  assert.equal(pages.triage.matrix, null);
  assert.equal(pages.triage.pagination, undefined);
  const overview = library(shop);
  assert.deepEqual(overview.items.find(c => c.id==="ui-segment").regions, ["period","chart-mode"]);
  assert.equal(overview.command.match(/ui-segment/g).length, 1);
  for (const access of ["read","write"]) {
    const item = library({...shop,access}).items.find(c => c.id==="ui-detail");
    assert.equal(item.readOnly, access==="read");
  }
  assert.deepEqual(regions({...shop, role:"操作员", entity:"业务记录", goal:"分析及核对来源"}), pages.analyze);
});

test("按独立字段证据跨行业选用，缺少口径、分母和定位键时分别降级", () => {
  const logistics = regions(presets.reports);
  assert.equal(logistics.trend, "ui-trend");
  assert.equal(logistics.ranking, "ui-ranking");
  assert.equal(logistics.table, "ui-table");
  assert.ok(!logistics.summary && !logistics.breakdown);
  const claims = {...presets.reports, role:"核赔员", entity:"理赔记录", goal:"核对分组赔付",
    fields:{record:"赔付号", metric:"赔付金额", group:"险种", time:"记账日期", completed:"已复核", total:"总笔数"}};
  assert.equal(regions(claims).summary, "card-texture");
  assert.equal(regions(claims).breakdown, "ui-donut");
  assert.equal(regions(claims).progress, "ui-progress");
  assert.equal(regions({...claims,intent:"lookup"}).amounts, "dc-money");
  const limited = {...claims, fields:{metric:"赔付金额", time:"日期",completed:"已复核"}};
  const r = regions(limited);
  assert.equal(r.trend, "ui-trend");
  assert.ok(!r.breakdown && !r.progress && !r.table && !r.pagination);
  assert.ok(!regions({...limited,fields:{time:"相同字段",metric:"相同字段"}}).trend);
  assert.ok(!regions({...shop,fields:{...shop.fields,metric:"准时率"}}).summary);
  assert.equal(regions({...shop,component:{kind:"collection",name:"日期范围"}}).component, "ck-period");
});

test("明确区域保留自己的绑定，跨业务复用可按能力指定，布局、权限和字段冲突阻止导入", () => {
  const custom = [
    {key:"by-hour",capability:"hourly",fields:["time","record"]},
    {key:"group",capability:"select",fields:["group"]},
    {key:"stage",capability:"select",fields:["stage"]},
    {key:"small",capability:"trend",layout:"inline",fields:["metric","time"]},
    {key:"private",capability:"search",fields:["owner"]},
    {key:"alert",capability:"feedback-demo",fields:[]},
    {key:"route",capability:"route-map",fields:["record"]},
    {key:"outside",capability:"custom-map",fields:[]}
  ];
  const brief = {...presets.reports, scope:"self", fields:{...presets.reports.fields,owner:"本人专属标识"}, regions:custom};
  const result = library(brief);
  assert.deepEqual(result.items.map(i=>i.id), ["card-integrated","ui-select"]);
  assert.deepEqual(result.items[1].regions,["group","stage"]);
  assert.deepEqual(result.regions[2].bindings,{stage:brief.fields.stage});
  assert.deepEqual(result.regions.slice(3).map(r=>r.status), ["adapt","adapt","missing","adapt","missing"]);
  assert.ok(!JSON.stringify(result).includes("本人专属标识"));
  const read = library({...workflowPresets.agent, access:"read",
    regions:[{key:"send",capability:"run-review",fields:["run","step","stage","tool","receipt","target","artifact"]}]});
  assert.deepEqual(read.items,[]);
  assert.match(read.regions[0].reason,/权限/);
  for (const bad of [null,[],[custom[0],custom[0]],[{key:"x"}],[{...custom[0],fields:"time"}]])
    assert.throws(()=>library({...brief,regions:bad}),/regions/);
  assert.throws(()=>library({...brief,component:{kind:"chart",name:"趋势"}}),/regions/);
});

test("验收依据实际区域与 ID，重复行不多算，错位、缺失和无原因的例外不能通过", () => {
  const plan=library({...shop,regions:[
    {key:"range",capability:"segment",fields:["time"]},
    {key:"sort",capability:"segment",fields:["metric"]},
    {key:"table",capability:"table",fields:["order"]},
    {key:"detail",capability:"detail",fields:["order"]},
    {key:"map",capability:"unavailable",fields:[]}
  ]});
  const range={region:"range",id:"ui-segment"};
  const report=audit(plan,[range,range,{region:"table",id:"ui-detail"},
    {region:"detail",status:"project",reason:"沿用已接权限和返回流程的项目抽屉。"}]);
  assert.equal(report.ok,false);
  assert.deepEqual(report.counts,{reused:1,omitted:1,adapt:1,project:1,missing:1});
  assert.deepEqual(report.issues.map(r=>r.region),["sort","table","map"]);
  assert.ok(report.issues.every(r=>r.reason));
  const complete=[range,{region:"sort",id:"ui-segment"},{region:"table",id:"ui-table"},{region:"detail",id:"ui-detail"},
    {region:"map",status:"project",reason:"沿用现有地理底图与坐标转换。"}];
  assert.equal(audit(plan,{observations:complete}).ok,true);
  assert.equal(audit(plan,[...complete,{region:"stray",id:"ui-table"}]).unexpected.length,1);
  assert.equal(audit(plan,[...complete,{region:"table",id:"ui-search"}]).ok,false);
  assert.equal(audit(plan,[{region:"sort",status:"project"}]).counts.project,0);
  assert.equal(audit(plan,[{region:"range",status:"adapt",id:"ui-segment",reason:"缺失日期选项"}]).counts.reused,0);
  assert.throws(()=>audit(plan,plan.items),/region/);
});

test("命令行按能力查找，审计缺口时输出可读报告并返回非零退出码", () => {
  const query=spawnSync(process.execPath,[cli,"capabilities","hourly"],{encoding:"utf8"});
  assert.equal(query.status,0,query.stderr);
  assert.deepEqual(JSON.parse(query.stdout).map(c=>c.id),["card-integrated"]);
  const result=spawnSync(process.execPath,[cli,"audit","--brief",require.resolve("../examples/sono/brief.json"),"--actual","-"],
    {input:JSON.stringify([{region:"trend",id:"ui-trend"}]),encoding:"utf8"});
  assert.equal(result.status,1,result.stderr);
  const report=JSON.parse(result.stdout);
  assert.equal(report.counts.reused,1);
  assert.ok(report.issues.some(r=>r.region==="period" && r.status==="omitted"));
});

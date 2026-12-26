"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { compose, describe, resolveRevision, lockProject, reviewVariants } =
  require("../saas-ui-composer/scripts/compose.js");

const base = {
  role: "店长", entity: "ERP 工作台", goal: "按日核对七天经营", intent: "analyze",
  fields: { time: "业务日", metric: "业务净额", group: "单据类别" },
  system: { name: "原品牌", brand: "#305e55" }, projectMode: "existing",
};
const revision = (designRequest, options) => compose({ ...base, designRequest, ...options });
test("整页请求自主深改，保留品牌、侧栏、逻辑不等于保留原版式", () => {
  for (const phrase of ["优化一下", "美化后台", "高级一点", "优化一下这个 ERP 工作台", "只改工作台",
    "保留侧栏和业务逻辑，优化当前页面", "保留品牌色，重新设计布局", "不要只微调间距", "Improve this dashboard"])
    assert.equal(resolveRevision(phrase).level, "L3", phrase);
  for (const [level, examples] of Object.entries({
    L1: ["只微调间距", "只改按钮颜色", "修复表格错位", "Fix spacing"],
    L2: ["保留布局，提升质感", "不要大改", "仅优化这个弹窗", "只优化登录按钮", "保留原配色和布局", "不调整布局，增加精致度", "不要重构，只美化", "仅限视觉调整", "沿用现有结构", "Keep the layout"],
    L4: ["大胆探索全新布局", "突破常规", "Reimagine this workspace"],
  })) for (const phrase of examples) assert.equal(resolveRevision(phrase).level, level, phrase);
  assert.equal(resolveRevision("大胆改版，别动布局").level, "L2");
  assert.equal(resolveRevision("不要大胆探索，正常优化").level, "L3");
});
test("只比较真实字段支撑的结构。首步与排版有区别，同一操作和口径仍可复核", () => {
  const baseline = compose(base);
  const plan = revision("优化一下这个 ERP 工作台");
  assert.equal(baseline.design.revision, undefined);
  assert.deepEqual(plan.design.system, baseline.design.system);
  assert.deepEqual(plan.brief.fields, baseline.brief.fields);
  assert.equal(plan.permission, "read");
  assert.equal(plan.design.mode.effective, "modern");
  assert.equal(plan.design.revision.level, "L3");
  assert.equal(plan.design.revision.directions.length, 3);
  assert.equal(plan.design.composition.alternatives.length, 2);
  const sketches = plan.design.revision.directions.map((d, i) => ({
    ...d, name: String(i), palette: {brand: plan.design.system.brand}, records: [{day: 1, net: 11300}],
    state: { period: 7, permission: plan.permission }, actions: ["selectDay"],
  }));
  assert.ok(reviewVariants(sketches).pass);
  assert.match(describe(plan), /改版幅度 · L3.*深度改版/);
  assert.match(describe(plan), /单日有业务.*零值与缺测/);
  assert.doesNotMatch(JSON.stringify(sketches), /单号|库存预警|审批|提交/);
  const limited = revision("优化工作台", {fields: {}});
  assert.equal(limited.design.revision.directions.length, 1);
  assert.deepEqual(limited.design.composition.alternatives, []);
  assert.equal(limited.design.chart.kind, "none");
});
test("控件、布局限制与锁定规范优先，不扩大权限，不持久化临时要求", () => {
  const approved = lockProject(compose(base));
  const plan = revision("大胆探索全新布局", {system: approved, projectMode: "redesign"});
  assert.equal(plan.design.revision.level, "L2");
  assert.equal(plan.brief.projectMode, "existing");
  assert.deepEqual(plan.design.system, approved);
  assert.deepEqual(plan.design.revision.directions, []);
  assert.equal(revision("只改按钮颜色", {system: approved}).design.revision.level, "L1");
  const widget = revision("重新设计", { component: { name: "查询", kind: "command" }, revisionLevel: "L4" });
  assert.equal(widget.design.revision.level, "L2");
  assert.equal(widget.design.composition, undefined);
  const restricted = revision("保留布局", {projectMode:"redesign"});
  assert.equal(restricted.palette.source, "project");
  assert.deepEqual(restricted.design.composition.alternatives, []);
  const ledger = revision("大胆探索全新交互", {pageType:"ledger"});
  assert.equal(ledger.design.mode.effective, "classic");
  assert.equal(ledger.design.mode.maxFeatureAreas, 0);
  assert.equal(ledger.permission, "read");
  assert.doesNotMatch(JSON.stringify(lockProject(ledger)), /大胆探索|revisionLevel|designRequest/);
});
test("显式比较开关、项目阶段、独立幅度与无请求简报互不污染", () => {
  const one = revision("优化一下", { compareLayouts: false });
  assert.deepEqual(one.design.composition.alternatives, []);
  assert.equal(one.design.revision.directions.length, 1);
  const deep = compose({...base, projectMode:"redesign"});
  assert.equal(deep.design.revision.level, "L3");
  assert.equal(compose({...base, revisionLevel:"L4"}).design.revision.level, "L4");
  assert.equal(compose({...base, goal:"优化业务办理速度"}).design.revision, undefined);
  assert.equal(compose({...base, projectMode:"new"}).design.revision, undefined);
  assert.equal(resolveRevision("优化", {revisionLevel: "L1"}).level, "L1");
  assert.throws(() => revision(42), /designRequest/);
  assert.throws(() => revision(" "), /designRequest/);
  assert.throws(() => revision("优化", {projectMode:"new"}), /新项目/);
  for (const invalid of ["L5", 3, "constructor", null]) {
    assert.throws(() => compose({...base, revisionLevel:invalid}), /revisionLevel/);
  }
});

"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { compose, describe, reviewVariants } = require("../saas-ui-composer/scripts/compose.js");

const fields = {
  record: "项目 ID", metric: "有效点击数", time: "观测日", group: "站点",
  stage: "项目阶段", deadline: "跟进日期",
};
const base = {
  role: "站点运营", entity: "出海项目", intent: "analyze", goal: "追溯点击来源",
  fields, theme: "paper",
};
const plan = (overrides = {}) => compose({ ...base, ...overrides });
const keys = p => p.design.cards.roles.map(r => r.key);

test("相同数据换任务，按已解析的入口安排首屏，备选不改变默认决策", () => {
  const initial = plan();
  const compare = plan({ compareLayouts: true });
  assert.deepEqual(initial.design.composition.alternatives, []);
  assert.deepEqual(initial.design.composition.primary, compare.design.composition.primary);
  assert.equal(initial.design.composition.primary.key, "analysis");
  assert.deepEqual(compare.design.composition.alternatives.map(a => a.key),
    ["metric", "process", "tasks", "objects"]);
  assert.match(describe(compare), /首屏重心 · 数据分析.*观测日.*有效点击数/);
  assert.match(describe(compare), /同色备选 · 业务流程.*项目阶段.*项目 ID/);
  assert.match(describe(compare), /同质化验收/);
  for (const [intent, key] of [["advance", "process"], ["triage", "tasks"], ["lookup", "objects"]]) {
    const p = plan({ intent, system: initial.design.system, projectMode: "existing" });
    assert.equal(p.design.composition.primary.key, key);
    assert.deepEqual(p.design.system, initial.design.system);
    assert.equal(p.permission, "read");
  }
  assert.equal(plan({ intent: "monitor", fields: { alert: "异常类别" } }).design.composition.primary.key, "events");
  assert.equal(plan({ intent: "locate", fields: { geo: "站点坐标" } }).design.composition.primary.key, "spatial");
  assert.equal(plan({ emphasis: "feature" }).design.composition.primary.key, "metric");
});

test("缺少必要字段时不虚构阶段、地图、趋势或本人范围以外的维度", () => {
  for (const intent of ["advance", "locate", "analyze", "monitor"]) {
    const p = plan({ intent, fields: { owner: "负责人" }, scope: "self", compareLayouts: true });
    assert.equal(p.design.composition.primary.key, "objects");
    assert.deepEqual(p.design.composition.alternatives, []);
    assert.deepEqual(keys(p), ["plain"]);
  }
  const p = plan({ scope: "self", fields: { metric: "数量", owner: "负责人" }, compareLayouts: true });
  assert.deepEqual(p.design.composition.alternatives.map(a => a.key), ["metric"]);
  assert.match(plan({ intent: "advance", volume: "large" }).design.composition.primary.structure, /分页/);
  assert.throws(() => plan({ compareLayouts: "false" }), /compareLayouts/);
});

test("六种区域职责按需出现，保留卡片处理、只读限制和局部控件的边界", () => {
  const metric = plan({ emphasis: "feature" });
  assert.deepEqual(keys(metric), ["main", "analysis", "plain"]);
  assert.equal(metric.design.cards.items[0].key, "solid");
  const write = plan({ intent: "advance", access: "review" });
  assert.deepEqual(keys(write), ["object", "status", "action", "plain"]);
  assert.match(write.design.cards.roles.find(r => r.key === "action").use, /复核/);
  assert.equal(keys(plan({ intent: "advance" })).includes("action"), false);
  const local = plan({ component: { name: "保存", kind: "command" }, compareLayouts: true });
  assert.equal(local.design.composition, undefined);
  assert.equal(local.design.cards.roles, undefined);
  assert.doesNotMatch(describe(local), /同色备选/);
});

test("告警队列辅助趋势在来源确认后才按对象联动，整批口径保留", () => {
  const p = plan({ intent: "triage", fields: { ...fields, alert: "异常判定" } });
  assert.match(p.design.cards.items.find(i => i.key === "integrated").reason,
    /单项趋势随对象更新.*整批指标保留原范围.*归属未明时省略/);
});

test("七种视觉语言不重选主题、改变材质目标、布局、密度或权限", () => {
  const initial = plan();
  const recipes = new Set();
  for (const expression of ["swiss", "bauhaus", "japanese", "nordic", "editorial", "instrument", "ledger"]) {
    const p = plan({ expression });
    assert.equal(p.design.expression.key, expression);
    recipes.add(p.design.expression.type + p.design.expression.surface);
    for (const k of ["system", "composition", "style", "material", "emphasis", "interaction"])
      assert.deepEqual(p.design[k], initial.design[k]);
    assert.equal(p.permission, initial.permission);
    assert.match(describe(p), new RegExp("视觉语言 · " + p.design.expression.name));
  }
  assert.equal(recipes.size, 7);
  assert.throws(() => plan({ expression: "constructor" }), /expression/);
});

const a = { name: "A", focus: "站点", structure: "索引", entry: "选站点",
  palette: { accent: "red", ink: "navy" }, records: [{ id: "s1", clicks: 21 }, { id: "s2", clicks: 42 }],
  actions: ["search", "open"], state: { selected: "s1", filters: { query: "", range: "month" } } };
const b = { name: "B", focus: "阶段", structure: "看板", entry: "查阶段",
  palette: { ink: "navy", accent: "red" }, records: [{ clicks: 42, id: "s2" }, { clicks: 21, id: "s1" }],
  actions: ["open", "search"], state: { filters: { range: "month", query: "" }, selected: "s1" } };

test("同色对照忽略记录与命令排列，能发现明细、功能、色值和选择变化", () => {
  assert.deepEqual(reviewVariants([a, b]), { pass: true, issues: [] });
  assert.equal(b.actions[0], "open");
  const changed = { ...b, palette: { ...b.palette, accent: "orange" }, records: [{ id: "secret" }],
    actions: ["search"], state: { ...b.state, selected: null } };
  const { pass, issues } = reviewVariants([a, changed]);
  assert.equal(pass, false);
  assert.equal(issues.length, 4);
  for (const label of ["色板", "业务数据", "功能", "共享状态"])
    assert.ok(issues.some(i => i.includes(label)));
  assert.doesNotMatch(issues.join(""), /secret/);
});

test("逐对查重，换标题、仅移动卡片或只换入口仍需复核", () => {
  for (const c of [{ ...b, focus: "项目" }, { ...b, structure: "并排" },
    { ...b, focus: "阶段 ", structure: " 看板", entry: "查阶段 " }]) {
    const result = reviewVariants([a, b, { ...c, name: "C" }]);
    assert.equal(result.pass, false);
    assert.match(result.issues[0], /B 与 C.*同质化/);
  }
  assert.throws(() => reviewVariants([a]), /至少/);
  assert.throws(() => reviewVariants([a, { ...b, name: " A" }]), /名称需唯一/);
  assert.throws(() => reviewVariants([a, { ...b, actions: ["open", "open"] }]), /唯一操作/);
  assert.throws(() => reviewVariants([a, { ...b, structure: "" }]), /结构/);
});

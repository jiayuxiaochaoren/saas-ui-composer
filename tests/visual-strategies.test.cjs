"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { runInNewContext } = require("node:vm");
const { compose, describe, templates, presets, resourcePresets } = require("../saas-ui-composer/scripts/compose");
const { styles, emphases, visualPlan, css, kinds } = require("../saas-ui-composer/scripts/component");

const studio = {
  ...templates.studio,
  fields: { ...templates.studio.fields, metric: "完成项目数", time: "完成日期", group: "制作类型" },
};
const home = {
  role: "住户", entity: "灯具", intent: "edit", access: "write", goal: "按房间调整亮度",
  fields: { station: "灯号", zone: "房间", geo: "平面图坐标", metric: "实测亮度", setting: "目标亮度" },
};

test("同一视频项目共享主题和宿主控件，首页、项目列表与多轨编辑按数据选强调方式", () => {
  const initial = compose({ ...studio, projectMode: "new", intent: "analyze" });
  assert.equal(initial.palette.key, "commerce");
  const { system, color, cards, emphasis } = initial.design;
  assert.equal(emphasis.key, "dual");
  assert.deepEqual(cards.items.map(i => i.key), ["solid", "integrated"]);
  assert.equal(color.bindings["主卡文字"], "--on-feature");
  assert.equal(color.bindings["对照标记"], "--chart-2");
  const existing = { ...studio, projectMode: "existing", system };
  const list = compose({ ...existing, intent: "lookup" });
  const editor = compose({ ...existing, intent: "edit" });
  assert.equal(list.design.emphasis.key, "micro");
  assert.equal(list.design.color.bindings["选中行"], "--tint");
  assert.equal(editor.design.style.key, "workstation");
  assert.equal(editor.design.emphasis.key, "series");
  assert.equal(editor.design.color.bindings["系列三"], "--chart-3");
  for (const p of [list, editor]) {
    assert.deepEqual(p.design.system, system);
    assert.equal(p.design.style.inherited, true);
    assert.equal(p.design.style.panelRadius, system.panelRadius);
  }
});

test("风格独立管理尺寸与阴影，切换六种风格不改主题、布局或权限", () => {
  assert.equal(Object.keys(styles).length, 6);
  assert.equal(Object.keys(emphases).length, 6);
  const geometries = new Set();
  for (const [style, profile] of Object.entries(styles)) {
    const p = compose({ ...presets.reports, theme: "teal", projectMode: "redesign", style });
    assert.equal(p.palette.key, "teal");
    assert.equal(p.layout, "trend");
    assert.equal(p.permission, "read");
    assert.equal(p.design.style.key, style);
    assert.equal(p.design.system.panelRadius, profile.panelRadius);
    assert.equal(p.design.emphasis.key, "dual");
    const output = css(p.design.system, p.design);
    assert.ok(output.includes("--panel-shadow: " + profile.shadow + ";"));
    assert.ok(output.includes("prefers-reduced-motion: reduce"));
    geometries.add([profile.controlRadius, profile.panelRadius].join("/"));
  }
  assert.equal(geometries.size, 6);
});

test("按实际布局和证据选卡，缺帧率、缺目标、无指标时收回无依据的视觉表达", () => {
  const cases = [
    [templates.production, "industrial", "feature"],
    [templates.hiring, "soft", "muted"],
    [templates.commerce, "soft", "dual"],
    [presets.routes, "industrial", "dual"],
    [resourcePresets.beds, "industrial", "muted"],
    [home, "spatial", "glow"],
    [studio, "minimal", "micro"],
  ];
  for (const [b, style, emphasis] of cases) {
    const p = compose(b);
    assert.equal(p.design.style.key, style, b.entity);
    assert.equal(p.design.emphasis.key, emphasis, b.entity);
    const text = describe(p);
    assert.ok(text.includes(styles[style].name));
    assert.ok(text.includes(emphases[emphasis].name));
  }
  const muted = compose({ ...home, emphasis: "muted" }).design;
  assert.ok(!muted.cards.items.some(i => i.key === "glow"));
  assert.equal(muted.color.bindings["分区文字"], "--ink");
  for (const [b, field, emphasis] of [
    [{ ...studio, intent: "edit" }, "fps", "series"],
    [home, "setting", "glow"],
    [presets.reports, "metric", "feature"],
  ]) {
    const fields = { ...b.fields };
    delete fields[field];
    const p = compose({ ...b, fields, emphasis });
    assert.equal(p.design.emphasis.key, "micro");
    assert.equal(p.permission, "read");
    assert.match(p.warnings.join(""), /回退/);
    assert.equal(p.design.color.bindings["局部光源"], undefined);
    assert.equal(p.design.color.bindings["系列一"], undefined);
    assert.equal(p.design.color.bindings["主卡底色"], undefined);
  }
});

test("环境仅纠正新项目自动配色，显式主题和已有项目优先", () => {
  const b = { ...presets.reports, environment: "night", projectMode: "new" };
  const dark = compose(b);
  assert.equal(dark.palette.mode, "dark");
  assert.equal(dark.design.style.key, "immersive");
  const light = compose({ ...b, theme: "paper" });
  assert.equal(light.palette.mode, "light");
  assert.equal(light.design.style.key, "immersive");
  const copied = compose({ ...b, projectMode: "existing", system: light.design.system });
  assert.equal(copied.palette.mode, "light");
  assert.deepEqual(copied.design.system, light.design.system);
  assert.equal(compose({ ...templates.production, environment: "office", projectMode: "redesign" }).palette.mode, "light");
});

test("频率改变紧凑程度及动效上限，触控和静态终值优先", () => {
  const fast = compose({ ...presets.reports, frequency: "high" });
  const slow = compose({ ...presets.reports, frequency: "low" });
  assert.equal(fast.density, "紧凑");
  assert.equal(slow.density, "舒展");
  assert.ok(fast.design.motion.durationMs < slow.design.motion.durationMs);
  assert.doesNotMatch(fast.design.motion.feedback, /逐位滚入/);
  assert.match(slow.design.motion.feedback, /逐位滚入/);
  const mobile = compose({ ...presets.reports, device: "mobile", frequency: "high", projectMode: "new" });
  assert.equal(mobile.density, "触控优先");
  assert.ok(mobile.design.system.controlHeight >= 44);
  const scrub = compose({ ...studio, intent: "edit", frequency: "low" });
  assert.equal(scrub.design.motion.durationMs, 0);
});

test("库外组件保留交互边界与四个静态首屏检查，不强加无关的大面积强调", () => {
  for (const kind of Object.keys(kinds)) {
    const p = compose({ ...templates.production, component: { kind, name: "未收录组件" }, access: "read" });
    const { acceptance, component, cards, emphasis } = p.design;
    assert.equal(component.kind, kind);
    assert.equal(p.permission, "read");
    if (!["chart", "collection", "timeline"].includes(kind)) {
      assert.equal(emphasis.key, "micro");
      assert.deepEqual(cards.items, []);
    }
    assert.ok(acceptance.grayscale && acceptance.reducedMotion && !acceptance.hover);
    assert.equal(acceptance.checks.length, 4);
    assert.equal(acceptance.states.length, 6);
    assert.match(acceptance.occlusion, /悬停.*按下.*点击选中.*移出.*键盘/);
    assert.ok(describe(p).includes(acceptance.occlusion));
    for (const s of [...acceptance.checks, ...acceptance.states]) assert.ok(describe(p).includes(s));
  }
});

test("实验室和 Node 共用 36 种独立组合，拒绝无效键及样式注入", () => {
  const context = {};
  for (const name of ["themes", "patterns", "component"])
    runInNewContext(readFileSync(require.resolve("../saas-ui-composer/scripts/" + name), "utf8"), context);
  for (const style of Object.keys(styles)) {
    for (const emphasis of Object.keys(emphases)) {
      const options = { style, emphasis, template: "medical" };
      const p = visualPlan(options);
      assert.equal(p.style.key, style);
      assert.equal(p.emphasis.key, emphasis);
      assert.deepEqual(JSON.parse(JSON.stringify(context.OrbitComponents.visualPlan(options))), p);
    }
  }
  for (const key of ["emphasis", "style", "environment", "frequency"])
    for (const value of ["__proto__", "unknown", ["minimal"], "x; color:red", null])
      assert.throws(() => compose({ ...studio, [key]: value }), new RegExp(key));
});

test("跨页业务组件按字段启用，失去关联时保留可核对的基础视图", () => {
  const { workflowPresets } = require("../saas-ui-composer/scripts/compose");
  for (const [key, expected, missing, removed] of [
    ["finance", "allocation", "currency", "预算与实际支出对照"],
    ["finance", "allocation", "record", "关联流水"],
    ["crm", "board", "time", "跟进时间线"],
    ["agent", "conversation", "step", "执行步骤"],
    ["agent", "conversation", "receipt", "执行回执"],
    ["collaboration", "timeline", "dependency", "甘特图依赖线"],
    ["collaboration", "timeline", "capacity", "成员负载条"],
  ]) {
    const b = workflowPresets[key];
    const plan = compose(b);
    assert.equal(plan.layout, expected);
    assert.ok(plan.components.includes(removed));
    assert.ok(describe(plan).includes(removed));
    const fields = { ...b.fields };
    delete fields[missing];
    const reduced = compose({ ...b, fields, access: "read" });
    assert.equal(reduced.layout, expected);
    assert.ok(!reduced.components.includes(removed));
    assert.equal(reduced.permission, "read");
  }
});

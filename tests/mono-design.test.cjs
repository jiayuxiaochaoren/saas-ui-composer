"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { compose, describe, presets, templates, workflowPresets, resourcePresets } = require("../saas-ui-composer/scripts/compose");
const { css } = require("../saas-ui-composer/scripts/component");
const { themes, contrast } = require("../saas-ui-composer/scripts/themes");

const brief = { role: "运营", entity: "团队设置", goal: "核对并调整席位", intent: "edit", access: "write", projectMode: "new" };
const stepper = { kind: "range", name: "席位步进器" };

test("同一控件独立选择浅色和深色层次，布局、权限、尺寸和反馈保持一致", () => {
  const pair = ["ink", "glass"].map(theme => compose({ ...brief, component: stepper, theme }));
  const [light, dark] = pair.map(p => p.design);
  assert.equal(light.color.mode, "light");
  assert.equal(dark.color.mode, "dark");
  assert.notEqual(light.color.guidance, dark.color.guidance);
  assert.equal(pair[0].permission, pair[1].permission);
  assert.deepEqual(pair[0].pageLayout, pair[1].pageLayout);
  for (const key of ["component", "style", "motion", "material"]) assert.deepEqual(light[key], dark[key]);
  assert.deepEqual(light.color.neutrals, dark.color.neutrals);
  for (const plan of pair) {
    const { system, color, component, material, acceptance } = plan.design;
    const sheet = css(system, plan.design);
    const text = describe(plan);
    for (const token of ["--canvas", "--surface", "--recessed", "--control", "--hover", "--selected", "--raised", "--surface-edge"]) {
      assert.ok(Object.values(color.neutrals).includes(token));
      assert.ok(sheet.includes(token + ": " + system[token.slice(2)] + ";"));
    }
    assert.equal(color.bindings["步进底槽"], "--recessed");
    assert.equal(color.bindings["加减键"], "--control");
    for (const line of [color.guidance, material.target, material.guidance, component.fit.guidance, acceptance.material, acceptance.fit])
      assert.ok(text.includes(line), line);
  }
});

test("依据控件结构限制内部组宽，图表和资源工作区仍使用全部可用空间", () => {
  for (const [name, kind, key] of [
    ["席位步进器", "range", "stepper"], ["服务评分", "form", "rating"],
    ["分格验证码", "login", "code"], ["含税金额", "form", "money"],
    ["每周重复", "form", "choices"], ["自定义输入", "form", "field"],
    ["自定义推送", "switch", "setting"], ["自定义操作", "command", "action"],
  ]) {
    const d = compose({ ...brief, component: { name, kind }, device: "mobile" }).design;
    const { fit } = d.component;
    const sheet = css(d.system, d);
    assert.equal(fit.key, key);
    assert.notEqual(fit.maxInlineSize, "100%");
    assert.ok(sheet.includes("--component-max-inline-size: " + fit.maxInlineSize + ";"));
    assert.ok(sheet.includes("--component-gap: " + fit.gap + ";"));
    assert.ok(d.system.controlHeight >= 44);
  }
  const slider = { ...brief, component: { kind: "range", name: "双端价格区间" } };
  for (const input of [presets.reports, resourcePresets.beds, resourcePresets.turnover, workflowPresets.collaboration, slider])
    assert.equal(compose(input).design.component.fit.maxInlineSize, "100%");
});

test("材质以实际任务、权限和分母为依据，禁用动作及未知进度保持平面", () => {
  const command = { ...brief, component: { kind: "command", name: "保存" } };
  const loading = { ...brief, component: { kind: "loading", name: "导入进度" } };
  for (const [input, material] of [
    [command, "solid"], [{ ...command, access: "read" }, "flat"],
    [{ ...brief, component: stepper }, "inset"], [loading, "flat"],
    [{ ...loading, fields: { total: "总条数", completed: "已完成条数" } }, "inset"],
    [presets.reports, "raised"], [{ ...presets.reports, fields: {} }, "flat"],
    [workflowPresets.finance, "feature"], [resourcePresets.beds, "flat"],
  ]) {
    const d = compose(input).design;
    const sheet = css(d.system, d);
    assert.equal(d.material.key, material);
    assert.ok(sheet.includes("--component-bg: var(" + d.material.background + ");"));
    assert.ok(sheet.includes("--component-fg: var(" + d.material.foreground + ");"));
    assert.ok(sheet.includes("--component-shadow: " + d.material.shadow + ";"));
  }
});

test("已有系统的中性色跨页保留，低对比给出警告，CSS 只接受内置材质与排版规则", () => {
  const system = {
    name: "项目规范", canvas: "#FFFFFF", surface: "#FDFDFD", ink: "#121212", selected: "#121212",
    recessed: "#EEEEEE", control: "#FBFBFB", hover: "#EDEDED", raised: "#FCFCFC", "surface-edge": "#888888",
    controlHeight: 39, space: 9,
  };
  const p = compose({ ...brief, projectMode: "existing", system, component: stepper });
  const d = p.design;
  for (const [key, value] of Object.entries(system)) assert.equal(d.system[key], value);
  assert.deepEqual(compose({ ...presets.reports, projectMode: "existing", system: d.system }).design.system, d.system);
  assert.match(p.warnings.join(""), /ink.*selected/);
  const output = css(d.system, d);
  d.component.fit.gap = d.component.fit.maxInlineSize = d.material.background = d.material.shadow = "; bogus: RED;";
  assert.equal(css(d.system, d), output);
  assert.throws(() => compose({ ...brief, system: { ...system, "control-shadow": "none" } }));
});

test("继承任一内置主题，不产生中性面与功能文字冲突", () => {
  for (const theme of Object.keys(themes)) {
    const { system } = compose({ ...brief, theme }).design;
    const next = compose({ ...presets.reports, projectMode: "existing", system });
    assert.deepEqual(next.warnings, [], theme);
  }
});

test("局部选项和区间筛选不会继承生产监控的告警色面", () => {
  const page = compose(templates.production);
  assert.equal(page.design.material.key, "feature");
  for (const name of ["搜索多选", "价格区间", "每周重复"]) {
    const p = compose({ ...templates.production, component: { kind: "collection", name } });
    assert.equal(p.permission, page.permission);
    assert.equal(p.design.emphasis.key, "micro");
    assert.deepEqual(p.design.cards.items, []);
    assert.equal(p.design.material.key, name === "价格区间" ? "inset" : "flat");
    assert.doesNotMatch(css(p.design.system, p.design), /--component-bg: var\(--feature\)/);
  }
});

test("离散输入独立说明部位、间距、键盘与反馈，保留只读约束", () => {
  for (const name of ["席位步进器", "服务评分", "容量换算", "金额输入", "日期范围"]) {
    const component = { kind: "range", name };
    const d = compose({ ...brief, component }).design;
    assert.doesNotMatch(JSON.stringify([d.component, d.motion, d.color.bindings]), /滑轨|手柄|滑块|拖动/);
    const read = compose({ ...brief, component, access: "read" });
    assert.equal(read.permission, "read");
    assert.equal(read.design.motion.signal, "static");
    assert.match(read.design.component.gates.join(""), /只读/);
  }
});

test("开关关闭与开启使用各自可辨识的滑块前景", () => {
  for (const theme of Object.keys(themes)) {
    const d = compose({ ...brief, theme, component: { kind: "switch", name: "即时提示" } }).design;
    const paint = part => d.system[d.color.bindings[part].slice(2)];
    for (const state of ["关闭", "开启"])
      assert.ok(contrast(paint(state + "底"), paint(state + "滑块")) >= 3, theme + state);
  }
});

test("跨页显式风格保留对应投影，未指定时仍继承宿主", () => {
  const component = { kind: "form", name: "自定义录入" };
  for (const style of ["minimal", "soft"]) {
    const { system, style: initial } = compose({ ...brief, style, component }).design;
    const next = { ...presets.reports, projectMode: "existing", system, component };
    const d = compose({ ...next, style }).design;
    assert.equal(d.style.shadow, initial.shadow);
    assert.ok(css(system, d).includes("--panel-shadow: " + initial.shadow + ";"));
    assert.match(css(system, compose(next).design), /--panel-shadow: var\(--shadow\);/);
  }
});

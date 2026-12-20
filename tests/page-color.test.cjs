"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { themes, pageTokens, contrast, project } = require("../saas-ui-composer/scripts/themes");
const { compose, templates, presets } = require("../saas-ui-composer/scripts/compose");
const { colorRoles, css, emphases } = require("../saas-ui-composer/scripts/component");

const surfaces = ["surface", "canvas", "control", "recessed", "raised", "soft", "subtle", "tint", "selected", "hover"];
const signals = ["danger", "success", "info", "warning"];
const charts = ["chart-2", "chart-3"];

function checkContrast(tokens, label) {
  function check(fg, bg, min = 4.5) {
    const ratio = contrast(tokens[fg], tokens[bg]);
    assert.ok(ratio >= min, [label, fg, bg, ratio.toFixed(2)].join(" / "));
  }
  for (const bg of ["primary", "feature", "accent", ...signals]) check("on-" + bg, bg);
  check("feature-line", "feature", 3);
  for (const series of [...charts, "chart-neutral"]) {
    check(series, "surface", 3);
    check(series, "canvas", 3);
  }
  const labels = [...charts, "chart-neutral", ...signals].map(key => key + "-ink");
  for (const bg of surfaces) {
    for (const fg of ["ink", "muted", "accent", ...labels]) check(fg, bg);
  }
}

function checkExport(output, tokens, label) {
  for (const [key, value] of Object.entries({ brand: tokens.primary, ...tokens }))
    assert.ok(output.includes("--" + key + ": " + value + ";"), label + " / " + key);
}

test("各内置主题的六种强调保留底材和信号，图形及文字各用对应的对比度", () => {
  for (const { key, tokens } of Object.values(themes)) {
    const base = Object.freeze({ ...tokens });
    if (themes[key].mode === "light") {
      assert.notEqual(base.surface, base.canvas, key);
      assert.notEqual(base.recessed, base.control, key);
      assert.notEqual(base.hover, base.selected, key);
      assert.match(base["inset-shadow"], /inset/);
      assert.notEqual(base["surface-shadow"], base["control-shadow"], key);
    }
    const gray = pageTokens(base, { ...emphases.series, saturation: 0 });
    assert.notEqual(gray["chart-2"], gray["chart-3"], key);
    for (const profile of Object.values(emphases)) {
      const label = key + " / " + profile.key;
      const page = pageTokens(base, profile);
      for (const role of ["ink", ...surfaces.filter(k => k !== "tint"), "surface-edge", "surface-shadow",
        "control-shadow", "inset-shadow", ...signals])
        assert.equal(page[role], base[role], label + " / " + role);
      assert.notEqual(page["chart-2"], page["chart-3"], label);
      checkContrast(page, label);
    }
  }
});

test("实验室面积和饱和度独立调整，灰度时各系列保留自己的明度，满色主卡保留配对前景", () => {
  const base = { ...themes.flight.tokens, "on-feature": "#FFFFFF", "feature-line": "#EEEFF8" };
  const full = pageTokens(base, { ...emphases.feature, area: 40 });
  const empty = pageTokens(base, { ...emphases.feature, area: 0 });
  assert.equal(empty.feature, base.surface);
  assert.notEqual(empty["on-feature"], full["on-feature"]);
  for (const key of ["feature", "on-feature", "feature-line"]) assert.equal(full[key], base[key]);
  for (const key of ["primary", ...charts]) assert.equal(empty[key], full[key]);
  const gray = pageTokens(base, { ...emphases.series, saturation: 0 });
  const vivid = pageTokens(base, { ...emphases.series, saturation: 150 });
  for (const key of ["primary", ...charts]) {
    assert.match(gray[key], /^#([\da-f]{2})\1\1$/i);
    assert.notEqual(gray[key], vivid[key]);
  }
  assert.notEqual(gray["chart-2"], gray["chart-3"]);
  for (const page of [full, empty, gray, vivid]) checkContrast(page, "flight");
});

const lamp = {
  role: "住户", entity: "灯具", intent: "edit", access: "write", goal: "调整房间亮度",
  fields: { station: "灯号", zone: "房间", geo: "平面图坐标", metric: "当前亮度", setting: "目标亮度" },
};
const briefs = {
  micro: templates.studio,
  dual: presets.reports,
  feature: templates.production,
  glow: lamp,
  series: { ...templates.studio, intent: "edit" },
  muted: templates.hiring,
};

test("同一主题按业务选择六种强调，页面差量、主题实验室和导出的 CSS 一致", () => {
  for (const theme of ["ink", "hiring", "teal", "production", "fleet", "flight"]) {
    const { tokens } = themes[theme];
    for (const [key, brief] of Object.entries(briefs)) {
      const label = theme + " / " + key;
      const { design } = compose({ ...brief, theme, projectMode: "new" });
      assert.equal(design.emphasis.key, key, label);
      assert.equal(design.color.inherited, false, label);
      const page = pageTokens(tokens, emphases[key]);
      const baseRoles = colorRoles(tokens);
      for (const [role, value] of Object.entries(baseRoles)) assert.equal(design.system[role], value, label + " / " + role);
      assert.deepEqual({ ...baseRoles, ...design.color.page }, colorRoles(page), label);
      for (const [role, value] of Object.entries(design.color.page)) assert.notEqual(value, baseRoles[role], label);
      checkExport(css(design.system), tokens, label);
      checkExport(css(design.system, design), page, label);
      if (key === "series") {
        const series = design.color.series.slice(0, 3);
        assert.deepEqual(series.map(item => item.color), ["--accent", "--chart-2", "--chart-3"]);
        for (const field of ["mark", "shape"]) {
          assert.ok(series.every(item => item[field]), label);
          assert.equal(new Set(series.map(item => item[field])).size, 3, label);
        }
      }
    }
  }
});

test("手动强调按数据条件生效，字段不足时导出回退后的颜色", () => {
  const brief = { ...presets.reports, theme: "flight", projectMode: "new", emphasis: "feature" };
  const fields = { ...brief.fields };
  delete fields.metric;
  const full = compose(brief).design;
  const reduced = compose({ ...brief, fields }).design;
  assert.equal(full.emphasis.key, "feature");
  assert.equal(reduced.emphasis.key, "micro");
  assert.deepEqual(project(full.system).tokens, project(reduced.system).tokens);
  const base = themes.flight.tokens;
  assert.equal(full.color.bindings["主卡底色"], "--feature");
  assert.equal(reduced.color.bindings["主卡底色"], undefined);
  assert.notEqual(reduced.color.page.feature, base.feature);
  checkExport(css(full.system, full), pageTokens(base, emphases.feature), "feature");
  checkExport(css(reduced.system, reduced), pageTokens(base, emphases.micro), "micro");
});

test("同为控制室，产线与船舶使用各自暗色，航空调度保留明亮日间色板", () => {
  const fleet = {
    role: "船长", entity: "船舶", goal: "监控船队位置", intent: "monitor",
    fields: { geo: "经纬度", metric: "航速", alert: "偏航告警" },
  };
  const flight = {
    role: "航空调度员", entity: "航班", goal: "安排航班时段", intent: "schedule",
    fields: { start: "起飞时间", end: "到达时间", group: "机组" },
  };
  for (const projectMode of ["new", "redesign"]) {
    for (const [brief, key, mode] of [[templates.production, "production", "dark"], [fleet, "fleet", "dark"], [flight, "flight", "light"]]) {
      const plan = compose({ ...brief, projectMode, environment: "control" });
      assert.equal(plan.palette.key, key);
      assert.equal(plan.palette.mode, mode);
      assert.equal(plan.design.style.key, "industrial");
      assert.equal(plan.design.system.brand, themes[key].tokens.primary);
    }
  }
});

test("已有项目跨页保留自定义品牌、系列和主卡，不用页面强调覆盖宿主变量", () => {
  const system = {
    ...compose({ ...presets.reports, theme: "paper", projectMode: "new" }).design.system,
    brand: "#263746", feature: "#2A3948", "on-feature": "#F2F2EF", "feature-line": "#D5BD81",
    "chart-2": "#77461F", "chart-3": "#573470",
  };
  const original = { ...system };
  for (const [emphasis, brief] of Object.entries(briefs)) {
    const { design, palette } = compose({ ...brief, projectMode: "existing", system, emphasis });
    assert.equal(palette.source, "project");
    assert.equal(design.emphasis.key, emphasis);
    assert.equal(design.color.inherited, true);
    assert.deepEqual(design.system, original);
    assert.deepEqual(design.color.page, {});
    const output = css(design.system, design);
    checkExport(output, project(original).tokens, emphasis);
  }
});

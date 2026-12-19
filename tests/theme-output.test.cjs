"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { themes, contrast, project } = require("../saas-ui-composer/scripts/themes");
const { compose, describe } = require("../saas-ui-composer/scripts/compose");
const { css, kinds } = require("../saas-ui-composer/scripts/component");
const base = { role: "仓管", entity: "货位", intent: "lookup", goal: "定位待盘点货位" };

test("各场景配色可完整导出、跨页复用，显式换肤仍保留宿主尺寸", () => {
  for (const [theme, { tokens, mode }] of Object.entries(themes)) {
    const { design } = compose({
      ...base,
      theme,
      system: { name: "盘点", brand: "#eeffee", controlHeight: 42 },
    });
    const system = design.system;
    const other = compose({ ...base, system, intent: "analyze" });
    assert.deepEqual(other.design.system, system);
    assert.equal(other.palette.mode, mode);
    assert.equal(system.controlHeight, 42);
    const text = css(system);
    assert.ok(text.includes("color-scheme: " + mode + ";"));
    for (const [name, value] of Object.entries(tokens))
      assert.ok(text.includes("--" + name + ": " + value + ";"), [theme, name].join("/"));
    for (const signal of ["warning", "success", "danger", "info"])
      assert.ok(contrast(tokens[signal], tokens["on-" + signal]) >= 4.5);
    for (const name of ["chart-2-ink", "chart-3-ink", "chart-neutral-ink"])
      for (const bg of ["canvas", "surface", "subtle", "tint", "soft"])
        assert.ok(contrast(tokens[name], tokens[bg]) >= 4.5, [theme, name, bg].join("/"));
  }
});
test("库外交互按控件部位输出配色变量，项目色与任务无关", () => {
  const system = { name: "暗色工作区", surface: "#10151a", brand: "#a3ed55", "chart-2": "#ae74dd" };
  const seed = compose({ ...base, system });
  assert.equal(seed.palette.mode, "dark");
  assert.equal(seed.design.system["chart-2"], system["chart-2"]);
  const tokens = project(seed.design.system).tokens;
  for (const key of ["ink", "muted", "accent", "chart-2-ink", "success-ink"])
    assert.ok(contrast(tokens[key], system.surface) >= 4.5);
  for (const kind of Object.keys(kinds)) {
    const result = compose({ ...base, system, component: { name: "货位温度", kind } });
    assert.deepEqual(result.design.system, seed.design.system);
    const entries = Object.entries(result.design.color.bindings);
    assert.ok(entries.length >= 2);
    for (const [part, token] of entries) {
      assert.ok(Object.hasOwn(tokens, token.slice(2)), token);
      assert.ok(describe(result).includes(part + " " + token));
    }
    assert.ok(describe(result).includes("换肤验收"));
  }
});
test("保留项目显式颜色并提示对比度冲突，不接受注入或自定义 URL", () => {
  const system = {
    name: "工作区",
    brand: "#ffffff",
    "on-primary": "#eeeeee",
    "feature-line": "#ffffff",
  };
  const plan = compose({ ...base, system });
  assert.equal(plan.design.system["on-primary"], system["on-primary"]);
  assert.match(plan.warnings.join(), /on-primary.*brand/);
  assert.match(plan.warnings.join(), /feature-line/);
  for (const key of ["chart-2", "on-accent", "select-arrow", "shadow"])
    assert.throws(() =>
      compose({ ...base, system: { ...system, [key]: "url(https://example.org)" } }),
    );
});

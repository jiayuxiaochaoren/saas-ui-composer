"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { compose, describe, lockProject, templates } = require("../saas-ui-composer/scripts/compose");
const { chartTokens, css, styles } = require("../saas-ui-composer/scripts/component");

const commerce = overrides => compose({
  ...templates.commerce, projectMode: "new", theme: "commerce", ...overrides,
});

function checkChart(design, expected) {
  assert.deepEqual(design.chart.tokens, expected);
  const output = css(design.system, design);
  for (const [key, value] of Object.entries(expected))
    assert.ok(output.includes("--" + key + ": " + value + ";"), key);
}

test("电商六种风格分别指导控件、卡片、图形、交互与验收，不改变数据、色板或权限", () => {
  const base = commerce();
  const variants = Object.keys(styles).map(style => commerce({ style }));
  for (const part of ["components", "cards", "charts", "interaction", "verify"]) {
    const choices = variants.map(p => p.design.style.craft[part]);
    assert.equal(new Set(choices).size, 6, part);
    for (const text of choices) {
      assert.match(text, /[\u4e00-\u9fff]/);
      assert.doesNotMatch(text, /#[a-f0-9]{3,8}/i);
    }
  }
  const geometries = new Set();
  for (const p of variants) {
    const { design } = p;
    assert.deepEqual(p.brief.fields, base.brief.fields);
    assert.deepEqual(p.palette, base.palette);
    assert.deepEqual(design.emphasis, base.design.emphasis);
    assert.equal(p.permission, base.permission);
    assert.equal(p.layout, base.layout);
    assert.deepEqual(design.chart.encoding, base.design.chart.encoding);
    assert.equal(design.chart.treatment, "grouped");
    assert.equal(design.chart.tokens["chart-area-opacity"], "0");
    const text = describe(p);
    for (const rule of Object.values(design.style.craft)) assert.ok(text.includes(rule), rule);
    checkChart(design, chartTokens(design.expression.key, "grouped", design.style.key));
    geometries.add(JSON.stringify(design.chart.tokens));
  }
  assert.equal(geometries.size, 6);
  assert.throws(() => chartTokens("data", "standard", "__proto__"), /style/);
});

test("保留项目尺寸与明确的视觉语言，锁定的工作站不新增可调分区", () => {
  for (const options of [{ expression: "airy" }, { preferences: { preferredExpression: "airy" } }]) {
    const { design } = commerce({ style: "industrial", ...options });
    checkChart(design, chartTokens("airy", design.chart.treatment));
  }
  const system = lockProject(commerce({ style: "workstation" }));
  const { design } = commerce({ system, style: "spatial" });
  assert.equal(design.style.key, "workstation");
  assert.equal(design.style.controlHeight, system.controlHeight);
  assert.match(design.style.craft.cards, /沿用已有分区/);
  assert.match(design.style.craft.verify, /原有尺寸/);
  assert.doesNotMatch(design.style.craft.interaction, /调宽/);
  checkChart(design, chartTokens(design.expression.key, design.chart.treatment));
});

test("实测读数保留间隔与断点，缺测或局部修改时收回无依据的图表", () => {
  const trend = compose({ ...templates.production, style: "soft" }).design;
  assert.equal(trend.chart.treatment, "sampled");
  assert.equal(trend.chart.tokens["chart-curve"], "linear");
  assert.equal(trend.chart.tokens["chart-area-opacity"], "0");
  assert.match(trend.style.craft.charts, /缺测处断开/);
  assert.equal(chartTokens("data", "standard", "soft")["chart-curve"], "monotone");
  const cases = [
    commerce({ fields: { order: "订单号" }, style: "industrial" }),
    commerce({ component: { kind: "switch", name: "提醒" }, access: "read", style: "spatial" }),
  ];
  for (const { design } of cases) {
    assert.equal(design.chart.kind, "none");
    assert.equal(design.style.craft.charts, design.chart.fallback);
  }
  assert.match(cases[1].design.style.craft.cards, /沿用当前容器/);
  assert.match(cases[1].design.style.craft.interaction, /只读/);
  assert.doesNotMatch(cases[1].design.style.craft.interaction, /调节|写入/);
  const review = commerce({ access: "review", style: "spatial" });
  assert.match(review.design.style.craft.interaction, /复核.*确认/);
  assert.doesNotMatch(styles.spatial.craft.interaction, /只读|复核/);
});

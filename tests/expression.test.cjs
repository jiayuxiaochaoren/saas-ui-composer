"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { css, chartTokens, expressionTokens, expressions } = require("../saas-ui-composer/scripts/component.js");
const cli = require.resolve("../saas-ui-composer/scripts/compose.js");
const { compose, describe, templates, workflowPresets, presets, resourcePresets } = require(cli);

const fields = { record: "项目 ID", metric: "有效点击数", time: "观测日", group: "站点",
  stage: "项目阶段", deadline: "跟进日期", owner: "负责人" };
const base = { role: "站点运营", entity: "出海项目", intent: "analyze", goal: "核对点击与来源", fields, theme: "paper" };
const plan = overrides => compose({ ...base, ...overrides });
const preferences = { preferredExpression: "airy", avoidExpressions: ["swiss"],
  references: ["白透黑"], likes: ["留白与细分隔"], dislikes: ["厚重装饰"] };

test("全部视觉语言都导出独立参数，切换语言时其余 CSS、业务结构和权限保持一致", () => {
  const variants = new Set(), common = new Set(), charts = new Set();
  const initial = plan();
  assert.equal(Object.keys(expressions).length, 13);
  for (const expression of Object.keys(expressions)) {
    const p = plan({ expression });
    const tokens = expressionTokens(expression);
    const marks = chartTokens(expression, p.design.chart.treatment);
    assert.deepEqual(p.design.chart.tokens, marks);
    assert.match(marks["chart-bar"], /^\d\d%$/);
    assert.match(marks["chart-stroke"], /^[\d.]+px$/);
    assert.match(marks["chart-dash"], /^\d+ \d+$/);
    charts.add(JSON.stringify(marks));
    assert.deepEqual(p.design.expression.tokens, tokens);
    assert.equal(Object.keys(tokens).length, 10);
    if (expression === "finance") assert.match(tokens["expr-numeric"], /,serif$/);
    if (["instrument", "data"].includes(expression)) assert.match(tokens["expr-numeric"], /,monospace$/);
    assert.equal(p.design.expression.source, "page");
    for (const k of ["system", "style", "material", "composition", "hierarchy", "cards"])
      assert.deepEqual(p.design[k], initial.design[k]);
    assert.equal(p.permission, initial.permission);
    const out = execFileSync(process.execPath, [cli, "-", "--css"], {
      input: JSON.stringify(p.brief), encoding: "utf8",
    });
    for (const [key, value] of Object.entries({ ...tokens, ...marks })) assert.ok(out.includes("--" + key + ": " + value + ";"));
    const rows = out.split("\n");
    variants.add(rows.filter(row => row.includes("--expr-")).join("\n"));
    common.add(rows.filter(row => !row.includes("--expr-") && !Object.keys(marks).some(k => row.includes("--" + k + ":"))).join("\n"));
  }
  assert.equal(variants.size, 13);
  assert.equal(charts.size, 13);
  assert.equal(common.size, 1);
});

test("偏好按字段继承，试用只影响本页，排除或清除原偏好后可恢复推荐", () => {
  const first = plan({ preferences });
  const system = first.design.system;
  assert.deepEqual(system.preferences, preferences);
  assert.notEqual(system.preferences.likes, preferences.likes);
  assert.equal(first.design.expression.key, "airy");
  assert.equal(first.design.expression.source, "project");
  assert.match(describe(first), /白透黑.*留白与细分隔.*厚重装饰/);
  const next = overrides => plan({ intent: "lookup", projectMode: "existing", system, ...overrides });
  const trial = next({ expression: "data" });
  assert.equal(trial.design.expression.key, "data");
  assert.deepEqual(trial.design.system, system);
  assert.equal(next({ system: trial.design.system }).design.expression.key, "airy");
  const updated = next({ preferences: { preferredExpression: "finance", likes: [" 细线 ", "细线"] } });
  assert.deepEqual(updated.design.system.preferences, { ...preferences, preferredExpression: "finance", likes: ["细线"] });
  const cleared = next({ preferences: { preferredExpression: null } });
  assert.equal(cleared.design.expression.source, "recommended");
  assert.equal(cleared.design.system.preferences.preferredExpression, undefined);
  assert.notEqual(cleared.design.expression.key, "swiss");
  const excluded = next({ preferences: { avoidExpressions: ["airy", "swiss"] } });
  assert.equal(excluded.design.expression.source, "recommended");
  assert.ok(!["airy", "swiss"].includes(excluded.design.expression.key));
  assert.match(excluded.warnings.join(""), /排除/);
  assert.deepEqual(system.preferences, preferences);
});

test("语言必须合法且符合排除条目，自由文本和外部修改的视觉变量不进入 CSS", () => {
  const { design } = plan({ preferences: { ...preferences, likes: ["};body{color:red}"] } });
  const { system } = design;
  assert.throws(() => plan({ expression: "swiss", system }), /冲突/);
  assert.throws(() => plan({ preferences: { preferredExpression: "swiss" }, system }), /冲突/);
  for (const invalid of [
    null, { preferredExpression: "constructor" }, { avoidExpressions: Object.keys(expressions) },
    { ...preferences, avoidExpressions: ["airy"] }, { avoidExpressions: ["unknown"] },
    { references: [" "] }, { likes: "留白" }, { unknown: true },
  ]) {
    assert.throws(() => plan({ preferences: invalid }));
    assert.throws(() => plan({ system: { ...system, preferences: invalid } }));
  }
  const expression = { key: "airy", tokens: { "expr-radius": "0; }body{color:red}" } };
  const chart = { treatment: "x;body{}", tokens: { "chart-bar": "0%;body{}" } };
  const output = css(system, { ...design, expression, chart });
  assert.doesNotMatch(output, /body/);
  assert.match(output, /--expr-radius: 20px;/);
  assert.match(css(system), /--expr-radius: 20px;/);
  assert.throws(() => expressionTokens("__proto__"), /expression/);
  assert.throws(() => chartTokens("__proto__"), /expression/);
});

test("专业生产力按任务推荐，精品品牌仅适用于明确指定或项目继承", () => {
  assert.equal(plan({ intent: "triage" }).design.expression.key, "productivity");
  const avoidExpressions = Object.keys(expressions).filter(k => k !== "brand");
  assert.throws(() => plan({ preferences: { avoidExpressions } }), /brand/);
  const first = plan({ preferences: { preferredExpression: "brand", avoidExpressions } });
  const next = plan({ intent: "triage", projectMode: "existing", system: first.design.system });
  assert.equal(next.design.expression.key, "brand");
  assert.equal(next.design.expression.source, "project");
  assert.equal(plan({ expression: "brand" }).design.expression.source, "page");
});

test("有观测画趋势，有分类画条形，别名、单值与无关的局部操作不生成趋势", () => {
  const metric = "有效点击数", time = "观测日", owner = "负责人";
  const chart = (fields, overrides) => plan({ fields, expression: "airy", ...overrides }).design.chart;
  const trend = chart({ metric, time });
  assert.equal(trend.kind, "line");
  assert.equal(trend.tokens["chart-curve"], "monotone");
  assert.ok(Number(trend.tokens["chart-area-opacity"]) > 0);
  assert.match(trend.interaction, /键盘/);
  assert.match(trend.fallback, /单值.*缺失.*异常/);
  const grouped = chart({ metric, time, group: "渠道" }, { volume: "large" });
  assert.equal(grouped.encoding.series, "渠道");
  assert.equal(grouped.tokens["chart-area-opacity"], "0");
  assert.match(grouped.dense, /当前.*极值.*断点/);
  const snapshot = chart({ metric, group: "站点" });
  assert.equal(snapshot.kind, "bar");
  assert.match(snapshot.axes, /站点.*零点/);
  assert.ok(snapshot.geometry.includes(snapshot.tokens["chart-bar"]));
  assert.equal(chart({ metric, group: owner, owner }, { scope: "self" }).kind, "none");
  for (const input of [{}, { time }, { metric }, { metric, time: metric }, { metric, group: metric }])
    assert.equal(chart(input).kind, "none");
  for (const input of [{ metric, time: metric }, { metric, group: metric }])
    assert.equal(plan({ fields: input }).layout, "table");
  assert.equal(plan({ fields: { metric, time: metric, group: "站点" } }).layout, "ranking");
  assert.equal(chart({ metric, time }, { component: { kind: "command", name: "保存" } }).kind, "none");
  const production = compose({ ...templates.production, expression: "airy" });
  assert.equal(production.design.chart.tokens["chart-curve"], "linear");
  assert.match(css(production.design.system, production.design), /--chart-curve: linear;/);
  assert.match(describe(production), /图表编排.*直线连接/);
});

test("专用分布保留来源、对照与聚合依据，缺少度量时收回图形", () => {
  const finance = compose(workflowPresets.finance).design.chart;
  assert.equal(finance.kind, "distribution");
  assert.equal(finance.encoding.reference, workflowPresets.finance.fields.committed);
  const beds = compose(resourcePresets.beds).design.chart;
  assert.equal(beds.encoding.aggregate, "countDistinct");
  assert.equal(beds.encoding.measure, resourcePresets.beds.fields.resource);
  assert.equal(compose(presets.routes).design.chart.encoding.destination, presets.routes.fields.destination);
  const { load, ...rest } = presets.routes.fields;
  assert.equal(compose({ ...presets.routes, fields: rest }).design.chart.kind, "none");
});

test("电商概览、商品排行和履约使用各自的比较对象与口径", () => {
  const shop = templates.commerce;
  const overview = compose(shop);
  assert.equal(overview.design.chart.kind, "line");
  const products = compose({ ...shop, intent: "browse" });
  assert.equal(products.design.chart.kind, "bar");
  assert.equal(products.design.chart.encoding.category, shop.fields.product);
  assert.ok(products.design.composition.primary.entry.includes(shop.fields.product));
  const fulfillment = compose({ ...shop, intent: "triage" });
  assert.equal(fulfillment.design.chart.kind, "distribution");
  assert.equal(fulfillment.design.chart.encoding.measure, shop.fields.order);
  assert.equal(fulfillment.design.chart.encoding.aggregate, "countDistinct");
  assert.ok(!fulfillment.design.hierarchy.primary.fields.includes(shop.fields.metric));
  assert.match(fulfillment.design.cards.items[0].reason, /去重核对/);
});

test("同色备选独立编排字段、组件、桌面分区、窄屏顺序与操作路径，沿用权限和范围", () => {
  const b = { compareLayouts: true, fields: { ...fields, alert: "告警判定", geo: "经纬度" }, scope: "self", volume: "large" };
  const p = plan(b);
  const alternatives = p.design.composition.alternatives;
  assert.deepEqual(alternatives.map(a => a.key), ["metric", "events", "process", "tasks", "spatial", "objects"]);
  assert.equal(new Set(alternatives.map(a => a.components.join())).size, alternatives.length);
  for (const a of alternatives) {
    assert.equal(a.path[0], a.entry);
    assert.deepEqual(a.desktop.flat(), a.hierarchy.compact);
    assert.deepEqual(a.hierarchy.regions.flatMap(r => r.components), a.components);
    assert.equal(a.permission, "read");
    assert.ok(!a.hierarchy.regions.some(r => r.role === "action"));
    assert.ok(!a.hierarchy.regions.flatMap(r => r.fields).includes(fields.owner));
    assert.ok(a.components.includes("分页器"));
  }
  assert.ok(alternatives.find(a => a.key === "process").components.includes("阶段筛选"));
  assert.equal(alternatives.find(a => a.key === "objects").chart.kind, "none");
  assert.match(describe(p), /备选组件.*窄屏.*\n备选路径/);
  const review = plan({ ...b, intent: "triage", access: "review" });
  for (const a of review.design.composition.alternatives) {
    assert.equal(a.permission, "review");
    assert.ok(a.components.includes("变更复核"));
    assert.ok(a.path.includes(review.action));
  }
});

test("有告警依据才启用异常队列，个人范围、复核权限和批次趋势分别落到对应区域", () => {
  const normal = plan({ intent: "triage" });
  const alert = plan({ intent: "triage", access: "review", scope: "self", fields: { ...fields, alert: "告警判定" } });
  assert.equal(normal.components.includes("异常筛选"), false);
  assert.equal(normal.design.hierarchy.primary.role, "object");
  assert.ok(alert.components.includes("异常筛选"));
  assert.match(alert.wide, /按「告警判定」筛选/);
  const { primary, regions } = alert.design.hierarchy;
  assert.equal(primary.role, "status");
  assert.ok(primary.fields.includes("告警判定"));
  assert.ok(!regions.flatMap(r => r.fields).includes("负责人"));
  assert.match(regions.find(r => r.role === "action").action, /复核/);
  const trend = regions.find(r => r.role === "analysis");
  assert.deepEqual(trend.cards, ["integrated"]);
  assert.match(trend.action, /整批指标保留原范围/);
  assert.equal(normal.design.hierarchy.regions.some(r => r.role === "action"), false);
});

test("主辅材质、来源和无数据降级均绑定真实字段，局部控件不产生整页构图", () => {
  const featured = plan({ emphasis: "feature" }).design.hierarchy;
  assert.equal(featured.primary.material, "feature");
  assert.deepEqual(featured.primary.cards, ["solid"]);
  assert.deepEqual(featured.regions[1].cards, ["integrated"]);
  assert.equal(featured.regions[2].emphasis, "context");
  const missing = plan({ fields: { owner: "负责人" }, scope: "self" }).design.hierarchy;
  assert.equal(missing.regions.length, 1);
  assert.deepEqual(missing.primary.fields, []);
  assert.equal(missing.primary.role, "plain");
  const local = plan({ preferences, component: { kind: "command", name: "保存" } });
  assert.equal(local.design.hierarchy, undefined);
  assert.equal(local.design.expression.key, "airy");
  const languages = new Set();
  for (const group of [templates, workflowPresets, presets, resourcePresets]) {
    for (const brief of Object.values(group)) {
      const { design, permission } = compose(brief);
      const { primary, regions, compact } = design.hierarchy;
      languages.add(design.expression.key);
      assert.deepEqual(regions.filter(r => r.emphasis === "primary"), [primary]);
      assert.deepEqual(compact, regions.map(r => r.title));
      assert.deepEqual(regions.flatMap(r => r.cards || []).sort(), design.cards.items.map(c => c.key).sort());
      assert.ok(regions.every(r => r.action && r.fallback && r.fields.every(v => Object.values(brief.fields).includes(v))));
      assert.ok(regions.slice(1).every(r => r.material === "flat"));
      assert.equal(regions.some(r => r.role === "action"), permission !== "read");
    }
  }
  assert.ok(languages.size > 1);
});

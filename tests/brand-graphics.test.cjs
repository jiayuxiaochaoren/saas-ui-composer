"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { compose, describe, presets, resourcePresets, workflowPresets, templates } =
  require("../saas-ui-composer/scripts/compose.js");
const { css } = require("../saas-ui-composer/scripts/component.js");

const fields = { time: "统计周", group: "门店编号", metric: "销售份数", record: "销售单号" };
const base = { role: "店长", entity: "烘焙门店", goal: "核对周销量", intent: "analyze", fields, theme: "paper",designMode:"brand" };
const preferences = { brandMotif: "麦穗切口" };
const graphic = (b, extra) => compose({ ...b, designMode:"brand", preferences, ...extra }).design.brandGraphic;
const drop = (fields, ...names) => Object.fromEntries(Object.entries(fields).filter(([key]) => !names.includes(key)));

test("识别图形落在同一批观测上，沿用既有布局、权限、图表和项目变量", () => {
  const before = compose(base);
  const after = compose({ ...base, preferences });
  assert.equal(before.design.brandGraphic.mode, "functional");
  const g = after.design.brandGraphic;
  assert.equal(g.mode, "integrated");
  assert.deepEqual(g.variants.map(v => v.key), ["cursor", "focus", "group"]);
  assert.deepEqual(g.variants[0].keys, ["统计周", "门店编号"]);
  for (const v of g.variants) {
    assert.match(v.geometry, /麦穗切口/);
    assert.ok(describe(after).includes(v.geometry));
    assert.ok(describe(after).includes("assets/launch.html?view=" + v.example));
  }
  for (const key of ["hierarchy", "expression", "chart", "composition", "cards"])
    assert.deepEqual(after.design[key], before.design[key]);
  assert.equal(before.permission, after.permission);
  assert.deepEqual(before.pageLayout, after.pageLayout);
  const text = compose({ ...base, preferences: { brandMotif: "角标 } body { display:none }" } });
  assert.equal(css(text.design.system, text.design), css(before.design.system, before.design));
});

test("项目传递轮廓，跨页按当前任务重算。允许清除、排除或只在本页用品牌表达", () => {
  const system = compose({ ...base, preferences: { designMode:"brand", brandMotif: "  麦穗切口 " } }).design.system;
  const existing = { ...workflowPresets.crm, projectMode: "existing", system };
  const board = compose(existing).design.brandGraphic;
  assert.equal(board.motif, "麦穗切口");
  assert.equal(board.variants[0].key, "phase");
  const without = compose({ ...existing, preferences: { brandMotif: null } }).design;
  assert.equal(without.brandGraphic.motif, null);
  assert.equal(without.system.preferences?.brandMotif, undefined);
  assert.equal(system.preferences.brandMotif, "麦穗切口");
  assert.equal(graphic(existing, { preferences: { avoidExpressions: ["brand"] } }).mode, "none");
  assert.equal(compose({ ...base, expression: "brand" }).design.brandGraphic.mode, "integrated");
  for (const brandMotif of ["   ", [], "甲".repeat(101)])
    assert.throws(() => compose({ ...base, preferences: { brandMotif } }), /brandMotif/);
});

test("时序、汇总、定位和来源分别验证，缺测或重复键不补造数据", () => {
  const withFields = f => graphic(base, { fields: f }).variants;
  assert.deepEqual(withFields(drop(fields, "time")).map(v => v.key), ["group"]);
  assert.deepEqual(withFields(drop(fields, "metric")), []);
  assert.deepEqual(withFields(drop(fields, "group"))[0].keys, ["统计周"]);
  for (const f of [drop(fields, "record"), { ...fields, record: fields.time }]) {
    assert.equal(withFields(f)[0].bindings.object, undefined);
    assert.match(withFields(f)[0].interaction, /不添加单条记录/);
  }
  for (const geo of [undefined, fields.time, fields.metric, fields.group]) {
    const v = withFields(geo ? { ...fields, geo } : fields).find(v => v.key === "group");
    assert.ok(v);
    assert.equal(v.bindings.geo, undefined);
  }
  const positioned = withFields({ ...fields, geo: "各门店经纬度" });
  assert.equal(positioned.find(v => v.key === "group").bindings.geo, "各门店经纬度");
  const self = graphic(base, { fields: { ...fields, owner: fields.group }, scope: "self" });
  assert.ok(!JSON.stringify(self).includes(fields.group));
});

test("批量或高频只保留标记，核销、转床与普通控件不加展示区", () => {
  assert.equal(graphic(base, { volume: "large" }).mode, "functional");
  assert.equal(graphic(workflowPresets.finance).mode, "functional");
  const task = { ...base, intent: "triage", fields: { record: "退单号", stage: "进度", alert: "审核状态" } };
  for (const b of [task, resourcePresets.transfer, presets.shift, presets.capacity,
    { ...base, component: { kind: "switch", name: "显示已闭店" } }]) {
    assert.equal(graphic(b).mode, "none");
    assert.deepEqual(graphic(b).variants, []);
    assert.equal(graphic(b).motif, null);
  }
});

test("阶段时长同时需要阶段起点和业务时钟，跟进截止时间不能替代", () => {
  const crm = workflowPresets.crm;
  const timed = { ...crm.fields, stageSince: "阶段变更时刻", now: "业务时钟" };
  const phase = fields => graphic(crm, { fields }).variants[0];
  assert.deepEqual(phase(timed).keys, [crm.fields.record]);
  assert.equal(phase(timed).bindings.stageSince, timed.stageSince);
  for (const f of [drop(timed, "now"), drop(timed, "stageSince"), { ...timed, now: timed.stageSince },
    { ...timed, stageSince: timed.deadline }, { ...timed, now: timed.deadline }]) {
    assert.equal(phase(f).bindings.stageSince, undefined);
    assert.match(phase(f).geometry, /标记等大/);
  }
});

test("双向线路按有序端点定位，缺坐标时保留方向卡片", () => {
  const { routes } = presets, f = routes.fields;
  const direction = graphic(routes).variants[0];
  assert.deepEqual(direction.keys, [f.origin, f.destination]);
  assert.equal(direction.bindings.geo, f.geo);
  const cards = graphic(routes, { fields: drop(f, "geo") }).variants[0];
  assert.deepEqual(cards.keys, direction.keys);
  assert.equal(cards.bindings.geo, undefined);
  assert.match(cards.geometry, /往返方向/);
  assert.ok(!graphic(routes, { fields: drop(f, "origin") }).variants.some(v => v.key === "direction"));
});

test("资源容量、空间位置与预计离床按本页证据分别选择", () => {
  const { beds, turnover } = resourcePresets;
  const index = graphic(beds).variants[0];
  assert.equal(index.key, "capacity");
  assert.deepEqual(index.keys, [beds.fields.building, beds.fields.floor, beds.fields.zone]);
  const map = graphic(beds, { intent: "locate" }).variants[0];
  assert.equal(map.bindings.position, beds.fields.position);
  const list = graphic(beds, { intent: "locate", fields: drop(beds.fields, "position") }).variants[0];
  assert.equal(list.key, "resource");
  assert.equal(list.bindings.room, undefined);
  assert.deepEqual(list.keys, map.keys);
  assert.equal(graphic(turnover).variants[0].key, "release");
});

test("跨场景和只读模式的所有定位键均可在当前授权字段中核对", () => {
  assert.equal(graphic(templates.production).variants[0].key, "equipment");
  assert.equal(graphic(workflowPresets.agent).variants[0].key, "execution");
  for (const b of [base, ...Object.values({ ...templates, ...workflowPresets, ...presets, ...resourcePresets })]) {
    for (const overrides of [{}, { access: "read", scope: "self" }]) {
      const p = compose({ ...b, designMode:"brand", preferences, ...overrides });
      const { variants } = p.design.brandGraphic;
      const allowed = Object.values(b.fields).filter(name => p.brief.scope !== "self" || name !== b.fields.owner);
      for (const v of variants) {
        const bound = Object.values(v.bindings);
        assert.ok(v.keys.length > 0 && v.keys.every(name => bound.includes(name)));
        assert.equal(new Set(bound).size, bound.length);
        assert.ok(bound.every(name => allowed.includes(name)), b.entity);
        assert.ok(v.fallback && v.geometry && v.interaction);
      }
    }
  }
});

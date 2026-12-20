"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {
  compose,
  describe,
  resourcePresets: { beds, turnover, transfer },
} = require("../saas-ui-composer/scripts/compose.js");
function without(b, ...keys) {
  return {
    ...b,
    fields: Object.fromEntries(
      Object.entries(b.fields).filter(([k]) => !keys.includes(k)),
    ),
  };
}
const uses = (p, k) =>
  p.design.reuse.items.some((i) => i.example === "resources&item=res-" + k);
test("多楼栋、单区周转与跨区办理采用不同的默认视图", () => {
  const samples = new Set();
  for (const [b, key] of [
    [beds, "capacity"],
    [turnover, "timeline"],
    [transfer, "transfer"],
  ]) {
    const p = compose(b);
    assert.equal(p.resourceView, "res-" + key);
    assert.equal(p.palette.key, "teal");
    assert.equal(p.design.cards.reference, null);
    assert.equal(p.design.component.example, "resources&item=res-" + key);
    assert.equal(p.design.reuse.items[0].example, p.design.component.example);
    for (const item of p.design.reuse.items) {
      assert.ok(describe(p).includes(item.example));
      samples.add(item.example);
      for (const [k, v] of Object.entries(item.bindings))
        assert.equal(b.fields[k], v);
    }
  }
  assert.equal(samples.size, 6);
  assert.equal(compose(transfer).permission, "review");
  assert.equal(compose(turnover).design.component.kind, "timeline");
});
test("跨行业按字段选择空间组件，不凭名称伪造可用量、平面位置或预计时间", () => {
  const b = {
    ...beds,
    role: "行政",
    entity: "工位",
    goal: "查找空闲工位",
    intent: "locate",
  };
  assert.equal(compose(b).resourceView, "res-map");
  for (const key of ["position", "room"]) {
    const p = compose({
      ...without(b, key),
      component: { kind: "collection", name: "房间资源分布图" },
    });
    assert.equal(p.design.component.example, null);
    assert.ok(uses(p, "cards") && !uses(p, "map"));
  }
  for (const key of ["zone", "resource", "stage"]) {
    assert.equal(compose(without(b, key)).layout, "table");
  }
  for (const key of ["building", "floor"]) {
    const p = compose(without(b, key));
    assert.ok(!uses(p, "capacity") && !uses(p, "location"));
  }
  assert.ok(!uses(compose(without(b, "available")), "capacity"));
  for (const key of ["now", "forecast"])
    assert.ok(!uses(compose(without(turnover, key)), "timeline"));
  const same = compose({
    ...turnover,
    fields: { ...turnover.fields, forecast: turnover.fields.now },
  });
  assert.ok(!uses(same, "timeline"));
  assert.equal(
    compose({ ...beds, volume: "normal" }).resourceView,
    "res-cards",
  );
});
test("命名组件不能绕过来源、目标、状态、权限或容量检查", () => {
  const request = { kind: "command", name: "跨区域资源转移面板" };
  for (const b of [
    ...[
      "record",
      "available",
      "stage",
      "sourceResource",
      "zone",
      "resource",
    ].map((k) => without(transfer, k)),
    { ...transfer, access: "read" },
    {
      ...transfer,
      fields: { ...transfer.fields, sourceResource: transfer.fields.resource },
    },
    { ...transfer, fields: { ...transfer.fields, capacity: "库位容量" } },
    {
      ...transfer,
      fields: { ...transfer.fields, capacity: "容量", load: "容量" },
    },
  ]) {
    const p = compose({ ...b, component: request });
    assert.equal(p.permission, "read");
    assert.equal(p.design.component.example, null);
    assert.ok(!uses(p, "transfer"));
  }
});

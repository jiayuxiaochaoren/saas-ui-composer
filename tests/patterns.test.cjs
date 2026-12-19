"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { compose, describe, presets } = require("../saas-ui-composer/scripts/compose.js");
const names = (p) => p.design.reuse.items.map((i) => i.name);
function omit(b, ...keys) {
  const fields = { ...b.fields };
  for (const key of keys) delete fields[key];
  return { ...b, fields };
}

test("按真实任务和字段在新模板中选择六种联动，复用简报可追溯", () => {
  const components = new Set();
  for (const b of Object.values(presets)) {
    const p = compose(b);
    assert.ok(p.design.reuse.items.length);
    for (const { name, example, bindings, apply, fallback } of p.design.reuse.items) {
      if (example.startsWith("operations&")) components.add(name);
      assert.ok(Object.keys(bindings).length);
      for (const [key, value] of Object.entries(bindings)) assert.equal(b.fields[key], value);
      for (const part of [name, example, apply, fallback]) assert.ok(describe(p).includes(part));
    }
  }
  assert.deepEqual(
    components,
    new Set(["双向线路卡", "线路地图", "分时货量", "可用运力", "时限分组", "异常处置"]),
  );
});

test("跨部门调拨只复用有依据的方向，命名不能绕过坐标或触发写入", () => {
  const b = {
    role: "领用人",
    entity: "物资调拨",
    goal: "核对部门间调拨量",
    intent: "browse",
    access: "write",
    fields: { record: "id", origin: "from", destination: "to", load: "kg" },
  };
  const p = compose({ ...b, component: { name: "线路地图", kind: "collection" } });
  assert.equal(p.layout, "routes");
  assert.equal(p.permission, "read");
  assert.deepEqual(names(p), ["双向线路卡"]);
  assert.equal(p.design.component.example, null);
  assert.equal(compose({ ...b, intent: "lookup" }).layout, "table");
  assert.equal(compose({ ...b, fields: { ...b.fields, origin: "to " } }).layout, "table");
  assert.doesNotMatch(compose(omit(b, "load")).design.reuse.items[0].apply, /数量短条/);
  const chart = compose({ ...b, component: { kind: "chart", name: "双向线路卡" } });
  assert.doesNotMatch(
    chart.design.component.gates.join("") + chart.design.motion.feedback,
    /缺指标|指标口径不明/,
  );
  const map = compose({ ...presets.routes, intent: "locate" });
  assert.equal(map.design.cards.reference.page, "route-map");
  assert.deepEqual(names(map), ["线路地图", "双向线路卡"]);
  assert.deepEqual(names(compose({ ...b, intent: "locate" })), ["双向线路卡"]);
});

test("目录决定记录归属，只有一侧或没有时段依据时不出现多余操作", () => {
  const p = compose(omit(presets.depots, "origin", "deadline", "load"));
  assert.equal(p.layout, "hub");
  assert.ok(p.components.includes("到达记录"));
  assert.doesNotMatch(
    [p.mobile, p.main, p.pageLayout.scope, p.pageLayout.alignment, p.pageLayout.verify].join(""),
    /切换方向|时段|横轴/,
  );
  assert.deepEqual(names(p), ["站点主从列表"]);
  assert.deepEqual(names(compose(omit(presets.depots, "resource"))), ["分时货量"]);
});

test("维修派工缺任何一项匹配依据时退为只读，保留原项目样式和权限", () => {
  const b = {
    role: "班长",
    entity: "维修工单",
    goal: "按工时分派",
    intent: "triage",
    device: "mobile",
    scope: "self",
    access: "review",
    fields: {
      record: "id",
      stage: "进度",
      load: "工时",
      resource: "工位",
      capacity: "可用工时",
      available: "开放状态",
    },
    component: { name: "可用运力", kind: "command" },
    system: { name: "运维台", controlHeight: 42, brand: "#123456" },
  };
  const p = compose(b);
  assert.equal(p.layout, "assignment");
  assert.equal(p.permission, "review");
  assert.equal(p.design.system.brand, b.system.brand);
  assert.match(p.design.reuse.scope, /本人.*复核/);
  assert.deepEqual(names(p), ["可用运力"]);
  for (const key of Object.keys(b.fields)) {
    const q = compose(omit(b, key));
    assert.equal(q.permission, "read", key);
    assert.ok(!names(q).includes("可用运力"));
    assert.doesNotMatch(
      q.design.component.keyboard + q.design.reuse.items[0].apply,
      /回写|空格执行/,
    );
  }
  assert.equal(compose({ ...b, fields: { ...b.fields, capacity: "工时 " } }).permission, "read");
});

test("时限、经营分析和分组权限分别核实，避免给缺字段的控件绑定模拟值", () => {
  for (const key of ["stage", "now", "deadline", "record"])
    assert.ok(!names(compose(omit(presets.shift, key))).includes("时限分组"));
  assert.deepEqual(names(compose(omit(presets.shift, "alert"))), ["时限分组"]);
  assert.equal(compose(omit(presets.reports, "time")).layout, "ranking");
  const b = {
    ...presets.reports,
    scope: "self",
    fields: { ...presets.reports.fields, owner: "技师", group: "技师" },
  };
  assert.doesNotMatch(JSON.stringify(compose(b).design.reuse), /技师/);
});

test("通用记录和订单标识同时存在时保留原有领域布局", () => {
  for (const [intent, fields, layout] of [
    ["monitor", { station: "工位", sequence: "编号", alert: "报警" }, "production"],
    ["advance", { candidate: "候选人", job: "职位", stage: "环节" }, "hiring"],
    ["lookup", { project: "项目", version: "版本", fps: "帧率" }, "studio"],
  ]) {
    const p = compose({
      ...presets.shift,
      intent,
      fields: { record: "记录", order: "订单", ...fields },
    });
    assert.equal(p.layout, layout);
    assert.ok(p.design.reuse.items.length);
  }
});

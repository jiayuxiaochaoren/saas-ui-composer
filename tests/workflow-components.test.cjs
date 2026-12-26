"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { compose, describe, workflowPresets } = require("../saas-ui-composer/scripts/compose.js");
// These fixtures exercise the opt-in library of all six branded workflow views.
const agent = {...workflowPresets.agent, designMode:"brand"};
const project = {...workflowPresets.collaboration, designMode:"brand"};
const ids = p => p.design.reuse.items.map(i => i.id).filter(Boolean);
const views = p => p.design.brandGraphic.variants;
const reduced = (b, ...keys) => ({
  ...b, fields: Object.fromEntries(Object.entries(b.fields).filter(([k]) => !keys.includes(k))),
});
const alias = (b, key, source) => ({ ...b, fields: { ...b.fields, [key]: " " + b.fields[source] + " " } });

test("同类流程无须匹配产品名，组件建议、单控件引用和交付文字使用同一组 16 个锚点", () => {
  const seen = new Set();
  for (const b of [agent, project, { ...project, intent: "advance" }]) {
    const renamed = { ...b, role: "值班员", entity: "实验室", goal: "核对记录" };
    const p = compose(renamed);
    assert.deepEqual(ids(p), ids(compose(b)));
    const text = describe(p);
    for (const item of p.design.reuse.items) {
      const { name, group, id, example, bindings, apply, fallback } = item;
      assert.ok(id.startsWith(group + "-"));
      assert.equal(example, group + "&item=" + id);
      for (const [k, value] of Object.entries(bindings)) assert.equal(value, b.fields[k]);
      assert.ok(Object.keys(bindings).length);
      assert.equal(new Set(Object.values(bindings)).size, Object.keys(bindings).length);
      for (const part of [name, "assets/orbit.html?tool=" + example, apply, fallback]) assert.ok(text.includes(part), part);
      const specific = compose({ ...renamed, component: { name, kind: "collection" } });
      assert.equal(specific.design.component.example, example);
      assert.deepEqual(ids(specific), [id]);
      assert.equal(compose({ ...renamed, fields: {}, component: { name, kind: "collection" } }).design.component.example, null);
      seen.add(id);
    }
  }
  assert.deepEqual([...seen].sort(), [
    "prism-artifact", "prism-factory", "prism-receipt", "prism-recover", "prism-review", "prism-ring", "prism-spectrum", "prism-steps",
    "weft-board", "weft-deps", "weft-flow", "weft-gantt", "weft-impact", "weft-load", "weft-ridge", "weft-swatches",
  ]);
});

test("执行、排程与推进各按本页任务排列三种图形，定位键、交互、回退与真实示例一起输出", () => {
  for (const [b, layout, keys, order, anchor, first] of [
    [agent, "conversation", ["run", "step"], "ABC", "", "execution"],
    [project, "timeline", ["project", "record"], "BAC", "#gantt", "interval"],
    [{ ...project, intent: "advance" }, "board", ["project", "record"], "ABC", "#board", "flow"],
  ]) {
    const p = compose({ ...b, access: "read", preferences: { brandMotif: "刻面" } });
    assert.equal(p.layout, layout);
    assert.equal(p.design.brandGraphic.mode, "integrated");
    assert.equal(views(p)[0].key, first);
    assert.equal(views(p).map(v => v.example).join(""), order);
    for (const v of views(p)) {
      assert.deepEqual(v.keys, keys.map(k => b.fields[k]));
      assert.ok(v.geometry.includes("刻面"));
      assert.ok(v.interaction && v.fallback);
      assert.equal(v.href, (b === agent ? "agent" : "project") + ".html?view=" + v.example + "&access=read" + anchor);
      assert.ok(describe(p).includes("assets/" + v.href));
      assert.deepEqual(v.bindings, p.design.reuse.items.find(item => item.name === v.name).bindings);
    }
    assert.doesNotMatch(describe(p), /assets\/launch\.html\?view=A6/);
    assert.ok(!ids(p).some(id => ["prism-review", "prism-recover", "weft-impact"].includes(id)));
  }
});

test("步骤、计量和复核使用独立依据，未知回执没有重试入口，消息权限不能推导工具权限", () => {
  for (const b of [reduced(agent, "run"), reduced(agent, "step"), reduced(agent, "stage"), reduced(agent, "thread"),
    alias(agent, "step", "stage"), alias(agent, "run", "step")]) {
    assert.deepEqual(views(compose(b)), []);
    assert.deepEqual(ids(compose(b)), []);
  }
  for (const b of [reduced(agent, "sequence"), alias(agent, "sequence", "step")]) {
    assert.deepEqual(views(compose(b)).map(v => v.example), ["B"]);
    assert.doesNotMatch(compose(b).design.reuse.items[0].apply, /按已知顺序/);
  }
  for (const b of [reduced(agent, "elapsed", "tokens"), alias(agent, "elapsed", "tokens")])
    assert.ok(!ids(compose(b)).includes("prism-spectrum"));
  const single = views(compose(reduced(agent, "tokens"))).find(v => v.example === "B");
  assert.ok(single.bindings.elapsed);
  assert.doesNotMatch(single.interaction + single.geometry, /Token/);
  const noReceipt = compose(reduced(agent, "receipt"));
  assert.ok(ids(noReceipt).includes("prism-steps"));
  assert.ok(!ids(noReceipt).some(id => /ring|receipt|recover|review/.test(id)));
  assert.match(noReceipt.warnings.join(""), /未知/);
  for (const b of [reduced(agent, "artifact"), reduced(agent, "target"), alias(agent, "target", "artifact"), { ...agent, access: "read" }]) {
    const p = compose({ ...b, component: { name: "发送复核", kind: "command" } });
    assert.equal(p.design.component.example, null);
    assert.match(p.design.component.keyboard, /禁用/);
  }
});

test("工时、日历、检查项、任务关系与成员范围分别控制可选图形及跨页动作", () => {
  for (const b of [reduced(project, "workCalendar"), reduced(project, "load"), alias(project, "workCalendar", "start")]) {
    const p = compose(b);
    assert.ok(ids(p).includes("weft-gantt"));
    assert.ok(!ids(p).includes("weft-ridge"));
    assert.ok(!ids(p).includes("weft-load"));
  }
  const self = compose({ ...project, scope: "self" });
  assert.ok(!ids(self).some(id => /load|swatches/.test(id)));
  for (const item of [...views(self), ...self.design.reuse.items])
    assert.ok(!Object.values(item.bindings).includes(project.fields.owner));
  const withoutChecks = views(compose(reduced(project, "checklist"))).find(v => v.example === "C");
  assert.ok(withoutChecks);
  assert.doesNotMatch(withoutChecks.geometry, /针脚/);
  for (const b of [reduced(project, "dependency"), alias(project, "dependency", "record")]) {
    const p = compose(b);
    assert.ok(!ids(p).some(id => /deps|impact/.test(id)));
    assert.ok(!p.components.includes("甘特图依赖线"));
  }
  for (const b of [reduced(project, "capacity"), alias(project, "capacity", "load")])
    assert.ok(!ids(compose(b)).includes("weft-load"));
  for (const b of [reduced(project, "group"), alias(project, "group", "stage")])
    assert.ok(!ids(compose(b)).includes("weft-flow"));
  for (const b of [reduced(project, "project"), reduced(project, "record"), alias(project, "project", "record")]) {
    assert.deepEqual(ids(compose(b)), []);
    assert.deepEqual(views(compose(b)), []);
  }
  assert.equal(compose(alias(project, "start", "end")).layout, "calendar");
});

test("高频、窄屏、批量和明确排除品牌表达时回到可操作的基础视图", () => {
  for (const [b, core] of [[agent, "prism-steps"], [project, "weft-gantt"]]) {
    for (const override of [{ frequency: "high" }, { device: "mobile" }, { volume: "large" }]) {
      const p = compose({ ...b, ...override });
      assert.ok(ids(p).includes(core));
      assert.equal(p.design.brandGraphic.mode, "functional");
      assert.ok(views(p).every(v => v.href.endsWith("&item=" + core)));
      assert.ok(!ids(p).some(id => /flow|ridge|swatches|factory|spectrum|ring/.test(id)));
    }
    const plain = compose({ ...b, preferences: { avoidExpressions: ["brand"] } });
    assert.ok(ids(plain).includes(core));
    assert.deepEqual(views(plain), []);
    for (const intent of ["lookup", "triage"]) {
      const p = compose({ ...b, intent });
      assert.equal(p.layout, intent === "lookup" ? "table" : "queue");
      assert.deepEqual(views(p), []);
      assert.ok(ids(p).includes(b === agent ? "prism-receipt" : "weft-deps"));
    }
  }
  const many = compose({ ...project, intent: "advance", volume: "large" });
  assert.equal(many.layout, "table");
  assert.ok(many.components.includes("分页器"));
  assert.ok(!ids(many).includes("weft-board"));
});

test("成员可用工时不触发运力调配，调配对象与可用标记仍触发原有匹配校验", () => {
  const review = { ...project, intent: "triage" };
  const p = compose(review);
  assert.equal(p.permission, "review");
  assert.ok(ids(p).includes("weft-impact"));
  assert.match(p.design.reuse.items.find(i => i.id === "weft-impact").apply, /负载差异/);
  assert.doesNotMatch(describe(p), /匹配需要任务标识/);
  const resource = { ...review.fields, resource: "调配对象" };
  const partial = compose({ ...review, fields: resource });
  assert.equal(partial.permission, "read");
  assert.ok(!ids(partial).includes("weft-impact"));
  const assignment = compose({ ...review, fields: { ...resource, available: "可分配状态" } });
  assert.equal(assignment.layout, "assignment");
  assert.deepEqual(ids(assignment), []);
});

test("制片排程已知区间但没有工时日历，仍先定位甘特端点，按人查看是另一种选择", () => {
  const p = compose({
    ...reduced(project, "group", "load", "capacity", "workCalendar", "checklist"),
    entity: "制片进度", access: "read", preferences: { brandMotif: "胶片齿孔" },
  });
  const [primary, secondary] = views(p);
  assert.equal(primary.key, "interval");
  assert.match(primary.geometry, /胶片齿孔.*起止/);
  assert.match(primary.href, /weft-gantt$/);
  assert.equal(secondary.key, "swatches");
  assert.deepEqual(ids(p), ["weft-gantt", "weft-deps", "weft-swatches"]);
  const viewer = compose({ ...agent, access: "read" });
  assert.match(viewer.pageLayout.scope, /只读时隐藏输入区/);
  assert.doesNotMatch(viewer.support.join(""), /草稿/);
});

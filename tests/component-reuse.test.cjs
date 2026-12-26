"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { compose, describe, presets, templates } = require("../saas-ui-composer/scripts/compose.js");
const shop = templates.commerce;
const trend = "charts&item=chart-quality";
const period = "choice&item=ck-period";
const pager = "fields&item=list-pagination";
const hours = "cards&item=dc-wait";
const links = (brief) => compose(brief).design.reuse.items.map((item) => item.example);
function without(brief, key) {
  const fields = { ...brief.fields };
  delete fields[key];
  return { ...brief, fields };
}

test("电商概览按订单号追溯，跨行业分析按记录键追溯，新增和重构均能定位具体交互", () => {
  for (const [brief, id] of [[shop, "order"], [presets.reports, "record"]]) {
    for (const designRequest of [undefined, "重新设计这个后台"]) {
      const plan = compose({ ...brief, ...(designRequest && { designRequest }) });
      const { items } = plan.design.reuse;
      assert.deepEqual(items.map((item) => item.example), [trend, period, pager]);
      assert.equal(items[0].bindings[id], brief.fields[id]);
      assert.deepEqual(items[1].bindings, { time: brief.fields.time });
      assert.equal(items[2].bindings[id], brief.fields[id]);
      assert.match(items[2].apply, /仅长明细/);
      for (const item of items) {
        assert.ok(describe(plan).includes("assets/orbit.html?tool=" + item.example));
        for (const [key, value] of Object.entries(item.bindings)) assert.equal(value, brief.fields[key]);
      }
    }
  }
});

test("商品、订单与履约分别选用当前入口的控件，不借用其它模块的统计依据", () => {
  assert.deepEqual(links({ ...shop, intent: "lookup" }), [pager]);
  const products = compose({ ...shop, intent: "browse" }).design.reuse.items;
  assert.deepEqual(products[0].bindings, { product: shop.fields.product, metric: shop.fields.metric });
  assert.deepEqual(products.map((item) => item.example), ["charts", period, pager]);
  const brief = { ...without(shop, "metric"), intent: "triage", access: "read" };
  assert.deepEqual(links(brief), [hours, period, pager]);
  const { items, scope } = compose(brief).design.reuse;
  assert.deepEqual(Object.keys(items[0].bindings).sort(), ["order", "stage", "time"]);
  assert.match(scope, /隐藏写入/);
  for (const key of ["time", "stage", "order"]) assert.ok(!links(without(brief, key)).includes(hours));
  assert.ok(!links({ ...brief, fields: { ...brief.fields, stage: shop.fields.order } }).includes(hours));
});

test("独立的时间与指标足够看趋势，缺稳定标识、缺历史或本人不可见时收回对应交互", () => {
  const brief = presets.reports;
  assert.deepEqual(links(without(brief, "record")), [trend, period]);
  assert.deepEqual(links(without(brief, "group")), [trend, period, pager]);
  for (const key of ["time", "metric"]) {
    const result = links(without(brief, key));
    assert.ok(!result.includes(trend) && !result.includes(period));
  }
  const alias = { ...brief.fields, record: brief.fields.time };
  assert.deepEqual(links({ ...brief, fields: alias }), [trend, period]);
  const hidden = { ...brief, scope: "self", fields: { ...brief.fields, owner: brief.fields.record } };
  assert.deepEqual(links(hidden), [trend, period]);
  assert.ok(!JSON.stringify(compose(hidden).design.reuse).includes(brief.fields.record));
});

test("只改分页或日期控件时不推荐整页，带时间的长台账也能直接定位分页", () => {
  for (const [name, example] of [["列表分页", pager], ["日期范围", period]]) {
    const brief = { ...shop, component: { name, kind: "collection" } };
    assert.deepEqual(links(brief), [example]);
    assert.ok(Object.keys(compose(brief).design.reuse.items[0].bindings).length);
  }
  const chart = { ...shop, component: { name: "实付金额趋势", kind: "chart" } };
  assert.deepEqual(links(chart), [trend]);
  assert.equal(compose(chart).design.reuse.items[0].bindings.order, shop.fields.order);
  assert.deepEqual(links({ ...presets.reports, intent: "lookup", volume: "large" }), [pager]);
});

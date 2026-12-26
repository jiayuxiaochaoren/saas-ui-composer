"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");

let render, demo;
test.before(async () => {
  const { control } = await import("../demo/commerce-controls.mjs");
  ({ controlDemo: demo } = await import("../demo/control-fixtures.mjs"));
  const esc = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  const icon = (id, size) => `<svg data-icon="${id}" width="${size}"></svg>`;
  const button = (action, value, html, attrs = "") =>
    `<button data-shop="${esc(action)}" data-value="${esc(value)}" ${attrs}>${html}</button>`;
  render = (id, props) => control(id, props, { esc, icon, button, render });
});

test("筛选条复用搜索与下拉，保留零值、独立清除键和禁用状态", () => {
  const props = demo("ui-filters");
  props.search.value = 'A"<B>';
  props.select.value = 0;
  const output = render("ui-filters", props);
  assert.ok(output.includes(render("ui-search", props.search)));
  assert.ok(output.includes(render("ui-select", props.select)));
  assert.match(output, /value="A&quot;&lt;B&gt;"/);
  assert.match(output, /<option value="-1">全部状态<\/option><option value="0" selected>待发货/);
  assert.match(output, /data-shop="clear" data-value="day" aria-label="移除日期筛选"/);
  assert.match(output, /data-shop="clear" data-value="product"/);
  assert.equal(render("ui-filters", { ...props, disabled: true }).match(/ disabled/g).length, 5);
  const choices = [{ value: "old", label: "<旧>", disabled: true }, { value: "new", label: "新" }];
  const select = render("ui-select", { choices, value: "new" });
  assert.match(select, /value="old" disabled>&lt;旧&gt;/);
  assert.match(select, /value="new" selected>新/);
  assert.match(render("ui-select"), / disabled>/);
});

test("分段选择区分按下、禁用和纯图标按钮", () => {
  const output = render("ui-segment", {
    action: "bars", label: "图形", value: 0,
    items: [{ value: 0, label: "折线图", icon: "chart-line-up" }, { value: 1, label: "柱状图", disabled: true }],
  });
  assert.match(output, /role="group" aria-label="图形"/);
  assert.match(output, /data-value="0" aria-pressed="true" aria-label="折线图" title="折线图"><svg/);
  assert.match(output, /data-value="1" aria-pressed="false" disabled>柱状图/);
});

test("表格只对有稳定键的行提供动作，摘要不改变原数组或分页", () => {
  const rows = Array.from({ length: 8 }, (_, i) => ({ code: i, count: i + 1 }));
  const props = { rowKey: "code", rows, columns: [
    { label: "编号", key: "code", action: "open" },
    { label: "件数", text: row => "<" + row.count },
  ] };
  const brief = render("ui-table", { ...props, brief: true });
  assert.equal(brief.match(/<tr data-id=/g).length, 6);
  assert.match(brief, /data-id="0"><td><button data-shop="open" data-value="0"/);
  assert.match(brief, /<td>&lt;1<\/td>/);
  assert.equal(render("ui-table", props).match(/<tr data-id=/g).length, 8);
  const anonymous = render("ui-table", { ...props, rows: [{ count: 1 }] });
  assert.doesNotMatch(anonymous, /data-id=|<button/);
  assert.doesNotMatch(render("ui-table"), /订单|<button|S31267/);
  const empty = render("ui-table", { ...props, rows: [], emptyAction: { action: "reset", label: "重置" } });
  assert.match(empty, /data-shop="reset" data-value="0" class="lime"/);
});

test("独立原件与图库使用同一结构，图库字段跟随 SONO 样例台账", async () => {
  const { sample, channels, short, products } = await import("../examples/sono/ledger.mjs");
  const db = sample({ hasChannels: true, hasProducts: true });
  const props = demo("ui-table");
  assert.deepEqual(props.rows, db.slice(0, props.rows.length).map(o => ({
    id: o.id, sku: products[o.product][0], qty: o.qty, buyer: o.buyer, channel: channels[o.channel],
    time: short(o.d) + " " + o.time, amount: "¥" + o.amount.toLocaleString("zh-CN"), stage: o.stage,
  })));
  const output = render("ui-table", props);
  assert.match(output, /<th>商品<\/th><th class="buyer-cell">买家/);
  assert.match(output, /<td class="sku-cell"><span class="sku">Block S<small>×1/);
  assert.ok(output.includes(render("ui-status", demo("ui-status"))));
  assert.match(output, /<span class="stage s2">已完成/);
});

test("详情与回执默认无业务内容，普通字段转义且只读收起写入口", () => {
  assert.equal(render("ui-detail"), '<dialog id="receipt" aria-labelledby="receipt-title"></dialog>');
  assert.equal(render("ui-feedback"), '<div id="feedback" role="status"></div>');
  assert.match(render("ui-feedback", { text: "<x>" }), /&lt;x&gt;/);
  const props = {
    title: "<记录>", titleStatus: { stage: 1, label: "处理中" },
    fields: [["<名>", 0], ["备注", null]], bodyHTML: "<script>1</script>",
    primary: { action: "advance", label: "确认", value: "key" },
  };
  const inner = render("ui-detail", { ...props, inner: true });
  assert.doesNotMatch(inner, /<dialog|<script>/);
  assert.match(inner, /&lt;记录&gt; <span class="stage s1">处理中/);
  assert.match(inner, /<dt>&lt;名&gt;<\/dt><dd>0<\/dd>/);
  assert.match(inner, /<dd>—<\/dd>/);
  assert.match(inner, /data-shop="advance" data-value="key"/);
  const locked = render("ui-detail", { ...props, readOnly: true });
  assert.match(locked, /data-shop="close"/);
  assert.doesNotMatch(locked, /data-shop="advance"/);
});

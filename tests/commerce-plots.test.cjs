"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");

let render, demo;
test.before(async () => {
  const {plot} = await import("../demo/commerce-plots.mjs");
  const {control} = await import("../demo/commerce-controls.mjs");
  ({plotDemo: demo} = await import("../demo/plot-fixtures.mjs"));
  const esc = s => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  const icon = id => `<svg data-icon="${id}"></svg>`;
  const button = (action, value, html, attrs = "") =>
    `<button data-shop="${esc(action)}" data-value="${esc(value)}" ${attrs}>${html}</button>`;
  render = (id, props = {}) => (id === "ui-segment" ? control : plot)(id, props, {esc, icon, button, render});
});

test("四项图库数据逐日、逐渠道和逐商品对照原始订单，业务组件不预填样例", async () => {
  const {sample, short, metrics, channels, products, sum} = await import("../examples/sono/ledger.mjs");
  const all = sample({hasChannels: true, hasProducts: true});
  const rows = all.filter(o => o.d >= 30);
  const trend = demo("ui-trend");
  const totals = metrics(rows);
  const last = metrics(all.filter(o => o.d < 30));
  assert.deepEqual(trend.metrics.map(m => m.value), [totals[0] / 30, totals[1], totals[2]]);
  trend.metrics.forEach((m, i) => assert.ok(Math.abs(m.delta - (totals[i] / last[i] - 1) * 100) < 1e-10));
  for (const [i, day] of trend.days.entries()) {
    assert.deepEqual(day, {id: 30 + i, label: short(30 + i), previousLabel: short(i)});
    assert.deepEqual(trend.metrics.map(m => m.values[i]), metrics(all.filter(o => o.d === day.id)));
    assert.deepEqual(trend.metrics.map(m => m.previous[i]), metrics(all.filter(o => o.d === i)));
  }
  const donut = demo("ui-donut");
  assert.deepEqual(donut.items, channels.map((label, id) =>
    ({id, label, value: sum(rows.filter(o => o.channel === id))})));
  const ranking = demo("ui-ranking");
  assert.deepEqual(ranking.items, products.map(([sku, label, color, price], id) => {
    const group = rows.filter(o => o.product === id);
    return {id, sku, label, color, price, orders: group.length, qty: sum(group, "qty"), amount: sum(group),
      series: channels.map((_, c) => sum(group.filter(o => o.channel === c)))};
  }));
  const progress = demo("ui-progress");
  assert.equal(progress.total, rows.length);
  assert.equal(progress.used, rows.filter(o => o.stage === 2).length);
  for (const key of ["trend", "donut", "ranking", "progress"])
    assert.doesNotMatch(render("ui-" + key), /Arc 01|品牌官网|627|11\/30|NaN|undefined|Infinity/);
});

test("趋势保留日期和数值，缺测断线，独立渐变，只有相同周期可比", () => {
  const p = demo("ui-trend");
  const html = render("ui-trend", p);
  assert.match(html, /<strong>¥16,449\.90<\/strong>/);
  assert.match(html, /data-shop="day" data-value="59" aria-label="11\/30 ¥23,765，上期 10\/31 ¥10,503，查看当日订单" tabindex="0"/);
  assert.equal(html.match(/data-shop="day"/g).length, 30);
  assert.equal(html.match(/tabindex="0"/g).length, 1);
  const gradient = html.match(/linearGradient id="([^"]+)"/)[1];
  assert.ok(html.includes("url(#" + gradient + ")"));
  assert.ok(!render("ui-trend", p).includes("url(#" + gradient + ")"));
  const count = render("ui-trend", {...p, bars: true, index: 1, compare: false});
  assert.match(count, /data-shop="bars" data-value="1" aria-pressed="true"/);
  assert.match(count, /data-shop="metric" data-value="1" aria-pressed="true"/);
  assert.equal(count.match(/<rect /g).length, 30);
  assert.doesNotMatch(count, /<em |stroke-dasharray|10\/31/);
  const days = [{id: 0, label: "甲"}, {id: "A", label: "乙"}, {id: 2, label: "丙"}];
  const chart = values => render("ui-trend", {days, metrics: [{title: "数量", value: 0, values, previous: [1]}]});
  const sparse = chart([0, null, 9]);
  assert.match(sparse, /data-value="0" aria-label="甲 0/);
  assert.match(sparse, /data-value="A" aria-label="乙 —/);
  assert.match(sparse, /<path d="M[^"]+ M[^"]+" stroke=/);
  assert.doesNotMatch(sparse, /data-shop="compare"/);
  assert.doesNotMatch(chart([0, 0, 0]), /Infinity|NaN/);
  assert.match(chart([null, null, null]), /暂无数据/);
});

test("环图按金额排序，保持原始键和配色，零分母不用虚假比例", () => {
  const items = [
    {id: 0, value: 2, color: "#abc", label: "甲"},
    {id: "q", value: 6, color: "var(--secondary)", label: "乙"},
    {id: 4, value: 0, color: "#333", label: "丙"},
  ];
  const html = render("ui-donut", {items});
  assert.match(html, /乙<b>75.0%<\/b>/);
  assert.match(html, /data-value="q" ><i style="background:var\(--secondary\)"/);
  assert.match(html, /data-value="0" ><i style="background:#abc"/);
  assert.doesNotMatch(html, /data-value="4"/);
  assert.match(render("ui-donut", {items: items.slice(0, 1)}), /stroke-dasharray="100 100"/);
  assert.match(render("ui-donut", {items: items.slice(-1)}), /暂无数据/);
  assert.equal(items[0].id, 0);
  assert.ok(!Object.hasOwn(items[0], "percent"));
});

test("完成进度区分已完成零单和无总数，显示真实值并限制轨道", () => {
  assert.match(render("ui-progress", {used: 0, total: 7}), /0\.0%.*已完成 0 \/ 7 单.*--share:0%/);
  assert.match(render("ui-progress", {used: 4, total: 3, precision: 2}), /133\.33%.*--share:100%/);
  for (const total of [0, null, undefined])
    assert.doesNotMatch(render("ui-progress", {used: 0, total}), /%|meter|Infinity|NaN/);
});

test("商品榜排序后下钻键不变，缺渠道时保留销售额占比，紧凑视图用同一商品", () => {
  const p = demo("ui-ranking");
  const ids = html => [...html.matchAll(/data-shop="product" data-value="(\d+)"/g)].map(m => +m[1]);
  const html = render("ui-ranking", p);
  assert.deepEqual(ids(html), [0, 3, 1, 2, 4]);
  assert.match(html, /品牌官网 贡献最高 · ¥85,405/);
  const qty = render("ui-ranking", {...p, sort: 1, channels: []});
  assert.deepEqual(ids(qty), [0, 1, 2, 4, 3]);
  assert.match(qty, /data-shop="sort" data-value="1" aria-pressed="true"/);
  assert.match(qty, /销售额占比 36.3%/);
  assert.doesNotMatch(qty, /channel-share|legend/);
  const compact = render("ui-ranking", {...p, compact: true, picture: id => `<svg data-product="${id}"></svg>`});
  assert.deepEqual(ids(compact), ids(html));
  assert.match(compact, /class="shelf-row"/);
  assert.match(compact, /data-product="3"/);
  assert.doesNotMatch(compact, /data-shop="sort"/);
  assert.deepEqual(p.items.map(item => item.id), [0, 1, 2, 3, 4]);
});

test("比例类排行可关闭占比和排序，避免叠加各自独立的分母", () => {
  const props = {
    title: "线路签收率", items: [{id: 0, label: "东线", amount: 92}, {id: 1, label: "西线", amount: 97}],
    labels: {guide: "", open: "查看运单"}, showShare: false, showSort: false, format: n => n + "%",
  };
  const html = render("ui-ranking", props);
  assert.match(html, /西线.*?<\/span>[\s\S]*?<b>97%<\/b>/);
  assert.doesNotMatch(html, /销售额|商品|sort|share|sku-track/);
});

test("标签、提示、格式化结果和业务键按文本转义，颜色与图片参数不能注入样式或标签", () => {
  const bad = '"><img src=x>';
  const item = {id: bad, label: bad, value: 1, amount: 1, qty: 1, color: "#fff;background:url(x)"};
  const p = {title: bad, label: bad, picture: bad, contribution: bad, items: [item], format: () => bad,
    days: [item], metrics: [{title: bad, value: bad, values: [1], format: () => bad}]};
  for (const key of ["trend", "donut", "ranking", "progress"]) {
    const html = render("ui-" + key, p);
    assert.match(html, /&quot;&gt;&lt;img/);
    assert.doesNotMatch(html, /<img |style="background:#fff;background:|stroke="#fff;background:/);
  }
});

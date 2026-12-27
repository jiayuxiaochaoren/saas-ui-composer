"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");

// Use the shipped module, with only the icon, escaping and currency services
// supplied by the host. No Orbit page or browser installation is needed.
let create;
test.before(async () => {
  ({ create } = await import("../saas-ui-composer/components/original/cards.mjs"));
});
function instance(originalProps, events = []) {
  return create({
    originalProps,
    originalEmit: (type, detail) => events.push([type, detail]),
    currency: value => "¥" + value,
    Scene: {
      icon: name => '<i data-icon="' + name + '"></i>',
      escape: text => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;").replaceAll('"', "&quot;"),
    },
  });
}
const render = (id, props) => instance(props).renderItem(id);

test("微趋势卡按输入口径显示总量、峰值和单位，日与小时不按序列长度推断", () => {
  const days = render("dc-volume", { daily:[0, 1200, 40], label:"销售件数", unit:"件", icon:"package" });
  assert.match(days, /aria-label="销售件数"/);
  assert.match(days, /data-icon="package"/);
  assert.match(days, /近 3 天/);
  assert.match(days, /<strong>1,240<\/strong>/);
  assert.match(days, /峰值 1200 件 \/ 天/);
  assert.match(days, /<path\b/);
  assert.doesNotMatch(days, /会话|小时|NaN|Infinity/);
  const hours = render("dc-volume", { hours:[[0, 5], [1200, 1], [40, 2]], unit:"单" });
  assert.match(hours, /今日累计/);
  assert.match(hours, /<strong>1,240<\/strong>/);
  assert.match(hours, /峰值 1200 单 \/ 小时/);
  assert.doesNotMatch(hours, /近 3 天/);
  assert.match(render("dc-volume", { daily:[] }), /暂无数据/);
  assert.match(render("dc-volume", { hours:[] }), /暂无数据/);
  const zero = render("dc-volume", { daily:[0] });
  assert.match(zero, /<strong>0<\/strong>/);
  assert.doesNotMatch(zero, /暂无数据|<path\b/);
});

test("微趋势卡分别限制 31 天与 24 小时，拒绝混用、负数、缺测和非法等待分钟", () => {
  assert.match(render("dc-volume", { daily:Array(31).fill(1) }), /近 31 天/);
  assert.match(render("dc-volume", { hours:Array(24).fill([1, 0]) }), /<strong>24<\/strong>/);
  for (const props of [
    {daily:[1],hours:[[1,0]]}, {daily:Array(32).fill(1)}, {daily:[null]}, {daily:[-1]},
    {daily:[Infinity]}, {daily:[NaN]}, {daily:[[2,3]]}, {hours:Array(25).fill([1,0])},
    {hours:[1]}, {hours:[[-1,0]]}, {hours:[[1,-2]]}, {hours:[[1,0.5]]},
  ]) assert.throws(() => render("dc-volume", props), TypeError);
});

test("重点指标卡保留零值与自定义提示，点击传回真实数量，退出后解除绑定", () => {
  const events = [];
  const card = instance({ count:0, label:"待发货", actionLabel:"查看订单", note:"已审核 <待发>" }, events);
  const html = card.renderItem("dc-flag");
  assert.match(html, /查看订单/);
  assert.match(html, /待发货<\/span><strong>00<\/strong>/);
  assert.match(html, /已审核 &lt;待发&gt;/);
  assert.doesNotMatch(html, /会话|超时待接手|aria-controls/);
  const flag = {};
  const dispose = card.bindItem({
    querySelector: selector => selector === "#dc-flag" ? flag : null,
    querySelectorAll: selector => selector === "button,input,.dsx-plot" ? [flag] : [],
  }, "dc-flag");
  flag.onclick();
  assert.deepEqual(events, [["select", { count:0 }]]);
  dispose();
  assert.equal(flag.onclick, null);
  for (const count of [-1, 0.5, Infinity]) assert.throws(() => render("dc-flag", { count }), RangeError);
});

test("金额入口按稳定标识选中，附注只在没有可比上期时显示", () => {
  const items = [
    { id:"in", label:"应收", value:125, previous:100, note:"替代提示" },
    { id:"out", label:"待付", value:0, previous:0, note:"未付 <全额>" },
  ];
  for (const rows of [items, [...items].reverse()]) {
    const html = render("dc-money", { items:rows, label:"当月收付", selectedId:"out" });
    assert.match(html, /aria-label="当月收付"/);
    assert.match(html, /data-dc-type="in"[^>]*aria-pressed="false"/);
    assert.match(html, /data-dc-type="out"[^>]*aria-pressed="true"/);
    assert.match(html, /25\.0%/);
    assert.doesNotMatch(html, /替代提示/);
    assert.match(html, /未付 &lt;全额&gt;/);
  }
  assert.doesNotMatch(render("dc-money", { items }), /aria-pressed/);
  assert.match(render("dc-money", { items:[] }), /暂无数据/);
});

test("容量卡根据真实分母显示比例和刻度，校验图标与上下界", () => {
  const html = render("dc-capacity", { used:3, capacity:8, unit:"款", icon:"stack", label:"齐码率" });
  assert.match(html, /data-icon="stack"/);
  assert.match(html, /3 \/ 8 款/);
  assert.match(html, /38<em>%/);
  assert.match(html, /role="meter"[^>]*aria-label="齐码率"[^>]*aria-valuemax="8"[^>]*aria-valuenow="3"/);
  for (const used of [0, 8]) {
    const edge = render("dc-capacity", { used, capacity:8, icon:"unknown" });
    assert.match(edge, /data-icon="users-three"/);
    assert.ok(edge.includes("<strong>" + (used ? 100 : 0) + "<em>%"));
  }
  for (const [used,capacity] of [[0,0],[1,undefined],[undefined,8],[-1,8],[9,8],[1,Infinity]])
    assert.throws(() => render("dc-capacity", { used,capacity }), RangeError);
});

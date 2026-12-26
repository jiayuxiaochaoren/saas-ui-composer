import { metric, trend, dataTable, pagination } from "./ui/index.mjs";

// Two complete, equal-length weeks of local fixtures. Derive all totals from the orders.
const goods = [
  ["装帧手帐", 129], ["方格便笺", 32], ["胡桃木笔托", 79], ["旅行印章", 55],
  ["绒面收纳包", 89], ["口袋笔记本", 42], ["金属签字笔", 116], ["黄铜书签", 49]
];
const channels = ["小程序", "天猫旗舰店", "自营商城"];
const days = [11, 13, 12, 17, 15, 19, 16, 13, 17, 14, 21, 18, 26, 23].map((count, offset) => {
  const date = 16 + offset;
  const orders = Array.from({length: count}, (_, i) => {
    const [product, price] = goods[(i * 3 + date) % goods.length];
    const qty = 1 + ((i + date) % 3);
    const paid = 480 + Math.floor((i + .5) * 820 / count);
    const time = [Math.floor(paid / 60), paid % 60].map(n => String(n).padStart(2, "0")).join(":");
    const id = "ZY" + (261100 + date) + String(i + 1).padStart(3, "0");
    return {
      id, product, price, qty, date, paidAt: "11/" + date + " " + time, amount: qty * price,
      channel: channels[(date + i) % channels.length], status: date === 29 && i >= 16 ? "待发货" : date >= 27 ? "已发货" : "已完成"
    };
  });
  return {id: date, label: "11/" + date, orders, value: orders.reduce((sum, row) => sum + row.amount, 0)};
});
const week = days.slice(7);
const items = week.map(({id, label, value}, i) => ({id, label, value, previous: days[i].value}));
const all = week.flatMap(day => day.orders).reverse();
const prior = days.slice(0, 7).flatMap(day => day.orders);
const sum = orders => orders.reduce((total, row) => total + row.amount, 0);
const find = selector => document.querySelector(selector);
const reset = find("#reset");
const dialog = find("dialog");
const columns = [
  {key: "id", label: "订单编号"}, {key: "paidAt", label: "付款时间"},
  {key: "product", label: "商品"}, {key: "channel", label: "成交渠道"},
  {key: "status", label: "履约状态"}, {key: "amount", label: "实付（元）", numeric: true}
];

metric(find("#revenue"), {label: "本周成交额", value: sum(all), unit: "元", previous: sum(prior)});
metric(find("#volume"), {label: "支付订单", value: all.length, unit: "笔", previous: prior.length});

function openOrder(order) {
  const list = dialog.querySelector("dl");
  list.replaceChildren();
  for (const {key, label} of [...columns, {key: "price", label: "单价（元）"}, {key: "qty", label: "数量"}]) {
    const field = document.createElement("dt"), value = document.createElement("dd");
    field.textContent = label;
    value.textContent = order[key].toLocaleString("zh-CN");
    list.append(field, value);
  }
  dialog.showModal();
}

let filtered = all, size = 10;
const table = dataTable(find("#table"), {
  label: "订单明细", columns, rows: filtered.slice(0, size),
  onEvent(type, {id}) {
    if (type === "select") openOrder(filtered.find(row => row.id === id));
  }
});
const pager = pagination(find("#pager"), {
  label: "订单", total: all.length, size, sizes: [5, 10, 20],
  onEvent(type, next) {
    if (type !== "change") return;
    size = next.size;
    table.update({rows: filtered.slice(next.start, next.end), selected: null});
  }
});

function filterDate(date) {
  filtered = date ? all.filter(order => order.date === date) : all;
  const scope = date ? "11 月 " + date + " 日" : "全周";
  find("#selection").textContent = scope + " · " + filtered.length + " 笔 · ¥" + sum(filtered).toLocaleString("zh-CN");
  reset.disabled = !date;
  table.update({rows: filtered.slice(0, size), selected: null});
  pager.update({total: filtered.length, page: 1, size});
}
const chart = trend(find("#trend"), {
  label: "日成交额", unit: "元", items, curve: "monotone",
  onEvent(type, {id}) {
    if (type === "select") filterDate(id);
  }
});
reset.addEventListener("click", () => {
  chart.update({selected: null});
  filterDate(null);
  chart.element.querySelector('[role="slider"]').focus({preventScroll: true});
});
filterDate(null);

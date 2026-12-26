// Original seeded SONO demonstration ledger. Both layouts use one in-memory order list.
const count = (n) => n.toLocaleString("zh-CN");
const pad = (n) => String(n).padStart(2, "0");
const date = (i) => new Date(Date.UTC(2026, 10, i - 29)).toISOString().slice(0, 10);
const short = (i) => date(i).slice(5).replace("-", "/");
const channels = ["品牌官网", "微信小店", "抖音商城", "线下门店"];
const colors = ["#c1e704", "#b0a1ff", "#ff995e", "#7ed6da"];
const stages = ["待发货", "配送中", "已完成"];
const products = [
  ["Arc 01", "头戴式降噪耳机", "石墨黑", 899],
  ["Block S", "便携蓝牙音箱", "日落橙", 559],
  ["Mono Air", "真无线耳机", "雾紫色", 499],
  ["Deck 33", "黑胶唱片机", "象牙白", 1299],
  ["Wave FM", "复古收音机", "海湾蓝", 359],
];

function sample({hasChannels, hasProducts}) {
  let seed = 80;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const orders = [];
  const names = [
    "林一",
    "季珊珊",
    "朱敏",
    "顾时雨",
    "赵安然",
    "唐宁",
    "郑越",
    "陈昕",
    "张吉",
    "何思妍",
    "李洲",
    "肖文",
    "徐彦",
    "王新",
    "麦琳",
    "田欣",
  ];
  const volume = [
    11, 9, 15, 12, 11, 9, 10, 15, 18, 12, 13, 9, 15, 16, 13, 20, 16, 12, 15, 12, 16, 17, 14, 16,
    20, 17, 14, 17, 20, 16, 14, 17, 12, 16, 18, 21, 16, 12, 14, 23, 35, 28, 20, 14, 18, 17, 22,
    20, 15, 21, 28, 22, 26, 17, 19, 24, 30, 35, 24, 29,
  ];
  volume.forEach((n, d) => {
    for (let i = 0; i < n; i++) {
      const source = rand(),
        choice = rand();
      const channel = [0.45, 0.71, 0.89, 1].findIndex((v) => v > source);
      const product = [0.3, 0.54, 0.74, 0.845, 1].findIndex((v) => v > choice);
      const qty = rand() > 0.88 ? 2 : 1;
      const buyer = names[(Math.floor(rand() * names.length) + i) % names.length];
      const fraction = (i + rand()) / n;
      const minute = Math.floor(457 + 935 * fraction + 31 * Math.sin(fraction * Math.PI * 4));
      const time = pad(Math.floor(minute / 60)) + ":" + pad(minute % 60);
      const stage = channel === 3 ? 2 : d === 59 && i > 7 ? 0 : d > 57 ? 1 : 2;
      orders.push({
        id: "S" + (30211 + orders.length),
        d,
        time,
        ...(hasChannels ? { channel } : {}),
        ...(hasProducts ? { product, qty } : {}),
        buyer,
        amount: qty * products[product][3],
        stage,
      });
    }
  });
  return orders.reverse();
}
const sum = (rows, field = "amount") => rows.reduce((n, o) => n + o[field], 0);
const metrics = (rows) => [sum(rows), rows.length, rows.length ? sum(rows) / rows.length : null];

export { sample, count, pad, date, short, channels, colors, stages, products, metrics, sum };

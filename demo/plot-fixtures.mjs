// Reference gallery only. Aggregates of the same two 30-day periods as the SONO ledger.
export function plotDemo(id) {
  if (id === "ui-progress") return { label: "已完成", used: 579, total: 627, unit: "单", precision: 1 };
  if (id === "ui-trend") {
    const totals = [
      6948,5391,10724,9587,8269,6170,7088,9804,12819,8228,8806,7230,13222,14200,9026,
      13940,12941,7427,12304,8946,11283,14740,9665,10223,13399,13240,9403,12922,11780,10503,
      11703,15301,8247,14463,15280,15658,12841,10066,10765,20555,27019,22447,17456,11983,12380,
      12963,15236,20854,8283,17535,20550,15557,17254,12463,13657,18774,21989,30079,18374,23765,
    ];
    const counts = [
      11,9,15,12,11,9,10,15,18,12,13,9,15,16,13,20,16,12,15,12,16,17,14,16,20,17,14,17,20,16,
      14,17,12,16,18,21,16,12,14,23,35,28,20,14,18,17,22,20,15,21,28,22,26,17,19,24,30,35,24,29,
    ];
    const sum = values => values.reduce((a, b) => a + b, 0);
    const period = start => {
      const amount = sum(totals.slice(start, start + 30));
      const count = sum(counts.slice(start, start + 30));
      return [amount / 30, count, amount / count];
    };
    const current = period(30), last = period(0);
    const names = ["日均销售额", "订单数", "平均订单金额"];
    const money = n => "¥" + n.toLocaleString("zh-CN", {
      maximumFractionDigits: 2, minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    });
    const metrics = [totals, counts, totals.map((v, i) => v / counts[i])].map((series, i) => ({
      title: names[i], plotTitle: i ? names[i] : "销售额", value: current[i],
      delta: (current[i] / last[i] - 1) * 100, format: i === 1 ? undefined : money,
      values: series.slice(30), previous: series.slice(0, 30),
    }));
    const pad = n => String(n).padStart(2, "0");
    const days = Array.from({length: 30}, (_, i) => ({
      id: 30 + i, label: "11/" + pad(i + 1), previousLabel: "10/" + pad(i + 2),
    }));
    return {title: "销售趋势", days, metrics, index: 0, compare: true, bars: false, moreLabel: "查看订单"};
  }
  const channels = ["品牌官网", "微信小店", "抖音商城", "线下门店"];
  const items = [
    ["Arc 01", "头戴式降噪耳机", "石墨黑", 899, 184, [85405, 41354, 36859, 15283]],
    ["Block S", "便携蓝牙音箱", "日落橙", 559, 154, [38012, 29068, 19006, 12298]],
    ["Mono Air", "真无线耳机", "雾紫色", 499, 127, [31936, 17465, 12974, 10479]],
    ["Deck 33", "黑胶唱片机", "象牙白", 1299, 74, [46764, 28578, 20784, 11691]],
    ["Wave FM", "复古收音机", "海湾蓝", 359, 88, [15437, 10052, 6103, 3949]],
  ].map(([sku, label, color, price, orders, series], id) => {
    const amount = series.reduce((a, b) => a + b, 0);
    return {id, sku, label, color, price, amount, qty: amount / price, orders, series};
  });
  if (id === "ui-ranking") return {items, channels, sort: 0};
  if (id === "ui-donut") return {
    title: "渠道销售额",
    items: channels.map((label, id) => ({
      id, label, value: items.reduce((sum, item) => sum + item.series[id], 0),
    })),
  };
}

// Historical rows are read-only examples for reporting. Keep them out of the live shift and its log.
const reportPricingNote =
  "前六日为模拟签收明细，今日按当班签收更新。单票运费按 90 元起步、每公里 5 元及实载每吨 40 元估算，直接成本按 70 元、每公里 4 元及核载每吨 18 元估算。两项分别四舍五入到元，差额为预估贡献额。";

function reportRow(date, historical, order, truck) {
  const distance = km(order.from, order.to);
  const revenue = Math.round(90 + 5 * distance + (40 * order.kg) / 1000);
  const cost = Math.round(70 + 4 * distance + (18 * truck.max) / 1000);
  return {
    ...order,
    date,
    historical,
    driver: truck.driver,
    km: distance,
    maxKg: truck.max,
    late: Math.max(0, order.end - order.due),
    revenue,
    cost,
    margin: revenue - cost,
  };
}

// Draw client/goods pairs and vehicle specifications from the original fixture, never user edits.
const reportHistory = (() => {
  const { fleet, orders } = initialData();
  const samples = orders.filter((o) => o.status === "已签收");
  // Deliberately vary load factors independently of the number of trips.
  const minimumFill = [54, 62, 44, 58, 41, 56];
  return historyDays.map(([date, total, onTime], day) => {
    const locations = fleet.map((v) => v.home);
    const lateCount = total - onTime;
    const delayed = new Set(
      Array.from({ length: lateCount }, (_, i) => Math.floor(((i + 0.5) * total) / lateCount)),
    );
    const rows = Array.from({ length: total }, (_, i) => {
      const slot = i % fleet.length;
      const round = Math.floor(i / fleet.length);
      const index = (slot + 5 * day) % fleet.length;
      const truck = fleet[index];
      const from = locations[index];
      const targets = depots.filter((d) => d.id !== from);
      const to = targets[(i + 3 * day + round) % targets.length].id;
      locations[index] = to;
      const { client, goods, receiver } = samples[(7 * i + 3 * day) % samples.length];
      const fill = minimumFill[day] + ((13 * i + 5 * day) % 36);
      // Four loading windows, each spanning 110 minutes with 50 minutes between windows.
      const windowIndex = (4 * i) / total;
      const start = 445 + 160 * Math.floor(windowIndex) + Math.round(110 * (windowIndex % 1));
      const end = start + 20 + Math.round(1.4 * km(from, to)) + ((i * 7 + day) % 19);
      const due = end + (delayed.has(i) ? -8 - ((i + day) % 19) : 5 + ((i + day) % 21));
      const order = {
        id: "XC" + date.replace("/", "") + (1001 + i),
        from,
        to,
        client,
        goods,
        receiver,
        plate: truck.plate,
        kg: Math.round((truck.max * fill) / 100),
        created: start - 32 - (i % 18),
        start,
        end,
        due,
        progress: 100,
        status: "已签收",
        checked: true,
      };
      return reportRow(date, true, order, truck);
    });
    return { date, rows };
  });
})();

function reportDays(shift = db) {
  const days = reportHistory.map(({ date, rows }) => ({
    date,
    rows: rows.map((row) => ({ ...row })),
  }));
  const date = "06/18";
  const trucks = new Map(shift.fleet.map((truck) => [truck.plate, truck]));
  const rows = shift.orders
    .filter((o) => o.status === "已签收")
    .map((o) => reportRow(date, false, o, trucks.get(o.plate)));
  return [...days, { date, rows }];
}

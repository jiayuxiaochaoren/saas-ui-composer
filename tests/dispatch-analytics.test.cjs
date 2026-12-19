"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { runInNewContext } = require("node:vm");

// Match the browser bundle's shared script scope, without a browser or localStorage.
const source = ["dispatch-data", "dispatch-analytics"]
  .map((file) => readFileSync(join(__dirname, "../demo/" + file + ".js"), "utf8"))
  .join("\n");
const fixture = () =>
  runInNewContext(source + "\n({ db, reportDays, reportPricingNote, depots, km })");

test("签收明细逐日还原原有七天总量与准时数，日期、线路和运单不重复计数", () => {
  const { db, reportDays, depots, km } = fixture();
  const days = reportDays();
  assert.deepEqual(
    Array.from(days, ({ date, rows }) => [date, rows.length, rows.filter((o) => !o.late).length]),
    [
      ["06/12", 31, 30],
      ["06/13", 28, 25],
      ["06/14", 35, 33],
      ["06/15", 32, 31],
      ["06/16", 39, 36],
      ["06/17", 36, 35],
      ["06/18", 25, 24],
    ],
  );
  const ids = new Set();
  const sites = depots.map((d) => d.id);
  for (const { date, rows } of days) {
    const lastJob = new Map();
    for (const row of [...rows].sort((a, b) => a.start - b.start)) {
      assert.ok(!ids.has(row.id));
      ids.add(row.id);
      assert.equal(row.date, date);
      assert.ok(row.id.startsWith("XC" + date.replace("/", "")));
      assert.equal(row.historical, date !== "06/18");
      assert.equal(row.status, "已签收");
      assert.ok(sites.includes(row.from) && sites.includes(row.to) && row.from !== row.to);
      assert.equal(row.km, km(row.from, row.to));
      const truck = db.fleet.find((v) => v.plate === row.plate);
      assert.equal(row.driver, truck.driver);
      assert.equal(row.maxKg, truck.max);
      assert.ok(row.kg > 0 && row.kg <= row.maxKg);
      assert.ok(row.created < row.start && row.start < row.end && row.start < row.due);
      assert.equal(row.late, Math.max(0, row.end - row.due));
      if (!row.historical) continue;
      assert.ok(row.end >= 8 * 60 && row.end < 19 * 60);
      const previous = lastJob.get(row.plate);
      if (previous) assert.ok(previous.end < row.start);
      assert.equal(row.from, previous ? previous.to : truck.home);
      lastJob.set(row.plate, row);
    }
  }
});

test("按实载计运费、核载计成本，每单先四舍五入再求差，保留负贡献", () => {
  const { db, reportDays, reportPricingNote } = fixture();
  assert.match(reportPricingNote, /模拟.*实载.*核载.*四舍五入/);
  const today = reportDays().at(-1).rows;
  const sample = today.find((o) => o.id === "XC06181025");
  assert.deepEqual([sample.km, sample.kg, sample.maxKg], [29, 720, 1500]);
  assert.deepEqual([sample.revenue, sample.cost, sample.margin], [264, 213, 51]);
  assert.equal(today.find((o) => o.id === "XC06181022").late, 9);
  const sum = (field) => today.reduce((n, o) => n + o[field], 0);
  assert.deepEqual([sum("revenue"), sum("cost"), sum("margin")], [9005, 6696, 2309]);
  const order = db.orders.find((o) => o.id === sample.id);
  Object.assign(order, { from: "west", to: "north", plate: "浙A·G0987", kg: 113 });
  const small = reportDays().at(-1).rows.find((o) => o.id === sample.id);
  assert.deepEqual([small.revenue, small.cost, small.margin], [175, 296, -121]);
});

test("当班签收和核验随操作更新，报表与历史样例均不改写班次", () => {
  const { db, reportDays } = fixture();
  const before = JSON.stringify(db);
  const days = reportDays();
  const history = JSON.stringify(days.slice(0, -1));
  days[0].rows[0].kg = -1;
  days.at(-1).rows[0].checked = true;
  assert.equal(JSON.stringify(db), before);
  const trip = db.orders.find((o) => o.status === "运输中");
  Object.assign(trip, { status: "已签收", end: db.tick, checked: false });
  const after = reportDays().at(-1).rows;
  assert.equal(after.length, 26);
  assert.equal(after.find((o) => o.id === trip.id).checked, false);
  trip.checked = true;
  assert.equal(reportDays().at(-1).rows.find((o) => o.id === trip.id).checked, true);
  db.orders = [];
  assert.equal(reportDays().at(-1).rows.length, 0);
  assert.equal(JSON.stringify(reportDays().slice(0, -1)), history);
});

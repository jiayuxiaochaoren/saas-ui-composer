"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const Clinic = require("../demo/medical-data.js");

const booking = {
  name: "  方＊云  ",
  age: "26",
  sex: "女",
  kind: "复诊",
  doctor: "D01",
  time: "10:40",
};
function rejected(state, attempt, message) {
  const before = structuredClone(state);
  assert.throws(attempt, message);
  assert.deepEqual(state, before);
}

test("模拟日的排班、到诊记录和队列按稳定标识匹配", () => {
  const state = Clinic.create();
  const { visits, doctors, logs } = state;
  assert.equal(new Set(visits.map((v) => v.id)).size, visits.length);
  assert.equal(new Set(doctors.map((d) => d.id)).size, doctors.length);
  assert.equal(new Set(logs.map((l) => l.id)).size, logs.length);
  for (const dept of Clinic.depts)
    assert.equal(doctors.filter((d) => d.dept === dept).length, 2);
  for (const doc of doctors) {
    const active = visits.filter(
      (v) => v.doctor === doc.id && v.status !== "已取消",
    );
    assert.ok(
      active.filter((v) => ["已叫号", "接诊中"].includes(v.status)).length <= 1,
    );
    assert.equal(new Set(active.map((v) => v.time)).size, active.length);
    const unbooked = doc.slots.filter(
      (t) => t >= Clinic.now && !active.some((v) => v.time === t),
    );
    assert.deepEqual(Clinic.free(state, doc.id), unbooked);
    assert.deepEqual([...new Set(doc.slots)].sort(), doc.slots);
  }
  const tickets = new Set();
  for (const v of visits) {
    assert.ok(doctors.find((d) => d.id === v.doctor).slots.includes(v.time));
    const arrived = !["预约中", "已取消"].includes(v.status);
    assert.equal(Boolean(v.ticket), arrived);
    assert.equal(Boolean(v.arrived), arrived);
    if (arrived) {
      assert.match(v.ticket, /^[A-E]\d{3}$/);
      assert.ok(v.arrived <= Clinic.now && !tickets.has(v.ticket));
      tickets.add(v.ticket);
    }
  }
  assert.ok(tickets.size > 0 && tickets.size < visits.length);
  assert.ok(
    logs.every((l, i) => l.time <= (i ? logs[i - 1].time : Clinic.now)),
  );
  assert.ok(logs.every((l) => visits.some((v) => v.id === l.visit)));
  for (const v of visits) {
    const events = logs.filter((l) => l.visit === v.id);
    assert.equal(events.at(-1).action, Clinic.actions.add);
    assert.equal(
      events.find((l) => l.action === Clinic.actions.arrive)?.time || "",
      v.arrived,
    );
    if (v.status === "已完成")
      assert.equal(events[0].action, Clinic.actions.finish);
  }
});

test("过期、重复、越界和不完整的登记不会占号或写日志", () => {
  const s = Clinic.create();
  for (const fields of [
    { doctor: "D00" },
    { time: "09:00" },
    { time: "13:20" },
    { time: "11:00" },
    { kind: "" },
    { sex: "未知" },
    { name: "  " },
    { name: "长".repeat(21) },
    { age: -1 },
    { age: "1.5" },
    { age: "" },
    { age: 121 },
    { age: null },
  ])
    rejected(s, () => Clinic.add(s, { ...booking, ...fields }), Error);
  const first = Clinic.add(s, booking);
  assert.equal(first.name, "方＊云");
  assert.equal(first.age, 26);
  assert.equal(first.status, "预约中");
  assert.equal(first.ticket, "");
  assert.equal(s.logs[0].visit, first.id);
  assert.ok(!Clinic.free(s, booking.doctor).includes(booking.time));
  rejected(s, () => Clinic.add(s, booking), /不可预约/);
  Clinic.act(s, first.id, "cancel");
  assert.ok(Clinic.free(s, booking.doctor).includes(booking.time));
  rejected(s, () => Clinic.act(s, first.id, "arrive"), /已取消/);
  const second = Clinic.add(s, { ...booking, age: 0 });
  assert.notEqual(second.id, first.id);
  assert.equal(first.status, "已取消");
  assert.equal(second.status, "预约中");
});

test("叫号期间只锁定该医生，重叫与退回保留原号，接诊结束后释放诊室", () => {
  const s = Clinic.create();
  const [a, b] = s.visits.filter(
    (v) => v.doctor === booking.doctor && v.status === "候诊中",
  );
  const assigned = a.ticket;
  const started = Clinic.act(s, a.id, "call");
  assert.equal(started.status, "已叫号");
  rejected(s, () => Clinic.act(s, b.id, "call"), /该医生/);
  Clinic.act(s, a.id, "recall");
  assert.equal(a.status, "已叫号");
  Clinic.act(s, a.id, "return");
  assert.equal(a.status, "候诊中");
  assert.equal(a.ticket, assigned);
  Clinic.act(s, b.id, "call");
  Clinic.act(s, b.id, "start");
  rejected(s, () => Clinic.act(s, a.id, "call"), /该医生/);
  rejected(s, () => Clinic.act(s, b.id, "return"), /接诊中/);
  const other = s.visits.find(
    (v) => v.doctor === "D04" && v.status === "候诊中",
  );
  assert.equal(Clinic.act(s, other.id, "call").status, "已叫号");
  Clinic.act(s, b.id, "finish");
  assert.equal(Clinic.act(s, a.id, "call").status, "已叫号");
});

test("登记、报到、叫号、接诊和完成同源，重置不继承本次操作", () => {
  const s = Clinic.create();
  const original = structuredClone(s);
  const v = Clinic.add(s, booking);
  rejected(s, () => Clinic.act(s, "missing", "arrive"), /找不到/);
  rejected(s, () => Clinic.act(s, v.id, "start"), /预约中/);
  rejected(s, () => Clinic.act(s, v.id, "constructor"), /未知/);
  Clinic.act(s, v.id, "arrive");
  assert.equal(v.arrived, Clinic.now);
  assert.match(v.ticket, /^A\d{3}$/);
  assert.equal(s.visits.filter((w) => w.ticket === v.ticket).length, 1);
  rejected(s, () => Clinic.act(s, v.id, "arrive"), /候诊中/);
  rejected(s, () => Clinic.act(s, v.id, "cancel"), /候诊中/);
  for (const action of ["call", "start", "finish"]) Clinic.act(s, v.id, action);
  assert.equal(v.status, "已完成");
  assert.ok(!Clinic.free(s, booking.doctor).includes(booking.time));
  rejected(s, () => Clinic.act(s, v.id, "finish"), /已完成/);
  assert.deepEqual(
    s.logs.filter((l) => l.visit === v.id).map((l) => l.action),
    ["完成接诊", "开始接诊", "叫号", "到诊报到", "预约登记"],
  );
  s.doctors[0].slots.length = 0;
  assert.deepEqual(Clinic.create(), original);
});

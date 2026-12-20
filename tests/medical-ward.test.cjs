"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const Ward = require("../demo/medical-ward.js");

function verify({ beds, patients, zones }) {
  assert.equal(new Set(beds.map((b) => b.id)).size, beds.length);
  assert.equal(new Set(patients.map((p) => p.id)).size, patients.length);
  for (const bed of beds) {
    assert.ok(zones.some((z) => z.id === bed.zone));
    assert.deepEqual(bed.history.at(-1), {
      time: bed.since,
      patient: bed.patient,
      status: bed.status,
    });
    assert.equal(Boolean(bed.patient), ["在住", "已预留"].includes(bed.status));
    const people = patients.filter((p) => p.bed === bed.id);
    assert.deepEqual(
      people.map((p) => p.id),
      bed.patient ? [bed.patient] : [],
    );
    if (people.length)
      assert.equal(people[0].status, bed.status === "在住" ? "在院" : "已预留");
    if (bed.leave) {
      assert.equal(bed.status, "在住");
      assert.ok([0, 1, 2].includes(bed.leaveDay));
      assert.match(bed.leave, /^\d{2}:\d{2}$/);
      assert.ok(bed.leaveDay > 0 || bed.leave > "10:30");
    } else assert.equal(bed.leaveDay, 0);
  }
  for (const p of patients) {
    const z = zones.find((z) => z.id === p.zone);
    assert.ok(z.doctors.includes(p.doctor));
    assert.equal(p.dept, z.dept);
    assert.equal(Boolean(p.bed), ["在院", "已预留"].includes(p.status));
    assert.deepEqual(
      beds.filter((b) => b.patient === p.id).map((b) => b.id),
      p.bed ? [p.bed] : [],
    );
    assert.equal(p.history.at(-1).action, "入院登记");
  }
}

test("全院三栋楼的病区容量按实际床位与分配状态核算", () => {
  const w = Ward.create();
  assert.equal(w.zones.length, 24);
  assert.equal(w.beds.length, 576);
  const statuses = ["在住", "可分配", "已预留", "待清洁", "停用"];
  assert.deepEqual(
    statuses.map((s) => w.beds.filter((b) => b.status === s).length),
    [441, 69, 36, 24, 6],
  );
  const freeCounts = [
    4, 1, 0, 3, 5, 2, 4, 6, 2, 7, 3, 2, 0, 1, 4, 2, 6, 4, 3, 4, 1, 0, 2, 3,
  ];
  for (const [i, z] of w.zones.entries()) {
    const zoneBeds = w.beds.filter((b) => b.zone === z.id);
    assert.equal(zoneBeds.length, 24);
    assert.equal(
      zoneBeds.filter((b) => b.status === "可分配").length,
      freeCounts[i],
    );
    assert.equal(z.floor, Math.floor((i % 8) / 2) + 3);
    assert.equal(z.tower, Math.floor(i / 8) + 1);
  }
  assert.deepEqual(
    new Set(w.beds.filter((b) => b.leave).map((b) => b.leaveDay)),
    new Set([0, 1, 2]),
  );
  assert.deepEqual(
    statuses.map(
      (k) => w.beds.filter((b) => b.zone === "W01" && b.status === k).length,
    ),
    [15, 4, 2, 2, 1],
  );
  assert.equal(w.patients.filter((p) => p.status === "待分床").length, 9);
  assert.equal(
    w.patients.filter((p) => p.status === "待分床" && p.zone === "W01").length,
    3,
  );
  verify(w);
});

test("三栋楼同号床可区分，跨楼转床保留接收团队和原有的跨日计划", () => {
  const w = Ward.create();
  const ids = ["303-02", "W09-303-02", "W17-303-02"];
  assert.deepEqual(
    ids.map((id) => Ward.short(w, id)),
    Array(3).fill("303-02"),
  );
  assert.deepEqual(
    ids.map((id) => Ward.zone(w, id).tower),
    [1, 2, 3],
  );
  assert.equal(Ward.label(w, ids[1]), "2 号楼 · 3 层 · 普外一病区 · 303-02 床");
  const origin = w.beds.find(
    (b) => b.leaveDay === 2 && Ward.zone(w, b.id).tower === 3,
  );
  const p = w.patients.find((p) => p.id === origin.patient);
  const prev = { ...p },
    leave = origin.leave;
  const next = w.beds.find((b) => b.id === ids[0]);
  Ward.act(w, "transfer", next.id, p.id);
  assert.equal(origin.status, "待清洁");
  assert.equal(origin.leave, "");
  assert.equal(next.leaveDay, 2);
  assert.equal(next.leave, leave);
  assert.equal(p.zone, prev.zone);
  assert.equal(p.doctor, prev.doctor);
  assert.equal(Ward.zone(w, p.bed).tower, 1);
  assert.equal(p.history[0].bed, origin.id + " → " + next.id);
  Ward.act(w, "discharge", next.id, p.id);
  assert.equal(p.history[0].bed, next.id);
  verify(w);
});

test("在指定病区登记后预留异地床，再撤销回到原申请病区，编号唯一", () => {
  const w = Ward.create();
  const z = w.zones[12];
  const p = Ward.add(w, {
    name: "乔＊泉",
    sex: "女",
    age: "28",
    source: "门诊转入",
    doctor: z.doctors[1],
    zone: z.id,
  });
  assert.equal(p.id, "ZY061823");
  assert.equal(p.dept, z.dept);
  assert.equal(p.zone, z.id);
  Ward.act(w, "reserve", "303-02", p.id);
  assert.equal(Ward.zone(w, p.bed).id, "W01");
  Ward.act(w, "undo", "303-02", p.id);
  assert.equal(p.bed, "");
  assert.equal(p.zone, z.id);
  for (let i = 0; i < 200; i++) Ward.add(w, p);
  verify(w);
});

test("登记、预留、撤销、收住和转床后，旧床须清洁，离床计划随患者转移", () => {
  const w = Ward.create();
  const p = Ward.add(w, {
    name: " 张＊乔 ",
    sex: "女",
    age: "32",
    doctor: "周正阳",
    source: "现场登记",
  });
  assert.equal(p.name, "张＊乔");
  const act = (key, b) => {
    Ward.act(w, key, b, p.id);
    verify(w);
  };
  act("reserve", "303-02");
  assert.equal(p.status, "已预留");
  act("undo", "303-02");
  assert.equal(p.status, "待分床");
  act("reserve", "301-03");
  act("admit", "301-03");
  assert.equal(p.days, 1);
  const previous = w.beds.find((b) => b.id === "301-03");
  previous.leave = "14:00";
  act("transfer", "303-02");
  assert.equal(previous.status, "待清洁");
  assert.equal(w.beds.find((b) => b.id === p.bed).leave, "14:00");
  act("discharge", "303-02");
  assert.equal(p.status, "已出院");
  assert.equal(w.beds.find((b) => b.id === "303-02").status, "待清洁");
  act("clean", "303-02");
  act("clean", "301-03");
  assert.equal(previous.status, "可分配");
  assert.equal(p.history.length, 7);
});

test("转入占用床、错误预留人、重复占床与无效申请均不改变数据", () => {
  const w = Ward.create(),
    prior = structuredClone(w);
  const first = w.patients[0].id,
    pending = w.patients.find((p) => p.status === "待分床").id;
  for (const args of [
    ["reserve", "301-01", pending],
    ["reserve", "302-02", pending],
    ["reserve", "307-01", pending],
    ["reserve", "303-02", first],
    ["transfer", "302-01", first],
    ["transfer", "303-02", pending],
    ["admit", "304-01", pending],
    ["undo", "304-01", first],
    ["clean", "307-01"],
    ["clean", "301-01"],
    ["discharge", "302-01", first],
    ["discharge", "301-01", pending],
    ["admit", "303-02", pending],
    ["missing", "301-01", first],
  ])
    assert.throws(() => Ward.act(w, ...args));
  const valid = {
    name: "张＊乔",
    sex: "女",
    age: 32,
    doctor: "沈清禾",
    source: "现场登记",
  };
  for (const fields of [
    { name: " " },
    { age: 121 },
    { age: -3 },
    { age: 1.2 },
    { source: "其他" },
    { doctor: "其他" },
    { zone: "不存在" },
    { zone: "W03" },
  ])
    assert.throws(() => Ward.add(w, { ...valid, ...fields }));
  assert.deepEqual(w, prior);
});

"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {TODAY, seed, days, workdays, shift, blocked, load, plan} = require("../demo/weft-data.js");

const at = (db, id) => db.tasks.find(t => t.id === id);
const day = n => "2026-09-" + String(n).padStart(2, "0");
const change = (db, id, patch) => plan(db, {...at(db, id), ...patch});

test("项目和任务样本可重复生成，可序列化，每条记录能在原排期上无损回放", () => {
  const db = seed();
  assert.deepEqual(JSON.parse(JSON.stringify(db)), seed());
  assert.equal(db.projects.length, 3);
  assert.equal(db.people.length, 6);
  assert.equal(new Set(db.tasks.map(t => t.id)).size, db.tasks.length);
  const main = db.tasks.filter(t => t.project === "p1");
  assert.equal(main.length, 18);
  for (const status of ["todo", "doing", "review", "done"])
    assert.ok(main.filter(t => t.status === status).length >= 4);
  for (const t of db.tasks) {
    assert.ok(t.checks.length && t.checks.every(c => c.text && typeof c.done === "boolean"));
    assert.deepEqual(plan(db, t), {tasks: db.tasks, moves: [], overloads: []});
  }
  assert.ok(main.some(t => t.end < TODAY && t.status !== "done"));
});

test("日期区间首尾包含，按日跨年、跨闰日，不随夏令时增减一天", () => {
  assert.deepEqual(days("2026-12-31", "2027-01-02"), ["2026-12-31", "2027-01-01", "2027-01-02"]);
  assert.equal(shift("2024-03-01", -1), "2024-02-29");
  assert.equal(shift("2026-03-08", 1), "2026-03-09");
  assert.deepEqual(workdays(day(18), day(21)), [day(18), day(21)]);
  assert.deepEqual(workdays(day(19), day(20)), []);
  assert.deepEqual(days(day(15), day(15)), [day(15)]);
  assert.deepEqual(days(day(16), day(15)), []);
  assert.deepEqual(days("2026-02-29", "2026-03-05"), []);
  assert.equal(shift("", 1), "");
});

test("工作量按工作日均摊，跨项目加总，缺容量、休息日与无任务可区分", () => {
  const db = seed();
  const {hours, capacity, tasks} = load(db, "u2", TODAY);
  assert.deepEqual([hours, capacity], [12, 8]);
  assert.deepEqual(tasks.map(t => t.id), ["SN-110", "IS-203", "FF-303"]);
  assert.equal(load(db, "u4", day(11)).hours, 5); // Historical hours remain in the plan.
  assert.deepEqual(load(db, "u4", day(19)), {hours: 0, capacity: 0, tasks: []});
  assert.deepEqual(load(db, "u4", day(30)), {hours: 0, capacity: 8, tasks: []});
  delete db.people.find(p => p.id === "u4").capacity;
  assert.equal(load(db, "u4", TODAY).capacity, null);
  assert.deepEqual(change(db, "SN-111", {hours: 40}).overloads, []);
  const total = db.people.reduce((sum, p) => sum + days(day(1), day(30))
    .reduce((n, d) => n + load(db, p.id, d).hours, 0), 0);
  assert.equal(total, db.tasks.reduce((n, t) => n + t.hours, 0));
});

test("新建、改派与增减工时只提示新增或加重的超载，不重复提示原来的超载", () => {
  const db = seed();
  const draft = {...at(db, "SN-114"), id: "SN-119", title: "  配色复核  ", start: TODAY, end: TODAY, hours: 3};
  const created = plan(db, draft);
  assert.equal(created.tasks.length, db.tasks.length + 1);
  assert.equal(at(created, draft.id).title, "配色复核");
  assert.equal(at(db, draft.id), undefined);
  assert.deepEqual(created.overloads, [{owner: "u1", date: TODAY, hours: 10, capacity: 8}]);
  assert.deepEqual(change(db, "SN-111", {hours: 20}).overloads, []);
  assert.deepEqual(change(db, "SN-111", {hours: 28}).overloads,
    [15, 16, 17].map(d => ({owner: "u4", date: day(d), hours: 11, capacity: 8})));
  const reassigned = change(db, "SN-110", {owner: "u5"});
  assert.deepEqual(reassigned.overloads, [{owner: "u5", date: TODAY, hours: 11, capacity: 8}]);
});

test("改期按依赖拓扑顺移，跨周末保留工作日工期，预览不写入数据", () => {
  const db = seed();
  db.tasks.reverse();
  const before = JSON.stringify(db);
  const proposal = change(db, "SN-111", {end: day(21)});
  assert.equal(JSON.stringify(db), before);
  assert.deepEqual(proposal.moves, [
    {id: "SN-115", start: day(22), end: day(23)},
    {id: "SN-117", start: day(24), end: day(25)},
    {id: "SN-118", start: day(28), end: day(29)}
  ]);
  assert.deepEqual(proposal.overloads, [
    {owner: "u5", date: day(22), hours: 11, capacity: 8},
    {owner: "u6", date: day(28), hours: 11, capacity: 8},
    {owner: "u6", date: day(29), hours: 11, capacity: 8}
  ]);
  assert.deepEqual(proposal.tasks.map(t => t.id), db.tasks.map(t => t.id));
  const accepted = {...db, tasks: proposal.tasks};
  for (const t of accepted.tasks) assert.deepEqual(plan(accepted, t), {tasks: accepted.tasks, moves: [], overloads: []});
  assert.deepEqual(change(accepted, "SN-111", {end: day(17)}).moves, []);
});

test("多前置合流按最晚交付日排期，同一任务只移动一次", () => {
  const db = seed();
  at(db, "SN-116").deps = ["SN-111"];
  at(db, "SN-116").end = day(22);
  at(db, "SN-117").deps.push("SN-116");
  const result = change(db, "SN-111", {end: day(22)});
  assert.equal(result.moves.length, 4);
  assert.equal(at(result, "SN-115").end, day(24));
  assert.equal(at(result, "SN-116").end, day(25));
  assert.equal(at(result, "SN-117").start, day(28));
  assert.equal(at(result, "SN-118").end, "2026-10-01");
});

test("不能绕过前置直接推进，已开始或已完成的下游不会被静默改动", () => {
  const db = seed();
  const pending = () => blocked(db, at(db, "SN-115")).map(t => t.id);
  assert.deepEqual(pending(), ["SN-111", "SN-106"]);
  for (const status of ["doing", "review", "done"])
    assert.match(change(db, "SN-115", {status}).error, /前置任务/);
  db.tasks = change(db, "SN-106", {status: "done"}).tasks;
  assert.deepEqual(pending(), ["SN-111"]);
  db.tasks = change(db, "SN-111", {status: "done"}).tasks;
  assert.deepEqual(pending(), []);
  db.tasks = change(db, "SN-115", {status: "doing"}).tasks;
  assert.match(change(db, "SN-111", {status: "review"}).error, /后续任务/);
  assert.match(change(db, "SN-111", {end: day(21)}).error, /无法自动改期/);
  assert.match(change(db, "SN-101", {end: day(10)}).error, /无法自动改期/);
});

test("非法区间、非项目成员、越界依赖及循环依赖都不产生部分提案", () => {
  const db = seed();
  for (const patch of [
    {project: "p3"}, {owner: "missing"}, {title: " "}, {hours: 0}, {hours: NaN},
    {start: day(20), end: day(19)}, {start: day(19), end: day(20)},
    {deps: ["IS-201"]}, {deps: ["SN-999"]}, {start: day(17)}
  ]) assert.deepEqual(Object.keys(change(db, "SN-115", patch)), ["error"]);
  assert.match(change(db, "SN-115", {deps: ["SN-115"]}).error, /循环依赖/);
  assert.match(change(db, "SN-111", {deps: ["SN-118"]}).error, /循环依赖/);
  assert.match(change(db, "IS-201", {owner: "u3"}).error, /负责人/);
  assert.deepEqual(db, seed());
});

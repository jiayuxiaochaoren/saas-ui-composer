"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { runInNewContext } = require("node:vm");
const api = require("../demo/agent-data.js");

function finish(db, run) {
  for (let i = 0; i < run.steps.length && run.status === "running"; i++) api.tick(db, run.id);
  assert.equal(run.status, "review");
}

test("工作台三种方案共用可序列化的业务样本和唯一运行、步骤与工具标识", () => {
  const db = api.seed();
  const context = {};
  runInNewContext(readFileSync(require.resolve("../demo/agent-data.js"), "utf8"), context);
  assert.deepEqual(JSON.parse(JSON.stringify(context.PrismData.seed())), db);
  assert.ok(db.runs.length >= 20);
  assert.deepEqual(db.runs.map(r => r.created), db.runs.map(r => r.created).sort().reverse());
  for (const group of [db.agents, db.tools, db.runs, db.runs.flatMap(r => r.steps)])
    assert.equal(group.length, new Set(group.map(item => item.id)).size);
  for (const run of db.runs) {
    const agent = db.agents.find(a => a.id === run.agentId);
    assert.deepEqual(run.steps.map(s => s.kind), ["source", "search", "analyze", "compose", "send"]);
    for (const s of run.steps) {
      assert.ok(agent.toolIds.includes(s.toolId));
      assert.equal(db.tools.find(tool => tool.id === s.toolId).kind, s.kind);
      if (s.attempts === 0) {
        assert.equal(s.ms, null);
        assert.equal(s.tokens, null);
      } else {
        assert.ok(s.ms > 0 && s.tokens >= 0);
        assert.match(s.at, /^\d\d:\d\d:\d\d$/);
      }
      if (s.status === "waiting") assert.ok(!s.at && !s.output);
    }
    const pending = run.steps.find(s => s.status !== "done");
    assert.equal(pending?.status || "done", run.status);
    if (pending) assert.ok(run.steps.slice(run.steps.indexOf(pending) + 1).every(s => s.status === "waiting"));
  }
  const first = db.runs[0];
  assert.equal(first.title, "竞品动态周报");
  assert.equal(first.status, "review");
  assert.ok(first.artifact.includes(first.reply) && first.artifact.includes(first.steps[1].output));
  assert.ok(first.steps.at(-1).input.includes(first.artifact));
  assert.match(first.steps.at(-1).input, /增长策略组/);
  db.tools[0].enabled = false;
  assert.equal(api.seed().tools[0].enabled, true);
});

test("会话追问独立运行，修改助手指令只影响新任务，刷新后从当前步骤继续", () => {
  let db = api.seed();
  const existing = db.runs.find(r => r.title === "企业版价格对照");
  const before = structuredClone(existing);
  const agent = db.agents.find(a => a.id === existing.agentId);
  agent.prompt = "只审阅本月报价";
  const run = api.create(db, {prompt: "  再核对一次  ", agentId: agent.id, threadId: existing.id});
  assert.equal(db.runs[0], run);
  assert.equal(run.status, "running");
  assert.equal(run.topic, existing.topic);
  assert.equal(run.threadId, existing.threadId);
  assert.equal(run.instruction, agent.prompt);
  assert.equal(run.prompt, "再核对一次");
  assert.notEqual(run.id, existing.id);
  api.tick(db, run.id);
  assert.equal(run.steps[1].status, "running");
  assert.ok(!run.artifact && !run.reply);
  assert.deepEqual(existing, before);
  db = JSON.parse(JSON.stringify(db));
  finish(db, db.runs[0]);
  assert.match(db.runs[0].artifact, /6,000 元/);
  assert.equal(db.runs[0].steps[4].attempts, 0);
  assert.throws(() => api.tick(db, run.id), /状态/);
});

test("审批只操作当前运行，同意产生一次回执，退回不调用发送工具", () => {
  const db = api.seed();
  const [a, b] = db.runs.filter(r => r.status === "review");
  const before = structuredClone(b);
  assert.equal(api.decide(db, a.id, true).status, "done");
  assert.equal(a.steps.at(-1).attempts, 1);
  assert.match(a.steps.at(-1).output, /模拟回执/);
  assert.deepEqual(b, before);
  assert.throws(() => api.decide(db, a.id, true), /状态/);
  assert.equal(api.decide(db, b.id, false, "补充合同编号").status, "rejected");
  assert.match(b.steps.at(-1).output, /补充合同编号/);
  assert.equal(b.steps.at(-1).attempts, 0);
  assert.throws(() => api.retry(db, b.id), /状态/);
});

test("超时仅重试失败步骤，回执未知只核实，避免重复发送", () => {
  const db = api.seed();
  const failed = db.runs.find(r => r.status === "failed");
  const step = failed.steps.find(s => s.status === "failed");
  const previous = structuredClone(failed.steps[0]);
  const at = step.at;
  api.retry(db, failed.id);
  assert.equal(step.status, "running");
  assert.throws(() => api.retry(db, failed.id), /状态/);
  finish(db, failed);
  assert.ok(step.at > at);
  assert.equal(step.attempts, 2);
  assert.deepEqual(failed.steps[0], previous);
  const unknown = db.runs.find(r => r.status === "unknown");
  const last = unknown.steps.at(-1);
  assert.throws(() => api.retry(db, unknown.id), /状态/);
  assert.throws(() => api.decide(db, unknown.id, true), /状态/);
  assert.equal(api.verify(db, unknown.id).status, "done");
  assert.equal(last.attempts, 1);
  assert.throws(() => api.verify(db, unknown.id), /状态/);
});

test("按实时授权检查读取、运行中调用和发送，恢复后发送必须重新确认", () => {
  const db = api.seed();
  const agent = db.agents[0];
  const tool = db.tools.find(t => t.id === agent.toolIds[0]);
  tool.enabled = false;
  const run = api.create(db, {agentId: agent.id, prompt: "检查竞品"});
  assert.equal(run.status, "failed");
  assert.equal(run.steps[0].attempts, 0);
  assert.throws(() => api.retry(db, run.id), /停用/);
  tool.enabled = true;
  api.retry(db, run.id);
  agent.toolIds.shift();
  api.tick(db, run.id);
  assert.equal(run.status, "failed");
  assert.match(run.steps[0].output, /权限/);
  agent.toolIds.unshift(tool.id);
  api.retry(db, run.id);
  finish(db, run);
  const send = db.tools.find(t => t.kind === "send");
  send.enabled = false;
  assert.equal(api.decide(db, run.id, true).status, "failed");
  assert.equal(run.steps.at(-1).attempts, 0);
  send.enabled = true;
  assert.equal(api.retry(db, run.id).status, "review");
  assert.equal(run.steps.at(-1).attempts, 0);
  assert.equal(api.decide(db, run.id, true).status, "done");
});

test("无任务内容、无效对象和未经确认的输入不修改业务数据", () => {
  const db = api.seed();
  const original = structuredClone(db);
  assert.throws(() => api.create(db, {agentId: "research", prompt: "  "}), /输入/);
  assert.throws(() => api.create(db, {agentId: "missing", prompt: "查看数据"}), /助手/);
  assert.throws(() => api.create(db, {agentId: "sales", prompt: "查看数据", threadId: "missing"}), /会话/);
  assert.throws(() => api.tick(db, "missing"), /记录/);
  assert.throws(() => api.decide(db, db.runs[0].id, "false"), /审批/);
  assert.deepEqual(db, original);
});

test("自定义智能体沿用选定工作流，指令和群名保留运行快照",()=>{
  const db=api.seed();
  const config={name:"渠道监测",workflow:"growth",target:"运营小组",prompt:"保留指标口径"};
  const a=api.addAgent(db,config);
  assert.throws(()=>api.addAgent(db,config),/已存在/);
  const r=api.create(db,{agentId:a.id,prompt:"请统计试用漏斗"});
  a.target="运营二组";
  a.prompt="改用简报格式";
  finish(db,r);
  assert.equal(r.instruction,"保留指标口径");
  assert.equal(r.target,"运营小组");
  assert.equal(r.steps[0].toolId,"events");
  assert.match(r.steps.at(-1).input,/飞书群「运营小组」/);
  assert.equal(api.create(db,{agentId:a.id,prompt:"试用漏斗"}).target,"运营二组");
});

"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { runInNewContext } = require("node:vm");
const { compose, describe } = require("../saas-ui-composer/scripts/compose.js");

const base = { role: "物流调度员", entity: "运单", goal: "核对运输任务" };
const trend = { metric: "预计延误分钟", time: "上报时间" };
const alert = { alert: "异常等级", ...trend };
const plan = (intent, fields, extra) => compose({ ...base, intent, fields, ...extra });
const keys = (...args) => plan(...args).design.cards.items.map((item) => item.key);

test("授权范围内由任务与字段决定组合，物流名称只补充业务参考", () => {
  const p = plan("triage", alert, { scope: "self" });
  const { items, guidance, reference } = p.design.cards;
  assert.deepEqual(items.map((i) => [i.key, i.role]), [["solid", "主卡"], ["integrated", "辅助"]]);
  assert.match(guidance, /本人.*仅查看/);
  assert.match(items[1].reason, /预计延误分钟.*上报时间/);
  assert.deepEqual(reference, { template: "dispatch", page: "exceptions" });
  assert.match(describe(p), /tool=cards&item=card-solid[\s\S]*assets\/dispatch.html#exceptions/);
  assert.match(describe(p), /辅卡 · 内容融合卡/);
  const flagged = plan("triage", { alert: "是否异常" }, { role: "调度员", entity: "在途异常" });
  assert.match(flagged.design.cards.items[0].reason, /不推断严重程度/);
  assert.equal(flagged.design.cards.reference.page, "exceptions");
  for (const entity of ["用车预约", "自提网点", "操作记录"]) {
    assert.equal(plan("lookup", {}, { entity }).design.cards.reference, null);
  }
  const same = plan("monitor", alert, { role: "值班员", entity: "产线", theme: "glass" });
  assert.deepEqual(items, same.design.cards.items);
  assert.equal(same.design.cards.reference, null);
  assert.deepEqual(keys("lookup", alert), []);
  assert.deepEqual(keys("triage", {}), []);
  assert.deepEqual(keys("triage", { alert: alert.alert, metric: alert.metric }), ["solid"]);
  for (const extra of [{ device: "mobile" }, { volume: "large" }])
    assert.deepEqual(keys("monitor", alert, extra), ["solid"]);
});

test("分析与单一入口相互区分，数据不足时回到既有布局", () => {
  assert.deepEqual(keys("analyze", trend), ["gradient"]);
  assert.deepEqual(keys("analyze", { ...trend, order: "订单号" }), ["gradient", "cutout"]);
  assert.deepEqual(keys("analyze", { ...trend, group: "线路" }), ["integrated"]);
  assert.deepEqual(keys("analyze", { metric: "吨数" }), []);
  assert.deepEqual(keys("analyze", { metric: "吨数", owner: "调度员" }, { scope: "self" }), []);
  assert.deepEqual(keys("triage", { stage: "派送状态", deadline: "时限" }), ["cutout"]);
  assert.deepEqual(keys("browse", { preview: "车辆预览" }), ["cutout"]);
  const existing = plan("analyze", trend, { projectMode: "existing", system: { name: "运输台", brand: "#124166" } });
  assert.match(existing.design.cards.guidance, /沿用项目/);
  assert.equal(existing.design.system.brand, "#124166");
});

test("设备和预算组合继承权限与实际生效的回退布局", () => {
  const device = { zone: "库区", geo: "位置", station: "灯号", setting: "设定亮度", metric: "实测亮度" };
  const budget = { budget: "总额", allocated: "已分配", committed: "下限", group: "科目" };
  assert.deepEqual(keys("edit", device), ["glow"]);
  assert.deepEqual(keys("edit", { ...device, time: "采样时间" }), ["glow", "integrated"]);
  assert.deepEqual(keys("edit", budget), ["texture", "integrated"]);
  assert.deepEqual(keys("edit", budget, { device: "mobile" }), ["texture"]);
  assert.match(plan("edit", budget, { access: "review" }).design.cards.guidance, /复核/);
  delete device.setting;
  delete budget.committed;
  assert.deepEqual(keys("edit", device, { access: "write" }), []);
  assert.deepEqual(keys("edit", budget), []);
  assert.deepEqual(keys("monitor", alert, { component: { name: "登录", kind: "login" } }), []);
});

test("组件参考的六个标题对应实际锚点，显式名称不会越权启用行为", () => {
  const source = readFileSync(require.resolve("../demo/card-library.js"), "utf8");
  const library = runInNewContext(source + ";orbitCardLibrary.items", { Scene: {} });
  const cards = library.filter(({ id }) => id.startsWith("card-"));
  assert.equal(cards.length, 6);
  for (const { id, title } of cards) {
    const p = plan("lookup", {}, { component: { name: title, kind: "collection" } });
    assert.equal(p.design.component.example, "cards&item=" + id);
    assert.equal(p.permission, "read");
    assert.deepEqual(p.design.cards.items, []);
  }
});

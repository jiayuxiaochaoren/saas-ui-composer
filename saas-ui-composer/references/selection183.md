# 业务选型、试接与交付

[统一评分和字段口径](matching183.md) · [整页体验核验](page-quality.md)

## 从首轮生成接入表

1. 每个页面或业务弹窗独立保存 `{id,brief,automatic}`，其中 automatic 是 `compose(brief).design.library.automatic` 完整输出。先核对 warnings、降级和主任务。表格与详情同对象时只安排一套主从界面，两个位置可指向同一实际区域。不得预置组件、删除候选或补写首轮。冻结后另存修订输入并注明差异。
2. 由独立生成器调用 `prepare`，默认选择当前完整方案。记录目标挂载区域，只有明确取舍时改写组件。无完整方案时注明保留哪些数据和行为。跨区域合并不虚增挂载数。对新组件、被替换的原件和选中的方案分别检查。页面从生成记录取实际 ID、方案或注册对应渲染器。拒绝仅按业务位置生成最终 ID 的映射。
3. 对有候选的位置执行 `jobs`。它会要求首选、第二候选、所有入围的工作流及改选原件。可用 `{all:true}` 展开全部。先在隔离环境试接，再实施并复核成品。严禁在用户账套中做写入测试。

```js
const gate = require("./scripts/selection-gate.js")
const records = gate.prepare(pages, [
  { route:"sales", key:"table", region:"orders" },
  { route:"sales", key:"detail", region:"orders", reason:"同一批订单共用主从界面" }
])
for (const job of gate.jobs(records)) {
  // 项目负责真实字段和动作，locator 指向本次试装的可见原件宿主。
  const { locator, exercise, script } = await mountCandidate(job)
  trials.push(await gate.captureTrial({job, base, locator, exercise, script}))
}
const selection = gate.audit({pages,records,trials,positions,base})
if (!selection.ok) throw Error(JSON.stringify(selection.issues))
```

`base` 是本地证据目录，`script` 为其中的相对探针路径。exercise 接收 Playwright Locator，返回若干 `{name,pass}`。每项使用说明业务行为的名称，至少六个字符，pass 来自实际读回值。只读控件核对真实数量、口径和显示，交互控件实测操作、约束和结果。原件试接通过可因其他方案更符合整体任务而改选，说明具体差异。截图仅使用授权的脱敏样例。试接不能代替实际业务提交测试。

例外每条提供 route、key 和变更字段。mode 取 mount、native、nested、structure、custom。定制 id 和 mode 均用 custom。外部来源、无完整方案、跨页、改选或嵌入须写明 reason，跨页填 finalRoute。最终 positions 由浏览器采集 route、region、id、mode、visible、integrity、fidelity，定制内容须有 contentVerified。缺少证据时保留失败结果，继续修复，禁止事后修改探针数据。

## 分别核验

- `delivery-audit.js` 中新业务计划最终验收需 `selectionEvidence:{records,trials}` 和 `pageEvidence:{expected,samples,reviews}`。试点与旧报告单列。独立项目也可分别用 gate.audit、page-quality.reviewPages 和真实业务回放，逐项报告未测内容。
- 复用率按真实区域去重。用 `page-quality.diversity` 区分原件、业务组件、工作流和实际观察到的变体。完整挂载、同源嵌入、嵌套和定制分别统计。试接次数不计入成品复用。
- 固定原简报分别跑旧版和新版，报告位置增删、单候选、完整方案、首选与试接。再对全新简报独立编排。对候选做目录倒序、字段同义改写、删除关键证据和越权反例。用户数据、原图、权限与功能回执逐项核对。单候选可以是稳定基础控件，禁止为充数放松约束。

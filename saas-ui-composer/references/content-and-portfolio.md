# 保留内容与跨页比较

## 内容优先

先冻结业务事实。用记录键关联用户能看到的名称、金额及币种、数量与单位、状态、分组、来源、排序依据和下一步。保留原始权限、筛选、草稿、空态及错误恢复。没有库存证据只展示已知需求，并标明可用量未提供。数量 0 必须显示。被禁止的字段不要传给视图。

逐项处理 `design.library.contentPlan`。只覆盖局部的先试子件，连子件也没有时按任务定制。没有发现的业务位置同样主动补齐。对照用同一列轴，过程用带时间与来源的记录，例外突出偏差和可采取的动作。允许专用图形，但每个数值都须可核对，保留文本入口。与相邻区域共用字号、数字基线、色板、间距和交互状态，不给内容生套固定卡片。不要为了命中原件改变任务。

可复制 `components/content-view.mjs` 作为内容区起点。用公开变量 --ink、--surface、--muted、--line、--radius、--primary 接入项目。传入已经过权限过滤的数据和可信的 render 函数。处理函数需按稳定键重新校验权限与版本，返回真实回执。调用 update 会取消旧请求，切换页面调用 destroy。复杂输入与校验按[完整流程](../components/workflows.md)接入或自行实现。

```js
const view = contentView(host, {
  key:"variance", title:"到货差异", rows: deliveries.map(d => ({
    id:d.id, title:d.orderNo,
    fields:[{key:"expected",label:"应到",value:d.expected,unit:d.unit},
            {key:"received",label:"实到",value:d.received,unit:d.unit}],
    actions:[{key:"check",label:"核对原单",authorized:canRead(d),run:openRecord}]
  }))
})
```

自定义区在 regions 中登记 status 为 project、reason、source 和 selector。复用子件分别登记。无候选时写清缺口，有候选时附真实不适配证据。按[检查方法](quality-review.md)冻结 requiredScenes，验证关键字段与实际对象、回执、键盘、窄屏及明暗状态。禁止冒用原件标记。未验收的内容不能靠记录自定义理由放行。

## 选型与长期回放

`node scripts/portfolio.js review plan.json` 读取 pages、可选的 positions 和 feedbackTarget。页面保留首轮 automatic、最终 selection 与 regions。taskKeys 记录各位置实际解决的问题，sharedTargets 只合并共用同一界面和行为的位置。substitutions 给出跨页重复但任务不同的备选。在同一数据、权限、容器试接，比较信息损失、首屏和操作成本，保留同任务的阅读习惯。不能只为换样式换组件。missing 逐项补交，conflicts 先澄清位置再计数。adoption.usage 来自采集结果，未采集不算挂载。

`node scripts/portfolio.js benchmark cases.json` 接收多组 {name,pages,feedbackTarget}。每组 pages 都保留原始 id、brief 和 automatic。固定简报与独立设计分别回放。按路由和键配对，分列失去完整候选、移除位置、仍单选、只有局部替代、获得完整选择。相同父件只换布局不算新原件，父子原件分别列明。记录组件类型、共享决策和真实渲染位置三种口径；用 ERP、店铺、CRM 的不变输入检验通用性，不按数量或跨项目平均分验收。

新计划使用 contentReview。部分复用时在自有区域上用 completes 指向所补齐的首轮键，仍需用任务断言验明内容。adoption.concentration 按任务与去重目标统计主件占比，冲突项单列。benchmark 的 narrative 用本次统计生成。

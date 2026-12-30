# 从业务关系到构图与表现

在技能目录运行下面的示例。输入只描述使用者、任务、可见数据和真实操作。已有产品沿用 `system`。原件推荐、项目定制和读图结论分别记录。

```js
const {compose}=require("./scripts/compose")
const brief={
  role:"值班员",entity:"计划记录",intent:"lookup",selectionMode:"business",
  goal:"核对各资源占用时段，确认是否有连续空档",access:"read",
  evidence:{
    schema:{id:"编号",resource:"资源",start:"开始",end:"结束",group:"分组",stage:"状态"},
    actions:[{key:"open",target:"row",readOnly:true}]
  }
}
const {design}=compose(brief)
const {model,ideas,shortlist,rejected,limitation}=design.layoutStudy
console.log(model.relation,model.judgment,model.actions,design.visualDirection)
console.table(ideas.map(({key,structure,why})=>({key,structure,why})))
console.log(shortlist.map(c=>c.key),rejected,limitation)
```

## 核对任务

先确认对象键 `objectKey`、角色与可见范围、首要判断 `judgment`、必要关系 `relation.axes`、可执行动作 `actions`、触发对象和回执。`primary`、`secondary` 和 `defer` 是字段优先级。所有入围稿保留同一组字段和权限。数字编号、日期、分组和位置不充当度量。样本只提供长值、密度与分布提示，不推断总量、覆盖率或空闲。写入需有授权、稳定作用对象和回执依据，接入时仍须重新检查当前行权限。

- 整页看 `design.layoutStudy`。通用列表入口遇到有依据的专用关系时，以 `applied:true`、`pageLayout.structure`、`design.composition.primary` 和 `design.hierarchy` 作为实现依据。保留的 `rendererFamily` 表示可借用的基础结构。例如占用任务要对齐资源和时标，列表可以继续提供原记录核对。不要把基础结构当作完整任务。
- 显式场景、专门工作流或次要视图保留原入口。逐区看 `design.library.contentPlan[].design.layoutStudy`。优先使用该位置的授权投影，不能借整页字段补缺口。对有完整原件但试接失败的位置，用 `library.designAlternative(slot,{goal,system,permission})` 取得同类方案。已注册的原件和真实接入另按[选型流程](selection184.md)验证。
- 缺少必要关系时，`relation.complete` 为假，`limitation` 说明缺口。回查原始合同、端点、粒度、方向或坐标。只有列表、没有关系证据时保留记录核对，并将关系任务记为未验证。被拒绝的投影不会自动扩宽到整张表。

## 渲染、比较与回退

`ideas` 在字段足够时产生 4 至 6 种结构。编排器先从任务、操作与密度决定试排优先级，再逐对比较分区和操作差异，选出最多三份 `shortlist`。首项是试排起点。`fit` 只影响提案次序，不能充当审美分或用户偏好。

1. 冻结同一数据快照、角色、权限、状态、主题、视口和初始选择。在每份候选的 `desktop` 中按行读取区域键，用同一行的 `tracks` 分配 12 栏。按 `regions` 绑定角色字段、主次和 `actionKeys`。保持 `constraints.simultaneous` 在判断时同屏可读。窄屏按 `compact` 顺序重排，必要的比例、列轴和时间轴可以在区域内滚动。
2. 依据 `grouping` 与 `evidencePosition` 组织数据。沿 `flow` 查阅读顺序，按 `links` 确定选择后实际更新的区域。在 `actionAnchor` 核对动作归属，按 `actionPath`、`path` 重放操作与返回。任何方案都不得为增加差异而增加权限或变更统计范围。
3. 检查 `rejected` 和 `limitation`。仅有两种可行时说明第三种会丢失什么。一种可行时保存原因并保留待评。显式 `compareLayouts:false` 只提供首选结构。项目锁和局部修改保留原骨架。离线编辑器展示字段分区草图，成品仍要用真实数据和界面验证。
4. 单独核对 `design.visualDirection` 和 `design.expression`。按连续办理、精确读数、长文本和密度决定字级、行距与强调。已有品牌、项目锁、避用项和指定语言优先。保持同一布局比较视觉，用同一视觉比较布局。

## 同构与跨项目复核

`blind.capture` 的 `composition` 传对应的 `shortlist` 单项，`scope` 选实际工作区。按[匿名评审](aesthetic188.md)保存三份独立实测与截图。不能把同一截图改名、换色或微移后计作三稿。

```js
const {compare,portfolio}=require("./scripts/layout-similarity")
const check=compare(shortlist[0],shortlist[1])
console.log(check.changed,check.nearDuplicate)
// captures 为主区域的实测结果，project、route、region、state 由采集计划提供。
const audit=captures=>portfolio(captures)
```

`compare` 分列语义拓扑与实测分布。语义包含分组、主次、阅读顺序、分区比例、证据位置、操作与联动。几何使用匿名的文字、图形和控件相对位置与尺寸，允许微小偏移。只有语义时适合试排筛选，缺少实测时不能据此声称成品差异达标。

跨项目按主工作区传入 `{project,route,region,state,task,composition,atoms,metrics}`。使用可比的业务任务键，同名页面在不同项目仍分开比较。也可在 `library.reviewPortfolio(pages)` 中提供 `page.project`，在 `status:"project"` 的区域登记上述任务和实测。查看 `layouts.pairs`、`layouts.skipped` 和提醒。不同断点或状态单列，同任务沿用稳定结构，不同任务相似时对照实际判断、证据位置和回跳次数，再决定是否重排。

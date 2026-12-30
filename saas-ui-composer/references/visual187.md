# 独立试排、截图盲评与返工

本页保留 v1.8.7 的协议用于旧记录回放。新任务以[当前流程](workflow188.md)为准。


主工作区的功能、排版、审美分别验收。保留[逐对象实测](custom-review.md)和[整页回放](delivery-audit.md)，再以同一任务独立读图。脚本可以检查证据、测量特征和组织评审。审美取舍由实际看到这些图的独立评审者做出。无法安排独立评审时写明未测，保留候选和待复核项。

## 先画三种读法

1. 在试排前冻结一句可回答的问题、主对象、首要动作、必须同时可见的证据和当前授权范围。用同一份脱敏样本，准备常规、密集、稀疏、长值与异常反例。不要为某一稿删除困难数据。
2. 按[设计模式](design-modes.md)选同产品的优秀页面和相邻控件，写下具体可借鉴之处及不宜迁移的部分。例：沿用财务页金额末位、到期日字重和键盘焦点，采购计划另按交期组织。把相同的参照给每位评审。
3. 核心区域实际渲染三种构图，比较共同列、按对象分区、直接呈现业务关系等真正不同的读法。需要新图形时保留文本和键盘等价路径。只有两种可行时写清第三种会丢失何种必要信息。孤立的现有小控件按常规细节检查。禁止将换色、换图标、小幅度间距调整、换几段说明算作不同结构。
4. 比较同一状态下的整页首屏。在最易失真的宽度重复，包含窄屏和已知问题尺寸。另看完整滚动区域、筛选和详情状态。每张图只展示真实工作面，去掉方案代号、开发工具条与版本提示。保持浏览器、语言、字体、主题、视口、滚动位置、缩放和数据排序一致。

## 读图与否决

隐藏作者、版本、方案解释、自动分数以及设计者偏好。另开独立上下文或请独立人员看匿名截图。按同一题目逐稿说出第一眼看到谁、证据在哪、该点哪里、哪些视觉细节会误导。再对照参照页评价整体完成度。要求指出具体画面位置与改善或损失，允许三稿全退。若有独立操作试验，分别记录正确率、时间和主观偏好。截图不能证明交互完成或真实用户更快。

| 反例 | 先核对 | 处理方式 |
| --- | --- | --- |
| 每单重复字段标签，三单仍占大半屏 | 量典型记录高度和首屏，同宽核对列轴、备注长度 | 高频比较用共同表头，手机保留必要标签 |
| 日历满格按钮、彩色日期和状态同时抢眼 | 先看收货状态或冲突能否被发现，辨别日历空格的时间含义 | 弱化重复入口，保留可聚焦对象和可见的操作提示 |
| 层层圆角、色块套框 | 每层是否代表不同归属或操作 | 合并多余层，保留内容分区和对比度 |
| 所有字段均分，主对象与关键数值难找 | 查任务所依赖的金额、日期、资源与操作是否相邻 | 按内容定宽和分组；金额按末位、时段按坐标 |
| 分组和字段重复、装饰图形无依据 | 逐一核对来源、分母和读图问题 | 去掉冗余，用保留的信息核对全部对象 |
| 不同任务套同一页头和大块概况 | 暂时去掉标题，看主体能否说明当前工作 | 从整页阅读顺序重排，缺少用途的区块移除 |

机器提示包括重复操作、标签、深层卡面、横向空白、字阶过平、记录过高和首屏无完整记录。它们用于发现值得复核的地方。检查同一问题是否出现在其他页面。页面溢出、主体缺失、错误业务数据、不可达操作或无法定位关键证据要退回。多项高分不能抵消一处阻断性问题。

可选的 `scores` 为每稿按以下键各填 1–5 分。层次 `hierarchy`、构图 `composition`、排版 `typography`、任务适配 `task` 各占 15%，色彩 `color`、细节 `craft`、系统一致 `consistency`、交互 `interaction` 各占 10%。没有交互证据就省略评分，只写逐图评价。分数仅辅助排序。

## 采集与回放

以下代码使用项目的 Node 和 Playwright。调用方提供 page、每稿实际渲染函数、匿名工作目录和原始样本。先把可用屏幕数据脱敏，截图文件会保留可见内容。所有路径保持绝对路径或统一相对 base。每轮使用不同的空目录，隐藏可识别作者和版本的路径信息。

```js
const {blind} = require("./scripts/visual-review.js")
const scene = {
  route:"ship", region:"exceptions", state:"ready", width:1440, theme:"light",
  task:"最早要求到达的运单遇到什么异常，下一步应做什么",
  sampleHash:blind.hash(sample), reference:"调度台队列的异常标记和到达时限列"
}
const candidates = []
for (const draft of drafts) {
  const actual = await draft.render(page, sample)
  candidates.push(await blind.capture(page, {
    id:draft.id, structure:draft.composition, file:draft.png, sample:actual,
    scope:draft.main, rows:draft.rows, labels:draft.labels, theme:scene.theme
  }))
}
const pack = blind.prepare({...scene, sample, author, dir, candidates})
// 只给独立读图者 pack.public 和相同参照，保存原始回复。不要把 pack 整体发过去。
const ballot = await independentRead(pack.public)
const round = blind.record(pack, ballot)
const result = blind.history([round])
```

- `sample` 是实际喂给页面的有序业务输入，包含字段、记录、权限和范围。每份候选都传入它。摘要只证明调用方传入的对象相同，仍须用实际页面断言验证读数。保持字段序列化顺序不变。
- `scope` 指向唯一可见的主区域，整页截图保留周边上下文。可选 `rows` 和 `labels` 为记录与重复标签选择器。可传 `themeProbe:{selector:"html",attr:"data-theme"}`。截图默认 PNG、CSS 像素、首屏。试排时关闭动画，交付重拍保持同一状态，建议设备比例 1。完整页截图 `fullPage:true` 可作额外复核。
- `pack.public` 仅有 task 和乱序 shots，每张只保留 code 和复制后的 file。实际独立回复必须包含 `reviewer`、逐稿 `notes`（以匿名代号为键）、`pick`（如 "B" 或全退 null）和 `reason`。作者不得代签。保存原始响应和轮次，`record` 绑定摘要；`review(pack,ballot)` 可单独看本轮判断。脚本无法证明阅读者身份或审美水平，摘要仅检查归档有无变动。
- 文字、局部尺寸退回控件，空间、密度问题退回分区，任务不清退回整页构图。共享问题先改源头。每轮保留原图、失败理由和新图，用 `blind.history(rounds)` 重验。已退回的原截图不能重新选中。可用 `await blind.iterate({render,read,limit:3})`，render 接收 `{round,previous}`，按上轮问题制作新稿并返回新 pack，read 只接收公开部分。退回时才再试，缺评审就停在待评，证据失效就先恢复证据，轮次耗尽仍未通过就报告问题。若已批准的方案发生变化，另开一组与原通过版本比较。
- `reviewVersion:"1.8.7"` 自动启用上述验收，旧计划可显式开启 `designReview:true`。在 `plan.designScenes` 为每个核心定制区登记上例 scene，与 `customScenes` 的同路由、状态、区域、宽度、主题及可选 view 对齐。主体包含无 kind 的项目区、region、table、chart、form、dialog 以及显式 primary 的位置。初检只登记场景，交付前在每个 scene 附上 `rounds`。两稿时 `prepare` 传 `minimum:2`，并写 `scene.twoDraftReason`。选中稿有风险提示时，在 `scene.disposition` 逐项写实测处理或保留依据。审核会重读原图和匿名图，对照该场景下交付页的实际截图摘要。任何改动需重新读图。其余宽度的定制区和关键行为仍按既有验收流程覆盖。

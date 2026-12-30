# 业务选型与体验复核 · 1.8.8

v1.8.8 先按[统一流程](workflow188.md)确定任务、结构差异、证据和结论。以下旧数据结构只用于相应阶段的兼容字段。


## 选型

按[跨业务展示](../components/portable-visuals.md)和[详情与操作](../components/portable-detail.md)拆开业务规则、字段绑定与展示。先试图复用准确的原件，展示模式不执行旧行业动作。仅需要借用材质时才使用 treatments。

1. 先为每页和每个创建表单单独保存未指定组件的 `brief`。由业务层提供可见字段、稳定键、范围和授权。已有汇总使用同口径的 completed/total。只读核对通过 `evidence.slots.picking.actions` 显式关联其动作键。跨对象追溯需要独立事件键、可访问的外部目标和事件处理函数。缺少时间、单位、行身份、权限时保留业务内容，取消无法证实的比较与动作。
2. 用 `compose(brief).design.library.automatic` 保存每个位置的全库轻筛、检查、入围、完整候选、方案、首选及排除原因。全库轻筛不能计成全部都适用。合并同对象、同范围的成对位置，再比较原生主从、完整流程、组合及定制的可见信息、联动、返回和回执。尺寸改变时再核对，禁止仅为多样化打乱稳定的同类任务。参阅[匹配输入与联合评分](matching182.md)、[业务证据](business-evidence.md)和[流程原件](../components/workflows.md)。
3. `treatments` 描述可借用的外观。通过任一业务组件导出的 `mountSurface(host,{key,label,value,count,note,style,authorized,onOpen,series,selected})` 展示已有的指标。外观为 paper、solid、texture、gradient、cutout 或 trend。value 使用宿主格式化的真实读数，series 只传真实有序序列，选择态由宿主同步。传 authorized 为 true 和 onOpen 才有按钮，缺入口不用 cutout。theme 由父级 CSS 变量 --ink、--primary、--on-primary、--surface、--line、--compare 提供。白底凹角的透明母面不套白底卡。调用 update 或 destroy 更新释放。外观借用了原件材质，单列 presentation，不能冒充原件挂载。
4. 表格列和表头、通用字段和规格组使用[可组合业务原件](../components/portable-business.md)。[增强录入](../components/form-editors.md)使用 enhanced，金额/数量区分逐键试算与最终提交，校验 FormData、错误回焦、重置及草稿。单日期使用 type 为 date，下拉可传 searchable、multiple、choices。文字、状态、图片与动作分别绑定。保留可访问名称和宿主主题，原生替代路径需说明设备或兼容理由。
5. 质检等连续办理使用全部有权访问的待办或服务端待办分页。先限定资格，再分页，计数和页码共用范围。处理末项后刷新队列、选择和详情，空态不残留旧行。历史与全部导出可以保留自己的范围。

## 分开执行三项验收

- 组件保真。按[同条件比较](quality-review.md)记录原件完整性、可见特征、交互证据与嵌套关系。
- 页面体验。在 `requiredScenes[].experience` 或 `pages[].experience[state]` 提供 `required`、`forbidden` 选择器和 `groups:[{edge:"top",selectors:[".amount",".quantity"]}]`。只给可见且确需对齐的组，断点分别声明。队列声明 `queue:{rows,list,detail,empty,selected,picture,expected,size,page,pager,maxWidth}`，expected 由模型独立核算。检查 0、2 条、跨页、最后一项处理后和稀疏宽屏。纯页面也可用 `page.evaluate(require("./scripts/experience-review").experience,spec)`。对日期、下拉等声明 `interactions` 的 states 含 idle、focus、expanded，指明实际 trigger 的 selector、浮层 panel 和选项 choice。调用 replay 时提供仅展开的 expand 回调。检查浮层命中和回焦，查看全页截图。原件一致但页面失败时仍需修正页面或原件。
- 业务。按相同种子、主题、权限和时钟，独立断言提交值、库存、状态、回执、导出和跳转。区域缺原件时保留按同一系统定制的结果。

## 定稿与复测

`quality-review.js` 的 `decisions(pages,records,positions)` 接收原始页面数组、实际决策与浏览器可见证据。决策含 route、key、region、id、mode、reason 和 trials。跨页映射声明 finalRoute。每次试接记录 id、outcome（accepted/rejected）、reason、evidence（截图或实测日志）。浏览器位置须有相同 route、region、id 和 mode，定制位置显式使用 custom，仅靠同 ID 不认定。旧记录无试接证据保留 unverified，未观察到的保留 pending。新计划按[严格试接](selection184.md)复核，旧版观察记录不能代替验收。另用原有 decisions 在 delivery-audit 核对变更和合并。严禁把打包、导入、视觉借用或未经实际验证的适配当成完整挂载。

固定输入和独立编排分别报告，冻结旧版输入与脚本。同口径追踪单候选、多完整候选、完整方案、首选集中程度、淘汰原因、实际覆盖的独立流程、功能失败、页面体验问题和未测项。至少包含多个行业的固定输入及不应启用写动作的反例。

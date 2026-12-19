# 可复用的页面决策

由 Codex 依据业务描述和仓库上下文提炼任务与字段。脚本仅做确定性规则选择，离线运行，不解析自然语言、不扫描工作区、不写文件。没有 Node 时可按下表手动推演。

阅读输出中的 `pageLayout`，按[页面级验收流程](page-layout.md)验证。字段 `mode` 是实际入口对应的模式，`relation` 说明区域关系，`scope` 说明联动范围，`alignment` 区分共用轴和独立布局，`verify` 给出一次操作检查。简报、编排器与 JSON 共用这些建议。按目标项目实际数据补齐具体的成组对象、断点和不应改变的量。

在技能目录使用 Node 18 或更高版本。传 JSON 文件或标准输入，默认输出 JSON，加入 `--text` 输出可复用的中文简报。一个对象描述一个角色的一个任务。调用时只填字段名或业务口径，不传客户记录或密钥。

```sh
node scripts/compose.js --text <<'JSON'
{
  "role": "客户成功专员",
  "entity": "订阅",
  "goal": "找到最先到期的客户，查看上下文后登记联系结果",
  "intent": "triage",
  "fields": {"deadline":"expiresAt","owner":"assignee","stage":"followUpState"},
  "access": "write",
  "volume": "large",
  "device": "desktop"
}
JSON
```

输出的 `admin.entry` 指向建议进入的后台模块，`admin.modules` 列出已有字段支持的相邻模块，`admin.composition` 表明从汇总到记录的组织顺序，`admin.context` 提醒保留范围和返回位置。没有合适的本地参考时 entry 为 null，保留布局与组合建议。模板使用自带模拟数据，模块清单用于目标项目设计，用户权限必须另由后端强制执行。

用同一份含订单标识、商品、支付时间、金额和阶段的简报，分别输入 analyze、lookup、browse、triage，可比较店铺概览、订单管理、商品表现与订单履约。缺时间时不推荐分时点阵，缺商品时不推荐商品表现。URL 只带预定义展示选项与模块标识。更多对照见 [后台组合](admin-composition.md)。

必填 role、entity、goal、intent。前三项写清上下文，intent 是经过判断的主要动作。缺省为 fields 空对象、access 为 read、volume 为 normal、device 为 desktop。fields 使用下表的英文键和非空字符串，未知项省略。

可选 `system` 传入同一份项目规格，`component` 传组件名、交互类型和现有参照。`design.system` 是解析后的尺寸与颜色，`design.color.bindings` 给出各控件部位应使用的变量，`design.color.verify` 说明换肤时要保留的状态。`design.component` 包含结构、状态、键盘、窄屏与数据前提。`design.component.spacing` 依据行为给出常态边界、对齐与各状态的稳定性要求。加 `--css` 可导出变量。详见[完整输入示例](component-design.md)。浏览器和命令行均需要 `themes.js`、`component.js` 和 `compose.js`，浏览器按此顺序加载。

组件类型 `component.kind` 可选 `command`（按钮）、`tag`（标签）、`loading`（加载与任务进度）、`batch`（多选与批量操作）、`import`（文件与校验）等。`fields.completed` 和 `fields.total` 仅绑定当前任务当前阶段的两个同单位计数字段，例如已核对片段数与本批片段数。切到配音阶段须重新绑定，只有总数或仅有状态时使用不定进度。

可选 `theme` 指定[场景色板](themes.md)中的英文标识。显式指定会覆盖项目颜色。省略时，优先沿用项目规格，再采用匹配到的专用模板色板，其次根据岗位、对象和目标中的行业词匹配，再用任务类型推荐。输出中的 `palette` 包含标识、原始色值、明暗模式、用途和推荐来源。`palette.source` 为 `project` 时 `key` 为 `null`，以实际项目变量为准。`--css` 导出完整配色、尺寸、明暗模式和下拉箭头。该匹配只用于配色，不改变任务、数据范围和授权。命令行与浏览器共享 `scripts/themes.js`，单独移植时保留它与 `compose.js` 的相对位置。

输出的 `design.motion` 说明何时提供反馈。先按 `signal` 和 `feedback` 确认操作和结果，再用 `reduced` 实现减少动态效果，按 `verify` 实测。建议时长 `durationMs` 为毫秒，0 表示直接显示，不代表请求耗时。`scene` 可为 null，或指向[场景动效](../assets/orbit.html?tool=motion)中的模拟示例。按[交互索引](dawn-patterns.md)选择匹配的行为，示例权限与目标项目分开。

`edit` 可用以下两组字段。每次简报只描述一个主要操作，其他任务另行编排。下列两种模式均支持 `component.kind: "range"`，用键盘和可见数值复核范围、单位与步长。字段只证明存在相应数据，真实数值、上下限、写入权限与回执仍要校验。

| 布局 | 字段示例 | 安全退路 |
| --- | --- | --- |
| [空间控制](../assets/orbit.html?tool=motion&case=space) | `{"zone":"roomId","geo":"planPoint","station":"deviceId","metric":"actualCelsius","setting":"targetCelsius"}` | 缺位置或关联键时只核对原值。不要绘制猜测的空间热点 |
| [预算分配](../assets/orbit.html?tool=motion&case=cash) | `{"group":"categoryId","budget":"totalBudget","allocated":"categoryBudget","committed":"reservedAmount"}` | 缺少科目、总额、已分配或已承诺金额时收起试算，禁止假设下限为零 |

先按 [业务场景编排](domain-layouts.md) 判断是否满足以下条件，再用下表处理其他情形。通用字段和业务字段都放在 `fields` 内。

| 任务 | 必备字段 | 影响可用组件的字段 |
| --- | --- | --- |
| lookup、edit、browse 视频 | project 项目标识、version 版本，加 music、fps 或 track 与 frame 组合中的一项媒体依据 | preview 封面，track、frame、duration、fps 共同提供时间定位，lock 轨道锁定，music 配乐标识和 rights 授权控制应用 |
| monitor 产线 | station 工位标识、sequence 工艺连接、alert 异常判定 | metric 与 time 决定历史，stage 决定处置 |
| analyze 店铺 | order 订单标识、metric 指标、time 观测时间 | product 商品标识、preview 商品图、group 渠道、stage 履约状态 |
| lookup 查单 | order 订单标识 | 主结构仍为 table，交互示例直接打开订单 |
| advance 招聘 | candidate 候选人标识、job 岗位、stage 阶段 | start、end 与 interviewer 资源共同决定能否安排面试，大数据量优先列表 |

输出中的 `admin.placement` 说明主任务和详情分别放在哪里。检索「操作记录」和核对「角色与权限」时，`admin.reference` 可指向样例的独立页面。对象名只用于匹配展示参考，不能据此推断用户有权查看日志或调整权限。用实际字段、路由和接口复核。详情见[页面选择](admin-composition.md#独立页面页内详情与弹框)。

`template` 指向离线样例，未匹配时为 null。`parameters` 只包含允许的显示选项。`references` 提供可查阅的 [Square UI 目录名](square-atlas.md)。附加参数仅调整样例中已实现的区域，不能用于授权。四个预设可由 `require("./scripts/compose.js").templates` 读取。

| intent | 选择依据 | 证据有限时 |
| --- | --- | --- |
| analyze | 有可计算指标 metric 和历史观测 time 时优先趋势，分组 group 用于拆解 | 只有指标和分组则比较分组，否则回明细 |
| lookup | 跨行查找、对账或批量比较 | 明细表，先保留可区分对象的标识 |
| triage | 逐条做判断，deadline 排优先级，owner 筛负责人 | 保留队列，缺时间时不推断超时 |
| advance | stage 是有限互斥且对工作有意义的阶段 | 缺少阶段或一次涉及大量记录时先用表格 |
| schedule | start、end 决定区间，group 可指定排程资源，例如车辆 ID。单独 start 或 deadline 只说明时间点 | 日程或未排期清单 |
| monitor | alert 是明确的异常规则或后端判定 | 缺规则则显示有依据的趋势或明细 |
| reply | thread 是连续消息记录 | 缺对话时只读已有上下文 |
| browse | preview 是能帮助识别对象的预览 | 名称与属性表 |
| locate | geo 是可用坐标 | 可检索地址清单 |
| edit | 单一对象的配置、录入或修改 | 按权限给出分组详情或表单 |

- `access` 使用 read（查看）、write（可执行指定操作）、review（高影响写入，需要复核）。它约束交互，不授予权限。真实实现中需对每项操作单独检查。
- `scope` 默认 permitted（既有授权范围），仅本人可见时用 self，避免多余的负责人筛选，服务端也要检查每条记录的归属。队列如果按预约顺序处理可传 start，若有硬性截止期限则优先 deadline。
- `volume` 使用 normal 或 large。按一屏能否连续处理和是否需要分页判断。不能仅据全库规模放弃小范围阶段看板。
- `device` 使用 desktop 或 mobile。决定先实现哪一种信息顺序。程序输出 layout 标识主结构，main 和 support 指向主次内容。components 是按字段和权限生成的 3–5 个候选组件，wide 描述宽屏位置和数据不足时的取舍，mobile 描述窄屏结构，warnings 记录退化原因。修改字段或权限后重新运行，交付前按真实组件和数据复核建议。
- 重点是区分字段的业务语义。例如 createdAt 不能还原历史库存，dueAt 不能证明服务时长，stage 不等于可任意拖动，metric 需要明确口径。趋势任务的 time 只传可比的历史观测，若只比较当期渠道则省略。
- 多页时逐个推演并合并相同的筛选、术语与选中对象。将同一批订阅切给财务做对账时，换成 lookup，保留原范围与记录 ID。切给管理者时，只有确实能按入账日求和才传 analyze 和 time、metric。脚本输出是布局假设，入口、主要动作、状态和最终取舍由 Codex 结合 goal 与项目确定。

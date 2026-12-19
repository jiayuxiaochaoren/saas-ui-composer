# 可复用的页面决策

先从项目提炼角色、任务与字段。脚本离线按规则选择，不扫描仓库。没有 Node 时打开[自定义编排](../assets/orbit.html?tool=planner)或按下表推演。每份简报只描述一个角色的一项任务，只填字段名或业务口径。

先读 `pageLayout`。`mode` 是实际入口模式，`relation` 说明区域关系，`scope` 说明联动范围，`alignment` 区分共用轴和独立布局，`verify` 给出操作检查。按[页面验收流程](page-layout.md)补齐断点和应保持不变的量。

按 `design.reuse.items` 查候选交互。用 `name` 搜索或将 `example` 拼到 `assets/orbit.html?tool=` 后。把 `bindings` 中的字段逐一核对到项目接口，按 `apply` 实现联动，按 `fallback` 检查缺字段时的退路。再结合 `design.reuse.scope`、`permission` 和服务端授权限制操作，按 `design.reuse.verify` 复测。空映射只提供交互参照。无合适候选时从[项目控件](component-design.md)组合。

## 运行简报

在技能目录使用 Node 18 或更高版本。传 JSON 文件或标准输入，默认输出 JSON，`--text` 输出中文简报，`--css` 单独导出变量。不传客户记录或密钥。

```sh
node scripts/compose.js - --text <<'JSON'
{
  "role": "会议室管理员",
  "entity": "单间会议室预约",
  "goal": "逐项核对预约时段内可用且座位够用的会议室",
  "intent": "triage",
  "fields": {
    "record": "requestId", "stage": "approvalState", "load": "attendees",
    "resource": "roomId", "capacity": "maxSeats", "available": "freeForRequestedSlot"
  },
  "access": "review"
}
JSON
```

去掉 `available` 再运行，需求与候选对照应退回只读队列。要查看内置示例的 JSON，可运行下例并替换预设键。

```sh
node -p 'JSON.stringify(require("./scripts/compose.js").presets.routes)' | node scripts/compose.js -
```

## 五个业务预设

`require("./scripts/compose.js").presets` 提供下面五份输入。规则按任务和字段匹配，跨行业迁移见[布局与回退](domain-layouts.md#物流调度与跨业务复用)。其中 `record` 为业务记录标识，`site` 为当前站点，`station` 专指设备或工位。

| 预设与任务 | 选型依据 | 布局与限制 |
| --- | --- | --- |
| [routes](../assets/orbit.html?tool=planner&scene=routes) 运输线路 | `browse` 或 `locate`，`origin`、`destination` 分别指起点和终点 | `routes` 只读，按方向对照。`locate` 有 `geo` 时地图在前。`distance` 是该方向里程，`load` 支持同刻度比较 |
| [depots](../assets/orbit.html?tool=planner&scene=depots) 仓网管理 | `browse`，有 `site`、`record` 及至少一个端点 | `hub` 只读，优先按站点定位。仅有一端时只看对应方向。`deadline` 与同单位 `load` 支持分时汇总 |
| [shift](../assets/orbit.html?tool=planner&scene=shift) 当班时限 | `monitor`，`record`、`stage`、截止时间 `deadline` 和独立业务时钟 `now` | `shift` 只读，另有 `alert` 可联查异常。缺时钟或阶段时只列已知时刻 |
| [capacity](../assets/orbit.html?tool=planner&scene=capacity) 派车核载 | `triage`，`record`、`stage`、单项需求 `load`、资源标识 `resource`、可用状态 `available` 与同单位单项上限 `capacity` | `assignment` 核对候选，预设要求复核。依据不全时停止推荐 |
| [reports](../assets/orbit.html?tool=planner&scene=reports) 经营分析 | `analyze`，按 `time` 观察 `metric`，用 `group` 归因，按 `record` 查来源 | 复用 `trend`，`pageLayout.mode` 为 `comparison`。缺历史时用可靠分组比较或核对明细 |

## 输入与输出

`admin.entry` 指向建议模块，`admin.modules` 列出相邻模块，`admin.composition` 给出区域顺序，`admin.context` 提醒保留范围与返回位置。`entry` 为 null 时仍可按布局与组合建议实施。

用同一份含订单标识、商品、支付时间、金额和阶段的简报，分别输入 analyze、lookup、browse、triage，可比较店铺概览、订单管理、商品表现与订单履约。缺时间时不推荐分时点阵，缺商品时不推荐商品表现。URL 只带预定义展示选项与模块标识。更多对照见 [后台组合](admin-composition.md)。

必填 `role`、`entity`、`goal` 和 `intent`。`fields` 默认空对象，键从 45 个可用字段中按任务选，值为非空字符串，未知项省略。`access`、`volume` 和 `device` 分别默认 `read`、`normal`、`desktop`。

用 `system` 传项目规格，`component` 传组件名、交互类型和现有参照。查 `design.system` 的尺寸与颜色、`design.color.bindings` 的部位变量和 `design.color.verify` 的换肤检查。`design.component` 说明结构、状态、键盘和窄屏行为，`spacing` 说明对齐与间距。详见[完整输入示例](component-design.md)。若单独接入编排器，保持 `themes.js`、`patterns.js`、`component.js` 和 `compose.js` 同目录，浏览器按此顺序加载。

按[控件索引](dawn-patterns.md#60-个可检索示例)确认 `component.kind`。例如在 `routes` 输入中增加 `"component":{"name":"线路地图","kind":"collection"}`。再去掉 `geo`，查看 `design.component.gates` 的限制，`design.component.example` 应为 null。进度控件的 `fields.completed` 和 `fields.total` 只绑定同一任务、阶段和单位，依据不足时用不定进度。

用 `projectMode` 表达项目阶段，`theme` 指定[场景色板](themes.md)中的英文标识。

| 请求 | 输入 | 自动选择 |
| --- | --- | --- |
| 用户点名内置主题 | `theme` | 指定色板，保留项目尺寸 |
| 创建产品、整套重设计 | `new`、`redesign` | 先看业务模板，再看行业词，最后按任务推荐。忽略临时或旧的色值 |
| 已有产品增加页面或改控件 | `existing` 与 `system` | 复用宿主色板，缺失角色按宿主明暗补全 |
| 未指定阶段 | 兼容旧简报 | 传入真实色值时沿用，仅提供尺寸或名称时按业务匹配 |

已有项目未传任何颜色时，`palette.provisional` 标记为试排，先获取实际项目规范再落地。新产品采用首份方案后，其他页使用 `{ ...page, projectMode: "existing", system: first.design.system }`，不重复传原主题或阶段。用户明确要求采用自有品牌色时，将其作为已确认的设计系统传入 `existing`。输出中的 `palette` 包含标识、原始色值、明暗模式、用途和推荐来源。`palette.source` 为 `project` 时 `key` 为 `null`，以实际项目变量为准。`--css` 导出完整配色、尺寸、明暗模式和下拉箭头。该匹配只用于配色，不改变任务、数据范围和授权。

输出的 `design.cards` 按实际页面、字段与操作范围建议[主辅卡组合](component-design.md#卡片层次与操作反馈)。`items` 按阅读顺序列出零至两种卡，`role` 和 `reason` 解释用途，`example` 可拼到 `assets/orbit.html?tool=` 后。按 `guidance` 复核宿主样式与权限。可选的 `reference` 指向物流示例，仅作业务参考。切换字段或设备后重新生成，空数组代表使用原布局。

输出的 `design.motion` 说明何时提供反馈。先按 `signal` 和 `feedback` 确认操作和结果，再用 `reduced` 实现减少动态效果，按 `verify` 实测。建议时长 `durationMs` 为毫秒，0 表示直接显示，不代表请求耗时。`scene` 可为 null，或指向[场景动效](../assets/orbit.html?tool=motion)中的模拟示例。按[交互索引](dawn-patterns.md)选择匹配的行为，示例权限与目标项目分开。

`edit` 可用以下两组字段。每次简报只描述一个主要操作，其他任务另行编排。下列两种模式均支持 `component.kind: "range"`，用键盘和可见数值复核范围、单位与步长。字段只证明存在相应数据，真实数值、上下限、写入权限与回执仍要校验。

| 布局 | 字段示例 | 安全退路 |
| --- | --- | --- |
| [空间控制](../assets/orbit.html?tool=motion&case=space) | `{"zone":"roomId","geo":"planPoint","station":"deviceId","metric":"actualCelsius","setting":"targetCelsius"}` | 缺位置或关联键时只核对原值。不要绘制猜测的空间热点 |
| [预算分配](../assets/orbit.html?tool=motion&case=cash) | `{"group":"categoryId","budget":"totalBudget","allocated":"categoryBudget","committed":"reservedAmount"}` | 缺少科目、总额、已分配或已承诺金额时收起试算，禁止假设下限为零 |

其余任务按[业务场景](domain-layouts.md)确认下表条件。`order` 用于电商订单，通用记录用 `record`。两者同时存在时不自动套用店铺模板。

| 任务 | 必备字段 | 影响可用组件的字段 |
| --- | --- | --- |
| lookup、edit、browse 视频 | project 项目标识、version 版本，加 music、fps 或 track 与 frame 组合中的一项媒体依据 | preview 封面，track、frame、duration、fps 共同提供时间定位，lock 轨道锁定，music 配乐标识和 rights 授权控制应用 |
| monitor 产线 | station 工位标识、sequence 工艺连接、alert 异常判定 | metric 与 time 决定历史，stage 决定处置 |
| analyze 店铺 | order 订单标识、metric 指标、time 观测时间 | product 商品标识、preview 商品图、group 渠道、stage 履约状态 |
| lookup 查单 | order 订单标识 | 主结构仍为 table，交互示例直接打开订单 |
| advance 招聘 | candidate 候选人标识、job 岗位、stage 阶段 | start、end 与 interviewer 资源共同决定能否安排面试，大数据量优先列表 |

输出中的 `admin.placement` 说明主任务和详情分别放在哪里。检索「操作记录」和核对「角色与权限」时，`admin.reference` 可指向样例的独立页面。对象名只用于匹配展示参考，不能据此推断用户有权查看日志或调整权限。用实际字段、路由和接口复核。详情见[页面选择](admin-composition.md#独立页面页内详情与弹框)。

`template` 指向离线样例，未匹配时为 null。`parameters` 只包含允许的显示选项。`references` 提供可查阅的 [Square UI 目录名](square-atlas.md)。附加参数仅调整样例中已实现的区域，不能用于授权。产线、店铺、招聘和视频的四份输入由 `require("./scripts/compose.js").templates` 提供，物流输入另见 `presets`。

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
- `device` 使用 desktop 或 mobile。输出 `layout` 标识主结构，`main` 和 `support` 指向主次内容。`components` 按字段和权限列候选项，数量随任务变化。`wide` 和 `mobile` 描述宽窄屏结构，`warnings` 记录限制。改字段或权限后重新运行。
- 重点是区分字段的业务语义。例如 createdAt 不能还原历史库存，dueAt 不能证明服务时长，stage 不等于可任意拖动，metric 需要明确口径。趋势任务的 time 只传可比的历史观测，若只比较当期渠道则省略。
- 多页时逐个推演并合并相同的筛选、术语与选中对象。将同一批订阅切给财务做对账时，换成 lookup，保留原范围与记录 ID。切给管理者时，只有确实能按入账日求和才传 analyze 和 time、metric。脚本输出是布局假设，入口、主要动作、状态和最终取舍由 Codex 结合 goal 与项目确定。

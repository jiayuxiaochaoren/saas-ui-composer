# 从业务动作到页面结构

## 先判断用户在做什么

逐页把任务写成可以复测的动作。记录当前角色、可读字段、稳定对象键、首要判断、依据、动作后果与返回位置。注意同一张单据在采购、检验和对账时承载不同任务。页面名称、菜单层级、主题和有没有状态列都不能单独决定布局。

1. 先确认允许调整的范围。保留权限、数据、深链、字段含义和操作后果。遵守用户明确要求的固定布局和局部改动。已有项目、排程、运行链等专用工作流继续采用对应规则。
2. 对通用工作台，每页先按[简报](brief.md)描述任务。`intent: "lookup"` 可按目标语句推断，优先识别先做的动作。已明确业务关系时用 `scene.action` 指定。查看 `design.scene.candidates` 的证据、未支持原因和选中项，出现 `fallback` 就重新核对数据来源。不得给同一字段换两个名字凑条件。
3. 把 `design.scene.layout` 绑定到主工作区的实际组织方式，`parts` 绑定到可见分区。`family` 可供复用表格、图表等基础能力。按 `wide`、`align` 和 `checks` 确认宽屏、窄屏与联动。先在同一页面切换两条记录，看依据和操作是否属于同一个对象。

| 首要动作 | 必需依据 | 主体和复核重点 |
| --- | --- | --- |
| `overview` 看全局并采取行动 | 时间、指标 | `overview` 突出一个主指标，相关趋势和待办就近放置，标出跨期例外 |
| `analyze` 解释变化 | 时间、指标 | `comparison` 同口径对比、按日定位原单，有来源时再分解 |
| `identify` 认出对象 | 稳定键、预览图 | `gallery` 图册和当前资料，限定单行数量，换列仍能对照，缺图保留文字 |
| `group` 按归属处理 | 稳定键、分组键 | `grouped` 组内单据与小计，区分当页和全部 |
| `advance` 看阶段积压 | 稳定键、状态 | `board` 阶段互斥且计数可复核。流程未知时不推断下一步 |
| `inspect` 按条复核 | 稳定键、状态或异常 | `queue` 队列和当前证据，换选同步，筛空时撤回旧详情 |
| `pick` 逐单备货 | 稳定键、规格、数量 | `picking` 单内规格对齐，同一规格跨单不混算 |
| `reconcile` 分类核对 | 稳定键、金额、方向或状态 | `ledger` 分类金额与逐笔明细联动，避免跨币种、跨方向直接相加 |
| `trace` 追溯操作 | 稳定键、发生时间 | `history` 按日分组，时间、对象和结果对齐，同一时刻有稳定次序 |
| `compare` 横向比较 | 可比较字段 | `table` 维持列轴和单位，缺少稳定键时禁止行级写操作 |

## 统计卡取决于读数的含义

`scope` 可取 `all` 授权全集、`filtered` 全部筛选结果、`page` 当前页、`selected` 当前对象。指标可单独覆盖页面范围。跨范围的卡片必须写明范围，点击结果与其口径相符。下例在编排器根目录运行。

```js
const {compose} = require("./scripts/compose.js")
const brief = {
  role: "运营主管", entity: "销售单", goal: "查看逐日销售额并处理待审核单",
  intent: "analyze",
  fields: {record:"单号", time:"开单日期", metric:"销售金额", stage:"审核状态"},
  scene: {
    action:"overview", scope:"filtered",
    metrics:[
      {key:"sales", kind:"daily", fields:["time","metric"]},
      {key:"pending", kind:"flag", fields:["record","stage"], scope:"all"}
    ]
  }
}
const {design} = compose(brief)
console.log(design.scene, design.library.automatic, design.library.selection)
```

逐项查看 `cards`、`rejected`，并以 `design.library.automatic` 二次核对后的可用候选为准。`scene.metricsMode` 支持 `auto` 自动推断、`append` 追加显式指标、`replace` 只取所列统计、`off` 关闭独立统计卡。未指定模式时省略 `metrics` 即自动，旧空数组仍关闭，非空数组仍替换。主体的排行、构成和趋势仍按实际任务判断。用[位置对照](region-reuse.md#首轮候选与最终选择)解释差异。字段键只用于初选，真实时间粒度、非负性、数据完整性与币种仍由接入方验证。按[原件参数](../components/original-cards.md)接数据。

| 读数和表达 | 对应原件 | 不满足条件时 |
| --- | --- | --- |
| `daily` 逐日金额和走势 | `live-income` | 无上期则不显示变化，仅有金额时看 `amount` |
| `amount` 独立金额和说明 | `card-texture` | 没有金额时保留空态，不用示例数据 |
| `groups` 分类金额联动明细 | `dc-money` | 无可追溯分类则只展示有来源的单项金额 |
| `period` 自然周与自然月 | `card-gradient` | 任意滚动窗口改用相应日序列 |
| `volume` 每日数量及峰值 | `dc-volume` | 缺测不补零，不伪造等待时长 |
| `hourly` 分时读数 | `card-integrated` | 只有日期时不编造小时分布 |
| `capacity` 已用量和可用上限 | `dc-capacity` | 分母为零、未知或超额则给真实值和说明 |
| `progress` 行内完成度 | `ui-progress` | 无可信总量只显示已完成量，行内控件单独计数 |
| `flag` 可处理的待办或异常 | `dc-flag` | 没有确定条件时不宣称逾期，无处理权限时只读 |

## 验收时看业务和视觉两方面

把 `design.scene` 及主体、动作、分区选择器写进[逐页检查](page-review.md)。同时看旧版和新版同一任务的首屏、筛选后、空态和小屏。确认原件的材质、图形、数据单位和点击区域仍清晰，检查同一行卡片边缘、对照列基线、超宽屏留白与窄屏返回路径。统计值另从原单重算，切换期间后核对应该变化和保持不变的量。对比时分别记录直接打开和触发后出现的组件，列表的每一行、同一卡片的每个状态都不重复计数。

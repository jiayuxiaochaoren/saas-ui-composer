# 业务判断、视觉主次与多稿试排

本页保留 v1.8.7 的协议用于旧记录回放。新任务以[当前流程](workflow188.md)为准。


先按[独立设计](independent.md)冻结角色、对象、范围、权限与业务反馈。选一个足以暴露差异的任务，例如“找出应先跟进的合同，并说清金额与期限”。提出替代结构之前，先回答以下问题。

- 首屏应得出哪个判断，需要同时看见哪些字段，如何区分异常和普通对象？
- 哪个操作会高频重复，哪些证据可二次展开，怎样回到原位置？
- 当前容器适合怎样组织对象和比较轴？同一数据量在窄栏、宽屏、长值、空值、同刻多条时会出现哪些歧义？

## 首轮输出

对未覆盖或需拼装的位置读取 `design.library.contentPlan[].design`。整件试接失败后，用 `library.designAlternative(slot,{goal,system,permission,reason,decision})` 生成同样的试排记录，保留失败依据。

| 返回字段 | 如何使用 |
| --- | --- |
| `decision.task`、`reasons` | 查任务和依据。展示标题不参与推断。页面目标过宽或包含多个不相干的动作时，分位置给出目标 |
| `subject`、`primary`、`secondary`、`defer` | 这些字段位于 decision 下。subject 用于辨认对象，primary 决定视觉重点。defer 允许弱化或另层展示，仍须验证完整可达。对象键和动作不能丢失 |
| `decision.profile`、`constraints` | 检查授权样本统计、实际容器宽度、紧凑程度。使用样本评估拥挤，不据此假定业务总量、空档或容量 |
| `decision.parts` | 仅列可继续试接的局部候选。每一项仍需按原始能力和状态验证 |
| `drafts` | 每稿记录 key、组织理由、业务轴和宽窄屏变化。kind 为 project 的稿需要在项目技术栈实现。starter 可用 [independentView](../components/independent.mjs) 试排 |
| `structure`、`alternatives` | 只列七种起点范围内的预选与备选。即使首项能显示数据，也未完成视觉评审 |
| `decision.needsBespoke`、`concerns` | 存在专用关系时先核实轴、方向、边界和可用数据。缺失必要字段时记录缺口，不能用普通表格证明覆盖 |

## 仅给目标和源字段的需求

在声明了来源字段和稳定对象键，且未另列专用投影时，发现流程会结合可见字段和目标查找空间关系、资源占用、区间冲突或依赖链。若出现 `need-spatial` 等推断位置，先查看 warnings、decision 和项目稿中的 axes。已推荐的列表仍负责记录核对，不足以表示位置、边界和相交关系。decision.parts 可引用同键的原表，不应重复算复用。

检查坐标原点、尺寸单位、容器尺寸、边缘余量、旋转基准和边界定义。缺少某个轴时保留警告，不从样本数值推算本应明确的范围。自动识别覆盖常见角色和有限的几何字段命名，不能验证自定义坐标系统。与简报逐项核对，遇到非标准角色、多个并行任务或明确指定的视图时使用 `evidence.needs` 精确登记可见角色与授权动作。

## 任务冲突与项目约束

以下配置可选。先读未经干预的首轮，再用有业务依据的覆盖做对照。按位置传入 `evidence.slots[slotKey].decision`，沿用同位置原事件和授权声明。只用公共角色和不含业务值的描述。

```js
const slot = brief.evidence.slots["display-contracts"]
slot.decision = {
  goal: "按客户核对未收余额和到期日，打开合同查看依据",
  task: "compare",
  primary: ["balance", "time"],
  secondary: ["record", "title", "stage"],
  defer: ["amount", "metric"],
  constraints: {width: 860, density: "compact"},
  concepts: [{
    key: "customer-due", label: "客户到期分组",
    axes: ["title", "time", "balance"],
    why: "同一客户多张合同有不同到期日，需要逐笔追查",
    desktop: "按客户分组，同行对齐到期日与未收金额，右侧查看原合同",
    mobile: "组内按日期逐笔列出，详情返回时保留筛选、焦点和滚动位置"
  }]
}
```

- `task` 可取 compare、triage、schedule、distribution、trace、identify、inspect、occupancy、conflict、dependency、spatial。明确任务优先，其次为明确声明的 calendar、agenda、timeline 视图或任务，再看业务目标、字段关系及样本特征。语义推断是启发式建议，复核不确定的主次。专用概念不受这些通用任务名或七种起点限制。
- 有同范围授权样本时，自动从 `evidence.rows` 估计记录数、已知时段数、同刻最高条数、日期跨度和长值角色。多个位置共用不同范围时按位置另给 `profile:{count,groups,maxGroup,spanDays,long}`，前四项为非负整数，long 为可见角色数组。日期字段缺少真实日粒度时不生成周历。
- 资源占用需核对端点定义与完整的可用时段。冲突按冲突主体判重，不能把显示分组直接当作主体。地图、库位图需要可验证的位置。依赖图要求实际方向和可追查的节点关系。业务定义不完整时，停在问题清单和带原键的基础读数。
- 只读且唯一的 open 默认绑定到可见记录键。若该键不适合作为操作入口，给 independentView 传 `inlineOpen:false`，保留独立按钮。原权限、回调和执行时的核权规则依旧生效。

## 如何做出最终选择

留存未经改动的首轮计划和原页，再选有意义的不同组织方式，必要时自行提出全新的结构。主工作区用相同数据实际试排三种组织，只有两种可行时按[截图盲评](visual187.md)说明理由。参考[设计模式](design-modes.md)选取可复查的成熟控件，明确要迁移的设计规律。若某个方案用卡片代替行，检查比较轴、行动位置和阅读次序有何实质变化。

`decision.stage` 只表示 trial。将各稿实际渲染到宿主页面，保留同宽、同主题的截图和操作证据，完成[定制检查](custom-review.md)与独立读图，再决定采用、重排或返回首轮。若数据允许，做两次反向验证。改标题时任务和主次应保持。改首要判断时即使主体仍为台账，也要解释哪些字段、操作或空间关系随任务改变。不能仅看预选顺序、首屏条数或样式一致性就认定设计达标。

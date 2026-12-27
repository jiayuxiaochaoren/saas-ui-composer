# 先核对业务动作，再选显示方式

## 从 99 个原件中找出可迁移的能力

1. 先确认谁拥有数据、谁能查看、谁可提交、失败由谁处理。分开登记查询、查看、编辑、复核和真实回执。一个可以显示阶段的卡片，不能代办阶段变更。
2. 运行 `node scripts/library.js portability` 查看全量审计，末尾可加组件 ID。每项都列出数据形态、动作、必要信息、历史场景假设、旧入口边界、可迁移用途和源码。baseline 指 v1.8.4 的入口状况。核对新版实际能力要看 `library.inspect(id)` 的 presentations、下列接口和实际试接结果。
3. 给完整业务任务保留所有必要角色。独立的只读区域用 `evidence.presentations`，或者在 `evidence.relations` 指明 fields 与 `operation:"display"`。识别依据是可见的字段关系、计量条件和事件。不要通过隐去关键字段换取更多候选。按需提供独立事件、周期、精度、单位、口径、枚举和授权。部分展示和完整任务分开计数。
4. 先对完整方案试接。先查首次真实输入、选型、挂载后的可见数据、交互和回传的业务键。每个新增通用入口至少用两种来源验证，包含一种与样例行业不同、字段名不同的来源。对照母版时保留相同主题和可用宽度。核对排版、主要视觉构成、数值单位、选中与禁用状态。切换和点击后核对业务键。记录被排除的方案和原因。缺少完整原件时保留业务内容与操作，按同一排版和主题实现并单列定制，不能计入原件复用。

## 从真实来源投影

下面是两列站点与一项货物的流向关系。调用方给出角色含义，原始字段名只在接入时使用。选型可给出线路和流向两种原件。真正采用哪个由同样本试接决定。

```js
const lib = require("./scripts/library.js");
const request = {
  operation:"display", events:["onOpen"],
  bindings:{record:"调拨编号",title:"名称",origin:"调出地",destination:"调入地"}
};
const plans = lib.match(request).plans.filter(p => p.portable);
lib.addTo(plans.map(p => p.component), "./transfer-kit");
```

```js
import {mount, bindSource} from "./transfer-kit/index.mjs";
function trial(host, plan, authorizedRows, openByKey) {
  const props = bindSource(plan, authorizedRows,
    {record:"ticketNo",title:"material",origin:"dispatch",destination:"arrival"},
    {label:"调拨方向",open:openByKey});
  return mount(plan.component,host,{...props,placement:"inline"});
}
```

`bindSource` 仅选取本方案必需的列，不执行转换公式。已按角色提供的行可直接用 `bindContent`。必须先由业务系统核权和脱敏。两者都接受 hiddenFields、disabled、busy 和只读 open。数字键 0 有效。未授权、重复键、缺列、单位矛盾、越权动作或缺失定位入口须在选型或接入时拦截。空集、缺报和无权限分别展示，不能改用演示数据。

## 24 类展示关系

| 业务关系 | 角色与约束 | 入口 |
|---|---|---|
| 读数、量程、异常、时间序列、互斥分组、原图 | 单值先核定，异常要有布尔判定，量程同单位。序列需有时间粒度和数值类型，需汇总时确认可加性 | [基础接口](portable-visuals.md) |
| 事件、阶段记录、月历、分布、双期对照 | event/time/title，或 record/title/stage/metric 加阶段顺序。月历从月初连续，分布须互斥，双期须提供完整范围和截止日 | [数据与图表](displays185.md) |
| 步骤、区间、依赖、流向、分项完成度、分时用量、资源容量、分区、队列 | 顺序和状态由宿主给出。日期区间独立核对，不推断工时。依赖不得指向隐藏行。用量须有同单位上限 | [流程和资源](domain185.md) |
| 回执、文书、复核预览、异常查证 | record/title/stage/state 加 input 或 output、body、subject 与 body，或带 outcome 的 output。未知结果只允许查证 | [原件动作与只读分支](domain185.md) |

### 需要交互时

- [日期与选择器](choice185.md)支持非连续日期、可变时段、跨午夜刻度、多层包含关系。空数组必须保留空态。快捷键的占用清单、全局注册和预约占用复核由宿主负责。
- [尺寸、用量、逐日图](displays185.md)按明确单位和范围接入。pk-money 以分为单位，传 taxRate 才计算税额。pk-rating 的 levels 必须是五项。tk-focus 可传 label、onLabel、offLabel。tk-vote 的 label、unit、max、base、value 由业务给出。fk-rename 接收 items，每项含唯一 id 和 label，回传 id、index、value。fk-archive 的 recordId 随变更返回。
- [区域开关和额度分配](labs185.md)分别用 zone-switch 和 allocate-budget。data.kind 取 zones 或 allocation。需要提交时声明 write、authorized、receipt 和 save，按收到的回执展示状态。
- res-transfer 的 reassign 使用 record、sourceResource、resource、available、version。导出后传 `content:{label,version,authorized:true,record,source:{id,label},rows:[{id,label,available:true,authorized:true}]}`。仅显示可分配且有权限的目标。核对后确认触发 `request`，含版本、对象、来源、目标，不依赖楼栋或床号。
- weft-impact 的 review-changes 使用 record、before、after、version。传 `content:{label,version,authorized:true,rows:[{id,label,before,after}]}` 核对宿主已算好的变更。需要计算工作日、依赖和负载时仍用[原排期接口](original-domain.md)。两种复核均要求显式写权限和 request 回执，业务系统重新核对版本与冲突，返回后重新挂载。
- ops-map 的 data.station 和 data.peers 每项提供稳定键、名称、经纬度。没有运输量时只标站点关系。只读允许选点和打开，不能产生写入。
- 保留[原有业务流程](workflows.md)的完整提交、原始校验与授权。未配置真实提交时只验证本地请求，不报告业务已完成。

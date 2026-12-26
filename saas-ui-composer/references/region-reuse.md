# 按区域选型与核对实际复用

先列出一个角色在当前入口能看什么、能操作什么。分别记录查询范围、主要判断、来源记录、单条详情和操作回执。切换入口时重新检查这些区域。仅改一个控件时沿用简报的 `component`。

## 从数据关系查找原件

在技能目录执行以下命令。最后两个命令的文件路径换成本页简报与实测记录。

```sh
node scripts/library.js capabilities
node scripts/library.js capabilities hourly
node scripts/library.js inspect card-integrated
node scripts/library.js plan --brief brief.json
node scripts/library.js audit --brief brief.json --actual actual.json
```

- 索引中 `capability` 标识一种能力。`relation` 说明数据关系及口径限制，`layout` 表示承载位置，`fields` 是原件使用的数据字段，`interaction` 说明操作和反馈。`requires` 列出简报中的字段组合，满足其中一组即可。空数组表示未预设简报字段限制，仍需按 `relation` 和 `guide` 核对实际输入。
- `usage: reference` 只供体验。按 `inspect` 的 `guide` 查阅[查询、表格与详情](../components/control-props.md)、[趋势与排行](../components/plot-props.md)和[其他原件](../components/README.md)。检查时间粒度、负值、分母、稳定键和权限后再导入。
- `design.library.regions` 保留每个位置的 `key`、`bindings`、`reason` 和选择结果。`planned` 是候选，`adapt` 提示核对权限、映射或布局，`missing` 说明暂无可直接采用的原件。`items` 按 ID 合并导入，同一原件可以出现在多个区域，各处绑定以 `regions` 为准。`design.reuse.items` 供对照原案例的操作和退路。

## 跨业务复用

| 区域需要 | 可选原件 | 移植前核对 |
| --- | --- | --- |
| 按预设期间查看订单、运单或赔付 | `ui-segment` | 只有允许自行选定起止日时才选 `ck-period`。切换后重查同范围明细。 |
| 按日比较销售额、签收率 | `ui-trend` | 逐日传非负观测，缺测传空值，缺同口径上期则关闭对照。仅三组逐日金额且周期为 14 或 60 天时考虑 `chart-quality`。 |
| 看渠道贡献或业务组排名 | `ui-donut`、`ui-ranking` | 占比需要互斥分组与非负可加总值。签收率按各组分子分母重算，排行传 `showShare: false`，单指标传 `showSort: false`。按项目替换格式、标签和跳转。 |
| 逐时定位单据、到访或出入库数量 | `card-integrated` | 同一时区的连续小时桶，最多 24 个。仅有数量时不能用依赖平均等待分钟数的 `dc-wait`。逐时汇总与逐条点选分别验收。 |
| 核对同币种金额 | `card-texture`、`live-income`、`dc-money` | 分别用于可遮盖的总额、单对象至多 31 天的日金额和可按组查询的明细入口。禁止跨币种直接合计。 |
| 查询后打开单条对象再返回 | `ui-search`、`ui-select`、`ui-filters`、`ui-table`、`ui-status`、`ui-detail` | 同一筛选条可包含搜索和单选，分别登记位置。按行键打开详情，限制写动作并恢复查询焦点。长清单有可信总数再接 `list-pagination`，短摘要不加分页。 |
| 核对进度和回执 | `ui-progress`、`ui-feedback` | 进度需要同范围分子分母或明确的完成状态和去重规则。操作反馈必须来自实际结果。 |

布局已确定且自动推导无法表达时，可在[简报](brief.md)中提供完整的 `regions`，替换自动区域。每项用唯一 `key` 和索引中的 `capability`，`fields` 填简报角色键，可选 `layout`、`reason`。例如按小时查入库单再查原始记录。

```json
{
  "role": "仓库主管",
  "entity": "入库记录",
  "intent": "lookup",
  "goal": "选择到货小时，查看该时段的入库单",
  "fields": {"record": "入库单号", "time": "入库时间"},
  "regions": [
    {"key": "arrival", "capability": "hourly", "layout": "chart", "fields": ["time", "record"]},
    {"key": "receipts", "capability": "table", "fields": ["record", "time"]}
  ]
}
```

## 从真实渲染验收

1. 在实际挂载容器标记 `data-region="arrival"`，让原件自行输出 `data-orbit-item`。原生渲染函数也可以传 `region`。嵌套组件如需单独核对，应有独立的区域键。避免给项目自绘组件贴上原件 ID。
2. 浏览器测试可从 `scripts/library.js` 导入 `observe` 和 `audit`，或在离线编排器使用 `OrbitLibrary`。对同一入口分别在初始、筛选、打开详情和显示回执时调用 `await page.evaluate(observe)`。合并本页各次数组并传给 `audit(plan.design.library, observations)`。另一个入口、版本或测试宽度单独记录。采集包含开放的 Shadow DOM，剔除隐藏、无尺寸及空反馈节点。未标明位置时回退至最近的 `data-widget` 或原件 ID。重复行、同区域同 ID 的多次观察只计一次。
3. 命令行接受实测数组或 `{"observations":[...]}`。上例两处都挂载后，`actual.json` 的记录形式如下。不要从计划、导入路径或 `orbit-ui.json` 反推实测值。

```json
[
  {"region":"arrival", "id":"card-integrated"},
  {"region":"receipts", "id":"ui-table"}
]
```

4. 查看 `counts`、`issues` 和逐区结果。区域与原件 ID 同时匹配才是 `reused`。漏测或未挂载记为 `omitted`。错件、权限或字段不符记为 `adapt`。没有可用原件记为 `missing`。额外区域和同位置冲突列入 `unexpected`。仍有问题时命令输出报告并返回非零状态。
5. 保留项目实现时追加有依据的记录，如 `{"region":"matrix","status":"project","reason":"逐格打开单笔订单，现有等待点阵仅能选时段。" }`。这类位置单列，不能计入原件复用。已有原件仍需要适配时用 `status: "adapt"` 并填写原因。无使用数量配额。

区域匹配只证明观测到对应原件。再按[复用步骤](component-reuse.md)验证样式、字段、真实操作与返回，检查键盘、窄屏、空结果、权限变化和失败恢复。无脚本时按同样字段逐区登记，说明哪些位置尚未实测。

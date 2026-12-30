# 挂载原件的外观适配

先用 `theme`、`mode`、`tokens` 匹配已有色板。原件与宿主的字号、间距或尺寸不合时，按需要给 [mount 或 embedBusiness](README.md) 传 `appearance`。仅设置有差异的项，数字单位为 px。宿主负责加载字体。

## 已有面板中的趋势和排行

`ui-trend` 和 `ui-ranking` 传 `placement: "inline"` 即可由宿主提供外框、背景和外层留白，无需传 `appearance`。区域已有同义标题时加 `showTitle: false`。独立卡片保留默认 `placement: "standalone"`。序列配色、当前日期和排行分母见[图表接口](plot-props.md)。

```js
const trend = mount("ui-trend", host, {
  days, metrics, mode: "dark", placement: "inline", showTitle: false,
  tokens: { ink: "#f4f4fa", muted: "#a1a2b1", accent: "#a296ff", "chart-2": "#56caba" },
  appearance: {
    fontFamily: 'Manrope, "PingFang SC", sans-serif',
    valueSize: 26, spacing: 8, radius: 9, controlHeight: 34, plotHeight: 172
  }
})
```

## 同排日期与筛选

`ck-period` 用 `mount` 接入。`density: "compact"` 默认只显示一个日期范围按钮，高 38px。打开原日历后，点快捷项立即应用，手选起止日后点「应用」提交。取消或按 Esc 保留旧值。快捷项以 `max` 为截止日，超出可选范围时禁用，传 `presets: []` 可省略。只有固定期间时用 `ui-segment`。

```js
const toolbar = {
  placement: "inline",
  tokens: { control: "#f5f7fe", ink: "#1a2449", line: "#c5c6de" },
  appearance: { controlHeight: 36, valueSize: 14, spacing: 9, radius: 6 }
}
const dates = mount("ck-period", dateHost, {
  ...toolbar, density: "compact", label: "日期范围",
  min: "2028-01-01", max: "2028-02-29",
  value: ["2028-02-23", "2028-02-29"], presets: [7, 14, 30],
  onEvent(type, { value, days }) {
    if (type === "change") refreshRows({ range: value, days, page: 1 })
  }
})
mount("ui-search", searchHost, { ...toolbar, label: "记录编号" })
```

`value` 含首尾日期，`days` 为天数。更新其他参数时一并传回已应用的 `value`。用 `density: "normal"` 恢复带天数、时间带和外置快捷项的完整视图。跨年时两端带年份，窄栏允许触发键换行，需按最长范围预留宽度。

## 外观参数

| 参数 | 范围 | 作用 |
| --- | --- | --- |
| `fontFamily` | 逗号分隔的字体名，最长 200 字符 | 业务原件、日期范围和分页，包括内部按钮与输入控件 |
| `valueSize` | 12–40 | 趋势指标主值。排行主值、筛选控件、日期触发键、表格数据与分页读数最大 18 |
| `spacing` | 4–20 | 趋势指标间距与内边距、排行行内上下留白与列距、筛选组间距、日期触发键左右内距、表格单元格内距、分页栏间距与内距 |
| `radius` | 0–20 | 趋势和排行面板、趋势指标、分段按钮与轨道、筛选控件、日期触发键、表头外角和分页控件 |
| `controlHeight` | 32–52 | 日期触发键、筛选和分段按钮的最小高度，普通表格行高和分页控件高度。内容较高时允许增长 |
| `plotHeight` | 132–480 | 趋势绘图区高度，坐标、数据点与图形一起缩放 |

筛选控件包括 `ui-search`、`ui-select` 单选和 `ui-filters` 中的查询、单选、移除与重置入口。保留选择弹层、日期格、移动端记录和分页的独立布局。按实际净宽检查折行、焦点与选中状态。

`update({appearance: {...}})` 整体替换外观参数，`update({appearance: null})` 恢复默认尺寸，保留 `placement` 和 `density`。未知键、非法尺寸和样式片段会被拒绝。不要向 Shadow DOM 追加样式表。用 [原件检查](../scripts/original-probe.js) 验收实际样式与交互。

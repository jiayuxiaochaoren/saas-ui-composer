# 输入、操作与反馈

从 `controls.mjs` 按需导入，先加载同目录的 `core.css` 和 `controls.css`。已加载整库 `style.css` 的页面无需重复引入。每个实例独占一个宿主元素。页面提供已授权数据、业务截止日和真实保存回调，组件只处理交互。示例数据仅供 Orbit 预览。

| 任务 | 导出函数 | 字段和交互 |
| --- | --- | --- |
| 一次变更整页统计范围 | `period` | `label, value:[start,end], min?, max?, presets?`。日期为 `YYYY-MM-DD`，首尾都计入。传入业务截止日 `max` 才显示最近 N 天，默认 7、14、30，超过可查范围的选项自动隐藏。传 `[]` 仅手选。应用或点预设后发出一次 `change {value,days}`，Esc 或取消保留原期间。 |
| 在多个渠道、标签中筛选 | `multiSelect` | `label, options, value:id[], max?, placeholder?`。输入只筛候选，回车选择唯一匹配，方向下键进入选项，Esc 返回搜索。`change {value,id,selected}`。 |
| 切换互斥视图或统计粒度 | `segments` | `label, options, value:id`。方向键或 Home、End 切换。用于同一区域的单选，跨页导航沿用项目路由。 |
| 查找记录 | `search` | `label, value?, placeholder?`。中文输入完成后触发 `change`，回车另发 `submit {value}`。只选一种事件发起查询，Esc 或清除按钮重置。 |
| 调整限额、席位 | `stepper` | `label, value, min?, max?, step?, unit?`。直接输入、点击、长按或键盘调整。长按会连续发出变更，先更新本地小计，业务确认后再写入。 |
| 双端价格或时长筛选 | `range` | `label, value:[low,high], min, max, step?, unit?, bins?`。`bins` 为覆盖整个范围的等宽分组计数，缺失时隐藏直方图。拖动预览，松开确认。Esc 撤销拖动。方向键微调，Page Up、Page Down 移动十步。 |
| 录入两位小数的报价或回款 | `money` | `label, value, min?, max?, symbol?`。值和上下限均为整数分，最小值默认 0，空值 `null`。有效的千分位可粘贴，失焦或回车提交，非法金额保留草稿并报错。Esc 恢复原金额。 |
| 保存开关设置 | `toggle`（标识 `switch`） | `label, description?, value:boolean, save?, errorLabel?`。可选 `save({value,signal})`，等待期间锁定当前项。成功发出 `change`，失败回滚并发出 `error {value}`。 |
| 提交或复核操作 | `action` | `label, tone?, confirm?, pending?, run?, errorLabel?`。`tone` 取 `primary`、`secondary`、`danger`。传入 `confirm` 文案会展开二次确认，Esc 取消。确认后发出 `action`，可选 `run({signal})` 自动防重并发出 `success` 或 `error`。 |
| 展示业务状态 | `status` | `label, tone?`。提供明确状态文字，图形与色彩辅助区分。 |
| 批量处理进度 | `progress` | `label, value, max?, steps?, pendingLabel?, tone?`。默认总量 100，`steps` 选择 1 至 64 段。总量未知时传 `max:null`，省去百分比并显示阶段说明。 |

`options` 为完整候选数组，每项 `{id,label,disabled?}`。使用唯一非空字符串或数字键，空白或重复键自动忽略。选择状态只覆盖本次传入的有效候选。异步分页的候选需要由页面补齐已选对象。数值步进和双端区间都从 `min` 按正步长量化，默认 0 至 100，步长 1。状态与进度的 `tone` 支持 `neutral`、`accent`、`success`、`warning`、`danger`。

值变更通过 `onEvent("change", {value})` 或宿主的 `orbit:change` 监听，任选其一。回填外部状态用 `update(patch)`，不会再次派发变更。每次重绘重置编辑草稿并中止旧请求。避免在当前输入框每次变化时原样回填。只查看时传 `readOnly:true`，完全停用传 `disabled:true`。

## 让筛选和保存复用页面已有数据

```js
import {period, toggle} from "./controls.mjs";

export function mountReport(hosts, query, settings, refresh, saveSetting) {
  const dates = period(hosts.dates, {
    label:"统计期间", min:query.firstDay, max:query.lastDay, value:query.dates,
    onEvent(type, {value}) {
      if (type === "change") refresh({...query, dates:value, page:1});
    }
  });
  const alert = toggle(hosts.alert, {
    label:"报表更新通知", value:settings.enabled,
    readOnly:!settings.canEdit,
    save:({value,signal}) => saveSetting({enabled:value}, {signal})
  });
  return () => { dates.destroy(); alert.destroy(); };
}
```

`save` 和 `run` 必须在业务失败时抛出错误或返回拒绝的 Promise，包括请求已返回但业务被拒绝的情况。将 `signal` 传给请求，组件重绘或销毁时停止等待。服务端仍需检查权限与重复提交。使用回调执行写入时，事件监听只同步显示状态，避免二次写入。

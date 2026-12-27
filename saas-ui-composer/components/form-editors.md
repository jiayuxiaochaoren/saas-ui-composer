# 业务表单控件 · v1.8.3

单据优先用 `embedBusiness`。表单拥有字段、提交和校验。筛选工具栏或独立字段可用 `mount`，其 Shadow DOM 中的字段不参加外层原生表单。先导出 `ui-field ui-select ui-matrix ui-filters`，无需引入额外依赖。传 `enhanced:true` 启用主题化弹层，保留具名原生字段。缺少 Popover 支持时回退到本地控件。

```js
import {embedBusiness, bindBusinessForm} from "./index.mjs";
const parts = [];
function field(target, id, props) {
  parts.push(embedBusiness(id, form.querySelector(target), {enhanced:true, tokens, ...props}));
}
field(".item", "ui-select", {
  name:"sku", label:"选择款色", showLabel:true, searchable:true, required:true,
  choices:items.map(p=>({value:p.id, label:p.name, description:p.id+" · "+p.color,
    pictureHTML:()=>trustedThumbnail(p)})),
});
field(".due", "ui-field", {name:"due", type:"date", label:"交付日期", min:today,
  value:due, required:true});
field(".cost", "ui-field", {name:"fee", type:"money", label:"加工费", unit:"元 / 件",
  value:95, step:0.01, min:0, required:true});
field(".sizes", "ui-matrix", {editable:true, label:"分码数量", minTotal:1,
  dimensions:sizes.map(key=>({key,label:key,value:0}))});
const bound = bindBusinessForm(form,{layout:"grid", onInput:preview, onSubmit:save, onError:showError});
function dispose(){ bound.destroy(); parts.forEach(p=>p.destroy()) }
```

- `layout:"grid"` 在表单直接子元素上建立自适应等宽列。设置 `--orbit-form-min` 控制最小列宽，默认 252px。矩阵、提示和汇总的宿主加 `data-form-full` 占满整行。已有栅格时省略 layout。避免重复展示标签。
- `ui-select` 支持普通、可搜索、图文以及 `multiple:true` 多选。多选传数组，按 `FormData.getAll(name)` 读取。只将可信模板作为 pictureHTML，名称和描述交给原件转义。筛选工具栏可用 `ui-filters` 顶层 enhanced，搜索选项配置传给 `select`。
- `ui-field` 的 date、time、datetime-local 支持单值。date-range 用于同一表单内起止日期，传不同的 name、endName 和 value、endValue，可用 endLabel。传 ISO 日期和业务时区下的 min/max，保持原生 step、required 和约束。下拉键或 Alt+↓ 打开，箭头键切日，PageUp/PageDown 跨月，Esc 收起回焦。窄屏需要实测可见高度。
- money、quantity 用原生数值输入，支持 prefix、unit、min、max、step。输入立即发 input 供合计试算，确认变更发 change。仅在业务接口明确要求整数分时使用 `submitUnit:"cents"` 和 `bindBusinessForm` 的 onSubmit，转换只发生在提交副本。
- 已有提交入口时保留原业务监听，避免同时绑定两次 onSubmit。外部直接更改值后派发 input/change 或执行 bound.refresh()。原生 reset 恢复初始值并关闭弹层。禁用、空值、越界、月末、联动和焦点回归需逐项验证。

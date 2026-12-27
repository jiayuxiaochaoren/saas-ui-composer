# 跨业务详情、外部表单和宽屏集合

把一个对象的身份、字段、分项、可用操作、来源和事件分别传入。设备、费用单和商品只需各自提供映射。宿主负责权限、真实数据、金额单位、提交和路由。组件负责渲染、布局和浏览器交互。跨对象切换、主从、连续处理或需要返回栈时，先看 [完整流程](workflows.md)。共用表单接口见 [原生表单与可组合业务组件](portable-business.md)。

## 一个详情内嵌多个原件

已有对话框外壳负责标题、焦点和关闭时，设置 `embedded:true, hideHeading:true`。独立详情保留自身标题。下例中的授权清单、对象键和数值都来自宿主。请按实际需要导出 `ui-detail`、`ui-status`、`ui-matrix`、`ui-actions`。

```js
import {embedBusiness} from "./kit/index.mjs"

function inspect(host, record, can, open, request) {
  return embedBusiness("ui-detail", host, {
    embedded:true, hideHeading:true, region:"detail", value:record.key,
    item:{
      name:record.title, description:record.reference, status:record.status,
      ...(can("open", record.key) ? {action:"open",value:record.key} : {})
    },
    fields:record.fields,
    matrices:record.groups.map(group=>({
      region:group.key, label:group.label,
      dimensions:group.entries.map(({key,label,value})=>({name:key,label,value}))
    })),
    actionsRegion:"actions",
    actions:record.actions.map(a=>({
      action:a.key, label:a.label, primary:a.primary,
      authorized:can(a.key, record.key)===true
    })),
    relatedRegion:"related", relatedLabel:"来源", relatedEmpty:"暂无可见来源",
    related:record.sources.map(source=>({
      value:source.key, label:source.title, description:source.summary,
      status:source.status, authorized:can("open", source.key)===true
    })),
    historyLabel:"处理记录", history:record.events.map(e=>({time:e.time,label:e.summary})),
    onEvent(type, {action,value}) {
      if (type==="navigate" && can("open",value)) open(value)
      if (type==="request" && can(action,value)) request(action,value)
    }
  })
}
```

- `fields` 可传 `[名称, 值]` 或 `{label,value,authorized,visible}`。值为零照常显示。状态用 `{label,stage}`。图像仅由可信的 `item.pictureHTML()` 生成。普通文本传原值，由组件转义。
- `matrices` 按组展示只读分项。每组独立定义名称、单位、值和可见性。保留旧 `matrix` 用法，勿把同一组重复传入。编辑和合计校验用 `ui-document` 或独立 `ui-matrix`。
- `visible:false` 或 `authorized:false` 在渲染前排除对应项。未传权限的兼容输入视为已由宿主筛选。宿主只向浏览器提供当前用户可访问的记录，并在执行操作前复核。只读状态保留明确的导航，移除写操作。稳定键按字符串传递，避免跨实体同名。
- `history` 适合只读时间和说明。若需逐事件跳转、排序或追溯，使用有独立事件键的 `ui-trace`。操作组可选 `description` 和 `status` 展示来源摘要。无可见来源时只在提供 `relatedEmpty` 的情况下显示空态。
- 选择 `onEvent` 或宿主 `data-act` 委托中的一条路径。前者由上例处理，后者给相应动作、关联项或对象传 `act`，保留宿主命令。避免重复执行。

## 原生提交、取消与草稿

表单和底栏放在同一文档中。外部底栏通过 `embedBusiness` 接入，`form` 传唯一的表单 ID。用原生 `type:"submit"` 触发校验和提交，普通取消动作走草稿关闭流程。不要另加模拟点击或把外部提交按钮放进隔离的 Shadow DOM。使用 [业务弹窗模块](business-dialog.mjs) 时单独引入该文件。

```js
import {embedBusiness, bindBusinessForm} from "./kit/index.mjs"
import {openBusinessDialog, requestDialogClose} from "./business-dialog.mjs"

function edit(dialog, persist, onError) {
  let actions, binding
  const opened=openBusinessDialog(dialog,{
    title:"编辑资料", kind:"edit", guardDraft:true,
    html:'<form id="editing"><label>名称<input required name="title"></label></form>',
    footerHTML:'<div data-footer></div>',
    onDispose(){binding?.destroy(); actions?.destroy()}
  })
  if (!opened) return
  const form=dialog.querySelector("form")
  actions=embedBusiness("ui-actions",dialog.querySelector("[data-footer]"),{
    region:"submit", form:form.id,
    actions:[
      {action:"cancel",label:"取消",readOnly:true},
      {action:"save",type:"submit",label:"保存",primary:true}
    ],
    onEvent(type,{action}){
      if(type==="navigate" && action==="cancel") requestDialogClose(dialog)
    }
  })
  binding=bindBusinessForm(form,{
    async onSubmit(data,{signal}) {
      const ok=await persist(data,signal)
      if(!ok || signal.aborted) return false
      dialog.close()
      return true
    },
    onError
  })
}
```

- 上例直接绑定原生表单。传 `name` 的提交按钮会附加实际提交者的值。取消和不可用按钮不会加入数据。底栏不替代权限校验，禁止写入时不要接入写服务。显式设为 `busy` 时宿主也需拒绝写入。
- `bindBusinessForm` 防重复提交，异步等待期间锁定同一表单关联的动作并保留原禁用状态。失败时返回 `false` 或抛出错误，保留草稿和重试入口。成功后再关闭。若宿主已有提交处理器，只绑定一次。
- 完整单据通过 `adapter:{form,externalActions:true}` 接入外部表单时，使用一个无 `name` 的提交按钮。流程负责校验、收集和忙碌状态。避免再次绑定 `bindBusinessForm`。在弹窗中把流程的 `change` 事件转给外部表单以启用草稿保护。
- `onDispose` 在原窗口直接切换对象或最后关闭时释放实例。要保留未提交值，取消、右上角关闭和 Esc 均经 `requestDialogClose`。忙碌期间禁止关闭和替换。其他固定底栏也需给原生挂载宿主明确的可用宽度，避免弹性布局因尺寸隔离塌缩。

## 宽屏和小屏

- 主图占主要位置、有较长描述、规格和状态时，给 `ui-table` 传 `view:"gallery",galleryLayout:"balanced"`。按可见项数和容器实际宽度调整列数，优先避免一张卡片独占末行。普通 `img` 等比完整显示。单个带行内背景的 `span` 沿用原图块定位和背景缩放，默认方形，非方形可定义 `--gallery-ratio:3 / 4`。用 `mount` 或 `embedBusiness` 才能监听容器宽度。裸 HTML 保留 CSS 自动换行。
- 过滤栏和连续办理工作区共用外框时，给 `ui-work-queue` 传 `queueWidth:"host",placement:"inline"`。队列和详情对齐外框净宽。小于等于 720 像素的容器切换为单列。默认布局仍保持原有宽度上限。
- 在窄、中、宽的真实宿主中检查图块定位、状态换行、同排分项起点、队列左右边和底栏文字。校验失败、忙碌、回车、取消和返回都要验证。挂载的详情、分项与操作分开记录，历史描述和任意宿主 HTML 不计为独立完整业务流程。

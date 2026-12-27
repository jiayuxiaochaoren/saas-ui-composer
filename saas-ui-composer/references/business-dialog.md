# 业务弹框

先识别用户需要阅读、确认、输入或比较什么，选取最小够用的容器。需要多次跨页查阅、长时间编辑或分享链接的任务优先用独立页面。各档宽度是桌面起点，窄屏自动保留两侧各 12px 安全距离。

| 任务 | kind | 默认宽度 | 内容与交互 |
| --- | --- | ---: | --- |
| 确认 | confirm | 416px | 明确对象与后果，首次聚焦可撤回的选项。删除和重置用明确动词。 |
| 快速编辑 | quick | 528px | 少量相关字段单列，第一项可编辑字段获得焦点，校验就近提示。 |
| 全局搜索 | search | 776px | 搜索与范围切换在上，分组结果独立滚动，宽屏可带预览，窄屏直接进入详情。 |
| 详情 | detail | 784px | 对象标识、状态、属性、关联记录分组。双列键值在窄屏收为单列。 |
| 复杂编辑 | edit | 896px | 关联字段分列，尺码矩阵、金额预览整行展示，底部持续提供提交与取消。 |
| 批量处理 | batch | 1120px | 展示选中数、可处理数、失败原因与重试。窄屏分步操作，宽表仅局部横滚。 |

## 接入

将 [business-dialog.mjs](../components/business-dialog.mjs) 复制到业务工程，保留一个已挂载的原生 `<dialog id="editor"></dialog>`。容器提供标题、关闭、滚动、焦点和可选草稿保护。表单、校验、提交和权限由业务负责。表格、搜索、分段选择等子区域另行从组件库挂载，清单区分容器、子组件和自定义内容。

```js
import { openBusinessDialog, requestDialogClose } from "./business-dialog.mjs"

function editName(save) {
  const host = document.querySelector("#editor")
  const opened = openBusinessDialog(host, {
    kind: "quick",
    title: "修改款名",
    html: '<form id="rename"><label>款名<input name="name" required></label></form>',
    footerHTML: '<button type="button" data-cancel>取消</button><button form="rename">保存</button>',
    errorId: "rename-error",
    initialFocus: '[name="name"]'
  })
  if (!opened) return
  host.querySelector("[data-cancel]").onclick = () => requestDialogClose(host)
  host.querySelector("form").onsubmit = async event => {
    event.preventDefault()
    const form = event.currentTarget
    try {
      await save(new FormData(form))
      if (form.isConnected) host.close()
    } catch {
      if (form.isConnected) host.querySelector("#rename-error").textContent = "保存失败，请重试"
    }
  }
}
```

- `title` 按纯文本插入。`html`、`footerHTML` 只传可信模板，用户输入用 DOM 属性设置或按上下文转义。`onClose` 适合销毁本次挂载的组件。异步保存期间防重复提交。
- 原生模态限制焦点范围并在关闭时回到之前聚焦的对象。编辑默认监听 `input` 与 `change`。自定义控件若不冒泡，需在值变化时派发事件。批量编辑显式开启 `guardDraft: true`，即时生效的设置关闭保护。
- 退出统一走 `requestDialogClose`，直接关闭返回 true，需确认时返回 false。Esc 和右上角关闭已接入。提交成功才直接 `host.close()`。防止全局快捷键、路由变更、版本切换或重渲染覆盖未提交的表单，容器无法拦截外部强制销毁。
- 默认读取 `--paper`、`--ink`、`--bg`、`--line`、`--primary` 与 `--red`，可局部设置 `--bd-width`、`--bd-radius`、`--bd-backdrop`。标题与可选操作区保留在可视范围，正文独立滚动。

## 浏览器复测

1. 桌面、手机及横屏打开真实数据，核对弹框四边可见，滚动到底时标题和操作仍可达，长内容不会遮挡输入框或关闭按钮。
2. 搜索用空值、长名称、无结果、单据编号测试。缩略图完全在行内，首行不侵入输入框与焦点环，分组总数与实际可达结果一致。方向键切换并滚动到选中项，Enter 打开同一对象，输入法组合期间不提交。
3. 编辑后尝试取消、Esc、关闭按钮与搜索快捷键。继续编辑保留字段，确认放弃才关闭。校验失败保留输入并提示原因，提交成功核对关联页面。深浅色、触控与键盘均检查焦点和操作。
4. 仓库内安装 Playwright 及对应浏览器后运行 `node tests/business-dialog.cjs` 验证六档宽度、滚动与草稿保护。实际项目仍需检查自己的表单与样式。

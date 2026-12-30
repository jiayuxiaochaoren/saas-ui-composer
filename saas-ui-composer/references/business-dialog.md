# 业务弹框

按任务选最小够用的原生弹框。长时间编辑、跨页查阅或分享链接用独立页。窄屏两侧各留 12px。

| 任务 | kind | 桌面宽度 | 交互 |
| --- | --- | ---: | --- |
| 确认 | confirm | 416px | 明确对象与后果，先聚焦可撤回的选项。 |
| 快速编辑 | quick | 528px | 字段单列，首个可编辑项聚焦，就近报错。 |
| 搜索 | search | 776px | 范围置顶，结果独立滚动，窄屏直接进详情。 |
| 详情 | detail | 784px | 按对象、状态和关联记录分组，窄屏单列。 |
| 复杂编辑 | edit | 896px | 关联字段分列，矩阵与预览整行，操作常驻。 |
| 批量处理 | batch | 1120px | 显示选中数、可处理数、失败原因和重试入口。 |

## 接入

复制 [business-dialog.mjs](../components/business-dialog.mjs)，挂载 `<dialog id="editor"></dialog>`。表单、校验、权限和写入由业务负责。子组件另行挂载，清单分列。

```js
import { openBusinessDialog, bindDialogField, requestDialogClose } from "./business-dialog.mjs"

function review(save, canSave) {
  const host = document.querySelector("#editor")
  if (!openBusinessDialog(host, {
    kind: "quick", title: "审核申请", errorId: "problem",
    html: '<form id="review"><label><input type="checkbox" name="return">退回补充</label><label>说明<textarea name="note"></textarea></label></form>',
    footerHTML: '<button type="button" data-cancel>取消</button><button form="review">通过</button>'
  })) return
  const form = host.querySelector("form")
  const submit = host.querySelector("[form=review]")
  submit.disabled = !canSave()
  host.querySelector("[data-cancel]").onclick = () => requestDialogClose(host)
  bindDialogField(form, "return", field => {
    form.elements.note.required = field.checked
    submit.textContent = field.checked ? "退回" : "通过"
  })
  form.onsubmit = async event => {
    event.preventDefault()
    if (form.ariaBusy === "true" || !canSave()) return
    form.ariaBusy = "true"
    try {
      await save(new FormData(form))
      if (host.contains(form)) host.close()
    } catch {
      if (host.contains(form)) host.querySelector("#problem").textContent = "保存失败，请重试"
    } finally {
      form.removeAttribute("aria-busy")
    }
  }
}
```

- 只监听驱动联动的具名字段 `input`。全表 `change` 或失焦时重写按钮文字，即使文字相同，也可能让 WebKit 丢掉首次点击。只从原生 `submit` 写入，保存端复核权限。
- `errorId` 对应上次提交的反馈。表单发出 `input`、`change` 或重试提交时会清除旧提示，保留输入及焦点。清空提示不代表验证通过，仍需重新校验。权限等提示需要保留至重试时，给错误容器加 `data-bd-persistent`。字段旁的独立错误由宿主更新。
- 加载导出的 motion.js 后，原生弹框和 `data-o-surface="host"` 的弹框都会自动进场。抽屉用 `data-o-overlay="drawer"`。未修改的业务弹框通过 Esc 或关闭按钮淡出，关闭后交还焦点。自管抽屉可在隐藏前调用 `await OrbitMotion.exit(drawer)`。原生 `close()` 保持同步，不计作已播放退场。减少动态效果时跳过动画。
- `title` 为纯文本，`html` 和 `footerHTML` 只接收可信模板，用户输入按上下文转义。用 `onDispose` 清理替换或关闭时的子组件。
- quick、edit 默认保护草稿，批量编辑开启 `guardDraft: true`。自定义控件派发冒泡的 `input` 或 `change`。Esc、关闭按钮已接入 `requestDialogClose`。路由或快捷键收到 false 时保留表单，写入成功才直接关闭。
- 沿用页面色彩变量。可局部设 `--bd-width`、`--bd-radius`、`--bd-backdrop`。

## 实页验收

- 桌面、手机、横屏滚到底，检查四边、标题、操作与焦点。搜索测空值、长名、无结果、编号、方向键、Enter、输入法和结果可达性。
- Chromium 和 WebKit 填写后保持焦点，直接点击一次，核对一次提交与关联记录。再测空值重试、连点、拒绝写入、Esc 保留和确认放弃。仓库可运行 `node tests/business-dialog.cjs` 检查尺寸和草稿。

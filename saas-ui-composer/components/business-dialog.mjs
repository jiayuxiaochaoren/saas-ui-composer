// One native modal per task. Host HTML is trusted markup (escape all user text).
const sessions = new WeakMap();
let serial = 0;
export const dialogWidths = Object.freeze({
  confirm: 416, quick: 528, search: 776, detail: 784, edit: 896, batch: 1120,
});

const styles = `
dialog[data-business-dialog] {
  --bd-bg:var(--paper,Canvas); --bd-fg:var(--ink,CanvasText);
  --bd-soft:var(--bg,color-mix(in srgb,var(--bd-fg) 5%,var(--bd-bg)));
  --bd-rule:var(--line,color-mix(in srgb,var(--bd-fg) 13%,var(--bd-bg)));
  --bd-focus:var(--primary,Highlight);
  --bd-pad:clamp(14px, 3vw, 24px);
  box-sizing:border-box; max-width:calc(100vw - 24px);
  width:var(--bd-width,var(--bd-default)); padding:0; margin:auto;
  max-height:calc(100vh - 32px); max-height:min(90dvh, calc(100dvh - 24px));
  background:var(--bd-bg); color:var(--bd-fg); overflow:hidden;
  border:0; border-radius:var(--bd-radius,16px);
  box-shadow:0 0 0 1px color-mix(in srgb,var(--bd-fg) 6%,transparent),
    0 12px 32px -12px #1112,0 36px 96px -32px #1114;
}
dialog[data-business-dialog][open] {display:flex;flex-direction:column}
dialog[data-business-dialog]::backdrop {background:var(--bd-backdrop,#12132b55)}
dialog[data-business-dialog] > .head {
  position:static; display:flex; flex:none; align-items:center; justify-content:space-between;
  padding:13px var(--bd-pad); gap:12px; border-bottom:1px solid var(--bd-rule);
  margin:0; background:inherit;
}
dialog[data-business-dialog] > .head h2 {
  font:inherit; font-size:17px; font-weight:650; margin:0;
  line-height:1.4; min-width:0; overflow-wrap:anywhere; text-wrap:balance;
  max-height:15dvh; overflow:auto;
}
dialog[data-business-dialog] [data-bd-close] {
  display:grid; place-items:center; flex:none; cursor:pointer;
  width:36px; height:36px; background:transparent; border:0;
  border-radius:8px; color:inherit; padding:0;
}
dialog[data-business-dialog] [data-bd-close]:hover {background:var(--bd-soft)}
dialog[data-business-dialog] :focus-visible {outline:2px solid var(--bd-focus); outline-offset:1px}
dialog[data-business-dialog] > .content {
  padding:20px var(--bd-pad) 24px; overflow:auto; min-height:0; min-width:0;
  overscroll-behavior:contain; scroll-padding-block:12px; overflow-wrap:anywhere;
}
dialog[data-business-dialog] > [data-bd-actions] {
  display:flex; gap:10px; flex-wrap:wrap; justify-content:flex-end;
  margin:0; padding:14px var(--bd-pad); border-top:1px solid var(--bd-rule);
  flex:none; max-height:30dvh; overflow:auto;
}
/* A size-contained native component has no intrinsic inline size in a
   shrink-to-fit sticky footer, even when there is plenty of space. */
dialog[data-business-dialog] > [data-bd-actions] > :has(> [data-orbit-native="ui-actions"]),
dialog[data-business-dialog] > [data-bd-actions] [data-orbit-native="ui-actions"] {
  inline-size:100%; min-inline-size:0; --business-action-align:flex-end;
}
dialog[data-business-dialog] > [data-bd-error]:not(:empty) {
  padding:8px var(--bd-pad) 16px; overflow:auto; flex:none; max-height:16dvh;
  overflow-wrap:anywhere; color:var(--red, var(--bd-fg));
}
dialog[data-business-dialog] > [data-bd-error]:empty {display:none}
dialog[data-business-dialog] [data-bd-decision] {
  min-height:36px; padding:6px 14px; height:auto; cursor:pointer; font:inherit;
  color:inherit; background:var(--bd-bg); border:1px solid var(--bd-rule); border-radius:8px;
}
dialog[data-business-dialog] [data-bd-decision=discard] {color:var(--red,var(--bd-fg))}
dialog[data-business-dialog] [data-bd-decision]:hover {background:var(--bd-soft)}
@media (pointer:coarse) {
  dialog[data-business-dialog] :is([data-bd-close],[data-bd-decision]) {min-height:44px;min-width:44px}
}
@media (max-height:360px) {
  dialog[data-business-dialog] > .head {padding-block:4px}
  dialog[data-business-dialog] > [data-bd-actions] {padding-block:6px}
}
`;

function install(doc) {
  if (doc.head.querySelector("style[data-bd-styles]")) return;
  const sheet = doc.createElement("style");
  sheet.dataset.bdStyles = "";
  sheet.textContent = styles;
  doc.head.append(sheet);
}

// Requesting dismissal never silently discards a dirty editor. On successful
// submit the owner can instead call dialog.close() directly.
function submitting(dialog) {
  return !!dialog.querySelector('form[aria-busy="true"]');
}

// A bubbling change from a blurring field can replace the submit button's
// text between pointer down and up. React only to the driving field's input.
export function bindDialogField(form, name, update) {
  const session = sessions.get(form.closest("dialog"));
  if (!session) throw new TypeError("请先打开业务弹框");
  form.addEventListener("input", ({target}) => {
    if (target.form === form && target.name === name) update(target);
  }, {signal:session.controller.signal});
}

export function requestDialogClose(dialog) {
  if (!dialog.open) return true;
  if (submitting(dialog)) return false;
  const session = sessions.get(dialog);
  if (!session?.dirty) {
    dialog.close();
    return true;
  }
  if (session.question?.open) return false;
  const doc = dialog.ownerDocument;
  const question = session.question = doc.createElement("dialog");
  doc.body.append(question);
  openBusinessDialog(question, {
    kind:"confirm", title:"放弃未保存的更改？",
    html:"关闭后，本次填写的内容将丢失。",
    footerHTML:'<button type="button" data-bd-decision="keep">继续编辑</button><button type="button" data-bd-decision="discard">放弃更改</button>',
    initialFocus:"[data-bd-decision=keep]",
    onClose:() => question.remove(),
  });
  question.querySelector("[data-bd-decision=keep]").onclick = () => question.close();
  question.querySelector("[data-bd-decision=discard]").onclick = () => {
    question.close();
    if (sessions.get(dialog) === session && !submitting(dialog)) dialog.close();
  };
  return false;
}

export function openBusinessDialog(dialog, {
  kind = "detail", title, html = "", footerHTML = "", errorId, initialFocus,
  guardDraft = kind === "edit" || kind === "quick", onClose, onDispose,
}) {
  if (!Object.hasOwn(dialogWidths, kind) || !String(title ?? "").trim())
    throw new TypeError("请指定业务弹框类型和标题");
  const prev = sessions.get(dialog);
  if (dialog.open && (prev?.dirty || submitting(dialog))) return false;
  prev?.controller.abort();
  const doc = dialog.ownerDocument;
  install(doc);
  const session = {controller:new doc.defaultView.AbortController(), dirty:false};
  const options = {signal:session.controller.signal};
  // Replacing a detail within the same dialog does not fire a close event.
  // Release native components on both replacement and final dismissal.
  if (onDispose) options.signal.addEventListener("abort",onDispose,{once:true});
  sessions.set(dialog, session);
  const titleId = "bd-title-" + ++serial;
  dialog.dataset.businessDialog = kind;
  dialog.style.setProperty("--bd-default", dialogWidths[kind] + "px");
  dialog.setAttribute("aria-labelledby",titleId);
  dialog.innerHTML = `<div class="head">
    <h2 id="${titleId}"></h2>
    <button type="button" data-bd-close aria-label="关闭">
      <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M6 18L18 6"/></svg>
    </button>
  </div><div class="content">${html}</div>
  ${errorId ? '<div role="alert" data-bd-error></div>' : ""}
  ${footerHTML ? '<div data-bd-actions>' + footerHTML + '</div>' : ""}`;
  dialog.querySelector("h2").textContent = title;
  if (errorId) {
    const error = dialog.querySelector("[data-bd-error]");
    error.id = errorId;
    // Only clear feedback about the previous submission. An application can
    // keep a permission or server notice until retry with data-bd-persistent.
    const clear = event => {
      if (!event.target.closest("form") || submitting(dialog) || !error.textContent) return;
      if (event.type !== "submit" && error.hasAttribute("data-bd-persistent")) return;
      error.textContent = "";
    };
    for (const type of ["input","change","submit"])
      dialog.addEventListener(type, clear, {...options,capture:true});
  }
  const dismiss = () => {
    if (!dialog.open || session.closing || submitting(dialog)) return;
    if (!session.dirty) {
      const exit = doc.defaultView.OrbitMotion?.exit?.(dialog);
      if (exit) {
        session.closing = true;
        exit.then(() => {
          session.closing = false;
          if (sessions.get(dialog) === session) requestDialogClose(dialog);
        });
        return;
      }
    }
    requestDialogClose(dialog);
  };
  dialog.querySelector("[data-bd-close]").onclick = dismiss;
  if (guardDraft) {
    const mark = () => { session.dirty = true; };
    dialog.addEventListener("input", mark, options);
    dialog.addEventListener("change", mark, options);
  }
  dialog.addEventListener("cancel", event => {
    event.preventDefault();
    dismiss();
  }, options);
  dialog.addEventListener("close", () => {
    if (dialog.open) return; // A native close event can arrive after a synchronous reopen.
    session.controller.abort();
    sessions.delete(dialog);
    if (session.question?.open) session.question.close();
    onClose?.();
  }, options);
  const focus = initialFocus
    ? dialog.querySelector(initialFocus)
    : dialog.querySelector("[autofocus],form :is(input:not([type=hidden]),select,textarea):enabled");
  if (!dialog.open) dialog.showModal();
  (focus || dialog.querySelector("[data-bd-close]")).focus({preventScroll:true});
  dialog.querySelector(".content").scrollTop = 0;
  return true;
}

// Generated from the original Orbit catalog. Run node scripts/build-sample.cjs to refresh.
export const styles="/* Use the same tokenized field, panel and focus styles as the workspace. */\n.access-demo {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.04fr);\n  gap: var(--gap);\n  --ax-padding: clamp(18px, 1.5cqw, 26px);\n}\n.access-demo .lib-panel {\n  padding: var(--ax-padding);\n  display: flex;\n  flex-direction: column;\n}\n.ax-top,\n#catalog .ax-top h3,\n.ax-form-part > div,\n.ax-tag,\n.ax-rule label,\n.ax-feedback,\n.ax-rule b,\n.ax-identity i,\n#ax-stream i {\n  display: flex;\n  align-items: center;\n  gap: 9px;\n}\n.ax-top,\n.ax-form-part > div,\n.ax-rule label {\n  justify-content: space-between;\n}\n.ax-top {\n  margin-bottom: 12px;\n  min-height: 34px;\n  flex-wrap: wrap;\n}\n.ax-top h3 svg,\n.ax-form-part button.plain {\n  color: var(--accent);\n}\n.ax-top .ax-tag {\n  color: var(--accent);\n  background: var(--tint);\n  padding: 4px 9px;\n  border-radius: 6px;\n  font-weight: 550;\n}\n.ax-login {\n  background: linear-gradient(\n    151deg,\n    color-mix(in srgb, var(--accent) 6%, var(--surface)) 0%,\n    var(--surface) 42%\n  );\n}\n.ax-login > :is(form, #ax-signed) {\n  flex: 1;\n  display: flex;\n  flex-direction: column;\n  justify-content: space-between;\n  gap: 16px;\n  padding: 6px 0 2px;\n}\n.ax-form-part {\n  display: grid;\n  gap: 7px;\n  font-size: 13px;\n  font-weight: 550;\n}\n.ax-form-part button.plain {\n  min-height: 26px;\n  padding-inline: 4px;\n  margin-block: -3px;\n}\n.ax-form-part .ax-identity {\n  border: 1px solid var(--hair);\n  border-radius: 9px;\n  padding: 10px 12px;\n  background: var(--soft);\n  gap: 10px;\n}\n.ax-identity i,\n#ax-stream i {\n  width: 34px;\n  height: 34px;\n  border-radius: 50%;\n  background: var(--tint);\n  color: var(--accent);\n  flex: none;\n  justify-content: center;\n  font-style: normal;\n}\n.ax-identity > span {\n  min-width: 0;\n  flex: 1;\n  display: grid;\n}\n.ax-identity > svg,\n.ax-rule b svg {\n  color: var(--muted);\n}\n.ax-input {\n  position: relative;\n}\n.ax-input input {\n  width: 100%;\n  height: 42px;\n  padding-inline: 12px 50px;\n}\n.ax-input input[aria-invalid=\"true\"] {\n  border-color: var(--danger-ink);\n}\n.ax-input .icon-btn {\n  position: absolute;\n  inset-inline-end: 4px;\n  width: 36px;\n  height: 34px;\n  color: var(--muted);\n}\n.ax-input .icon-btn:hover:enabled {\n  color: var(--accent);\n  background: var(--soft);\n}\n#ax-error:empty {\n  display: none;\n}\n#ax-error,\n.ax-feedback small {\n  color: var(--danger-ink);\n}\n#ax-logout,\n#ax-login-form button.primary {\n  min-height: 42px;\n  width: 100%;\n}\n.ax-result {\n  flex: 1;\n  display: grid;\n  justify-items: center;\n  align-content: center;\n  gap: 7px;\n  text-align: center;\n}\n.ax-result strong {\n  font-size: 17px;\n}\n.ax-result svg {\n  color: var(--success-ink);\n}\n#ax-failure {\n  font-size: 12px;\n  min-height: 32px;\n  gap: 6px;\n  padding: 5px 10px;\n}\n#ax-failure[aria-pressed=\"true\"] {\n  color: var(--warning-ink);\n  border-color: var(--warning-ink);\n  background: var(--orbit-warn-bg);\n}\n#ax-next {\n  margin-bottom: 8px;\n  color: var(--warning-ink);\n}\n.ax-rule {\n  flex: 1;\n  display: flex;\n  align-items: stretch;\n  flex-direction: column;\n  justify-content: center;\n  margin-inline: -12px;\n  min-width: 0;\n  border-radius: 9px;\n}\n.ax-rule label {\n  flex: 1;\n  cursor: pointer;\n  padding: 12px;\n  min-height: 62px;\n}\n.ax-rule:has(input:disabled) label {\n  cursor: not-allowed;\n}\n.ax-rule:has(input[aria-busy]) label {\n  cursor: progress;\n}\n.ax-rule:has(input:enabled):is(:hover, :focus-within),\n#ax-stream summary:is(:hover, :focus-visible) {\n  background: var(--orbit-row-hover);\n}\n.ax-rule label > span {\n  display: grid;\n  gap: 3px;\n  min-width: 0;\n}\n.ax-rule b {\n  font-size: 14px;\n  gap: 6px;\n  font-weight: 550;\n}\n.ax-rule .ui-switch {\n  margin-inline-start: auto;\n}\n.ax-feedback {\n  margin: 0 12px;\n  padding-bottom: 9px;\n  flex-wrap: wrap;\n}\n.ax-feedback button.plain {\n  font-size: 12px;\n  min-height: 26px;\n  padding: 3px 6px;\n  color: var(--accent);\n}\n#ax-stream {\n  margin-block: 2px 16px;\n  margin-inline: -12px;\n}\n#ax-stream details {\n  position: relative;\n}\n#ax-stream details:not([hidden]) ~ details:not([hidden])::before {\n  content: \"\";\n  position: absolute;\n  inset: 0 12px auto;\n  height: 1px;\n  background: var(--hair);\n}\n#ax-stream summary {\n  display: flex;\n  align-items: center;\n  list-style: none;\n  cursor: pointer;\n  gap: 10px;\n  min-height: 63px;\n  border-radius: 9px;\n  padding: 12px;\n}\n#ax-stream summary::-webkit-details-marker {\n  display: none;\n}\n#ax-stream time,\n#ax-stream summary > svg {\n  color: var(--muted);\n  font-size: 12px;\n  flex: none;\n}\n#ax-stream b {\n  font-size: 13px;\n  font-weight: 550;\n  min-width: 0;\n  flex: 1;\n  overflow-wrap: anywhere;\n}\n#ax-stream i {\n  border-radius: 9px;\n}\n#ax-stream [data-notice=\"security\"] i {\n  background: var(--orbit-good-bg);\n  color: var(--success-ink);\n}\n#ax-stream [data-notice=\"export\"] i {\n  color: var(--accent);\n  background: var(--tint);\n}\n#ax-stream [open] summary > svg {\n  transform: rotate(180deg);\n}\n#ax-stream p {\n  font-size: 13px;\n  color: var(--muted);\n  margin: 0 12px 12px 56px;\n}\n.ax-preview > small {\n  margin-top: auto;\n}\n@container surface (min-width:1750px) {\n  .access-demo {\n    grid-template-columns: minmax(0, 0.82fr) 1.18fr 1fr;\n  }\n  .access-demo small,\n  #ax-stream time {\n    font-size: 13px;\n  }\n  .ax-rule b,\n  #ax-stream b {\n    font-size: 15px;\n  }\n  #ax-stream summary {\n    min-height: 76px;\n  }\n  .access-demo .ax-rules {\n    display: grid;\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n    column-gap: 36px;\n    grid-template-rows: auto 1fr 1fr;\n  }\n  .ax-rules:has(#ax-next:not([hidden])) {\n    grid-template-rows: auto auto 1fr 1fr;\n  }\n  .ax-rules .ax-top,\n  .ax-rules #ax-next {\n    grid-column: 1/-1;\n  }\n}\n@container surface (max-width:1050px) {\n  .access-demo {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n  .ax-preview {\n    grid-column: 1/-1;\n  }\n  #ax-stream {\n    display: grid;\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n    gap: 4px 8px;\n  }\n}\n@container surface (min-width:690px) and (max-width:1050px) {\n  #ax-stream details:nth-child(2 of details:not([hidden]))::before {\n    display: none;\n  }\n}\n@container surface (max-width:689px) {\n  .access-demo,\n  #ax-stream {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .access-demo .ax-top {\n    gap: 6px;\n  }\n  #ax-stream summary {\n    gap: 8px;\n  }\n}\n@media (pointer: coarse) {\n  #ax-failure,\n  .ax-form-part button.plain {\n    min-height: 40px;\n  }\n}";
export function create(env) {
  const {document,window,matchMedia,ResizeObserver,IntersectionObserver,setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame,cancelAnimationFrame,originalProps,originalEmit,Scene,icon,esc,orbitCue,orbitChartIntro,scenePortrait,placeOrbitPopover,bindColumnMenu,options,clients,plans,owners,asOf,dayKey,dailyAmounts,receipts,sumAmounts,currency,mark,avatarFor,matches,dateLabel,paymentTypes,state,$,location,download,downloadReceipts,drill,receipt,dialog,sheet}=env;
  const {orbitLoading}=env;

// Standalone local examples. No URL, storage or network state. The fixed demo account
// is display-only. Check only this sample code and clear the field before queuing work.
const orbitAccess = (() => {
  const icon = Scene.icon;
  const demoCode = "283041";
  const channels = [
    {
      id: "renew",
      label: "续费到期提醒",
      note: "在订阅到期前 7 天提醒我",
      checked: true,
      glyph: "calendar-check",
      subject: "有 3 份订阅即将到期",
      time: "09:30",
      detail: "最早一份将于 12 月 7 日到期，已加入本周续费跟进列表。",
    },
    {
      id: "report",
      label: "经营周报",
      note: "每周一生成上周回款摘要",
      checked: false,
      glyph: "chart-bar",
      subject: "上周回款摘要已生成",
      time: "09:00",
      detail: "本期涵盖 11 月 23 日至 29 日，按入账日期统计。",
    },
    {
      id: "export",
      label: "导出任务完成",
      note: "文件准备好时通知我",
      checked: true,
      glyph: "download-simple",
      subject: "回款明细已导出",
      time: "08:57",
      detail: "导出范围为本月全部已入账记录。文件链接保留 24 小时。",
    },
    {
      id: "security",
      label: "新设备登录",
      note: "组织安全策略要求始终开启",
      checked: true,
      locked: true,
      glyph: "lock-key",
      subject: "检测到新设备登录",
      time: "08:42",
      detail: "演示账号在新设备上登录了运营工作区。",
    },
  ];

  function render() {
    return `<div class="access-demo">
      <section class="lib-panel ax-login" aria-labelledby="ax-login-title">
        <div class="ax-top"><h3 id="ax-login-title">${icon("planet", 24, "duotone")} 登录工作区</h3><small class="ax-tag">离线演示</small></div>
        <form novalidate autocomplete="off" id="ax-login-form" aria-label="模拟登录">
          <div class="ax-form-part">
            <b>演示账号</b>
            <div class="ax-identity"><i>林</i><span>林晓<small>lin@orbit.example</small></span>${icon("identification-card", 19)}</div>
          </div>
          <div class="ax-form-part">
            <div><label for="ax-code">演示密码</label><button class="plain" type="button" id="ax-fill">填入示例</button></div>
            <div class="ax-input">
              <input id="ax-code" type="password" inputmode="numeric" autocomplete="off" maxlength="6" spellcheck="false" required
                aria-describedby="ax-policy ax-error" placeholder="输入 6 位示例密码">
              <button type="button" class="icon-btn" aria-label="显示演示密码" id="ax-reveal">${icon("eye", 19)}</button>
            </div>
            <small id="ax-policy">仅使用示例密码 ${demoCode}，请勿输入真实密码。</small>
            <small role="alert" id="ax-error"></small>
          </div>
          <button type="submit" class="primary">${icon("sign-in", 18)}登录演示账号</button>
        </form>
        <div hidden id="ax-signed">
          <div class="ax-result" role="status">
            ${icon("seal-check", 42, "duotone")}
            <strong>已登录演示工作区</strong>
            <span>林晓 · 运营专员</span>
            <small>仅当前组件有效，不会改变实际权限。</small>
          </div>
          <button type="button" id="ax-logout">${icon("sign-out", 18)}退出演示</button>
        </div>
      </section>
      <section class="lib-panel ax-rules" aria-labelledby="ax-rules-title">
        <div class="ax-top">
          <h3 id="ax-rules-title">${icon("sliders-horizontal", 19, "duotone")} 通知偏好</h3>
          <button type="button" id="ax-failure" aria-pressed="false" aria-describedby="ax-next">${icon("warning-circle", 15)}模拟保存失败</button>
        </div>
        <small id="ax-next" role="status" hidden>下次切换将模拟保存失败，开关会恢复原值。</small>
        ${channels
          .map(
            ({ id, label, note, checked, locked }) => `<div class="ax-rule">
          <label>
            <span>
              <b id="ax-label-${id}">${label}${locked ? icon("lock-key", 14) : ""}</b>
              <small id="ax-note-${id}" role="status">${note}</small>
            </span>
            <input type="checkbox" role="switch" class="ui-switch" data-ax="${id}" aria-labelledby="ax-label-${id}" aria-describedby="ax-note-${id}" ${checked ? "checked" : ""} ${locked ? "disabled" : ""}>
          </label>
          <div class="ax-feedback" hidden>
            <small role="alert"></small>
            <button type="button" class="plain" aria-label="重试保存${label}">重试</button>
          </div>
        </div>`,
          )
          .join("")}
      </section>
      <section class="lib-panel ax-preview" aria-labelledby="ax-preview-title">
        <div class="ax-top"><h3 id="ax-preview-title">${icon("envelope", 19, "duotone")} 通知预览</h3><small class="ax-tag" role="status"></small></div>
        <div id="ax-stream"></div>
        <small>按已保存的偏好显示，仅作本地预览。</small>
      </section>
    </div>`;
  }

  function bind() {
    const root = document.querySelector("#jump-access .access-demo");
    if (!root) return;
    const find = (selector) => root.querySelector(selector);
    const form = find("#ax-login-form"),
      code = find("#ax-code"),
      reveal = find("#ax-reveal");
    const submit = find('button[type="submit"]'),
      signed = find("#ax-signed"),
      error = find("#ax-error");
    const fill = find("#ax-fill"),
      logout = find("#ax-logout");
    function mask(visible) {
      code.type = visible ? "text" : "password";
      reveal.setAttribute("aria-label", visible ? "隐藏演示密码" : "显示演示密码");
      reveal.innerHTML = icon(visible ? "eye-slash" : "eye", 19);
    }
    function resetError() {
      code.removeAttribute("aria-invalid");
      error.textContent = "";
    }
    reveal.onclick = () => mask(code.type === "password");
    code.oninput = resetError;
    fill.onclick = () => {
      resetError();
      code.value = demoCode;
      code.focus();
    };
    form.onsubmit = (event) => {
      event.preventDefault();
      if (submit.disabled || form.hidden) return;
      const message = !code.value
        ? "请先输入示例密码。"
        : code.value !== demoCode
          ? "示例密码不符，请重新输入。"
          : "";
      code.value = "";
      mask(false);
      if (message) {
        code.setAttribute("aria-invalid", "true");
        error.textContent = message;
        code.focus();
        return;
      }
      resetError();
      submit.disabled = reveal.disabled = code.disabled = fill.disabled = true;
      form.setAttribute("aria-busy", "true");
      submit.innerHTML = orbitLoading.spinner(16) + "正在验证…";
      setTimeout(() => {
        if (!root.isConnected) return;
        form.hidden = true;
        signed.hidden = false;
        form.removeAttribute("aria-busy");
        submit.disabled = reveal.disabled = code.disabled = fill.disabled = false;
        submit.innerHTML = icon("sign-in", 18) + "登录演示账号";
        logout.focus({ preventScroll: true });
      }, 420);
    };
    logout.onclick = () => {
      signed.hidden = true;
      form.hidden = false;
      code.focus({ preventScroll: true });
    };

    const inject = find("#ax-failure"),
      notice = find("#ax-next");
    const committed = new Set(channels.filter((item) => item.checked).map((item) => item.id));
    const stream = find("#ax-stream");
    function preview() {
      // Preserve disclosure state and keyboard focus on unchanged notifications.
      for (const item of channels) {
        const { id, glyph, subject, time, detail } = item;
        let row = find('[data-notice="' + id + '"]');
        if (!row) {
          row = document.createElement("details");
          row.dataset.notice = id;
          row.innerHTML = `<summary><i>${icon(glyph, 18, "duotone")}</i><b>${subject}</b><time>${time}</time>${icon("caret-down", 13)}</summary><p>${detail}</p>`;
          stream.append(row);
        }
        row.hidden = !committed.has(id);
      }
      find(".ax-preview .ax-tag").textContent = committed.size + " 条";
    }
    function simulate(next) {
      inject.setAttribute("aria-pressed", String(next));
      notice.hidden = !next;
    }
    inject.onclick = () => simulate(notice.hidden);
    for (const control of root.querySelectorAll(".ui-switch:enabled")) {
      const id = control.dataset.ax;
      const feedback = control.closest(".ax-rule").querySelector(".ax-feedback");
      const message = feedback.querySelector("small"),
        retry = feedback.querySelector("button");
      const note = find("#ax-note-" + id),
        description = note.textContent;
      let busy = false,
        clear;
      function save(wanted, repeat) {
        if (busy) return;
        clearTimeout(clear);
        const fail = !repeat && !notice.hidden;
        if (fail) simulate(false);
        busy = true;
        control.checked = wanted;
        control.setAttribute("aria-busy", "true");
        control.setAttribute("aria-disabled", "true");
        feedback.hidden = true;
        message.textContent = "";
        note.innerHTML = orbitLoading.spinner(13, "spokes") + " 正在保存…";
        setTimeout(() => {
          if (!root.isConnected) return;
          busy = false;
          control.removeAttribute("aria-busy");
          control.removeAttribute("aria-disabled");
          if (fail) {
            control.checked = committed.has(id);
            note.textContent = description;
            feedback.hidden = false;
            orbitCue(feedback);
            message.textContent = "保存失败，已恢复原值。";
            retry.onclick = () => {
              control.focus({ preventScroll: true });
              save(wanted, true);
            };
            return;
          }
          if (wanted) committed.add(id);
          else committed.delete(id);
          preview();
          note.textContent = "已保存";
          orbitCue(note);
          orbitCue(wanted ? find(`[data-notice="${id}"]`) : find(".ax-preview .ax-tag"));
          clear = setTimeout(() => {
            note.textContent = description;
          }, 1250);
        }, 500);
      }
      control.onclick = (e) => {
        if (busy) e.preventDefault();
      };
      control.onchange = () => save(control.checked, false);
    }
    preview();
  }
  return { render, bind };
})();
  return orbitAccess;
}

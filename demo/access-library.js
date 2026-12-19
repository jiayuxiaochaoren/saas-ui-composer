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

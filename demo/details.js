"use strict";

// The same body is rendered in the event dialog and in the component reference.
const orbitDetails = (() => {
  const fact = (glyph, key, value) => `<div>
    <dt>${icon(glyph, 16)}${key}</dt><dd>${value}</dd></div>`;
  const person = (name) => `<span class="od-who">${avatarFor(name)}${esc(name)}</span>`;
  const duration = (slots) => {
    const minutes = slots * 30;
    return minutes % 60 ? minutes + " 分钟" : minutes / 60 + " 小时";
  };
  const identity = (item, subtitle, caption) => `<div class="od-client">
    ${mark(item.client)}
    <div><h3>${esc(clients[item.client])}</h3><small>${subtitle}</small></div>
    <div class="od-amount"><strong>${currency(item.amount)}</strong><small>${caption}</small></div>
  </div>`;

  function show(title, glyph, body, actions) {
    dialog(title, body + `<footer>${actions}</footer>`, "od-dialog");
    const heading = sheet.querySelector("#sheet-title");
    heading.insertAdjacentHTML("afterbegin", icon(glyph, 17));
    // Refocus the header when replacing a search, menu or gallery in the same dialog.
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }

  function copyAction(text, feedback) {
    const button = sheet.querySelector("[data-od-copy]");
    const original = button.innerHTML;
    let reset;
    button.onclick = async () => {
      try {
        await navigator.clipboard.writeText(text);
        if (!button.isConnected) return;
        button.innerHTML = icon("Check", 15) + feedback;
        button.classList.add("od-copied");
        button.setAttribute("aria-label", "已复制");
        clearTimeout(reset);
        reset = setTimeout(() => {
          button.innerHTML = original;
          button.classList.remove("od-copied");
          button.setAttribute("aria-label", button.title);
        }, 1500);
      } catch {
        if (!button.isConnected) return;
        const body = sheet.querySelector(".od-body");
        let field = body.querySelector("textarea");
        if (!field) {
          field = document.createElement("textarea");
          field.readOnly = true;
          field.rows = text.split("\n").length;
          field.setAttribute("aria-label", "请手动复制所选文字");
          field.value = text;
          body.append(field);
        }
        field.focus();
        field.select();
      }
    };
  }

  function scheduleBody(e) {
    const [year, month, day] = e.date.split("-");
    return `<section class="detail od-body od-event">
      <div class="od-subject">
        <h3>${esc(e.title)}</h3>
        <span class="od-kind sc-t${e.kind}" data-kind="${e.kind}">${icon(e.glyph, 15)}${esc(e.kindLabel)}</span>
      </div>
      <div class="od-appointment">
        <time class="od-page" datetime="${e.date}" aria-label="${e.date}">
          <span>${year}.${month}</span><b>${Number(day)}</b>
        </time>
        <div><strong>${esc(e.period)}</strong>
          <small>${esc(e.weekday)}<i></i>北京时间<i></i>${duration(e.len)}</small>
        </div>
      </div>
      <dl class="od-facts">
        ${fact("Building2", "客户", `<span class="od-who">${mark(e.client)}${esc(clients[e.client])}</span>`)}
        ${fact("UserRound", "负责人", person(e.ownerName))}
      </dl>
    </section>`;
  }
  function schedule(e) {
    show(
      "日程详情",
      "CalendarDays",
      scheduleBody(e),
      `<button class="plain" data-od-copy title="复制日程" aria-live="polite">${icon("Copy", 15)}复制日程</button>
      <button class="primary" data-sc="edit" data-id="${e.id}">${icon("Pencil", 15)}编辑日程</button>`,
    );
    const sequence = orbitSchedule.neighbors?.(e.id);
    if (sequence && sequence.total > 1) {
      sheet.querySelector("#sheet-title").insertAdjacentHTML(
        "afterend",
        `<div class="od-browse">
          <button class="icon-btn" data-od-step="-1" aria-label="上一条日程" aria-keyshortcuts="ArrowLeft" title="上一条日程（←）" ${sequence.prev ? "" : "disabled"}>${icon("ChevronLeft", 16)}</button>
          <span aria-live="polite">${sequence.index} / ${sequence.total}</span>
          <button class="icon-btn" data-od-step="1" aria-label="下一条日程" aria-keyshortcuts="ArrowRight" title="下一条日程（→）" ${sequence.next ? "" : "disabled"}>${icon("ChevronRight", 16)}</button>
        </div>`,
      );
      sheet.querySelectorAll("[data-od-step]").forEach((button) => {
        button.onclick = () => {
          const delta = Number(button.dataset.odStep);
          orbitSchedule.step(e.id, delta);
          const target =
            sheet.querySelector(`[data-od-step="${delta}"]:enabled`) ||
            sheet.querySelector("[data-od-step]:enabled");
          target?.focus({ preventScroll: true });
        };
      });
    }
    copyAction(
      `${clients[e.client]} · ${e.title}\n${e.date} ${e.weekday} ${e.period}（北京时间）\n${e.kindLabel} · 负责人 ${e.ownerName}`,
      "已复制",
    );
  }

  sheet.addEventListener("keydown", (event) => {
    if (
      !["ArrowLeft", "ArrowRight"].includes(event.key) ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.target.matches("textarea, input, select")
    )
      return;
    const delta = event.key === "ArrowLeft" ? -1 : 1;
    const target = sheet.querySelector(`[data-od-step="${delta}"]:enabled`);
    if (!target) return;
    event.preventDefault();
    target.click();
  });
  // Stepping between dates replaces the old trigger in the calendar.
  sheet.addEventListener("close", () => {
    if (sheet.open || !sheet.classList.contains("od-dialog")) return;
    const id = sheet.querySelector('[data-sc="edit"]')?.dataset.id;
    if (!id) return;
    requestAnimationFrame(() => {
      if (
        sheet.open ||
        (document.activeElement !== document.body && !sheet.contains(document.activeElement))
      )
        return;
      const triggers = document.querySelectorAll(`.sc-calendar [data-sc="details"][data-id="${id}"]`);
      [...triggers].find((button) => button.offsetWidth)?.focus();
    });
  });

  function lead(l) {
    const won = l.stage === 3;
    const status =
      !won && l.due <= 1
        ? `<span class="od-status ${l.due < 0 ? "od-late" : "od-soon"}">${dealDate(l)}</span>`
        : "";
    const stageTrack = stages
      .map(
        (name, index) =>
          `<li class="${index <= l.stage ? "od-filled" : ""}"${index === l.stage ? ' aria-current="step"' : ""}>${esc(name)}</li>`,
      )
      .join("");
    const next = won
      ? fact("CalendarCheck", "签约日期", dayKey(signedDay(l)))
      : fact("Timer", "阶段停留", l.days ? l.days + " 天" : "今天进入") +
        fact("CalendarClock", "跟进日期", dayKey(l.due) + status) +
        fact("CornerDownRight", "下一步", esc(l.step));
    show(
      "商机详情",
      "Columns3",
      `<section class="detail od-body">
        ${identity(l, esc(l.topic), "商机金额")}
        <ol class="od-progress${won ? " od-won" : ""}" aria-label="销售阶段">${stageTrack}</ol>
        <dl class="od-facts">${fact("UserRound", "负责人", person(l.owner))}${next}</dl>
      </section>`,
      `<label for="stage">销售阶段</label>
        <select id="stage">${options(stages, l.stage)}</select>
        <button class="primary" data-do="move" data-id="${l.id}" data-from="${l.stage}" disabled>更新阶段</button>`,
    );
  }

  function receipt(r) {
    const plan = plans[r.plan];
    const count = periodRows().filter((x) => x.client === r.client).length;
    show(
      "回款详情",
      "ReceiptText",
      `<section class="detail od-body">
        ${identity(r, esc(r.type) + "回款", "实收金额")}
        <dl class="od-facts">
          ${fact(
            "Hash",
            "回款单号",
            `<span class="od-id">${esc(r.id)}</span>
            <button class="icon-btn" data-od-copy aria-label="复制单号" title="复制单号">${icon("Copy", 15)}</button>`,
          )}
          ${fact("CalendarDays", "入账日期", esc(r.date))}
          ${fact("Package", "订阅套餐", `<span class="od-plan" style="--od-dot:${plan.color}">${esc(plan.name)}</span>`)}
        </dl></section>`,
      `<small>近 ${state.days} 天 · ${count} 笔</small>
      <button class="primary" data-do="same-client" data-id="${r.client}">查看该客户回款${icon("ArrowRight", 15)}</button>`,
    );
    copyAction(r.id, "");
  }
  return { schedule, scheduleBody, lead, receipt };
})();

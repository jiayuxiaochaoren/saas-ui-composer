"use strict";

// Supplementary offline fixtures for the subscription desk, indexed by the renewal ticket.
const renewalProfiles = [
  [
    43800,
    120,
    111,
    [76, 82, 86, 79, 85, 71, 62, 77, 95, 89, 96, 103, 96, 82],
    "财务部",
    "财务希望确认新一年度的预算明细。",
  ],
  [
    24900,
    55,
    48,
    [24, 28, 22, 20, 27, 15, 16, 27, 31, 23, 27, 33, 25, 20],
    "采购部",
    "已同步年度用量，采购准备提交内部审批。",
  ],
  [
    8600,
    15,
    14,
    [8, 11, 10, 8, 10, 8, 5, 9, 12, 11, 13, 10, 5, 6],
    "运营部",
    "运营团队使用接近满额，已确认扩容需求。",
  ],
  [
    72600,
    250,
    203,
    [156, 176, 172, 160, 172, 136, 110, 165, 159, 144, 186, 170, 143, 123],
    "采购部",
    "客户需要配合法务审核新一年度服务协议。",
  ],
  [
    19200,
    45,
    32,
    [27, 24, 26, 21, 20, 14, 12, 16, 25, 24, 19, 23, 14, 11],
    "行政部",
    "已核对团队账号，暂按现有规模报价。",
  ],
  [
    49800,
    150,
    124,
    [79, 94, 84, 91, 98, 78, 64, 90, 91, 105, 102, 113, 90, 75],
    "财务部",
    "新财年预算审核预计在月初完成。",
  ],
  [
    62000,
    200,
    163,
    [113, 129, 125, 126, 125, 87, 65, 127, 119, 134, 125, 112, 86, 86],
    "信息部",
    "各部门在统计下一年度使用人数。",
  ],
  [
    22000,
    60,
    51,
    [31, 38, 41, 37, 42, 24, 19, 39, 42, 40, 43, 38, 30, 28],
    "运营部",
    "运营已收到年度用量清单，正在核对账号。",
  ],
].map(([quote, seats, assigned, daily, dept, review]) => ({
  quote,
  seats,
  assigned,
  daily,
  dept,
  review,
}));

const drafts = new Map();
const renewUI = { query: "", within: "all", editing: null, methods: new Map(), saved: new Map() };
const renewMethods = { Phone: "电话", Mail: "邮件", MessageSquare: "消息" };
function activeRenewals() {
  const term = renewUI.query.trim().toLowerCase();
  return renewals
    .flatMap((r, i) => {
      const contains = [clients[r.client], r.name].some((s) => s.toLowerCase().includes(term));
      const soon = renewUI.within === "all" || r.days <= Number(renewUI.within);
      return contains && soon && !!r.note === (state.renewTab === "done") ? [i] : [];
    })
    .sort((a, b) => renewals[a].days - renewals[b].days);
}

function renewalTickets(ids) {
  if (!ids.length) {
    const filtered = renewUI.query || renewUI.within !== "all";
    const completed = state.renewTab === "done";
    const message = filtered ? "没有匹配的订阅" : completed ? "暂无已跟进的订阅" : "全部订阅已跟进";
    return `<div class="rn-empty">${icon(filtered ? "Search" : "CircleCheck", 22)}${message}
      ${filtered ? "<button data-rn-reset>清空筛选</button>" : `<button data-tab="${completed ? "todo" : "done"}">${completed ? "查看待跟进" : "查看已跟进"}</button>`}
    </div>`;
  }
  return ids
    .map((i) => {
      const r = renewals[i];
      return `<button class="ticket rn-ticket" aria-controls="${narrow.matches ? "sheet" : "case"}" aria-current="${state.selected === i}" data-ticket="${i}">
      ${mark(r.client)}
      <span class="rn-id">
        <span>${clients[r.client]}</span>
        <small>${plans[r.client % 3].name} · ${dateLabel(dayKey(r.days))} 到期</small>
      </span>
      <span class="rn-badge ${r.note ? "is-done" : r.days <= 3 ? "is-urgent" : ""}">${r.note ? icon("Check", 13) + "已跟进" : `剩 ${r.days} 天`}</span>
      <span class="rn-cue" aria-hidden="true">${icon("ChevronRight", 15)}</span>
    </button>`;
    })
    .join("");
}

function renewalAppointments() {
  const appointments = typeof orbitSchedule !== "undefined" ? orbitSchedule.upcoming?.() : [];
  if (!appointments?.length) return "";
  return `<section class="rn-panel rn-upcoming">
    <div class="rn-between"><h3>近期回访</h3><button data-view="schedule" class="plain link">跟进日程 ${icon("ArrowUpRight", 14)}</button></div>
    ${appointments
      .slice(0, 3)
      .map(
        (
          e,
        ) => `<button data-inset-row="divided" class="rn-meeting" data-sc="details" data-id="${e.id}">
      <span class="rn-meet-date">${e.day === 0 ? "今天" : dateLabel(dayKey(e.day))}</span>
      <span><strong>${esc(e.title)}</strong><small>${clients[e.client]} · ${e.time}</small></span>
      ${icon("ChevronRight", 14)}
    </button>`,
      )
      .join("")}
  </section>`;
}

function renewal() {
  const ids = activeRenewals();
  if (!ids.includes(state.selected)) state.selected = ids[0];
  const done = renewals.length - pending();
  $("#content").innerHTML = `<div class="rn-desk">
    <div class="rn-grid">
      <div class="rn-stack">
      <section class="rn-list rn-panel" aria-label="续费队列">
        <div class="rn-queue-head"><h2 class="rn-title">${icon("Users", 17)}客户队列</h2><small>选择客户查看详情</small></div>
        <div class="rn-tabs">
          <button aria-pressed="${state.renewTab === "todo"}" data-tab="todo">待跟进 <span>${pending()}</span></button>
          <button aria-pressed="${state.renewTab === "done"}" data-tab="done">已跟进 <span>${done}</span></button>
        </div>
        <div class="rn-tools">
          <label class="find">${icon("Search", 15)}<input id="rn-search" type="search" placeholder="客户或联系人" aria-label="搜索客户或联系人" value="${esc(renewUI.query)}"></label>
          <select id="rn-within" aria-label="按到期时间筛选">
            <option value="all">全部日期</option>
            ${options({ 3: "3 天内", 7: "7 天内" }, renewUI.within)}
          </select>
        </div>
        <div id="rn-tickets">${renewalTickets(ids)}</div>
        <div class="rn-subtotal"></div>
        <div class="rn-progress">
          <div class="rn-between"><span>本批跟进进度</span><strong>${done} / ${renewals.length}</strong></div>
          <div class="rn-segments" aria-hidden="true">${renewals.map((_, i) => `<i class="${i < done ? "active" : ""}"></i>`).join("")}</div>
        </div>
      </section>
      ${renewalAppointments()}
      </div>
      <section class="rn-case" id="case" aria-labelledby="rn-customer"></section>
      <aside class="rn-side" aria-label="本批全部客户的到期分布"></aside>
    </div>
  </div>`;
  $("#rn-within").value = renewUI.within;
  renderRenewalDetail(ids);
}
function renderRenewalDetail(ids) {
  const grid = $(".rn-grid");
  grid.classList.toggle("rn-short", ids.length <= 3);
  const subtotal = $(".rn-subtotal");
  subtotal.innerHTML = ids.length
    ? `<span>当前列表报价 · ${ids.length} 家</span><strong>${currency(ids.reduce((sum, i) => sum + renewalProfiles[i].quote, 0))}</strong>`
    : "";
  const el = $("#case");
  el.hidden = !ids.length || narrow.matches;
  el.innerHTML = el.hidden ? "" : caseInfo(state.selected);
  if (!el.hidden) bindRenewalActivity();
  grid.classList.toggle("rn-none", !ids.length);
  $(".rn-side").innerHTML = renewalCalendar();
}

function renewalCalendar() {
  // The demo batch shares one expiry month. Build its calendar from the actual business dates.
  const start = new Date(dayKey(renewals[0].days));
  start.setUTCDate(1);
  const year = start.getUTCFullYear(),
    month = start.getUTCMonth();
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const monday = (start.getUTCDay() + 6) % 7;
  const calendar = Array.from({ length: days }, (_, j) => {
    const day = j + 1;
    const i = renewals.findIndex((r) => Number(dayKey(r.days).slice(-2)) === day);
    const attrs = day === 1 ? `style="grid-column-start:${monday + 1}"` : "";
    if (i < 0) return `<span ${attrs}>${day}</span>`;
    const r = renewals[i];
    const hint = `${month + 1} 月 ${day} 日，${clients[r.client]}${r.note ? "已跟进" : "待跟进"}`;
    return `<button ${attrs} title="${hint}" aria-label="${hint}" data-rn-jump="${i}" aria-current="${state.selected === i}" class="${r.note ? "is-done" : ""}">${day}</button>`;
  }).join("");
  const soon = renewals.filter((r) => !r.note && r.days <= 7);
  const soonIds = soon.map((r) => renewals.indexOf(r));
  const done = renewals.length - pending();
  return `<section class="rn-panel rn-batch">
      <div class="rn-between"><h2 class="rn-title">${icon("Layers3", 17)}本批概览</h2><small>全部 ${renewals.length} 家客户</small></div>
      <div class="rn-stats"><div><small>待跟进</small><b>${pending()}</b></div>
      <div><small>已跟进</small><b>${done}</b></div>
      <div><small>跟进进度</small><b>${renewals.length ? Math.round((100 * done) / renewals.length) + "%" : "—"}</b></div></div>
    </section>
    <section class="rn-panel rn-month">
      <div class="rn-between"><h3>到期日历</h3><small>${year} 年 ${month + 1} 月</small></div>
      <div class="rn-days">${[..."一二三四五六日"].map((d) => `<small>${d}</small>`).join("")}${calendar}</div>
      <div class="rn-key"><span>待跟进</span><span>已跟进</span></div>
    </section>
    <section class="rn-panel rn-agenda">
      <h3>7 天内到期 · 待跟进</h3>
      <div class="rn-sum">${currency(soonIds.reduce((sum, i) => sum + renewalProfiles[i].quote, 0))}</div>
      <small>${soonIds.length} 家客户 · 年度续费报价合计</small>
      ${soonIds.map((i) => `<button data-inset-row="divided" data-rn-jump="${i}"><span>${dateLabel(dayKey(renewals[i].days))}</span>${clients[renewals[i].client]}<b>${currency(renewalProfiles[i].quote)}</b></button>`).join("")}
    </section>`;
}

function renewalEditor(i) {
  const r = renewals[i];
  const editing = !!r.note;
  if (editing && renewUI.editing !== i) {
    const channel = renewUI.saved.get(i) || "Mail";
    return `<section class="rn-panel rn-entry rn-complete">
      <div class="rn-between"><h3>${icon("CircleCheck", 18)}本次跟进</h3>
        <button class="plain" data-rn-edit="${i}">${icon("PencilLine", 15)}编辑记录</button>
      </div>
      <p>${esc(r.note)}</p>
      <small>${icon(channel, 14)}${renewMethods[channel]} · ${scenarios.renewal.person} · ${dayKey(0)}</small>
    </section>`;
  }
  const method = renewUI.methods.get(i) || renewUI.saved.get(i) || "Phone";
  const value = drafts.get(i) ?? r.note;
  return `<section class="rn-panel rn-entry case">
      <div class="rn-between"><h3>记录跟进</h3>
        <div class="rn-channels" role="group" aria-label="沟通方式">
          ${Object.entries(renewMethods)
            .map(
              ([k, v]) =>
                `<button data-rn-method="${k}" data-idx="${i}" aria-pressed="${k === method}">${icon(k, 14)}${v}</button>`,
            )
            .join("")}
        </div>
      </div>
      <textarea id="note" data-idx="${i}" rows="3" maxlength="300" aria-label="本次跟进记录" placeholder="记录沟通结果和下一步安排…">${esc(value)}</textarea>
      <div class="rn-between">
        <small id="rn-count">${value.length} / 300</small>
        <div class="rn-actions">
          ${editing ? "<button data-rn-cancel>取消</button>" : ""}
          <button class="primary" ${value.trim() ? "" : "disabled"} data-do="done" data-id="${i}">${icon("Check", 15)}${editing ? "保存修改" : "完成跟进"}</button>
        </div>
      </div>
    </section>`;
}

function renewalHistory(i) {
  const r = renewals[i],
    profile = renewalProfiles[i];
  const events = [
    ["Phone", "电话沟通", r.log, -2],
    [
      "Mail",
      "发送续费报价",
      `已向${r.name}发送${plans[r.client % 3].name}年度报价，金额 ${currency(profile.quote)}。`,
      -5,
    ],
    ["MessageSquare", "服务回访", profile.review, -9],
    ["CalendarClock", "进入续费队列", `订阅将于 ${dayKey(r.days)} 到期。`, -19],
  ];
  return `<section class="rn-panel rn-history"><h3>历史动态</h3>
    <ol>${events
      .map(
        ([glyph, title, detail, day]) => `<li>
      <span class="rn-event">${icon(glyph, 15)}</span>
      <div class="rn-between"><strong>${title}</strong><small>${dateLabel(dayKey(day))}</small></div>
      <p>${detail}</p>
    </li>`,
      )
      .join("")}</ol>
  </section>`;
}

function renewalUsage(i) {
  const { seats, assigned, daily } = renewalProfiles[i];
  const percentage = Math.round((100 * assigned) / seats);
  return `<section class="rn-panel rn-usage">
    <div class="rn-between"><h3>席位使用</h3><small>已分配 ${percentage}%</small></div>
    <div class="rn-figure"><b>${assigned}</b><span>/ ${seats} 席</span></div>
    <div class="rn-meter"><i style="width:${percentage}%"></i></div>
    <div class="rn-between rn-dau"><span>每日活跃人数</span><small>近 14 个完整日</small></div>
    <div class="rn-bars" role="slider" tabindex="0" aria-label="查看每日活跃人数"
      aria-valuemin="1" aria-valuemax="${daily.length}" aria-valuenow="${daily.length}"
      aria-valuetext="${dateLabel(dayKey(-1))} · ${daily.at(-1)} 人">
      ${daily.map((n, j) => `<i data-value="${dateLabel(dayKey(j - daily.length))} · ${n} 人" style="height:${(n * 100) / seats}%"></i>`).join("")}
    </div>
    <div class="rn-between"><small>${dateLabel(dayKey(-14))}</small><small>峰值 ${Math.max(...daily)} 人</small><small>${dateLabel(dayKey(-1))}</small></div>
  </section>`;
}

function bindRenewalActivity() {
  const chart = $(".rn-bars");
  orbitChartIntro("renewal-seats", $(".rn-meter"), "trace", "i");
  orbitChartIntro("renewal-activity", chart, "rise", "i");
  const caption = chart.previousElementSibling.querySelector("small");
  const hint = caption.textContent;
  const bars = chart.children;
  let day = bars.length - 1;
  function inspect(index) {
    bars[day].removeAttribute("data-selected");
    day = Math.max(0, Math.min(index, bars.length - 1));
    bars[day].setAttribute("data-selected", "");
    caption.textContent = bars[day].dataset.value;
    chart.setAttribute("aria-valuenow", String(day + 1));
    chart.setAttribute("aria-valuetext", caption.textContent);
  }
  function reset() {
    bars[day].removeAttribute("data-selected");
    caption.textContent = hint;
  }
  chart.onpointermove = chart.onpointerdown = (event) => {
    const rect = chart.getBoundingClientRect();
    inspect(Math.floor(((event.clientX - rect.left) * bars.length) / rect.width));
  };
  chart.onpointerleave = () => {
    if (!chart.matches(":focus")) reset();
  };
  chart.onfocus = () => inspect(day);
  chart.onblur = reset;
  chart.onkeydown = (event) => {
    const keys = {
      ArrowRight: day + 1,
      ArrowLeft: day - 1,
      ArrowUp: day + 1,
      ArrowDown: day - 1,
      Home: 0,
      End: bars.length - 1,
    };
    if (!(event.key in keys)) return;
    event.preventDefault();
    inspect(keys[event.key]);
  };
}

function renewalPayments(i) {
  const rows = receipts.filter((r) => r.client === renewals[i].client && r.day > -30);
  return `<section class="rn-panel rn-payments">
    <div class="rn-between"><h3>近期回款</h3><small>近 30 天</small></div>
    <div class="rn-figure"><b>${currency(sumAmounts(rows))}</b><span>共 ${rows.length} 笔</span></div>
    <small class="rn-pay-label">${esc(clients[renewals[i].client])} · 实收合计</small>
    ${rows
      .map(
        (r) => `<button data-inset-row="divided" data-receipt="${r.id}">
      <span>${dateLabel(r.date)}</span><span>${r.type}</span>
      <strong>${currency(r.amount)}</strong>${icon("ChevronRight", 14)}
    </button>`,
      )
      .join("")}
  </section>`;
}
function renewalNav(i) {
  const ids = activeRenewals();
  const at = ids.indexOf(i);
  if (narrow.matches || at < 0) return "";
  return `<div class="rn-nav" role="group" aria-label="在筛选结果中切换客户">
    <span>${at + 1} / ${ids.length}</span>
    <button title="上一位客户" aria-label="上一位客户" data-rn-step="-1" ${at === 0 ? "disabled" : ""}>${icon("ChevronLeft", 15)}</button>
    <button title="下一位客户" aria-label="下一位客户" data-rn-step="1" ${at === ids.length - 1 ? "disabled" : ""}>${icon("ChevronRight", 15)}</button>
  </div>`;
}

function caseInfo(i) {
  const r = renewals[i],
    profile = renewalProfiles[i];
  return `<section class="rn-panel rn-profile" data-customer="${i}">
      <div class="rn-between"><h2 id="rn-customer" aria-live="polite">${narrow.matches ? "" : '<b class="rn-current-title">续费详情</b>'}${mark(r.client)}${clients[r.client]}<span>${plans[r.client % 3].name}</span></h2>
        <span class="rn-due ${r.days <= 3 && !r.note ? "is-urgent" : ""}">${icon("Clock3", 15)}剩 ${r.days} 天</span>${renewalNav(i)}
      </div>
      <div class="rn-facts">
        <div><small>联系人</small><strong>${r.name} · ${profile.dept}</strong></div>
        <div><small>订阅到期日</small><strong>${dayKey(r.days)}</strong></div>
        <div><small>年度续费报价</small><strong>${currency(profile.quote)}</strong></div>
      </div>
    </section>
    <div class="rn-stack">${renewalEditor(i)}${renewalHistory(i)}</div>
    <div class="rn-stack rn-evidence">${renewalUsage(i)}${renewalPayments(i)}</div>`;
}

function openTicket(i) {
  const changed = state.selected !== i;
  state.selected = i;
  if (narrow.matches) {
    // WebKit does not focus a tapped button before showModal saves its return target.
    $(`[data-ticket="${i}"]`)?.focus({ preventScroll: true });
    dialog(
      "续费详情",
      `<section id="rn-sheet" class="rn-mobile">${caseInfo(i)}</section>`,
      "case-modal",
    );
  } else {
    $("#case").innerHTML = caseInfo(i);
    $("#case").hidden = false;
    if (changed) orbitCue($("#case .rn-profile"));
  }
  bindRenewalActivity();
  document
    .querySelectorAll("[data-ticket],.rn-days [data-rn-jump]")
    .forEach((b) =>
      b.setAttribute("aria-current", String(Number(b.dataset.ticket ?? b.dataset.rnJump) === i)),
    );
}
// Mobile and desktop share editor ids. Don't retain a second, hidden editor on resize.
sheet.addEventListener("close", () => {
  if (!sheet.open && sheet.classList.contains("case-modal")) sheet.replaceChildren();
});

function finishTicket(i) {
  const value = $("#note")?.value.trim();
  if (!value || i !== state.selected) return;
  const wasComplete = !!renewals[i].note;
  renewals[i].note = value;
  renewUI.saved.set(i, renewUI.methods.get(i) || renewUI.saved.get(i) || "Phone");
  renewUI.editing = null;
  renewUI.methods.delete(i);
  drafts.delete(i);
  if (sheet.open) sheet.close();
  if (!wasComplete) state.selected = activeRenewals().find((id) => id > i);
  render();
  if (!wasComplete) {
    const segments = document.querySelectorAll(".rn-segments .active");
    orbitCue(segments[segments.length - 1], "fill");
  }
  notify(`${wasComplete ? "跟进记录已更新" : "已记录本次跟进"} · 仅在当前页面生效`);
  const button = $(`[data-ticket="${state.selected}"]`) || $(`[data-tab="${state.renewTab}"]`);
  button?.focus({ preventScroll: true });
}

document.addEventListener("input", (e) => {
  if (e.target.id === "rn-search") {
    renewUI.query = e.target.value;
    const ids = activeRenewals();
    if (!ids.includes(state.selected)) state.selected = ids[0];
    $("#rn-tickets").innerHTML = renewalTickets(ids);
    renderRenewalDetail(ids);
  } else if (e.target.id === "note") {
    $("#rn-count").textContent = `${e.target.value.length} / 300`;
  }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "rn-within") {
    renewUI.within = e.target.value;
    renewal();
    $("#rn-within").focus({ preventScroll: true });
  }
});
document.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn || state.view !== "renewal") return;
  const d = btn.dataset;
  if (d.rnStep) {
    const ids = activeRenewals();
    const target = ids[ids.indexOf(state.selected) + Number(d.rnStep)];
    if (target === undefined) return;
    openTicket(target);
    ($(`[data-rn-step="${d.rnStep}"]:enabled`) || $("[data-rn-step]:enabled"))?.focus({
      preventScroll: true,
    });
  } else if (d.rnReset !== undefined || d.rnJump !== undefined) {
    renewUI.within = "all";
    renewUI.query = "";
    if (d.rnJump !== undefined) {
      state.selected = Number(d.rnJump);
      state.renewTab = renewals[state.selected].note ? "done" : "todo";
    }
    renewal();
    if (d.rnJump !== undefined) {
      if (narrow.matches) openTicket(state.selected);
      else $(`[data-ticket="${state.selected}"]`)?.focus({ preventScroll: true });
    } else $("#rn-search").focus();
  } else if (d.rnMethod) {
    renewUI.methods.set(Number(d.idx), d.rnMethod);
    btn.parentElement
      .querySelectorAll("button")
      .forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
  } else if (d.rnEdit !== undefined || d.rnCancel !== undefined) {
    const i = state.selected;
    renewUI.editing = d.rnEdit !== undefined ? i : null;
    drafts.delete(i);
    renewUI.methods.delete(i);
    btn.closest(".rn-entry").outerHTML = renewalEditor(i);
    ($("#note") || $("[data-rn-edit]")).focus({ preventScroll: true });
  }
});

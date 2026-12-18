// Calendar keys are business dates (UTC+8). Slot numbers count half hours after 09:00.
const orbitSchedule = (() => {
  const days = ["一", "二", "三", "四", "五", "六", "日"];
  const kinds = ["视频会议", "电话回访", "上门拜访", "合同跟进"];
  const glyphs = ["Video", "Phone", "MapPin", "FileText"];
  const span = (count, fn) => Array.from({ length: count }, (_, i) => fn(i));
  const clock = (slot) =>
    String(9 + Math.floor(slot / 2)).padStart(2, "0") + (slot % 2 ? ":30" : ":00");
  const hours = (slots) => `${slots / 2} 小时`;
  const date = (d) => new Date(asOf + d * 86400000);
  const dayOfWeek = (d) => (date(d).getUTCDay() + 6) % 7;
  const month = (d) => date(d).getUTCMonth() + 1;
  const monthDay = (d) => date(d).getUTCDate();
  const md = (d) => `${month(d)}月${monthDay(d)}日`;
  const named = (d) => `${md(d)} · 周${days[dayOfWeek(d)]}`;
  const isoOffset = (iso) => (Date.parse(iso + "T00:00:00Z") - asOf) / 86400000;
  const slots = span(18, clock);
  const people = [...new Set([...owners, scenarios.renewal.person])];
  const followUp = people.indexOf(scenarios.renewal.person);
  const events = [];
  // Explicit appointments keep seed data reproducible and independent of host time.
  function add(day, start, len, kind, source, title) {
    const item = source < 0 ? renewals[-1 - source] : leads[source];
    events.push({
      id: events.length,
      day,
      start,
      len,
      kind,
      client: item.client,
      title,
      owner: source < 0 ? followUp : people.indexOf(item.owner),
    });
  }
  add(-6, 3, 3, 2, 2, "服务需求调研");
  add(-5, 8, 3, 0, 7, "交付范围对齐");
  add(-4, 1, 2, 1, -2, "采购回访");
  add(-4, 7, 3, 0, 1, "年度预算沟通");
  add(-3, 2, 4, 2, 9, "现场产品演示");
  add(-3, 10, 2, 1, -4, "确认服务周期");
  add(-2, 4, 2, 0, 10, "客户启用培训");
  add(0, 1, 2, 1, -1, "续费报价确认");
  add(0, 4, 2, 0, 0, "团队扩容沟通");
  add(0, 9, 3, 2, 3, "组织授权演示");
  add(0, 14, 2, 3, 7, "合同条款复核");
  add(1, 0, 3, 0, 1, "增购方案讨论");
  add(1, 5, 2, 1, -2, "采购进度回访");
  add(1, 10, 4, 2, 6, "验收流程演练");
  add(2, 2, 4, 2, 8, "合同流程访谈");
  add(2, 8, 2, 3, 9, "确认签署人");
  add(2, 12, 3, 0, 2, "数据服务演示");
  add(2, 16, 2, 1, -3, "席位需求确认");
  add(3, 0, 2, 3, -4, "服务周期复核");
  add(3, 3, 3, 0, 4, "扩容方案评审");
  add(3, 11, 2, 1, -5, "采购单回访");
  add(3, 14, 3, 0, 10, "使用培训");
  add(4, 1, 3, 0, 5, "年度服务总结");
  add(4, 6, 2, 1, 11, "上线回访");
  add(4, 10, 3, 3, 8, "合同初稿确认");
  add(4, 15, 2, 1, -6, "预算进度回访");
  add(5, 3, 3, 2, 0, "试用现场答疑");
  add(5, 12, 2, 0, 6, "技术方案评审");
  add(6, 9, 2, 1, -7, "续费意向回访");
  add(7, 1, 3, 0, 9, "财务评审");
  add(7, 9, 3, 2, 3, "多团队部署演练");
  add(8, 5, 2, 1, -5, "报价复核");
  add(9, 12, 3, 0, 4, "企业空间培训");
  add(10, 2, 2, 3, -6, "续费确认");
  add(11, 10, 3, 0, 10, "交付回访");
  add(13, 4, 2, 1, -8, "确认席位数量");
  const view = { day: 0, mode: "week", owner: "all", month: 0 };
  const byTime = (a, b) => a.day - b.day || a.start - b.start || a.id - b.id;
  const monday = () => view.day - dayOfWeek(view.day);
  const matches = (e) => view.owner === "all" || Number(view.owner) === e.owner;
  const entries = () => events.filter(matches).sort(byTime);
  const occurs = (e, first) => e.day >= first && e.day < first + 7;
  const period = (e) => `${clock(e.start)}–${clock(e.start + e.len)}`;
  const brief = (e) =>
    `${named(e.day)} ${period(e)} ${clients[e.client]} ${e.title} · ${kinds[e.kind]} · ${people[e.owner]}`;
  const totalSlots = (list) => list.reduce((sum, e) => sum + e.len, 0);
  const nextMonth = (d, n) =>
    Math.round((Date.UTC(date(d).getUTCFullYear(), month(d) - 1 + n, 1) - asOf) / 86400000);

  function miniCalendar(list) {
    const first = nextMonth(view.month, 0);
    const from = first - dayOfWeek(first);
    const count = Math.ceil((nextMonth(first, 1) - from) / 7) * 7;
    const busy = new Set(list.map((e) => e.day));
    return `<div class="sc-month">
      <div class="sc-heading"><h3>${date(first).getUTCFullYear()} 年 ${month(first)} 月</h3>
      <button class="icon-btn" data-sc="prev-month" aria-label="上个月">${icon("ChevronLeft", 16)}</button>
      <button class="icon-btn" data-sc="next-month" aria-label="下个月">${icon("ChevronRight", 16)}</button></div>
      <div class="sc-dates">${days.map((d) => `<span>${d}</span>`).join("")}
      ${span(count, (i) => {
        const d = from + i;
        return `<button data-sc="pick" data-offset="${d}" class="${d >= monday() && d < monday() + 7 ? "sc-in-week" : ""} ${month(d) !== month(first) ? "sc-faint" : ""}" aria-pressed="${d === view.day}" aria-label="${named(d)}${busy.has(d) ? "，有日程" : ""}">
          <span>${monthDay(d)}${busy.has(d) ? "<i></i>" : ""}</span></button>`;
      }).join("")}</div></div>`;
  }

  function weekStats(list) {
    const total = totalSlots(list);
    return `<section class="sc-stats">
      <div class="sc-heading"><h3>本周安排</h3><span>${hours(total)}</span></div>
      <div class="sc-meters">${kinds
        .map((k, i) => {
          const part = list.filter((e) => e.kind === i);
          const duration = totalSlots(part);
          return `<div class="sc-meter sc-t${i}"><span>${icon(glyphs[i], 15)}${k}</span>
          <span class="sc-rail"><i style="width:${total ? (duration / total) * 100 : 0}%"></i></span>
          <b>${duration / 2} h</b></div>`;
        })
        .join("")}</div></section>`;
  }

  function listRow(e, inset) {
    return `<button ${inset === true ? "data-inset-row" : ""} class="sc-entry sc-t${e.kind}" data-sc="details" data-id="${e.id}" aria-label="${esc(brief(e))}">
      <span class="sc-time"><b>${clock(e.start)}</b><span>${clock(e.start + e.len)}</span></span>
      <span class="sc-text"><b>${clients[e.client]} · ${esc(e.title)}</b>
      <small>${icon(glyphs[e.kind], 13)}${kinds[e.kind]}<i></i>${people[e.owner]}</small></span>
      ${icon("ChevronRight", 15)}</button>`;
  }
  function selectedDay(list) {
    return `<section class="sc-focus">
      <div class="sc-heading"><h3>${view.day === 0 ? "今日安排" : named(view.day)}</h3><span>${list.length} 项</span>
      <button data-sc="new" class="icon-btn" aria-label="为${named(view.day)}新增日程">${icon("Plus", 16)}</button></div>
      ${list.length ? list.map((e) => listRow(e, true)).join("") : `<div class="sc-free">${icon("CalendarDays", 22)}当日暂无安排</div>`}
      </section>`;
  }

  function availability(list) {
    // Only illustrate gaps in the displayed calendar. This is not a live booking check.
    const group = people.flatMap((name, owner) => {
      if (view.owner !== "all" && Number(view.owner) !== owner) return [];
      const assigned = list.filter((e) => e.owner === owner);
      const gaps = [];
      let start = 0;
      for (const item of [...assigned, { start: 18, len: 0 }]) {
        if (item.start - start >= 2) gaps.push(start);
        start = item.start + item.len;
      }
      return [
        `<div class="sc-person"><span>${name}</span>
        ${
          gaps.length
            ? gaps
                .slice(0, 3)
                .map(
                  (slot) => `<button data-sc="slot" data-start="${slot}" data-owner="${owner}"
          aria-label="为${name}在${named(view.day)} ${clock(slot)} 新增日程">${clock(slot)}</button>`,
                )
                .join("")
            : `<small>无连续一小时空档</small>`
        }
      </div>`,
      ];
    });
    return `<section class="sc-availability">
      <div class="sc-heading"><h3>推荐空档</h3><span>${md(view.day)} · 每次 1 小时</span></div>
      ${group.join("")}
    </section>`;
  }

  // Allocate independent lanes for parallel appointments. Only a repeat owner blocks a booking.
  function lanes(items) {
    const groups = [];
    for (const item of items) {
      let group = groups.at(-1);
      if (!group || item.start >= group.end) {
        group = { end: 0, until: [], events: [] };
        groups.push(group);
      }
      let lane = group.until.findIndex((stop) => stop <= item.start);
      if (lane === -1) lane = group.until.length;
      const stop = item.start + item.len;
      group.until[lane] = stop;
      group.end = Math.max(group.end, stop);
      group.events.push({ item, lane });
    }
    return groups.flatMap((g) => g.events.map((x) => ({ ...x, width: g.until.length })));
  }
  function block({ item: e, lane, width }) {
    return `<button class="sc-block sc-t${e.kind} ${e.len === 1 ? "sc-short" : ""}" data-sc="details" data-id="${e.id}"
      title="${esc(brief(e))}" aria-label="${esc(brief(e))}"
      style="--sc-top:${e.start};--sc-length:${e.len};--sc-lane:${lane};--sc-width:${width}">
      <b>${clients[e.client]}<span> · ${esc(e.title)}</span></b>
      <small>${icon(glyphs[e.kind], 13)}<span>${period(e)}</span></small>
      <span class="sc-extra">${kinds[e.kind]}<span> · ${people[e.owner]}</span></span>
    </button>`;
  }
  function dayButton(d, count) {
    return `<button data-sc="pick" data-offset="${d}" class="sc-date ${d === 0 ? "sc-today" : ""}" aria-pressed="${d === view.day}" aria-label="${named(d)}，${count} 项日程">
      <span>周${days[dayOfWeek(d)]}</span><b>${monthDay(d)}</b>${count ? `<i>${count}</i>` : ""}
    </button>`;
  }
  function week(daysList) {
    return `<div class="sc-days"><div class="sc-zone">UTC+8</div>${daysList.map(({ d, items }) => dayButton(d, items.length)).join("")}</div>
      <div class="sc-grid">
        <div class="sc-labels">${span(10, (i) => `<span>${clock(2 * i)}</span>`).join("")}</div>
        ${daysList
          .map(
            ({
              d,
              items,
            }) => `<div class="sc-column ${d === view.day ? "sc-selected" : ""} ${dayOfWeek(d) >= 5 ? "sc-weekend" : ""}">
          ${lanes(items).map(block).join("")}
        </div>`,
          )
          .join("")}
      </div>
      <div class="sc-key">${kinds.map((name, i) => `<span class="sc-t${i}"><i></i>${name}</span>`).join("")}</div>`;
  }
  function agenda(daysList) {
    return `<div class="sc-agenda">${daysList
      .map(
        ({ d, items }) => `<section class="sc-agenda-day">
      <div class="sc-heading">
        <h3>${named(d)}</h3>
        ${d === 0 ? "<strong>今天</strong>" : ""}
        <span>${items.length ? items.length + " 项" : "暂无安排"}</span>
        <button data-sc="new" data-offset="${d}" class="icon-btn" aria-label="为${named(d)}新增日程">${icon("Plus", 16)}</button>
      </div>
      ${items.map((e) => listRow(e, false)).join("")}</section>`,
      )
      .join("")}</div>`;
  }
  function render() {
    const list = entries(),
      first = monday();
    const current = list.filter((e) => occurs(e, first));
    const daysList = span(7, (i) => ({
      d: first + i,
      items: current.filter((e) => e.day === first + i),
    }));
    const selected = daysList[dayOfWeek(view.day)].items;
    const compact = `${md(first)} – ${md(first + 6)}`;
    $("#content").innerHTML = `<div class="sc-calendar">
      <div class="sc-layout">
        <section class="sc-main" data-mode="${view.mode}">
          <div class="sc-controls">
            <div class="sc-nav">
              <button data-sc="today">今天</button>
              <button class="icon-btn" data-sc="prev" aria-label="上一周">${icon("ChevronLeft", 17)}</button>
              <button class="icon-btn" data-sc="next" aria-label="下一周">${icon("ChevronRight", 17)}</button>
              <h2 aria-live="polite"><span>${date(first).getUTCFullYear()}年</span>${compact}</h2>
              <small>${current.length} 项</small>
            </div>
            <div class="sc-tools">
              <select aria-label="按日程负责人筛选" id="sc-people">
                <option value="all">全部负责人</option>${options(people, view.owner)}
              </select>
              <div class="sc-switch">
                <button data-sc="week" aria-pressed="${view.mode === "week"}">${icon("CalendarRange", 15)}周视图</button>
                <button data-sc="agenda" aria-pressed="${view.mode === "agenda"}">${icon("List", 16)}日程</button>
              </div>
            </div>
          </div>
          ${view.mode === "week" ? week(daysList) : agenda(daysList)}
          ${view.mode === "week" ? `<div class="sc-narrow">${selectedDay(selected)}</div>` : ""}
        </section>
        <aside class="sc-side">
          ${miniCalendar(list)}
          ${weekStats(current)}
        </aside>
          ${view.mode === "week" ? `<aside class="sc-agenda-side">${selectedDay(selected)}${availability(selected)}</aside>` : ""}
      </div>
    </div>`;
  }

  function describeEvent(e) {
    return {
      ...e,
      date: dayKey(e.day),
      weekday: "周" + days[dayOfWeek(e.day)],
      period: period(e),
      kindLabel: kinds[e.kind],
      ownerName: people[e.owner],
      glyph: glyphs[e.kind],
    };
  }
  function details(e) {
    if (e) orbitDetails.schedule(describeEvent(e));
  }
  function referenceList(id) {
    const filtered =
      state.catalog || !matches(events[id]) ? events.slice().sort(byTime) : entries();
    const position = filtered.findIndex((item) => item.id === Number(id));
    return { filtered, position };
  }
  function neighbors(id) {
    const { filtered, position } = referenceList(id);
    return {
      index: position + 1,
      total: filtered.length,
      prev: position > 0,
      next: position + 1 < filtered.length,
    };
  }
  function step(id, delta) {
    const { filtered, position } = referenceList(id);
    const e = filtered[position + delta];
    if (!e) return;
    if (!state.catalog && state.view === "schedule") {
      view.day = view.month = e.day;
      render();
    }
    details(e);
  }
  function sample(id = events.find((item) => item.title === "采购进度回访")?.id ?? 7) {
    return describeEvent(events[id] || events[7]);
  }
  function conflict(entry) {
    return events.find(
      (e) =>
        e.id !== entry.id &&
        e.owner === entry.owner &&
        e.day === entry.day &&
        e.start < entry.start + entry.len &&
        entry.start < e.start + e.len,
    );
  }
  function edit(day, item, slot) {
    const owner = slot?.owner ?? (view.owner === "all" ? 0 : Number(view.owner));
    const e = item || {
      title: "",
      day,
      owner,
      kind: 0,
      len: 2,
      client: 0,
      start:
        slot?.start ??
        slots.findIndex((_, i) => i < 17 && !conflict({ day, owner, start: i, len: 2 })),
    };
    dialog(
      item ? "编辑日程" : "新建日程",
      `<form id="sc-form">
      <div class="sc-fields">
        <label class="sc-full">日程主题<input autofocus required maxlength="48" name="title" value="${esc(e.title)}" placeholder="例如，增购方案讨论"></label>
        <label>客户<select name="client">${options(clients, e.client)}</select></label>
        <label>跟进方式<select name="kind">${options(kinds, e.kind)}</select></label>
        <label>日期<input type="date" required name="date" value="${dayKey(day)}" min="1900-01-01" max="2099-12-31"></label>
        <label>负责人<select name="person">${options(people, e.owner)}</select></label>
        <label>开始时间<select name="start">${options(slots, Math.max(0, e.start))}</select></label>
        <label>时长<select name="length">${options(["30 分钟", "1 小时", "1.5 小时", "2 小时", "2.5 小时", "3 小时"], e.len - 1)}</select></label>
        <p class="sc-full sc-validation" role="status"></p>
      </div>
      <footer><button type="button" data-do="close">取消</button>
      <button class="primary" type="submit">${item ? "保存修改" : "添加日程"}</button></footer>
      </form>`,
      "sc-dialog",
    );
    const form = $("#sc-form");
    function preview() {
      const input = Object.fromEntries(new FormData(form));
      const event = {
        id: item ? item.id : events.length,
        day: isoOffset(input.date),
        title: input.title.trim(),
        client: Number(input.client),
        kind: Number(input.kind),
        owner: Number(input.person),
        start: Number(input.start),
        len: Number(input.length) + 1,
      };
      const clash = conflict(event);
      const message = !form.elements.date.validity.valid
        ? "请选择有效日期。"
        : event.start + event.len > 18
          ? "日程结束时间需在 18:00 以内。"
          : clash
            ? `${people[event.owner]} 在 ${period(clash)} 已有「${clash.title}」，请调整时间或负责人。`
            : "";
      const hint = form.querySelector(".sc-validation");
      hint.classList.toggle("sc-error", !!message);
      hint.textContent = message || `北京时间 ${period(event)} · 仅保存在本次演示中`;
      form.querySelector('[type="submit"]').disabled = !!message || !event.title;
      return message || !event.title ? null : event;
    }
    preview();
    form.oninput = preview;
    form.onsubmit = (evt) => {
      evt.preventDefault();
      const event = preview();
      if (!event) return;
      events[event.id] = event;
      view.day = view.month = event.day;
      if (!matches(event)) view.owner = String(event.owner);
      sheet.close();
      if (state.catalog) {
        orbitCatalog.updateAppointments();
        notify("日程已更新");
        return;
      }
      if (state.view === "renewal") {
        renewal();
        notify("日程已更新");
        return;
      }
      render();
      const target = Array.from(
        document.querySelectorAll(`.sc-calendar [data-id="${event.id}"]`),
      ).find((node) => node.offsetWidth);
      if (target) target.focus();
      notify(item ? "日程已更新" : "日程已添加");
    };
  }

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-sc]");
    if (!trigger) return;
    const { sc, offset, id } = trigger.dataset;
    const d = offset === undefined ? view.day : Number(offset);
    switch (sc) {
      case "new":
        return edit(d);
      case "slot":
        return edit(d, null, {
          owner: Number(trigger.dataset.owner),
          start: Number(trigger.dataset.start),
        });
      case "details":
        return details(events[Number(id)]);
      case "edit":
        return edit(events[Number(id)].day, events[Number(id)]);
      case "week":
      case "agenda":
        view.mode = sc;
        break;
      case "prev-month":
      case "next-month":
        view.month = nextMonth(view.month, sc === "prev-month" ? -1 : 1);
        break;
      case "today":
        view.day = view.month = 0;
        break;
      case "prev":
      case "next":
        view.day += sc === "prev" ? -7 : 7;
        view.month = view.day;
        break;
      case "pick":
        view.day = d;
        view.month = d;
        view.mode = "week";
        break;
      default:
        return;
    }
    render();
    const selector =
      `[data-sc="${sc}"]` + (offset !== undefined ? `[data-offset="${offset}"]` : "");
    if (e.detail === 0) document.querySelector(selector)?.focus({ preventScroll: true });
  });
  document.addEventListener("change", (e) => {
    if (e.target.id !== "sc-people") return;
    view.owner = e.target.value;
    render();
    $("#sc-people").focus({ preventScroll: true });
  });
  const upcoming = () =>
    events
      .filter((e) => e.day >= 0 && e.owner === followUp)
      .sort(byTime)
      .map((e) => ({ id: e.id, day: e.day, client: e.client, title: e.title, time: period(e) }));
  function open(id) {
    const event = events[id];
    if (!event) return;
    view.day = view.month = event.day;
    if (!matches(event)) view.owner = "all";
    render();
    details(event);
  }
  return {
    render,
    upcoming,
    open,
    sample,
    neighbors,
    step,
    appointments: () => events.slice().sort(byTime).map(describeEvent),
  };
})();
function schedule() {
  orbitSchedule.render();
}
function scheduleControls() {
  return `<button class="primary" data-sc="new">${icon("Plus", 16)}新建日程</button>`;
}

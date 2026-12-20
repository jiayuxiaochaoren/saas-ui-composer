// Every physician uses the same clock. Missing sessions do not consume a slot.
const medicalSchedule = (() => {
  const shifts = { all: "全天", am: "上午", pm: "下午" };
  const clock = (hour, minute) =>
    [hour, minute].map((v) => String(v).padStart(2, "0")).join(":");
  const sessions = [8, 9, 10, 11, 14, 15, 16, 17].map((h) => ({
    label: clock(h, 0),
    shift: h < 12 ? "am" : "pm",
    ticks: [0, 20, 40].map((m) => clock(h, m)),
  }));
  const view = { doctor: "", shift: "all", filter: "all", detail: false };
  let context;

  function render(input) {
    if (
      context &&
      (context.dept !== input.dept || context.state !== input.state)
    ) {
      view.detail = false;
      view.doctor = "";
      view.filter = view.shift = "all";
    }
    context = input;
    const { state, dept, icon, escape: esc } = input;
    const hours = sessions.filter(
      (h) => view.shift === "all" || h.shift === view.shift,
    );
    const times = new Set(hours.flatMap((h) => h.ticks));
    const bookings = new Map();
    for (const visit of state.visits) {
      if (visit.status !== "已取消")
        bookings.set(visit.doctor + "/" + visit.time, visit);
    }
    const rows = state.doctors
      .filter((d) => !dept || d.dept === dept)
      .map((doc) => {
        const slots = doc.slots.filter((s) => times.has(s));
        const free = Clinic.free(state, doc.id).filter((s) => times.has(s));
        const visit = (time) => bookings.get(doc.id + "/" + time);
        const kind = (time) => {
          if (!slots.includes(time)) return "off";
          if (visit(time)) return "booked";
          return free.includes(time) ? "free" : "past";
        };
        return { doc, slots, free, visit, kind };
      })
      .filter((r) => r.slots.length);
    const selected =
      rows.find((r) => r.doc.id === view.doctor) ||
      rows.find((r) => r.free.length) ||
      rows[0];
    view.doctor = selected?.doc.id || "";
    const remaining = rows.reduce((n, r) => n + r.free.length, 0);
    const portrait = (doc, size) => avatar(state.doctors.indexOf(doc), size);
    const track = (row) =>
      hours
        .map(({ label, ticks }) => {
          if (!row) return `<span>${label}</span>`;
          return `<span>${ticks
            .map((time) => `<i class="rs-${row.kind(time)}"></i>`)
            .join("")}</span>`;
        })
        .join("");
    const line = ({ doc, free, slots, kind }) => `
      <button type="button" class="rs-line" data-rs-doctor="${esc(doc.id)}"
        aria-controls="roster-detail" aria-pressed="${view.doctor === doc.id}"
        aria-label="查看${esc(doc.dept + doc.name)}的${shifts[view.shift]}号源，可约 ${free.length} 个，共 ${slots.length} 个">
        <span class="rs-person">${portrait(doc, 34)}<span><b>${esc(doc.name)}</b><small>${esc(doc.dept)}</small></span></span>
        <span class="rs-room">${esc(doc.room)}</span>
        <span class="rs-track" aria-hidden="true">${track({ kind })}</span>
        <span class="rs-next">${free[0] || "—"}</span>
        <span class="rs-count"><strong>${free.length || (slots.every((t) => kind(t) === "booked") ? "约满" : "0")}</strong>${icon("ChevronRight", 15)}</span>
      </button>`;
    function detail({ doc, free, slots, visit }) {
      const active = view.filter === "free" ? free : slots;
      const book = (t) =>
        `data-book-doctor="${esc(doc.id)}" data-book-time="${esc(t)}"`;
      const item = (time) => {
        const v = visit(time);
        const t = `<time>${esc(time)}</time>`;
        if (v)
          return `<button type="button" class="rs-slot" data-visit="${esc(v.id)}">${t}
          <span>${esc(v.name)}</span><small>${esc(v.status)}</small>${icon("ChevronRight", 15)}</button>`;
        if (free.includes(time))
          return `<button type="button" class="rs-slot" ${book(time)}>${t}
          <span>可预约</span>${icon("Plus", 16)}</button>`;
        return `<div class="rs-slot">${t}<span>已过时段</span></div>`;
      };
      return `<section class="panel rs-detail" id="roster-detail" data-doctor="${esc(doc.id)}" aria-labelledby="rs-name">
        <button type="button" class="rs-back" data-rs-back>${icon("ArrowLeft", 16)} 返回排班</button>
        <div class="rs-profile">
          ${portrait(doc, 46)}
          <div><h2 id="rs-name">${esc(doc.name)}<small>${esc(doc.title)}</small></h2>
          <p>${esc(doc.dept)} · ${esc(doc.room)}</p></div>
        </div>
        <div class="rs-summary">
          <div><strong>${free.length}</strong> / ${slots.length}<small>${shifts[view.shift]}可约号源</small></div>
          ${free.length ? `<button type="button" class="btn primary" ${book(free[0])}>${icon("Plus", 15)} 约 ${free[0]}</button>` : ""}
        </div>
        <div class="rs-heading"><h3>号源明细</h3>
          <div class="seg" role="group" aria-label="号源状态">${[
            ["all", "全部"],
            ["free", "仅可约"],
          ]
            .map(
              ([key, name]) =>
                `<button type="button" data-rs-filter="${key}" aria-pressed="${view.filter === key}">${name}</button>`,
            )
            .join("")}</div>
        </div>
        <div class="rs-slots">${active.map(item).join("") || `<p class="rs-empty">该时段暂无可约号源</p>`}</div>
      </section>`;
    }
    return `<div class="roster" data-pane="${view.detail && selected ? "detail" : "board"}" data-shift="${view.shift}">
      <div class="rs-layout">
        <section class="panel rs-board" aria-label="今日医生排班">
          <div class="rs-heading">
            <div><h2>出诊时段</h2><p>${rows.length} 位医生出诊 · 可约 ${remaining} 个号源</p></div>
            <div class="seg" role="group" aria-label="出诊时段">${Object.entries(
              shifts,
            )
              .map(
                ([id, name]) =>
                  `<button type="button" data-rs-shift="${id}" aria-pressed="${view.shift === id}">${name}</button>`,
              )
              .join("")}</div>
          </div>
          <div class="rs-legend"><span><i class="rs-free"></i>可预约</span><span><i class="rs-booked"></i>已占用</span>
            <span><i class="rs-past"></i>已过</span><span><i class="rs-off"></i>无排班</span><span>每格 20 分钟</span>
          </div>
          <div class="rs-axis"><span>出诊医生</span><span class="rs-room">诊室</span>
            <div class="rs-track">${track()}</div><span class="rs-next">最早可约</span><span>可约</span></div>
          ${rows.map(line).join("") || '<p class="rs-empty">该时段暂无出诊医生</p>'}
        </section>
        ${selected ? detail(selected) : ""}
      </div>
    </div>`;
  }

  document.addEventListener("click", (event) => {
    const el = event.target.closest(
      ".roster [data-rs-doctor], .roster [data-rs-filter], .roster [data-rs-shift], .roster [data-rs-back]",
    );
    if (!el) return;
    const root = el.closest(".roster");
    const { rsDoctor, rsFilter, rsShift } = el.dataset;
    if (rsDoctor) {
      view.doctor = rsDoctor;
      view.detail = true;
    } else if (rsFilter) view.filter = rsFilter;
    else if (rsShift) {
      view.shift = rsShift;
      view.detail = false;
    } else view.detail = false;
    root.outerHTML = render(context);
    const next = document.querySelector(".roster");
    const target = rsShift
      ? "[data-rs-shift][aria-pressed=true]"
      : rsFilter
        ? "[data-rs-filter][aria-pressed=true]"
        : rsDoctor && !next.querySelector(".rs-board").offsetWidth
          ? "[data-rs-back]"
          : "[data-rs-doctor][aria-pressed=true]";
    next.querySelector(target)?.focus();
  });
  return render;
})();

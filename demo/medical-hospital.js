const hospitalIcons = {
  bed: '<path d="M3 5v15m18 0v-8a3 3 0 0 0-3-3h-6v6M3 15h18"/><circle cx="7.5" cy="10" r="2"/>',
  hospital: '<path d="M5 21V3h14v18M2 21h20M9 21v-5h6v5M9 9h6m-3-3v6"/>',
  pill: '<rect x="7" y="1.5" width="10" height="21" rx="5" transform="rotate(45 12 12)"/><path d="m8.5 8.5 7 7"/>',
  spark:
    '<path d="M10 3Q11 11 19 12Q11 13 10 21Q9 13 1 12Q9 11 10 3ZM19 3v5m-2.5-2.5h5"/>',
};
const Hospital = (() => {
  let selectedZone;
  function route(params) {
    selectedZone =
      ward.zones.find((z) => z.id === params.get("zone")) || ward.zones[0];
  }
  function lookup(q, start = 0) {
    const normalize = (s) => s.toLowerCase().replace(/[ ·]/g, "");
    const text = normalize(q.trim());
    if (!text) return matchRows(state.visits.slice(0, 6));
    const hits = [];
    const locations = new Map(
      ward.beds.map((b) => [b.id, Ward.label(ward, b.id)]),
    );
    const matches = (values) =>
      values.some((v) => v && normalize(v).includes(text));
    const result = (href, name, context, status) =>
      `<a class="other-row hp-hit" href="#${href}"><span><b>${name}</b><small>${context}</small></span><span>${status}</span>${icon("caret-right", 14)}</a>`;
    for (const b of ward.beds)
      if (matches([b.id, locations.get(b.id)]))
        hits.push(() =>
          result(
            "beds?bed=" + b.id,
            icon("bed", 16) + " " + Ward.short(ward, b.id) + " 床",
            locations.get(b.id),
            b.status,
          ),
        );
    for (const p of ward.patients)
      if (matches([p.id, p.name, p.doctor, p.bed, locations.get(p.bed)]))
        hits.push(() =>
          result(
            "admissions?patient=" + p.id,
            esc(p.name) + " · " + p.id,
            locations.get(p.bed) || p.dept + " · " + p.doctor,
            p.status,
          ),
        );
    for (const v of state.visits)
      if (findMatch(v, q)) hits.push(() => matchRows([v]));
    const { visible, html } = medicalPage(hits, {
      label: "全院搜索",
      anchor: start,
      sizes: [8, 16, 24],
      scope: dialog,
      onTurn(first) {
        dialog.querySelector(".matches").innerHTML = lookup(q, first);
      },
    });
    return (visible.map((make) => make()).join("") || empty()) + html;
  }

  const money = (value) =>
    value.toLocaleString("zh-CN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  function metrics(visits, service) {
    const arrivals = visits.filter((v) => v.arrived),
      active = ward.beds.filter((b) => b.status === "在住");
    const free = ward.beds.filter((b) => b.status === "可分配").length;
    const count = visits.filter(waiting).length;
    const slots = Array.from(
      { length: 11 },
      (_, i) =>
        arrivals.filter((v) => Math.floor((clock(v.arrived) - 480) / 15) === i)
          .length,
    );
    const bars = `<span class="mini-bars" aria-hidden="true">${slots.map((n) => `<i style="--h:${Math.max(3, (n / Math.max(1, ...slots)) * 100)}%"></i>`).join("")}</span>`;
    const pace = `<span aria-hidden="true" class="people">${Array.from({ length: Math.min(20, count) }, () => "<i></i>").join("")}</span>`;
    const occupied = `<span aria-hidden="true" class="hp-matrix">${ward.zones
      .map((z) => {
        const zoneBeds = ward.beds.filter(
          (b) => b.zone === z.id && b.status !== "停用",
        );
        const use = zoneBeds.filter((b) => b.status === "在住").length;
        return `<i ${Beds.attr("在住")} style="opacity:${zoneBeds.length ? use / zoneBeds.length : 0.08}"></i>`;
      })
      .join("")}</span>`;
    const lines = `<svg class="hp-contours" viewBox="0 0 220 150" preserveAspectRatio="none" fill="none" stroke="currentColor" aria-hidden="true">${Array.from({ length: 25 }, (_, i) => `<path opacity="${0.11 + i * 0.009}" d="M${i * 6} 158Q${130 + i * 3} ${124 - i * 3} ${160 + i * 3} 74T240 ${i * 4 - 34}"/>`).join("")}</svg>`;
    return `<div class="metrics hp-metrics">
      ${metric("今日净实收", "wallet", "¥" + money(service.net), "", "已退 ¥" + money(service.refund), lines, "billing?view=ledger", "feature hp-cash")}
      ${metric("门诊到诊", "user-check", arrivals.length, "人", "今日预约 " + visits.length + " 人次", bars, "patients?dept=")}
      ${metric("门诊候诊", "clock", count, "人", count ? "最长等待 " + Math.max(...visits.filter(waiting).map(waitTime)) + " 分钟" : "暂无候诊", pace, "queue?dept=&status=候诊中", "warm")}
      ${metric("在院患者", "bed", active.length, "人", "可分配 " + free + " 张床", occupied, "beds?view=map", "cool")}
    </div>`;
  }
  function tasks(service) {
    const count = (s) => ward.patients.filter((p) => p.status === s).length;
    const queue = [
      [
        "bed",
        "待分床申请",
        count("待分床"),
        "人",
        "admissions?status=待分床",
        "var(--accent)",
      ],
      [
        "user-plus",
        "预留待收住",
        count("已预留"),
        "人",
        "beds?view=cards&status=已预留",
        "var(--chart-2-ink)",
      ],
      [
        "spark",
        "待清洁床位",
        ward.beds.filter((b) => b.status === "待清洁").length,
        "张",
        "beds?view=cards&status=待清洁",
        "var(--warning-ink)",
      ],
      [
        "pill",
        "药房待发药",
        service.dispense,
        "张",
        "pharmacy",
        "var(--accent)",
      ],
      [
        "receipt",
        "待结算账单",
        service.unpaid,
        "笔",
        "billing",
        "var(--chart-2-ink)",
      ],
    ];
    return `<section class="panel hp-tasks">${headline("当班待办", `<small>${icon("clock", 15)} 10:30</small>`)}
      ${queue.map(([sym, name, n, unit, url, tone]) => `<a href="#${url}"><span class="metric-icon" style="--tone:${tone}">${icon(sym, 18)}</span>${name}<b>${n}</b><small>${unit}</small>${icon("caret-right", 16)}</a>`).join("")}</section>`;
  }
  function resource(beds) {
    const pick = `<select id="hp-zone" aria-label="选择病区查看床位与今日离床计划" aria-controls="hp-rooms hp-today">${options(
      ward.zones.map((z) => [
        z.id,
        `${z.tower} 号楼 · ${z.floor} 层 · ${z.name}`,
      ]),
      selectedZone.id,
    )}</select>`;
    return `<section class="panel hp-resource">${headline("病区床位", pick + more("beds?zone=" + selectedZone.id, "床位管理"))}
      <div class="hp-keys">${Beds.states.map((s) => `<span>${Beds.dot(s)}${s} <b>${beds.filter((b) => b.status === s).length}</b></span>`).join("")}</div>
      <div class="hp-beds" id="hp-rooms">${Array.from(
        new Set(beds.map((b) => b.room)),
        (room) =>
          `<div><b>${room} 房</b><div>${beds
            .filter((b) => b.room === room)
            .map(
              (b) =>
                `<a href="#beds?bed=${b.id}" ${Beds.attr(b.status)} title="${Ward.short(ward, b.id)} · ${b.status}" aria-label="${Ward.label(ward, b.id)} · ${b.status}">${icon("bed", 18)}${b.number}<span class="hp-bed-state">${b.status}</span></a>`,
            )
            .join("")}</div></div>`,
      ).join("")}</div></section>`;
  }
  function leave(beds) {
    const list = beds
      .filter((b) => b.leave && !b.leaveDay && b.status === "在住")
      .sort((a, b) => a.leave.localeCompare(b.leave));
    return `<section class="panel hp-leave" id="hp-today" aria-live="polite">${headline("今日预计离床", more("beds?view=time&zone=" + selectedZone.id, "周转时间轴"), selectedZone.name)}
      ${list.map((b) => `<a href="#beds?view=time&bed=${b.id}"><time>${b.leave}</time><span></span>${Ward.short(ward, b.id)} 床<b>${esc(ward.patients.find((p) => p.id === b.patient).name)}</b>${icon("caret-right", 15)}</a>`).join("") || empty("本区今日暂无离床计划")}</section>`;
  }
  document.addEventListener("change", (e) => {
    if (e.target.id !== "hp-zone") return;
    selectedZone = ward.zones.find((z) => z.id === e.target.value);
    history.replaceState(null, "", "#hospital?zone=" + selectedZone.id);
    content();
    $("#hp-zone").focus({ preventScroll: true });
  });
  function render() {
    const visits = state.visits.filter((v) => v.status !== "已取消");
    const service = Services.summary();
    const beds = ward.beds.filter((b) => b.zone === selectedZone.id);
    return `${metrics(visits, service)}<div class="dashboard hp-grid">${plot(visits)}${tasks(service)}${resource(beds)}${leave(beds)}${workload(visits)}</div>`;
  }
  function afterRender() {
    document
      .querySelectorAll(".hp-metrics .value")
      .forEach((el, i) => orbitChartIntro.number("hospital-" + i, el));
    orbitChartIntro("hospital-trend", $(".trend"), "trace", ".curves");
    orbitChartIntro("hospital-bars", $(".mini-bars"), "rise", "i");
  }
  function tools() {
    return `<div class="tools"><a class="btn" href="#reports">${icon("chart-line-up", 17)}经营分析</a><a class="btn primary" href="#admissions?status=待入院">${icon("hospital", 17)}办理入院</a></div>`;
  }
  return { lookup, route, render, afterRender, tools };
})();

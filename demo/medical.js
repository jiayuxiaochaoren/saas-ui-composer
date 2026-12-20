// Single simulated morning. Records live only in this page, including user input.
const $ = (s) => document.querySelector(s);
const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
function icon(key, size = 18) {
  const name = symbolsByCommand[key] || key;
  if (hospitalIcons[name])
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${hospitalIcons[name]}</svg>`;
  if (!glyphs[name]) throw new Error("Unknown icon " + key);
  return `<svg width="${size}" height="${size}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${glyphs[name]}</svg>`;
}
let state = Clinic.create(),
  ward = Ward.create(),
  dept = "",
  page = "overview",
  filter = "",
  query = "",
  doctor = "",
  selected = "",
  offset = 0,
  interval = 15;
const dialog = $("#dialog"),
  rail = $("#rail"),
  main = $("#main");
const pages = {
  hospital: ["全院概览", "squares-four", "运营中心"],
  reports: ["经营分析", "chart-line-up", "运营中心"],
  activity: ["操作记录", "list-bullets", "运营中心"],
  overview: ["门诊总览", "pulse", "门诊服务"],
  appointments: ["预约登记", "calendar-check", "门诊服务"],
  queue: ["分诊叫号", "speaker-high", "门诊服务"],
  schedule: ["医生排班", "calendar-dots", "门诊服务"],
  patients: ["就诊档案", "identification-card", "门诊服务"],
  admissions: ["住院管理", "hospital", "住院服务"],
  beds: ["床位管理", "bed", "住院服务"],
  pharmacy: ["药房管理", "pill", "药事与财务"],
  billing: ["收费结算", "receipt", "药事与财务"],
};
const workspaces = {
  hospital: Hospital,
  beds: Beds,
  admissions: Admissions,
  reports: Reports,
  pharmacy: Services,
  billing: Services,
};
function performWard(action, bedId, patientId) {
  try {
    const person = Ward.act(ward, action, bedId, patientId);
    const result = {
      reserve: "已预留",
      undo: "已撤销预留",
      admit: "已收住",
      clean: "清洁已确认，可分配",
      transfer: "转床完成",
      discharge: "已出院，原床待清洁",
    };
    toast(
      [person.name, Ward.label(ward, bedId), result[action]]
        .filter(Boolean)
        .join(" · "),
    );
    renderRail();
    return true;
  } catch (e) {
    toast(e.message);
    return false;
  }
}
const statusTypes = {
  预约中: "blue",
  已叫号: "gold",
  候诊中: "amber",
  接诊中: "teal",
  已完成: "quiet",
  已取消: "quiet",
};
const byId = (id) => state.visits.find((v) => v.id === id);
const doc = (id) => state.doctors.find((d) => d.id === id);
const doctors = () => state.doctors.filter((d) => !dept || d.dept === dept);
const records = () =>
  state.visits.filter((v) => !dept || doc(v.doctor).dept === dept);
const waiting = (v) => v.status === "候诊中";
const busy = (v) => v.status === "接诊中" || v.status === "已叫号";
const clock = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const hhmm = (n) =>
  String(Math.floor(n / 60)).padStart(2, "0") +
  ":" +
  String(n % 60).padStart(2, "0");
const waitTime = (v) => Math.max(0, clock(Clinic.now) - clock(v.arrived));
const queueOrder = (a, b) =>
  a.arrived.localeCompare(b.arrived) || a.id.localeCompare(b.id);
const logo = `<svg class="brand-icon" viewBox="0 0 40 40" fill="currentColor" aria-hidden="true">${[0, 90, 180, 270].map((a, i) => `<path transform="rotate(${a} 20 20)" opacity="${i % 2 ? ".73" : 1}" d="M12 2h9a6 6 0 016 6v6L20 20l-6-6q-2-2-2-6Z"/>`).join("")}<circle cx="20" cy="20" r="3" fill="var(--surface)"/></svg>`;
const avatar = (i, size = 36) =>
  `<img class="avatar" width="${size}" height="${size}" alt="" src="${scenePortrait(i)}">`;
const face = (d) => avatar(state.doctors.indexOf(d));
const badge = (v) =>
  `<span class="tag ${statusTypes[v.status]}">${v.status}</span>`;
const options = (items, val = "") =>
  items
    .map(
      ([k, v]) =>
        `<option value="${esc(k)}" ${k === val ? "selected" : ""}>${esc(v)}</option>`,
    )
    .join("");
const more = (dest, label = "查看全部") =>
  `<a class="more" href="#${dest}">${label}${icon("caret-right", 14)}</a>`;
const empty = (msg = "当前没有符合条件的记录") =>
  `<div class="empty">${icon("tray", 30)}<p>${msg}</p></div>`;
const square = (key, label, sym) =>
  `<button class="square" data-action="${key}" aria-label="${label}" title="${label}">${icon(sym, 20)}</button>`;
const headline = (title, end = "", note = "") =>
  `<div class="headline"><h2>${title}${note ? `<small>${note}</small>` : ""}</h2>${end}</div>`;
const link = (id, label, style = "text") =>
  `<button class="${style}" data-visit="${esc(id)}">${esc(label)}</button>`;
const actions = {
  arrive: "确认报到",
  call: "叫号",
  start: "开始接诊",
  finish: "完成接诊",
  return: "退回候诊",
  recall: "重新叫号",
  cancel: "取消预约",
};
const actionButton = (v, k, caption = actions[k], style = "btn primary") =>
  `<button class="${style}" data-op="${k}" data-id="${v.id}">${caption}</button>`;
let timer;
function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove("show"), 2700);
}
function renderRail() {
  const count = (workspaces[page] ? state.visits : records()).filter(
    waiting,
  ).length;
  const pending = ward.patients.filter((p) =>
    ["待分床", "已预留"].includes(p.status),
  ).length;
  const scroll = rail.scrollTop;
  let group = "";
  rail.innerHTML = `<a class="brand" href="#hospital" aria-label="清和医疗">${logo}<strong>清和医疗</strong></a>
 <nav>${Object.entries(pages)
   .map(([key, [title, sym, section]]) => {
     const label = section !== group ? `<small>${section}</small>` : "";
     group = section;
     const n = key === "queue" ? count : key === "admissions" ? pending : 0;
     return `${label}<a href="#${key}" ${key === page ? 'aria-current="page"' : ""} title="${title}" aria-label="${title}">${icon(sym, 20)}<span>${title}</span>${n ? `<b title="${key === "queue" ? "候诊" : "待入院"}">${n}</b>` : ""}</a>`;
   })
   .join("")}</nav>
 <div class="rail-bottom">
 <a class="clinic-card" href="#schedule"><small>今日排班 ${icon("arrow-up-right", 15)}</small><strong>${doctors().length} 位医生</strong>
 <svg viewBox="0 0 190 78" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.2">
 <path fill="currentColor" opacity=".09" stroke="none" d="M0 45Q27 37 86 54T190 20V78H0Z"/>
 <path d="M-5 72H196M13 72V53m-6 2c0-13 13-21 13 0q0 8-7 8t-6-8Zm22 17V61m-6-1c0-11 12-17 12 0q0 6-6 6t-6-6Zm146 12V48m-6 2c0-16 13-24 13 0q0 9-7 9t-6-9Z"/>
 <path fill="var(--tint)" d="M52 72V39h30V25h8V15h35v10h9v14h22v33Z"/>
 <path d="M82 25h52M82 25v47m52-47v47m-36 0V58h20v14m-10-14v14M93 54h30M52 44h30m52 0h22"/>
 <path stroke-width="3" d="M108 30v14m-7-7h14"/>
 ${[59, 70, 141, 150].map((x) => `<path stroke-width="3" d="M${x} 50v5m0 5v5"/>`).join("")}</svg></a>
 <button class="rail-user" data-action="settings" title="演示设置" aria-label="演示设置">${avatar(10, 35)}<span>林悦<small>运营协调员</small></span>${icon("gear-six", 19)}</button></div>`;
  rail.scrollTop = scroll;
}
function shell() {
  renderRail();
  $("#top").innerHTML =
    `${square("menu", "切换导航", "sidebar")}<span class="crumb">${pages[page][2]} ${icon("caret-right", 13)}</span><strong>${pages[page][0]}</strong>
 <button class="global-find" data-action="search" aria-label="搜索就诊记录">${icon("magnifying-glass")}<span>搜索姓名、编号或床号</span><kbd>⌘ K</kbd></button>
 <span class="sample">${icon("database", 16)} 模拟数据</span>${square("settings", "外观和演示设置", "palette")}`;
  document.title = pages[page][0] + " · 清和医疗";
  main.dataset.view = page;
  const workspace = workspaces[page];
  const tools = wardLogActive()
    ? `<div class="tools"><a class="btn" href="#admissions">住院管理</a><a class="btn primary" href="#beds">床位管理 ${icon("arrow-right", 16)}</a></div>`
    : workspace
      ? workspace.tools?.() || ""
      : `<div class="tools"><select id="scope" aria-label="科室范围">${options([["", "全部科室"], ...Clinic.depts.map((k) => [k, k])], dept)}</select>
 <button class="btn primary" data-action="new">${icon("plus", 17)}新建预约</button></div>`;
  const sub =
    page === "reports"
      ? Reports.subtitle()
      : page === "beds"
        ? Beds.subtitle()
        : "2026 年 6 月 18 日<span>周四</span><i></i>10:30";
  main.innerHTML = `<div class="heading"><div><h1>${pages[page][0]}</h1><p>${sub}</p></div>${tools}</div><div id="content"></div>`;
  content();
}
function content() {
  orbitChartIntro.dispose();
  const render = {
    overview,
    appointments: appointmentsPage,
    queue: queuePage,
    schedule: () => medicalSchedule({ state, dept, icon, escape: esc }),
    patients: filesPage,
    activity: activityPage,
  };
  const workspace = workspaces[page];
  $("#content").innerHTML = workspace ? workspace.render() : render[page]();
  workspace?.afterRender?.();
  if (page === "queue") {
    const row = $('.queue-row[aria-pressed="true"]');
    if (row) {
      const box = $(".queue-rows");
      box.scrollTop = Math.max(
        0,
        row.offsetTop -
          box.offsetTop -
          box.clientHeight / 2 +
          row.offsetHeight / 2,
      );
    }
  }
  if (page === "overview") {
    document
      .querySelectorAll(".metric .value")
      .forEach((n, i) =>
        orbitChartIntro.number("medical-" + i, n, { roll: true }),
      );
    orbitChartIntro("clinic-trend", $(".trend"), "trace", ".curves");
  }
}
function metric(title, sym, value, unit, note, art, href, style = "") {
  return `<a class="metric panel ${style}" href="#${href}"><div><span class="metric-icon">${icon(sym, 19)}</span>${title}${icon("arrow-up-right", 18)}</div>
 <div class="number"><b class="value">${value}</b>${unit}</div><small>${note}</small>${art}</a>`;
}
function tiles(rows) {
  const total = rows.length,
    arrived = rows.filter((v) => v.arrived),
    pending = rows.filter(waiting),
    done = rows.filter((v) => v.status === "已完成").length;
  const longest = pending.length ? Math.max(...pending.map(waitTime)) : 0;
  const pct = arrived.length ? Math.round((done / arrived.length) * 100) : 0;
  const bars = Array.from(
    { length: 12 },
    (_, i) =>
      arrived.filter(
        (v) =>
          Math.floor((clock(Clinic.now) - clock(v.arrived)) / 15) === 11 - i,
      ).length,
  );
  const swirl = `<svg class="swirl" viewBox="0 0 160 154" preserveAspectRatio="none" fill="none" aria-hidden="true">${Array.from({ length: 19 }, (_, i) => `<path d="M ${i * 5} 170 C 70 ${85 - i * 4} 120 ${165 - i * 6} 175 ${12 - i * 2}" stroke="currentColor" stroke-opacity="${0.16 + i * 0.012}"/>`).join("")}</svg>`;
  const stripes = `<span aria-hidden="true" class="mini-bars">${bars.map((n) => `<i style="--h:${Math.max(5, (n / Math.max(1, ...bars)) * 100)}%"></i>`).join("")}</span>`;
  const crowd = `<span aria-hidden="true" class="people">${Array.from({ length: Math.min(20, pending.length) }, () => "<i></i>").join("")}</span>`;
  const completion = `<svg class="ring" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="25"/><circle cx="30" cy="30" r="25" pathLength="100" stroke-dasharray="${pct} 100"/></svg>`;
  return `<div class="metrics">${metric("今日预约", "calendar-check", total, "人次", "待报到 " + rows.filter((v) => v.status === "预约中").length + " 人", swirl, "appointments?status=有效预约", "feature")}
 ${metric("已到诊", "user-check", arrived.length, "人", "到诊率 " + (total ? Math.round((arrived.length / total) * 100) + "%" : "—"), stripes, "patients")}
 ${metric("正在候诊", "clock", pending.length, "人", pending.length ? "最长等待 " + longest + " 分钟" : "暂无候诊", crowd, "queue?status=候诊中", "warm")}
 ${metric("已完成接诊", "check-circle", done, "人", arrived.length ? "占到诊人数 " + pct + "%" : "暂无到诊", completion, "patients?status=已完成", "cool")}</div>`;
}
function plot(rows) {
  const end = clock(Clinic.now),
    start = 8 * 60;
  const bins = Array.from({ length: (end - start) / interval + 1 }, (_, i) => {
    const t = start + i * interval,
      items = rows.filter(
        (v) =>
          v.arrived && clock(v.arrived) >= t && clock(v.arrived) < t + interval,
      );
    return {
      t,
      first: items.filter((v) => v.kind === "初诊").length,
      again: items.filter((v) => v.kind === "复诊").length,
    };
  });
  const max = Math.max(
    4,
    Math.ceil(Math.max(...bins.flatMap((b) => [b.first, b.again])) / 4) * 4,
  );
  const x = (i) => (i * 680) / (bins.length - 1),
    y = (n) => 188 - (n * 180) / max;
  const curve = (k) =>
    bins
      .map((b, i) =>
        i
          ? `C${(x(i - 1) + x(i)) / 2} ${y(bins[i - 1][k])} ${(x(i - 1) + x(i)) / 2} ${y(b[k])} ${x(i)} ${y(b[k])}`
          : `M0 ${y(b[k])}`,
      )
      .join(" ");
  const total = (k) => bins.reduce((a, b) => a + b[k], 0);
  return `<section class="panel plot-panel">${headline("分时到诊", `<div class="seg" aria-label="分组间隔">${[15, 30].map((t) => `<button data-interval="${t}" aria-pressed="${t === interval}">${t} 分钟</button>`).join("")}</div>`)}
 <div class="key"><span><i></i>初诊 <b>${total("first")}</b></span><span><i></i>复诊 <b>${total("again")}</b></span><small>单位 · 人次</small></div>
 <div class="trend">${[0, 1, 2, 3, 4].map((i) => `<div class="gridline" style="top:${(8 + 45 * i) / 1.88}%"><span>${max - (i * max) / 4}</span></div>`).join("")}
 <svg viewBox="0 0 680 188" preserveAspectRatio="none" class="curves" fill="none" aria-hidden="true">${[
   "first",
   "again",
 ]
   .map(
     (
       k,
     ) => `<g class="${k}"><defs><linearGradient id="${k}" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".18"/><stop offset="1" stop-color="currentColor" stop-opacity=".01"/></linearGradient></defs>
 <path fill="url(#${k})" d="${curve(k)}L680 188H0Z"/><path d="${curve(k)}" stroke="currentColor" stroke-width="2.7" vector-effect="non-scaling-stroke"/></g>`,
   )
   .join("")}</svg>
 ${bins
   .map(
     (
       { t, first, again },
       i,
     ) => `<button class="point" data-slot="${t}" style="left:${x(i) / 6.8}%;--size:${100 / (bins.length - 1)}%" aria-label="${hhmm(t)} 初诊 ${first} 复诊 ${again}，查看记录">
 <i style="top:${y(first) / 1.88}%"></i><i style="top:${y(again) / 1.88}%"></i><span class="tip">${hhmm(t)}<br>初诊 ${first} · 复诊 ${again}</span></button>
 ${t % 30 === 0 ? `<span class="axis" style="left:${x(i) / 6.8}%">${hhmm(t)}</span>` : ""}`,
   )
   .join("")}</div></section>`;
}
function workload(rows) {
  const list = (dept ? doctors().map((d) => d.id) : Clinic.depts)
    .map((k) => {
      const group = rows.filter((v) =>
        dept ? v.doctor === k : doc(v.doctor).dept === k,
      );
      return { k, count: group.filter(waiting).length };
    })
    .sort((a, b) => b.count - a.count);
  const total = list.reduce((a, b) => a + b.count, 0);
  return `<section class="panel workload">${headline(dept ? "医生候诊分布" : "科室候诊分布", more("queue", "分诊叫号"))}<div class="load-body">
 <div class="load-head"><b>${total}</b> 人候诊</div>
 <div class="load-track" aria-hidden="true">${list
   .filter((i) => i.count)
   .map(
     ({ count, k }) =>
       `<span style="flex:${count};background:var(--series-${list.findIndex((i) => i.k === k)})"></span>`,
   )
   .join("")}</div>
 ${list.map(({ k, count }, i) => `<a class="load-row" href="#queue?status=候诊中&${dept ? "doctor" : "dept"}=${encodeURIComponent(k)}"><span><i style="background:var(--series-${i})"></i>${dept ? doc(k).name : k}</span><b>${count} 人</b><small>${total ? Math.round((count / total) * 100) + "%" : "—"}</small>${icon("caret-right", 14)}</a>`).join("")}</div></section>`;
}
function roomList() {
  const list = doctors().filter(
    (d) =>
      d.slots.some((t) => t <= "10:30") && d.slots.some((t) => t >= "10:30"),
  );
  return `<section class="panel rooms">${headline("诊室动态", more("schedule", "查看排班"))}<div class="room-list">${
    list
      .map((d) => {
        const active = state.visits.find((v) => v.doctor === d.id && busy(v)),
          count = state.visits.filter(
            (v) => v.doctor === d.id && waiting(v),
          ).length;
        return `<a class="room-row" href="#queue?doctor=${d.id}">${face(d)}<span><b>${d.name}</b><small>${d.dept} · ${d.room}</small></span><small>${count} 人候诊</small>${active ? badge(active) : '<span class="tag quiet">空闲</span>'}</a>`;
      })
      .join("") || empty("目前没有出诊医生")
  }</div></section>`;
}
function overview() {
  const rows = records().filter((v) => v.status !== "已取消");
  const next = rows
    .filter((v) => v.status === "预约中")
    .sort((a, b) => a.time.localeCompare(b.time))
    .slice(0, 6);
  return (
    tiles(rows) +
    `<div class="dashboard">${plot(rows)}${workload(rows)}
 <section class="panel upcoming">${headline("待报到预约", more("appointments?status=预约中"))}${table(next, true)}</section>${roomList()}</div>`
  );
}

const findMatch = (v, q = query) =>
  [v.id, v.name, v.ticket, doc(v.doctor).name, doc(v.doctor).room].some((s) =>
    s.toLowerCase().includes(q.trim().toLowerCase()),
  );
const matchDoctor = (v) => !doctor || v.doctor === doctor;
const blocked = (v) =>
  state.visits.find((a) => a.doctor === v.doctor && busy(a));
const profile = (v) =>
  `<span class="person"><b>${esc(v.name)}</b><small>${v.sex} · ${v.age} 岁 · ${v.kind}</small></span>`;
const doctorLine = (d) =>
  `<span class="doc"><b>${d.name}</b><small>${d.dept} · ${d.room}</small></span>`;
// The workspace and search dialog each own one result set. Only the visible
// slice is paged. Totals, exports and item selection use the original rows.
const pageSizes = new Map();
const pageActions = new WeakMap();
function medicalPage(rows, {
  label,
  anchor = 0,
  sizes = [10, 20, 50],
  size = pageSizes.get(label) || sizes[0],
  compact = false,
  scope = main,
  onTurn,
}) {
  const pager = orbitPagination({
    total: rows.length,
    page: Math.floor(anchor / size) + 1,
    sizes, size, label, compact,
  });
  pageActions.set(scope, (control, resize) => {
    const nextSize = resize ? +control.value : pager.size;
    if (!sizes.includes(nextSize)) return;
    const first = resize ? pager.start : (+control.dataset.pageTo - 1) * nextSize;
    if (!resize && (first === pager.start || first < 0 || first >= rows.length)) return;
    pageSizes.set(label, nextSize);
    onTurn(first, nextSize, resize);
  });
  return {
    visible: rows.slice(pager.start, pager.end),
    start: pager.start,
    html: rows.length > sizes[0] ? pager.html : "",
  };
}
function turnMedicalPage(e) {
  const resize = e.type === "change";
  const control = e.target.closest(resize ? "[data-page-size]" : "[data-page-to]");
  if (!control?.closest(".orbit-pager") || control.disabled || control.hasAttribute("aria-current")) return;
  const scope = control.closest("dialog") || main;
  const step = control.dataset.pageStep;
  pageActions.get(scope)?.(control, resize);
  const target = scope.querySelector(resize ? "[data-page-size]" :
    `[data-page-step="${step}"]:enabled`) ||
    scope.querySelector(".orbit-pager [aria-current=page]");
  if (!target) return;
  target.focus({ preventScroll: true });
  // Keep keyboard focus visible, bring the new rows into view on pointer paging.
  if (!resize && e.detail && scope === dialog) dialog.scrollTop = 0;
  else if (!resize && e.detail && !target.closest(".ad-picker,.svc-list,.mr-rank"))
    target.closest(".panel")?.scrollIntoView({ block: "start" });
  else target.scrollIntoView({ block: "nearest" });
}
document.addEventListener("click", turnMedicalPage);
document.addEventListener("change", turnMedicalPage);

function directoryPage(rows) {
  const result = medicalPage(rows, {
    label: wardLogActive() ? "住院操作记录" : pages[page][0],
    anchor: offset,
    onTurn(start) {
      offset = start;
      content();
    },
  });
  offset = result.start;
  history.replaceState({ medicalList: { page, dept, filter, doctor, query, offset } }, "", location.href);
  return result;
}
function table(rows, compact = false) {
  if (!rows.length) return empty(compact ? "暂无待报到预约" : undefined);
  return `<div class="table-wrap"><table class="visits ${compact ? "compact" : ""}"><thead><tr>
 <th>预约时间</th><th>就诊人</th><th>科室 / 医生</th>${compact ? "" : "<th>预约渠道</th><th>候诊号</th>"}<th>状态</th><th>操作</th></tr></thead>
 <tbody>${rows
   .map(
     (
       v,
     ) => `<tr><td><b>${v.time}</b>${compact ? "" : `<small>${v.id}</small>`}</td>
 <td><button class="person-link" data-visit="${v.id}">${profile(v)}</button></td>
 <td>${doctorLine(doc(v.doctor))}</td>
 ${compact ? "" : `<td>${v.channel}</td><td>${v.ticket || "—"}</td>`}
 <td>${v.status === "预约中" && v.time < Clinic.now ? '<span class="tag amber">已过时段</span>' : badge(v)}</td>
 <td>${v.status === "预约中" ? actionButton(v, "arrive", "报到", "btn mini") : busy(v) || waiting(v) ? `<a href="#queue?id=${v.id}" class="text">去分诊</a>` : link(v.id, "详情")}</td></tr>`,
   )
   .join("")}
 </tbody></table></div>`;
}
const searchBox = (placeholder = "姓名、编号或候诊号") =>
  `<label class="find">${icon("magnifying-glass", 17)}<input type="search" id="query" aria-label="查找记录" value="${esc(query)}" placeholder="${placeholder}"></label>`;
const doctorFilter = () =>
  `<select aria-label="选择医生" id="doctor">${options([["", "全部医生"], ...doctors().map((d) => [d.id, d.name])], doctor)}</select>`;
function tabs(list, items) {
  return `<div class="tabs">${list.map((k) => `<button data-filter="${k}" aria-pressed="${filter === k}">${k || "全部"} <small>${items.filter((v) => !k || k === v.status).length}</small></button>`).join("")}</div>`;
}
function appointmentsPage() {
  const rows = records().filter((v) => matchDoctor(v) && findMatch(v));
  const priority = ["预约中", "候诊中", "已叫号", "接诊中", "已完成", "已取消"];
  const list = rows
    .filter((v) =>
      filter === "有效预约"
        ? v.status !== "已取消"
        : !filter || filter === v.status,
    )
    .sort(
      (a, b) =>
        priority.indexOf(a.status) - priority.indexOf(b.status) ||
        a.time.localeCompare(b.time),
    );
  const { visible, html } = directoryPage(list);
  return `<section class="panel directory"><div class="filters">${searchBox()}${doctorFilter()}<button class="text" data-action="clear">重置筛选</button>
 <span class="countnote">${list.length} 条记录</span></div>
 ${filter === "有效预约" ? `<div class="active-appointments">仅展示有效预约 · 已排除取消记录<button class="text" data-action="clear">查看全部</button></div>` : ""}${tabs(["", ...priority], rows)}
 ${table(visible)}${html}</section>`;
}
function timeline(v) {
  return `<ol class="timeline">${state.logs
    .filter((l) => l.visit === v.id)
    .map(
      (l) =>
        `<li><time>${l.time}</time><span>${l.action}</span><small>${l.actor}</small></li>`,
    )
    .join("")}</ol>`;
}
function summary(v) {
  const d = doc(v.doctor);
  return `<div class="identity"><span class="initial">${esc(Array.from(v.name)[0])}</span>${profile(v)}${badge(v)}</div>
 <div class="facts">${[
   ["就诊编号", v.id],
   ["预约渠道", v.channel],
   ["预约时间", v.time],
   ["报到时间", v.arrived || "未报到"],
 ]
   .map(([key, value]) => `<div><small>${key}</small><b>${value}</b></div>`)
   .join("")}</div>
 <div class="assigned">${face(d)}${doctorLine(d)}<small>${d.title}</small></div>`;
}
function recordActions(v) {
  if (v.status === "预约中")
    return (
      actionButton(v, "cancel", "取消预约", "btn danger") +
      actionButton(v, "arrive")
    );
  if (busy(v) || waiting(v))
    return `<a class="btn primary" href="#queue?id=${v.id}" data-open-queue>查看分诊 ${icon("arrow-right", 16)}</a>`;
  return '<button class="btn" data-action="close">关闭</button>';
}
function queueControls(v) {
  const current = blocked(v);
  if (waiting(v) && current)
    return `<div class="busy-note">${icon("info", 19)}<span>${doc(v.doctor).name}医生当前${current.status}，请先处理 ${current.ticket}。</span><button data-focus-id="${current.id}" class="text">查看号码</button></div>`;
  if (waiting(v)) return actionButton(v, "call", "叫号 · " + v.ticket);
  if (v.status === "已叫号")
    return (
      actionButton(v, "return", "退回候诊", "btn") +
      actionButton(v, "recall", "重新叫号", "btn") +
      actionButton(v, "start")
    );
  return actionButton(v, "finish");
}
function queuePage() {
  const rows = records()
    .filter((v) => (waiting(v) || busy(v)) && matchDoctor(v) && findMatch(v))
    .sort(queueOrder);
  const list = rows.filter((v) => !filter || filter === v.status);
  const selectedVisit =
    list.find((v) => v.id === selected) ||
    list.find((v) => waiting(v) && !blocked(v)) ||
    list[0];
  selected = selectedVisit?.id || "";
  return `<div class="queue-layout"><section class="panel queue-list">
 <div class="filters">${searchBox()}${doctorFilter()}</div>${tabs(["", "候诊中", "已叫号", "接诊中"], rows)}
 <div class="queue-rows">${
   list
     .map(
       (
         v,
       ) => `<button class="queue-row" data-select="${v.id}" aria-pressed="${v.id === selected}">
 <strong>${v.ticket}</strong><span><b>${esc(v.name)}</b><small>${doc(v.doctor).name} · ${doc(v.doctor).room}</small></span>
 <span>${badge(v)}<small>${waiting(v) ? "等待 " + waitTime(v) + " 分钟" : v.arrived + " 报到"}</small></span>${icon("caret-right", 14)}</button>`,
     )
     .join("") || empty("当前队列为空")
 }</div></section>
 ${selectedVisit ? queueDetail(selectedVisit) : `<div class="panel">${empty("没有待处理的号码")}<div class="center">${more("appointments", "去预约登记")}</div></div>`}</div>`;
}
function queueDetail(v) {
  const d = doc(v.doctor),
    others = records()
      .filter((r) => r.doctor === d.id && r.id !== v.id && waiting(r))
      .sort(queueOrder);
  return `<section id="queue-detail" data-key="${v.id}" class="panel" tabindex="-1">
 <div class="ticket"><div><small>当前号码 · ${d.dept}</small><strong>${v.ticket}</strong></div>
 <div><b>${d.room}</b><span>${waiting(v) ? "已等待 " + waitTime(v) + " 分钟" : v.status}</span></div></div>
 <div class="detail-actions">${queueControls(v)}</div><div class="details">${summary(v)}</div></section>
 <div class="queue-extra"><section class="panel">${headline(v.ticket + " · 就诊动态")}${timeline(v)}</section>
 <section class="panel">${headline(d.room + " · 其他候诊", "", others.length + " 人")}${others.map((o) => `<button class="other-row" data-focus-id="${o.id}"><b>${o.ticket}</b> ${esc(o.name)}<small>等待 ${waitTime(o)} 分钟</small>${icon("caret-right", 15)}</button>`).join("") || empty("该诊室没有其他候诊人")}</section></div>`;
}
function filesPage() {
  const rows = records()
    .filter((v) => v.arrived && matchDoctor(v) && findMatch(v))
    .sort((a, b) => queueOrder(b, a));
  const list = rows.filter((v) => !filter || v.status === filter);
  const { visible, html } = directoryPage(list);
  return `<section class="panel directory"><div class="filters">${searchBox()}${doctorFilter()}<button class="text" data-action="clear">重置筛选</button><span class="countnote">按报到时间倒序</span></div>
 ${tabs(["", "候诊中", "已叫号", "接诊中", "已完成"], rows)}
 <div class="file-list">${
   visible
     .map(
       (v) =>
         `<button class="file-row" data-visit="${v.id}"><strong>${v.ticket}</strong>${profile(v)}<div><b>${v.id}</b><small>${v.arrived} 报到</small></div>${doctorLine(doc(v.doctor))}${badge(v)}${icon("caret-right", 16)}</button>`,
     )
     .join("") || empty()
 }</div>
 ${html}</section>`;
}
const wardLogActive = () =>
  page === "activity" &&
  new URLSearchParams(location.hash.split("?")[1]).get("view") === "wards";
function wardActivity() {
  const patients = new Map(ward.patients.map((p) => [p.id, p]));
  const labels = new Map();
  const location = (id) => {
    if (!labels.has(id)) labels.set(id, Ward.label(ward, id));
    return labels.get(id);
  };
  const search = query.trim().toLowerCase();
  const list = ward.events
    .filter((event) => !filter || event.action === filter)
    .map((event) => {
      const person = patients.get(event.patient);
      const path = event.bed
        ? event.bed.split(" → ").map(location)
        : ["申请 " + ward.zones.find((z) => z.id === person.zone).name];
      return { person, path, event };
    })
    .filter(({ person, path, event }) =>
      [person?.name, event.patient, event.actor, ...path]
        .join(" ")
        .toLowerCase()
        .includes(search),
    );
  const types = [...new Set(ward.events.map((e) => e.action))];
  const { visible, html } = directoryPage(list);
  return `<section class="panel directory"><div class="filters">${searchBox("姓名、住院号、病区或床号")}
    <select id="event-type" aria-label="住院操作类型">${options([["", "全部操作"], ...types.map((t) => [t, t])], filter)}</select>
    <button class="text" data-action="clear">重置筛选</button><span class="countnote">当班共 ${list.length} 条操作</span></div>
    <div class="file-list">${
      visible
        .map(
          ({ person, path, event: e }) =>
            `<a class="file-row ward-log" href="#${person ? "admissions?patient=" + e.patient : "beds?bed=" + e.bed}">
        <time>${e.time}</time><b>${e.action}</b>
        <span>${person ? esc(person.name) : "床位"}<small>${e.patient || Ward.short(ward, e.bed)}</small></span>
        <span>${path.map(esc).join("<br>→ ")}</span><span>${esc(e.actor)}<small>操作人</small></span>${icon("caret-right", 16)}</a>`,
        )
        .join("") || empty()
    }</div>${html}</section>`;
}
function activityPage() {
  const inpatient = wardLogActive();
  const switcher = `<div class="tabs activity-tabs" role="group" aria-label="记录范围">
    <button data-log-area="clinic" aria-pressed="${!inpatient}">门诊服务</button>
    <button data-log-area="wards" aria-pressed="${inpatient}">住院与床位</button>
    </div>`;
  return switcher + (inpatient ? wardActivity() : clinicActivity());
}
function clinicActivity() {
  const ids = new Set(
    records()
      .filter((v) => findMatch(v))
      .map((v) => v.id),
  );
  const list = state.logs.filter(
    (l) => ids.has(l.visit) && (!filter || l.action === filter),
  );
  const { visible, html } = directoryPage(list);
  return `<section class="panel directory"><div class="filters">${searchBox()}<select id="event-type" aria-label="操作类型">${options([["", "全部操作"], ...Object.values(Clinic.actions).map((t) => [t, t])], filter)}</select>
 <button class="text" data-action="clear">重置筛选</button><span class="countnote">共 ${list.length} 条操作</span></div>
 <div class="file-list">${
   visible
     .map((l) => {
       const v = byId(l.visit);
       return `<button class="file-row log-row" data-visit="${v.id}"><span><b>${l.time}</b><small>${l.id}</small></span><b>${l.action}</b>
 <span>${esc(v.name)}<small>${v.id}</small></span>${doctorLine(doc(v.doctor))}<span>${l.actor}<small>操作人</small></span>${icon("caret-right", 16)}</button>`;
     })
     .join("") || empty()
 }</div>${html}</section>`;
}
function openDialog(title, body, cls = "") {
  dialog.className = cls;
  dialog.innerHTML = `<header><h2 id="dialog-title">${title}</h2>${square("close", "关闭", "x")}</header>${body}`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function showVisit(v) {
  openDialog(
    `就诊记录${v.ticket ? " · " + v.ticket : ""}`,
    `<div class="details">${summary(v)}</div><h3>就诊动态</h3>${timeline(v)}<footer>${recordActions(v)}</footer>`,
  );
}
function showList(title, items) {
  return openDialog(title, `<div class="matches">${matchRows(items)}</div>`);
}
function matchRows(items) {
  return (
    items
      .map(
        (v) =>
          `<button class="other-row" data-visit="${v.id}"><span>${esc(v.name)}<small>${v.id}</small></span><span>${v.time} · ${doc(v.doctor).name}</span>${badge(v)}${icon("caret-right", 14)}</button>`,
      )
      .join("") || empty()
  );
}
function search() {
  openDialog(
    "查找就诊记录与床位",
    `<input type="search" id="lookup" autofocus placeholder="搜索姓名、编号、候诊号、床号或医生" aria-label="搜索全部科室"><div class="matches">${matchRows(state.visits.slice(0, 6))}</div>`,
  );
}
function booking(id, slot) {
  const d =
    doc(id) ||
    doctors().find((d) => Clinic.free(state, d.id).length) ||
    doctors()[0];
  openDialog(
    "新建预约",
    `<form id="booking">
 <p class="note">6 月 18 日 · 当日预约。仅使用虚构信息，刷新即清除。</p>
 <label>模拟姓名<input name="name" required maxlength="20" placeholder="例如 陈小雨" autocomplete="off"></label>
 <div class="pair"><label>年龄<input name="age" required type="number" min="0" max="120" placeholder="周岁"></label><label>性别<select name="sex" required>${options(
   [
     ["", "请选择"],
     ["女", "女"],
     ["男", "男"],
   ],
 )}</select></label></div>
 <div class="pair"><label>科室<select name="dept">${options(
   Clinic.depts.map((k) => [k, k]),
   d.dept,
 )}</select></label><label>医生<select name="doctor"></select></label></div>
 <div class="pair"><label>预约时段<select name="time" required></select></label><label>就诊类型<select name="kind"><option>初诊</option><option>复诊</option></select></label></div>
 <p role="alert"></p><footer><button type="button" class="btn" data-action="close">取消</button><button class="btn primary" type="submit">确认预约</button></footer></form>`,
  );
  refreshDoctors(d.id, slot);
}
function refreshDoctors(id, time) {
  const f = $("#booking").elements;
  f.doctor.innerHTML = options(
    state.doctors
      .filter((d) => d.dept === f.dept.value)
      .map((d) => [d.id, d.name + " · " + d.room]),
    id,
  );
  refreshTimes(time);
}
function refreshTimes(time) {
  const form = $("#booking"),
    f = form.elements;
  const slots = Clinic.free(state, f.doctor.value);
  f.time.innerHTML = options(
    slots.length ? slots.map((t) => [t, t]) : [["", "已约满"]],
    time,
  );
  f.time.disabled = !slots.length;
  form.querySelector('[type="submit"]').disabled = !slots.length;
  form.querySelector('[role="alert"]').textContent = slots.length
    ? ""
    : "该医生当天暂无可预约时段，请更换医生。";
}
function settings() {
  openDialog(
    "演示设置",
    `<h3>主题配色</h3><div class="choices">${[
      ["teal", "松石青"],
      ["violet", "鸢尾紫"],
      ["glass", "黑透白"],
    ]
      .map(
        ([k, title]) =>
          `<button class="btn" data-theme="${k}" aria-pressed="${document.documentElement.dataset.palette === k}">${title}</button>`,
      )
      .join("")}</div>
 ${Beds.settings()}<p class="note">使用虚构数据。今日工作台固定在 6 月 18 日 10:30，经营分析分为历史日结与当班床位实况。所有操作仅在当前页面模拟，刷新后恢复。</p>
 <footer><a class="btn" href="orbit.html?tool=templates">返回业务模板</a><button class="btn" data-action="reset">恢复初始数据</button></footer>`,
  );
}

function clearFilters() {
  filter = "";
  query = "";
  doctor = "";
  selected = "";
  offset = 0;
}
function route() {
  if (dialog.open) dialog.close();
  const [key, args] = location.hash.slice(1).split("?");
  const params = new URLSearchParams(args);
  page = Object.hasOwn(pages, key) ? key : "hospital";
  workspaces[page]?.route?.(params);
  clearFilters();
  if (workspaces[page] || wardLogActive()) dept = "";
  if (!workspaces[page] && params.has("dept"))
    dept = Clinic.depts.includes(params.get("dept")) ? params.get("dept") : "";
  doctor = doctors().find((d) => d.id === params.get("doctor"))?.id || "";
  filter =
    Object.hasOwn(statusTypes, params.get("status")) ||
    (page === "appointments" && params.get("status") === "有效预约")
      ? params.get("status")
      : "";
  if (history.state?.medicalList?.page === page)
    ({ dept, filter, doctor, query, offset } = history.state.medicalList);
  const v = byId(params.get("id"));
  if (v) {
    selected = v.id;
    if (dept && dept !== doc(v.doctor).dept) dept = "";
  }
  closeRail();
  shell();
  window.scrollTo(0, 0);
  if (page === "queue" && v) focusTicket();
  if (page === "beds" && params.has("bed") && $(".wb-back")?.offsetWidth)
    $(".wb-side")?.scrollIntoView({ block: "start" });
  if (
    page === "admissions" &&
    params.has("patient") &&
    $(".ad-back")?.offsetWidth
  )
    $("#ad-current")?.scrollIntoView({ block: "start" });
}
function focusTicket() {
  const el = $("#queue-detail");
  if (!el) return;
  if (matchMedia("(max-width: 850px)").matches)
    el.scrollIntoView({ block: "start" });
  el.focus({ preventScroll: true });
}
function closeRail() {
  document.body.classList.remove("menu-open");
  $("#scrim").hidden = true;
  $("#workspace").inert = false;
}
function toggleRail() {
  if (innerWidth > 850) {
    document.body.classList.toggle("collapsed");
    return;
  }
  $("#scrim").hidden = false;
  document.body.classList.add("menu-open");
  $("#workspace").inert = true;
  rail.querySelector("[aria-current]").focus();
}
function operate(id, key) {
  const v = byId(id);
  if (key === "cancel" || key === "finish") {
    openDialog(
      key === "cancel" ? "取消这条预约？" : "确认完成接诊？",
      `<p class="note">${esc(v.name)} · ${v.time} · ${doc(v.doctor).name}医生<br>${key === "cancel" ? "取消后将释放该时段的号源。" : "完成后将移出分诊队列，可在就诊档案中查看记录。"}</p>
 <footer><button class="btn" data-action="close">暂不处理</button><button class="btn primary" data-commit="${key}" data-id="${v.id}">${key === "cancel" ? "确认取消" : "确认完成"}</button></footer>`,
    );
    return;
  }
  commit(id, key);
}
function commit(id, key) {
  const fromDialog = dialog.open;
  try {
    const v = Clinic.act(state, id, key);
    if (dialog.open) dialog.close();
    if (page === "queue" && key !== "finish") {
      selected = v.id;
      filter = "";
      query = "";
    }
    renderRail();
    content();
    if (fromDialog && key === "arrive") showVisit(v);
    if (page === "queue" && key !== "finish") focusTicket();
    const msg =
      key === "arrive"
        ? "报到成功 · 候诊号 " + v.ticket
        : actions[key] + "成功 · " + (v.ticket || v.id);
    toast(msg);
  } catch (e) {
    toast(e.message);
  }
}
document.addEventListener("submit", (e) => {
  if (e.target.id !== "booking") return;
  e.preventDefault();
  try {
    const v = Clinic.add(state, Object.fromEntries(new FormData(e.target)));
    if (dept && dept !== doc(v.doctor).dept) dept = doc(v.doctor).dept;
    clearFilters();
    shell();
    showVisit(v);
  } catch (err) {
    e.target.querySelector("[role=alert]").textContent = err.message;
  }
});
document.addEventListener("click", (e) => {
  const el = e.target.closest("button,a");
  if (!el) return;
  const b = el.dataset;
  if (el === $("#scrim")) return closeRail();
  if (el.matches('a[href^="#"]') && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    if (location.hash === el.hash) route();
    else location.hash = el.hash;
    return;
  }
  if (b.action === "menu") return toggleRail();
  if (b.action === "new" || b.bookDoctor)
    return booking(b.bookDoctor, b.bookTime);
  if (b.action === "search") {
    closeRail();
    return search();
  }
  if (b.action === "settings") {
    closeRail();
    return settings();
  }
  if (b.action === "close") return dialog.close();
  if (b.logArea) {
    const dest = b.logArea === "wards" ? "#activity?view=wards" : "#activity";
    if (location.hash !== dest) location.hash = dest;
    return;
  }
  if (b.action === "clear") {
    clearFilters();
    if (wardLogActive()) return content();
    history.replaceState(
      null,
      "",
      "#" + page + (dept ? "?dept=" + encodeURIComponent(dept) : ""),
    );
    content();
    return;
  }
  if (b.action === "reset") {
    openDialog(
      "恢复初始数据？",
      `<p class="note">本次演示中的预约、住院、药房和结算操作都将被清除。</p><footer><button class="btn" data-action="close">取消</button><button class="btn primary" data-action="confirm-reset">确认恢复</button></footer>`,
    );
    return;
  }
  if (b.action === "confirm-reset") {
    dialog.close();
    state = Clinic.create();
    ward = Ward.create();
    pageSizes.clear();
    new Set(Object.values(workspaces)).forEach((w) => w.reset?.());
    dept = "";
    history.replaceState(
      null,
      "",
      workspaces[page] ? "#hospital" : "#overview",
    );
    route();
    toast("已恢复初始数据");
    return;
  }
  if (b.theme) {
    document.documentElement.dataset.palette = b.theme;
    dialog
      .querySelectorAll("[data-theme]")
      .forEach((button) => button.setAttribute("aria-pressed", button === el));
    return;
  }
  if (b.visit) return showVisit(byId(b.visit));
  if (b.commit) return commit(b.id, b.commit);
  if (b.op) return operate(b.id, b.op);
  if (b.interval) {
    interval = Number(b.interval);
    content();
    $(`[data-interval="${interval}"]`).focus({ preventScroll: true });
    return;
  }
  if (b.slot) {
    const t = Number(b.slot),
      list = records().filter(
        (v) =>
          v.arrived && clock(v.arrived) >= t && clock(v.arrived) < t + interval,
      );
    return showList(
      `${hhmm(t)}${t === clock(Clinic.now) ? "" : " – " + hhmm(t + interval - 1)} · 到诊 ${list.length} 人`,
      list,
    );
  }
  if (b.filter !== undefined) {
    filter = b.filter;
    offset = 0;
    selected = "";
    content();
    $(`[data-filter="${filter}"]`).focus({ preventScroll: true });
    return;
  }
  if (b.select || b.focusId) {
    if (b.focusId) {
      filter = "";
      query = "";
    }
    selected = b.select || b.focusId;
    const scroll = $(".queue-rows").scrollTop;
    content();
    $(".queue-rows").scrollTop = scroll;
    if (b.focusId)
      $("[data-select][aria-pressed=true]").scrollIntoView({
        block: "nearest",
      });
    if (innerWidth <= 850 || b.focusId) focusTicket();
    else $("[data-select][aria-pressed=true]").focus({ preventScroll: true });
  }
});
document.addEventListener("change", (e) => {
  const el = e.target;
  if (el.id === "scope") {
    dept = el.value;
    clearFilters();
    history.replaceState(
      null,
      "",
      "#" + page + (dept ? "?dept=" + encodeURIComponent(dept) : ""),
    );
    shell();
    $("#scope").focus({ preventScroll: true });
    return;
  }
  if (el.form?.id === "booking") {
    if (el.name === "dept") refreshDoctors();
    if (el.name === "doctor") refreshTimes();
    return;
  }
  if (el.id === "doctor" || el.id === "event-type") {
    if (el.id === "doctor") doctor = el.value;
    else filter = el.value;
    selected = "";
    offset = 0;
    content();
    $("#" + el.id).focus({ preventScroll: true });
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "query" && !e.isComposing) {
    const pos = e.target.selectionStart;
    query = e.target.value;
    offset = 0;
    selected = "";
    content();
    const input = $("#query");
    input.focus({ preventScroll: true });
    input.setSelectionRange(pos, pos);
  }
  if (e.target.id === "lookup")
    dialog.querySelector(".matches").innerHTML = Hospital.lookup(
      e.target.value,
    );
});
document.addEventListener("keydown", (e) => {
  if (
    e.key === "Escape" &&
    !dialog.open &&
    document.body.classList.contains("menu-open")
  ) {
    closeRail();
    $('[data-action="menu"]').focus();
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && !dialog.open) {
    e.preventDefault();
    search();
  }
});
matchMedia("(max-width: 850px)").addEventListener("change", closeRail);
window.addEventListener("hashchange", route);
route();

window.bindChartHint({ trigger: ".trend .point", tip: ".tip", plot: ".trend", marks: "i" });

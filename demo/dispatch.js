const $ = (q) => document.querySelector(q);
const esc = (val) =>
  String(val ?? "").replace(
    /[&<>"']/g,
    (k) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[k],
  );
function ic(name, size = 18) {
  if (!glyphs[name]) throw Error("未知图标 " + name);
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 256 256" fill="currentColor">${glyphs[name]}</svg>`;
}
const tabs = {
  overview: ["调度总览", "squares-four", "运输调度"],
  dispatch: ["派车工作台", "kanban", "运输调度"],
  orders: ["运单管理", "package", "运输调度"],
  tracking: ["在途追踪", "map-pin", "运输调度"],
  exceptions: ["异常中心", "warning-circle", "运输调度"],
  receipts: ["签收回单", "seal-check", "运输调度"],
  fleet: ["车辆管理", "truck", "运力资源"],
  drivers: ["司机档案", "identification-card", "运力资源"],
  depots: ["仓网管理", "buildings", "运力资源"],
  routes: ["运输线路", "graph", "运力资源"],
  reports: ["经营分析", "chart-line-up", "数据与管理"],
  activity: ["操作记录", "clock", "数据与管理"],
};
const statusClass = {
  异常: "risk",
  待调度: "warn",
  待发车: "wait",
  运输中: "blue",
  已签收: "good",
  空闲: "good",
  维保中: "warn",
  已处理: "good",
  未核验: "warn",
  已核验: "good",
};
const badge = (label) => `<span class="badge ${statusClass[label] || ""}">${esc(label)}</span>`;
const logo = `<svg width="35" height="35" viewBox="0 0 40 40" aria-hidden="true" fill="currentColor"><path d="M1 11 19.5 1 38 11 19.5 21Z"/><path d="M1 15 17.5 24V39L1 30Z" opacity=".64"/><path d="M22 24 38 15V23L22 32ZM22 35 38 26V30L22 39Z"/></svg>`;
const link = (to, label, icon, cls = "btn") =>
  `<a class="${cls}" href="#${to}">${icon ? ic(icon, 16) : ""}${esc(label)}</a>`;
const btn = (key, label, icon, cls = "btn", id = "", extra = "") =>
  `<button type="button" class="${cls}" data-act="${key}" data-id="${esc(id)}" ${extra}>${icon ? ic(icon, 16) : ""}${esc(label)}</button>`;
const square = (key, label, icon, id = "") =>
  btn(key, "", icon, "icon", id, `title="${esc(label)}" aria-label="${esc(label)}"`);
const more = (page, label = "查看全部") =>
  `<a class="text" href="#${page}">${label}${ic("caret-right", 14)}</a>`;
const options = (list, val) =>
  list
    .map(
      ([k, v]) =>
        `<option value="${esc(k)}" ${String(k) === val ? "selected" : ""}>${esc(v)}</option>`,
    )
    .join("");
const empty = (title, extra = "") =>
  `<div class="empty">${ic("tray", 28)}<b>${title}</b>${extra}</div>`;
const head = (label, right = "", count) =>
  `<div class="heading"><h2>${label}${count == null ? "" : `<span class="number">${count}</span>`}</h2>${right}</div>`;
const line = (o) =>
  `<span class="line">${depot(o.from).short}${ic("arrow-right", 15)}${depot(o.to).short}</span>`;
const plateText = (o) => o.plate || "未派车";
const weight = (n) => n.toLocaleString("zh-CN") + " kg";
const match = (obj, q) =>
  !q ||
  obj.some((t) =>
    String(t || "")
      .toLowerCase()
      .includes(q.toLowerCase().trim()),
  );
const matchesOrder = (o, q) =>
  match(
    [
      o.id,
      o.plate,
      vehicle(o.plate)?.driver,
      o.client,
      o.goods,
      depot(o.from).name,
      depot(o.to).name,
    ],
    q,
  );
const summary = () => {
  const signed = ordersWith("已签收"),
    count = signed.filter((o) => o.end <= o.due).length;
  return { signed, count, rate: signed.length ? ((100 * count) / signed.length).toFixed(1) : "—" };
};
const receiptQueue = () => ordersWith("已签收").filter((o) => !o.checked);
const flowCounts = () => ({
  dispatch: ordersWith("待调度").length,
  exceptions: ordersWith("异常").length,
  receipts: receiptQueue().length,
});
let page = "overview",
  params = new URLSearchParams(),
  lastRoute = "",
  lastFocus,
  toastTimer;
const arg = (k) => params.get(k) || "";
function href(target, values = {}) {
  const p = new URLSearchParams(Object.entries(values).filter(([, v]) => v != null && v !== ""));
  return target + (p.size ? "?" + p : "");
}
function go(target, values = {}) {
  const hash = "#" + href(target, values);
  if (location.hash === hash) render(false);
  else location.hash = hash;
}
function query(values) {
  return href(page, { ...Object.fromEntries(params), p: "", ...values });
}
function choose(list) {
  return list.find((o) => o.id === arg("id")) || list[0];
}
function notify(t) {
  $("#toast").textContent = t;
  $("#toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#toast").classList.remove("show"), 2700);
}
function sidebar() {
  const counts = flowCounts();
  let section = "";
  const nav = Object.entries(tabs)
    .map(([k, [label, icon, group]]) => {
      const start = group !== section;
      section = group;
      return `${start ? `<h3>${group}</h3>` : ""}<a href="#${k}" ${k === page ? 'aria-current="page"' : ""} title="${label}" aria-label="${label}">${ic(icon, 19)}<span>${label}</span>${counts[k] ? `<b class="count ${k}">${counts[k]}</b>` : ""}</a>`;
    })
    .join("");
  $("#rail").innerHTML =
    `<div class="brand">${logo}<strong>行川物流</strong>${square("menu", "收起导航", "x")}</div>
    <div class="station">${ic("buildings", 19)}<div>杭州城配中心<small>华东区域 · 杭州</small></div></div>
    <nav>${nav}</nav><div class="foot">
    <button data-act="demo" title="演示设置" aria-label="演示设置">${ic("gear-six")}<span>演示设置</span></button>
    <div class="user"><i>林</i><div>林悦<small>当班调度员</small></div></div></div>`;
  $("#top").innerHTML =
    `<div class="hgroup">${square("menu", "展开或收起导航", "sidebar")}<span class="crumb">${tabs[page][2]}${ic("caret-right", 13)}</span><b>${tabs[page][0]}</b></div>
    <div class="hgroup top-actions"><button class="quick" aria-label="全局搜索" data-act="search">${ic("magnifying-glass", 17)}<span>搜索运单、车牌或司机</span><kbd>⌘ K</kbd></button>
    <button class="demo" data-act="demo">${ic("database", 15)}模拟数据</button>
    <a href="#exceptions" class="icon bell" aria-label="查看异常中心">${ic("bell", 21)}${counts.exceptions ? "<i></i>" : ""}</a></div>`;
}
const descriptions = {
  overview: "6 月 18 日 · 日班",
  dispatch: "按装货仓、载重与可用状态匹配车辆，确认后进入待发车队列",
  orders: "从运单录入、派车到签收，跟进当班运输任务",
  tracking: "点选车辆或地图标记，查看在途运单与最新节点",
  exceptions: "车辆故障或 45 分钟内应送达的异常优先，同级按送达时限排序",
  receipts: "核对签收人、送达时间与随车回执",
  fleet: "查看车辆当前任务、核载和维保状态",
  drivers: "司机与车辆一一绑定，休班期间暂停接单",
  depots: "杭州城配中心 · 6 月 18 日白班",
  reports: "按签收时间统计，运费与直接成本为模拟测算",
  activity: "追溯调度、司机和系统操作，点击运单号核对详情",
};
const exportButton = () =>
  btn("export", "导出", "download-simple", "btn", "", 'aria-label="导出 CSV"');
function pageTitle() {
  if (page === "reports") return dispatchReports.title();
  if (page === "routes") return dispatchRoutes.title();
  const create = ["overview", "dispatch", "orders"].includes(page);
  return `<div class="title"><div><h1>${tabs[page][0]}</h1><p>${descriptions[page]}${["overview", "depots"].includes(page) ? `<span class="tick">${time(db.tick)} 更新</span>` : ""}</p></div>
 <div class="hgroup">${["overview", "orders", "activity", "receipts"].includes(page) ? exportButton() : ""}
 ${create ? btn("new", "新建运单", "plus", "btn primary") : page === "fleet" ? link("dispatch", "前往派车", "kanban", "btn primary") : page === "tracking" ? link("exceptions", "查看异常", "warning-circle") : ""}</div></div>`;
}
function spark(data) {
  const low = Math.min(85, ...data) - 1;
  const points = data.map((p, i) => [4 + 15 * i, 39 - ((p - low) * 35) / (101 - low)]);
  const stroke = points
    .map(([x, y], i) =>
      i ? `C${x - 8} ${points[i - 1][1]} ${x - 7} ${y} ${x} ${y}` : `M${x} ${y}`,
    )
    .join("");
  return `<svg viewBox="0 0 98 42" aria-hidden="true"><defs><linearGradient id="rate" x1="0" y1="0" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".26"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path fill="url(#rate)" d="${stroke} V41 H4Z"/><path d="${stroke}" stroke="currentColor" fill="none" stroke-width="2"/><circle cx="94" cy="${points.at(-1)[1]}" r="3.4" fill="currentColor" stroke="var(--surface)" stroke-width="1.4"/></svg>`;
}
function shiftIntro() {
  const root = $(".shift-metrics");
  if (!root) return;
  for (const [kind, reveal, marks] of [
    ["total", "ring", ".shift-arc"],
    ["waiting", "rise", ".art i"],
    ["travel", "rise", ".art i"],
    ["rate", "trace", ".art svg"],
  ]) {
    const tile = root.querySelector("." + kind);
    orbitChartIntro("shift-" + kind, tile, reveal, marks);
    orbitChartIntro.number("shift-" + kind, tile.querySelector("b"), {
      roll: kind === "total" || kind === "rate",
    });
  }
}
function stats() {
  const { signed, rate, count } = summary(),
    pending = ordersWith("待调度").sort((a, b) => a.due - b.due),
    moving = running(),
    alerts = moving.filter((o) => o.status === "异常").length;
  const completed = db.orders.length ? (100 * signed.length) / db.orders.length : 0;
  const dial = `<svg viewBox="0 0 90 90">
    <circle cx="45" cy="45" r="38" fill="none" stroke="currentColor" opacity=".22" stroke-width="7"/>
    <circle class="shift-arc" cx="45" cy="45" r="38" transform="rotate(-90 45 45)" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" pathLength="100" stroke-dasharray="${completed} 100"/>
    <text x="45" y="51" text-anchor="middle" fill="currentColor" font-size="19" font-weight="600">${Math.round(completed)}%</text>
  </svg>`;
  const kpi = (
    url,
    label,
    icon,
    value,
    unit,
    hint,
    art,
    cls,
    chartLabel,
  ) => `<a class="metric ${cls}" href="#${url}" title="${chartLabel}">
 <span class="k-title">${ic(icon, 18)}${label}</span><b>${value}<small>${unit}</small></b>
 <span class="k-note">${hint}</span><div class="art" role="img" aria-label="${chartLabel}">${art}</div>${ic("arrow-up-right", 16)}</a>`;
  const next = pending.slice(0, 7);
  const heaviest = Math.max(...next.map((o) => o.kg));
  const capacity = Math.max(heaviest, ...db.fleet.map((v) => v.max));
  const mini = next
    .map(
      (o) =>
        `<i class="${o.kg === heaviest ? "heavy" : ""}" style="height:${(o.kg / capacity) * 100}%"></i>`,
    )
    .join("");
  const segments = Array.from(
    { length: db.fleet.length },
    (_, i) => `<i class="${i < alerts ? "flag" : i < moving.length ? "on" : ""}"></i>`,
  ).join("");
  const data = historyDays.map(([, n, ok]) => (ok / n) * 100);
  if (signed.length) data.push(Number(rate));
  return `<div class="metrics shift-metrics">
 ${kpi("orders", "当班运单", "package", db.orders.length, "单", "已签收 " + signed.length + " 单", dial, "total", `当班运单签收进度 ${Math.round(completed)}%`)}
 ${kpi("dispatch", "待调度", "clock-countdown", pending.length, "单", pending.length ? "最早 " + time(pending[0].due) + " 前送达" : "当班派车已完成", mini, "waiting", next.length ? `按送达时限排序，前 ${next.length} 单中最重 ${weight(heaviest)}` : "没有待调度运单")}
 ${kpi("tracking", "在途车辆", "truck", moving.length, "辆", "车队 " + db.fleet.length + " 辆 · 异常 " + alerts + " 辆", segments, "travel", `运输中 ${moving.length - alerts} 辆，异常 ${alerts} 辆，其余 ${db.fleet.length - moving.length} 辆未在途`)}
 ${kpi("reports?day=6", "准时签收率", "seal-check", rate, "%", "准时 " + count + " / " + signed.length + " 单", signed.length ? spark(data) : "", "rate", signed.length ? "近 7 日准时签收率" : "暂无签收记录")}
 </div>`;
}
let overviewId = "";
function mapBlock(expanded = false) {
  const jobs = running(),
    o = jobs.find((t) => t.id === (expanded ? arg("id") : overviewId)) || jobs[0];
  return `<section class="box mapbox">${head("在途追踪", expanded ? link("overview", "返回总览", "arrow-left", "text") : more("tracking" + (o ? "?id=" + o.id : ""), "展开地图"), jobs.length)}
 <div class="map" id="route-map"></div><div id="map-foot">${mapFoot(o)}</div></section>`;
}
function mapFoot(o) {
  if (!o) return empty("当前没有在途车辆");
  return `<div class="map-foot"><span class="truckmark">${ic("truck", 21)}</span><div><strong>${o.plate}</strong><small>${vehicle(o.plate).driver} · ${o.id}</small></div>
 <div class="map-route">${line(o)}<small>约 ${km(o.from, o.to)} km · 要求 ${time(o.due)} 前送达</small></div>
 ${badge(o.status)}${btn("detail", "运单详情", "arrow-up-right", "text", o.id)}</div>`;
}
let detachMap;
function mountMap() {
  const el = $("#route-map");
  if (!el) return;
  const orders = running().map((o) => ({ ...o, driver: vehicle(o.plate).driver }));
  if (!orders.length) {
    el.innerHTML = empty("暂无在途运单");
    return;
  }
  const selectedId =
    orders.find((o) => o.id === (page === "tracking" ? arg("id") : overviewId))?.id || orders[0].id;
  detachMap = DispatchMap.mount(el, {
    orders,
    depots,
    selectedId,
    onSelect(id) {
      if (page === "tracking") {
        go("tracking", { id });
        return;
      }
      overviewId = id;
      $(".mapbox .heading a").href = "#tracking?id=" + id;
      $("#map-foot").innerHTML = mapFoot(order(id));
      mountMap();
    },
  });
}
const priority = (o) => o.issue === "车辆故障" || o.due - db.tick <= 45;
const issueOrder = (a, b) => Number(priority(b)) - Number(priority(a)) || a.due - b.due;
const issueIcons = { 线路拥堵: "arrows-down-up", 定位中断: "map-pin", 车辆故障: "wrench" };
function issueList() {
  const issues = ordersWith("异常").sort(issueOrder);
  return `<section class="box issue-list">${head("异常待办", more("exceptions"), issues.length)}
 <div class="issue-rows">${
   issues
     .slice(0, 3)
     .map(
       (o) => `<a class="issue-row" href="#exceptions?id=${o.id}">
 <span class="sig ${o.issue === "车辆故障" ? "risk" : "warn"}">${ic(issueIcons[o.issue], 20)}</span>
 <div><div class="issue-name"><strong>${o.issue}</strong><time>${time(o.reported)}</time></div><p>${o.plate} <span>·</span> ${line(o)}</p>
 <small>${esc(o.note)}</small></div>${ic("caret-right", 16)}</a>`,
     )
     .join("") || empty("异常已全部处理")
 }</div>
 <a class="log-link" href="#activity">${ic("clock", 16)}查看操作记录${ic("arrow-right", 15)}</a></section>`;
}
// Wide screens can show the same shift's available fleet and proof of delivery side by side.
function capacityPanel() {
  const free = db.fleet.filter((v) => availability(v) === "空闲");
  const rows = depots.map((d) => {
    const fleet = db.fleet.filter((v) => v.home === d.id);
    const idle = free.filter((v) => v.home === d.id);
    const leaving = ordersWith("待发车").filter((o) => o.from === d.id);
    const kg = idle.reduce((total, v) => total + v.max, 0);
    const target = href("fleet", { from: d.id, s: "空闲" });
    return `<a class="station-load" href="#${target}">
      <div class="between"><strong>${d.name}</strong><span class="shift-counts">待发 <b>${leaving.length}</b> 辆<i></i>空闲 <b>${idle.length}</b> 辆</span></div>
      <div class="between"><div class="load-meter" role="img" aria-label="驻站 ${fleet.length} 辆，空闲 ${idle.length} 辆">${fleet.map((_, i) => `<i class="${i < idle.length ? "free" : ""}"></i>`).join("")}</div><small>可载 ${weight(kg)}</small></div>
    </a>`;
  });
  return `<section class="box capacity wide-only">${head("各仓空闲运力", more("fleet", "车辆管理"), free.length)}
    <div class="load-rows">${rows.join("")}</div>
    <a class="log-link" href="#depots">${ic("buildings", 16)}查看仓网${ic("arrow-right", 15)}</a></section>`;
}
function receiptsPanel() {
  const waiting = receiptQueue().sort((a, b) => a.end - b.end);
  return `<section class="box wide-only receipts-panel">${head("待核验回单", more(href("receipts", { s: "未核验" })), waiting.length)}
    ${
      waiting.length
        ? table(
            ["运单号", "签收仓", "签收时间", "操作"],
            waiting
              .slice(0, 5)
              .map(
                (o) =>
                  `<tr><td>${ref(o)}</td><td>${depot(o.to).short}</td><td>${time(o.end)}</td><td>${orderAction(o)}</td></tr>`,
              ),
          )
        : empty("回单已全部核验")
    }</section>`;
}
// These buckets are delivery deadlines, not estimated arrival times.
const shiftWindows = [
  ["45 分钟内", 45],
  ["46–90 分钟", 90],
  ["91–150 分钟", 150],
  ["150 分钟后", Infinity],
];
const shiftStates = [
  ["异常", "incident"],
  ["运输中", "moving"],
  ["待发车", "ready"],
  ["待调度", "pending"],
];
function shiftBuckets() {
  const buckets = shiftWindows.map(() => []);
  for (const o of db.orders) {
    if (o.status === "已签收") continue;
    const idx = shiftWindows.findIndex(([, limit]) => o.due - db.tick <= limit);
    buckets[idx].push(o);
  }
  return buckets;
}
function shiftBand(rows, idx) {
  const counts = shiftStates
    .map(([status, name]) => ({
      status,
      name,
      n: rows.filter((o) => o.status === status).length,
    }))
    .filter((item) => item.n);
  const summary = counts.map(({ status, n }) => status + " " + n + " 单").join("，");
  const priority = counts.find((item) => item.name === "incident" || item.name === "pending");
  return `<button type="button" data-window="${idx}" aria-expanded="false" aria-controls="shift-details"
    title="${summary}" aria-label="${shiftWindows[idx][0]}应送达 ${rows.length} 单 ${summary}" ${rows.length ? "" : "disabled"}>
    <span class="between">${shiftWindows[idx][0]} ${ic("caret-down", 14)}</span>
    <span class="shift-volume"><span><b>${rows.length}</b> 单</span>
      ${priority ? `<span class="shift-${priority.name}">${priority.status} ${priority.n}</span>` : ""}
    </span>
    <span class="shift-mix" aria-hidden="true">${counts
      .map(({ name, n }) => `<i class="${name}" style="flex:${n}"></i>`)
      .join("")}</span></button>`;
}
function shiftBoard() {
  const buckets = shiftBuckets();
  const outstanding = buckets.reduce((sum, group) => sum + group.length, 0);
  const waiting = ordersWith("待发车").sort((a, b) => a.due - b.due);
  const pendingCars = waiting
    .slice(0, 2)
    .map(
      (o) => `<div class="shift-run">
    <button type="button" data-act="detail" data-id="${o.id}" aria-label="查看 ${o.plate} 运单 ${o.id}">
      <strong>${o.plate}</strong><span class="shift-driver">${vehicle(o.plate).driver}</span>
      ${line(o)}<span class="shift-cargo">${weight(o.kg)}</span>
      <time>${time(o.due)} 前送达</time>
    </button>${orderAction(o)}</div>`,
    )
    .join("");
  return `<div class="shift-board">
    <section class="box shift-windows">
      ${head("送达时限", `<div class="shift-key">${shiftStates.map(([name, cls]) => `<span><i class="${cls}"></i>${name}</span>`).join("")}</div>`, outstanding)}
      <div class="shift-slots">${buckets.map(shiftBand).join("")}</div>
    </section>
    <section class="box shift-departures">
      ${head("待发车", more(href("orders", { s: "待发车" })), waiting.length)}
      ${pendingCars || `<p>没有等待发车的车辆</p>`}
    </section>
    <section id="shift-details" class="box" hidden aria-live="polite"></section>
  </div>`;
}
document.addEventListener("click", (event) => {
  const control = event.target.closest(".shift-windows [data-window]");
  if (!control) return;
  const panel = $("#shift-details");
  const show = control.getAttribute("aria-expanded") !== "true";
  const current = $(".shift-windows [aria-expanded=true]");
  current?.setAttribute("aria-expanded", "false");
  control.setAttribute("aria-expanded", String(show));
  panel.hidden = !show;
  if (!show) {
    panel.replaceChildren();
    return;
  }
  drawWindow(Number(control.dataset.window));
});
function drawWindow(index, current = 1, size = 10) {
  const panel = $("#shift-details");
  const rows = shiftBuckets()[index].sort((a, b) => a.due - b.due);
  const slice = listPage(rows, { key: "shift", label: "时限运单", current, size });
  panel.innerHTML =
    head(shiftWindows[index][0] + "应送达", "<small>按要求送达时间排序</small>", rows.length) +
    slice.rows
      .map(
        (o) => `<div class="shift-detail">
      <time>${time(o.due)}</time>${ref(o)}${line(o)}
      <span>${esc(o.plate || o.client)}</span>${badge(o.issue || o.status)}${orderAction(o)}
    </div>`,
      )
      .join("") + slice.bar;
}
function overview() {
  const pending = ordersWith("待调度").sort((a, b) => a.due - b.due);
  return (
    stats() +
    shiftBoard() +
    `<div class="duo monitoring">${mapBlock()}${issueList()}${capacityPanel()}</div>
     <div class="handoff"><section class="box">${head("待调度运单", more("dispatch", "进入派车工作台"), pending.length)}${pending.length ? orderTable(pending.slice(0, 5), true) : empty("当班运单已全部派车")}</section>${receiptsPanel()}</div>`
  );
}
function orderAction(o) {
  const id = o.id;
  if (o.status === "待调度") return link("dispatch?id=" + id, "派车", "truck", "text");
  if (o.status === "待发车") return btn("start", "确认发车", null, "text", id);
  if (o.status === "异常") return link("exceptions?id=" + id, "处理异常", null, "text");
  if (o.status === "运输中") return btn("sign", "登记签收", null, "text", id);
  return o.checked
    ? btn("detail", "查看回单", null, "text", id)
    : btn("verify", "核验回单", null, "text", id);
}
function table(labels, rows) {
  return rows.length
    ? `<div class="scroll"><table><thead><tr>${labels.map((v) => `<th scope="col">${v}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`
    : empty("暂无符合条件的记录", link(page, "查看全部", null, "text"));
}
const ref = (o) => btn("detail", o.id, null, "ref", o.id);
function shiftFit(o) {
  const [v] = eligible(o);
  return `<td class="shift-fit">${
    v
      ? `${v.plate} <span>${v.home === o.from ? "同仓" : "调入 " + km(v.home, o.from) + " km"}</span>`
      : `<span class="warn">暂无匹配</span>`
  }</td>`;
}
function orderTable(rows, simple = false) {
  const labels = [
    "运单号",
    "客户",
    "运输线路",
    "货物 / 重量",
    "要求送达",
    ...(!simple ? ["车辆", "状态"] : ["首选车辆"]),
    "操作",
  ];
  return table(
    labels,
    rows.map(
      (
        o,
      ) => `<tr><td>${ref(o)}</td><td>${esc(o.client)}</td><td>${line(o)}</td><td>${esc(o.goods)} · ${weight(o.kg)}</td>
 <td>${time(o.due)} ${o.status === "待调度" && o.due - db.tick <= 90 ? '<small class="urgent">优先</small>' : ""}</td>
 ${simple ? shiftFit(o) : `<td>${plateText(o)}</td><td>${badge(o.status)}</td>`}<td>${orderAction(o)}</td></tr>`,
    ),
  );
}
// Paginate only the projected records. Aggregates, downloads and map pins keep their full scope.
function listPage(list, {
  key = "records", label = tabs[page][0], selected = -1, sizes = [10, 20, 50],
  current = Number(arg("p")), size = Number(arg("size")),
} = {}) {
  if (!sizes.includes(size)) size = sizes[0];
  const result = orbitPagination({
    total: list.length, size, sizes, label, compact: key === "queue" || key === "jobs",
    page: selected >= 0 ? Math.floor(selected / size) + 1 : current,
  });
  const show = key === "records" || list.length > Math.min(...sizes);
  const bar = show && result.html
    ? `<div data-sheet="${key}" data-first="${result.start}">${result.html}</div>`
    : "";
  return { rows: list.slice(result.start, result.end), bar };
}
function pager(list, content) {
  const slice = listPage(list);
  return content(slice.rows) + slice.bar;
}
function filter(selects = {}, placeholder = "运单号、客户、车牌或司机") {
  return `<form class="filter" id="filters">
 <label class="find">${ic("magnifying-glass", 17)}<input type="search" name="q" value="${esc(arg("q"))}" placeholder="${placeholder}" aria-label="${placeholder}" maxlength="60"></label>
 ${Object.entries(selects)
   .map(
     ([name, [label, items]]) =>
       `<select name="${name}" aria-label="${label}">${options([["", label], ...items], arg(name))}</select>`,
   )
   .join("")}
 <button type="submit" class="btn">搜索</button>${link(page, "重置", null, "text")}</form>`;
}
const sites = depots.map((d) => [d.id, d.name]);
const via = (o) => ["from", "to"].every((k) => !arg(k) || o[k] === arg(k));
const tabsFor = (entries) =>
  `<div class="tabs">${entries.map(([k, label, n]) => `<a href="#${esc(query({ s: k }))}" ${arg("s") === k ? 'aria-current="page"' : ""}>${label}${n == null ? "" : `<b>${n}</b>`}</a>`).join("")}</div>`;
let downloadRows = [];
function ordersPage(receipts = false) {
  const list = (receipts ? ordersWith("已签收").sort((a, b) => b.end - a.end) : db.orders).filter(
    (o) => matchesOrder(o, arg("q")) && via(o),
  );
  const state = (o) => (receipts ? (o.checked ? "已核验" : "未核验") : o.status);
  const states = receipts ? ["未核验", "已核验"] : phases;
  const group = [
    ["", "全部", list.length],
    ...states.map((v) => [v, v, list.filter((o) => state(o) === v).length]),
  ];
  const rows = list.filter((o) => !arg("s") || state(o) === arg("s"));
  downloadRows = orderExport(rows);
  return `<section class="box">${tabsFor(group)}${filter({ from: ["全部发货仓", sites], to: ["全部到达仓", sites] })}
 ${pager(rows, (orders) =>
   receipts
     ? table(
         ["运单号", "客户", "签收仓", "签收时间", "签收人", "履约", "回单", "操作"],
         orders.map(
           (o) =>
             `<tr><td>${ref(o)}</td><td>${esc(o.client)}</td><td>${depot(o.to).name}</td><td>${time(o.end)}</td><td>${esc(o.receiver)}</td><td>${o.end <= o.due ? "准时" : "晚到"}</td><td>${badge(state(o))}</td><td>${orderAction(o)}</td></tr>`,
         ),
       )
     : orderTable(orders),
 )}</section>`;
}

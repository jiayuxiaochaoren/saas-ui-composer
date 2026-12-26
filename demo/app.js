"use strict";
const state = {
  catalog: location.hash === "#catalog",
  view: Object.hasOwn(scenarios, location.hash.slice(1)) ? location.hash.slice(1) : "overview",
  days: 30,
  type: "all",
  plan: "all",
  day: null,
  query: "",
  amountOrder: 0,
  selected: 0,
  renewTab: "todo",
  owner: "all",
  pipelineStage: "0",
};
const periods = { 30: "近 30 天", 14: "近 14 天", 7: "近 7 天" };
const dateLabel = (d) => d.slice(5).replace("-", "/");
const rangeLabel = () =>
  dayKey(1 - state.days).replaceAll("-", ".") + " – " + dayKey(0).replaceAll("-", ".");
const periodRows = () => receipts.filter((r) => r.day > -state.days);
const pending = () => renewals.filter((r) => !r.note).length;
// Client identities stay recognizable across workspaces and themes.
const clientColors = [
  "#227265",
  "#ff7043",
  "#2574dd",
  "#24252c",
  "#6d5bd0",
  "#0b849d",
  "#bb5471",
  "#525a69",
  "#c67902",
  "#c75437",
  "#5977a7",
  "#36836e",
];
const mark = (id) => {
  const name = clients[id],
    symbol = clientSymbols[name];
  const color = clientColors[(name.codePointAt(0) + name.codePointAt(1)) % clientColors.length];
  return `<span class="mark" aria-hidden="true" style="--color:${color}">${symbol ? Scene.icon(symbol, 19, "duotone") : esc(name[0])}</span>`;
};
const clientName = (id) => `${mark(id)}<span>${clients[id]}</span>`;
const logo = `<div class="brand">
  <svg viewBox="0 0 36 36" width="33" height="33" aria-hidden="true">
   <circle cx="18" cy="18" r="14.3" fill="var(--accent)"/>
   <path d="M29.5 9C40 5 31.5 16.5 20 23S-3 31 6.3 19.6" fill="none" stroke="var(--accent)" stroke-width="3.3" stroke-linecap="round"/>
   <path d="M31.75 14C27.7 20.2 13.5 27.4 6.8 26.8" stroke="var(--on-accent)" stroke-width="2.4" fill="none"/>
   <circle cx="21" cy="11.7" r="2.4" fill="var(--on-accent)"/>
  </svg>Orbit</div>`;
function navButton(key) {
  const info = scenarios[key];
  const active = !state.catalog && state.view === key;
  const count = key === "renewal" ? pending() : null;
  return `<button data-view="${key}" ${active ? 'aria-current="page"' : ""}>${icon(info.icon, 18)}${info.name}${count ? `<span class="count">${count}</span>` : active ? icon("ChevronRight", 15) : ""}</button>`;
}
function navigation() {
  const templates = Scene.templates.map((key) => {
    const [name, glyph] = Scene.profiles[key];
    const live = Scene.online && Scene.interactive(key);
    const title = Scene.interactive(key) ? "打开" + name : "查看" + name + "截图";
    const arrow = icon("ArrowUpRight", 14);
    return `<button data-template-link="${key}" title="${title}">
      ${Scene.icon(glyph, 19, "duotone")}${name}
      ${live ? `<span class="template-target"><small class="template-live">可交互</small>${arrow}</span>` : arrow}
    </button>`;
  });
  return `<nav><div class="section-label">业务模板</div>
    ${templates.join("")}
    <div class="section-label">经营与财务</div>${navButton("overview")}${navButton("ledger")}
    <div class="section-label">客户运营</div>${navButton("pipeline")}${navButton("renewal")}${navButton("schedule")}
    <div class="section-label">设计工具</div>
    <button data-do="planner">${icon("PanelsTopLeft", 18)}自定义编排</button>
    <button data-do="catalog" ${state.catalog ? 'aria-current="page"' : ""}>${icon("Blocks", 18)}组件参考</button>
    <button data-do="appearance">${icon("SwatchBook", 18)}主题配色</button>
    ${Scene.online ? "" : `<button data-do="lab">${icon("Lab", 18)}主题实验室</button>
    <button data-do="modes">${icon("Layers3", 18)}设计模式对照</button>`}
    ${state.catalog ? "" : `<button data-do="explain">${icon("Layers3", 18)}布局依据</button>`}</nav>`;
}
const avatarFor = (name) =>
  `<span class="avatar" data-tone="${name.codePointAt(0) % 5}">${esc(name[0])}</span>`;
function renderFrame() {
  const { person, brief } = scenarios[state.view];
  document.body.dataset.view = state.catalog ? "catalog" : state.view;
  document.title = (state.catalog ? "组件参考" : scenarios[state.view].name) + " · Orbit";
  const month = sumAmounts(receipts.filter((r) => r.day > -30));
  $("#rail").innerHTML =
    logo +
    `<button class="workspace-switch" data-do="roles">${avatarFor(person)}<span>${person}<small>${brief.role}</small></span>${icon("ChevronsUpDown", 16)}</button>` +
    navigation() +
    `<div class="rail-bottom">
      <button class="month" data-view="overview" title="查看回款概览">
        <span>${icon("Target", 16)}11 月回款目标${icon("ArrowUpRight", 15)}</span>
        <b>${((month / 450000) * 100).toFixed(1)}%</b><div class="ticks"><i style="width:${month / 4500}%"></i></div>
        <small>${currency(month)} / ¥450,000</small>
      </button>
      <button class="explain" data-do="appearance">${icon("Palette", 18)}<span data-look-name>${OrbitThemes.themes[orbitLook.current].name}</span><span class="swatch-mini"></span></button></div>`;
  $("#top").innerHTML =
    `<button class="icon-btn" data-do="menu" aria-label="切换侧边栏">${icon("PanelLeft", 18)}</button>
    <div class="divider"></div><button type="button" class="plain crumb" data-scene-menu aria-label="切换业务模板">订阅工作台${icon("ChevronDown", 14)}</button>${icon("ChevronRight", 14)}
    <button class="plain role-label" data-do="roles">${brief.role}${icon("ChevronDown", 14)}</button>
    <div class="spacer"></div>
    <button class="search" data-do="search" aria-label="${state.catalog ? "查找组件" : "搜索回款单"}">${icon("Search", 16)}<span>${state.catalog ? "查找组件" : "搜索回款单"}</span><kbd>⌘ K</kbd></button>
    <span class="sample">${icon("Database", 14)}演示数据</span>
    <button class="icon-btn" data-do="appearance" aria-label="外观设置" title="切换配色和密度">${icon("Palette", 18)}</button>
    <button class="btn-small" data-do="planner">${icon("SlidersHorizontal", 15)}自定义编排</button>`;
}
function periodSelect() {
  return `<label class="date-control">${icon("CalendarDays", 16)}<select aria-label="回款时段" id="period">${[30, 14, 7].map((n) => `<option value="${n}" ${state.days === n ? "selected" : ""}>${periods[n]}</option>`).join("")}</select></label>`;
}
function render() {
  orbitCatalog.dispose();
  renderFrame();
  if (state.catalog) return orbitCatalog.render();
  const page = scenarios[state.view];
  const financial = ["overview", "ledger"].includes(state.view);
  const controls = financial
    ? periodSelect() +
      `<button class="primary" data-do="export">${icon("Download", 16)}导出</button>`
    : state.view === "pipeline"
      ? pipelineControls()
      : state.view === "schedule"
        ? scheduleControls()
        : `<span class="date-note">${icon("CalendarDays", 16)}2026.11.30</span>`;
  $("#main").innerHTML =
    `<div class="page-head"><h1>${page.name}<span class="mobile-sample">演示数据</span></h1><div class="actions">${controls}</div></div><div id="content"></div>`;
  ({ overview, ledger, renewal, pipeline, schedule })[state.view]();
}
window.addEventListener("hashchange", () => {
  const key = location.hash.slice(1) || "overview";
  if (key === "catalog" && !state.catalog) go(key);
  if (Object.hasOwn(scenarios, key) && (state.catalog || state.view !== key)) go(key);
});
function clearFilters() {
  ledgerPages.reset();
  Object.assign(state, { type: "all", plan: "all", day: null, query: "", amountOrder: 0 });
}
function go(view) {
  if (sheet.open) sheet.close();
  if (view === "ledger") clearFilters();
  state.catalog = view === "catalog";
  if (!state.catalog) state.view = view;
  if ((location.hash.slice(1) || "overview") !== view) location.hash = view;
  render();
  window.scrollTo(0, 0);
}
function drill({ type = "all", plan = "all", day = null, query = "" }) {
  if (sheet.open) sheet.close();
  clearFilters();
  Object.assign(state, { view: "ledger", catalog: false, type, plan: String(plan), day, query });
  if (location.hash !== "#ledger") location.hash = "ledger";
  render();
  window.scrollTo(0, 0);
}
function rolePicker() {
  dialog(
    "切换岗位",
    `<div class="role-list">${Object.entries(scenarios)
      .map(
        ([key, s]) =>
          `<button data-view="${key}">${icon(s.icon, 20)}<span>${s.brief.role}<small>${s.name}</small></span>${key === state.view ? icon("Check") : icon("ChevronRight")}</button>`,
      )
      .join("")}</div>`,
  );
}

function table(rows, sort = false) {
  if (!rows.length)
    return `<div class="empty">没有匹配的回款记录<button data-do="clear">清空筛选</button></div>`;
  return `<div class="table-wrap"><table><thead><tr><th>客户名称</th><th class="rc-id">回款单号</th><th>订阅套餐</th><th>回款类型</th><th>入账日期</th>
    <th ${sort ? `aria-sort="${state.amountOrder === 1 ? "ascending" : state.amountOrder === -1 ? "descending" : "none"}"` : ""}>
    ${sort ? `<button class="plain" data-do="sort">实收金额${icon(state.amountOrder === 1 ? "ArrowUpRight" : state.amountOrder === -1 ? "ArrowDownRight" : "ArrowUpDown", 14)}</button>` : "实收金额"}</th><th aria-label="详情"></th></tr></thead>
    <tbody>${rows
      .map(
        (r) => `<tr data-receipt="${r.id}">
      <td><button class="client plain">${clientName(r.client)}</button></td>
      <td class="rc-id">${r.id}</td><td>${plans[r.plan].name}</td><td><span class="type ${r.type}">${r.type}</span></td>
      <td>${r.date}</td><td>${currency(r.amount)}</td><td>${icon("ChevronRight", 15)}</td>
    </tr>`,
      )
      .join("")}</tbody></table></div>`;
}
function filterRows() {
  const rows = periodRows().filter(
    (r) =>
      (state.type === "all" || r.type === state.type) &&
      (state.plan === "all" || Number(state.plan) === r.plan) &&
      (state.day === null || r.day === state.day) &&
      matches(r, state.query),
  );
  return state.amountOrder ? rows.sort((a, b) => state.amountOrder * (a.amount - b.amount)) : rows;
}
function matches(r, q) {
  return (clients[r.client] + " " + r.id).toLowerCase().includes(q.trim().toLowerCase());
}
const ledgerColumns = ["回款单号", "订阅套餐", "回款类型", "入账日期"];
const hiddenColumns = new Set();
function ledgerDisplay() {
  return `<button id="display-ledger" popovertarget="column-panel">${icon("Columns3", 15)}显示${icon("ChevronDown", 14)}</button>
 <div id="column-panel" popover aria-label="明细显示选项">
   <div><b>信息密度</b>
    <div class="segmented">${[
      ["normal", "Rows3", "舒适"],
      ["compact", "Rows4", "紧凑"],
    ]
      .map(
        ([id, glyph, label]) =>
          `<button data-density-choice="${id}" aria-pressed="${document.documentElement.dataset.density === id}">${icon(glyph, 15)}${label}</button>`,
      )
      .join("")}</div>
   </div>
   <div><b>显示列</b>${ledgerColumns.map((name, index) => `<label><input type="checkbox" data-col="${index + 2}" ${hiddenColumns.has(index + 2) ? "" : "checked"}>${name}</label>`).join("")}</div>
   <button class="plain" data-reset-columns>${icon("RotateCcw", 14)}恢复默认列</button>
 </div>`;
}
function syncColumns() {
  ledgerColumns.forEach((_, idx) =>
    document
      .querySelectorAll(`#results tr>:nth-child(${idx + 2})`)
      .forEach((cell) => (cell.hidden = hiddenColumns.has(idx + 2))),
  );
}
// Flip a native panel around its trigger. On short screens scroll inside the larger side.
function placeOrbitPopover(trigger, panel, align = "end") {
  const rect = trigger.getBoundingClientRect();
  const edge = 8, gap = 6;
  const top = Math.min(innerHeight - edge, rect.top - gap);
  const bottom = Math.max(edge, rect.bottom + gap);
  const above = top - edge;
  const below = innerHeight - edge - bottom;
  const width = panel.offsetWidth;
  const x = align === "center" ? rect.left + (rect.width - width) / 2 : rect.right - width;
  const height = panel.scrollHeight + panel.offsetHeight - panel.clientHeight;
  const up = below < height && above > below;
  panel.style.maxHeight = Math.max(0, up ? above : below) + "px";
  panel.style.left = Math.max(edge, Math.min(x, innerWidth - width - edge)) + "px";
  panel.style.top = (up ? top - panel.offsetHeight : bottom) + "px";
}
function bindColumnMenu(trigger, menu) {
  menu.addEventListener("beforetoggle", (event) => {
    if (event.newState === "open") menu.style.visibility = "hidden";
  });
  menu.addEventListener("toggle", () => {
    if (!menu.matches(":popover-open")) return;
    placeOrbitPopover(trigger, menu);
    menu.style.visibility = "";
  });
}
function attachDisplay() {
  const menu = $("#column-panel");
  if (!menu) return;
  bindColumnMenu($("#display-ledger"), menu);
  menu.onchange = (e) => {
    const col = Number(e.target.dataset.col);
    if (e.target.checked) hiddenColumns.delete(col);
    else hiddenColumns.add(col);
    syncColumns();
  };
  menu.querySelector("[data-reset-columns]").onclick = () => {
    hiddenColumns.clear();
    menu.querySelectorAll("input").forEach((i) => (i.checked = true));
    syncColumns();
  };
}
function followColumnMenu() {
  const menu = $("#column-panel, #bx-options");
  if (!menu?.hidePopover || !menu.matches(":popover-open")) return;
  const trigger = $('button[popovertarget="' + menu.id + '"]');
  const rect = trigger.getBoundingClientRect();
  if (!rect.width || rect.bottom <= 0 || rect.top >= innerHeight) menu.hidePopover();
  else placeOrbitPopover(trigger, menu);
}
window.addEventListener("resize", followColumnMenu);
window.addEventListener("scroll", followColumnMenu, { passive: true });
function ledger() {
  $("#content").innerHTML = `<div class="ledger-layout"><section class="card transactions">
    <div class="filters">
      <label class="find">${icon("Search", 16)}<input type="search" aria-label="检索回款" id="query" placeholder="客户名称或回款单号" value="${esc(state.query)}"></label>
      <select id="filter" aria-label="订阅套餐"><option value="all">全部套餐</option>${options(
        plans.map((p) => p.name),
        state.plan,
      )}</select>
<select id="filter-type" aria-label="回款类型">${options({ ...paymentTypes, all: "全部类型" }, state.type)}</select>      ${state.day !== null ? `<button data-do="undate">${dayKey(state.day)}${icon("X", 14)}</button>` : ""}
      <button class="plain" data-do="clear">清空筛选</button>
      ${ledgerDisplay()}
    </div>
    <div id="results"></div>
    </section><aside id="ledger-overview"></aside></div>`;
  drawResults();
  attachDisplay();
}
const ledgerPages = orbitListPages(".transactions", "回款明细", drawResults);
function drawResults() {
  const rows = filterRows();
  const batch = ledgerPages.read(rows, [state.days, state.type, state.plan, state.day, state.query, state.amountOrder]);
  $("#ledger-overview").innerHTML = ledgerSummary(rows);
  $("#results").innerHTML =
    `<div class="total" aria-live="polite">${rangeLabel()}<span>${rows.length} 笔 · 合计 <b>${currency(sumAmounts(rows))}</b></span></div>
    ${table(batch.items, true)}${batch.html}`;
  syncColumns();
}
function receipt(id) {
  const r = receipts.find((x) => x.id === id);
  if (r) orbitDetails.receipt(r);
}
function exportCsv() {
  const rows = state.view === "ledger" ? filterRows() : paymentRows();
  downloadReceipts(rows, `Orbit-回款-${dayKey(0)}.csv`);
}
function downloadReceipts(rows, file) {
  const data = [
    "回款单号,客户,套餐,类型,入账日期,实收金额（元）",
    ...rows.map((r) =>
      [r.id, clients[r.client], plans[r.plan].name, r.type, r.date, r.amount].join(","),
    ),
  ];
  download("\ufeff" + data.join("\r\n"), file, "text/csv;charset=utf-8");
  notify(`已导出 ${rows.length} 笔回款`);
}
const receiptSearch = orbitListPages(".search-box", "回款搜索", () => suggest($("#global").value), [7, 14, 28]);
function search() {
  receiptSearch.reset();
  if (state.catalog) return orbitCatalog.searchComponents();
  dialog(
    "搜索回款单",
    `<section class="plan search-box"><label class="find">${icon("Search")}<input autofocus id="global" placeholder="输入客户名称或回款单号" type="search" aria-label="搜索所有示例回款"></label><div id="suggest"></div><div id="suggest-pages"></div></section>`,
  );
  suggest("");
}
function suggest(q) {
  const batch = receiptSearch.read(receipts.filter((r) => matches(r, q)), q);
  const rows = batch.items;
  $("#suggest-pages").innerHTML = batch.html;
  $("#suggest").scrollTop = 0;
  $("#suggest").innerHTML =
    rows
      .map(
        (r) =>
          `<button class="plain" data-receipt="${r.id}">${mark(r.client)}<span>${clients[r.client]}<small>${r.date} · ${r.id}</small></span><b>${currency(r.amount)}</b></button>`,
      )
      .join("") || '<div class="empty">没有匹配的回款记录</div>';
}

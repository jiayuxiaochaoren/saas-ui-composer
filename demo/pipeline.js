"use strict";
const dealState = { mode: "board", query: "", sort: "default", due: false };
const stageIcons = ["MessageCircle", "FileText", "Approve", "CircleCheckBig"];
const stageColors = [
  "var(--accent)",
  "var(--chart-neutral-ink)",
  "var(--warning-ink)",
  "var(--success-ink)",
];
const nextSteps = [
  "发出扩容报价",
  "确认预算范围",
  "约定演示时间",
  "对齐授权范围",
  "演示新增功能",
  "复核年度报价",
  "提交用量说明",
  "确认合同条款",
  "等待法务反馈",
  "收集签署信息",
  "已完成签署",
  "已完成签署",
];
const dealItems = leads.map((l, i) =>
  Object.assign(l, {
    id: i,
    due: [0, 2, 4, -2, 1, 3, 6, 1, 0, 5, -2, -5][i],
    step: nextSteps[i],
    days: [2, 1, 4, 9, 3, 3, 1, 4, 7, 2, 0, 0][i],
  }),
);
const lateSoon = (l) => l.stage !== 3 && l.due <= 1;
const signedDay = (l) => l.signedAt ?? Math.min(l.due, 0);
function pipelineControls() {
  return `<select aria-label="筛选负责人" id="owner">${options({ all: "全部负责人", ...Object.fromEntries(owners.map((n) => [n, n])) }, state.owner)}</select><button class="primary" data-create-deal="0">${icon("Plus", 16)}新建商机</button>`;
}
function dealRollup(rows) {
  const active = rows.filter((l) => l.stage !== 3),
    won = rows.filter((l) => l.stage === 3),
    wait = active.filter(lateSoon);
  const sum = sumAmounts(rows),
    values = stages.map((_, i) => sumAmounts(rows.filter((l) => l.stage === i)));
  const percent = sum ? (sumAmounts(won) * 100) / sum : 0;
  return `<section class="pipe-rollup card">
   <div><span>${icon("Wallet", 16)}商机总额</span><strong>${currency(sum)}</strong><small>共 ${rows.length} 个商机</small>
    <div class="stage-bars" aria-hidden="true">${values.map((v, i) => `<i title="${stages[i]} · ${currency(v)}" style="--tone:${stageColors[i]};height:${(v * 100) / Math.max(1, ...values)}%"></i>`).join("")}</div></div>
   <div><span>${icon("ChartPie", 16)}在谈金额</span><strong>${currency(sumAmounts(active))}</strong>
     <div class="pipe-stripe" aria-label="在谈阶段金额占比">${stages
       .slice(0, 3)
       .map(
         (name, i) =>
           `<i style="--tone:${stageColors[i]};flex:${sumAmounts(active.filter((l) => l.stage === i))}" title="${name} ${currency(sumAmounts(active.filter((l) => l.stage === i)))}"></i>`,
       )
       .join("")}</div>
   </div>
   <div><span>${icon("BadgeCheck", 16)}已签金额</span><strong>${currency(sumAmounts(won))}</strong>
     <small>签约 ${won.length} 单${sum ? " · 占比 " + percent.toFixed(1) + "%" : ""}</small>
     <span aria-hidden="true" class="won-ratio" style="--won:${percent}%">${icon("Check", 17)}</span>
   </div>
   <button class="urgent-card" data-pipe="due" aria-pressed="${dealState.due}">
     <span>${icon("CalendarClock", 16)}待跟进（截至明天）${icon("ArrowUpRight", 14)}</span>
     <strong>${wait.length} <small>个</small></strong><small>含逾期 ${wait.filter((l) => l.due < 0).length} 个 · ${currency(sumAmounts(wait))}</small>
     <span class="due-counts">${["逾期", "今天", "明天"].map((label, i) => `<span><b>${wait.filter((l) => Math.max(-1, l.due) === i - 1).length}</b>${label}</span>`).join("")}</span>
   </button>
 </section>`;
}
function dealDate(l) {
  if (l.stage === 3) return "已签约";
  return l.due < 0
    ? `逾期 ${-l.due} 天`
    : l.due === 0
      ? "今天"
      : l.due === 1
        ? "明天"
        : dateLabel(dayKey(l.due));
}
function dealCard(l) {
  return `<button class="deal" draggable="true" data-lead="${l.id}" title="查看或变更阶段">
  <span class="client">${clientName(l.client)}${icon("ViewDetail", 16)}</span>
  <span class="deal-value"><strong>${currency(l.amount)}</strong><span>${esc(l.topic)}</span></span>
  <span class="follow-line">${icon(l.stage === 3 ? "Check" : "CornerDownRight", 14)}${esc(l.stage === 3 ? dateLabel(dayKey(signedDay(l))) + " 完成签署" : l.step)}${l.stage !== 3 && l.days >= 7 ? `<small>停留 ${l.days} 天</small>` : ""}</span>
  <span class="deal-foot">${avatarFor(l.owner)}${l.owner}
  <span class="deal-due ${l.stage === 3 ? "won" : l.due < 0 ? "late" : l.due === 0 ? "now" : ""}">${icon(l.stage === 3 ? "CircleCheck" : "CalendarDays", 14)}${dealDate(l)}</span></span>
 </button>`;
}
function pipelineSide(rows) {
  const active = dealItems.filter((l) => l.stage !== 3);
  const byOwner = owners
    .map((name) => ({ name, amount: sumAmounts(active.filter((l) => l.owner === name)) }))
    .sort((a, b) => b.amount - a.amount);
  const byDue = rows
    .filter((l) => l.stage !== 3)
    .sort((a, b) => a.due - b.due)
    .slice(0, 5);
  return `<aside class="pipe-side">
 <section class="card"><h2 class="tit">${icon("Users", 17)}团队在谈金额<small>全部负责人</small></h2>
 ${byOwner
   .map(
     (
       x,
     ) => `<button data-inset-row="divided" data-seller="${x.name}" aria-pressed="${x.name === state.owner}" aria-controls="pipe-results" title="${x.name === state.owner ? "查看全部负责人" : "筛选" + x.name + "的商机"}" class="rep-item">${avatarFor(x.name)}${x.name}<b>${currency(x.amount)}</b>
 <span><i style="width:${(x.amount * 100) / (sumAmounts(active) || 1)}%"></i></span></button>`,
   )
   .join("")}</section>
 <section class="card"><h2 class="tit">${icon("ListChecks", 17)}接下来要跟进<small>${state.owner === "all" ? "当前结果" : esc(state.owner)} · ${byDue.length} 项</small></h2>${byDue.map((l) => `<button data-inset-row="divided" class="pipe-task" data-lead="${l.id}">${mark(l.client)}<span>${clients[l.client]}<small>${esc(l.step)}</small></span><span>${dealDate(l)}</span></button>`).join("") || '<p class="empty">暂无需跟进的商机</p>'}</section>
 </aside>`;
}
function pipeline() {
  const base = dealItems.filter((l) => state.owner === "all" || l.owner === state.owner);
  $("#content").innerHTML = `<div class="pipe">${dealRollup(base)}
 <div class="pipe-tools">
   <div class="segmented">${[
     ["board", "Columns3", "看板"],
     ["list", "List", "列表"],
   ]
     .map(
       ([key, ic, text]) =>
         `<button data-pipe="${key}" aria-pressed="${dealState.mode === key}">${icon(ic, 15)}${text}</button>`,
     )
     .join("")}</div>
   <small class="pipe-date">2026.11.30</small><span class="spacer"></span><small id="pipe-count" role="status"></small>
   ${dealState.due ? `<button class="due-reset" data-pipe="due">截至明天 ${icon("X", 13)}</button>` : ""}
   <label class="find">${icon("Search", 15)}<input type="search" id="deal-query" aria-label="搜索商机" placeholder="搜索客户或商机" value="${esc(dealState.query)}"></label>
   <select id="deal-sort" aria-label="商机排序">${options({ default: "默认顺序", amount: "金额从高到低", due: "跟进日期优先" }, dealState.sort)}</select>
 </div><div id="pipe-results"></div></div>`;
  drawPipeline();
}
const dealPages = orbitListPages(".pipe-work", "商机", drawPipeline);
function drawPipeline(chooseMatch = false) {
  const team = dealItems.filter((l) => state.owner === "all" || l.owner === state.owner);
  const rows = team.filter(
    (l) =>
      (!dealState.due || lateSoon(l)) &&
      (clients[l.client] + l.topic + l.step)
        .toLowerCase()
        .includes(dealState.query.trim().toLowerCase()),
  );
  if (dealState.sort === "amount") rows.sort((a, b) => b.amount - a.amount);
  if (dealState.sort === "due") rows.sort((a, b) => a.due - b.due);
  const board = dealState.mode === "board";
  if (
    chooseMatch &&
    narrow.matches &&
    rows.length &&
    !rows.some((item) => item.stage === Number(state.pipelineStage))
  ) {
    state.pipelineStage = String(rows[0].stage);
  }
  $("#pipe-count").textContent =
    dealState.query || dealState.due
      ? `匹配 ${rows.length} 个 · ${currency(sumAmounts(rows))}`
      : "";
  const columns = stages
    .map((stage, idx) => {
      const items = rows.filter((l) => l.stage === idx);
      return `<section class="column" data-stage="${idx}" style="--tone:${stageColors[idx]}" ${narrow.matches && Number(state.pipelineStage) !== idx ? "hidden" : ""}>
     <div class="stage-head"><h2>${icon(stageIcons[idx], 15)}${stage}<span>${items.length}</span></h2>
     <button class="icon-btn" data-create-deal="${idx}" aria-label="在${stage}阶段新建商机">${icon("Plus", 16)}</button></div>
     <div class="stage-sum">${currency(sumAmounts(items))}</div>
     ${items.map(dealCard).join("") || '<div class="empty">该阶段暂无商机</div>'}
    </section>`;
    })
    .join("");
  const batch = dealPages.read(rows, [state.owner, dealState.query, dealState.due, dealState.sort]);
  const list = `<div class="card"><div class="deal-list">${batch.items
    .map(
      (l) => `<button data-lead="${l.id}">
 <span class="client">${clientName(l.client)}</span><span>${esc(l.topic)}</span><strong>${currency(l.amount)}</strong>
 <span style="color:${stageColors[l.stage]}">${stages[l.stage]}</span><span>${l.owner}</span><span>${dealDate(l)}</span>${icon("ChevronRight", 15)}</button>`,
    )
    .join("")}</div>${batch.html}</div>`;
  $("#pipe-results").innerHTML = !rows.length
    ? `<div class="card empty">没有匹配的商机<button data-pipe="reset">重置筛选</button></div>`
    : `<div class="pipe-layout"><div class="pipe-work">
 ${
   board
     ? `<select aria-label="销售阶段" id="stage-filter">${options(
         stages.map((s, i) => s + " · " + rows.filter((l) => l.stage === i).length),
         state.pipelineStage,
       )}</select><div class="board">${columns}</div>`
     : list
 }</div>
 ${pipelineSide(rows)}</div>`;
}
function openLead(i) {
  if (leads[i]) orbitDetails.lead(leads[i]);
}
function moveLead(i, to = $("#stage").value) {
  const l = leads[i],
    target = Number(to);
  if (l.stage === target) return;
  if (l.stage === 3) {
    l.due = 1;
    l.step = "确认下一步安排";
  }
  l.stage = target;
  l.days = 0;
  if (target === 3) l.signedAt = 0;
  state.pipelineStage = String(target);
  if (sheet.open) sheet.close();
  if (dealState.due && !lateSoon(l)) dealState.due = false;
  if (state.catalog) {
    orbitCatalog.updateDeal();
    notify("已更新商机阶段");
    return;
  }
  pipeline();
  $(`.pipe-work [data-lead="${i}"]`)?.focus({ preventScroll: true });
  notify(`已移至${stages[target]} · 仅在当前页面生效`);
}
function newLead(stage) {
  dialog(
    "新建商机",
    `<form id="new-lead">
 <div class="field-grid plan">
 <label>客户<select name="client">${options(clients, 0)}</select></label><label>负责人<select name="owner">${options(Object.fromEntries(owners.map((n) => [n, n])), state.owner)}</select></label>
 <label>增购事项<input required name="topic" maxlength="18" pattern=".*\\S.*" placeholder="例如团队扩容"></label>
 <label>金额（元）<input name="amount" type="number" min="1" max="99999999" required placeholder="请输入整数"></label>
 <label>销售阶段<select name="stage">${options(stages, stage)}</select></label>
 <label>跟进日期<input name="due" type="date" value="${dayKey(1)}" required></label>
 <label class="span">下一步<input name="step" maxlength="32" value="确认下一步安排" pattern=".*\\S.*" required></label>
 </div><footer><button type="button" data-do="close">取消</button><button class="primary">创建商机</button></footer></form>`,
  );
  const form = $("#new-lead");
  const updateFields = () => {
    const closed = form.elements.stage.value === "3";
    for (const name of ["due", "step"]) {
      const input = form.elements.namedItem(name);
      input.disabled = closed;
      input.parentElement.hidden = closed;
    }
  };
  form.elements.stage.addEventListener("change", updateFields);
  updateFields();
  form.onsubmit = (e) => {
    e.preventDefault();
    const row = Object.fromEntries(new FormData(e.target));
    const id = leads.length;
    leads.push({
      ...row,
      client: +row.client,
      stage: +row.stage,
      amount: +row.amount,
      step: row.step?.trim() || "已完成签署",
      topic: row.topic.trim(),
      due: row.due ? (Date.parse(row.due) - asOf) / 86400000 : 0,
      id,
      days: 0,
    });
    if (+row.stage === 3) leads[id].signedAt = 0;
    dealItems.push(leads[id]);
    if (state.owner !== row.owner) state.owner = "all";
    state.pipelineStage = row.stage;
    dealState.query = "";
    dealState.due = false;
    sheet.close();
    render();
    $(`.pipe-work [data-lead="${id}"]`)?.focus();
    notify("商机已创建 · 仅在当前页面生效");
  };
}
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-create-deal],[data-pipe],[data-seller]");
  if (!btn) return;
  const { createDeal, pipe, seller } = btn.dataset;
  if (createDeal !== undefined) return newLead(createDeal);
  if (seller) {
    state.owner = state.owner === seller ? "all" : seller;
    $("#owner").value = state.owner;
  }
  if (pipe === "due") dealState.due = !dealState.due;
  else if (pipe === "reset") {
    dealState.query = "";
    dealState.due = false;
  } else if (pipe) dealState.mode = pipe;
  pipeline();
});
document.addEventListener("input", (e) => {
  if (e.target.id === "deal-query") {
    dealState.query = e.target.value;
    drawPipeline(true);
  }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "deal-sort") {
    dealState.sort = e.target.value;
    drawPipeline();
  }
});
let draggingDeal = null;
document.addEventListener("dragstart", (e) => {
  const card = e.target.closest(".deal");
  if (!card) return;
  draggingDeal = Number(card.dataset.lead);
  e.dataTransfer.setData("text/plain", clients[leads[draggingDeal].client]);
  e.dataTransfer.effectAllowed = "move";
  card.classList.add("dragging");
});
function resetDrag() {
  document
    .querySelectorAll(".drop-over,.dragging")
    .forEach((el) => el.classList.remove("drop-over", "dragging"));
  draggingDeal = null;
}
document.addEventListener("dragend", resetDrag);
document.addEventListener("dragover", (e) => {
  if (draggingDeal === null) return;
  const col = e.target.closest(".column");
  document.querySelectorAll(".drop-over").forEach((el) => {
    if (el !== col) el.classList.remove("drop-over");
  });
  if (!col) return;
  e.preventDefault();
  col.classList.add("drop-over");
});
document.addEventListener("drop", (e) => {
  const col = e.target.closest(".column");
  if (draggingDeal === null || !col) return;
  e.preventDefault();
  moveLead(draggingDeal, col.dataset.stage);
  resetDrag();
});

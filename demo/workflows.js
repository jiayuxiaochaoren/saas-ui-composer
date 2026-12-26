"use strict";
const narrow = window.matchMedia("(max-width: 760px)");
const actions = {
  menu() {
    if (window.matchMedia("(max-width: 980px)").matches) dialog("订阅工作台", navigation());
    else document.body.classList.toggle("collapsed");
  },
  catalog: () => go("catalog"),
  appearance: () => appearance(),
  lab: () => ThemeLab.open(),
  modes: () => location.assign(Scene.url("modes")),
  roles: rolePicker,
  search,
  close: () => sheet.close(),
  export: exportCsv,
  explain,
  planner: () => planner(),
  adapt: () => planner(scenarios[state.view].brief),
  "view-plan"() {
    $("#result").scrollIntoView({ block: "start" });
  },
  "reset-brief": () => planner($("#brief").originalSeed),
  "clear-fields"() {
    sheet.querySelectorAll('[name^="field-"]').forEach((i) => (i.value = ""));
    $("#brief").syncProgress(true);
    refreshPlan();
  },
  "save-brief": () =>
    download(JSON.stringify(activePlan.brief, null, 2), "brief.json", "application/json"),
  copy: copyPlan,
  "same-client": (d) => drill({ query: clients[d.id] }),
  clear() {
    clearFilters();
    ledger();
  },
  undate() {
    state.day = null;
    ledger();
  },
  sort() {
    state.amountOrder = state.amountOrder === -1 ? 1 : -1;
    drawResults();
    $('[data-do="sort"]').focus();
  },
  done: (d) => finishTicket(Number(d.id)),
  move: (d) => moveLead(Number(d.id)),
};
document.addEventListener("click", (event) => {
  const node = event.target.closest(
    "[data-do],button[data-view],[data-receipt],[data-plan],[data-day],[data-tab],[data-ticket],[data-lead]",
  );
  if (!node) return;
  const d = node.dataset;
  if (d.do) actions[d.do](d);
  else if (d.view) go(d.view);
  else if (d.receipt) receipt(d.receipt);
  else if (d.plan) drill({ plan: d.plan, type: moneyChart.type });
  else if (d.day) drill({ day: Number(d.day), type: moneyChart.type });
  else if (d.tab) {
    state.renewTab = d.tab;
    renewal();
    $(`[data-tab="${d.tab}"]`).focus();
  } else if (d.ticket) openTicket(Number(d.ticket));
  else if (d.lead) openLead(Number(d.lead));
});
document.addEventListener("input", (e) => {
  const { id, value, dataset } = e.target;
  if (id === "global") suggest(value);
  if (id === "query") {
    state.query = value;
    drawResults();
  }
  if (id === "note") {
    drafts.set(Number(dataset.idx), value);
    e.target.closest(".case").querySelector('[data-do="done"]').disabled = !value.trim();
  }
});
document.addEventListener("change", (e) => {
  const { id, value } = e.target;
  if (id === "period") {
    state.days = Number(value);
    if (state.day !== null && state.day <= -state.days) state.day = null;
    state.view === "overview" ? overview() : ledger();
  }
  if (id === "filter-type") {
    state.type = value;
    drawResults();
  }
  if (id === "filter") {
    state.plan = value;
    drawResults();
  }
  if (id === "owner") {
    state.owner = value;
    pipeline();
  }
  if (id === "stage-filter") {
    state.pipelineStage = value;
    pipeline();
  }
  if (id === "stage") {
    const btn = sheet.querySelector('[data-do="move"]');
    btn.disabled = btn.dataset.from === value;
  }
});
document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (!document.querySelector("dialog[open]")) search();
  }
});
narrow.addEventListener("change", () => {
  if (state.catalog) return;
  if (sheet.open && sheet.classList.contains("case-modal")) sheet.close();
  if (state.view === "renewal") renewal();
  if (state.view === "pipeline") pipeline();
});
render();
const observePlot = new ResizeObserver(() => drawPlot());
observePlot.observe($("#main"));
const toolOnLoad = new URLSearchParams(location.search).get("tool");
const sampleKey = new URLSearchParams(location.search).get("scene");
if (toolOnLoad==="library") {
  state.catalog=true;
  render();
  const id=new URLSearchParams(location.search).get("item");
  const item=OrbitUI.catalog.find(c=>c.id===id);
  if(item) window.addEventListener("load",()=>{
    const group=item.references[0].split("&")[0];
    document.querySelector('[data-lib-tab="'+group+'"]')?.click();
    if (item.group==="motion") document.querySelector('[data-ml-scene="'+id.slice(7)+'"]')?.click();
    else if (id==="chart-quality") document.getElementById("oc-quality")?.scrollIntoView({block:"center"});
    else orbitCatalog.focusItem(group,id);
  },{once:true});
} else if (orbitCatalog.hasGroup(toolOnLoad) && (!location.hash || location.hash === "#catalog")) {
  state.catalog = true;
  render();
  const jump = () => {
    document.querySelector(`[data-lib-tab="${toolOnLoad}"]`)?.click();
    const id = new URLSearchParams(location.search).get("item");
    if (id) orbitCatalog.focusItem(toolOnLoad, id);
  };
  if (document.readyState === "complete") jump();
  else window.addEventListener("load", jump, { once: true });
} else if (toolOnLoad === "planner" && sampleKey === "timeline") {
  planner({...SaaSComposer.templates.studio, intent:"edit"});
} else if (toolOnLoad === "planner" && sampleKey === "home") {
  planner(homeBrief);
} else if (toolOnLoad === "planner" && sampleKey === "medical") {
  planner(medicalBrief);
} else if (toolOnLoad === "planner" && sampleKey === "dispatch") {
  planner(dispatchBrief);
} else if (toolOnLoad === "planner" && Object.hasOwn(SaaSComposer.workflowPresets, sampleKey)) {
  planner(SaaSComposer.workflowPresets[sampleKey]);
} else if (toolOnLoad === "planner" && Object.hasOwn(SaaSComposer.resourcePresets, sampleKey)) {
  planner(SaaSComposer.resourcePresets[sampleKey]);
} else if (toolOnLoad === "planner" && Object.hasOwn(SaaSComposer.presets, sampleKey)) {
  planner(SaaSComposer.presets[sampleKey]);
} else if (toolOnLoad === "planner" && Object.hasOwn(SaaSComposer.templates, sampleKey)) {
  planner(SaaSComposer.templates[sampleKey]);
} else if (
  ["catalog", "planner", "appearance", "lab"].includes(toolOnLoad) &&
  (!location.hash || toolOnLoad !== "catalog")
)
  actions[toolOnLoad]();

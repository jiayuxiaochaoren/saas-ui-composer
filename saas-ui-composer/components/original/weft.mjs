// Generated from the original Orbit catalog. Run node scripts/build-sample.cjs to refresh.
export const styles="/* The four yarns keep the same group order in every view, in any Orbit palette. */\n#jump-weft {\n  --wf-0: var(--accent);\n  --wf-1: var(--chart-2);\n  --wf-2: var(--chart-3);\n  --wf-3: color-mix(in srgb,var(--chart-4) 72%,var(--ink));\n}\n#jump-weft .kit-grid {grid-template-columns:repeat(2,minmax(0,1fr))}\n@container surface (max-width:780px) {\n  #jump-weft .kit-grid {grid-template-columns:minmax(0,1fr)}\n  .wf-heading button svg {transform:rotate(90deg)}\n}\n#jump-weft .kit-body {justify-content:space-between;font-size:13px;gap:14px}\n#jump-weft button {\n  min-height:0;padding:0;gap:5px;border-radius:6px;\n  border:0;background:none;box-shadow:none;font-size:12px;\n}\n#jump-weft button:enabled:hover:not(:where(.wf-patches button,.wf-load button)) {background-color:var(--hover)}\n#jump-weft button[aria-pressed=true] {background-color:var(--selected);box-shadow:inset 0 0 0 1px var(--accent)}\n#jump-weft img {display:block;border-radius:50%;flex:none}\n.wf-heading,.wf-heading h3,.wf-line,.wf-person,.wf-legend,.wf-legend span,.wf-lane-name {\n  display:flex;align-items:center;gap:7px;\n}\n.wf-line,.wf-heading {justify-content:space-between;flex-wrap:wrap}\n.wf-heading {margin-block:-6px}\n.wf-heading h3 {letter-spacing:-.015em;gap:9px}\n.wf-heading h3 svg {color:var(--muted)}\n.wf-line {min-height:32px;gap:6px 10px}\n#jump-weft .wf-heading button,#jump-weft .wf-link {\n  min-height:33px;padding-inline:5px;color:var(--accent);\n}\n#jump-weft .wf-primary {\n  min-height:34px;padding-inline:13px;background:var(--primary);\n  color:var(--on-primary);box-shadow:var(--control-shadow);\n}\n#jump-weft .wf-primary:hover:enabled {background:color-mix(in srgb,var(--primary) 88%,var(--on-primary))}\n.wf-readout {font-size:12px;line-height:1.7;color:var(--muted)}\n.wf-readout b {color:var(--ink);font-size:13px}\n.wf-warning {color:var(--warning-ink)}\n.wf-thread,.wf-state {display:inline-block;width:12px;height:12px;flex:none}\n.wf-thread {\n  background:linear-gradient(90deg,var(--yarn) 35%,transparent 35% 49%,var(--yarn) 49%);\n  transform:skew(-18deg);border-radius:2px;margin-inline:2px;\n}\n.wf-state {border-radius:50%;border:1.5px solid currentColor;display:grid;place-items:center}\n.wf-state.wf-todo {border-style:dashed}\n.wf-state.wf-doing {background:conic-gradient(currentColor 50%,transparent 0)}\n.wf-state.wf-review {border-radius:2px;transform:rotate(45deg) scale(.7)}\n.wf-state.wf-done {border:none}\n.wf-legend {flex-wrap:wrap;gap:6px 16px;font-size:12px;color:var(--orbit-secondary);min-height:32px}\n.wf-legend span {gap:4px}\n\n/* Paired port labels and strands share the same four-row grid. */\n.wf-flow {\n  display:grid;grid-template-columns:102px minmax(0,1fr) 88px;\n  gap:5px;align-items:center;\n}\n.wf-flow>svg {width:100%;height:184px}\n.wf-ports {display:grid;grid-template-rows:repeat(4,46px);align-items:center}\n#jump-weft .wf-ports button {height:37px;justify-content:flex-start;padding-inline:5px}\n.wf-ports b,.wf-lane-name b,.wf-person small {margin-left:auto}\n.wf-flow g {cursor:pointer}\n.wf-flow g.wf-dim {opacity:.17}\n.wf-flow g:is(:hover,:focus-visible) {opacity:1}\n.wf-trace {opacity:0}\n.wf-flow g:is(:hover,:focus-visible,[aria-pressed=true]) .wf-trace {opacity:1}\n.wf-lanes {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}\n.wf-lanes>div {\n  border-radius:9px;background:var(--recessed);padding:5px 6px 7px;\n  display:flex;min-width:0;flex-direction:column;gap:4px;\n}\n.wf-lanes small {align-self:center}\n.wf-lane-name {color:var(--orbit-secondary);font-size:12px;min-height:23px;padding-inline:4px}\n#jump-weft .wf-lanes button {\n  min-height:29px;padding:4px 8px;justify-content:flex-start;\n  background:var(--surface);box-shadow:var(--control-shadow);\n}\n#jump-weft .wf-lanes button:hover {background:var(--hover)}\n#jump-weft .wf-lanes button[aria-pressed=true] {background:var(--tint);box-shadow:inset 0 0 0 1px var(--accent)}\n.wf-card-title {font-size:11px;white-space:normal;text-align:left;text-wrap:balance}\n.wf-card-id {display:none}\n.wf-lanes .wf-thread {width:9px;height:11px}\n@container kit-body (min-width:470px) and (max-width:700px) {\n  #jump-weft .wf-lanes button {min-height:41px}\n}\n@container kit-body (min-width:900px) {\n  .wf-card-id {display:inline;color:var(--muted);font-size:11px}\n  .wf-card-title {font-size:12px}\n}\n@container kit-body (max-width:469px) {\n  .wf-lanes .wf-card-title {display:none}\n  .wf-card-id {display:inline}\n  .wf-lanes .wf-thread {margin-left:2px}\n  .wf-lanes>div {padding:4px}\n  .wf-lane-name {gap:4px;padding-inline:2px}\n}\n@container kit-body (max-width:405px) {\n  .wf-flow {grid-template-columns:75px minmax(0,1fr) 60px;gap:3px}\n  #jump-weft .wf-ports button {padding-inline:3px;gap:1px}\n  .wf-ports :is(.wf-thread,.wf-state),.wf-lanes .wf-state {display:none}\n  .wf-lanes {gap:4px}\n}\n@container kit-body (max-width:298px) {\n  .wf-lanes .wf-thread {display:none}\n  .wf-lane-name {flex-direction:column;gap:0;font-size:11px}\n  .wf-lane-name b {margin-left:0}\n  #jump-weft .wf-lanes button {justify-content:center;padding-inline:0}\n}\n\n/* Host-defined stages wrap by the available lane width, not the demo's four states. */\n.wf-lanes.wf-stages {\n  width:100%;grid-template-columns:repeat(auto-fit,minmax(min(100%,max(168px,calc((100% + 8px) / var(--columns) - 8px))),1fr));\n}\n.wf-stages .wf-lane-name {\n  min-height:32px;flex-direction:row;justify-content:space-between;\n  font-weight:600;color:var(--ink);overflow-wrap:anywhere;\n}\n.wf-stages .wf-lane-name b {font-variant-numeric:tabular-nums;color:var(--muted)}\n.wf-ticket {background:var(--surface);border-radius:7px;box-shadow:var(--control-shadow)}\n#jump-weft .wf-ticket button {\n  white-space:normal;overflow-wrap:anywhere;box-shadow:none;\n  gap:8px;min-height:38px;padding:7px 9px;width:100%;\n}\n#jump-weft .wf-ticket img {width:36px;height:40px;object-fit:contain;border-radius:5px}\n.wf-ticket button>span {display:grid;min-width:0;gap:2px;text-align:left}\n.wf-ticket small {font-size:11px;line-height:1.5;color:var(--muted)}\n.wf-ticket b {font-size:13px;line-height:1.5}\n.wf-actions {display:flex;flex-wrap:wrap;gap:2px;border-top:1px solid var(--line)}\n#jump-weft .wf-actions button {width:auto;min-height:32px;color:var(--accent)}\n\n/* One invisible button per day, with a pinned marker instead of an overlay. */\n.wf-ridge {position:relative;display:flex;height:160px}\n.wf-ridge svg {position:absolute;inset:0;width:100%;height:136px;pointer-events:none}\n#jump-weft .wf-ridge button {position:relative;flex:1;align-items:flex-end;box-shadow:none;border-radius:3px}\n#jump-weft .wf-ridge button:is(:hover,:focus-visible,[aria-pressed=true],.wf-range) {\n  background:color-mix(in srgb,var(--ink) 7%,transparent);\n}\n.wf-ridge button:is(:hover,:focus-visible,[aria-pressed=true])::before {\n  content:\"\";position:absolute;top:8px;bottom:25px;border-left:1px dashed var(--ink);\n}\n.wf-ridge button:is(:hover,:focus-visible,[aria-pressed=true]) i {\n  position:absolute;top:calc(var(--y) - 6px);width:11px;height:11px;transform:rotate(45deg);\n  background:var(--ink);border:2px solid var(--surface);box-shadow:0 0 0 1px var(--ink);\n}\n.wf-ridge .wf-scale {position:absolute;inset:auto 0 0;pointer-events:none}\n.wf-scale {\n  display:flex;justify-content:space-between;\n  padding-inline:max(0px,calc(50% / var(--days,19) - 15px));\n}\n.wf-scale small {font-size:11px;white-space:nowrap;width:30px;text-align:center}\n.wf-job-id {display:none}\n.wf-gantt>div,#jump-weft .wf-gantt button {\n  display:grid;grid-template-columns:clamp(60px,32%,168px) minmax(0,1fr);column-gap:12px;\n  width:100%;text-align:left;align-items:center;min-height:30px;padding-inline:5px;\n}\n.wf-track {\n  display:grid;grid-template-columns:repeat(var(--days),minmax(0,1fr));align-items:center;\n  position:relative;height:100%;\n  background:repeating-linear-gradient(90deg,var(--line) 0 1px,transparent 1px calc(100% / var(--days)));\n}\n.wf-track::before {\n  content:\"\";position:absolute;height:100%;left:calc((var(--day) + .5) / var(--days) * 100%);\n  border-left:1px dashed var(--muted);\n}\n.wf-track i {\n  position:relative;display:block;height:13px;border-radius:4px;transform:skewX(-10deg);\n  background:repeating-linear-gradient(134deg,transparent 0 5px,color-mix(in srgb,var(--surface) 23%,transparent) 5px 6px),var(--yarn);\n}\n.wf-gantt p {padding:24px 0;color:var(--muted);text-align:center}\n@container kit-body (max-width:444px) {\n  .wf-job-title {display:none}\n  .wf-job-id {display:inline}\n  .wf-gantt>div,#jump-weft .wf-gantt button {grid-template-columns:55px minmax(0,1fr);column-gap:4px}\n}\n@container kit-body (max-width:304px) {\n  .wf-ridge .wf-scale small:nth-of-type(2n) {display:none}\n  .wf-ridge button:is(:hover,:focus-visible,[aria-pressed=true]) i {width:7px;height:7px;top:calc(var(--y) - 4px)}\n  .wf-legend {display:grid;grid-template-columns:1fr 1fr}\n}\n\n/* Textile swatches and a separate capacity scale. */\n.wf-members {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px 22px}\n.wf-person {font-size:12px}\n.wf-patches {display:flex;gap:5px;padding:0 3px;margin-top:6px}\n#jump-weft .wf-patches button {\n  --patch:color-mix(in srgb,var(--yarn) 59%,var(--ink));\n  flex:1;min-height:32px;position:relative;transform:skewX(-9deg);\n  background:repeating-linear-gradient(132deg,transparent 0 4px,color-mix(in srgb,var(--surface) 10%,transparent) 4px 5px),var(--patch);\n  color:var(--surface);font-size:11px;font-weight:620;border-radius:5px;\n  box-shadow:inset 0 -2px 0 var(--kit-shade),var(--shadow);\n}\n#jump-weft .wf-patches button:is(:hover,[aria-pressed=true]) {outline:2px solid var(--ink);outline-offset:1px}\n.wf-patches button>span:first-child {display:flex;align-items:center;gap:4px;transform:skewX(9deg);margin-bottom:3px}\n.wf-stitches {position:absolute;bottom:3px;left:4px;right:4px;display:flex;gap:2px}\n.wf-stitches i {flex:1;height:2px;border-radius:2px;background:var(--ink);opacity:.4}\n.wf-stitches .wf-sewn {background:var(--surface);opacity:1}\n.wf-load {\n  display:grid;grid-template-columns:76px repeat(5,minmax(0,1fr));\n  gap:5px;align-items:center;text-align:center;\n}\n.wf-load>span {display:flex;align-items:center;gap:7px;font-size:12px}\n.wf-load small:first-child {text-align:left}\n#jump-weft .wf-load button {\n  --weight:color-mix(in srgb,var(--accent) 22%,var(--surface));\n  height:30px;font-weight:580;background:linear-gradient(to top,var(--weight) var(--pct),transparent 0),var(--soft);\n}\n#jump-weft .wf-load .wf-over {\n  --weight:color-mix(in srgb,var(--danger) 14%,var(--surface));\n  color:var(--danger-ink);\n}\n#jump-weft .wf-load button:hover {box-shadow:inset 0 0 0 1px var(--muted)}\n@container kit-body (min-width:740px) {\n  .wf-members {grid-template-columns:repeat(3,minmax(0,1fr));row-gap:22px}\n  #jump-weft .wf-patches button {min-height:42px}\n}\n@container kit-body (max-width:449px) {\n  .wf-patches .wf-state {display:none}\n}\n@container kit-body (max-width:355px) {\n  .wf-members {grid-template-columns:minmax(0,1fr)}\n  .wf-patches .wf-state {display:grid}\n  .wf-load {grid-template-columns:30px repeat(5,minmax(0,1fr));gap:4px 3px}\n  .wf-load img {display:none!important}\n  .wf-load small {font-size:11px}\n  #jump-weft .wf-load button {font-size:11px}\n}\n\n/* Two predecessors merge into a common path. Only the selected proposal is mutable. */\n.wf-graph {\n  position:relative;display:grid;\n  grid-template-columns:repeat(3,minmax(0,1fr) clamp(13px,5%,52px)) minmax(0,1fr);\n  grid-template-rows:repeat(2,90px);align-items:center;row-gap:12px;padding:7px 0;\n  background:radial-gradient(circle,var(--orbit-wire-muted) .75px,transparent 1px) 0 0/10px 10px;\n}\n#jump-weft .wf-graph button {\n  display:flex;flex-direction:column;justify-content:center;gap:5px;\n  background:var(--surface);border:1px solid var(--line);min-height:84px;\n  box-shadow:var(--shadow);padding:7px 4px;white-space:normal;\n}\n#jump-weft .wf-graph button:is([aria-pressed=true],:hover:enabled) {background:var(--tint);border-color:var(--accent)}\n#jump-weft .wf-graph button:disabled {opacity:1}\n.wf-graph button span {display:flex;align-items:center;gap:5px;font-size:11px;color:var(--orbit-secondary)}\n.wf-graph button small {font-size:11px}\n.wf-graph button b {text-wrap:balance}\n.wf-graph button:first-of-type {grid-area:1/1}\n.wf-graph button:nth-of-type(2) {grid-area:2/1}\n.wf-graph button:nth-of-type(3) {grid-area:1/3/3}\n.wf-graph button:nth-of-type(4) {grid-area:1/5/3}\n.wf-graph button:nth-of-type(5) {grid-area:1/7/3}\n.wf-edge {width:100%;height:102px;color:var(--muted);grid-area:1/2/3;overflow:visible}\n.wf-edge-2 {grid-column:4}\n.wf-edge-3 {grid-column:6}\n.wf-edge.wf-active {color:var(--accent)}\n.wf-options {display:inline-flex;align-items:center;gap:3px;padding:3px;background:var(--recessed);border-radius:8px}\n#jump-weft .wf-options button {min-height:30px;padding:4px 8px}\n#jump-weft .wf-options button[aria-pressed=true] {background:var(--control);box-shadow:var(--control-shadow);color:var(--accent);font-weight:650;opacity:1}\n.wf-changes>div {\n  display:grid;grid-template-columns:1fr 1fr 1fr;\n  align-items:center;gap:6px;padding:8px 0;text-align:right;\n  border-bottom:1px solid var(--line);font-size:12px;\n}\n.wf-changes>div>:first-child {display:flex;align-items:center;gap:5px;text-align:left}\n.wf-changes b {color:var(--accent)}\n@container kit-body (max-width:478px) {\n  .wf-graph button b,.wf-graph button small,.wf-graph .wf-thread {display:none}\n  .wf-graph {grid-template-rows:repeat(2,56px)}\n  #jump-weft .wf-graph button {min-height:51px}\n  .wf-edge {height:68px}\n}\n@container kit-body (max-width:314px) {\n  .wf-changes .wf-thread,.wf-graph .wf-state {display:none}\n  .wf-changes>div {font-size:11px;grid-template-columns:.8fr 1fr 1fr;gap:4px}\n}\n@media (forced-colors:active) {\n  #jump-weft [aria-pressed=true] {outline:2px solid Highlight}\n  #jump-weft button {border:1px solid ButtonText}\n  .wf-track i {background:ButtonText}\n}\n\n#jump-weft [data-portable-panel] button {white-space:normal;overflow-wrap:anywhere;min-height:38px}\n#jump-weft [data-portable-panel] .wf-patches button {padding:8px;font-size:13px}\n#jump-weft [data-portable-panel] .wf-load {grid-template-columns:repeat(auto-fit,minmax(min(120px,100%),1fr));gap:8px}\n#jump-weft [data-portable-panel] .wf-load button {height:auto;min-height:72px;flex-direction:column}\n#jump-weft [data-portable-panel] .wf-gantt button {grid-template-columns:minmax(0,1fr) minmax(0,1.75fr);min-height:54px}\n#jump-weft [data-portable-panel] .wf-gantt button>span:first-child {display:grid;gap:3px;padding-block:5px}\n#jump-weft [data-portable-panel] .wf-track {display:flex;align-self:stretch;height:auto}\n#jump-weft [data-portable-panel] .wf-track::before {display:none}\n#jump-weft [data-portable-panel] .wf-track i {position:absolute;top:calc(50% - 6px)}\n#jump-weft [data-portable-panel] .wf-flow {align-items:start}\n#jump-weft [data-portable-panel] .wf-flow svg {height:calc(var(--lanes)*46px)}\n#jump-weft [data-portable-panel] .wf-ports {grid-template-rows:none;grid-auto-rows:46px}\n#jump-weft [data-portable-panel] .wf-ports span {\n  display:flex;gap:5px;justify-content:space-between;padding-inline:4px;font-size:12px;overflow-wrap:anywhere;\n  line-height:1.35;max-height:40px;overflow:hidden;\n}\n#jump-weft [data-portable-panel] .wf-index {display:flex;gap:4px;flex-wrap:wrap}\n#jump-weft [data-portable-panel] .wf-index button {padding:5px 8px;flex-wrap:wrap}\n#jump-weft [data-portable-panel] .wf-graph {display:grid;gap:10px;grid-template-columns:1fr;grid-template-rows:none}\n#jump-weft [data-portable-panel] .wf-graph button {\n  grid-area:auto;grid-template-columns:minmax(0,1fr) 14px minmax(0,1fr);display:grid;min-height:44px;padding:10px;\n}\n#jump-weft [data-portable-panel] .wf-graph span {justify-content:center}\n#jump-weft [data-portable-panel] .wf-viewport {overflow:auto}\n#jump-weft [data-portable-panel] .wf-ridge {min-width:calc(var(--count)*62px);height:auto;align-items:stretch}\n#jump-weft [data-portable-panel] .wf-ridge button {min-width:0;padding-top:138px;align-items:start}\n#jump-weft [data-portable-panel] .wf-ridge span {display:grid}\n#jump-weft [data-portable-panel] button[data-static] {opacity:1;cursor:default}";
export function create(env) {
  const {document,window,matchMedia,ResizeObserver,IntersectionObserver,setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame,cancelAnimationFrame,originalProps,originalEmit,Scene,icon,esc,orbitCue,orbitChartIntro,scenePortrait,placeOrbitPopover,bindColumnMenu,options,clients,plans,owners,asOf,dayKey,dailyAmounts,receipts,sumAmounts,currency,mark,avatarFor,matches,dateLabel,paymentTypes,state,$,location,download,downloadReceipts,drill,receipt,dialog,sheet}=env;
  // Inlined into the standalone packs. The catalog never supplies content.
// Keep business commands out of the visual surface. Only the host may execute one.
function portableView(props, render, afterMount) {
  const content = props.content;
  const commands = [];
  const text = (value) => esc(String(value ?? ""));
  const key = (v) => Number.isFinite(v) || (typeof v === "string" && v.trim().length > 0);
  const visible = (item) => item?.visible !== false && item?.authorized !== false && item?.readable !== false && !item?.private && !item?.masked && !item?.hidden && !item?.sensitive;
  if (!content || typeof content !== "object" || Array.isArray(content))
    throw TypeError("content 需要对象，不能回退到演示数据");
  function records(rows) {
    if (!Array.isArray(rows)) throw TypeError("请提供数组");
    const keys = new Set();
    return rows.filter(visible).map((r) => {
      if (!key(r?.id) || keys.has(String(r.id)) || !key(r.label))
        throw TypeError("每项都需要唯一 id 和非空 label");
      keys.add(String(r.id));
      return r;
    });
  }
  function command(row, group) {
    const a = row.action;
    if (!a || !visible(a)) return null;
    const scopes = [props, content, group, row, a];
    const navigation = a.readOnly === true;
    if (!navigation && (a.authorized !== true || scopes.some(s => s?.readOnly))) return null;
    if (!key(a.id) || !key(a.label)) throw TypeError("操作需要 id 和 label");
    const detail = { id:a.id };
    if (row.id != null) detail.value = row.id;
    if (group) detail.group = group.id;
    const enabled = () => scopes.every(s => visible(s) && !s?.disabled && !s?.busy)
      && (navigation ? a.readOnly === true : a.authorized === true && !scopes.some(s => s?.readOnly));
    const index = commands.push(() => {
      if (enabled() && typeof originalEmit === "function")
        originalEmit(navigation ? "navigate" : "request", { ...detail });
    }) - 1;
    return {
      label: text(a.label), navigation,
      attrs: `type="button" data-view-command="${index}"${enabled() ? "" : " disabled"}`,
    };
  }
  return {
    renderItem(id) {
      commands.length = 0;
      if (!visible(props) || !visible(content)) return "";
      return render(id, content, { text, key, records, command, visible });
    },
    bindItem(root) {
      const buttons = root.querySelectorAll("[data-view-command]");
      root.dataset.viewCommands = String(commands.length);
      buttons.forEach(b => b.onclick = commands[Number(b.dataset.viewCommand)]);
      const dispose = afterMount?.(root);
      return () => {
        buttons.forEach(b => b.onclick = null);
        dispose?.();
      };
    },
  };
}

// Reuse the catalog frame, including its container breakpoints. A context
// switch may change the row labels, never grant the source demo's actions.
function portablePanel(props, render, afterMount) {
  let rows;
  return portableView(props, (id, c, tools) => {
    const { text, key, records, command } = tools;
    rows = records(c.rows);
    function requireField(ok, message) {
      if (!ok) throw TypeError(id+" · "+message);
    }
    const controls = new Map();
    for (const row of rows) {
      const a = row.action;
      requireField(!a || (a.id==="open" && a.readOnly===true), "仅支持按对象键打开");
      const handle = command(row);
      const pressed = row.id===props.selected;
      controls.set(row, (handle?.attrs ?? 'type="button" disabled data-static')+
        ' data-id="'+text(row.id)+'" aria-pressed="'+pressed+'"');
    }
    const label = props.title ?? c.label;
    const title = key(label) && props.showTitle!==false ? '<h3>'+text(label)+'</h3>' : "";
    const body = rows.length ? render(id, c, rows, {
      ...tools, requireField, attrs:r=>controls.get(r),
      amount:n=>Number.isFinite(n) && n>=0,
      note:r=>key(r.note) ? text(r.note) : ""
    }) : '<small role="status">'+text(c.empty ?? "暂无记录")+'</small>';
    return '<div class="kit-grid" style="grid-template-columns:minmax(0,1fr)">'+
      '<article class="kit-cell'+(title?"":" original-bare")+'" id="'+id+'" data-portable-panel>'+
      title+'<div class="kit-body">'+body+'</div></article></div>';
  }, root => afterMount?.(root,rows));
}

// Shared by both calendar views. Positions use civil days in UTC and an
// inclusive end. Neither office hours nor weekdays are presumed.
function portableDays(rows) {
  function day(value) {
    const stamp=Date.parse(value);
    if(typeof value!=="string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
      !Number.isFinite(stamp) || new Date(stamp).toISOString().slice(0,10)!==value)
      throw TypeError("区间需提供有效的 YYYY-MM-DD 日期");
    return stamp/86400000;
  }
  const bars=rows.map(r=>{
    const begin=day(r.start), end=day(r.end);
    if(end<begin)throw TypeError("结束日期不能早于开始日期");
    return {r,begin,end};
  });
  const min=bars.reduce((n,b)=>Math.min(n,b.begin),Infinity);
  const max=bars.reduce((n,b)=>Math.max(n,b.end),-Infinity);
  const size=max-min+1;
  return {start:new Date(min*86400000).toISOString().slice(0,10),end:new Date(max*86400000).toISOString().slice(0,10),
    size,bars:bars.map(({r,begin,end})=>({r,left:(begin-min)/size*100,width:(end-begin+1)/size*100}))};
}

// A review is a request to the host, never a local change of business state.
// The source system re-checks version, permissions and conflicts on submission.
function portableReview(props,id){
  let rows, origin, c, request;
  const allowed=o=>o && o.authorized!==false && o.visible!==false && o.readable!==false &&
    !o.hidden && !o.private && !o.masked && !o.sensitive && !o.busy && !o.disabled;
  const transfer=id==="res-transfer";
  return portableView(props, (component,data,{records,key,text})=>{
    c=data;
    const label=key(c.label)?text(c.label):"";
    if(component!==id || !label || !Array.isArray(c.rows) || !key(c.version))throw TypeError("请提供标题、版本和待复核数据");
    rows=records(c.rows.filter(allowed));
    let body;
    if(transfer){
      origin=c.source;
      if(!allowed(origin)||!key(origin.id)||!key(origin.label)||!key(c.record))
        throw TypeError("请提供可见的当前归属和对象");
      rows=rows.filter(r=>r.available===true && r.authorized===true && String(r.id)!==String(origin.id));
      body='<div class="rk-source"><small>当前归属</small><b>'+text(origin.label)+'</b></div>'+
        '<label class="rk-target-select">目标<select data-target><option disabled selected value="">请选择</option>'+
        rows.map((r,i)=>'<option value="'+i+'">'+text(r.label)+'</option>').join("")+'</select></label>';
    }else {
      if(rows.length!==c.rows.length || rows.some(r=>!key(r.before)||!key(r.after)))throw TypeError("必须能够核对全部变更");
      body='<div class="wf-changes"><div><small>对象</small><small>当前</small><small>拟变更</small></div>'+
        rows.map(r=>'<div><span>'+text(r.label)+'</span><span>'+text(r.before)+'</span><b>'+text(r.after)+'</b></div>').join("")+'</div>';
    }
    const empty=transfer?"暂无可选目标":"暂无变更";
    const title=props.showTitle===false?"":'<h3>'+label+'</h3>';
    request=transfer?"转移":"变更";
    return '<div class="kit-grid" style="grid-template-columns:minmax(0,1fr)"><article class="kit-cell" id="'+id+'">'+title+
      '<div class="kit-body">'+body+'<small role="status">'+text(rows.length?c.note||"":empty)+'</small>'+
      '<div class="'+(transfer?"rk-confirm":"wf-line")+'"><button type="button" data-cancel hidden>取消</button>'+
      '<button class="'+(transfer?"primary":"wf-primary")+'" type="button" data-confirm disabled>核对'+request+'</button></div></div></article></div>';
  },root=>{
    const select=root.querySelector("[data-target]"),accept=root.querySelector("[data-confirm]"),cancel=root.querySelector("[data-cancel]");
    if(!accept)return;
    const sourceKey=origin?.id,recordKey=c.record;
    const snapshot=rows.map(({id,before,after})=>({id,before,after}));
    const stillCurrent=(r,i)=>c.rows?.includes(r) && r.id===snapshot[i].id &&
      r.before===snapshot[i].before && r.after===snapshot[i].after;
    const status=root.querySelector("[role=status]");
    const writable=o=>allowed(o) && !o.readOnly;
    const version=c.version, target=()=>select?.value?rows[Number(select.value)]:null;
    const permitted=()=>writable(props)&&writable(c)&&c.authorized===true && c.version===version && rows.length>0 &&
      (transfer ? writable(origin)&&c.source===origin&&origin.id===sourceKey&&c.record===recordKey&&
        writable(target())&&target().available===true&&target().authorized===true&&stillCurrent(target(),Number(select.value)) :
        rows.every(writable)&&c.rows.length===rows.length&&rows.every(stillCurrent));
    const reset=()=>{
      cancel.hidden=true; accept.textContent="核对"+request;accept.disabled=!permitted();
      if(select)select.disabled=!writable(c)||!writable(props)||c.authorized!==true||!rows.length;
      if(rows.length)status.textContent=c.note||"";
    };
    reset();
    if(select)select.onchange=reset;
    cancel.onclick=reset;
    accept.onclick=()=>{
      if(!permitted())return reset();
      if(cancel.hidden){
        if(select)select.disabled=true;
        status.textContent=transfer?origin.label+" → "+target().label:"待确认 "+rows.length+" 项";
        cancel.hidden=false;accept.textContent="确认"+request;
        return;
      }
      const payload=transfer?{action:"transfer",version,id:c.record,from:origin.id,to:target().id}:
        {action:"apply",version,changes:rows.map(({id,before,after})=>({id,before,after}))};
      accept.disabled=true;cancel.hidden=true;
      status.textContent="等待业务系统确认";
      originalEmit("request",payload);
    };
    return ()=>{accept.onclick=cancel.onclick=null;if(select)select.onchange=null;};
  });
}
  // Fictional project data. Calendar arithmetic uses UTC dates, never local midnights.
const WeftData = (() => {
  "use strict";
  const TODAY = "2026-09-15";
  const DAY = 86400000;
  const stamp = date => {
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return NaN;
    const value = Date.parse(date);
    return Number.isFinite(value) && iso(value) === date ? value : NaN;
  };
  const iso = value => new Date(value).toISOString().slice(0, 10);
  const weekday = value => [1, 2, 3, 4, 5].includes(new Date(value).getUTCDay());
  function shift(date, count) {
    const next = stamp(date) + count * DAY;
    return Number.isInteger(count) && next >= Date.parse("0001-01-01") && next <= Date.parse("9999-12-31")
      ? iso(next) : "";
  }
  function days(start, end) {
    const last = stamp(end), result = [];
    for (let d = stamp(start); d <= last; d += DAY) result.push(iso(d));
    return result;
  }
  const workdays = (start, end) => days(start, end).filter(date => weekday(Date.parse(date)));

  // Load cells need the same denominator for every day, without walking the
  // whole interval per cell. Count full weeks and only inspect the remainder.
  function duration(start, end) {
    const a = stamp(start), b = stamp(end);
    if (!(a <= b)) return 0;
    const count = (b - a) / DAY + 1;
    let n = 5 * Math.floor(count / 7);
    for (let i = 0; i < count % 7; i++) if (weekday(a + i * DAY)) n++;
    return n;
  }

  function seed() {
    const people = [
      ["林清", "项目负责人"], ["江野", "品牌设计师"], ["许棠", "内容策划"],
      ["陈屿", "前端工程师"], ["周朔", "产品经理"], ["沈禾", "市场运营"]
    ].map(([name, role], i) => ({id: "u" + (i + 1), name, role, capacity: 8}));
    const date = d => "2026-09-" + String(d).padStart(2, "0");
    const projects = [
      {id: "p1", name: "山野来信 · 秋季上新", end: date(25), members: people.map(p => p.id),
        description: "围绕轻量背包和防风外套，完成秋季徒步系列的视觉、专题页和开售准备。"},
      {id: "p2", name: "微屿 · 民宿预订改版", end: date(24), members: ["u1", "u2", "u4", "u5", "u6"],
        description: "从选房到入住确认，缩短海岛民宿的移动预订流程。"},
      {id: "p3", name: "空谷 · 城市影展", end: date(30), members: ["u1", "u2", "u3", "u6"],
        description: "为三个放映空间安排秋季纪录片展映、导演对谈和观众招募。"}
    ];
    const tasks = [];
    function series(project, prefix) {
      const key = n => prefix + "-" + n;
      return (num, title, group, status, owner, start, end, hours, priority, deps, description, steps, count, note) => {
        const checks = steps.split("|").map((text, i) => ({text, done: status === "done" || i < count}));
        const comments = note ? [{author: people[note[0]-1].name, time: "09/" + note[1], text: note[2]}] : [];
        tasks.push({id: key(num), project, title, description, group, status, owner: "u" + owner,
          start: date(start), end: date(end), hours, priority, deps: deps.map(key), checks, comments});
      };
    }
    const outdoor = series("p1", "SN");
    outdoor(101, "确认秋季首发款与定价", 3, "done", 1, 7, 8, 8, "高", [],
      "锁定首发颜色、容量与门店零售价，给商品组同步最终款号。", "核对款号|确认定价|同步商品组", 3,
      [6, "08 15:10", "首发保留松针绿、砂岩白两色，补货单按这个版本走。"]);
    outdoor(102, "山径图形与配色规范", 0, "done", 2, 7, 9, 18, "中", [],
      "从山径等高线提炼秋季图案，为海报、详情页和吊牌交付矢量文件。", "绘制等高线|校准印刷色|打包源文件", 3);
    outdoor(103, "竹岭徒步外景拍摄", 1, "done", 3, 8, 10, 18, "高", [],
      "拍摄背负系统、侧袋取水和雨后登顶三个场景，补齐竖版素材。", "确认场地|完成实拍|归档原片", 3,
      [3, "10 17:42", "最后一组广角镜头已补拍，横竖版都在原片目录。"]);
    outdoor(104, "接入商品与库存接口", 2, "done", 4, 9, 11, 15, "高", [101],
      "对齐商品款号和仓库可售库存，售罄时关闭购买入口。", "对齐规格字段|联调库存|测试售罄", 3);
    outdoor(105, "门店首批配货清单", 3, "done", 6, 9, 10, 10, "中", [101],
      "按门店样衣尺码和往年销量拆分首批配货。", "收齐门店需求|确认仓库配额", 2);

    outdoor(106, "轻量背包主视觉定稿", 0, "review", 2, 10, 14, 18, "高", [102],
      "核对松针绿背包在浅色背景上的轮廓，为专题页交付桌面与移动端首图。", "修整肩带边缘|检查移动端裁切|确认终稿", 2,
      [1, "14 16:40", "竖版的登山杖靠近标题，请留出一行字的位置再给我看一版。"]);
    outdoor(107, "三条轻徒步路线手册", 1, "review", 3, 11, 15, 12, "中", [103],
      "按路程由短到长编排路线和实拍图，为每条路线配一张装备清单。", "整理路线|补齐图注|核对里程", 2,
      [6, "15 09:20", "竹岭环线请从南入口起算，和线下活动一致。"]);
    outdoor(108, "下单转化埋点方案", 2, "review", 5, 14, 15, 8, "中", [104],
      "确认首图点击、切换规格、加入购物车和下单成功的事件口径。", "确认事件字段|排查重复上报", 1);
    outdoor(109, "会员预售权益核对", 3, "review", 6, 11, 15, 12, "高", [105],
      "核对会员提前购的时间、赠品门槛和库存上限。", "核实赠品数量|确认会员名单|复核叠加规则", 2,
      [1, "14 11:15", "请补充赠品领完后会员端的提示文案。"]);

    outdoor(110, "门店橱窗海报与吊旗", 0, "doing", 2, 15, 17, 21, "中", [102],
      "将山径图形延展成门店橱窗和窄幅吊旗两套印刷稿。", "确认尺寸|排版横竖两版|输出打样稿", 1);
    outdoor(111, "秋季上新专题页", 2, "doing", 4, 14, 17, 24, "高", [104],
      "完成路线推荐、颜色切换和一键加购，预留主视觉替换位。", "搭建页面骨架|接入商品数据|验证一键加购|适配小屏", 2,
      [4, "15 09:35", "已接入两款新品。林清，请确认门店自提是否也在首版开放。"]);
    outdoor(112, "剪辑 30 秒山径短片", 1, "doing", 3, 15, 18, 20, "高", [103],
      "用林间脚步声衔接三段徒步场景，交付竖版短片和静音字幕版。", "挑选镜头|完成粗剪|混音与字幕|输出双版本", 1,
      [2, "15 10:05", "片尾的山径标志用单色版，留两秒定格。"]);
    outdoor(113, "联名徒步店体验日排班", 3, "doing", 6, 14, 16, 12, "低", [],
      "和两家合作门店约定体验日分工，留出设备布置时间。", "确认活动场次|分配讲解员|通知门店", 1);

    outdoor(114, "整理新品客服问答", 1, "todo", 1, 16, 18, 9, "中", [],
      "汇总背负尺寸、防雨罩和退换货的常见问题，生成门店速查版。", "汇总问题|核实产品参数|发给客服", 0);
    outdoor(115, "专题页联调与验收", 2, "todo", 5, 18, 21, 12, "高", [111, 106],
      "替换正式首图，走查首屏加载、规格切换和售罄提示，留存验收截图。", "替换正式首图|走查购买路径|交付验收记录", 0,
      [5, "15 10:30", "排期留了两个工作日，等主视觉和专题页一起交付。"]);
    outdoor(116, "开售倒计时海报", 0, "todo", 2, 18, 21, 10, "低", [110],
      "沿用橱窗海报的构图，制作开售前三天的社交媒体配图。", "替换日期|导出方图与竖图", 0);
    outdoor(117, "开售前全链路演练", 3, "todo", 1, 22, 23, 10, "高", [115],
      "联合仓库与客服从加购走到取消订单，记录库存回补时间。", "准备演练账号|模拟下单|核对库存回补", 0);
    outdoor(118, "全渠道开售与首日复盘", 3, "todo", 6, 24, 25, 12, "高", [117],
      "确认门店与线上同步开售，次日复盘各渠道转化与缺货款。", "发布开售通知|核对渠道数据|整理首日复盘", 0);

    const stay = series("p2", "IS");
    stay(201, "梳理取消预订原因", 3, "done", 6, 7, 8, 8, "中", [],
      "抽取近期取消订单的反馈，归类费用、房型和交通问题。", "汇总访谈|标注原因", 2);
    stay(202, "重绘房型选择流程", 2, "done", 5, 9, 11, 15, "高", [201],
      "对齐日期、同住人和价格字段，补上无可订房型时的替代路径。", "整理字段|验证原型", 2);
    stay(203, "海景房详情页设计", 0, "review", 2, 14, 15, 6, "中", [202],
      "突出窗外朝向和实际床宽，将同类房型的差异放在图集下方。", "排布图集|复核大字模式", 1,
      [5, "15 10:10", "海景房的窗户朝西，已补充日落实拍图。"]);
    stay(204, "房态日历价格联动", 2, "doing", 4, 15, 18, 16, "高", [202],
      "切换入住日期时按晚展示价格，房态变化后保留可用日期。", "展示分日价格|处理不可订日期|测试跨月", 1);
    stay(205, "到店指引双语校对", 1, "doing", 1, 14, 16, 12, "低", [],
      "确认渡轮码头和夜间接驳的中英文地名。", "核对码头|核对时刻表", 1);
    stay(206, "预订流程回归测试", 2, "todo", 5, 21, 22, 10, "高", [203, 204],
      "用单人和家庭订单验证从选房到确认入住的全过程。", "单人订单|家庭订单|退订测试", 0);
    stay(207, "前台试用培训", 3, "todo", 6, 23, 24, 6, "中", [206],
      "用演示订单向岛上两班前台展示改版后的入住流程。", "准备演示|记录问题", 0);

    const film = series("p3", "FF");
    film(301, "锁定三个放映场地", 3, "done", 1, 9, 11, 12, "高", [],
      "核对放映规格、座位数量与散场路线。", "确认场地|归档场租凭证", 2);
    film(302, "导演对谈提纲", 1, "review", 3, 14, 15, 4, "低", [],
      "围绕城市声景与档案素材整理提问顺序。", "整理问题|发给主持人确认", 1);
    film(303, "影展场刊版式", 0, "doing", 2, 14, 18, 10, "中", [301],
      "用三种页眉区分放映地点，重点展示无障碍场次。", "设计网格|对齐场次表|检查出血", 1);
    film(304, "观众报名和候补规则", 3, "doing", 1, 15, 17, 9, "中", [301],
      "按场馆容量约定候补顺序和最晚入场时间。", "确定名额|确认退票规则", 1);
    film(305, "完成片目导赏文案", 1, "todo", 3, 21, 23, 18, "中", [302],
      "为六部纪录片各写一段不剧透的观影提示。", "写导赏|核对片名|确认授权", 0);
    film(306, "场刊合版送印", 0, "todo", 2, 24, 25, 8, "高", [303, 305],
      "核对最终放映场次和文字页，打样后发印厂。", "输出印刷稿|复核样张", 0);
    film(307, "首映签到与问卷回收", 3, "todo", 6, 28, 30, 15, "高", [304],
      "安排三个场馆的签到台和匿名反馈问卷。", "分配志愿者|布置签到台|汇总问卷", 0);
    return {projects, people, tasks};
  }

  const blocked = (db, task) => task.deps.map(id => db.tasks.find(t => t.id === id && t.project === task.project))
    .filter(t => t && t.status !== "done");

  // Capacity is shared across projects. Planned effort includes finished work and
  // is distributed across weekdays only, without rounding the individual shares.
  function load(db, owner, date) {
    if (!weekday(stamp(date))) return {hours: 0, capacity: 0, tasks: []};
    const capacity = db.people.find(p => p.id === owner)?.capacity;
    const tasks = db.tasks.filter(t => t.owner === owner && t.start <= date && t.end >= date);
    const hours = tasks.reduce((sum, t) => sum + t.hours / duration(t.start, t.end), 0);
    return {hours, capacity: Number.isFinite(capacity) ? capacity : null, tasks};
  }

  function nextWorkday(after) {
    let date = shift(after, 1);
    while (date && !weekday(stamp(date))) date = shift(date, 1);
    return date;
  }

  // Compute the full proposal before the user confirms. Affected successors
  // keep their original workday count, even across weekends and shared joins.
  function plan(db, task) {
    if (!task?.id || !task.title?.trim()) return {error: "请填写任务名称。"};
    const project = db.projects.find(p => p.id === task.project);
    const old = db.tasks.find(t => t.id === task.id);
    if (!project || (old && old.project !== task.project)) return {error: "任务与项目不匹配。"};
    if (!project.members.includes(task.owner) || !db.people.some(p => p.id === task.owner))
      return {error: "请选择项目内的负责人。"};
    if (!["todo", "doing", "review", "done"].includes(task.status)) return {error: "请选择任务状态。"};
    if (!Number.isFinite(task.hours) || task.hours <= 0) return {error: "计划工时必须大于 0。"};
    if (!duration(task.start, task.end)) return {error: "请检查起止日期，排期至少包含一个工作日。"};
    if (!Array.isArray(task.deps)) return {error: "请检查前置任务。"};

    const candidate = {...task, title: task.title.trim(), deps: [...new Set(task.deps)]};
    const tasks = old ? db.tasks.map(t => t.id === task.id ? candidate : t) : [...db.tasks, candidate];
    const local = new Map(tasks.filter(t => t.project === project.id).map(t => [t.id, t]));
    if (candidate.deps.some(id => !local.has(id))) return {error: "只能关联当前项目中存在的前置任务。"};

    // Topological order is independent of board sorting. Check for cycles
    // before comparing dates so a cycle cannot masquerade as a timing issue.
    const order = [], visiting = new Set(), visited = new Set();
    function visit(t) {
      if (visited.has(t.id)) return true;
      if (visiting.has(t.id)) return false;
      visiting.add(t.id);
      for (const id of t.deps) if (!local.has(id) || !visit(local.get(id))) return false;
      visiting.delete(t.id);
      visited.add(t.id);
      order.push(t);
      return true;
    }
    for (const t of local.values()) if (!visit(t)) return {error: "存在循环依赖或失效的前置任务，请重新选择。"};

    const changes = new Map([[task.id, candidate]]), moves = [];
    for (const t of order) {
      const direct = t === candidate;
      if (!direct && !t.deps.some(id => changes.has(id))) continue;
      const deps = t.deps.map(id => changes.get(id) || local.get(id));
      const pending = deps.find(d => d.status !== "done");
      if (t.status !== "todo" && pending) return {error: direct
        ? "前置任务「" + pending.title + "」未完成，暂时无法推进。"
        : "后续任务「" + t.title + "」已开始，请先将其退回待开始。"};
      const last = deps.reduce((latest, d) => d.end > latest ? d.end : latest, "");
      if (last < t.start) continue;
      if (direct) return {error: "前置任务排期至 " + last + "，请从次日或之后开始。"};
      if (t.status !== "todo") return {error: "后续任务「" + t.title + "」已开始，无法自动改期。"};
      const start = nextWorkday(last);
      let end = start;
      for (let n = duration(t.start, t.end); n > 1 && end; n--) end = nextWorkday(end);
      if (!end) return {error: "后续任务超出有效日期范围。"};
      changes.set(t.id, {...t, start, end});
      moves.push({id: t.id, start, end});
    }
    const next = {...db, tasks: tasks.map(t => changes.get(t.id) || t)};
    const overloads = [];
    const seen = new Set();
    // Only days receiving work from this edit can acquire new overloads.
    for (const t of changes.values()) {
      for (const date of workdays(t.start, t.end)) {
        const key = t.owner + "/" + date;
        if (seen.has(key)) continue;
        seen.add(key);
        const {hours, capacity} = load(next, t.owner, date);
        if (capacity != null && hours > capacity + 1e-9 && hours > load(db, t.owner, date).hours + 1e-9)
          overloads.push({owner: t.owner, date, hours, capacity});
      }
    }
    overloads.sort((a, b) => a.date.localeCompare(b.date) || a.owner.localeCompare(b.owner));
    return {tasks: next.tasks, moves, overloads};
  }

  return {TODAY, seed, days, workdays, shift, blocked, load, plan};
})();
if (typeof module !== "undefined" && module.exports) module.exports = WeftData;
// Shared geometry for Weft and Orbit. Rendering, interaction and state stay with each host.
const WeftYarn = (() => {
  function bundle(tasks,key,slots,rank){
    return new Map(slots.map(s=>[s,tasks.filter(t=>key(t)===s).sort((a,b)=>rank(a)-rank(b))]));
  }
  function flow(tasks,stages){
    const left=bundle(tasks,t=>t.group,[0,1,2,3],t=>stages.indexOf(t.status)),right=bundle(tasks,t=>t.status,stages,t=>t.group);
    // Labels get equal lanes. Vary line density inside each lane to preserve a usable hit area.
    const port=(side,task,k)=>{
      const lane=[...side.keys()].indexOf(k),list=side.get(k);
      return lane*40+20+(list.indexOf(task)-(list.length-1)/2)*pitch;
    };
    const pitch=Math.min(9,33/Math.max(...[...left.values(),...right.values()].map(arr=>arr.length)));
    const path=t=>{
      const y=port(left,t,t.group),z=port(right,t,t.status);
      return `M0 ${y}H50 C370 ${y} 430 ${z} 750 ${z}H800`;
    };
    return {left,right,pitch,path};
  }
  function ridge(tasks,groupNames){
    const {days,workdays}=WeftData;
    const dated=tasks.filter(t=>t.start&&t.end);
    if(!dated.length)return null;
    const first=dated.map(t=>t.start).sort()[0],last=dated.map(t=>t.end).sort().at(-1);
    const dates=days(first,last);
    const slots=dates.length>31?Math.ceil(dates.length/24):1;
    const work=dated.map(t=>({t,range:workdays(t.start,t.end)}));
    const points=[];
    for(let i=0;i<dates.length;i+=slots){
      const span=dates.slice(i,i+slots), values=groupNames.map(()=>0),ids=[];
      for(const {t,range} of work){
        const n=range.filter(d=>d>=span[0]&&d<=span.at(-1)).length;
        if(n){values[t.group]+=t.hours*n/range.length;ids.push(t.id)}
      }
      points.push({date:span[0],end:span.at(-1),ids,values,total:values.reduce((a,b)=>a+b,0)});
    }
    const max=Math.max(...points.map(p=>p.total),1);
    const x=i=>(i+.5)*1000/points.length;
    const y=(p,k)=>129-p.values.slice(k).reduce((a,b)=>a+b,0)*98/max;
    const polygons=groupNames.map((_,g)=>{
      const coords=points.map((p,i)=>x(i)+","+y(p,g));
      return `0,129 0,${y(points[0],g)} ${coords.join(" ")} 1000,${y(points.at(-1),g)} 1000,129`;
    });
    return {points,max,x,y,slots,polygons};
  }
  return {flow,ridge};
})();
"use strict";
// Four independent pairs. Share Weft's geometry, calendar and planning rules,
// but never read or write the live workspace or any other catalog example.
const orbitWeftKit = (() => {
  const props = typeof originalProps === "undefined" ? {} : originalProps;
  if (Object.hasOwn(props,"content")) {
    let active;
    return {
      renderItem(id) {
        active=id==="weft-impact" ? portableReview(props,id) : portablePanel(props,planning,bindStrands);
        return active.renderItem(id);
      },
      bindItem(root){return active.bindItem(root);}
    };
  }

  // The group colour follows the order of its first visible record. The host
  // may bind a date range, a measured row or an edge without other project data.
  function planning(id,c,rows,{text,key,amount,attrs,requireField}) {
    const dye=i=>"var(--wf-"+i%4+")";
    const unit=c.unit==null?"":" "+text(c.unit);
    if(id==="weft-swatches")return '<div class="wf-members">'+rows.map((r,i)=>{
      requireField(Number.isSafeInteger(r.completed)&&Number.isSafeInteger(r.total)&&r.total>0&&
        r.completed>=0&&r.completed<=r.total,"需提供有效的已完成项数与总项数");
      // Keep the exact ratio. Draw separate stitches for small counts only.
      const line=r.total<=24 ? '<i class="wf-sewn"></i>'.repeat(r.completed)+'<i></i>'.repeat(r.total-r.completed) :
        '<i style="opacity:1;background:linear-gradient(to right,var(--surface) '+r.completed/r.total*100+'%,var(--ink) 0)"></i>';
      return '<div><div class="wf-patches"><button '+attrs(r)+' style="--yarn:'+dye(i)+
        '"><span>'+text(r.label)+' · '+r.completed+' / '+r.total+'</span><span class="wf-stitches">'+line+
        '</span></button></div></div>';
    }).join("")+'</div>';
    if(id==="weft-load")return '<div class="wf-load">'+rows.map(r=>{
      requireField(amount(r.used)&&amount(r.capacity)&&r.capacity>0&&r.used<=r.capacity,"需要有效的用量和容量");
      return '<button '+attrs(r)+' style="--pct:'+r.used/r.capacity*100+'%"><b>'+text(r.label)+
        '</b><small>'+r.used+' / '+r.capacity+unit+'</small></button>';
    }).join("")+'</div>';
    if(id==="weft-gantt"){
      const {start,end,size,bars}=portableDays(rows);
      return '<div class="wf-line"><small>'+start+'</small><small>'+end+'</small></div>'+
        '<div class="wf-gantt" style="--days:'+(size>31 ? 1 : size)+'">'+bars.map(({r,left,width},i)=>
          '<button '+attrs(r)+'><span><b>'+text(r.label)+'</b><small>'+r.start+' – '+r.end+
          '</small></span><span class="wf-track"><i style="--yarn:'+dye(i)+';left:'+left+'%;width:'+width+
          '%"></i></span></button>').join("")+'</div>';
    }
    if(id==="weft-ridge"){
      requireField(rows.length>1&&rows.every(r=>amount(r.value)),"需提供至少两个非负读数");
      const peak=rows.reduce((n,r)=>Math.max(n,r.value),0)||1;
      const y=r=>129-115*r.value/peak;
      const points=rows.map((r,i)=>(i+.5)*1000/rows.length+","+y(r)).join(" ");
      const current=rows.find(r=>r.id===props.selected) || rows.at(-1);
      return '<div class="wf-line"><b>'+text(current.label)+'</b><strong>'+current.value+unit+'</strong></div>'+
        '<div class="wf-viewport"><div class="wf-ridge" style="--count:'+rows.length+'">'+
        '<svg viewBox="0 0 1000 136" preserveAspectRatio="none" aria-hidden="true"><defs>'+
        '<pattern id="wf-twill" width="7" height="7" patternUnits="userSpaceOnUse">'+
        '<path d="M0 7L7 0" stroke="var(--surface)" stroke-opacity=".3"/></pattern></defs>'+
        [31,64,96,129].map(n=>'<path d="M0 '+n+'H1000" stroke="var(--line)" stroke-dasharray="4 6"/>').join("")+
        [dye(0),"url(#wf-twill)"].map(fill=>'<polygon points="0,129 '+points+' 1000,129" fill="'+fill+'"/>').join("")+
        '</svg>'+rows.map(r=>'<button '+attrs(r)+' style="--y:'+y(r)+'px" title="'+text(r.label)+' · '+r.value+unit+
          '"><i></i><span>'+text(r.label)+'<small>'+r.value+'</small></span></button>').join("")+'</div></div>';
    }
    if(id==="weft-flow"){
      requireField(rows.every(r=>key(r.from)&&key(r.to)),"需提供起点和终点");
      const left=[...new Set(rows.map(r=>r.from))], right=[...new Set(rows.map(r=>r.to))];
      const n=Math.max(left.length,right.length);
      const counts=(list,k)=>list.map(name=>rows.filter(r=>r[k]===name));
      const a=counts(left,"from"),b=counts(right,"to");
      const pitch=Math.min(9,33/Math.max(...a.map(l=>l.length),...b.map(l=>l.length)));
      function end(bucket,i,r) {
        const list=bucket[i];
        return i*40+20+(list.indexOf(r)-(list.length-1)/2)*pitch;
      }
      const ports=(list,k)=>'<div class="wf-ports">'+list.map((v,i)=>
        '<span title="'+text(v)+'">'+text(v)+'<b>'+rows.filter(r=>r[k]===v).length+'</b></span>').join("")+'</div>';
      const strands=rows.map((r,i)=>{
        const x=left.indexOf(r.from),y=end(a,x,r),z=end(b,right.indexOf(r.to),r);
        const d="M0 "+y+"H50 C370 "+y+" 430 "+z+" 750 "+z+"H800";
        return '<g data-strand="'+i+'"><path d="'+d+'" stroke="var(--surface)" stroke-width="'+pitch+
          '"/><path d="'+d+'" stroke="'+dye(x)+'" stroke-width="'+pitch*.83+'"/>'+
          '<path d="'+d+'" stroke="var(--ink)" class="wf-trace" stroke-width="2"/></g>';
      });
      return '<div class="wf-flow" style="--lanes:'+n+'">'+ports(left,"from")+
        '<svg viewBox="0 0 800 '+n*40+'" preserveAspectRatio="none" fill="none" aria-hidden="true">'+
        strands.join("")+'</svg>'+ports(right,"to")+'</div><div class="wf-index">'+rows.map((r,i)=>
          '<button '+attrs(r)+' data-flow="'+i+'"><i class="wf-thread" style="--yarn:'+dye(left.indexOf(r.from))+
          '"></i>'+text(r.label)+'<small>'+text(r.from)+' → '+text(r.to)+'</small></button>').join("")+'</div>';
    }
    if(id==="weft-deps") {
      const tasks=new Map(rows.map(r=>[r.id,r]));
      const visited=new Set(),pending=new Set();
      function visit(r) {
        if(visited.has(r))return;
        requireField(!pending.has(r)&&Array.isArray(r.deps)&&new Set(r.deps).size===r.deps.length &&
          r.deps.every(d=>tasks.has(d)),"依赖必须可见且唯一，不能包含循环");
        pending.add(r);
        r.deps.forEach(d=>visit(tasks.get(d)));
        pending.delete(r);visited.add(r);
      }
      rows.forEach(visit);
      return '<div class="wf-graph">'+rows.map(r=>
        '<button '+attrs(r)+'><span>'+r.deps.map(k=>text(tasks.get(k).label)).join("、")+
        '</span>'+icon("ArrowRight",15)+'<b>'+text(r.label)+'</b></button>').join("")+'</div>';
    }
    throw TypeError("此组件需要阶段记录或项目日历");
  }
  function bindStrands(root){
    const nodes=root.querySelectorAll("[data-strand]");
    for(const n of nodes) n.onclick=()=>root.querySelector('[data-flow="'+n.dataset.strand+'"]')?.click();
    return ()=>nodes.forEach(n=>n.onclick=null);
  }
  const data = props.data;
  const emit = (type,detail) => {
    if (typeof originalEmit === "function") originalEmit(type,detail);
  };
  const statuses = {todo:"待开始", doing:"进行中", review:"待验收", done:"已完成"};
  const stages = Object.keys(statuses);
  // A stage board has no schedule semantics. Keep transitions and permissions
  // on the host, including branches and returns to an earlier stage.
  function stageBoard({stages:columns,items:rows}) {
    const key = id => Number.isFinite(id) || (typeof id==="string" && id.trim().length>0);
    const visible = v => v && v.visible!==false && v.authorized!==false && v.readable!==false && !v.hidden;
    const locked = row => !!(props.disabled || data.disabled || row.disabled);
    const writable = row => !props.readOnly && !data.readOnly && !row.readOnly;
    const allowed = (row,a) => writable(row) && visible(a) && !a.readOnly;
    const unique = list => Array.isArray(list) && list.every(x=>key(x?.id)) &&
      new Set(list.map(x=>String(x.id))).size===list.length;
    const text = v => typeof v==="string" && v.trim().length>0;
    if(!visible(props) || !visible(data) || !Array.isArray(rows))return null;
    rows=rows.filter(visible);
    if (!unique(columns) || !columns.length || !columns.every(c=>text(c.label)) || !unique(rows))
      return null;
    const lanes = new Map(columns.map(c=>[c.id,[]]));
    for (const [index,row] of rows.entries()) {
      if (!lanes.has(row.stage) || !text(row.title)) return null;
      const actions = writable(row) ? row.actions ?? [] : [];
      if (!unique(actions) || !actions.every(a=>text(a.label) && (a.to===undefined || lanes.has(a.to))))
        return null;
      lanes.get(row.stage).push(index);
    }
    function card(i) {
      const row=rows[i], id=esc(String(row.id)), name=esc(row.title);
      const picture=typeof props.picture==="function" ? props.picture(row.id) : "";
      const subtitle=row.subtitle==null ? "" : `<small>${esc(String(row.subtitle))}</small>`;
      const actions=!writable(row) ? "" : (row.actions ?? []).map((a,j)=>!allowed(row,a) ? "" :
        `<button type="button" data-action="${j}" aria-label="${esc(a.label)} · ${id}" ${locked(row)||a.disabled?"disabled":""}>${esc(a.label)}</button>`).join("");
      return `<div class="wf-ticket" data-ticket="${i}">
        <button type="button" data-select aria-pressed="${props.selected===row.id}"${locked(row)?" disabled":""}>${picture}
          <span><small>${id}</small><b>${name}</b>${subtitle}</span></button>
        ${actions ? `<div class="wf-actions">${actions}</div>` : ""}</div>`;
    }
    function render() {
      const body=columns.map(col=>{
        const list=lanes.get(col.id);
        return `<div role="group" aria-label="${esc(col.label)}">
          <div class="wf-lane-name">${esc(col.label)}<b>${list.length}</b></div>
          ${list.map(card).join("") || `<small>${esc(props.emptyLabel ?? "暂无记录")}</small>`}</div>`;
      }).join("");
      return `<div class="wf-lanes wf-stages" style="--columns:${columns.length}">${body}</div>`;
    }
    function bind(root) {
      function click(event) {
        const button=event.target.closest(".wf-ticket button");
        if (!button || button.disabled) return;
        const row=rows[Number(button.closest("[data-ticket]").dataset.ticket)];
        if (!visible(row) || locked(row)) return;
        const {id,stage}=row;
        if (button.hasAttribute("data-select")) {
          root.querySelectorAll("[data-select]").forEach(el=>el.setAttribute("aria-pressed",String(el===button)));
          emit("select",{id,stage});
        } else {
          const action=row.actions?.[Number(button.dataset.action)];
          if (allowed(row,action) && !action.disabled)
            emit("request",{id,stage,action:action.id,...(action.to===undefined ? {} : {to:action.to})});
        }
      }
      root.addEventListener("click",click);
      return ()=>root.removeEventListener("click",click);
    }
    return {render,bind};
  }
  const isStages = data && typeof data==="object" && Object.hasOwn(data,"stages");
  const portable = isStages ? stageBoard(data) : null;
  // The diagram uses four slots per side. Keep the host's task keys on the
  // controls, and reject ambiguous ownership or links before laying out a graph.
  function adapt({project,people,tasks}) {
    const id = key => typeof key==="string" && /^[\w-]+$/.test(key);
    const unique = list => Array.isArray(list) && list.length && list.every(x=>id(x?.id))
      && new Set(list.map(x=>x.id)).size === list.length;
    if (!id(project?.id) || !unique(people) || !unique(tasks)) return null;
    const members = people.map(p=>p.id);
    if (!people.every(p=>Number.isFinite(p.capacity) && p.capacity>0)) return null;
    const ids = new Set(tasks.map(t=>t.id));
    const rows = tasks.map(t=>({...t, project:t.project??project.id, checks:t.checks??[], deps:t.deps??[]}));
    if (!rows.every(t=>t.project===project.id && members.includes(t.owner) && typeof t.title==="string" &&
      stages.includes(t.status) && [0,1,2,3].includes(t.group) && Number.isFinite(t.hours) && t.hours>0 &&
      Array.isArray(t.checks) && t.checks.every(Boolean) && Array.isArray(t.deps) && t.deps.every(d=>ids.has(d) && d!==t.id) &&
      WeftData.workdays(t.start,t.end).length)) return null;
    return {projects:[{...project,members}],people,tasks:rows};
  }
  const source = isStages ? null : data ? adapt(data) : Object.hasOwn(props,"data") ? null : WeftData.seed();
  const base = source || {projects:[{members:[]}],people:[],tasks:[]}, project = base.projects[0];
  const tasks = db => db.tasks.filter(t => t.project === project.id);
  const find = (id, db = base) => db.tasks.find(t => t.id === id);
  const people = base.people.filter(p => project.members.includes(p.id));
  const person = id => people.find(p => p.id === id);
  const avatar = id => `<img alt="" width="21" height="21" src="${scenePortrait(people.indexOf(person(id)))}">`;
  const groups = ["品牌设计", "内容制作", "产品研发", "市场运营"].map((name,i)=>data?esc(data.groups?.[i]??"分组 "+(i+1)):name);
  const shortId = id => data ? id : id.slice(3);
  const label = t => `${t.id} · ${esc(t.title)}`;
  const date = iso => `${+iso.slice(5,7)}/${+iso.slice(8)}`;
  const interval = t => date(t.start) + "–" + date(t.end);
  const hours = n => Number(n.toFixed(1)) + " h";
  const mark = s => `<i aria-hidden="true" class="wf-state wf-${s}">${s==="done"?icon("Check",12):""}</i>`;
  const yarn = g => `var(--wf-${g})`;
  const thread = g => `<i aria-hidden="true" class="wf-thread" style="--yarn:${yarn(g)}"></i>`;
  const legend = () => `<div class="wf-legend">${groups.map((g,i)=>`<span>${thread(i)}${g}</span>`).join("")}</div>`;
  const button = (action, contents, attrs="") => `<button type="button" data-wf="${action}" ${attrs}>${contents}</button>`;
  const status = content => `<div role="status" class="wf-readout">${content}</div>`;
  const initial = {
    board:base, selected:"SN-111", slice:"", notice:"",
    day:WeftData.TODAY, bar:"",
    swatch:"SN-110", owner:"u2", date:WeftData.TODAY,
    node:"SN-111", delay:2, applied:null,
  };

  // A. The two ends of a strand filter the board. Its center selects one task.
  function filtered(state) {
    const [key, value] = state.slice.split(":");
    return tasks(state.board).filter(t => !key || String(t[key]) === value);
  }
  function flow(state) {
    const all = tasks(state.board), visible = filtered(state);
    const {left,right,pitch,path} = WeftYarn.flow(all,stages);
    const t = find(state.selected,state.board);
    const ports = (map,key) => `<div class="wf-ports">${[...map].map(([v,rows]) => {
      const value = key+":"+v;
      const text = key==="group" ? thread(v)+groups[v] : mark(v)+statuses[v];
      return button(value,`${text}<b>${rows.length}</b>`,
        `aria-controls="weft-board" aria-pressed="${state.slice===value}" ${rows.length?"":"disabled"}`);
    }).join("")}</div>`;
    const strands = all.map(row => {
      const d = path(row);
      return `<g data-wf="strand:${row.id}" role="button" tabindex="0" aria-controls="weft-board"
        aria-pressed="${row.id===state.selected}" class="${visible.includes(row)?"":"wf-dim"}"
        aria-label="${label(row)} · ${groups[row.group]} · ${statuses[row.status]}">
        <path d="${d}" stroke="var(--surface)" stroke-width="${pitch}"/>
        <path d="${d}" stroke="url(#wf-silk-${row.group})" stroke-width="${pitch*.83}"/>
        <path d="${d}" class="wf-trace" stroke="var(--ink)" stroke-width="2.5"/>
        <path d="${d}" stroke="transparent" stroke-width="${pitch}"/></g>`;
    });
    return `<div class="wf-line"><b>${esc(project.name)}</b><small>${visible.length} 项任务</small></div>
      <div class="wf-flow">${ports(left,"group")}
      <svg viewBox="0 0 800 160" preserveAspectRatio="none" fill="none" role="group" aria-label="从分组到状态，每根织带对应一项任务">
        <defs>${groups.map((_,g)=>`<linearGradient id="wf-silk-${g}" x2="800" gradientUnits="userSpaceOnUse">
          ${[1,.7,1,.8,1].map((opacity,i)=>`<stop offset="${i/4}" stop-color="${yarn(g)}" stop-opacity="${opacity}"/>`).join("")}
        </linearGradient>`).join("")}</defs>
        ${strands.join("")}
      </svg>${ports(right,"status")}</div>
      ${status(`<b>${label(t)}</b> · ${statuses[t.status]}<br>选择织带查看任务，点击两端筛选看板`)}`;
  }
  function board(state) {
    const list = filtered(state), t = find(state.selected,state.board);
    const blocked = WeftData.blocked(state.board,t);
    const advance = ["开始任务","提交验收","验收完成"][stages.indexOf(t.status)];
    const note = blocked.length ? "等待 "+blocked.map(x=>x.id).join("、") : state.notice || statuses[t.status];
    return `<div class="wf-line"><b>${list.length===tasks(state.board).length?"全部任务":"已筛选 · "+list.length+" 项"}</b>
      ${button("reset-board",icon("RotateCcw",14)+"恢复看板",'class="wf-link"')}</div>
      <div class="wf-lanes">${stages.map(s=>{
        const rows = list.filter(t=>t.status===s);
        return `<div><div class="wf-lane-name">${mark(s)}${statuses[s]}<b>${rows.length}</b></div>
          ${rows.map(row=>button("card:"+row.id,thread(row.group)+`<span class="wf-card-id">${shortId(row.id)}</span><span class="wf-card-title">${esc(row.title)}</span>`,
          `aria-label="${label(row)} · ${statuses[s]}" aria-pressed="${row===t}" title="${label(row)}"`)).join("")||'<small>—</small>'}</div>`;
      }).join("")}</div>
      <div class="wf-line">${status(`<b>${label(t)}</b><br>${esc(person(t.owner).name)} · ${hours(t.hours)} · ${esc(note)}`)}
      ${advance?button("advance",advance,`class="wf-primary" ${blocked.length||props.readOnly?"disabled":""}`):""}</div>`;
  }

  // B. Daily work is allocated once across working days. Calendar gaps stay visible.
  const ridgeChart = WeftYarn.ridge(tasks(base),groups);
  if (data && source) {
    const t = find(props.selected) || base.tasks[0];
    const point = ridgeChart.points.find(p=>p.date<=props.day && props.day<=p.end) ||
      ridgeChart.points.find(p=>p.ids.includes(t.id));
    Object.assign(initial, {selected:t.id,node:t.id,day:point.date,bar:point.ids.includes(t.id)?t.id:"",
      owner:t.owner,swatch:t.id,date:WeftData.workdays(t.start,t.end)[0]});
  }
  const scale = step => `<div class="wf-scale" aria-hidden="true">${ridgeChart.points
    .filter((_,i)=>i%step===0).map(p=>`<small>${date(p.date)}</small>`).join("")}</div>`;
  function ridge(state) {
    const {points,y,polygons} = ridgeChart;
    const selected = points.find(p=>p.date===state.day);
    const t = find(state.bar);
    return `${legend()}<div class="wf-ridge">
      <svg viewBox="0 0 1000 136" preserveAspectRatio="none" aria-hidden="true">
        ${[31,64,96,129].map(n=>`<path d="M0 ${n}H1000" stroke="var(--line)" stroke-dasharray="4 6"/>`).join("")}
        <defs><pattern id="wf-twill" width="7" height="7" patternUnits="userSpaceOnUse">
          <path d="M0 7L7 0" stroke="var(--surface)" stroke-opacity=".3"/></pattern></defs>
        ${polygons.map((coords,g)=>`<polygon points="${coords}" fill="${yarn(g)}" stroke="var(--surface)" stroke-width="1"/>`).join("")}
        <polygon points="${polygons[0]}" fill="url(#wf-twill)"/>
      </svg>
      ${scale(3)}
      ${points.map(p=>{
        const text = `${date(p.date)} · ${hours(p.total)} · ${p.ids.length} 项`;
        const inRange = p.ids.includes(state.bar);
        return button("day:"+p.date,"<i></i>",
          `class="${inRange?"wf-range":""}" style="--y:${y(p,0)}px" aria-controls="weft-gantt" title="${text}" aria-label="${text}" aria-pressed="${p===selected}"`);
      }).join("")}</div>
      ${status(`<b>${date(selected.date)} · ${hours(selected.total)} · ${selected.ids.length} 项</b><br>${t?label(t)+" · "+interval(t):"计划工时按工作日均分，点选日期查看排期"}`)}`;
  }
  function gantt(state) {
    const {points} = ridgeChart;
    const max = Math.max(...points.map(p=>p.total));
    const ids = points.find(p=>p.date===state.day).ids;
    const x = d => points.findIndex(p=>p.date<=d && d<=p.end);
    const bars = ids.map(id=>{
      const t = find(id);
      const left = x(t.start), span = x(t.end)-left+1;
      const text = label(t)+" · "+interval(t);
      return button("bar:"+t.id,`<span class="wf-job-title">${esc(t.title)}</span><span class="wf-job-id">${t.id}</span><span class="wf-track">
        <i style="--yarn:${yarn(t.group)};grid-column:${left+1}/span ${span}"></i></span>`,
        `aria-pressed="${id===state.bar}" aria-controls="weft-ridge" aria-label="${text}" title="${text}"`);
    }).join("");
    const picked = find(state.bar);
    return `<div class="wf-line"><b>${date(state.day)} · ${ids.length} 项</b>
      ${button("peak","定位峰值 "+hours(max),'class="wf-link"')}</div>
      <div class="wf-gantt" style="--days:${points.length};--day:${x(state.day)}">
        <div><small>任务</small>${scale(6)}</div>
        ${bars || '<p>周末休息，未分配工时</p>'}
      </div>${status(picked?label(picked)+" · "+interval(picked):"选择任务条，在山脊中查看对应的工作日")}`;
  }

  // C. Swatches describe this project. A person's capacity covers all projects.
  function swatches(state) {
    const t = find(state.swatch);
    return `<div class="wf-line"><b>${esc(project.name)}</b><small>底线表示检查进度</small></div>
      <div class="wf-members">${people.map(p=>{
        const rows = tasks(base).filter(t=>t.owner===p.id);
        const total = rows.reduce((sum,t)=>sum+t.hours,0);
        return `<div><div class="wf-person">${avatar(p.id)}${esc(p.name)}<small>${rows.length} 项 · ${hours(total)}</small></div>
          <div class="wf-patches">${rows.map(row=>{
            const text = `${label(row)} · ${statuses[row.status]} · ${hours(row.hours)}`;
            const stitches = row.checks.map(c=>`<i class="${c.done?"wf-sewn":""}"></i>`).join("");
            return button("swatch:"+row.id,`<span>${mark(row.status)}${shortId(row.id)}</span><span class="wf-stitches">${stitches}</span>`,
              `style="--yarn:${yarn(row.group)}" aria-pressed="${row===t}" title="${text}" aria-label="${text}" aria-controls="weft-load"`);
          }).join("")}</div></div>`;
      }).join("")}</div>
      ${status(t?`<b>${label(t)}</b> · ${statuses[t.status]} · 检查 ${t.checks.filter(c=>c.done).length}/${t.checks.length}`:`${esc(person(state.owner).name)} · ${date(state.date)} 本项目无任务`)}`;
  }
  function load(state) {
    const {workdays,shift,load} = WeftData;
    const first = shift(state.date,1-new Date(state.date).getUTCDay());
    const dates = workdays(first,shift(first,4));
    const {hours:used,capacity,tasks:list} = load(base,state.owner,state.date);
    const text = (who,d,h,cap) => `${esc(person(who).name)} · ${date(d)} · ${hours(h)} / ${hours(cap)}${h>cap?" · 超出 "+hours(h-cap):""}`;
    return `<div class="wf-line"><b>${data?esc(project.name):"全部项目"}</b><small>每日计划 / 可用工时</small></div>
      <div class="wf-load"><small>成员</small>${dates.map(d=>`<small>${date(d)}</small>`).join("")}
        ${people.map(p=>`<span>${avatar(p.id)}${esc(p.name)}</span>${dates.map(d=>{
          const {hours:h,capacity:cap} = load(base,p.id,d);
          const detail = text(p.id,d,h,cap);
          const pct = Math.min(h/cap,1)*100;
          return button(`cell:${p.id}:${d}`,`${h?Number(h.toFixed(1)):"–"}${h>cap?"!":""}`,
            `style="--pct:${pct}%" class="${h>cap?"wf-over":""}" title="${detail}" aria-label="${detail}" aria-pressed="${p.id===state.owner&&d===state.date}" aria-controls="weft-swatches"`);
        }).join("")}`).join("")}
      </div>
      ${status(`<b>${text(state.owner,state.date,used,capacity)}</b><br>${list.length?list.map(t=>esc(t.id)).join(" · "):"当天暂无任务"}`)}`;
  }

  // D. A small connected subgraph. The simulator still resolves all successors,
  // workdays and over-capacity days against the complete database.
  // The original graph has two incoming ports and two serial outgoing ports.
  // Recenter around the selected task and omit ports with no real dependency.
  function neighborhood(t,db) {
    const row = [t.deps[0], t.deps[1], t.id];
    for (let i=2;i<=3;i++)
      row.push(row[i] && db.tasks.find(next=>!row.includes(next.id) && next.deps.includes(row[i]))?.id);
    return row;
  }
  function deps(state) {
    const db = state.applied?.db || base;
    const t = find(state.node,db);
    const blocked = WeftData.blocked(db,t);
    const chain = data ? neighborhood(t,db) : ["SN-111","SN-106","SN-115","SN-117","SN-118"];
    const edges = [[0,2],[1,2],[2,3],[3,4]].map(([a,b])=>[chain[a],chain[b]]);
    const nodes = chain.map((id,index)=>{
      if (!id) return "";
      const row = find(id,db);
      const text = `${label(row)} · ${statuses[row.status]} · ${interval(row)}`;
      const slot = data ? `style="grid-area:${["1/1","2/1","1/3/3","1/5/3","1/7/3"][index]}"` : "";
      return button("node:"+id,`<span>${thread(row.group)}${shortId(id)}${mark(row.status)}</span><b>${esc(row.title)}</b><small>${interval(row)}</small>`,
        `title="${text}" aria-label="${text}" aria-controls="weft-impact" ${slot} ${state.applied?"disabled":""} aria-pressed="${t===row}"`);
    });
    return `<div class="wf-line"><b>${data?esc(project.name):"专题页上线"}</b><small>${state.applied?"撤销改期后可重新选择":"前置 → 后续 · 虚线表示等待"}</small></div>
      <div class="wf-graph">
        ${nodes[0]}${nodes[1]}
        ${edges.map(([dep,id],i)=>{
          if (!dep || !id || !find(id,db).deps.includes(dep)) return "";
          const pending = find(dep,db).status!=="done";
          return `<svg class="wf-edge wf-edge-${i} ${[dep,id].includes(t.id)?"wf-active":""}" viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="${i===0?"M0 0C24 0 17 50 40 50":i===1?"M0 100C24 100 17 50 40 50":"M0 50H40"}" vector-effect="non-scaling-stroke" fill="none" stroke="currentColor" stroke-width="1.6" ${pending?'stroke-dasharray="4 3"':""}/>
          </svg>`;
        }).join("")}${nodes.slice(2).join("")}
      </div>
      ${status(`<b>${label(t)}</b> · ${interval(t)}<br>${blocked.length?"等待 "+blocked.map(x=>x.id).join("、"):"前置已满足"} · ${statuses[t.status]}`)}`;
  }
  function proposal(state) {
    const row = find(state.node);
    const next = WeftData.workdays(WeftData.shift(row.end,1),WeftData.shift(row.end,7));
    const updated = {...row,end:next[state.delay-1]};
    const {tasks,moves,overloads,error} = WeftData.plan(base,updated);
    if(error) return {error};
    return {db:{...base,tasks},changes:[updated,...moves],overloads};
  }
  function impact(state) {
    const {changes,overloads,error} = state.applied || proposal(state);
    const t = find(state.node);
    const top = `<div class="wf-line"><b>${label(t)}</b><div class="wf-options" aria-label="延长工期" role="group">
      ${[1,2,3].map(n=>button("delay:"+n,"+"+n+" 天",`aria-label="延长 ${n} 个工作日" aria-pressed="${n===state.delay}" ${state.applied?"disabled":""}`)).join("")}</div></div>`;
    if (error) return top+status(esc(error));
    const last = changes.map(x=>x.end).sort().at(-1);
    const alerts = [];
    if(last>project.end) alerts.push(`超出项目截止日 ${date(project.end)}`);
    if(overloads.length) alerts.push(`${overloads.length} 人次超负载`);
    return `${top}<div class="wf-changes">
      <div><small>任务</small><small>原排期</small><small>${state.applied?"已调整":"计划调整"}</small></div>
      ${changes.map(x=>`<div><span>${thread(find(x.id).group)}${x.id}</span><span>${interval(find(x.id))}</span><b>${interval(x)}</b></div>`).join("")}
      </div><div class="wf-line">
      ${status(`<b>${state.applied?"已应用":"延长 "+state.delay+" 个工作日"} · 顺延 ${changes.length-1} 项</b><br><span class="${alerts.length?"wf-warning":""}">${alerts.join(" · ")||"未新增超负载或延期"}</span>`)}
      ${state.applied?button("undo",icon("RotateCcw",14)+"撤销改期",'class="wf-link"'):button("apply","应用改期",`class="wf-primary" ${props.readOnly?"disabled":""}`)}</div>`;
  }

  function update(s,key) {
    const [action,value,day] = key.split(":");
    switch (action) {
      case "group":
      case "status":
        s.slice = s.slice===key ? "" : key;
        s.selected = filtered(s).find(t=>t.id===s.selected)?.id || filtered(s)[0].id;
        s.notice = "";
        break;
      case "strand":
      case "card":
        s.selected = value;
        if (!filtered(s).some(t=>t.id===value)) s.slice = "";
        s.notice = "";
        break;
      case "advance": {
        const t = find(s.selected,s.board);
        const status = stages[stages.indexOf(t.status)+1];
        const checks = status==="done" ? t.checks.map(c=>({...c,done:true})) : t.checks;
        const result = WeftData.plan(s.board,{...t,status,checks});
        if (result.error) { s.notice=result.error; break; }
        s.board = {...s.board,tasks:result.tasks};
        s.notice = "已移至"+statuses[status];
        if (s.slice.startsWith("status:")) s.slice="";
        break;
      }
      case "reset-board":
        Object.assign(s,{board:base,selected:initial.selected,slice:"",notice:"已恢复初始状态"});
        break;
      case "peak":
      case "day":
        s.day = action==="peak" ? ridgeChart.points.reduce((a,b)=>a.total>=b.total?a:b).date : value;
        s.bar = "";
        break;
      case "bar": s.bar = s.bar===value?"":value; break;
      case "swatch":
        s.swatch = value;
        s.owner = find(value).owner;
        s.date = WeftData.workdays(find(value).start,find(value).end)[0];
        break;
      case "cell":
        s.owner = value;
        s.date = day;
        s.swatch = WeftData.load(base,value,day).tasks.find(t=>t.project===project.id)?.id || "";
        break;
      case "node": s.node=value; break;
      case "delay": s.delay=Number(value); break;
      case "apply": s.applied=proposal(s); break;
      case "undo": s.applied=null; break;
    }
  }

  const item = (name,title,icon,keywords,view) => ({
    id:"weft-"+name,title,icon,keywords:"Weft 织序 项目协作 "+keywords,
    render: (state=initial) => name==="board" && isStages ?
      portable?.render() ?? '<small role="status">请核对阶段、记录与可执行操作</small>' :
      source ? view(state) : '<small role="status">暂无可展示的排期任务</small>',
  });
  const items = [
    item("flow","交织流向","Layers3","织带 流向图 分组 状态 筛选 任务 桑基图", flow),
    item("board","任务看板","Pipeline","任务卡 状态流转 看板列 推进 验收 前置 阻塞 Kanban", board),
    item("ridge","工时山脊","ChartSpline","峰值 趋势 面积图 工作日 分组 计划工时", ridge),
    item("gantt","甘特排期","ChartBar","甘特图 排程 日历 时间轴 日期 区间 Gantt", gantt),
    item("swatches","任务织谱","SwatchBook","成员 任务 织片 检查项 进度 负责人", swatches),
    item("load","成员负载","Users","资源负载 资源负荷 产能 容量 工时 热力图 超载 跨项目", load),
    item("deps","任务依赖","Blocks","依赖图 拓扑 阻塞 前置 后续 关系图 DAG", deps),
    item("impact","改期影响预览","CalendarClock","排期调整 延期 顺延 冲突 联动 撤销", impact),
  ];
  function bind(root) {
    if (portable && root.querySelector("#weft-board")) return portable.bind(root);
    if (!source) return;
    const events = new AbortController();
    const {signal} = events;
    const state = {...initial};
    const cards = items.map(item=>root.querySelector("#"+item.id));
    const controls = ["查看看板","查看排期","查看负载","查看影响"];
    controls.forEach((text,index)=>{
      const target = cards[2*index+1];
      const h3 = cards[2*index]?.querySelector("h3");
      if (!h3 || (!target && typeof originalEmit!=="function")) return;
      const group = document.createElement("div");
      group.className = "wf-heading";
      h3.replaceWith(group);
      group.append(h3);
      const jump = document.createElement("button");
      jump.type = "button";
      if (target) jump.setAttribute("aria-controls",target.id);
      jump.innerHTML = text+icon("ArrowRight",14);
      jump.addEventListener("click",() => {
        if (!target) return emit("open",{target:items[2*index+1].id,...selection(index*2)});
        target.focus({preventScroll:true});
        target.scrollIntoView({block:"nearest"});
      },{signal});
      group.append(jump);
    });
    function selection(pair) {
      if (pair===0) return {id:state.selected,filter:state.slice};
      if (pair===2) return {id:state.bar,day:state.day};
      if (pair===4) return {id:state.swatch,owner:state.owner,day:state.date};
      return {id:state.node,delay:state.delay};
    }
    root.addEventListener("click",e=>{
      const btn = e.target.closest("[data-wf]");
      if (!btn || btn.disabled) return;
      const key = btn.dataset.wf, origin = btn.closest(".kit-cell");
      const pair = cards.indexOf(origin) & ~1;
      if (pair<0) return;
      if (data && (key==="advance" || key==="apply")) {
        if (props.readOnly) return;
        if (key==="advance") {
          const t = find(state.selected);
          const status = stages[stages.indexOf(t.status)+1];
          if (status && !WeftData.blocked(base,t).length) emit("request",{action:key,id:t.id,status});
        } else {
          const {changes,error} = proposal(state);
          if (!error) emit("request",{action:key,id:state.node,changes:changes.map(({id,start,end})=>({id,start,end}))});
        }
        return;
      }
      update(state,key);
      for (const i of [pair,pair+1]) if (cards[i]) cards[i].querySelector(".kit-body").innerHTML = items[i].render(state);
      const dest = key==="apply" ? "undo" : key==="undo" ? "apply" : key;
      const control = origin.querySelector(`[data-wf="${dest}"]:not(:disabled)`);
      (control || origin.querySelector('[aria-pressed=true]') || origin).focus({preventScroll:true});
      emit("select",{action:key.split(":")[0],...selection(pair)});
    },{signal});
    root.addEventListener("keydown",e=>{
      if (e.target.matches("g[data-wf]") && ["Enter"," "].includes(e.key)) {
        e.preventDefault();
        if (!e.repeat) e.target.dispatchEvent(new MouseEvent("click",{bubbles:true}));
      }
    },{signal});
    return () => events.abort();
  }
  return {items,bind};
})();
  return orbitWeftKit;
}

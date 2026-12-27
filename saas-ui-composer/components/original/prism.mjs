// Generated from the original Orbit catalog. Run node scripts/build-sample.cjs to refresh.
export const styles="/* Orbit supplies all surfaces and optical tints. Status and selection\n   remain separate, including on the monochrome themes. */\n#jump-prism {\n  --prism: var(--accent);\n  --axis: color-mix(in srgb, var(--accent) 76%, var(--orbit-violet));\n  --glass-logo: var(--chart-2);\n  --glint-logo: color-mix(in srgb, var(--accent) 40%, var(--kit-light));\n  --gridline: color-mix(in srgb, var(--muted) 24%, var(--surface));\n}\n#jump-prism .kit-grid { grid-template-columns:repeat(2,minmax(0,1fr)) }\n@container surface (max-width:805px) {\n  #jump-prism .kit-grid { grid-template-columns:minmax(0,1fr) }\n}\n#jump-prism .kit-body { justify-content:space-between; font-size:13px }\n#jump-prism .sr-only { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%) }\n.pr-row, .pr-caption, .pr-actions, .pr-file {\n  display:flex;\n  align-items:center;\n  flex-wrap:wrap;\n  gap:6px 10px;\n  min-width:0;\n}\n.pr-row { justify-content:space-between; min-height:36px }\n.pr-row small b { color:var(--ink) }\n.pr-actions { gap:8px }\n#jump-prism .pr-jump {\n  border:0;\n  padding:6px 8px;\n  font-size:12px;\n  gap:4px;\n  box-shadow:none;\n  background:transparent;\n  color:var(--accent);\n}\n#jump-prism .pr-jump:hover { background:var(--hover) }\n#jump-prism .pr-tabs {\n  display:flex;\n  padding:3px;\n  background:var(--recessed);\n  border-radius:9px;\n  box-shadow:var(--inset-shadow);\n}\n#jump-prism .pr-tabs button {\n  border:0;\n  padding:5px 10px;\n  background:none;\n  color:var(--muted);\n  box-shadow:none;\n  font-size:12px;\n  border-radius:7px;\n  min-height:30px;\n}\n#jump-prism .pr-tabs button:hover { color:var(--ink) }\n#jump-prism .pr-tabs button[aria-pressed=true] {\n  color:var(--ink);\n  background:var(--control);\n  box-shadow:var(--control-shadow);\n  font-weight:600;\n}\n.pr-state {\n  display:inline-flex;\n  align-items:center;\n  justify-content:center;\n  min-width:4.5em;\n  font-size:12px;\n  line-height:1.5;\n  padding:3px 7px;\n  white-space:nowrap;\n  border-radius:6px;\n  background:var(--soft);\n  color:var(--muted);\n  font-weight:550;\n}\n.pr-state.st-done { color:var(--success-ink); background:var(--orbit-good-bg) }\n.pr-state:is(.st-review,.st-unknown) { color:var(--warning-ink); background:var(--orbit-warn-bg) }\n.pr-state:is(.st-failed,.st-rejected) { color:var(--danger-ink); background:var(--orbit-alert-bg) }\n#jump-prism :is(.station,.sector,.ring>g) {\n  --core:var(--axis);\n  --frost:var(--kit-light);\n  --deep:color-mix(in srgb,var(--core) 73%,var(--kit-dark));\n  --glass:color-mix(in srgb,var(--core) 63%,var(--frost));\n  --glow:color-mix(in srgb,var(--core) 37%,var(--frost));\n  --halo:color-mix(in srgb,var(--core) 15%,var(--frost));\n}\n#jump-prism :is(.station,.sector,.ring>g):is(.st-review,.st-unknown) { --core:var(--warning) }\n#jump-prism :is(.station,.sector,.ring>g):is(.st-failed,.st-rejected) { --core:var(--danger) }\n#jump-prism :is(.station,.sector,.ring>g).st-waiting { --core:var(--muted) }\n.pr-plot {\n  display:grid;\n  align-content:center;\n  border-radius:12px;\n  padding:12px 6px;\n  flex:1;\n  background:\n    radial-gradient(ellipse at center, color-mix(in srgb,var(--prism) 6%,transparent), transparent 80%),\n    radial-gradient(var(--gridline) .65px,transparent .95px) center/15px 15px,\n    color-mix(in srgb,var(--surface) 50%,var(--recessed));\n}\n.pr-B { background:linear-gradient(0deg,var(--tint) -40%, var(--surface)) }\n#jump-prism .machines {\n  --machine-height:clamp(40px,19cqi,225px);\n  position:relative;\n  display:grid;\n  grid-template-columns:repeat(5,minmax(0,1fr));\n  width:100%;\n}\n#jump-prism .station {\n  background:transparent;\n  color:var(--ink);\n  border:0;\n  box-shadow:none;\n  padding:0;\n  min-width:0;\n  isolation:isolate;\n  flex-direction:column;\n  gap:4px;\n  position:relative;\n  white-space:normal;\n  justify-content:flex-start;\n}\n#jump-prism .machine {\n  width:100%;\n  display:grid;\n  height:var(--machine-height);\n  position:relative;\n  place-items:center;\n}\n#jump-prism .machine svg {\n  width:100%;\n  height:100%;\n  position:absolute;\n  pointer-events:none;\n  overflow:visible;\n  z-index:1;\n}\n#jump-prism .machine .object { transition:transform .2s }\n#jump-prism .pr-A .machines::before {\n  content:\"\";\n  pointer-events:none;\n  position:absolute;\n  top:calc(.67 * var(--machine-height));\n  height:4px;\n  width:80%;\n  left:10%;\n  background:repeating-linear-gradient(90deg,var(--axis) 0 7px,transparent 7px 11px) center/100% 1px no-repeat;\n  box-shadow:0 -1px var(--glint-logo),0 1px var(--glint-logo);\n}\n#jump-prism .pr-A .station:not(:last-child) .machine::after {\n  content:\"\";\n  pointer-events:none;\n  position:absolute;\n  right:0;\n  top:calc(67% - 2px);\n  width:8px;\n  height:8px;\n  clip-path:polygon(0 0,100% 50%,0 100%,35% 50%);\n  background:var(--axis);\n}\n#jump-prism .optic-label {\n  display:grid;\n  justify-items:center;\n  gap:2px;\n  width:fit-content;\n  max-width:100%;\n  padding:5px 8px;\n  border-radius:9px;\n  border:1px solid transparent;\n}\n#jump-prism .optic-label b { font-size:13px; line-height:1.5; overflow-wrap:anywhere }\n#jump-prism .optic-label i { font:500 11px ui-monospace,monospace; color:var(--muted); padding-right:5px }\n#jump-prism .optic-label small { font-size:12px; overflow-wrap:anywhere; line-height:1.45 }\n#jump-prism .optic-label small svg { display:inline-block; vertical-align:middle; color:var(--success-ink) }\n#jump-prism .station:is(.st-review,.st-unknown) small { color:var(--warning-ink) }\n#jump-prism .station:is(.st-failed,.st-rejected) small { color:var(--danger-ink) }\n#jump-prism .station[aria-pressed=true] .optic-label {\n  border-color:var(--core);\n  background:var(--surface);\n  box-shadow:var(--control-shadow);\n}\n#jump-prism .station:hover .object, #jump-prism .station:focus-visible .object { transform:translateY(-4px) }\n#jump-prism .station:is(:hover,:focus-visible) .optic-label {\n  background:var(--surface);\n  box-shadow:0 0 0 2px color-mix(in srgb,var(--core) 35%,transparent);\n}\n#jump-prism .spectrum .station[aria-pressed=true] .machine { filter:drop-shadow(0 2px 5px color-mix(in srgb,var(--core) 27%,transparent)) }\n#jump-prism .spectrum text { font-size:16px }\n#jump-prism .orbit-stage {\n  position:relative;\n  width:min(100%,640px);\n  aspect-ratio:600/282;\n  margin:auto;\n}\n#jump-prism .ring { position:absolute; width:100%; height:100%; inset:0 }\n#jump-prism .orbit-stage .station {\n  position:absolute;\n  top:var(--y);\n  transform:translateY(-50%);\n  width:22%;\n}\n#jump-prism .orbit-stage .station[data-side=l] { right:78% }\n#jump-prism .orbit-stage .station[data-side=r] { left:78% }\n#jump-prism .sector { cursor:pointer }\n#jump-prism .sector:hover .s-ring { opacity:.72 }\n#jump-prism .core-brand {\n  display:grid;\n  align-content:center;\n  justify-items:center;\n  position:absolute;\n  inset:25% 39%;\n  pointer-events:none;\n  line-height:1.35;\n}\n#jump-prism .core-brand strong { font-size:clamp(14px,3.4cqi,21px) }\n#jump-prism .core-brand span { color:var(--muted); font-size:12px }\n#jump-prism .core-brand svg { height:clamp(24px,7cqi,42px); width:auto }\n#jump-prism .pr-steps { display:grid; gap:3px }\n#jump-prism .pr-steps button {\n  display:grid;\n  align-items:center;\n  grid-template-columns:28px 5em minmax(0,1fr) max-content max-content;\n  padding:8px;\n  white-space:normal;\n  text-align:start;\n  border-color:transparent;\n  box-shadow:none;\n  background:transparent;\n}\n#jump-prism .pr-steps button:hover { background:var(--orbit-row-hover) }\n#jump-prism .pr-steps button[aria-pressed=true] {\n  background:var(--selected);\n  border-color:color-mix(in srgb,var(--accent) 45%,var(--line));\n}\n.pr-index {\n  background:var(--soft);\n  border-radius:7px;\n  color:var(--orbit-secondary);\n  font-size:12px;\n  display:grid;\n  place-items:center;\n  height:28px;\n}\n.pr-steps button[aria-pressed=true] .pr-index { background:var(--primary); color:var(--on-primary) }\n.pr-steps button[aria-pressed=true] b { color:var(--accent) }\n.pr-paper, .pr-address {\n  border-radius:10px;\n  background:var(--recessed);\n  box-shadow:var(--inset-shadow);\n  padding:14px 16px;\n  line-height:1.7;\n}\n.pr-paper {\n  overflow:auto;\n  white-space:pre-wrap;\n  height:clamp(112px,27cqi,172px);\n  scrollbar-width:thin;\n}\n.pr-paper p, .pr-case p, #prism-review p { max-width:67ch }\n.pr-previous { border-top:1px solid var(--line); padding-top:10px; margin-top:10px; color:var(--orbit-secondary) }\n.pr-address, .pr-reason { display:grid; gap:4px }\n.pr-address { background:var(--tint); box-shadow:none; color:var(--accent) }\n.pr-address small { color:var(--orbit-secondary) }\n.pr-reason textarea { resize:vertical; min-height:68px; width:100% }\n.pr-case { display:grid; gap:5px; align-content:center; flex:1 }\n.pr-case + .pr-case { border-top:1px solid var(--line); padding-top:12px }\n.pr-case p, #prism-review p { line-height:1.65 }\n.pr-case .pr-row:first-child { min-height:24px }\n#jump-prism :is(.pr-paper,.station,.pr-steps button):focus-visible { outline:2px solid var(--accent); outline-offset:1px }\n@container kit-body (width < 558px) {\n  #jump-prism .spectrum text { display:none }\n  #jump-prism .optic-label { padding:4px 3px }\n  #jump-prism .optic-label i { display:none }\n  #jump-prism .optic-label b { font-size:12px }\n}\n@container kit-body (width < 425px) {\n  #jump-prism .pr-plot { padding:10px 3px }\n  #jump-prism .optic-label { padding:3px 1px }\n  #jump-prism .optic-label small { font-size:11px }\n  #jump-prism .optic-label small svg, #jump-prism .core-brand span { display:none }\n  #jump-prism .pr-steps button {\n    grid-template-columns:28px minmax(0,1fr) max-content;\n    row-gap:1px;\n  }\n  #jump-prism .pr-index { grid-row:span 2 }\n  #jump-prism .pr-state { grid-column:3; grid-row:1 }\n  #jump-prism .pr-steps button small:last-of-type { text-align:end }\n}\n/* Keep labels as full touch targets below the dial when its ports get too close. */\n@container kit-body (width < 370px) {\n  #jump-prism .orbit-stage {\n    display:grid;\n    aspect-ratio:auto;\n    grid-template-columns:repeat(3,minmax(0,1fr));\n    gap:5px;\n  }\n  #jump-prism .ring { position:static; grid-column:1/-1; height:72cqi }\n  #jump-prism .ring > :is(path,circle,.sector) { transform-origin:0 0; transform:scale(1.52) }\n  #jump-prism .ring > g[pointer-events] { display:none }\n  #jump-prism .core-brand { inset:0; height:72cqi }\n  #jump-prism .core-brand svg { width:8cqi; height:8cqi }\n  #jump-prism .orbit-stage .station { position:static; transform:none; width:100% }\n  #jump-prism .orbit-stage .optic-label { width:100% }\n}\n@container kit-body (width < 288px) {\n  #jump-prism .machines .optic-label { padding:3px 0 }\n  #jump-prism .machines .optic-label b { width:2.6em }\n  #jump-prism .pr-row { gap:7px }\n  #jump-prism .pr-steps button { padding:6px 8px; gap:2px 5px }\n  #jump-prism .pr-tabs button { min-height:34px }\n  .pr-paper, .pr-address { padding:12px }\n}\n@media (forced-colors: active) {\n  #jump-prism button[aria-pressed=true] { outline:2px solid Highlight; outline-offset:-2px }\n}\n\n#jump-prism [data-portable-panel] .machines {\n  grid-template-columns:repeat(var(--step-count),minmax(0,1fr));\n}\n#jump-prism [data-portable-panel] .pr-steps button > * { overflow-wrap:anywhere }\n#jump-prism [data-portable-panel] .pr-state {\n  max-width:9em;\n  white-space:normal;\n}\n#jump-prism [data-portable-panel] .pr-B {overflow:auto}\n#jump-prism [data-portable-panel] .pr-B .machines {min-width:calc(var(--step-count)*66px)}\n#jump-prism [data-portable-panel] .pr-C .optic-label b {line-height:1.25}\n#jump-prism [data-portable-panel] .pr-C .optic-label {gap:0}\n@container kit-body (min-width:370px) and (max-width:525px) {\n  #jump-prism [data-portable-panel] .pr-C .station {font-size:11px}\n  #jump-prism [data-portable-panel] .pr-C .optic-label {padding:2px}\n}\n#jump-prism [data-portable-panel] button[data-static] {opacity:1;cursor:default}\n#jump-prism [data-portable-panel] .pr-case {gap:12px;overflow-wrap:anywhere}\n#jump-prism [data-portable-panel] .pr-case .pr-tabs {justify-self:start}\n#jump-prism [data-portable-panel] .pr-case [data-reading][hidden] {display:none}\n#jump-prism [data-portable-panel] .pr-case .pr-paper {max-height:18em}\n#jump-prism [data-portable-panel] .pr-case button {white-space:normal;overflow-wrap:anywhere}";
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
  const PrismData=(()=>{const module={exports:{}};
// Local simulation only. Every view reads the same run and step receipts.
(function () {
  "use strict";
  const tools = [
    ["library", "产品知识库", "source", "读取产品档案、定价快照与版本记录。"],
    ["crm", "客户档案", "source", "读取已授权的线索、商机与合同摘要。"],
    ["desk", "服务工单", "source", "读取已脱敏的服务会话与回访标签。"],
    ["events", "事件仓库", "source", "读取活动、渠道和产品行为样本。"],
    ["web", "网页检索", "search", "匹配本地保存的产品公告与帮助文档快照。"],
    ["query", "数据查询", "search", "按任务范围筛选记录，返回分组结果。"],
    ["insight", "分析引擎", "analyze", "提取变化与例外，给出可回查的结论。"],
    ["writer", "文档生成", "compose", "将发现与建议整理为可下载的纯文本。"],
    ["feishu", "飞书消息", "send", "人工确认后生成群消息的本地模拟回执。"],
  ];
  const profiles = [
    ["research", "洞察研究员", "跟踪竞品定价、版本与市场变化", "library", "web", "增长策略组",
      "先核实产品档案和公开公告的日期，按影响排序。区分已发布的变化与建议。"],
    ["sales", "销售助理", "整理商机、合同与客户跟进建议", "crm", "query", "销售一组",
      "按客户去重，区分已签合同与预计商机。每项风险给出一个跟进行动。"],
    ["support", "客服质检员", "复核工单、响应时效和服务质量", "desk", "query", "服务体验组",
      "只引用脱敏工单，列出样本范围，区分首次响应和最终解决。"],
    ["growth", "运营分析师", "分析转化漏斗、留存和渠道表现", "events", "query", "产品运营组",
      "核对统计周期、分母和去重规则，标明异常环节与下一步验证方法。"],
  ];
  const kinds = ["source", "search", "analyze", "compose", "send"];
  const stageNames = {
    research: ["读取档案", "检索动态", "分析变化", "撰写周报"],
    sales: ["读取客户", "查询记录", "评估商机", "编写简报"],
    support: ["读取工单", "筛选样本", "分析问题", "整理反馈"],
    growth: ["读取事件", "筛选数据", "分析指标", "撰写报告"],
  };
  // One topic per run. The finding shown in a reply is the same finding
  // carried through analysis, the document and the proposed group message.
  const topics = [
    ["research", "竞品动态周报", "竞品|周报|定价|北辰|云桥|沐光",
      "汇总过去 7 天北辰、云桥和沐光的产品动态，重点看价格与 AI 功能，整理成周报发到增长策略组。",
      "6 月 11 日至 17 日 · 3 家协作产品的定价页与更新日志",
      ["北辰 · 06/12　团队版年付折算月价从每席 60 元降至 48 元，降幅 20%。",
       "云桥 · 06/15　上线 AI 会议纪要，专业版每月含 30 小时转写。",
       "沐光 · 06/17　企业版新增跨部门知识检索，默认沿用原文档权限。"],
      "北辰团队版降价 20%，云桥和沐光分别上线 AI 会议纪要与跨部门知识检索。",
      "优先复核 20 席团队的年付报价。按新单价计算，北辰全年费用减少 2,880 元。"],
    ["sales", "华东商机复盘", "华东|商机|谈判", "找出华东区停留在商务谈判阶段超过 14 天的商机。",
      "华东区 · 18 笔在谈商机", ["云帆科技 · 26.8 万元，停留 21 天。", "鹿鸣设计 · 7.2 万元，停留 16 天。"],
      "两笔商机超过 14 天未推进，预计金额合计 34 万元。", "先与云帆采购确认合同条款，再跟进鹿鸣的试用反馈。"],
    ["support", "重点工单回访", "回访|工单", "筛选昨天标记为需要回访的高优工单，整理给服务体验组。",
      "6 月 17 日 · 16 张高优工单", ["TK-327 · 账号同步延迟，待确认恢复。", "TK-336 · 导出超时，待补发文件。"],
      "16 张高优工单中有 2 张需要继续回访。", "跟踪 TK-327 的同步结果，并核对 TK-336 附件。"],
    ["growth", "试用转化分析", "试用|转化|漏斗", "拆解本周试用申请到首次激活的转化表现。",
      "6 月 11 日至 17 日 · 试用申请去重账号", ["新增试用 320 个，完成配置 256 个。", "首次激活 192 个，占申请账号的 60%。"],
      "从申请到激活共流失 128 个账号，配置前后各 64 个。", "向完成配置但未激活的账号展示首个任务模板。"],
    ["sales", "续费风险清单", "续费|合同|到期", "梳理未来 30 天到期的未续费合同。",
      "6 月 18 日至 7 月 17 日 · 9 份到期合同", ["启禾生物 · 6 月 24 日到期，4.8 万元。", "凌越汽车 · 7 月 6 日到期，9.6 万元。"],
      "两家客户尚未确认续费，涉及 14.4 万元。", "优先预约启禾生物，核对席位数量。"],
    ["research", "企业版价格对照", "企业版|价格|报价", "对比 50 席企业版的两份年度报价。",
      "6 月 17 日 · 50 席企业版含税年付报价", ["云桥 · 年费 48,000 元，含单点登录。", "沐光 · 年费 54,000 元，含年度培训。"],
      "两份报价相差 6,000 元，服务范围不同。", "补齐培训与单点登录报价后再比较总成本。"],
    ["growth", "渠道投入复盘", "渠道|获客|投放", "对比品牌搜索和行业社群的获客成本。",
      "6 月上半月 · 已核验新客", ["品牌搜索 · 花费 9,600 元，新增 80 家。", "行业社群 · 花费 5,400 元，新增 60 家。"],
      "社群获客成本为每家 90 元，比品牌搜索少 30 元。", "补看两个渠道的次周留存，再决定预算。"],
    ["support", "客服响应抽检", "响应|首响|抽检", "抽检晚班 5 分钟首响达标率。",
      "6 月 16 日晚班 · 随机抽取 80 个会话", ["5 分钟内首响 72 个。", "超时 8 个，其中 6 个发生在交接班前后。"],
      "首响达标率 90%，超时主要集中在交接班。", "试行 15 分钟交接重叠，下一班复测。"],
    ["growth", "新客留存观察", "留存|新客", "统计 6 月 8 日新客的第七日留存。",
      "6 月 8 日 · 200 名新注册用户", ["6 月 15 日回访 84 人。", "其中 56 人完成过协作邀请。"],
      "新客第七日留存率为 42%。", "分别观察完成和未完成邀请的两组用户。"],
    ["research", "产品发布摘要", "发布|版本|功能", "整理本月两项协作功能的发布时间。",
      "6 月 1 日至 15 日 · 产品更新日志", ["北辰 · 6 月 9 日开放共享日历。", "云桥 · 6 月 15 日开放会议纪要。"],
      "两次发布均覆盖团队协作流程。", "补测会议纪要导入共享日历的流程。"],
    ["sales", "线索分配检查", "线索|分配", "核对展会线索分配情况。",
      "杭州展会 · 去重后 64 条线索", ["已分配 58 条。", "余下 6 条缺失业务地区。"],
      "有 6 条线索待补充地区后分配。", "通过展会登记表查找对应城市。"],
    ["support", "导出故障归因", "导出|超时|故障", "整理导出失败相关工单的共同点。",
      "6 月上半月 · 导出相关工单", ["批量导出超时 9 张。", "权限不足 3 张。"],
      "12 张相关工单中，批量导出超时占 75%。", "复现超过一万行时的导出耗时。"],
    ["growth", "活动报名追踪", "活动|报名|直播", "汇总线上直播报名与出席情况。",
      "6 月 12 日 · 协作公开课", ["有效报名 450 人。", "实际进入直播间 315 人。"],
      "出席率 70%，135 人未出席。", "面向未出席用户整理回放目录。"],
    ["sales", "大客户跟进计划", "大客户|拜访|跟进", "列出本周有拜访安排的重点客户。",
      "6 月 15 日至 21 日 · 重点客户日历", ["知微数据 · 周四确认试点范围。", "万舟智造 · 周五讨论采购流程。"],
      "本周两场拜访分别涉及试点范围和采购流程。", "准备试点方案与采购材料清单。"],
    ["research", "帮助中心对照", "帮助|教程", "比较两家帮助中心的新手教程覆盖范围。",
      "6 月 12 日 · 新手教程目录", ["北辰 · 8 篇，含 2 条视频。", "沐光 · 6 篇，含 3 个练习模板。"],
      "北辰偏重视频讲解，沐光提供可直接练习的模板。", "在新手教程中加入可操作的练习。"],
    ["support", "满意度低分复盘", "满意度|低分", "归纳本周低分评价涉及的问题。",
      "6 月 8 日至 14 日 · 94 份评价", ["等待过长 4 份。", "未解决原问题 2 份。"],
      "低分评价共 6 份，等待时长是首要问题。", "优先跟进两条未解决的会话。"],
    ["sales", "报价审批进度", "审批|报价", "整理未完成审批的报价。",
      "6 月 14 日 · 11 份报价", ["财务复核中 2 份。", "销售主管待确认 1 份。"],
      "仍有 3 份报价等待审批。", "核对折扣依据与合同期限。"],
    ["growth", "邀请路径分析", "邀请|成员", "看一下成员邀请流程的完成率。",
      "6 月 8 日至 13 日 · 新建团队", ["创建团队 160 个。", "成功邀请成员 104 个。"],
      "65% 的新团队已完成首次邀请。", "核查其余 56 个团队的邀请链接状态。"],
    ["support", "服务知识缺口", "知识|自助", "根据转人工记录找出自助服务的知识缺口。",
      "6 月 12 日 · 38 条转人工记录", ["权限转移问题 11 条。", "发票重开问题 8 条。"],
      "两类高频问题占转人工记录的一半。", "补充权限转移与发票重开操作图解。"],
    ["research", "集成能力调研", "集成|接口|连接", "比较两家团队工具的第三方集成数量。",
      "6 月 12 日 · 集成目录快照", ["北辰 · 32 项集成。", "云桥 · 28 项集成。"],
      "北辰比云桥多 4 项公开集成。", "按团队实际使用的系统核对支持情况。"],
    ["growth", "注册来源分布", "注册|来源", "统计昨天注册用户的渠道分布。",
      "6 月 11 日 · 新注册用户", ["自然搜索 156 人。", "转介绍 84 人。"],
      "合计 240 人，自然搜索占 65%。", "拆分搜索关键词观察激活情况。"],
    ["support", "重复咨询检查", "重复|咨询", "汇总一天内二次咨询的原因。",
      "6 月 10 日 · 15 个二次咨询会话", ["补充材料 9 个。", "查询处理进度 6 个。"],
      "六成二次咨询用于补充材料。", "在首次提交时展示材料清单。"],
    ["research", "移动端更新记录", "移动|客户端", "提取近期移动客户端的更新记录。",
      "6 月上旬 · 应用版本日志", ["北辰 · 更新离线查看功能。", "云桥 · 修复附件上传问题。"],
      "两个客户端均更新了文件相关能力。", "复测弱网场景下的附件操作。"],
    ["sales", "本周签约摘要", "签约|成交", "对比两笔已签约订单的金额与范围。",
      "6 月 1 日至 7 日 · 已生效合同", ["森屿家居 · 5.6 万元，团队版。", "凌越汽车 · 8.4 万元，企业版。"],
      "两笔订单共计 14 万元。", "分别安排团队版培训和企业版交付。"],
  ].map(([agentId, title, tags, prompt, scope, facts, insight, next]) =>
    ({agentId, title, tags: tags.split("|"), prompt, scope, facts, insight, next}));

  function requireEntry(list, id, label) {
    const item = list.find(row => row.id === id);
    if (!item) throw Error("未找到" + label);
    return item;
  }
  function active(db, id, expected) {
    const run = requireEntry(db.runs, id, "运行记录");
    const step = run.steps.find(s => s.status === expected);
    if (run.status !== expected || !step) throw Error("运行状态已变化，请查看最新回执");
    return [run, step];
  }
  function unavailable(db, run, step) {
    const agent = db.agents.find(a => a.id === run.agentId);
    const tool = db.tools.find(t => t.id === step.toolId);
    if (!agent?.toolIds.includes(step.toolId) || !tool) return "当前助手没有此工具的调用权限";
    return tool.enabled ? "" : tool.name + "已停用，请先在工具管理中启用";
  }
  // Advance a fixed local clock so the same event yields identical evidence
  // in every layout. Pending and unattempted work never contributes usage.
  function clock(run) {
    const ms = run.steps.reduce((n, s) => n + (s.previous?.ms || 0) + (s.ms || 0), 0);
    return new Date(Date.parse(run.created.replace(" ", "T") + ":00Z") + ms).toISOString().slice(11, 19);
  }
  function mark(run, step, status, output = "") {
    run.status = step.status = status;
    step.at = clock(run);
    step.output = output;
    return run;
  }
  function start(db, run, index) {
    const step = run.steps[index];
    const topic = topics.find(t => t.title === run.topic);
    const input = [
      run.prompt + "\n" + run.instruction,
      topic.scope,
      topic.facts.join("\n"),
      topic.insight + "\n" + topic.next,
      "飞书群「" + run.target + "」\n" + run.artifact,
    ];
    step.input = input[index];
    const error = unavailable(db, run, step);
    if (error) return mark(run, step, "failed", error);
    return mark(run, step, step.kind === "send" ? "review" : "running");
  }
  function build(db, agent, topic, id, created, prompt, title, threadId) {
    // Snapshot parameters so edits to an agent never rewrite historical runs.
    const workflow = agent.workflow || agent.id;
    const profile = profiles.find(p => p[0] === workflow);
    if (!profile) throw Error("请选择可用助手");
    const steps = kinds.map((kind, i) => ({
      id: id + "-" + (i + 1), name: stageNames[workflow][i] || "发送飞书",
      toolId: [profile[3], profile[4], "insight", "writer", "feishu"][i],
      kind, status: "waiting", at: null, ms: null, tokens: null, input: "", output: "", attempts: 0,
    }));
    if (workflow === "research" && topic !== topics[0]) steps[3].name = "撰写简报";
    const run = {
      id, threadId: threadId || id, title, agentId: agent.id, created, steps, prompt,
      instruction: agent.prompt, target: agent.target || profile[5], topic: topic.title,
      reply: "", artifact: "", reason: "",
    };
    return start(db, run, 0);
  }
  function create(db, {agentId, prompt, title, threadId}) {
    const agent = requireEntry(db.agents, agentId, "助手");
    if (typeof prompt !== "string" || !prompt.trim()) throw Error("请先输入任务要求");
    prompt = prompt.trim();
    const parent = threadId && db.runs.find(r => r.threadId === threadId || r.id === threadId);
    if (threadId && !parent) throw Error("未找到当前会话");
    const available = topics.filter(t => t.agentId === (agent.workflow || agentId));
    const topic = available.find(t => prompt.includes(t.title))
      || available.find(t => t.tags.some(word => prompt.includes(word)))
      || available.find(t => t.title === parent?.topic) || available[0];
    const latest = db.runs.reduce((max, r) => r.created > max ? r.created : max, "");
    const next = latest ? Date.parse(latest.replace(" ", "T") + ":00Z") + 60000 : Date.UTC(2026, 5, 18, 10, 24);
    const created = new Date(next).toISOString().slice(0, 16).replace("T", " ");
    const id = "R-" + created.slice(2, 10).replace(/-/g, "") + "-" + created.slice(11).replace(":", "");
    const name = title?.trim() || Array.from(prompt.split("\n")[0]).slice(0, 20).join("");
    const run = build(db, agent, topic, id, created, prompt, name, parent?.threadId);
    db.runs.unshift(run);
    return run;
  }
  function tick(db, id) {
    const [run, step] = active(db, id, "running");
    const error = unavailable(db, run, step);
    if (error) return mark(run, step, "failed", error);
    const topic = topics.find(t => t.title === run.topic);
    const index = run.steps.indexOf(step);
    const detail = topic.facts.join("\n");
    const summary = topic.insight;
    const sample = run.prompt !== topic.prompt;
    if (step.kind === "analyze") run.reply = (sample ? "本地样例 · " : "") + summary;
    if (step.kind === "compose") {
      run.artifact = [run.title, sample && ("任务要求\n" + run.prompt + "\n\n本地样例 · " + topic.title),
        topic.scope, "主要发现\n" + summary, "依据\n" + detail, "建议\n" + topic.next].filter(Boolean).join("\n\n");
    }
    const output = [topic.scope, detail, summary, "已生成「" + run.title + "」，待核对发送范围。"];
    // Fixed sample telemetry, not measurements of network or model activity.
    step.ms = [1280, 6420, 3730, 2140][index] + (topic.facts.length - 2) * 160;
    step.tokens = [320, 1460, 2280, 860][index] + step.input.length;
    step.attempts++;
    mark(run, step, "done", output[index]);
    return start(db, run, index + 1);
  }
  function receipt(run, step) {
    return mark(run, step, "done", "飞书群「" + run.target + "」已接收 · 模拟回执 FS-" + run.id.slice(2));
  }
  function decide(db, id, approved, reason = "") {
    const [run, step] = active(db, id, "review");
    if (typeof approved !== "boolean") throw Error("请确认审批结果");
    if (!approved) {
      run.reason = reason.trim() || "请调整后重新提交";
      return mark(run, step, "rejected", "已退回，未发送。" + run.reason);
    }
    const error = unavailable(db, run, step);
    if (error) return mark(run, step, "failed", error);
    step.attempts++;
    step.ms = 780;
    step.tokens = 0;
    return receipt(run, step);
  }
  function retry(db, id) {
    const [run, step] = active(db, id, "failed");
    const error = unavailable(db, run, step);
    if (error) throw Error(error);
    // Only replay the failed step. A failed send always needs fresh review.
    if (step.ms !== null) {
      step.previous = {output: step.output, ms: step.ms, tokens: step.tokens, at: step.at};
      step.ms = step.tokens = null;
    }
    return start(db, run, run.steps.indexOf(step));
  }
  function verify(db, id) {
    const [run, step] = active(db, id, "unknown");
    const error = unavailable(db, run, step);
    if (error) throw Error(error);
    // This lookup resolves an existing request. It cannot create another one.
    return receipt(run, step);
  }

  function seed() {
    const db = {
      agents: profiles.map(([id, name, description, source, search, target, prompt]) =>
        ({id, name, description, toolIds: [source, search, "insight", "writer", "feishu"], target, prompt})),
      tools: tools.map(([id, name, kind, description]) => ({id, name, kind, description, enabled: true})),
      runs: [],
    };
    const starts = [
      "18 10:24", "18 10:18", "18 10:05", "18 09:54", "18 09:38", "18 09:16",
      "17 18:07", "17 17:42", "17 16:30", "17 15:46", "17 13:02", "17 10:28",
      "16 16:50", "16 14:34", "16 11:05", "16 09:48", "15 17:22", "15 13:09",
      "15 10:58", "15 09:14", "12 18:02", "12 15:22", "12 11:24", "12 09:37",
    ];
    topics.forEach((topic, i) => {
      const agent = requireEntry(db.agents, topic.agentId, "助手");
      const id = "R-2606" + starts[i].replace(" ", "-").replace(":", "");
      const run = build(db, agent, topic, id, "2026-06-" + starts[i], topic.prompt, topic.title);
      db.runs.push(run);
      const failedAt = i === 1 ? 1 : i === 10 ? 2 : -1;
      while (run.status === "running") {
        const step = run.steps[failedAt];
        if (step?.status === "running") {
          step.attempts = 1;
          step.ms = 8000;
          step.tokens = 0;
          mark(run, step, "failed", "查询超过 8 秒，连接已关闭。可从本步重试。");
        } else tick(db, run.id);
      }
      if (i === 2) {
        const step = run.steps.at(-1);
        step.attempts = 1;
        step.ms = 12000;
        step.tokens = 0;
        mark(run, step, "unknown", "群消息请求已提交，回执超时。请先查证，避免重复发送。");
      } else if (i === 7) decide(db, run.id, false, "请补充交接班期间的人员安排。");
      else if (run.status === "review" && ![0, 4, 6].includes(i)) decide(db, run.id, true);
    });
    return db;
  }
  function addAgent(db, {name, workflow, target, prompt}) {
    const template = requireEntry(db.agents, workflow, "工作流");
    if (template.workflow) throw Error("请选择内置工作流");
    if (![name,target,prompt].every(x => typeof x === "string" && x.trim())) throw Error("请填写名称、目标群和执行指令");
    if (db.agents.some(a => a.name === name.trim())) throw Error("该智能体名称已存在");
    const id = "custom-" + (db.agents.length + 1);
    const agent = {id, name:name.trim(), workflow, description:template.name + "工作流", prompt:prompt.trim(),
      target:target.trim(), toolIds:[...template.toolIds]};
    db.agents.push(agent);
    return agent;
  }
  const api = {seed, create, tick, decide, retry, verify, addAgent};
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else globalThis.PrismData = api;
})();
return module.exports;})();
// Each optical mark is inside a real step button. Position in the sequence is
// display-only. Selection and linked data always use the run ID and step ID.
// Orbit uses its own action namespace and icon provider for the same readings.
function createPrismOptics({esc, icon, action="data-act", repeatUnit=true}) {
  const fmt = n => n.toLocaleString("en-US");
  const duration = ms => ms==null?"未计时":(ms/1000).toFixed(2)+" s";
  const mark = (size=33) => `<svg aria-hidden="true" width="${size}" height="${size}" class="prism" viewBox="0 0 40 40">
   <path fill="var(--prism)" d="M20 1 39 34H27L14 12Z"/><path fill="var(--axis)" d="M12 15 18 25 13 34H1Z"/>
   <path fill="var(--glass-logo)" d="M20 27 24 34H16Z"/><path fill="var(--glint-logo)" d="M20 1 39 34 26 19Z"/></svg>`;
  const labels = {running:"运行中",done:"已完成",review:"待确认",unknown:"待查证",failed:"失败",rejected:"已退回",waiting:"未开始"};
  const label = s => labels[s];
  const subtotal=(r,field)=>r.steps.reduce((n,s)=>n+(s[field]||0)+(s.previous?.[field]||0),0);

  const grad = (id, name, stops, vector='x2="1" y2=".55"') =>
    `<linearGradient id="${id}-${name}" ${vector}>${stops.map((s,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="${s}"/>`).join("")}</linearGradient>`;
  function defs(id) {
    return `<defs>
      ${grad(id,"top",["var(--frost)","var(--halo)","var(--glow)","var(--frost)"])}
      ${grad(id,"edge",["var(--glass)","var(--core)","var(--deep)","var(--glass)","var(--core)"],'x2="1" y2="0"')}
      ${grad(id,"light",["var(--frost)","var(--glow)","var(--glass)","var(--core)"])}
      ${grad(id,"left",["var(--glow)","var(--glass)","var(--core)"])}
      ${grad(id,"right",["var(--glass)","var(--core)","var(--deep)"],'x2=".15" y2="1"')}
      ${grad(id,"front",["var(--frost)","var(--halo)","var(--glass)"],'x2=".6" y2="1"')}
      <radialGradient id="${id}-ball" cx=".3" cy=".16" r=".87">
        <stop stop-color="var(--frost)"/><stop offset=".4" stop-color="var(--glow)"/>
        <stop offset=".84" stop-color="var(--core)"/><stop offset="1" stop-color="var(--deep)"/>
      </radialGradient>
    </defs>`;
  }
  const paint = id => part => `url(#${id}-${part})`;
  function plinth(p) {
    const rim="M22 102 Q18 100 22 98 L75 72 Q80 69.7 85 72 L138 98 Q142 100 138 102 L85 129 Q80 131.6 75 129Z";
    return `<g stroke-linejoin="round">
      <path d="${rim}" transform="translate(0 12)" fill="var(--deep)" opacity=".2" style="filter:blur(6px)"/>
      <path d="M20 100v9q0 2 3 3l52 27q5 2.5 10 0l52-27q3-1 3-3v-9" fill="${p('edge')}"/>
      <path d="${rim}" transform="translate(0 6)" stroke="var(--frost)" fill="none" opacity=".55"/>
      <path d="${rim}" stroke="var(--glass)" fill="${p('top')}"/>
      <path d="${rim}" transform="translate(4 5) scale(.95)" stroke="var(--frost)" stroke-width="1.6" fill="none"/>
      <path d="${rim}" transform="translate(15.2 19) scale(.81)" fill="${p('front')}" stroke="var(--glass)" opacity=".8"/>
      <path d="M95 127l11-5.6m3.5-1.7 3-1.6" stroke-width="2.2" stroke-linecap="round" stroke="var(--frost)"/>
      <ellipse cx="80" cy="99" rx="32" ry="12" fill="var(--deep)" opacity=".22" style="filter:blur(4px)"/>
    </g>`;
  }
  function figure(kind,p) {
    if(kind==="source") return [89,70,51].map((y,i)=>`<g transform="translate(0 ${y})">
      <path d="M48 0v11a32 14 0 0 0 64 0V0" stroke="var(--core)" stroke-width=".7" fill="${p("edge")}"/>
      <ellipse cx="80" rx="32" ry="14" fill="${p("top")}" stroke="var(--frost)" stroke-width="1.2"/>
      ${i===2?`<ellipse cx="80" rx="24" ry="10" fill="${p("front")}" stroke="var(--glass)"/><path d="M70-3Q80-6 90-3M66 1Q80-2 94 1M70 5Q80 2 90 5" fill="none" stroke="var(--core)" stroke-linecap="round" stroke-width="1.7"/>`:""}
      <path d="M55 13l4 2m3 1 3 1" stroke="var(--frost)" stroke-width="1.7" stroke-linecap="round"/>
      <circle cx="100" cy="15" r="1.8" fill="var(--frost)"/></g>`).join("");
    if(kind==="search") return `<g transform="rotate(-17 80 68)">
      <circle cx="80" cy="68" r="35" fill="${p('ball')}" stroke="var(--glass)"/>
      <g fill="none" stroke="var(--frost)" stroke-width="1.2" opacity=".88">
      <ellipse cx="80" cy="68" rx="18" ry="35"/><ellipse cx="80" cy="68" rx="30" ry="35" opacity=".65"/>
      <path d="M80 33v70M45 66Q79 81 115 66M50 50Q80 63 110 50M49 84Q80 97 111 84"/>
      <circle cx="80" cy="68" r="34"/></g></g>
      <path d="M47 67C17 98 59 101 96 81S139 36 107 49" fill="none" stroke="var(--glass)" stroke-width="4"/>
      <path d="M47 66C17 97 59 100 96 80S139 35 107 48" fill="none" stroke="var(--frost)" stroke-width="2"/>
      <circle cx="108" cy="72" r="4.8" fill="var(--deep)" stroke="var(--frost)" stroke-width="1.6"/>`;
    if(kind==="analyze") return [[52,90,30],[73,101,56],[94,90,64],[111,81,38]].map(([x,y,h])=>
      `<g transform="translate(${x} ${y})" stroke-linejoin="round" stroke="var(--frost)" stroke-width=".65">
        <path d="M-10 0v-${h}l10 5v${h}z" fill="${p('left')}"/><path d="M10 0v-${h}l-10 5v${h}z" fill="${p('right')}"/>
        <path transform="translate(0 -${h})" d="M-10 0l10-5 10 5-10 5Z" fill="${p('top')}"/>
      </g>`).join("");
    if(kind==="compose") return `<g stroke-linejoin="round">
      <g transform="translate(63 25) skewY(21)"><rect width="50" height="64" rx="5" fill="${p('right')}"/></g>
      <g transform="translate(54 30) skewY(21)"><rect width="50" height="64" rx="5" fill="${p('light')}" stroke="var(--frost)"/></g>
      <g transform="translate(46 35) skewY(21)">
        <path d="M0 4Q0 0 4 0H34L49 15V59Q49 64 44 64H4Q0 64 0 60Z" fill="${p('front')}" stroke="var(--core)"/>
        <path d="M34 0V11Q34 15 38 15H49" fill="var(--core)"/>
        <path d="M9 14h15M9 43h30M9 50h18" stroke="var(--core)" fill="none" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M9 35l9-9 8 4 12-10" stroke="var(--core)" fill="none" stroke-width="2.6"/>
      </g></g>`;
    return `<g stroke-linejoin="round">
      <path d="M33 65 125 31 72 95 59 77Z" fill="${p("top")}" stroke="var(--core)"/>
      <path d="M59 77 125 31 70 81 72 100Z" fill="var(--deep)"/>
      <path d="M72 100 70 81 89 87Z" fill="var(--core)"/>
      <path d="M70 81 125 31 101 99Z" fill="${p("left")}" stroke="var(--core)"/>
      <path d="M33 65 125 31 70 81M59 77 125 31" stroke="var(--frost)" stroke-width="1.4" fill="none"/>
      <path d="M71 82l30 17 24-68" stroke="var(--deep)" stroke-width="1.5" fill="none"/>
      <path d="M39 83l-9 6m26-2L43 97m17 0-4 3" stroke="var(--core)" fill="none" stroke-width="2.2" stroke-linecap="round"/>
    </g>`;
  }
  const attrs = (s,selected,reading=duration(s.ms)) => `type="button" class="station st-${s.status}" ${action}="step" data-step="${esc(s.id)}" aria-pressed="${selected}" aria-label="${esc(s.name)}，${label(s.status)}，${reading}"`;
  const caption = (s,i,value) => `<span class="optic-label"><b><i>${String(i+1).padStart(2,"0")}</i>${esc(s.name)}</b><small>${value}</small></span>`;
  function factory(r,selected) {
    return `<div class="machines">${r.steps.map((s,i)=>{
      const key="lens-"+i;
      const p=paint(key);
      return `<button ${attrs(s,s.id===selected)}>
        <span class="machine"><svg viewBox="0 0 160 153" aria-hidden="true">${defs(key)}
          ${plinth(p)}<g class="object">${figure(s.kind,p)}</g>
        </svg></span>${caption(s,i,s.status==="done"?icon("check",13)+" "+duration(s.ms):label(s.status))}
      </button>`;
    }).join("")}</div>`;
  }
  function spectrum(r,selected,metric) {
    const time = metric==="ms";
    const total=s=>s[metric]==null&&!s.previous ? null : (s[metric]||0)+(s.previous?.[metric]||0);
    const max=Math.max(1,...r.steps.map(total));
    const measure=s=>time?duration(total(s)):fmt(total(s));
    return `<div class="machines spectrum">${r.steps.map((s,i)=>{
      const key="bar-"+i, p=paint(key);
      const h=total(s)/max*97;
      // Identical cut faces and a common baseline keep the vertical lengths comparable.
      const strips=Array.from({length:13},(_,j)=>{
        const x=26+j*7;
        return `<g transform="translate(${x} 131)">
          <path d="M0 0h6v-${h}H0Z" fill="${p('left')}" opacity=".94"/>
          <path d="M0 -${h}l17-9h6l-17 9Z" stroke="var(--frost)" stroke-width=".6" fill="${p('top')}"/>
          <path d="M6 0l17-9v-${h}l-17 9Z" fill="${p('right')}" opacity=".85"/>
          <path d="M0 0v-${h}h6" fill="none" stroke="var(--frost)" opacity=".68"/>
        </g>`;
      }).join("");
      const peak=total(s)===max;
      const share=Math.round(total(s)/Math.max(1,subtotal(r,metric))*100);
      const reading=total(s)==null?"未记录":measure(s)+(time?"":" tokens");
      return `<button ${attrs(s,s.id===selected,reading)}>
        <span class="machine">
          <svg viewBox="0 0 160 153" aria-hidden="true">${defs(key)}
            <path d="M0 34H160M0 58.25H160M0 82.5H160M0 106.75H160M0 131H160" stroke="var(--gridline)" stroke-dasharray="2 4"/>
            ${h?`<path d="M24 131h94l20-10H44Z" fill="var(--core)" opacity=".24" style="filter:blur(4px)"/>${strips}
            ${peak?`<text x="80" y="16" font-size="13" text-anchor="middle" font-weight="600" fill="var(--accent)">占 ${share}%</text>`:""} `:
            `<path d="M32 131H128" stroke="var(--core)" stroke-width="1.5" stroke-dasharray="${total(s)==null?"4 3":"none"}"/>
            ${total(s)==null?`<g transform="translate(31 50) scale(.62)">${figure(s.kind,p)}</g>`:""}`}
          </svg>
        </span>
        ${caption(s,i,total(s)==null ? label(s.status) : repeatUnit ? reading : measure(s))}
      </button>`;
    }).join("")}</div>`;
  }
  function orbit(r,selected) {
    const n=r.steps.length;
    const xy=(a,d)=>[Math.sin(a)*d,-Math.cos(a)*d];
    const coord=(a,d)=>xy(a,d).join(" ");
    const sectors=r.steps.map((s,i)=>{
      const a=(i+.5)*Math.PI*2/n;
      const t= Math.PI/n-.035;
      const path=(ri,ro)=>`M${coord(a-t,ro)} A${ro} ${ro} 0 0 1 ${coord(a+t,ro)} L${coord(a+t,ri)} A${ri} ${ri} 0 0 0 ${coord(a-t,ri)}Z`;
      const active=s.id===selected;
      return `<g class="sector st-${s.status}" data-step="${esc(s.id)}" ${action}="step">
        <path d="${path(70,101)}" fill="${s.status==="waiting"?"var(--line)":"var(--glow)"}" opacity=".38"/>
        <path d="${path(70,73)}" fill="var(--core)"/>
        ${Array.from({length:16},(_,j)=>{
          const start=a-t+2*t*j/16, end=start+2*t/16;
          return `<path d="M${coord(start,76)}L${coord(start+.03,102)}L${coord(end,99)}L${coord(end-.02,76)}Z" fill="var(--core)" opacity="${.36+.62*j/15}"/>
            <path d="M${coord(start,76)}L${coord(start+.03,102)}L${coord(end,99)}Z" fill="var(--glass)" opacity=".58"/>`;
        }).join("")}
        ${active?`<path d="M${coord(a,68)}L${coord(a-.08,59)}L${coord(a+.08,59)}Z" fill="var(--core)"/>`:""}
        <path class="s-ring" d="${path(105,108)}" fill="var(--core)" opacity="${active?1:0}"/>
        <path d="${path(73,108)}" fill="transparent"/>
      </g>`;
    }).join("");
    const axes=[56,63,114,130].map(r=>`<circle r="${r}" stroke="var(--gridline)" fill="none"/>`).join("");
    const ticks=Array.from({length:100},(_,i)=>{
      const a=i*Math.PI/50;
      return `<path d="M${coord(a,113)}L${coord(a,i%5?116:121)}" stroke="var(--muted)" opacity=".55"/>`;
    }).join("");
    const ports=[-72,72,101,0,-101];
    return `<div class="orbit-stage">
        <svg viewBox="-300 -141 600 282" class="ring" aria-hidden="true">
          ${axes}${ticks}${sectors}
          ${r.steps.map((s,i)=>{
            const a=(i+.5)*Math.PI*2/n, [x,y]=xy(a,122);
            const side=i<2?1:-1;
            return `<g class="st-${s.status}" pointer-events="none"><path d="M${coord(a,101)} L${x} ${y} L${side*149} ${ports[i]} h${22*side}" stroke="var(--core)" stroke-opacity=".63" fill="none"/><circle cx="${side*171}" cy="${ports[i]}" r="3.6" fill="var(--core)"/></g>`;
          }).join("")}
        </svg>
        <div class="core-brand">${mark(42)}<strong>${r.steps.filter(s=>s.status==="done").length} / ${n}</strong><span>已完成</span></div>
        ${r.steps.map((s,i)=>`<button ${attrs(s,s.id===selected)} style="--y:${50+ports[i]/2.82}%" data-side="${i<2?"r":"l"}">${caption(s,i,label(s.status))}</button>`).join("")}
      </div>`;
  }
  return {optical:{A:factory,B:spectrum,C:orbit}, mark, fmt, duration, label, subtotal};
}
"use strict";
// A private run history, shared by the eight examples. No template storage,
// live tools or message transport are involved in these local receipts.
const orbitPrismKit = (() => {
  const { optical, label, duration, fmt, subtotal } = createPrismOptics({
    esc, icon: Scene.icon, action: "data-prism", repeatUnit: false,
  });
  const props = typeof originalProps === "undefined" ? {} : originalProps;
  if (Object.hasOwn(props,"content")) {
    let view;
    return {
      renderItem(id){
        view=["prism-receipt","prism-artifact","prism-review","prism-recover"].includes(id)
          ? recordsView(id) : portablePanel(props,progress,bindProgress);
        return view.renderItem(id);
      },
      bindItem(root){return view.bindItem(root)}
    };
  }

  // Display one or more independent records. No simulated service calls,
  // attempts, file extensions, recipients, timestamps or optimistic receipts.
  function recordsView(id) {
    let requests=[];
    const allowed={
      "prism-receipt":()=>[],
      "prism-artifact":()=>["download"],
      "prism-review":r=>r.state==="review"?["approve","confirm-reject"]:[],
      "prism-recover":r=>r.state==="unknown"?["verify"]:r.state==="failed"?["retry"]:[]
    }[id];
    return portableView(props,(_,c,{text,key,visible,records})=>{
      requests=[];
      const rows=records(c.rows);
      const title=props.title??c.label;
      const head=props.showTitle!==false && key(title)?'<h3>'+text(title)+'</h3>':"";
      function requireValue(ok,reason){if(!ok)throw TypeError(id+" · "+reason)}
      const line=(a,b)=>'<div class="pr-row">'+a+b+'</div>';
      const paper=(name,content)=>'<div class="pr-paper" tabindex="0" role="region" aria-label="'+
        text(name)+'"><p>'+text(content)+'</p></div>';
      function preview(r,a,b,aLabel,bLabel) {
        if(!key(r[a]) || !key(r[b]))return paper(key(r[a])?aLabel:bLabel,key(r[a])?r[a]:r[b]);
        const selected=id==="prism-receipt"?1:0;
        const tabs=[aLabel,bLabel].map((name,i)=>'<button type="button" data-preview="'+i+
          '" aria-pressed="'+(i===selected)+'">'+name+'</button>').join("");
        return '<div class="pr-tabs" role="group" aria-label="预览范围">'+tabs+'</div>'+
          [a,b].map((field,i)=>'<div data-reading="'+i+'"'+(i===selected?"":" hidden")+'>'+
            paper(i?bLabel:aLabel,r[field])+'</div>').join("");
      }
      function renderRecord(r) {
        requireValue(key(r.stage)&&["done","running","waiting","review","rejected","unknown","failed"].includes(r.state),
          "需要明确的业务状态与显示名称");
        requireValue(!r.action && (r.actions==null||Array.isArray(r.actions)),"请逐项声明 actions");
        const label=id==="prism-artifact"?'<b class="pr-file">'+icon("FileText",18)+text(r.label)+'</b>':
          '<b>'+text(r.label)+'</b>';
        let body=line(label,'<span class="pr-state st-'+r.state+'">'+text(r.stage)+'</span>');
        if(id==="prism-receipt"){
          requireValue(key(r.input)||key(r.output),"需提供输入或回执");
          body+=preview(r,"input","output","输入","回执");
        } else if(id==="prism-artifact"){
          requireValue(key(r.body),"需提供全文");
          body+=preview(r,"summary","body","摘要","全文");
        } else if(id==="prism-review"){
          requireValue(key(r.subject)&&key(r.body),"需提供复核对象和内容");
          body+='<div class="pr-address"><small>复核对象</small><b>'+text(r.subject)+'</b></div><p>'+text(r.body)+'</p>';
        } else {
          requireValue(["failed","unknown"].includes(r.state)&&key(r.output),"需提供失败或未知状态和原始说明");
          body+='<p>'+text(r.output)+'</p>';
        }
        const offered=new Set();
        const actions=(r.actions??[]).filter(visible).map(a=>{
          const action=a?.id;
          requireValue(allowed(r).includes(action)&&key(a.label)&&!offered.has(action),
            "操作与原件、状态不符或重复");
          offered.add(action);
          const scopes=[props,c,r,a];
          const granted=()=>a.authorized===true && scopes.every(s=>visible(s)&&!s.readOnly);
          if(!granted())return "";
          const objectId=r.id;
          const enabled=()=>granted() && r.id===objectId && a.id===action && allowed(r).includes(action) &&
            r.actions?.includes(a) && c.rows?.includes(r) && scopes.every(s=>!s.busy&&!s.disabled);
          const index=requests.push({enabled,objectId,action})-1;
          if(action==="confirm-reject")body+='<label class="pr-reason">退回原因<textarea required rows="2" maxlength="180"'+
            (enabled()?"":" disabled")+'></textarea></label>';
          const symbol={verify:"Search",retry:"RefreshCw",download:"Download"}[action];
          return '<button type="button" data-request="'+index+'"'+(action==="approve"?' class="primary"':"")+
            (enabled()?"":" disabled")+'>'+(symbol?icon(symbol,15):"")+text(a.label)+'</button>';
        }).join("");
        if(key(r.note)||actions)body+=line('<small>'+text(r.note)+'</small>','<span class="pr-actions">'+actions+'</span>');
        return '<section class="pr-case">'+body+'</section>';
      }
      return '<div class="kit-grid" style="grid-template-columns:minmax(0,1fr)"><article id="'+id+
        '" data-portable-panel class="kit-cell'+(head?"":" original-bare")+'">'+head+'<div class="kit-body">'+
        (rows.length?rows.map(renderRecord).join(""):'<small role="status">'+text(c.empty??"暂无记录")+'</small>')+
        '</div></article></div>';
    },root=>{
      const buttons=root.querySelectorAll("button[data-preview],button[data-request]");
      root.dataset.viewCommands=String(buttons.length);
      buttons.forEach((button,i)=>{
        button.dataset.viewCommand=String(i);
        const panel=button.closest(".pr-case");
        const request=requests[button.dataset.request];
        button.onclick=()=>{
          if(button.disabled)return;
          if(!request){
            for(const tab of panel.querySelectorAll("[data-preview]"))tab.setAttribute("aria-pressed",String(tab===button));
            for(const p of panel.querySelectorAll("[data-reading]"))p.hidden=p.dataset.reading!==button.dataset.preview;
            return;
          }
          if(!request.enabled()||typeof originalEmit!=="function")return;
          const {objectId,action}=request;
          const detail={id:objectId,action};
          if(action==="confirm-reject"){
            const field=panel.querySelector("textarea");
            detail.reason=field.value.trim();
            if(!detail.reason||detail.reason.length>180){field.focus();return}
          }
          // Until the host supplies a fresh record, never allow a second
          // approve, retry or conflicting decision on the same snapshot.
          if(action!=="download"){
            for(const el of panel.querySelectorAll("[data-request],textarea"))el.disabled=true;
          }
          originalEmit("request",detail);
        };
      });
      return ()=>buttons.forEach(button=>button.onclick=null);
    });
  }

  // Retain the original optical geometry. Display positions are local only;
  // actions use the supplied business key, even when that key is numeric 0.
  function progress(id,c,rows,{text,key,amount,note,attrs,requireField}) {
    const view={"prism-factory":"A","prism-spectrum":"B","prism-ring":"C"}[id];
    requireField(view || id==="prism-steps", "此原件需提供专用流程数据");
    requireField(view!=="A" && view!=="C" || rows.length<=5,"工坊与星环最多五步");
    requireField(rows.every(r=>key(r.stage) &&
      ["waiting","running","done","review","failed","rejected","unknown"].includes(r.state) &&
      (view!=="B" && r.ms==null || amount(r.ms))),"需提供步骤状态与名称，光谱还需每步耗时");
    const complete=rows.filter(r=>r.state==="done").length;
    if(id==="prism-steps") return '<div class="pr-steps">'+rows.map((r,i)=>
      '<button '+attrs(r)+' class="st-'+r.state+'"><span class="pr-index">'+
      String(i+1).padStart(2,"0")+'</span><b>'+text(r.label)+'</b><small>'+note(r)+
      '</small><small>'+(r.ms==null?"":duration(r.ms))+'</small><span class="pr-state st-'+r.state+'">'+
      text(r.stage)+'</span></button>').join("")+'</div>';
    const steps=rows.map((r,i)=>({id:String(i),name:String(r.label),status:r.state,ms:r.ms,
      kind:["source","search","analyze","compose","send"][i%5]}));
    const active=rows.findIndex(r=>r.id===props.selected);
    // Only replace the generator's index attributes. Its SVG and gradients
    // are the same ones used by the original execution monitor.
    const html=optical[view]({steps},String(active),"ms").replace(
      /<button type="button" class="([^"]*)" data-prism="step" data-step="(\d+)" aria-pressed="(?:true|false)"/g,
      (_,style,i)=>'<button class="'+style+'" data-step="'+i+'" '+attrs(rows[i]));
    const head=view==="B" ? "合计 "+duration(subtotal({steps},"ms")) : "已完成 "+complete+" / "+rows.length;
    return '<div class="pr-plot pr-'+view+'" style="--step-count:'+rows.length+'">'+html+'</div>'+
      '<div class="pr-row"><small>'+head+'</small></div>';
  }
  function bindProgress(root,rows) {
    for(const button of root.querySelectorAll("button.station")) {
      const r=rows[button.dataset.step];
      const time=r.ms==null ? "" : duration(r.ms);
      button.setAttribute("aria-label",[r.label,r.stage,time,r.note].filter(x=>x!=null&&x!=="").join(" · "));
      const detail=button.querySelector(".optic-label small");
      if(!button.closest(".pr-B"))detail.textContent=r.stage;
      button.title=button.getAttribute("aria-label");
    }
    const sectors=root.querySelectorAll(".sector[data-step]");
    for(const sector of sectors) sector.onclick=()=>root.querySelector('button.station[data-step="'+sector.dataset.step+'"]')?.click();
    return ()=>sectors.forEach(node=>node.onclick=null);
  }
  const data = props.data;
  const db = data || PrismData.seed();
  const validIds = rows => Array.isArray(rows) && rows.length && rows.every(r=>typeof r?.id==="string" && /^[\w-]+$/.test(r.id))
    && new Set(rows.map(r=>r.id)).size === rows.length;
  const measure = v => v == null || Number.isFinite(v) && v >= 0;
  const state = v => ["running","done","review","unknown","failed","rejected","waiting"].includes(v);
  const valid = validIds(db.runs) && db.runs.every(run=>validIds(run.steps) && state(run.status) &&
    run.steps.every(s=>state(s.status) && measure(s.ms) && measure(s.tokens) && measure(s.previous?.ms) && measure(s.previous?.tokens)));
  const samples = data ? valid ? db.runs : [] : ["review", "failed", "unknown"].map(status => db.runs.find(r => r.status === status));
  const cases = samples.filter(r=>["failed","unknown"].includes(r.status)).map(run => ({
    id: run.id, status: run.status, step: (run.steps.find(s => s.status === run.status) || activeStep(run)).id,
  }));
  const current = samples.find(r=>r.id===props.runId) || samples[0];
  const ui = {
    run: current, stepId: current && (current.steps.find(s=>s.id===props.selected)||activeStep(current)).id,
    metric: "ms", tab: "output", preview: "summary", drafts: new Map(),
  };
  const selected = () => ui.run.steps.find(s => s.id === ui.stepId);
  const tool = step => db.tools?.find(t => t.id === step.toolId)?.name || step.tool || step.name;
  const emit = (type, detail) => {
    if (typeof originalEmit === "function") originalEmit(type,{runId:ui.run.id,id:ui.stepId,...detail});
  };
  const row = (left, right, extra = "") => `<div class="pr-row ${extra}">${left}${right}</div>`;
  const jump = (id, title) =>
    `<button type="button" class="pr-jump" data-prism="jump" aria-controls="prism-${id}">${title}${icon("ArrowUpRight",14)}</button>`;
  const segment = (title, options, active) =>
    `<div class="pr-tabs" role="group" aria-label="${title}">${Object.entries(options).map(([action,name]) =>
      `<button type="button" data-prism="${action}" aria-pressed="${action === active}">${name}</button>`
    ).join("")}</div>`;
  const badge = status => `<span class="pr-state st-${status}">${label(status)}</span>`;
  const runName = () => `<b>${esc(ui.run.title)}</b>`;
  const recipients = () => data ? esc(ui.run.target||"未指定") : `飞书群「${esc(ui.run.target)}」`;
  const plot = view =>
    `<div class="pr-plot pr-${view}" role="group" aria-label="${esc(ui.run.title)}，选择执行步骤">${optical[view](ui.run, ui.stepId, ui.metric)}</div>`;
  const caption = () => row(
    `<span class="pr-caption"><b>${esc(selected().name)}</b>${badge(selected().status)}</span>`,
    jump("receipt","查看回执"),
  );
  function factory() {
    const task = `<select data-prism-run aria-label="切换执行任务">${samples.map(run =>
      `<option value="${run.id}" ${run === ui.run ? "selected" : ""}>${esc(run.title)}</option>`).join("")}</select>`;
    return row(task, `<small>${ui.run.id}</small>`) + plot("A") + caption();
  }
  function spectrum() {
    const measure = n => ui.metric === "ms" ? duration(n) : fmt(n) + " tokens";
    const total = subtotal(ui.run, ui.metric);
    const step = selected();
    const current = step[ui.metric];
    const value = (current ?? 0) + (step.previous?.[ui.metric] || 0);
    const share = current != null && total ? " · 占 " + Math.round(value / total * 100) + "%" : "";
    const amount = current == null ? "未记录" : measure(value) + share;
    return row(`<b>合计 ${measure(total)}</b>`, segment("比较指标", {ms:"耗时",tokens:"Token"}, ui.metric)) +
      plot("B") + row(`<small>${esc(step.name)} · <b>${amount}</b></small>`,
        step.previous ? `<small>含上次调用</small>` : `<small>${esc(ui.run.title)}</small>`);
  }
  function ring() {
    if (ui.run.steps.length>5) return steps();
    return row(runName(), badge(ui.run.status)) + plot("C") +
      row(`<small>${esc(selected().name)} · ${label(selected().status)}</small>`, jump("steps","定位步骤"));
  }
  function steps() {
    const run = ui.run;
    return row(runName(), `<small>${run.id}</small>`) +
      `<div class="pr-steps">${run.steps.map((s,i) => `<button type="button" data-prism="step" data-step="${s.id}"
        aria-pressed="${s.id === ui.stepId}" aria-controls="prism-receipt" class="st-${s.status}">
        <span class="pr-index">${String(i+1).padStart(2,"0")}</span><b>${esc(s.name)}</b>
        <small>${esc(tool(s))}</small><small>${duration(s.ms)}</small>${badge(s.status)}
      </button>`).join("")}</div>` +
      row(`<small>调用耗时 ${duration(subtotal(run,"ms"))}</small>`, jump("receipt","查看回执"));
  }
  function receipt() {
    const s = selected();
    const choose = `<select data-prism-step aria-label="查看步骤回执">${ui.run.steps.map((step,i) =>
      `<option value="${step.id}" ${s === step ? "selected" : ""}>${i+1} · ${esc(step.name)}</option>`
    ).join("")}</select>`;
    const empty = data ? "暂无调用记录。" : s.status === "review" ? "确认后才会提交群消息。" : "尚未执行，暂无调用记录。";
    const previous = ui.tab === "output" && s.previous ?
      `<div class="pr-previous"><b>上次调用 · ${duration(s.previous.ms)}</b><p>${esc(s.previous.output)}</p></div>` : "";
    return row(choose, segment("工具调用记录",{input:"参数",output:"回执"}, ui.tab)) +
      row(`<b>${esc(tool(s))}</b>`, badge(s.status)) +
      `<div class="pr-paper" tabindex="0" role="region" aria-label="${ui.tab === "input" ? "调用参数" : "工具回执"}"><p>${esc(s[ui.tab] || empty)}</p>${previous}</div>` +
      row(`<small>${s.id}</small>`, `<small>${Number.isInteger(s.attempts)?s.attempts+" 次 · ":""}${duration(s.ms)} · ${s.tokens == null ? "未记录用量" : fmt(s.tokens) + " tokens"}</small>`);
  }
  function artifact() {
    const r = ui.run;
    if (data && !r.artifact) return row(runName(), badge(r.status)) + '<div class="pr-paper">暂无交付物</div>';
    if (!r.artifact) return row(runName(), badge(r.status)) +
      `<div class="pr-paper">生成文档前，需先恢复「${esc(activeStep(r).name)}」。</div>` +
      row(`<small>暂无交付物</small>`, jump("recover","查看异常"));
    const compose = r.steps.find(s => s.kind === "compose") || activeStep(r);
    return row(`<b class="pr-file">${icon("FileText",18)}${esc(r.title)}.txt</b>`,
      segment("预览范围",{summary:"摘要",full:"全文"},ui.preview)) +
      row(`<b>${esc(tool(compose))}</b>`, `<small>${compose.at ? esc(compose.at)+" 生成":""}</small>`) +
      `<div class="pr-paper" tabindex="0" role="region" aria-label="交付物内容"><p>${esc(ui.preview === "full" ? r.artifact : r.reply ?? r.artifact)}</p></div>` +
      row(`<small>纯文本 · ${new Blob([r.artifact]).size} 字节</small>`,
        `<button type="button" data-prism="download">${icon("Download",15)}下载全文</button>`);
  }
  function review() {
    const r = ui.run, send = r.steps.find(s => s.kind === "send") || activeStep(r);
    const head = row(runName(), badge(r.status)) +
      `<div class="pr-address"><small>接收方${data?"":" · 本地模拟"}</small><b>${recipients()}</b></div>`;
    if (data && (props.readOnly || !r.target || r.status!=="review")) {
      return head + `<p class="pr-resolution" role="status">${esc(send.output || r.reply || label(r.status))}</p>` + jump("artifact","查看交付物");
    }
    if (r.status === "failed" || r.status === "unknown") {
      return head + `<p>${esc(activeStep(r).output)}</p>` + row(`<small>暂停发送</small>`, jump("recover","查看异常"));
    }
    if (r.status !== "review") {
      return head + `<p class="pr-resolution" role="status">${esc(send.output)}</p>` +
        row(jump("artifact","查看交付物"), `<button type="button" data-prism="reset">${icon("RotateCcw",15)}重置示例</button>`);
    }
    if (ui.drafts.has(r.id)) {
      return head + `<label class="pr-reason">退回原因<textarea rows="2" required maxlength="180" placeholder="请说明需要补充的内容">${esc(ui.drafts.get(r.id))}</textarea></label>` +
        row(`<button type="button" data-prism="cancel">取消</button>`,
          `<button type="button" data-prism="confirm-reject" class="primary">确认退回</button>`);
    }
    return head + `<p>${esc(r.reply || r.artifact || "暂无交付物")}</p>` + row(jump("artifact","核对全文"),
      `<span class="pr-actions"><button type="button" data-prism="reject">退回</button>
      <button type="button" data-prism="approve" class="primary">确认发送</button></span>`);
  }
  function recover() {
    if (!cases.length) return '<small role="status">暂无待恢复任务</small>';
    return cases.map(example => {
      const r = samples.find(run => run.id === example.id);
      const s = r.steps.find(step => step.id === example.step);
      const retry = example.status === "failed";
      const resolved = s.status === "done";
      const action = resolved ? "reset" : retry ? "retry" : "verify";
      const title = resolved ? "重置示例" : retry ? "重试本步" : "查证回执";
      const message = resolved && retry && s.previous ? `首次查询超时（${duration(s.previous.ms)}），已重试并恢复。` : esc(s.output || label(s.status));
      return `<div class="pr-case" data-run="${r.id}">
        ${row(`<b>${esc(r.title)}</b>`, badge(s.status))}
        <p>${message}</p>
        ${row(`<small>${esc(s.name)}${Number.isInteger(s.attempts)?" · "+s.attempts+" 次调用":""}</small>`,
          props.readOnly || data && s.status!==example.status ? "" : `<button type="button" data-prism="${action}">${icon(resolved ? "RotateCcw" : retry ? "RefreshCw" : "Search",15)}${title}</button>`)}
      </div>`;
    }).join("");
  }

  const item = (id, title, glyph, keywords, render) => ({
    id: "prism-" + id, title, icon: glyph, keywords: "AI Agent 智能体 Prism " + keywords,
    render: current ? render : () => '<small role="status">暂无可定位的执行记录</small>',
  });
  const items = [
    item("factory","棱镜工坊","Blocks","任务会话 工具调用 执行流程 步骤 工位 品牌图形",factory),
    item("spectrum","耗时光谱","ChartColumn","Token 用量 分布 时长 工具开销 调用耗时",spectrum),
    item("ring","回执星环","ChartPie","扇区 执行进度 完成数 状态定位",ring),
    item("steps","执行步骤","ListChecks","工具调用 任务链 运行记录 进度",steps),
    item("receipt","调用参数与回执","ReceiptText","工具 输入 输出 返回 结果 耗时 历史",receipt),
    item("artifact","交付物预览","FileText","附件 下载 摘要 全文 文档",artifact),
    item("review","发送复核","Approve","人工审批 确认发送 飞书 退回 群消息",review),
    item("recover","异常恢复","RefreshCw","重试 失败 未知回执 查证 超时 防重发",recover),
  ];

  function activeStep(run) {
    return run.steps.find(s => s.status !== "done") || run.steps.at(-1);
  }
  function choose(run, step = activeStep(run)) {
    ui.run = run;
    ui.stepId = step.id;
    ui.tab = "output";
  }
  function download() {
    const a = document.createElement("a");
    a.download = ui.run.title + ".txt";
    a.href = URL.createObjectURL(new Blob([ui.run.artifact], {type:"text/plain;charset=utf-8"}));
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  function bind(root) {
    if (!current) return;
    const events = new AbortController();
    const on = (name,handler)=>root.addEventListener(name,handler,{signal:events.signal});
    const cards = items.map(item => ({...item, el: root.querySelector("#" + item.id + " .kit-body")})).filter(c=>c.el);
    const live = document.createElement("span");
    live.className = "sr-only";
    live.setAttribute("role","status");
    root.append(live);

    // Only replace changed panels. A correction can resize earlier cards,
    // so keep the triggering panel and its keyboard position in view.
    function repaint(source, focus, feedback = "") {
      const card = source.closest(".kit-cell");
      const top = card.getBoundingClientRect().top;
      for (const panel of cards) {
        const html = panel.render();
        if (panel.html !== html) {
          panel.el.innerHTML = panel.html = html;
        }
        if (panel.id !== "prism-recover") panel.el.dataset.run = ui.run.id;
      }
      const target = card.querySelector(focus) || card;
      target.focus({preventScroll:true});
      const shift = card.getBoundingClientRect().top - top;
      if (Math.abs(shift) > 1 && typeof originalProps === "undefined") window.scrollBy({top:shift,behavior:"instant"});
      live.textContent = feedback || [ui.run.title,selected().name,label(selected().status)].join("，");
    }
    cards.forEach(panel => {
      panel.html = panel.render();
      if (panel.id !== "prism-recover") panel.el.dataset.run = ui.run.id;
    });

    on("change", event => {
      const field = event.target;
      if (field.matches("[data-prism-run]")) {
        choose(samples.find(r => r.id === field.value));
        repaint(field,"[data-prism-run]");
        emit("select",{tab:ui.tab});
      } else if (field.matches("[data-prism-step]")) {
        ui.stepId = field.value;
        repaint(field,"[data-prism-step]");
        emit("select",{tab:ui.tab});
      }
    });
    on("input", event => {
      if (!event.target.matches(".pr-reason textarea")) return;
      ui.drafts.set(ui.run.id, event.target.value);
      event.target.setCustomValidity("");
    });
    on("click", event => {
      const el = event.target.closest("[data-prism]");
      if (!el) return;
      const action = el.dataset.prism;
      let focus = `[data-prism="${action}"]`, feedback = "";
      const caseId = el.closest(".pr-case")?.dataset.run;
      const r = caseId ? samples.find(run => run.id === caseId) : ui.run;
      switch (action) {
        case "jump": {
          const id = el.getAttribute("aria-controls");
          if (id === "prism-artifact") ui.preview = "full";
          if (id === "prism-receipt") ui.tab = "output";
          repaint(el,focus);
          const target = root.querySelector("#" + id);
          if (!target) return emit("open",{target:id});
          target.scrollIntoView({block:"start"});
          const active = target.querySelector('button[data-step][aria-pressed="true"]');
          (active || target).focus({preventScroll:true});
          return;
        }
        case "step":
          ui.stepId = el.dataset.step;
          focus = `button[data-step="${ui.stepId}"]`;
          break;
        case "tokens": case "ms":
          ui.metric = action;
          feedback = action === "tokens" ? "已按 Token 用量比较" : "已按调用耗时比较";
          break;
        case "input": case "output": ui.tab = action; break;
        case "full": case "summary": ui.preview = action; break;
        case "download": return data ? emit("request",{action}) : download();
        case "reject":
          ui.drafts.set(r.id,"");
          focus = "textarea";
          break;
        case "cancel":
          ui.drafts.delete(r.id);
          focus = '[data-prism="reject"]';
          break;
        case "confirm-reject": case "approve": {
          const reason = ui.drafts.get(r.id)?.trim();
          if (action === "confirm-reject" && !reason) {
            const area = root.querySelector(".pr-reason textarea");
            area.setCustomValidity("请填写退回原因");
            area.reportValidity();
            return;
          }
          if (data) return emit("request",{action,reason,id:(r.steps.find(s=>s.kind==="send")||activeStep(r)).id});
          PrismData.decide(db,r.id,action === "approve",reason);
          ui.drafts.delete(r.id);
          choose(r);
          focus = '[data-prism="reset"]';
          feedback = selected().output;
          break;
        }
        case "retry": case "verify": {
          if (data) return emit("request",{action,runId:r.id,id:cases.find(c=>c.id===r.id).step});
          const step = activeStep(r);
          if (action === "retry") {
            PrismData.retry(db,r.id);
            while (r.status === "running") PrismData.tick(db,r.id);
          } else PrismData.verify(db,r.id);
          choose(r,step);
          feedback = action === "retry" ? r.title + "已恢复，待确认发送" : step.output;
          focus = `.pr-case[data-run="${r.id}"] [data-prism="reset"]`;
          break;
        }
        case "reset": {
          const fresh = PrismData.seed().runs.find(run => run.id === r.id);
          Object.assign(r,fresh);
          ui.drafts.delete(r.id);
          choose(r);
          focus = caseId ? `.pr-case[data-run="${r.id}"] button` :
            (r.status === "review" ? '[data-prism="approve"]' : '[data-prism="jump"]');
          break;
        }
      }
      repaint(el,focus,feedback);
      emit("select",{action,tab:ui.tab,metric:ui.metric});
    });
    return () => {
      events.abort();
      live.remove();
    };
  }
  return {items, bind};
})();
  return orbitPrismKit;
}

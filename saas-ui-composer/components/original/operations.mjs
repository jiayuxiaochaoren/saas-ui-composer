// Generated from the original Orbit catalog. Run node scripts/build-sample.cjs to refresh.
export const styles="/* Shared by the component gallery and individual offline workspaces. */\n.dc-skin {\n  position: absolute;\n  inset: 0;\n  z-index: -1;\n  pointer-events: none;\n  filter: drop-shadow(0 4px 6px color-mix(in srgb, var(--canvas) 8%, transparent));\n}\n.dc-skin::before,\n.dc-skin::after {\n  position: absolute;\n  content: \"\";\n  background: var(--dc-paper);\n  border-radius: var(--dc-radius);\n}\n.dc-skin::before {\n  inset: 0 var(--cut) 0 0;\n  border-top-right-radius: 0;\n}\n.dc-skin::after {\n  inset: 0 0 var(--cut) 0;\n  border-bottom-left-radius: 0;\n}\n.dc-skin i {\n  position: absolute;\n  right: calc(var(--cut) - 20px);\n  bottom: calc(var(--cut) - 20px);\n  width: 20px;\n  height: 20px;\n  background: radial-gradient(circle at 100% 100%, transparent 19.2px, var(--dc-paper) 20px);\n}\n.dc-entry {\n  position: absolute;\n  right: 0;\n  bottom: 0;\n  width: calc(var(--cut) - 8px);\n  aspect-ratio: 1;\n  justify-content: center;\n  border-radius: 50%;\n  background: var(--dc-flat);\n  box-shadow: var(--dc-lift);\n}\n.dsx-meter {\n  display: flex;\n  gap: 4px;\n  margin-top: 6px;\n}\n.dsx-meter i {\n  flex: 1;\n  height: 8px;\n  background: var(--line);\n  border-radius: 4px;\n}\n.dsx-meter i[data-free] {\n  background: var(--accent);\n}\n#card-gradient .dsx-face,\n.dsx-gradient {\n  background:\n    radial-gradient(\n      100% 140% at 96% 20%,\n      color-mix(in srgb, var(--chart-3) 35%, transparent),\n      transparent 80%\n    ),\n    radial-gradient(\n      85% 100% at 21% 115%,\n      color-mix(in srgb, var(--chart-2) 36%, transparent),\n      transparent 88%\n    ),\n    color-mix(in srgb, var(--accent) 6%, var(--surface));\n}\n/* Each pair uses the same selection and stays adjacent in reading order. */\n#jump-operations .kit-grid {\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n}\n@container surface (min-width:1040px) {\n  #jump-operations .kit-grid {\n    grid-template-columns: repeat(3, minmax(0, 1fr));\n    grid-template-rows: auto auto;\n    grid-auto-flow: column;\n  }\n}\n@container surface (max-width:685px) {\n  #jump-operations .kit-grid {\n    grid-template-columns: minmax(0, 1fr);\n  }\n}\n#jump-operations .kit-cell {\n  scroll-margin-top: 84px;\n}\n.ops-heading {\n  margin-block: -6px;\n}\n.ops-heading h3 {\n  display: flex;\n  align-items: center;\n  font-size: 15px;\n  gap: 9px;\n}\n.ops-heading h3 svg {\n  color: var(--muted);\n}\n.ops-heading button {\n  min-height: 34px;\n  padding: 6px 8px;\n  background: none;\n  border: 1px solid transparent;\n  box-shadow: none;\n  color: var(--orbit-secondary);\n  font-size: 12px;\n  gap: 5px;\n}\n.ops-heading button:is(:hover, :focus-visible) {\n  color: var(--accent);\n}\n@container surface (min-width:1040px) {\n  .ops-heading button svg {\n    transform: rotate(90deg);\n  }\n}\n@container surface (max-width:685px) {\n  .ops-heading button svg {\n    transform: rotate(90deg);\n  }\n}\n#jump-operations .kit-body {\n  justify-content: space-between;\n  gap: 14px;\n}\n#jump-operations .kit-body > .lib-between {\n  min-height: 36px;\n  flex-wrap: wrap;\n}\n#jump-operations .ops-choices {\n  display: grid;\n  gap: 6px;\n  flex: 1;\n}\n#jump-operations [data-action-row] {\n  background: var(--soft);\n  box-shadow: none;\n  gap: 10px;\n  border-radius: 10px;\n  padding: 9px 12px;\n}\n#jump-operations [data-action-row]:enabled:is(:hover, :focus-visible) {\n  background: var(--orbit-row-hover);\n  border-color: var(--orbit-control-hover);\n}\n#jump-operations [data-action-row][aria-pressed=\"true\"] {\n  background: var(--tint);\n  border-color: color-mix(in srgb, var(--accent) 45%, var(--line));\n  color: var(--accent);\n}\n#jump-operations [data-action-row]:disabled {\n  opacity: 1;\n  color: var(--muted);\n}\n#jump-operations [data-action-row]:enabled:active {\n  background: var(--subtle);\n}\n#jump-operations [data-action-row] b {\n  font-weight: 580;\n}\n.ops-kg {\n  font-size: 12px;\n  text-align: end;\n}\n.ops-kg i {\n  background: var(--line);\n  display: block;\n  border-radius: 4px;\n  min-width: 66px;\n  margin-top: 4px;\n}\n.ops-kg i:before {\n  content: \"\";\n  display: block;\n  background: var(--accent);\n  height: 4px;\n  border-radius: inherit;\n  width: var(--fill);\n  transition: width 0.2s;\n}\n[aria-pressed=\"false\"] .ops-kg i:before {\n  opacity: 0.55;\n}\n.ops-road {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  font-size: 12px;\n  color: var(--muted);\n}\n.ops-road svg {\n  color: var(--accent);\n}\n.ops-road i {\n  position: relative;\n  flex: 1;\n  border-top: 1px dashed var(--chart-neutral-ink);\n  margin-inline: 6px;\n}\n.ops-road i:before {\n  position: absolute;\n  content: \"\";\n  border: 2px solid var(--accent);\n  border-radius: 50%;\n  width: 5px;\n  height: 5px;\n  top: -5px;\n  left: -4px;\n  background: var(--surface);\n}\n.ops-road i:last-child:before {\n  left: auto;\n  right: 0;\n}\n#ops-map a {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  min-height: 32px;\n  color: var(--accent);\n  text-underline-offset: 4px;\n  font-size: 12px;\n}\n.ops-map {\n  position: relative;\n  border: 1px solid var(--line);\n  border-radius: 12px;\n  min-height: 152px;\n  flex: 1;\n  background-color: var(--soft);\n  background-image:\n    radial-gradient(circle at 1px 1px, var(--line) 1px, transparent 1.5px),\n    radial-gradient(ellipse at bottom left, var(--tint), transparent 80%);\n  background-size:\n    13px 13px,\n    100% 100%;\n}\n.ops-map > svg {\n  width: 100%;\n  height: 100%;\n  position: absolute;\n  inset: 0;\n}\n.ops-direction {\n  position: absolute;\n  display: grid;\n  place-items: center;\n  color: var(--on-accent);\n  background: var(--accent);\n  width: 21px;\n  height: 21px;\n  border-radius: 50%;\n  pointer-events: none;\n}\n.ops-map line {\n  stroke: var(--chart-neutral);\n  stroke-width: 1.8;\n}\n.ops-map line.ops-selected {\n  stroke: var(--accent);\n  stroke-width: 3;\n  stroke-dasharray: 7 4;\n}\n.ops-map :is(button, span) {\n  display: flex;\n  align-items: center;\n  position: absolute;\n  transform: translate(-50%, -50%);\n  min-height: 36px;\n  padding: 6px 11px;\n  background: var(--surface);\n  font-size: 12px;\n  border-radius: 20px;\n  box-shadow: 0 3px 9px var(--kit-shade);\n}\n#ops-map .ops-map span {\n  color: var(--on-primary);\n  background: var(--primary);\n  font-weight: 600;\n}\n#ops-map .ops-map button[aria-pressed=\"true\"] {\n  color: var(--accent);\n  border-color: var(--accent);\n  box-shadow: 0 0 0 4px color-mix(in srgb, var(--accent) 16%, transparent);\n}\n#ops-map button[data-reverse] svg {\n  transform: rotate(90deg);\n}\n@media (prefers-reduced-motion: no-preference) and (forced-colors: none) {\n  .ops-map line.ops-selected {\n    animation: ops-route 0.65s ease-out;\n  }\n  .ops-back .ops-map line.ops-selected {\n    animation-direction: reverse;\n  }\n  @keyframes ops-route {\n    from {\n      stroke-dashoffset: 33;\n    }\n  }\n}\n.ops-total {\n  display: flex;\n  align-items: baseline;\n  gap: 12px;\n  flex-wrap: wrap;\n}\n.ops-total strong {\n  font-size: clamp(25px, 9cqi, 34px);\n  line-height: 1.15;\n  letter-spacing: -0.04em;\n}\n.ops-bars {\n  display: grid;\n  grid-template-columns: repeat(6, minmax(0, 1fr));\n  flex: 1;\n}\n.ops-bars button {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 8px;\n  padding: 2px 1px;\n  background: none;\n  border: 1px solid transparent;\n  box-shadow: none;\n  color: var(--muted);\n  font-size: 12px;\n}\n.ops-bars button span {\n  flex: 1;\n  display: flex;\n  align-items: end;\n  justify-content: center;\n  width: 100%;\n  min-height: 100px;\n  background: repeating-linear-gradient(to top, var(--line) 0 1px, transparent 1px 33.33%);\n}\n.ops-bars i {\n  display: block;\n  height: var(--height);\n  width: 53%;\n  max-width: 50px;\n  background: var(--chart-neutral);\n  border-radius: 5px 5px 2px 2px;\n  transition: background-color 0.16s;\n}\n#ops-volume button[aria-pressed=\"true\"] {\n  color: var(--accent);\n  font-weight: 600;\n}\n.ops-bars [aria-pressed=\"true\"] i {\n  background: linear-gradient(\n    180deg,\n    var(--accent),\n    color-mix(in srgb, var(--accent) 65%, var(--surface))\n  );\n}\n#ops-capacity [data-action-row] span {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n}\n#ops-capacity [data-action-row] b {\n  font-size: 12px;\n  min-width: 4em;\n  text-align: end;\n}\n#ops-capacity [data-action-row]:enabled b {\n  color: var(--accent);\n}\n#ops-capacity [role=\"status\"] {\n  color: var(--orbit-secondary);\n}\n#ops-deadlines .dsx-meter {\n  margin: 0 6px;\n  flex: 1;\n  max-width: 128px;\n  --accent: var(--danger);\n}\n#ops-deadlines .dsx-meter i {\n  height: 6px;\n}\n#ops-deadlines [data-action-row]:nth-child(2) .dsx-meter {\n  --accent: var(--warning);\n}\n#ops-deadlines [data-action-row]:last-child .dsx-meter {\n  --accent: var(--chart-2);\n}\n#ops-deadlines [data-action-row] b {\n  min-width: 3em;\n  text-align: right;\n}\n.ops-ticket {\n  display: grid;\n  align-content: center;\n  gap: 9px;\n  padding: 16px;\n  border-radius: 12px;\n  flex: 1;\n  background: linear-gradient(115deg, var(--orbit-warn-bg), var(--soft));\n}\n.ops-ticket b {\n  font-size: clamp(15px, 5.1cqi, 22px);\n}\n.ops-ticket span {\n  font-size: 13px;\n  color: var(--warning-ink);\n}\n.ops-owned .ops-ticket {\n  background: linear-gradient(115deg, var(--orbit-good-bg), var(--soft));\n}\n.ops-owned .ops-ticket span {\n  color: var(--success-ink);\n}\n#ops-exceptions [data-claim] {\n  min-height: 40px;\n}\n@container kit-body (max-width:285px) {\n  #jump-operations [data-action-row] {\n    gap: 6px;\n    font-size: 12px;\n  }\n  .ops-bars button {\n    font-size: 11px;\n  }\n  #ops-capacity [data-action-row] svg {\n    display: none;\n  }\n  #ops-deadlines .dsx-meter {\n    margin-inline: 0;\n    flex: 0.6;\n  }\n  #ops-map .ops-map :is(button, span) {\n    padding-inline: 9px;\n  }\n}\n@media (forced-colors: active) {\n  #jump-operations [aria-pressed=\"true\"] {\n    outline: 2px solid Highlight;\n    outline-offset: -3px;\n  }\n  #jump-operations .ops-bars i,\n  #jump-operations .dsx-meter i[data-free] {\n    background: CanvasText;\n  }\n  #jump-operations .ops-map line {\n    stroke: CanvasText;\n  }\n}\n\n#jump-operations [data-portable-panel] button {white-space:normal;overflow-wrap:anywhere}\n#jump-operations [data-portable-panel] [data-action-row] span:first-child {margin-right:auto;text-align:left}\n#jump-operations [data-portable-panel] .ops-ticket {\n  display:grid;text-align:left;justify-content:stretch;gap:5px;box-shadow:none;\n  border:1px solid transparent;background:linear-gradient(115deg,var(--tint),var(--soft));\n}\n#jump-operations [data-portable-panel] .ops-ticket:is(:enabled:hover,[aria-pressed=true]) {border-color:var(--accent)}\n#jump-operations [data-portable-panel] .ops-ticket b {font-size:15px}\n#jump-operations [data-portable-panel] .ops-ticket span {color:var(--orbit-secondary)}\n#jump-operations [data-portable-panel] .ops-range {overflow-x:auto;min-width:0}\n#jump-operations [data-portable-panel] .ops-bars {\n  grid-template-columns:repeat(var(--slots),minmax(0,1fr));min-width:calc(56px*var(--slots));\n}\n#jump-operations [data-portable-panel] .ops-bars button {display:grid;grid-template-rows:auto 132px 1fr;align-content:start;align-items:start}\n#jump-operations [data-portable-panel] .ops-bars button span {height:100%}\n#jump-operations [data-portable-panel] .dsx-meter i {\n  display:block;flex:1;border-radius:4px;\n  background:linear-gradient(to right,var(--accent) var(--portion),var(--line) var(--portion));\n}\n#jump-operations #ops-deadlines[data-portable-panel] .dsx-meter {--accent:inherit;min-width:36px}\n\n#ops-routes[data-portable-panel] .ops-link {display:grid;width:100%;grid-template-columns:minmax(0,1fr);text-align:left}\n#ops-routes[data-portable-panel] .ops-road {width:100%;min-width:0;white-space:normal}\n#ops-routes[data-portable-panel] .ops-road i {min-width:12px}\n#jump-operations [data-portable-panel] button[data-static] {opacity:1;cursor:default}";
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

"use strict";
// Each pair shares one selection. Demo actions stay inside the pair and never write to dispatch.
const orbitOperationsKit = (() => {
  const props = typeof originalProps === "undefined" ? {} : originalProps;
  if (Object.hasOwn(props,"content")) return portablePanel(props, operations);
  // The host supplies the quantities in its actual unit. No conversion to
  // tonnes, dispatch time windows, vehicle selection or implicit claim action.
  function operations(id,c,rows,{text,key,amount,attrs,note,requireField}) {
    const unit=c.unit==null?"":" "+text(c.unit);
    const header=r=>'<span>'+text(r.label)+'</span>';
    const arrow=icon("ChevronRight",15);
    const choices=html=>'<div class="ops-choices">'+html+'</div>';
    if(id==="ops-routes")return choices(rows.map(r=>{
      requireField(key(r.from)&&key(r.to),"需要可见的起点和终点");
      return '<button '+attrs(r)+' data-action-row class="ops-link"><b>'+text(r.label)+
        '</b><span class="ops-road">'+text(r.from)+'<i></i>'+icon("ArrowRight",16)+'<i></i>'+text(r.to)+'</span></button>';
    }).join(""));
    if(id==="ops-volume") {
      requireField(rows.every(r=>amount(r.value)), "读数必须为非负数");
      const peak=rows.reduce((n,r)=>Math.max(n,r.value),0)||1;
      const current=rows.find(r=>r.id===props.selected) || rows.at(-1);
      const columns=rows.map(r=>
        '<button '+attrs(r)+' style="--height:'+r.value/peak*100+'%" aria-label="'+
        text(r.label)+' · '+r.value+unit+'"><b>'+r.value+'</b><span><i></i></span><small>'+
        text(r.label)+'</small></button>').join("");
      return '<div class="ops-total"><strong>'+current.value+unit+'</strong><small>'+text(current.label)+
        '</small></div><div class="ops-range"><div class="ops-bars" style="--slots:'+rows.length+'">'+columns+'</div></div>';
    }
    if(id==="ops-capacity") return choices(rows.map(r=>{
      requireField(amount(r.used)&&amount(r.capacity)&&r.capacity>0&&r.used<=r.capacity, "用量须处于有效量程");
      return '<button '+attrs(r)+' data-action-row>'+header(r)+'<small>'+r.used+' / '+r.capacity+unit+
        '</small><b>'+Math.round(r.used/r.capacity*100)+'%</b></button>';
    }).join(""));
    if(id==="ops-deadlines"){
      requireField(rows.every(r=>Number.isSafeInteger(r.count)&&r.count>=0),"需要非负整数计数");
      const max=rows.reduce((n,r)=>Math.max(n,r.count),0)||1;
      // A fixed meter costs the same for ten records and ten million.
      return choices(rows.map(r=>'<button '+attrs(r)+' data-action-row>'+header(r)+
        '<span class="dsx-meter" aria-hidden="true"><i style="--portion:'+r.count/max*100+'%"></i></span><b>'+
        r.count+unit+'</b>'+arrow+'</button>').join(""));
    }
    if(id==="ops-exceptions") return choices(rows.map(r=>{
      requireField(key(r.stage),"异常列表需提供状态");
      return '<button '+attrs(r)+' class="ops-ticket"><small>'+text(r.stage)+'</small><b>'+
        text(r.label)+'</b>'+(note(r)?'<span>'+note(r)+'</span>':"")+'</button>';
    }).join(""));
    throw TypeError("此原件需要实际站点或线路数据");
  }
  const data = props.data;
  const emit = (type, payload) => {
    if (typeof originalEmit === "function") originalEmit(type, payload);
  };
  const mass = value => Number.isFinite(value) && value >= 0;
  const measures = list => Array.isArray(list) && list.every(mass);
  const empty = reason => `<small role="status">${reason}</small>`;
  const item = (name, title, keywords, glyph, render) => ({
    id: "ops-" + name,
    title,
    keywords,
    icon: glyph,
    render,
  });
  const row = (left, right) => `<div class="lib-between">${left}${right}</div>`;
  const truck = Scene.icon("truck", 18, "duotone");
  const station = data ? data.station : { name: "西湖", lng: 120.09, lat: 30.26 };
  // Local illustration with three peers. Keep the same scale when changing direction or destination.
  const peers = data ? Array.isArray(data.peers) ? data.peers.filter(Boolean) : [] : [
    {
      name: "钱塘",
      lng: 120.41,
      lat: 30.29,
      km: 46,
      kg: [
        [3450, 2470],
        [1600, 4600, 5000, 6000],
      ],
    },
    {
      name: "拱墅",
      lng: 120.21,
      lat: 30.37,
      km: 16,
      kg: [
        [6700, 1700],
        [4850, 4429],
      ],
    },
    { name: "萧山", lng: 120.35, lat: 30.13, km: 32, kg: [[4600], [1140, 5100]] },
  ];
  const total = (a) => a.reduce((n, kg) => n + kg, 0);
  const hasRoutes = station?.name && peers.length && peers.every(p => p.name &&
    p.kg?.length === 2 && measures(p.kg[0]) && measures(p.kg[1]));
  const max = hasRoutes ? Math.max(...peers.flatMap((p) => p.kg.map(total))) || 1 : 1;
  const tonnes = (kg) => (kg / 1000).toFixed(1) + " t";
  function routes() {
    if (!hasRoutes) return empty("暂无双向线路数据");
    return (
      row(
        `<b>${esc(station.title || station.name+"转运仓")}</b>`,
        `<select id="ops-peer" aria-label="对端仓" aria-controls="ops-map">${peers.map((p, i) => `<option value="${i}">${esc(p.title || p.name+"仓")}</option>`).join("")}</select>`,
      ) +
      `<div class="ops-road"><i></i>${truck}<span></span><i></i></div>
      <div class="ops-choices">${[0, 1].map((i) => `<button type="button" data-action-row data-leg="${i}" aria-controls="ops-map"><b></b><span></span><span class="ops-kg"><span></span><i></i></span>${icon("ChevronRight", 14)}</button>`).join("")}</div>`
    );
  }
  const sites = [station, ...peers].filter(Boolean);
  const axis = (key, start, end) => {
    const values = sites.map((p) => p[key]).filter(Number.isFinite);
    const min = Math.min(...values),
      span = Math.max(...values) - min;
    return (p) => (span ? start + ((end - start) * (p[key] - min)) / span : 50);
  };
  const x = axis("lng", 13, 87);
  const y = axis("lat", 84, 16);
  function map() {
    if (data && (new Set(peers.map(p=>String(p.id ?? p.name))).size!==peers.length || sites.some(p=>!p || Math.abs(p.lat)>90 || Math.abs(p.lng)>180))) throw TypeError("需要唯一站点及有效经纬度");
    if (!station?.name || !peers.length || !sites.every(p => p.name && Number.isFinite(p.lat) && Number.isFinite(p.lng)))
      return empty("暂无可定位线路");
    const url = data ? "" : Scene.url("dispatch", "route-map");
    return (
      row(
        `<small>${data ? esc(data.label || "站点分布") : "杭州仓网"} · 直线示意</small>`,
        `<a ${url?`href="${url}" target="_blank" rel="noopener"`:'href="#" data-open-map'}>打开线路地图 ${icon("ArrowUpRight", 14)}</a>`,
      ) +
      `<div class="ops-map" role="group" aria-label="${data ? "选择目标站点" : "选择对端仓"}">
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">${peers.map((p) => `<line x1="${x(station)}" y1="${y(station)}" x2="${x(p)}" y2="${y(p)}" vector-effect="non-scaling-stroke"/>`).join("")}</svg>
        <i class="ops-direction" aria-hidden="true">${icon("ArrowRight", 14)}</i>
        <span style="left:${x(station)}%;top:${y(station)}%">${esc(station.name)}</span>
        ${peers.map((p, i) => `<button type="button" data-pin="${i}" aria-controls="ops-routes" style="left:${x(p)}%;top:${y(p)}%">${esc(p.name)}</button>`).join("")}
      </div>` +
      row(
        `<b role="status"></b>`,
        `<button type="button" data-reverse aria-controls="ops-routes">${icon("ArrowUpDown", 14)}反向</button>`,
      )
    );
  }
  function bindRoutes(root) {
    const select = root.querySelector("#ops-peer") || {};
    const lines = root.querySelectorAll(".ops-map line");
    const pins = root.querySelectorAll("[data-pin]");
    const legs = root.querySelectorAll("[data-leg]");
    if (!pins.length && !legs.length) return;
    const open = root.querySelector("[data-open-map]");
    if (open) open.onclick = event => {
      event.preventDefault();
      event.stopPropagation();
      const peer = peers[select.selectedIndex];
      emit("open",{id:peer.id ?? peer.name, inbound, target:"ops-map"});
    };
    select.selectedIndex = Math.max(0, peers.findIndex(p=>(p.id ?? p.name)===props.selected));
    let inbound = props.inbound === true;
    function update(initial = false) {
      const peer = peers[select.selectedIndex];
      const names = [station.name, peer.name];
      if (!initial) emit("select",{id:peer.id ?? peer.name, inbound});
      pins.forEach((pin, i) => {
        const active = select.selectedIndex === i;
        pin.setAttribute("aria-pressed", String(active));
        lines[i].classList.toggle("ops-selected", active);
      });
      legs.forEach((button, i) => {
        const kg = total(peer.kg[i]);
        button.setAttribute("aria-pressed", String(i === Number(inbound)));
        button.querySelector("b").textContent = names[i] + " → " + names[1 - i];
        button.querySelector("span").textContent = peer.kg[i].length + " 单";
        button.querySelector(".ops-kg span").textContent = kg.toLocaleString("zh-CN") + " kg";
        button.querySelector("i").style.setProperty("--fill", (100 * kg) / max + "%");
      });
      if (legs.length) root.querySelector(".ops-road span").textContent = mass(peer.km) ? peer.km + " km" : "—";
      if (!pins.length) return;
      const label = root.querySelector("#ops-map [role=status]");
      label.textContent = (inbound ? names.reverse() : names).join(" → ") +
        (peer.kg?.[Number(inbound)] ? " · "+peer.kg[Number(inbound)].length+" 单" : "");
      label.closest("article").classList.toggle("ops-back", inbound);
      const arrow = root.querySelector(".ops-direction");
      arrow.style.left = (x(station) + x(peer)) / 2 + "%";
      arrow.style.top = (y(station) + y(peer)) / 2 + "%";
      const angle = Math.atan2(
        (y(peer) - y(station)) * arrow.parentNode.clientHeight,
        (x(peer) - x(station)) * arrow.parentNode.clientWidth,
      );
      arrow.style.transform =
        "translate(-50%, -50%) rotate(" + (angle + (inbound ? Math.PI : 0)) + "rad)";
      orbitCue(label);
    }
    select.onchange = () => update();
    legs.forEach(
      (el, i) =>
        (el.onclick = () => {
          inbound = !!i;
          update();
        }),
    );
    pins.forEach(
      (el, i) =>
        (el.onclick = () => {
          select.selectedIndex = i;
          update();
        }),
    );
    const reverse = root.querySelector("[data-reverse]");
    if (reverse) reverse.onclick = () => {
      inbound = !inbound;
      update();
    };
    update(true);
  }

  // Compare the largest indivisible shipment with individual free vehicles, never the fleet total.
  const slots = data ? Array.isArray(data.slots) ? data.slots : [] : [[1200, 1100], [1400, 3350], [1250], [3200, 2100, 1100], [6100], [960, 1700]];
  const fleet = data ? Array.isArray(data.fleet) ? data.fleet : [] : [
    { plate: "浙 A·7K268", limit: 2500, free: true },
    { plate: "浙 A·6B717", limit: 5000, free: true },
    { plate: "浙 A·3D621", limit: 9000, free: false },
  ];
  const hour = (index) => ((Number.isInteger(data?.startHour) ? data.startHour : 15) + index) % 24 + ":00";
  const hasSlots = slots.length && slots.every(measures);
  function volume() {
    if (!hasSlots) return empty("暂无时段货量");
    const peak = Math.max(...slots.map(total)) || 1;
    return (
      row(`<b>${data?esc(data.label||"分时货量"):"拱墅分拨中心"}</b>`, "<small>要求送达时段</small>") +
      `<div class="ops-total"><strong></strong><small></small></div>
      <div class="ops-bars" role="group" aria-label="按时段查看最大单票重量和可用车辆">${slots.map((orders, i) => `<button type="button" aria-label="${hour(i)} 至 ${hour(i + 1)}，${total(orders)} kg" aria-controls="ops-capacity" style="--height:${(100 * total(orders)) / peak}%"><span><i></i></span>${hour(i)}</button>`).join("")}</div>`
    );
  }
  function capacity() {
    if (!hasSlots || !fleet.length || !fleet.every(v=>v?.plate && mass(v.limit))) return empty("暂无可核对的运力数据");
    return (
      row(`<small>${data?esc(data.label||"当前时段"):"拱墅"} · 最大单票</small>`, "<b></b>") +
      `<div class="ops-choices">${fleet.map((v) => `<button type="button" data-action-row><span>${truck}${esc(v.plate)}</span><small>${tonnes(v.limit)}</small><b></b></button>`).join("")}</div>
      <small role="status"></small>`
    );
  }
  function bindCapacity(root) {
    const bars = root.querySelectorAll(".ops-bars button");
    const rows = root.querySelectorAll("#ops-capacity [data-action-row]");
    const status = root.querySelector("#ops-capacity [role=status]");
    if (!bars.length && !rows.length) return;
    let slot = Number.isInteger(props.slot) && slots[props.slot] ? props.slot : data ? 0 : 3;
    function show(i) {
      slot = i;
      const weight = Math.max(0,...slots[i]);
      bars.forEach((el, j) => el.setAttribute("aria-pressed", String(j === i)));
      if (bars.length) {
        root.querySelector(".ops-total strong").textContent = tonnes(total(slots[i]));
        root.querySelector(".ops-total small").textContent =
          hour(i) + "–" + hour(i + 1) + " · " + slots[i].length + " 单";
      }
      if (!rows.length) return;
      root.querySelector("#ops-capacity .lib-between b").textContent =
        hour(i) + " · " + weight.toLocaleString("zh-CN") + " kg";
      let count = 0;
      rows.forEach((el, j) => {
        const v = fleet[j];
        el.disabled = !v.free || v.limit < weight || !slots[i].length;
        if (!el.disabled) count++;
        el.setAttribute("aria-pressed", "false");
        el.querySelector("b").textContent = !v.free ? "在途" : !slots[i].length ? "无货物" : el.disabled ? "核载不足" : "预选";
      });
      status.textContent = !slots[i].length ? "本时段暂无货物" : count ? `${count} 辆可选 · ${data?"尚未派车":"仅模拟配载"}` : "当前无匹配车辆，需调入运力";
    }
    bars.forEach(
      (el, i) =>
        (el.onclick = () => {
          show(i);
          orbitCue(root.querySelector(".ops-total"));
          emit("select",{slot});
        }),
    );
    rows.forEach(
      (el, i) =>
        (el.onclick = () => {
          const clear = el.getAttribute("aria-pressed") === "true";
          show(slot);
          if (!clear) {
            el.setAttribute("aria-pressed", "true");
            el.querySelector("b").textContent = "取消";
            status.textContent = "已预选 " + fleet[i].plate + " · 尚未派车";
          }
          orbitCue(status);
          emit("select",{slot,id:clear ? null : fleet[i].id ?? fleet[i].plate});
        }),
    );
    show(slot);
    if (!bars.length) return;
    orbitChartIntro.number("ops-volume", root.querySelector(".ops-total strong"));
    orbitChartIntro("ops-hours", root.querySelector(".ops-bars"), "rise", "i");
  }

  const now = data ? data.now : 14 * 60 + 30;
  const time = n => Math.floor(n/60)+":"+String(n%60).padStart(2,"0");
  const windows = ["已逾期", "30 分钟内", "30 分钟后"];
  const tickets = data ? Number.isFinite(now) && Array.isArray(data.tickets) ? data.tickets.filter(t=>t?.id!=null && Number.isFinite(t.due)) : [] : [
    ["XC06181011", 14 * 60 + 16, "车辆故障", "钱塘 → 滨江", "安排接驳车辆"],
    ["XC06181038", 14 * 60 + 45, "线路拥堵", "西湖 → 钱塘", "复核收货时间"],
    ["XC06181012", 14 * 60 + 57, "定位中断", "拱墅 → 滨江", "联系司机确认位置"],
    ["XC06181017", 15 * 60 + 25, "装货延迟", "滨江 → 西湖", "核对月台排队情况"],
  ].map(([id, due, title, path, next]) => ({ id, due, title, path, next }));
  const groups = windows.map((_, i) =>
    tickets.filter((t) => (t.due < now ? 0 : t.due <= now + 30 ? 1 : 2) === i),
  );
  function deadlines() {
    if (!tickets.length) return empty("暂无异常记录");
    return (
      row(`<small>${time(now)} · 未接手异常</small>`, "<b role='status'></b>") +
      `<div class="ops-choices">${windows.map((label, i) => `<button type="button" data-action-row aria-controls="ops-exceptions"><span>${label}</span><span class="dsx-meter" aria-hidden="true">${"<i></i>".repeat(Math.max(...groups.map((g) => g.length)))}</span><b></b>${icon("ChevronRight", 15)}</button>`).join("")}</div>`
    );
  }
  function exceptions() {
    if (!tickets.length) return empty("暂无异常记录");
    return (
      row(
        `<small></small>`,
        `<button type="button" data-next>下一单 ${icon("ArrowRight", 14)}</button>`,
      ) +
      `<div class="ops-ticket"><small></small><b></b><span></span></div>
       <button type="button" class="primary" data-claim aria-controls="ops-deadlines"></button>`
    );
  }
  function bindTickets(root) {
    if (!tickets.length) return;
    const claimed = new Set(tickets.filter(t=>t.claimed).map(t=>t.id));
    const rows = root.querySelectorAll("#ops-deadlines [data-action-row]");
    const panel = root.querySelector("#ops-exceptions");
    const next = panel?.querySelector("[data-next]"),
      claim = panel?.querySelector("[data-claim]");
    if (!panel && !rows.length) return;
    const selectedGroup=groups.findIndex(list=>list.some(t=>t.id===props.selected));
    let group = selectedGroup>=0 ? selectedGroup : data ? groups.findIndex(list=>list.length) : 1,
      index = Math.max(0,groups[group].findIndex(t=>t.id===props.selected));
    function paint() {
      const list = groups[group],
        t = list[index],
        owned = claimed.has(t.id);
      if (rows.length) root.querySelector("#ops-deadlines [role=status]").textContent =
        tickets.length - claimed.size + " 单";
      rows.forEach((row, i) => {
        const pending = groups[i].filter((o) => !claimed.has(o.id)).length;
        row.disabled = !groups[i].length;
        row.setAttribute("aria-pressed", String(group === i));
        row.querySelector("b").textContent = pending + " 单";
        row.querySelectorAll("i").forEach((el, n) => el.toggleAttribute("data-free", n < pending));
      });
      if (!panel) return;
      panel.querySelector(".lib-between small").textContent =
        windows[group] + " · 第 " + (index + 1) + " 单，共 " + list.length + " 单";
      next.disabled = list.length === 1;
      const time = Math.floor(t.due / 60) + ":" + String(t.due % 60).padStart(2, "0");
      panel.querySelector(".ops-ticket small").textContent = t.id + " · " + time + " 前送达";
      panel.querySelector(".ops-ticket b").textContent = t.title + " · " + t.path;
      panel.querySelector(".ops-ticket span").textContent =
        (owned ? "已接手" : "待接手") + " · " + t.next;
      claim.textContent = owned ? "撤销接手" : "接手处理";
      claim.disabled=!!props.readOnly;
      claim.classList.toggle("primary", !owned);
      panel.classList.toggle("ops-owned", owned);
    }
    rows.forEach(
      (el, i) =>
        (el.onclick = () => {
          group = i;
          index = 0;
          paint();
          if (panel) orbitCue(panel.querySelector(".ops-ticket"));
          emit("select",{group,id:groups[group][index].id});
        }),
    );
    if (next) next.onclick = () => {
      index = (index + 1) % groups[group].length;
      paint();
      orbitCue(panel.querySelector(".ops-ticket"));
      emit("select",{group,id:groups[group][index].id});
    };
    if (claim) claim.onclick = () => {
      const id = groups[group][index].id;
      if (data) return emit("request",{id,action:claimed.has(id)?"release":"claim"});
      if (claimed.has(id)) claimed.delete(id);
      else claimed.add(id);
      paint();
      if (rows.length) orbitCue(root.querySelector("#ops-deadlines [role=status]"));
    };
    paint();
  }

  return {
    items: [
      item(
        "routes",
        "双向线路卡",
        "往返 运输线路 双向卡片 重量 去程 回程 配载",
        "ArrowUpDown",
        routes,
      ),
      item("map", "线路地图", "仓网 运输线路 位置 经纬度 站点 流向 地图联动", "MapPin", map),
      item(
        "volume",
        "分时货量",
        "分时段 到货 仓网 站点 吞吐 送达 货量柱状图",
        "ChartColumn",
        volume,
      ),
      item(
        "capacity",
        "可用运力",
        "空闲运力 核载 重量 站点 驻站 车辆匹配 派车",
        "Package",
        capacity,
      ),
      item(
        "deadlines",
        "时限分组",
        "送达时限 逾期 任务 队列 风险 截止时间",
        "CalendarClock",
        deadlines,
      ),
      item(
        "exceptions",
        "异常处置",
        "异常 处理 接手 撤销 工单 运单 反馈",
        "CircleAlert",
        exceptions,
      ),
    ],
    bind(root) {
      bindRoutes(root);
      bindCapacity(root);
      bindTickets(root);
      // Make each relationship discoverable before interaction and reachable on narrow screens.
      for (const [source, target, label] of [
        ["routes", "map", "查看地图"],
        ["volume", "capacity", "匹配运力"],
        ["deadlines", "exceptions", "查看异常"],
      ]) {
        const heading = root.querySelector("#ops-" + source + " h3");
        const destination = root.querySelector("#ops-" + target);
        if (!heading || (!destination && typeof originalEmit!=="function")) continue;
        const bar = document.createElement("div");
        bar.className = "lib-between ops-heading";
        heading.replaceWith(bar);
        bar.append(heading);
        const jump = document.createElement("button");
        jump.type = "button";
        if (destination) jump.setAttribute("aria-controls", destination.id);
        jump.innerHTML = label + icon("ArrowRight", 14);
        jump.onclick = () => {
          if (!destination) return emit("open",{target:"ops-"+target});
          destination.focus({ preventScroll: true });
          destination.scrollIntoView({ block: "nearest" });
        };
        bar.append(jump);
      }
      return () => root.querySelectorAll("button, a, select").forEach(el => { el.onclick = el.onchange = null; });
    },
  };
})();
  return orbitOperationsKit;
}

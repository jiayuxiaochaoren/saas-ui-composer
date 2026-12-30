// Workflow surfaces coordinate the same native controls as embedBusiness.
// All examples are opt-in. A missing service or grant always means browse only.
import {palettes} from "./original/shared.mjs";

const flows = {
  "ui-document": ["编辑单据", documentEditor],
  "ui-master-detail": ["核对记录", masterDetail],
  "ui-work-queue": ["待办队列", workQueue],
  "ui-allocation": ["分配数量", allocation],
  "ui-trace": ["关联追溯", trace]
};
export const workflowIds = Object.freeze(Object.keys(flows));
const instances = new WeakMap();
let workflowSerial=0;
const nativeCheck = Symbol.for("orbit.native.integrity");
const originalCheck = Symbol.for("orbit.original.integrity");
const visible = row => row.visible !== false && row.authorized !== false;
const editable = row => visible(row) && !row.readOnly && !row.disabled;
const labelOf = row => row.title ?? row.name ?? row.id;
const statusOf = status => typeof status === "string" ? {label:status} : status;
const find = (rows,id) => rows.find(row => String(row.id) === String(id));
const copyRows = rows => rows.map(row => ({...row}));
const stamp = value => JSON.stringify(value);

function keyed(rows, key="id") {
  const keys = new Set();
  for (const row of rows) {
    const value = row[key];
    if (!(typeof value === "string" && value.trim() || Number.isFinite(value)) || keys.has(String(value)))
      throw TypeError("需要唯一且稳定的 "+key);
    keys.add(String(value));
  }
  return rows;
}
// Bind only caller-provided business keys. Sorting or filtering must never
// manufacture a different identity or bring an invisible row back into scope.
function bindRows(id,props) {
  const adapter=props.adapter??{};
  return keyed((props.rows??[]).filter(visible).map(row=>{
    if (!props.adapter) return row;
    const mapped={...row,id:adapter.key?adapter.key(row):row.id};
    if (id==="ui-allocation" && adapter.dimensions)
      mapped.dimensions=adapter.dimensions(row);
    return mapped;
  }));
}
function canOpen(ctx,target,row) {
  const allow=ctx.props.adapter?.canOpen;
  return visible(target) && !target.disabled && (!allow || allow(target.value,row,target)===true);
}
function add(parent, tag, cls, text) {
  const node = parent.ownerDocument.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  parent.append(node);
  return node;
}
function area(parent, key, cls="wf-stack") {
  const el = add(parent,"div",cls);
  el.setAttribute("data-wf-"+key,"");
  return el;
}
function button(parent, label, onClick, cls="") {
  const b = add(parent,"button","wf-btn "+cls,label);
  b.type = "button";
  b.onclick = onClick;
  return b;
}
function empty(parent, text) {
  const el = area(parent,"empty","wf-empty");
  el.textContent = text || "暂无记录";
}
// Image markup comes only from a trusted renderer. String data such as a
// supplier name or a description is always sent to textContent/esc.
function itemOf(row) {
  return row.item && visible(row.item) ? row.item : null;
}
function imageOf(row) {
  const item=itemOf(row);
  return typeof item?.pictureHTML==="function" ? item.pictureHTML() : "";
}
function thumbnail(parent,row) {
  const html=imageOf(row);
  if (html) add(parent,"span","wf-photo").innerHTML=html;
}
function paging(parent,page,size,count,select) {
  if (count<=size) return;
  const nav=area(parent,"pages","wf-bar wf-pages");
  const pages=Math.ceil(count/size);
  const go=target=>()=>{
    const root=parent.getRootNode();
    select(target);
    root.querySelector('[aria-current="true"]')?.focus();
  };
  button(nav,"上一页",go(page-1)).disabled=page===0;
  add(nav,"span","wf-muted",(page+1)+" / "+pages);
  button(nav,"下一页",go(page+1)).disabled=page+1>=pages;
}
const styles = `
:host {display:block;min-width:0;container:workflow / inline-size}
[data-workflow] {--wf-space:18px;--wf-active:var(--selected-surface,color-mix(in srgb,var(--primary) 9%,var(--surface)));
  --wf-over:color-mix(in srgb,var(--primary) 4%,var(--surface));display:grid;gap:var(--wf-space);min-width:0;grid-template-columns:minmax(0,1fr);
  color:var(--ink);background:var(--surface);font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
  font-variant-numeric:tabular-nums;overflow-wrap:anywhere;color-scheme:light}
[data-workflow][data-mode=dark] {color-scheme:dark}
[data-workflow][data-density=compact] {--wf-space:12px}
[data-workflow][data-placement=standalone] {padding:var(--wf-space);border:1px solid var(--line);border-radius:14px}
.wf-title,.wf-subtitle {margin:0;line-height:1.4;font-weight:650}
.wf-title {font-size:18px}.wf-subtitle {font-size:15px}
.wf-stack,.wf-split,.wf-grid {display:grid;align-content:start;gap:var(--wf-space);min-width:0;grid-template-columns:minmax(0,1fr)}
.wf-split {grid-template-columns:minmax(0,1.6fr) minmax(248px,1fr);align-items:start}
.wf-split.wf-queue {grid-template-columns:clamp(232px,30%,352px) minmax(0,1fr)}
[data-workflow="ui-work-queue"] > * {max-width:1320px;width:100%;margin-inline:auto;box-sizing:border-box}
[data-workflow][data-queue-width=host] > * {max-width:none}
[data-queue-width=host] .wf-list {padding-inline:0}
[data-queue-width=host] .wf-list .wf-choice:focus-visible {outline-offset:-3px}
@container workflow (width > 1050px) {
  [data-queue-width=host] .wf-split.wf-queue {grid-template-columns:clamp(304px,28%,410px) minmax(0,1fr);gap:24px}
}
.wf-grid {grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr));align-items:start;gap:12px}
.wf-grid[data-wf-header] {grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 20px}
.wf-grid [data-orbit-native="ui-select"] select {width:100%}
.wf-grid .wf-control > span {font-size:13px}
#wf-content .wf-grid .oe-editor.oe-choice:has(.oe-value :is(img,small)) {--oe-height:52px}
.wf-bar,.wf-buttons,.wf-task {display:flex;align-items:center;gap:8px;min-width:0;flex-wrap:wrap}
.wf-bar {justify-content:space-between}
.wf-bar[hidden],.wf-btn[hidden] {display:none}
.wf-bar output {white-space:pre-line;max-width:100%}
.wf-task {flex-wrap:nowrap}
.wf-block {padding-top:var(--wf-space);border-top:1px solid var(--line)}
.wf-muted,.wf-empty {color:var(--muted)}
.wf-empty {padding:24px 8px;text-align:center}
.wf-inset,.wf-message:not(:empty) {border-radius:10px;padding:12px;background:var(--subtle);min-width:0}
.wf-message:empty {display:none}
.wf-message[data-error=true] {color:var(--danger-ink);border-inline-start:3px solid currentColor}
.wf-btn,.wf-search {font:inherit;color:var(--ink);background:var(--control);border:1px solid var(--line);border-radius:8px;
  min-width:0;max-width:100%;min-height:36px;padding:7px 13px;box-sizing:border-box;overflow-wrap:anywhere}
.wf-btn,.wf-check {cursor:pointer}
.wf-btn:hover:enabled {background:var(--wf-over)}
.wf-btn.wf-main {background:var(--primary);border-color:var(--primary);color:var(--on-primary)}
.wf-btn.wf-main:hover:enabled {background:color-mix(in srgb,var(--primary) 86%,var(--ink))}
.wf-btn:disabled {cursor:default;color:var(--muted);background:var(--soft);border-color:var(--line)}
.wf-btn.wf-choice {display:flex;text-align:start;align-items:center;flex:1;gap:12px;padding:12px;
  border-radius:10px;border-color:transparent;background:var(--surface)}
.wf-choice .wf-identity {display:grid;gap:4px;min-width:0;flex:1}
.wf-identity small {font-size:12px;line-height:1.45;color:var(--muted)}
.wf-photo {display:inline-flex;align-items:center;justify-content:center;flex:none;border-radius:8px;overflow:hidden}
.wf-photo > img,.wf-panel .order-item > img {display:block;object-fit:cover;width:48px;height:54px;border-radius:8px}
.wf-panel .order-item > img {width:66px;height:74px}
.wf-btn.wf-choice:hover:enabled {background:var(--wf-over);border-color:var(--line)}
.wf-btn.wf-choice[aria-current=true] {background:var(--wf-active);border-color:color-mix(in srgb,var(--primary) 48%,var(--surface))}
.wf-choice[aria-current=true] b {color:color-mix(in srgb,var(--primary) 83%,var(--ink))}
.wf-choice[aria-current=true]::after {content:"";flex:none;inline-size:6px;block-size:11px;margin-inline:4px;
  border:solid var(--primary);border-width:0 2px 2px 0;transform:rotate(45deg)}
.wf-choice[aria-current=true]:hover:enabled {border-color:var(--primary)}
.wf-check {accent-color:var(--primary);width:19px;height:19px;flex:none}
:is(.wf-btn,.wf-search,.wf-check):focus-visible {outline:2px solid var(--primary);outline-offset:2px}
.wf-list {min-width:0;max-height:65vh;overflow:auto;padding:4px;gap:10px}
.wf-list .wf-subtitle {padding-inline:8px}
.wf-pages {font-size:13px;padding:4px}
.wf-pages .wf-btn {padding:6px 10px}
.wf-panel {min-width:0;padding:var(--wf-space);border:1px solid var(--line);border-radius:12px}
.wf-panel .orbit-detail .headline h2 {display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;color:var(--ink)}
.wf-panel .order-item {margin:0}
.wf-panel .orbit-detail dl {display:grid;gap:16px 22px;grid-template-columns:repeat(auto-fit,minmax(min(140px,100%),1fr));
  margin:0;padding:0;border:0}
.wf-panel .orbit-detail dl > div {display:grid;align-content:start;gap:4px;padding:0;min-width:0}
.wf-panel .orbit-detail dt,.wf-panel .orbit-matrix span {color:var(--muted);font-size:12px}
.wf-panel .orbit-detail dd {margin:0;color:var(--ink);font-size:14px;font-weight:550}
.wf-panel .orbit-cells {padding:12px;background:var(--soft);border:1px solid var(--line);border-radius:10px}
.wf-panel .orbit-cells > div {text-align:center}
.wf-panel .orbit-cells strong {font-size:17px}
/* A four-part size breakdown should not leave one orphan under three. */
#wf-content .orbit-detail .orbit-matrix .orbit-cells:has(> div:nth-child(4):last-child):not(:has([data-shortage])) {
  grid-template-columns:repeat(4,minmax(0,1fr))
}
@container surface (max-width:300px) {
  #wf-content .orbit-detail .orbit-matrix .orbit-cells:has(> div:nth-child(4):last-child):not(:has([data-shortage])) {
    grid-template-columns:repeat(2,minmax(0,1fr))
  }
}
.wf-footer {display:flex;gap:12px;align-items:center;justify-content:flex-end;flex-wrap:wrap}
.wf-footer:empty {display:none}
.wf-links {min-width:0;flex:1 1 120px}
.wf-footer > .wf-control {flex:2 1 202px;--business-action-align:flex-end}
.wf-check-row + .wf-links {--business-action-align:flex-end}
.wf-footer .wf-links [data-navigation] {font-size:13px;font-weight:500}
.wf-panel .orbit-detail .headline {border:0;padding:0}
.wf-grid .wf-wide {grid-column:1/-1}
.wf-back {display:none;justify-self:start}
.wf-lines .wf-block:first-child {border-top:0;padding-top:0}
.wf-check-row {display:flex;align-items:center;gap:12px;min-width:0}
.wf-search {width:min(100%,350px)}
.wf-split [data-id]:has([aria-current=true]) {background:var(--wf-active)}
.wf-split [aria-current=true] .orbit-entity {font-weight:600}
.wf-control {min-width:0;display:grid;gap:6px;grid-template-columns:minmax(0,1fr)}
@container workflow (max-width:720px) {
  .wf-split,.wf-split.wf-queue {grid-template-columns:minmax(0,1fr)}
  .wf-back {display:inline-flex}
  .wf-list {max-height:35vh}
  [data-workflow] {--wf-space:12px}
}
@container workflow (max-width:420px) {
  .wf-search {width:100%}.wf-panel {padding:10px}
  .wf-grid,.wf-grid[data-wf-header] {grid-template-columns:minmax(0,1fr);gap:12px}
  .wf-panel .orbit-detail dl {grid-template-columns:repeat(auto-fit,minmax(min(111px,100%),1fr));gap:12px}
  .wf-panel .orbit-cells {padding:8px}
  .wf-footer {gap:6px}
}
`;

export function createWorkflows({embedBusiness,bindBusinessForm}) {
  return function mountWorkflow(id,host,initial={}) {
    if (!workflowIds.includes(id)) throw RangeError("未知流程 "+id);
    if (host?.nodeType !== 1) throw TypeError("流程需要一个专用挂载元素");
    instances.get(host)?.destroy();
    const element = host.ownerDocument.createElement("div");
    element.dataset.orbitItem = id;
    element.dataset.orbitWorkflow = id;
    const root = element.attachShadow({mode:"open"});
    host.replaceChildren(element);
    const style = add(root,"style","",styles);
    const sheet = style.sheet;
    const rules = () => Array.from(sheet.cssRules,r=>r.cssText).join("\n");
    const originalRules = rules();
    const props = {...initial}, children = [], cleanup = [];
    const localInstance="workflow-"+(++workflowSerial);
    let generation=0;
    const owner=()=>globalThis.OrbitReuse197?.identity?.(element)??localInstance;
    let disposed=false, panel, body, notice, current, controller, busy=false, anchors;
    const instance = {element,root,update,destroy,
      getOwner:()=>({instance:owner(),generation}),
      getState:()=>({...current?.state(),busy}),
      focusSelected(){
        if (disposed || busy || props.disabled) return false;
        const target=body.querySelector('[aria-current="true"]:enabled');
        target?.focus({preventScroll:true});
        target?.scrollIntoView({block:"nearest"});
        return !!target && root.activeElement===target;
      }
    };
    instances.set(host,instance);
    Object.defineProperty(element,originalCheck,{value:(checked=new WeakMap())=>{
      if (disposed || element.dataset.orbitItem!==id || style.sheet!==sheet || sheet.disabled ||
          root.styleSheets.length!==1 || (root.adoptedStyleSheets?.length??0)!==(children.length?1:0) ||
          root.firstElementChild!==style || panel.parentNode!==root ||
          panel.dataset.workflow!==id || body.parentNode!==panel || !anchors?.every(el=>body.contains(el))) return false;
      if (!checked.has(sheet)) checked.set(sheet,rules());
      return checked.get(sheet)===originalRules && children.every(child=>
        body.contains(child.element) && child.element[nativeCheck]?.(checked) === true);
    }});
    function clear() {
      for (const dispose of cleanup.splice(0)) dispose();
      for (const child of children.splice(0)) child.destroy();
    }
    function destroy() {
      if (disposed) return;
      disposed=true;
      controller?.abort();
      clear();
      element.remove();
      if (instances.get(host)===instance) instances.delete(host);
    }
    function update(patch={}) {
      if (disposed) return;
      if ((id==="ui-master-detail"||id==="ui-work-queue"||id==="ui-trace"&&props.sourceId!=null) && current) {
        const previous=current.state();
        props.selectedId=Object.hasOwn(patch,"sourceId") ? patch.sourceId : previous.selectedId;
        if (id==="ui-master-detail") {
          props.query=previous.query;
          props.sort=previous.sort;
        }
      }
      controller?.abort();
      clear();
      busy=false;
      controller=new AbortController();
      const {signal}=controller;
      Object.assign(props,patch);
      const {region,mode,theme,tokens,density,placement="standalone",disabled}=props;
      if (region) element.dataset.region=region;
      else delete element.dataset.region;
      panel?.remove();
      panel=add(root,"section");
      const inherited=host.ownerDocument.defaultView.getComputedStyle(host);
      const dark=(mode||host.closest("[data-mode]")?.dataset.mode)==="dark";
      const preset=Object.hasOwn(palettes,theme) ? palettes[theme] : palettes[dark?"glass":"ink"];
      Object.assign(panel.dataset,{workflow:id,mode:preset.mode,density:density||"normal",placement});
      if(id==="ui-work-queue" && props.queueWidth==="host")panel.dataset.queueWidth="host";
      for (const [k,v] of Object.entries(preset.tokens))
        if (theme||mode||!inherited.getPropertyValue("--"+k).trim()) panel.style.setProperty("--"+k,v);
      for (const [k,v] of Object.entries(tokens||{}))
        if (/^[a-z][a-z0-9-]*$/.test(k)) panel.style.setProperty("--"+k,v);
      const checkOnly=id==="ui-allocation" && props.checkOnly===true;
      const write=!checkOnly && props.authorized===true && !disabled && !props.readOnly && typeof props.onSubmit==="function";
      const label=props.label || (id==="ui-allocation"&&!write?"核对数量":flows[id][0]);
      panel.setAttribute("aria-label",label);
      const title=add(panel,"div","wf-bar");
      add(title,"h2","wf-title",label);
      if (!write && ["ui-document","ui-allocation","ui-work-queue"].includes(id))
        add(title,"span","wf-muted","只读");
      if (props.adapter?.hideTitle && (write||id==="ui-master-detail"||id==="ui-trace")) title.remove();
      body=area(panel,"content");
      body.id="wf-content";
      body.inert=!!disabled;
      notice=add(panel,"div","wf-message");
      notice.setAttribute("role","status");
      function message(text="",error=false) {
        notice.dataset.error=String(error);
        notice.textContent=text;
      }
      function emit(type,detail) {
        if (!signal.aborted) props.onEvent?.(type,detail);
      }
      function embed(parent,part,key,options) {
        const slot=add(parent,"div","wf-control");
        const child=embedBusiness(part,slot,{theme,mode,tokens:{
          ...(tokens?.primary?{accent:tokens.primary}:{}),...(tokens?.["on-primary"]?{"on-accent":tokens["on-primary"]}:{}),...tokens
        },density,placement:"inline",...options,
          region:props.regions?.[key] || (region||id)+"."+key});
        children.push(child);
        return child;
      }
      function paint() {
        if (signal.aborted) return;
        generation++;
        // A synchronous reflow while embedded controls unmount must not collapse the page scroll range.
        const reserve=body.offsetHeight;
        if(reserve) body.style.minHeight=reserve+"px";
        try {
          // WebKit can combine the reserve and release into one style update.
          // Commit both layouts before restoring focus, without moving the viewport.
          if(reserve) void body.offsetHeight;
          clear();
          body.replaceChildren();
          current.render();
          if(reserve) void body.offsetHeight;
        } finally {
          if(reserve) body.style.removeProperty("min-height");
        }
        anchors=[...body.querySelectorAll("[data-wf-list],[data-wf-lines],[data-wf-detail],[data-wf-line],[data-wf-history],form,[data-wf-empty]")];
      }
      async function submit(payload,accept,context={}) {
        if (!write || signal.aborted || busy) return false;
        const trigger=root.activeElement;
        const origin=Object.freeze({...instance.getOwner(),action:payload.action??props.action,
          ids:Object.freeze(Array.isArray(payload.ids)?[...payload.ids]:[payload.id??props.objectId].filter(v=>v!=null))});
        busy=true;
        body.inert=true;
        panel.setAttribute("aria-busy","true");
        message("正在提交…");
        let receipt;
        try {
          receipt=await props.onSubmit(payload,{...context,signal,origin});
          if (signal.aborted || !host.contains(element)) return false;
          if (receipt===false) {message();return false;}
          if (receipt?.ok!==true) throw Error(receipt?.message||"尚未收到成功回执，请核对处理结果");
          if (receipt.origin && typeof receipt.origin==="object" &&
              (receipt.origin.instance!==origin.instance || receipt.origin.generation!==origin.generation ||
              receipt.origin.action!=null && receipt.origin.action!==origin.action ||
              receipt.origin.ids!=null && stamp(receipt.origin.ids)!==stamp(origin.ids)))
            throw Error("回执与发起窗口不符，请核对处理结果");
          accept(receipt);
          message(receipt.message||"已提交");
        } catch (error) {
          if (!signal.aborted) {
            message(error.message||"提交失败，请重试",true);
            props.onError?.(error);
          }
          return false;
        } finally {
          if (!signal.aborted) {
            busy=false;
            body.inert=false;
            panel.removeAttribute("aria-busy");
            if (trigger?.isConnected) trigger.focus({preventScroll:true});
            else body.querySelector('[aria-current=true],button:enabled')?.focus({preventScroll:true});
          }
        }
        emit("success",receipt);
        return true;
      }
      const rows=bindRows(id,props);
      if (!generation && !Object.hasOwn(props,"sourceId") && ["ui-trace","ui-master-detail"].includes(id)) {
        const entry=globalThis.OrbitPage?.context?.(host.closest(".o-shell"));
        const regionKey=host.closest("[data-o-region]")?.dataset.oRegion;
        const object=host.closest("[data-o-object]")?.dataset.oObject;
        if (entry?.sourceId!=null && entry.region && entry.region===regionKey &&
            object && object===String(entry.objectId) && find(rows,entry.sourceId)) props.sourceId=entry.sourceId;
      }
      if (props.sourceId!=null && props.selectedId==null) props.selectedId=props.sourceId;
      current=flows[id][1]({props,body,rows,write,embed,paint,emit,message,submit,bindBusinessForm,
        dispose:fn=>cleanup.push(fn),active:()=>!signal.aborted&&!busy&&!disabled});
      paint();
    }
    try { update(); } catch (error) { destroy(); throw error; }
    return instance;
  };
}

// Explicit opt-in examples. These callbacks never run for a plain mount.
export function workflowExample(id) {
  const write={authorized:true,onSubmit:async()=>({ok:true,message:"演示数据已提交"})};
  const rows=[
    {id:"R-17",title:"R-17 · 防护手套",qty:12,status:{stage:1,label:"待复核"},fields:[["申请人","周林"],["申请数量","12 双"]]},
    {id:"R-18",title:"R-18 · 防护镜",qty:6,status:{stage:0,label:"需核对"},fields:[["申请人","许辰"],["申请数量","6 副"]]}
  ];
  switch (id) {
    case "ui-document": return {...write,label:"领用申请",submitLabel:"提交申请",
      fields:[{name:"site",label:"领用点",choices:["东区","西区"],required:true},
        {name:"owner",label:"申请人",required:true}],
      header:{site:"东区",owner:"周林"},
      columns:[{name:"item",label:"物品",required:true,choices:({header})=>header.site==="东区"?["防护手套","防护镜"]:["安全帽"]},
        {name:"qty",type:"quantity",label:"数量",min:1,required:true}],
      rows:[{id:"L-3",item:"防护手套",qty:12}],
      summary:({rows})=>"申请数量合计 "+rows.reduce((n,row)=>n+(row.qty||0),0),
      validate:({rows})=>new Set(rows.map(r=>r.item)).size!==rows.length?"请合并相同物品":""};
    case "ui-master-detail": return {label:"核对申请",rows,columns:[
      {key:"title",label:"申请",sortable:true},{key:"qty",label:"数量",sortable:true},{key:"status",label:"进度",kind:"status"}]};
    case "ui-work-queue": return {...write,label:"复核领用申请",rows,
      actions:[{action:"confirm",label:"确认领用",authorized:true,batch:true,primary:true},
        {action:"return",label:"退回",authorized:true}]};
    case "ui-allocation": return {...write,label:"按规格拣配",submitLabel:"提交实发数量",allowPartial:true,
      rows:[{id:"L-3",title:"防护手套",unit:"双",dimensions:[
        {name:"M",label:"中号",requiredQty:8,availableQty:6},
        {name:"L",label:"大号",requiredQty:4,availableQty:9}]}]};
    case "ui-trace": return {label:"追溯领用记录",rows:[
      {...rows[0],related:[{label:"查看出库单 O-5",value:"O-5"}],
        events:[{id:"e-3",time:"09:15",title:"发起申请",description:"周林"}]},
      {id:"O-5",title:"O-5 · 出库单",fields:[["实发","10 双"]],events:[{id:"e-5",time:"10:18",title:"仓库登记"}]}]};
    default: throw RangeError("未知流程 "+id);
  }
}

function links(ctx,parent,row,data,navigate) {
  const related=typeof navigate==="function" ? (data.related||[]).filter(t=>visible(t)&&
    (!ctx.props.adapter?.canOpen || canOpen(ctx,t,row))) : [];
  if (!related.length) return;
  const slot=add(parent,"div","wf-links");
  ctx.embed(slot,"ui-actions","related",{
    readOnly:true,label:data.relatedLabel||"关联记录",
    actions:related.map(link=>({...link,action:"related",readOnly:true})),
    onEvent(type,{value}) {
      const link=related.find(r=>!r.disabled && String(r.value)===value);
      if (ctx.active() && type==="navigate" && link && canOpen(ctx,link,row)) navigate(link.value,row,link);
    }
  });
}
function detail(ctx,parent,row,navigate=ctx.props.onNavigate) {
  const {props,embed}=ctx, data=props.detail?.(row)??row;
  const panel=area(parent,"detail","wf-panel wf-stack");
  if (props.sourceId!=null) {
    panel.dataset.oSelectedId=row.id;
    if (String(row.id)!==String(props.sourceId)) {
      const reason=find(ctx.rows,props.sourceId)?"已切换关联记录":"来源记录已不在当前范围";
      add(panel,"div","wf-muted",reason+"，当前查看 "+labelOf(row)).setAttribute("role","status");
    }
  }
  embed(panel,"ui-detail","detail",{
    value:row.id,title:data.title??labelOf(row),titleStatus:statusOf(data.titleStatus??data.status),
    item:Object.hasOwn(data,"item")?itemOf(data):itemOf(row),
    fields:data.fields,note:data.note??data.description,matrix:data.matrix,
    matrices:data.matrices,history:data.history,historyLabel:data.historyLabel,
    embedded:true,hideClose:true,readOnly:true
  });
  const footer=area(panel,"footer","wf-footer wf-block");
  links(ctx,footer,row,data,navigate);
  return panel;
}

function masterDetail(ctx) {
  const {props,body,rows,paint,embed,emit}=ctx;
  const columns=props.columns?.length ? props.columns : [{label:"记录",key:"id",text:labelOf}];
  const size=props.pageSize===0?Infinity:Number.isInteger(props.pageSize)&&props.pageSize>0?props.pageSize:10;
  const value=(col,row)=>col.text ? col.text(row) : row[col.key];
  let selected=find(rows,props.selectedId)??rows[0], query=props.search===false?"":String(props.query??"");
  let sort=props.sort&&columns.some(c=>c.key===props.sort.key&&c.sortable)?{...props.sort}:null;
  let page=Math.max(0,Math.floor(filtered().indexOf(selected)/size));
  function filtered() {
    const q=query.trim().toLowerCase();
    const list=rows.filter(row=>!q || columns.some(c=>{
      const v=value(c,row);
      return String(v?.label??v??"").toLowerCase().includes(q);
    }));
    if (sort) {
      const c=columns.find(c=>c.key===sort.key);
      list.sort((a,b)=>{
        const x=value(c,a),y=value(c,b);
        const delta=typeof x==="number"&&typeof y==="number" ? x-y :
          String(x?.label??x??"").localeCompare(String(y?.label??y??""),undefined,{numeric:true});
        return sort.direction==="desc" ? -delta : delta;
      });
    }
    return list;
  }
  function render() {
    const top=add(body,"div","wf-bar");
    const search=add(top,"input","wf-search");
    search.type="search";
    search.placeholder=props.searchLabel||"筛选当前记录";
    search.setAttribute("aria-label",search.placeholder);
    search.value=query;
    search.oninput=e=>{
      if (e.isComposing) return;
      query=search.value;
      const caret=search.selectionStart;
      page=0;
      paint();
      const input=body.querySelector(".wf-search");
      input.focus();
      input.setSelectionRange(caret,caret);
    };
    if (props.search===false) search.remove();
    const list=filtered(), entries=Number.isFinite(size)?list.slice(page*size,(page+1)*size):list;
    if (!entries.includes(selected)) selected=entries[0];
    if (props.showCount!==false) add(top,"span","wf-muted","共 "+list.length+" 条");
    else if (!top.childElementCount) top.remove();
    if (!entries.length) return empty(body,query?"没有匹配的记录":props.empty);
    const split=add(body,"div","wf-split");
    const master=area(split,"list");
    const gallery=props.masterView==="gallery";
    // The same filter, selection, page, permissions and return path are used
    // for both representations. Row mutations stay in the current inspector.
    const table=embed(master,"ui-table","table",{
      label:props.label||"核对记录",sort,mobileLabels:true,
      ...(gallery?{view:"gallery",galleryLayout:"balanced",rowAction:"open",
        rows:entries.map(row=>({id:row.id,title:itemOf(row)?.name??labelOf(row),
          description:row.subtitle??itemOf(row)?.description,status:row.status,
          pictureHTML:()=>imageOf(row),disabled:row.disabled||row.busy}))}:{rows:entries}),
      columns:columns.map((column,i)=>{
        const {key,label,kind,text,sortable,currency,unit,format}=column;
        const base={key,label,kind:["status","amount"].includes(kind)?kind:undefined,text,sortable,currency,unit,format};
        if (i===0) {
          base.action="open";
          base.renderHTML=(row,index,{esc})=>{
            const v=value(column,row);
            const name=(row===selected?"✓ ":"")+esc(v?.label??v?.name??v??row.id);
            const media=imageOf(row), subtitle=row.subtitle;
            if(!media&&subtitle==null)return name;
            const caption=subtitle==null?"":"<small>"+esc(subtitle)+"</small>";
            return '<span class="orbit-entity">'+(media?'<span class="wf-photo">'+media+'</span>':'')+"<span>"+name+caption+"</span></span>";
          };
        }
        return base;
      }),
      onEvent(type,d) {
        if (!ctx.active()) return;
        if (type==="request" && d.action==="sort") {
          const col=columns.find(c=>String(c.key)===d.value && c.sortable);
          if (!col) return;
          sort={key:col.key,direction:sort?.key===col.key&&sort.direction==="asc"?"desc":"asc"};
          page=Math.floor(filtered().indexOf(selected)/size);
          paint();
          [...body.querySelectorAll("th button")].find(b=>b.dataset.value===d.value)?.focus();
        } else if (type==="select") {
          selected=find(entries,d.id);
          paint();
          const back=body.querySelector(".wf-back");
          if(back?.offsetWidth) {
            back.focus({preventScroll:true});
            back.scrollIntoView({block:"start"});
          } else body.querySelector('[aria-current="true"]')?.focus();
          emit("select",{id:selected.id});
        }
      }
    });
    for (const b of table.root.querySelectorAll('[data-shop="open"]')) {
      if (b.dataset.value===String(selected.id)) {
        b.setAttribute("aria-current","true");
      }
    }
    paging(master,page,size,list.length,target=>{page=target;paint();emit("select",{id:selected.id});});
    const aside=add(split,"div","wf-stack");
    button(aside,props.backLabel||"返回当前行",()=>{
      const selectedButton=master.querySelector('[aria-current=true]');
      selectedButton?.focus({preventScroll:true});
      selectedButton?.scrollIntoView({block:"center"});
    },"wf-back");
    detail(ctx,aside,selected);
  }
  return {render,state:()=>({selectedId:selected?.id,query,sort:sort&&{...sort},page:page+1})};
}

function trace(ctx) {
  const {rows,props,body,embed,emit,paint}=ctx;
  let current=find(rows,props.selectedId)??rows[0];
  const history=[];
  const external=target=>target?.external===true && target.authorized===true && canOpen(ctx,target,current) &&
    !target.disabled && typeof props.onExternal==="function" && !!target.label &&
    (Number.isFinite(target.value) || typeof target.value==="string" && !!target.value.trim());
  function open(target,event) {
    if (ctx.active() && external(target)) props.onExternal(target.value,current,{event});
  }
  function navigate(id,back=false) {
    const target=find(rows,id);
    if (!target || target===current) return;
    if (!back) history.push(current);
    current=target;
    paint();
    body.querySelector("[data-wf-detail]").focus();
    emit("select",{id:current.id,back});
    props.onNavigate?.(current.id,current,{back});
  }
  function render() {
    if (!current) return empty(body,props.empty);
    if (history.length) {
      const back=button(add(body,"div","wf-buttons"),"返回 "+labelOf(history.at(-1)),()=>navigate(history.pop().id,true));
      back.dataset.wfBack="";
    }
    const data=props.detail?.(current)??current;
    const related=(data.related??[]).filter(l=>l.external?external(l):
      visible(l)&&find(rows,l.value)&&String(l.value)!==String(current.id));
    const local={...ctx,props:{...props,detail:()=>({...data,related})}};
    detail(local,body,current,(id,row,target)=>target.external?open(target):navigate(id)).tabIndex=-1;
    const events=data.events??current.events;
    if (events) {
      const panel=area(body,"history","wf-stack wf-block");
      if (props.sourceId!=null) panel.dataset.oSelectedId=current.id;
      add(panel,"h3","wf-subtitle",props.historyLabel||"办理记录");
      const eventKey=props.adapter?.eventKey;
      const sequence=events.filter(visible).map(e=>eventKey?{...e,id:eventKey(e,current)}:e);
      if (props.adapter) keyed(sequence);
      if (props.adapter && sequence.some(e=>e.time==null||!String(e.time).trim()))
        throw TypeError("追溯需要事件时间");
      embed(panel,"ui-table","history",{view:"timeline",readOnly:true,
        rows:sequence.map(({id,title,time,description,status,fields,target})=>({id,title,time,description,status,fields,
          actions:external(target)?[{action:"target",value:id,label:target.label,readOnly:true}]:[]})),
        empty:"暂无办理记录",onEvent(type,d){
          if(type!=="navigate"||d.action!=="target")return;
          const event=find(sequence,d.value);
          if(event)open(event.target,event);
        }});
    }
  }
  return {render,state:()=>({...(props.sourceId!=null?{sourceId:props.sourceId}:{}),selectedId:current?.id,history:history.map(r=>r.id)})};
}

function workQueue(ctx) {
  const {props,body,write,embed,paint,emit,submit,message}=ctx;
  // The queue owns its pending set. Never page through completed history
  // before resolving eligibility. Only this local array shrinks on receipt.
  const rows=ctx.rows.filter(row=>props.isPending?props.isPending(row):row.pending!==false);
  const size=Number.isInteger(props.pageSize)&&props.pageSize>0?props.pageSize:Math.max(1,rows.length);
  const checked=new Set();
  let current=find(rows,props.selectedId)??rows[0], confirm=null;
  const pageIndex=()=>Math.max(0,Math.floor(rows.indexOf(current)/size));
  const allowed=r=>write&&editable(r) ?
    keyed((r.actions??props.actions??[]).filter(a=>editable(a)&&a.authorized===true&&a.label),"action") : [];
  const common=items=>allowed(items[0]).filter(a=>items.every(r=>
    allowed(r).some(b=>b.action===a.action&&b.batch&&b.label===a.label)));
  function run(action,items) {
    if (!ctx.active() || !items.length || !items.every(r=>rows.includes(r)&&allowed(r).some(a=>a.action===action.action))) return;
    const ids=items.map(r=>r.id);
    return submit({action:action.action,ids},receipt=>{
      const done=receipt.completedIds??ids;
      if (!Array.isArray(done)||!done.length||new Set(done).size!==done.length||!done.every(id=>ids.includes(id)))
        throw Error("回执中的记录与提交范围不符");
      const next=rows.slice(rows.indexOf(current)+1).find(row=>!done.includes(row.id));
      for (const id of done) {
        const row=find(rows,id);
        checked.delete(row);
        rows.splice(rows.indexOf(row),1);
      }
      if (!rows.includes(current)) current=next??rows.at(-1);
      confirm=null;
      paint();
    });
  }
  function actions(parent,items,batch=false) {
    const choices=batch ? common(items) : allowed(items[0]);
    if (!choices.length) {
      if (batch) add(parent,"span","wf-muted","所选记录没有可共同执行的操作");
      return;
    }
    embed(parent,"ui-actions",batch?"batch":"actions",{
      actions:choices.map(a=>({...a,label:(batch?"批量":"")+a.label})),
      onEvent(type,d) {
        const action=choices.find(a=>String(a.action)===d.action);
        if (type!=="request" || !ctx.active() || !action) return;
        if (!batch && !action.confirm) return run(action,items);
        confirm={action,items};
        paint();
        body.querySelector("[data-wf-cancel]")?.focus();
      }
    });
  }
  function render() {
    if (!rows.length) return empty(body,props.empty||"暂无待办");
    const page=pageIndex(), entries=rows.slice(page*size,(page+1)*size);
    const split=add(body,"div","wf-split wf-queue"), rail=add(split,"div","wf-stack");
    const list=area(rail,"list","wf-stack wf-list");
    add(list,"h3","wf-subtitle","待办 "+rows.length);
    for (const row of entries) {
      const entry=add(list,"div","wf-task");
      if (allowed(row).some(a=>a.batch)) {
        const check=add(entry,"input","wf-check");
        check.type="checkbox";
        check.setAttribute("aria-label","选择 "+labelOf(row));
        check.checked=checked.has(row);
        check.onchange=()=>{
          if (check.checked) checked.add(row);
          else checked.delete(row);
          confirm=null;
          message();
          const position=list.scrollTop;
          paint();
          body.querySelector("[data-wf-list]").scrollTop=position;
          body.querySelectorAll(".wf-check")[[...list.querySelectorAll(".wf-check")].indexOf(check)]?.focus({preventScroll:true});
        };
      }
      const open=button(entry,null,()=>{
        current=row;
        confirm=null;
        message();
        const position=list.scrollTop;
        paint();
        body.querySelector("[data-wf-list]").scrollTop=position;
        body.querySelector('[aria-current=true]')?.focus({preventScroll:true});
        emit("select",{id:row.id});
      },"wf-choice");
      thumbnail(open,row);
      const identity=add(open,"span","wf-identity");
      add(identity,"b",null,row.queueTitle??labelOf(row));
      if (row.subtitle!=null) add(identity,"small",null,row.subtitle);
      if (row.status) add(identity,"small",null,statusOf(row.status).label);
      open.setAttribute("aria-current",String(current===row));
    }
    paging(rail,page,size,rows.length,target=>{
      if (!ctx.active()) return;
      current=rows[target*size];
      confirm=null;
      message();
      paint();
      emit("select",{id:current.id});
    });
    const aside=add(split,"div","wf-stack");
    if (confirm) {
      const {action,items}=confirm, panel=area(aside,"batch","wf-stack wf-inset");
      add(panel,"strong",null,"确认"+action.label+" "+items.length+" 条记录？");
      add(panel,"span",null,items.map(labelOf).join("、"));
      const buttons=add(panel,"div","wf-buttons");
      button(buttons,"取消",()=>{confirm=null;paint();body.querySelector('[aria-current=true]')?.focus();}).dataset.wfCancel="";
      const approve=button(buttons,action.label,()=>{
        if (body.contains(approve) && confirm?.items===items && confirm.action===action) run(action,items);
      },"wf-main");
      approve.dataset.wfConfirm="";
    } else if (checked.size) {
      const batch=area(aside,"batch","wf-stack wf-inset");
      add(batch,"strong",null,"已选择 "+checked.size+" 条");
      actions(batch,[...checked],true);
    }
    const panel=detail(ctx,aside,current);
    if (!confirm&&!checked.size) actions(panel.querySelector("[data-wf-footer]"),[current]);
  }
  return {render,state:()=>({selectedId:current?.id,checkedIds:[...checked].map(r=>r.id),ids:rows.map(r=>r.id),
    page:rows.length?pageIndex()+1:0,total:rows.length})};
}

// Native controls stay in one form. Preserve drafts across structural edits,
// never use a row's current display index as its business key.
// A form outside a shadow tree cannot see its controls. Append successful
// controls to the native FormData event instead of maintaining a second draft
// in hidden inputs. The host owns any extra values, e.g. warehouse and CSRF.
const formOwners=new WeakMap();
function connectForm(ctx,inner,outer,adapter) {
  if (!outer) {
    if(adapter.externalActions)throw TypeError("外部操作需要提供 adapter.form");
    return data=>data;
  }
  const view=inner.ownerDocument.defaultView;
  if (!(outer instanceof view.HTMLFormElement) || !outer.contains(inner.getRootNode().host))
    throw TypeError("adapter.form 必须是流程容器所在的表单");
  if (formOwners.has(outer)) throw TypeError("同一表单只能接入一个完整编辑流程");
  const names=new Set([...inner.elements].map(x=>x.name).filter(Boolean));
  const collision=()=>[...outer.elements].some(el=>names.has(el.name));
  if (collision()) throw TypeError("表单控件与原单字段重名");
  const controller=new view.AbortController(),{signal}=controller;
  formOwners.set(outer,inner);
  ctx.dispose(()=>{controller.abort();formOwners.delete(outer);});
  let converted;
  outer.addEventListener("formdata",e=>{
    if(!outer.contains(inner.getRootNode().host)) return;
    for (const [name,value] of converted??new view.FormData(inner)) e.formData.append(name,value);
  },{signal});
  outer.addEventListener("submit",e=>{
    if(e.defaultPrevented)return;
    e.preventDefault();
    if (ctx.active()&&ctx.write) inner.requestSubmit();
  },{signal});
  outer.addEventListener("reset",e=>queueMicrotask(()=>{
    if(!e.defaultPrevented&&!signal.aborted&&ctx.active()) inner.reset();
  }),{signal});
  return data=>{
    if(collision()) throw TypeError("表单控件与原单字段重名");
    converted=data;
    try{return new view.FormData(outer);}
    finally{converted=undefined;}
  };
}

function editor(ctx,snapshot,build) {
  const {body,props,write,bindBusinessForm,submit,message,emit,dispose}=ctx;
  const adapter=props.adapter??{}, outer=adapter.form;
  let baseline,accepted;
  function fingerprint(draft) {
    if (!outer) return stamp(draft);
    const raw=new outer.ownerDocument.defaultView.FormData(outer);
    return stamp([draft,[...raw].map(([k,v])=>[k,typeof v==="string"?v:[v.name,v.size,v.type,v.lastModified]])]);
  }
  function render() {
    const form=add(body,"form","wf-stack");
    const {sync,validate,canSubmit=true,convert}=build(form);
    const collect=connectForm(ctx,form,outer,adapter);
    const footer=add(form,"div","wf-bar wf-block");
    const summary=add(footer,"output","wf-muted");
    const buttons=add(footer,"div","wf-buttons");
    if (props.onCancel&&!adapter.externalActions) button(buttons,props.cancelLabel||"取消",()=>{
      if (ctx.active()) props.onCancel(snapshot());
    }).dataset.wfCancel="";
    const send=write&&canSubmit ? button(buttons,props.submitLabel||"提交",null,"wf-main") : null;
    if (send) {
      send.type="submit";
      send.hidden=!!adapter.externalActions;
    }
    buttons.hidden=!!adapter.externalActions;
    const binding=bindBusinessForm(form,{
      ownerForm:outer,
      onInput(data,{event}) {
        sync(data);
        const draft=snapshot();
        const current=fingerprint(draft);
        baseline??=current;
        if (send) send.disabled=accepted===current;
        summary.value=props.summary?.(draft)??(draft.dimensions?"共 "+draft.dimensions.length+" 项":"明细 "+draft.rows.length+" 行");
        footer.hidden=!summary.value&&(buttons.hidden||!buttons.childElementCount);
        if (event?.type==="input") {message();emit("change",draft);}
      },
      async onSubmit(data) {
        if (!send || send.disabled || !ctx.active()) return false;
        if (outer && !outer.reportValidity()) return false;
        const draft=snapshot(), raw=fingerprint(draft);
        const error=validate?.(draft)||props.validate?.(draft);
        if (error) {message(error,true);return false;}
        const payload=convert ? convert(draft,data) : draft;
        return submit(payload,()=>{
          accepted=baseline=raw;
          send.disabled=true;
        },{formData:collect(data),form:outer||form});
      },
      onError:error=>message(error.message,true)
    });
    dispose(binding.destroy);
    if(outer) {
      const refresh=e=>{
        if(e.target!==form.getRootNode().host && ctx.active()) binding.refresh(e);
      };
      outer.addEventListener("input",refresh);
      dispose(()=>outer.removeEventListener("input",refresh));
    }
    form.addEventListener("invalid",()=>message("请检查标记的必填项和数值范围",true),true);
  }
  return {render,state:()=>({...snapshot(),dirty:fingerprint(snapshot())!==baseline})};
}

function documentEditor(ctx) {
  const {props,write,paint,embed,message,emit}=ctx;
  const adapter=props.adapter??{};
  const fields=keyed((props.fields??[]).filter(visible),"name"), columns=keyed((props.columns??[]).filter(visible),"name");
  const matrix=props.matrix && visible(props.matrix)?props.matrix:null;
  const dimensions=matrix?copyRows(keyed((matrix.dimensions||[]).filter(visible),"name")):[];
  if (!columns.length && (!dimensions.length || ctx.rows.length) || columns.some(c=>c.name==="id"))
    throw TypeError("明细需要 columns，id 是保留行键。单款单据请提供 matrix.dimensions");
  if (matrix && !dimensions.length) throw TypeError("请提供可见的 matrix.dimensions");
  if(adapter.flat) {
    if(columns.length)throw TypeError("多行明细请保留带行键的原始结构");
    const names=[...fields.flatMap(f=>f.type==="date-range"?[f.name,f.endName]:[f.name]),...dimensions.map(d=>d.name)];
    if(new Set(names.map(String)).size!==names.length)throw TypeError("表头与分码字段重名");
  }
  const minRows=props.minRows??(columns.length?1:0);
  const header={...props.header}, rows=copyRows(ctx.rows);
  const used=new Set(rows.map(r=>String(r.id)));
  const pick=(row,defs)=>Object.fromEntries(defs.flatMap(({name,endName,type})=>
    type==="date-range"&&endName ? [[name,row[name]],[endName,row[endName]]]:[[name,row[name]]]));
  const snapshot=()=>({header:pick(header,fields),rows:rows.map(r=>({id:r.id,...pick(r,columns)})),
    ...(matrix?{dimensions:dimensions.map(({name,value})=>({name,value}))}:{})});
  let serial=0;
  function change(focus) {
    message();
    paint();
    focus()?.focus();
    emit("change",snapshot());
  }
  return editor(ctx,snapshot,form=>{
    const controls=[];
    function field(parent,definition,target,key,prefix) {
      const {name,choices,label=name}=definition;
      const entry=add(parent,"div",definition.fullWidth?"wf-control wf-wide":"wf-control");
      const disabled=!write||!editable(definition)||(target!==header&&!editable(target));
      const fieldName=adapter.flat?name:prefix+"."+name;
      const args={enhanced:props.enhanced!==false,...definition,name:fieldName,label,disabled,value:target[name]??definition.value??""};
      if (definition.type==="date-range") {
        if (!definition.endName || definition.endName===name || definition.endName==="id" ||
            (target===header?fields:columns).some(f=>f.name===definition.endName||f!==definition&&f.endName===definition.endName))
          throw TypeError("日期区间需要独立的结束字段 endName");
        args.endName=adapter.flat?definition.endName:prefix+"."+definition.endName;
        args.endValue=target[definition.endName]??definition.endValue??"";
      }
      const context=()=>({header,row:target===header?null:target,rows});
      const options=()=>[...(definition.multiple?[]:[{value:"",label:definition.placeholder||"请选择"}]),...(typeof choices==="function"?choices(context()):choices)
        .map(choice=>typeof choice==="object"?choice:{value:choice,label:choice}).filter(visible)];
      if (choices) {
        add(entry,"span",null,label);
        args.choices=options();
      }
      const part=embed(entry,choices?"ui-select":"ui-field",key,args);
      controls.push({definition,part,target,fieldName,options,previous:stamp(args.choices)});
    }
    if (fields.length) {
      const head=area(form,"header","wf-grid");
      for (const f of fields) field(head,f,header,"header."+f.name,"header");
    }
    const lines=area(form,"lines","wf-stack wf-lines");
    let inputs=[];
    if (matrix) {
      const canEdit=write&&editable(matrix)&&dimensions.some(editable);
      const part=embed(lines,"ui-matrix","matrix",{enhanced:props.enhanced!==false,...matrix,editable:canEdit,required:matrix.required??true,
        dimensions:dimensions.map((d,index)=>({...d,label:d.label??d.name,name:adapter.flat?d.name:"matrix."+index,disabled:!editable(d)}))});
      if (canEdit) inputs=[...part.root.querySelectorAll(".orbit-matrix input[data-kind]")];
    }
    rows.forEach((row,index)=>{
      const line=area(lines,"line","wf-stack wf-block");
      const top=add(line,"div","wf-bar");
      add(top,"h3","wf-subtitle","明细 "+(index+1));
      if (write&&editable(row)) {
        const remove=button(top,"移除",()=>{
          if (!ctx.active()) return;
          rows.splice(index,1);
          change(()=>ctx.body.querySelectorAll("[data-wf-remove]")[Math.min(index,rows.length-1)]||ctx.body.querySelector("[data-wf-add]"));
        });
        remove.dataset.wfRemove="";
        remove.setAttribute("aria-label","移除明细 "+(index+1));
      }
      const grid=add(line,"div","wf-grid");
      for (const c of columns) field(grid,c,row,"line."+c.name,"line."+index);
    });
    if (columns.length&&!rows.length) empty(lines,props.empty||"暂无明细");
    if (write&&columns.length) {
      button(add(form,"div","wf-buttons"),props.addLabel||"添加明细",()=>{
        if (!ctx.active()) return;
        let id;
        do {id="new-"+(++serial);} while (used.has(id));
        const row={id,...props.createRow?.(snapshot())};
        keyed([row]);
        if (used.has(String(row.id))) return message("明细键已使用，请重新分配",true);
        used.add(String(row.id));
        rows.push(row);
        change(()=>ctx.body.querySelector("[data-wf-line]:last-child .wf-grid :is(input,select):enabled"));
      }).dataset.wfAdd="";
    }
    function read(c) {
      const input=c.part.root.querySelector("input[data-kind],select");
      c.target[c.definition.name]=input.multiple&&input.selectedOptions ? [...input.selectedOptions].map(o=>o.value)
        :input.type==="number" ? (input.value===""?null:input.valueAsNumber) : input.value;
      if(c.definition.type==="date-range")
        c.target[c.definition.endName]=c.part.root.querySelectorAll("input[data-kind]")[1].value;
    }
    function sync() {
      controls.forEach(read);
      inputs.forEach((input,index)=>{dimensions[index].value=input.value===""?null:input.valueAsNumber;});
      for (const c of controls.filter(c=>typeof c.definition.choices==="function")) {
        const choices=c.options(), next=stamp(choices);
        if (c.previous!==next) {
          const value=c.target[c.definition.name];
          const valid=v=>choices.some(o=>!o.disabled&&String(o.value)===v);
          c.part.update({choices,value:Array.isArray(value)?value.filter(valid):valid(value)?value:""});
          c.previous=next;
          read(c);
        }
      }
    }
    function convert(draft,data) {
      for (const c of controls) {
        const {name,type,submitUnit}=c.definition;
        if (type!=="money" || submitUnit!=="cents" || !data.has(c.fieldName) || data.get(c.fieldName)==="") continue;
        const record=c.target===header?draft.header:find(draft.rows,c.target.id);
        record[name]=Number(data.get(c.fieldName));
      }
      return draft;
    }
    return {sync,convert,validate:()=>rows.length<minRows?"请补充明细，至少 "+minRows+" 行":""};
  });
}

function allocation(ctx) {
  const {props,rows,write,embed}=ctx;
  const lines=rows.map(r=>{
    if (!r.dimensions?.length) throw TypeError("请提供规格 dimensions");
    const dimensions=keyed(r.dimensions.filter(visible),"name").map(d=>{
      const units=[d.unit,r.unit,d.requiredUnit,d.availableUnit].filter(v=>v!=null);
      if (new Set(units).size>1 || units.some(u=>!String(u).trim()))
        throw TypeError("同一规格的需求和可用量需要相同单位");
      if(d.requiredAt!=null && d.availableAt!=null && d.requiredAt!==d.availableAt)
        throw TypeError("同一规格请提供同一库存时点");
      if (![d.requiredQty,d.availableQty].every(n=>Number.isFinite(n)&&n>=0))
        throw TypeError("需要非负的 requiredQty 和 availableQty");
      const max=Math.min(d.requiredQty,d.availableQty);
      const step=d.step??r.step??1;
      if (!Number.isFinite(step)||step<=0) throw TypeError("步长 step 必须大于零");
      const fill=Number((Math.floor(Number((max/step).toPrecision(12)))*step).toPrecision(12));
      return {...d,max,step,fill,value:d.value??0};
    });
    return {...r,dimensions};
  }).filter(row=>row.dimensions.length);
  const snapshot=()=>({rows:lines.filter(r=>!write||editable(r)&&r.dimensions.some(editable)).map(r=>({id:r.id,
    dimensions:r.dimensions.filter(d=>!write||editable(d)).map(({name,value,requiredQty,availableQty})=>
      write?{name,value}:{name,requiredQty,availableQty})}))});
  return editor(ctx,snapshot,form=>{
    const controls=[];
    if (!lines.length) empty(form,props.empty||(write?"暂无分配需求":"暂无核对记录"));
    for (const [index,row] of lines.entries()) {
      const line=area(form,"line","wf-stack wf-block");
      const bar=add(line,"div","wf-bar");
      const identity=add(bar,"div","wf-check-row");
      thumbnail(identity,row);
      const subject=add(identity,"div");
      add(subject,"h3","wf-subtitle",labelOf(row));
      if(row.subtitle!=null)add(subject,"small","wf-muted",row.subtitle);
      links(ctx,bar,row,row,props.onNavigate);
      const canEdit=write&&editable(row)&&row.dimensions.some(editable);
      const {dimensions,unit}=row;
      if (canEdit) button(bar,"按可用量填入",()=>{
        if (!ctx.active()) return;
        const fields=controls.filter(c=>c.row===row);
        for (const {input,dim} of fields) if (!input.disabled) input.value=dim.fill;
        fields[0].input.dispatchEvent(new form.ownerDocument.defaultView.Event("input",{bubbles:true}));
      }).dataset.wfFill="";
      embed(line,"ui-matrix","needs",{label:"需求与可用量",dimensions,unit,compare:true});
      if (!canEdit) continue;
      const item=embed(line,"ui-matrix","actual",{label:props.actualLabel||"本次分配",editable:true,enhanced:props.enhanced!==false,
        required:true,dimensions:dimensions.map((d,i)=>({name:"pick."+index+"."+i,label:(d.label??d.name)+(unit?"（"+unit+"）":""),
          disabled:!editable(d),min:0,max:d.max,step:d.step,value:d.value}))});
      if (canEdit) item.root.querySelectorAll("input").forEach((input,i)=>controls.push({row,dim:dimensions[i],input}));
    }
    return {
      canSubmit:controls.some(c=>!c.input.disabled),
      sync(){ for (const {input,dim} of controls) dim.value=input.value===""?null:input.valueAsNumber; },
      validate() {
        if (!controls.some(c=>!c.input.disabled&&c.dim.value>0)) return "请填写本次分配数量";
        if (!props.allowPartial&&controls.some(c=>!c.input.disabled&&c.dim.value!==c.dim.requiredQty))
          return "本次需要足额分配，请检查各规格的需求与库存";
      }
    };
  });
}

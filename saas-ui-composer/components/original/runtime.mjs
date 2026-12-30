import { shared, styles, palettes, materials } from "./shared.mjs";

// All IDs, element lookups and document listeners belong to this instance.
// Native DOM methods are always called on their actual receiver.
const instances=new WeakMap();
const sheets=new WeakMap();
// An adopted sheet is shared across instances. Check its actual rules as well
// as its identity so replaceSync/insertRule cannot silently change every card.
const originals=new WeakMap();
const rules=sheet=>Array.from(sheet.cssRules,rule=>rule.cssText).join("\n");
function watchSheet(sheet) {
  originals.set(sheet,rules(sheet));
  return sheet;
}
function styleRoot(root,view,css) {
  if ("adoptedStyleSheets" in root && view.CSSStyleSheet.prototype.replaceSync) {
    let cache=sheets.get(view);
    if (!cache) sheets.set(view,cache=new Map());
    root.adoptedStyleSheets=css.map(text=>{
      if (!cache.has(text)) {
        const sheet=new view.CSSStyleSheet();
        sheet.replaceSync(text);
        cache.set(text,watchSheet(sheet));
      }
      return cache.get(text);
    });
  } else {
    const style=root.ownerDocument.createElement("style");
    style.textContent=css.join("\n");
    root.prepend(style);
    if(style.sheet) watchSheet(style.sheet);
  }
  const current=()=>[...root.styleSheets,...(root.adoptedStyleSheets||[])];
  const installed=current();
  return (checked=new WeakMap())=>{
    const actual=current();
    return actual.length===installed.length && actual.length>0 && actual.every((sheet,i)=>{
      if(installed[i]!==sheet || sheet.disabled) return false;
      if(!checked.has(sheet)) checked.set(sheet,rules(sheet));
      return checked.get(sheet)===originals.get(sheet);
    });
  };
}

// The light-DOM path keeps browser form ownership, constraint validation and
// event delegation intact. Never inject the catalog's global reset unscoped.
const nativeSheets=new WeakMap();
const nativeScope="orbit-"+Math.random().toString(36).slice(2);
let nativeSerial=0;
function styleNative(element,view,css) {
  const tree=element.getRootNode();
  const owner=tree.adoptedStyleSheets ? tree : element.ownerDocument;
  let entry=nativeSheets.get(owner);
  if(!entry) {
    if(!owner.adoptedStyleSheets || !view.CSSStyleSheet?.prototype.replaceSync)
      throw Error("原生嵌入需要可构造样式表。可改用 mount 或 renderBusiness。");
    const sheet=new view.CSSStyleSheet();
    // Preserve the specificity of instance-local IDs without duplicating IDs
    // in the host document. @scope also stops at a nested native instance.
    const body=css.join("\n").replace(/#(catalog|jump-business|scene|receipt|feedback)(?![\w-])/g,
      (_,part)=>':is(#orbit-scope-reserved,[data-orbit-part="'+part+'"])');
    sheet.replaceSync('@scope ([data-orbit-scope="'+nativeScope+'"]) to ([data-orbit-native]) {\n'+body+'\n}');
    if(!sheet.cssRules[0]?.cssRules?.length)
      throw Error("原生嵌入需要 CSS @scope。可改用 mount 或 renderBusiness。");
    owner.adoptedStyleSheets=[...owner.adoptedStyleSheets,sheet];
    entry={sheet:watchSheet(sheet),count:0};
    nativeSheets.set(owner,entry);
  }
  entry.count++;
  const {sheet}=entry;
  return {
    check(checked=new WeakMap()) {
      if(element.getRootNode()!==owner || element.dataset.orbitScope!==nativeScope ||
         !owner.adoptedStyleSheets.includes(sheet) || sheet.disabled) return false;
      if(!checked.has(sheet)) checked.set(sheet,rules(sheet));
      return checked.get(sheet)===originals.get(sheet);
    },
    remove(){
      if(--entry.count===0) {
        owner.adoptedStyleSheets=owner.adoptedStyleSheets.filter(s=>s!==sheet);
        nativeSheets.delete(owner);
      }
    }
  };
}
function environment(root,props,emit,cleanup) {
  const doc=root.ownerDocument, w=doc.defaultView;
  function scoped(target,values={}) {
    const listen=(type,handler,options)=>{
      target.addEventListener(type,handler,options);
      cleanup(()=>target.removeEventListener(type,handler,options));
    };
    return new Proxy(target,{get(obj,key){
      if (Object.hasOwn(values,key)) return values[key];
      if (key==="addEventListener") return listen;
      const value=Reflect.get(obj,key,obj);
      return typeof value==="function" && !value.prototype?value.bind(obj):value;
    }});
  }
  const $=s=>root.querySelector(s);
  const document=scoped(doc,{
    querySelector:$,querySelectorAll:s=>root.querySelectorAll(s),getElementById:id=>root.getElementById(id),
    get activeElement(){return root.activeElement;},
    createElement:(...args)=>doc.createElement(...args),
  });
  const timer=(set,clear)=>{
    const ids=new Set();
    cleanup(()=>{for(const id of ids) w[clear](id);ids.clear();});
    return (fn,...args)=>{
      const id=w[set]((...a)=>{if(set!=="setInterval") ids.delete(id);fn(...a);},...args);
      ids.add(id);
      return id;
    };
  };
  const monitor=Observer=>Observer && class extends Observer {
    constructor(...args){super(...args);cleanup(()=>this.disconnect());}
  };
  const params=new URLSearchParams({item:"chart-quality"});
  for(const key of ["expression","kind","scenario"]) if(props[key]) params.set(key,props[key]);
  return {document,eventRoot:root.querySelector(".lib-group"),window:scoped(w),$: $,originalProps:props,originalEmit:emit,
    location:{search:"?"+params},matchMedia:q=>scoped(w.matchMedia(q)),
    ResizeObserver:monitor(w.ResizeObserver),IntersectionObserver:monitor(w.IntersectionObserver),
    setTimeout:timer("setTimeout","clearTimeout"),clearTimeout:w.clearTimeout.bind(w),
    requestAnimationFrame:timer("requestAnimationFrame","cancelAnimationFrame"),cancelAnimationFrame:w.cancelAnimationFrame.bind(w),
    setInterval:timer("setInterval","clearInterval"),clearInterval:w.clearInterval.bind(w),
    download:(content,name,type)=>emit("download",{name,content,type}),
    downloadReceipts:(rows,name)=>emit("download",{rows,name}),
    drill:detail=>emit("select",detail),receipt:id=>emit("select",{id}),
    dialog:title=>emit("open",{title})
  };
}
function pager(section,render,props,emit) {
  let state;
  const sizes=props.sizes||[10,20,50];
  function paint(page,size,focus) {
    state=render({total:props.total??186,sizes,size,page,label:props.label,compact:props.compact??(props.density==="compact")});
    section.innerHTML=state.html;
    if(props.fixedSize&&sizes.length===1){
      const choice=section.querySelector("select[data-page-size]");
      if(choice){
        const text=section.ownerDocument.createElement("span");
        text.className="op-range";
        text.textContent=choice.selectedOptions[0].textContent;
        choice.replaceWith(text);
      }
    }
    if(focus) (section.querySelector(focus)||section.querySelector('[aria-current="page"]'))?.focus({preventScroll:true});
  }
  function request(page,size,focus){
    const start=(page-1)*size;
    if (!props.controlled) paint(page,size,focus);
    emit("change",{page,size,start,end:Math.min(start+size,props.total??186)});
  }
  section.onclick=e=>{
    const b=e.target.closest("[data-page-to]:enabled");
    if (!b||Number(b.dataset.pageTo)===state.page) return;
    request(Number(b.dataset.pageTo),state.size,b.dataset.pageStep?
      '[data-page-step="'+b.dataset.pageStep+'"]:enabled':'[aria-current="page"]');
  };
  section.onchange=e=>{
    const size=Number(e.target.value);
    if(!sizes.includes(size)||size===state.size) return;
    e.target.value=String(state.size);
    request(Math.floor(state.start/size)+1,size,"select");
  };
  paint(props.page??1,props.size??sizes[0]);
}

function renderItem(section,meta,kit,env) {
  const {id,group}=meta, {originalProps:props,originalEmit:emit}=env;
  if (group==="fields") return pager(section,kit,props,emit);
  if (kit.renderItem) {
    section.innerHTML=kit.renderItem(id);
    return kit.bindItem(section,id);
  }
  if (!kit.items) {
    section.innerHTML=kit.render();
    return kit.bind(section);
  }
  const item=kit.items.find(item=>item.id===id);
  const cell=env.orbitKitCell({...item,title:props.title??item.title});
  section.innerHTML=`<div class="kit-grid" style="grid-template-columns:minmax(0,1fr)">${cell}</div>`;
  const compactPeriod=id==="ck-period" && props.density==="compact";
  if(props.showTitle===false || (compactPeriod && props.showTitle!==true)) {
    const h=section.querySelector("h3");
    h.classList.add("sr-only");
    section.querySelector("article").classList.add("original-bare");
  }
  if(compactPeriod) {
    // Move the actual shortcuts. The choice kit still owns range validation,
    // disabled dates, commits, cancellation and calendar keyboard navigation.
    const dialog=section.querySelector(".ck-dialog");
    const presets=section.querySelector(".ck-three");
    dialog.querySelector(".ck-grid").before(presets);
    presets.addEventListener("click",event=>{
      if(dialog.open && event.target.closest("[data-ck-last]:enabled")) dialog.close();
    });
    section.querySelector(".ck-period-open").disabled=section.inert;
  }
  return kit.bindItem ? kit.bindItem(section,id) : kit.bind(section);
}
// Only named font stacks and finite pixel sizes enter the shared stylesheet.
// Validate before teardown so a rejected update keeps the current controls live.
const appearanceSizes={valueSize:[12,40],spacing:[4,20],radius:[0,20],controlHeight:[32,52],plotHeight:[132,480],
  panelInset:[0,48],rowInset:[12,40]};
for(const range of Object.values(appearanceSizes))Object.freeze(range);
Object.freeze(appearanceSizes);
function checkedAppearance(input,host,id) {
  try { return appearanceValues(input); }
  catch(error){
    const region=host.closest("[data-o-region]")?.dataset.oRegion;
    const where=[id,region&&"region="+region,host.id&&"#"+host.id].filter(Boolean).join(" ");
    error.message=where+" · "+error.message;
    const win=host.ownerDocument.defaultView;
    win.dispatchEvent(new win.CustomEvent("orbit:contract-error",{detail:{id,region,message:error.message}}));
    throw error;
  }
}
function appearanceValues(input) {
  if(input==null) return [];
  if(typeof input!=="object" || Array.isArray(input)) throw TypeError("appearance 需要参数对象");
  return Object.entries(input).map(([key,value])=>{
    if(key==="fontFamily") {
      if(typeof value!=="string" || value.length>200 || !value.split(",").every(name=>
        /^(?:[\p{L}\p{N}_ -]+|"[\p{L}\p{N}_ -]+"|'[\p{L}\p{N}_ -]+')$/u.test(name.trim())))
        throw TypeError("appearance.fontFamily 只接受逗号分隔的字体名称");
      return [key,value];
    }
    if(!Object.hasOwn(appearanceSizes,key)) throw RangeError("未知 appearance 参数 "+key);
    const [min,max]=appearanceSizes[key];
    if(!Number.isFinite(value) || value<min || value>max)
      throw RangeError("appearance."+key+" 需要 "+min+"–"+max+" 之间的像素数值"+
        (typeof value==="number"?"，收到 "+value:"")+(key==="controlHeight"?"。较高内容由表格行自然撑开":""));
    return [key,value+"px"];
  });
}
function mountInto(host,meta,packs,initial={},native=false) {
  if(host?.nodeType!==1) throw TypeError("组件需要一个专用的挂载元素");
  checkedAppearance(initial.appearance,host,meta.id);
  instances.get(host)?.destroy();
  const doc=host.ownerDocument, w=doc.defaultView;
  const element=doc.createElement("div");
  if(native) Object.assign(element.dataset,{orbitNative:meta.id,orbitScope:nativeScope});
  else element.dataset.orbitItem=meta.id;
  element.style.minWidth="0";
  element.style.height="100%";
  const root=native?element:element.attachShadow({mode:"open"});
  const pack=packs[meta.group];
  const props={...initial};
  let disposed=false,release,checkStyles,nativeStyle;
  // A zero-result pager deliberately has no controls. Bind this fact to the
  // last successfully rendered section, never to caller-supplied markup.
  let pagerSection;
  if(meta.id==="list-pagination") Object.defineProperty(element,Symbol.for("orbit.pagination.empty"),{
    value:node=>!disposed&&node&&node===pagerSection ? props.total===0 : null
  });
  const prefix=nativeScope+"-"+(++nativeSerial)+"-";
  let rendered;
  function recordNative() {
    rendered=new WeakMap([...element.querySelectorAll("[data-orbit-item]")].map(el=>[el,el.dataset.orbitItem]));
  }
  if(native) Object.defineProperty(element,Symbol.for("orbit.native.integrity"),{
    value:(checked,node=element.querySelector("[data-orbit-item]"))=>!disposed &&
      element.dataset.orbitNative===meta.id && !!node && element.contains(node) &&
      !!rendered?.has(node) && rendered.get(node)===node.dataset.orbitItem && nativeStyle.check(checked)
  });
  else Object.defineProperty(element,Symbol.for("orbit.original.integrity"),{
    value:checked=>!disposed && checkStyles(checked)
  });
  if(!native) Object.defineProperty(element,Symbol.for("orbit.content.integrity"),{
    value:()=>{
      const verify=props.content?.[Symbol.for("orbit.content.binding")];
      if(disposed || props.readOnly!==true || element.dataset.orbitItem!==meta.id ||
         !root.querySelector(".lib-group[data-view-commands]") || typeof verify!=="function") return false;
      try {return verify(meta.id,props.content)===true;}
      catch {return false;}
    }
  });
  const instance={element,root,update,destroy};
  function destroy(){
    if (disposed) return;
    disposed=true;
    try {release?.();} finally {
      if(instances.get(host)===instance) instances.delete(host);
      nativeStyle?.remove();
      element.remove();
    }
  }
  function update(patch={}) {
    if (disposed) return;
    const appearance=checkedAppearance(Object.hasOwn(patch,"appearance")?patch.appearance:props.appearance,host,meta.id);
    const placement=patch.placement??props.placement??(meta.id==="list-pagination"?"inline":"standalone");
    if(!["inline","standalone"].includes(placement)) throw RangeError("placement 仅支持 inline、standalone");
    const fill=Object.hasOwn(patch,"fillHeight")?patch.fillHeight:props.fillHeight;
    const distribution=Object.hasOwn(patch,"distribution")?patch.distribution:props.distribution;
    if(fill!==undefined&&typeof fill!=="boolean") throw TypeError("fillHeight 需要布尔值");
    if(distribution!==undefined&&!["start","center","space-between","space-evenly"].includes(distribution))
      throw RangeError("distribution 仅支持 start、center、space-between、space-evenly");
    const segmentFocus=meta.id==="ui-segment" && element.matches(":focus-within");
    const countFocus=segmentFocus && root.querySelector('.segment[data-variant="counts"] button:focus')?.dataset.value;
    const pointFocus=meta.id==="ui-trend" && root.querySelector(".points button:focus");
    const periodFocus=meta.id==="ck-period" && element.matches(":focus-within");
    release?.();
    Object.assign(props,patch);
    if(native) Object.assign(props,{_orbitPrefix:prefix,_orbitRendered:recordNative});
    const clean=[];
    let active=true;
    release=()=>{
      active=false;
      for(const fn of clean.splice(0).reverse()) fn();
    };
    const cleanup=fn=>{if(typeof fn==="function") clean.push(fn);};
    const localChart=["chart-quality","chart-panels"].includes(meta.id) && Array.isArray(props.rows) && !!props.unit;
    const localControl=(meta.id==="motion-space" && props.data?.kind==="zones") ||
      (meta.id==="motion-cash" && props.data?.kind==="allocation") ||
      (meta.id==="ops-map" && !!props.data);
    // The ordinary ledger and the data-backed stage board have a keyed
    // selection event. Demo/project boards have a different command model.
    const rowSelection=meta.id==="ui-table" && (!props.view || props.view==="table") ||
      meta.id==="weft-board" && Array.isArray(props.data?.stages) && Array.isArray(props.data?.items);
    const canNavigate=rowSelection || localChart || localControl || ["ui-detail","ui-actions"].includes(meta.id) ||
      (props.content && ["widgets","res-cards","card-solid","card-cutout","card-glow",
        "card-gradient","card-texture","card-integrated","live-timeline","live-event","live-deal",
        "live-income","live-calendar","dc-volume","dc-flag","dc-capacity","dc-money","dc-summary",
        "dc-wait","motion-revenue","ops-capacity","ops-volume","ops-deadlines","ops-exceptions",
        "res-capacity","res-location","prism-factory","prism-steps","prism-ring","prism-spectrum",
        "weft-swatches","weft-flow","weft-gantt","weft-deps","weft-load","weft-ridge","res-map","res-timeline","ops-routes","prism-receipt","prism-review","prism-recover","prism-artifact"].includes(meta.id)) ||
      (meta.id==="ui-table" && ["gallery","queue","picking","timeline"].includes(props.view));
    const emit=(type,detail={})=>{
      const readEvent=(rowSelection && type==="select") || (meta.id==="ui-detail" && type==="close") ||
        (canNavigate && type==="navigate") || (localChart && ["select","change"].includes(type)) ||
        (localControl && meta.id==="ops-map" && ["select","open"].includes(type));
      if (!active||props.disabled||(props.readOnly&&!readEvent)) return;
      element.dispatchEvent(new w.CustomEvent("orbit:"+type,{detail,bubbles:true,composed:true}));
      props.onEvent?.(type,detail);
    };
    const part=native?"data-orbit-part":"id";
    root.innerHTML=`<div class="original-root"><div class="original-body" data-orbit data-view="catalog"><div class="original-content"><div ${part}="catalog"><section class="lib-group" ${part}="jump-${meta.group}"></section></div></div></div></div>`;
    const frame=root.firstElementChild, section=frame.querySelector("section");
    const theme=Object.hasOwn(palettes,props.theme)?props.theme:null;
    const inherited=w.getComputedStyle(host);
    const local=inherited.getPropertyValue("--o-local-mode").trim();
    const mode=theme?palettes[theme].mode:props.mode||(["light","dark"].includes(local)&&local)||host.closest("[data-mode]")?.dataset.mode||palettes[host.closest("[data-palette]")?.dataset.palette]?.mode||"light";
    const inheritedPalette=host.closest("[data-palette]")?.dataset.palette;
    const palette=theme||(palettes[inheritedPalette]?.mode===mode && inheritedPalette)||(mode==="dark"?"glass":"ink");
    Object.assign(frame.dataset,{mode,palette,placement,density:props.density||"normal"});
    if(meta.id==="ui-segment" && props.variant!=="counts") frame.dataset.plainSegment="";
    if(fill!==undefined) frame.style.setProperty("--business-fill-height",fill?"100%":"auto");
    if(distribution||fill) {
      frame.dataset.distribution=distribution||"space-evenly";
      frame.style.setProperty("--business-distribution",frame.dataset.distribution);
    }
    if (meta.id==="list-pagination" && placement==="inline") {
      const css=w.getComputedStyle(host);
      const line=parseFloat(css.borderTopWidth)>0 && !/^(transparent|rgba\(.+, 0\))$/.test(css.borderTopColor);
      if (line && !parseFloat(css.borderBottomWidth) && ![...host.children].some(x=>x!==element))
        frame.dataset.divider="host";
    }
    const preset=Object.hasOwn(palettes,palette)?palettes[palette]:palettes[mode==="dark"?"glass":"ink"];
    for(const [k,v] of Object.entries(preset.tokens))
      if(theme||props.mode||!inherited.getPropertyValue("--"+k).trim()) frame.style.setProperty("--"+k,v);
    for(const [k,v] of Object.entries(props.tokens||{})) if(/^[a-z][a-z0-9-]*$/.test(k)) frame.style.setProperty("--"+k,v);
    if(appearance.length) {
      frame.dataset.appearance=appearance.map(([key])=>key).join(" ");
      for(const [key,value] of appearance) frame.style.setProperty("--orbit-"+key,value);
    }
    if(Number.isFinite(props.surfaceWidth)) frame.style.setProperty("--original-unit",props.surfaceWidth*.015+"px");
    // Read-only renderers remove write controls. The event gate above still
    // blocks all requests, including clicks triggered programmatically.
    section.inert=!!(props.disabled||(props.readOnly&&!canNavigate));
    if(props.disabled) section.setAttribute("aria-disabled","true");
    const css=[styles,pack.styles,materials,hostStyles];
    if(native) nativeStyle??=styleNative(element,w,css);
    else checkStyles=styleRoot(root,w,css);
    const env=shared(environment(root,props,emit,cleanup));
    cleanup(env.orbitChartIntro.dispose);
    if(meta.group==="forms"){
      env.orbitPagination=packs.fields.create(env);
      env.payments=packs.panels.create(env).payments;
      const computed=w.getComputedStyle(frame);
      env.tokens=Object.fromEntries(Object.keys(preset.tokens).map(k=>[k,computed.getPropertyValue("--"+k).trim()]));
    }
    if (meta.group==="actions"||meta.group==="access") env.orbitLoading=packs.loading.create(env);
    if(meta.group==="charts" && props.rows) {
      if(!Array.isArray(props.rows)||props.rows.some(r=>!Number.isFinite(r.amount)||!Number.isInteger(r.day)||![0,1,2].includes(r.plan)))
        throw TypeError("请提供 day、amount 和 plan 对应的回款明细");
      env.receipts=props.rows;
    }
    if(meta.group==="charts"&&props.plans) {
      if(!Array.isArray(props.plans)||props.plans.length!==3) throw TypeError("需要 3 个分组名称");
      env.plans=props.plans.map((name,i)=>({...env.plans[i],name:env.esc(name)}));
    }
    if (meta.group==="charts"&&props.asOf) {
      const start=Date.parse(props.asOf+"T00:00:00Z");
      env.dayKey=d=>new Date(start+d*86400000).toISOString().slice(0,10);
    }
    section.addEventListener("click",event=>{
      const target=event.target.closest("a[href],[data-receipt]");
      if(!target) return;
      event.preventDefault();
      if(rowSelection && props.readOnly) return;
      if(target.dataset.receipt) emit("select",{id:target.dataset.receipt});
      else emit("open",{label:target.textContent.trim()});
    });
    cleanup(renderItem(section,meta,pack.create(env),env));
    if(meta.id==="list-pagination")pagerSection=section;
    if(segmentFocus) {
      const selected=section.querySelector('.segment button[aria-pressed="true"]:enabled');
      const previous=!selected && countFocus!=null && [...section.querySelectorAll('.segment[data-variant="counts"] button:enabled')]
        .find(b=>b.dataset.value===countFocus);
      (selected || previous || null)?.focus({preventScroll:true});
    }
    if(pointFocus) section.querySelector('.points button[tabindex="0"]:enabled')?.focus({preventScroll:true});
    if(periodFocus) section.querySelector(".ck-period-open:enabled")?.focus({preventScroll:true});
    if(native) recordNative();
    if(meta.id==="dc-money" && props.items) {
      frame.dataset.ledger=String(props.items.length);
      frame.toggleAttribute("data-compact-pairs",props.compactPairs===true);
    }
  }
  instances.set(host,instance);
  host.replaceChildren(element);
  try {update();} catch(e) {destroy();throw e;}
  return instance;
}
const toolbarFields="#scene:is([data-kind=ui-search],[data-kind=ui-select],[data-kind=ui-filters]) :is(.order-filters label>input,.order-filters>button,select:not([multiple]),.oe-choice .oe-trigger)";
const hostStyles=`
.original-root,.original-body,.original-content,#catalog,.lib-group {min-width:0}
.original-body {min-height:0;margin:0;background:transparent;color:var(--ink);font:inherit}
.original-content {container:surface / inline-size}
/* A flex/grid toolbar measures its children before assigning width. Both query
   containers hide intrinsic label widths. Count cards still query the column. */
[data-plain-segment] .original-content,
[data-plain-segment] #scene[data-kind=ui-segment] {container-type:normal}
[data-plain-segment] #scene .segment button {max-width:100%;white-space:normal;overflow-wrap:anywhere}
.original-root,.original-body,.original-content,#catalog,#catalog>.lib-group,#catalog>.lib-group>.kit-grid {height:100%}
#jump-featured > :is(.live-income,#live-deal,.lib-panel),#jump-featured #live-deal>.lib-opportunity,
#jump-cards>.dc-stage:has(>.dc-overview),#jump-cards>.dc-stage>.dc-overview {height:100%}
#catalog>.lib-group {margin:0;padding:0}
#catalog .original-bare {padding:0;border:0;box-shadow:none;background:none}
.original-bare > h3.sr-only {position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
#catalog>.lib-group[aria-disabled=true] {opacity:.52}
/* Opt in per parameter. Keep the original mobile table cards, page wrapping,
   focus states, plot hit targets and comparison layers. */
[data-appearance~=fontFamily] :is(#scene[data-kind],.orbit-pager,#ck-period),
[data-appearance~=fontFamily] :is(#scene[data-kind],.orbit-pager,#ck-period) :is(input,select,button) {
  font-family:var(--orbit-fontFamily);
}
[data-placement=inline] #scene:is([data-kind=ui-trend],[data-kind=ui-ranking]) .ui-frame>.panel {
  --business-pad-inline:0px;padding:0;background:none;box-shadow:none;border:0;
}
[data-appearance~=valueSize] #scene[data-kind=ui-trend] .measures strong {font-size:var(--orbit-valueSize)}
[data-appearance~=valueSize] #scene[data-kind=ui-ranking] .panel :is(.pvalue b,.sku-stat strong),
[data-appearance~=valueSize] #ck-period .ck-period-open b,
[data-appearance~=valueSize] ${toolbarFields},
[data-appearance~=valueSize] #scene[data-kind=ui-table] .ui-frame tbody td,
[data-appearance~=valueSize] .orbit-pager :is(.op-range,.op-pages button,select[data-page-size]) {
  font-size:min(var(--orbit-valueSize),18px);
}
[data-appearance~=spacing] #scene[data-kind=ui-ranking] .panel .ranked>button {
  padding-block:var(--orbit-spacing);column-gap:var(--orbit-spacing);
}
[data-appearance~=spacing] #scene[data-kind] .order-filters {gap:var(--orbit-spacing)}
[data-appearance~=spacing] #ck-period .ck-period-open {padding-inline:var(--orbit-spacing)}
[data-appearance~=spacing] #scene[data-kind=ui-trend] .measures {gap:var(--orbit-spacing)}
[data-appearance~=spacing] #scene[data-kind=ui-trend] .measures button,
[data-appearance~=spacing] #scene[data-kind=ui-table] .ui-frame :is(td,th),
[data-appearance~=spacing] .orbit-pager .op-bar {padding:var(--orbit-spacing)}
[data-appearance~=spacing] .orbit-pager .op-bar {gap:var(--orbit-spacing)}
[data-appearance~=radius] #ck-period .ck-period-open,
[data-appearance~=panelInset][data-appearance~=radius] #scene[data-kind=ui-donut] .panel,
[data-appearance~=radius] #scene[data-kind=ui-ranking] :is(.panel,.shelf-row button),
[data-appearance~=radius] ${toolbarFields},
[data-appearance~=radius] #scene[data-kind] :is(.trend,.measures button,.segment,.segment button),
[data-appearance~=radius] .orbit-pager :is(.op-pages button,select[data-page-size]) {border-radius:var(--orbit-radius)}
[data-appearance~=radius] #scene[data-kind=ui-table] table th:first-child {border-radius:var(--orbit-radius) 0 0 var(--orbit-radius)}
[data-appearance~=radius] #scene[data-kind=ui-table] table th:last-child {border-radius:0 var(--orbit-radius) var(--orbit-radius) 0}
[data-appearance~=controlHeight] #scene[data-kind=ui-table] .ui-frame td {height:var(--orbit-controlHeight)}
[data-appearance~=controlHeight] #scene:is([data-kind=ui-select],[data-kind=ui-filters]) .oe-choice {--oe-height:var(--orbit-controlHeight)}
[data-appearance~=controlHeight] ${toolbarFields},
[data-appearance~=controlHeight] #ck-period .ck-period-open {min-height:var(--orbit-controlHeight);padding-block:0}
[data-appearance~=controlHeight] #scene[data-kind] .segment button {min-height:var(--orbit-controlHeight)}
[data-appearance~=controlHeight] .orbit-pager {--op-height:var(--orbit-controlHeight)}
[data-appearance~=plotHeight] #scene[data-kind=ui-trend] .trend .plot {
  flex:none;height:var(--orbit-plotHeight);min-height:var(--orbit-plotHeight);
}
/* The carrier owns the outer border. Only a table footer has a divider. */
[data-divider=host] #jump-fields .orbit-pager{border-top:0!important}
[data-placement=standalone] #jump-fields .orbit-pager {
  border-top:0!important;background:var(--surface);border-radius:var(--panel-radius,14px);
}
[data-placement=inline] #catalog .kit-grid>article:not(.original-bare) {
  background:none;border:0;box-shadow:none;padding:0;
}
/* Only the trigger occupies toolbar space. Keep both endpoints legible when
   a cross-year date range must wrap inside a narrow filter column. */
[data-density=compact] #ck-period .kit-body {min-height:0;width:100%}
[data-density=compact] #ck-period .kit-body>:is(.ck-row,.ck-stripe) {display:none}
[data-density=compact] #ck-period .ck-period-open {
  min-height:var(--orbit-controlHeight,38px);padding-block:0;
  border-color:var(--line);background-color:var(--control);
}
[data-density=compact] #ck-period .ck-period-open b {white-space:normal;line-height:1.3}
[data-density=compact] #ck-period .ck-period-open:hover:enabled {border-color:var(--ck-edge)}
[data-density=compact] #ck-period .ck-dialog .ck-three:not(:empty) {
  margin-top:12px;grid-template-columns:repeat(auto-fit,minmax(76px,1fr));
}
[data-density=compact] #ck-period .ck-dialog .ck-three button {white-space:normal;overflow-wrap:anywhere}
.original-root[data-density=compact] .dc-stage {--dc-pad:15px;--dc-gap:12px;--dc-radius:16px}
/* Reserve one corner even when no previous-period line is available. */
[data-ledger] #dc-money .dc-account {
  grid-template-columns:minmax(0,1fr);min-width:0;white-space:normal;
  container:ledger / inline-size;
}
@container surface (470px <= width < 986px) {
  [data-ledger="4"] #dc-money {grid-template-columns:repeat(2,minmax(0,1fr))!important}
}
@container surface (290px <= width < 470px) {
  [data-ledger="4"][data-compact-pairs] #dc-money {grid-template-columns:repeat(2,minmax(0,1fr))!important}
  [data-ledger="4"][data-compact-pairs] #dc-money .dc-account {--dc-pad:10px;--cut:36px}
  [data-ledger="4"][data-compact-pairs] #dc-money .dc-account strong {font-size:clamp(16px,11cqi,19px)}
}
[data-ledger] #dc-money .dc-name {flex-wrap:wrap;gap:3px 9px;overflow-wrap:anywhere}
[data-ledger] #dc-money .dc-name small {display:inline}
[data-ledger] #dc-money strong {
  font-size:clamp(20px,10cqi,36px);overflow-wrap:anywhere;max-width:100%;
}
[data-ledger] #dc-money .dc-account>:last-child {
  max-width:calc(100% - var(--cut) + var(--dc-pad) - 2px);overflow-wrap:anywhere;
}
[data-ledger] #dc-money .dc-change {white-space:normal;flex-wrap:wrap}
[data-ledger][data-density=compact] #dc-money .dc-account {--cut:42px;gap:4px}
[data-ledger][data-density=compact] #dc-money strong {font-size:clamp(19px,9cqi,29px);margin-top:5px}
[data-ledger] #dc-money .dc-account[aria-pressed=true] {
  --dc-paper:color-mix(in srgb,var(--primary) 12%,var(--dc-flat));
}
/* Outline the union of the two rounded planes and the radial join.
   A rectangular background on the button fills in the concave corner. */
[data-ledger] #dc-money .dc-skin, [data-placement=inline] #card-cutout .dc-skin {
  filter:drop-shadow(0 0 1px color-mix(in srgb,var(--ink) 28%, transparent))
         drop-shadow(0 3px 5px color-mix(in srgb,var(--ink) 5%,transparent));
}
[data-ledger][data-placement=inline] .dc-stage {--dc-flat:color-mix(in srgb,var(--surface) 95%,var(--ink))}
@layer orbitShape {
  :is(#dc-money .dc-account,#card-cutout .dsx-face) {
    position:relative!important;isolation:isolate!important;
    background:none!important;box-shadow:none!important;border:0!important;
  }
  :is(#dc-money,#card-cutout) .dc-entry {
    position:absolute!important;inset:auto 0 0 auto!important;
    width:calc(var(--cut) - 8px)!important;height:auto!important;aspect-ratio:1!important;
    border-radius:50%!important;box-shadow:var(--dc-lift)!important;
  }
}
`;
export function createLibrary(catalog,packs) {
  const components=Object.create(null);
  const owners=new WeakMap();
  const workflow=packs.workflowPack?.createWorkflows({embedBusiness,bindBusinessForm:packs.business.bindBusinessForm});
  function start(meta,host,props,native=false) {
    // Workflows have their own child lifecycle. Also register their host so
    // switching between workflows and ordinary components disposes both ways.
    if(meta.workflow) instances.get(host)?.destroy();
    const instance=meta.workflow?workflow(meta.id,host,props):mountInto(host,meta,packs,props,native);
    const {element,destroy}=instance;
    owners.set(element,meta.id);
    if(meta.workflow) instances.set(host,instance);
    instance.destroy=()=>{
      owners.delete(element);
      if(meta.workflow && instances.get(host)===instance) instances.delete(host);
      destroy();
    };
    return instance;
  }
  for(const meta of catalog) {
    const component=(host,props)=>start(meta,host,props);
    component.meta=Object.freeze(meta);
    components[meta.id]=component;
  }
  function mount(id,host,props) {
    if(!components[id]) throw RangeError("未知组件 "+id);
    return components[id](host,props);
  }
  function embedBusiness(id,host,props) {
    const meta=components[id]?.meta;
    if(meta?.group!=="business" || meta.workflow) throw RangeError("请先导出对应的业务原件，完整流程使用 mount "+id);
    return start(meta,host,props,true);
  }
  const library={mount,embedBusiness,appearanceSizes,components:Object.freeze(components),catalog:Object.freeze(catalog)};
  return Object.defineProperty(library,"identify",{enumerable:true,value:element=>owners.get(element)});
}

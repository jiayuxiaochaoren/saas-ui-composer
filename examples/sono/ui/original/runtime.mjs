import { shared, styles, palettes, materials } from "./shared.mjs";

// All IDs, element lookups and document listeners belong to this instance.
// Native DOM methods are always called on their actual receiver.
const instances=new WeakMap();
const sheets=new WeakMap();
function styleRoot(root,view,css) {
  if ("adoptedStyleSheets" in root && view.CSSStyleSheet.prototype.replaceSync) {
    let cache=sheets.get(view);
    if (!cache) sheets.set(view,cache=new Map());
    root.adoptedStyleSheets=css.map(text=>{
      if (!cache.has(text)) {
        const sheet=new view.CSSStyleSheet();
        sheet.replaceSync(text);
        cache.set(text,sheet);
      }
      return cache.get(text);
    });
  } else {
    const style=root.ownerDocument.createElement("style");
    style.textContent=css.join("\n");
    root.prepend(style);
  }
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
    state=render({total:props.total??186,sizes,size,page,label:props.label,compact:props.compact});
    section.innerHTML=state.html;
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
  if(props.showTitle===false) {
    const h=section.querySelector("h3");
    h.classList.add("sr-only");
    section.querySelector("article").classList.add("original-bare");
  }
  return kit.bindItem ? kit.bindItem(section,id) : kit.bind(section);
}
function mountInto(host,meta,packs,initial={}) {
  if(host?.nodeType!==1) throw TypeError("组件需要一个专用的挂载元素");
  instances.get(host)?.destroy();
  const doc=host.ownerDocument, w=doc.defaultView;
  const element=doc.createElement("div");
  element.dataset.orbitItem=meta.id;
  element.style.minWidth="0";
  element.style.height="100%";
  const root=element.attachShadow({mode:"open"});
  const pack=packs[meta.group];
  const props={...initial};
  let disposed=false,release;
  const instance={element,root,update,destroy};
  function destroy(){
    if (disposed) return;
    disposed=true;
    try {release?.();} finally {
      if(instances.get(host)===instance) instances.delete(host);
      element.remove();
    }
  }
  function update(patch={}) {
    if (disposed) return;
    release?.();
    Object.assign(props,patch);
    const clean=[];
    let active=true;
    release=()=>{
      active=false;
      for(const fn of clean.splice(0).reverse()) fn();
    };
    const cleanup=fn=>{if(typeof fn==="function") clean.push(fn);};
    const emit=(type,detail={})=>{
      if (!active||props.disabled||(props.readOnly&&!(meta.id==="ui-detail"&&type==="close"))) return;
      element.dispatchEvent(new w.CustomEvent("orbit:"+type,{detail,bubbles:true,composed:true}));
      props.onEvent?.(type,detail);
    };
    root.innerHTML=`<div class="original-root"><div class="original-body" data-orbit data-view="catalog"><div class="original-content"><div id="catalog"><section class="lib-group" id="jump-${meta.group}"></section></div></div></div></div>`;
    const frame=root.firstElementChild, section=frame.querySelector("section");
    const theme=Object.hasOwn(palettes,props.theme)?props.theme:null;
    const mode=theme?palettes[theme].mode:props.mode||host.closest("[data-mode]")?.dataset.mode||palettes[host.closest("[data-palette]")?.dataset.palette]?.mode||"light";
    const palette=theme||host.closest("[data-palette]")?.dataset.palette||(mode==="dark"?"glass":"ink");
    Object.assign(frame.dataset,{mode,palette,density:props.density||"normal"});
    const preset=Object.hasOwn(palettes,palette)?palettes[palette]:palettes[mode==="dark"?"glass":"ink"];
    const inherited=w.getComputedStyle(host);
    for(const [k,v] of Object.entries(preset.tokens))
      if(theme||!inherited.getPropertyValue("--"+k).trim()) frame.style.setProperty("--"+k,v);
    for(const [k,v] of Object.entries(props.tokens||{})) if(/^[a-z][a-z0-9-]*$/.test(k)) frame.style.setProperty("--"+k,v);
    if(Number.isFinite(props.surfaceWidth)) frame.style.setProperty("--original-unit",props.surfaceWidth*.015+"px");
    // A read-only detail still needs to open and close. Its primary write action
    // is removed inside the renderer.
    section.inert=!!(props.disabled||(props.readOnly&&meta.id!=="ui-detail"));
    if(props.disabled) section.setAttribute("aria-disabled","true");
    styleRoot(root,w,[styles,pack.styles,materials,hostStyles]);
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
      if(target.dataset.receipt) emit("select",{id:target.dataset.receipt});
      else emit("open",{label:target.textContent.trim()});
    });
    cleanup(renderItem(section,meta,pack.create(env),env));
  }
  instances.set(host,instance);
  host.replaceChildren(element);
  try {update();} catch(e) {destroy();throw e;}
  return instance;
}
const hostStyles=`
.original-root,.original-body,.original-content,#catalog,.lib-group {min-width:0}
.original-body {min-height:0;margin:0;background:transparent;color:var(--ink);font:inherit}
.original-content {container:surface / inline-size}
.original-root,.original-body,.original-content,#catalog,#catalog>.lib-group,#catalog>.lib-group>.kit-grid {height:100%}
#jump-featured > :is(.live-income,#live-deal,.lib-panel),#jump-featured #live-deal>.lib-opportunity,
#jump-cards>.dc-stage:has(>.dc-overview),#jump-cards>.dc-stage>.dc-overview {height:100%}
#catalog>.lib-group {margin:0;padding:0}
#catalog .original-bare {padding:0;border:0;box-shadow:none;background:none}
.original-bare > h3.sr-only {position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
#catalog>.lib-group[aria-disabled=true] {opacity:.52}
`;
export function createLibrary(catalog,packs) {
  const components=Object.create(null);
  for(const meta of catalog) {
    const component=(host,props)=>mountInto(host,meta,packs,props);
    component.meta=Object.freeze(meta);
    components[meta.id]=component;
  }
  function mount(id,host,props) {
    if(!components[id]) throw RangeError("未知组件 "+id);
    return components[id](host,props);
  }
  return {mount,components:Object.freeze(components),catalog:Object.freeze(catalog)};
}

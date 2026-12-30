// Isolated mount, styled native embed and bare HTML share this renderer.
const ui = {
  icon: Scene.icon, esc: Scene.escape, render: renderBusiness,
  button(action, value, html, attrs = "") {
    return `<button type="button" data-shop="${Scene.escape(action)}" data-value="${Scene.escape(value)}" ${attrs}>${html}</button>`;
  }
};
export function renderBusiness(id, props = {}) {
  const draw = ["ui-trend","ui-donut","ui-progress","ui-ranking"].includes(id) ? plot : control;
  const markup = draw(id, props, ui);
  const region = props.region ? ` data-region="${Scene.escape(props.region)}"` : "";
  return markup.replace(/^(\s*<[a-z]+)/i, tag => tag + ` data-orbit-item="${id}"${region}`);
}
export function renderWorkflow(view,props={}) {
  return renderBusiness("ui-table",{...props,view});
}
function template(id, p) {
  const prefix=p._orbitPrefix;
  const nativeId=(field,suffix)=>field?{id:prefix+suffix,...field}:field;
  if(prefix) {
    if(id==="ui-search" || id==="ui-select") p=nativeId(p,id);
    if(id==="ui-filters") p={...p,search:nativeId(p.search,"query"),select:nativeId(p.select,"choice")};
  }
  const content=renderBusiness(id,p);
  const open = id==="ui-detail" && content && !p.embedded && !p.inner ? ui.button("show",0,ui.esc(p.triggerLabel || "查看详情"),'class="lime"') : "";
  return `<div ${prefix?'data-orbit-part="scene"':'id="scene"'} data-template="business" data-kind="${id}"><div class="${id==="ui-search"?"order-filters":"ui-frame"}">${open}${content}</div></div>`;
}

function matrixValue(group) {
  const fields=[...group.querySelectorAll('input')].filter(x=>!x.matches(':disabled'));
  const values=fields.map(x=>x.value===""?null:x.valueAsNumber);
  const total=Number(values.reduce((a,b)=>a+(b||0),0).toFixed(10));
  const {minTotal,maxTotal}=group.dataset;
  const message=minTotal!=null && total<Number(minTotal) ? "合计不能低于 "+minTotal :
    maxTotal!=null && total>Number(maxTotal) ? "合计不能超过 "+maxTotal : "";
  fields[0]?.setCustomValidity(message);
  const valid=!message && fields.every(x=>x.validity.valid);
  const output=group.querySelector("output");
  if(output) output.value=message||(valid?"合计 "+total:"请检查分项数值");
  return {total,valid,values};
}

// Use form.elements so a sticky footer outside the scrolling form participates
// as well. Only restore controls we locked; pre-disabled actions stay disabled.
function lockBusinessForm(form) {
  const active=Array.from(form.elements).filter(el=>el.matches(".orbit-actions button:enabled"));
  const groups=[form,...new Set(active.map(b=>b.closest(".orbit-actions")))];
  const previous=groups.map(el=>el.getAttribute("aria-busy"));
  for(const b of active)b.disabled=true;
  for(const el of groups)el.setAttribute("aria-busy","true");
  return ()=>{
    for(const b of active)b.disabled=false;
    groups.forEach((el,i)=>previous[i]===null?el.removeAttribute("aria-busy"):el.setAttribute("aria-busy",previous[i]));
  };
}

// Select, date and quantity fields participate in the host's native form.
// Snapshot and event callbacks use display units, conversion occurs on submit.
export function bindBusinessForm(form, options={}) {
  const controller=new AbortController(), {signal}=controller;
  const syncEditors=businessEditors.bind(form,signal);
  if(options.layout==="grid")businessEditors.grid(form,signal);
  const makeData=submitter=>new form.ownerDocument.defaultView.FormData(form,submitter);
  const stamp=data=>JSON.stringify([...data]);
  let initial=stamp(makeData()), pending=false;
  function refresh(event) {
    const groups=[...form.querySelectorAll("fieldset.orbit-matrix")].map(matrixValue);
    syncEditors();
    const data=makeData();
    options.onInput?.(data,{event,groups,dirty:stamp(data)!==initial});
    return groups;
  }
  form.addEventListener("input",refresh,{signal});
  form.addEventListener("reset",e=>queueMicrotask(()=>{if(!signal.aborted&&!e.defaultPrevented)refresh(e)}),{signal});
  if(options.onSubmit)form.addEventListener("submit",async event=>{
    event.preventDefault();
    if(pending || event.submitter?.disabled || form.getAttribute("aria-busy")==="true" ||
      options.ownerForm?.getAttribute("aria-busy")==="true")return;
    const groups=refresh(event);
    if(!form.reportValidity()||groups.some(g=>!g.valid))return;
    const snapshot=makeData(),raw=stamp(snapshot);
    const data=event.submitter?.name?makeData(event.submitter):snapshot;
    pending=true;
    const restore=[lockBusinessForm(form)];
    if(options.ownerForm && options.ownerForm!==form)restore.push(lockBusinessForm(options.ownerForm));
    const unlock=()=>restore.forEach(fn=>fn());
    signal.addEventListener("abort",unlock,{once:true});
    let failed=false;
    try {
      for(const el of Array.from(form.elements).filter(el=>el.matches('input[data-to-cents]:enabled') && el.name && el.value!=="")) {
        const cents=Math.round(el.valueAsNumber*100);
        if(data.getAll(el.name).length!==1 || !Number.isSafeInteger(cents) || Math.abs(cents/100-el.valueAsNumber)>1e-8)
          throw new Error("请检查金额字段名、范围和精度");
        data.set(el.name,String(cents));
      }
      const result=await options.onSubmit(data,{event,groups,signal});
      if(!signal.aborted && result!==false)initial=raw;
    }catch(error){
      if(!signal.aborted){
        failed=true;
        if(options.onError) options.onError(error);
        else throw error;
      }
    }finally{
      pending=false;
      signal.removeEventListener("abort",unlock);
      if(!signal.aborted) {
        unlock();
        if(failed)event.submitter?.focus();
      }
    }
  },{signal});
  refresh();
  return {refresh,dirty:()=>stamp(makeData())!==initial,
    destroy(){controller.abort()}};
}

// Only a host-provided request can produce a success or failure receipt.
export function bindBusinessActions(root,{onRequest,onSuccess,onError}) {
  if(typeof onRequest!=="function")throw new TypeError("请提供业务请求处理函数");
  const controller=new AbortController(), {signal}=controller;
  let finish;
  root.addEventListener("click",async event=>{
    const trigger=event.target.closest(".orbit-actions button[data-shop]");
    if(!trigger||trigger.disabled||finish)return;
    const group=trigger.closest(".orbit-actions");
    if(group.getAttribute("aria-busy")==="true")return;
    const request={action:trigger.dataset.shop,value:trigger.dataset.value,
      navigate:trigger.hasAttribute("data-navigation"),trigger,signal};
    const active=[...group.querySelectorAll("button:enabled")];
    finish=()=>{for(const b of active)b.disabled=false;group.setAttribute("aria-busy","false");finish=null};
    for(const b of active)b.disabled=true;
    group.setAttribute("aria-busy","true");
    try {
      const result=await onRequest(request);
      if(!signal.aborted && result!==false)onSuccess?.(result,request);
    }catch(error){
      if(signal.aborted)return;
      finish();
      trigger.focus();
      if(onError)onError(error,request);
      else throw error;
      return;
    }finally{finish?.()}
  },{signal});
  return ()=>{controller.abort();finish?.()};
}

function listen(section, id, input, emit) {
  const p={...input}, selector=q=>section.querySelector(q);
  const controller=new AbortController(), signal=controller.signal;
  const syncEditors=businessEditors.bind(section,signal);
  const on=(event,handler)=>section.addEventListener(event,handler,{signal});
  let timer;
  const feedback=selector('#feedback,[data-orbit-part="feedback"]');
  const gallery=selector('.orbit-workflow[data-gallery="balanced"]');
  if(gallery) {
    const count=gallery.querySelectorAll(":scope > .orbit-record").length;
    // Measure the actual host after sidebars, filters and scrollbars. Avoid a
    // one-card tail only when a neighbour count still supports readable cards.
    const balance=width=>{
      if(!width || !count)return;
      const gap=16, fits=n=>(width-gap*(n-1))/n;
      let n=Math.min(count,Math.max(1,Math.floor((width+gap)/(310+gap))));
      if(n>2 && count%n===1){
        if(fits(n+1)>=290)n++;
        else if(fits(n-1)<=435)n--;
      }
      gallery.style.setProperty("--gallery-columns",String(n));
    };
    const view=section.ownerDocument.defaultView, Observer=view.ResizeObserver;
    if(Observer){
      // A new column count changes height. Defer writes to the next frame so
      // WebKit need not deliver nested notifications in this resize cycle.
      let width=gallery.clientWidth, frame;
      const observer=new Observer(([entry])=>{
        if(width===entry.contentRect.width)return;
        width=entry.contentRect.width;
        view.cancelAnimationFrame(frame);
        frame=view.requestAnimationFrame(()=>balance(width));
      });
      observer.observe(gallery);
      signal.addEventListener("abort",()=>{observer.disconnect();view.cancelAnimationFrame(frame)},{once:true});
      balance(width);
    }
  }
  if (id==="ui-feedback" && p.inline) feedback.classList.add("preview");
  if (id==="ui-detail" && selector("dialog")) {
    const modal=selector("dialog");
    modal.addEventListener("close",()=>emit("close",{}),{signal});
    if(p.open && !section.inert) modal.showModal();
  }
  for(const group of section.querySelectorAll("fieldset.orbit-matrix")){
    matrixValue(group);
    group.querySelector("input")?.form?.addEventListener("reset",e=>queueMicrotask(()=>{
      if(!e.defaultPrevented&&!signal.aborted)matrixValue(group);
    }),{signal});
  }
  if (id==="ui-feedback" && (p.duration ?? 3400)>0 && p.text) {
    timer=setTimeout(()=>{
      feedback.textContent="";
      emit("dismiss",{});
    }, p.duration ?? 3400);
  }
  function valueOf(list, v) {
    const item=list?.find((x,i)=>String(typeof x==="object"?x.value:i)===v);
    return item!==undefined ? typeof item==="object"?item.value:Number(v) : v==="-1"?-1:v;
  }
  const keyOf=(row)=>typeof p.rowKey==="function"?p.rowKey(row):row[p.rowKey??"id"];
  function redraw(key,value) {
    section.innerHTML=template(id,p);
    p._orbitRendered?.();
    const focus=[...section.querySelectorAll("button")].find(b=>b.dataset.shop===key&&b.dataset.value===value);
    focus?.focus({preventScroll:true});
  }
  function dayTabStop(point) {
    const current=point.parentElement.querySelector('[tabindex="0"]');
    if(current && current!==point)current.tabIndex=-1;
    point.tabIndex=0;
  }
  on("input",({target:t})=>{
    if(t.type==="search") emit("change",id==="ui-search"?{value:t.value}:{key:t.id,value:t.value});
    else if(t.matches("input[data-kind]")){
      const group=t.closest("fieldset.orbit-matrix");
      emit("input",{key:t.name,value:t.type==="number"?(t.value===""?null:t.valueAsNumber):t.value,
        valid:t.validity.valid,...(group?matrixValue(group):{})});
    }
  });
  on("change",({target:t})=>{
    if(t.matches("input[data-kind]") && t.closest(".oe-editor")){
      emit("change",{key:t.name,value:t.type==="number"?(t.value===""?null:t.valueAsNumber):t.value,valid:t.validity.valid});
    }
    if(t.localName!=="select")return;
    const read=v=>valueOf(id==="ui-select"?p.choices:p.select?.choices,v);
    const value=t.multiple?Array.from(t.selectedOptions,o=>read(o.value)):read(t.value);
    emit("change",id==="ui-select"?{value}:{key:t.id,value});
  });
  on("click",e=>{
    const targetRow=e.target.closest("tr[data-id],.orbit-record[data-id]");
    const row=targetRow && section.contains(targetRow)?targetRow:null;
    const explicit=e.target.closest("[data-shop]");
    if(!explicit && e.target.closest("a,button,input,select,textarea,label,[contenteditable]"))return;
    // Clicking whitespace must never run an action from a multi-action cell.
    const b=explicit||row?.querySelector("button[data-shop]:not(.orbit-actions *)");
    if(!b||b.disabled||p.disabled)return;
    const {shop:action,value}=b.dataset;
    if(id==="ui-table"){
      const item=row&&p.rows.find(r=>tableCanRead(r)&&String(keyOf(r))===row.dataset.id);
      if(row && (!item || item.disabled))return;
      if(b.hasAttribute("data-navigation"))emit("navigate",{action,value});
      else if(p.readOnly||item?.readOnly){
        if(item && b.hasAttribute("data-row-select") && !b.closest(".orbit-actions"))
          emit("select",{id:keyOf(item),action});
      }
      else if(item && b.closest(".orbit-actions"))emit("request",{action,value,id:keyOf(item)});
      else if(item)emit("select",{id:keyOf(item),action});
      else emit("request",{action,value});
    }else if(b.hasAttribute("data-navigation"))emit("navigate",{action,value});
    else if(id==="ui-actions"||b.closest(".orbit-actions")){
      if(!p.readOnly)emit("request",{action,value});
    }else if(id==="ui-detail"){
      if(action==="show")selector("dialog").showModal();
      else if(action==="close"){
        const modal=selector("dialog");
        if(modal)modal.close();else emit("close",{});
      }
      else if(!p.readOnly)emit("request",{action,value:p.primary?.value??value});
    }else if(id==="ui-segment"){
      if(p.readOnly)return;
      const clear=p.allowClear===true && b.getAttribute("aria-pressed")==="true";
      const next=clear?"":valueOf(p.items,value);
      b.parentElement.querySelectorAll("button").forEach(t=>t.setAttribute("aria-pressed",String(!clear&&t===b)));
      if(p.variant==="counts")input.value=next;
      emit("change",{value:next});
    }else if(id==="ui-filters"){
      if(action==="clear") b.remove();
      else if(action==="reset"){
        const search=selector('input'), select=selector('select');
        if(search)search.value="";
        if(select)select.selectedIndex=select.multiple?-1:0;
        syncEditors();
        section.querySelectorAll('[data-shop=clear]').forEach(t=>t.remove());
      }
      emit(action,action==="clear"?{value}:{});
    }else if(["metric","sort","bars","compare"].includes(action)) {
      const key=action==="metric"?"index":action;
      p[key]=key==="compare"?b.getAttribute("aria-pressed")!=="true":key==="bars"?!!Number(value):Number(value);
      redraw(action,value);
      emit("change",{action,value:p[key]});
    }else if(action==="view")emit("open",{view:Number(value)});
    else {
      const items=action==="day"?p.days:p.items;
      const match=items?.find(item=>String(item.id)===value);
      if(id==="ui-trend" && action==="day" && match && !p.controlled && !p.readOnly) {
        // input is the instance's private copy. Keep the key across both local
        // chart-mode redraws and unrelated update(patch) calls from the host.
        p.selectedId=input.selectedId=match.id;
        const trend=b.closest(".trend");
        trend.dataset.oSelectedId=value;
        trend.querySelector('.points [aria-current]')?.removeAttribute("aria-current");
        b.setAttribute("aria-current","true");
        dayTabStop(b);
        const summary=trend.querySelector(".selected-point");
        if(summary)summary.innerHTML=selectedPoint(p,items.indexOf(match),ui.esc);
      }
      emit("select",{action,id:match?.id??value});
    }
  });
  if (id==="ui-segment" && p.variant==="counts") {
    on("keydown",e=>{
      const buttons=[...section.querySelectorAll(".segment button:enabled")];
      const i=buttons.indexOf(e.target), n=buttons.length;
      if (i<0 || e.altKey || e.ctrlKey || e.metaKey) return;
      const step=e.target.matches(":dir(rtl)")?-1:1;
      const index={Home:0,End:n-1,ArrowLeft:(i+n-step)%n,ArrowRight:(i+n+step)%n}[e.key];
      if (index!=null) { e.preventDefault();buttons[index].focus(); }
    });
  }
  if (id==="ui-trend") {
    const show=e=>{
      const t=e.target.closest("[data-shop=day]");
      if(!t || (e.type==="pointermove" && t.hasAttribute("data-preview")))return;
      const plot=t.closest(".points"), active=plot.querySelector("[data-preview]");
      // Re-rendering under a stationary mouse fires pointerover. Only actual
      // movement should take the readout away from the keyboard.
      if(e.type==="focusin"&&!t.matches(":focus-visible"))return;
      active?.removeAttribute("data-preview");
      t.setAttribute("data-preview","");
      if(e.type==="focusin")dayTabStop(t);
      placeHint({trigger:t,tip:t.querySelector(".day-tip"),plot,marks:t.querySelectorAll("i")});
    };
    on("pointermove",show); on("focusin",show);
    on("pointerout",e=>{
      const point=e.target.closest("[data-shop=day][data-preview]");
      if(point&&!point.contains(e.relatedTarget)&&!point.matches(":focus-visible"))point.removeAttribute("data-preview");
    });
    on("focusout",e=>{
      const points=e.target.closest(".points");
      e.target.closest("[data-shop=day]")?.removeAttribute("data-preview");
      if(points && !points.contains(e.relatedTarget))
        dayTabStop(points.querySelector("[aria-current]") || points.lastElementChild);
    });
    on("keydown",e=>{
      const t=e.target.closest("[data-shop=day]");
      if(!t)return;
      const dest={ArrowLeft:t.previousElementSibling,ArrowRight:t.nextElementSibling,
        Home:t.parentNode.firstElementChild,End:t.parentNode.lastElementChild}[e.key];
      if(dest){e.preventDefault();dest.focus();}
    });
  }
  return ()=>{controller.abort();clearTimeout(timer);selector("dialog[open]")?.close();};
}
export function create({originalProps:p,originalEmit:emit}) {
  return {
    renderItem:id=>template(id,p),
    bindItem:(section,id)=>listen(section,id,p,emit)
  };
}

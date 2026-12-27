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
  const open = id==="ui-detail" && !p.embedded && !p.inner ? ui.button("show",0,ui.esc(p.triggerLabel || "查看详情"),'class="lime"') : "";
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

// Select, date and quantity fields participate in the host's native form.
// Snapshot and event callbacks use display units, conversion occurs on submit.
export function bindBusinessForm(form, options={}) {
  const controller=new AbortController(), {signal}=controller;
  const makeData=()=>new form.ownerDocument.defaultView.FormData(form);
  const stamp=data=>JSON.stringify([...data]);
  let initial=stamp(makeData()), pending=false;
  function refresh(event) {
    const groups=[...form.querySelectorAll("fieldset.orbit-matrix")].map(matrixValue);
    const data=makeData();
    options.onInput?.(data,{event,groups,dirty:stamp(data)!==initial});
    return groups;
  }
  form.addEventListener("input",refresh,{signal});
  form.addEventListener("reset",e=>queueMicrotask(()=>{if(!signal.aborted&&!e.defaultPrevented)refresh(e)}),{signal});
  if(options.onSubmit)form.addEventListener("submit",async event=>{
    event.preventDefault();
    if(pending)return;
    const groups=refresh(event);
    if(!form.reportValidity()||groups.some(g=>!g.valid))return;
    const data=makeData(), raw=stamp(data);
    pending=true;
    form.setAttribute("aria-busy","true");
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
        event.submitter?.focus();
        if(options.onError) options.onError(error);
        else throw error;
      }
    }finally{
      pending=false;
      if(!signal.aborted)form.removeAttribute("aria-busy");
    }
  },{signal});
  refresh();
  return {refresh,dirty:()=>stamp(makeData())!==initial,
    destroy(){controller.abort();if(pending)form.removeAttribute("aria-busy")}};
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
  const on=(event,handler)=>section.addEventListener(event,handler,{signal});
  let timer;
  const feedback=selector('#feedback,[data-orbit-part="feedback"]');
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
  on("input",({target:t})=>{
    if(t.type==="search") emit("change",id==="ui-search"?{value:t.value}:{key:t.id,value:t.value});
    else if(t.matches("input[data-kind]")){
      const group=t.closest("fieldset.orbit-matrix");
      emit("input",{key:t.name,value:t.type==="number"?(t.value===""?null:t.valueAsNumber):t.value,
        valid:t.validity.valid,...(group?matrixValue(group):{})});
    }
  });
  on("change",({target:t})=>{
    if(t.localName!=="select")return;
    const value=valueOf(id==="ui-select"?p.choices:p.select?.choices,t.value);
    emit("change",id==="ui-select"?{value}:{key:t.id,value});
  });
  on("click",e=>{
    const targetRow=e.target.closest("tr[data-id],.orbit-record[data-id]");
    const row=targetRow && section.contains(targetRow)?targetRow:null;
    const explicit=e.target.closest("[data-shop]");
    if(!explicit && e.target.closest("a,button,input,select,textarea,label,[contenteditable]"))return;
    // Clicking whitespace must never run an action from a multi-action cell.
    const b=explicit||row?.querySelector("button[data-shop]:not(.orbit-actions *)");
    if(!b||b.disabled)return;
    const {shop:action,value}=b.dataset;
    if(b.hasAttribute("data-navigation"))emit("navigate",{action,value});
    else if(id==="ui-table"){
      const item=row&&p.rows.find(r=>String(keyOf(r))===row.dataset.id);
      if(item && b.closest(".orbit-actions"))emit("request",{action,value,id:keyOf(item)});
      else if(item)emit("select",{id:keyOf(item),action});
      else emit("request",{action,value});
    }else if(id==="ui-actions"||b.closest(".orbit-actions")){
      if(!p.readOnly)emit("request",{action,value});
    }else if(id==="ui-detail"){
      if(action==="show")selector("dialog").showModal();
      else if(action==="close"){
        const modal=selector("dialog");
        if(modal)modal.close();else emit("close",{});
      }
      else if(!p.readOnly)emit("request",{action,value:p.primary?.value??value});
    }else if(id==="ui-segment"){
      b.parentElement.querySelectorAll("button").forEach(t=>t.setAttribute("aria-pressed",String(t===b)));
      emit("change",{value:valueOf(p.items,value)});
    }else if(id==="ui-filters"){
      if(action==="clear") b.remove();
      else if(action==="reset"){
        const search=selector('input'), select=selector('select');
        if(search)search.value="";
        if(select)select.selectedIndex=0;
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
      emit("select",{action,id:match?.id??value});
    }
  });
  if (id==="ui-trend") {
    const show=e=>{
      const t=e.target.closest("[data-shop=day]");
      if(t)placeHint({trigger:t,tip:t.querySelector(".day-tip"),plot:t.closest(".points"),marks:t.querySelectorAll("i")});
    };
    on("pointerover",show); on("focusin",show);
    on("keydown",e=>{
      const t=e.target.closest("[data-shop=day]");
      if(!t)return;
      const dest={ArrowLeft:t.previousElementSibling,ArrowRight:t.nextElementSibling,
        Home:t.parentNode.firstElementChild,End:t.parentNode.lastElementChild}[e.key];
      if(dest){e.preventDefault();t.tabIndex=-1;dest.tabIndex=0;dest.focus();}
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

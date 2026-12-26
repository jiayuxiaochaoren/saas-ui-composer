// Two integration paths, one renderer. A native table/form keeps its own column
// layout and delegated events. Isolated mounts add behaviour and scoped styles.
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
function template(id, p) {
  const content=renderBusiness(id,p);
  const open = id==="ui-detail" ? ui.button("show",0,ui.esc(p.triggerLabel || "查看详情"),'class="lime"') : "";
  return `<div id="scene" data-template="business" data-kind="${id}"><div class="${id==="ui-search"?"order-filters":"ui-frame"}">${open}${content}</div></div>`;
}

function listen(section, id, input, emit) {
  const p={...input}, selector=q=>section.querySelector(q);
  const controller=new AbortController(), signal=controller.signal;
  const on=(event,handler)=>section.addEventListener(event,handler,{signal});
  let timer;
  if (id==="ui-feedback" && p.inline) selector("#feedback").classList.add("preview");
  if (id==="ui-detail") {
    const modal=selector("dialog");
    modal.addEventListener("close",()=>emit("close",{}),{signal});
    if(p.open && !section.inert) modal.showModal();
  }
  if (id==="ui-feedback" && (p.duration ?? 3400)>0 && p.text) {
    timer=setTimeout(()=>{
      selector("#feedback").textContent="";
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
    const focus=[...section.querySelectorAll("button")].find(b=>b.dataset.shop===key&&b.dataset.value===value);
    focus?.focus({preventScroll:true});
  }
  on("input",({target:t})=>{
    if(t.type==="search") emit("change",id==="ui-search"?{value:t.value}:{key:t.id,value:t.value});
  });
  on("change",({target:t})=>{
    if(t.localName!=="select")return;
    const value=valueOf(id==="ui-select"?p.choices:p.select?.choices,t.value);
    emit("change",id==="ui-select"?{value}:{key:t.id,value});
  });
  on("click",e=>{
    const row=e.target.closest("tr[data-id]");
    const b=e.target.closest("[data-shop]")||row?.querySelector("button[data-shop]");
    if(!b||b.disabled)return;
    const {shop:action,value}=b.dataset;
    if(id==="ui-table"){
      const item=row&&p.rows.find(r=>String(keyOf(r))===row.dataset.id);
      if(item)emit("select",{id:keyOf(item),action});
      else emit("request",{action,value});
    }else if(id==="ui-detail"){
      if(action==="show")selector("dialog").showModal();
      else if(action==="close")selector("dialog").close();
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

(() => {
  "use strict";
  const modes=OrbitDesignModes, el=id=>document.getElementById(id);
  const urls={agent:"agent.html?run=R-260618-1024#workspace",project:"project.html?project=p1#board",launch:"launch.html?days=30#overview"};
  const scene=el("scene"), info=el("info"), pin=el("pin"), details=el("details");
  const icons={
    classic:"M3 3h14v14H3zM3 8h14M8 8v9",
    modern:"M3 4h14v12H3zM8 4v12M8 10h9",
    brand:"M10 2l8 6-8 10L2 8zM2 8h16M10 2l4 6-4 10L6 8z",
    explore:"M10 2l2.3 5.7L18 10l-5.7 2.3L10 18l-2.3-5.7L2 10l5.7-2.3z",
    info:"M10 18a8 8 0 1 0 0-16 8 8 0 1 0 0 16ZM10 9v5M10 6v.15",
    lock:"M4 9h12v9H4zM6 9V6a4 4 0 0 1 8 0v3M10 13v1",
    open:"M4 9h12v9H4zM6 9V6a4 4 0 0 1 8 0M10 13v1"
  };
  const icon=k=>`<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" width="16" height="16" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`;
  const start=new URLSearchParams(location.search);
  let current, timer;
  const frames=new Map(), origin=location.protocol==="file:"?"*":location.origin;
  const storageKey=id=>"orbit.template-modes.v1:"+location.pathname+":"+id;
  const label=k=>modes.labels[k];
  function announce(text){
    clearTimeout(timer);el("notice").textContent=text;
    timer=setTimeout(()=>el("notice").textContent="",2400);
  }
  function refresh(){
    const {id,route,requested,locked}=current;
    const mode=modes.forTemplate(id,route,requested);
    for (const button of el("switches").children)
      button.setAttribute("aria-pressed",button.dataset.mode===requested);
    info.innerHTML=icon("info")+`<span>${mode.reduced?"本页 · "+mode.name:locked&&locked!==requested?"临时试用":"模式说明"}</span>`;
    info.setAttribute("aria-label",mode.reduced?"本页采用"+mode.name+"，查看原因":"查看本页模式");
    info.classList.toggle("active",mode.reduced);
    pin.innerHTML=icon(locked?"lock":"open")+`<span>${locked?"已锁定":"锁定模式"}</span>`;
    pin.setAttribute("aria-pressed",!!locked);
    pin.title=locked?"解除当前模板的锁定 · "+label(locked):"为当前模板锁定"+label(requested);
    pin.setAttribute("aria-label",pin.title);
    details.innerHTML=`<strong>${mode.reduced?label(requested)+" → ":""}${mode.name}</strong>
      <p>${mode.reduced?mode.reason+"。":""}${mode.guidance}</p>
      <p>${locked?"本模板已锁定「"+label(locked)+"」。试用其他模式不会覆盖锁定值。":"锁定后，重新打开当前模板会沿用所选模式。其他模板独立设置。"}</p>
      ${locked && locked!==requested?'<button id="restore">恢复'+label(locked)+'</button>':""}`;
    if(el("restore"))el("restore").onclick=()=>{change(locked);hide();info.focus()};
    document.title=scene.selectedOptions[0].text+" · "+mode.name+" · Orbit";
  }
  function sync(){
    current.frame.contentWindow.postMessage({modeLab:"apply",requested:current.requested},origin);
  }
  function change(key){
    current.requested=key;sync();refresh();
  }
  function show(id,override){
    if(!Object.hasOwn(urls,id))id="agent";
    if(current)current.frame.hidden=true;
    scene.value=id;
    if(!frames.has(id)){
      let locked=null;
      try{const value=localStorage.getItem(storageKey(id));if(modes.valid(value))locked=value}catch{}
      const requested=modes.valid(override)?override:locked||"modern";
      const frame=document.createElement("iframe"),url=new URL(urls[id],location.href);
      url.searchParams.set("modeLab","1");url.searchParams.set("designMode",requested);
      frame.src=url.href;frame.title=scene.selectedOptions[0].text;
      frame.addEventListener("load",()=>{if(current?.frame===frame)sync()});
      current={id,locked,requested,frame,route:""};
      frames.set(id,current);
      el("stage").append(frame);
    }else{
      current=frames.get(id);current.frame.hidden=false;sync();
    }
    refresh();
  }
  function hide(){details.hidden=true;info.setAttribute("aria-expanded","false")}
  el("switches").innerHTML=Object.entries(modes.labels).map(([key,name])=>`<button data-mode="${key}">${icon(key)}${name}</button>`).join("");
  el("switches").onclick=e=>{
    const b=e.target.closest("button");
    if(b){change(b.dataset.mode);hide()}
  };
  info.onclick=()=>{details.hidden=!details.hidden;info.setAttribute("aria-expanded",!details.hidden)};
  document.addEventListener("pointerdown",e=>{if(!info.contains(e.target)&&!details.contains(e.target))hide()});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!details.hidden){hide();info.focus()}});
  addEventListener("blur",()=>{if(document.activeElement?.tagName==="IFRAME")hide()});
  pin.onclick=()=>{
    const {id,locked,requested}=current;
    try{
      if(locked)localStorage.removeItem(storageKey(id));
      else localStorage.setItem(storageKey(id),requested);
    }catch{announce("本机暂时无法保存，仍可切换预览");return}
    current.locked=locked?null:requested;
    const url=new URL(location.href);
    if(url.searchParams.has("mode")){
      url.searchParams.delete("mode");
      history.replaceState(null,"",url);
    }
    refresh();hide();announce(locked?"已解除锁定":"已为"+scene.selectedOptions[0].text+"锁定「"+label(requested)+"」");
  };
  window.addEventListener("message",e=>{
    if(!current || e.source!==current.frame.contentWindow ||
      (e.origin!==location.origin && !(location.protocol==="file:" && e.origin==="null")) ||
      e.data?.modeLab!=="rendered" || e.data.template!==current.id ||
      e.data.requested!==current.requested || typeof e.data.route!=="string")return;
    current.route=e.data.route; refresh();
  });
  scene.onchange=()=>{
    show(scene.value);hide();
    const url=new URL(location.href);url.searchParams.set("scene",current.id);url.searchParams.delete("mode");
    history.replaceState(null,"",url);
  };
  show(start.get("scene"),start.get("mode"));
})();

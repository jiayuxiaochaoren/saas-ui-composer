let timer;
function notify(text){
  const n=$("#notice");n.textContent=text;n.classList.add("on");
  clearTimeout(timer);timer=setTimeout(()=>n.classList.remove("on"),2900);
}
function save(){
  const next=JSON.stringify(db);
  try{localStorage.setItem(storageKey,next);revision=next}
  catch{notify("无法保存到浏览器，仅在本页保留")}
}
function requireWriter(){
  if(state.readonly)throw Error("当前身份仅可查看");
  if(stored(storageKey)!==revision){
    revision=stored(storageKey);db=restore(revision);box.close();render();
    throw Error("另一页面已更新记录，请重新核对");
  }
}
function setURL(push=false){
  const u=new URL(location.href);
  u.searchParams.set("view",state.view);
  for(const k of ["compare","run","step"]) {
    if(state[k])u.searchParams.set(k,state[k]);
    else u.searchParams.delete(k);
  }
  u.hash=state.page;
  const method=push?"pushState":"replaceState";
  history[method]({from:state.from}, "", u);
}
function closeNav(){
  document.body.classList.remove("menu");
  $("#desk").inert=false;
}
function route(){
  const p=new URLSearchParams(location.search), key=location.hash.slice(1);
  const v=p.get("view"),other=p.get("compare");
  state.page=Object.hasOwn(pages,key)?key:"workspace";
  state.view=Object.hasOwn(views,v)?v:"A";
  state.compare=!prismModeLab&&Object.hasOwn(views,other)&&v!==other?other:null;
  state.run=runBy(p.get("run"))?.id||db.runs[0].id;
  const r=current();
  state.step=r.steps.find(s=>s.id===p.get("step"))?.id||null;
  state.from=history.state?.from||null;
  state.detail=focusStep(r).status==="review"?"input":"output";
  state.tab="chat";
  closeNav();box.close();render();
}
function navigate(page,id,back,stepId){
  const prev=state.page;
  box.close();closeNav();
  state.page=page;
  state.from=page==="workspace"&&prev!=="workspace"?prev:null;
  if(id&&runBy(id)){
    state.run=id;state.step=stepId||null;state.tab="chat";
    state.detail=focusStep(current()).status==="review"?"input":"output";
  }
  setURL(true);render();
  if(back&&$(".rec")){
    const locator=$$(".rec [data-id]").find(e=>e.dataset.id===state.run);
    if(locator){locator.focus();return}
  }
  window.scrollTo(0,0);$("#main").focus({preventScroll:true});
  if($(".messages")){
    const active=$(".messages .turn[data-run='"+current().id+"']");
    $(".messages").scrollTop=active?.offsetTop||0;
  }
}
const darkKey="orbit-prism-theme";
function theme(value){
  document.documentElement.dataset.theme=value;
  try{localStorage.setItem(darkKey,value)}catch{}
}
function choose(v,secondary){
  if(secondary){
    if(state.view===v)state.view=state.compare;
    state.compare=v;
  }else{
    if(state.compare===v)state.compare=state.view;
    state.view=v;
  }
  setURL();render();
  const active=$$(".lens .segments")[secondary?1:0];
  $('[aria-pressed="true"]',active)?.focus({preventScroll:true});
}
function chooseStep(step,control){
  if(!step)return;
  state.step=step.id;
  state.detail=step.status==="review"?"input":"output";
  const host=control?.closest(".lens");
  const parent=host?'.lens[data-view="'+host.dataset.view+'"]':'.trace';
  setURL();render();
  const target=$(parent+' button[data-step="'+step.id+'"]');
  target?.focus({preventScroll:true});

}
function preview(stepId){
  const r=current(),item=r.steps.find(s=>s.id===stepId);
  $$(".workspace [data-step]").forEach(n=>n.classList.toggle("preview",n.dataset.step===stepId));
  const s=item||focusStep(r);
  $$(".peek").forEach(n=>n.innerHTML=icon("cursor-click",15)+esc(s.name)+" · "+label(s.status)+(item&&s.ms!=null?" · "+duration(s.ms):""));
}
function pop(title,content,operation="",id="",submit="确定"){
  const submitRow=operation?`<footer class="actions">${btn("close","取消","","sub")}<button class="btn primary" type="submit">${submit}</button></footer>`:"";
  box.innerHTML=`<form data-operation="${operation}" data-id="${esc(id)}"><header class="row between"><h2 id="box-title">${esc(title)}</h2>${iBtn("close","x","关闭")}</header><div class="dialog-body">${content}<p class="error" role="alert"></p></div>${submitRow}</form>`;
  if(!box.open)box.showModal();
  $(".dialog-body",box).scrollTop=0;
  $("input,textarea",box)?.focus();
}
function snapshot(r){
  return `<div class="row between"><strong>${esc(r.title)}</strong>${badge(r.status)}</div><small>${r.id}　${esc(agentBy(r.agentId).name)}　${r.created}</small>`;
}
function startForm(id,parent){
  const a=agentBy(id)||db.agents[0];
  const title=parent?.title||"",prompt=parent?.prompt||"";
  pop(parent?"修改任务":"新建任务",`<label>执行智能体<select name="agentId" aria-label="执行智能体">${options(agentOptions(),a.id)}</select></label>
   <label>任务名称<input name="title" maxlength="60" value="${esc(title)}" placeholder="可选，留空时取任务要求的首行"></label>
   <label>任务要求<textarea name="prompt" required maxlength="600" rows="5" placeholder="例如，整理本周三家竞品的定价和功能变化">${esc(prompt)}</textarea></label>
   <div id="examples" class="examples"></div><p id="target-name" class="subtext"></p>
   <small>在本机用匹配的示例数据模拟执行，发出群消息前需人工确认。不会连接外部服务。</small>`,
   "create",parent?.threadId||"","开始运行");
  fillExamples(a.id);
  $("textarea",box).focus();
}
function fillExamples(id){
  $("#target-name").textContent="模拟发送至飞书群「"+agentBy(id).target+"」";
  $("#examples").innerHTML=db.runs.filter(r=>r.agentId===(agentBy(id)?.workflow||id)&&r.title===r.topic).slice(-3).map(r=>btn("example",r.title,"plus","sub small",`data-id="${r.id}"`)).join("");
}
function runHits(rows,toolId){
  return rows.length?rows.map(r=>{
    const step=r.steps.find(s=>s.toolId===toolId);
    const sub=step ? [step.name,step.attempts+" 次",duration((step.ms||0)+(step.previous?.ms||0)),fmt((step.tokens||0)+(step.previous?.tokens||0))+" Tokens"].join(" · ") : agentBy(r.agentId).name+" · "+shortDate(r.created);
    return `<button class="result" data-act="open" data-id="${r.id}" data-source-step="${step?.id||""}">${token(agentBy(r.agentId))}<span><b>${esc(r.title)}</b><small>${sub}</small></span>${badge(step?.status||r.status)}</button>`;
  }).join(""):empty("暂无匹配记录");
}
let hitSource=()=>[],hitPage=1,hitTool;
function hits(rows,search=false,toolId){
  hitTool=toolId;
  hitSource=()=>rows;
  hitPage=1;
  return (search?findField("lookup","搜索任务、运行编号或智能体"):"")+'<div id="hits">'+hitList()+'</div>';
}
function hitList(){
  const q=$("#lookup")?.value.trim().toLowerCase();
  const rows=hitSource().filter(r=>!q||[r.title,r.id,agentBy(r.agentId).name,r.prompt].join(" ").toLowerCase().includes(q));
  const pager=orbitPagination({total:rows.length,page:hitPage,sizes:[6],label:"关联运行",compact:true});
  return runHits(rows.slice(pager.start,pager.end),hitTool)+ (rows.length>6?pager.html:"");
}
function openDialog(action,id,control){
  const r=runBy(id)||current(),a=agentBy(id),t=toolBy(id),s=focusStep(r);
  const doc=`<div class="doc">${esc(r.artifact)}</div>`;
  const note=`<small>本地模拟 · 不连接飞书，不会发送真实消息。</small>`;
  switch(action){
    case "profile":return pop("棱镜 · 本地演示",`<p>林清 · 增长运营组</p>
     <p>内置 24 条虚构运行。任务内容来自本地样例，所有修改只保存在当前浏览器。重置会清除本机新增任务和修改。</p>
     ${fixedRead?"<p>由只读入口进入，不能修改演示数据。</p>":btn("role",state.readonly?"切换为任务运营专员":"以只读身份查看","eye","sub")+btn("reset","重置演示数据","arrow-counter-clockwise","sub",lock())}`);
    case "reset":return pop("重置本机演示数据","<p>将恢复内置任务、智能体配置与工具状态。本机新增运行和草稿会被清除。</p>","resetDb","","确认重置");
    case "find":return pop("查找运行",hits(db.runs,true));
    case "new":case "revise":return startForm(action==="new"?id:r.agentId,action==="revise"?r:null);
    case "more":return pop("任务操作",snapshot(r)+btn("revise","编辑副本并重新发起","note-pencil","sub",`data-id="${r.id}" ${lock()}`)+btn("copy","复制任务要求","copy","sub")+(r.artifact?btn("download","下载交付物","download-simple","sub",`data-id="${r.id}"`):""));
    case "inspect":return pop("调用详情",snapshot(r)+`<h3>${s.name} · ${toolBy(s.toolId).name}</h3><p class="subtext">${s.id} · ${label(s.status)} · ${s.at||"—"}</p><p>${duration(s.ms)} · ${s.tokens??"—"} Tokens · ${s.attempts} 次调用</p>
     <h3>调用参数</h3><div class="doc">${esc(s.input||"尚未生成")}</div>
     <h3>执行回执</h3><div class="doc">${esc(s.output||"暂无回执")}</div>
     ${s.previous?`<h3>上次尝试</h3><p>${s.previous.at} · ${duration(s.previous.ms)} · ${esc(s.previous.output)}</p>`:""}`);
    case "file":return pop("交付物预览",snapshot(r)+doc+btn("download","下载文本","download-simple","sub",`data-id="${r.id}"`));
    case "approve":return pop("复核发送内容",snapshot(r)+`<p>飞书消息　→　<strong>${esc(r.target)}</strong></p>`+doc+note,"approve",r.id,"确认模拟发送");
    case "reject":return pop("退回任务",snapshot(r)+'<label>退回原因<textarea name="reason" required rows="4" maxlength="300" placeholder="需要补充或更正的内容"></textarea></label>',"reject",r.id,"确认退回");
    case "addAgent": {
      const base=db.agents.filter(v=>!v.workflow);
      return pop("新建智能体",`<label>智能体名称<input name="name" required maxlength="18" placeholder="例如，产品情报助手"></label>
        <label>沿用工作流<select name="workflow">${options(Object.fromEntries(base.map(x=>[x.id,x.name])),base[0].id)}</select></label>
        <small>工作流决定示例数据和调用工具。切换时会更新默认指令和目标群。</small>
        <label>执行指令<textarea name="prompt" required rows="4" maxlength="600">${esc(base[0].prompt)}</textarea></label>
        <label>模拟飞书群<input name="target" required maxlength="32" value="${esc(base[0].target)}"></label>`,
        "addAgent","","创建智能体");
    }
    case "edit":return pop("智能体配置",`<div class="row">${token(a)}<b>${esc(a.name)}</b></div><p>${esc(a.description)}</p><label>模拟飞书群<input name="target" required maxlength="32" value="${esc(a.target)}" ${lock()}></label><label>执行指令<textarea name="prompt" required maxlength="600" rows="5" ${lock()}>${esc(a.prompt)}</textarea></label>
      <p>调用顺序</p><div class="toolchain">${a.toolIds.map(k=>`<span>${icon(toolGlyph[toolBy(k).kind],16)}${toolBy(k).name}${toolBy(k).enabled?"":"（已停用）"}</span>`).join("")}</div><small>指令从下次运行生效，已发起任务保留原始参数。</small>`,state.readonly?"":"edit",id,"保存指令");
    case "toggle":return pop((t.enabled?"停用":"启用")+t.name,`<p>关联智能体　${db.agents.filter(v=>v.toolIds.includes(id)).map(v=>esc(v.name)).join("、")}</p><p>${t.enabled?"后续调用将被阻止，可在恢复工具后从失败步骤重试。":"允许新的工具调用。已有失败任务仍需手动重试。"}历史记录会保留。</p>`,"toggle",id,t.enabled?"确认停用":"确认启用");
    case "day":return pop(control.dataset.value+" · 运行明细",hits(db.runs.filter(x=>x.created.startsWith(control.dataset.value)&&(!state.agentFilter||state.agentFilter===x.agentId))));
    case "tool":{
      const rows=db.runs.filter(x=>(!control.dataset.report||!state.agentFilter||x.agentId===state.agentFilter)&&x.steps.some(st=>st.toolId===id&&st.attempts));
      return pop(t.name+" · 调用明细",`<p>${t.description}</p><small>${t.enabled?"已启用":"已停用"}　涉及 ${rows.length} 条运行</small>`+hits(rows,false,t.id));
    }
  }
}
function download(title,text){
  const a=document.createElement("a");
  a.download=title.replace(/[\\/:*?"<>|]/g,"_")+".txt";
  a.href=URL.createObjectURL(new Blob(["\uFEFF",text],{type:"text/plain;charset=utf-8"}));
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}
function complete(r,msg){
  save();box.close();
  if(state.run===r?.id){state.step=null;state.detail=r.status==="review"?"input":"output";setURL()}
  render();notify(msg);schedule();
}
function launch(values){
  requireWriter();
  const r=PrismData.create(db,values);
  save();navigate("workspace",r.id);schedule();
}
function submit(form){
  const data=Object.fromEntries(new FormData(form));
  const {operation:op,id}=form.dataset;
  if(form.id==="composer"){
    const r=current();
    const prompt=data.message.trim();
    if(!prompt||r.status==="running")return;
    launch({agentId:r.agentId,prompt,threadId:r.threadId});delete state.drafts[r.id];return;
  }
  if(!op)return;
  requireWriter();
  if(op==="create")return launch({...data,threadId:id||undefined});
  if(op==="addAgent"){
    PrismData.addAgent(db,data);state.profiles=1;
    return complete(null,"智能体已创建，可以发起任务");
  }
  if(op==="edit"){
    if(!data.prompt.trim()||!data.target.trim())throw Error("请填写目标群和执行指令");
    agentBy(id).target=data.target.trim();
    agentBy(id).prompt=data.prompt.trim();
    return complete(null,"执行指令已更新");
  }
  if(op==="toggle"){
    const t=toolBy(id);
    t.enabled=!t.enabled;
    return complete(null,t.name+(t.enabled?"已启用":"已停用"));
  }
  if(op==="resetDb"){
    db=PrismData.seed();state.drafts={};state.profiles=1;state.runs=blankFilter();state.reviews=blankFilter();state.agentFilter="";
    save();navigate("workspace",db.runs[0].id);notify("已恢复演示数据");return;
  }
  if(op==="reject"&&!data.reason.trim())throw Error("请填写退回原因");
  const r=PrismData.decide(db,id,op==="approve",data.reason);
  complete(r,r.status==="failed"?pending(r).output:op==="approve"?"模拟发送完成，回执已更新":"已退回，未发送");
}
let ticker;
function schedule(){
  clearTimeout(ticker);
  if(state.readonly||!db.runs.some(r=>r.status==="running"))return;
  ticker=setTimeout(()=>{
    try{
      requireWriter();
      for(const r of db.runs.filter(x=>x.status==="running"))PrismData.tick(db,r.id);
      save();
      if(!state.step)state.detail=current().status==="review"?"input":"output";
      render();
    }catch(e){notify(e.message)}
    schedule();
  },950);
}

function clickAction(e) {
  const link=e.target.closest('a[href^="#"]');
  if(link&&Object.hasOwn(pages,link.hash.slice(1))&&!e.metaKey&&!e.ctrlKey){
    e.preventDefault();navigate(link.hash.slice(1));return;
  }
  const el=e.target.closest("[data-act],[data-page-to]");
  if(!el||el.disabled)return;
  const {act,id,value,step,pageTo,view}=el.dataset;
  if(pageTo){
    if(el.closest("dialog")){
      hitPage=+pageTo;$("#hits").innerHTML=hitList();$(".dialog-body").scrollTop=0;
    }else if(state.page==="agents"){
      state.profiles=+pageTo;render();window.scrollTo(0,0);
    }else{
      state[state.page].page=+pageTo;render();window.scrollTo(0,0);$(".record-name")?.focus({preventScroll:true});
    }
    return;
  }
  const r=runBy(id)||current();
  switch(act){
    case "collapse":
      if(matchMedia("(max-width:860px)").matches){
        if(document.body.classList.contains("menu"))closeNav();
        else{document.body.classList.add("menu");$("#desk").inert=true;$("#rail button").focus()}
      }else document.body.classList.toggle("is-compact");
      break;
    case "close":box.close();break;
    case "theme":theme(document.documentElement.dataset.theme==="dark"?"light":"dark");render();break;
    case "role":
      if(fixedRead)return;
      state.readonly=!state.readonly;box.close();render();schedule();break;
    case "open":navigate("workspace",id,false,el.dataset.sourceStep);break;
    case "back":navigate(state.from||"runs",null,true);break;
    case "jump":$("#trace").scrollIntoView({block:"start"});$('#trace .step[aria-pressed="true"]').focus({preventScroll:true});break;
    case "step":chooseStep(r.steps.find(s=>s.id===step),el);break;
    case "view":case "second":choose(view,act==="second");break;
    case "compare":
      state.compare=state.compare?null:state.view==="A"?"B":"A";
      setURL();render();$('.lens [data-act="compare"]').focus({preventScroll:true});break;
    case "metric":state.metric=state.metric==="ms"?"tokens":"ms";prismModeLab?replaceModeLens():render();break;
    case "detail":case "tab":case "report":
      state[act]=value;render();$('[data-act="'+act+'"][aria-pressed=true]').focus({preventScroll:true});break;
    case "clear":state[state.page]=blankFilter();render();break;
    case "history":state.runs={...blankFilter(),agent:id};navigate("runs");break;
    case "manage":state.tools="";navigate("tools");break;
    case "retry":case "verify":
      requireWriter();complete(PrismData[act](db,r.id),act==="retry"?"已从失败步骤继续":"查证完成，未重复发送");break;
    case "export":{
      const lines=filtered(state.page).map(x=>[x.id,x.title.replace(/\s+/g," "),agentBy(x.agentId).name,x.created,label(x.status),subtotal(x,"tokens"),subtotal(x,"ms")].join("\t"));
      download("运行记录",["运行编号\t任务名\t智能体\t发起时间\t状态\tTokens\t调用耗时(ms)",...lines].join("\n"));break;
    }
    case "download":download(r.title,r.artifact);break;
    case "copy":
      if(navigator.clipboard)navigator.clipboard.writeText(r.prompt).then(()=>{box.close();notify("任务要求已复制")}).catch(()=>pop("复制任务要求",`<textarea readonly rows="5">${esc(r.prompt)}</textarea>`));
      else pop("复制任务要求",`<textarea readonly rows="5">${esc(r.prompt)}</textarea>`);
      break;
    case "example":{
      const chosen=agentBy($("select[name=agentId]",box).value);
      $('textarea[name=prompt]',box).value=r.prompt.replaceAll(r.target,()=>chosen.target);break;
    }
    default:openDialog(act,id,el);
  }
}
function showError(e){
  if(box.open)$(".error",box).textContent=e.message;else notify(e.message);
}
document.addEventListener("click",e=>{try{clickAction(e)}catch(error){showError(error)}});
document.addEventListener("submit",e=>{e.preventDefault();try{submit(e.target)}catch(error){showError(error)}});
function inputChanged({target:t,isComposing}){
  if(t.name==="message"){state.drafts[current().id]=t.value;$("#composer .send").disabled=!t.value.trim()||state.readonly}
  if(isComposing)return;
  if(t.id==="lookup"){hitPage=1;$("#hits").innerHTML=hitList()}
  if(t.id==="record-query"){
    Object.assign(state[state.page],{query:t.value,page:1});render();
  }
}
document.addEventListener("input",inputChanged);
document.addEventListener("compositionend",inputChanged);
document.addEventListener("change",({target:t})=>{
  if(t.name==="workflow"){
    const base=agentBy(t.value);
    $("textarea[name=prompt]",box).value=base.prompt;
    $("input[name=target]",box).value=base.target;return;
  }
  if(t.name==="agentId"){fillExamples(t.value);return}
  const f=state[state.page];
  if(t.id==="filter-status")Object.assign(f,{status:t.value,page:1});
  else if(t.id==="filter-agent")Object.assign(f,{agent:t.value,page:1});
  else if(t.id==="tool-filter")state.tools=t.value;
  else if(t.id==="report-filter")state.agentFilter=t.value;
  else if(t.hasAttribute("data-page-size"))Object.assign(f,{size:+t.value,page:1});
  else return;
  render();
});
document.addEventListener("keydown",e=>{
  if(e.isComposing||box.open)return;
  if(e.key==="Escape"){
    if(document.body.classList.contains("menu")){closeNav();$("#top button").focus();return}
    if(state.page==="workspace"){state.step=null;state.detail=pending(current()).status==="review"?"input":"output";setURL();render();preview()}
  }
  if(((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k")||
    (e.shiftKey&&e.key==="N"&&!e.target.closest("input,textarea,select,[contenteditable]"))){
    e.preventDefault();if(e.key.toLowerCase()==="k")openDialog("find");else if(!state.readonly)startForm();
  }
  if(e.target.name==="message"&&e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("#composer").requestSubmit()}
  const b=e.target.closest("button[data-step]");
  if(b&&["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(e.key)){
    e.preventDefault();
    const all=$$("button[data-step]",b.closest(".trace,.lens"));
    const i=all.indexOf(b),next=e.key==="Home"?0:e.key==="End"?all.length-1:i+(["ArrowUp","ArrowLeft"].includes(e.key)?-1:1);
    all[next]?.focus();
  }
});
for(const type of ["pointerover","focusin","pointerout","focusout"]){
  document.addEventListener(type,e=>{
    const target=e.target.closest?.("[data-step]");
    if(!target||target.contains(e.relatedTarget))return;
    const enter=type==="pointerover"||type==="focusin";
    preview(enter?target.dataset.step:(type==="pointerout"?document.activeElement?.dataset.step:null));
  });
}
window.addEventListener("popstate",route);
window.addEventListener("storage",event=>{
  if(event.key===storageKey&&event.newValue!==revision){
    revision=event.newValue;db=restore(revision);
    box.close();render();notify("已同步其他标签页的运行状态");
  }
});
matchMedia("(max-width:860px)").addEventListener("change",closeNav);
theme(stored(darkKey)==="dark"?"dark":"light");
route();schedule();

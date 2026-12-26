const $ = (selector,root=document) => root.querySelector(selector);
const $$ = (selector,root=document) => [...root.querySelectorAll(selector)];
const esc = v => String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const icon=(key,n=18)=>`<svg class="ico" width="${n}" height="${n}" viewBox="0 0 256 256" aria-hidden="true" fill="currentColor">${symbols[key]}</svg>`;
const {optical,mark,fmt,duration,label,subtotal} = createPrismOptics({esc,icon});
const stateIcons = {running:"arrows-clockwise",done:"check",review:"hourglass",unknown:"warning-circle",failed:"warning",rejected:"arrow-u-up-left",waiting:"clock"};
const badge = s => `<span class="badge ${s}">${icon(stateIcons[s],13)}${label(s)}</span>`;
const toolGlyph = {source:"database",search:"globe-hemisphere-west",analyze:"chart-bar",compose:"file-text",send:"export"};
const agentGlyph = {research:"planet",sales:"stack",support:"chat-text",growth:"chart-line-up"};
const token = a => `<span class="agent-token ${a.workflow||a.id}">${icon(agentGlyph[a.workflow||a.id],20)}</span>`;
const pages = {workspace:["工作台","layout"],runs:["运行记录","clock"],reviews:["待我确认","tray"],agents:["智能体","robot"],tools:["工具管理","wrench"],reports:["用量分析","chart-bar"]};
const views = {A:["棱镜工坊","cube"],B:["耗时光谱","waveform"],C:["回执星环","planet"]};
const query = new URLSearchParams(location.search);
const fixedRead = query.get("access")==="read";
const storageKey="orbit-prism-local-v1";
function stored(key) {try{return localStorage.getItem(key)}catch{return null}}
let revision=stored(storageKey);
function restore(raw) {
  try {const obj=JSON.parse(raw);if(obj?.runs?.length&&obj.agents&&obj.tools)return obj}catch{}
  return PrismData.seed();
}
let db=restore(revision);
const runBy=id=>db.runs.find(r=>r.id===id);
const agentBy=id=>db.agents.find(a=>a.id===id);
const toolBy=id=>db.tools.find(t=>t.id===id);
const pending=r=>r.steps.find(s=>s.status!=="done")||r.steps.at(-1);
const current=()=>runBy(state.run)||db.runs[0];
const focusStep=r=>r.steps.find(s=>s.id===state.step)||pending(r);
const blankFilter=()=>({query:"",status:"",agent:"",size:10,page:1});
const state={view:"A",compare:null,page:"workspace",run:null,step:null,metric:"ms",tab:"chat",detail:"output",
  runs:blankFilter(),reviews:blankFilter(),drafts:{},profiles:1,agentFilter:"",tools:"",report:"tokens",readonly:fixedRead};
const box=$("#box");
const options=(items,chosen)=>Object.entries(items).map(([k,name])=>`<option value="${esc(k)}" ${k===chosen?"selected":""}>${esc(name)}</option>`).join("");
const btn=(action,title,glyph="",cls="",attrs="")=>`<button type="button" data-act="${action}" class="btn ${cls}" ${attrs}>${glyph?icon(glyph,16):""}${esc(title)}</button>`;
const iBtn=(action,name,title,attrs="")=>`<button type="button" class="square" data-act="${action}" title="${title}" aria-label="${title}" ${attrs}>${icon(name)}</button>`;
const lock=()=>state.readonly?"disabled":"";
const shortDate=d=>d.slice(5,10).replace("-","/")+" "+d.slice(11);
function rail(){
  const nav = k => `<a href="#${k}" class="nav-item" title="${pages[k][0]}" ${k===state.page?'aria-current="page"':""}>${icon(pages[k][1],19)}<span>${pages[k][0]}</span>${k==="reviews"?`<em>${db.runs.filter(r=>r.status==="review").length}</em>`:""}</a>`;
  const r=current();
  const seen=new Set(),threads=db.runs.filter(item=>!seen.has(item.threadId)&&seen.add(item.threadId));
  return `<div class="logo-row"><a href="#workspace" aria-label="Prism 工作台">${mark()}<b>Prism</b></a>${iBtn("collapse","sidebar","收起导航")}</div>
    <div class="rail-scroll">
    <button data-act="new" class="new" title="新建任务" aria-label="新建任务" ${lock()}>${icon("plus")}<span>新建任务</span><kbd>⇧ N</kbd></button>
    <nav>${Object.keys(pages).map(nav).join("")}</nav>
    <section class="recent">
      <div class="row between"><h3>最近会话</h3>${iBtn("find","magnifying-glass","搜索会话")}</div>
      ${threads.slice(0,5).map(it=>`<button data-act="open" data-id="${it.id}" class="thread" ${state.page==="workspace"&&it.threadId===r.threadId?'aria-current="true"':""}>
        <i class="dot ${it.status}" title="${label(it.status)}"></i><span>${esc(it.title)}</span></button>`).join("")}
      <a href="#runs" class="see">全部运行记录 ${icon("caret-right",13)}</a>
    </section></div>
    <footer><a class="nav-item" href="orbit.html#catalog" title="返回 Orbit">${icon("planet",19)}<span>返回 Orbit</span>${icon("arrow-up-right",14)}</a>
      <button type="button" class="identity" data-act="profile" title="本地演示设置"><img src="${scenePortrait(0)}" alt=""><span>林清<small>${state.readonly?"只读成员":"任务运营专员"}</small></span>${icon("gear-six",18)}</button></footer>`;
}
function topbar(){
  return `<div class="row crumb">${iBtn("collapse","sidebar","展开导航")}<span>增长运营组</span>${icon("caret-right",13)}<strong>${pages[state.page][0]}</strong></div>
  <div class="row top-tools"><button type="button" class="quick" data-act="find" aria-label="搜索任务和智能体">${icon("magnifying-glass",16)}<span>搜索任务和智能体</span><kbd>⌘ K</kbd></button>
  <button class="local" data-act="profile">${icon(state.readonly?"eye":"hard-drives",15)}${state.readonly?"只读演示":"本地演示"}</button>
  ${iBtn("theme",document.documentElement.dataset.theme==="dark"?"sun":"moon","切换明暗模式")}</div>`;
}
function lens(r,v,secondary=false) {
  if(prismModeLab)return modeLens(r);
  const key=secondary?"second":"view";
  const selected=focusStep(r);
  const modes=Object.entries(views).map(([k,[name,glyph]])=>`<button type="button" data-act="${key}" data-view="${k}" aria-label="${k} ${name}" aria-pressed="${k===v}">${icon(glyph,16)}${name}</button>`).join("");
  return `<article class="card lens" data-view="${v}" aria-label="${views[v][0]}">
    <header class="lens-head"><h2>执行视图</h2><div class="segments" role="group" aria-label="${secondary?"对照方案":"主方案"}">${modes}</div>
    ${btn("compare",state.compare?"关闭对照":"对照",state.compare?"x":"columns","sub small",'aria-pressed="'+!!state.compare+'"')}</header>
    <div class="lens-plot ${v}">${optical[v](r,selected.id,state.metric)}</div>
    <div class="lens-end">
      <button class="peek-btn" data-act="jump" aria-label="查看所选步骤详情"><span class="peek">${icon("cursor-click",15)}${esc(selected.name)} · ${label(selected.status)}</span>${icon("arrow-up-right",13)}</button>
      ${v==="B"?`<button class="link" data-act="metric">${icon("arrows-down-up",14)}切换为${state.metric==="ms"?"用量":"耗时"}</button>`:""}
      <span title="已记录的各次工具调用耗时之和">${icon("timer",15)}调用耗时 <b>${duration(subtotal(r,"ms"))}</b></span>
      <span>${icon("stack",15)}<b>${fmt(subtotal(r,"tokens"))}</b> Tokens</span>
    </div>
  </article>`;
}
function fileRow(r) {
  if(!r.artifact)return "";
  return `<div class="attachment"><button data-act="file" data-id="${r.id}">${icon("file-text",21)}<b>${esc(r.title)}.txt</b></button>${iBtn("download","download-simple","下载交付物",`data-id="${r.id}"`)}</div>`;
}
function message(r){
  const a=agentBy(r.agentId);
  const at=r.steps.filter(s=>s.at).at(-1)?.at;
  return `<article class="turn" data-run="${r.id}">
    <div class="message"><img src="${scenePortrait(0)}" alt=""><div><h3>林清<time>${r.created.slice(11)}</time></h3><p>${esc(r.prompt)}</p></div></div>
    <div class="message">${token(a)}<div><h3>${esc(a.name)}<time>${at?.slice(0,5)}</time>${r.id!==current().id?btn("open","查看本次执行","arrow-up-right","link",`data-id="${r.id}"`):""}</h3>
    <p>${esc(r.reply||({failed:"调用失败，请在执行步骤中检查原因。",running:"正在运行 · "+pending(r).name}[r.status]||label(r.status)))}</p>
    ${fileRow(r)}${r.reason?`<p class="reason">退回原因 · ${esc(r.reason)}</p>`:""}</div></div>
  </article>`;
}
function chat(r) {
  const history=db.runs.filter(x=>x.threadId===r.threadId).reverse();
  const draft=state.drafts[r.id]||"";
  const disabled=state.readonly||r.status==="running";
  return `<article class="card chat">
    <div class="tabs" role="group" aria-label="任务内容">
    ${[["chat","任务对话"],["output","交付物"]].map(([v,name])=>`<button data-act="tab" data-value="${v}" aria-pressed="${v===state.tab}">${name}</button>`).join("")}
    <span class="grow"></span>${iBtn("copy","copy","复制任务描述")}</div>
    ${state.tab==="chat"?`<div class="messages">${history.map(message).join("")}</div>`:
     r.artifact?`<div class="messages report-doc">${fileRow(r)}<p>${esc(r.artifact)}</p></div>`:empty("当前运行还没有生成文档")}
    <form id="composer"><textarea name="message" rows="1" aria-label="补充任务要求" maxlength="600" placeholder="${state.readonly?"只读模式":r.status==="running"?"正在执行本次任务…":"补充要求，继续这个会话…"}" ${disabled?"disabled":""}>${esc(draft)}</textarea>
    <div class="row between"><span class="subtext">${icon("robot",16)}${esc(agentBy(r.agentId).name)}</span>
    <div class="row"><small>Enter 发送</small><button aria-label="提交后续任务" class="send" type="submit" ${disabled||!draft.trim()?"disabled":""}>${icon("arrow-up-right",20)}</button></div></div></form>
  </article>`;
}
function actionsFor(r) {
  const target=`data-id="${r.id}" ${lock()}`;
  if(state.readonly)return `<p class="subtext">${icon("eye",16)}只读模式，仅可查看执行记录</p>`;
  switch(r.status) {
    case "review":return btn("reject","退回","","sub",target)+btn("approve","复核并发送","export","primary",target);
    case "unknown":return btn("verify","查证回执","magnifying-glass","primary",target);
    case "failed":return !toolBy(pending(r).toolId).enabled?btn("manage","管理工具","wrench","primary",target):btn("retry","从失败步骤重试","arrows-clockwise","primary",target);
    case "rejected":return btn("revise","修改后重新发起","note-pencil","primary",target);
    case "done":return btn("file","查看交付物","file-text","sub",target);
    default:return `<span class="subtext" role="status">正在执行 · ${esc(pending(r).name)}</span>`;
  }
}
function trace(r) {
  const sel=focusStep(r);
  const kind=state.detail;
  const stepRow=(s,i)=>`<button class="step ${s.status}" data-act="step" data-step="${s.id}" aria-pressed="${sel===s}">
     <span class="index">${s.status==="waiting"?i+1:icon(stateIcons[s.status],13)}</span>
     <span class="step-item"><b>${s.name}</b><small>${toolBy(s.toolId).name}</small></span>
     <span class="step-val">${s.status==="done"?duration(s.ms):label(s.status)}</span>
  </button>`;
  const reviewing=sel.status==="review";
  return `<aside class="card trace" id="trace">
    <header class="row between"><h2>执行步骤</h2><span class="counter">${r.steps.filter(s=>s.status==="done").length} / ${r.steps.length} 已完成</span></header>
    <div class="steps">${r.steps.map(stepRow).join("")}</div>
    <section class="step-info">
    <div class="row between"><h2>${icon(toolGlyph[sel.kind],17)}${toolBy(sel.toolId).name}</h2>${badge(sel.status)}</div>
    <div class="step-meta"><span>${sel.at||"尚未执行"}</span><span>${sel.tokens==null?"—":fmt(sel.tokens)} Tokens</span><span>${sel.attempts} 次调用</span></div>
    <div class="detail-tabs"><button data-act="detail" data-value="input" aria-pressed="${kind==="input"}">调用参数</button><button data-act="detail" data-value="output" aria-pressed="${kind==="output"}">执行回执</button>
    ${iBtn("inspect","arrows-out-simple","查看完整调用")}</div>
    <div class="snippet" tabindex="0">${esc(kind==="input"?sel.input||"尚未传入参数":sel.output||(reviewing?"等待人工确认，尚未发送。":sel.status==="running"?"等待工具返回…":"暂无回执"))}</div>
    </section>
    <footer>${r.status==="review"?`<p>${icon("lock-key",15)}发送至飞书群 <strong>${esc(r.target)}</strong></p>`:""}
    <div class="actions">${actionsFor(r)}</div></footer>
  </aside>`;
}
function workspace(){
  const r=current(), a=agentBy(r.agentId);
  return `<header class="title-row">
    <div><div class="row subject"><h1>${esc(r.title)}</h1>${badge(r.status)}</div>
    <div class="subline"><span>${icon("robot",16)}${esc(a.name)}</span><span>${r.id}</span><span>${shortDate(r.created)}</span></div></div>
    <div class="actions">${state.from?btn("back","返回"+pages[state.from][0],"arrow-left","sub"):""}
    ${btn("jump","执行详情","list-checks","jump sub")}
    ${iBtn("new","plus","发起新任务",lock())}
    ${iBtn("more","dots-three","更多任务操作")}</div></header>
    <div class="agent-grid workspace ${state.compare?"comparing":""}">
      ${state.compare?`<div class="compare">${lens(r,state.view)}${lens(r,state.compare,true)}</div>`:lens(r,state.view)}
      ${chat(r)}${trace(r)}
    </div>`;
}

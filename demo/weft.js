// The board, timeline, capacity and graph all use the same task IDs and scope.
const $=(sel,el=document)=>el.querySelector(sel);
const $$=(sel,el=document)=>Array.from(el.querySelectorAll(sel));
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const icon=(key,n=16)=>`<svg class="ico" width="${n}" height="${n}" viewBox="0 0 256 256" aria-hidden="true" fill="currentColor">${key==="caret-up"?`<g transform="rotate(180 128 128)">${symbols["caret-down"]}</g>`:symbols[key]}</svg>`;
const mark=(size=36)=>`<svg aria-hidden="true" viewBox="0 0 44 38" width="${size}" height="${size}">
<path fill="var(--brand)" d="M0 6h10l9 20-5 10zM17 6h10l8 18-5 11z"/>
<path fill="var(--g1)" d="M17 6h10L14 36 9 25z"/><path fill="var(--brand)" d="M34 2h10L30 35l-5-11Z"/>
<path fill="var(--ink)" opacity=".18" d="M13 16l5 10-4 8-5-10zM30 13l5 10-5 12-5-11z"/></svg>`;
const pages={board:["看板","kanban"],gantt:["甘特图","chart-bar-horizontal"],load:["资源负载","gauge"],deps:["任务依赖","graph"],list:["清单","list-bullets"]};
const lenses={A:["交织流向","waves"],B:["工时山脊","mountains"],C:["任务织谱","squares-four"]};
const statusNames={todo:"待开始",doing:"进行中",review:"待验收",done:"已完成"};
const stages=Object.keys(statusNames);
const groupNames=["品牌设计","内容制作","产品研发","市场运营"];
const {TODAY,days,shift,workdays,blocked}=WeftData;
const storage="weft-demo-v1";
const getLocal=key=>{try{return localStorage.getItem(key)}catch{return null}};
const setLocal=(key,value)=>{try{localStorage.setItem(key,value);return true}catch{return false}};
let revision=getLocal(storage);
const restore=raw=>{
  try{const data=JSON.parse(raw);if(data?.projects?.length&&data.people?.length&&Array.isArray(data.tasks))return data}catch{}
  return WeftData.seed();
};
let db=restore(revision);
const person=id=>db.people.find(p=>p.id===id);
const taskBy=id=>db.tasks.find(t=>t.id===id);
const avatar=(id,n=24)=>`<img class="avatar" src="${scenePortrait(Math.max(0,db.people.findIndex(p=>p.id===id)))}" alt="${esc(person(id)?.name)}" width="${n}" height="${n}">`;
const dateText=iso=>iso?Number(iso.slice(5,7))+"/"+Number(iso.slice(8,10)):"未排期";
const hoursText=n=>Number(n.toFixed(1))+" h";
const late=t=>t.status!=="done"&&t.end&&t.end<TODAY;
const hasBlock=t=>blocked(db,t).length>0;
const member=id=>`<span class="member">${avatar(id,21)}${esc(person(id)?.name||"未分配")}</span>`;
const stateMark=status=>`<i class="stage-mark ${status}" aria-hidden="true">${status==="done"?icon("check",12):""}</i>`;
const ribbon=g=>`<i class="thread" style="--thread:var(--g${g})" aria-hidden="true"></i>`;
const tab=(act,id,title,inside,pressed,cls="")=>`<button class="${cls}" data-act="${act}" data-id="${esc(id)}" title="${esc(title)}" aria-label="${esc(title)}" ${pressed==null?"":`aria-pressed="${pressed}"`}>${inside}</button>`;
const mini=(act,id,title,key)=>tab(act,id,title,icon(key,18),null,"mini");
const options=(pairs,value)=>pairs.map(([k,v])=>`<option value="${esc(k)}"${String(k)===String(value)?" selected":""}>${esc(v)}</option>`).join("");
const query=new URLSearchParams(location.search);
const fixedRead=query.get("access")==="read";
let readOnly=fixedRead;
const defaults=()=>({q:"",owner:"",group:"",status:"",risk:"",day:"",page:1});
const ui={...defaults(),size:10,project:db.projects[0].id,view:"A",compare:"",route:"board",fold:false,focus:"",compact:false};
const project=()=>db.projects.find(p=>p.id===ui.project);
const allTasks=()=>db.tasks.filter(t=>t.project===ui.project);
const isFiltered=()=>Object.keys(defaults()).some(k=>k!=="page"&&ui[k]!=="");
const filtered=()=>allTasks().filter(t=>
  (!ui.q||[t.title,t.id,person(t.owner)?.name,t.description].join(" ").toLowerCase().includes(ui.q.toLowerCase().trim()))&&
  (!ui.owner||t.owner===ui.owner)&&(ui.group===""||t.group===Number(ui.group))&&
  (!ui.status||t.status===ui.status)&&(!ui.risk||(ui.risk==="blocked"?hasBlock(t):late(t)))&&
  (!ui.day||t.start<=ui.day&&t.end>=ui.day&&workdays(ui.day,ui.day).length));
function readURL(){
  const q=new URLSearchParams(location.search);
  ui.view=Object.hasOwn(lenses,q.get("view"))?q.get("view"):"A";
  ui.compare=Object.hasOwn(lenses,q.get("compare"))&&q.get("compare")!==ui.view?q.get("compare"):"";
  ui.route=Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):"board";
  ui.project=db.projects.find(p=>p.id===q.get("project"))?.id||db.projects[0].id;
  Object.assign(ui,defaults());
  for(const k of ["owner","group","status","risk","day","q"])ui[k]=q.get(k)||"";
  if(!project().members.includes(ui.owner))ui.owner="";
  if(!stages.includes(ui.status))ui.status="";
  if(!/^[0-3]$/.test(ui.group))ui.group="";
  if(!["blocked","late"].includes(ui.risk))ui.risk="";
  if(!/^\d{4}-\d\d-\d\d$/.test(ui.day)||!Number.isFinite(Date.parse(ui.day)))ui.day="";
}
function syncURL(push=false){
  const url=new URL(location.href);
  for(const k of ["view","compare","project","owner","group","status","risk","day","q"])
    if(ui[k])url.searchParams.set(k,ui[k]);else url.searchParams.delete(k);
  url.hash=ui.route;
  if(url.href!==location.href)history[push?"pushState":"replaceState"](null,"",url);
}
function notify(text){
  const n=$("#notice"); n.textContent=text;n.classList.add("shown");
  clearTimeout(notify.timer);notify.timer=setTimeout(()=>n.classList.remove("shown"),3400);
}
function renderShell(){
  const me=db.people[0],p=project();
  const nav=(key,title,glyph,active=false,count="")=>tab(key,"",title,icon(glyph,18)+`<span>${title}</span>${count?`<small>${count}</small>`:""}`,active,"rail-link");
  $("#rail").innerHTML=`<div class="wordmark">${mark()}<b>Weft</b>${mini("collapse","","收起导航","sidebar")}</div>
   <div class="rail-scroll">
    <div class="rail-section">工作空间</div>
    ${nav("projects","全部项目","stack")}
    ${nav("mine","我的任务","user-check",ui.owner===me.id,db.tasks.filter(t=>t.owner===me.id&&t.status!=="done").length)}
    ${nav("log","项目动态","pulse")}
    ${nav("team","成员管理","users-three")}
    <div class="rail-section">我的项目${readOnly?"":mini("add-project","","新建项目","plus")}</div>
    ${db.projects.map((pr,i)=>tab("project",pr.id,pr.name,`<i class="pr-dot g${i%4}"></i><span>${esc(pr.name)}</span>`,pr.id===p.id,"rail-link project")).join("")}
    <div class="rail-section">快速查看</div>
    ${nav("blocked","等待前置","graph",ui.risk==="blocked",allTasks().filter(hasBlock).length)}
    ${nav("late","已逾期","clock",ui.risk==="late",allTasks().filter(late).length)}
   </div>
   <a class="rail-link back" href="orbit.html#catalog" title="返回 Orbit">${icon("arrow-u-up-left",17)}<span>返回 Orbit</span>${icon("arrow-up-right",14)}</a>
   <button class="identity" data-act="settings" aria-label="演示设置">${avatar(me.id,32)}<span>${esc(me.name)}<small>${readOnly?"只读成员":"项目负责人"}</small></span>${icon("gear-six",17)}</button>`;
  $("#top").innerHTML=`${mini("collapse","","展开导航","sidebar")}<button data-act="projects" class="crumb">${icon("stack",18)} 山岚工作室</button>
    ${icon("caret-right",12)}<b>项目空间</b><div class="spacer"></div>
    <button class="cmd" data-act="find">${icon("magnifying-glass")}<span>搜索全部任务</span><kbd>⌘ K</kbd></button>
    <button data-act="settings" class="mode">${icon(readOnly?"lock-key":"database")} ${readOnly?"只读":"本地演示"} · 09/15</button>
    ${mini("theme","","切换明暗主题",document.documentElement.dataset.theme==="dark"?"sun":"moon")}`;
  $("#heading").innerHTML=`<div class="title-wrap"><h1>${esc(p.name)}</h1>${mini("project-edit","",readOnly?"查看项目":"项目设置","sliders-horizontal")}</div>
    <div class="head-end"><button class="people" data-act="team" aria-label="项目成员">${p.members.slice(0,6).map(id=>avatar(id,28)).join("")}</button>
     ${readOnly?"":`<button data-act="new" class="btn primary">${icon("plus",17)}新建任务</button>`}</div>`;
}
function renderTools(){
  const filters=[ui.owner&&person(ui.owner)?.name,ui.group!==""&&groupNames[ui.group],ui.status&&statusNames[ui.status],ui.risk&&(ui.risk==="late"?"逾期":"受阻"),ui.day&&dateText(ui.day)].filter(Boolean);
  $("#tools").innerHTML=`<nav class="routes" aria-label="项目视图">${Object.entries(pages).map(([k,[s,i]])=>tab("route",k,s,icon(i,17)+s,ui.route===k)).join("")}</nav>
   <div class="tools-end"><label class="find">${icon("magnifying-glass")}<input type="search" aria-label="搜索项目任务" id="quick" placeholder="搜索任务" value="${esc(ui.q)}"></label>
    ${tab("filter","","筛选任务",icon("funnel")+`筛选${filters.length?" · "+filters.length:""}`,!!filters.length,"btn")}
    ${mini("fold","",ui.fold?"展开图形":"收起图形",ui.fold?"caret-down":"caret-up")}</div>`;
  $("#chips").innerHTML=isFiltered()?`<span>${esc(filters.join(" · "))}${ui.q?"　关键词「"+esc(ui.q)+"」":""}　${filtered().length} 项</span>
    <button class="link" data-act="clear">清除筛选 ${icon("x",13)}</button>`:"";
}
function renderSurface(){
  graphObserver?.disconnect();
  const tasks=filtered();
  if(!tasks.some(t=>t.id===ui.focus))ui.focus="";
  $("#surface").innerHTML=tasks.length?({board:renderBoard,list:renderList,gantt:renderGantt,load:renderLoad,deps:renderDeps})[ui.route](tasks):
    `<div class="empty">${icon("tray",30)}<b>${isFiltered()?"没有匹配的任务":"项目还没有任务"}</b>${isFiltered()?'<button data-act="clear" class="btn">清除筛选</button>':readOnly?"":'<button data-act="new" class="btn primary">新建任务</button>'}</div>`;
  if(tasks.length&&["load","gantt"].includes(ui.route))bindSchedule();
  if(tasks.length&&ui.route==="deps")bindGraph();
  if(tasks.length&&ui.route==="board"&&isFiltered()){
    const lanes=$(".lanes"),lane=$(".lane:has(.task-card)");
    if(lanes.scrollWidth>lanes.clientWidth)lanes.scrollLeft=lane.offsetLeft-$(".lane").offsetLeft;
  }
}
function render({push=false,restoreFocus=true}={}){
  const active=document.activeElement,key=active?.dataset.act,id=active?.dataset.id;
  document.body.dataset.view=ui.view;
  document.body.dataset.page=ui.route;
  renderShell();renderTools();renderGraphic();renderSurface();syncURL(push);
  if(restoreFocus&&key)$$("[data-act]").find(el=>el.dataset.act===key&&el.dataset.id===id&&el.offsetWidth&&el.getBoundingClientRect().right>0)?.focus({preventScroll:true});
}

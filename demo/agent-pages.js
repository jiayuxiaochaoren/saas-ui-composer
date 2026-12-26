function empty(text){return `<div class="empty">${icon("tray",30)}${esc(text)}</div>`}
const heading=(note,action="")=>`<header class="title-row"><div><h1>${pages[state.page][0]}</h1><p class="subtext">${esc(note)}</p></div><div class="actions">${action}</div></header>`;
const agentOptions=()=>Object.fromEntries(db.agents.map(a=>[a.id,a.name]));
function filtered(page){
  const f=state[page],q=f.query.trim().toLowerCase();
  return db.runs.filter(r=>(page!=="reviews"||r.status==="review")&&(!f.status||r.status===f.status)&&(!f.agent||r.agentId===f.agent)
   &&[r.title,r.id,agentBy(r.agentId).name,r.prompt,r.target].join(" ").toLowerCase().includes(q));
}
const findField=(id,placeholder,value="")=>`<label class="find">${icon("magnifying-glass",17)}<input type="search" id="${id}" aria-label="${placeholder}" placeholder="${placeholder}" value="${esc(value)}" maxlength="100"></label>`;
function records(){
  const review=state.page==="reviews", f=state[state.page], rows=filtered(state.page);
  const pager=orbitPagination({...f,total:rows.length,label:pages[state.page][0]});
  f.page=pager.page;
  return heading(review?"只显示等待人工确认的发送请求。每次确认只处理一条运行。":"按运行编号回查对话、工具调用和交付物。",review?"":btn("export","导出记录","download-simple","sub",rows.length?"":"disabled")+btn("new","新建任务","plus","primary",lock()))+
   `<div class="agent-grid"><section class="card">
     <div class="filters">${findField("record-query","搜索任务、编号或群名",f.query)}
     <select id="filter-agent" aria-label="按智能体筛选">${options({"":"全部智能体",...agentOptions()},f.agent)}</select>
     ${review?"":`<select id="filter-status" aria-label="按状态筛选">${options({"":"全部状态",running:"运行中",review:"待确认",failed:"失败",unknown:"待查证",done:"已完成",rejected:"已退回"},f.status)}</select>`}
     ${btn("clear","重置","","link")}<span class="grow"></span><span class="subtext">共 ${rows.length} 条运行</span></div>
     ${!rows.length?empty(f.query||f.agent||f.status?"没有匹配的运行记录":"当前没有待确认任务"):`<div class="records">
       <div class="rec header"><span>任务 / 编号</span><span>智能体</span><span>发起时间</span><span>${review?"发送目标":"执行进度"}</span><span>${review?"交付物":"状态"}</span><span>操作</span></div>
       ${rows.slice(pager.start,pager.end).map(r=>{
          const a=agentBy(r.agentId);
          return `<div class="rec">
          <button data-act="open" data-id="${r.id}" class="record-name"><b>${esc(r.title)}</b><small>${r.id}</small></button>
          <span class="by">${token(a)}${esc(a.name)}</span><time>${shortDate(r.created)}</time>
          ${review?`<span>${esc(r.target)}</span>${btn("file","预览","file-text","link",`data-id="${r.id}"`)}`:
           `<span class="progress" aria-label="${r.steps.filter(s=>s.status==="done").length} 步完成">${r.steps.map(s=>`<i class="${s.status}" title="${s.name} · ${label(s.status)}"></i>`).join("")}</span>${badge(r.status)}`}
          <div class="actions">${review?actionsFor(r):btn("open","查看","arrow-up-right","link",`data-id="${r.id}"`)}</div>
          </div>`;
        }).join("")}</div>${pager.html}`}
   </section></div>`;
}
function agentsPage(){
  const pager=orbitPagination({total:db.agents.length,page:state.profiles,sizes:[8],label:"智能体"});
  return heading("修改执行指令后，新运行会使用新的配置。",btn("addAgent","新建智能体","robot","sub",lock())+btn("new","新建任务","plus","primary",lock()))+
   `<div class="agent-grid profiles">${db.agents.slice().reverse().slice(pager.start,pager.end).map(a=>{
      const all=db.runs.filter(r=>r.agentId===a.id);
      return `<article class="card sheet">
        <header class="row">${token(a)}<div><h2>${esc(a.name)}</h2><small>${esc(a.description)}</small></div>
         <span class="grow"></span>${iBtn("edit","note-pencil","查看智能体配置",`data-id="${a.id}"`)}</header>
        <button data-act="history" data-id="${a.id}" class="agent-stats">${[["运行次数",all.length],["待确认",all.filter(r=>r.status==="review").length],["已完成",all.filter(r=>r.status==="done").length]].map(([k,v])=>`<span>${k}<b>${v}</b></span>`).join("")}${icon("arrow-up-right")}</button>
        <div class="toolchain">${a.toolIds.map(id=>`<button data-act="tool" data-id="${id}" class="${toolBy(id).enabled?"":"off"}">${icon(toolGlyph[toolBy(id).kind],15)}${toolBy(id).name}${toolBy(id).enabled?"":" · 已停用"}</button>`).join("")}</div>
        <footer class="row between">${btn("history","运行记录","clock","link",`data-id="${a.id}"`)}${btn("new","发起任务","plus","sub",`data-id="${a.id}" ${lock()}`)}</footer>
      </article>`;
   }).join("")}</div>${db.agents.length>pager.size?pager.html:""}`;
}
function toolsPage(){
  const visible=db.tools.filter(t=>!state.tools||t.kind===state.tools);
  return heading("启停将影响所有关联的智能体。已产生的回执仍可查看。",
   `<select id="tool-filter" aria-label="按工具类型筛选">${options({"":"全部工具",source:"数据源",search:"检索",analyze:"分析",compose:"文档",send:"发送"},state.tools)}</select>`)+
   `<div class="agent-grid tools">${visible.map(t=>{
      const used=db.agents.filter(a=>a.toolIds.includes(t.id));
      return `<article class="card sheet">
        <header class="row"><span class="agent-token">${icon(toolGlyph[t.kind],20)}</span><h2>${t.name}</h2><span class="grow"></span>
        <button role="switch" aria-label="${t.name}" aria-checked="${t.enabled}" data-act="toggle" data-id="${t.id}" ${lock()}>${t.enabled?"已启用":"已停用"}<i></i></button></header>
        <p>${t.description}</p><div class="row users">${used.slice(0,4).map(a=>`<button data-act="edit" data-id="${a.id}" aria-label="${esc(a.name)}" title="${esc(a.name)}">${token(a)}</button>`).join("")}
        <span class="subtext">${used.length} 个智能体</span></div>
        <footer class="row between"><small>${t.kind==="send"?"须人工确认":"本地模拟"}</small>${btn("tool","调用明细","arrow-up-right","link",`data-id="${t.id}"`)}</footer>
      </article>`;
    }).join("")}</div>`;
}
function reports(){
  const key=state.report, format=n=>key==="ms"?duration(n):fmt(n);
  const rows=db.runs.filter(r=>!state.agentFilter||r.agentId===state.agentFilter);
  const sum=rows.reduce((n,r)=>n+subtotal(r,key),0);
  const dayList=[...new Set(rows.map(r=>r.created.slice(0,10)))].sort().slice(-7);
  const days=dayList.map(d=>({day:d,amount:rows.filter(r=>r.created.startsWith(d)).reduce((n,r)=>n+subtotal(r,key),0)}));
  const max=Math.max(1,...days.map(d=>d.amount));
  const groups=db.tools.filter(t=>!state.agentFilter||agentBy(state.agentFilter).toolIds.includes(t.id)).map(t=>{
    const steps=rows.flatMap(r=>r.steps.filter(s=>s.toolId===t.id));
    return {t,value:steps.reduce((n,s)=>n+(s[key]||0)+(s.previous?.[key]||0),0),count:steps.reduce((n,s)=>n+s.attempts,0)};
  }).sort((a,b)=>b.value-a.value);
  return heading("按发起日统计已记录的工具调用，含重试，未返回的用量不计入。",`<select id="report-filter" aria-label="按智能体筛选">${options({"":"全部智能体",...agentOptions()},state.agentFilter)}</select>`)+
   `<div class="agent-grid report-grid">
     <article class="card sheet">
       <header class="row between"><h2>用量趋势</h2><div class="segments">${["tokens","ms"].map(m=>`<button data-act="report" data-value="${m}" aria-pressed="${key===m}">${m==="ms"?"调用耗时":"Tokens"}</button>`).join("")}</div></header>
       <p>累计${key==="ms"?"调用耗时":" Tokens"} · ${rows.length} 次运行</p><strong class="total">${format(sum)}</strong>
       <div class="trend">${days.map(({day,amount})=>`<button data-act="day" data-value="${day}" title="${day} · ${format(amount)}"><small>${format(amount)}</small>
        <i style="height:${amount/max*170}px"></i><span>${day.slice(5).replace("-","/")}</span></button>`).join("")}</div>
       <small>最近 ${days.length} 个运行日 · 选择日期查看来源</small>
     </article>
     <article class="card sheet"><h2>工具分布</h2><div class="dist">
      ${groups.map(({t,value,count})=>`<button data-act="tool" data-id="${t.id}" data-report="1"><span>${icon(toolGlyph[t.kind],16)}${t.name}</span><span>${count} 次</span><b>${format(value)}</b><i style="--ratio:${sum?value/sum*100:0}%"></i></button>`).join("")}
     </div></article>
   </div>`;
}
function render(){
  const active=document.activeElement;
  const focused=active?.closest("#main,#rail,#top") ? active : null;
  const position=focused?.selectionStart;
  const scroll=$(".messages")?.scrollTop||0;
  const railScroll=$(".rail-scroll")?.scrollTop||0;
  document.body.dataset.page=state.page;
  document.body.dataset.view=state.view;
  document.title=pages[state.page][0]+" · 棱镜 Prism";
  $("#rail").innerHTML=rail();
  $("#top").innerHTML=topbar();
  $("#main").innerHTML=({workspace,runs:records,reviews:records,agents:agentsPage,tools:toolsPage,reports})[state.page]();
  $(".rail-scroll").scrollTop=railScroll;
  if($(".messages"))$(".messages").scrollTop=scroll;
  if(focused) {
    const match=focused.id?document.getElementById(focused.id):$$("button,a,textarea,select").find(el=>el.outerHTML===focused.outerHTML);
    match?.focus({preventScroll:true});
    if(position!=null&&match?.setSelectionRange)match.setSelectionRange(position,position);
  }
}

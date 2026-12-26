function flags(t){
  return (hasBlock(t)?`<span class="flag">${icon("graph",13)}等待 ${blocked(db,t).length} 项</span>`:"")+
    (late(t)?`<span class="flag alarm">已逾期</span>`:"");
}
function taskCard(t){
  const done=t.checks.filter(c=>c.done).length;
  return `<article class="task-card" data-key="${t.id}" draggable="${!readOnly}">
    <button class="card-hit" data-act="task" data-id="${t.id}" aria-label="${t.id} ${esc(t.title)}">
      ${taskCover(t)}
      <span class="card-meta">${ribbon(t.group)}${groupNames[t.group]}<small>${t.id}</small></span>
      <strong>${esc(t.title)}</strong>
      <span class="metrics">${flags(t)}${t.priority==="高"?`<span class="urgent">${icon("arrow-up-right",13)}高优先</span>`:""}
       ${t.checks.length?`<span>${icon("list-checks",15)}${done}/${t.checks.length}</span>`:""}
       ${t.comments.length?`<span>${icon("chat-text",14)}${t.comments.length}</span>`:""}</span>
      <span class="card-bottom">${member(t.owner)}<span class="${late(t)?"late":""}">${icon("calendar-blank",14)}${dateText(t.end)}</span></span>
    </button>
    ${readOnly?"":mini("edit",t.id,"编辑 "+t.id,"dots-three")}</article>`;
}
function renderBoard(tasks){
  return `<div class="lanes">${stages.map(s=>{
    const list=tasks.filter(t=>t.status===s);
    return `<section class="lane" data-status="${s}"><header>${stateMark(s)}<b>${statusNames[s]}</b><small>${list.length}</small>${readOnly?"":mini("new",s,"新增"+statusNames[s]+"任务","plus")}</header>
    ${list.map(taskCard).join("")||'<div class="lane-empty">暂无任务</div>'}</section>`;
  }).join("")}</div>`;
}
function renderList(tasks){
  const pager=orbitPagination({page:ui.page,total:tasks.length,size:ui.size,label:"项目任务"});
  ui.page=pager.page;
  return `<section class="sheet"><div class="hscroll"><table><thead><tr><th>任务 · ${tasks.length}</th><th>状态</th><th>负责人</th><th>起止日期</th><th>计划工时</th><th>优先级</th><th>前置任务</th><th></th></tr></thead>
   <tbody>${tasks.slice(pager.start,pager.end).map(t=>`<tr class="record" data-key="${t.id}">
   <td><button data-act="task" data-id="${t.id}">${ribbon(t.group)}<span><small>${t.id}</small><b>${esc(t.title)}</b></span></button></td>
   <td><span class="member">${stateMark(t.status)}${statusNames[t.status]}</span></td><td>${member(t.owner)}</td>
   <td class="${late(t)?"late":""}">${dateText(t.start)} – ${dateText(t.end)}${late(t)?" 已逾期":""}</td>
   <td>${hoursText(t.hours)}</td><td>${t.priority}</td><td>${hasBlock(t)?"等待 "+blocked(db,t).length+" 项":t.deps.length?"已就绪":"—"}</td>
   <td>${readOnly?"":mini("edit",t.id,"编辑 "+t.id,"pencil-simple")}</td></tr>`).join("")}</tbody></table></div>${pager.html}</section>`;
}
// Topological columns and a shared row pitch keep lines out of unrelated nodes.
function renderDeps(tasks){
  const map=new Map(tasks.map(t=>[t.id,t])),depths=new Map();
  function depth(t){
    if(!depths.has(t.id))depths.set(t.id,Math.max(-1,...t.deps.filter(id=>map.has(id)).map(id=>depth(map.get(id))))+1);
    return depths.get(t.id);
  }
  const n=Math.max(...tasks.map(depth))+1;
  const cols=Array.from({length:n},(_,i)=>tasks.filter(t=>depth(t)===i));
  const rank=id=>cols[depths.get(id)].findIndex(t=>t.id===id);
  const mid=t=>{const prev=t.deps.filter(id=>map.has(id));return prev.length?prev.reduce((sum,id)=>sum+rank(id),0)/prev.length:1000};
  cols.slice(1).forEach(c=>c.sort((a,b)=>mid(a)-mid(b)));
  const active=map.get(ui.focus)||tasks.find(hasBlock)||tasks.find(t=>t.deps.length)||tasks[0];
  ui.focus=active.id;
  const neighbors=new Set([active.id,...active.deps,...tasks.filter(t=>t.deps.includes(active.id)).map(t=>t.id)]);
  return `<section class="sheet graph-box">
    <header><div><b>前置 → 后续</b><small>虚线表示等待前置 · ${isFiltered()?"仅连接筛选范围内任务":"按依赖层级排列"}</small></div>
     <div class="graph-tools"><span class="step-level">${mini("pan","-1","上一层","caret-left")}${mini("pan","1","下一层","caret-right")}</span>
     <button class="btn" data-act="task" data-id="${active.id}">${active.id} 详情 ${icon("arrow-up-right")}</button></div></header>
    <div class="hscroll graph-scroll"><div class="graph" style="--layers:${n}">
     <svg class="links" aria-hidden="true"></svg>
     ${cols.map((col,i)=>`<div class="level"><small>第 ${i+1} 层 · ${col.length} 项</small>
     ${col.map(t=>`<button data-act="node" data-id="${t.id}" data-key="${t.id}" aria-pressed="${active.id===t.id}" class="node ${neighbors.has(t.id)?"linked":""}">
     <span>${ribbon(t.group)}${t.id}<span class="spacer"></span>${stateMark(t.status)}${statusNames[t.status]}</span>
     <b>${esc(t.title)}</b><span>${dateText(t.start)} – ${dateText(t.end)}<span class="spacer"></span>${flags(t)}${avatar(t.owner,18)}</span></button>`).join("")}</div>`).join("")}
    </div></div></section>`;
}
let graphObserver;
function bindGraph(){
  const graph=$(".graph"),scroll=graph.parentElement;
  function syncPan(){
    const last=scroll.scrollWidth-scroll.clientWidth;
    $(".step-level").hidden=last<=1;
    $('[data-act=pan][data-id="-1"]').disabled=scroll.scrollLeft<1;
    $('[data-act=pan][data-id="1"]').disabled=scroll.scrollLeft>=last-1;
  }
  scroll.addEventListener("scroll",syncPan);
  const draw=()=>{
    syncPan();
    const links=$(".links",graph),nodes=$$(".node",graph);
    const byId=new Map(nodes.map(n=>[n.dataset.id,n]));
    const paths=[];
    for(const end of nodes){
      for(const id of taskBy(end.dataset.id).deps){
        const start=byId.get(id);if(!start)continue;
        const on=[id,end.dataset.id].includes(ui.focus);
        const a=start.offsetLeft+start.offsetWidth,b=end.offsetLeft;
        const y=start.offsetTop+start.offsetHeight/2,z=end.offsetTop+end.offsetHeight/2;
        const bridge=end.offsetTop-9,bend=(b-a)*.57;
        const d=b-a<100?`M${a} ${y} C${a+bend} ${y},${b-bend} ${z},${b} ${z}`:
          `M${a} ${y} h14 V${bridge} H${b-14} V${z} H${b}`;
        const color=on?"var(--brand)":"var(--muted)";
        paths.push({on,svg:`<g opacity="${on?1:.46}" stroke="${color}" fill="none" stroke-width="${on?2.4:1.4}" stroke-linejoin="round">
        <path d="${d}" ${taskBy(id).status==="done"?"":'stroke-dasharray="4 4"'}/><path d="M${b-6} ${z-4}l5 4-5 4"/></g>`});
      }
    }
    links.innerHTML=paths.sort((a,b)=>a.on-b.on).map(p=>p.svg).join("");
  };
  draw();graphObserver=new ResizeObserver(draw);graphObserver.observe(graph);graphObserver.observe(scroll);
}
function onDragBoard(){
  const container=$("#surface");
  let card=null;
  const clear=()=>{$$(".drop").forEach(el=>el.classList.remove("drop"));card=null};
  container.addEventListener("dragstart",e=>{
    const row=e.target.closest(".task-card");
    if(!row||readOnly)return;
    card=row.dataset.key;e.dataTransfer.setData("text/plain",card);e.dataTransfer.effectAllowed="move";
  });
  container.addEventListener("dragover",e=>{
    const lane=e.target.closest(".lane");
    if(card&&lane){e.preventDefault();$$(".drop").forEach(el=>el.classList.remove("drop"));lane.classList.add("drop")}
  });
  container.addEventListener("dragend",clear);
  container.addEventListener("drop",e=>{
    if(!card)return;
    e.preventDefault();
    const task=taskBy(card),status=e.target.closest(".lane")?.dataset.status;
    clear();
    if(task&&status&&status!==task.status)propose({...task,status});
  });
}

// One strand per task. Only the ends are diagnostic — both keep their exact row index.
const groupTitle=g=>groupNames[g], groupColor=g=>"var(--g"+g+")";
function flowGraphic(tasks){
  const {left,right,pitch,path}=WeftYarn.flow(tasks,stages);
  const labels=(side,key)=>`<div class="ports">${[...side].map(([k,items])=>{
    const label=key==="group"?groupTitle(k):statusNames[k];
    return `<button data-act="slice" data-field="${key}" data-id="${k}" data-keys="${items.map(t=>t.id).join(" ")}" aria-pressed="${String(ui[key])===String(k)}">${key==="group"?ribbon(k):stateMark(k)}${label}<b>${items.length}</b></button>`;
  }).join("")}</div>`;
  return `<div class="flow">${labels(left,"group")}<svg viewBox="0 0 800 160" preserveAspectRatio="none" role="group" aria-label="每根织带连接一项任务的分组和当前状态">
  <defs>${groupNames.map((_,g)=>`<linearGradient id="silk${g}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="800" y2="0">${[.95,.74,1,.75,1].map((v,i)=>`<stop offset="${i/4}" style="stop-color:${groupColor(g)};stop-opacity:${v}"/>`).join("")}</linearGradient>`).join("")}</defs>
  ${tasks.map(t=>{
    const d=path(t);
    return `<g class="strand" data-key="${t.id}" data-act="task" data-id="${t.id}" role="button" tabindex="0" aria-label="${esc(t.title)} · ${groupNames[t.group]} · ${statusNames[t.status]}">
      <path d="${d}" stroke="var(--paper)" stroke-width="${pitch*.97}"/><path d="${d}" stroke="url(#silk${t.group})" stroke-width="${pitch*.83}"/>
      <path d="${d}" stroke="white" opacity=".36" stroke-width=".7" transform="translate(0 -${pitch*.24})"/>
      <path d="${d}" class="sel" stroke="var(--ink)" stroke-width="${pitch*.45}"/>
      <path d="${d}" stroke="transparent" stroke-width="${pitch+1}"/></g>`;
  }).join("")}<path class="tracer" fill="none" stroke="var(--ink)" stroke-width="2" pointer-events="none"/></svg>${labels(right,"status")}</div>`;
}
function ridgeGraphic(tasks){
  const chart=WeftYarn.ridge(tasks,groupNames);
  if(!chart)return '<div class="no-data">暂无排期</div>';
  const {points,max,x,y,slots,polygons}=chart;
  const tickStep=Math.max(1,Math.ceil((points.length-1)/6));
  const ridges=polygons.map((coords,g)=>`<polygon points="${coords}" fill="${groupColor(g)}" stroke="var(--paper)" stroke-width="1" />`).join("");
  return `<div class="ridge"><svg viewBox="0 0 1000 136" preserveAspectRatio="none" aria-hidden="true">
    ${[31,64,96,129].map(y=>`<path d="M0 ${y}H1000" stroke="var(--line)" stroke-dasharray="3 5"/>`).join("")}${ridges}
    <defs><pattern id="slant" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6L6 0" stroke="white" opacity=".26"/></pattern></defs>
    <path d="M0 129V${y(points[0],0)} L${points.map((p,i)=>x(i)+","+y(p,0)).join(" ")} H1000V129Z" fill="url(#slant)"/></svg>
    ${points.map((p,i)=>{
      const label=dateText(p.date)+(p.date!==p.end?"–"+dateText(p.end):"");
      const title=label+" · "+hoursText(p.total)+" · "+p.ids.length+" 项";
      return `<button data-act="${slots===1?"slice":"range"}" data-field="day" data-id="${p.date}" data-keys="${p.ids.join(" ")}" data-caption="${title}" aria-label="${title}" aria-pressed="${ui.day===p.date}" style="--y:${y(p,0)}px">
       ${p.total===max?`<b class="summit"><span style="display:block;transform:translateX(${points.length<4?0:i===0?30:i===points.length-1?-30:0}%)">${i===points.findIndex(o=>o.total===max)?hoursText(max):""}</span></b>`:""}<i></i><small class="${i===0||i===points.length-1?"edge":i%(tickStep*2)===0?"mid":""}">${i===points.length-1||i%tickStep===0&&(i===0||points.length-1-i>=tickStep*.6)?dateText(p.date):""}</small></button>`;
    }).join("")}</div>`;
}
function swatchGraphic(tasks){
  const ppl=project().members.map(id=>person(id));
  return `<div class="swatches">${ppl.map(p=>{
    const set=tasks.filter(t=>t.owner===p.id);
    return `<section><button class="sw-owner" data-act="slice" data-field="owner" data-id="${p.id}" data-keys="${set.map(t=>t.id).join(" ")}" aria-pressed="${ui.owner===p.id}">${avatar(p.id,23)}${esc(p.name)}<b>${set.length} 项 <small>· ${hoursText(set.reduce((sum,t)=>sum+t.hours,0))}</small></b></button>
     <div class="swatch-row">${set.map(t=>`<button class="swatch ${t.status}" data-act="task" data-id="${t.id}" data-key="${t.id}" style="--yarn:${groupColor(t.group)}" aria-label="${esc(t.title)} · ${statusNames[t.status]}">${stateMark(t.status)}<span>${t.id}</span><small>${t.id.split("-").at(-1)}</small>
       ${t.checks.length?`<i class="stitches">${t.checks.map(c=>`<i class="${c.done?"sewn":""}"></i>`).join("")}</i>`:""}</button>`).join("")||'<small>暂无分配</small>'}</div></section>`;
  }).join("")}</div>`;
}
function graphicPanel(view,tasks,second){
  const titles={A:"点击织带查看任务，选择两端筛选",B:"计划工时按工作日均分，选择日期查看任务",C:"一格一项，底部白线表示已完成的检查项"};
  const hint=tasks.length?titles[view]:"新建任务后查看分布";
  return `<div class="graphic" data-variant="${view}">
   <div class="graphic-top"><div class="variants">${Object.entries(lenses).map(([k,[name,i]])=>tab(second?"second":"view",k,k+" · "+name,`<em>${k}</em>${name}`,view===k)).join("")}</div>
   ${view==="A"?"":`<div class="thread-legend">${groupNames.map((g,i)=>`<span>${ribbon(i)}${g}</span>`).join("")}</div>`}
   ${second?mini("compare","","关闭对照","x"):tab("compare","","双方案对照",icon("columns")+"<span>对照</span>",!!ui.compare,"pair")}</div>
   <div class="loom">${tasks.length?({A:flowGraphic,B:ridgeGraphic,C:swatchGraphic})[view](tasks):'<div class="no-data">暂无任务</div>'}</div>
   <div class="caption" data-hint="${hint}">${hint}</div></div>`;
}
function renderGraphic(){
  const tasks=allTasks(),d=tasks.filter(t=>t.status==="done").length;
  const pct=tasks.length?Math.round(d*100/tasks.length):0;
  const sum=`<section class="summary"><div class="sum-title">项目进度 <small>截止 ${dateText(project().end)}</small></div>
    <div class="fraction"><strong>${tasks.length?pct+"<em>%</em>":"—"}</strong><span>${d} / ${tasks.length} 已完成</span></div>
    <div class="meter">${[...tasks].sort((a,b)=>(b.status==="done")-(a.status==="done")).map(t=>`<i class="${t.status}" data-key="${t.id}"></i>`).join("")}</div>
    <div class="flags">${["blocked","late"].map((k,i)=>tab(k,"",i?"逾期任务":"等待前置",icon(i?"clock":"graph",15)+(i?"已逾期":"等待前置")+`<b>${tasks.filter(i?late:hasBlock).length}</b>`,ui.risk===k)).join("")}</div></section>`;
  const region=$("#graphics");
  if(weftModes){
    region.className="";
    region.hidden=ui.fold;
    region.dataset.reading=weftModes.current();
    region.innerHTML=ui.fold?"":sum+weftModes.panel(tasks);
    markScope();
    return;
  }
  region.className=ui.compare?"dual":"";
  region.hidden=ui.fold;
  region.innerHTML=ui.fold?"":(ui.compare?"":sum)+graphicPanel(ui.view,tasks,false)+(ui.compare?graphicPanel(ui.compare,tasks,true):"");
  markScope();
}
function markScope(){
  const keep=new Set(filtered().map(t=>t.id));
  for(const el of $$("#graphics [data-key]"))el.classList.toggle("dim",!keep.has(el.dataset.key));
}
function preview(el){
  const ids=new Set(el?.dataset.keys?.split(" ")||[el?.dataset.key].filter(Boolean));
  const t=taskBy(el?.dataset.key);
  const tracer=$(".tracer");
  if(tracer)tracer.setAttribute("d",t?$(`.strand[data-id="${t.id}"] .sel`)?.getAttribute("d")||"":"");
  const label=t?`${t.id}　${t.title} · ${person(t.owner)?.name} · ${statusNames[t.status]} · ${hoursText(t.hours)}${t.checks.length?" · 检查项 "+t.checks.filter(c=>c.done).length+"/"+t.checks.length:""}`:el?.dataset.caption;
  for(const n of $$("#main [data-key]"))n.classList.toggle("lit",ids.has(n.dataset.key));
  for(const c of $$(".ws-cell[data-keys]"))c.classList.toggle("lit",c.dataset.keys.split(" ").some(k=>k&&ids.has(k)));
  const day=el?.dataset.field==="day"?el.dataset.id:el?.dataset.date;
  for(const n of $$(".ws-ruler time"))n.classList.toggle("trace-date",n.dateTime===day);
  for(const n of $$(".ridge button"))n.classList.toggle("trace-date",day?n.dataset.id===day:!!t&&n.dataset.keys.split(" ").includes(t.id));
  for(const n of $$(".caption"))n.textContent=label||n.dataset.hint;
}
function setupPreview(){
  const closest=node=>node?.closest?.(".loom [data-keys],.loom [data-key],.task-card,.node,.record[data-key],.ws-job,.ws-cell[data-keys]");
  for(const [name,out] of [["pointerover",false],["pointerout",true],["focusin",false],["focusout",true]]){
    $("#main").addEventListener(name,e=>{
      const a=closest(e.target),b=closest(e.relatedTarget);
      if(a&&a!==b)preview(out?b||closest(document.activeElement):a);
    });
  }
}

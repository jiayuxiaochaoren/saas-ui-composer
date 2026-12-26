// A6 studies change the encoding, keeping the underlying workspace and actions.
function voyageSwitch(current){
 const choices={A6:["原版"],...voyages};
 return `<div class="brand-switch" role="group" aria-label="A6 品牌图形">${Object.entries(choices).map(([id,[label,mark]])=>
  `<button type="button" data-view="${id}" aria-label="${id} ${label}" aria-pressed="${current===id}">${mark?icon(mark,16):""}${label}</button>`).join("")}</div>`;
}
function marketDetails(market){
 const metric=state.metric, rows=context().rows.filter(p=>p.market===market).sort((a,b)=>b[metric]-a[metric]);
 const amount=p=>p.daily.length?value(metric,p[metric]):"暂无观测";
 const total=rows.some(p=>p.daily.length)?value(metric,rows.reduce((sum,p)=>sum+p[metric],0)):"暂无观测";
 modal(esc(market)+" · 主要市场",`<p>按站点填写的主要市场汇总，每个站点计入一个市场。</p>
  <div class="subhead">近 ${state.days} 天 · ${rows.length} 个站点 · ${metrics[metric][0]} ${total}</div>
  ${rows.map(p=>act("project",identity(p)+amount(p),"result",p.id)).join("")}`);
}
function fleetMark(p,code,oldest){
 if(code==="A6.2"){
  return `<span class="port">${atlasLocations.get(p.market)?.[4]||esc(Array.from(p.market).slice(0,2).join(""))}</span>`;
 }
 if(code==="A6.3")return `<i class="beacon" style="height:${Math.round(100*p.age/oldest)}%"></i>`;
 // A boat acquires sails as its project advances. Every hull is a project link.
 return `<svg viewBox="0 0 32 32" aria-hidden="true" fill="currentColor">
  <path d="M2 23h28l-5 5H8zM16 4h1v18h-1z"/>
  <path d="M15 6Q8 12 4 21H15Z" fill="${p.phase?"currentColor":"none"}" stroke="currentColor" stroke-width="1.15"/>
  <path d="M19 10Q25 14 28 21H19Z" fill="${p.phase>=2?"currentColor":"none"}" stroke="currentColor" stroke-width="1.15"/>
  ${p.phase===3?'<path d="M17 2l9 2-9 2z"/>':""}</svg>`;
}
function fleetPanel(d,code){
 const groups=phaseNames.map((_,i)=>d.rows.filter(p=>p.phase===i).sort((a,b)=>b.age-a.age));
 const waiting=groups.slice(0,3).flat().sort((a,b)=>b.age-a.age)[0];
 const oldest=Math.max(1,...d.rows.map(p=>p.age));
 const rows=groups.map((items,i)=>`<div class="stage-row phase-${i}">
  ${act("phase",phaseNames[i]+`<strong>${items.length}</strong>`,"stage-name",i)}
  <div class="stage-track">${items.map(p=>{
   const hint=esc(p.name+" · "+p.market+" · "+phaseNames[i]+" "+p.age+" 天");
   return act("project",fleetMark(p,code,oldest),"dot"+(p===waiting?" longest":""),p.id,
    `aria-label="${hint}" data-hint="${hint}" data-market="${esc(p.market)}"`);
  }).join("")}</div></div>`).join("");
 const guide={"A6.1":"每艘帆船代表一个站点","A6.2":"每枚印章代表一个站点的主要市场","A6.3":"灯柱越高，阶段停留越久"};
 const spotlight=waiting?act("project",`<span class="stage-pick">${esc(waiting.name)}</span><span>${phaseNames[waiting.phase]} · ${waiting.age} 天</span>${icon("arrow-up-right",16)}
  <span class="next-action">${esc(waiting.task)}</span>`,"stage-lead",waiting.id):"";
 return `<section class="panel distribution stage-summary fleet">
  ${title(`站点分布 <small>${d.rows.length} 个</small>`,more("projects","管理项目"),"02")}
  <div class="stage-rows">${rows}</div>
  <span class="matrix-foot" role="status">${guide[code]}</span>
  ${waiting?'<div class="priority"><span class="stage-label">变现前停留最久</span>'+spotlight+"</div>":""}
 </section>`;
}
function voyageOverview(d,sample,code){
 const map=code==="A6.2";
 return `<div class="editor layout">
  <section class="panel feature voyage-feature">${title(map?"主要市场":"经营概况",more("seo","搜索表现"),"01")}
   ${switchMetrics(d.totals,["clicks","impressions","revenue"])}
   ${map?atlasPlot(d):""}
   ${d.projects.some(p=>p.daily.length)?voyagePlot(d.totals,code):'<div class="period-empty">暂无观测记录</div>'}
  </section>
  ${fleetPanel(d,code)}${projectsBlock(d,"03")}${tasksBlock(d,"04")}${keywordBlock(d,"05")}${contributors(d,"06")}
 </div>`;
}
function voyagePlot(t,code){
 const m=state.metric;
 return `<div class="voyage-key"><span>本期</span><span>上期</span>
   <label class="pick-date">${icon("calendar-blank",15)}按日查看${icon("caret-down",13)}
    <select id="date-${code.replace(".","-")}" aria-label="选择日期查看当日表现">
     <option value="" disabled selected>按日查看</option>
     ${t.series.map((p,i)=>`<option value="${i}">${p.date.slice(5).replace("-","/")} · ${metrics[m][0]} ${value(m,p[m])}</option>`).join("")}
    </select>
   </label>
   <output class="voyage-readout"></output></div>
  <div class="voyage-plot" role="group" aria-label="每日${metrics[m][0]}，选择日期查看详情">
   <svg class="voyage-scene" aria-hidden="true"></svg>
   <div class="voyage-days">${t.series.map((p,i)=>{
    const old=t.previous.series[i];
    const label=`${p.date} ${metrics[m][0]} ${value(m,p[m])}，上期 ${old.date} ${value(m,old[m])}`;
    return act("day","","day-target",i,`aria-label="${label}"`);
   }).join("")}</div>
  </div>`;
}
// Resize the artwork in pixel space. Native controls remain mounted, including
// when the two comparison panes change width or the keyboard has focus.
const voyageSize=new ResizeObserver(entries=>{
 for(const {target} of entries)if(target.isConnected)target.redraw();
});
function bindVoyage(main,d){
 if(main.querySelector(".vA6-2"))bindAtlas(main);
 const m=state.metric, {series,previous}=d.totals;
 const peak=series.reduce((best,p,i)=>p[m]>series[best][m]?i:best,0);
 const read=p=>p.date.slice(5).replace("-","/")+" · "+value(m,p[m]);
 let hovered,focused;
 const renderCursor=[];
 const show=()=>renderCursor.forEach(update=>update(hovered??focused));
 // Tied leaders count equally. A zero day has no leading project.
 const leaders=series.map((day,i)=>{
  const high=Math.max(...d.rows.map(p=>p.series[i][m]));
  return high>0?d.rows.filter(p=>p.series[i][m]===high):[];
 });
 for(const plot of main.querySelectorAll(".voyage-plot")){
  const pane=plot.closest(".pane"),code=pane.dataset.composition;
  const readout=plot.previousElementSibling.querySelector("output");
  const picker=plot.previousElementSibling.querySelector("select");
  picker.addEventListener("change",()=>{
   if(picker.value==="")return;
   const day=Number(picker.value);
   picker.value="";
   dayDetails(day,m);
  });
  const fleet=pane.querySelector(".matrix-foot"),guide=fleet.textContent;
  const signals=pane.querySelectorAll(".fleet .dot");
  fleet.dataset.original=guide;
  let move,width,height;
  renderCursor.push(index=>{
   const current=index??peak;
   const label=series[peak][m]?"峰值":"本期";
   readout.textContent=index==null?label+" "+read(series[current]):read(series[current])+"　上期 "+read(previous.series[current]);
   const best=leaders[index]||[];
   for(const signal of signals)signal.classList.toggle("day-leader",best.some(p=>p.id===signal.dataset.id));
   const who=best.length===1?best[0].name:best.length+" 站并列";
   fleet.textContent=best.length?"当日最高 · "+who+" · "+value(m,best[0].series[index][m]):guide;
   move?.(current);
  });
  plot.redraw=()=>{
   if(width===plot.clientWidth&&height===plot.clientHeight)return;
   width=plot.clientWidth;height=plot.clientHeight;
   if(!width||!height)return;
   move=drawSeascape(plot,code,series,previous.series,m,width,height);
   show();
  };
  plot.redraw();
  voyageSize.observe(plot);
 }
 // Compare the same ordinal day even when the original A6 is on the other side.
 const original=main.querySelector(".vA6 .period");
 if(original){
  const note=original.querySelector(".bar-readout"),targets=original.querySelectorAll("[data-act=day]");
  note.dataset.original=note.textContent;
  renderCursor.push(i=>{
   note.textContent=targets[i]?.dataset.hint??note.dataset.original;
   targets.forEach((target,k)=>target.classList.toggle("matched-day",k===i));
  });
 }
 for(const zone of main.querySelectorAll(".voyage-days,.vA6 .period .sticks")){
  const targets=zone.querySelectorAll("[data-act=day]");
  const index=target=>{
   const button=target?.closest?.("[data-act=day]");
   return button?Number(button.dataset.id):null;
  };
  zone.addEventListener("pointerover",e=>{hovered=index(e.target);show()});
  zone.addEventListener("pointerleave",()=>{hovered=null;show()});
  zone.addEventListener("focusin",e=>{hovered=null;focused=index(e.target);show()});
  zone.addEventListener("focusout",e=>{focused=index(e.relatedTarget);show()});
  zone.addEventListener("keydown",e=>{
   const i=Number(index(e.target));
   const position={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:targets.length-1}[e.key];
   if(position==null||e.metaKey||e.ctrlKey||e.altKey)return;
   e.preventDefault();
   targets[position]?.focus();
  });
 }
}

// Compose the same measures and actions around four different first decisions.
const metrics={clicks:["搜索点击",fmt],impressions:["曝光量",fmt],revenue:["收入",money],conversions:["付费转化",fmt],ctr:["点击率",percent],rank:["平均排名",fmt]};
const value=(m,v)=>metrics[m][1](v);
const empty=text=>`<p class="empty">${text}</p>`;
const headingMarks=["chart-line-up","globe-hemisphere-west","folder-simple","list-checks","lightbulb","wallet"];
const title=(text,end="",idx="")=>`<div class="title"><h2>${idx?`<small class="idx">${idx}</small><span class="study-icon" aria-hidden="true">${icon(headingMarks[Number(idx)-1],18)}</span>`:""}${text}</h2>${end}</div>`;
const openButton=p=>act("project",identity(p),"plain site",p.id);
const projectRow=(p,mode="normal")=>`<div class="project-row ${mode}">${openButton(p)}${badge(p.phase)}<span class="task-label">${esc(p.task)}</span><span class="amount">${fmt(p.clicks)}</span>${ib("project","arrow-up-right","查看 "+p.name,p.id)}</div>`;
function projectsBlock(d,idx=""){
 return `<section class="panel projects-block">${title("项目进展",more("projects"),idx)}
 <div class="project-row tablehead"><span>项目 / 域名</span><span>阶段</span><span class="task-label">下一步</span><span class="amount">点击量</span><span></span></div>
 ${d.rows.slice(0,5).map(p=>projectRow(p)).join("")}</section>`;
}
function taskRow(t){
 return `<div class="todo ${t.done?"done":""}"><label><input type="checkbox" data-task="${t.id}" ${t.done?"checked":""}><span>${esc(t.text)}</span></label>${ib("project","caret-right","查看关联项目 "+findProject(t.projectId).name,t.projectId)}</div>`;
}
function tasksBlock(d,idx=""){
 const count=d.tasks.filter(t=>t.done).length;
 return `<section class="panel todo-block">${title("今日待办 <small>"+count+" / "+d.tasks.length+"</small>",ib("add-task","plus","添加待办")+more("tasks"),idx)}
 <div class="track"><i style="width:${count/(d.tasks.length||1)*100}%"></i></div>
 ${d.tasks.slice(0,6).map(taskRow).join("")||empty("这个站点还没有待办")}</section>`;
}
function spark(numbers){
 const min=Math.min(...numbers),span=Math.max(...numbers)-min||1;
 const path=numbers.map((v,i)=>[100*i/(numbers.length-1||1),25-(v-min)*21/span].join(",")).join(" ");
 return `<svg aria-hidden="true" class="spark" viewBox="0 0 100 28" preserveAspectRatio="none"><polyline points="${path}" vector-effect="non-scaling-stroke" stroke="currentColor" stroke-linejoin="round" stroke-width="1.8" fill="none"/></svg>`;
}
function keywordRow(k){
 return `<div class="keyword-row">${act("keyword",esc(k.term),"plain key-name",k.id)}${spark(k.trend)}<span>${fmt(k.volume)}</span><span>${k.difficulty}</span><b>${k.score}</b>${ib("save",k.saved?"check":"bookmark-simple",k.saved?"移出词库":"加入词库",k.id,k.saved?"saved":"")}</div>`;
}
function keywordBlock(d,idx=""){
 return `<section class="panel key-block">${title("新词机会",more("discover"),idx)}<div class="keyword-row tablehead"><span>关键词</span><span>搜索趋势</span><span>月搜索量</span><span>难度</span><span>评分</span><span></span></div>
 ${d.keywords.filter(k=>!k.saved).slice(0,5).map(keywordRow).join("")||empty("暂无待验证关键词")}</section>`;
}
function bars(t,metric){
 const list=t.series,high=Math.max(...list.map(d=>d[metric])),peak=list.findIndex(d=>d[metric]===high);
 const top=Math.ceil(high/(high<200?20:100))*(high<200?20:100)||1;
 return `<div class="columns"><div class="bar-readout" role="status">${high>0?"峰值　"+list[peak].date.slice(5).replace("-","/")+" · "+value(metric,high):"暂无记录"}</div>
 <div class="sticks">${list.map((pt,i)=>{
 const date=pt.date.slice(5).replace("-","/"),hint=date+" · "+value(metric,pt[metric]);
 return act("day",`<i style="height:${100*pt[metric]/top}%"></i><small>${i%Math.ceil(list.length/6)===0||i===list.length-1?date:""}</small>`,"column"+(i===peak?" peak":""),i,`data-hint="${hint}" aria-label="${date} ${metrics[metric][0]} ${pt[metric]}"`)
 }).join("")}</div></div>`;
}
function switchMetrics(t,fields){
 return `<div class="metrics">${fields.map(m=>act("metric",`<span>${metrics[m][0]}</span><strong>${value(m,t[m])}</strong>${diff(t[m],t.previous[m])}`,"metric",m,`aria-pressed="${state.metric===m}"`)).join("")}</div>`;
}
function distribution(d,idx="",sample){
 const rows=[...d.rows].sort((a,b)=>b.phase-a.phase);
 return `<section class="panel distribution">${title("站点分布",more("projects","管理项目"),idx)}
 <div class="matrix"><div class="marks" style="--cols:${Math.max(3,Math.ceil(Math.sqrt(rows.length*1.5)))}">${rows.map(p=>act("project",phaseSymbol(p.phase),"dot",p.id,`aria-label="${esc(p.name)} · ${phaseNames[p.phase]}" data-hint="${esc(p.name)} · ${phaseNames[p.phase]} · ${p.age} 天"`)).join("")}</div>
 <div class="legend">${phaseNames.map((label,n)=>act("phase",phaseSymbol(n)+label+`<strong>${rows.filter(r=>r.phase===n).length}</strong>`,"",n)).reverse().join("")}</div></div>
 <div class="matrix-foot" role="status">共 ${rows.length} 个站点　·　每个${sample?.key==="data"?"方点":"圆点"}代表一个站点</div></section>`;
}
function editorial(d,sample){
 if(sample && ["productivity","brand"].includes(sample.key)) return commercialOverview(d,sample);
 return `<div class="editor layout">
 <section class="panel feature">${title("经营概况",more("seo","搜索表现"),"01")}
 ${switchMetrics(d.totals,["clicks","impressions","revenue"])}${launchModeLab?periodChart(d.totals,state.metric,sample,d.projects.some(p=>p.daily.length)):bars(d.totals,state.metric)}</section>
 ${distribution(d,"02",sample)}${projectsBlock(d,"03")}${tasksBlock(d,"04")}${keywordBlock(d,"05")}${contributors(d,"06")}</div>`;
}
function contributors(d,idx=""){
 const rows=[...d.rows].sort((a,b)=>b.revenue-a.revenue).slice(0,5);
 return `<section class="panel rank-block">${title("收入贡献",more("income","收益统计"),idx)}<div class="ranking">${rows.map(p=>
 act("project",mark(p)+`<span><b>${esc(p.name)}</b><span class="track"><i style="width:${p.revenue/(rows[0].revenue||1)*100}%"></i></span></span><strong>${money(p.revenue)}</strong>`,"rank",p.id)).join("")}</div></section>`;
}
function flow(t){
 const levels=["impressions","clicks","conversions"];
 return `<section class="panel flow">${title("搜索转化",more("seo","数据明细"))}
 ${levels.map((m,i)=>act("go",`<span>${metrics[m][0]}</span><div class="flow-band"><i style="--step:${i}"></i></div><b>${fmt(t[m])}</b><small>${!i?"基数":t[levels[i-1]]?percent(100*t[m]/t[levels[i-1]]):"—"}</small>`,"flow-row",i===2?"income":"seo")).join("")}
 <div class="footnote">按阶段列示，转化率相对于上一步</div></section>`;
}
function incomeCard(d){
 const t=d.totals;
 return `<section class="panel bill">${title("站点总收入 · USD",more("income","收益统计"))}
 <div class="bank"><div><strong>${money(t.revenue)}</strong><span>与前 ${state.days} 天相比 ${diff(t.revenue,t.previous.revenue)}</span></div>
 <svg viewBox="0 0 280 197" aria-hidden="true">${Array.from({length:38},(_,i)=>`<ellipse cx="143" cy="99" rx="128" ry="${41+i*.75}" transform="rotate(${i*3.75-80} 143 99)"/>`).join("")}</svg></div>
 <div class="bill-foot"><span>付费转化 <b>${t.conversions} 次</b></span><span>客单价 <b>${t.conversions?money(t.revenue/t.conversions):"—"}</b></span><span>产生收入 <b>${d.rows.filter(p=>p.revenue>0).length} 站</b></span></div></section>`;
}
function curve(t,metric,sample){
 const series=t.series,high=Math.max(1,...series.map(p=>p[metric]));
 const unit=10**Math.floor(Math.log10(high));
 const top=Math.ceil(high/Math.max(3,unit*.3))*Math.max(3,unit*.3);
 const points=series.map((p,i)=>[i*1000/(series.length-1),195-195*p[metric]/top]);
 const line=chartPath(points,sample?.curve);
 return `<div class="curve"><output>${metrics[metric][0]}合计　${value(metric,t[metric])}</output><div class="graph">
 ${[0,1,2,3].map(i=>`<small class="tick" style="bottom:${i/3*100}%">${value(metric,Math.round(top*i/3))}</small>`).join("")}
 <svg viewBox="0 0 1000 195" preserveAspectRatio="none" aria-hidden="true"><path d="${line} L1000,195 L0,195Z" fill="var(--teal)" fill-opacity=".10"/>
 <path d="${line}" fill="none" stroke="var(--teal)" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>
 ${series.map((p,i)=>act("day",`<small>${i%Math.ceil(series.length/6)===0||i===series.length-1?p.date.slice(5).replace("-","/"):""}</small>`,"curve-spot",i,`style="left:${i*100/(series.length-1)}%;--point:${points[i][1]/1.95}%;width:${100/series.length}%" data-hint="${p.date}　${value(metric,p[metric])}" aria-label="${p.date} ${metrics[metric][0]} ${p[metric]}"`)).join("")}</div></div>`;
}
function business(d,sample){
 return `<div class="business layout">${incomeCard(d)}${flow(d.totals)}
 <section class="panel trend">${title("经营趋势",`<div class="toggle">${["revenue","clicks","impressions"].map(m=>act("trend",metrics[m][0],"",m,`aria-pressed="${state.compare===m}"`)).join("")}</div>`)}${curve(d.totals,state.compare,sample)}</section>
 ${contributors(d)}${projectsBlock(d)}${tasksBlock(d)}${keywordBlock(d)}${distribution(d)}</div>`;
}
function projectCard(p){
 const late=p.age>14&&p.phase!==3;
 return `<article class="ticket">${act("project",identity(p,p.domain)+`<p>${esc(p.task)}</p>`,"plain",p.id)}
 <div class="ticket-foot"><span class="${late?"late":""}">${icon(late?"warning":"clock",15)}${p.phase===3?money(p.revenue):"停留 "+p.age+" 天"}</span>
 ${p.phase===3?act("project","详情"+icon("arrow-up-right",14),"link",p.id):act("advance","推进"+icon("arrow-right",14),"link",p.id)}</div></article>`;
}
function operations(d){
 const todo=d.tasks.filter(t=>!t.done),pos=state.taskIndex%Math.max(1,todo.length);
 return `<div class="ops">
 <section class="panel daily">${title("今日待办 <small>"+todo.length+" 项未完成</small>",more("tasks"))}
 ${todo.length?taskRow(todo[pos]):empty("今日待办已全部完成")}
 <div class="arrows">${ib("prev-task","caret-left","上一条待办")}${todo.length?pos+1:0} / ${todo.length}${ib("next-task","caret-right","下一条待办")}</div></section>
 <div class="board">${phaseNames.map((name,n)=>{
 const items=d.rows.filter(p=>p.phase===n).sort((a,b)=>n===3?b.revenue-a.revenue:b.age-a.age);
 const open=expanded.has(n);
 return `<section class="panel lane"><div class="lane-title">${phaseSymbol(n)}<h2>${name}</h2><b>${items.length}</b>${ib("new","plus","新建"+name+"项目",n)}</div>
 ${items.slice(0,open?items.length:3).map(projectCard).join("")||empty("暂无项目")}
 ${items.length>3?act("expand",open?"收起项目":"再看 "+(items.length-3)+" 个项目"+icon("caret-down",14),"expand",n,`aria-expanded="${open}"`):""}</section>`;
 }).join("")}</div>
 <div class="layout">${keywordBlock(d)}${contributors(d)}</div></div>`;
}
const expanded=new Set();
function scatter(d){
 const metric=state.y||"revenue",maxX=Math.max(1,...d.rows.map(p=>p.clicks)),maxY=Math.max(1,...d.rows.map(p=>p[metric]));
 const xMax=Math.ceil(maxX/100)*100,yMax=metric==="ctr"?Math.ceil(maxY):Math.ceil(maxY/20)*20;
 return `<section class="panel scatter">${title("站点分布",`<div class="toggle">${["revenue","ctr"].map(m=>act("axis",metrics[m][0],"",m,`aria-pressed="${m===metric}"`)).join("")}</div>`)}
 <div class="axes-key"><span>${metrics[metric][0]} ↑</span><span>圆越大曝光越多 · 数字表示相邻站点数</span></div><div class="plot" data-metric="${metric}" data-xmax="${xMax}" data-ymax="${yMax}">
 ${[0,.25,.5,.75,1].map(f=>`<i class="tick-y" style="bottom:${100*f}%"><small>${value(metric,f*yMax)}</small></i><i class="tick-x" style="left:${100*f}%"><small>${fmt(f*xMax)}</small></i>`).join("")}
 </div><div class="axes-key"><div class="keys">${phaseNames.map((v,n)=>`<span>${phaseSymbol(n)}${v}</span>`).join("")}</div>搜索点击 →</div></section>`;
}
function inspector(d){
 const p=d.selected,n=d.rows.indexOf(p);
 return `<section class="panel inspect">${title("站点透视",`<div class="arrows">${ib("focus","caret-left","上一站",d.rows.at(n-1).id)}${n+1} / ${d.rows.length}${ib("focus","caret-right","下一站",d.rows[(n+1)%d.rows.length].id)}</div>`)}
 ${openButton(p)}
 <dl>${["clicks","impressions","ctr","rank","conversions","revenue"].map(m=>`<div><dt>${metrics[m][0]}</dt><dd>${value(m,p[m])}</dd></div>`).join("")}</dl>
 ${act("project","项目详情"+icon("arrow-up-right",15),"btn",p.id)}</section>`;
}
function explore(d){
 return `<div class="explore layout">${scatter(d)}${inspector(d)}
 <section class="panel explore-list">${title("站点对比",more("seo","查看全部"))}${dataTable(d.rows,["clicks","impressions","ctr","rank","revenue"],true)}</section>
 ${keywordBlock(d)}${tasksBlock(d)}</div>`;
}
const compositions={A:editorial,B:business,C:operations,D:explore};

// Group marks whose hit targets collide at the current plot size. Keep the original
// coordinates for each record and expose all members with their exact values.
const plotSize=new ResizeObserver(entries=>{
 for(const {target} of entries)if(target.isConnected)plotSites(target,context());
});
function plotSites(plot,d){
 const {metric,xmax,ymax}=plot.dataset;
 const w=plot.clientWidth,h=plot.clientHeight;
 if(!w||!h||plot.dataset.size===w+"x"+h)return;
 plot.dataset.size=w+"x"+h;
 const max=Math.max(1,...d.rows.map(p=>p.impressions));
 const groups=d.rows.map(p=>{
  const size=Math.max(6,Math.sqrt(p.impressions/max)*Math.min(42,w*.093));
  return {x:w*p.clicks/xmax,y:h*p[metric]/ymax,items:[p],size};
 });
 const r=g=>Math.max(11,g.size/2);
 for(let i=0;i<groups.length;i++){
  const g=groups[i];
  for(let j=i+1;j<groups.length;j++){
   const t=groups[j];
   if(Math.hypot(g.x-t.x,g.y-t.y)>r(g)+r(t)+5)continue;
   const weight=t.items.length/(g.items.length+t.items.length);
   g.x+=(t.x-g.x)*weight;g.y+=(t.y-g.y)*weight;
   g.items.push(...t.items);
   g.size=28;
   groups.splice(j,1);
   i=-1;break;
  }
 }
 const focus=plot.contains(document.activeElement);
 plot.querySelectorAll(".bubble").forEach(node=>node.remove());
 const maxY=Math.max(...d.rows.map(p=>p[metric]));
 plot.insertAdjacentHTML("beforeend",groups.map(({x,y,items,size})=>{
  const active=items.find(p=>p.id===d.selected.id);
  const p=active||items[0],group=items.length>1;
  const hint=group?items.length+" 个相邻站点，点击展开":p.name+" · "+fmt(p.clicks)+" 次点击 · "+value(metric,p[metric]);
  const show=!group&&(active||p[metric]===maxY&&maxY>0);
  const label=group?items.length:show?`<b>${esc(p.name)}</b>`:"";
  return act(group?"cluster":"focus",label,"bubble "+(group?"cluster":"c"+p.phase),group?items.map(row=>row.id).join(","):p.id,
   `aria-pressed="${!!active}" aria-label="${esc(hint)}" title="${esc(hint)}" style="--diam:${size}px;left:${100*x/w}%;bottom:${100*y/h}%" data-side="${x>w*.55?"left":"right"}"`);
 }).join(""));
 if(focus)plot.querySelector("[aria-pressed=true]")?.focus({preventScroll:true});
}
function showGroup(ids){
 const entries=context().rows.filter(row=>ids.includes(row.id)).sort((a,b)=>b.clicks-a.clicks);
 const k=state.y||"revenue";
 modal("相邻站点 · "+entries.length,`<p>搜索点击与${metrics[k][0]} · 选择站点查看详情</p>`+
 entries.map(p=>act("select-site",identity(p)+`<span>${fmt(p.clicks)} 次 · ${value(k,p[k])}</span>`,"result pick-site",p.id)).join(""));
}

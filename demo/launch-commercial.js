// Both directions use the daily records behind the overview and the same drill-down.
// The preceding period uses the same ordinal day, with both dates exposed on focus.
function periodChart(t,metric,sample,observed) {
 const series=t.series, prior=t.previous.series, n=series.length;
 if(!observed)return '<div class="period-empty">暂无观测记录</div>';
 const line=sample.key==="brand" || (launchModeLab && sample.key==="productivity");
 const max=Math.max(...series.concat(prior).map(p=>p[metric]));
 const step=10**Math.floor(Math.log10((max||1)/3));
 const gap=Math.max(1, Math.ceil(max/(3*step))*step);
 const ceiling=gap*3, pct=v=>100*v/ceiling, val=v=>value(metric,v);
 const peak=series.reduce((best,p,i)=>p[metric]>series[best][metric]?i:best,0);
 const day=p=>p.date.slice(5).replace("-","/");
 const points=arr=>arr.map((p,i)=>[(i+.5)*1000/n,200-2*pct(p[metric])]);
 const interpolation=launchModeLab&&line?"monotone":sample.curve;
 const latest=chartPath(points(series),interpolation);
 const previous=chartPath(points(prior),interpolation);
 const read=t=>day(t)+" · "+val(t[metric]);
 const ticks=Array.from({length:7},(_,i)=>Math.round(i*(n-1)/6));
 // Each day is a full-height native button. Geometry alone never captures clicks.
 const targets=series.map((p,i)=>{
  const old=prior[i], caption=day(p), hint=read(p)+"　上期 "+read(old);
  const tick=ticks.indexOf(i);
  const label=tick>=0?caption:"";
  return act("day",`<i style="height:${pct(p[metric])}%"></i><small>${label}</small>`,
    "column"+(p[metric]&&i===peak?" peak":"")+(i===n-1?" last":"")+(tick%2?" minor-tick":""),
    i,`style="--reading:${pct(p[metric])}%;--prior:${pct(old[metric])}%" data-hint="${hint}" aria-label="${p.date} ${metrics[metric][0]} ${val(p[metric])}，上期 ${old.date} ${val(old[metric])}"`);
 }).join("");
 return `<div class="columns period ${line?"period-line":"period-bar"}">
  <div class="period-head"><div class="period-key"><span>本期</span><span>上期</span></div>
   <div class="bar-readout" role="status">${series[peak][metric]?"峰值　"+read(series[peak]):"本期 "+val(0)}</div>
  </div>
  <div class="sticks" role="group" aria-label="${metrics[metric][0]}逐日对照">
   ${[0,1,2,3].map(i=>`<span aria-hidden="true" class="period-rule" style="bottom:${i/3*100}%"><span>${val(i*gap)}</span></span>`).join("")}
   <svg aria-hidden="true" viewBox="0 0 1000 200" preserveAspectRatio="none">
    ${line?`<defs><linearGradient id="tide-${sample.key}" x2="0" y2="1">
      <stop stop-color="var(--series-main)" style="stop-opacity:var(--chart-area-opacity)"/><stop offset=".85" stop-color="var(--series-main)" stop-opacity="0"/>
     </linearGradient></defs>
     <path fill="url(#tide-${sample.key})" d="${latest} L${1000-500/n},200 L${500/n},200 Z"/>
     <path class="current-line" vector-effect="non-scaling-stroke" d="${latest}"/>`:""}
    ${line?"":`<path class="prior-edge" fill="none" stroke="var(--surface)" stroke-width="3.5" vector-effect="non-scaling-stroke" d="${previous}"/>`}
    <path class="prior-line" vector-effect="non-scaling-stroke" d="${previous}"/>
   </svg>
   ${targets}
  </div>
 </div>`;
}

// Brand illustration is isolated from the data scales. All paints come from the
// active theme. Layered coastline, a cut-paper sail and its reflection echo the mark.
function crossing(){
 const hauls=Array.from({length:26},(_,i)=>{
  const y=81+i*1.7, x=273+Math.sin(i*7)*5, w=9+Math.sin(i*.9)*4+(26-i)*.73;
  return `<path d="M${x-w} ${y}h${w*2}" stroke="var(--sun)" stroke-width="${.7+i%3*.35}" opacity="${.83-i*.026}"/>`;
 }).join("");
 const ripples=Array.from({length:70},(_,i)=>{
  const x=i*97%420, y=84+(i*13)%42;
  return `<path d="M${x} ${y}h${2+(i*7)%24}" stroke="currentColor" opacity="${.18+(i%4)*.055}"/>`;
 }).join("");
 return `<svg class="crossing" aria-hidden="true" viewBox="0 0 420 126" preserveAspectRatio="xMidYMid slice">
 <defs>
  <linearGradient id="water" x2="0" y2="1"><stop stop-color="var(--surface)"/><stop offset="1" stop-color="var(--coast)" stop-opacity=".4"/></linearGradient>
  <linearGradient id="sky" x2="0" y2="1"><stop stop-color="var(--surface)"/><stop offset="1" stop-color="var(--sun)" stop-opacity=".24"/></linearGradient>
 </defs>
 <path fill="url(#sky)" d="M0 0h420v81H0z"/>
 <circle cx="274" cy="59" r="24" fill="var(--sun)"/>
 <path d="M0 50l32-8 24 4 21-2 34 9 26-3 33 12 19-1 21 5 18-2 23 6 16-2 25 3 37-10 28 2 38-24 25 3v43H0z" fill="var(--coast)" opacity=".2"/>
 <path d="M0 27l24 10 12 2 8 6 22 8 9-1 26 11 12 2 28 10 59 7H0zM420 31l-21 16-22 6-13 7-32 8-6 4-46 10h140z" fill="var(--coast)" opacity=".53"/>
 <path d="M0 41l23 3 11 7 14 2 21 12 13 2 16 8 56 6H0zM420 47l-35 18-24 2-12 7-48 7h119z" fill="var(--coast)"/>
 <path fill="url(#water)" d="M0 81h420v45H0z"/>
 ${hauls}${ripples}
 <g fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round">
  <path d="M216 31q5 0 8 4 2-4 7-5m-24 12q3-1 6 2 1-2 5-3m115-12q4-1 6 2 2-4 6-4"/>
  <path d="M116 103h37m-17-4h34m-22 9h23m-77-7h10m86-1h12" opacity=".65"/>
 </g>
 <g transform="translate(133 23)">
  <path d="M35 0v68M5 65L34 4" fill="none" stroke="currentColor" stroke-width="1.1"/>
  <path d="M32 10L7 61h25Z" fill="var(--surface)"/><path d="M32 35L19 61h13Z" fill="var(--sun)"/>
  <path d="M39 7Q60 40 61 62L39 60Z" fill="currentColor"/>
  <path d="M0 66q34 4 70-1l-11 8H9Z" fill="currentColor"/>
  <path d="M35 0l14 4-14 3Z" fill="var(--sun)"/>
  <path d="M22 77l36-1-5 3-22 1 18 3-12 1Z" fill="currentColor" opacity=".35"/>
 </g>
 <path d="M0 110l19 3 7 3 18 1 23 9H0zm420-13-14 2-12 8-13-2-28 12-39 9h106z" fill="var(--coast)"/>
 </svg>`;
}

function stageSummary(d,branded){
 const groups=phaseNames.map((_,i)=>d.rows.filter(p=>p.phase===i).sort((a,b)=>b.age-a.age));
 const largest=Math.max(1,...groups.map(items=>items.length));
 const waiting=d.rows.filter(p=>p.phase!==3).sort((a,b)=>b.age-a.age)[0];
 const rows=groups.map((items,i)=>`<div class="stage-row">
   ${act("phase",phaseNames[i]+`<strong>${items.length}</strong>`,"stage-name",i)}
   <div class="stage-track" style="--total:${largest}">${items.map(p=>act("project",phaseSymbol(i),"dot"+(p===waiting?" longest":""),p.id,
     `aria-label="${esc(p.name)} · ${phaseNames[p.phase]} · ${p.age} 天" data-hint="${esc(p.name)} · ${phaseNames[p.phase]} · ${p.age} 天"`)).join("")}</div>
  </div>`).join("");
 const spotlight=waiting?act("project",`<span class="stage-pick">${esc(waiting.name)}</span><span>${phaseNames[waiting.phase]}阶段 · ${waiting.age} 天</span>${icon("arrow-up-right",15)}`,"stage-lead",waiting.id):"";
 return `<section class="panel distribution stage-summary">
  ${title("站点分布",more("projects","管理项目"),"02")}
  ${branded?crossing():""}
  <div class="stage-rows">${rows}</div>
  <span class="matrix-foot" role="status">共 ${d.rows.length} 个站点 · 每格代表一个站点</span>
  ${waiting?'<span class="stage-label">变现前停留最久</span>'+spotlight:""}
 </section>`;
}

function commercialOverview(d,sample){
 const branded=sample.key==="brand";
 return `<div class="editor layout">
  <section class="panel feature">${title("经营概况",more("seo","搜索表现"),"01")}
   ${switchMetrics(d.totals,["clicks","impressions","revenue"])}
   ${periodChart(d.totals,state.metric,sample,d.projects.some(p=>p.daily.length))}
  </section>
  ${stageSummary(d,branded)}${projectsBlock(d,"03")}${tasksBlock(d,"04")}${keywordBlock(d,"05")}${contributors(d,"06")}
 </div>`;
}

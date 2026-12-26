// The comparison frame keeps Weft's project, filters, edit buffer and routes alive.
// Only its upper summary changes. The board, list, detail drawer and actions stay native.
const weftModes = query.get("modeLab")==="1" ? (() => {
  const current=()=>{
    const mode=document.documentElement.dataset.designMode;
    return ["classic","modern","brand","explore"].includes(mode)?mode:"modern";
  };
  const ids=tasks=>tasks.map(t=>t.id).join(" ");
  const groupSet=(tasks,i)=>tasks.filter(t=>t.group===i);
  const stageSet=(tasks,s)=>tasks.filter(t=>t.status===s);
  const taskAttrs=t=>`data-key="${t.id}" data-act="task" data-id="${t.id}" aria-label="${esc([t.id,t.title,groupNames[t.group],statusNames[t.status]].join('，'))}"`;
  const filter=(tasks,field,value,extra="")=>{
    const isGroup=field==="group", name=isGroup?groupNames[value]:statusNames[value];
    const list=isGroup?groupSet(tasks,value):stageSet(tasks,value);
    return `<button class="wf-filter ${extra}" data-act="slice" data-field="${field}" data-id="${value}"
      data-keys="${ids(list)}" aria-pressed="${String(ui[field])===String(value)}" aria-label="${name} · ${list.length} 项">
      ${isGroup?ribbon(value):stateMark(value)}<span>${name}</span><b>${list.length}</b></button>`;
  };
  const groups=tasks=>groupNames.map((_,i)=>filter(tasks,"group",i)).join("");
  const statuses=tasks=>stages.map(s=>filter(tasks,"status",s)).join("");
  function compact(tasks){
    return `<div class="wf-plain">
      <div><small>任务状态</small>${statuses(tasks)}</div>
      <div><small>项目分组</small>${groups(tasks)}</div>
    </div>`;
  }
  function progress(tasks){
    const groups=groupNames.map((g,i)=>{
      const records=groupSet(tasks,i).sort((a,b)=>stages.indexOf(b.status)-stages.indexOf(a.status));
      const nrDone=stageSet(records,"done").length;
      return `<div class="wf-progress">
        ${filter(tasks,"group",i)}
        <div class="wf-track">${records.map(t=>`<button class="wf-slot ${t.status}" ${taskAttrs(t)}><i></i></button>`).join("")||'<small>暂无任务</small>'}</div>
        <small>完成 <b>${nrDone}</b> / ${records.length}</small>
      </div>`;
    }).join("");
    const legend=[...stages].reverse().map(s=>filter(tasks,"status",s)).join("");
    return `<div class="wf-heading"><b>分组进度</b><div class="wf-stages">${legend}</div></div>${groups}`;
  }
  // A fan has one common endpoint. Sort by the opposite edge before splitting
  // the strands so no two tasks ever cross, including reverse (group) tracing.
  function woven(tasks){
    const byGroup=ui.group!==""&&!ui.status;
    const key=byGroup?+ui.group:ui.status||stages.find(s=>stageSet(tasks,s).length);
    const selected=byGroup?groupSet(tasks,key):stageSet(tasks,key);
    const label=byGroup?groupNames[key]:statusNames[key];
    const lane=byGroup?key:stages.indexOf(key);
    const peers=Array.from({length:4},(_,i)=>byGroup?stageSet(selected,stages[i]):groupSet(selected,i));
    // Where labels would collide, retain one band per occupied group/status
    // intersection. Its count opens the same underlying records.
    const lines=peers.flatMap((items,i)=>items.length>2?[{items,i,index:0,count:1}]:
      items.map((t,index)=>({items:[t],i,index,count:items.length})));
    const pieces=lines.map(({items,i,index,count},order)=>{
      const t=items[0],more=items.length>1;
      const row=i*48+24+(index-(count-1)/2)*21, pitch=39/Math.max(5,lines.length);
      const core=lane*48+24+(order-(lines.length-1)/2)*pitch;
      const [y,z,r,h]=byGroup?[core,row,pitch*.41,9]:[row,core,9,pitch*.41];
      const a=byGroup?396:531,b=byGroup?269:404;
      const curve=(p,q)=>`M0 ${p}H90 C${a} ${p} ${b} ${q} 710 ${q}H800`;
      const d=`${curve(y-r,z-h)}V${z+h}H710 C${b} ${z+h} ${a} ${y+r} 90 ${y+r}H0Z`;
      const caption=`${groupNames[t.group]} · ${statusNames[t.status]} · ${items.length} 项`;
      const attr=more?`data-act="range" data-keys="${ids(items)}" data-caption="${caption}" aria-label="${caption}"`:taskAttrs(t);
      const color=groupColor(t.group);
      const path=`<g tabindex="0" role="button" class="strand wf-yarn" ${attr} style="--yarn:${color}">
       <path fill="var(--yarn)" fill-opacity=".72" d="${d}"/><path fill="url(#wf-twill)" d="${d}"/>
       <path stroke="var(--paper)" opacity=".7" stroke-dasharray="2 3" stroke-width=".8" d="${curve(y-r*.65,z-h*.65)} ${curve(y+r*.65,z+h*.65)}"/>
       <path class="sel" vector-effect="non-scaling-stroke" d="${d}"/></g>`;
      const tag=`<span class="wf-tag" ${more?"":`data-key="${t.id}"`} style="${byGroup?"right":"left"}:0;top:${row/192*100}%;--yarn:${color}">
       ${more?items.length+" 项":serial(t.id)}</span>`;
      return {path,tag};
    });
    return `<div class="wf-heading"><b>任务分布</b><small>${label} · ${selected.length} 项</small></div>
      <div class="wf-fan">
       <div class="wf-ports">${groups(tasks)}</div>
       <div class="wf-canvas">
        <svg viewBox="0 0 800 192" preserveAspectRatio="none" role="group" aria-label="${label} · 任务与分组">
         <defs><pattern id="wf-twill" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M-2.5 2.5 2.5 -2.5M0 5 5 0M2.5 7.5 7.5 2.5" stroke="var(--paper)" stroke-opacity=".2" stroke-width="1.4"/></pattern></defs>
         ${pieces.map(p=>p.path).join("")}
        </svg>${pieces.map(p=>p.tag).join("")}
       </div>
       <div class="wf-ports">${statuses(tasks)}</div>
      </div>`;
  }
  function serial(id){
    const p=id.lastIndexOf("-")+1;
    return `<span>${esc(id.slice(0,p))}</span>${esc(id.slice(p))}`;
  }
  function stamps(tasks){
    return `<div class="wf-quilt"><b>任务织标</b>${statuses(tasks)}
     ${groupNames.map((g,i)=>`${filter(tasks,"group",i)}${stages.map(s=>{
        const records=stageSet(groupSet(tasks,i),s);
        return `<div class="wf-cell" style="--yarn:${groupColor(i)}">${records.map(t=>`<button class="wf-stamp" ${taskAttrs(t)}>${serial(t.id)}</button>`).join("")||'<small>—</small>'}</div>`;
      }).join("")}`).join("")}
    </div>`;
  }
  function panel(tasks){
    const mode=current();
    const title={
      classic:"选择分组或状态筛选任务",
      modern:"按完成进度排列，选择分段查看任务",
      brand:"选择状态或分组聚焦，选择织带查看任务",
      explore:"选择织标查看任务，选择行列筛选"
    }[mode];
    return `<section class="graphic wf-panel" aria-label="全项目任务分布">
     <div class="loom">${tasks.length?({classic:compact,modern:progress,brand:woven,explore:stamps})[mode](tasks):'<div class="no-data">暂无任务</div>'}</div>
     ${tasks.length?`<div class="caption" data-hint="${title}">${title}</div>`:""}
    </section>`;
  }
  window.addEventListener("orbit-design-mode",()=>{
    const graphics=$("#graphics");
    if(!graphics||graphics.dataset.reading===current())return;
    const focused=document.activeElement;
    const key=graphics.contains(focused)?focused.dataset:null;
    renderGraphic();
    if(key){
      const next=$$("[data-act]",graphics).find(n=>n.dataset.act===key.act&&n.dataset.field===key.field&&n.dataset.id===key.id);
      (next||$(".wf-filter",graphics))?.focus({preventScroll:true});
    }
  });
  return {current,panel};
})() : null;

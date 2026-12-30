"use strict";
// Four independent pairs. Share Weft's geometry, calendar and planning rules,
// but never read or write the live workspace or any other catalog example.
const orbitWeftKit = (() => {
  const props = typeof originalProps === "undefined" ? {} : originalProps;
  if (Object.hasOwn(props,"content")) {
    let active;
    return {
      renderItem(id) {
        active=id==="weft-impact" ? portableReview(props,id) : portablePanel(props,planning,bindStrands);
        return active.renderItem(id);
      },
      bindItem(root){return active.bindItem(root);}
    };
  }

  // The group colour follows the order of its first visible record. The host
  // may bind a date range, a measured row or an edge without other project data.
  function planning(id,c,rows,{text,key,amount,attrs,requireField}) {
    const dye=i=>"var(--wf-"+i%4+")";
    const unit=c.unit==null?"":" "+text(c.unit);
    if(id==="weft-swatches")return '<div class="wf-members">'+rows.map((r,i)=>{
      requireField(Number.isSafeInteger(r.completed)&&Number.isSafeInteger(r.total)&&r.total>0&&
        r.completed>=0&&r.completed<=r.total,"需提供有效的已完成项数与总项数");
      // Keep the exact ratio. Draw separate stitches for small counts only.
      const line=r.total<=24 ? '<i class="wf-sewn"></i>'.repeat(r.completed)+'<i></i>'.repeat(r.total-r.completed) :
        '<i style="opacity:1;background:linear-gradient(to right,var(--surface) '+r.completed/r.total*100+'%,var(--ink) 0)"></i>';
      return '<div><div class="wf-patches"><button '+attrs(r)+' style="--yarn:'+dye(i)+
        '"><span>'+text(r.label)+' · '+r.completed+' / '+r.total+'</span><span class="wf-stitches">'+line+
        '</span></button></div></div>';
    }).join("")+'</div>';
    if(id==="weft-load")return '<div class="wf-load">'+rows.map(r=>{
      requireField(amount(r.used)&&amount(r.capacity)&&r.capacity>0&&r.used<=r.capacity,"需要有效的用量和容量");
      return '<button '+attrs(r)+' style="--pct:'+r.used/r.capacity*100+'%"><b>'+text(r.label)+
        '</b><small>'+r.used+' / '+r.capacity+unit+'</small></button>';
    }).join("")+'</div>';
    if(id==="weft-gantt"){
      const {start,end,size,bars}=portableDays(rows);
      return '<div class="wf-line"><small>'+start+'</small><small>'+end+'</small></div>'+
        '<div class="wf-gantt" style="--days:'+(size>31 ? 1 : size)+'">'+bars.map(({r,left,width},i)=>
          '<button '+attrs(r)+'><span><b>'+text(r.label)+'</b><small>'+r.start+' – '+r.end+
          '</small></span><span class="wf-track"><i style="--yarn:'+dye(i)+';left:'+left+'%;width:'+width+
          '%"></i></span></button>').join("")+'</div>';
    }
    if(id==="weft-ridge"){
      requireField(rows.length>1&&rows.every(r=>amount(r.value)),"需提供至少两个非负读数");
      const peak=rows.reduce((n,r)=>Math.max(n,r.value),0)||1;
      const y=r=>129-115*r.value/peak;
      const points=rows.map((r,i)=>(i+.5)*1000/rows.length+","+y(r)).join(" ");
      const current=rows.find(r=>r.id===props.selected) || rows.at(-1);
      return '<div class="wf-line"><b>'+text(current.label)+'</b><strong>'+current.value+unit+'</strong></div>'+
        '<div class="wf-viewport"><div class="wf-ridge" style="--count:'+rows.length+'">'+
        '<svg viewBox="0 0 1000 136" preserveAspectRatio="none" aria-hidden="true"><defs>'+
        '<pattern id="wf-twill" width="7" height="7" patternUnits="userSpaceOnUse">'+
        '<path d="M0 7L7 0" stroke="var(--surface)" stroke-opacity=".3"/></pattern></defs>'+
        [31,64,96,129].map(n=>'<path d="M0 '+n+'H1000" stroke="var(--line)" stroke-dasharray="4 6"/>').join("")+
        [dye(0),"url(#wf-twill)"].map(fill=>'<polygon points="0,129 '+points+' 1000,129" fill="'+fill+'"/>').join("")+
        '</svg>'+rows.map(r=>'<button '+attrs(r)+' style="--y:'+y(r)+'px" title="'+text(r.label)+' · '+r.value+unit+
          '"><i></i><span>'+text(r.label)+'<small>'+r.value+'</small></span></button>').join("")+'</div></div>';
    }
    if(id==="weft-flow"){
      requireField(rows.every(r=>key(r.from)&&key(r.to)),"需提供起点和终点");
      const left=[...new Set(rows.map(r=>r.from))], right=[...new Set(rows.map(r=>r.to))];
      const n=Math.max(left.length,right.length);
      const counts=(list,k)=>list.map(name=>rows.filter(r=>r[k]===name));
      const a=counts(left,"from"),b=counts(right,"to");
      const pitch=Math.min(9,33/Math.max(...a.map(l=>l.length),...b.map(l=>l.length)));
      function end(bucket,i,r) {
        const list=bucket[i];
        return i*40+20+(list.indexOf(r)-(list.length-1)/2)*pitch;
      }
      const ports=(list,k)=>'<div class="wf-ports">'+list.map((v,i)=>
        '<span title="'+text(v)+'">'+text(v)+'<b>'+rows.filter(r=>r[k]===v).length+'</b></span>').join("")+'</div>';
      const strands=rows.map((r,i)=>{
        const x=left.indexOf(r.from),y=end(a,x,r),z=end(b,right.indexOf(r.to),r);
        const d="M0 "+y+"H50 C370 "+y+" 430 "+z+" 750 "+z+"H800";
        return '<g data-strand="'+i+'"><path d="'+d+'" stroke="var(--surface)" stroke-width="'+pitch+
          '"/><path d="'+d+'" stroke="'+dye(x)+'" stroke-width="'+pitch*.83+'"/>'+
          '<path d="'+d+'" stroke="var(--ink)" class="wf-trace" stroke-width="2"/></g>';
      });
      return '<div class="wf-flow" style="--lanes:'+n+'">'+ports(left,"from")+
        '<svg viewBox="0 0 800 '+n*40+'" preserveAspectRatio="none" fill="none" aria-hidden="true">'+
        strands.join("")+'</svg>'+ports(right,"to")+'</div><div class="wf-index">'+rows.map((r,i)=>
          '<button '+attrs(r)+' data-flow="'+i+'"><i class="wf-thread" style="--yarn:'+dye(left.indexOf(r.from))+
          '"></i>'+text(r.label)+'<small>'+text(r.from)+' → '+text(r.to)+'</small></button>').join("")+'</div>';
    }
    if(id==="weft-deps") {
      const tasks=new Map(rows.map(r=>[r.id,r]));
      const visited=new Set(),pending=new Set();
      function visit(r) {
        if(visited.has(r))return;
        requireField(!pending.has(r)&&Array.isArray(r.deps)&&new Set(r.deps).size===r.deps.length &&
          r.deps.every(d=>tasks.has(d)),"依赖必须可见且唯一，不能包含循环");
        pending.add(r);
        r.deps.forEach(d=>visit(tasks.get(d)));
        pending.delete(r);visited.add(r);
      }
      rows.forEach(visit);
      return '<div class="wf-graph">'+rows.map(r=>
        '<button '+attrs(r)+'><span>'+r.deps.map(k=>text(tasks.get(k).label)).join("、")+
        '</span>'+icon("ArrowRight",15)+'<b>'+text(r.label)+'</b></button>').join("")+'</div>';
    }
    throw TypeError("此组件需要阶段记录或项目日历");
  }
  function bindStrands(root){
    const nodes=root.querySelectorAll("[data-strand]");
    for(const n of nodes) n.onclick=()=>root.querySelector('[data-flow="'+n.dataset.strand+'"]')?.click();
    return ()=>nodes.forEach(n=>n.onclick=null);
  }
  const data = props.data;
  const emit = (type,detail) => {
    if (typeof originalEmit === "function") originalEmit(type,detail);
  };
  const statuses = {todo:"待开始", doing:"进行中", review:"待验收", done:"已完成"};
  const stages = Object.keys(statuses);
  // A stage board has no schedule semantics. Keep transitions and permissions
  // on the host, including branches and returns to an earlier stage.
  function stageBoard({stages:columns,items:rows}) {
    const key = id => Number.isFinite(id) || (typeof id==="string" && id.trim().length>0);
    const visible = v => v && v.visible!==false && v.authorized!==false && v.readable!==false && !v.hidden;
    const locked = row => !!(props.disabled || data.disabled || row.disabled);
    const writable = row => !props.readOnly && !data.readOnly && !row.readOnly;
    const allowed = (row,a) => writable(row) && visible(a) && !a.readOnly;
    const unique = list => Array.isArray(list) && list.every(x=>key(x?.id)) &&
      new Set(list.map(x=>String(x.id))).size===list.length;
    const text = v => typeof v==="string" && v.trim().length>0;
    if(!visible(props) || !visible(data) || !Array.isArray(rows))return null;
    rows=rows.filter(visible);
    if (!unique(columns) || !columns.length || !columns.every(c=>text(c.label)) || !unique(rows))
      return null;
    const lanes = new Map(columns.map(c=>[c.id,[]]));
    for (const [index,row] of rows.entries()) {
      if (!lanes.has(row.stage) || !text(row.title)) return null;
      const actions = writable(row) ? row.actions ?? [] : [];
      if (!unique(actions) || !actions.every(a=>text(a.label) && (a.to===undefined || lanes.has(a.to))))
        return null;
      lanes.get(row.stage).push(index);
    }
    function card(i) {
      const row=rows[i], id=esc(String(row.id)), name=esc(row.title);
      const picture=typeof props.picture==="function" ? props.picture(row.id) : "";
      const subtitle=row.subtitle==null ? "" : `<small>${esc(String(row.subtitle))}</small>`;
      const actions=!writable(row) ? "" : (row.actions ?? []).map((a,j)=>!allowed(row,a) ? "" :
        `<button type="button" data-action="${j}" aria-label="${esc(a.label)} · ${id}" ${locked(row)||a.disabled?"disabled":""}>${esc(a.label)}</button>`).join("");
      return `<div class="wf-ticket" data-ticket="${i}">
        <button type="button" data-select aria-pressed="${props.selected===row.id}"${locked(row)?" disabled":""}>${picture}
          <span><small>${id}</small><b>${name}</b>${subtitle}</span></button>
        ${actions ? `<div class="wf-actions">${actions}</div>` : ""}</div>`;
    }
    function render() {
      const body=columns.map(col=>{
        const list=lanes.get(col.id);
        return `<div role="group" aria-label="${esc(col.label)}">
          <div class="wf-lane-name">${esc(col.label)}<b>${list.length}</b></div>
          ${list.map(card).join("") || `<small>${esc(props.emptyLabel ?? "暂无记录")}</small>`}</div>`;
      }).join("");
      return `<div class="wf-lanes wf-stages" style="--columns:${columns.length}">${body}</div>`;
    }
    function bind(root) {
      function click(event) {
        const button=event.target.closest(".wf-ticket button");
        if (!button || button.disabled) return;
        const row=rows[Number(button.closest("[data-ticket]").dataset.ticket)];
        if (!visible(row) || locked(row)) return;
        const {id,stage}=row;
        if (button.hasAttribute("data-select")) {
          root.querySelectorAll("[data-select]").forEach(el=>el.setAttribute("aria-pressed",String(el===button)));
          emit("select",{id,stage});
        } else {
          const action=row.actions?.[Number(button.dataset.action)];
          if (allowed(row,action) && !action.disabled)
            emit("request",{id,stage,action:action.id,...(action.to===undefined ? {} : {to:action.to})});
        }
      }
      root.addEventListener("click",click);
      return ()=>root.removeEventListener("click",click);
    }
    return {render,bind};
  }
  const isStages = data && typeof data==="object" && Object.hasOwn(data,"stages");
  const portable = isStages ? stageBoard(data) : null;
  // The diagram uses four slots per side. Keep the host's task keys on the
  // controls, and reject ambiguous ownership or links before laying out a graph.
  function adapt({project,people,tasks}) {
    const id = key => typeof key==="string" && /^[\w-]+$/.test(key);
    const unique = list => Array.isArray(list) && list.length && list.every(x=>id(x?.id))
      && new Set(list.map(x=>x.id)).size === list.length;
    if (!id(project?.id) || !unique(people) || !unique(tasks)) return null;
    const members = people.map(p=>p.id);
    if (!people.every(p=>Number.isFinite(p.capacity) && p.capacity>0)) return null;
    const ids = new Set(tasks.map(t=>t.id));
    const rows = tasks.map(t=>({...t, project:t.project??project.id, checks:t.checks??[], deps:t.deps??[]}));
    if (!rows.every(t=>t.project===project.id && members.includes(t.owner) && typeof t.title==="string" &&
      stages.includes(t.status) && [0,1,2,3].includes(t.group) && Number.isFinite(t.hours) && t.hours>0 &&
      Array.isArray(t.checks) && t.checks.every(Boolean) && Array.isArray(t.deps) && t.deps.every(d=>ids.has(d) && d!==t.id) &&
      WeftData.workdays(t.start,t.end).length)) return null;
    return {projects:[{...project,members}],people,tasks:rows};
  }
  const source = isStages ? null : data ? adapt(data) : Object.hasOwn(props,"data") ? null : WeftData.seed();
  const base = source || {projects:[{members:[]}],people:[],tasks:[]}, project = base.projects[0];
  const tasks = db => db.tasks.filter(t => t.project === project.id);
  const find = (id, db = base) => db.tasks.find(t => t.id === id);
  const people = base.people.filter(p => project.members.includes(p.id));
  const person = id => people.find(p => p.id === id);
  const avatar = id => `<img alt="" width="21" height="21" src="${scenePortrait(people.indexOf(person(id)))}">`;
  const groups = ["品牌设计", "内容制作", "产品研发", "市场运营"].map((name,i)=>data?esc(data.groups?.[i]??"分组 "+(i+1)):name);
  const shortId = id => data ? id : id.slice(3);
  const label = t => `${t.id} · ${esc(t.title)}`;
  const date = iso => `${+iso.slice(5,7)}/${+iso.slice(8)}`;
  const interval = t => date(t.start) + "–" + date(t.end);
  const hours = n => Number(n.toFixed(1)) + " h";
  const mark = s => `<i aria-hidden="true" class="wf-state wf-${s}">${s==="done"?icon("Check",12):""}</i>`;
  const yarn = g => `var(--wf-${g})`;
  const thread = g => `<i aria-hidden="true" class="wf-thread" style="--yarn:${yarn(g)}"></i>`;
  const legend = () => `<div class="wf-legend">${groups.map((g,i)=>`<span>${thread(i)}${g}</span>`).join("")}</div>`;
  const button = (action, contents, attrs="") => `<button type="button" data-wf="${action}" ${attrs}>${contents}</button>`;
  const status = content => `<div role="status" class="wf-readout">${content}</div>`;
  const initial = {
    board:base, selected:"SN-111", slice:"", notice:"",
    day:WeftData.TODAY, bar:"",
    swatch:"SN-110", owner:"u2", date:WeftData.TODAY,
    node:"SN-111", delay:2, applied:null,
  };

  // A. The two ends of a strand filter the board. Its center selects one task.
  function filtered(state) {
    const [key, value] = state.slice.split(":");
    return tasks(state.board).filter(t => !key || String(t[key]) === value);
  }
  function flow(state) {
    const all = tasks(state.board), visible = filtered(state);
    const {left,right,pitch,path} = WeftYarn.flow(all,stages);
    const t = find(state.selected,state.board);
    const ports = (map,key) => `<div class="wf-ports">${[...map].map(([v,rows]) => {
      const value = key+":"+v;
      const text = key==="group" ? thread(v)+groups[v] : mark(v)+statuses[v];
      return button(value,`${text}<b>${rows.length}</b>`,
        `aria-controls="weft-board" aria-pressed="${state.slice===value}" ${rows.length?"":"disabled"}`);
    }).join("")}</div>`;
    const strands = all.map(row => {
      const d = path(row);
      return `<g data-wf="strand:${row.id}" role="button" tabindex="0" aria-controls="weft-board"
        aria-pressed="${row.id===state.selected}" class="${visible.includes(row)?"":"wf-dim"}"
        aria-label="${label(row)} · ${groups[row.group]} · ${statuses[row.status]}">
        <path d="${d}" stroke="var(--surface)" stroke-width="${pitch}"/>
        <path d="${d}" stroke="url(#wf-silk-${row.group})" stroke-width="${pitch*.83}"/>
        <path d="${d}" class="wf-trace" stroke="var(--ink)" stroke-width="2.5"/>
        <path d="${d}" stroke="transparent" stroke-width="${pitch}"/></g>`;
    });
    return `<div class="wf-line"><b>${esc(project.name)}</b><small>${visible.length} 项任务</small></div>
      <div class="wf-flow">${ports(left,"group")}
      <svg viewBox="0 0 800 160" preserveAspectRatio="none" fill="none" role="group" aria-label="从分组到状态，每根织带对应一项任务">
        <defs>${groups.map((_,g)=>`<linearGradient id="wf-silk-${g}" x2="800" gradientUnits="userSpaceOnUse">
          ${[1,.7,1,.8,1].map((opacity,i)=>`<stop offset="${i/4}" stop-color="${yarn(g)}" stop-opacity="${opacity}"/>`).join("")}
        </linearGradient>`).join("")}</defs>
        ${strands.join("")}
      </svg>${ports(right,"status")}</div>
      ${status(`<b>${label(t)}</b> · ${statuses[t.status]}<br>选择织带查看任务，点击两端筛选看板`)}`;
  }
  function board(state) {
    const list = filtered(state), t = find(state.selected,state.board);
    const blocked = WeftData.blocked(state.board,t);
    const advance = ["开始任务","提交验收","验收完成"][stages.indexOf(t.status)];
    const note = blocked.length ? "等待 "+blocked.map(x=>x.id).join("、") : state.notice || statuses[t.status];
    return `<div class="wf-line"><b>${list.length===tasks(state.board).length?"全部任务":"已筛选 · "+list.length+" 项"}</b>
      ${button("reset-board",icon("RotateCcw",14)+"恢复看板",'class="wf-link"')}</div>
      <div class="wf-lanes">${stages.map(s=>{
        const rows = list.filter(t=>t.status===s);
        return `<div><div class="wf-lane-name">${mark(s)}${statuses[s]}<b>${rows.length}</b></div>
          ${rows.map(row=>button("card:"+row.id,thread(row.group)+`<span class="wf-card-id">${shortId(row.id)}</span><span class="wf-card-title">${esc(row.title)}</span>`,
          `aria-label="${label(row)} · ${statuses[s]}" aria-pressed="${row===t}" title="${label(row)}"`)).join("")||'<small>—</small>'}</div>`;
      }).join("")}</div>
      <div class="wf-line">${status(`<b>${label(t)}</b><br>${esc(person(t.owner).name)} · ${hours(t.hours)} · ${esc(note)}`)}
      ${advance?button("advance",advance,`class="wf-primary" ${blocked.length||props.readOnly?"disabled":""}`):""}</div>`;
  }

  // B. Daily work is allocated once across working days. Calendar gaps stay visible.
  const ridgeChart = WeftYarn.ridge(tasks(base),groups);
  if (data && source) {
    const t = find(props.selected) || base.tasks[0];
    const point = ridgeChart.points.find(p=>p.date<=props.day && props.day<=p.end) ||
      ridgeChart.points.find(p=>p.ids.includes(t.id));
    Object.assign(initial, {selected:t.id,node:t.id,day:point.date,bar:point.ids.includes(t.id)?t.id:"",
      owner:t.owner,swatch:t.id,date:WeftData.workdays(t.start,t.end)[0]});
  }
  const scale = step => `<div class="wf-scale" aria-hidden="true">${ridgeChart.points
    .filter((_,i)=>i%step===0).map(p=>`<small>${date(p.date)}</small>`).join("")}</div>`;
  function ridge(state) {
    const {points,y,polygons} = ridgeChart;
    const selected = points.find(p=>p.date===state.day);
    const t = find(state.bar);
    return `${legend()}<div class="wf-ridge">
      <svg viewBox="0 0 1000 136" preserveAspectRatio="none" aria-hidden="true">
        ${[31,64,96,129].map(n=>`<path d="M0 ${n}H1000" stroke="var(--line)" stroke-dasharray="4 6"/>`).join("")}
        <defs><pattern id="wf-twill" width="7" height="7" patternUnits="userSpaceOnUse">
          <path d="M0 7L7 0" stroke="var(--surface)" stroke-opacity=".3"/></pattern></defs>
        ${polygons.map((coords,g)=>`<polygon points="${coords}" fill="${yarn(g)}" stroke="var(--surface)" stroke-width="1"/>`).join("")}
        <polygon points="${polygons[0]}" fill="url(#wf-twill)"/>
      </svg>
      ${scale(3)}
      ${points.map(p=>{
        const text = `${date(p.date)} · ${hours(p.total)} · ${p.ids.length} 项`;
        const inRange = p.ids.includes(state.bar);
        return button("day:"+p.date,"<i></i>",
          `class="${inRange?"wf-range":""}" style="--y:${y(p,0)}px" aria-controls="weft-gantt" title="${text}" aria-label="${text}" aria-pressed="${p===selected}"`);
      }).join("")}</div>
      ${status(`<b>${date(selected.date)} · ${hours(selected.total)} · ${selected.ids.length} 项</b><br>${t?label(t)+" · "+interval(t):"计划工时按工作日均分，点选日期查看排期"}`)}`;
  }
  function gantt(state) {
    const {points} = ridgeChart;
    const max = Math.max(...points.map(p=>p.total));
    const ids = points.find(p=>p.date===state.day).ids;
    const x = d => points.findIndex(p=>p.date<=d && d<=p.end);
    const bars = ids.map(id=>{
      const t = find(id);
      const left = x(t.start), span = x(t.end)-left+1;
      const text = label(t)+" · "+interval(t);
      return button("bar:"+t.id,`<span class="wf-job-title">${esc(t.title)}</span><span class="wf-job-id">${t.id}</span><span class="wf-track">
        <i style="--yarn:${yarn(t.group)};grid-column:${left+1}/span ${span}"></i></span>`,
        `aria-pressed="${id===state.bar}" aria-controls="weft-ridge" aria-label="${text}" title="${text}"`);
    }).join("");
    const picked = find(state.bar);
    return `<div class="wf-line"><b>${date(state.day)} · ${ids.length} 项</b>
      ${button("peak","定位峰值 "+hours(max),'class="wf-link"')}</div>
      <div class="wf-gantt" style="--days:${points.length};--day:${x(state.day)}">
        <div><small>任务</small>${scale(6)}</div>
        ${bars || '<p>周末休息，未分配工时</p>'}
      </div>${status(picked?label(picked)+" · "+interval(picked):"选择任务条，在山脊中查看对应的工作日")}`;
  }

  // C. Swatches describe this project. A person's capacity covers all projects.
  function swatches(state) {
    const t = find(state.swatch);
    return `<div class="wf-line"><b>${esc(project.name)}</b><small>底线表示检查进度</small></div>
      <div class="wf-members">${people.map(p=>{
        const rows = tasks(base).filter(t=>t.owner===p.id);
        const total = rows.reduce((sum,t)=>sum+t.hours,0);
        return `<div><div class="wf-person">${avatar(p.id)}${esc(p.name)}<small>${rows.length} 项 · ${hours(total)}</small></div>
          <div class="wf-patches">${rows.map(row=>{
            const text = `${label(row)} · ${statuses[row.status]} · ${hours(row.hours)}`;
            const stitches = row.checks.map(c=>`<i class="${c.done?"wf-sewn":""}"></i>`).join("");
            return button("swatch:"+row.id,`<span>${mark(row.status)}${shortId(row.id)}</span><span class="wf-stitches">${stitches}</span>`,
              `style="--yarn:${yarn(row.group)}" aria-pressed="${row===t}" title="${text}" aria-label="${text}" aria-controls="weft-load"`);
          }).join("")}</div></div>`;
      }).join("")}</div>
      ${status(t?`<b>${label(t)}</b> · ${statuses[t.status]} · 检查 ${t.checks.filter(c=>c.done).length}/${t.checks.length}`:`${esc(person(state.owner).name)} · ${date(state.date)} 本项目无任务`)}`;
  }
  function load(state) {
    const {workdays,shift,load} = WeftData;
    const first = shift(state.date,1-new Date(state.date).getUTCDay());
    const dates = workdays(first,shift(first,4));
    const {hours:used,capacity,tasks:list} = load(base,state.owner,state.date);
    const text = (who,d,h,cap) => `${esc(person(who).name)} · ${date(d)} · ${hours(h)} / ${hours(cap)}${h>cap?" · 超出 "+hours(h-cap):""}`;
    return `<div class="wf-line"><b>${data?esc(project.name):"全部项目"}</b><small>每日计划 / 可用工时</small></div>
      <div class="wf-load"><small>成员</small>${dates.map(d=>`<small>${date(d)}</small>`).join("")}
        ${people.map(p=>`<span>${avatar(p.id)}${esc(p.name)}</span>${dates.map(d=>{
          const {hours:h,capacity:cap} = load(base,p.id,d);
          const detail = text(p.id,d,h,cap);
          const pct = Math.min(h/cap,1)*100;
          return button(`cell:${p.id}:${d}`,`${h?Number(h.toFixed(1)):"–"}${h>cap?"!":""}`,
            `style="--pct:${pct}%" class="${h>cap?"wf-over":""}" title="${detail}" aria-label="${detail}" aria-pressed="${p.id===state.owner&&d===state.date}" aria-controls="weft-swatches"`);
        }).join("")}`).join("")}
      </div>
      ${status(`<b>${text(state.owner,state.date,used,capacity)}</b><br>${list.length?list.map(t=>esc(t.id)).join(" · "):"当天暂无任务"}`)}`;
  }

  // D. A small connected subgraph. The simulator still resolves all successors,
  // workdays and over-capacity days against the complete database.
  // The original graph has two incoming ports and two serial outgoing ports.
  // Recenter around the selected task and omit ports with no real dependency.
  function neighborhood(t,db) {
    const row = [t.deps[0], t.deps[1], t.id];
    for (let i=2;i<=3;i++)
      row.push(row[i] && db.tasks.find(next=>!row.includes(next.id) && next.deps.includes(row[i]))?.id);
    return row;
  }
  function deps(state) {
    const db = state.applied?.db || base;
    const t = find(state.node,db);
    const blocked = WeftData.blocked(db,t);
    const chain = data ? neighborhood(t,db) : ["SN-111","SN-106","SN-115","SN-117","SN-118"];
    const edges = [[0,2],[1,2],[2,3],[3,4]].map(([a,b])=>[chain[a],chain[b]]);
    const nodes = chain.map((id,index)=>{
      if (!id) return "";
      const row = find(id,db);
      const text = `${label(row)} · ${statuses[row.status]} · ${interval(row)}`;
      const slot = data ? `style="grid-area:${["1/1","2/1","1/3/3","1/5/3","1/7/3"][index]}"` : "";
      return button("node:"+id,`<span>${thread(row.group)}${shortId(id)}${mark(row.status)}</span><b>${esc(row.title)}</b><small>${interval(row)}</small>`,
        `title="${text}" aria-label="${text}" aria-controls="weft-impact" ${slot} ${state.applied?"disabled":""} aria-pressed="${t===row}"`);
    });
    return `<div class="wf-line"><b>${data?esc(project.name):"专题页上线"}</b><small>${state.applied?"撤销改期后可重新选择":"前置 → 后续 · 虚线表示等待"}</small></div>
      <div class="wf-graph">
        ${nodes[0]}${nodes[1]}
        ${edges.map(([dep,id],i)=>{
          if (!dep || !id || !find(id,db).deps.includes(dep)) return "";
          const pending = find(dep,db).status!=="done";
          return `<svg class="wf-edge wf-edge-${i} ${[dep,id].includes(t.id)?"wf-active":""}" viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="${i===0?"M0 0C24 0 17 50 40 50":i===1?"M0 100C24 100 17 50 40 50":"M0 50H40"}" vector-effect="non-scaling-stroke" fill="none" stroke="currentColor" stroke-width="1.6" ${pending?'stroke-dasharray="4 3"':""}/>
          </svg>`;
        }).join("")}${nodes.slice(2).join("")}
      </div>
      ${status(`<b>${label(t)}</b> · ${interval(t)}<br>${blocked.length?"等待 "+blocked.map(x=>x.id).join("、"):"前置已满足"} · ${statuses[t.status]}`)}`;
  }
  function proposal(state) {
    const row = find(state.node);
    const next = WeftData.workdays(WeftData.shift(row.end,1),WeftData.shift(row.end,7));
    const updated = {...row,end:next[state.delay-1]};
    const {tasks,moves,overloads,error} = WeftData.plan(base,updated);
    if(error) return {error};
    return {db:{...base,tasks},changes:[updated,...moves],overloads};
  }
  function impact(state) {
    const {changes,overloads,error} = state.applied || proposal(state);
    const t = find(state.node);
    const top = `<div class="wf-line"><b>${label(t)}</b><div class="wf-options" aria-label="延长工期" role="group">
      ${[1,2,3].map(n=>button("delay:"+n,"+"+n+" 天",`aria-label="延长 ${n} 个工作日" aria-pressed="${n===state.delay}" ${state.applied?"disabled":""}`)).join("")}</div></div>`;
    if (error) return top+status(esc(error));
    const last = changes.map(x=>x.end).sort().at(-1);
    const alerts = [];
    if(last>project.end) alerts.push(`超出项目截止日 ${date(project.end)}`);
    if(overloads.length) alerts.push(`${overloads.length} 人次超负载`);
    return `${top}<div class="wf-changes">
      <div><small>任务</small><small>原排期</small><small>${state.applied?"已调整":"计划调整"}</small></div>
      ${changes.map(x=>`<div><span>${thread(find(x.id).group)}${x.id}</span><span>${interval(find(x.id))}</span><b>${interval(x)}</b></div>`).join("")}
      </div><div class="wf-line">
      ${status(`<b>${state.applied?"已应用":"延长 "+state.delay+" 个工作日"} · 顺延 ${changes.length-1} 项</b><br><span class="${alerts.length?"wf-warning":""}">${alerts.join(" · ")||"未新增超负载或延期"}</span>`)}
      ${state.applied?button("undo",icon("RotateCcw",14)+"撤销改期",'class="wf-link"'):button("apply","应用改期",`class="wf-primary" ${props.readOnly?"disabled":""}`)}</div>`;
  }

  function update(s,key) {
    const [action,value,day] = key.split(":");
    switch (action) {
      case "group":
      case "status":
        s.slice = s.slice===key ? "" : key;
        s.selected = filtered(s).find(t=>t.id===s.selected)?.id || filtered(s)[0].id;
        s.notice = "";
        break;
      case "strand":
      case "card":
        s.selected = value;
        if (!filtered(s).some(t=>t.id===value)) s.slice = "";
        s.notice = "";
        break;
      case "advance": {
        const t = find(s.selected,s.board);
        const status = stages[stages.indexOf(t.status)+1];
        const checks = status==="done" ? t.checks.map(c=>({...c,done:true})) : t.checks;
        const result = WeftData.plan(s.board,{...t,status,checks});
        if (result.error) { s.notice=result.error; break; }
        s.board = {...s.board,tasks:result.tasks};
        s.notice = "已移至"+statuses[status];
        if (s.slice.startsWith("status:")) s.slice="";
        break;
      }
      case "reset-board":
        Object.assign(s,{board:base,selected:initial.selected,slice:"",notice:"已恢复初始状态"});
        break;
      case "peak":
      case "day":
        s.day = action==="peak" ? ridgeChart.points.reduce((a,b)=>a.total>=b.total?a:b).date : value;
        s.bar = "";
        break;
      case "bar": s.bar = s.bar===value?"":value; break;
      case "swatch":
        s.swatch = value;
        s.owner = find(value).owner;
        s.date = WeftData.workdays(find(value).start,find(value).end)[0];
        break;
      case "cell":
        s.owner = value;
        s.date = day;
        s.swatch = WeftData.load(base,value,day).tasks.find(t=>t.project===project.id)?.id || "";
        break;
      case "node": s.node=value; break;
      case "delay": s.delay=Number(value); break;
      case "apply": s.applied=proposal(s); break;
      case "undo": s.applied=null; break;
    }
  }

  const item = (name,title,icon,keywords,view) => ({
    id:"weft-"+name,title,icon,keywords:"Weft 织序 项目协作 "+keywords,
    render: (state=initial) => name==="board" && isStages ?
      portable?.render() ?? '<small role="status">请核对阶段、记录与可执行操作</small>' :
      source ? view(state) : '<small role="status">暂无可展示的排期任务</small>',
  });
  const items = [
    item("flow","交织流向","Layers3","织带 流向图 分组 状态 筛选 任务 桑基图", flow),
    item("board","任务看板","Pipeline","任务卡 状态流转 看板列 推进 验收 前置 阻塞 Kanban", board),
    item("ridge","工时山脊","ChartSpline","峰值 趋势 面积图 工作日 分组 计划工时", ridge),
    item("gantt","甘特排期","ChartBar","甘特图 排程 日历 时间轴 日期 区间 Gantt", gantt),
    item("swatches","任务织谱","SwatchBook","成员 任务 织片 检查项 进度 负责人", swatches),
    item("load","成员负载","Users","资源负载 资源负荷 产能 容量 工时 热力图 超载 跨项目", load),
    item("deps","任务依赖","Blocks","依赖图 拓扑 阻塞 前置 后续 关系图 DAG", deps),
    item("impact","改期影响预览","CalendarClock","排期调整 延期 顺延 冲突 联动 撤销", impact),
  ];
  function bind(root) {
    if (portable && root.querySelector("#weft-board")) return portable.bind(root);
    if (!source) return;
    const events = new AbortController();
    const {signal} = events;
    const state = {...initial};
    const cards = items.map(item=>root.querySelector("#"+item.id));
    const controls = ["查看看板","查看排期","查看负载","查看影响"];
    controls.forEach((text,index)=>{
      const target = cards[2*index+1];
      const h3 = cards[2*index]?.querySelector("h3");
      if (!h3 || (!target && typeof originalEmit!=="function")) return;
      const group = document.createElement("div");
      group.className = "wf-heading";
      h3.replaceWith(group);
      group.append(h3);
      const jump = document.createElement("button");
      jump.type = "button";
      if (target) jump.setAttribute("aria-controls",target.id);
      jump.innerHTML = text+icon("ArrowRight",14);
      jump.addEventListener("click",() => {
        if (!target) return emit("open",{target:items[2*index+1].id,...selection(index*2)});
        target.focus({preventScroll:true});
        target.scrollIntoView({block:"nearest"});
      },{signal});
      group.append(jump);
    });
    function selection(pair) {
      if (pair===0) return {id:state.selected,filter:state.slice};
      if (pair===2) return {id:state.bar,day:state.day};
      if (pair===4) return {id:state.swatch,owner:state.owner,day:state.date};
      return {id:state.node,delay:state.delay};
    }
    root.addEventListener("click",e=>{
      const btn = e.target.closest("[data-wf]");
      if (!btn || btn.disabled) return;
      const key = btn.dataset.wf, origin = btn.closest(".kit-cell");
      const pair = cards.indexOf(origin) & ~1;
      if (pair<0) return;
      if (data && (key==="advance" || key==="apply")) {
        if (props.readOnly) return;
        if (key==="advance") {
          const t = find(state.selected);
          const status = stages[stages.indexOf(t.status)+1];
          if (status && !WeftData.blocked(base,t).length) emit("request",{action:key,id:t.id,status});
        } else {
          const {changes,error} = proposal(state);
          if (!error) emit("request",{action:key,id:state.node,changes:changes.map(({id,start,end})=>({id,start,end}))});
        }
        return;
      }
      update(state,key);
      for (const i of [pair,pair+1]) if (cards[i]) cards[i].querySelector(".kit-body").innerHTML = items[i].render(state);
      const dest = key==="apply" ? "undo" : key==="undo" ? "apply" : key;
      const control = origin.querySelector(`[data-wf="${dest}"]:not(:disabled)`);
      (control || origin.querySelector('[aria-pressed=true]') || origin).focus({preventScroll:true});
      emit("select",{action:key.split(":")[0],...selection(pair)});
    },{signal});
    root.addEventListener("keydown",e=>{
      if (e.target.matches("g[data-wf]") && ["Enter"," "].includes(e.key)) {
        e.preventDefault();
        if (!e.repeat) e.target.dispatchEvent(new MouseEvent("click",{bubbles:true}));
      }
    },{signal});
    return () => events.abort();
  }
  return {items,bind};
})();

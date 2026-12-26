// Both views share the same 21-day ruler. Keep one window across view switches,
// even for projects whose full span is much longer than the visible schedule.
const {renderGantt, renderLoad, bindSchedule} = (() => {
  const {TODAY, shift, days, load, blocked} = WeftData;
  const monday = day => shift(day, -(new Date(day).getUTCDay() + 6) % 7) || day;
  const count = 21;
  const fit = day => shift(day,count-1) ? day : monday(shift("9999-12-31",1-count));
  const num = v => Math.round(v * 10) / 10;
  const pct = i => i * 100 / count + "%";
  const offset = (d, base) => (Date.parse(d) - Date.parse(base)) / 86400000;
  const dayName = "一二三四五六日";
  let page, byDate = false;
  function open(mode, tasks) {
    const scope = project().id + ":" + tasks.map(t => t.id).sort().join(",");
    if (page?.scope !== scope) {
      const first = tasks.map(t => t.start).filter(Boolean).sort()[0] || TODAY;
      const start = fit(monday(first));
      page = {scope, start, anchor:first};
    }
    if (page.mode !== mode) {
      page.top = 0;
      if (mode==="load" && TODAY>=page.start && TODAY<shift(page.start,count)) {
        page.left = null;
        page.anchor = TODAY;
      }
    }
    page.mode = mode;
    page.tasks = tasks;
    return calendar();
  }

  function calendar() {
    const {mode, tasks, start} = page, end = shift(start, count - 1);
    const dates = days(start, end);
    const day = dates.indexOf(TODAY);
    const range = start.slice(0,4) + " 年 " + dateText(start) + " – " +
      (start.slice(0,4) === end.slice(0,4) ? "" : end.slice(0,4) + " 年 ") + dateText(end);
    const body = mode === "gantt" ? gantt(tasks, dates) : resources(tasks, dates);
    return `<section class="ws-panel ws-${mode}" aria-label="${mode==="gantt"?"任务排期":"成员负载"}">
      <div class="ws-tool">
        <div class="ws-nav">
          <button data-ws-week="-1" aria-label="向前一周">${icon("caret-left")}</button>
          <b>${range}</b>
          <button data-ws-week="1" aria-label="向后一周">${icon("caret-right")}</button>
          <button data-ws-week="0">今天</button>
        </div>
        <div class="ws-legend">${body.legend}</div>
      </div>
      <div class="ws-scroll" tabindex="0" aria-label="按日查看，横向滚动切换日期">
        <div class="ws-grid">
          <div class="ws-row ws-ruler"><div class="ws-label">${body.heading}</div>
            <div class="ws-days">${dates.map((d, i) => `<time datetime="${d}" class="${i===day?"ws-today":""}">
              <span>${i===day?"今":dayName[i%7]}</span><b>${d.slice(-2)==="01"?dateText(d):d.slice(-2)}</b>
            </time>`).join("")}</div>
          </div>
          <div class="ws-body">
            <div class="ws-columns ws-days" aria-hidden="true">${dates.map((d,i)=>`<i class="${i===day?"ws-today":""}"></i>`).join("")}</div>
            ${body.rows}
          </div>
        </div>
      </div>
      ${body.note}
    </section>`;
  }

  // Start from the last delivery and place its visible prerequisites immediately
  // before it. Shared tasks appear once, always above every dependent row.
  function taskOrder(tasks) {
    const sorted = [...tasks].sort((a,b) => (a.start || "").localeCompare(b.start || "") || a.id.localeCompare(b.id));
    if (byDate) return sorted;
    const visible = new Map(sorted.map(t=>[t.id,t])), result = [];
    function append(t) {
      if (!t || !visible.delete(t.id)) return;
      t.deps.forEach(id=>append(visible.get(id)));
      result.push(t);
    }
    sorted.filter(t=>t.deps.some(id=>visible.has(id)))
      .sort((a,b)=>(b.end || "").localeCompare(a.end || "")).forEach(append);
    sorted.forEach(append);
    return result;
  }

  function gantt(tasks) {
    const ordered = taskOrder(tasks);
    const rows = ordered.map(t => {
      const from = offset(t.start, page.start), to = offset(t.end, page.start);
      const left = Math.max(0, from), right = Math.min(count-1, to);
      const waiting = blocked(db, t).length > 0, late = t.status !== "done" && t.end < TODAY;
      const caption = [late ? "逾期" : "", waiting ? "受阻" : statusNames[t.status]].filter(Boolean).join(" · ");
      const range = dateText(t.start) + " – " + dateText(t.end);
      const name = esc(t.title), id = esc(t.id), owner = esc(person(t.owner)?.name || "未分配");
      const symbol = waiting ? "lock-key" : {doing:"clock",review:"seal-check",todo:"calendar-blank",done:"check"}[t.status];
      const label = `${name}，${groupNames[t.group]}，${owner}，${caption}，${range}，${t.hours} 小时`;
      const editable = !readOnly && t.status!=="done";
      const band = !Number.isFinite(left+right) ? '<span class="ws-jump">未排期</span>' : right < left
        ? `<button data-ws-jump="${t.start}" class="ws-jump" aria-label="定位到${range}">定位 ${dateText(t.start)} ${icon("arrow-up-right",13)}</button>`
        : `<button data-act="task" data-id="${id}" class="ws-band${waiting?" ws-wait":""}"
            style="left:${pct(left)};width:${pct(right-left+1)}" aria-label="${label}" title="${label}"
            ${editable?'data-ws-drag':''}>
            <span class="ws-weave">${from<0?"‹":icon(symbol,14)}<b>${t.hours} h</b>${to>=count?"›":""}</span>
          </button>`;
      return `<div class="ws-row ws-job" data-key="${id}" style="--thread:var(--g${t.group})">
        <div class="ws-label">
          <button class="ws-job-name" data-act="task" data-id="${id}" aria-label="${label}" title="${label}">
            <i class="ws-swatch"></i><span><strong>${name}</strong>
            <small><span class="${late?"ws-late":waiting?"ws-blocked":""}">${caption}</span><time>${range}</time></small></span>
          </button>
          <span class="ws-who" title="${owner}">${person(t.owner) ? avatar(t.owner,23) : ""}</span>
          ${readOnly?"":`<button class="ws-edit" data-act="edit" data-id="${id}" aria-label="编辑${name}">${icon("pencil-simple",15)}</button>`}
        </div>
        <div class="ws-strip">${band}</div></div>`;
    }).join("");
    return {
      rows: `<svg class="ws-lines" aria-hidden="true"></svg>` + rows,
      heading: `<strong>任务 · ${tasks.length}</strong><button class="ws-order" data-ws-order aria-label="${byDate?"切换为前置顺序":"切换为开始日期顺序"}">
        ${byDate?"日期序":"前置序"}${icon("arrows-down-up",14)}</button>`,
      legend: groupNames.map((name,i)=>`<span><i class="ws-swatch" style="--thread:var(--g${i})"></i>${name}</span>`).join(""),
      note: `<div class="ws-note"><span>${icon("arrow-bend-down-right",15)} 连线表示前置关系，虚线表示前置未完成</span>${readOnly?"":`<span>${icon("cursor",15)} 拖动未完成任务预览改期，或用编辑按钮调整</span>`}</div>`
    };
  }

  // Use the rendered edges, so even a one-day band has its own exact anchor at
  // every zoom level. A connector is only drawn if both ends are on this ruler.
  function connect(root) {
    const layer = root.querySelector(".ws-lines");
    if (!layer || !root.isConnected) return;
    const origin = layer.getBoundingClientRect();
    const bars = new Map([...root.querySelectorAll(".ws-band")].map(b=>[b.dataset.id,b.getBoundingClientRect()]));
    const end = shift(page.start,count-1);
    const routes = [];
    for (const [id,dest] of bars) {
      const t = taskBy(id);
      for (const parent of t.deps) {
        const src = bars.get(parent);
        if (!src || taskBy(parent).end > end || t.start < page.start) continue;
        const x = src.right - origin.left - 11, y = src.bottom - origin.top - 4;
        const tx = dest.left - origin.left + 10, ty = dest.top - origin.top + 4;
        const mid = ty - 9;
        const path = `M${x} ${y}V${mid-5}q0 5 5 5H${tx-5}q5 0 5 5V${ty}m-3 -3l3 3 3 -3`;
        routes.push(`<path d="${path}" data-from="${esc(parent)}" data-to="${esc(id)}"
          class="${taskBy(parent).status==="done"?"":"ws-open"}"/>`);
      }
    }
    layer.innerHTML = routes.join("");
  }

  function resources(tasks, dates) {
    const all = db.tasks.filter(t=>t.project===project().id).length===tasks.length;
    const visible = new Set(tasks.map(t=>t.id));
    const members = project().members.filter(id=>all||tasks.some(t=>t.owner===id));
    const conflicts = [];
    const rows = members.map(owner => {
      const name = esc(person(owner).name);
      let total = 0, capacity = 0, known = true, excess = 0;
      const cells = dates.map((date,i)=>{
        if (i%7>4) return '<span class="ws-off" aria-label="休息日">·</span>';
        const h = load(db, owner, date);
        const amount = num(h.hours);
        const over = h.capacity != null && h.hours - h.capacity > 1e-7;
        if (over) {
          excess++;
          conflicts.push({name, owner, date, diff:num(h.hours-h.capacity)});
        }
        total += h.hours;
        known &&= h.capacity != null;
        capacity += h.capacity || 0;
        const level = h.capacity ? Math.min(h.hours/h.capacity*100,100) : over ? 100 : 0;
        const label = `${name}，${dateText(date)}，计划 ${amount} 小时，${h.capacity==null ? "可用工时未知" : "可用 "+h.capacity+" 小时"}${over?"，超载":""}`;
        const keys = h.tasks.filter(t=>visible.has(t.id)).map(t=>esc(t.id));
        return `<button class="ws-cell${over?" ws-over":""}${String(amount).length>4?" ws-large":""}" data-act="load-day" data-date="${date}" data-owner="${esc(owner)}"
          data-keys="${keys.join(" ")}" data-caption="${dateText(date)} · ${name}，全部项目 ${amount} h，当前筛选命中 ${keys.length} 项"
          style="--fill:${level}%;--tint-strength:${num(level*.25)}%" title="${label}" aria-label="${label}"><b>${amount}</b></button>`;
      }).join("");
      return `<div class="ws-row ws-person"><div class="ws-label">${avatar(owner,28)}
        <span><strong>${name}</strong><small>${num(total)} / ${known?num(capacity):"—"} h</small></span>
        ${excess?`<b class="ws-excess">超载 ${excess} 天</b>`:""}</div><div class="ws-days">${cells}</div></div>`;
    }).join("");
    conflicts.sort((a,b)=>Math.abs(offset(a.date,TODAY))-Math.abs(offset(b.date,TODAY))||b.diff-a.diff);
    return {
      rows,
      heading: `<strong>成员 · ${members.length}</strong><span>计划 / 可用</span>`,
      legend: '<span>成员全部项目 · 小时</span><span><i class="ws-key"></i>已排</span><span><i class="ws-key ws-over"></i>超载</span>',
      note: `${conflicts.length ? `<div class="ws-conflicts"><strong>超载 · ${conflicts.length} 人次</strong><div>
        ${conflicts.map(c=>`<button data-act="load-day" data-date="${c.date}" data-owner="${esc(c.owner)}">${dateText(c.date)} ${c.name} <b>+${c.diff}h</b>${icon("arrow-up-right",13)}</button>`).join("")}</div></div>`:""}
        <div class="ws-note">计划工时按工作日均摊，含已完成任务。筛选仅限定成员，点击日期格查看当天各项目安排。</div>`
    };
  }

  function bindDrag(root, grid) {
    let drag, cancelClick;
    grid.addEventListener("pointerdown", e=>{
      cancelClick = null;
      const bar = e.target.closest("[data-ws-drag]");
      if (!bar || !e.isPrimary || e.button!==0) return;
      const row = bar.closest(".ws-job"), label = row.querySelector("time");
      const task = taskBy(bar.dataset.id);
      const unit = bar.parentElement.offsetWidth/count;
      bar.focus({preventScroll:true});
      drag = {bar,task,label,unit,original:label.textContent,pointer:e.pointerId,from:e.clientX,delta:0};
      bar.setPointerCapture(e.pointerId);
    });
    grid.addEventListener("pointermove", e=>{
      if (!drag || e.pointerId!==drag.pointer) return;
      const {bar,task,label,from,unit} = drag;
      const delta = Math.round((e.clientX-from)/unit);
      if (delta===drag.delta) return;
      drag.delta = delta;
      root.classList.add("ws-shifting");
      bar.classList.add("ws-ghost");
      bar.style.transform = `translateX(${delta*unit}px)`;
      const a = shift(task.start, delta), b = shift(task.end, delta);
      label.textContent = a && b ? dateText(a)+" – "+dateText(b) : "日期越界";
    });
    function finish(save) {
      const {bar,label,original,task,delta,pointer} = drag;
      drag = null;
      if (bar.hasPointerCapture(pointer)) bar.releasePointerCapture(pointer);
      root.classList.remove("ws-shifting");
      if (!bar.classList.contains("ws-ghost")) return;
      bar.classList.remove("ws-ghost");
      bar.style.removeProperty("transform");
      label.textContent = original;
      cancelClick = bar;
      if (save && delta) proposeShift(task.id,delta);
    }
    grid.addEventListener("lostpointercapture", e=>{if(drag?.pointer===e.pointerId)finish(false)});
    grid.addEventListener("pointerup", e=>{if(drag?.pointer===e.pointerId)finish(true)});
    grid.addEventListener("pointercancel", e=>{if(drag?.pointer===e.pointerId)finish(false)});
    grid.addEventListener("keydown", e=>{if(e.key==="Escape" && drag)finish(false)});
    grid.addEventListener("click", e=>{
      if (cancelClick?.contains(e.target) && e.detail) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
      cancelClick = null;
    },true);
  }

  let resize;
  function bindSchedule() {
    resize?.disconnect();
    const root = document.querySelector("#surface .ws-panel");
    if (!root || !page) return;
    const scroll = root.querySelector(".ws-scroll"), grid = root.querySelector(".ws-grid");
    const columns = root.querySelector(".ws-columns");
    function reveal(day) {
      const i = offset(day, page.start);
      const width = columns.clientWidth;
      scroll.scrollLeft = (i+.5)*width/count - (scroll.clientWidth - columns.offsetLeft)/2;
    }
    if (page.left==null) reveal(page.anchor);
    else scroll.scrollLeft = page.left;
    scroll.scrollTop = page.top || 0;
    scroll.onscroll = ()=>{
      if (root.isConnected) {page.left=scroll.scrollLeft;page.top=scroll.scrollTop}
    };
    root.addEventListener("click",e=>{
      const target = e.target.closest("[data-ws-week],[data-ws-jump],[data-ws-order]");
      if (!target) return;
      if (target.hasAttribute("data-ws-order")) {
        byDate = !byDate;
        page.top = 0;
        root.outerHTML = calendar();
        bindSchedule();
        document.querySelector("#surface .ws-order").focus({preventScroll:true});
        return;
      }
      const n = Number(target.dataset.wsWeek || 0);
      const day = target.dataset.wsJump || (n ? shift(page.start,n*7) : TODAY);
      if (!day) return;
      const start = fit(n ? day : shift(monday(day),-7) || monday(day));
      page.start = start;
      page.anchor = day;
      page.left = null;
      const task = target.closest(".ws-job")?.dataset.key;
      root.outerHTML = calendar();
      bindSchedule();
      const selector = task ? `.ws-band[data-id="${CSS.escape(task)}"]` : `[data-ws-week="${n}"]`;
      document.querySelector("#surface "+selector)?.focus({preventScroll:true});
    });
    if (page.mode!=="gantt") return;
    if (!readOnly) bindDrag(root,grid);
    resize = new ResizeObserver(()=>connect(root));
    resize.observe(grid);
    const paths = root.querySelector(".ws-lines");
    function preview(e) {
      const selected = e.target.closest(".ws-job")?.dataset.key;
      paths.querySelectorAll("path").forEach(p=>p.classList.toggle("ws-near",!!selected&&(selected===p.dataset.from||selected===p.dataset.to)));
    }
    grid.addEventListener("pointerover",preview);
    grid.addEventListener("focusin",preview);
    grid.addEventListener("pointerleave",()=>preview({target:document.activeElement}));
    grid.addEventListener("focusout",()=>preview({target:grid}));
  }
  return {renderGantt:tasks=>open("gantt",tasks),renderLoad:tasks=>open("load",tasks),bindSchedule};
})();

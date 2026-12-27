"use strict";

// The gallery and standalone hosts share the same five card renderers.
// Each isolated mount owns its own ledger and customer dictionary.
const orbitFeatured = (() => {
  const standalone = typeof originalEmit === "function";
  const props = typeof originalProps === "undefined" ? {} : originalProps;
  const items = [
    ["live-income", "本月实收", "回款 收入 金额 小型趋势图 较上期", "Wallet"],
    ["live-deal", "商机进度", "商机 客户 销售阶段 签约", "TrendingUp"],
    ["live-event", "日程详情", "回访 客户 日历 负责人 编辑日程", "CalendarDays"],
    ["live-timeline", "回访时间线", "回访 日程 客户 时间 负责人", "Clock3"],
    ["live-calendar", "回款热力图", "日历 热力图 金额 回款 日期", "ChartColumn"],
  ].map(([id, title, keywords, icon]) => ({ id, title, keywords, icon }));
  const link = (key, label) =>
    `<button class="plain link" data-view="${key}">${label}${icon("ArrowUpRight", 14)}</button>`;
  const empty = '<div class="lib-panel lib-empty" role="status">暂无数据</div>';
  const keyed = (id) => Number.isFinite(id) || (typeof id === "string" && id.trim() !== "");
  const validAmount = (n) => Number.isFinite(n) && n >= 0;
  const text = (s) => typeof s === "string" && s.trim() !== "";
  const safe = (s) => esc(String(s ?? ""));
  const iso = (d) =>
    /^\d{4}-\d\d-\d\d$/.test(d) &&
    Number.isFinite(Date.parse(d)) &&
    new Date(d).toISOString().slice(0, 10) === d;

  function series() {
    const values = props.values ?? dailyAmounts.slice(-30);
    if (!Array.isArray(values) || values.length > 31 || !values.every(validAmount))
      throw new TypeError("请按日期顺序提供最多 31 个非负金额");
    return values;
  }

  function summary(c) {
    const values = c ? c.series.map(p => p.value) : series();
    if (!values.length) return empty;
    const total = values.reduce((s, v) => s + v, 0);
    const comparison = c ? c.previous : props.values ? props.previous : sumAmounts(receipts.filter((r) => r.day <= -30));
    const current = c || props.values ? total : sumAmounts(receipts.filter((r) => r.day > -30));
    const top = c || props.values ? Math.max(1, ...values) : 19000;
    const points = values.length === 1 ? [values[0], values[0]] : values;
    const pts = points
      .map((v, i) => `${(320 * i) / (points.length - 1)},${c ? 96 - (v / top) * 81 : 105 - (v / top) * 90}`)
      .join(" ");
    return `<button id="live-income" class="live-income" ${c ? 'type="button" tabindex="-1" style="cursor:default"' : `data-lib="income" title="${safe(props.title ?? "查看当月回款明细")}"`}>
     <span>${icon(c?"ChartSpline":"Wallet", 17)}${c ? `<span>${safe(c.label)}</span>` : safe(props.label ?? "本月实收")} ${c ? "" : icon("ArrowUpRight", 18)}</span>
     <strong>${c ? amount(total,c) : currency(total)}</strong>
     <span>${c && !(validAmount(comparison) && comparison > 0) ? safe(c.note ?? c.series[0].label + " 至 " + c.series.at(-1).label) : icon((props.values || c) && current < comparison ? "ArrowDownRight" : "TrendingUp", 16) + percentChange(current, validAmount(comparison) ? comparison : 0) + "较上期"}</span>
     <svg viewBox="0 0 320 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="income-fill" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".25"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
     <polygon points="0,101 ${pts} 320,101" fill="url(#income-fill)"/><polyline points="${pts}" stroke="currentColor" fill="none" stroke-width="2.3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>
    </button>`;
  }

  // Isolated mounts extend their own copy of the original client list so the
  // same mark() and scheduleBody() work for both known and new customers.
  function customer(name) {
    if (!text(name)) throw new TypeError("缺少客户名称");
    const index = clients.indexOf(name);
    return index >= 0 ? index : clients.push(name) - 1;
  }
  function opportunity(c, action) {
    if (!c && props.deal === null) return empty;
    const l = c ? { id:c.id, amount:c.value, topic:c.label, stage:c.stage } : props.deal ?? leads[3];
    const steps = c ? c.stages : props.stages ?? stages;
    if (
      !Array.isArray(steps) ||
      !steps.length ||
      !steps.every(text) ||
      !Number.isInteger(l.stage) ||
      l.stage < 0 ||
      l.stage >= steps.length ||
      !validAmount(l.amount) ||
      ((c||props.deal) && !keyed(l.id))
    )
      throw new TypeError("商机数据或阶段无效");
    const client = c ? null : props.deal ? customer(l.client) : l.client;
    return `<button data-lead="${safe(l.id ?? 3)}" class="lib-opportunity" ${c ? attrs(action) : ""}>
   <span class="lib-between"><span class="client">${c ? icon("Layers3",18) : mark(client)}<span>${safe(c ? c.title : clients[client])}</span></span>${!c || action ? icon("ArrowUpRight", 16) : ""}</span>
   <strong>${c ? amount(l.amount,c) : currency(l.amount)}<small>${safe(l.topic)}</small></strong>
   <span class="lib-steps"${steps.length === 4 ? "" : ` style="grid-template-columns:repeat(${steps.length},1fr)"`}>${steps.map((v, i) => `<span class="${i <= l.stage ? "filled" : ""}"${i === l.stage ? ' aria-current="step"' : ""}><i></i>${safe(v)}</span>`).join("")}</span></button>`;
  }

  function calendar(c, open) {
    const values = c ? c.values : series();
    if (!values.length) return empty;
    const month = c ? c.month : props.month ?? "2026-11";
    if (!iso(month + "-01") || !c && !!props.values !== (props.month != null))
      throw new TypeError("请同时提供 YYYY-MM 格式的月份和逐日金额");
    const [year, m] = month.split("-").map(Number);
    const days = new Date(Date.UTC(year, m, 0)).getUTCDate();
    if (values.length > days) throw new RangeError("金额天数超过该月天数");
    const max = Math.max(...values);
    return `<div class="lib-between"><h3>${safe(c ? c.label : props.label ?? "回款热力图")}</h3><small>${year} 年 ${m} 月</small></div>
  <div class="lib-heat">${Array.from("一二三四五六日", (d) => `<small>${d}</small>`).join("")}
  ${values
    .map((n, i) => {
      const pct = max ? n / max : 0;
      const depth = pct > 0.91 ? 100 : pct > 0.78 ? 34 : pct > 0.65 ? 22 : pct > 0.5 ? 12 : 5;
      const value = c ? amount(n,c) : currency(n);
      return `<button ${c ? attrs(open(month+"-"+two(i+1))) : ""} data-range="${values.length}" data-lib-date="${i + 1 - values.length}" aria-label="${m} 月 ${i + 1} 日 · ${value}" title="${value}" style="--depth:${depth}%" data-intensity="${depth}">${i + 1}</button>`;
    })
    .join("")}</div>
  <div class="heat-key"><span>低</span>${[5, 12, 22, 34, 100].map((p) => `<i style="--depth:${p}%"></i>`).join("")}<span>高</span></div>`;
  }

  let chosenEvent = props.selectedId;
  const choose = (id) => {
    chosenEvent = id;
  };
  const two = (n) => String(n).padStart(2, "0");
  function describe(input) {
    const { id, title, kind, date, start, minutes, owner, client } = input;
    if (
      !keyed(id) ||
      !text(title) ||
      !text(owner) ||
      !iso(date) ||
      !Number.isInteger(kind) ||
      kind < 0 ||
      kind > 3 ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(start) ||
      !Number.isInteger(minutes) ||
      minutes <= 0 ||
      minutes > 1440
    )
      throw new TypeError("日程需要有效的编号、标题、负责人、类型、日期、开始时间和时长");
    const end = Number(start.slice(0, 2)) * 60 + Number(start.slice(3)) + minutes;
    if (end > 1440) throw new RangeError("请按业务日拆分跨日安排");
    return {
      id,
      title,
      kind,
      date,
      client: customer(client),
      ownerName: owner,
      len: minutes / 30,
      weekday: "周" + "日一二三四五六"[new Date(date).getUTCDay()],
      period: `${start}–${two(Math.floor(end / 60))}:${two(end % 60)}`,
      kindLabel: ["视频会议", "电话回访", "上门拜访", "合同跟进"][kind],
      glyph: ["Video", "Phone", "MapPin", "FileText"][kind],
    };
  }
  // Only the four initially visible records are needed outside the scheduling workspace.
  function samples() {
    return [
      [11, "增购方案讨论", 1, "09:00", 90, 0, 1, owners[1]],
      [12, "采购进度回访", 1, "11:30", 60, 1, 10, "高悦"],
      [13, "验收流程演练", 1, "14:00", 120, 2, 17, owners[0]],
      [14, "合同流程访谈", 2, "10:00", 120, 2, 6, owners[2]],
    ].map(([id, title, day, start, minutes, kind, client, owner]) =>
      describe({ id, title, date: dayKey(day), start, minutes, kind, client: clients[client], owner }),
    );
  }
  let cached;
  function appointments() {
    if (!standalone) return orbitSchedule.appointments();
    if (cached) return cached;
    const rows = props.events ? props.events.map(describe) : samples();
    if (new Set(rows.map((e) => String(e.id))).size !== rows.length) throw new TypeError("日程编号重复");
    if (chosenEvent == null) chosenEvent = props.events ? rows[0]?.id : 12;
    return (cached = rows);
  }
  function eventPanel() {
    const e = standalone
      ? props.event !== undefined
        ? props.event && describe(props.event)
        : appointments().find((item) => item.id === chosenEvent)
      : orbitSchedule.sample(chosenEvent);
    if (!e) return '<div class="lib-empty" role="status">暂无日程</div>';
    choose(e.id);
    return `<div class="lib-between"><span>${icon("CalendarDays", 16)}${safe(props.label ?? "日程详情")}</span><button class="icon-btn" data-sc="details" data-id="${safe(e.id)}" aria-label="打开日程详情">${icon("Expand", 16)}</button></div>${orbitDetails.scheduleBody(e)}
   <div class="lib-event-bottom">${link("schedule", "查看日程")}<button data-sc="edit" data-id="${safe(e.id)}">${icon("Pencil", 15)}编辑日程</button></div>`;
  }
  function activity() {
    const list = appointments(),
      pos = list.findIndex((e) => e.id === chosenEvent);
    const start = Math.max(0, Math.min(pos - 1, list.length - 4));
    const events = list.slice(start, start + 4);
    return `<div class="lib-between"><h3>${safe(props.label ?? "回访时间线")}</h3><button data-sc="new" class="icon-btn" aria-label="新建日程">${icon("Plus", 17)}</button></div><div class="live-stream"${events.length < 4 ? ` style="grid-template-rows:repeat(${Math.max(1, events.length)},1fr)"` : ""}>${
      events
        .map(
          (e) => `<button data-lib-jump="${safe(e.id)}" aria-pressed="${chosenEvent === e.id}">
    <span><b>${e.period.slice(0, 5)}</b><small>${dateLabel(e.date)}</small></span>
    <i class="sc-t${e.kind}">${icon(e.glyph, 15)}</i>
    <span><b>${safe(clients[e.client])}</b><small>${esc(e.title)}</small></span>${avatarFor(e.ownerName)}
   </button>`,
        )
        .join("") || '<div class="lib-empty" role="status">暂无回访安排</div>'
    }</div>`;
  }
  function renderItem(id) {
    switch (id) {
      case "live-income":
        return summary();
      case "live-deal":
        return `<div id="live-deal" tabindex="-1">${opportunity()}</div>`;
      case "live-event":
        return `<section id="live-event" tabindex="-1" class="lib-panel">${eventPanel()}</section>`;
      case "live-timeline":
        return `<section id="live-timeline" tabindex="-1" class="lib-panel">${activity()}</section>`;
      case "live-calendar":
        return `<section id="live-calendar" tabindex="-1" class="lib-panel live-calendar">${calendar()}</section>`;
      default:
        throw new RangeError("未知业务卡片 " + id);
    }
  }
  function render() {
    return `<section class="live-deck" id="jump-featured">
    <div class="live-stack">${renderItem("live-income")}${renderItem("live-deal")}</div>
    ${renderItem("live-event")}
    ${renderItem("live-timeline")}
    ${renderItem("live-calendar")}
    </section>`;
  }

  function arrangeCalendar(section, props) {
    let observer;
    const calendarGrid = section.querySelector(".lib-heat");
    if (calendarGrid && props.month) {
      const first = calendarGrid.querySelector("button");
      const weekday = new Date(props.month + "-01").getUTCDay() || 7;
      const arrange = () => {
        const row = getComputedStyle(calendarGrid.querySelector("small")).display === "none";
        first.style.gridColumn = row ? "auto" : String(weekday);
        calendarGrid.style.gridTemplateColumns = row
          ? `repeat(${props.values.length},minmax(0,1fr))`
          : "";
      };
      arrange();
      observer = new ResizeObserver(arrange);
      observer.observe(section);
    }
    return () => observer?.disconnect();
  }
  function bindItem(section, id) {
    const dispose = arrangeCalendar(section, props);
    const click = (e) => {
      const b = e.target.closest("button");
      if (!b || props.readOnly || props.disabled) return;
      const { libDate, libJump, sc, view } = b.dataset;
      if (id === "live-income") {
        const values = series();
        originalEmit("select", { days: values.length, total: values.reduce((sum, v) => sum + v, 0) });
      } else if (id === "live-deal") originalEmit("select", { id: props.deal?.id ?? 3 });
      else if (libDate !== undefined) {
        const values = series(),
          index = Number(libDate) + values.length - 1;
        originalEmit("select", {
          date: (props.month ?? "2026-11") + "-" + two(index + 1),
          amount: values[index],
        });
      } else if (libJump !== undefined) {
        choose(appointments().find((item) => String(item.id) === libJump).id);
        const line = section.querySelector("#live-timeline");
        line.innerHTML = activity();
        line.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
        originalEmit("select", { id: chosenEvent });
      } else if (sc || view) {
        originalEmit("open", sc === "new" ? { action: sc } : { action: sc || view, id: chosenEvent });
      }
    };
    section.addEventListener("click", click);
    return () => {
      section.removeEventListener("click", click);
      dispose();
    };
  }
  // The read-only surface shares the original typography, marks and geometry.
  // It must not build a CRM fixture or turn a row into an editable schedule.
  const attrs = action => action?.attrs ?? 'type="button" tabindex="-1" style="cursor:default"';
  const amount = (n,c) => safe(n.toLocaleString("zh-CN",{maximumFractionDigits:12}) + (c.unit ? " "+c.unit : ""));
  function renderDisplay(id, c, { command, records, visible }) {
    if (!text(c.label)) throw TypeError("需要展示标题");
    const open = row => row.action?.readOnly === true && c.navigate!==false ? command(row) : null;
    const panel = body => `<section id="${id}" class="lib-panel${id==="live-calendar"?" live-calendar":""}" style="overflow-wrap:anywhere">${body}</section>`;
    if (id==="live-income") {
      if (!Array.isArray(c.series) || c.series.length>31 || c.series.some(p=>!text(p?.label)||!validAmount(p.value)||!visible(p)) ||
          c.additive===false || (c.previous!=null && !validAmount(c.previous))) throw TypeError("累计趋势要求同单位可加的非负序列");
      return summary(c);
    }
    if (id==="live-deal") {
      if(!text(c.title)) throw TypeError("阶段展示缺少对象名称");
      return `<div id="live-deal" style="overflow-wrap:anywhere">${opportunity(c,open(c))}</div>`;
    }
    if (id==="live-calendar") {
      if (!Array.isArray(c.values) || !c.values.every(validAmount) || !text(c.month)) throw TypeError("日历需从月初提供连续非负读数");
      return panel(calendar(c, date => open({id:date, action:c.action})));
    }
    if (!["live-event","live-timeline"].includes(id) || !Array.isArray(c.rows)) throw TypeError("请提供事件记录");
    const list = records(c.rows.map(r=>({...r,label:r?.title ?? r?.label})));
    if (!list.length) return panel('<div class="lib-empty" role="status">暂无记录</div>');
    if (list.some(r=>!text(r.time))) throw TypeError("每个事件需要时间");
    const stamp = r => {
      const date=r.time.slice(0,10);
      return iso(date) && (r.time.length===10 || /[ T]/.test(r.time[10])) ? {date,clock:r.time.slice(11)} : {date:"",clock:r.time};
    };
    if(id==="live-event"){
      if(list.length!==1) throw TypeError("详情只接收一条选定记录");
      const r=list[0], {date,clock}=stamp(r), a=open(r);
      const fact=(glyph,key,value)=>value==null?"":`<div><dt>${icon(glyph,15)}${safe(key)}</dt><dd>${safe(value)}</dd></div>`;
      return panel(`<div class="lib-between"><span>${icon("CalendarDays",16)}${safe(c.label)}</span></div>
      <section class="detail od-body od-event"><div class="od-subject"><h3>${safe(r.label)}</h3>
        ${r.status!=null?`<span class="od-kind sc-t0">${icon("Clock3",15)}${safe(r.status)}</span>`:""}</div>
      <div class="od-appointment">
         ${date?`<time class="od-page" datetime="${date}"><span>${date.slice(0,7).replace("-",".")}</span><b>${Number(date.slice(8))}</b></time>`:""}
         <div><strong>${safe(clock)}</strong><small>${safe(r.description)}</small></div></div>
      <dl class="od-facts">${fact("FileText",c.keyLabel??"编号",r.id)}${fact("UserRound",c.ownerLabel??"负责人",r.owner)}</dl></section>
      ${a?`<div class="lib-event-bottom"><button ${a.attrs} class="plain link">${a.label}${icon("ArrowUpRight",14)}</button></div>`:""}`);
    }
    return panel(`<div class="lib-between"><h3>${safe(c.label)}</h3><small>${list.length} 条</small></div>
      <div class="live-stream" style="grid-template-rows:repeat(${list.length},auto)">${list.map(r=>{
        const {date,clock}=stamp(r), sub=[r.status,r.description].filter(v=>v!=null).join(" · ");
        return `<button ${attrs(open(r))} data-display-event aria-pressed="${r.id===c.selectedId}">
          <span><b>${safe(clock||date)}</b>${clock&&date?`<small>${date}</small>`:""}</span>
          <i class="sc-t0">${icon("Clock3",15)}</i>
          <span><b>${safe(r.label)}</b>${sub?`<small>${safe(sub)}</small>`:""}</span>
          ${r.owner?`<span class="avatar" title="${safe(r.owner)}" aria-label="${safe(r.owner)}">${safe([...String(r.owner)][0])}</span>`:""}</button>`;
      }).join("")}</div>`);
  }
  if (Object.hasOwn(props,"content")) return portableView(props,renderDisplay,section=>{
    const rows=[...section.querySelectorAll("[data-display-event][data-view-command]")];
    const select=e=>{ if(!e.currentTarget.disabled && !props.disabled && !props.content.busy)
      rows.forEach(row=>row.setAttribute("aria-pressed",String(row===e.currentTarget))); };
    rows.forEach(row=>row.addEventListener("click",select));
    const dispose=arrangeCalendar(section,props.content);
    return ()=>{dispose();rows.forEach(row=>row.removeEventListener("click",select));};
  });
  return { items, render, renderItem, bindItem, eventPanel, activity, opportunity, choose };
})();

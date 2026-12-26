// Generated from the original Orbit catalog. Run node scripts/build-sample.cjs to refresh.
export const styles="";
export function create(env) {
  const {document,window,matchMedia,ResizeObserver,IntersectionObserver,setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame,cancelAnimationFrame,originalProps,originalEmit,Scene,icon,esc,orbitCue,orbitChartIntro,scenePortrait,placeOrbitPopover,bindColumnMenu,options,clients,plans,owners,asOf,dayKey,dailyAmounts,receipts,sumAmounts,currency,mark,avatarFor,matches,dateLabel,paymentTypes,state,$,location,download,downloadReceipts,drill,receipt,dialog,sheet}=env;

  function percentChange(value, base) {
  const n = base ? (100 * (value - base)) / base : null;
  return n === null
    ? `<small>无对照</small>`
    : `<span class="delta ${n < 0 ? "down" : ""}">${icon(n < 0 ? "ArrowDownRight" : "ArrowUpRight", 13)}${Math.abs(n).toFixed(1)}%</span>`;
}

const stages = ["需求沟通", "方案确认", "合同审批", "已签约"];
const leads = [8, 1, 3, 22, 12, 2, 17, 23, 6, 16, 19, 14].map((client, i) => ({
  client,
  stage: [0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 3][i],
  owner: owners[i % 3],
  amount: [36800, 14500, 8200, 56000, 24600, 12400, 16400, 22800, 34000, 18800, 39800, 11500][i],
  topic: ["团队扩容", "年度增购", "数据服务", "多组织授权"][i % 4],
}));

const orbitDetails = (()=>{
const fact = (glyph, key, value) => `<div>
    <dt>${icon(glyph, 16)}${key}</dt><dd>${value}</dd></div>`;
  const person = (name) => `<span class="od-who">${avatarFor(name)}${esc(name)}</span>`;
  const duration = (slots) => {
    const minutes = slots * 30;
    return minutes % 60 ? minutes + " 分钟" : minutes / 60 + " 小时";
  };

function scheduleBody(e) {
    const [year, month, day] = e.date.split("-");
    return `<section class="detail od-body od-event">
      <div class="od-subject">
        <h3>${esc(e.title)}</h3>
        <span class="od-kind sc-t${e.kind}" data-kind="${e.kind}">${icon(e.glyph, 15)}${esc(e.kindLabel)}</span>
      </div>
      <div class="od-appointment">
        <time class="od-page" datetime="${e.date}" aria-label="${e.date}">
          <span>${year}.${month}</span><b>${Number(day)}</b>
        </time>
        <div><strong>${esc(e.period)}</strong>
          <small>${esc(e.weekday)}<i></i>北京时间<i></i>${duration(e.len)}</small>
        </div>
      </div>
      <dl class="od-facts">
        ${fact("Building2", "客户", `<span class="od-who">${mark(e.client)}${esc(clients[e.client])}</span>`)}
        ${fact("UserRound", "负责人", person(e.ownerName))}
      </dl>
    </section>`;
  }

return {scheduleBody};})();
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

  function summary() {
    const values = series();
    if (!values.length) return empty;
    const total = values.reduce((s, v) => s + v, 0);
    const comparison = props.values ? props.previous : sumAmounts(receipts.filter((r) => r.day <= -30));
    const current = props.values ? total : sumAmounts(receipts.filter((r) => r.day > -30));
    const top = props.values ? Math.max(1, ...values) : 19000;
    const points = values.length === 1 ? [values[0], values[0]] : values;
    const pts = points
      .map((v, i) => `${(320 * i) / (points.length - 1)},${105 - (v / top) * 90}`)
      .join(" ");
    return `<button id="live-income" class="live-income" data-lib="income" title="${safe(props.title ?? "查看当月回款明细")}">
     <span>${icon("Wallet", 17)}${safe(props.label ?? "本月实收")} ${icon("ArrowUpRight", 18)}</span>
     <strong>${currency(total)}</strong>
     <span>${icon(props.values && current < comparison ? "ArrowDownRight" : "TrendingUp", 16)}${percentChange(current, validAmount(comparison) ? comparison : 0)}较上期</span>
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
  function opportunity() {
    if (props.deal === null) return empty;
    const l = props.deal ?? leads[3];
    const steps = props.stages ?? stages;
    if (
      !Array.isArray(steps) ||
      !steps.length ||
      !steps.every(text) ||
      !Number.isInteger(l.stage) ||
      l.stage < 0 ||
      l.stage >= steps.length ||
      !validAmount(l.amount) ||
      (props.deal && !keyed(l.id))
    )
      throw new TypeError("商机数据或阶段无效");
    const client = props.deal ? customer(l.client) : l.client;
    return `<button data-lead="${safe(l.id ?? 3)}" class="lib-opportunity">
   <span class="lib-between"><span class="client">${mark(client)}<span>${safe(clients[client])}</span></span>${icon("ArrowUpRight", 16)}</span>
   <strong>${currency(l.amount)}<small>${safe(l.topic)}</small></strong>
   <span class="lib-steps"${steps.length === 4 ? "" : ` style="grid-template-columns:repeat(${steps.length},1fr)"`}>${steps.map((v, i) => `<span class="${i <= l.stage ? "filled" : ""}"${i === l.stage ? ' aria-current="step"' : ""}><i></i>${safe(v)}</span>`).join("")}</span></button>`;
  }

  function calendar() {
    const values = series();
    if (!values.length) return empty;
    const month = props.month ?? "2026-11";
    if (!iso(month + "-01") || !!props.values !== (props.month != null))
      throw new TypeError("请同时提供 YYYY-MM 格式的月份和逐日金额");
    const [year, m] = month.split("-").map(Number);
    const days = new Date(Date.UTC(year, m, 0)).getUTCDate();
    if (values.length > days) throw new RangeError("金额天数超过该月天数");
    const max = Math.max(...values);
    return `<div class="lib-between"><h3>${safe(props.label ?? "回款热力图")}</h3><small>${year} 年 ${m} 月</small></div>
  <div class="lib-heat">${Array.from("一二三四五六日", (d) => `<small>${d}</small>`).join("")}
  ${values
    .map((n, i) => {
      const pct = max ? n / max : 0;
      const depth = pct > 0.91 ? 100 : pct > 0.78 ? 34 : pct > 0.65 ? 22 : pct > 0.5 ? 12 : 5;
      return `<button data-range="${values.length}" data-lib-date="${i + 1 - values.length}" aria-label="${m} 月 ${i + 1} 日 · ${currency(n)}" title="${currency(n)}" style="--depth:${depth}%" data-intensity="${depth}">${i + 1}</button>`;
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

  function bindItem(section, id) {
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
      observer?.disconnect();
    };
  }
  return { items, render, renderItem, bindItem, eventPanel, activity, opportunity, choose };
})();
  return orbitFeatured;
}

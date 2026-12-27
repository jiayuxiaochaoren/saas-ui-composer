"use strict";
// Finance uses the actual Orbit ledger. The service desk is a separate local shift sample.
const orbitCardLibrary = (() => {
  const ph = Scene.icon;
  // Single-card hosts create a new instance of this same library per mount.
  const props = typeof originalProps === "undefined" ? {} : originalProps;
  const standalone = typeof originalEmit === "function";
  const emit = (type, detail) => {
    if (standalone && !props.disabled && !props.readOnly) originalEmit(type, detail);
  };
  const safe = (value) => Scene.escape(String(value ?? ""));
  const validKey = (id) => Number.isFinite(id) || (typeof id === "string" && id.trim() !== "");
  const keyed = (rows) =>
    rows.every((r) => validKey(r?.id)) && new Set(rows.map((r) => r.id)).size === rows.length;
  const validNumber = (value) => Number.isFinite(value) && value >= 0;
  const validSeries = (values) => Array.isArray(values) && values.length && values.every(validNumber);
  const start =
    Number.isInteger(props.startHour) && props.startHour >= 0 && props.startHour <= 23
      ? props.startHour
      : 7;
  const unit = props.unit ?? "件";

  const patterns = [
    ["solid", "纯色强调卡", "任务分派", "待分派运单 物流 派车", "Package"],
    ["cutout", "异形结构卡", "快捷切换", "空闲车辆 物流 选车 凹角", "Layers3"],
    ["glow", "局部光晕卡", "设备控制", "月台照明 亮度 开关 灯光", "Lightbulb"],
    ["gradient", "柔和渐变卡", "周期对比", "运输收入 柱状图 切换", "ChartColumn"],
    ["texture", "纹理装饰卡", "账户摘要", "结算账单 隐私 金额", "Wallet"],
    ["integrated", "内容融合卡", "分时趋势", "入库 货量 面积图", "ChartSpline"],
  ];
  const items = [
    ...patterns.map(([key, title, use, terms, icon]) => ["card-" + key, title, use + " " + terms, icon]),
    ["dc-money", "回款入口卡", "金额 总览 凹角 下钻 财务 KPI", "Wallet"],
    ["dc-volume", "微趋势卡", "接待会话 折线 火花线", "ChartSpline"],
    ["dc-flag", "重点指标卡", "超时 待接手 高优先级", "CircleAlert"],
    ["dc-capacity", "容量刻度卡", "负载 坐席 占用率 分段 进度", "ChartColumn"],
    ["dc-wait", "点阵时段卡", "等待时间 时长 分时 响应", "Timer"],
    ["dc-summary", "AI 摘要卡", "丝带 流线 交接 队列 洞察 处理", "MessageSquare"],
  ].map(([id, title, keywords, icon]) => ({ id, title, keywords, icon }));

  // Explicit content binds business-neutral data before any demo fixtures exist.
  if (Object.hasOwn(props, "content"))
    return portableView(props,renderMetric,bindMetrics);
  // Reuse each surface and its measuring logic, without initializing the
  // fleet, service desk or example payment ledger.
  function businessMetric(id,c,{text,key,records,command,visible}){
    if(!key(c.label))throw TypeError("请提供标题");
    const open=r=>r.action?.readOnly===true && c.navigate!==false ? command(r) : null;
    const stage=body=>`<div class="dc-stage" style="overflow-wrap:anywhere">${body}</div>`;
    const tile=body=>stage(`<div class="dc-overview" style="grid-template-columns:minmax(0,1fr)">${body}</div>`);
    const empty=stage('<div class="dc-tile" role="status">暂无数据</div>');
    const unit=text(c.unit);
    if(id==="dc-capacity"){
      if(!validNumber(c.value)||!validNumber(c.capacity)||!c.capacity||c.value>c.capacity)
        throw RangeError("容量必须大于零且不能小于用量");
      return tile(capacityCard({used:c.value,capacity:c.capacity,label:c.label,unit:c.unit??""},true));
    }
    if(id==="dc-flag"){
      if(!Number.isSafeInteger(c.value)||c.value<0||!key(c.id))throw TypeError("计数需要稳定键和非负整数");
      const a=open(c);
      return tile(`<button ${a?.attrs??'type="button" tabindex="-1" style="cursor:default"'} class="dc-tile" id="dc-flag" ${c.value===0?"data-clear":""}>
        <span class="dc-line"><i>${metricIcon("timer")}</i>${a?`<span>${a.label} ${ph("arrow-right",14)}</span>`:""}</span>
        <span>${text(c.label)}</span><strong>${String(c.value).padStart(2,"0")}</strong><small>${text(c.note)}</small></button>`);
    }
    if(id==="dc-volume"||id==="dc-wait"){
      const s=c.series;
      if(!Array.isArray(s)||s.length>31||!s.every(p=>key(p?.label)&&validNumber(p.value)&&visible(p)))
        throw TypeError("请提供最多31个按序可见的非负读数");
      if(!s.length)return empty;
      const points=s.map(p=>p.value), max=Math.max(...points);
      if(id==="dc-volume"){
        if(c.additive===false)throw TypeError("不可加总的指标不能显示累计量");
        const sum=points.reduce((a,b)=>a+b,0);
        if(!Number.isFinite(sum))throw RangeError("累计量超出范围");
        return tile(`<section class="dc-tile" id="dc-volume" tabindex="-1" aria-label="${text(c.label)}">
          <div class="dc-line"><i>${metricIcon("chart-bar")}</i><small>${text(s[0].label)} – ${text(s.at(-1).label)}</small></div>
          <span>${text(c.label)}</span><strong>${sum.toLocaleString("zh-CN",{maximumFractionDigits:12})}<em>${unit}</em></strong>
          <small>峰值 ${max} ${unit} · ${text(s[points.indexOf(max)].label)}</small>${s.length>1?spark(points.map(v=>[v,0]),true):""}</section>`);
      }
      const last=s.at(-1);
      return stage(`<section id="dc-wait" class="dc-tile" aria-label="${text(c.label)}">
      <div class="dc-line"><h3>${text(c.label)}</h3><small>峰值 ${max} ${unit}</small></div>
      <div class="dc-clock"><strong>${last.value}</strong><span>${unit}<small>${text(last.label)}</small></span></div>
      <div class="dc-dots" style="grid-template-columns:repeat(${s.length},minmax(28px,1fr));overflow-x:auto" role="group" aria-label="${text(c.label)}">
      ${s.map((r,i)=>`<button type="button" data-reading="${i}" aria-pressed="${r===last}" aria-label="${text(r.label)} · ${r.value} ${unit}">
        <span aria-hidden="true">${Array.from({length:max?Math.ceil(r.value/max*12):0},(_,k)=>`<i style="--tone:${(1-k/16).toFixed(2)}"></i>`).join("")}</span>
        <small>${text(r.label)}</small></button>`).join("")}</div></section>`);
    }
    if(!Array.isArray(c.rows))throw TypeError("缺少记录");
    const entries=records(c.rows.map(r=>({...r,label:r?.title??r?.label})));
    if(!entries.length)return empty;
    if(id==="dc-money"){
      if(!entries.every(r=>validNumber(r.value)))throw TypeError("需要非负分组数据");
      return stage(`<div id="dc-money" role="group" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr))" aria-label="${text(c.label)}">${money(entries,open,unit)}</div>`);
    }
    if(id!=="dc-summary")throw TypeError("未知的指标原件");
    const current=entries.find(r=>r.id===c.selectedId)??entries.find(r=>!r.disabled&&!r.busy)??entries[0];
    const lines=entries.map(r=>{
      const a=open(r), sub=[r.owner,r.status].filter(v=>v!=null).join(" · ");
      return `<button ${a?.attrs??'type="button"'+(r.disabled||r.busy?" disabled":"")} data-overview="${text(r.description)}" aria-pressed="${current===r}" aria-controls="dc-reason">
       <i aria-hidden="true"></i><span><b>${text(r.label)}</b><small>${text(sub)}</small></span><span class="dc-age">${text(r.time)}</span></button>`;
    }).join("");
    return stage(`<section id="dc-summary" aria-label="${text(c.label)}"><div class="dc-line"><h3>${ph("stack",21)}${text(c.label)}</h3><small>${text(c.subtitle)}</small></div>
      <div class="dc-hero"><strong>${String(entries.length).padStart(2,"0")}</strong><span>${unit||"条记录"}</span></div>
      ${ribbon()}<div class="dc-queue" role="group" aria-label="${text(c.label)}">${lines}</div><p id="dc-reason">${text(current.description)}</p></section>`);
  }
  function bindMetrics(root){
    const nodes=[...root.querySelectorAll("button[data-reading],button[data-overview]")];
    function select({currentTarget:el}){
      if(el.disabled||props.disabled||props.busy||props.content.busy||props.content.disabled)return;
      nodes.forEach(b=>b.setAttribute("aria-pressed",String(b===el)));
      if(el.hasAttribute("data-reading")){
        const r=props.content.series[Number(el.dataset.reading)];
        root.querySelector(".dc-clock strong").textContent=r.value;
        root.querySelector(".dc-clock small").textContent=r.label;
      }else root.querySelector("#dc-reason").textContent=el.dataset.overview;
    }
    nodes.forEach(b=>b.addEventListener("click",select));
    return ()=>nodes.forEach(b=>b.removeEventListener("click",select));
  }
  function renderMetric(id,c,tools) {
    if(id.startsWith("dc-"))return businessMetric(id,c,tools);
    const {text,key,command}=tools;
    if (!patterns.some(([kind]) => id === "card-" + kind))
      throw TypeError("此卡片未定义 content 接口");
    if (!key(c.label) || !key(c.value) || (c.id != null && !key(c.id)))
      throw TypeError("指标需要 label、value 和可选的有效 id");
    const action = command(c);
    const cutout = id === "card-cutout", glow = id === "card-glow";
    const caption = c.note == null ? "" : `<span class="dsx-caption">${text(c.note)}</span>`;
    let suffix = text(c.unit), meter = "", plot = "", power = 0.8;
    if (c.capacity != null) {
      if (!(cutout || glow) || !validNumber(c.capacity) || c.capacity === 0 ||
          !validNumber(c.value) || c.value > c.capacity)
        throw RangeError("刻度仅用于异形与光晕卡，须满足 0 ≤ value ≤ capacity 且 capacity > 0");
      power = c.value / c.capacity;
      suffix = `/ ${text(c.capacity)} ${suffix}`;
      const ticks = Number.isInteger(c.capacity) ? Math.min(c.capacity, 24) : 24;
      meter = `<span class="dsx-meter" aria-hidden="true">${Array.from({length:ticks}, (_,i) =>
        `<i${i < Math.round(power * ticks) ? " data-free" : ""}></i>`).join("")}</span>`;
    }
    if (id === "card-gradient" || id === "card-integrated") {
      if (!Array.isArray(c.series) || !c.series.length || c.series.length > 31 ||
          !c.series.every(p => key(p?.label) && validNumber(p.value)))
        throw TypeError("趋势需要 1 至 31 个含 label 和非负 value 的观测点");
      const points = c.series.map(p => p.value);
      const peak = Math.max(...points) || 1;
      const summary = text(c.series.map(p => p.label + " " + p.value).join("、"));
      plot = id === "card-gradient"
        ? `<div class="dsx-bars" role="img" aria-label="${summary}">${points.map(v =>
          `<i style="height:${v / peak * 100}%"></i>`).join("")}</div>`
        : `<div class="dsx-plot" role="img" aria-label="${summary}">${curveSvg(points, i => 100 - points[i] / peak * 82)}</div>`;
    } else if (c.series != null) throw TypeError("序列仅适用于渐变卡和融合卡");
    const button = action
      ? `<button ${action.attrs} class="dsx-command">${action.label} ${cutout ? "" : ph("arrow-right",16)}</button>`
      : "";
    const corner = cutout
      ? `<span class="dc-skin" aria-hidden="true"><i></i></span><span class="dsx-car">${button}</span><span aria-hidden="true" class="dc-entry">${ph(action ? "arrow-up-right" : "chart-bar",22)}</span>`
      : button;
    return `<div class="dc-stage"><div class="dsx-grid dsx-content">
      <article id="${id}" aria-label="${text(c.label)}"><div class="dsx-face" style="--power:${power}">
        ${id === "card-texture" ? bankPattern() : ""}
        <div class="dsx-head">${text(c.label)}</div>
        <div class="dsx-value"><strong>${text(c.value)}</strong>${suffix ? `<span>${suffix}</span>` : ""}</div>
        ${caption}${meter}${corner}${plot}
      </div></article></div></div>`;
  }

  // Completed 1-hour intervals. The weighted average is computed from sessions, not samples.
  // Daily counts are a separate contract. Never infer a time unit from the array length.
  const daily = props.daily != null;
  if (daily && (props.hours != null || !Array.isArray(props.daily) ||
      props.daily.length > 31 || !props.daily.every(validNumber)))
    throw new TypeError("请单独提供最多 31 天的非负数量");
  const hours = daily ? props.daily.map(value => [value, 0]) : props.hours ?? [
    [38, 3],
    [61, 5],
    [87, 7],
    [115, 9],
    [92, 6],
    [72, 4],
    [86, 5],
    [129, 10],
    [146, 12],
    [112, 8],
    [98, 7],
    [76, 4],
    [93, 6],
    [68, 4],
    [41, 3],
  ];
  const cases = props.cases?.map((r) => [r.customer, r.label, r.age, r.note]) ?? [
    ["松果科技", "发票抬头变更", "21 分钟", "发票尚未开具，待核对新的开票信息。"],
    ["折线实验室", "续费后席位未更新", "18 分钟", "客户已续费，需核对授权席位与同步记录。"],
    ["方糖创意", "账单金额差异", "16 分钟", "请对照本月增购明细核实差额。"],
  ];
  if (
    !Array.isArray(hours) ||
    hours.length > (daily ? 31 : 24) ||
    !hours.every((h) => Array.isArray(h) && validNumber(h[0]) && Number.isSafeInteger(h[1]) && h[1] >= 0)
  )
    throw new TypeError("分时数据应包含非负数量和整分钟");
  const total = hours.reduce((n, [v]) => n + v, 0);
  const mean = total ? hours.reduce((n, [v, t]) => n + v * t, 0) / total : null;
  const peak = hours.reduce((max, row, i) => (row[1] > hours[max][1] ? i : max), 0);
  const stamp = (i) => ((i + start) % 24).toString().padStart(2, "0") + ":00";
  const padded = (n) => String(n).padStart(2, "0");
  function ledger() {
    return (
      props.items ??
      Object.entries(paymentTypes).map(([id, name], i) => {
        const rows = receipts.filter((r) => r.day > -30 && (id === "all" || r.type === id));
        const prior = receipts.filter(
          (r) => r.day <= -30 && r.day > -60 && (id === "all" || r.type === id),
        );
        return {
          id,
          label: i ? name + "回款" : "全部回款",
          value: sumAmounts(rows),
          count: rows.length,
          previous: sumAmounts(prior),
        };
      })
    );
  }
  function money(entries=ledger(),open,unit) {
    const disabled = !keyed(entries);
    return entries
      .map(({ id, label, count, value, previous, note }, i) => {
        const diff =
          Number.isFinite(value) && Number.isFinite(previous) && previous > 0
            ? (value / previous - 1) * 100
            : null;
        const delta =
          diff === null
            ? "—"
            : `${ph(diff < 0 ? "arrow-down-right" : "arrow-up-right", 15)}${Math.abs(diff).toFixed(1)}%`;
        const selected = props.selectedId == null ? "" : ` aria-pressed="${id === props.selectedId}"`;
        const attrs=open ? open(entries[i])?.attrs ?? 'type="button" tabindex="-1" style="cursor:default"' : 'type="button"';
        return `<button ${attrs} data-dc-type="${safe(id)}" data-entry="${i}" title="查看${safe(label)}明细" class="dc-account"${selected}${disabled ? " disabled" : ""}>
        <span class="dc-skin" aria-hidden="true"><i></i></span><span class="dc-entry">${ph("arrow-up-right", 22)}</span>
        <span class="dc-name">${safe(label)}${validNumber(count) ? `<small>${count} 笔</small>` : ""}</span>
        <strong>${Number.isFinite(value) ? open ? value.toLocaleString("zh-CN",{maximumFractionDigits:12})+" "+unit : currency(value) : "—"}</strong>
        ${diff !== null || !open && !props.items ? `<span class="dc-change"><b>${delta}</b><span>较上期</span></span>` : note ? `<span class="dc-change">${safe(note)}</span>` : ""}
      </button>`;
      })
      .join("");
  }
  function spark(source, normalized) {
    const pointsIn = source ?? hours;
    const step = 140 / Math.max(1, pointsIn.length - 1);
    const scale = Math.min((normalized ?? daily) ? Infinity : 0.36, 60 / Math.max(1, ...pointsIn.map(([v]) => v)));
    const points = pointsIn.map(([v], i) => [i * step, 62 - v * scale]);
    const path =
      points.length === 1
        ? `M0 ${points[0][1]}H140`
        : points.reduce(
            (d, [x, y], i) =>
              i
                ? d + ` C${x - step / 2} ${points[i - 1][1]},${x - step / 2} ${y},${x} ${y}`
                : `M${x} ${y}`,
            "",
          );
    return `<svg viewBox="-1 0 142 63" aria-hidden="true" preserveAspectRatio="none">
      <defs><linearGradient id="dc-af" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".19"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
      <path d="${path}L140 63H0Z" fill="url(#dc-af)"/><path d="${path}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linecap="round"/>
    </svg>`;
  }
  // Uneven spacing at the fold gives the lines depth without an illustration or glow.
  function ribbon() {
    const strands = Array.from({ length: 18 }, (_, i) => {
      const t = i / 17;
      const opacity = 0.32 + 0.58 * Math.sin(Math.PI * t) ** 0.7;
      const points = [
        -16,
        40 + 58 * t,
        96,
        41 + 98 * t,
        120 + 10 * t,
        169 - 173 * t,
        254 - 44 * t,
        74 - 52 * t,
        384 - 65 * t,
        10 + 137 * t,
        489,
        86 - 53 * t,
      ].map(Math.round);
      return `<path opacity="${opacity.toFixed(2)}" d="M${points.slice(0, 2).join(" ")} C${points.slice(2, 8).join(" ")} S${points.slice(8).join(" ")}"/>`;
    });
    return `<svg class="dc-ribbon" viewBox="0 0 460 128" aria-hidden="true" fill="none">
      <defs>
        <linearGradient id="dc-thread" gradientUnits="userSpaceOnUse" x1="0" x2="460">
          <stop stop-color="var(--dc-thread)" stop-opacity="0"/>
          <stop offset=".26" stop-color="var(--accent)" stop-opacity=".67"/>
          <stop offset=".48" stop-color="var(--dc-tint)"/>
          <stop offset=".67" stop-color="var(--accent)" stop-opacity=".92"/>
          <stop offset=".84" stop-color="var(--dc-thread)" stop-opacity=".56"/>
          <stop offset="1" stop-color="var(--dc-thread)" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <g class="dc-strands" stroke="url(#dc-thread)" stroke-width="1.1">${strands.join("")}</g>
    </svg>`;
  }
  function waiting() {
    const max = Math.max(12, hours[peak][1]);
    return `<section id="dc-wait" class="dc-tile" tabindex="-1" aria-label="${safe(props.label ?? "分时首次响应")}">
      <div class="dc-line"><h3>${safe(props.label ?? "首次响应时长")}</h3><small>高峰 ${stamp(peak)} · ${hours[peak][1]} 分钟</small></div>
      <div class="dc-clock"><strong>${mean == null ? "—" : mean.toFixed(1)}</strong><span>分钟<small>今日平均</small></span>
        <div class="dc-controls">
          <button type="button" data-dc-step="-1" aria-label="上一小时">${icon("ChevronLeft", 15)}</button>
          <output aria-live="off"></output>
          <button type="button" data-dc-step="1" aria-label="下一小时">${icon("ChevronRight", 15)}</button>
        </div></div>
      <div class="dc-dots" style="grid-template-columns:repeat(${hours.length},minmax(${hours.length > 15 ? "16px" : "0"},1fr))${hours.length > 15 ? ";overflow-x:auto" : ""}" role="group" aria-label="按小时查看平均首次响应时长">
      ${hours
        .map(
          (
            [v, t],
            i,
          ) => `<button type="button" data-dc-hour="${i}" aria-pressed="false" aria-label="${stamp(i)}，平均 ${t} 分钟，接待 ${v} 次">
          <span aria-hidden="true">${Array.from({ length: Math.ceil(t * (12 / max)) }, (_, k) => `<i style="--tone:${(1 - k / 16).toFixed(2)}"></i>`).join("")}</span>
          <small>${stamp(i).slice(0, 2)}</small></button>`,
        )
        .join("")}
      </div></section>`;
  }
  function queue() {
    return `<section id="dc-summary" tabindex="-1" aria-label="${safe(props.label ?? "值班摘要")}">
      <div class="dc-line"><h3>${ph("stack", 21)}${safe(props.label ?? "AI 值班摘要")}</h3><small>${safe(props.subtitle ?? (props.cases ? "" : "模拟摘要"))}</small></div>
      <div class="dc-hero"><strong>${padded(cases.length)}</strong><span>条超时会话<small>等待接手</small></span></div>
      ${ribbon()}
      <div class="dc-queue" role="group" aria-label="选择超时会话">
      ${cases
        .map(
          (
            [who, what, when],
            i,
          ) => `<button type="button" data-dc-case="${i}" aria-pressed="${i === 0}" aria-controls="dc-reason">
        <i aria-hidden="true"></i><span><b>${safe(what)}</b><small>${safe(who)}</small></span><span class="dc-age">${safe(when)}</span></button>`,
        )
        .join("")}
      </div>
      <p id="dc-reason">${safe(cases[0]?.[3])}</p>
      <div class="dc-bar"><button type="button" data-dc-claim></button><span role="status"></span></div>
    </section>`;
  }

  // The queue and vehicle picker share a single shift. Other panels are readouts
  // for the same depot, independent of dispatches that have not left yet.
  const inbound = props.values ?? [126, 189, 154, 218, 248, 183, 202, 279, 232];
  const busiest = inbound.indexOf(Math.max(...inbound));
  const revenue = props.revenue ?? [
    [7200, 8100, 6900, 8200, 9600, 8800, 11800],
    [27140, 39600, 32200, 58400, 43200, 51800],
  ];
  const account = props.amount ?? "¥26,840.00";
  const reference = props.reference ?? (props.amount == null ? "HZ · 1182 · 0836" : "");
  const fleetSize = props.fleetSize ?? (props.fleet ? props.fleet.length : 6);

  function lamp() {
    return `<svg class="dsx-lamp" viewBox="0 0 150 147" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
      <defs>
        <linearGradient id="dsx-metal">
          <stop stop-color="var(--dsx-dark)"/><stop offset=".14" stop-color="var(--dsx-rim)"/>
          <stop offset=".35" stop-color="var(--dsx-metal)"/><stop offset=".8" stop-color="var(--dsx-dark)"/>
          <stop offset="1" stop-color="var(--dsx-metal)"/>
        </linearGradient>
        <linearGradient id="dsx-beam" x2="0" y2="1">
          <stop stop-color="var(--dsx-light)" stop-opacity=".43"/><stop offset="1" stop-color="var(--dsx-light)" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <path d="M75 0V29" stroke="var(--dsx-metal)" stroke-width="2"/>
      <rect x="67" y="27" width="16" height="17" rx="4" fill="url(#dsx-metal)"/>
      <path d="M35 77a40 40 0 0 1 80 0Z" fill="url(#dsx-metal)"/>
      <ellipse cx="75" cy="77" rx="40" ry="5" fill="var(--dsx-metal)"/>
      <g class="dsx-emission"><path d="M37 77h76l37 70H0Z" fill="url(#dsx-beam)"/>
      <ellipse cx="75" cy="77" rx="39" ry="4" fill="var(--dsx-light)" /></g>
    </svg>`;
  }
  function bankPattern() {
    return `<svg class="dsx-foil" viewBox="0 0 240 208" preserveAspectRatio="none" aria-hidden="true">
      ${Array.from(
        { length: 61 },
        (_, i) =>
          `<path d="M${42 + i * 4} -2 C${310 - i * 3} ${45 + i}, ${185 + i} ${175 - i * 2}, ${6 + i * 3.6} 211"/>`,
      ).join("")}</svg>`;
  }
  function curveSvg(points, y, sample = false) {
    // Smooth each interval with horizontal tangents, passing through every sample.
    const step = 360 / points.length;
    const x = (i) => step * (i + 0.5);
    let curve = `M-30 ${sample ? 104 : y(0)} Q0 ${y(0)} ${x(0)} ${y(0)}`;
    for (let i = 1; i < points.length; i++) {
      const m = x(i) - step / 2;
      curve += ` C${m} ${y(i - 1)} ${m} ${y(i)} ${x(i)} ${y(i)}`;
    }
    curve += ` Q360 ${y(points.length - 1)} 385 ${sample ? 59 : y(points.length - 1)}`;
    return `<svg viewBox="0 0 360 130" preserveAspectRatio="none" class="dsx-chart" aria-hidden="true">
        <defs><linearGradient id="dsx-area" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".4"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
        <path d="${curve} V140H-30Z" fill="url(#dsx-area)"/>
        <path d="${curve}" fill="none" stroke="currentColor" stroke-width="2.3" vector-effect="non-scaling-stroke"/>
      </svg>`;
  }
  function arrivalChart() {
    const y = props.values
      ? (i) => 100 - inbound[i] * (82 / Math.max(1, ...inbound))
      : (i) => 100 - (inbound[i] - 100) * 0.45;
    const interval = Math.max(3, Math.ceil(inbound.length / 4));
    return `<div class="dsx-plot" role="group" aria-label="${safe(props.label ?? "入库时段")}">
      ${curveSvg(inbound, y, true)}
      ${inbound.map((v, i) => `<button type="button" data-hour-index="${i}" style="--point:${(y(i) * 100) / 130}%" aria-pressed="${i === busiest}" aria-label="${stamp(i)} ${safe(props.label ?? "入库")} ${v} ${safe(unit)}" tabindex="${i === busiest ? 0 : -1}"><span>${i % interval === Math.floor(interval / 2) && (inbound.length - i) * 2 >= interval ? stamp(i) : ""}</span></button>`).join("")}
    </div>`;
  }
  function showcase(only) {
    const bodies = {
      solid: () => `<div class="dsx-face">
        <div class="dsx-head">${ph("package", 19)}${safe(props.label ?? "待分派运单")}<button type="button" data-recall>撤销</button></div>
        <div class="dsx-value"><strong></strong><span>单</span></div>
        <span class="dsx-caption" role="status"></span>
        <button type="button" data-send${only ? "" : ' aria-controls="card-cutout"'}></button>
      </div>`,
      cutout: () => `<button type="button" class="dsx-face"${only ? "" : ' aria-controls="card-solid"'}>
        <span class="dc-skin" aria-hidden="true"><i></i></span>
        <span class="dsx-head">${ph("truck", 19)}${safe(props.label ?? "空闲车辆")}</span>
        <span class="dsx-value"><strong></strong><span> / ${fleetSize} 辆</span></span>
        <span class="dsx-meter" aria-hidden="true">${"<i></i>".repeat(Math.min(32, fleetSize))}</span>
        <span class="dsx-car"></span><span class="dc-entry">${ph("arrows-clockwise", 22)}</span>
      </button>`,
      glow: () => `<div class="dsx-face">
        ${lamp()}<div class="dsx-head">${safe(props.label ?? "月台照明")}<button type="button" role="switch" aria-checked="true" aria-label="${safe(props.label ?? "月台照明")}"></button></div>
        <div class="dsx-value"><strong>68</strong><span>%</span></div>
        <span class="dsx-caption">${safe(props.note ?? "3 号月台 · 亮度")}</span>
        <label>${ph("sun-dim", 18)}<input type="range" min="1" max="100" value="68" aria-label="${safe(props.note ?? "月台亮度")}">${ph("sun", 20)}</label>
      </div>`,
      gradient: () => `<div class="dsx-face">
        <div class="dsx-head">${safe(props.label ?? "运输收入")}<span class="dsx-period"><button type="button">本周</button><button type="button">本月</button></span></div>
        <div class="dsx-value"><strong></strong></div>
        <span class="dsx-caption"></span>
        <div class="dsx-bars" role="img"></div>
      </div>`,
      texture: () => `<div class="dsx-face">
        ${bankPattern()}<div class="dsx-head">${ph("wallet", 19)}${safe(props.label ?? "待结算运费")}<button type="button" aria-label="隐藏结算信息">${ph("eye", 18)}</button></div>
        <div class="dsx-value"><strong>${safe(account)}</strong></div>
        <span class="dsx-caption">${safe(props.note ?? (props.amount == null ? "11 月账单 · 19 笔" : ""))}</span>
        <span class="dsx-ref">${safe(reference)}</span>
      </div>`,
      integrated: () => `<div class="dsx-face">
        <div class="dsx-head">${safe(props.label ?? "分时入库")}<span></span></div>
        <div class="dsx-value"><strong></strong><span>${safe(unit)}</span></div>
        ${arrivalChart()}
      </div>`,
    };
    return `<div class="dsx-grid"${only ? ' style="grid-template-columns:minmax(0,1fr)"' : ""}>${patterns
      .filter(([key]) => !only || only === "card-" + key)
      .map(
        ([key, title, use]) =>
          `<article id="card-${key}" tabindex="-1" ${only && props.showTitle === false ? `aria-label="${title}" style="grid-template-rows:1fr"` : `aria-labelledby="card-${key}-heading"`}>
        ${only && props.showTitle === false ? "" : `<h4 id="card-${key}-heading">${title}<span>${use}</span></h4>`}${bodies[key]()}
      </article>`,
      )
      .join("")}</div>`;
  }
  function bindShowcase(one, find) {
    const picker = one("#card-cutout button"),
      assign = one("[data-send]"),
      undo = one("[data-recall]");
    if (picker || assign) {
      const jobs =
        props.jobs ??
        (props.fleet
          ? []
          : ["HZ-0732 · 宁波北仑", "HZ-0741 · 嘉兴桐乡", "HZ-0758 · 苏州吴中"].map((label) => ({
              id: label,
              label,
            })));
      const fleet =
        props.fleet?.slice() ??
        (props.jobs
          ? []
          : ["陈悦 · 浙 A 3682K", "王彬 · 浙 A 6791L", "沈亮 · 浙 A 1307M"].map((label) => ({
              id: label,
              label,
            })));
      const assigned = [];
      const controlled = props.fleet != null || props.jobs != null;
      function dispatch() {
        const left = fleet.length,
          pending = jobs.length - assigned.length;
        if (assign) {
          one("#card-solid strong").textContent = padded(pending);
          one("#card-solid .dsx-caption").textContent =
            jobs[assigned.length]?.label ?? "本批运单已全部分派";
          undo.disabled = !assigned.length;
          assign.disabled = !left || !pending || !keyed(jobs) || !keyed(fleet);
          assign.innerHTML = !pending
            ? `${ph("check", 16)} 分派完成`
            : left
              ? `分派给 ${safe(String(fleet[0].label).split(" · ")[0])} ${ph("arrow-right", 17)}`
              : "暂无可用车辆";
        }
        if (picker) {
          one("#card-cutout strong").textContent = padded(left);
          picker.disabled = left < 2 || !keyed(fleet);
          one(".dsx-car").textContent = left
            ? fleet[0].label + (left > 1 ? " · 换车" : "")
            : "本班车辆均已安排";
          const free = fleetSize > 32 ? Math.round((32 * left) / fleetSize) : left;
          find("#card-cutout .dsx-meter i").forEach((bar, i) =>
            bar.toggleAttribute("data-free", i < free),
          );
        }
      }
      function updateFleet() {
        dispatch();
        if (picker) orbitCue(one(".dsx-car"), "value");
        if (assign) orbitCue(assign, "value");
      }
      if (picker)
        picker.onclick = () => {
          fleet.push(fleet.shift());
          updateFleet();
          emit("select", { id: fleet[0].id });
        };
      if (assign)
        assign.onclick = () => {
          const detail = { id: jobs[assigned.length].id, vehicle: fleet[0].id };
          if (!controlled) {
            assigned.push(fleet.shift());
            updateFleet();
            if (assign.disabled) undo.focus();
          }
          emit("request", detail);
        };
      if (undo)
        undo.onclick = () => {
          fleet.unshift(assigned.pop());
          updateFleet();
          if (!assigned.length) assign.focus();
          emit("undo", { id: jobs[assigned.length].id, vehicle: fleet[0].id });
        };
      dispatch();
    }
    const light = one("#card-glow button"),
      range = one("#card-glow input");
    if (light) {
      if (Number.isFinite(props.value)) range.value = props.value;
      range.disabled = props.enabled === false;
      function illuminate(event) {
        const value = range.disabled ? 0 : Number(range.value);
        light.setAttribute("aria-checked", String(!range.disabled));
        one("#card-glow strong").textContent = String(value);
        one("#card-glow .dsx-face").style.setProperty("--power", value / 100);
        range.setAttribute("aria-valuetext", range.value + "%");
        range.style.setProperty("--progress", (range.disabled ? 0 : ((value - 1) / 99) * 100) + "%");
        if (event) emit("change", { enabled: !range.disabled, value: Number(range.value) });
      }
      light.onclick = (event) => {
        range.disabled = !range.disabled;
        illuminate(event);
      };
      range.oninput = illuminate;
      illuminate();
    }

    const periods = find(".dsx-period button"),
      bars = one(".dsx-bars");
    if (bars) {
      function period(index) {
        const values = revenue[index],
          sum = values.reduce((a, b) => a + b, 0);
        const prior = props.revenue ? props.previous?.[index] : [54800, 233600][index];
        const delta = (sum / prior - 1) * 100;
        periods.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
        one("#card-gradient strong").textContent = "¥" + sum.toLocaleString("en-US");
        one("#card-gradient .dsx-caption").textContent =
          validNumber(prior) && prior > 0
            ? `较上${index ? "月" : "周"}同期 ${delta >= 0 ? "+" : ""}${delta.toFixed(1)}%`
            : "暂无同期数据";
        bars.innerHTML = values
          .map((n) => `<i style="height:${(n / Math.max(1, ...values)) * 100}%"></i>`)
          .join("");
        bars.setAttribute(
          "aria-label",
          (index ? "每五天" : "每天") + (props.label ?? "运输收入") + "（元） " + values.join("、"),
        );
      }
      periods.forEach(
        (button, i) =>
          (button.onclick = () => {
            period(i);
            orbitCue(bars, "value");
            emit("change", { period: i });
          }),
      );
      period(props.period === 1 ? 1 : 0);
    }
    const privacy = one("#card-texture button");
    if (privacy)
      privacy.onclick = () => {
        const hide = privacy.toggleAttribute("data-hidden");
        privacy.setAttribute("aria-label", hide ? "显示结算信息" : "隐藏结算信息");
        privacy.innerHTML = ph(hide ? "eye-slash" : "eye", 18);
        one("#card-texture strong").textContent = hide ? "••••••" : account;
        one(".dsx-ref").textContent = hide
          ? props.reference != null || props.amount != null
            ? "••••••"
            : "HZ · •••• · ••••"
          : reference;
        orbitCue(one(".dsx-ref"), "value");
        emit("change", { hidden: hide });
      };

    const slots = find(".dsx-plot button");
    if (!slots.length) return;
    let chosen = busiest;
    function preview(i) {
      slots.forEach((button, j) => button.toggleAttribute("data-active", i === j));
      one("#card-integrated strong").textContent = String(inbound[i]);
      one("#card-integrated .dsx-head span").textContent =
        (i === busiest ? "峰值 · " : "") + stamp(i) + " – " + stamp(i + 1);
    }
    function choose(i) {
      chosen = i;
      slots.forEach((button, j) => {
        button.setAttribute("aria-pressed", String(i === j));
        button.tabIndex = i === j ? 0 : -1;
      });
      preview(i);
      emit("select", { index: i, time: stamp(i), value: inbound[i] });
    }
    slots.forEach((button, i) => {
      button.onpointerenter = () => preview(i);
      button.onfocus = () => preview(i);
      button.onclick = () => choose(i);
      button.onkeydown = (e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        choose((i + (e.key === "ArrowRight" ? 1 : -1) + slots.length) % slots.length);
        slots[chosen].focus({ preventScroll: true });
      };
    });
    one(".dsx-plot").onpointerleave = () => preview(chosen);
    preview(chosen);
  }
  function moneyGroup() {
    if (props.items?.length === 0) return "";
    return `<div id="dc-money"${props.items ? ' style="grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr))"' : ""} tabindex="-1" role="group" aria-label="${safe(props.label ?? "进入对应回款明细")}">${money()}</div>`;
  }
  function metricIcon(fallback) {
    const choices = ["package", "stack", "chart-bar", "factory", "shopping-bag", "truck", "timer"];
    return ph(choices.includes(props.icon) ? props.icon : fallback, 19);
  }
  function volumeCard() {
    const label = safe(props.label ?? (daily ? "累计数量" : "接待会话"));
    return `<section class="dc-tile" id="dc-volume" tabindex="-1" aria-label="${label}">
            <div class="dc-line"><i>${metricIcon(daily ? "chart-bar" : "chats-circle")}</i><small>${daily ? `近 ${hours.length} 天` : "今日累计"}</small></div>
            <span>${label}</span><strong>${total.toLocaleString("en-US")}</strong>
            <small>峰值 ${Math.max(...hours.map(([v]) => v))} ${safe(props.unit ?? "次")} / ${daily ? "天" : "小时"}</small>${hours.length > 1 ? spark() : ""}
          </section>`;
  }
  function flagCard() {
    return `<button type="button" class="dc-tile" id="dc-flag" ${props.count===0 ? "data-clear" : ""} ${standalone ? "" : 'aria-controls="dc-summary"'}>
            <span class="dc-line"><i>${metricIcon("timer")}</i><span>${safe(props.actionLabel ?? "定位会话")} ${ph("arrow-right", 14)}</span></span>
            <span>${safe(props.label ?? "超时待接手")}</span><strong>${padded(props.count ?? cases.length)}</strong><small>${safe(props.note ?? "已等待 15 分钟以上")}</small>
          </button>`;
  }
  function capacityCard(input=props,portable=false) {
    const used = input.used ?? 41,
      limit = input.capacity ?? 50;
    const label = safe(input.label ?? "坐席占用率"),
      ratio = used / limit;
    const segments = Array.from({ length: 25 }, (_, i) => {
      const fill = Math.round(Math.min(1, Math.max(0, ratio * 25 - i)) * 100);
      const surface =
        fill === 0
          ? "var(--line)"
          : fill === 100
            ? "var(--dc-spark)"
            : `linear-gradient(to right, var(--dc-spark) ${fill}%, var(--line) ${fill}%)`;
      return `<i style="background:${surface}"></i>`;
    }).join("");
    return `<section class="dc-tile" id="dc-capacity" tabindex="-1" aria-label="${safe(input.label ?? "坐席使用情况")}">
            <div class="dc-line"><i>${metricIcon(portable?"stack":"users-three")}</i><small>${used} / ${limit} ${safe(input.unit ?? "人")}</small></div>
            <span>${label}</span><strong>${Math.round(ratio * 100)}<em>%</em></strong>
            <div class="dc-gauge" role="meter" aria-label="${label}" aria-valuemin="0" aria-valuemax="${limit}" aria-valuenow="${used}">${segments}</div>
          </section>`;
  }
  const overviewCards = { "dc-volume": volumeCard, "dc-flag": flagCard, "dc-capacity": capacityCard };
  function renderItem(id) {
    if (!items.some((item) => item.id === id)) throw new RangeError("未知卡片 " + id);
    if (
      id === "card-cutout" &&
      (!Number.isSafeInteger(fleetSize) || fleetSize < (props.fleet?.length ?? 0))
    )
      throw new RangeError("车辆上限无效");
    if (id === "card-gradient" && (revenue.length !== 2 || !revenue.every(validSeries)))
      throw new RangeError("需要本周与本月的非负收入序列");
    if (id === "card-integrated" && (!validSeries(inbound) || inbound.length > 24))
      throw new RangeError("需要 1 至 24 个小时的非负入库数量");
    if (
      id === "dc-capacity" &&
      (props.used != null || props.capacity != null) &&
      !(
        validNumber(props.used) &&
        validNumber(props.capacity) &&
        props.capacity > 0 &&
        props.used <= props.capacity
      )
    )
      throw new RangeError("需要已用量和大于零的容量，且已用量不能超过容量");
    if (
      id === "dc-flag" &&
      props.count != null &&
      !(Number.isSafeInteger(props.count) && props.count >= 0)
    )
      throw new RangeError("需提供非负数量");
    const card = id.startsWith("card-")
      ? showcase(id)
      : id === "dc-money"
        ? moneyGroup()
        : id === "dc-wait"
          ? hours.length
            ? waiting()
            : ""
          : id === "dc-summary"
            ? cases.length
              ? queue()
              : ""
            : id === "dc-volume" && !hours.length
              ? ""
              : `<div class="dc-overview" style="grid-template-columns:minmax(0,1fr)">${overviewCards[id]()}</div>`;
    return `<div class="dc-stage">${card || '<div class="dc-tile" role="status">暂无数据</div>'}</div>`;
  }
  function render() {
    return `<div class="dc-stage">
      <div class="dc-sub"><h3>杭州分拨中心</h3><small>日班 · 独立模拟数据</small>
        <button type="button" class="plain lib-replay" data-card-replay aria-label="重播卡片入场动效" title="重播卡片入场动效">${icon("RotateCcw", 15)}<span>重播动效</span></button>
      </div>
      ${showcase()}
      <div class="dc-sub"><h3>订阅回款</h3><small>11 月 1 日 – 30 日</small></div>
      ${moneyGroup()}
      <div class="dc-sub"><h3>客服值班</h3><small>今日 · 07:00 – 22:00 · 模拟数据</small></div>
      <div class="dc-service">
        <div class="dc-overview">
          ${volumeCard()}
          ${flagCard()}
          ${capacityCard()}
        </div>
        ${waiting()}${queue()}
      </div></div>`;
  }

  function bind(root) {
    const one = (s) => root.querySelector(s);
    const find = (s) => [...root.querySelectorAll(s)];
    const claim = one("[data-dc-claim]"),
      rows = find("[data-dc-case]"),
      cols = find("[data-dc-hour]");
    bindShowcase(one, find);
    function intro(replay = false) {
      orbitChartIntro("dock-inbound", one("#card-integrated"), "trace", ".dsx-chart", replay);
      orbitChartIntro("dock-revenue", one("#card-gradient"), "rise", ".dsx-bars i", replay);
      for (const [id] of patterns)
        orbitChartIntro.number("dock-" + id, one("#card-" + id + " strong"), {
          replay,
          roll: id === "gradient" || id === "integrated",
        });
      for (const card of find("[data-dc-type]"))
        orbitChartIntro.number("card-" + card.dataset.dcType, card.querySelector("strong"), {
          replay,
        });
      orbitChartIntro.number("sessions", one("#dc-volume strong"), { replay });
      orbitChartIntro.number("utilization", one("#dc-capacity strong"), { replay });
      orbitChartIntro.number("response", one(".dc-clock strong"), { replay });
      for (const id of ["dc-flag", "dc-summary"])
        orbitChartIntro.number(id, one("#" + id + " strong"), { roll: false, replay });
      orbitChartIntro("desk-volume", one("#dc-volume"), "trace", ":scope > svg", replay);
      orbitChartIntro("desk-capacity", one("#dc-capacity"), "trace", ".dc-gauge", replay);
      orbitChartIntro("desk-wait", one(".dc-dots"), "rise", "button > span", replay);
    }
    if (typeof orbitChartIntro === "function") {
      intro();
      const replayButton = one("[data-card-replay]");
      if (replayButton) replayButton.onclick = () => intro(true);
    }
    const picked = new Set();
    let current = 0,
      locked = peak;
    function showHour(i) {
      const [v, t] = hours[i];
      cols.forEach((col, j) => col.toggleAttribute("data-preview", j === i));
      one(".dc-clock output").textContent = `${stamp(i)} · ${v} 次 · ${t} 分钟`;
    }
    function select(i, notify = true) {
      locked = i;
      cols.forEach((col, j) => {
        col.setAttribute("aria-pressed", String(i === j));
        col.tabIndex = i === j ? 0 : -1;
      });
      showHour(i);
      if (notify) emit("select", { index: i, time: stamp(i), count: hours[i][0], minutes: hours[i][1] });
    }
    for (const button of find("[data-dc-step]"))
      button.onclick = () => select((locked + Number(button.dataset.dcStep) + cols.length) % cols.length);
    if (cols.length) select(peak, false);
    cols.forEach((col, i) => {
      col.onpointerenter = (e) => {
        if (e.pointerType !== "touch") showHour(i);
      };
      col.onpointerleave = () => showHour(locked);
      col.onclick = () => select(i);
      col.onkeydown = (e) => {
        const key = e.key;
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) return;
        e.preventDefault();
        select(
          key === "Home"
            ? 0
            : key === "End"
              ? cols.length - 1
              : Math.min(cols.length - 1, Math.max(0, i + (key === "ArrowRight" ? 1 : -1))),
        );
        cols[locked].focus({ preventScroll: true });
      };
    });
    function choose(i) {
      current = i;
      rows.forEach((r, k) => r.setAttribute("aria-pressed", String(k === i)));
      one("#dc-reason").textContent = cases[i][3];
      claim.innerHTML = picked.has(i)
        ? ph("arrow-u-up-left", 16) + "撤销接手"
        : ph("check", 16) + "接手会话";
      claim.setAttribute("aria-label", (picked.has(i) ? "撤销接手" : "接手会话") + " · " + cases[i][0]);
      one(".dc-bar [role=status]").textContent = picked.has(i)
        ? "我已接手"
        : "待接手 " + (cases.length - picked.size) + " 条";
    }
    const flag = one("#dc-flag");
    if (claim) {
      choose(0);
      if (props.cases && !keyed(props.cases)) {
        for (const row of rows) row.disabled = true;
        claim.disabled = true;
      }
      rows.forEach(
        (r, i) =>
          (r.onclick = () => {
            if (i === current) return;
            choose(i);
            orbitCue(one("#dc-reason"));
            emit("select", { id: props.cases?.[i].id ?? i });
          }),
      );
      claim.onclick = () => {
        if (props.cases) {
          emit("request", { id: props.cases[current].id, action: "claim" });
          return;
        }
        if (picked.has(current)) picked.delete(current);
        else picked.add(current);
        const count = cases.length - picked.size;
        if (flag) one("#dc-flag small").textContent = count ? "已等待 15 分钟以上" : "全部已接手";
        one(".dc-hero small").textContent = count ? "等待接手" : "全部已接手";
        if (flag)
          one("#dc-flag .dc-line span").innerHTML =
            (count ? "定位会话" : "查看会话") + ph("arrow-right", 14);
        flag?.toggleAttribute("data-clear", count === 0);
        for (const el of find(".dc-hero strong,#dc-flag strong")) {
          el.textContent = padded(count);
        }
        const row = rows[current];
        row.toggleAttribute("data-mine", picked.has(current));
        row.querySelector(".dc-age").textContent = picked.has(current) ? "我已接手" : cases[current][2];
        choose(current);
        one(".dc-bar [role=status]").textContent =
          (picked.has(current) ? "已接手" : "已撤销") + " · 剩 " + count + " 条";
        orbitCue(one(".dc-strands"), "ribbon");
        for (const el of find(".dc-hero strong, #dc-flag strong")) orbitCue(el, "value");
        emit("change", { id: current, claimed: picked.has(current) });
      };
    }
    if (flag)
      flag.onclick = () => {
        if (!claim) {
          emit("select", { count: props.count ?? cases.length });
          return;
        }
        const idx = rows.findIndex((_, i) => !picked.has(i));
        choose(idx < 0 ? current : idx);
        rows[current].focus({ preventScroll: true });
        one("#dc-summary").scrollIntoView({ block: "nearest" });
        orbitCue(rows[current], "value");
      };
    for (const el of find("[data-dc-type]"))
      el.onclick = () => {
        if (standalone) {
          const id = props.items ? props.items[Number(el.dataset.entry)].id : el.dataset.dcType;
          emit("select", { id });
          return;
        }
        state.days = 30;
        drill({ type: el.dataset.dcType });
      };
  }
  function bindItem(root, id) {
    bind(root);
    const targets = [...root.querySelectorAll("button,input,.dsx-plot")];
    if (props.disabled || props.readOnly) {
      targets.forEach((node) => {
        if ("disabled" in node) node.disabled = true;
      });
    }
    return () => {
      for (const node of targets) {
        node.onclick = node.oninput = node.onkeydown = node.onfocus = null;
        node.onpointerenter = node.onpointerleave = null;
      }
    };
  }
  return { items, render, bind, renderItem, bindItem };
})();

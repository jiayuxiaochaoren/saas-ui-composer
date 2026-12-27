// Generated from the original Orbit catalog. Run node scripts/build-sample.cjs to refresh.
export const styles="/* The original list panel can now hold any number of independent groups. */\n.lib-pairs.lib-content {\n  grid-template-columns: repeat(auto-fit,minmax(min(100%,340px),1fr));\n  overflow-wrap: anywhere;\n}\n.lib-content .lib-between { margin-bottom: 8px; }\n.lib-content .lib-entry {\n  white-space: normal;\n  font-size: 13px;\n  text-align: start;\n  flex-wrap: wrap;\n}\n.lib-content .lib-entry > span:nth-child(2) { flex-basis: min(44%,160px); }\n.lib-content .lib-entry > span:nth-child(2) > * { white-space: normal; }\n.lib-content .lib-readout {\n  display: grid;\n  text-align: end;\n  gap: 3px;\n  margin-left: auto;\n  max-width: 100%;\n  font-variant-numeric: tabular-nums;\n}\n.lib-content .lib-entry button { white-space: normal; max-width: 100%; }\n.lib-content .lib-entry small { color: var(--muted); }";
export function create(env) {
  const {document,window,matchMedia,ResizeObserver,IntersectionObserver,setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame,cancelAnimationFrame,originalProps,originalEmit,Scene,icon,esc,orbitCue,orbitChartIntro,scenePortrait,placeOrbitPopover,bindColumnMenu,options,clients,plans,owners,asOf,dayKey,dailyAmounts,receipts,sumAmounts,currency,mark,avatarFor,matches,dateLabel,paymentTypes,state,$,location,download,downloadReceipts,drill,receipt,dialog,sheet}=env;
  // Inlined into the standalone packs. The catalog never supplies content.
// Keep business commands out of the visual surface. Only the host may execute one.
function portableView(props, render, afterMount) {
  const content = props.content;
  const commands = [];
  const text = (value) => esc(String(value ?? ""));
  const key = (v) => Number.isFinite(v) || (typeof v === "string" && v.trim().length > 0);
  const visible = (item) => item?.visible !== false && item?.authorized !== false && item?.readable !== false && !item?.private && !item?.masked && !item?.hidden && !item?.sensitive;
  if (!content || typeof content !== "object" || Array.isArray(content))
    throw TypeError("content 需要对象，不能回退到演示数据");
  function records(rows) {
    if (!Array.isArray(rows)) throw TypeError("请提供数组");
    const keys = new Set();
    return rows.filter(visible).map((r) => {
      if (!key(r?.id) || keys.has(String(r.id)) || !key(r.label))
        throw TypeError("每项都需要唯一 id 和非空 label");
      keys.add(String(r.id));
      return r;
    });
  }
  function command(row, group) {
    const a = row.action;
    if (!a || !visible(a)) return null;
    const scopes = [props, content, group, row, a];
    const navigation = a.readOnly === true;
    if (!navigation && (a.authorized !== true || scopes.some(s => s?.readOnly))) return null;
    if (!key(a.id) || !key(a.label)) throw TypeError("操作需要 id 和 label");
    const detail = { id:a.id };
    if (row.id != null) detail.value = row.id;
    if (group) detail.group = group.id;
    const enabled = () => scopes.every(s => visible(s) && !s?.disabled && !s?.busy)
      && (navigation ? a.readOnly === true : a.authorized === true && !scopes.some(s => s?.readOnly));
    const index = commands.push(() => {
      if (enabled() && typeof originalEmit === "function")
        originalEmit(navigation ? "navigate" : "request", { ...detail });
    }) - 1;
    return {
      label: text(a.label), navigation,
      attrs: `type="button" data-view-command="${index}"${enabled() ? "" : " disabled"}`,
    };
  }
  return {
    renderItem(id) {
      commands.length = 0;
      if (!visible(props) || !visible(content)) return "";
      return render(id, content, { text, key, records, command, visible });
    },
    bindItem(root) {
      const buttons = root.querySelectorAll("[data-view-command]");
      root.dataset.viewCommands = String(commands.length);
      buttons.forEach(b => b.onclick = commands[Number(b.dataset.viewCommand)]);
      const dispose = afterMount?.(root);
      return () => {
        buttons.forEach(b => b.onclick = null);
        dispose?.();
      };
    },
  };
}

// Reuse the catalog frame, including its container breakpoints. A context
// switch may change the row labels, never grant the source demo's actions.
function portablePanel(props, render, afterMount) {
  let rows;
  return portableView(props, (id, c, tools) => {
    const { text, key, records, command } = tools;
    rows = records(c.rows);
    function requireField(ok, message) {
      if (!ok) throw TypeError(id+" · "+message);
    }
    const controls = new Map();
    for (const row of rows) {
      const a = row.action;
      requireField(!a || (a.id==="open" && a.readOnly===true), "仅支持按对象键打开");
      const handle = command(row);
      const pressed = row.id===props.selected;
      controls.set(row, (handle?.attrs ?? 'type="button" disabled data-static')+
        ' data-id="'+text(row.id)+'" aria-pressed="'+pressed+'"');
    }
    const label = props.title ?? c.label;
    const title = key(label) && props.showTitle!==false ? '<h3>'+text(label)+'</h3>' : "";
    const body = rows.length ? render(id, c, rows, {
      ...tools, requireField, attrs:r=>controls.get(r),
      amount:n=>Number.isFinite(n) && n>=0,
      note:r=>key(r.note) ? text(r.note) : ""
    }) : '<small role="status">'+text(c.empty ?? "暂无记录")+'</small>';
    return '<div class="kit-grid" style="grid-template-columns:minmax(0,1fr)">'+
      '<article class="kit-cell'+(title?"":" original-bare")+'" id="'+id+'" data-portable-panel>'+
      title+'<div class="kit-body">'+body+'</div></article></div>';
  }, root => afterMount?.(root,rows));
}

// Shared by both calendar views. Positions use civil days in UTC and an
// inclusive end. Neither office hours nor weekdays are presumed.
function portableDays(rows) {
  function day(value) {
    const stamp=Date.parse(value);
    if(typeof value!=="string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
      !Number.isFinite(stamp) || new Date(stamp).toISOString().slice(0,10)!==value)
      throw TypeError("区间需提供有效的 YYYY-MM-DD 日期");
    return stamp/86400000;
  }
  const bars=rows.map(r=>{
    const begin=day(r.start), end=day(r.end);
    if(end<begin)throw TypeError("结束日期不能早于开始日期");
    return {r,begin,end};
  });
  const min=bars.reduce((n,b)=>Math.min(n,b.begin),Infinity);
  const max=bars.reduce((n,b)=>Math.max(n,b.end),-Infinity);
  const size=max-min+1;
  return {start:new Date(min*86400000).toISOString().slice(0,10),end:new Date(max*86400000).toISOString().slice(0,10),
    size,bars:bars.map(({r,begin,end})=>({r,left:(begin-min)/size*100,width:(end-begin+1)/size*100}))};
}

// A review is a request to the host, never a local change of business state.
// The source system re-checks version, permissions and conflicts on submission.
function portableReview(props,id){
  let rows, origin, c, request;
  const allowed=o=>o && o.authorized!==false && o.visible!==false && o.readable!==false &&
    !o.hidden && !o.private && !o.masked && !o.sensitive && !o.busy && !o.disabled;
  const transfer=id==="res-transfer";
  return portableView(props, (component,data,{records,key,text})=>{
    c=data;
    const label=key(c.label)?text(c.label):"";
    if(component!==id || !label || !Array.isArray(c.rows) || !key(c.version))throw TypeError("请提供标题、版本和待复核数据");
    rows=records(c.rows.filter(allowed));
    let body;
    if(transfer){
      origin=c.source;
      if(!allowed(origin)||!key(origin.id)||!key(origin.label)||!key(c.record))
        throw TypeError("请提供可见的当前归属和对象");
      rows=rows.filter(r=>r.available===true && r.authorized===true && String(r.id)!==String(origin.id));
      body='<div class="rk-source"><small>当前归属</small><b>'+text(origin.label)+'</b></div>'+
        '<label class="rk-target-select">目标<select data-target><option disabled selected value="">请选择</option>'+
        rows.map((r,i)=>'<option value="'+i+'">'+text(r.label)+'</option>').join("")+'</select></label>';
    }else {
      if(rows.length!==c.rows.length || rows.some(r=>!key(r.before)||!key(r.after)))throw TypeError("必须能够核对全部变更");
      body='<div class="wf-changes"><div><small>对象</small><small>当前</small><small>拟变更</small></div>'+
        rows.map(r=>'<div><span>'+text(r.label)+'</span><span>'+text(r.before)+'</span><b>'+text(r.after)+'</b></div>').join("")+'</div>';
    }
    const empty=transfer?"暂无可选目标":"暂无变更";
    const title=props.showTitle===false?"":'<h3>'+label+'</h3>';
    request=transfer?"转移":"变更";
    return '<div class="kit-grid" style="grid-template-columns:minmax(0,1fr)"><article class="kit-cell" id="'+id+'">'+title+
      '<div class="kit-body">'+body+'<small role="status">'+text(rows.length?c.note||"":empty)+'</small>'+
      '<div class="'+(transfer?"rk-confirm":"wf-line")+'"><button type="button" data-cancel hidden>取消</button>'+
      '<button class="'+(transfer?"primary":"wf-primary")+'" type="button" data-confirm disabled>核对'+request+'</button></div></div></article></div>';
  },root=>{
    const select=root.querySelector("[data-target]"),accept=root.querySelector("[data-confirm]"),cancel=root.querySelector("[data-cancel]");
    if(!accept)return;
    const sourceKey=origin?.id,recordKey=c.record;
    const snapshot=rows.map(({id,before,after})=>({id,before,after}));
    const stillCurrent=(r,i)=>c.rows?.includes(r) && r.id===snapshot[i].id &&
      r.before===snapshot[i].before && r.after===snapshot[i].after;
    const status=root.querySelector("[role=status]");
    const writable=o=>allowed(o) && !o.readOnly;
    const version=c.version, target=()=>select?.value?rows[Number(select.value)]:null;
    const permitted=()=>writable(props)&&writable(c)&&c.authorized===true && c.version===version && rows.length>0 &&
      (transfer ? writable(origin)&&c.source===origin&&origin.id===sourceKey&&c.record===recordKey&&
        writable(target())&&target().available===true&&target().authorized===true&&stillCurrent(target(),Number(select.value)) :
        rows.every(writable)&&c.rows.length===rows.length&&rows.every(stillCurrent));
    const reset=()=>{
      cancel.hidden=true; accept.textContent="核对"+request;accept.disabled=!permitted();
      if(select)select.disabled=!writable(c)||!writable(props)||c.authorized!==true||!rows.length;
      if(rows.length)status.textContent=c.note||"";
    };
    reset();
    if(select)select.onchange=reset;
    cancel.onclick=reset;
    accept.onclick=()=>{
      if(!permitted())return reset();
      if(cancel.hidden){
        if(select)select.disabled=true;
        status.textContent=transfer?origin.label+" → "+target().label:"待确认 "+rows.length+" 项";
        cancel.hidden=false;accept.textContent="确认"+request;
        return;
      }
      const payload=transfer?{action:"transfer",version,id:c.record,from:origin.id,to:target().id}:
        {action:"apply",version,changes:rows.map(({id,before,after})=>({id,before,after}))};
      accept.disabled=true;cancel.hidden=true;
      status.textContent="等待业务系统确认";
      originalEmit("request",payload);
    };
    return ()=>{accept.onclick=cancel.onclick=null;if(select)select.onchange=null;};
  });
}
  const {stages,leads,renewals,orbitLoading}=originalProps && Object.hasOwn(originalProps,"content") ? {} : (()=>{
const stages = ["需求沟通", "方案确认", "合同审批", "已签约"];
const leads = [8, 1, 3, 22, 12, 2, 17, 23, 6, 16, 19, 14].map((client, i) => ({
  client,
  stage: [0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 3][i],
  owner: owners[i % 3],
  amount: [36800, 14500, 8200, 56000, 24600, 12400, 16400, 22800, 34000, 18800, 39800, 11500][i],
  topic: ["团队扩容", "年度增购", "数据服务", "多组织授权"][i % 4],
}));

const renewals = [15, 10, 11, 18, 7, 9, 21, 4].map((client, i) => ({
  client,
  days: [1, 2, 3, 5, 8, 10, 14, 18][i],
  name: ["马女士", "严先生", "顾女士", "江先生", "梁女士", "张先生", "郝女士", "柯先生"][i],
  log: [
    "财务需要更新年度报价，确认开票抬头。",
    "采购已收到续费方案，等待周会确认。",
    "下季度计划扩充 5 个席位。",
    "合同需增加服务周期说明。",
    "已申请新的采购单。",
    "等待对方确认续费预算。",
    "已预约续费回访。",
    "下月初再确认使用人数。",
  ][i],
  note: i > 5 ? "已发送续费信息，等待反馈。" : "",
}));

const orbitLoading=(()=>{const indicators = [
    ["spin", "环形旋转", "按钮提交"],
    ["spokes", "刻度转轮", "局部刷新", 10],
    ["dots", "跳动圆点", "等待响应", 3],
    ["line", "往返进度条", "总量未知"],
    ["equalizer", "脉冲波形", "流式生成", 5],
    ["pixels", "点阵扫描", "批量处理", 9],
    ["orbit", "双星轨迹", "同步数据", 2],
    ["scan", "逐行扫描", "检索文档", 3],
  ];
  function spinner(size = 16, style = "spin") {
    const ticks = indicators.find(([key]) => key === style)?.[3] || 0;
    const blocks = Array.from({ length: ticks }, (_, i) => `<i style="--i:${i}"></i>`).join("");
    return `<span class="ui-${style === "line" ? "wait-line" : style}" style="--ui-size:${size}px" aria-hidden="true">${blocks}</span>`;
  }
  return {spinner};})();
return {stages,leads,renewals,orbitLoading};})();
"use strict";
// Live gallery and isolated mounts share the same grouped panels and feedback states.
const orbitCatalogPanels = (() => {
  const props = typeof originalProps === "undefined" ? {} : originalProps;
  const standalone = typeof originalEmit === "function";
  if (Object.hasOwn(props, "content"))
    return portableView(props, renderGroups);
  function renderGroups(id, c, { text, records, command }) {
    if (id !== "widgets") throw TypeError("此面板未定义 content 接口");
    const empty = (message) => `<small>${text(message ?? "暂无记录")}</small>`;
    const groups = records(c.groups);
    if (!groups.length) return empty(c.empty);
    return `<div class="lib-pairs lib-content" id="widgets">${groups.map(group => {
      const rows = records(group.rows).map(row => {
        const a = command(row, group);
        const start = a?.navigation ? `<button ${a.attrs}` : "<div";
        const end = a?.navigation ? "</button>" : "</div>";
        const detail = row.description == null ? "" : `<small>${text(row.description)}</small>`;
        const value = row.value == null ? "" : `<strong>${text(row.value)}</strong>`;
        const status = row.status == null ? "" : `<small>${text(row.status)}</small>`;
        const action = !a ? "" : a.navigation
          ? `<span class="sr-only">${a.label}</span>${Scene.icon("caret-right",14)}`
          : `<button ${a.attrs}>${a.label}</button>`;
        return `${start} class="lib-entry">${Scene.icon("stack",17)}
          <span><b>${text(row.label)}</b>${detail}</span>
          ${value || status ? `<span class="lib-readout">${value}${status}</span>` : ""}${action}${end}`;
      }).join("");
      return `<section class="lib-panel"><div class="lib-between"><h3>${text(group.label)}</h3></div>
        ${rows || empty(group.empty ?? c.empty)}</section>`;
    }).join("")}</div>`;
  }
  const items = [
    { id: "widgets", title: "业务列表", keywords: "商机排行 到期队列 最近回款 近期回访", icon: "Rows3" },
    {
      id: "feedback",
      title: "反馈状态",
      keywords: "空结果 请求失败 重试 字段校验 只读权限 示例",
      icon: "CircleAlert",
    },
    {
      id: "chart-panels",
      title: "回款图表组",
      keywords: "实收趋势 套餐回款占比 每日入账 套餐贡献",
      icon: "ChartColumn",
    },
  ];
  const safe = (v) => esc(String(v ?? ""));
  const known = new Map();
  function remember(s, key) {
    if (!((typeof key === "string" && key.trim()) || Number.isFinite(key)))
      throw TypeError("缺少记录编号");
    const id = s + "-" + String(key);
    if (known.has(id)) throw TypeError("记录编号重复");
    known.set(id, key);
    return safe(key);
  }
  function customer(name) {
    if (typeof name !== "string" || !name.trim()) throw TypeError("缺少客户名称");
    const i = clients.indexOf(name);
    return i < 0 ? clients.push(name) - 1 : i;
  }
  function localAmount(n) {
    if (!Number.isFinite(n) || n < 0) throw TypeError("请提供非负金额");
    return n;
  }
  function defaultVisits() {
    return [
      { id: 7, day: 0, title: "续费报价确认", time: "09:30–10:30", client: 15 },
      { id: 12, day: 1, title: "采购进度回访", time: "11:30–12:30", client: 10 },
      { id: 17, day: 2, title: "席位需求确认", time: "17:00–18:00", client: 11 },
    ];
  }
  const link = (key, label) =>
    `<button class="plain link" data-view="${key}">${label}${icon("ArrowUpRight", 14)}</button>`;
  const panel = (title, body, action = "") =>
    `<section class="lib-panel"><div class="lib-between"><h3>${title}</h3>${action}</div>${body}</section>`;
  const entry = (left, label, sub, right, attr) =>
    `<button class="lib-entry" ${attr}>${left}<span><b>${esc(label)}</b><small>${esc(sub)}</small></span>${right}${icon("ChevronRight", 14)}</button>`;
  function payments(rows, custom = false) {
    return rows
      .map((r) =>
        entry(
          mark(r.client),
          clients[r.client],
          r.id + " · " + (custom ? r.plan : plans[r.plan].name),
          `<span class="type ${safe(r.type)}">${safe(r.type)}</span><b>${currency(r.amount)}</b>`,
          custom ? `data-lib-payment="${remember("payment", r.id)}"` : `data-receipt="${r.id}"`,
        ),
      )
      .join("");
  }
  function lineChart(data) {
    const max = Math.max(...data),
      min = Math.min(...data);
    const scale = Math.max(1, max - min);
    const points = data
      .map((y, i) => [(i * 320) / (data.length - 1), 76 - ((y - min) / scale) * 61].join(" "))
      .join(" L");
    return `<svg viewBox="0 0 320 100" preserveAspectRatio="none" aria-hidden="true" class="lib-line">
      <path d="M0 15H320 M0 45H320 M0 75H320" fill="none" stroke="var(--line)" stroke-dasharray="3 5"/>
      <path d="M${points} V100 H0 Z" fill="url(#lib-fill)"/>
      <defs><linearGradient id="lib-fill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--accent)" stop-opacity=".22"/><stop offset="1" stop-color="var(--accent)" stop-opacity=".015"/></linearGradient></defs>
      <path d="M${points}" stroke="var(--accent)" stroke-width="2.3" fill="none" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
    </svg>`;
  }
  function distribution(rows) {
    const overall = sumAmounts(rows);
    const names = props.plans ?? plans.map(p=>p.name);
    return names.map((name, i) => {
      const amount = sumAmounts(rows.filter((r) => r.plan === i));
      const fraction = overall ? amount / overall : 0;
      const color = props.colors?.[i];
      return {
        name: safe(name),
        color: typeof color === "string" && /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(color)
          ? color : plans[i]?.color ?? `var(--chart-${i+1},hsl(${Math.round(i*137.5)%360} 55% 49%))`,
        amount,
        fraction,
        share: overall ? (fraction * 100).toFixed(1) + "%" : "—",
      };
    });
  }
  const measured = Object.hasOwn(props, "unit");
  const measure = measured ? value=>value.toLocaleString("zh-CN",{maximumFractionDigits:10})+
    (props.unit?" "+safe(props.unit):"") : value=>currency(value);
  function bars(parts) {
    return `<div class="lib-bars">${parts.map((p) => `<div><span>${p.name}</span><div><i style="background:${p.color};width:${p.fraction*100}%"></i></div><b>${measure(p.amount)}</b></div>`).join("")}</div>`;
  }
  function widgets() {
    const data = props.data;
    known.clear();
    const top = (rows) => (rows ?? []).slice(0, 3).map((r) => ({ ...r, client: customer(r.client) }));
    const empty = data ? '<div class="lib-empty">暂无记录</div>' : "";
    const ranked = (data ? (data.deals ?? []) : leads)
      .slice()
      .sort((a, b) => localAmount(b.amount) - localAmount(a.amount))
      .slice(0, 3);
    const first = data ? top(ranked) : ranked;
    const visits = data
      ? top(data.visits)
      : standalone
        ? defaultVisits()
        : orbitSchedule.upcoming().slice(0, 3);
    const due = data ? top(data.renewals) : renewals;
    const paid = data
      ? top(data.payments).map((r) => ({ ...r, amount: localAmount(r.amount) }))
      : receipts.slice(0, 3);
    return `<div id="widgets" tabindex="-1" class="lib-pairs">
      ${panel("商机排行", first.map((l) => entry(avatarFor(l.owner), clients[l.client], l.owner + " · " + (data ? l.stage : stages[l.stage]), `<b>${currency(localAmount(l.amount))}</b>`, `data-lib-lead="${remember("lead", l.id ?? leads.indexOf(l))}"`)).join("") || empty, link("pipeline", "销售管道"))}
      ${panel(
        "到期队列",
        due
          .slice(0, 3)
          .map((r, i) =>
            entry(
              mark(r.client),
              clients[r.client],
              r.name + " · " + dateLabel(data ? r.date : dayKey(r.days)) + " 到期",
              `<span class="type ${r.note ? "is-followed" : "is-pending"}">${r.note ? "已跟进" : "待跟进"}</span>`,
              `data-lib-ticket="${remember("ticket", data ? r.id : i)}"`,
            ),
          )
          .join("") || empty,
        link("renewal", "续费跟进"),
      )}
      ${panel("最近回款", payments(paid, !!data) || empty, link("ledger", "回款明细"))}
      ${panel("近期回访", visits.map((e) => entry(`<span class="lib-date">${safe(dateLabel(data ? e.date : dayKey(e.day)))}</span>`, e.title, clients[e.client], `<small>${safe(e.time)}</small>`, `data-lib-visit="${remember("visit", e.id)}"`)).join("") || '<div class="lib-empty">暂无回访安排</div>', link("schedule", "跟进日程"))}
    </div>`;
  }
  let days = [7, 14, 30].includes(props.days) ? props.days : 14;
  function dateAt(offset) {
    if (!props.asOf) return dayKey(offset);
    const start = Date.parse(props.asOf + "T00:00:00Z");
    if (!Number.isFinite(start)) throw TypeError("请提供 YYYY-MM-DD 格式的截止日期");
    return new Date(start + offset * 86400000).toISOString().slice(0, 10);
  }
  function charts(n = days) {
    const custom = ["rows","plans","labels"].some(k=>Object.hasOwn(props,k));
    const ledger = custom ? props.rows ?? [] : receipts;
    if(measured && (!Array.isArray(props.rows) || !Array.isArray(props.plans) ||
        typeof props.unit!=="string" || !props.unit.trim() || ![7,14,30].includes(props.days) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(props.asOf) || dateAt(0)!==props.asOf ||
        props.complete===false || props.additive===false || props.mixedCurrency || props.exclusive===false ||
        props.rows.some(r=>r?.authorized===false || r?.visible===false)))
      throw TypeError("分组图表需要同一单位、两期完整可累计明细及有效截止日");
    const labels = measured ? {trend:props.title??"合计趋势",share:"分组占比",daily:"每日合计",
      contribution:"分组贡献", ...props.labels,overview:""} : props.labels ?? {};
    const spans=[7,14,30].filter(d=>!measured || d<=props.days);
    if (props.plans !== undefined && (!Array.isArray(props.plans) || !props.plans.length ||
        !props.plans.every(s=>typeof s==="string" && s.trim()) ||
        new Set(props.plans).size!==props.plans.length)) throw TypeError("请提供独立且不重复的分组名称");
    const count = props.plans?.length ?? plans.length;
    if (
      custom &&
      (!Array.isArray(ledger) ||
        ledger.some(
          (r) =>
            !Number.isInteger(r?.day) ||
            r.day > 0 ||
            !Number.isFinite(r.amount) ||
            r.amount < 0 ||
            !Number.isInteger(r.plan) || r.plan<0 || r.plan>=count,
        ))
    )
      throw TypeError("回款记录需包含 day、amount 和 plan");
    const rows = ledger.filter((r) => r.day > -n);
    const amounts = custom
      ? Array.from({ length: n }, (_, i) => sumAmounts(rows.filter((r) => r.day === 1 - n + i)))
      : dailyAmounts.slice(-n);
    const parts = distribution(rows);
    const highest = Math.max(...amounts);
    const gap = sumAmounts(rows) - sumAmounts(ledger.filter((r) => r.day <= -n && r.day > -2 * n));
    let cursor = 0;
    const stops = parts.map(p=>{
      const start=cursor;
      cursor+=p.fraction*100;
      return `${p.color} ${start}% ${cursor}%`;
    });
    const fill = !highest ? "var(--line)" : parts.length===1 ? parts[0].color : `conic-gradient(${stops.join(",")})`;
    return `<div class="lib-range" id="chart-panels" tabindex="-1"${measured?' style="margin-top:0"':""}><button class="plain lib-replay" type="button" data-chart-replay aria-label="重播图表入场动效" title="重播图表入场动效">${icon("RotateCcw", 15)}<span>重播动效</span></button><div class="segmented">${spans.map((k) => `<button data-lib-days="${k}" aria-pressed="${k === n}">近 ${k} 天</button>`).join("")}</div></div>
      <div class="lib-pairs">
      ${panel(
        safe(labels.trend ?? "实收趋势"),
        `<div class="lib-kpi"><b>${measure(sumAmounts(rows))}</b><small>较上期 ${gap >= 0 ? "+" : ""}${measure(gap)}</small></div>${lineChart(amounts)}
        <div class="lib-between"><small>${dateLabel(dateAt(1 - n))}</small><small>${dateLabel(dateAt(0))}</small></div>`,
      )}
      ${panel(safe(labels.share ?? (custom ? "分组金额占比" : "套餐回款占比")), `<div class="lib-share"><div class="lib-ring"><i aria-hidden="true" style="background:${fill}"></i><b>${rows.length} ${measured?"条":"笔"}</b></div><div>${parts.map((p, i) => `<button data-lib-plan="${i}" data-range="${n}"><i style="background:${p.color}"></i>${p.name}<b>${p.share}</b>${icon("ChevronRight", 13)}</button>`).join("")}</div></div>`)}
      ${panel(
        safe(labels.daily ?? "每日入账"),
        `<div class="lib-columns">${amounts.map((a, i) => `<button data-lib-date="${1 - n + i}" data-range="${n}" aria-label="${dateAt(1 - n + i)} · ${measure(a)}" title="${dateLabel(dateAt(1 - n + i))} · ${measure(a)}"><i style="height:${(a / Math.max(1, highest)) * 100}%"></i></button>`).join("")}</div>
        <div class="lib-between"><small>${dateLabel(dateAt(1 - n))}</small><small>${dateLabel(dateAt(0))}</small></div>`,
        `<small>最高 ${measure(highest)}</small>`,
      )}
      ${panel(safe(labels.contribution ?? (custom ? "分组贡献" : "套餐贡献")), bars(parts), labels.overview==="" ? "" : link("overview", safe(labels.overview ?? "回款概览")))}
      </div>`;
  }
  function feedback() {
    return `<div class="lib-pairs" id="feedback" tabindex="-1">
      ${panel("空结果", `<div id="lib-zero"><div class="lib-empty">${icon("Inbox", 25)}没有匹配的回款记录<button data-lib="clear">清空筛选</button></div></div>`, '<small id="lib-scope">客户 · 星河网络</small>')}
      ${panel("请求失败与重试", `<div id="lib-fail" role="status"><div class="lib-empty">${icon("CircleAlert", 25)}暂时无法加载最近回款<button data-lib="retry">${icon("RefreshCw", 15)}重新加载</button></div></div>`, "<small>本地模拟</small>")}
      ${panel(
        "字段校验",
        `<label class="lib-verify">回款单号<input id="lib-receipt" maxlength="16" value="RC-" aria-describedby="lib-message" autocomplete="off"></label>
        <div id="lib-message" role="status"></div>`,
        `<button class="plain link" data-lib="fill">填入示例</button>`,
      )}
      ${panel(
        "只读权限",
        `<label class="lib-verify">订阅套餐<select disabled><option>企业版</option></select></label>
        <small class="lib-info">${icon("UserRound", 14)}当前岗位仅可查看套餐</small>`,
        `<button class="plain link" data-lib-form>编排权限页 ${icon("ArrowRight", 14)}</button>`,
      )}
    </div>`;
  }
  function validate() {
    const input = $("#lib-receipt");
    const record = receipts.find((r) => r.id === input.value.trim().toUpperCase());
    input.setAttribute("aria-invalid", String(!record));
    $("#lib-message").innerHTML = record
      ? `<button class="plain link" data-receipt="${record.id}">${icon("CircleCheck", 15)}${clients[record.client]} · ${currency(record.amount)}${icon("ArrowRight", 14)}</button>`
      : `<small class="lib-info lib-red">${icon("CircleAlert", 14)}${/^RC-\d{5}$/i.test(input.value.trim()) ? "未找到对应单号" : "请输入 RC- 和 5 位数字"}</small>`;
  }
  function feedbackAction(action) {
    switch (action) {
      case "clear":
        $("#lib-zero").innerHTML = payments(receipts.slice(0, 2));
        $("#lib-scope").textContent = "全部客户";
        break;
      case "retry": {
        const mount = $("#lib-fail");
        mount.setAttribute("aria-busy", "true");
        mount.innerHTML =
          '<div class="lib-empty">' + orbitLoading.spinner(23, "spokes") + "正在重新加载…</div>";
        setTimeout(() => {
          if (mount.isConnected) {
            mount.innerHTML = payments(receipts.slice(0, 2));
            mount.setAttribute("aria-busy", "false");
          }
        }, 1200);
        break;
      }
      case "fill":
        $("#lib-receipt").value = receipts[0].id;
        validate();
        break;
    }
  }
  function renderItem(id) {
    if (id === "widgets") return `<div id="live-lists">${widgets()}</div>`;
    if (id === "feedback") return feedback();
    if (id === "chart-panels") return `<div id="lib-charts">${charts()}</div>`;
    throw new RangeError("未知组件 " + id);
  }
  function bindItem(section, id) {
    function intro(replay = false) {
      const draw = (id, root, mode, marks) =>
        orbitChartIntro("library-" + id, $(root), mode, marks, replay);
      orbitChartIntro.number("library-amount", $("#lib-charts .lib-kpi > b"), { replay });
      orbitChartIntro.number("library-count", $("#lib-charts .lib-ring > b"), { replay });
      draw("line", "#lib-charts .lib-line", "trace", "path:not(:first-child)");
      draw("mix", "#lib-charts .lib-ring", "ring", "i");
      draw("days", "#lib-charts .lib-columns", "rise", "button > i");
      draw("plans", "#lib-charts .lib-bars", "trace", "i");
    }
    if (id === "chart-panels") intro();
    const input = section.querySelector("#lib-receipt");
    if (input) {
      input.oninput = validate;
      validate();
    }
    const click = (event) => {
      const b = event.target.closest("button");
      if (!b || props.disabled || (props.readOnly && !(measured && id==="chart-panels"))) return;
      const d = b.dataset;
      if (d.view) return originalEmit("open", { view: d.view });
      if ("libForm" in d) return originalEmit("open", { view: "permissions" });
      if (d.lib) return feedbackAction(d.lib);
      if ("chartReplay" in d) return intro(true);
      if (d.libDays) {
        days = Number(d.libDays);
        $("#lib-charts").innerHTML = charts(days);
        intro();
        section.querySelector('[data-lib-days="' + days + '"]').focus({ preventScroll: true });
        return originalEmit("change", { days });
      }
      if (d.range)
        return originalEmit(
          "select",
          d.libPlan !== undefined
            ? { days, plan: Number(d.libPlan) }
            : { days, day: Number(d.libDate), date: dateAt(Number(d.libDate)) },
        );
      for (const [key, type] of [
        ["libLead", "lead"],
        ["libTicket", "ticket"],
        ["libVisit", "visit"],
        ["libPayment", "payment"],
      ]) {
        if (d[key] !== undefined)
          return originalEmit("select", { type, id: known.get(type + "-" + d[key]) });
      }
    };
    section.addEventListener("click", click);
    return () => {
      section.removeEventListener("click", click);
      if (input) input.oninput = null;
    };
  }
  return { items, renderItem, bindItem, widgets, payments, charts, feedback, validate, feedbackAction };
})();
  return orbitCatalogPanels;
}

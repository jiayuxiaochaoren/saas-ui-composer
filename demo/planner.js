// The planner and CLI share exactly the same field and task definitions.
const { compose, describe, fields, intents } = SaaSComposer;
const $ = (selector) => document.querySelector(selector);
const sheet = $("#sheet");
const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch],
  );
function options(choices, current) {
  return Object.entries(choices)
    .map(
      ([key, label]) =>
        `<option value="${esc(key)}" ${key === String(current) ? "selected" : ""}>${esc(label)}</option>`,
    )
    .join("");
}
let toastTimer;
function notify(message) {
  $("#notice").textContent = message;
  $("#notice").classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#notice").classList.remove("visible"), 2300);
}
function dialog(title, content, kind = "") {
  sheet.className = kind;
  sheet.innerHTML = `<div class="sheet-head"><h2 id="sheet-title">${title}</h2>
    <button class="icon-btn" aria-label="关闭" data-do="close">${icon("X", 20)}</button></div>${content}`;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
  if (sheet.querySelector("[autofocus]")) sheet.querySelector("[autofocus]").focus();
}
sheet.addEventListener("click", (event) => {
  if (event.target !== sheet) return;
  const { top, right, bottom, left } = sheet.getBoundingClientRect();
  if (
    event.clientX < left ||
    event.clientX > right ||
    event.clientY < top ||
    event.clientY > bottom
  )
    sheet.close();
});
function download(text, name, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

let activePlan;
const briefsByPage = {};
const domainExamples = Object.entries(SaaSComposer.templates).map(([key, brief]) => [
  Scene.profiles[key][0],
  brief,
]);
const homeBrief = {
  projectMode: "new", environment: "living",
  role: "家庭管理员", entity: "家居设备", intent: "edit", access: "write",
  goal: "选择房间调节设备，核对当前状态并设置全屋定时场景",
  fields: {zone: "房间", geo: "户型图热区", station: "设备名称", setting: "目标温度", metric: "实测温度"},
};
const medicalBrief = {
  role: "门诊协调员", entity: "门诊候诊记录", intent: "triage", access: "write",
  goal: "按科室核对到诊记录和接诊医生，依次叫号并跟踪候诊状态",
  fields: { record: "就诊编号", group: "科室", stage: "候诊状态", time: "报到时间", owner: "接诊医生" },
};
const dispatchBrief = {
  role: "物流调度员", entity: "异常运单", intent: "triage", access: "write",
  goal: "优先查看临近承诺时限的异常运单，核对运输轨迹和延误变化，跟进处置",
  fields: {
    record: "运单号", now: "班次当前时间",
    alert: "异常等级", deadline: "承诺送达时间", stage: "处置状态", owner: "调度员",
    group: "运输线路", geo: "上报坐标", metric: "预计延误分钟数", time: "上报时间",
  },
};
const operationLabels = {
  routes: "运输线路", depots: "仓网管理", shift: "当班时限", capacity: "派车核载", reports: "经营分析",
};
const examples = [
  [
    "售后 · 退款审核",
    {
      role: "审核专员",
      entity: "退款申请",
      goal: "依次核对退款依据，复核金额后提交处理结果",
      intent: "triage",
      fields: { deadline: "处理截止时间", stage: "审核状态", owner: "经办人" },
      access: "review",
    },
  ],
  [
    "维修 · 缺件分析",
    {
      role: "仓储主管",
      entity: "维修单",
      goal: "看当前哪类设备的缺件工单最多",
      intent: "analyze",
      fields: { metric: "缺件工单数", group: "设备类型" },
    },
  ],
  [
    "出行 · 车辆排班",
    {
      role: "车队调度",
      entity: "用车预约",
      goal: "找出同一辆车的重叠排班",
      intent: "schedule",
      fields: { start: "出车时间", end: "归还时间", group: "车牌号", owner: "司机" },
      access: "write",
    },
  ],
  [
    "门店 · 到店预约",
    {
      role: "门店接待",
      entity: "预约",
      goal: "确认今天每个时段有谁到店",
      intent: "schedule",
      fields: { start: "预约到店时间", owner: "顾问" },
      device: "mobile",
    },
  ],
  [
    "运维 · 服务告警",
    {
      role: "值班工程师",
      entity: "服务",
      goal: "定位出错的服务，查看受影响的请求",
      intent: "monitor",
      fields: { alert: "服务告警等级", metric: "请求失败率", time: "采样时间", owner: "值班人" },
    },
  ],
  [
    "物流 · 附近网点",
    {
      role: "配送员",
      entity: "自提网点",
      goal: "按位置比较附近的自提点",
      intent: "locate",
      fields: { geo: "网点经纬度" },
      device: "mobile",
    },
  ],
  [
    "设计 · 选取素材",
    {
      role: "视觉设计师",
      entity: "素材",
      goal: "按画面挑选已获授权的封面",
      intent: "browse",
      fields: { preview: "素材缩略图" },
      volume: "large",
    },
  ],
  [
    "客服 · 客户沟通",
    {
      role: "客服专员",
      entity: "客户会话",
      goal: "读完客户历史消息后回复本人负责的会话",
      intent: "reply",
      fields: { thread: "客户消息列表", owner: "接待人" },
      scope: "self",
      access: "write",
    },
  ],
  [
    "空间 · 设备控制",
    {
      role: "设施管理员",
      entity: "会议室设备",
      goal: "按房间核对温度与设定值并调整当前设备",
      intent: "edit",
      access: "write",
      fields: {
        zone: "房间编号",
        geo: "平面热区",
        station: "设备编号",
        setting: "目标温度",
        metric: "实测温度",
      },
    },
  ],
  [
    "财务 · 预算分配",
    {
      role: "财务负责人",
      entity: "部门预算",
      goal: "在总额和科目下限内调整预算，核对各项差额",
      intent: "edit",
      access: "review",
      fields: {
        group: "费用科目",
        budget: "部门总额",
        allocated: "已分配额",
        committed: "已承诺金额",
      },
    },
  ],
  [
    "系统 · 角色权限",
    {
      role: "管理员",
      entity: "角色",
      goal: "检查角色的生效范围，复核权限变更后保存",
      intent: "edit",
      fields: {},
      access: "review",
    },
  ],
];
function explainPlan(p, editable = false) {
  const { title, reason, main, support, action, mobile, density, warnings } = p;
  const rows = [
    ["承载", p.admin.placement],
    ["组合", p.admin.composition.join(" → ")],
    ...(main === p.admin.composition.join("，") ? [] : [["首屏", main]]),
    ...(support.length ? [["辅助", support.join("。")]] : []),
    ["归属", p.pageLayout.scope],
    ["排版", p.pageLayout.alignment],
    ["验收", p.pageLayout.verify],
    ["视觉", p.visual],
    ["风格", p.design.style.name + " · " + p.design.style.description],
    ["撞色", p.design.emphasis.name + " · " + p.design.emphasis.description],
    ["节奏", p.design.interaction.guidance],
    ["静态验收", p.design.acceptance.verify],
    ["遮挡检查", p.design.acceptance.occlusion],
    ["动效", p.design.motion.feedback],
    ["弱动效", p.design.motion.reduced],
    ["复测", p.design.motion.verify],
    ["操作", action],
    ["宽屏", p.wide],
    ["小屏", mobile],
  ];
  if (p.brief.device === "mobile") rows.unshift(rows.pop());
  const finance = !Scene.online && p.layout === "allocation" && p.brief.fields.account;
  const crm = !Scene.online && p.brief.entity === SaaSComposer.workflowPresets.crm.entity &&
    p.brief.fields.customer && {
      board: ["pipeline", "crmPipeline", "销售管道"],
      table: ["customers", "crmCustomers", "客户档案"],
      queue: ["customers", "crmCustomers", "客户档案"],
      calendar: ["tasks", "crmTasks", "跟进日程"],
      comparison: ["reports", "crmReports", "销售分析"],
      trend: ["reports", "crmReports", "销售分析"],
    }[p.layout];
  const preview = crm ? crm[1] : finance ? "financeBudget" : p.template === "studio" ? (p.admin.entry === "timeline" ? "timeline" : "studio")
    : p.layout === "facility" ? "beds" : p.template || (p.brief.entity === homeBrief.entity ? "home" :
      /门诊|住院|医疗/.test(p.brief.entity) ? "medical" :
      /物流|运单|调度|运输|线路/.test(p.brief.entity+p.brief.role) ? (p.pageLayout.mode === "routes" ? "routes" : "dispatch") :
      p.layout === "board" ? "pipeline" : ["calendar", "timeline"].includes(p.layout) ? "schedule" :
      p.layout === "table" ? "ledger" : p.layout === "conversation" ? "timeline" :
      p.layout === "queue" ? "renewal" : "orbit");
  const labQuery = new URLSearchParams({tool:"lab",scene:preview,style:p.design.style.key,
    emphasis:p.design.emphasis.key,theme:p.palette.key});
  const params = new URLSearchParams(p.parameters).toString();
  const example = (id) => Scene.url(p.template, id, esc(params));
  const reference = p.admin.reference;
  const names = SaaSComposer.moduleNames[p.template];
  const waitingRoom = p.layout === "queue" && p.brief.entity === medicalBrief.entity &&
    p.brief.fields.record && p.brief.fields.stage;
  const bedPreview = !Scene.online && p.layout === "facility" && /床位|转床/.test(p.brief.entity)
    ? ({"res-capacity": ["beds","beds"], "res-timeline": ["turnover","beds?view=time"],
        "res-transfer": ["transfer","beds?patient=ZY061801"],
        "res-map": ["ward","beds?zone=W01"]}[p.resourceView] || ["bedcards","beds?view=cards"])
    : null;
  const c = p.design.component;
  const cards = p.design.cards;
  const dispatch = cards.reference;
  const dispatchUrl = dispatch ? Scene.url(dispatch.template, dispatch.page) : "";
  const dispatchLabel = dispatch && {overview: "调度总览", depots: "仓网管理", routes: "双向卡片", "route-map": "线路地图", dispatch: "派车工作台", orders: "运单管理", tracking: "在途追踪", exceptions: "异常中心", reports: "经营分析"}[dispatch.page];
  const projectColors = {...p.design.system,...p.design.color.page};
  const paletteQuery = p.palette.source === "project" ? "" : "&amp;theme=" + p.palette.key;
  const bindings = Object.entries(p.design.color.bindings).map(([part, variable]) => {
    const role = variable.slice(2);
    const color = projectColors[role === "primary" ? "brand" : role];
    return `<span><i aria-hidden="true" style="background:${color}"></i>${esc(part)}<code>${variable}</code></span>`;
  }).join("");
  const changes = [
    p.parameters.frames && "隐藏时间轴",
    p.parameters.rights && "音乐仅试听",
    p.parameters.music && "隐藏音乐库",
    p.parameters.access && "只读",
    p.parameters.history && "仅当前读数",
    p.parameters.metric && "仅设备状态",
    p.parameters.line && "单产线",
    p.parameters.product && "收起商品区",
    p.parameters.preview && (p.template === "studio" ? "项目仅显示文字" : "商品仅显示文字"),
    p.parameters.channel && "收起渠道区",
    p.parameters.schedule === "off" && "隐藏日程",
    p.parameters.schedule === "view" && "排期仅查看",
    p.parameters.volume && "列表优先",
    p.parameters.view === "orders" && "订单优先",
    p.parameters.view === "rows" && "列表优先",
  ].filter(Boolean);
  return `<div class="plan-title"><h3>${icon("PanelsTopLeft", 19)}${esc(title)}</h3><span>${esc(density)}</span></div>
    ${
      p.template
        ? `<a class="example-shot" href="${example(p.admin.entry)}" target="_blank" rel="noopener">
      <img alt="${names[p.admin.entry]}界面" src="${scenePreviews[p.template + "#" + p.admin.entry]}">
      <span>${Scene.online ? "查看截图 · " : "打开"}${names[p.admin.entry]} ${icon("ArrowUpRight", 14)}</span></a>
      ${
        p.admin.modules.length > 1
          ? `<nav class="plan-modules" aria-label="其他后台入口">${p.admin.modules
              .filter((id) => id !== p.admin.entry)
              .map(
                (id) =>
                  `<a target="_blank" rel="noopener" href="${example(id)}">${names[id]}${icon("ArrowUpRight", 13)}</a>`,
              )
              .join("")}</nav>`
          : ""
      }
      ${changes.length ? `<small class="example-changes">${Scene.online ? "截图保留默认数据，以下调整写入简报" : "示例将按当前条件打开"} · ${changes.join(" · ")}</small>` : ""}`
        : crm
          ? `<a class="example-shot" href="${Scene.url("crm",crm[0],p.brief.access==="write"?"":"access=read")}" target="_blank" rel="noopener">
            <img alt="弦光 CRM · ${crm[2]}" src="${crmShots[crm[0]]}">
            <span>打开演示 · ${crm[2]} ${icon("ArrowUpRight", 14)}</span></a>
            <small class="example-changes">演示使用模拟客户数据。${p.brief.access==="write"?"":"以只读身份打开。"}</small>`
        : finance
          ? `<a class="example-shot" href="${Scene.url("finance","budget")}" target="_blank" rel="noopener">
            <img alt="衡序财务 · 预算管理" src="${financeShots.budget}">
            <span>打开演示 · 预算管理 ${icon("ArrowUpRight", 14)}</span></a>
            <small class="example-changes">使用模拟账本，调整仅写入简报。</small>`
        : dispatch
          ? `<a class="example-shot" href="${dispatchUrl}" target="_blank" rel="noopener">
            <img alt="行川物流 · ${dispatchLabel}" src="${Scene.online ? scenePreviews["dispatch#" + dispatch.page] : dispatchShots[dispatch.page]}">
            <span>打开演示 · ${dispatchLabel} ${icon("ArrowUpRight", 14)}</span></a>
            <small class="example-changes">独立演示数据，调整仅写入简报。</small>`
        : reference
          ? `<a class="example-shot" href="${Scene.url(reference.template, reference.page)}" target="_blank" rel="noopener">
          <img alt="${reference.label}页面" src="${scenePreviews[reference.template + "#" + reference.page]}">
          <span>参考${reference.label}布局 ${icon("ArrowUpRight", 14)}</span></a>`
          : bedPreview
            ? `<a class="example-shot" href="${Scene.url("medical", bedPreview[1])}" target="_blank" rel="noopener">
              <img alt="清和医疗 · ${esc(p.title)}" src="${medicalShots[bedPreview[0]]}">
              <span>打开演示 · ${esc(p.title)} ${icon("ArrowUpRight", 14)}</span></a>
              <small class="example-changes">演示使用独立的模拟数据，业务字段与权限以简报为准。</small>`
          : waitingRoom
            ? `<a class="example-shot" href="${Scene.url("medical", "queue")}" target="_blank" rel="noopener">
              <img alt="清和医疗 · 分诊叫号" src="${Scene.online ? scenePreviews["medical#queue"] : medicalShots.queue}">
              <span>${Scene.online ? "查看截图" : "打开演示"} · 分诊叫号 ${icon("ArrowUpRight", 14)}</span></a>
              <small class="example-changes">示例采用独立模拟数据，编排修改仅写入简报。</small>`
          : p.layout === "space" && p.brief.entity.includes("家居")
            ? `<a class="example-shot" href="${Scene.url("home")}" target="_blank" rel="noopener"><img alt="智能家居 · 全屋总览" src="${Scene.online ? scenePreviews.home : homeShots.overview}"><span>${Scene.online ? "查看截图" : "打开演示"} · 智能家居 ${icon("ArrowUpRight", 14)}</span></a>
              <small class="example-changes">示例采用独立模拟数据，编排修改仅写入简报。</small>`
          : ["space", "allocation"].includes(p.layout)
            ? `<a class="example-shot" href="${Scene.url("orbit")}?tool=motion&case=${p.design.motion.scene}${paletteQuery}" target="_blank" rel="noopener"><img alt="${esc(p.title)} · 模拟数据" src="${orbitLabShots[p.layout]}"><span>交互示例 · ${esc(p.title)} ${icon("ArrowUpRight", 14)}</span></a>
              <small class="example-changes">使用独立模拟数据，示例操作不代表项目权限。</small>`
            : wireframe(p.layout, projectColors)
    }
    <p>${esc(reason)}</p>
    ${p.design.motion.scene === "revenue" ? `<nav class="plan-modules"><a href="${Scene.url("orbit")}?tool=motion&case=revenue${paletteQuery}" target="_blank" rel="noopener">体验分组与日期联动 ${icon("ArrowUpRight", 14)}</a></nav>` : ""}
    <div class="recipe" aria-label="推荐组件">${p.components.map((c) => `<span>${esc(c)}</span>`).join("")}</div>
    <section class="plan-reuse" aria-label="组件复用">
      <strong>可复用组件</strong>
      ${p.design.reuse.items.map((item) => `<div>
        <a target="_blank" rel="noopener" href="${Scene.url("orbit")}?tool=${esc(item.example)}${paletteQuery}">${esc(item.name)} ${icon("ArrowUpRight", 14)}</a>
        <span>${esc(Object.values(item.bindings).join(" · "))}</span>
        <div>${esc(item.apply)}</div>
        <small>${esc(item.fallback)}</small>
      </div>`).join("")}
      <small>${esc(p.design.reuse.scope)}示例使用模拟数据。</small>
    </section>
    <div class="plan-theme">${p.palette.source === "project" ? `<span class="system-colors">${p.palette.colors.map((color) => `<i style="background:${color}"></i>`).join("")}</span>` : orbitLook.swatch(p.palette.key)}<b>${esc(p.palette.name)}</b>
      ${editable ? `<select aria-label="简报配色" id="brief-theme">${options({ auto: p.brief.projectMode === "existing" ? "沿用已有配色" : "按业务推荐", ...Object.fromEntries(Object.entries(OrbitThemes.themes).map(([k, t]) => [k, t.name])) }, p.brief.theme || "auto")}</select>` : ""}
      <small>${p.palette.usage}</small>
      ${Scene.online || !Object.hasOwn(OrbitThemes.themes,p.palette.key) || p.palette.source==="project" ? "" :
        `<a href="${Scene.url("orbit")}?${esc(labQuery.toString())}" target="_blank" rel="noopener">主题实验室 · ${esc(ThemeLab.sceneName(preview))}试色 ${icon("ArrowUpRight", 14)}</a>`}
    </div>
    ${cards.items.length || dispatch ? `<section aria-label="卡片组合">
      <p><strong>卡片组合</strong> · ${esc(cards.guidance)}</p>
      <dl>${cards.items.map((item) => `<div><dt>${item.role === "辅助" ? "辅卡" : item.role}</dt><dd><b>${item.name}</b> · ${esc(item.reason)}</dd></div>`).join("")}</dl>
      <nav class="plan-modules" aria-label="卡片组合示例">
        ${cards.items.map((item) => `<a href="${Scene.url("orbit")}?tool=${esc(item.example)}${paletteQuery}" target="_blank" rel="noopener">${item.name} ${icon("ArrowUpRight", 13)}</a>`).join("")}
        ${dispatch ? `<a href="${dispatchUrl}" target="_blank" rel="noopener">物流调度参考 ${icon("ArrowUpRight", 13)}</a>` : ""}
      </nav></section>` : `<p>${esc(cards.guidance)}</p>`}
    <details class="component-plan" ${p.brief.component || p.template === "studio" ? "open" : ""}><summary>组件规范 · ${esc(c.name)}</summary>
    <p>${esc(p.design.baseline)}</p>
    <div class="plan-bindings" role="group" aria-label="控件部位与配色变量">${bindings}</div>
    ${c.example ? `<nav class="plan-modules" aria-label="组件示例"><a href="${Scene.url("orbit")}?tool=${esc(c.example)}${paletteQuery}" target="_blank" rel="noopener">查看${c.example.includes("&item=") ? esc(c.name) : OrbitComponents.kinds[c.kind]}示例 ${icon("ArrowUpRight", 13)}</a>${["import", "batch"].includes(c.kind) ? `<a href="${Scene.url("orbit")}?tool=loading${paletteQuery}" target="_blank" rel="noopener">查看任务进度 ${icon("ArrowUpRight", 13)}</a>` : ""}</nav>` : ""}
    <dl>
    ${[["沿用", c.anchor], ["构成", c.structure], ["间距", c.spacing], ["层次", c.treatment],
      ["明暗", p.design.color.guidance],
      ...(p.design.color.series.length ? [["图例", "按实际系列取用，排序后保持对应。" + p.design.color.series.map(s => s.color + " " + s.mark).join(" · ")]] : []),
      ["材质", p.design.material.target + " · " + p.design.material.name + "。" + p.design.material.guidance],
      ["适配", c.fit.guidance], ["换肤", p.design.color.verify], ["状态", c.states.join("、")], ["等待", c.loading.guidance], ["键盘", c.keyboard], ["小屏", c.compact], ...c.gates.map((g) => ["条件", g])].map(([key, value]) => `<div><dt>${key}</dt><dd>${esc(value)}</dd></div>`).join("")}
    </dl><button class="plain" type="button" id="system-export">${icon("Download", 15)}导出控件 CSS 变量</button></details>
    ${warnings.map((w) => `<div class="warning">${icon("CircleAlert", 16)}${esc(w)}</div>`).join("")}
    <dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
}
function explain() {
  const p = (activePlan = compose(scenarios[state.view].brief));
  dialog(
    "布局依据",
    `<section class="plan"><p class="goal">${esc(p.brief.role)} · ${esc(p.brief.goal)}</p>
    ${explainPlan(p)}</section>
    <footer><button data-do="copy">${icon("Copy")}复制简报</button><button class="primary" data-do="adapt">基于此页调整${icon("ArrowRight")}</button></footer>`,
  );
}
function selectField(label, name, list, value) {
  return `<label class="${name === "projectMode" ? "span" : ""}">${label}<select name="${name}">${options(list, value)}</select></label>`;
}
function planner(seed = briefsByPage[state.view] || scenarios[state.view].brief) {
  const b = { access: "read", volume: "normal", scope: "permitted", device: "desktop", ...seed };
  const input = (k, name, full = false) =>
    `<label class="${full ? "span" : ""}">${name}<input required maxlength="${full ? 150 : 36}" name="${k}" value="${esc(b[k])}"></label>`;
  const renderFields = (keys) =>
    keys
      .map(
        (k) =>
          `<label>${fields[k]}<input name="field-${k}" maxlength="48" placeholder="未提供" value="${esc(b.fields[k] || "")}"></label>`,
      )
      .join("");
  const choices = [
    ...Object.values(scenarios)
      .slice(0, 4)
      .map((s) => [s.name, s.brief]),
    ...examples,
    [scenarios.schedule.name, scenarios.schedule.brief],
    ...domainExamples,
    [
      "系统 · 操作记录",
      {
        role: "值班长",
        entity: "操作记录",
        intent: "lookup",
        goal: "筛选操作并核对关联对象，返回后继续查看同一批记录",
        fields: { time: "操作时间", group: "所属模块" },
        access: "read",
        volume: "large",
      },
    ],
    ["住宅 · 智能家居",homeBrief],
    ["物流 · 运输异常调度", dispatchBrief],
    ...Object.entries(SaaSComposer.presets).map(([key, brief]) => ["物流 · " + operationLabels[key], brief]),
    ["医疗 · 门诊分诊叫号", medicalBrief],
    ...Object.values(SaaSComposer.resourcePresets).map(brief => ["医疗 · " + brief.entity, brief]),
    ...Object.values(SaaSComposer.workflowPresets).map(brief => [brief.entity, brief]),
  ];
  dialog(
    "自定义编排",
    `<div class="editor">
    <form id="brief">
      <h3 class="tit">${icon("SlidersHorizontal", 17)}业务需求</h3>
      <div class="field-grid">
        <label>业务场景<select id="examples" aria-label="载入业务场景">
          <option value="" disabled selected>切换场景</option>${options(
            choices.map((e) => e[0]),
            choices.findIndex(([, brief]) => brief.goal === b.goal),
          )}
        </select></label>
        ${selectField("优先设备", "device", { desktop: "桌面端", mobile: "移动端" }, b.device)}
        ${selectField("项目阶段", "projectMode", { new: "新项目", redesign: "重新设计", existing: "已有项目" }, b.projectMode || (b.system ? "existing" : "new"))}
        ${input("role", "使用者")}${input("entity", "业务对象")}${input("goal", "要解决的问题", true)}
        ${selectField("主要动作", "intent", intents, b.intent)}
        ${selectField("预计数据量", "volume", { normal: "常规数量", large: "大量记录" }, b.volume)}
        ${selectField("操作权限", "access", { read: "仅查看", write: "可操作", review: "需复核" }, b.access)}
        ${selectField("数据范围", "scope", { permitted: "已有授权范围", self: "仅本人" }, b.scope)}
      </div>
      <details class="more-fields visual-form" ${b.style || b.emphasis || b.frequency || b.environment ? "open" : ""}>
        <summary>${icon("ChevronRight", 15)}场景与视觉偏好</summary>
        <div class="field-grid">
          ${selectField("使用环境", "environment", { "": "按场景推荐", office: "日常办公", night: "低照度", control: "值班监控", editing: "内容制作", living: "居家控制" }, b.environment)}
          ${selectField("操作频率", "frequency", { "": "按任务推荐", high: "高频", normal: "常规", low: "低频" }, b.frequency)}
          ${selectField("视觉风格", "style", { "": "按环境推荐", ...Object.fromEntries(Object.entries(OrbitComponents.styles).map(([k,t]) => [k,t.name])) }, b.style)}
          ${selectField("撞色方式", "emphasis", { "": "按数据推荐", ...Object.fromEntries(Object.entries(OrbitComponents.emphases).map(([k,t]) => [k,t.name])) }, b.emphasis)}
        </div>
      </details>
      <details class="more-fields component-form" ${b.component ? "open" : ""}><summary>${icon("ChevronRight", 15)}补充项目组件</summary>
       <div class="field-grid">
       <label>组件名称<input name="customName" placeholder="例如，自动降噪" maxlength="80" value="${esc(b.component?.name || "")}"></label>
       ${selectField("交互方式", "customKind", OrbitComponents.kinds, b.component?.kind || "switch")}
       <label class="span">沿用的项目控件<input name="customAnchor" maxlength="80" placeholder="例如，音轨面板的静音开关" value="${esc(b.component?.anchor || "")}"></label>
       </div>
       <small class="example-changes" id="progress-note" role="status"></small>
      </details>
      <div class="fields-head"><h3 class="tit">${icon("Database", 17)}可用字段</h3><button type="button" class="plain" data-do="clear-fields">清空字段</button></div>
      <div class="field-grid">${renderFields(Object.keys(b.fields))}</div>
      <details class="more-fields" ${Object.keys(b.fields).length ? "" : "open"}><summary>${icon("ChevronRight", 15)}其他字段</summary>
      <div class="field-grid">${renderFields(Object.keys(fields).filter((k) => !Object.hasOwn(b.fields, k)))}</div></details>
    </form>
    <section class="plan" id="result"></section>
    </div>
    <footer>
      <button class="plain" data-do="reset-brief">${icon("RotateCcw", 15)}还原示例</button>
      <button class="compact" data-do="view-plan">看布局</button>
      <button data-do="save-brief">${icon("Download", 16)}下载 JSON</button>
      <button class="primary" data-do="copy">${icon("Copy", 16)}复制简报</button>
    </footer>`,
    "planner",
  );
  const form = $("#brief");
  form.originalSeed = seed;
  form.dataset.theme = b.theme || "auto";
  form.designSystem = b.system;
  // Keep the two count mappings together and scoped to this dialog and task.
  const progress = new Map();
  const scopeKey = () =>
    JSON.stringify(
      ["entity", "goal", "intent", "customName", "customKind", "field-stage"].map((k) =>
        form.elements[k].value.trim(),
      ),
    );
  let currentTask = scopeKey();
  const counts = ["field-completed", "field-total"].map((k) => form.elements[k]);
  form.syncProgress = (reset = false) => {
    const key = scopeKey();
    if (reset) progress.clear();
    else if (key !== currentTask) {
      const prev = counts.map((el) => el.value);
      if (prev.some(Boolean)) progress.set(currentTask, prev);
      else progress.delete(currentTask);
      counts.forEach((el, i) => {
        el.value = progress.get(key)?.[i] || "";
      });
    }
    currentTask = key;
    $("#progress-note").textContent = ["import", "loading", "batch"].includes(
      form.elements.customKind.value,
    )
      ? "完成量和总量仅用于当前任务阶段。切换任务后请核对两个字段。"
      : "";
  };
  form.syncProgress();
  form.addEventListener("submit", (e) => e.preventDefault());
  $("#examples").onchange = (e) => {
    // Browsing use cases changes the task, not the project or a pinned theme.
    const next = { ...choices[e.target.value][1], projectMode: form.elements.projectMode.value };
    if (form.dataset.theme === "auto") delete next.theme;
    else next.theme = form.dataset.theme;
    if (form.designSystem) next.system = form.designSystem;
    planner(next);
  };
  form.addEventListener("input", (e) => {
    if (e.target.id !== "examples") {
      $("#examples").value = "";
      form.syncProgress();
      refreshPlan();
    }
  });
  refreshPlan();
}
function refreshPlan() {
  const data = Object.fromEntries(new FormData($("#brief")));
  for (const key of ["environment", "frequency", "style", "emphasis"]) if (!data[key]) delete data[key];
  const theme = $("#brief").dataset.theme;
  if (theme !== "auto") data.theme = theme;
  if ($("#brief").designSystem) data.system = $("#brief").designSystem;
  else if (data.projectMode === "existing") {
    const host = OrbitThemes.themes[orbitLook.current];
    data.system = {name: "Orbit · " + host.name, ...OrbitComponents.colorRoles(host.tokens)};
  }
  if (data.customName.trim())
    data.component = {
      name: data.customName.trim(),
      kind: data.customKind,
      ...(data.customAnchor.trim() ? { anchor: data.customAnchor.trim() } : {}),
    };
  delete data.customName;
  delete data.customKind;
  delete data.customAnchor;
  data.fields = {};
  for (const k in fields) {
    const value = data["field-" + k].trim();
    if (value) data.fields[k] = value;
    delete data["field-" + k];
  }
  try {
    activePlan = compose(data);
    briefsByPage[state.view] = activePlan.brief;
    const wasOpen = $("#result .component-plan")?.open;
    $("#result").innerHTML = explainPlan(activePlan, true);
    if (wasOpen) $("#result .component-plan").open = true;
    $("#system-export").onclick = () =>
      download(OrbitComponents.css(activePlan.design.system, activePlan.design), "project-tokens.css", "text/css");
    $("#brief-theme").onchange = (event) => {
      $("#brief").dataset.theme = event.target.value;
      refreshPlan();
      $("#brief-theme").focus({ preventScroll: true });
    };
  } catch (e) {
    activePlan = null;
    $("#result").innerHTML = "<p>请填完整使用者、业务对象和要解决的问题。</p>";
  }
  sheet
    .querySelectorAll('[data-do="copy"],[data-do="save-brief"]')
    .forEach((btn) => (btn.disabled = !activePlan));
}
async function copyPlan() {
  const text = describe(activePlan);
  try {
    await navigator.clipboard.writeText(text);
    const btn = sheet.querySelector('[data-do="copy"]');
    if (btn) {
      const old = btn.innerHTML;
      btn.innerHTML = icon("Check") + "已复制";
      setTimeout(() => (btn.innerHTML = old), 1400);
    }
  } catch {
    dialog(
      "复制简报",
      `<section class="plan"><p>浏览器未允许自动复制，可选中下方文字手动复制。</p><textarea aria-label="编排简报" readonly rows="14">${esc(text)}</textarea></section>`,
    );
    sheet.querySelector("textarea").select();
  }
}

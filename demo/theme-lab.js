// Orbit theme laboratory. Both frames load the same offline business route.
// A style change sends tokens only, so forms, tabs and data remain in their owning document.
const ThemeLab = (() => {
  "use strict";
  const { themes: baseThemes, pageTokens } = OrbitThemes;
  const themes = { ...baseThemes, ...financeThemes(OrbitThemes), ...crmThemes(OrbitThemes) };
  const { styles, emphases, expressions, expressionTokens, chartTokens, visualPlan } = OrbitComponents;
  const layouts = {A:"A · 站点总览",B:"B · 经营分析",C:"C · 项目运营",D:"D · 数据探索"};
  const languages = {"":"沿用模板",...Object.fromEntries(Object.entries(expressions).map(([k,v])=>[k,v.name]))};
  const launchTheme = "blue";
  const cases = {
    components: ["组件参考 · 同组控件", "orbit", "catalog", "form"],
    launch: ["出海工作台 · 方案对照", "launch", "A", "comparison"],
    finance: ["财务与资产 · 财务总览", "finance", "overview", "comparison"],
    financeReports: ["财务与资产 · 经营分析", "finance", "reports", "comparison"],
    financeAccounts: ["财务与资产 · 资金账户", "finance", "accounts", "gallery"],
    financeLedger: ["财务与资产 · 收支流水", "finance", "ledger", "table"],
    financeReconcile: ["财务与资产 · 银行对账", "finance", "reconcile", "queue"],
    financeBills: ["财务与资产 · 应收应付", "finance", "bills", "table"],
    financeApprovals: ["财务与资产 · 费用审批", "finance", "approvals", "queue"],
    financeBudget: ["财务与资产 · 预算管理", "finance", "budget", "allocation"],
    financeAssets: ["财务与资产 · 资产台账", "finance", "assets", "gallery"],
    financeInventory: ["财务与资产 · 资产盘点", "finance", "inventory", "table"],
    financeDepreciation: ["财务与资产 · 折旧分析", "finance", "depreciation", "comparison"],
    financeLog: ["财务与资产 · 操作记录", "finance", "log", "table"],
    crm: ["CRM · 销售工作台", "crm", "overview", "comparison"],
    crmLeads: ["CRM · 线索管理", "crm", "leads", "queue"],
    crmCustomers: ["CRM · 客户档案", "crm", "customers", "queue"],
    crmContacts: ["CRM · 联系人", "crm", "contacts", "table"],
    crmPipeline: ["CRM · 销售管道", "crm", "pipeline", "board"],
    crmTasks: ["CRM · 跟进日程", "crm", "tasks", "time"],
    crmContracts: ["CRM · 合同管理", "crm", "contracts", "table"],
    crmPayments: ["CRM · 回款管理", "crm", "payments", "table"],
    crmReports: ["CRM · 销售分析", "crm", "reports", "comparison"],
    crmTeam: ["CRM · 团队目标", "crm", "team", "comparison"],
    crmLog: ["CRM · 操作记录", "crm", "log", "table"],
    medical: ["医疗管理 · 全院概览", "medical", "", "comparison"],
    beds: ["医疗管理 · 床位管理", "medical", "beds", "facility"],
    orbit: ["订阅工作台 · 回款概览", "orbit", "overview", "comparison"],
    ledger: ["订阅工作台 · 回款明细", "orbit", "ledger", "table"],
    pipeline: ["订阅工作台 · 销售管道", "orbit", "pipeline", "board"],
    schedule: ["订阅工作台 · 跟进日程", "orbit", "schedule", "time"],
    renewal: ["订阅工作台 · 续费跟进", "orbit", "renewal", "queue"],
    dispatch: ["物流调度 · 调度总览", "dispatch", "overview", "shift"],
    routes: ["物流调度 · 运输线路", "dispatch", "routes", "routes"],
    reports: ["物流调度 · 经营分析", "dispatch", "reports", "comparison"],
    home: ["智能家居 · 全屋总览", "home", "", "space"],
    commerce: ["电商仪表盘", "commerce", "", "comparison"],
    hiring: ["招聘台", "hiring", "", "comparison"],
    production: ["生产监控", "production", "", "monitor"],
    studio: ["视频解说 · 项目列表", "studio", "projects", "gallery"],
    timeline: ["视频解说 · 时间轴", "studio", "timeline", "track"],
  };
  const pairs = { finance: ["mulberry", "pine"], crm: ["iris", "glass"] };
  const stylePairs = [
    ["soft", "industrial", "柔和 / 工业"],
    ["minimal", "immersive", "极简 / 沉浸"],
    ["workstation", "spatial", "工作站 / 空间"],
  ];
  const scenePair = scene => pairs[cases[scene][1]];
  const plans = new Map();
  function recommendation(scene) {
    if (!plans.has(scene)) {
      const { templates, presets, resourcePresets, compose } = SaaSComposer;
      const accounts = (entity,goal,intent="lookup") => ({
        role:"财务主管", entity, goal, intent, style:"minimal", emphasis:"micro",
        fields:{record:"单号",time:"业务日期",group:"账户"}
      });
      const sales = (entity, goal, intent="lookup", fields={}) => ({
        role:"销售负责人", entity, goal, intent,
        fields:{record:"记录编号",owner:"销售负责人",customer:"客户编号", ...fields},
      });
      const performance = (entity, goal) => ({
        ...sales(entity,goal,"analyze",{metric:"签约金额",time:"签约日期",group:"销售团队"}),
        style:"soft", emphasis:"dual",
      });
      const briefs = {
        crm:{...performance("销售工作台","核对本月签约进度与待跟进商机"),emphasis:"feature"},
        crmLeads:sales("线索","按来源和跟进状态核实转化对象","triage",{stage:"线索状态"}),
        crmCustomers:sales("客户档案","对照客户资料和跟进记录安排下一步","triage",{time:"联系时间",thread:"跟进记录"}),
        crmContacts:sales("联系人","核对客户、职务与联系方式"),
        crmPipeline:SaaSComposer.workflowPresets.crm,
        crmTasks:sales("跟进日程","安排与客户的下一次联系","schedule",{start:"跟进时间",deadline:"计划日期"}),
        crmContracts:sales("合同","按客户核对合同金额和回款期限"),
        crmPayments:sales("回款","核对已收金额与到期余额"),
        crmReports:performance("销售分析","比较签约、回款和客户来源"),
        crmTeam:performance("团队目标","按成员核对签约业绩与目标"),
        crmLog:sales("操作记录","核对业务对象、操作人与时间"),
        components:{role:"产品设计师",entity:"录入控件",goal:"比较数值输入、字段选择与操作反馈",
          intent:"edit",style:"soft",emphasis:"micro"},
        launch:{role:"出海运营负责人",entity:"运营站点",goal:"观察站点增长与收入变化，跟进重点项目",intent:"analyze",
          style:"minimal",emphasis:"dual",fields:{record:"站点名称",metric:"搜索点击",time:"日期",group:"项目阶段"}},
        finance:{role:"财务主管",entity:"资金收支",goal:"分析期间收支变化与支出结构",intent:"analyze",
          style:"soft",emphasis:"feature",fields:{metric:"交易金额",time:"记账日",group:"科目"}},
        financeReports:{role:"财务主管",entity:"月度收支",goal:"核对收支与往来单位的贡献",intent:"analyze",
          style:"soft",emphasis:"dual",fields:{metric:"金额",time:"月份",group:"往来单位"}},
        financeAccounts:{...accounts("资金账户","比对余额并定位对应流水","browse"),style:"soft"},
        financeLedger:accounts("收支流水","按账户与收支类别核对流水"),
        financeReconcile:accounts("银行回单","逐笔核对关联流水和差额","triage"),
        financeBills:accounts("往来单据","核对到期金额与未结清余额"),
        financeApprovals:accounts("报销单","逐笔核对报销凭证与审批状态","triage"),
        financeBudget:SaaSComposer.workflowPresets.finance,
        financeInventory:{role:"资产管理员",entity:"资产盘点",goal:"核对保管人和实物差异",intent:"lookup",fields:{record:"资产编号",owner:"保管人"}},
        financeDepreciation:{role:"资产管理员",entity:"资产折旧",goal:"核对折旧与净值",intent:"analyze",
          style:"minimal",emphasis:"dual",fields:{metric:"折旧额",time:"月份",group:"资产类别"}},
        financeLog:accounts("操作记录","按对象核对经办人与操作时间"),
        financeAssets:{role:"资产管理员",entity:"固定资产",goal:"核对在用设备及归属",intent:"browse",fields:{preview:"设备图"}},
        orbit:scenarios.overview.brief, renewal:scenarios.renewal.brief, ledger:scenarios.ledger.brief,
        pipeline:scenarios.pipeline.brief, schedule:scenarios.schedule.brief,
        medical:{role:"医疗运营负责人",entity:"全院到诊",goal:"对比初诊与复诊的到诊趋势",intent:"analyze",
          fields:{metric:"到诊人次",time:"报到时间",group:"就诊类型"}},
        beds:resourcePresets.beds, dispatch:presets.shift, routes:presets.routes, reports:presets.reports,
        home:homeBrief, timeline:{...templates.studio,intent:"edit"}, ...templates,
      };
      plans.set(scene,compose(briefs[scene]).design);
    }
    return plans.get(scene);
  }
  const storeKey = "orbit.lab.v1";
  // "Area" is a design target, never a claim to have measured the screenshot's pixel coverage.
  function resolve(settings, scene) {
    const { theme, style, emphasis, area, saturation } = settings;
    const [,template,,mode] = cases[scene];
    const plan = visualPlan({ template, mode, style, emphasis, frequency: recommendation(scene).interaction.frequency });
    const base = themes[theme];
    const wash = area / 40;
    const tokens = pageTokens(base.tokens, {key:emphasis,area,saturation});
    const s = plan.style;
    // Resolve trusted style references before sending the frame literal token values.
    const ref = /^var\(--(surface-shadow|control-shadow),/.exec(s.shadow);
    const shadow = ref ? tokens[ref[1]] : s.shadow;
    const vars = Object.fromEntries(Object.entries(tokens).map(([k,v]) => ["--"+k,v]));
    if (settings.expression) {
      const marks = {...expressionTokens(settings.expression), ...chartTokens(settings.expression)};
      for (const [key, value] of Object.entries(marks)) vars["--"+key] = value;
    } else if (scene==="commerce") {
      for (const [key,value] of Object.entries(chartTokens("data","standard",style))) vars["--"+key] = value;
    }
    Object.assign(vars, {
      "--brand": tokens.primary, "--space": s.space+"px", "--control-h": s.controlHeight+"px",
      "--radius-sm": s.controlRadius+"px", "--control-radius": s.controlRadius+"px",
      "--radius": s.panelRadius+"px", "--panel-radius": s.panelRadius+"px",
      "--shadow": shadow, "--panel-shadow": shadow,
      "--panel-border-opacity": String(s.border), "--lab-line": Math.round(100*s.border)+"%",
      "--emphasis-area": area+"%", "--emphasis-saturation": saturation+"%",
      "--lab-wash": Math.round(100*wash)+"%", "--lab-glow": Math.round(50*wash)+"%",
      "--lab-reach": Math.round(wash*100)+"%", "--lab-edge":Math.round(16*wash)+"%",
      "--lab-secondary": Math.round(wash * ({dual:24, series:15, muted:9}[emphasis] || 0))+"%",
      "--feedback-limit": plan.interaction.durationMs+"ms",
    });
    return { ...settings, name: base.name, mode: base.mode, vars };
  }
  function config(theme, style, emphasis, expression="") {
    return { theme, style, emphasis, expression, area: emphases[emphasis].area, saturation: emphases[emphasis].saturation };
  }
  function valid(x) {
    return x && ["theme","style","emphasis"].every(key=>typeof x[key]==="string") && Object.hasOwn(themes,x.theme) && Object.hasOwn(styles,x.style) &&
      Object.hasOwn(emphases,x.emphasis) && Number.isInteger(x.area) && x.area>=0 && x.area<=40 &&
      Number.isInteger(x.saturation) && x.saturation>=0 && x.saturation<=150 &&
      (x.expression===undefined || (typeof x.expression==="string" && Object.hasOwn(languages,x.expression))) &&
      (x.layout===undefined || (typeof x.layout==="string" && Object.hasOwn(layouts,x.layout)));
  }
  const menu = (map,k) => options(Object.fromEntries(Object.entries(map).map(([id,obj]) => [id, obj.name || obj[0]])), k);
  const symbol = (name,size=16) => Scene.icon(name,size);
  function iconButton(action, label, glyph) {
    return `<button type="button" class="tl-square" data-tl="${action}" title="${label}" aria-label="${label}">${symbol(glyph)}</button>`;
  }
  function open() {
    if (document.querySelector("#theme-lab") || Scene.online || (window !== parent && new URLSearchParams(location.search).has("labFrame"))) return;
    if (sheet.open) sheet.close();
    const params = new URLSearchParams(location.search);
    let scene = Object.hasOwn(cases,params.get("scene")) ? params.get("scene") : "medical";
    const mono = scenePair(scene) && params.get("pair")==="mono";
    const primary = mono ? "ink" : Object.hasOwn(themes,params.get("theme")) ? params.get("theme") :
      (scene === "launch" ? launchTheme : scene === "components" ? "ink" : scenePair(scene) ? scenePair(scene)[0]
        : params.get("tool") !== "lab" ? orbitLook.current
        : Object.hasOwn(baseThemes,cases[scene][1]) ? cases[scene][1] : "teal");
    let followScene = !params.has("style") && !params.has("emphasis");
    const secondary = mono ? "glass" : Object.hasOwn(themes,params.get("compare")) ? params.get("compare")
      : scene === "launch" ? primary : scene === "components" ? (primary === "glass" ? "ink" : "glass")
      : primary === "iris" ? "glass" : primary === "mulberry" ? "pine" : primary === "production" ? "fleet"
      : themes[primary].mode === "dark" ? "stats" : "production";
    const presets = { A: config(primary, "soft", "feature"), B: config(secondary, "soft", "feature") };
    function useStrategies() {
      const {style,emphasis}=recommendation(scene);
      for (const id of ["A","B"]) {
        presets[id]=config(presets[id].theme,style.key,emphasis.key);
        if (scene==="launch") {
          const byLayout = params.get("pair")==="layout";
          presets[id].layout = byLayout ? id : "A";
          presets[id].expression = id==="A" || byLayout ? "productivity" : "brand";
        }
      }
    }
    if (params.has("scene")) useStrategies();
    for (const k of ["style","emphasis"]) {
      const value = params.get(k);
      if (value && Object.hasOwn(k==="style"? styles : emphases,value))
        for (const key of ["A","B"]) {
          const p = presets[key];
          presets[key] = {...p,...config(p.theme,k==="style"?value:p.style,k==="emphasis"?value:p.emphasis,p.expression)};
        }
    }
    const language = params.get("expression");
    if (Object.hasOwn(expressions,language)) {
      presets.A.expression=language;
      if (scene==="launch") {
        if (params.get("pair")==="layout") presets.B.expression=language;
        else if (presets.B.expression===language) presets.B.expression="productivity";
      }
    }
    let stylePair = scene==="commerce" && (params.get("pair")==="style" || !params.has("compare"));
    if (stylePair) {
      const second = params.get("compareStyle");
      const [a,b] = stylePairs.find(([a,b])=>[a,b].includes(presets.A.style));
      presets.B = {...presets.A,style:Object.hasOwn(styles,second) ? second : a===presets.A.style ? b : a};
    }
    const choices = { A: {...presets.A}, B: {...presets.B} };
    const lab = document.createElement("dialog");
    lab.id = "theme-lab";
    lab.setAttribute("aria-labelledby","tl-title");
    const get = sel => lab.querySelector(sel);
    const each = (sel,fn) => lab.querySelectorAll(sel).forEach(fn);
    const slot = id => get('[data-slot="'+id+'"]');
    const view = id => slot(id).querySelector("iframe");
    let active = "A", single = false, still = false, drawer = "", debounce;
    let saved = [];
    try {
      const stored = JSON.parse(localStorage.getItem(storeKey) || "[]");
      if (Array.isArray(stored)) saved = stored.filter(x=>typeof x?.label==="string" && valid(x.value))
        .map(({label,value:{theme,style,emphasis,expression="",layout,area,saturation}})=>({
          label,value:{theme,style,emphasis,expression,...(layout?{layout}:{}),area,saturation},
        }));
    } catch {}
    const panel = id => `<section class="tl-pane" data-slot="${id}" aria-label="方案 ${id}">
      <div class="tl-tools">
        <strong class="tl-letter">${id}</strong>
        <label class="tl-pick tl-palette"><span class="tl-dots"></span>
          <select data-key="theme" aria-label="${id} 主题配色">${menu(themes,choices[id].theme)}</select></label>
        <label class="tl-pick tl-layout" hidden>${symbol("squares-four")}<select data-key="layout" aria-label="${id} 出海版式">${options(layouts,choices[id].layout)}</select></label>
        <label class="tl-pick tl-language"><span aria-hidden="true">Aa</span><select data-key="expression" aria-label="${id} 视觉语言">${options(languages,choices[id].expression)}</select></label>
        <label class="tl-pick">${symbol("stack")}<select data-key="style" aria-label="${id} 视觉风格">${menu(styles,choices[id].style)}</select></label>
        <label class="tl-pick">${symbol("swatches")}<select data-key="emphasis" aria-label="${id} 撞色方式">${menu(emphases,choices[id].emphasis)}</select></label>
        ${iconButton("expand","单独预览 "+id,"arrows-out-simple")}
      </div>
      <div class="tl-screen"><div class="tl-loading" role="status">正在载入业务页面…</div></div>
      <div class="tl-base">
        ${[["area","强调面积",40],["saturation","饱和度",150]].map(([k,label,max]) =>
          `<label class="tl-tune" title="${k==="area"?"控制主卡和选中背景的着色范围，百分比是设计目标":"相对原色调整，保留风险与成功状态的含义"}">
            <span>${label}</span><input aria-label="${id} ${label}" type="range" data-key="${k}" min="0" max="${max}"><output></output></label>`).join("")}
        <div class="tl-actions">
          ${iconButton("clone","复制 "+id+" 的配置到 "+(id==="A"?"B":"A"),"copy")}
          ${iconButton("reset","还原方案 "+id,"arrow-counter-clockwise")}
          <button data-tl="save" aria-label="保存或导出方案 ${id}" title="保存或导出方案 ${id}">${symbol("floppy-disk")}<span>保存</span></button>
        </div>
      </div>
    </section>`;
    lab.innerHTML = `<div class="tl-bar">
      <div class="tl-name">${iconButton("exit","返回工作台","arrow-left")}<i></i><h1 id="tl-title">主题实验室</h1></div>
      <label class="tl-pick tl-scene">${symbol("squares-four",18)}<select id="tl-scene" aria-label="业务模板">${menu(cases,scene)}</select></label>
      <div class="tl-links">
        <button data-tl="still" role="switch" aria-checked="false"><i></i>静态首屏</button>
        <button data-tl="audit" aria-expanded="false">${symbol("check",16)}验收</button>
        <button data-tl="library" aria-expanded="false">${symbol("bookmark-simple")}我的方案</button>
      </div>
    </div>
    <div class="tl-body"><div class="tl-views">
      <div class="tl-modes">
        <div class="tl-toggle" role="group" aria-label="预览方式">
          <button data-tl="pair">${symbol("columns")}并排对照</button>
          <button data-tl="A">方案 A</button><button data-tl="B">方案 B</button>
        </div>
        <span class="tl-desc"></span>
        <div class="tl-toggle tl-style-pairs" role="group" aria-label="电商风格组合" hidden>
          ${stylePairs.map(([a,b,label],i)=>`<button data-tl="styles" data-set="${i}" aria-label="A · ${styles[a].name}　B · ${styles[b].name}"><span>${styles[a].name} / ${styles[b].name}</span><span>${label}</span></button>`).join("")}
        </div>
        <div hidden class="tl-toggle tl-arrange" role="group" aria-label="出海方案对照">
          <button data-tl="by-expression" title="以左侧为准，统一版式、配色和风格">语言对照</button>
          <button data-tl="by-layout" title="以左侧为准，统一视觉语言、配色和风格">版式对照</button>
        </div>
        <div hidden role="group" class="tl-kits" aria-label="定位两侧组件">
          ${orbitCatalog.comparisonGroups.map(([key,label]) => `<button data-tl="jump" data-group="${key}">${label}</button>`).join("")}
        </div>
        <div class="tl-extra">
          <button hidden data-tl="by-style" aria-pressed="false" title="同步配色、视觉语言与撞色设置，风格可分别选择">同色对照</button>
          <button hidden data-tl="mono" aria-pressed="false" title="切换黑白对照与模板原配色">黑白对照</button>
          <button data-tl="recommend" title="两边使用相同的场景风格与撞色方式，保留各自配色">${symbol("sliders-horizontal")}按场景推荐</button>
          ${iconButton("reload","重新载入两边的演示数据","arrows-clockwise")}
        </div>
      </div>
      <div class="tl-panes">${panel("A")}${panel("B")}</div>
    </div>
    <section class="tl-drawer" hidden><div class="tl-head"><h2></h2>${iconButton("dismiss","收起面板","x")}</div>
      <div class="tl-content"></div></section></div>
      <div id="tl-alert" role="status"></div>`;
    document.body.append(lab);
    lab.tabIndex=-1;
    lab.showModal();
    lab.focus();
    function notify(message) {
      get("#tl-alert").textContent = message;
      clearTimeout(debounce);
      debounce = setTimeout(()=>get("#tl-alert").textContent="",3200);
    }
    const current = id => ({ ...resolve(choices[id],scene), id });
    const elements = id => slot(id).querySelectorAll("[data-key]");
    function drawControls(id) {
      const cfg = choices[id];
      const t = themes[cfg.theme].tokens;
      slot(id).querySelector(".tl-dots").innerHTML = [t.canvas, t.primary, t["chart-2"]]
        .map(v=>`<i style="background:${v}"></i>`).join("");
      slot(id).querySelector(".tl-layout").hidden = scene!=="launch";
      for (const el of elements(id)) {
        const key = el.dataset.key;
        el.value = cfg[key] ?? "A";
        if (el.type === "range") {
          el.nextElementSibling.textContent = el.value+"%";
          el.style.setProperty("--level", el.value/el.max*100+"%");
        } else if (key==="layout") el.title = "版式 · "+layouts[el.value];
        else if (key==="expression") el.title = cfg.expression ? languages[cfg.expression]+" · "+expressions[cfg.expression].type+expressions[cfg.expression].surface : "视觉语言 · 沿用模板排印和图表";
        else el.title = (key==="style" ? styles : key==="emphasis" ? emphases : themes)[cfg[key]].description || themes[cfg.theme].usage;
      }
    }
    const visible = () => ["A","B"].filter(id => !slot(id).hidden);
    function audit() {
      if (drawer!=="audit") return;
      const list = visible().map(id => ({...current(id),doc:view(id)?.contentDocument}));
      const target = get(".tl-content"), y = target.scrollTop;
      LabAudit.render(target,list,{ key:JSON.stringify([scene,visible(),choices]),staticMode:still,onStatic:setStill });
      target.scrollTop = y;
    }
    let auditTimer;
    function measure() {
      clearTimeout(auditTimer);
      if (drawer==="audit") auditTimer = setTimeout(audit,160);
    }
    function post(id, payload) {
      const frame = view(id);
      if (!frame?.contentWindow) return;
      frame.contentWindow.postMessage(payload, location.protocol === "file:" ? "*" : location.origin);
    }
    function send(id) { post(id, { ...current(id), orbitLab:"apply", still }); }
    let scrollPosition;
    const synced = () => scene === "components" || !!scenePair(scene) || stylePair;
    function receive(e) {
      if ((e.origin !== location.origin && !(location.protocol === "file:" && e.origin === "null")) || !["ready","painted","scroll"].includes(e.data?.orbitLab)) return;
      const id = ["A","B"].find(k => e.source === view(k)?.contentWindow);
      if (!id) return;
      if (e.data.orbitLab === "scroll") {
        const progress = e.data.progress;
        if (!synced() || slot(id).hidden || !Number.isFinite(progress) || progress < 0 || progress > 1) return;
        scrollPosition = {orbitLab:"scroll",progress,page:e.data.page};
        const other = id==="A"?"B":"A";
        if (!slot(other).hidden) post(other, scrollPosition);
        measure();
        return;
      }
      if (e.data.orbitLab === "ready") send(id);
      else {
        view(id).closest(".tl-screen").classList.add("tl-ready");
        measure();
      }
    }
    window.addEventListener("message",receive);
    function loadFrames() {
      scrollPosition = null;
      const [name,file,hash] = cases[scene];
      for (const id of ["A","B"]) {
        const frame = document.createElement("iframe");
        frame.title = id+" · "+name;
        frame.inert = still;
        const screen = slot(id).querySelector(".tl-screen");
        screen.classList.remove("tl-ready");
        const loading = screen.querySelector(".tl-loading");
        loading.textContent = "正在载入业务页面…";
        frame.src = scene==="launch" ? Scene.url(file,choices[id].layout)+"&labFrame=1"
          : Scene.url(file,hash,["components","commerce"].includes(scene) ? "labFrame=1&kitCompare=1" : "labFrame=1");
        view(id)?.remove();
        screen.append(frame);
        frame.onload = () => { send(id); resize(); measure(); };
        setTimeout(()=>{
          if (frame.isConnected && !screen.classList.contains("tl-ready"))
            loading.textContent = "未载入预览，请检查同目录的 "+file+".html 是否完整。";
        }, 7000);
      }
      resize();
    }
    function setStill(value) {
      still = value;
      lab.classList.toggle("tl-static",still);
      get('[data-tl="still"]').setAttribute("aria-checked",String(still));
      for (const id of ["A","B"]) {
        view(id).inert = still;
        send(id);
      }
      layout();
      if (still && !drawer) show("audit");
    }
    function resize() {
      const pair = get(".tl-panes").clientWidth >= 1030 && !single;
      get('[data-tl="pair"]').hidden = get(".tl-panes").clientWidth<1030;
      for (const key of ["pair","A","B"]) get('[data-tl="'+key+'"]').setAttribute("aria-pressed",String(key===(pair?"pair":active)));
      for (const id of ["A","B"]) {
        const wasHidden = slot(id).hidden;
        slot(id).hidden = !pair && id!==active;
        const frame = view(id);
        if (!frame) continue;
        const screen = frame.parentElement, w = screen.clientWidth;
        const button = slot(id).querySelector('[data-tl="expand"]');
        button.hidden = get(".tl-panes").clientWidth<1030;
        button.title = pair ? "单独预览 "+id : "恢复并排对照";
        button.setAttribute("aria-label",button.title);
        button.innerHTML = pair ? symbol("arrows-out-simple") : symbol("columns");
        if (w) {
          // Keep dense workspaces legible by reflowing before scaling down further.
          const previewWidth = scene==="components" ? 660
            : scene==="launch" ? Math.min(914,w/.75)
            : scene==="crmPipeline" ? Math.min(980,w/.72)
            : scenePair(scene) ? Math.min(914,w/.8) : 1040;
          const scale = pair ? Math.min(1, w/previewWidth) : 1;
          frame.style.width = Math.ceil(w/scale)+"px";
          frame.style.height = Math.ceil(screen.clientHeight/scale)+"px";
          frame.style.transform = "scale("+scale+")";
        }
        if (scrollPosition && wasHidden && !slot(id).hidden) post(id,scrollPosition);
        if (wasHidden !== slot(id).hidden) measure();
      }
    }
    const observer = new ResizeObserver(resize);
    observer.observe(get(".tl-panes"));
    each(".tl-screen",el=>observer.observe(el));
    const comparingMono = () => choices.A.theme==="ink" && choices.B.theme==="glass";
    function syncPairButton() {
      const lock = get('[data-tl="by-style"]');
      lock.hidden = scene!=="commerce";
      lock.setAttribute("aria-pressed",String(stylePair));
      get(".tl-style-pairs").hidden = !stylePair || still;
      each('[data-tl="styles"]', el => {
        const [a,b] = stylePairs[el.dataset.set];
        el.setAttribute("aria-pressed",String(choices.A.style===a && choices.B.style===b));
      });
      const button=get('[data-tl="mono"]');
      button.hidden=!scenePair(scene);
      button.setAttribute("aria-pressed",String(comparingMono()));
      get(".tl-arrange").hidden = scene!=="launch";
      if (scene==="launch") {
        const {A,B} = choices;
        const matching = ["theme","style","emphasis","area","saturation"].every(k=>A[k]===B[k]);
        get('[data-tl="by-expression"]').setAttribute("aria-pressed",String(matching && A.layout===B.layout && A.expression!==B.expression));
        get('[data-tl="by-layout"]').setAttribute("aria-pressed",String(matching && A.layout!==B.layout && A.expression===B.expression));
      }
    }
    function layout() {
      syncPairButton();
      lab.classList.toggle("tl-launch",scene==="launch");
      lab.classList.toggle("tl-shop",scene==="commerce");
      get(".tl-desc").hidden = scene==="launch" || stylePair && !still;
      get(".tl-kits").hidden = still || scene!=="components";
      get(".tl-desc").textContent = still ? "灰度 · 动效已关 · 指针交互已锁定" :
        scene==="components" ? "同组控件 · 同步滚动 · 独立操作" : scenePair(scene) ? "模拟数据 · 同页同步滚动 · 操作独立" : "模拟数据 · 两侧可独立操作";
      resize();
    }
    function write(next) {
      try { localStorage.setItem(storeKey,JSON.stringify(next)); saved=next; return true; }
      catch { notify("本机存储不可用，可直接导出 CSS 或 JSON"); return false; }
    }
    const schemeName = id => {
      const {theme,style,expression,layout}=choices[id];
      return [themes[theme].name, expression ? languages[expression] : styles[style].name,layout].filter(Boolean).join(" · ");
    };
    function library() {
      const el = get(".tl-content");
      el.innerHTML = `<div class="tl-group" role="group" aria-label="保存或导出的方案">${["A","B"].map(k=>`<button data-tl="edit-${k}" aria-pressed="${k===active}">方案 ${k}</button>`).join("")}</div>
        <form class="tl-form"><label>方案名称<input name="label" required maxlength="36" autocomplete="off"></label>
          <button class="tl-confirm">${symbol("floppy-disk")}保存到本机</button></form>
        <div class="tl-export"><button data-tl="css">${symbol("download-simple")}导出 CSS</button>
        <button data-tl="json">${symbol("download-simple")}导出 JSON</button></div>
        <h3>本机方案 <small>${saved.length}</small></h3><div class="tl-saved"></div>`;
      el.querySelector("input").defaultValue = schemeName(active);
      if (!saved.length) el.querySelector(".tl-saved").textContent = "还没有保存的方案";
      saved.forEach(({value,label},i)=>{
        const entry = document.createElement("article"), palette = themes[value.theme];
        entry.innerHTML = `<div><i style="background:${palette.tokens.primary}"></i><b></b></div>
          <small>${[palette.name,languages[value.expression],styles[value.style].name,emphases[value.emphasis].name,layouts[value.layout]].filter(Boolean).join(" · ")}</small>
          <div>${["A","B"].map(k=>`<button data-tl="use-${k}" data-index="${i}">应用到 ${k}</button>`).join("")}
          <button data-tl="remove" data-index="${i}">删除</button></div>`;
        entry.querySelector("b").textContent = label;
        el.querySelector(".tl-saved").append(entry);
      });
      el.querySelector("form").onsubmit = e=>{
        e.preventDefault();
        const label = el.querySelector("input").value.trim();
        if (!label) return notify("请输入方案名称");
        const next = [{label,value:{...choices[active]}},...saved];
        if(write(next)) { library(); notify("已保存到本机"); }
      };
    }
    function show(which) {
      drawer = which;
      get(".tl-drawer").hidden = !drawer;
      for (const cmd of ["audit","library"]) get('[data-tl="'+cmd+'"]').setAttribute("aria-expanded",String(drawer===cmd));
      get(".tl-head h2").textContent = drawer==="audit" ? "视觉验收" : "我的方案";
      get(".tl-content").replaceChildren();
      if (drawer==="library") library();
      layout();
      audit();
    }
    function update(id) {
      if (stylePair) {
        const other = id==="A" ? "B" : "A";
        choices[other]={...choices[id],style:choices[other].style};
        drawControls(other); send(other);
      }
      drawControls(id); syncPairButton(); send(id);
      if (drawer==="library" && active===id) {
        const input = get(".tl-form input");
        if (input.value === input.defaultValue) input.defaultValue=schemeName(id);
      }
    }
    function exportFile(kind) {
      const p = current(active);
      const css = ":root {\n  color-scheme: "+p.mode+";\n"+
        Object.entries(p.vars).map(([k,v])=>"  "+k+": "+v+";").join("\n")+
        "\n}\n@media (prefers-reduced-motion: reduce) { :root { --feedback-limit: 0ms; } }\n";
      const json = { version:1, label:get(".tl-form input").value.trim(), scene, ...p };
      download(kind==="css"?css:JSON.stringify(json,null,2), "orbit-"+p.theme+"-"+p.style+"."+kind,
        kind==="css"?"text/css;charset=utf-8":"application/json");
    }
    lab.addEventListener("input", e=>{
      const field = e.target, key = field.dataset.key;
      if (!key) return;
      if (!["theme","expression","layout"].includes(key)) followScene = false;
      const id = field.closest("[data-slot]").dataset.slot;
      choices[id][key] = field.type==="range" ? Number(field.value) : field.value;
      if (key==="emphasis") {
        const { area, saturation } = emphases[field.value];
        Object.assign(choices[id],{area,saturation});
      }
      update(id);
    });
    let businessPair, beforeLaunch, beforeCommerce;
    function switchScene(next) {
      // Compare launch variants on a shared palette without overwriting a
      // user's two configurations when they return to the other scenes.
      if (scene==="launch") {
        if (beforeLaunch) {
          Object.assign(choices,beforeLaunch.choices);
          Object.assign(presets,beforeLaunch.presets);
          followScene = beforeLaunch.followScene;
        } else {
          for (const id of ["A","B"]) {
            delete choices[id].layout;
            choices[id].expression="";
          }
        }
      }
      if (scene==="commerce" && beforeCommerce) {
        Object.assign(choices,beforeCommerce.choices);
        Object.assign(presets,beforeCommerce.presets);
        followScene=beforeCommerce.followScene;
      } else if (scene==="commerce" && stylePair) {
        // Direct entry has no earlier comparison to restore.
        choices.B.theme=presets.B.theme=secondary;
      }
      stylePair=next==="commerce";
      if (next==="components") {
        businessPair={ A:choices.A.theme, B:choices.B.theme };
        presets.A.theme=choices.A.theme="ink";
        presets.B.theme=choices.B.theme="glass";
      } else if (scene==="components" && businessPair) {
        for (const id of ["A","B"]) presets[id].theme=choices[id].theme=businessPair[id];
      }
      if (stylePair) {
        beforeCommerce={choices:{...choices},presets:{...presets},followScene};
        presets.A={theme:"commerce"};
        presets.B={theme:"commerce"};
        followScene=true;
      }
      if (next==="launch") {
        beforeLaunch={choices:{...choices},presets:{...presets},followScene};
        presets.A={theme:launchTheme};
        presets.B={theme:launchTheme};
        followScene=true;
      }
      scene=next;
      useStrategies();
      if (stylePair) presets.B.style="industrial";
      for (const id of ["A","B"]) {
        if (scene==="launch" || stylePair) choices[id]={...presets[id]};
        else if (followScene) choices[id]={...presets[id],theme:choices[id].theme,expression:choices[id].expression};
        drawControls(id);
      }
      loadFrames(); layout(); audit();
      if(drawer==="library") library();
    }
    get("#tl-scene").onchange = e => switchScene(e.target.value);
    lab.addEventListener("click",e=>{
      const button = e.target.closest("[data-tl]");
      if (!button) return;
      const cmd = button.dataset.tl;
      const id = button.closest("[data-slot]")?.dataset.slot;
      if (cmd==="exit") lab.close();
      if (scene==="commerce" && cmd==="by-style") {
        stylePair=!stylePair;
        scrollPosition=null;
        if (stylePair) update(visible().length===1 ? active : "A");
        layout();
        notify(stylePair ? "配色与撞色设置已同步，两侧风格可单独切换" : "两侧可单独调整配色");
      }
      if (stylePair && cmd==="styles") {
        [choices.A.style,choices.B.style]=stylePairs[button.dataset.set];
        update("A");
        if (drawer==="library") library();
      }
      if (scene==="launch" && (cmd==="by-expression" || cmd==="by-layout")) {
        const {A,B} = choices;
        choices.B = {...A};
        if (cmd==="by-expression") {
          choices.B.expression = B.expression!==A.expression ? B.expression : A.expression==="brand" ? "productivity" : "brand";
        } else {
          choices.B.layout = B.layout!==A.layout ? B.layout : A.layout==="A" ? "B" : "A";
        }
        update("B");
        if (single || get(".tl-panes").clientWidth<1030) { single=false; active="B"; }
        layout();
        if (drawer==="library") library();
      }
      if (cmd==="mono" && scenePair(scene)) {
        const [a,b]=comparingMono() ? scenePair(scene) : ["ink","glass"];
        choices.A.theme=a; choices.B.theme=b;
        update("A"); update("B");
        notify("A "+themes[a].name+" · B "+themes[b].name);
      }
      if (cmd==="jump") {
        for (const key of visible()) post(key,{orbitLab:"jump", group:button.dataset.group});
      }
      if (["A","B","pair","expand"].includes(cmd)) {
        single = cmd==="expand" ? !single : cmd!=="pair";
        if (id || cmd!=="pair") active = id || cmd;
        layout(); if (drawer==="library") library(); audit();
      }
      if (cmd==="still") setStill(!still);
      if (cmd==="dismiss") show("");
      if (cmd==="audit" || cmd==="library") show(drawer===cmd?"":cmd);
      if (cmd==="reload") { loadFrames(); notify("两边已恢复初始演示数据"); }
      if (cmd==="save" || cmd.startsWith("edit-")) { active=id||cmd.slice(-1); show("library"); }
      if (cmd==="css" || cmd==="json") exportFile(cmd);
      if (cmd==="remove") {
        const i = Number(button.dataset.index);
        if (button.dataset.confirm) { if (write(saved.filter((_,j)=>j!==i))) library(); }
        else { button.dataset.confirm="yes";button.textContent="确认删除"; }
      }
      if (cmd.startsWith("use-")) {
        followScene=false;active=cmd.slice(-1);
        const {layout: savedLayout, ...value} = saved[button.dataset.index].value;
        if (scene==="launch") value.layout=savedLayout || choices[active].layout;
        choices[active]=value;
        update(active);layout();library();notify("已应用到方案 "+active);
      }
      if (cmd==="clone") {
        const dest = id==="A"?"B":"A";
        choices[dest]={...choices[id]};update(dest);notify("已复制 "+id+" 的配置到 "+dest);
      }
      if (cmd==="reset") {
        choices[id]={...presets[id]};
        if(["A","B"].every(k=>JSON.stringify(choices[k])===JSON.stringify(presets[k]))) followScene=true;
        update(id);
      }
      if (cmd==="recommend") {
        followScene=true;
        const { style,emphasis }=recommendation(scene);
        for (const key of ["A","B"]) {
          const cfg=choices[key];
          choices[key]={...cfg,...config(cfg.theme,style.key,emphasis.key,cfg.expression)};
          update(key);
        }
        notify(style.name+" · "+emphasis.name+"　"+emphasis.reason);
      }
    });
    lab.addEventListener("cancel",e=>{ if(drawer) {e.preventDefault();show("");} });
    lab.addEventListener("close",()=>{
      clearTimeout(debounce);clearTimeout(auditTimer);observer.disconnect();
      window.removeEventListener("message",receive);lab.remove();
      if (params.get("tool")==="lab") {
        const url=new URL(location.href);
        for (const key of ["tool","scene","style","compareStyle","emphasis","expression","pair","compare"]) url.searchParams.delete(key);
        try {history.replaceState(history.state,"",url);} catch {}
      }
    },{once:true});
    drawControls("A");drawControls("B");loadFrames();layout();
  }
  return {open, sceneName: key => cases[key]?.[0] || cases.orbit[0]};
})();

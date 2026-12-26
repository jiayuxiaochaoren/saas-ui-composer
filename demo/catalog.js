// Reference views compose the same data and actions as the live templates.
function orbitKitCell(item) {
  return `<article tabindex="-1" class="kit-cell" id="${item.id}" aria-labelledby="${item.id}-heading"><h3 id="${item.id}-heading">${icon(item.icon,18)}${esc(item.title)}</h3><div class="kit-body">${item.render()}</div></article>`;
}
const orbitCatalog = (() => {
  const {widgets,payments,charts,feedback,validate,feedbackAction} = orbitCatalogPanels;
  const layoutSeeds = () =>
    new Map(
      [
        ...Object.values(scenarios).map((s) => s.brief),
        ...examples.map((e) => e[1]),
        ...Object.values(SaaSComposer.templates),
        SaaSComposer.resourcePresets.beds,
        ...Object.values(SaaSComposer.presets).filter(b => b.intent !== "analyze"),
      ].map((b) => [compose(b).layout, b]),
    );
  const { eventPanel, activity, opportunity } = orbitFeatured;
  function updateAppointments() {
    if (!$("#catalog")) return;
    $("#live-event").innerHTML = eventPanel();
    $("#live-timeline").innerHTML = activity();
    $("#live-lists").innerHTML = widgets();
  }
  function updateDeal() {
    if (!$("#catalog")) return;
    $("#live-deal").innerHTML = opportunity();
    $("#live-lists").innerHTML = widgets();
  }
  function fieldsDemo() {
    return `<article class="lib-demo" id="list-pagination" tabindex="-1" aria-labelledby="lib-page-title">
      <div class="lib-between"><h3 id="lib-page-title">列表分页</h3><small id="lib-total" aria-live="polite"></small></div>
      <form id="lib-filter">
        <label class="find">${icon("Search", 16)}<input name="term" type="search" aria-label="查找客户或单号" placeholder="查找客户或单号" maxlength="48"></label>
        <select aria-label="筛选订阅套餐" name="plan"><option value="all">全部套餐</option>${options(plans.map((p) => p.name))}</select>
        <label class="lib-check"><input type="checkbox" name="fresh">仅新购</label>
        <button type="reset">重置</button>
        <button type="submit" class="primary">${icon("Download", 15)}导出结果</button>
      </form>
      <div id="lib-matches"></div></article>`;
  }
  function bindFields() {
    const form = $("#lib-filter");
    const area = $("#lib-matches");
    let result, pager;
    function show(page, size) {
      pager = orbitPagination({ total: result.length, page, size, sizes: [5, 10, 20], label: "回款记录" });
      area.innerHTML = result.length
        ? `<div class="lib-page-rows">${payments(result.slice(pager.start, pager.end))}</div>${pager.html}`
        : `<div class="lib-empty">${icon("Search", 22)}没有匹配的回款记录<button type="reset" form="lib-filter">清空筛选</button></div>`;
    }
    area.onclick = (event) => {
      const button = event.target.closest("button[data-page-to]");
      if (!button) return;
      const step = button.dataset.pageStep;
      show(Number(button.dataset.pageTo), pager.size);
      const repeat = step && area.querySelector(`[data-page-step="${step}"]:enabled`);
      (repeat || area.querySelector('[aria-current="page"]'))?.focus();
    };
    area.onchange = (event) => {
      if (!event.target.matches("select[data-page-size]")) return;
      const first = pager.start;
      const size = Number(event.target.value);
      show(Math.floor(first / size) + 1, size);
      // Retain the previous first receipt inside the scrollable example.
      const rows = area.querySelector(".lib-page-rows");
      rows.scrollTop = rows.children[first - pager.start].offsetTop;
      area.querySelector("select[data-page-size]").focus();
    };
    function filter() {
      const input = Object.fromEntries(new FormData(form));
      result = receipts.filter(
        (r) =>
          r.day > -30 &&
          matches(r, input.term) &&
          (input.plan === "all" || r.plan === Number(input.plan)) &&
          (!input.fresh || r.type === "新购"),
      );
      form.querySelector("[type=submit]").disabled = !result.length;
      $("#lib-total").textContent = `近 30 天回款 · ${result.length} 笔 · ${currency(sumAmounts(result))}`;
      show(1, pager?.size || 5);
    }
    form.oninput = filter;
    form.onreset = (event) => {
      event.preventDefault();
      form.elements.term.value = "";
      form.elements.plan.value = "all";
      form.elements.fresh.checked = false;
      filter();
      form.elements.term.focus();
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      if (!result.length) return;
      const csv = [
        "回款单号,客户,套餐,类型,入账日期,实收金额",
        ...result.map((r) =>
          [r.id, clients[r.client], plans[r.plan].name, r.type, r.date, r.amount].join(","),
        ),
      ].join("\r\n");
      download("\ufeff" + csv, "回款筛选结果.csv", "text/csv;charset=utf-8");
    };
    filter();
  }
  const kits = {
    tactile: orbitTactileKit,
    precision: orbitPrecisionKit,
    choice: orbitChoiceKit,
    flow: orbitFlowKit,
    operations: orbitOperationsKit,
    resources: orbitResourcesKit,
    prism: orbitPrismKit,
    weft: orbitWeftKit,
  };
  const searchable = {
    ...Object.fromEntries(orbitCatalogPanels.items.map(item => [
      item.id === "chart-panels" ? "charts" : item.id, {items:[item]}
    ])),
    ...kits, business: orbitBusiness, featured: orbitFeatured, cards: orbitCardLibrary, loading: orbitLoading,
    fields: { items: [{
      id: "list-pagination", title: "列表分页", icon: "Rows3",
      keywords: "分页器 翻页 页码 每页条数 页容量 上一页 下一页 表格 记录 pagination pager",
    }] },
  };
  const cleanupKits = [];
  const groups = {
    featured: "业务卡片",
    cards: "展示卡片",
    business: "业务控件",
    actions: "按钮与标签",
    tactile: "开关与滑块",
    precision:"精细输入", choice:"选择与排期", flow:"操作与反馈",
    operations: "物流调度",
    resources: "空间与资源",
    prism: "AI Agent",
    weft: "项目协作",
    loading: "加载与进度",
    motion: "场景动效",
    fields: "表单与筛选",
    batch: "批量处理",
    imports: "文件导入",
    charts: "数据图表",
    access: "登录与开关",
    widgets: "业务列表",
    feedback: "反馈状态",
    icons: "业务图标",
    templates: "业务模板",
    layouts: "布局选择",
  };
  // Index the actual interactions by their names and common search terms.
  const directory = {
    business: ["rows", "筛选工具栏、数据表格、详情和分析图表", "电商 组件库 搜索 单选 分段 商品 排名"],
    featured: ["cards", "回款、小型趋势图、日程、商机、回访时间线和热力图", "卡片 日历"],
    cards: ["cards", "分拨中心、回款下钻、客服值班、点阵时长和 AI 摘要", "展示 阴影 卡片 指标 队列"],
    actions: [
      "stamp",
      "主次按钮、拆分菜单、报价审批、徽标、收藏和客户标签",
      "危险 次要 禁用 图标 状态 头像 撤销 chip badge tag buttons",
    ],
    motion: [
      "chart-line",
      "订阅分析、空间控制与资金计划",
      "动效 动画 办公空间 灯光 温控 旋钮 滑块 拖动 房间 设备控制 空调 订阅分析 个人财务 预算 资金计划 试算 回款构成",
    ],
    tactile: ["sliders-horizontal", "开关、勾选、滑块与按钮动效", "切换 复选框 长按 按压 手势 slider switch checkbox toggle button"],
    precision: ["sliders-horizontal", "数量、范围、单位、金额与快捷键输入", "精度 控件"],
    choice: ["calendar-dots", "日期、周期、时段、层级与多项选择", "日程 选择器"],
    flow: ["list-checks", "排序、确认、撤销、版本与通知", "交互 反馈"],
    operations: ["truck", "双向线路卡与地图、分时货量与运力、时限与异常联动", "运输线路 仓网 站点 车队 派车 运单 处置"],
    resources: ["buildings", "楼层容量、病区定位、床位分布、周转与跨区转移", "资源查找 床位管理 医疗 病房 资源卡片 酒店 会议室 工位"],
    prism: ["cube", "选择执行步骤，核对工具回执、交付物和发送范围", "棱镜 Prism 智能体 AI Agent 工作台 耗时 复核 查证 重试"],
    weft: ["kanban", "推进任务，核对排期与工时，预览改期影响", "织序 Weft 项目协作 甘特 看板 负载 任务依赖"],
    loading: [
      "clock-countdown",
      "骨架屏、加载指示器、分片续传、阶段进度与重试",
      "等待 动效 转圈 进度条 重置 暂停 skeleton spinner loading progress",
    ],
    fields: ["funnel", "搜索、下拉选择、筛选和业务状态", "异常 导出 表单 select"],
    batch: [
      "list-checks",
      "全选、半选、排序、列显隐、批量复核和撤销",
      "复选框 表格 多选 table checkbox",
    ],
    imports: [
      "file-text",
      "拖放上传 CSV、步骤条、字段映射和异常校验",
      "文件 批量导入 导出模板 拖拽 步进器 upload stepper",
    ],
    charts: [
      "chart-bar",
      "趋势、占比、分布、对比与明细",
      "柱状图 折线图 环形图 直方图 目标进度 瀑布图",
    ],
    access: ["lock-key", "登录、密码显隐、通知偏好和开关", "保存重试 只读 switch"],
    widgets: ["rows", "客户与回款明细、商机、日程", "列表 看板"],
    feedback: ["warning-circle", "空结果、失败重试、字段校验和只读权限", "反馈 error empty"],
    icons: ["shapes", "Phosphor 图标、线性与双色、下载 SVG", "图标库"],
    templates: [
      "buildings",
      Scene.templates.map((key) => Scene.profiles[key][0]).join("、"),
      "模板 操作记录 角色权限 物流 调度 派车 车队 仓网 站点 运输线路 双向卡片 线路地图 运单 异常 经营分析 全屋 住宅 照明 用电分析 自动化 设备 栖光 清和医疗 住院管理 床位管理 周转时间轴 药房管理 收费结算 经营分析 预约登记 就诊档案 分诊叫号 医生排班" +
        (Scene.online ? "" : " 弦光 客户档案 线索管理 联系人 销售管道 商机 跟进日程 合同管理 回款管理 销售分析 远帆 出海工作台 瑞士现代 经营分析 项目运营 数据探索 棱镜 Prism 智能体 运行记录 工具调用 复核 织序 Weft 看板 甘特图 资源负载 任务依赖 任务清单 " +
          [...Object.values(Scene.agentViews), ...Object.values(Scene.projectViews)].join(" ")),
    ],
    layouts: ["layout", "按业务任务切换布局和编排简报", "布局 自定义"],
  };
  function searchComponents() {
    dialog(
      "查找组件",
      `<div class="lib-find-body">
      <label class="find">${icon("Search", 17)}<input type="search" autofocus placeholder="搜索骨架屏、标签、步骤条…" aria-label="搜索组件" maxlength="48" autocomplete="off"></label>
      <div class="lib-found" aria-label="匹配的组件"></div>
      </div>`,
      "lib-finder",
    );
    const box = sheet.querySelector(".lib-find-body"),
      input = box.querySelector("input"),
      found = box.querySelector(".lib-found");
    function match() {
      const terms = input.value.trim().toLowerCase().split(/\s+/);
      const results = Object.entries(groups).filter(([key, label]) =>
        terms.every((t) =>
          [key, label, ...directory[key].slice(1)].join(" ").toLowerCase().includes(t),
        ),
      );
      const matches = input.value.trim() ? Object.entries(searchable).flatMap(([key, kit]) =>
        kit.items.filter(item => terms.every(t=>[groups[key],item.title,item.keywords,item.id].join(" ").toLowerCase().includes(t)))
         .map(item => `<button type="button" data-lib-found="${key}" data-found-item="${item.id}">${icon(item.icon,19)}<span><b>${esc(item.title)}</b><small>${groups[key]}</small></span>${icon("ArrowRight",15)}</button>`)
      ).join("") : "";
      found.innerHTML =
        results
          .map(([key, label]) => {
            const [glyph, hint] = directory[key];
            return `<button type="button" data-lib-found="${key}">${Scene.icon(glyph, 19, "duotone")}<span><b>${label}</b><small>${hint}</small></span>${icon("ArrowRight", 15)}</button>`;
          })
          .join("") + matches || '<p role="status">未找到组件，试试「加载」或「按钮」。</p>';
      const exact = [...found.querySelectorAll("[data-found-item]")].find(
        b => b.querySelector("b").textContent.toLowerCase() === input.value.trim().toLowerCase()
      );
      if (exact) found.prepend(exact);
      found.scrollTop = 0;
    }
    input.oninput = match;
    found.onclick = (e) => {
      const b = e.target.closest("[data-lib-found]");
      if (!b) return;
      sheet.close();
      const target = $('[data-lib-tab="' + b.dataset.libFound + '"]');
      target.focus({ preventScroll: true });
      target.click();
      if(b.dataset.foundItem) focusItem(b.dataset.libFound,b.dataset.foundItem);
      if (b.dataset.libFound === "motion") {
        const scene = /家居|灯光|温控|房间|设备|空调|空间|旋钮/.test(input.value)
          ? "space"
          : /资金|财务|预算|试算/.test(input.value)
            ? "cash"
            : /订阅|回款/.test(input.value)
              ? "revenue"
              : null;
        if (scene) $(`[data-ml-scene="${scene}"]`).click();
      }
    };
    box.onkeydown = (e) => {
      if (e.isComposing) return;
      if (e.key === "Enter" && e.target === input) {
        e.preventDefault();
        found.querySelector("button")?.click();
      } else if (["ArrowDown", "ArrowUp"].includes(e.key)) {
        e.preventDefault();
        const list = [input, ...found.querySelectorAll("button")];
        list[
          (list.indexOf(e.target) + (e.key === "ArrowUp" ? -1 : 1) + list.length) % list.length
        ].focus();
      }
    };
    match();
  }
  function focusItem(group,id) {
    if (!searchable[group]?.items.some(item=>item.id===id)) return;
    const target=document.getElementById(id);
    target.scrollIntoView({block:"start"});
    target.focus({preventScroll:true});
    syncMenu();
  }
  const compare = window !== parent && new URLSearchParams(location.search).get("kitCompare") === "1";
  const comparisonGroups = ["precision","tactile","choice"];
  function kitSection(key){
    let items=kits[key].items;
    if (compare && key==="tactile") items=[...items.slice(-4),...items.slice(0,-4)];
    return `<section class="lib-group" id="jump-${key}"><h2>${groups[key]}<span class="kit-count">${items.length} 项</span></h2><div class="kit-grid">${items.map(orbitKitCell).join("")}</div></section>`;
  }
  const standalone = {
    crm: {
      modules: { overview: "销售工作台", customers: "客户档案", pipeline: "销售管道", tasks: "跟进日程", reports: "销售分析" },
      links: [["leads", "线索管理", "user-plus"], ["contracts", "合同管理", "signature"]],
      shots: () => crmShots,
      brief: SaaSComposer.workflowPresets.crm,
    },
    finance: {
      modules: { overview: "财务总览", accounts: "资金账户", reconcile: "银行对账", budget: "预算管理", assets: "资产台账" },
      links: [["approvals", "费用审批", "receipt"], ["inventory", "资产盘点", "list-checks"]],
      shots: () => financeShots,
      brief: SaaSComposer.workflowPresets.finance,
    },
    dispatch: {
      modules: {
        overview: "调度总览", dispatch: "派车工作台", orders: "运单管理", tracking: "在途追踪",
        exceptions: "异常中心", depots: "仓网管理", routes: "双向卡片", "route-map": "线路地图", reports: "经营分析",
      },
      links: [["activity", "操作记录", "clock"], ["fleet", "车辆管理", "truck"]],
      shots: () => dispatchShots,
      brief: dispatchBrief,
    },
    home: {
      modules: { overview: "全屋总览", devices: "设备管理", rules: "自动化", energy: "用电分析" },
      links: [["log", "操作记录", "clock"], ["rules", "定时计划", "timer"]],
      shots: () => homeShots,
      brief: homeBrief,
    },
    medical: {
      modules: {
        ...(!Scene.online && {hospital: "全院概览", beds: "床位管理", admissions: "住院管理", pharmacy: "药房管理", billing: "收费结算", reports: "经营分析"}),
        overview: "门诊总览", appointments: "预约登记", queue: "分诊叫号", schedule: "医生排班",
      },
      links: [["activity", "操作记录", "clock"], ["patients", "就诊档案", "identification-card"]],
      shots: () => medicalShots,
      brief: medicalBrief,
    },
  };
  const demoModules = (key) => standalone[key]?.modules || Scene.modules(key);
  const demoShot = (key, id) =>
    standalone[key] && !Scene.online
      ? standalone[key].shots()[id || Object.keys(standalone[key].modules)[0]]
      : scenePreviews[key + (id ? "#" + id : "")];
  function workspaceLinks(key, name, url) {
    const actions = standalone[key]?.links || [
      ["log", "操作记录", "clock"],
      ["access", "角色与权限", "identification-card"],
    ];
    return `<div class="domain-links" role="group" aria-label="${name}工作区">${actions.map(([id, label, glyph]) =>
      `<a href="${url}#${id}" ${Scene.online ? 'target="_blank" rel="noopener"' : ""} aria-label="${name} · ${label}">${Scene.icon(glyph,16)}${label}${icon("ArrowUpRight",14)}</a>`
    ).join("")}</div>`;
  }
  function templateCards() {
    const launchLinks = views => Object.entries(views)
      .map(([id, name]) => `<a href="${Scene.url("launch", id)}"><b>${id}</b>${name}${icon("ArrowUpRight", 14)}</a>`)
      .join("");
    const workflowRow = (key, brief, summary, views) => {
      const [name, glyph] = Scene.profiles[key];
      return `<div>${Scene.icon(glyph, 22, "duotone")}<b>${name}</b><small>${summary}</small></div>
        ${Object.entries(views).map(([id, label]) =>
          `<a href="${Scene.url(key, "", "view=" + id)}"><b>${id}</b>${label}${icon("ArrowUpRight", 14)}</a>`).join("")}
        <a href="${Scene.url("orbit")}?tool=planner&amp;scene=${brief}">调整业务编排${icon("ArrowUpRight",14)}</a>`;
    };
    const compare = Scene.online ? "" : `<div class="launch-views" role="group" aria-label="业务模板方案对比">
      ${workflowRow("project", "collaboration", "织序 · 三种项目视图", Scene.projectViews)}
      ${workflowRow("agent", "agent", "棱镜 · 三种执行视图", Scene.agentViews)}
      <div>${Scene.icon("sailboat", 22, "duotone")}<b>出海工作台</b><small>同一组数据 · 四种布局</small></div>
      ${launchLinks({ A: "瑞士现代", B: "经营分析", C: "项目运营", D: "数据探索" })}
      <div>${Scene.icon("swatches", 22, "duotone")}<b>A 版视觉</b><small>同一布局与浅色色板</small></div>
      ${launchLinks({ A1: "现代精致", A2: "轻盈通透", A3: "高级金融", A4: "现代数据" })}
      <div>${Scene.icon("chart-line-up", 22, "duotone")}<b>商业设计</b><small>图表与品牌表达</small></div>
      ${launchLinks({ A5: "专业生产力", A6: "精品品牌" })}
      <a href="${Scene.url("orbit")}?tool=lab&amp;scene=launch">主题实验室${icon("ArrowUpRight",14)}</a>
      <a href="${Scene.url("orbit")}?tool=charts&amp;item=chart-quality">图表对照${icon("ArrowUpRight",14)}</a>
    </div>`;
    const keys = Scene.templates.filter(key => !["launch", "agent", "project"].includes(key)).sort((a, b) => Number(!!standalone[b]) - Number(!!standalone[a]));
    return `${compare}<div class="domain-grid">${keys
      .map((key) => {
        const [name, glyph, , , summary] = Scene.profiles[key];
        const url = Scene.url(key);
        return `<article><a href="${url}" ${Scene.online ? 'target="_blank" rel="noopener"' : ""}>
        <img src="${demoShot(key)}" alt="${name}首屏">
        <span>${Scene.icon(glyph, 21, "duotone")}<b>${name}</b>${icon("ArrowUpRight", 17)}</span>
        <small>${Scene.online ? (Scene.interactive(key) ? "可交互 · " : "截图 · ") : ""}${summary}</small></a>
        <div class="module-options" role="group" aria-label="${name}模块预览">
          ${Object.entries(demoModules(key))
            .map(
              ([id, label], idx) =>
                `<button data-demo-module="${key}#${id}" aria-pressed="${idx === 0}">${label}</button>`,
            )
            .join("")}
        </div>
        ${Scene.interactive(key) ? workspaceLinks(key, name, url) : ""}
        <button class="plain" data-layout-choice="${key}">${icon("SlidersHorizontal", 15)}调整业务编排</button>
      </article>`;
      })
      .join("")}</div>`;
  }
  function signals() {
    return `<section class="lib-panel lib-signals">
      <div class="lib-between"><h3>业务状态</h3><label>仅看异常<input role="switch" type="checkbox" id="lib-switch"></label></div>
      ${[
        ["danger", "CircleAlert", "告警", "合同审批超时"],
        ["warning", "Clock3", "警告", "订阅即将到期"],
        ["success", "CircleCheck", "成功", "款项已入账"],
        ["info", "Lightbulb", "提示", "有一条新的日程邀请"],
      ]
        .map(
          ([
            id,
            ic,
            tag,
            description,
          ]) => `<div class="lib-signal" data-status="${id}" style="--signal:var(--${id});--on-signal:var(--on-${id});--readable:var(--${id}-ink)">
        <div>${icon(ic, 18)}<b>${tag}</b><small>${OrbitThemes.themes[orbitLook.current].tokens[id]}</small></div>
        <span>${description}</span></div>`,
        )
        .join("")}
      <button class="plain link" data-lib="tokens">导出主题与功能色 ${icon("Download", 15)}</button>
    </section>`;
  }
  let bottomTab, disposeLoading;
  function alignIndex() {
    const bar = $("#catalog .lib-index"),
      active = bar?.querySelector(":focus-visible") || bar?.querySelector("[aria-current]");
    if (!active) return;
    const rect = active.getBoundingClientRect(),
      bounds = bar.getBoundingClientRect();
    if (rect.left < bounds.left + 10 || rect.right > bounds.right - 10)
      bar.scrollLeft += rect.left - bounds.left - (bar.clientWidth - rect.width) / 2;
    fadeIndex();
  }
  function fadeIndex() {
    const bar = $("#catalog .lib-index");
    if (!bar) return;
    bar.toggleAttribute("data-before", bar.scrollLeft > 2);
    bar.toggleAttribute("data-after", bar.scrollWidth - bar.scrollLeft - bar.clientWidth > 2);
  }
  const barResize = new ResizeObserver(alignIndex);
  function bindKits(keys) {
    for (const key of keys) {
      const cleanup = kits[key].bind(document.getElementById("jump-"+key));
      if (typeof cleanup==="function") cleanupKits.push(cleanup);
    }
  }
  function render() {
    bottomTab = null;
    if (compare) {
      $("#main").innerHTML = `<div id="content"><div id="catalog" class="kit-compare">
        <h1 class="sr-only">组件参考</h1>${comparisonGroups.map(kitSection).join("")}</div></div>`;
      bindKits(comparisonGroups);
      return;
    }
    const seeds = layoutSeeds();
    const names = Object.entries(groups);
    const section = (k, content) =>
      `<section class="lib-group" id="jump-${k}"><h2>${groups[k]}</h2>${content}</section>`;
    $("#main").innerHTML = `<div class="page-head"><h1>组件参考</h1><div class="actions"><button class="plain lib-templates" data-template-jump>${groups.templates}${icon("ArrowRight",14)}</button>${orbitLook.quick()}</div></div>
    <div id="content"><div id="catalog">
    <div class="lib-directory" role="navigation" aria-label="组件目录">
      <button class="lib-find plain" data-lib-find title="查找组件 ⌘ K" aria-label="查找组件" aria-haspopup="dialog">${icon("Search", 17)}<span>查找组件</span></button>
      <div class="lib-index">${names.map(([k, name]) => `<button data-lib-tab="${k}">${name}</button>`).join("")}</div>
      <button data-lib="tokens" class="plain lib-token" title="导出主题 CSS" aria-label="导出主题 CSS">${icon("Download", 16)}<span>导出主题 CSS</span></button>
    </div>
    ${orbitFeatured.render()}
    ${section("cards", orbitCardLibrary.render())}
    ${section("business", orbitBusiness.render())}
    ${section("actions", orbitActions.render())}
    ${Object.keys(kits).map(kitSection).join("")}
    ${section("loading", orbitLoading.render())}
    ${section("motion", orbitMotionLab.render())}
    ${section("fields", `<div class="lib-forms">${fieldsDemo()}${signals()}</div>`)}
    ${section("batch", orbitBatch.render())}
    ${section("imports", orbitImport.render())}
    ${section("charts", `<div id="lib-charts">${charts()}</div>${orbitCharts.render()}`)}
    ${section("access", orbitAccess.render())}
    ${section("widgets", `<div id="live-lists">${widgets()}</div>`)}
    ${section("feedback", feedback())}
    ${section("icons", iconGallery())}
    ${section("templates", templateCards())}
    ${section(
      "layouts",
      `<div class="lib-recipes">${Object.entries(SaaSComposer.layouts)
        .filter(([k]) => !Object.hasOwn(SaaSComposer.templates, k))
        .map(
          ([id, [name]]) =>
            `<button data-layout-choice="${id}"><span><b>${name}</b><small>${esc(seeds.get(id).entity)}</small></span>${icon("ArrowUpRight", 15)}</button>`,
        )
        .join("")}</div>`,
    )}
    </div></div>`;
    $("[data-template-jump]").onclick = () => $('[data-lib-tab="templates"]').click();
    bindFields();
    const index = $("#catalog .lib-index");
    index.onscroll = fadeIndex;
    // A mouse press must keep the tab still until pointerup. Only keyboard
    // focus needs the active tab to be revealed before its command fires.
    index.addEventListener("focusin", e => {
      if (e.target.matches(":focus-visible")) alignIndex();
    });
    // WebKit can reveal a text caret at y=0 even when its input has a scroll margin.
    const directory = index.closest(".lib-directory");
    $("#catalog").addEventListener("focusin", ({ target }) => {
      if (!target.matches("input:focus-visible") || target.closest("[popover]")) return;
      requestAnimationFrame(() => {
        if (document.activeElement !== target) return;
        const box = target.getBoundingClientRect();
        if (box.top < directory.getBoundingClientRect().bottom && box.bottom > 0)
          target.scrollIntoView({ block: "nearest" });
      });
    });
    barResize.observe(index);
    disposeLoading = orbitLoading.bind();
    orbitCardLibrary.bind($("#jump-cards"));
    cleanupKits.push(orbitBusiness.bind($("#jump-business")));
    orbitActions.bind();
    bindKits(Object.keys(kits));
    orbitMotionLab.bind();
    orbitBatch.bind();
    orbitImport.bind();
    orbitCharts.bind();
    orbitChartIntro.number("receipt-amount", $(".live-income strong"));
    orbitChartIntro("receipt-spark", $(".live-income"), "trace", ":scope > svg");
    orbitAccess.bind();
    $("#lib-receipt").oninput = validate;
    validate();
    syncMenu();
  }
  function syncMenu() {
    if (compare || !state.catalog || !$("#catalog")) return;
    // Multiple headings can share the final scroll position on large displays.
    const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
    if (!atEnd) bottomTab = null;
    const active =
      (atEnd && (bottomTab || "layouts")) ||
      Object.keys(groups)
        .filter((k) => $("#jump-" + k).getBoundingClientRect().top < 100)
        .pop() ||
      "featured";
    if ($("#catalog [data-lib-tab][aria-current]")?.dataset.libTab === active) return;
    document.querySelectorAll("[data-lib-tab]").forEach((b) => {
      if (b.dataset.libTab === active) b.setAttribute("aria-current", "location");
      else b.removeAttribute("aria-current");
    });
    alignIndex();
  }
  window.addEventListener("scroll", syncMenu, { passive: true });
  document.addEventListener("click", catalogClick);
  function catalogClick(e) {
    const b = e.target.closest("#catalog button");
    if (!b) return;
    const d = b.dataset;
    if ("libFind" in d) return searchComponents();
    if (d.demoModule) {
      const [key, id] = d.demoModule.split("#");
      const article = b.closest("article");
      for (const btn of article.querySelectorAll("[data-demo-module]"))
        btn.setAttribute("aria-pressed", String(btn === b));
      const link = article.querySelector(":scope > a");
      const label = demoModules(key)[id];
      link.href = Scene.url(key, id);
      link.querySelector("img").src = demoShot(key,id);
      link.querySelector("img").alt = label + "界面";
      link.querySelector("b").textContent = Scene.profiles[key][0] + " · " + label;
      return;
    }
    if (d.libTab) {
      bottomTab = d.libTab;
      if (d.libTab === "featured") window.scrollTo(0, 0);
      else $("#jump-" + d.libTab).scrollIntoView({ block: "start" });
      syncMenu();
      return;
    }
    if (d.libJump) {
      const chosenEvent = Number(d.libJump);
      orbitFeatured.choose(chosenEvent);
      updateAppointments();
      if (window.innerWidth < 980) $("#live-event").scrollIntoView({ block: "center" });
      $(`[data-lib-jump="${chosenEvent}"]`)?.focus({ preventScroll: true });
    }
    if (b.hasAttribute("data-lib-form")) planner(layoutSeeds().get("form"));
    if (d.layoutChoice) planner(standalone[d.layoutChoice]?.brief || layoutSeeds().get(d.layoutChoice));
    if (d.libLead) {
      openLead(Number(d.libLead));
    }
    if (d.libTicket) {
      const i = Number(d.libTicket);
      Object.assign(renewUI, { query: "", within: "all" });
      Object.assign(state, { renewTab: renewals[i].note ? "done" : "todo", selected: i });
      go("renewal");
      openTicket(i);
    }
    if (d.libVisit) {
      go("schedule");
      orbitSchedule.open(Number(d.libVisit));
    }
    if (d.libDays) {
      $("#lib-charts").innerHTML = charts(Number(d.libDays));
      orbitCharts.intro();
      document.querySelector(`[data-lib-days="${d.libDays}"]`).focus({ preventScroll: true });
    }
    if (d.range) {
      state.days = Number(d.range);
      drill(d.libPlan ? { plan: d.libPlan } : { day: Number(d.libDate) });
    }
    switch (d.lib) {
      case "clear": case "retry": case "fill":
        feedbackAction(d.lib);
        break;
      case "income":
        state.days = 30;
        drill({});
        break;
    }
  }
  function dispose() {
    orbitChartIntro.dispose();
    for(const cleanup of cleanupKits.splice(0))cleanup();
    barResize.disconnect();
    disposeLoading?.();
    disposeLoading = undefined;
  }
  return {
    render,
    updateDeal,
    updateAppointments,
    dispose,
    searchComponents,focusItem,
    comparisonGroups: comparisonGroups.map(key => [key, groups[key]]),
    hasGroup: (key) => Object.hasOwn(groups, key),
  };
})();

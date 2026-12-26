// Shared template picker for Orbit and its linked workspaces.
const Scene = (() => {
  const online = document.documentElement.hasAttribute("data-pages");
  const current = document.documentElement.dataset.template || "orbit";
  const root =
    current === "orbit" && !document.querySelector("meta[name=orbit-bundle]")
      ? "saas-ui-composer/assets/"
      : "";
  const profiles = {
    production: ["生产监控", "factory", "#EFE8DB", "#161616", "产线与设备 · 异常定位和处置"],
    commerce: ["电商仪表盘", "shopping-bag", "#C1E704", "#0F0F0F", "店铺经营 · 渠道、商品和订单"],
    hiring: ["招聘台", "users-three", "#244A3B", "#EFF1ED", "在招岗位 · 候选人和面试排期"],
    studio: online
      ? ["视频解说", "film-slate", "#d83c19", "#ffffff", "AICS Studio · 制作、剪辑与审核"]
      : ["视频解说", "film-slate", "#2053dd", "#ffffff", "项目列表 · 时间轴和背景音乐库"],
    dispatch: ["物流调度", "truck", "#254776", "#ffffff", "运输调度 · 运单、车辆、异常处置与经营分析"],
    home: ["智能家居", "lightbulb", "#d8f69a", "#101111", "全屋控制 · 房间、定时场景与用电"],
    medical: ["医疗管理", "pulse", "#155F55", "#ffffff", online ? "门诊管理 · 预约登记、分诊叫号与医生排班" : "门诊、住院与床位周转 · 药房、结算和经营分析"],
    ...(!online && {
      finance: ["财务与资产", "wallet", "#432239", "#fffdfa", "衡序财务 · 资金、预算、往来与固定资产"],
      crm: ["CRM 客户管理", "identification-card", "#5042A0", "#FFFFFF", "弦光 CRM · 从线索跟进、商机推进到签约回款"],
      launch: ["出海工作台", "sailboat", "#173149", "#FCF8F2", "远帆 · 站点运营、项目推进与增长机会"],
      agent: ["AI Agent 工作台", "cube", "#5046CE", "#FFFFFF", "棱镜 Prism · 任务会话、执行步骤与工具调用复核"],
      project: ["项目协作", "kanban", "#176854", "#FFFFFF", "织序 Weft · 看板、甘特图、资源负载与任务依赖"],
    }),
    orbit: ["订阅工作台", "planet", "#5b54db", "#ffffff", "回款与续费 · 组件参考和自定义编排"],
  };
  // The rail and catalog share the same set. The switcher also offers Studio and Orbit.
  const templates = Object.keys(profiles).filter((key) => key !== "orbit" && key !== "studio");
  const agentViews = online ? {} : { A: "棱镜工坊", B: "耗时光谱", C: "回执星环" };
  const projectViews = online ? {} : { A: "交织流向", B: "工时山脊", C: "任务织谱" };
  function escape(value) {
    return String(value).replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  }
  function icon(name, size = 18, weight = "regular") {
    const content = OrbitPhosphor[name]?.[weight];
    if (!content) console.error("Missing Phosphor symbol", name, weight);
    return `<svg class="ph" aria-hidden="true" width="${Number(size)}" height="${Number(size)}" viewBox="0 0 256 256" fill="currentColor" stroke="none">${content || ""}</svg>`;
  }
  function mark(key) {
    const [, name, bg, fg] = profiles[key];
    return `<span class="scene-mark" style="--logo-bg:${bg};--logo-ink:${fg}">${icon(name, 22, "duotone")}</span>`;
  }
  function switcher() {
    return `<button type="button" data-scene-menu aria-label="切换业务模板，当前为${profiles[current][0]}" aria-haspopup="dialog" title="切换业务模板">${mark(current)}${profiles[current][0]}${icon("caret-down", 14, "bold")}</button>`;
  }
  const interactive = (key) => !online || key === "orbit" || key === "dispatch";
  function url(key, module = "", params = "") {
    if (online && key === "orbit") return location.protocol === "file:" ? "index.html" : "./";
    if (!interactive(key)) {
      const shot = scenePreviews[key + (module ? "#" + module : "")];
      if (!shot) throw Error("Missing screenshot: " + key + "/" + module);
      return shot;
    }
    if (key === "launch") return root + "launch.html?view=" + (module || "A");
    if (key === "project" && !params) params = "view=A";
    if (key === "dispatch" && module === "route-map") module = "routes?view=map";
    return root + key + ".html" + (params ? "?" + params : "") + (module ? "#" + module : "");
  }
  function modules(key) {
    const base = SaaSComposer.moduleNames[key];
    if (!online) return base;
    if (key === "production") return { overview: "值班总览", ...base };
    if (key === "studio") return { overview: "制作总览", ...base, tasks: "任务中心" };
    return base;
  }
  function openMenu() {
    const menu = document.createElement("dialog");
    menu.id = "scene-picker";
    const workspaces = {
      production: "苏州工厂 · 生产管理",
      commerce: "SONO 音频 · 电商运营",
      hiring: "青禾科技 · 招聘管理",
      studio: online ? "映像工作室 · 视频解说" : "映潮工作室 · 视频解说",
      dispatch: "行川物流 · 运输调度",
      home: "栖光 · 智能家居",
      medical: "清和医疗 · 医院运营",
      finance: "衡序财务 · 企业账本",
      crm: "弦光 CRM · 客户管理",
      launch: "远帆 · 出海工作台",
      agent: "棱镜 Prism · AI Agent 工作台",
      project: "织序 Weft · 项目协作",
      orbit: "Orbit · 订阅工作台",
    };
    const heading = current === "orbit" ? "业务模板" : "切换工作区";
    menu.setAttribute("aria-label", heading);
    if (
      ["production", "commerce"].includes(current) ||
      document.documentElement.dataset.mode === "dark"
    )
      menu.dataset.dark = "";
    menu.innerHTML = `<div class="pick-head">${heading}<button type="button" title="关闭" aria-label="关闭">${icon("x", 18)}</button></div>
      ${Object.entries(profiles)
        .map(
          ([k, [name, , , , desc]]) =>
            `<a href="${url(k)}" ${online && k !== current ? 'target="_blank" rel="noopener"' : ""} ${k === current ? 'aria-current="page"' : ""}>${mark(k)}<span><b>${current === "orbit" ? name : workspaces[k]}</b><small>${online ? (interactive(k) ? "可交互 · " : "截图 · ") : ""}${desc}</small></span>${icon(k === current ? "check" : "arrow-right", 18)}</a>`,
        )
        .join("")}
      <div class="pick-foot">${online ? "订阅工作台和物流调度可直接操作，其他模板打开预览图。" : "各模板均使用模拟数据。请在切换工作区前完成当前操作。"}</div>`;
    document.body.append(menu);
    menu.addEventListener("close", () => menu.remove(), { once: true });
    menu.addEventListener("click", (event) => {
      const r = menu.getBoundingClientRect();
      const outside =
        event.clientX < r.left ||
        event.clientX > r.right ||
        event.clientY < r.top ||
        event.clientY > r.bottom;
      if (event.target.closest("button,a[aria-current]") || (event.target === menu && outside)) {
        event.preventDefault();
        menu.close();
      }
    });
    menu.showModal();
  }
  document.addEventListener("click", (e) => {
    const link = e.target.closest("[data-template-link]");
    if (link && Object.hasOwn(profiles, link.dataset.templateLink)) {
      const href = url(link.dataset.templateLink);
      if (online) window.open(href, "_blank", "noopener");
      else location.href = href;
    } else if (e.target.closest("[data-scene-menu]")) openMenu();
  });
  return {
    online,
    interactive,
    modules,
    switcher,
    openMenu,
    icon,
    escape,
    url,
    profiles,
    templates,
    agentViews,
    projectViews,
    avatar: (index) => scenePortrait(index),
  };
})();

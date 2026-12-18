// One picker shared by the four standalone workspaces and Orbit.
const Scene = (() => {
  const current = document.documentElement.dataset.template || "orbit";
  const root =
    current === "orbit" && !document.querySelector("meta[name=orbit-bundle]")
      ? "saas-ui-composer/assets/"
      : "";
  const profiles = {
    production: ["生产监控", "factory", "#C1E704", "#042529", "产线与设备 · 异常定位和处置"],
    commerce: ["电商仪表盘", "shopping-bag", "#C1E704", "#0F0F0F", "店铺经营 · 渠道、商品和订单"],
    hiring: ["招聘台", "users-three", "#184120", "#C2FBAD", "在招岗位 · 候选人和面试排期"],
    studio: ["视频解说", "film-slate", "#2053dd", "#ffffff", "项目列表 · 时间轴和背景音乐库"],
    orbit: ["订阅工作台", "planet", "#5b54db", "#ffffff", "回款与续费 · 组件参考和自定义编排"],
  };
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
  function url(key) {
    return root + key + ".html";
  }
  function openMenu() {
    const menu = document.createElement("dialog");
    menu.id = "scene-picker";
    const workspaces = {
      production: "苏州工厂 · 生产管理",
      commerce: "SONO 音频 · 电商运营",
      hiring: "青禾科技 · 招聘管理",
      studio: "映潮工作室 · 视频解说",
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
            `<a href="${url(k)}" ${k === current ? 'aria-current="page"' : ""}>${mark(k)}<span><b>${current === "orbit" ? name : workspaces[k]}</b><small>${desc}</small></span>${icon(k === current ? "check" : "arrow-right", 18)}</a>`,
        )
        .join("")}
      <div class="pick-foot">使用本地演示数据，切换页面将重置本页操作。</div>`;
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
    if (link && Object.hasOwn(profiles, link.dataset.templateLink))
      location.href = url(link.dataset.templateLink);
    else if (e.target.closest("[data-scene-menu]")) openMenu();
  });
  return {
    switcher,
    openMenu,
    icon,
    escape,
    url,
    profiles,
    avatar: (index) => scenePortrait(index),
  };
})();

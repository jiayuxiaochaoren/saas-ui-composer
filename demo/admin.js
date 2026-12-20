// Shared in-product navigation for the offline workspaces. The domain owns all business state.
const Admin = (() => {
  const { icon, escape: esc } = Scene;
  const html = document.documentElement;
  const scene = document.querySelector("#scene");
  const key = html.dataset.template;
  const [org, product, user, job, scope, ability, hint] = {
    production: [
      "苏州工厂",
      "生产管理",
      "陈越",
      "产线值班长",
      "精密装配车间",
      "确认报警、登记处理与现场复核",
      "设备编号或名称",
    ],
    commerce: [
      "SONO 音频",
      "电商运营",
      "周岚",
      "店铺运营",
      "SONO 音频店铺",
      "更新订单履约状态",
      "订单号或买家",
    ],
    studio: [
      "映潮工作室",
      "视频解说",
      "陈舒",
      "视频编辑",
      "解说工作组",
      "编辑字幕、配置背景音乐和保存演示草稿",
      "项目名称或版本",
    ],
    hiring: [
      "青禾科技",
      "招聘管理",
      "林悦",
      "招聘专员",
      "招聘团队",
      "维护候选人信息、推进招聘阶段",
      "姓名或岗位",
    ],
  }[key];
  const params = new URLSearchParams(location.search);
  const readOnly = params.get("access") === "read";
  const mobile = matchMedia("(max-width:999px)");
  const tablet = matchMedia("(max-width:1279px)");
  const log = [];
  const shared = [
    { id: "log", label: "操作记录", icon: "clock", group: "工作区" },
    { id: "access", label: "角色与权限", icon: "identification-card", group: "工作区" },
  ];
  const auxiliary = (id) => shared.some((p) => p.id === id);
  let work,
    context,
    activity,
    lastDomain,
    serial = 0,
    previousY = 0;
  const panels = new Map();
  const positions = new Map();
  let restoring = false;
  let config, current, collapsed, sidebar, phone, drawer, modal;
  let choices = [];
  const buttons = new Map();
  const $ = (s) => document.querySelector(s);
  function record(label, detail, kind = "change") {
    log.unshift({
      id: "S-" + String(++serial).padStart(4, "0"),
      label,
      detail,
      kind,
      actor: user,
      role: readOnly ? "只读成员" : job,
      page: current || lastDomain,
      origin: "session",
      at: Date.now(),
    });
    if (log.length > 100) log.pop();
  }
  function counts(next) {
    for (const [id, count] of Object.entries(next || {})) {
      const button = buttons.get(id);
      if (!button) continue;
      const el = button.querySelector(".ad-count");
      el.hidden = count == null;
      el.textContent = count == null ? "" : count;
    }
  }
  function refresh() {
    activity?.refresh();
  }
  function renderWork(id) {
    if (!panels.has(id)) {
      const panel = document.createElement("section");
      panel.dataset.workspacePage = id;
      panel.className = "aw-body";
      const body = document.createElement("div");
      panel.append(body);
      work.append(panel);
      panels.set(id, panel);
      if (id === "log") activity = AdminActivity.mount(body, context, log);
      else AdminRoles.render(body, context);
    }
    for (const [target, panel] of panels) panel.hidden = target !== id;
    if (id === "log") refresh();
  }
  function sync(id, next) {
    if (!config) return;
    counts(next);
    if (!buttons.has(id) || id === current) return;
    if (current && !restoring && location.hash.slice(1) !== id) {
      try {
        history.pushState(null, "", "#" + id);
      } catch {
        location.hash = id;
      }
    }
    const personal = auxiliary(id);
    if (auxiliary(current)) positions.set(current, window.scrollY);
    if (personal && !auxiliary(current)) {
      previousY = window.scrollY;
      config.onSuspend?.();
    }
    current = id;
    scene.hidden = personal;
    work.hidden = !personal;
    if (!personal) lastDomain = id;
    const title = buttons.get(id).getAttribute("aria-label");
    document.title = title + " · " + org + " · Orbit";
    for (const [k, b] of buttons) {
      if (k === id) b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
    }
    phone.querySelector("b").textContent = title;
    // Reading the audit page never recursively creates new audit rows.
    if (id !== "log") record("查看" + title, org + " · " + product, "view");
    if (personal) {
      work.querySelector("h1").textContent = title;
      work.dataset.module = id;
      renderWork(id);
    }
  }
  function enter(id) {
    if (!buttons.has(id)) return;
    if (drawer.open) drawer.close();
    if (modal.open) modal.close();
    const resume = auxiliary(current) && id === lastDomain;
    if (current !== id) {
      if (!auxiliary(id) && !resume && (current || id !== config.active)) {
        scene.hidden = false;
        work.hidden = true;
        config.onNavigate(id);
      }
      sync(id);
    }
    window.scrollTo({ top: resume ? previousY : (positions.get(id) ?? 0), behavior: "instant" });
    (auxiliary(id) ? work : scene).focus({ preventScroll: true });
  }
  function resize() {
    const small = mobile.matches;
    const narrow = !small && (collapsed ?? (key === "studio" || tablet.matches));
    html.toggleAttribute("data-admin-compact", narrow);
    if (small && sidebar.parentElement !== drawer) drawer.append(sidebar);
    if (!small && sidebar.parentElement !== document.body) {
      drawer.close();
      document.body.insertBefore(sidebar, scene);
    }
    const toggle = sidebar.querySelector("[data-admin-toggle]");
    const text = small ? "关闭导航" : narrow ? "展开侧栏" : "收起侧栏";
    toggle.title = text;
    toggle.setAttribute("aria-label", text);
    toggle.setAttribute("aria-expanded", String(!narrow));
    toggle.innerHTML = icon(small ? "x" : "sidebar", 19);
  }
  function pageButton(p) {
    return `<button type="button" data-admin-page="${esc(p.id)}" ${auxiliary(p.id) ? "data-admin-" + p.id : ""} title="${esc(p.label)}" aria-label="${esc(p.label)}">
      ${icon(p.icon, 19, "duotone")}<span>${esc(p.label)}</span><small class="ad-count" hidden></small></button>`;
  }
  function mount(options) {
    config = options;
    const logo = `<svg class="ad-logo" viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="M31 12.7A14 14 0 0 0 4 18c0 1.4.2 2.7.6 4C11.5 22 25.5 16.5 31 12.7ZM6.3 25.8A14 14 0 0 0 32 18c0-.8-.1-1.7-.2-2.4C23 21.4 15.7 24.3 6.3 25.8Z" fill="currentColor"/><path d="M5 17.4C-9 28.4 22.4 20.2 32.3 12.1Q37 8 29 9.2" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="20" cy="11" r="2.3" fill="var(--ad-side)"/></svg>`;
    const section = (title) => `<div class="ad-label">${esc(title)}</div>`;
    const search = `<button data-admin-search aria-label="全局搜索" title="全局搜索 ⌘ K">${icon("magnifying-glass", 18)}<span>搜索</span><kbd>⌘ K</kbd></button>`;
    const toggle = `<button data-admin-toggle aria-label="打开导航">${icon("list", 21)}</button>`;
    sidebar = document.createElement("aside");
    sidebar.id = "admin-side";
    sidebar.setAttribute("aria-label", product);
    sidebar.innerHTML = `<div class="ad-brand">${logo}<strong>Orbit</strong>${toggle}</div>
      <button data-scene-menu title="切换工作区" aria-label="切换工作区，当前为${org}" aria-haspopup="dialog">
        <i class="ad-workspace">${icon(key === "production" ? "factory" : key === "hiring" ? "leaf" : key === "studio" ? "film-slate" : "wave-sine", 20, "duotone")}</i>
        <span>${org}<small>${product}</small></span>${icon("caret-down", 15)}</button>
      ${search}
      <nav aria-label="业务模块">${options.pages.map((p, i) => (i === 0 || (p.group && p.group !== options.pages[i - 1].group) ? section(p.group || product) : "") + pageButton(p)).join("")}
      ${section("工作区")}
      ${shared.map(pageButton).join("")}
      </nav>
      <div class="ad-user"><small><i></i>演示数据</small>
        <button data-admin-user aria-label="个人设置" title="个人设置">
          <i>${user[0]}</i><span>${user}<small>${readOnly ? "只读成员" : job}</small></span>${icon("caret-up-down", 15)}</button></div>`;
    phone = document.createElement("div");
    phone.id = "admin-mobile";
    phone.innerHTML = `${toggle}${logo}<span>${org}</span>${icon("caret-right", 13)}<b></b>${search}`;
    drawer = document.createElement("dialog");
    drawer.id = "admin-drawer";
    drawer.setAttribute("aria-label", "模块导航");
    modal = document.createElement("dialog");
    modal.id = "admin-modal";
    modal.setAttribute("aria-labelledby", "ad-title");
    work = document.createElement("main");
    work.id = "admin-work";
    work.hidden = true;
    work.tabIndex = -1;
    context = {
      key,
      org,
      product,
      user,
      job,
      scope,
      ability,
      readOnly,
      params,
      pages: options.pages,
      icon,
      esc,
      go: enter,
      refresh,
    };
    work.innerHTML = `<header class="aw-head"><div><h1></h1>
      <p>${icon("buildings", 16)} ${org}<span>/</span>${scope}</p></div>
      <div class="aw-account"><i class="aw-avatar">${user[0]}</i>
      <span>${user}<small>${readOnly ? "只读成员" : job}</small></span></div></header>`;
    scene.before(phone, sidebar, drawer, modal);
    scene.after(work);
    scene.setAttribute("tabindex", "-1");
    scene.setAttribute("data-workspace", "");
    for (const b of sidebar.querySelectorAll("[data-admin-page]"))
      buttons.set(b.dataset.adminPage, b);
    resize();
    mobile.addEventListener("change", resize);
    tablet.addEventListener("change", resize);
    lastDomain = options.active;
    counts(Object.fromEntries(options.pages.map((p) => [p.id, p.count])));
    const route = () => {
      const id = location.hash.slice(1);
      const next = buttons.has(id) ? id : options.active;
      if (next === current) return;
      for (const open of document.querySelectorAll("dialog[open]")) open.close();
      restoring = true;
      try {
        enter(next);
      } finally {
        restoring = false;
      }
    };
    window.addEventListener("hashchange", route);
    route();
    for (const dialog of [drawer, modal])
      dialog.addEventListener("click", (e) => {
        if (e.target !== dialog) return;
        const r = dialog.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
          dialog.close();
      });
    document.addEventListener("click", handle);
    document.addEventListener("keydown", keys);
  }
  function show(title, content) {
    if (drawer.open) drawer.close();
    AdminDialog.show(modal, title, content);
  }
  const searchPages = orbitListPages("#admin-matches", "搜索结果", find, [8, 16, 32]);
  function find() {
    const input = $("#admin-query");
    const q = input.value.trim().toLowerCase();
    const pages = [...config.pages, ...shared]
      .filter((p) => p.label.toLowerCase().includes(q))
      .map((p) => ({ ...p, detail: p.group || product, run: () => enter(p.id) }));
    const batch = searchPages.read([...pages, ...(config.search?.(q) || [])], q);
    choices = batch.items;
    $("#admin-pagebar").innerHTML = batch.html;
    $("#admin-results").scrollTop = 0;
    $("#admin-results").innerHTML =
      choices
        .map(
          (
            item,
            i,
          ) => `${i === 0 && pages.length > batch.start ? "<small>模块</small>" : (i === 0 || i + batch.start === pages.length) ? "<small>业务记录</small>" : ""}
      <button data-admin-result="${i}">${icon(item.icon || "file-text", 19, "duotone")}
      <span>${esc(item.label)}<small>${esc(item.detail || "")}</small></span>${icon("arrow-right", 16)}</button>`,
        )
        .join("") || '<p role="status">未找到结果，请换个关键词。</p>';
  }
  function search() {
    searchPages.reset();
    show(
      "全局搜索",
      `<div class="ad-input">${icon("magnifying-glass", 19)}<input type="search" id="admin-query" aria-label="搜索模块和业务记录" placeholder="搜索模块、${hint}" maxlength="70" autocomplete="off"></div><div id="admin-matches"><div id="admin-results"></div><div id="admin-pagebar"></div></div>`,
    );
    $("#admin-query").oninput = find;
    find();
    $("#admin-query").focus();
  }
  function keys(e) {
    if (e.isComposing) return;
    if (
      (e.metaKey || e.ctrlKey) &&
      e.key.toLowerCase() === "k" &&
      !document.querySelector("dialog[open]")
    ) {
      e.preventDefault();
      search();
      return;
    }
    if (!modal.open || !$("#admin-query") || e.target.closest(".orbit-pager")) return;
    const index = Number(e.target.dataset.adminResult ?? -1);
    if (e.key === "Enter" && index < 0 && e.target.id === "admin-query") {
      e.preventDefault();
      modal.querySelector("[data-admin-result]")?.click();
    } else if (["ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      const next = index + (e.key === "ArrowUp" ? -1 : 1);
      (modal.querySelector('[data-admin-result="' + next + '"]') || $("#admin-query")).focus();
    }
  }
  function handle(e) {
    const b = e.target.closest("button");
    if (!b || !b.closest("#admin-side,#admin-modal,#admin-mobile")) return;
    const d = b.dataset;
    if ("adminToggle" in d) {
      if (mobile.matches) {
        if (drawer.open) drawer.close();
        else drawer.showModal();
      } else {
        collapsed = !html.hasAttribute("data-admin-compact");
        resize();
      }
    } else if ("adminPage" in d) enter(d.adminPage);
    else if ("adminSearch" in d) search();
    else if ("adminResult" in d) {
      const item = choices[+d.adminResult];
      modal.close();
      if (!item.id && auxiliary(current)) {
        scene.hidden = false;
        work.hidden = true;
        item.run();
        if (auxiliary(current)) sync(lastDomain);
      } else item.run();
    } else if ("adminClose" in d) modal.close();
    else if ("adminUser" in d) {
      if (drawer.open) drawer.close();
      AdminDialog.settings(modal, context);
    } else if ("sceneMenu" in d && drawer.open) drawer.close();
  }
  return { mount, sync, record };
})();

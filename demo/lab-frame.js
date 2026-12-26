// Share visual settings and scroll position only. All component state stays in this frame.
(() => {
  if (parent === window || new URLSearchParams(location.search).get("labFrame") !== "1") return;
  const root = document.documentElement;
  const target = location.protocol === "file:" ? "*" : location.origin;
  const send = (type) => parent.postMessage({ orbitLab: type }, target);
  // The frame owns its template. Restore the original inline values when
  // returning to it, including when file:// isolates the two documents.
  const previous = new Map();
  const languageToken = /^--(?:expr-(?:numeric|title|weight|tracking|divider|stroke|radius|row|figure|muted-figure)|chart-(?:stroke|dot|bar|radius|grid-opacity|area-opacity|dash|curve))$/;
  function applyExpression(key, vars) {
    if (!key || !/^[a-z]+$/.test(key)) {
      for (const [name, [value, priority]] of previous) root.style.setProperty(name,value,priority);
      previous.clear();
      delete root.dataset.labExpression;
      return;
    }
    root.dataset.labExpression = key;
    for (const [name, value] of Object.entries(vars)) {
      if (!languageToken.test(name) || typeof value !== "string") continue;
      const valid = name === "--expr-numeric" ? /^[a-z ,\-]{1,80}$/i
        : name === "--chart-curve" ? /^(linear|monotone)$/
        : name === "--chart-dash" ? /^\d+ \d+$/ : /^-?\d+(?:\.\d+)?(?:px|em|%)?$/;
      if (!valid.test(value)) continue;
      if (!previous.has(name)) previous.set(name,[root.style.getPropertyValue(name),root.style.getPropertyPriority(name)]);
      root.style.setProperty(name,value,"important");
    }
  }
  const safeValue = /^(?:#[\da-f]{6}|none|[.#\da-f ,%]+(?:px|ms|%)|(?:inset )?(?:[\d.]+(?:px)? ){3,4}#[\da-f]{6,8}(?:, (?:inset )?(?:[\d.]+(?:px)? ){3,4}#[\da-f]{6,8})?)$/i;
  const paired = new URLSearchParams(location.search).get("kitCompare")==="1";
  const syncScroll = paired || ["finance", "crm"].includes(root.dataset.template);
  const page = () => location.hash.split("?")[0];
  let first = true, linkedY = -1;
  const scrollRange = () => Math.max(0, document.documentElement.scrollHeight-innerHeight);
  if (syncScroll) window.addEventListener("scroll", () => {
    const linked = Math.abs(scrollY-linkedY) < 1;
    linkedY = -1;
    if (!linked && scrollRange()) parent.postMessage({ orbitLab:"scroll", progress:scrollY/scrollRange(), page:page() }, target);
  }, { passive:true });
  window.addEventListener("message", e => {
    if (e.source !== parent || (e.origin !== location.origin && !(location.protocol === "file:" && e.origin === "null"))) return;
    if (paired && e.data?.orbitLab === "jump") {
      const section = document.getElementById("jump-"+e.data.group);
      if (section?.matches(".kit-compare .lib-group")) {
        const top = section.getBoundingClientRect().top + scrollY;
        window.scrollTo({top:section === document.querySelector(".kit-compare .lib-group") ? 0 : top-14,behavior:"instant"});
      }
      return;
    }
    if (syncScroll && e.data?.orbitLab === "scroll" && e.data.page===page()) {
      const progress = e.data.progress;
      if (Number.isFinite(progress) && progress >= 0 && progress <= 1) {
        linkedY = Math.round(scrollRange()*progress);
        window.scrollTo({top:linkedY,behavior:"instant"});
      }
      return;
    }
    if (e.data?.orbitLab !== "apply") return;
    const { vars, style, emphasis, mode, still } = e.data;
    root.dataset.labFrame = "";
    root.dataset.style = style;
    root.dataset.emphasis = emphasis;
    root.dataset.mode = mode;
    root.dataset.palette = e.data.theme;
    root.style.colorScheme = mode;
    applyExpression(e.data.expression,vars);
    for (const [key, value] of Object.entries(vars)) {
      if (languageToken.test(key)) continue;
      if (/^--[a-z][a-z0-9-]*$/.test(key) && (safeValue.test(value) || (key === "--panel-border-opacity" && /^(0?\.\d+|1)$/.test(value)))) root.style.setProperty(key, value, "important");
    }
    // Native selects need a legible indicator on the new surface, even offline.
    const arrow = root.style.getPropertyValue("--muted").slice(1);
    if (/^[a-f\d]{6}$/i.test(arrow)) root.style.setProperty("--select-arrow",
      `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23${arrow}' stroke-width='1.6' stroke-linecap='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E")`, "important");
    if (first && root.dataset.template === "studio" && location.hash === "#timeline" && !document.querySelector(".vs-timeline"))
      document.querySelector(".vs-open")?.click();
    first = false;
    root.toggleAttribute("data-lab-still", !!still);
    if (still && !document.body.inert) {
      document.querySelector('[data-vs="play"][aria-label="暂停分镜"]')?.click();
      document.activeElement?.blur();
    }
    document.body.inert = !!still;
    if (still) {
      if (typeof orbitChartIntro !== "undefined") orbitChartIntro.dispose();
      document.getAnimations().forEach(a => a.cancel());
    }
    send("painted");
  });
  send("ready");
})();

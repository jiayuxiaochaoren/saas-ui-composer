// Structural evidence for one rendered workspace, separate from reuse counts.
"use strict";
const library = require("./library.js");
const cardIds = new Set(library.capabilities.filter(c => c.usage === "component" &&
  /^(?:card-|dc-|live-income$)/.test(c.id)).map(c => c.id));
const text = value => typeof value === "string" && value.trim().length > 0;
const reason = value => text(value) && value.trim().length >= 6;

// Use the resolved scene as evidence, and the actual region plan as the source
// of committed mounts. A recommended card is still optional.
function planReview(page) {
  const spec = page.review;
  const state = spec.state ?? page.states?.[0];
  const mounts = (Array.isArray(page.regions) ? page.regions : []).filter(r =>
    cardIds.has(r?.id) && r.status !== "project" && (!r.state || r.state === state));
  const suggested = Array.isArray(page.scene?.cards) && page.scene.cards.some(c => cardIds.has(c?.id));
  return {...spec, decision:spec.decision ?? page.scene?.action, metrics:suggested || spec.metrics,
    mounts, cards:spec.cards ?? mounts.map(r => r.id)};
}

// A standalone Playwright page.evaluate probe. Never serialize screen text or form values.
function inspectPage({ scope, main, action, parts = [] } = {}) {
  const root = scope ? document.querySelector(scope) : document.querySelector("main,[role=main]") || document.body;
  const visible = el => {
    if (!el || el.closest("[hidden],dialog:not([open])")) return false;
    if (el.checkVisibility && !el.checkVisibility({checkOpacity:true, checkVisibilityCSS:true})) return false;
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1 && getComputedStyle(el).visibility === "visible";
  };
  function find(container, selector) {
    if (!container || !selector) return [];
    const result = [];
    function scan(node) {
      if (node.matches?.(selector) && visible(node)) result.push(node);
      for (const el of node.querySelectorAll(selector)) if (visible(el)) result.push(el);
      if (node.shadowRoot) scan(node.shadowRoot);
      for (const el of node.querySelectorAll("*")) if (el.shadowRoot) scan(el.shadowRoot);
    }
    scan(container);
    return result;
  }
  const box = el => {
    if (!visible(el)) return null;
    const {width, height, top, left} = el.getBoundingClientRect();
    return {width:Math.round(width), height:Math.round(height), top:Math.round(top), left:Math.round(left)};
  };
  const area = el => {
    const r = el.getBoundingClientRect();
    return r.width * r.height;
  };
  const body = main ? find(root,main).sort((a,b) => area(b)-area(a))[0] : root;
  const parent = el => el.parentElement || el.getRootNode().host;
  const contains = (el,node) => {
    for (let cur = node; cur; cur = parent(cur)) if (cur === el) return true;
    return false;
  };
  const controls = 'button,a[href],input:not([type=hidden]),select,textarea,summary,[role=button],[role=tab],[role=option],[role=link],[role=switch]';
  const enabled = el => {
    for (let cur = el; cur; cur = parent(cur)) {
      if (cur.matches(':disabled,[aria-disabled=true],[inert],[aria-hidden=true]')) return false;
    }
    return getComputedStyle(el).pointerEvents !== "none";
  };
  const targets = [...new Set(find(root,action).flatMap(el => find(el,controls)))].filter(enabled);
  let inView = 0, hit = 0;
  for (const el of targets) {
    const r = el.getBoundingClientRect(), x = r.left+r.width/2, y = r.top+r.height/2;
    if (x < 0 || x >= innerWidth || y < 0 || y >= innerHeight) continue;
    inView++;
    let node = document.elementFromPoint(x,y);
    while (node?.shadowRoot) {
      const child = node.shadowRoot.elementFromPoint(x,y);
      if (!child || child === node) break;
      node = child;
    }
    if (contains(el,node)) hit++;
  }
  const panels = parts.map(selector => find(body,selector)[0]);
  const distinct = panels.every((node,i) => node && panels.every((other,j) =>
    i === j || (!contains(node,other) && !contains(other,node))));
  const tables = find(body,'table,[role=table],[role=grid]').filter(t =>
    find(t,'td,th,[role=cell],[role=gridcell],[role=columnheader]').length);
  const plots = find(body,"svg,canvas,[role=graphics-document]").filter(el => {
    const r = el.getBoundingClientRect();
    return r.width >= 90 && r.height >= 56;
  });
  const photos = find(body,'img,picture,[role=img],.photo').filter(el => {
    const r = el.getBoundingClientRect();
    return r.width >= 64 && r.height >= 64 &&
      (el.localName === "img" ? el.naturalWidth > 0 : getComputedStyle(el).backgroundImage !== "none");
  });
  // Flag likely hand-built metric bands. Numeric rows in a ledger are not cards.
  const metricBands = find(root,".metrics,.stats,.summary,.kpis,.metric-cards,[data-metrics]")
    .filter(el => !el.closest("table,[role=table],[data-orbit-item]") && !el.getRootNode().host &&
      [...el.children].filter(child => visible(child) && !child.querySelector("table,[data-orbit-item]") &&
        [...child.querySelectorAll("strong,b,[data-value]")].some(v => visible(v) && /\d/.test(v.innerText))).length >= 2);
  const cards = [];
  for (const host of find(root,"[data-orbit-item]")) {
    const id = host.dataset.orbitItem;
    if (!/^(?:card-|dc-|live-income$)/.test(id)) continue;
    const face = host.shadowRoot?.querySelector(".original-root .lib-group #" + CSS.escape(id));
    const values = find(face,"strong").filter(el => /[0-9０-９]/.test(el.innerText));
    // Measure the text range, not just the fixed-width or ellipsized element.
    const clipped = values.filter(value => {
      const range = document.createRange();
      range.selectNodeContents(value);
      const r = range.getBoundingClientRect(), frame = face.getBoundingClientRect();
      return r.left < frame.left-1 || r.right > frame.right+1 ||
        r.top < frame.top-1 || r.bottom > frame.bottom+1 ||
        (value.clientWidth && value.scrollWidth > value.clientWidth+1 &&
          getComputedStyle(value).overflowX === "hidden");
    }).length;
    const region = host.closest("[data-region]")?.dataset.region || host.closest("[data-widget]")?.dataset.widget || id;
    cards.push({id,region,box:box(face),values:values.length,clipped});
  }
  const largest = tables.sort((a,b) => area(b)-area(a))[0];
  const share = largest ? Math.min(1,area(largest)/area(body)) : 0;
  const tableFirst = share >= .55 && ![...plots,...photos].some(el => !contains(largest,el));
  const columns = largest ? largest.querySelectorAll('thead tr:first-child th,[role=columnheader]').length : 0;
  const content = !!body && (!!(body.innerText || "").trim() || !!find(body,
    "input,textarea,select,canvas,img,svg,video").length || !!find(body,"[data-orbit-item]")
      .some(el => el.shadowRoot?.querySelector(".lib-group")?.innerText.trim()));
  return {
    scope:scope || null, width:innerWidth, main:main || null, box:box(body), content,
    action:action || null, enabled:targets.length, inView, hit,
    parts, panels:panels.map(box), distinct, cards, metricBands:metricBands.length,
    tables:tables.length, tableShare:Math.round(share*100), tableFirst, columns,
    plots:plots.length, photos:photos.length,
  };
}

function validateReview(p) {
  const issues = [];
  if (!text(p.decision)) issues.push("缺少首要决策 decision");
  if (!text(p.main) || /^(?:body|main|html|\*|:root)$/i.test(p.main.trim()))
    issues.push("请指定本页主体区域 main");
  if (!text(p.action) && !reason(p.readOnlyReason)) issues.push("请定位主操作 action 或说明只读依据");
  if (p.parts != null && (!Array.isArray(p.parts) || !p.parts.every(text) || new Set(p.parts).size !== p.parts.length))
    issues.push("关联区域 parts 需提供不同的选择器");
  if (p.cards != null && (!Array.isArray(p.cards) || !p.cards.every(id => cardIds.has(id))))
    issues.push("统计卡需指定可挂载的卡片原件 ID");
  if (p.metrics && !p.cards?.length && !reason(p.metricReason))
    issues.push("有指标但未选统计卡，请说明内联展示或数据不足的依据");
  return issues;
}

function reviewPages(specs, rows) {
  const issues = [], pages = [];
  const plans = new Map(specs.map(p => [p.id,p]));
  if (plans.size !== specs.length) issues.push("重复的页面计划");
  if (!rows.length) issues.push("无页面结构采样");
  const seen = new Set();
  for (const {route, width, structure:s} of rows) {
    const p = plans.get(route), errors = [];
    if (specs.length && !p) errors.push("未登记的入口");
    if (p) errors.push(...validateReview(p));
    const key = JSON.stringify([route,width]);
    if (seen.has(key)) errors.push("重复的宽度记录，请分开测试不同版本和状态");
    seen.add(key);
    if (!s || !width || s.width !== width || !Array.isArray(s.cards) || !Array.isArray(s.panels) ||
        typeof s.tableFirst !== "boolean") errors.push("缺少该宽度的结构实测");
    else {
      if (!s.box?.width || !s.box.height || !s.content) errors.push("主体未呈现有效内容");
      if (p && (s.main !== p.main || s.action !== (p.action || null) || (p.scope && p.scope !== s.scope) ||
          JSON.stringify(p.parts || []) !== JSON.stringify(s.parts))) errors.push("实测选择器与计划不符");
      if (p?.parts?.length && (!s.distinct || s.panels.length !== p.parts.length || s.panels.some(v => !v)))
        errors.push("关联面板缺失或重复使用同一容器");
      if (p?.action) {
        if (!(s.enabled > 0)) errors.push("主操作未呈现或不可用");
        else if ((p.firstScreen || s.inView > 0) && !s.hit) errors.push("主操作未在视口内命中");
      }
      const actual = s.cards.filter(c => c?.box?.width > 0 && c.box.height > 0 && c.values > 0).map(c => c.id);
      if (p) for (const card of s.cards) if (card?.clipped)
        errors.push("统计卡读数越界或截断 · " + card.id + " / " + card.region);
      if (p && s.metricBands && !actual.length && !reason(p.metricReason))
        errors.push("检测到独立指标区但没有原件读数，核实是否应选统计卡或填写 metricReason");
      if (Array.isArray(p?.cards)) for (const id of p.cards) {
        const i = actual.indexOf(id);
        if (i < 0) errors.push("未测到统计卡原件及读数 · " + id);
        else actual.splice(i,1);
      }
      if (Array.isArray(p?.mounts)) for (const m of p.mounts) {
        if (!s.cards.some(c => c?.id === m.id && c.region === m.key && c.box?.width > 0 &&
            c.box.height > 0 && c.values > 0)) errors.push("指定位置缺少统计卡读数 · " + m.key);
      }
      if (s.tableFirst && ["advance","identify","inspect","trace","pick","group"].includes(p?.decision) &&
          !reason(p.sharedReason)) errors.push("业务决策退化为单表，请复核分组和主操作，保留表格需说明依据");
    }
    pages.push({id:route,width,decision:p?.decision,structure:s,issues:errors});
  }
  for (const p of specs) if (!pages.some(v => v.id === p.id)) issues.push(p.id + " · 未测到本页");
  const groups = new Map();
  for (const v of pages) {
    const p = plans.get(v.id);
    if (!p || !v.structure?.tableFirst || reason(p.sharedReason)) continue;
    if (!groups.has(v.width)) groups.set(v.width,[]);
    groups.get(v.width).push(v);
  }
  for (const group of groups.values()) {
    const decisions = new Set(group.map(v => v.decision));
    if (decisions.size < 2 || [...decisions].every(k => ["compare","reconcile"].includes(k))) continue;
    for (const v of group) if (!["compare","reconcile"].includes(v.decision))
      v.issues.push("不同决策共用单表主体 · " + group.map(v => v.id).join("、"));
  }
  for (const v of pages) {
    v.ok = !v.issues.length;
    issues.push(...v.issues.map(msg => v.id + " · " + v.width + "px · " + msg));
  }
  return {ok:!issues.length,issues,pages};
}

module.exports = {inspectPage,reviewPages,validateReview,planReview};

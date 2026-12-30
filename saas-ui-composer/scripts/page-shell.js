/* A single live navigation tree. The host owns routes, data and business actions. */
((global) => {
  "use strict";
  if (global.OrbitPage) return;
  const doc = global.document, instances = new WeakMap();
  let serial = 0;
  const css = `
.o-shell[data-o-shell]{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto 1fr;min-inline-size:0}
.o-shell[data-o-shell=sidebar]{grid-template-columns:var(--o-rail,224px) minmax(0,1fr);grid-template-rows:auto}
.o-shell[data-o-shell=collapsed]{grid-template-columns:52px minmax(0,1fr);grid-template-rows:auto}
.o-shell[data-o-shell=collapsed][data-o-compact=hidden]{grid-template-columns:minmax(0,1fr);grid-template-rows:auto 1fr}
.o-shell[data-o-shell=collapsed][data-o-compact=hidden]>[data-o-band]{position:static;flex-direction:row;height:auto;padding:4px;border:0}
.o-shell[data-o-shell=collapsed][data-o-compact=icons]{grid-template-columns:64px minmax(0,1fr)}
.o-shell[data-o-compact=icons]>[data-o-band]{padding:12px 6px;align-items:center}
.o-shell[data-o-compact=icons] [data-o-toggle]{align-self:center}
[data-o-compact=icons] [data-o-links] {width:100%;flex:none}
[data-o-compact=icons] [data-o-links] :not([data-o-mini], [data-o-mini] *, :has([data-o-mini])){display:none!important}
[data-o-compact=icons] [data-o-links] :has([data-o-mini]){display:contents!important}
[data-o-compact=icons] [data-o-mini]{box-sizing:border-box;display:flex!important;position:relative;justify-content:center;align-items:center;align-self:center;flex:none;width:46px;min-height:44px;margin:0;padding:0!important;gap:0!important;font-size:0!important;border-radius:var(--control-radius,8px)}
[data-o-compact=icons] [data-o-mini]:is([aria-current]:not([aria-current=false]),[aria-selected=true]){background:var(--tint,ButtonFace);box-shadow:none;border:0}
[data-o-compact=icons] [data-o-mini]:hover:not([aria-current=page]){background:var(--hover,ButtonFace)}
[data-o-compact=icons] [data-o-mini]:focus-visible{outline:2px solid currentColor;outline-offset:-2px}
[data-o-compact=icons] [data-o-mini]>:not([data-o-glyph],[data-o-count]){display:none!important}
[data-o-compact=icons] [data-o-mini]>[data-o-glyph]{font-size:20px;max-width:26px;max-height:26px;margin:0!important}
[data-o-compact=icons] [data-o-mini]>[data-o-count]{position:absolute;inset-block-start:0;inset-inline-end:0;padding-inline:3px;box-sizing:border-box;min-width:15px!important;line-height:15px!important;font-size:10px!important;background:var(--primary,CanvasText);color:var(--on-primary,Canvas);border-radius:8px;pointer-events:none}
[data-o-compact=icons] [data-o-count]:empty{display:none}
/* The host often aligns expanded labels with an ID selector. Keep the
   destination on the rail axis and its glyph centered independently. */
[data-o-compact=icons][data-o-center] [data-o-mini]{justify-content:center!important;align-items:center!important;align-self:center!important;margin-inline:auto!important}
[data-o-compact=icons][data-o-center] [data-o-mini]>[data-o-glyph]{align-self:center!important;flex:none!important}
[data-o-mini-tip]{position:fixed;z-index:1000;pointer-events:none;max-width:min(24rem,70vw);overflow-wrap:anywhere;padding:5px 9px;border-radius:6px;font-size:13px;background:var(--ink,CanvasText);color:var(--surface,Canvas)}
[data-o-shell]>[data-o-body]{min-width:0}
[data-o-shell]>[data-o-band],[data-o-shell]>[data-o-drawer]{box-sizing:border-box;background:var(--surface,Canvas);color:var(--ink,CanvasText);border:0;padding:var(--o-gap,16px)}
[data-o-shell]>[data-o-band]{display:flex;gap:var(--space,8px);align-items:center;min-width:0;border-block-end:1px solid var(--hair,ButtonBorder)}
[data-o-shell=local]>[data-o-band]{background:transparent;border:none;padding-block-end:0}
[data-o-shell]>[data-o-band][hidden]{display:none}
[data-o-shell]>[data-o-band]:has(>[data-o-toggle]:only-child){padding:6px}
[data-o-shell]:is([data-o-shell=sidebar],[data-o-shell=collapsed])>[data-o-band]{position:sticky;top:0;align-self:start;flex-direction:column;align-items:stretch;height:100dvh;overflow:auto;border-block-end:0;border-inline-end:1px solid var(--hair,ButtonBorder)}
[data-o-shell] :is([data-o-toggle],[data-o-close]){display:grid;place-items:center;align-self:flex-end;flex:none;width:40px;height:40px;padding:0;border:0;cursor:pointer;color:inherit;background:transparent;border-radius:var(--control-radius,8px)}
[data-o-shell] :is([data-o-toggle],[data-o-close]):hover{background:var(--hover,ButtonFace)}
[data-o-shell] [data-o-links],[data-o-shell] [data-o-links] :is(nav,.o-nav){display:flex;align-items:center;flex-wrap:wrap;gap:var(--space,8px);min-width:0;max-width:100%;height:auto}
[data-o-shell] [data-o-links]{position:static;flex:1;padding:0;border:0;max-height:none;overflow:visible;flex-direction:row;background:transparent}
[data-o-shell] [data-o-links][hidden]{display:none}
[data-o-shell] [data-o-links] :is(a,button),[data-o-shell] [data-o-links]>:is(a,button){white-space:normal;overflow-wrap:anywhere;min-width:0}
[data-o-shell] :is([data-o-drawer],[data-o-band][data-o-vertical]) :is([data-o-links],nav,.o-nav){flex-flow:column nowrap;align-items:stretch;flex:none}
[data-o-shell]>dialog[data-o-drawer]{position:fixed;inset:0 auto 0 0;inset-inline:0 auto;margin:0;block-size:100dvh;max-block-size:100dvh;inline-size:min(88vw,22rem);max-inline-size:100vw;overflow:auto;overscroll-behavior:contain}
[data-o-shell]>dialog[data-o-drawer][open]{display:flex;flex-direction:column;gap:var(--o-gap,16px)}
[data-o-shell]>dialog[data-o-drawer]:not([open]){display:none}
[data-o-shell]>dialog[data-o-drawer]::backdrop{background:rgb(0 0 0/.38)}
[data-o-shell]:not(:where([data-o-arrange=free])) [data-o-layout]:not([data-o-custom],[data-o-layout=host]){display:grid;grid-template-columns:minmax(0,1fr);align-items:start;gap:var(--o-gap,16px);min-width:0;container:orbit-layout / inline-size}
[data-o-shell][data-o-arrange=stack] [data-o-layout]:not([data-o-custom],[data-o-layout=host]){width:100%;max-width:var(--o-stack-limit,70rem);margin-inline:auto}
[data-o-shell]:not(:where([data-o-arrange=free])) [data-o-layout]:not([data-o-custom],[data-o-layout=host])>*{min-width:0;grid-column:1/-1}
@container orbit-layout (min-width: 44rem){
 [data-o-shell]:is([data-o-arrange=split],[data-o-arrange=master-detail]) [data-o-layout]:not([data-o-custom],[data-o-layout=host]):has(>[data-o-slot=primary]:not([hidden])):has(>[data-o-slot=secondary]:not([hidden]))>[data-o-slot=wide]{grid-column:1/3}
 [data-o-shell]:is([data-o-arrange=split],[data-o-arrange=master-detail]) [data-o-layout]:not([data-o-custom],[data-o-layout=host]):has(>[data-o-slot=secondary]:not([hidden]))>[data-o-slot=primary]{grid-column:1}
 [data-o-shell]:is([data-o-arrange=split],[data-o-arrange=master-detail]) [data-o-layout]:not([data-o-custom],[data-o-layout=host]):has(>[data-o-slot=primary]:not([hidden]))>[data-o-slot=secondary]{grid-column:2}
}
[data-o-shell]:is([data-o-arrange=split],[data-o-arrange=master-detail]) [data-o-layout]:not([data-o-custom],[data-o-layout=host]){grid-template-columns:minmax(0,var(--o-first));grid-auto-columns:minmax(0,var(--o-second))}
[data-o-shell] [data-o-layout][data-o-flow]:not([data-o-custom]){display:flex;flex-wrap:wrap}
[data-o-shell] [data-o-flow]>*{box-sizing:border-box;--o-basis:100%;flex:1 0 var(--o-basis)}
[data-o-shell] [data-o-flow]>:is([hidden],[data-o-folded]),[data-o-shell] [data-o-flow] [data-o-detail][hidden]{display:none!important}
`;
  const find = root => root?.matches?.(".o-shell") ? root : root?.querySelector?.(".o-shell");
  const width = el => Math.round(el?.getBoundingClientRect().width || 0);
  const current = (root = doc) => instances.get(find(root))?.page;
  const continuity = page => ["1.10.11","1.10.12"].includes(page?.intent?.productVersion);
  const context = (root=doc) => instances.get(find(root))?.context;
  // Only the activating link can supply an implicit source. The host owns
  // history and must pass explicit context for async routing or a refresh.
  const entrances = new WeakMap();
  doc?.addEventListener?.("click",e=>{
    if (!e.isTrusted || e.button || e.altKey || e.shiftKey || e.metaKey || e.ctrlKey) return;
    const link = e.target.closest?.("[data-o-to]"), shell = link?.closest(".o-shell");
    const state = instances.get(shell);
    if (!continuity(state?.page)) return;
    const row = link.closest("[data-o-selected-id],[data-o-item]");
    const sourceId = row?.dataset.oSelectedId || row?.dataset.oItem;
    if (!sourceId || row.dataset.oItem && row.dataset.oItem!==sourceId) return;
    const entry = {sourceId,sourceRoute:state.page.route,route:link.dataset.oTo,
      returnTo:global.location.hash,href:link.href};
    entrances.set(shell,entry);
    setTimeout(()=>{if(entrances.get(shell)===entry) entrances.delete(shell)},0);
  },true);
  function enter(shell,body,page,requested) {
    const entry=entrances.get(shell);
    entrances.delete(shell);
    if (!continuity(page)) return;
    const inherited=entry?.route===page.route && (!entry.href || entry.href===global.location.href) ? entry : null;
    const {sourceId,sourceRoute,returnTo,region,objectId}=requested ?? inherited ?? {};
    const objects=[...body.querySelectorAll("[data-o-object]")].filter(visible);
    const actual=objects.length===1 ? objects[0].dataset.oObject : undefined;
    if (sourceId==null && actual==null && objectId==null) return;
    const matches=page.reuse?.filter(r=>r.id==="ui-trace");
    return Object.freeze({route:page.route,objectId:objectId??actual,sourceId,sourceRoute,returnTo,
      region:region??(matches?.length===1?matches[0].key:undefined)});
  }
  const weights = (pair, fallback) => Array.isArray(pair) && pair.length === 2 &&
    pair.every(n => Number.isFinite(n) && n > 0) && Number.isFinite(pair[0]+pair[1]) ? pair : fallback;
  function net(el) {
    const s = getComputedStyle(el);
    return el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
  }
  // Use only explicit object links inside the designated pair. The original
  // controls and panels stay mounted, including their listeners and drafts.
  function master(state, left, right, restore, prior) {
    const all = (root, selector) => [root,...root.querySelectorAll(selector)]
      .filter(el=>el.matches(selector) && !el.closest("[data-o-custom]"));
    const buttons = all(left,"[data-o-select]");
    const panels = all(right,"[data-o-detail]");
    const byId = new Map(panels.map(el=>[el.dataset.oDetail,el]));
    const panel = btn => btn.dataset.oSelect && byId.get(btn.dataset.oSelect);
    const valid = buttons.filter(btn=>!btn.matches(':disabled,[aria-disabled="true"]') && panel(btn));
    if (!valid.length) return;
    const source = state.context?.region===state.page.primary ? state.context.sourceId : null;
    let active = valid.find(btn=>btn.dataset.oSelect===String(prior?.id??source??"")) ||
      valid.find(btn=>btn.getAttribute("aria-pressed")==="true") ||
      valid.find(btn=>!panel(btn).hidden) || valid[0];
    let opened = active.dataset.oSelect===prior?.id && prior.opened;
    for (const el of [left,right]) restore(el,"data-o-folded");
    for (const el of panels) restore(el,"hidden");
    for (const btn of buttons) restore(btn,"aria-pressed");
    function show(compact) {
      if (compact && !state.master?.compact && right.contains(doc.activeElement)) opened = true;
      right.toggleAttribute("data-o-folded",compact && !opened);
      for (const btn of buttons) btn.setAttribute("aria-pressed",String(btn===active));
      for (const el of panels) el.hidden = el !== panel(active);
      state.master = {compact,detail:!compact || opened};
      const back = compact && opened && all(right,"[data-o-back]").find(el=>
        !el.matches(':disabled,[aria-disabled="true"]') && el.getClientRects().length);
      left.toggleAttribute("data-o-folded",Boolean(back));
      return back;
    }
    function click(e) {
      const btn = e.target.closest("[data-o-select],[data-o-back]");
      if (!btn || btn.closest("[data-o-custom]") || e.defaultPrevented) return;
      if (valid.includes(btn)) {
        active = btn;
        opened = true;
        const back = show(state.master.compact);
        if (back) back.focus();
      } else if (right.contains(btn) && btn.hasAttribute("data-o-back")) {
        opened = false;
        show(state.master.compact);
        active.focus();
      }
    }
    state.body.addEventListener("click",click);
    state.selection = () => ({id:active.dataset.oSelect,opened});
    state.off = () => state.body.removeEventListener("click",click);
    return show;
  }
  function bind(state, ratio, prior) {
    const {body,page} = state, undo = [], pairs = [];
    function restore(el, key) {
      const value = el.getAttribute(key);
      undo.push(()=>value===null ? el.removeAttribute(key) : el.setAttribute(key,value));
    }
    const regions = new Map(page.regions.map(r=>[r.key,r]));
    const rows = page.rows?.length ? page.rows : [page];
    const layouts = [...body.querySelectorAll("[data-o-layout]")].filter(el=>!el.closest("[data-o-custom]"));
    for (const layout of layouts) {
      if(page.layout==="free"||layout.dataset.oLayout==="host")continue;
      const slots = new Map();
      for (const el of layout.children) {
        const key = el.dataset.oRegion?.trim();
        if (key && regions.has(key) && !el.hasAttribute("data-o-custom")) slots.set(key,slots.has(key)?null:el);
      }
      const unique = key => slots.get(key);
      if (!rows.some(row=>unique(row.primary) || unique(row.secondary))) continue;
      if (unique(page.primary)) state.layout = layout;
      restore(layout,"data-o-flow");
      layout.setAttribute("data-o-flow","");
      rows.forEach((row,i)=>{
        const left = unique(row.primary), right = unique(row.secondary);
        const paired = left && right && left!==right;
        for (const el of [left,right].filter(Boolean)) {
          restore(el,"data-o-slot");
          const {style} = el, order = style.order, basis = style.getPropertyValue("--o-basis");
          undo.push(()=>{ style.order=order; style.setProperty("--o-basis",basis); });
          el.dataset.oSlot = !paired ? "wide" : el===left ? "primary" : "secondary";
          style.order = (i-rows.length)*2 + Number(el===right);
        }
        if (!paired) return;
        const [a,b] = weights(row.ratio,ratio), share = a/(a+b);
        const min = Math.max((regions.get(row.primary).minWidth||0)/share,
          (regions.get(row.secondary).minWidth||0)/(1-share));
        const show = page.layout==="master-detail" && row.primary===page.primary &&
          row.secondary===page.secondary && !state.off && master(state,left,right,restore,prior);
        pairs.push({layout,left,right,share,min,show});
      });
    }
    state.layout ||= layouts[0];
    state.pairs = pairs;
    state.fit = () => {
      const limit = 44*parseFloat(getComputedStyle(doc.documentElement).fontSize);
      for (const {layout,left,right,share,min,show} of pairs) {
        const gap = parseFloat(getComputedStyle(layout).columnGap) || 0;
        // The reciprocal of a column share can overshoot an exact fit by a few ulps.
        const compact = net(layout)+1e-6<Math.max(limit,min+gap);
        if (show && state.master?.compact!==compact) show(compact);
        const basis = n => compact ? "100%" : "calc((100% - "+gap+"px)*"+n+")";
        left.style.setProperty("--o-basis",basis(share));
        right.style.setProperty("--o-basis",basis(1-share));
      }
    };
    for (const layout of layouts) state.observer.observe(layout);
    // Late-mounted routes and filtered lists may replace the controls.
    // Ignore unrelated text, chart and form updates.
    const markers = "[data-o-layout],[data-o-select],[data-o-detail],[data-o-back]";
    const changes = new MutationObserver(records=>{
      if (!records.some(m=>[...m.addedNodes,...m.removedNodes].some(el=>el.nodeType===1 &&
        (m.target.matches("[data-o-layout]") || el.matches(markers) || el.querySelector(markers))))) return;
      const prior = state.selection?.();
      state.unbind();
      bind(state,ratio,prior);
      state.render(true);
    });
    changes.observe(body,{childList:true,subtree:true});
    state.unbind = () => {
      changes.disconnect();
      state.off?.();
      for (const layout of layouts) state.observer.unobserve(layout);
      for (const restore of undo.reverse()) restore();
      for (const key of ["layout","fit","pairs","master","off","selection","unbind"]) delete state[key];
    };
  }
  const destinations = "a[href],button,[role=link][tabindex],[role=tab][tabindex]";
  const compactVersions = ["1.10.6","1.10.7","1.10.8","1.10.9","1.10.10","1.10.11","1.10.12"];
  const painted = el => Boolean(el?.isConnected && width(el) && el.getBoundingClientRect().height &&
    (!el.checkVisibility || el.checkVisibility({visibilityProperty:true,opacityProperty:true})));
  const visible = el => painted(el) && !el.closest("[hidden],[inert],[aria-hidden=true]");
  function entries(nav) {
    if (!nav) return [];
    const all = [...nav.querySelectorAll(destinations)];
    const routes = all.filter(el=>el.hasAttribute("data-o-destination"));
    return routes.length ? routes : all;
  }
  function identify(el) {
    const glyph = el.querySelector(":scope>:is(svg,img,[data-o-icon],.o-icon,.icon)");
    const count = [...el.children].find(n=>n!==glyph && (n.matches("[data-o-badge],.badge") ||
      n.matches("span,small,sup") && /^\d+\+?$/.test(n.textContent.trim())));
    const text = [...el.childNodes].filter(n=>n!==glyph && n!==count).map(n=>n.textContent).join("").trim();
    const name = el.getAttribute("aria-label") || text || el.title || glyph?.getAttribute("alt");
    return {el,glyph,count,name};
  }
  function navigationEvidence(shell,state) {
    const {nav,page,body,toggle,band,dialog} = state;
    const mode = shell.dataset.oCompact || shell.dataset.oShell;
    const collapsedObserved = shell.dataset.oShell==="collapsed";
    const items = entries(nav), railWidth = band.hasAttribute("data-o-vertical") ? width(band) : 0;
    const available = items.filter(el=>visible(el) && el.tabIndex>=0 && !el.matches(":disabled,[aria-disabled=true]") &&
      getComputedStyle(el).pointerEvents!=="none" && identify(el).name &&
      (mode!=="icons" || painted(el.querySelector("[data-o-glyph]"))));
    const active = available.filter(el=>el.matches("[aria-current]:not([aria-current=false]),[aria-selected=true]"));
    let status = "verified";
    if (page.navigation!=="sidebar") status = "not-applicable";
    else if (!nav?.isConnected || !visible(toggle) || toggle.disabled) status = "failed";
    else if (mode==="hidden") {
      if (railWidth || width(body)+1<net(shell) || !nav.hidden) status = "failed";
      else if (!items.length) status = "unverified";
    } else if (mode==="drawer" && !dialog.open) status = items.length ? "verified" : "unverified";
    else if (!available.length || mode==="icons" && (available.length!==state.compactSize || band.scrollWidth>band.clientWidth+1))
      status = "failed";
    else if (page.route && items.some(el=>el.hasAttribute("data-o-destination")) &&
      (active.length!==1 || active[0].dataset.oDestination!==(page.parent||page.route))) status = "failed";
    return {status,mode,collapsedObserved,items:items.length,usable:available.length,current:active.length,railWidth};
  }
  function inspect(root = doc) {
    const shell = find(root), state = instances.get(shell);
    if (!state) return {applied:false, missing:[shell ? "inactive" : "shell"]};
    const {nav, body, dialog, page} = state;
    const layout = state.layout || body.querySelector("[data-o-layout]:not([data-o-custom])");
    const missing = [];
    if (!nav?.isConnected && page.navigation !== "local") missing.push("navigation");
    if (!body.isConnected) missing.push("body");
    if (!layout) missing.push("layout");
    else if (page.layout==="free"||layout.dataset.oLayout==="host") {
      if(layout.dataset.oLayout!=="host")missing.push("host-layout");
      if(!layout.querySelector("[data-o-region]"))missing.push("regions");
    }
    else if (!layout.querySelector(":scope>[data-o-slot]") ||
      (["split","master-detail"].includes(page.layout) && !page.rows?.some(r=>r.secondary&&
        [...body.querySelectorAll("[data-o-layout=host] [data-o-region]")].some(n=>n.dataset.oRegion===r.primary)) &&
       !["primary","secondary"].every(key => layout.querySelector(':scope>[data-o-slot='+key+']')))) missing.push("slots");
    const paired = state.pairs?.some(p=>p.layout===layout && p.left.offsetWidth && p.right.offsetWidth &&
      p.left.offsetTop===p.right.offsetTop && p.left.offsetLeft!==p.right.offsetLeft);
    return {
      applied:true, navigation:page.navigation, layout:page.layout,
      ...(compactVersions.includes(page.intent?.productVersion) ? {navigationEvidence:navigationEvidence(shell,state)} : {}),
      narrow:state.narrow, collapsed:shell.dataset.oShell === "collapsed", drawerOpen:dialog.open,
      contentWidth:state.layout ? net(layout) : width(layout || body.querySelector(".o-content,main") || body),
      navWidth:width(nav), columns:layout?.hasAttribute("data-o-flow") ? (paired ? 2 : 1) :
        layout ? getComputedStyle(layout).gridTemplateColumns.split(" ").length : 0,
      ...(layout?.dataset.oLayout==="host"?{arrangedBy:"host"}:{}),
      ...(state.master ? {master:state.master} : {}),
      missing
    };
  }
  function button(key, path) {
    const el = doc.createElement("button");
    el.type = "button";
    el.setAttribute(key,"");
    el.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="'+path+'"/></svg>';
    return el;
  }
  function label(button, name) {
    button.title = name;
    button.setAttribute("aria-label", name);
  }
  function legacy(root) {
    const page = root.matches?.(".o-page") ? root : root.querySelector(".o-page");
    if (!page || page.hasAttribute("data-o-custom")) return;
    const header = page.querySelector(":scope>header"), main = page.querySelector(":scope>main");
    if (!header || !main || header.querySelectorAll("nav").length !== 1) return;
    const shell = doc.createElement("div"), body = doc.createElement("div");
    shell.className = "o-shell";
    body.setAttribute("data-o-body","");
    header.before(shell);
    shell.append(body);
    body.append(header, main);
    return shell;
  }
  function mount(shell, body, nav) {
    const band = doc.createElement("div"), dialog = doc.createElement("dialog");
    const toggle = button("data-o-toggle","M4 6h16M4 12h16M4 18h16");
    const close = button("data-o-close","M5 5l14 14M19 5L5 19");
    const origin = doc.createComment("navigation");
    nav?.before(origin);
    if (nav && !nav.id) nav.id = "o-links-" + ++serial;
    band.setAttribute("data-o-band","");
    dialog.setAttribute("data-o-drawer","");
    dialog.setAttribute("aria-label",nav?.getAttribute("aria-label") || "导航");
    dialog.id = "o-drawer-" + ++serial;
    label(close, "关闭导航");
    dialog.append(close);
    if (nav?.parentElement===shell) band.append(nav);
    shell.prepend(band);
    shell.append(dialog);
    const state = {dialog, body, nav, band, toggle};
    // Keep the original destinations and their listeners. Discard only our
    // temporary presentation attributes, including on a host route update.
    const undo = [], tip = doc.createElement("div");
    tip.setAttribute("data-o-mini-tip","");
    tip.setAttribute("aria-hidden","true");
    function mark(node,key,value="") {
      if (node.hasAttribute(key)) return;
      node.setAttribute(key,value);
      undo.push(()=>{if (node.getAttribute(key)===value) node.removeAttribute(key);});
    }
    function compact() {
      const links = entries(nav).filter(visible).map(identify);
      if (!links.length || links.some(({el,glyph,name})=>!name || !painted(glyph) || el.closest("[data-o-custom]"))) return false;
      state.compactSize = links.length;
      if (["1.10.8","1.10.9","1.10.10","1.10.11","1.10.12"].includes(state.page.intent?.productVersion)) mark(shell,"data-o-center");
      for (const {el,glyph,count,name} of links) {
        mark(el,"data-o-mini");
        mark(glyph,"data-o-glyph");
        if (count) mark(count,"data-o-count");
        if (!el.hasAttribute("aria-labelledby")) mark(el,"aria-label",name);
        mark(el,"title",name);
      }
      return true;
    }
    function hint(e) {
      const el = e.target.closest("[data-o-mini]");
      if (!el || shell.dataset.oCompact!=="icons") return;
      const r = el.getBoundingClientRect();
      tip.textContent = el.title;
      shell.append(tip);
      tip.style.left = (r.left<innerWidth/2 ? r.right+14 : r.left-width(tip)-14)+"px";
      tip.style.top = Math.max(0,Math.min(innerHeight-tip.offsetHeight,r.top+(r.height-tip.offsetHeight)/2))+"px";
    }
    for (const type of ["focusin","pointerover"]) band.addEventListener(type,hint);
    for (const type of ["focusout","pointerout","scroll"]) band.addEventListener(type,()=>tip.remove());
    band.addEventListener("keydown",e=>{if(e.key==="Escape")tip.remove();});
    instances.set(shell,state);
    function hide() {
      if (!dialog.open) return;
      dialog.close();
      toggle.setAttribute("aria-expanded","false");
      toggle.focus({preventScroll:true});
    }
    function autoCollapse() {
      if (state.collapsed) return true;
      if (!state.layout || !Number.isFinite(state.page.minContentWidth)) return false;
      // Measure with the real expanded rail, including the host's responsive
      // padding. Measuring only the collapsed state would oscillate.
      const previous = shell.dataset.oShell;
      shell.dataset.oShell = "sidebar";
      const small = net(state.layout) < state.page.minContentWidth;
      if (previous) shell.dataset.oShell = previous;
      if (!small) state.forceOpen = false;
      return small && !state.forceOpen;
    }
    function render(resize = false) {
      const {navigation} = state.page;
      const focused = doc.activeElement;
      const inline = navigation === "local" || !nav;
      state.narrow = width(shell) <= 860;
      const drawer = !inline && state.narrow;
      const side = !drawer && navigation === "sidebar" && nav;
      if (side) band.hidden = false;
      const collapsed = Boolean(side && autoCollapse());
      const original = !side && !drawer && body.contains(origin);
      const mode = drawer ? "drawer" : collapsed ? "collapsed" : side ? "sidebar" : inline ? "local" : "top";
      if (resize && shell.dataset.oShell===mode) return state.fit?.();
      if (dialog.open) hide();
      tip.remove();
      for (const restore of undo.splice(0)) restore();
      delete shell.dataset.oCompact;
      shell.dataset.oShell = mode;
      band.hidden = !nav || original;
      band.toggleAttribute("data-o-vertical",Boolean(side));
      toggle.remove();
      if (!nav) return state.fit?.();
      nav.toggleAttribute("data-o-links", !original);
      nav.hidden = false;
      if (drawer || side) {
        band.prepend(toggle);
        label(toggle,drawer ? "打开导航" : collapsed ? "展开导航" : "收起导航");
        toggle.setAttribute("aria-controls",drawer ? dialog.id : nav.id);
        toggle.setAttribute("aria-expanded",String(!drawer && !collapsed));
      }
      if (original) origin.after(nav);
      else (drawer ? dialog : band).append(nav);
      if (collapsed && compactVersions.includes(state.page.intent?.productVersion)) {
        shell.dataset.oCompact = compact() ? "icons" : "hidden";
        band.toggleAttribute("data-o-vertical",shell.dataset.oCompact==="icons");
      }
      nav.hidden = collapsed && shell.dataset.oCompact!=="icons";
      state.fit?.();
      if (focused === toggle || focused === close || nav.contains(focused)) {
        const target = drawer || (collapsed && !visible(focused)) ? toggle : nav.contains(focused) ? focused :
          side ? toggle : nav.querySelector("a[href],button:not([disabled])");
        target?.focus({preventScroll:true});
      }
    }
    toggle.onclick = () => {
      if (state.narrow) {
        dialog.showModal();
        close.focus();
        toggle.setAttribute("aria-expanded","true");
      } else {
        state.collapsed = shell.dataset.oShell !== "collapsed";
        state.forceOpen = !state.collapsed;
        render();
        toggle.focus({preventScroll:true});
      }
    };
    close.onclick = hide;
    dialog.oncancel = e => { e.preventDefault(); hide(); };
    dialog.addEventListener("click", e => {
      if (e.target === dialog) {
        const r = dialog.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right) hide();
      } else if (e.target.closest("a[href],button[aria-controls],button[aria-current],[data-o-destination]")) hide();
    });
    const observer = state.observer = new ResizeObserver(() => {
      if (state.fit || (width(shell) <= 860) !== state.narrow) requestAnimationFrame(()=>render(true));
    });
    if (nav) new MutationObserver(()=>{
      if (shell.dataset.oCompact) render();
    }).observe(nav,{subtree:true,childList:true,characterData:true});
    observer.observe(shell);
    state.render = render;
    return state;
  }
  function apply(plan = global.OrbitPagePlan, root = doc, requested) {
    const page = plan?.page || plan;
    if (!root || !["sidebar","top","local"].includes(page?.navigation)) return {applied:false,missing:[]};
    const shell = find(root) || legacy(root);
    if (!shell) return inspect(root);
    if (shell.closest("[data-o-custom]")) return {applied:false,missing:[]};
    const body = shell.querySelector(":scope>[data-o-body]");
    if (!body) return {applied:false,missing:["body"]};
    if (!doc.querySelector("style[data-o-shell-css]")) {
      const style = doc.createElement("style");
      style.setAttribute("data-o-shell-css","");
      style.textContent = css;
      doc.head.append(style);
    }
    const state = instances.get(shell) || mount(shell,body,
      shell.querySelector(":scope>[data-o-nav],:scope>.o-rail") || body.querySelector(":scope>header nav"));
    const fallback = page.layout === "master-detail" ? [1,2] : [2,1];
    const [a,b] = weights(page.ratio,fallback);
    shell.style.setProperty("--o-first",a/Math.min(a,b)+"fr");
    shell.style.setProperty("--o-second",b/Math.min(a,b)+"fr");
    shell.dataset.oArrange = page.layout || "wide";
    state.unbind?.();
    state.page = page;
    state.context = enter(shell,body,page,requested);
    if (Array.isArray(page.regions)) bind(state,[a,b]);
    state.render();
    return inspect(shell);
  }
  global.OrbitPage = {apply,inspect,current,context};
  if (!doc?.querySelector) return;
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", () => apply(), {once:true});
  else apply();
})(globalThis);

// On-demand geometry only. A clean snapshot cannot certify other interaction states.
(function () {
  "use strict";
  const rect = n => n.getBoundingClientRect(), css = n => getComputedStyle(n);
  const num = s => parseFloat(s) || 0, round = n => Math.round(n * 10) / 10;
  const up = n => n.assignedSlot || n.parentElement || n.getRootNode().host;
  function closest(n, selector) {
    for (; n; n = up(n)) if (n.matches(selector)) return n;
  }
  const shown = n => !!n && rect(n).width > 1 && rect(n).height > 1 &&
    css(n).visibility === "visible" && (n.checkVisibility ?
      n.checkVisibility({checkOpacity:true, opacityProperty:true}) : num(css(n).opacity) > 0);
  const painted = c => c && !/^(transparent|rgba\(.*?, 0\))$/.test(c);
  const nav = "[data-o-nav],.o-nav,nav,[role=navigation],.sidebar,[data-sidebar]";
  const marked = "[data-action-row],[data-inset-row],[data-ranking-row],[data-metric-row]";
  const actions = "button,a[href],summary,[role=button],[role=menuitem],[role=option],[tabindex][data-o-next]";
  const selects = "select:not([multiple]),[data-select-trigger],[role=combobox],[aria-haspopup=listbox],.oe-trigger";
  const dates = "input:is([type=date],[type=time],[type=datetime-local],[type=month],[type=week])";
  const current = "[aria-current=page],[aria-current=true],.active,.is-active,[aria-selected=true]";
  const candidates = [actions,marked,dates,selects,current,"[data-o-mini]"].join(",");
  const modal = (CSS.supports("selector(dialog:modal)") ? "dialog:modal" : "dialog[open]") +
    ",[role=dialog][aria-modal=true]";

  function bars(n) {
    const marks = [];
    for (let el = n; el && !el.matches(nav); el = up(el)) {
      const s = css(el);
      if (num(s.borderLeftWidth) && painted(s.borderLeftColor) &&
          (num(s.borderLeftWidth) > num(s.borderRightWidth) || s.borderLeftColor !== s.borderRightColor))
        marks.push("border");
      for (const shadow of s.boxShadow.split(/,(?![^()]*\))/)) {
        if (!shadow.includes("inset") || /rgba\(.*?, 0\)/.test(shadow)) continue;
        const [x,y,blur] = (shadow.match(/-?[\d.]+px/g) || []).map(num);
        if (x > 0 && x > Math.abs(y) && blur <= x * 2) marks.push("shadow");
      }
      for (const side of ["::before","::after"]) {
        const p = getComputedStyle(el, side);
        if (["none","normal"].includes(p.content) || p.display === "none" ||
            p.visibility === "hidden" || !num(p.opacity)) continue;
        const w = num(p.width) + num(p.borderLeftWidth) + num(p.borderRightWidth);
        const h = num(p.height) || (rect(el).height - num(p.top) - num(p.bottom));
        if (p.left !== "auto" && num(p.left) > 8) continue;
        if (/[|│┃▎▌]/.test(p.content) || (h > 8 && (num(p.borderLeftWidth) && painted(p.borderLeftColor) ||
            w > 0 && w <= 8 && (painted(p.backgroundColor) || p.backgroundImage !== "none")))) marks.push(side);
      }
    }
    return marks;
  }

  // Only the centered compact layout opts in. Badges are not part of the glyph.
  function center(n) {
    const rail = closest(n,"[data-o-band]"), icon = n.querySelector(":scope > [data-o-glyph]");
    if (!shown(rail) || !shown(icon)) return {code:"navigation-center"};
    const a = rect(rail), b = rect(n), c = rect(icon);
    const x = r => r.left + r.width/2, y = r => r.top + r.height/2;
    const railX = x(b)-x(a), iconX = x(c)-x(b), iconY = y(c)-y(b);
    return {railX:round(railX),iconX:round(iconX),iconY:round(iconY),
      code:[railX,iconX,iconY,x(c)-x(a)].some(d => Math.abs(d)>1) ? "navigation-center" : undefined};
  }

  // Use rendered slots and bare text. Padding alone misses a translated end icon.
  function row(n) {
    const explicit = n.matches(marked), box = rect(n), parent = up(n);
    if (!explicit) {
      if (!parent || closest(n, nav + ",table,[role=table],[role=grid],.oe-pop") ||
          box.width < 120 || box.height < 32 || box.height > 124) return;
      const s = css(parent), width = parent.clientWidth - num(s.paddingLeft) - num(s.paddingRight);
      if (box.width < width * .86) return;
    }
    const slots = [];
    for (const child of n.childNodes) {
      if (child.nodeType === 1 && shown(child)) slots.push(rect(child));
      if (child.nodeType === 3 && child.textContent.trim()) {
        const r = document.createRange();
        r.selectNodeContents(child);
        slots.push(...Array.from(r.getClientRects()).filter(b => b.width > 0));
      }
    }
    const left = Math.min(...slots.map(b => b.left)) - box.left;
    const right = box.right - Math.max(...slots.map(b => b.right));
    const split = slots.length >= 2 &&
      Math.max(...slots.map(b => b.top)) < Math.min(...slots.map(b => b.bottom));
    if (!explicit && (!split || Math.max(left,right) > box.width * .24)) return;
    const repeated = parent && Array.from(parent.children).some(other =>
      other !== n && other.matches(actions) && shown(other) &&
      Math.abs(rect(other).width - box.width) <= 2 && Math.abs(rect(other).height - box.height) <= 16);
    const min = explicit || repeated ? 12 : 8;
    if (!slots.length) return {min, code:"row-content"};
    const code = Math.min(left,right) < min - .5 ? "row-inset" :
      split && Math.abs(left-right) > 2 ? "row-balance" : undefined;
    return {left:round(left),right:round(right),min,code};
  }

  function arrow(n) {
    const s = css(n), rtl = s.direction === "rtl", box = rect(n);
    if (n.matches("select") && s.appearance !== "none") return {mode:"native",code:"native-select"};
    const icon = n.querySelector("[data-select-arrow],[data-slot=select-icon],:scope > svg:last-child") ||
      n.parentElement?.querySelector(":scope > [data-select-arrow]") ||
      (n.nextElementSibling?.matches("svg") && n.nextElementSibling);
    let inset, width, center;
    if (shown(icon)) {
      const a = rect(icon), shell = closest(n,"[data-select-shell]") || n;
      inset = rtl ? a.left - rect(shell).left - num(css(shell).borderLeftWidth) :
        rect(shell).right - a.right - num(css(shell).borderRightWidth);
      center = Math.abs(a.top + a.height / 2 - box.top - box.height / 2);
      width = a.width;
    } else if (s.backgroundImage !== "none" && s.backgroundOrigin === "padding-box") {
      const pos = s.backgroundPositionX, size = s.backgroundSize.split(" ")[0];
      if (size.endsWith("px")) {
        width = num(size);
        const edge = pos.match(/^(?:calc\(100% - |right )([\d.]+)px\)?$/);
        const free = n.clientWidth - width;
        const x = edge ? free - num(edge[1]) : pos.endsWith("%") ? free * num(pos)/100 :
          /^(?:left )?[\d.]+px$/.test(pos) ? num(pos.replace("left ","")) : NaN;
        inset = rtl ? x : free - x;
      }
    }
    const mode = n.matches("select") ? "styled" : "custom";
    if (!Number.isFinite(inset) || !width) return {mode,code:"select-arrow"};
    const result = {mode,inset:round(inset),width:round(width)};
    if (inset < 7.5 || inset > box.width/2 || center > 2) result.code = "select-inset";
    if (mode === "styled") {
      result.gap = round(num(s.paddingInlineEnd) - inset - width);
    } else {
      const label = n.querySelector(".oe-value,[data-select-label]");
      if (shown(label) && shown(icon))
        result.gap = round(rtl ? rect(label).left - rect(icon).right : rect(icon).left - rect(label).right);
    }
    if (result.gap < 5.5 && !result.code) {
      const moving=mode==="custom" && shown(icon) && icon.getAnimations().some(a=>
        a.effect?.getTiming().iterations!==Infinity && (a.pending||a.playState==="running") &&
        a.effect.getKeyframes().some(k=>"transform" in k || "rotate" in k));
      if (!moving) result.code="select-reserve";
      else if(result.gap<0) result.code="select-collision";
      else result.transition=true;
    }
    return result;
  }

  // Match the actual trigger to its own panel, including nested open shadow roots.
  function popup(n, kind) {
    const id = n.getAttribute("aria-controls");
    const panel = id && n.getRootNode().getElementById(id);
    if (!shown(panel)) return {code:"popup-missing"};
    const b = rect(panel), selector = kind === "select" ? "[role=option]" :
      kind === "time" ? ".oe-time input" : "[data-date],[role=gridcell]";
    const choices = Array.from(panel.querySelectorAll(selector))
      .filter(el => shown(el) && !el.matches(":disabled,[aria-disabled=true]"));
    const reachable = choices.some(el => {
      const r = rect(el), x = r.left + r.width/2, y = r.top + r.height/2;
      let hit = document.elementFromPoint(x,y);
      while (hit?.shadowRoot) {
        const next = hit.shadowRoot.elementFromPoint(x,y);
        if (!next || hit === next) break;
        hit = next;
      }
      return el.contains(hit);
    });
    const inside = b.top >= -1 && b.bottom <= innerHeight + 1 && b.left >= -1 && b.right <= innerWidth + 1;
    return {inside,reachable,choices:choices.length,box:[b.left,b.top,b.width,b.height].map(round),
      code:!inside || !reachable ? "popup-geometry" : undefined};
  }

  function scan({scope,allowNative=[]} = {}, targets) {
    const rows = [], controls = [], navigation = [], issues = [], fallbacks = [];
    const roots = [document], all = [];
    for (const root of roots) for (const n of root.querySelectorAll("*")) {
      if (n.shadowRoot) roots.push(n.shadowRoot);
      all.push(n);
    }
    const scopes = all.filter(n => n.matches(scope || modal) && shown(n));
    if (!scope && scopes.length > 1) scopes.splice(0,scopes.length-1);
    if (scope && scopes.length !== 1) {
      issues.push({code:"visual-scope",key:"scope",count:scopes.length});
      return {issues,rows,controls,navigation,fallbacks,status:"failed"};
    }
    const area = !scope && globalThis.OrbitSurface109?.() || scopes[0];
    function add(n,kind,values) {
      const list = kind === "row" ? rows : kind === "navigation" ? navigation : controls;
      const key = kind + "-" + (list.length + 1);
      const {code,...metrics} = values;
      const record = {key,kind,...metrics,hover:n.matches(":hover"),focus:n.matches(":focus-visible"),
        disabled:n.matches(":disabled,[aria-disabled=true]")};
      if (code || record.mode === "styled") {
        const reason = n.dataset.oNativeReason || closest(n,"[data-o-native-reason]")?.dataset.oNativeReason ||
          allowNative.find(rule => rule?.selector && n.matches(rule.selector))?.reason;
        if ((values.mode === "native" || !code && values.mode === "styled") && typeof reason === "string" && reason.trim()) {
          fallbacks.push({key,kind,reason:reason.trim()});
        } else if(code) issues.push({code,...record});
      }
      if (record.mode === "custom" && n.matches("[aria-expanded=true]")) {
        record.popup = popup(n,kind);
        if (record.popup.code) issues.push({code:record.popup.code,key,kind});
      }
      list.push(record);
      targets?.push({key,node:n});
    }
    for (const n of all) {
      if (!n.matches(candidates) || !shown(n)) continue;
      if (area) {
        let ancestor = n;
        while (ancestor && ancestor !== area) ancestor = up(ancestor);
        if (!ancestor) continue;
      }
      const compact = n.matches("[data-o-mini]") && closest(n,"[data-o-center][data-o-compact=icons]");
      if (compact || n.matches(current) && closest(n,nav) && !closest(n,".orbit-pager,[data-page-to]")) {
        const marks = bars(n);
        const layout = closest(n,"[data-o-shell]")?.dataset.oShell;
        const metrics = compact ? center(n) : {};
        add(n,"navigation",{marks,layout,...metrics,code:marks.length ? "navigation-stripe" : metrics.code});
      } else if (n.matches(dates)) {
        const trigger = n.parentElement?.querySelector(":scope > .oe-clock[aria-haspopup=dialog],:scope > [data-date-trigger]");
        const kind = n.type === "time" ? "time" : "date";
        if (shown(trigger)) add(trigger,kind,{mode:"custom"});
        else add(n,kind,{mode:"native",code:"native-"+kind});
      } else if (n.matches(selects)) {
        if (!(n.size > 1)) add(n,"select",arrow(n));
      } else if (n.matches(actions+","+marked)) {
        const item = row(n);
        if (item) add(n,"row",item);
      }
    }
    return {issues,rows,controls,navigation,fallbacks,status:issues.length ? "failed" : "unverified"};
  }
  globalThis.OrbitVisual = {
    check:options => scan(options),
    targets(options) {
      const targets = [];
      scan(options,targets);
      return targets;
    }
  };
})();

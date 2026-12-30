// Optional plain script. Keep the host's text, geometry and async outcomes authoritative.
(() => {
  "use strict";
  if (globalThis.OrbitMotion) return;

  const pending = new WeakMap();
  async function busy(target, work) {
    let state = pending.get(target);
    if (!state) {
      state = { count: 0, before: target.getAttribute("aria-busy") };
      pending.set(target, state);
      target.setAttribute("aria-busy", "true");
    }
    state.count++;
    try {
      return await (typeof work === "function" ? work() : work);
    } finally {
      if (!--state.count) {
        pending.delete(target);
        if (state.before === null) target.removeAttribute("aria-busy");
        else target.setAttribute("aria-busy", state.before);
      }
    }
  }
  const supported = typeof document !== "undefined" && !!globalThis.Element?.prototype?.animate;
  // WebKit can defer updates to an existing MediaQueryList until a later frame.
  const reducedMotion = () => supported && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const paused = new WeakSet();
  const parent = el => el.parentElement || el.getRootNode().host;
  function disabled(el) {
    for (let n = el; n; n = parent(n)) {
      if (paused.has(n) || n.dataset?.oMotion === "off") return true;
    }
    return paused.has(document);
  }
  const played = { numbers: 0, charts: 0, panels: 0, overlays: 0, exits: 0, busy: 0 };
  const panel = "[data-o-panel],[role=tabpanel]";
  const overlay = 'dialog,[role=dialog],[role=alertdialog],[data-o-overlay=dialog],[data-o-overlay=drawer],[data-o-drawer],[popover]';
  const number = "[data-o-number],.o-value,[data-o-type=figure],[data-o-type=number],[data-o-value=metric],[data-o-value=count],[data-o-value=total],[data-o-value=amount]";
  const graphic = "[data-o-chart],.o-graphic,.o-trace,[data-o-type=graphic],[data-o-type=trace],[data-o-type=chart]," +
    "[data-orbit-item=ui-trend] .plot>svg,[data-orbit-item=ui-donut] .donut>svg";
  const loading = '[aria-busy=true],[data-o-outcome=loading],.o-skeleton,progress:not([value]),[role=progressbar]:not([aria-valuenow])';
  const protectedText = "input,textarea,select,option,time,[contenteditable]:not([contenteditable=false]),[role=textbox]," +
    "[data-o-value=record],[data-o-value=id],[data-o-value=key],[data-o-value=time],[data-o-value=date]";
  const markers = [number, graphic, panel, overlay, loading].join(",");
  const controls = "[role=tab],[aria-pressed],:is(nav,[role=navigation],.o-nav) :is(button,a)";
  const selection = ["aria-pressed", "aria-selected", "aria-current"];
  // Keep event evidence separate from possible future triggers. No user text,
  // field values or URL parameters are included in the returned snapshot.
  const events = [], targets = new WeakMap(), routes = new Map();
  const routeKey = () => globalThis.document?.documentElement?.dataset?.oRoute || "";
  let serial = 0;
  function record(kind, el, phase, status = "verified", reason = "") {
    if (!targets.has(el)) targets.set(el, ++serial);
    const route = routeKey();
    const summary = routes.get(route) || { failed: new Set(), starts: 0 };
    routes.set(route, summary);
    if (status === "failed") summary.failed.add(kind);
    if (status === "verified") { played[kind]++; summary.starts++; }
    events.push({ route, target: targets.get(el), kind, phase, status, reason });
    if (events.length > 256) events.shift();
  }
  function inspect() {
    const reduced = reducedMotion(), route = routeKey(), summary = routes.get(route);
    const off = supported && disabled(document.body);
    const reason = !supported ? "unsupported" : reduced ? "reduced-motion" : off ? "disabled" : "";
    const missing = reduced || off ? [] : [...(summary?.failed || [])];
    const waiting = [];
    if (supported && !reduced && !off) {
      if (document.querySelector(controls + "," + panel) && !events.some(e => e.route === route && e.kind === "panels")) waiting.push("panels");
      if (document.querySelector(overlay) && !events.some(e => e.route === route && e.kind === "overlays")) waiting.push("overlays");
    }
    const status = !supported ? "unverified" : reduced || off ? "not-applicable" : missing.length ? "failed" :
      summary?.starts ? "verified" : waiting.length ? "unverified" : "not-applicable";
    return { status, route, ...(reason && {reason}), supported, reducedMotion: reduced, played: { ...played }, missing, waiting,
      events: events.map(event => ({ ...event })) };
  }
  globalThis.OrbitMotion = { busy, inspect, exit, mount, update, destroy };
  if (!supported) return;

  const active = new Map(), previous = new WeakMap();
  function duration(el, base) {
    const ms = Number(getComputedStyle(el).getPropertyValue("--o-enter-ms")) || 340;
    return Math.round(base * Math.min(500, Math.max(120, ms)) / 340);
  }
  // One preference check per frame, only while this script owns live effects.
  let guard;
  function watchMotion() {
    guard = 0;
    if (reducedMotion()) for (const cancel of active.values()) cancel();
    else if (active.size) guard = requestAnimationFrame(watchMotion);
  }
  function track(el, cancel) {
    active.set(el, cancel);
    if (!guard) guard = requestAnimationFrame(watchMotion);
  }

  // The pseudo-element has an empty accessible alternative. Copy, layout and
  // assistive technology always use the final value, even during fast updates.
  const style = document.createElement("style");
  style.textContent = `
    :where([data-o-roll]) { position: relative }
    [data-o-roll] { -webkit-text-fill-color: transparent }
    [data-o-roll] > * { -webkit-text-fill-color: currentColor }
    [data-o-roll]::after {
      content: attr(data-o-roll) / ""; position: absolute; inset: 0;
      padding: inherit; white-space: pre; pointer-events: none; -webkit-text-fill-color: currentColor;
    }
    [data-o-roll]:has(> *)::after {
      inset: var(--o-roll-y,0) auto auto var(--o-roll-x,0); padding:0;
    }`;
  const rolling = new WeakSet();
  function clearRoll(host) {
    rolling.delete(host);
    host.removeAttribute("data-o-roll");
    host.style.removeProperty("--o-roll-x");
    host.style.removeProperty("--o-roll-y");
  }
  function count(el) {
    const text = el.textContent.trim();
    if (!/\d/.test(text) || el.closest(protectedText) || el.querySelector(protectedText) ||
        (!el.hasAttribute("data-o-number") && !/^[\s+−\-\p{Sc}]*[\d,.]+(?:\s*[%‰\p{L}]+)?$/u.test(text))) {
      active.get(el)?.(); previous.delete(el); return;
    }
    const old = previous.get(el);
    if (old?.text === text && old.node?.isConnected) return;
    active.get(el)?.();
    previous.delete(el);
    const parts = /^([^\d]*?)([+−-]?)(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?([^\d]*)$/.exec(text);
    if (!parts) {
      if (el.hasAttribute("data-o-number")) record("numbers", el, "count", "failed", "ambiguous-value");
      return;
    }
    // Only mask the text run containing the integer. Prefixes, fractional
    // spans, units and accessible text keep their original styles and nodes.
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode()) && !/\d/.test(node.data)) {}
    const host = node?.parentElement;
    const fallback = () => {
      play(el, {opacity: [.55, 1]}, 220);
      previous.set(el, {text, node});
      record("numbers", el, "reveal");
    };
    if (!host || !node.data.includes(parts[3]) || host.getRootNode() !== document || !style.sheet || !CSS.supports("content", 'attr(data-o-roll) / ""') ||
        getComputedStyle(host, "::after").content !== "none" ||
        [...host.childNodes].some(n => n !== node && n.nodeType === 3 && n.data.trim())) return fallback();
    const run = /^([^\d]*?)([+−-]?)([\d,]+)(\.\d+)?([^\d]*)$/.exec(node.data.trim());
    if (!run) return fallback();
    const [, prefix, sign, whole, decimals = "", suffix] = run;
    const value = Number(whole.replaceAll(",", "") + decimals);
    if ((whole + decimals).replace(/[.,]/g, "").length > 15) return fallback();
    const unit = prefix + sign + "|" + suffix;
    previous.set(el, { text, value, unit, node });
    const from = old?.unit === unit && old.text.length <= text.length ? old.value : 0;
    if (from === value) return fallback();
    if (host.childElementCount) {
      const range = document.createRange();
      range.selectNodeContents(node);
      const rect = range.getBoundingClientRect(), box = host.getBoundingClientRect();
      host.style.setProperty("--o-roll-x", (rect.left - box.left - host.clientLeft) + "px");
      const line = parseFloat(getComputedStyle(host).lineHeight) || rect.height;
      host.style.setProperty("--o-roll-y", (rect.top + (rect.height - line) / 2 - box.top - host.clientTop) + "px");
    }
    const format = new Intl.NumberFormat("en-US", {
      useGrouping: whole.includes(","), minimumFractionDigits: decimals.slice(1).length,
      maximumFractionDigits: decimals.slice(1).length
    });
    const ms = duration(el, 420), start = performance.now();
    let frame;
    function stop() {
      cancelAnimationFrame(frame);
      clearRoll(host);
      active.delete(el);
    }
    function tick(time) {
      const remaining = Math.max(0, 1 - Math.max(0, time - start) / ms);
      if (!remaining || !el.isConnected) return stop();
      host.setAttribute("data-o-roll", prefix + sign + format.format(value + (from - value) * remaining ** 3) + suffix);
      frame = requestAnimationFrame(tick);
    }
    track(el, stop);
    rolling.add(host);
    tick(start);
    record("numbers", el, "count");
  }

  function play(el, frames, base = 340) {
    active.get(el)?.();
    const animation = el.animate(frames, { duration: duration(el, base), easing: "cubic-bezier(.2,.7,.3,1)" });
    if (!animation?.effect || animation.playState === "idle") throw new Error("animation-not-started");
    const cancel = () => { animation.cancel(); active.delete(el); };
    track(el, cancel);
    animation.onfinish = animation.oncancel = () => {
      if (active.get(el) === cancel) active.delete(el);
    };
    return animation;
  }

  const shapes = "path,polyline,rect,circle";
  const geometry = ["d", "points", "x", "y", "cx", "cy", "height", "width", "r", "stroke-dasharray", "stroke-dashoffset"];
  const drawings = new WeakMap();
  function chart(el) {
    const owner = el.closest(graphic);
    const mode = owner && (owner.dataset.oChart || "");
    if (mode == null || el.closest("defs,clipPath,mask")) return;
    // A host may explicitly mount before the mutation batch is delivered.
    // Do not restart the same drawing on that second discovery.
    const signature = JSON.stringify([mode, ...geometry.map(key => el.getAttribute(key))]);
    const prior = drawings.get(el);
    if (prior?.owner === owner && prior.signature === signature) return;
    if (!el.matches(shapes) && !mode) play(el, {opacity:[.5,1]});
    else if (mode === "x" || mode === "y" || el.matches("rect")) {
      const x = mode === "x";
      play(el, [x ? "0 1" : "1 0", "1 1"].map(scale => ({
        scale, transformOrigin: x ? "left center" : "center bottom", transformBox: "fill-box"
      })));
    } else if (el.matches("circle") || mode === "ring") {
      const dash = getComputedStyle(el).strokeDasharray;
      if (dash !== "none") play(el, { strokeDasharray: ["0 100000", dash] }, 450);
      else play(el, { opacity: [0, 1] });
    } else {
      const box = CSS.supports("clip-path", "inset(0) stroke-box") ? " stroke-box" : "";
      play(el, { clipPath: ["inset(0 100% 0 0)" + box, "inset(0)" + box] }, 450);
    }
    drawings.set(el, { owner, signature });
    record("charts", el, "reveal");
  }

  const opened = new WeakSet(), closing = new WeakMap(), busyEffects = new WeakMap();
  const isDrawer = el => el.matches("[data-o-overlay=drawer],[data-o-drawer]");
  // A synchronous close remains synchronous. Editors can request exit before
  // hiding the live surface, without copying fields or overriding native APIs.
  function exit(el) {
    if (!supported || reducedMotion() || disabled(el) || !el.getClientRects().length) return;
    if (closing.has(el)) return closing.get(el);
    try {
      const effect = play(el, {opacity:[1,0]}, 130);
      const done = effect.finished.catch(() => {});
      closing.set(el, done);
      done.then(() => closing.delete(el));
      opened.delete(el);
      record("exits", el, "close");
      return done;
    } catch { record("exits",el,"close","failed","animation-unavailable"); }
  }

  function surface(el) {
    if (opened.has(el) || closing.has(el)) return;
    const offset = isDrawer(el) ? "12px 0" : "0 6px";
    play(el, { translate: [offset, "0 0"], composite: "add" }, 210);
    opened.add(el);
    record("overlays", el, isDrawer(el) ? "drawer" : "dialog");
  }

  function feedback(el) {
    if (!el.matches(loading) || reducedMotion() || disabled(el) || !showing(el)) {
      busyEffects.get(el)?.cancel();
      busyEffects.delete(el);
      return;
    }
    if (busyEffects.has(el)) return;
    // The exported stylesheet already supplies a progress bar. A standalone
    // runtime without that stylesheet uses a low-amplitude pulse instead.
    const skeleton = el.matches(".o-skeleton");
    const indicator = getComputedStyle(el,skeleton ? null : "::after");
    const native = indicator.animationName !== "none" && (skeleton || indicator.content !== "none") &&
      indicator.animationPlayState === "running" && parseFloat(indicator.animationDuration) > 0;
    const effect = native ? null : el.animate({opacity:[1,.78]}, {duration:750, iterations:Infinity, direction:"alternate"});
    if (!native && (!effect?.effect || effect.playState === "idle")) throw new Error("animation-not-started");
    if (effect) {
      const key = effect;
      const clear = () => {
        active.delete(key);
        if (busyEffects.get(el) === effect) busyEffects.delete(el);
      };
      track(key, () => { effect.cancel(); clear(); });
      effect.oncancel = clear;
    }
    busyEffects.set(el, effect);
    record("busy", el, native ? "progress" : "pulse");
  }

  const visible = new WeakSet();
  function reset(el, closed = false) {
    visible.delete(el);
    previous.delete(el);
    drawings.delete(el);
    active.get(el)?.();
    const pulse = busyEffects.get(el);
    active.get(pulse)?.();
    busyEffects.delete(el);
    if (opened.delete(el) && closed) record("exits",el,"close","not-applicable","synchronous-close");
  }
  function showing(el) {
    for (let n = el; n; n = n.getRootNode().host) {
      if (!n.isConnected || n.closest('[hidden],dialog:not([open]),[aria-hidden=true]:is(' + panel + ',' + overlay + ')')) return false;
    }
    return !!el.getClientRects().length && getComputedStyle(el).visibility === "visible";
  }
  function render(nodes, inferred, initial = false) {
    if (!nodes.size && !inferred) return;
    if (inferred && !Array.from(nodes).some(el => el.matches(panel) && inferred.contains(el))) {
      nodes = new Set([inferred, ...nodes]);
    }
    const reduced = reducedMotion();
    for (const el of nodes) {
      if (reduced || disabled(el) || !showing(el)) {
        reset(el, !reduced && !disabled(el));
        continue;
      }
      visible.add(el);
      let kind;
      try {
        if (el.matches(loading) || busyEffects.has(el)) {
          kind = "busy";
          feedback(el);
        }
        if (el.matches(number)) {
          if (el.hasAttribute("data-o-number") ? el.parentElement?.closest("[data-o-number]") :
            el.parentElement?.closest(number) || el.querySelector("[data-o-number]")) continue;
          kind = "numbers";
        } else if (el.matches(overlay)) kind = "overlays";
        else if (el === inferred || el.matches(panel)) {
          if ((!el.hasAttribute("data-o-panel") && initial) || nodes.has(el.parentElement?.closest(panel)) ||
              el.parentElement?.closest(overlay) && nodes.has(el.closest(overlay))) continue;
          kind = "panels";
        } else if ((el.matches(shapes) && el.closest(graphic)) ||
            (el.matches(graphic) && !el.querySelector(shapes + "," + graphic))) kind = "charts";
        else {
          if (!el.matches(loading)) reset(el);
          continue;
        }
        if (active.size >= 48 && !active.has(el)) {
          record(kind, el, "start", "failed", "capacity");
          continue;
        }
        if (kind === "numbers") count(el);
        else if (kind === "overlays") surface(el);
        else if (kind === "panels") {
          const frames = el.hasAttribute("data-o-panel") ? { opacity: [.55, 1], translate: ["0 4px", "0"] } : [{ opacity: .6, offset: 0 }];
          play(el, frames, 160);
          if (!initial) record("panels", el, "switch");
        } else chart(el);
      } catch {
        if (kind) record(kind, el, "start", "failed", "animation-unavailable");
      }
    }
  }
  const observers = new Map();
  function collect(nodes, root, detach = false) {
    const selector = root.closest?.(graphic) ? markers + "," + shapes : markers;
    const scan = el => {
      // cloneNode/HTML snapshots can carry an intermediate visual value
      // without the animation that would have removed it.
      if (el.hasAttribute("data-o-roll") && !rolling.has(el)) clearRoll(el);
      if (el.matches(selector)) nodes.add(el);
      if (el.matches(graphic)) el.querySelectorAll(shapes).forEach(shape => nodes.add(shape));
      // Originals own their DOM and listeners. Observe their open roots without
      // wrapping mount/update, rewriting templates or patching attachShadow.
      if (el.shadowRoot) {
        if (detach) unwatch(el.shadowRoot);
        else if (el.isConnected && !disabled(el)) watch(el.shadowRoot);
        collect(nodes, el.shadowRoot, detach);
      }
    };
    if (root.nodeType === 1) scan(root);
    root.querySelectorAll(selector + ",[data-orbit-item],[data-o-roll]").forEach(scan);
  }
  // Native and shadow-root controls may be replaced by their own handler. Keep
  // the original intent for this turn only, never queue an effect on a click.
  let intent;
  function remember(event) {
    if (event.type === "keydown" && !/^(Arrow(Left|Right|Up|Down)|Home|End|Enter| )$/.test(event.key)) return;
    const control = event.composedPath().find(el => el instanceof Element && typeof el.matches === "function" && el.matches(controls));
    if (!control || disabled(control) || reducedMotion()) return;

    intent = control;
    setTimeout(() => { if (intent === control) intent = null; }, 0);
  }

  const region = "div,section,article,ul,ol,dl,table,tbody,[role=region]";
  function localTarget(el, control, record) {
    const ids = control.getAttribute("aria-controls");
    if (!ids && !record.removedNodes.length) return;
    if (el.closest("nav,[role=navigation],.o-nav,.o-rail,[role=tablist],button,a,svg,[data-o-chart],[data-o-number]")) return;
    if (ids) {
      el = ids.split(/\s+/).map(id => document.getElementById(id)).find(root => root?.contains(el));
      if (!el) return;
    }
    if (el.contains(control) || el.matches("body,html,.o-shell,.o-page,dialog,[role=dialog],[data-o-chart],[data-o-number]," + overlay)
        || el.querySelector("main,[role=main],.o-shell,.o-rail")) return;
    if (el.matches("main,[role=main],.o-content")) {
      return Array.from(record.addedNodes).find((child, i) => child.nodeType === 1 && child.matches(region)
        && !child.matches(".o-head,.o-bar,.o-nav," + markers) && !child.isEqualNode(record.removedNodes[i] || null));
    }
    if (ids || el.matches(region)) return el;
  }
  function changes(records) {
    const nodes = new Set();
    const control = records.find(({ attributeName, oldValue, target }) =>
      selection.includes(attributeName) &&
      target.getAttribute(attributeName) !== oldValue &&
      target.matches('[aria-pressed=true],[role=tab][aria-selected=true],[aria-current=page]'))?.target || intent;

    let inferred;
    for (const mutation of records) {
      const el = mutation.target.nodeType === 1 ? mutation.target : mutation.target.parentElement;
      // A replacement can detach an entire isolated component. Release its
      // effects even if the new subtree looks identical to the old one.
      for (const child of mutation.removedNodes) if (child.nodeType === 1 && !child.isConnected)
        release(child, true);
      for (const child of mutation.addedNodes) if (child.nodeType === 1 && child.isConnected) collect(nodes, child);
      if (!el || !el.isConnected) continue;
      const attr = mutation.attributeName;
      if (attr && (el.getAttribute(attr) === mutation.oldValue || selection.includes(attr))) continue;
      if (attr === "style" || attr === "class") {
        // Recolouring a container must not replay its charts. A class on an
        // unmarked ancestor can still reveal or hide the whole subtree.
        const subtree = new Set();
        collect(subtree, el);
        for (const n of subtree) if (visible.has(n) !== showing(n)) nodes.add(n);
        if (attr === "class") {
          if (busyEffects.has(el) && !el.matches(loading)) nodes.add(el);
          if (previous.has(el) && !el.matches(number)) reset(el);
        }
        continue;
      }
      if (["aria-busy","data-o-outcome","value","aria-valuenow"].includes(attr)) {
        if (el.matches(loading) || busyEffects.has(el)) {
          try { feedback(el); }
          catch { record("busy",el,"start","failed","animation-unavailable"); }
        }
        continue;
      }
      if (attr === "data-o-selected-id") {
        if (el.matches("[data-o-region]:not([data-o-item])") && el.dataset.oSelectedId &&
            !el.matches(overlay) && !inferred) inferred = el;
        continue;
      }
      if (["hidden", "aria-hidden", "open", "data-o-motion"].includes(attr)) {
        if (attr === "open" && !el.matches("dialog,details")) continue;
        const revealed = (attr === "hidden" && !el.hidden) || (attr === "aria-hidden" && mutation.oldValue === "true");
        if (revealed && !inferred && control?.hasAttribute("aria-controls")) inferred = localTarget(el, control, mutation);
        if (attr === "aria-hidden" && !el.matches(panel + "," + overlay)) continue;
        collect(nodes, el);
      } else if (["data-o-number","data-o-value","data-o-type","data-o-chart","data-o-panel","data-o-overlay",
                  "data-o-drawer","role","popover","contenteditable"].includes(attr)) {
        if (visible.has(el)) reset(el);
        if (attr === "data-o-chart" || attr === "data-o-type") el.querySelectorAll(shapes).forEach(n => reset(n));
        collect(nodes, el);
        const owner = el.parentElement?.closest(number);
        if (owner) nodes.add(owner);
      } else {
        const replaced = mutation.addedNodes.length && mutation.addedNodes.length === el.childNodes.length;
        if (replaced && (control || el.matches(panel)) && mutation.addedNodes.length === mutation.removedNodes.length &&
            Array.from(mutation.addedNodes).every((node, i) => node.isEqualNode(mutation.removedNodes[i]))) continue;
        if (control && !inferred && (replaced || mutation.type === "characterData")) inferred = localTarget(el, control, mutation);
        const owner = el.closest(number);
        if (owner) nodes.add(owner);
        if (el.matches(graphic + "," + shapes) ||
          (el.matches(panel) && !el.matches(overlay) && replaced)) nodes.add(el);
      }
    }
    if (inferred) intent = null;
    render(nodes, inferred);
  }
  function toggle(event) {
    if (event.target.matches?.("[popover]")) update(event.target);
  }
  function watch(root) {
    if (observers.has(root)) return;
    const observer = new MutationObserver(changes);
    observer.observe(root, {
      childList: true, subtree: true, characterData: true, attributeOldValue: true,
      attributeFilter: ["data-o-motion", "style", "class", "aria-busy", "hidden", "aria-hidden", "open", ...selection,
        "data-o-overlay", "data-o-panel", "data-o-number", "data-o-chart", "data-o-selected-id", "data-o-value",
        "data-o-type","data-o-drawer","data-o-outcome","role","popover","value","aria-valuenow","contenteditable",
        ...geometry]
    });
    observers.set(root, observer);
    root.addEventListener("toggle", toggle, true);
  }
  function unwatch(root) {
    observers.get(root)?.disconnect();
    observers.delete(root);
    root.removeEventListener("toggle", toggle, true);
  }
  function release(root, closed) {
    const candidates = new Set();
    collect(candidates, root, true);
    for (const el of candidates) reset(el, closed);
    // Inferred panels may have no marker after the host replaces its HTML.
    for (const [key, cancel] of active) {
      const target = key.effect?.target || key;
      if (!target.isConnected || root.contains(target)) cancel();
    }
  }
  function update(root = globalThis.document) {
    if (!supported || !root?.isConnected || disabled(root)) return;
    const nodes = new Set();
    collect(nodes, root);
    for (const el of nodes) if (visible.has(el) && showing(el) && !el.matches(number + "," + loading)) nodes.delete(el);
    render(nodes, null, true);
  }
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  function preferenceChanged() {
    if (reducedMotion()) {
      for (const cancel of active.values()) cancel();
    }
    // Only work that is still pending should resume after the preference
    // changes. Never replay past switches, readings or dialog entrances.
    for (const root of observers.keys()) for (const el of root.querySelectorAll(loading)) {
      try { feedback(el); }
      catch { record("busy",el,"start","failed","animation-unavailable"); }
    }
  }
  function destroy(root = globalThis.document) {
    if (!supported || paused.has(root)) return;
    paused.add(root);
    release(root, false);
    if (root === document) {
      for (const host of observers.keys()) unwatch(host);
      document.removeEventListener("click", remember, true);
      document.removeEventListener("keydown", remember, true);
      preference.removeEventListener?.("change", preferenceChanged);
      cancelAnimationFrame(guard);
      guard = 0;
      intent = null;
      style.remove();
    }
  }
  function mount(root = globalThis.document) {
    if (supported) {
      paused.delete(root);
      if (root === document) {
        if (!style.isConnected) (document.head || document.documentElement).append(style);
        document.addEventListener("click", remember, true);
        document.addEventListener("keydown", remember, true);
        preference.addEventListener?.("change", preferenceChanged);
        watch(document);
      }
      update(root);
    }
    return { update: () => update(root), destroy: () => destroy(root) };
  }
  mount();
})();

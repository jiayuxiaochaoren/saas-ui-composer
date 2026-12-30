// Geometry is opt-in. Inspect the rendered state only when asked, after motion settles.
(() => {
  "use strict";
  if (globalThis.OrbitSurfaces) return;
  globalThis.OrbitSurfaces = { inspect };
  if (!globalThis.document?.head) return;

  const marked = ':is([data-o-overlay="dialog"],[data-o-overlay="drawer"])';
  const managed = marked + ':not([data-o-surface="host"],[hidden],[aria-hidden="true"],dialog:not([open]))';
  const style = document.createElement("style");
  style.dataset.oSurfaces = "";
  style.textContent = `
    ${managed}[data-o-overlay="dialog"] {
      box-sizing:border-box; height:fit-content; min-height:0;
      max-height:calc(100dvh - 24px); max-width:calc(100vw - 24px); overflow:auto
    }
    ${managed}:has(> [data-o-body]) {flex-direction:column}
    dialog[open]${managed}:has(> [data-o-body]) {display:flex}
    ${managed}[data-o-overlay="drawer"]:has(> [data-o-body]) {
      box-sizing:border-box; max-height:100dvh; max-width:100vw; overflow:auto
    }
    ${managed}:has(> [data-o-body]) > :not([data-o-body]) {flex:none}
    ${managed} > [data-o-body] {
      flex:1 1 auto; min-height:0; min-width:0; overflow:auto;
      overflow-wrap:anywhere; overscroll-behavior:contain; scroll-padding-block:12px
    }`;
  document.head.append(style);

  function visible(el) {
    return el && el.getClientRects().length && el.getBoundingClientRect().height > 0 &&
      (el.checkVisibility ? el.checkVisibility({ opacityProperty:true, visibilityProperty:true }) :
        getComputedStyle(el).visibility === "visible");
  }

  // Measure actual ink-bearing nodes, not full-width cells or decorative backgrounds.
  function content(el, deep, visit) {
    for (const node of el.childNodes) {
      if (node.nodeType === 3 && node.textContent.trim()) {
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const rect of range.getClientRects()) if (rect.width && rect.height) visit(rect);
      } else if (node.nodeType === 1 && visible(node) &&
          !["absolute","fixed"].includes(getComputedStyle(node).position)) {
        if (!deep || node.matches("svg,img,canvas,button,input,select,textarea,[role=button]"))
          visit(node.getBoundingClientRect());
        else content(node, true, visit);
      }
    }
  }

  function inspect() {
    if (!globalThis.document?.head) return [];
    const issues = [];
    function flag(el, code, detail) {
      const target = el.id ? "#" + el.id : el.localName + (el.classList.length ? "." + [...el.classList].join(".") : "");
      issues.push({ code, target, ...detail });
    }
    function clipping(el) {
      const css = getComputedStyle(el);
      for (const axis of ["Width","Height"]) {
        const extra = el["scroll" + axis] - el["client" + axis];
        const overflow = axis === "Width" ? css.overflowX : css.overflowY;
        if (extra > 2 && ["hidden","clip"].includes(overflow))
          flag(el, "clipped", { axis:axis.toLowerCase(), extra });
      }
    }
    const root = document.documentElement;
    const extra = root.scrollWidth - root.clientWidth;
    if (extra > 2) flag(root, "page-overflow", { extra });
    const modals = document.querySelectorAll("dialog:modal");
    const scope = modals.length === 1 ? modals[0] : document;
    if (scope !== document && !scope.contains(document.activeElement)) flag(scope, "focus-outside");

    for (const el of document.querySelectorAll("dialog[open],[role=dialog]," + marked)) {
      if (!visible(el) || !scope.contains(el)) continue;
      const box = el.getBoundingClientRect();
      const outside = Math.max(-box.left, -box.top, box.right - innerWidth, box.bottom - innerHeight);
      if (outside > 2) flag(el, "outside-viewport", { extra:Math.round(outside) });
      clipping(el);
      const parts = [...el.children].filter(visible);
      const actions = parts.find(n => n.matches("footer,[data-o-actions],[data-bd-actions]")) ||
        (parts.length >= 2 && parts.at(-1).querySelector("button,[type=submit]") && parts.at(-1));
      const body = parts.find(n => n.hasAttribute("data-o-body")) || parts[parts.indexOf(actions) - 1];
      if (body) clipping(body);
      if (actions) clipping(actions);
      if (!body || !actions || body === actions) continue;
      if (el.dataset.oOverlay === "drawer" || body.scrollHeight > body.clientHeight + 2) continue;
      let last = -Infinity;
      content(body, false, rect => { last = Math.max(last, rect.bottom); });
      const gap = actions.getBoundingClientRect().top - last;
      const padding = parseFloat(getComputedStyle(body).paddingBottom) || 0;
      if (Number.isFinite(gap) && gap > Math.max(64, padding + 32, box.height * .20))
        flag(el, "content-gap", { gap:Math.round(gap), padding });
    }

    for (const row of scope.querySelectorAll("[data-o-row]")) {
      if (!visible(row)) continue;
      const css = getComputedStyle(row);
      if (css.backgroundImage === "none" && /^(transparent|rgba\(.*?, 0\))$/.test(css.backgroundColor)) continue;
      const box = row.getBoundingClientRect();
      if (box.bottom <= 0 || box.top >= innerHeight || box.right <= 0 || box.left >= innerWidth) continue;
      clipping(row);
      const inset = {left:Infinity, right:Infinity, top:Infinity, bottom:Infinity};
      content(row, true, r => {
        inset.left = Math.min(inset.left, r.left - box.left);
        inset.right = Math.min(inset.right, box.right - r.right);
        inset.top = Math.min(inset.top, r.top - box.top);
        inset.bottom = Math.min(inset.bottom, box.bottom - r.bottom);
      });
      const sides = Object.keys(inset).filter(side => inset[side] < 2);
      if (sides.length) flag(row, "row-edge", { sides, inset:Math.round(Math.min(...Object.values(inset))) });
    }
    return issues;
  }
})();

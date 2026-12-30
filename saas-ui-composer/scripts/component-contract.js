"use strict";

// Playwright serializes a function without its module scope. Inline this one
// trusted, static helper in each exported probe. No plan or selector is code.
function browserProbe(probe) {
  return Function('"use strict"; return function '+probe.name+'(arg){return ('+
    probe.toString()+')(arg, ('+componentContract.toString()+')())}')();
}
function componentContract() {
  const checks=new Map(),cache=new WeakMap();
  const shapes={
    "ui-search":"label:has(> svg):has(> input[type=search][aria-label])",
    "ui-status":"span.stage", "ui-segment":"div.segment", "ui-filters":".order-filters",
    "ui-trend":"section.trend", "ui-ranking":"section", "ui-table":"table,.no-orders,.orbit-workflow[data-view]",
    "ui-detail":"dialog,.headline,section.orbit-detail", "ui-matrix":".orbit-matrix",
    "ui-actions":"div.orbit-actions:has(> button[data-shop])", "ui-feedback":"[role=status]:is(#feedback,[data-orbit-part=feedback])",
    "ui-progress":".completion", "ui-donut":"section"
  };
  function field(el) {
    if(!el.matches(".orbit-field:has(> span)"))return false;
    const plain=el.matches("label:not(.oe-editor)");
    if(!plain&&!el.matches(".oe-editor:has(> .oe-error[aria-live])"))return false;
    const input=el.querySelector(plain?":scope > input[data-kind]":":scope > .oe-shell > input[data-kind][aria-label]");
    const kind=input?.dataset.kind;
    return !!kind&&(plain||kind===el.dataset.oe)&&input.type===(["quantity","money"].includes(kind)?"number":kind);
  }
  function shaped(el,id) {
    if(id==="ui-field") {
      if(!el.matches(".oe-range"))return field(el);
      const pair=[...el.children];
      return pair.length===2&&pair.every(e=>field(e)&&e.dataset.oe==="date");
    }
    if(id==="ui-select")return el.matches("select[aria-label]")||
      el.matches(".oe-editor.oe-choice[data-oe=select]:has(> select[aria-label]):has(> .oe-error[aria-live])");
    return Object.hasOwn(shapes,id)&&el.matches(shapes[id]);
  }
  function identify(el){
    if(!el?.dataset.orbitItem)return {mode:"unknown"};
    if(cache.has(el))return cache.get(el);
    const id=el.dataset.orbitItem,native=el.closest("[data-orbit-native]");
    const host=native||(el.shadowRoot?el:el.getRootNode().host);
    const wrapper=el.shadowRoot?.querySelector("[data-orbit-item]")?.dataset.orbitItem===id;
    const shape=shaped(el,id);
    const frame=host?.shadowRoot;
    const isolated=frame?.querySelector(".original-root .lib-group,[data-workflow]");
    let mode="unknown";
    if(native||isolated||el.shadowRoot) {
      const verify=host?.[Symbol.for(native?"orbit.native.integrity":"orbit.original.integrity")];
      const source=wrapper?frame.querySelector("[data-orbit-item]"):el;
      const validShape=!id.startsWith("ui-")||shaped(source,id)||frame?.querySelector('[data-workflow="'+CSS.escape(id)+'"]');
      if(validShape&&(native||isolated)&&typeof verify==="function"&&verify.call(host,checks,source)===true)
        mode=native?"native":host.dataset.orbitItem===id?"mount":"nested";
    }else if(shape)mode="structure";
    const result={id,host,mode,wrapper,integrity:["mount","native","nested"].includes(mode)};
    cache.set(el,result);
    return result;
  }
  // A clipped live region remains useful to assistive technology. It cannot
  // stand in for a painted receipt or create a duplicate visual position.
  function clipped(n){
    for(let p=n;p;p=p.parentElement||p.getRootNode().host) {
      const s=getComputedStyle(p);
      if(/^inset\(50%/.test(s.clipPath)||/^rect\(0px, 0px, 0px, 0px\)/.test(s.clip))return true;
      const r=p.getBoundingClientRect();
      if(r.width<=1&&r.height<=1&&["hidden","clip"].includes(s.overflow))return true;
    }
    return false;
  }
  // A painted status may deliberately pass pointer events through. Probe its
  // stacking order synchronously, then restore its exact inline style. Never
  // use this for action hit testing, never click while the style is changed.
  function painted(n,hit){
    if(clipped(n))return false;
    const css=getComputedStyle(n);
    if(css.fontSize==="0px"||/rgba\(.+, 0\)/.test(css.color))return false;
    if(css.pointerEvents!=="none")return hit();
    const before=n.getAttribute("style");
    try{
      n.style.setProperty("pointer-events","auto","important");
      return hit();
    } finally {
      if(before===null)n.removeAttribute("style");
      else n.setAttribute("style",before);
    }
  }
  return {identify,clipped,painted};
}
module.exports={browserProbe,componentContract};

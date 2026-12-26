// The shell owns the requested mode. The business frame owns data and navigation.
(() => {
  const params = new URLSearchParams(location.search);
  if (params.get("modeLab") !== "1") return;
  const root=document.documentElement, template=root.dataset.template;
  const modes=OrbitDesignModes, origin=location.protocol==="file:"?"*":location.origin;
  let requested=modes.valid(params.get("designMode"))?params.get("designMode"):"modern";
  function apply() {
    const route=location.hash.slice(1);
    const detail=modes.forTemplate(template,route,requested);
    const previous=root.dataset.designMode;
    root.dataset.designMode=detail.effective;
    if (previous && previous!==detail.effective)
      window.dispatchEvent(new CustomEvent("orbit-design-mode",{detail}));
    if (parent!==self) parent.postMessage({modeLab:"rendered",template,route,requested},origin);
  }
  addEventListener("message", e=>{
    if (parent===self || e.source!==parent || (e.origin!==location.origin && !(location.protocol==="file:" && e.origin==="null")) || e.data?.modeLab!=="apply" ||
        !modes.valid(e.data.requested)) return;
    requested=e.data.requested;
    apply();
  });
  // Some of these offline demos route with replaceState instead of hashchange.
  for(const method of ["pushState","replaceState"]){
    const original=history[method];
    history[method]=function(...args){
      const prior=location.hash;
      const result=original.apply(this,args);
      if(location.hash!==prior) queueMicrotask(apply);
      return result;
    };
  }
  addEventListener("hashchange",apply);
  addEventListener("popstate",apply);
  // Return links leave the lab instead of opening Orbit inside another shell.
  if (parent!==self) document.addEventListener("click",event=>{
    const link=event.target.closest("a[href]");
    if (link && !link.target && link.href.split(/[?#]/)[0]===new URL("orbit.html",location.href).href)
      link.target="_top";
  },true);
  apply();
})();

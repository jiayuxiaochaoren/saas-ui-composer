// This material is shared with the actual catalog during the offline build.
// A surface never borrows the ID, state or write handlers of a domain original.
const surfaceRules = `
/* @orbit-card-skin */
:host{display:block;min-width:0;container:metrics / inline-size;height:100%}
.face{--tone:var(--primary,var(--accent,#515acc));--base:var(--surface,var(--paper,#fff));--t:var(--ink,#212437);
 --edge:var(--line,color-mix(in srgb,var(--t) 12%,transparent));--accent:var(--tone);
 --cut:48px;--dc-paper:var(--base);--dc-radius:16px;--dc-lift:0 2px 7px #182c451c;
 --dc-flat:color-mix(in srgb,var(--tone) 10%,var(--base));--chart-2:var(--tone);--chart-3:var(--compare,var(--tone));
 position:relative;isolation:isolate;display:grid;gap:12px;align-content:center;min-height:120px;min-width:0;width:100%;height:100%;
 padding:clamp(15px,6cqi,24px);border:0;border-radius:var(--dc-radius);background:var(--base);color:var(--t);
 box-sizing:border-box;box-shadow:inset 0 0 0 1px var(--edge);font:inherit;text-align:left;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
button.face{cursor:pointer}button.face:focus-visible{outline:3px solid var(--tone);outline-offset:3px}
.face[aria-pressed=true]{outline:2px solid var(--tone);outline-offset:2px}
.face[data-style=solid],.face[data-style=texture]{color:var(--on-primary,#fff);background:var(--tone);box-shadow:none}
.face[data-style=texture]{background:linear-gradient(112deg,var(--tone) 16%,transparent 110%),repeating-linear-gradient(125deg,#ffffff2e 0 1px,transparent 1px 7px),linear-gradient(125deg,transparent 54%,#ffffff14 54% 70%,transparent 70% 83%,#ffffff23 83%),var(--tone)}
.face[data-style=gradient]{background:radial-gradient(ellipse at 95% 15%,color-mix(in srgb,var(--chart-3) 20%,transparent),transparent 78%),linear-gradient(120deg,var(--base),color-mix(in srgb,var(--tone) 10%,var(--base)))}
.face[data-style=cutout]{background:transparent;box-shadow:none;padding-right:calc(var(--cut) + 10px)}
.face .dc-skin{filter:drop-shadow(0 1px 1px color-mix(in srgb,var(--t) 15%,transparent)) drop-shadow(0 4px 8px #1d283907)}
.face .dc-entry{display:grid;place-items:center;box-sizing:border-box;color:var(--tone);transition:background .15s,color .15s}
.face:is(:hover,:focus-visible,[aria-pressed=true]) .dc-entry{color:var(--on-primary,#fff);background:var(--tone)}
.face strong{font-size:clamp(20px,8.2cqi,34px);line-height:1.14;letter-spacing:-.02em}
.face .caption{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap;font-size:14px;font-weight:550}
.face small{font-size:12px;font-weight:450;opacity:.82}
.face .graph{width:100%;height:38px;display:block;color:var(--tone)}
.face .forward{margin-left:auto;align-self:center;display:flex}
.face[disabled]{opacity:.65;cursor:default}
@media(prefers-reduced-motion:reduce){.face .dc-entry{transition:none}}
@media(forced-colors:active){.face{border:1px solid CanvasText}}
`;
export function mountSurface(host, initial) {
  const doc=host.ownerDocument, el=doc.createElement("div"), root=el.attachShadow({mode:"open"});
  const style=doc.createElement("style");style.textContent=surfaceRules;
  let props={},destroyed=false;
  function update(patch) {
    if(destroyed)throw Error("外观已经卸载");
    const p={...props,...patch};
    if(!p.label||![p.label,p.value].every(x=>typeof x==="string"&&x.trim()||Number.isFinite(x)))throw TypeError("需要真实的指标名和读数");
    const kind=p.style||"paper",active=p.authorized===true&&typeof p.onOpen==="function";
    if(!["paper","solid","texture","gradient","cutout","trend"].includes(kind))throw RangeError("未知外观");
    if(kind==="cutout"&&!active)throw Error("凹角需要已授权的业务入口");
    const face=doc.createElement(active?"button":"section");
    face.className="face";face.dataset.style=kind;
    const add=(target,tag,text,cls)=>{
      const n=doc.createElement(tag);if(cls)n.className=cls;
      if(text!=null)n.textContent=String(text);target.append(n);return n;
    };
    const top=add(face,"span",p.label,"caption");
    if(p.count!=null)add(top,"small",p.count);
    add(face,"strong",p.value);
    if(p.note!=null)add(face,"small",p.note);
    if(kind==="cutout")add(add(face,"span",null,"dc-skin"),"i");
    if(kind==="trend"){
      const series=p.series;
      if(!Array.isArray(series)||series.length<2||series.length>10000||!series.every(Number.isFinite))
        throw TypeError("趋势需要可核对的真实序列");
      const lo=Math.min(...series),range=Math.max(...series)-lo;
      const svg=doc.createElementNS("http://www.w3.org/2000/svg","svg");
      svg.setAttribute("class","graph");svg.setAttribute("viewBox","0 0 220 38");
      svg.setAttribute("aria-hidden","true");svg.setAttribute("preserveAspectRatio","none");
      const line=doc.createElementNS(svg.namespaceURI,"polyline");
      line.setAttribute("points",series.map((v,i)=>[i*220/(series.length-1),range?35-32*(v-lo)/range:19].join(",")).join(" "));
      for(const [k,v] of Object.entries({fill:"none",stroke:"currentColor","stroke-width":2,"vector-effect":"non-scaling-stroke"}))line.setAttribute(k,v);
      svg.append(line);face.append(svg);
    }
    if(active){
      face.type="button";face.disabled=!!p.disabled;
      if(typeof p.selected==="boolean")face.setAttribute("aria-pressed",String(p.selected));
      const entry=add(kind==="cutout"?face:top,"span",null,kind==="cutout"?"dc-entry":"forward");
      entry.setAttribute("aria-hidden","true");
      entry.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 19 5M6 5h13v13"/></svg>';
      face.onclick=()=>{if(!destroyed && props===p && !p.disabled)p.onOpen(p.key)};
    }
    const focused=!!root.activeElement;
    el.dataset.presentation=kind;el.dataset.region=p.region||p.key||"metric";
    props=p;root.replaceChildren(style,face);
    if(focused&&active)face.focus({preventScroll:true});
  }
  update(initial);host.append(el);
  return {element:el,root,update,destroy(){destroyed=true;el.remove()}};
}

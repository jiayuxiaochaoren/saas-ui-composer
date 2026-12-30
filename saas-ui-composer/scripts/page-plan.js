// Page-level choices. No product names, industry keywords, seed or history.
(function(){
 "use strict";
 const node=typeof module!=="undefined"&&module.exports;
 const options={
   navigation:["sidebar","top","local"],layout:["split","wide","stack","master-detail"],
   density:["compact","regular","open"],tone:["neutral","warm","cool","vivid","quiet"]
 };
 function check(input){
   for(const [key,list] of Object.entries(options))if(input[key]!==undefined&&!list.includes(input[key]))
     throw Error(key+" 可选 "+list.join(" / "));
 }
 function resolve(b,v,w){
   v=v||{};
   check(b);check(v);
   const route=node?require("./regional-match"):globalThis.OrbitRegional;
   if(route.route(b).decisions)return (node?require("./page-decision"):globalThis.OrbitDecision).resolve(b,v,w);
   const modules=b.modules??[];
   if(!Array.isArray(modules)||modules.some(s=>typeof s!=="string"||!s.trim())||new Set(modules).size!==modules.length)throw Error("modules 使用真实且独立的模块名");
   const main=w.main.region,areas=w.all.map(a=>a.region);
   const other=areas.filter(x=>x!==main),root=areas.filter(x=>!x.follows);
   const operations=r=>r.intent?.operation==="process"||["input","transition","triage","conflict"].includes(r.kind);
   const tasks=root.filter(operations);
   const longAxis=["trend","signal","ledger","dimension","spatial","dependency","occupancy","conflict"].includes(main.kind);
   const repeated=b.frequency==="high"||tasks.length>1;
   const shared=areas.some(r=>r.follows===main.key||r.key===main.follows);
   const groups=new Set(root.map(r=>r.intent?.target).filter(Boolean));
   const handoff=tasks.length>0&&root.some(r=>r.kind==="trace"||r.intent?.receipt);
   const multiple=modules.length?modules.length>1:root.length>1;
   const complex=multiple&&(modules.length>5||(!longAxis||!shared||modules.length>3)&&
       (repeated&&(groups.size>1||handoff||root.length>=3)||tasks.length>1||modules.length>=4&&root.length>2));
   const host=!!b.system?.designLock||b.projectMode==="existing";
   const text=v.structure||"";
   // Accept legacy explicit intents, never interpolate narrative into CSS.
   const stated=/左侧常驻导航|常驻侧栏|侧边导航|左侧导航|^sidebar$/i.test(text)?"sidebar":
     /顶部(?:常驻)?导航|横向导航|^top$/i.test(text)?"top":undefined;
   const nav=b.navigation||v.navigation||stated;
   const navigation=host?"host":nav||(complex?"sidebar":multiple?"top":"local");
   const paired=other.find(r=>r.key===main.follows)||other.find(r=>r.follows===main.key)||
     other.find(r=>operations(r))||other.find(r=>r.kind!=="trace");
   const density=b.density||v.density||(repeated||w.main.model.density==="compact"?"compact":w.main.model.profile.long?.length?"open":"regular");
   const layout=host?"host":b.layout||v.layout||(!paired?"stack":longAxis?"wide":
      operations(main)&&shared?"master-detail":main.kind==="reading"?"stack":"split");
   const ratio=v.columns?.length===2?v.columns:layout==="master-detail"?[4,8]:layout==="split"?(density==="compact"?[7,5]:[8,4]):[1,1];
   const specified=!!(b.theme||b.system||v.theme||v.palette);
   const dim=b.environment==="dim",field=b.environment==="field";
   const numeric=w.main.model.types.numeric.length,art=!!(w.main.f.image||w.main.f.preview||w.main.f.artwork);
   const tone=b.tone||v.tone||(art?"neutral":field?"vivid":numeric>1||longAxis?"cool":
     repeated&&handoff?"warm":w.main.model.profile.long?.length?"quiet":repeated?"neutral":"vivid");
   // Prefer contrast, work rhythm and source material to inferring a brand from nouns.
   const palette=dim?{neutral:"glass",cool:"fleet",vivid:"commerce",warm:"production",quiet:"production"}[tone]:
     {neutral:repeated?"ink":"robot",cool:numeric>1?"stats":repeated?"logistics":"blue",
      warm:repeated?"amber":"paper",quiet:repeated?"hiring":"paper",vivid:field?"teal":numeric?"flight":"violet"}[tone];
   const style=dim?"immersive":field?"spatial":density==="compact"?(numeric>1?"industrial":"workstation"):art||density==="open"?"soft":"minimal";
   const emphasis=main.kind==="change"||w.main.f.forecast||w.main.f.baseline?"dual":longAxis&&w.main.f.group?"series":art?"feature":density==="open"?"muted":"micro";
   const why=host?"沿用宿主导航和编排":nav?"采用已指定的导航":complex?"持续切换多个工作对象、职责或办理入口，保留身份、分组及未结数":
     multiple?"主要入口扁平，共享范围与工具，让出连续宽度":"围绕单一任务保留上下文与返回";
   const rule=longAxis?"保留连续比较轴及其精确值，明细随所选范围更新":
     operations(main)?"当前对象、处理依据和可执行动作就近呈现，保留下一项入口":
     "保留主体、可对照依据和下一步，共享选择与返回位置";
   const summary=other.find(r=>!r.follows&&["capacity","change"].includes(r.kind));
   const visible=[main,paired,summary,...root.filter(operations)].filter(Boolean);
   const page={navigation,layout,ratio,density,reason:why,rule,primary:main.key,
      ...(paired?{secondary:paired.key}:{}),visible:[...new Set(visible.map(r=>r.key))],
      ...(modules.length?{modules}:{}),color:specified?"给定色板":tone,
      reference:longAxis?"series":art?"object":operations(main)||handoff?"queue":numeric?"measure":"collection"};
   return {page,context:{palette,style,expression:w.context.expression,emphasis,
     frequent:repeated,reason:why+"。"+rule}};
 }
 function roleCSS(p,lead){
   if(!p.intent||!lead)return "";
   const {answer:a,emphasis:e}=p.intent;
   const area='.o-page [data-o-region~="'+lead+'"]:not([data-o-own])';
   const value=f=>'[data-o-value="'+f+'"]:not([data-o-own])';
   const headline=a?value(a.value):'[data-o-type=figure]:not([data-o-own])';
   const effect={
     feature:"color:var(--on-feature);background:var(--feature);border-radius:var(--control-radius);padding:.1em .25em",
     glow:"color:var(--accent);text-shadow:0 0 .75em color-mix(in srgb,var(--accent) 23%, transparent)",
     dual:"color:var(--accent);font-variant-numeric:tabular-nums",series:"color:var(--series,var(--accent))",
     micro:"font-weight:var(--expr-weight)",muted:"color:var(--ink);font-weight:var(--expr-weight)"
   }[e];
   return area+" "+headline+"{--o-intent:"+e+";"+(a?"font-family:var(--o-figure-font);font-size:clamp(min(25px,var(--expr-figure)),5cqi,calc(var(--expr-figure)*1.18));line-height:1.15;font-weight:var(--expr-weight);overflow-wrap:anywhere;":"")+effect+"}"+
     (a?.compare?area+" "+value(a.compare)+"{font-family:var(--o-figure-font);font-weight:var(--expr-weight);font-size:clamp(16px,2.8cqi,calc(var(--expr-figure)*.74));font-variant-numeric:tabular-nums}":"");
 }
 function css(p,expression){
   if(p.navigation==="host")return "";
   const dense=p.density==="compact",open=p.density==="open";
   const exact=["instrument","ledger","data","swiss"].includes(expression);
   const gap=p.intent?.render?.sizing.space??(dense?14:open?24:18);
   const lead=p.spotlight&&/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(p.spotlight)?p.spotlight:null;
   // The dominant readout belongs to a real surface, independent of the brand hue.
   // Semantic attributes also support bespoke controls and SVG paths.
   const baseline=["1.10.7","1.10.8","1.10.9","1.10.10","1.10.11","1.10.12"].includes(p.intent?.productVersion)?`
/* The same spacing applies at rest, on hover and on selection. */
.o-page{--o-edge:12px;--o-arrow:12px}
.o-page :where([data-o-row],[data-action-row],[data-inset-row],[data-o-pick]):not([data-o-own],tr){
 box-sizing:border-box;min-inline-size:0;padding-inline:max(var(--o-edge),var(--o-inset,12px))
}
.o-page :is([data-inset-row],[data-action-row],[data-o-row]):not([data-o-own],tr){
 --o-edge-out:clamp(0px,var(--row-extend,0px),var(--o-edge));
 width:calc(100% + 2 * var(--o-edge-out));margin-inline:calc(-1 * var(--o-edge-out));
 padding-inline:max(var(--o-edge),var(--row-inset,12px));box-sizing:border-box
}
.o-page :where([data-inset-row],[data-action-row],button[data-o-row]):where(:enabled,[href]):hover{background-color:var(--hover)}
.o-page :where([data-o-row],[data-inset-row],[data-action-row]):focus-visible{outline:2px solid var(--brand);outline-offset:-2px}
.o-page :where([data-o-field]){min-width:0}
.o-page :where(select:not([multiple],[size],[data-o-own],.oe-editor *,[data-orbit-native] *,[data-select-shell] *)){
 appearance:none;box-sizing:border-box;min-height:var(--control-h);border:1px solid var(--line);
 border-radius:var(--control-radius);background-color:var(--control);color:var(--ink);
 background-image:var(--select-arrow);background-position:right var(--o-arrow) center;background-size:16px 16px;
 background-repeat:no-repeat;padding-inline:12px calc(var(--o-arrow) + 24px);text-overflow:ellipsis
}
.o-page :where(select:dir(rtl)){background-position:left var(--o-arrow) center}
.o-page :where(input,select,textarea,button):disabled{cursor:not-allowed}
.o-page :where([aria-invalid=true]):not([type=hidden]){border-color:var(--danger)}
@media(forced-colors:active){.o-page :where(select){appearance:auto;background-image:none}}
`:"";
   return `
.o-page{--o-rail:clamp(210px,15.6vw,254px);--o-nav-direction:${p.navigation==="sidebar"?"column":"row"};--o-gap:${gap}px;--o-pad:clamp(14px,${open?2.45:dense?1.65:["1.10.3","1.10.4","1.10.5","1.10.6","1.10.7","1.10.8","1.10.9","1.10.10","1.10.11","1.10.12"].includes(p.intent?.productVersion)?2.1:2}vw,${["1.10.3","1.10.4","1.10.5","1.10.6","1.10.7","1.10.8","1.10.9","1.10.10","1.10.11","1.10.12"].includes(p.intent?.productVersion)?48:38}px);--o-row-space:${dense?8:open?16:11}px;--o-figure-font:var(--expr-numeric);--o-heading:var(--expr-title);--o-reading:var(--expr-tracking);--o-keyline:color-mix(in srgb,var(--line) ${exact?100:75}%,transparent)}
.o-page :is([data-o-type=title],h2.o-title,.o-panel h2):not([data-o-own]){font-size:var(--o-heading);font-weight:var(--expr-weight);letter-spacing:var(--o-reading);line-height:1.28}
.o-page :is([data-o-type=figure],.o-value,[data-o-number],[data-o-type=number]):not([data-o-own]){font-family:var(--o-figure-font);font-variant-numeric:tabular-nums;letter-spacing:var(--o-reading);font-weight:var(--expr-weight)}
.o-page [data-o-type=figure]:not([data-o-own]){font-size:clamp(min(26px,var(--expr-figure)),4cqi,var(--expr-figure));line-height:1.12;overflow-wrap:anywhere}
.o-page [data-o-type=unit]{color:var(--muted);font-size:clamp(11px,.8rem,14px);font-weight:500;letter-spacing:0}
.o-page :is(.o-row,[data-o-row]):not([data-o-own]){padding-block:max(var(--o-row-space),var(--expr-row));border-color:var(--o-keyline)}
.o-page [data-o-row]:not([data-o-own]){padding-inline:var(--o-inset);min-inline-size:0}
.o-page .o-panel:not([data-o-own]){border-color:var(--o-keyline);border-radius:var(--panel-radius)}
.o-page :is([data-o-type=trace],.o-trace){stroke-width:max(1.5px,var(--expr-stroke));stroke:var(--series,var(--accent));vector-effect:non-scaling-stroke}
.o-page :is([data-o-type=tick],.o-scale text){font:var(--o-tick) var(--o-figure-font);fill:var(--muted)}
.o-page :is([data-o-type=key],.o-legend i){background-color:var(--series,var(--accent));border-radius:var(--o-marker)}
.o-page [data-o-nav] [aria-current=page]:not([data-o-own]){font-weight:var(--expr-weight);border-radius:var(--control-radius)}
.o-page :is(button.o-action,button.o-control){min-block-size:var(--control-h)}${lead?`
.o-page [data-o-region="${lead}"]:not([data-o-own]) [data-o-type=figure]:not([data-o-own]){font-size:clamp(min(28px,var(--expr-figure)),5cqi,calc(var(--expr-figure)*1.18));letter-spacing:var(--expr-tracking)}
.o-page [data-o-region="${lead}"] [data-o-type=title]:not([data-o-own]){font-size:calc(var(--o-heading)*1.1)}
${roleCSS(p,lead)}${p.environment==="dim"?".o-page{--o-keyline:var(--line)}.o-page :is([data-o-type=tick],.o-scale text){fill:var(--ink)}":""}`:""}
`+baseline;
 }
 // Run on demand after navigation, transition or modal open. Never transmit business data.
 function inspect(){
   const qa=k=>[...document.querySelectorAll(k)];
   const showing=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=="hidden";
   const page=globalThis.OrbitPage.inspect(),motion=globalThis.OrbitMotion?.inspect?.();
   const marked=qa("[data-o-region]").filter(showing).flatMap(el=>el.dataset.oRegion.split(/\s+/));
   const absent=(OrbitPage.current?.()||globalThis.OrbitPagePlan).visible.filter(k=>!marked.includes(k));
   const visible=qa("[data-o-type],.o-value,[data-o-number],.o-panel h2").filter(showing);
   const numeric=visible.filter(e=>e.matches("[data-o-number],.o-value,[data-o-type=number],[data-o-type=figure]")&&!e.hasAttribute("data-o-own"));
   const mismatched=numeric.filter(el=>{
     const s=getComputedStyle(el),first=f=>f.split(",")[0].replace(/["']/g,"").trim().toLowerCase();
     return first(s.fontFamily)!==first(s.getPropertyValue("--o-figure-font"));
   }).length;
   return {page,unseen:absent,reading:{roles:visible.length,numbers:numeric.length,overridden:mismatched},
     surfaces:globalThis.OrbitSurfaces.inspect(),motion};
 }
 // A chosen navigation is a hypothesis. Report its occupied space, actual
 // subject and viewport limits after the host and original controls have mounted.
 function fit(plan,result){
   const product=result.product,view=product?.structure,area=view?.workspace;
   if(!area||!plan.fit||result.state!=="page")return;
   const reading=plan.flow?.reading,first=plan.primary;
   const panel=globalThis.OrbitPrimaryNode?.(first)||[...document.querySelectorAll("[data-o-region]")].find(n=>
     n.dataset.oRegion.split(/\s+/).includes(first)&&n.getClientRects().length);
   const visible=panel?.getBoundingClientRect(),limit=plan.fit.minimum;
   const overflow=Math.max(0,document.documentElement.scrollWidth-innerWidth);
   const issue=overflow>1||result.blockers.some(i=>i.key===first&&
     /min-items|width|opening-|offscreen|overflow/.test(i.code));
   const active=document.querySelector("[data-o-shell]")?.dataset.oShell;
   product.fit={recommended:plan.fit.recommended,selected:plan.navigation,active,
     viewport:innerWidth,usable:area.used,minimum:limit,overflow,form:reading?.form,
     body:view.body?.type,subjectWidth:visible?Math.round(visible.width):null,
     complete:product.opening?.complete,usableItems:product.opening?.usable,
     status:issue?"failed":!visible||!view.body||!active||product.opening?.status==="unverified"?"unverified":"observed"};
   if(overflow>1)result.blockers.push({key:first,code:"page-overflow"});
 }
 // Included once in page.js. The host owns selection and all business writes.
 function interactions(){
   const d=document,all=(s,root=d)=>Array.from(root.querySelectorAll(s));
   const visible=e=>!!(e?.getClientRects().length&&!e.closest("[hidden],[inert],[aria-hidden=true]")&&
     getComputedStyle(e).visibility==="visible"&&getComputedStyle(e).opacity!=="0");
   const item="[data-o-item]",control="button,a,input,select,textarea,summary,label,[contenteditable],[role=button],[role=link],[role=checkbox],[tabindex],[data-o-write],[data-o-own]";
   function choice(row){
     if(!row?.dataset.oItem||row.matches(control)||row.closest("[data-o-blocked],[data-o-own],[inert],[aria-disabled=true]"))return;
     const triggers=all("button[aria-controls][data-o-choice]",row).filter(b=>b.closest(item)===row);
     if(triggers.length!==1)return;
     const b=triggers[0],panel=d.getElementById(b.getAttribute("aria-controls"));
     if(b.type!=="button"||b.matches(":disabled,[aria-haspopup],[popovertarget]")||
       b.closest("[aria-disabled=true],[data-o-write],[data-o-own]")||b.dataset.oActionId!==row.dataset.oItem||
       !panel||row.contains(panel)||panel.contains(row)||panel.matches("dialog,[role=dialog],[popover]"))return;
     // aria-controls and the inferred relationship never grant permission to click.
     return {b,panel};
   }
   const style=d.createElement("style");
   style.textContent=`
   :where(.o-page,[data-o-region]) :is(th,[role=columnheader],[data-o-label]){text-wrap:balance;word-break:keep-all;overflow-wrap:anywhere}
   [data-o-pick]{cursor:pointer;border-radius:0!important;box-shadow:none!important;border-inline-start-color:transparent!important}
   [data-o-pick]:hover{background-color:var(--hover,Canvas)}
   [data-o-pick=on]{background-color:var(--o-pick-bg,color-mix(in srgb,var(--brand,Highlight) 9%,var(--surface,Canvas)))!important}
   [data-o-pick=on] [aria-pressed=true]{font-weight:650;text-decoration:underline;text-underline-offset:.28em}
   [data-o-pick]:has(:focus-visible){outline:2px solid var(--brand,Highlight);outline-offset:-2px}
   [data-o-pick]:active{background-color:var(--selected,Highlight)!important}
   @media(prefers-reduced-motion:no-preference){[data-o-pick]{transition:background-color .14s ease}}`;
   d.head.append(style);
   const owned=new WeakSet();
   function refresh(){
     for(const row of all(item)){
       const link=choice(row);
       if(!link){
         if(row.hasAttribute("data-o-pick")){
           row.removeAttribute("data-o-pick");
           for(const b of all("[aria-pressed]",row))if(owned.delete(b))b.removeAttribute("aria-pressed");
         }
         continue;
       }
       const {b,panel}=link,on=panel.dataset.oSelectedId===row.dataset.oItem;
       row.dataset.oPick=on?"on":"off";
       if(!b.hasAttribute("aria-pressed")||owned.has(b)){owned.add(b);if(b.getAttribute("aria-pressed")!==String(on))b.setAttribute("aria-pressed",String(on))}
     }
   }
   let pending=false;
   new MutationObserver(records=>{
     if(pending||records.every(r=>r.type==="childList"&&![...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1)))return;
     pending=true;requestAnimationFrame(()=>{pending=false;refresh()});
   }).observe(d.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:["data-o-selected-id","data-o-item","data-o-action-id","aria-controls","disabled","aria-disabled","data-o-blocked","data-o-choice","data-o-write","data-o-own","data-o-route"]});
   refresh();
   d.addEventListener("click",e=>{
     const row=e.target.closest?.(item);
     if(!row||e.defaultPrevented||e.button||e.metaKey||e.shiftKey||e.ctrlKey||e.altKey||e.target.closest(control)||!getSelection()?.isCollapsed)return;
     const link=choice(row);
     if(!link||!visible(link.b))return;
     const {b,panel}=link,id=row.dataset.oItem;
     b.click();
     // Preserve a deliberate focus transfer by the host, including mobile back.
     requestAnimationFrame(()=>{
       if(d.activeElement!==d.body)return;
       const current=all("[data-o-pick]").find(r=>r.dataset.oItem===id&&choice(r)?.panel.id===panel.id);
       const dest=current&&choice(current).b;
       if(visible(dest))dest.focus({preventScroll:true});
       else if(visible(d.getElementById(panel.id)))d.getElementById(panel.id).focus();
     });
   });
   function check(plan,out,options={}){
     const checks={},problems=[];
     const surface=["1.10.9","1.10.10","1.10.11","1.10.12"].includes(plan.intent?.productVersion)&&globalThis.OrbitSurface109?.()||d;
     const wanted=options?.selection;
     const background=surface!==d&&wanted?.panel&&!surface.contains(d.getElementById(wanted.panel));
     const want=background?null:wanted;
     const required=surface===d&&plan.flow?.behaviors?.length||surface.querySelector("[data-o-choice]"),job=plan.flow?.job;
     const add=(key,status)=>checks[key]=status==="matched"?"verified":status||"unverified";
     add("navigation",surface===d?out.page?.navigationEvidence?.status:"not-applicable");
     // A static scan can veto a layout, never certify interactions.
     if(out.visual)add("visual",out.visual.issues.length?"failed":"unverified");
     add("motion",["1.10.9","1.10.10","1.10.11","1.10.12"].includes(plan.intent?.productVersion)&&out.motion?.status==="verified"&&out.motion.waiting?.length?"partial":out.motion?.status);
     add("opening",surface===d&&plan.flow?.opening?out.product?.opening?.status:"not-applicable");
     add("facts",out.intent?.verification?.status);
     if(out.scopes)add("aggregates",out.scopes.blockers.length?"failed":
       out.scopes.checks.length&&out.scopes.checks.every(x=>x.status==="verified")?"verified":"unverified");
     // Observation may include author-owned choices. Never forward events to them.
     const linked=row=>{
       const auto=choice(row);
       if(auto)return auto.panel;
       if(!["1.10.9","1.10.10","1.10.11","1.10.12"].includes(plan.intent?.productVersion)||!row.matches("button[data-o-choice][aria-controls]")||
          row.closest("[data-o-write],[aria-disabled=true],:disabled,[inert]"))return;
       const el=d.getElementById(row.getAttribute("aria-controls"));
       if(el&&!row.contains(el)&&!el.contains(row)&&!el.matches("dialog,[role=dialog],[popover]"))return el;
     };
     const rows=all(item,surface).filter(x=>surface.contains(linked(x)||null)),panels=[...new Set(rows.map(linked))].filter(visible);
     const evidence=(type,value,expected)=>{
       if(expected===undefined)return add(type,"unverified");
       if(value===undefined||value===null||!String(expected).trim()||String(value)!==String(expected)){
         problems.push(type);return add(type,"failed");
       }
       add(type,"verified");
     };
     if(want||required||panels.length){
       const panel=want?.panel?panels.find(e=>e.id===want.panel):panels.length===1?panels[0]:null;
       const group=rows.filter(r=>linked(r)===panel);
       const selected=group.filter(r=>r.hasAttribute("data-o-selected-id"));
       const row=selected.length===1?selected[0]:null;
       const key=row?.dataset.oItem;
       if(panel&&(selected.length>1||row&&(key!==panel.dataset.oSelectedId||row.dataset.oSelectedId!==key)))
         problems.push("binding");
       if(row&&[row.dataset.oSelect,row.dataset.oActionId].some(v=>v!==undefined&&v!==key))problems.push("binding");
       if(!want)add("selection",["empty","complete"].includes(out.states?.[job])?"not-applicable":"unverified");
       else{
         if(!selected.length&&panel)add("source","unverified");
         else evidence("source",key,want.id);
         evidence("detail",panel?.dataset.oSelectedId,want.id);
         const heading=panel&&all("[data-o-heading],h1,h2,h3,[role=heading]",panel).find(visible);
         const label=heading?.innerText.trim().replace(/\s+/g," ");
         if(want.title!==undefined)evidence("heading",label,String(want.title).trim().replace(/\s+/g," "));
         else if(!label||label===String(want.id)||heading.matches("[data-o-heading]"))evidence("heading",label,want.id);
         else if(!label.split(/[^\p{L}\p{N}_-]+/u).includes(String(want.id)))evidence("heading",null,want.id);
         else add("heading","unverified");
         // Inspect the full command group, including secondary targets without o-next.
         const active=x=>visible(x)&&!x.closest(":disabled,[aria-disabled=true],[inert]")&&getComputedStyle(x).pointerEvents!=="none";
         const marked=panel?all("[data-o-write],[data-o-next],[data-o-target-id]",panel).filter(active):[];
         const actions=[...new Set(marked.flatMap(a=>[a,...all(":scope>button[data-id],:scope>[role=button][data-id]",a.parentElement).filter(active)]))];
         if(actions.length||want.target!==undefined){
           const ids=actions.flatMap(a=>[a.dataset.oTargetId,a.dataset.id].filter(x=>x!=null));
           evidence("target",actions.length&&actions.every(a=>a.dataset.oTargetId||a.dataset.id)&&new Set(ids).size===1?ids[0]:null,want.target);
           if(actions.some(a=>a.dataset.oActionId&&key&&a.dataset.oActionId!==key))problems.push("action");
         }
         if(want.receipt!==undefined||want.result!==undefined||actions.length){
           const receipts=all("[data-o-receipt-id]",surface).filter(visible);
           const receipt=receipts.length===1?receipts[0]:null;
           evidence("receipt",receipt?.innerText.trim()?receipt.dataset.oReceiptId:null,want.receipt);
           if(want.result!==undefined)evidence("result",receipt?.innerText.trim(),want.result);
         }
       }
     }else add("selection",background?"unverified":"not-applicable");
     if(problems.length)for(const part of problems)out.blockers.push({key:job,code:"selection-"+part});
     for(const k of ["navigation","motion"])if(checks[k]==="failed"&&!out.blockers.some(x=>x.code===k))out.blockers.push({key:job,code:k});
     if(Object.values(out.states||{}).some(s=>["loading","error","detail"].includes(s)))add("list","unverified");
     const statuses=Object.values(checks).filter(s=>s!=="not-applicable");
     const status=out.blockers.length||statuses.includes("failed")?"failed":!statuses.length?"not-applicable":
       statuses.every(s=>s==="verified")?"verified":statuses.every(s=>s==="unverified")?"unverified":"partial";
     out.delivery={status,checks};
     if(plan.trace){
       const {mounted=[],interactions=[]}=out.reuse||{};
       out.trace={route:plan.route,...plan.trace,observed:{surface:out.intent?.observed?.surface,variables:out.intent?.observed?.variables,
           paint:out.intent?.observed?.paint,alignment:out.alignment,
           ...(out.product?.reading?{reading:out.product.reading}:{}),...(out.scopes?{counts:out.scopes.checks}:{})}};
       if(["1.10.10","1.10.11","1.10.12"].includes(plan.intent?.productVersion)&&out.reuse){
         Object.assign(out.trace,{origin:out.reuse.origin??plan.route,state:out.reuse.state},OrbitReuse197.trace(out.reuse));
       }else out.trace.controls=(plan.candidates||[]).map(({key,id,retained,mode,sharedWith})=>{
           const visible=mounted.some(x=>x.id===id&&x.key===key&&x.visible&&x.integrity);
           const used=interactions.some(x=>x.id===id&&x.key===key);
           return {key,id,retained,mode,sharedWith,visible,used};
         });
     }
   }
   globalThis.OrbitInteraction={refresh,check};
 }
 function bundle(page){
   if(!page)throw Error("--page-out 需要页面版简报");
   if(page.navigation==="host")return "/* 宿主继续控制布局与弹层 */\n";
   const fs=require("node:fs"),read=k=>fs.readFileSync(require.resolve("./"+k+".js"),"utf8");
   if(page.regions){
     const clean=({decisions,conflicts,...data})=>data;
     const runtime=clean(page);
     if(page.routes)runtime.routes=page.routes.map(clean);
     const foundation=["1.10.7","1.10.8","1.10.9","1.10.10","1.10.11","1.10.12"].includes(page.intent?.productVersion);
     const interactive=["1.10.6","1.10.7","1.10.8","1.10.9","1.10.10","1.10.11","1.10.12"].includes(page.intent?.productVersion);
     const owner=["1.10.10","1.10.11","1.10.12"].includes(page.intent?.productVersion)&&page.reuse;
     const aggregate=[page,...(page.routes||[])].some(p=>p.intent?.aggregates);
     const config=JSON.stringify(runtime).replace(/</g,"\\u003c");
     return "globalThis.OrbitPagePlan="+config+";\n"+read("page-shell")+"\n;"+read("surfaces")+"\n;"+read("page-inspect")+
       (page.intent?.productVersion?"\n;"+read("page-suite"):"")+
       (page.reuse?"\n;"+read("page-reuse"):"")+
       (page.intent?"\n;"+read("page-intent"):"")+
       (foundation?"\n;"+read("visual-guard"):"")+
       (interactive?"\n;("+interactions.toString()+")();":"")+
       "\n;globalThis.OrbitCheck=function(){const source=OrbitPage.current?.()||OrbitPagePlan;const plan="+(owner?"OrbitReuse197.owner(source)":"source")+";"+
       "const result=OrbitInspect196(("+inspect.toString()+")(),plan,document,arguments[0]);"+
       (page.reuse?"const current={...plan,states:result.states,reuse:plan.reuse??OrbitPagePlan.reuse};result.reuse=OrbitReuse197("+
         (owner?"{...source,states:result.states}":"current")+");":"")+
       (page.intent?"result.intent=OrbitIntent198({...current,intent:plan.intent??OrbitPagePlan.intent},result.reuse,arguments[0]);":"")+
       (page.intent?.productVersion?"result.product=OrbitPage.review(plan,result,arguments[0]);":"")+
       (["1.10.1","1.10.2","1.10.3","1.10.4","1.10.5","1.10.6","1.10.7","1.10.8","1.10.9","1.10.10","1.10.11","1.10.12"].includes(page.intent?.productVersion)?
        "result.blockers=[...result.issues,...result.intent.issues,...result.reuse.issues];"+
        "if(result.intent.verification?.status==='failed')result.blockers.push({code:'expectation'});":"")+
       (aggregate?"if(plan.intent?.aggregates&&result.state==='page'){result.scopes=("+require("./reading-scope").inspect.toString()+")(document,plan.intent.aggregates,arguments[0]?.records);result.blockers.push(...result.scopes.blockers);}":"")+
       (foundation?"result.visual=OrbitVisual.check();result.blockers.push(...result.visual.issues);":"")+
       (page.fit?"("+fit.toString()+")(plan,result);":"")+
       (interactive?"OrbitInteraction.check(plan,result,arguments[0]);":"")+
       (page.intent?.productVersion&&require("./regional-match").route({version:page.intent.productVersion}).authored?"result.journey={status:'unverified',runner:'scripts/verify-page.cjs',stages:['first','retest']};":"")+
       "return result};\n";
   }
   const {navigation,layout,ratio,density,visible}=page;
   return "globalThis.OrbitPagePlan="+JSON.stringify({navigation,layout,ratio,density,visible})+";\n"+
     read("page-shell")+"\n;"+read("surfaces")+"\n;globalThis.OrbitCheck="+inspect.toString()+";\n";
 }
 const api={resolve,css,bundle};
 if(node)module.exports=api;else globalThis.OrbitPageDesigner=api;
})();

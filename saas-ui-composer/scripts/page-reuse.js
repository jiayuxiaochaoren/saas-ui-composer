// Read one active surface. Never return field values, text or business records.
(() => {
  "use strict";
  const mark = "[data-o-region]", instance = "[data-orbit-native],[data-orbit-item]";
  const within = (root,q) => [...(root.matches?.(q) ? [root] : []), ...root.querySelectorAll(q)];
  const keys = el => el?.dataset.oRegion?.trim().split(/\s+/).filter(Boolean) || [];
  const rendered = el => !!el && !el.closest("dialog:not([open]),[hidden],[aria-hidden=true]") &&
    !!el.getClientRects().length && (el.checkVisibility ?
      el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}) : getComputedStyle(el).visibility === "visible");
  function visible(el) {
    if (!rendered(el)) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  const overlay="dialog[open],[role=dialog],[role=alertdialog],[data-o-overlay]";
  const detailed=plan=>["1.10.10","1.10.11","1.10.12"].includes(plan?.intent?.productVersion);
  // Document-local identities do not depend on a field's name or business value.
  const identities=new WeakMap();
  let serial=0;
  function identity(node){
    if(!identities.has(node))identities.set(node,++serial);
    return identities.get(node);
  }
  const foundation=plan=>["1.10.7","1.10.8","1.10.9","1.10.10","1.10.11","1.10.12"].includes(plan?.intent?.productVersion);
  // A shared action can be opened from any page. Never join two routes just
  // because they have a region with the same key. A picker is part of its form.
  function surfacePlan(plan,modal,issues){
    const routes=plan.routes||globalThis.OrbitPagePlan?.routes;
    if(!modal||!foundation(plan)||!routes?.length)return plan;
    const nodes=within(modal,mark).filter(rendered);
    const names=new Set(nodes.flatMap(keys));
    const owners=new Set([modal,...nodes].map(n=>n.dataset.oOwnerRoute).filter(Boolean));
    const possible=routes.filter(p=>p.regions.some(r=>names.has(r.key)));
    if(!owners.size&&!possible.some(p=>p.regions.some(r=>names.has(r.key)&&r.relation==="action")))return plan;
    const matches=owners.size?(names.size?possible:routes).filter(p=>owners.has(p.route)):possible;
    if(matches.length===1&&owners.size<=1)return matches[0].route===plan.route?plan:
      detailed(plan)?{...matches[0],states:plan.states}:matches[0];
    issues?.push({code:matches.length?"ambiguous-region":"unknown-owner-route"});
    return {...plan,regions:[],candidates:[],reuse:[],...(detailed(plan)?{route:null,trace:{}}:{})};
  }
  function fieldFor(el,row){
    if(!row?.fields)return;
    const input=el.querySelector("select[name],input[name]");
    if(!input?.form)return;
    const target=el.closest("[data-o-target]")?.dataset.oTarget;
    const type=input.localName==="select"?"select":input.dataset.kind||input.type;
    const same=row.fields.filter(f=>f.type===type);
    const single=same.length===1&&input.form.querySelectorAll(input.localName==="select"?"select":'input[type="'+input.type+'"]').length===1;
    return same.find(f=>(!target||f.target===target)&&
      (f.name===input.name||f.source==="task"&&(!!target||single)));
  }
  function targetFor(el,plan,key,id){
    const row=plan.reuse?.find(p=>p.key===key&&p.id===id);
    if(row?.fields)return fieldFor(el,row)?.target;
    if(!detailed(plan))return;
    // An extra original may declare a known field role. Never echo arbitrary DOM values.
    const role=el.closest("[data-o-target]")?.dataset.oTarget;
    if(role&&plan.regions?.find(r=>r.key===key)?.fieldRoles?.includes(role))return role;
  }

  // Evidence is local to this document and route. A real user gesture must
  // cause an event from the same intact library instance. Never retain detail.
  const interactions = new Map();
  if (globalThis.document && Array.isArray(globalThis.OrbitPagePlan?.candidates)) {
    const gestures = new WeakMap();
    for (const type of ["click","input","change","keydown"]) document.addEventListener(type,e=>{
      if (!e.isTrusted) return;
      const el=e.composedPath().find(node=>globalThis.OrbitUI?.identify?.(node));
      if (!el || !visible(el) || el.closest("[inert]")) return;
      gestures.set(el,e);
      setTimeout(()=>{if(gestures.get(el)===e)gestures.delete(el)},0);
    },true);
    for (const type of ["select","change","input","request","navigate","open","close","dismiss","reset","clear","download"])
      document.addEventListener("orbit:"+type,e=>{
        const el=e.target;
        if(!gestures.get(el)?.eventPhase)return;
        const source=globalThis.OrbitPage?.current?.()||OrbitPagePlan;
        const layer=detailed(source)?globalThis.OrbitSurface109?.():el.closest(overlay);
        if(layer&&!layer.contains(el))return;
        const plan=surfacePlan(source,layer);
        const id=globalThis.OrbitUI?.identify?.(el),names=keys(el.closest(mark));
        const key=plan.reuse?.find(p=>p.id===id&&names.includes(p.key))?.key||
          plan.regions?.find(r=>names.includes(r.key))?.key;
        const native=el.hasAttribute("data-orbit-native");
        if(!key||!id||id!==(native?el.dataset.orbitNative:el.dataset.orbitItem))return;
        const target=targetFor(el,plan,key,id);
        const scope=detailed(plan)?{instance:identity(el),surface:identity(layer||document)}:{};
        const route=plan.route??null,token=JSON.stringify([route,key,id,type,target,scope]);
        if(interactions.has(token))return;
        try {
          const verify=el[Symbol.for(native?"orbit.native.integrity":"orbit.original.integrity")];
          if(verify?.(new WeakMap())!==true)return;
        }catch{return}
        interactions.set(token,{route,key,id,type,...scope,...(target?{target}:{})});
        if(detailed(plan)&&interactions.size>1024)interactions.delete(interactions.keys().next().value);
      },true);
  }

  // DOM evidence is a prompt to check capability, data and events, never proof of a match.
  const patterns = [
    ["ui-table","table","table,[role=table],[role=grid]"],
    ["list-pagination","pagination",".pager,.pages,.pagination,[data-pagination],nav[aria-label*=分页],nav[aria-label*=pagination i]"],
    ["ui-search","search",'input[type=search],[role=searchbox],[role=search] input:not([type=hidden])'],
    ["ui-segment","segment","[role=tablist],.tabs,.segment,[data-tabs]"],
    ["ui-select","select","select:not([multiple])"],
    ["ui-progress","progress","progress,[role=progressbar]"],
    ["ui-field","field",'input[type=date],input[type=time],input[type=datetime-local],input[type=number]']
  ];
  const controls = patterns.map(p=>p[2]).join(",") + ",:first-child:not([data-o-item]) + [data-o-item] + [data-o-item]";
  function evidence(el) {
    const pattern = patterns.find(p=>el.matches(p[2]));
    if (pattern) {
      const [id,capability,selector] = pattern;
      if (el.parentElement?.closest(selector)) return;
      const buttons = capability === "pagination" ? "button,a,[role=button]" :
        capability === "segment" ? "button,[role=tab]" : null;
      if (buttons && ![...el.querySelectorAll(buttons)].some(visible)) return;
      const evidence = buttons ? (capability === "pagination" ? "page-controls" : "tab-group") :
        el.localName === "input" ? "input-"+el.type : el.localName;
      return {id,capability,evidence};
    }
    // A repeated multi-column grid with a separate header can be a hand-built table.
    const head = el.parentElement.firstElementChild;
    if (el.childElementCount < 3 || el.childElementCount !== head.childElementCount || !visible(el.previousElementSibling) ||
        !visible(head) || getComputedStyle(el).display !== "grid" || el.closest("table,[role=table],[role=grid]")) return;
    return {id:"ui-table",capability:"table",evidence:"grid-rows"};
  }

  // State is a host assertion, never inferred from whichever control happened to mount.
  const views = new Map([["table","ui-table"],["queue","ui-work-queue"],["trace","ui-trace"]]);
  const bodyIds = new Set(views.values());
  function conditions(plan,areas,modal,issues) {
    const required=[],inactive=[],selected=new Map(),multiple=new Set(),emptyPages=new Set();
    const planned=plan.reuse||[];
    for(const key of new Set(planned.map(r=>r.key))){
      const region=plan.regions.find(r=>r.key===key), list=planned.filter(r=>r.key===key);
      const owners=areas.get(key)||[];
      const states=new Set(owners.map(n=>n.closest("[data-o-state]")?.dataset.oState));
      const surface=plan.states?.[key],alternate=["empty","complete","loading","error"].includes(surface);
      const mode=states.size===1&&!region?.state&&list.some(r=>bodyIds.has(r.id))?views.get([...states][0]):null;
      if(mode)selected.set(key,mode);
      const count=owners.find(n=>n.hasAttribute("data-o-total")||n.hasAttribute("data-o-size"));
      let single=false,zero=false;
      if(count&&list.some(r=>r.id==="list-pagination")){
        const {oTotal:t,oSize:s}=count.dataset;
        if(/^\d+$/.test(t)&&/^\d+$/.test(s)&&Number.isSafeInteger(+t)&&Number.isSafeInteger(+s)&&+s>0){
          single=+t<=+s;zero=+t===0;
          if(!single)multiple.add(key);
        }else issues.push({key,id:"list-pagination",code:"pagination-state"});
      }
      for(const {id,capability,fields} of list){
        const reason=!owners.length?"scope":region?.state&&!states.has(region.state)?"state":
          alternate&&(bodyIds.has(id)||id==="list-pagination")?surface:
          surface==="detail"&&id==="list-pagination"?"detail":
          mode&&bodyIds.has(id)&&mode!==id?"view":
          mode==="ui-trace"&&modal&&region?.relation==="main"&&["ui-search","ui-filters","ui-segment"].includes(id)?"background":
          id==="list-pagination"&&(mode&&mode!=="ui-table"||single)?"pagination":null;
        if(zero&&id==="list-pagination"&&reason==="empty")emptyPages.add(key);
        if(reason)inactive.push({key,id,capability,reason});
        else if(fields)for(const {target} of fields)required.push({key,id,capability,target});
        else required.push({key,id,capability});
      }
      if(mode&&!alternate&&!list.some(r=>r.id===mode))required.push({key,id:mode,capability:
        mode==="ui-work-queue"?"work-queue":mode==="ui-trace"?"trace-records":"table"});
    }
    return {required,inactive,selected,multiple,emptyPages};
  }

  // Reconcile decisions against nodes examined on this surface, not against
  // counts. A host can own a face while its planned original is still absent.
  const roleControls=new Map([
    ["multi-select","input[type=checkbox],select[multiple],[role=checkbox],[role=option],button[aria-pressed]"],
    ["search","input:not([type=hidden]),[role=searchbox]"],
    ["select","select,[role=combobox],[aria-haspopup=listbox],[role=option]"],
    ["filters","input,select,button,[role=button],[role=combobox],[role=tab]"],
    ["segment","button,[role=tab],[role=button],input[type=radio]"],
    ["pagination","button,a[href],[role=button]"]
  ]);
  function reconcile(plan,result,records,emptyPages){
    const {mounted,interactions,active,issues}=result;
    const actual=m=>m.visible&&m.integrity;
    const attributed=(event,m)=>actual(m)&&event.instance===m.instance&&event.key===m.key&&
      event.id===m.id&&event.target===m.target;
    result.unattributed=interactions.filter(e=>!mounted.some(m=>attributed(e,m)));
    const ownership=result.ownership=[];
    const choices=plan.intent?.adapt||[],requested=plan.candidates||[];
    const rows=[...requested,...choices.filter(a=>!a.id&&a.mode==="parts")];
    for(const p of [...plan.reuse||[],...mounted]){
      if(!rows.some(r=>r.key===p.key&&r.id===p.id))rows.push(p);
    }
    for(const row of rows){
      const {key,id,capability,requiredBehaviors}=row;
      if(result.state!=="page"&&!active.includes(key))continue;
      const region=records?.get(key),adapt=choices.find(a=>a.key===key&&a.capability===capability);
      const candidate=requested.includes(row),replacement=["parts","custom"].includes(row.mode);
      const planned=plan.reuse?.some(r=>r.key===key&&r.id===id);
      const strategy=row.strategy||({custom:"custom",parts:"behavior",inline:"appearance"})[row.mode]||"whole";
      const alternate=["empty","complete","loading","error","detail","folded"].includes(plan.states?.[key]);
      const custom=region?.custom.filter(c=>c.node.dataset.oCustom.split(/\s+/).includes(capability))||[];
      const control=roleControls.get(capability);
      const hosts=custom.map(({node,fields,...data})=>({node:identity(node),...data,
        ...(control?{action:fields.some(n=>n.matches(control))}:{})}));
      const reason=!!row.why?.trim()&&(!candidate||!!(row.gap?.kind&&row.gap?.field&&row.gap?.check?.trim()));
      const task=plan.intent?.subject;
      const needsAction=!alternate&&(!!control||requiredBehaviors?.includes("row-select")||
        plan.states?.[key]!=="readonly"&&task?.key===key&&task.action&&["table","work-queue","detail","master-detail"].includes(capability));
      const supports=hosts.some(h=>h.content&&(!needsAction||h.action));
      const parts=(adapt?.parts||[]).map(part=>({id:part,instances:mounted.filter(m=>m.key===key&&m.id===part&&actual(m)).map(m=>m.instance)}));
      // A verified zero-result pager satisfies the part without becoming a visible instance.
      const validParts=row.mode!=="parts"||!!parts.length&&parts.every(p=>p.instances.length||
        p.id==="list-pagination"&&emptyPages.has(key)&&
        mounted.some(m=>m.key===key&&m.id===p.id&&m.integrity&&m.empty));
      for(const {target} of row.fields||[{}]){
        const same=m=>m.key===key&&m.id===id&&(!target||m.target===target);
        const live=mounted.filter(m=>same(m)&&actual(m));
        const absent=["missing","hidden"].includes(plan.states?.[key]);
        const inactive=!absent&&(result.inactive.find(m=>m.key===key&&m.id===id)?.reason||
          (!active.includes(key)?"scope":mounted.some(m=>same(m)&&m.empty&&m.integrity)&&!result.missing.some(same)?"empty":null));
        let owner;
        if(live.length)owner=strategy==="appearance"?"appearance":"whole";
        else if(inactive||alternate&&replacement&&!hosts.some(h=>h.content))owner="inactive";
        else if(absent)owner="missing";
        else if(replacement&&reason&&supports&&validParts)owner=row.mode==="parts"?"behavior":"custom";
        else if(planned||replacement)owner="missing";
        else owner="candidate";
        if(owner==="missing"&&replacement&&active.includes(key)){
          const code=!reason?"replacement-reason":!validParts?"replacement-parts":
            needsAction&&hosts.some(h=>h.content)?"replacement-action":"replacement-content";
          issues.push({key,id,code});
        }
        ownership.push({key,id,capability,...(target?{target}:{}),candidate,planned:!!planned,strategy,owner,
          instances:live.map(m=>m.instance),used:live.some(m=>interactions.some(e=>attributed(e,m))),
          ...(inactive?{inactive}:{}),...(requiredBehaviors?{requiredBehaviors}:{}),
          ...(hosts.length||replacement?{hosts,reason,...(row.gap?{gap:row.gap.kind}:{}),needsAction}:{}),
          ...(parts.length?{parts}:{})});
      }
    }
  }

  globalThis.OrbitReuse197 = (plan,root=document) => {
    const scoped=["1.10.9","1.10.10","1.10.11","1.10.12"].includes(plan?.intent?.productVersion)&&globalThis.OrbitSurface109;
    const overlays = scoped?[]:within(root,overlay).filter(el=>rendered(el)&&
      !(foundation(plan)&&el.matches(".oe-pop")&&globalThis.OrbitUI?.identify?.(el.closest("[data-orbit-native]"))));
    const modal = scoped?scoped(root):overlays.findLast(el=>el.contains(el.ownerDocument.activeElement)) || overlays.at(-1);
    const scope = modal || root;
    const state = !modal ? "page" : modal.matches("[data-o-overlay=drawer],[data-o-drawer]") ? "drawer" : "dialog";
    const active = new Set(), mounted = [], missing = [], issues = [], suggestions = [];
    const origin=plan.route;
    plan=surfacePlan(plan,modal,issues);
    const adaptive=["1.10.3","1.10.4","1.10.5","1.10.6","1.10.7","1.10.8","1.10.9","1.10.10","1.10.11","1.10.12"].includes(plan?.intent?.productVersion);
    const current=adaptive||["1.10.1","1.10.2"].includes(plan?.intent?.productVersion),areas=new Map();
    const actions = new Set(plan?.regions?.filter(r=>r.relation==="action").map(r=>r.key));
    for (const el of within(scope,mark)) if (rendered(el)) {
      for (const key of keys(el)) {
        if (actions.has(key) && el.matches("button,a,[aria-haspopup=dialog]")) continue;
        active.add(key);
        if(current){
          if(!areas.has(key))areas.set(key,[]);
          areas.get(key).push(el);
        }
      }
    }
    const activation=current?conditions(plan,areas,modal,issues):null;
    const targets = activation?.required??(plan?.reuse || []).filter(r=>active.has(r.key));
    function owner(el,id) {
      const area = el.closest(mark);
      const names = area && scope.contains(area) ? keys(area) : [];
      return targets.find(r=>r.id===id && names.includes(r.key))?.key || names[0] || null;
    }

    // Only outer instances count. Native originals also contain data-orbit-item
    // descendants. The runtime verifies shared stylesheet rules once per snapshot.
    const checked = new WeakMap(), originals = new Set();
    for (const el of within(scope,instance)) {
      if (el.parentElement?.closest(instance)) continue;
      const native = el.hasAttribute("data-orbit-native");
      const label = native ? el.dataset.orbitNative : el.dataset.orbitItem;
      const id = globalThis.OrbitUI?.identify?.(el);
      const key = owner(el,id || label);
      if (!id) {
        if (visible(el)) issues.push({key,id:label,code:"unverified-instance"});
        continue;
      }
      originals.add(el);
      const mode = native ? "native" : "mount";
      const tree = native ? el : el.shadowRoot;
      const content = tree?.querySelector(".original-root .lib-group,[data-workflow]");
      const verify = el[Symbol.for(native ? "orbit.native.integrity" : "orbit.original.integrity")];
      let integrity = false, empty = false;
      try {
        const zero = id === "list-pagination" && el[Symbol.for("orbit.pagination.empty")]?.(content);
        empty = zero === true && !content.hasChildNodes();
        integrity = label === id && zero !== null && (zero ? empty : !!content?.childElementCount) && verify?.(checked) === true;
      }
      catch { /* Detached or unreadable styles cannot pass verification. */ }
      const shown = visible(el) && visible(content) && [...content.children].some(visible);
      const target=targetFor(el,plan,key,id);
      mounted.push({key,id,mode,visible:shown,integrity,...(detailed(plan)?{instance:identity(el)}:{}),
        ...(target?{target}:{}),...(empty && integrity ? {empty:true} : {})});
      if (!integrity) issues.push({key,id,code:"modified-original"});
      if (shown&&bodyIds.has(id)&&activation?.selected.has(key)&&activation.selected.get(key)!==id)
        issues.push({key,id,code:"view-state"});
    }
    // Repeated pressed buttons with numeric readouts warrant review even without
    // hand-authored tab classes. A single snapshot cannot establish exclusivity.
    if(foundation(plan)){
      const selector=':is(button,[role=button])[aria-pressed]:has([data-o-number],[data-o-type=number])';
      for(const group of new Set(within(scope,selector).map(el=>el.parentElement))){
        if(!group||group.closest(instance)||group.matches(patterns[3][2]))continue;
        const rows=Array.from(group.children).filter(el=>el.matches(selector)&&visible(el));
        if(rows.length<2||rows.filter(el=>el.getAttribute("aria-pressed")==="true").length>1)continue;
        const key=owner(group,"ui-segment");
        if(key&&plan.regions.some(r=>r.key===key))
          suggestions.push({key,id:"ui-segment",capability:"segment",evidence:"count-buttons",count:rows.length});
      }
    }
    const handwritten=new Set();
    for (const el of within(scope,controls)) {
      if (originals.has(el.closest("[data-orbit-native]")) || !visible(el)) continue;
      const match = evidence(el);
      if (!match) continue;
      const key = owner(el,match.id);
      if(adaptive){
        const region=plan.regions.find(r=>r.key===key);
        if(!region||keys(el.closest(mark)).length>1&&!targets.some(t=>t.key===key&&t.id===match.id))continue;
        const state=el.closest("[data-o-state]")?.dataset.oState;
        if(region.state&&state!==region.state)continue;
        if(state&&(region.state||views.has(state)))match.state=state;
        const choice=["select","segment"].includes(match.capability);
        const controls=(plan.candidates||[]).filter(c=>c.key===key);
        const known=cap=>controls.some(c=>c.capability===cap);
        const operation=el.closest("[data-o-operation]")?.dataset.oOperation;
        if(choice&&["select","segment","filters"].includes(operation))match.operation=operation;
        if(choice&&(match.operation==="filters"||!match.operation&&!known(match.capability)&&
           (known("filters")||match.capability==="select"&&known("table")&&region.relation!=="action"))){
          match.id="ui-filters";match.capability="filters";
        }
        const target=el.closest("[data-o-target]")?.dataset.oTarget;
        if(target&&(/^(record|resource|order|project|station|product|account|customer|candidate|run|group|stage|time|owner|site|category|variant|query|value|metric)$/.test(target)||region.fieldRoles?.includes(target)))match.target=target;
        if(foundation(plan)&&!match.target&&region.fieldRoles?.includes(el.name))match.target=el.name;
        handwritten.add(key+"/"+match.id);
        // Planned replacements retain their original gap. Missing mounts are
        // still reported below, but neither is a new request for the compiler.
        if(controls.some(c=>(c.id===match.id||c.capability===match.capability)&&
          (!c.fields||!match.target||c.fields.some(f=>f.target===match.target))))continue;
      }
      const existing = suggestions.find(s=>s.key===key && s.id===match.id &&
        (adaptive?s.state===match.state&&s.target===match.target&&s.operation===match.operation:s.evidence===match.evidence));
      if (existing) existing.count++;
      else suggestions.push({key,...match,count:1});
    }
    for (const {key,id,capability,target} of targets) {
      const same = r=>r.key===key && r.id===id && (!target||target===r.target);
      const matches = mounted.filter(same);
      if (matches.some(r=>(r.visible || r.empty&&!activation?.multiple.has(key)) && r.integrity)) continue;
      missing.push({key,id,capability,...(target?{target}:{})});
      if (adaptive?handwritten.has(key+"/"+id):suggestions.some(same)) issues.push({key,id,code:"handwritten"});
      else if (!issues.some(same)) issues.push({key,id,code:matches.length ? "hidden-instance" : "missing-instance"});
    }
    const result={state,active:[...active],mounted,missing,issues,suggestions};
    if(activation)Object.assign(result,{required:activation.required,inactive:activation.inactive});
    if(Array.isArray(plan?.candidates)){
      // The plan keeps human rationale. Runtime reports contain role IDs only.
      if(origin&&origin!==plan.route&&(plan.route||detailed(plan)))result.origin=origin;
      if(plan.route){
        result.route=plan.route;
        for(const row of suggestions)row.route=plan.route;
      }
      const roles=fields=>fields?{fields:fields.map(({target,type,source})=>({target,type,source}))}:{};
      result.candidates=plan.candidates.map(({key,id,capability,source,mode,retained,gap,fields,sharedWith})=>
        ({key,id,capability,source,mode,retained,...roles(fields),...(gap?{gap:gap.kind}:{}),
          ...(detailed(plan)&&sharedWith?{sharedWith}:{})}));
      result.planned=(plan.reuse||[]).map(({key,id,capability,fields})=>({key,id,capability,...roles(fields)}));
      result.interactions=[...interactions.values()].filter(entry=>entry.route===(plan.route??null)&&
        (!detailed(plan)||entry.surface===identity(scope)&&(active.has(entry.key)||["1.10.11","1.10.12"].includes(plan.intent?.productVersion))))
        .map(({route,surface,...event})=>event);
      if(["1.10.11","1.10.12"].includes(plan.intent?.productVersion))
        reconcile(plan,result,globalThis.OrbitInspect196?.takeRegions?.(plan.states),activation.emptyPages);
    }
    return result;
  };
  globalThis.OrbitReuse197.owner=plan=>surfacePlan(plan,globalThis.OrbitSurface109?.());
  globalThis.OrbitReuse197.identity=identity;

  // Keep unused recommendations. A remount creates a new instance, so an event
  // on a destroyed control is still in the history but never credited to its successor.
  globalThis.OrbitReuse197.trace=reuse=>{
    const {active,state,planned=[],candidates=[],mounted,interactions=[]}=reuse;
    const slots=new Map();
    const token=({key,id,target})=>JSON.stringify([key,id,target]);
    function record(row,kind){
      if(state!=="page"&&!active.includes(row.key))return;
      for(const {target} of row.fields||[{}]){
        const index=token({...row,target});
        if(!slots.has(index))slots.set(index,{key:row.key,id:row.id,...(target?{target}:{}),
          recommended:false,planned:false,added:false,mounted:false,visible:false,used:false});
        const slot=slots.get(index);
        slot[kind]=true;
        if(kind==="recommended"){
          const {source,mode,retained,sharedWith,gap}=row;
          Object.assign(slot,{source,mode,retained,sharedWith,gap,replaced:!retained&&["custom","parts"].includes(mode)});
        }
      }
    }
    for(const row of candidates)record(row,"recommended");
    for(const row of planned)record(row,"planned");
    const controls=[...slots.values()];
    for(const {key,id,target,instance,mode,visible,integrity} of mounted){
      const slot=slots.get(token({key,id,target}))||slots.get(token({key,id}));
      const row=slot&&!slot.mounted?slot:{key,id,...(target?{target}:{}),recommended:false,planned:false};
      if(row!==slot)controls.push(row);
      const used=integrity&&(!reuse.ownership||visible)&&interactions.some(e=>e.instance===instance&&e.key===key&&e.id===id&&e.target===target);
      Object.assign(row,{mounted:true,added:!row.planned,instance,mountMode:mode,integrity,visible,used,...(target?{target}:{})});
    }
    return {controls,interactions,...(reuse.ownership?{ownership:reuse.ownership,unattributed:reuse.unattributed}:{})};
  };
})();

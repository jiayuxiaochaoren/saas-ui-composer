// Snapshot only. Do not scroll, change focus, activate controls or collect object data.
(() => {
  "use strict";
  const mark = "[data-o-region]";
  const controls = "button,a[href],input,select,textarea,summary,[role=button],[role=option],[role=checkbox],[role=radio],[data-o-select]";
  const rows = "[data-o-row],[data-row],tbody>tr,li,[role=listitem],[role=option],[role=row]:not(:has([role=columnheader]))";
  const all = (root,q) => [...root.querySelectorAll(q)];
  const within = (root,q) => root.matches?.(q) ? [root,...all(root,q)] : all(root,q);
  const includes = (el,q) => el.matches(q) || !!el.querySelector(q);
  const keys = el => el.dataset.oRegion.trim().split(/\s+/);
  const rendered = el => el.getClientRects().length && !el.closest('[hidden],dialog:not([open])') &&
    (el.checkVisibility ? el.checkVisibility({opacityProperty:true,visibilityProperty:true}) : getComputedStyle(el).visibility === "visible");

  // A modal opened inside a component belongs to its own shadow tree.
  // Resolve the active surface afresh so closing it immediately restores its owner.
  const overlay="dialog[open],[role=dialog],[role=alertdialog],[data-o-overlay]";
  const parentOf=n=>n.parentElement||n.getRootNode().host;
  function surface(root=document) {
    const roots=[root], layers=[];
    for(const tree of roots){
      for(const n of within(tree,overlay))if(rendered(n)&&!n.closest("[aria-hidden=true]")&&
          !(n.matches(".oe-pop")&&globalThis.OrbitUI?.identify?.(n.closest("[data-orbit-native],[data-orbit-item]")||tree.host)))
        layers.push(n);
      for(const el of tree.querySelectorAll("*"))if(el.shadowRoot)roots.push(el.shadowRoot);
    }
    if(!layers.length)return;
    let active=(root.ownerDocument||root).activeElement;
    while(active?.shadowRoot?.activeElement)active=active.shadowRoot.activeElement;
    for(let n=active;n;n=parentOf(n))if(layers.includes(n))return n;
    return layers.findLast(n=>n.matches(":modal"))||layers.at(-1);
  }
  globalThis.OrbitSurface109=surface;

  // A toolbar may share the subject's key. Select one face for geometry
  // without dropping controls from the region's interaction checks.
  const current=["1.10.10","1.10.11","1.10.12"].includes(globalThis.OrbitPagePlan?.intent?.productVersion);
  function primary(key,nodes=within(surface()||document,mark)){
    const shown=n=>rendered(n)&&!n.closest("[aria-hidden=true],[inert]")&&n.getBoundingClientRect().width>0&&n.getBoundingClientRect().height>0;
    const owners=nodes.filter(n=>keys(n).includes(key)&&shown(n));
    const has=(n,q)=>within(n,q).some(el=>el.closest(mark)===n&&shown(el));
    const body="[data-o-item],[data-o-value],[data-o-result],[data-o-custom],table,[role=grid],[role=table]";
    return owners.find(n=>n.hasAttribute("data-o-primary"))||
      owners.find(n=>has(n,body)||within(n,"[data-orbit-item],[data-orbit-native]").some(el=>
        el.closest(mark)===n&&shown(el)&&["ui-table","ui-trend","ui-donut","ui-ranking","ui-trace"].includes(globalThis.OrbitUI?.identify?.(el))))||
      owners.find(n=>has(n,".o-panel,.panel,[data-o-face]"))||owners[0];
  }
  if(current)globalThis.OrbitPrimaryNode=primary;

  // Keep layout slots and painted faces separate. A stretched slot may contain
  // an intrinsically sized panel several wrappers (and a shadow root) below it.
  function faceOf(slot) {
    const trees=[slot],panel=".ui-frame>.panel,.o-panel,.panel,[data-workflow]";
    let face;
    for(const tree of trees){
      const explicit=within(tree,"[data-o-face]");
      if(explicit.length)return explicit.find(rendered);
      face??=within(tree,panel).find(rendered);
      for(const el of within(tree,"*"))if(el.shadowRoot)trees.push(el.shadowRoot);
    }
    return face||slot;
  }

  // Estimate the first text baseline from its line fragment and the rendered
  // font. No probe elements or style mutations are introduced during a check.
  function baseline(el,ctx) {
    const text=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),range=document.createRange();
    for(let n=text.nextNode();n;n=text.nextNode()){
      if(!n.data.trim()||!rendered(n.parentElement))continue;
      range.selectNodeContents(n);
      const r=range.getClientRects()[0];
      if(!r?.height)continue;
      const css=getComputedStyle(n.parentElement);
      ctx.font=css.font||css.fontSize+" "+css.fontFamily;
      const m=ctx.measureText(n.data.trim());
      if(Number.isFinite(m.fontBoundingBoxAscent))return r.top+m.fontBoundingBoxAscent;
    }
    return null;
  }

  function alignment(scope,issues,measured) {
    const groups=new Map(),report=[];
    let ctx;
    for(const slot of within(scope,"[data-o-equal]").filter(rendered)){
      const group=slot.dataset.oEqual.trim();
      if(!group)continue;
      const node=faceOf(slot),region=slot.closest(mark)||slot.querySelector(mark);
      const key=region?keys(region)[0]:null;
      if(!node||!node.clientHeight||!node.clientWidth){
        issues.push({key,code:"card-face"});
        continue;
      }
      const owner=slot.parentElement;
      if(!groups.has(owner))groups.set(owner,new Map());
      const rows=groups.get(owner);
      if(!rows.has(group))rows.set(group,[]);
      const {top,bottom,left,right}=node.getBoundingClientRect(),css=getComputedStyle(node);
      const title=within(node,"[data-o-title]").find(rendered);
      const heading=title||all(node,"h1,h2,h3,[role=heading]").find(rendered);
      const label=within(node,"[data-o-baseline]").find(rendered);
      const border=["Top","Right","Bottom","Left"].map(s=>parseFloat(css["border"+s+"Width"]));
      const card={key,top,bottom,left,right,border,title:heading?.getBoundingClientRect().top??null,
        baseline:label?baseline(label,ctx??=document.createElement("canvas").getContext("2d")):null,
        shadow:!!node.getRootNode().host};
      if(label&&card.baseline===null)issues.push({key,code:"card-baseline"});
      const scroll=axis=>measured&&["auto","scroll"].includes(css["overflow"+axis]);
      if(node.scrollWidth>node.clientWidth+1&&!scroll("X")||node.scrollHeight>node.clientHeight+1&&!scroll("Y"))
        issues.push({key,code:"card-overflow"});
      rows.get(group).push({card,rect:slot.getBoundingClientRect(),title:!!title});
    }
    for(const [owner,groupsByName] of groups)for(const items of groupsByName.values()){
      const rows=[];
      for(const item of items.sort((a,b)=>a.rect.top-b.rect.top)){
        const row=rows.find(([first])=>item.rect.top<first.rect.bottom-1);
        if(row)row.push(item);else rows.push([item]);
      }
      for(const row of rows){
        if(row.length<2)continue;
        row.sort((a,b)=>a.rect.left-b.rect.left);
        const cards=row.map(i=>i.card),key=cards[0].key;
        const delta=values=>values.length?Math.max(...values)-Math.min(...values):0;
        const top=delta(cards.map(c=>c.top)),bottom=delta(cards.map(c=>c.bottom));
        const gaps=cards.slice(1).map((c,i)=>c.left-cards[i].right);
        report.push({cards,top,bottom,gaps});
        if(top>1||bottom>1)issues.push({key,code:"card-alignment",top,bottom});
        if(delta(row.filter(i=>i.title).map(i=>i.card.title))>1)issues.push({key,code:"card-title"});
        if(delta(cards.map(c=>c.baseline).filter(v=>v!==null))>1)issues.push({key,code:"card-baseline"});
        const gap=owner?.dataset.oGap;
        if(gaps.some(g=>g< -1||gap!==undefined&&(!Number.isFinite(+gap)||Math.abs(g-Number(gap))>1)))
          issues.push({key,code:"card-gap"});
      }
    }
    return report;
  }

  // Intersect local scrollports, then sample the centre and four edges for occlusion.
  // A full box is a geometry check, not a guarantee that the text is legible.
  function measure(el) {
    const box = el.getBoundingClientRect();
    let l = Math.max(0,box.left), t = Math.max(0,box.top), r = Math.min(innerWidth,box.right), b = Math.min(innerHeight,box.bottom);
    const result = {width:Math.round(box.width),top:Math.round(box.top),inViewport:false,complete:false};
    if (r <= l || b <= t || !rendered(el)) return result;
    const tree = el.getRootNode();
    const topLayer=n=>n.matches(":modal")||current&&n.hasAttribute("popover")&&n.matches(":popover-open");
    for (let p = topLayer(el) ? null : parentOf(el); p && !p.matches("html,body"); p = parentOf(p)) {
      const css = getComputedStyle(p);
      if (css.overflowX !== "visible" || css.overflowY !== "visible") {
        const rect = p.getBoundingClientRect(), x = rect.left+p.clientLeft, y = rect.top+p.clientTop;
        if (css.overflowX !== "visible") { l = Math.max(l,x); r = Math.min(r,x+p.clientWidth); }
        if (css.overflowY !== "visible") { t = Math.max(t,y); b = Math.min(b,y+p.clientHeight); }
      }
      if (topLayer(p)) break;
    }
    if (r <= l || b <= t) return result;
    const x = (l+r)/2, y = (t+b)/2, dx = Math.min(2,(r-l)/4), dy = Math.min(2,(b-t)/4);
    const hits = [[x,y],[l+dx,y],[r-dx,y],[x,t+dy],[x,b-dy]].map(([a,b]) => {
      for(let root=tree;root.host;root=root.host.getRootNode())
        if(root.host.getRootNode().elementFromPoint(a,b)!==root.host)return false;
      const hit = tree.elementFromPoint(a,b);
      return el.contains(hit) || (hit?.contains(el) && getComputedStyle(el).pointerEvents === "none");
    });
    result.inViewport = hits.some(Boolean);
    result.complete = hits.every(Boolean) && l-box.left <= .5 && t-box.top <= .5 && box.right-r <= .5 && box.bottom-b <= .5;
    return result;
  }

  // Resolve once per check, inside the active surface. Only region names and
  // states leave this function. Never remember selection or totals across checks.
  function regionState(plan,key,owners,box,options,flag) {
    const hosts=owners.flatMap(n=>within(n,"[data-orbit-item],[data-orbit-native]"))
      .filter(n=>owners.includes(n.closest(mark))&&globalThis.OrbitUI?.identify?.(n));
    const local=q=>owners.flatMap(n=>within(n,q).filter(el=>el.closest(mark)===n))
      .concat(hosts.flatMap(n=>n.shadowRoot?all(n.shadowRoot,q).filter(el=>!el.closest(mark)):[]));
    const visible=n=>rendered(n)&&!n.closest("[aria-hidden=true],[inert]")&&
      (!n.getRootNode().host||rendered(n.getRootNode().host))&&n.getBoundingClientRect().height>0;
    const enabled=n=>visible(n)&&!n.closest(":disabled,[aria-disabled=true]")&&getComputedStyle(n).pointerEvents!=="none";
    const notice=n=>visible(n)&&n.innerText?.trim()&&box(n).inViewport;
    const declared=local("[data-o-outcome]").filter(visible);
    const readonly=plan.access==="read"||owners.some(n=>n.matches("[aria-readonly=true]"))||
      declared.some(n=>n.dataset.oOutcome==="readonly"&&notice(n));
    // A search or navigation form can submit in a read-only workspace.
    if(readonly&&local("[data-o-write],form button:not([type]),[type=submit]").some(n=>enabled(n)&&
        (n.hasAttribute("data-o-write")||n.form?.method==="post"&&!n.form.matches("[role=search]"))))flag("readonly-write");
    const rows=local("[data-o-item],tbody>tr:has(td):not(:has(.no-orders)),.orbit-record[data-id],[role=row]:has([role=cell],[role=gridcell])");
    const totals=owners.filter(n=>n.hasAttribute("data-o-total")).map(n=>n.dataset.oTotal);
    const expected=options?.expect?.[key]?.rows;
    const fallback=readonly?"readonly":"normal";
    // A compact single-region list can remain mounted behind its detail.
    // Require the hidden source, its real control link and a visible way back.
    if(!declared.length&&rows.length&&!rows.some(visible)){
      const panels=local("[data-o-selected-id]").filter(notice);
      if(panels.length===1){
        const panel=panels[0],id=panel.dataset.oSelectedId;
        const source=rows.filter(r=>id&&r.dataset.oItem===id&&r.dataset.oSelectedId===id);
        if(source.length===1&&panel.id&&all(source[0],"[aria-controls]").some(n=>
            n.getAttribute("aria-controls")===panel.id&&(!n.hasAttribute("data-o-action-id")||n.dataset.oActionId===id))&&
            all(panel,"button,a[href],[role=button]").some(n=>enabled(n)&&box(n).inViewport&&
              (n.hasAttribute("data-o-back")||n===panel.firstElementChild&&!n.matches("[data-o-next],[data-o-action-id],[data-o-write]")))&&
            all(panel,"[data-o-value],[data-o-result],h1,h2,h3,p,strong").some(notice))return "detail";
      }
    }
    const emptyTable=totals.includes("0")&&hosts.some(n=>OrbitUI.identify(n)==="ui-table"&&
      all(n.shadowRoot||n,".no-orders").some(notice));
    if(!declared.length&&!emptyTable)return fallback;
    const types=new Set(declared.map(n=>n.dataset.oOutcome));
    if(emptyTable)types.add("empty");
    const type=[...types][0],message=declared.find(notice);
    const pending=local("[data-o-next],[data-o-write]").some(n=>enabled(n)&&
      (n.matches("[data-o-write],[data-o-action-id]")||n.closest("[data-o-selected-id]")||!plan.flow?.opening||key!==plan.flow.job));
    if(types.size===1&&(message||emptyTable)){
      if(type==="readonly")return fallback;
      if(!rows.length&&!pending){
        if(["empty","complete"].includes(type)&&totals.every(t=>t==="0")&&
          (expected===undefined||Array.isArray(expected)&&!expected.length))return type;
        if(type==="loading"&&(message.closest("[aria-busy=true]")||message.matches("[role=status],[role=progressbar]")))return type;
        if(type==="error"&&(message.matches("[role=alert]")||local("[data-o-retry]").some(enabled)))return type;
      }
    }
    flag("state-conflict");
    return fallback;
  }

  // Share this snapshot with the reuse pass. Nodes, object keys and labels
  // never enter the report. A new OrbitCheck creates a new states object.
  const snapshots=new WeakMap();
  const taskControl="[data-o-action-id],[data-o-next],[data-o-write],[data-o-select],[data-o-choice]";
  // A host can switch panes at its own breakpoint. Only relax simultaneous
  // visibility for a unique, linked pair with a reachable command. Actual
  // activation, return and focus restoration still require a journey.
  function hostPanes(plan,marked,box,states,required){
    const area=key=>marked.filter(n=>keys(n).includes(key));
    const usable=n=>rendered(n)&&n.tabIndex>=0&&!n.closest("[inert],:disabled,[aria-disabled=true],[aria-hidden=true]")&&
      getComputedStyle(n).pointerEvents!=="none"&&box(n).complete;
    for(const {behavior,source,detail} of plan.flow?.behaviors||[]){
      if(behavior!=="master-detail"||!source||!detail||area(source).length!==1||area(detail).length!==1)continue;
      const [list]=area(source),[panel]=area(detail);
      if(!!rendered(list)===!!rendered(panel)||!panel.id||document.getElementById(panel.id)!==panel)continue;
      const id=panel.dataset.oSelectedId;
      const chosen=all(list,"[data-o-item][data-o-selected-id]").filter(n=>n.closest(mark)===list);
      if(!id||chosen.length!==1||chosen[0].dataset.oItem!==id||chosen[0].dataset.oSelectedId!==id)continue;
      const links=within(chosen[0],"button[aria-controls],a[href][aria-controls]").filter(n=>
        n.getAttribute("aria-controls")===panel.id&&n.dataset.oActionId===id&&!n.matches('[aria-pressed=false],:disabled,[aria-disabled=true]'));
      if(links.length!==1||!all(panel,"h1,h2,h3,[data-o-value],[data-o-result]").some(n=>n.textContent.trim()))continue;
      if(all(panel,"[data-o-action-id]").some(n=>n.dataset.oActionId!==id))continue;
      if(rendered(list)&&usable(links[0])){
        states[detail]="folded";required.delete(detail);required.add(source);
      }else if(rendered(panel)&&box(panel).inViewport&&all(panel,"button,a[href]").some(n=>
          (n.hasAttribute("data-o-back")||n===panel.firstElementChild)&&!n.matches(taskControl)&&usable(n))&&
          all(panel,"h1,h2,h3,[data-o-value],[data-o-result]").some(n=>n.innerText.trim()&&box(n).inViewport)){
        states[source]="detail";required.delete(source);required.add(detail);
      }
    }
  }

  function regionEvidence(active,items,local,box,result){
    const shown=n=>rendered(n)&&!n.closest("[aria-hidden=true],[inert]")&&n.getBoundingClientRect().width>0&&
      n.getBoundingClientRect().height>0;
    const enabled=n=>shown(n)&&!n.closest(":disabled,[aria-disabled=true]")&&getComputedStyle(n).pointerEvents!=="none"&&
      (n.tabIndex>=0||n.closest("[role=listbox],[role=grid],[role=tablist]")?.querySelector('[tabindex="0"]'))&&
      !!(n.innerText?.trim()||n.getAttribute("aria-label")?.trim()||n.labels?.length||n.querySelector("img[alt]")||
        n.getAttribute("aria-labelledby")?.split(/\s+/).some(k=>n.getRootNode().getElementById(k)?.textContent.trim()));
    const contains=(owner,n)=>owner.contains(n)||!!n.getRootNode().host&&owner.contains(n.getRootNode().host);
    const candidates=active.flatMap(n=>local(n,controls+",[role=tab],[role=combobox],[role=searchbox]")).filter(enabled);
    const commands=candidates.filter(n=>{
      const row=n.closest("[data-o-item]");
      if(row?.hasAttribute("data-o-blocked"))return false;
      return !row||[n.dataset.oActionId,n.dataset.oSelect].every(id=>id===undefined||!!id&&id===row.dataset.oItem);
    });
    const actions=commands.filter(n=>n.matches(taskControl)||items.some(row=>contains(row,n)));
    const usable=actions.filter(n=>box(n).complete);
    const available=items.filter(row=>box(row).complete&&usable.some(n=>contains(row,n)));
    result.items.actionable=available.length;
    const first=available[0],trigger=first?usable.find(n=>contains(first,n)):usable.find(n=>!items.some(row=>contains(row,n)));
    result.firstAction=trigger?{row:first?items.indexOf(first)+1:null,top:box(trigger).top}:null;
    const custom=active.flatMap(n=>local(n,"[data-o-custom]")).filter(n=>shown(n)&&!n.closest("[data-orbit-native],[data-orbit-item]"))
      .map(node=>{
        const same=n=>n.closest("[data-o-custom]")===node&&n.closest(mark)===node.closest(mark)&&!n.closest("[data-orbit-native],[data-orbit-item]");
        const content=within(node,"[data-o-value],[data-o-item],svg,canvas,img,progress,[role=img],[role=progressbar],"+controls)
          .some(n=>same(n)&&shown(n)&&(n.innerText?.trim()||n.matches("svg,canvas,img,progress,input,[role=img],[role=progressbar]")));
        const fields=commands.filter(same);
        return {node,content,action:actions.some(same),fields,
          width:box(node).width,inViewport:box(node).inViewport};
      });
    return {custom};
  }

  globalThis.OrbitMeasure199 = measure;
  globalThis.OrbitInspect196 = (base,plan,root=document,options) => {
    if (!plan?.regions || !root) return base;
    const cache = new Map(), issues = [], seen = new Set();
    const box = el => {
      if (!cache.has(el)) cache.set(el,measure(el));
      return cache.get(el);
    };
    const scopedSurface=["1.10.9","1.10.10","1.10.11","1.10.12"].includes(plan.intent?.productVersion);
    const overlays = scopedSurface?[]:within(root,overlay).filter(rendered);
    const modal = scopedSurface?surface(root):overlays.findLast(el => el.contains(document.activeElement)) || overlays.at(-1);
    const scope = modal || root;
    const state = !modal ? "page" : modal.matches('[data-o-overlay=drawer],[data-o-drawer]') ? "drawer" : "dialog";
    const marked = within(scope,mark);
    const narrow = base.page?.narrow ?? (innerWidth <= 860);
    const master = base.page?.master, compact = master?.compact;
    const required = new Set((narrow || compact ? plan.narrowVisible : plan.visible) || [plan.primary]);
    const custom = '[data-o-layout="host"]';
    for (const area of within(scope,custom).filter(rendered)) {
      const fields=all(area,mark).filter(n=>n.closest("[data-o-layout]")===area);
      const group=new Set(fields.flatMap(keys));
      if(plan.layoutRequired)issues.push({key:plan.primary,code:"layout-constraint"});
      for(const row of plan.rows||[])if(row.secondary&&group.has(row.primary)!==group.has(row.secondary))
        issues.push({key:row.primary,code:"split-group"});
      if(area.scrollWidth>area.clientWidth+1&&!["auto","scroll"].includes(getComputedStyle(area).overflowX))
        issues.push({key:plan.primary,code:"layout-overflow"});
      for(const key of group)
        if(!plan.regions.some(r=>r.key===key))issues.push({key,code:"unknown-region"});
    }
    if (compact && master.detail) {
      required.delete(plan.primary);
      required.add(plan.secondary);
    }
    const actions = plan.regions.filter(r => r.relation === "action");
    if (modal) {
      required.clear();
      if(scopedSurface){
        const r=modal.getBoundingClientRect(),key=marked.flatMap(keys)[0]||null;
        const outside=Math.max(-r.left,-r.top,r.right-innerWidth,r.bottom-innerHeight);
        if(outside>1||!box(modal).inViewport||modal.scrollWidth>modal.clientWidth+1)
          issues.push({key,code:"overlay-geometry"});
        const choices=all(modal,controls).filter(el=>rendered(el)&&!el.closest(":disabled,[aria-disabled=true],[inert],[aria-hidden=true]"));
        if(choices.length&&!choices.some(el=>getComputedStyle(el).pointerEvents!=="none"&&box(el).complete))
          issues.push({key,code:"overlay-controls"});
      }
      const scoped=["1.10.5","1.10.6","1.10.7","1.10.8","1.10.9","1.10.10","1.10.11","1.10.12"].includes(plan.intent?.productVersion);
      for (const r of actions) if (marked.some(el => keys(el).includes(r.key)&&(!scoped||rendered(el)))) required.add(r.key);
      if (scoped) {
        // A sole declared action does not own every dialog on this route.
        const states=within(modal,"[data-o-state]").filter(rendered).map(n=>n.dataset.oState);
        const matches=actions.filter(r=>states.includes(r.state||r.key));
        if (!required.size && state==="dialog" && (matches.length ||
          actions.length && includes(modal,"form,[role=form],[data-o-next]")))
          issues.push({key:matches.length===1?matches[0].key:null,code:"unbound-action"});
        for (const key of required) {
          const action=actions.find(r=>r.key===key);
          for (const node of marked.filter(n=>keys(n).includes(key)&&rendered(n))) {
            const bound=node.closest("[data-o-state]")?.dataset.oState;
            if ((action.state||bound) && bound!==(action.state||key))
              issues.push({key,code:"action-binding"});
          }
        }
      } else if (!required.size && !marked.length && actions.length === 1 && !modal.hasAttribute("data-o-drawer"))
        issues.push({key:actions[0].key,code:"unbound-action"});
    }
    const own = (el,q) => within(el,q).filter(n => n.closest(mark) === el);
    const states=["1.10.6","1.10.7","1.10.8","1.10.9","1.10.10","1.10.11","1.10.12"].includes(plan.intent?.productVersion)?Object.create(null):null;
    const records=["1.10.11","1.10.12"].includes(plan.intent?.productVersion)?new Map():null;
    const local=(el,q)=>{
      const nodes=own(el,q);
      if(records)for(const host of own(el,"[data-orbit-item]")){
        if(host.shadowRoot&&rendered(host)&&globalThis.OrbitUI?.identify?.(host))
          nodes.push(...all(host.shadowRoot,q).filter(n=>!n.closest(mark)));
      }
      return nodes;
    };
    // The shell may fold one slot while leaving both regions mounted.
    // Verify its actual pair before treating a hidden region as intentional.
    if(records&&!modal&&!compact)hostPanes(plan,marked,box,states,required);
    if(states&&compact&&!modal){
      const source=marked.find(n=>keys(n).includes(plan.primary));
      const target=marked.find(n=>keys(n).includes(plan.secondary));
      if(source&&target){
        const selected=own(source,"[data-o-select][aria-pressed=true]"),id=selected[0]?.dataset.oSelect;
        const linked=id&&selected.length===1&&own(target,"[data-o-detail]").some(n=>
          n.dataset.oDetail===id&&(!master.detail||box(n).inViewport));
        if(!master.detail&&target.hasAttribute("data-o-folded")&&linked)states[plan.secondary]="folded";
        if(master.detail&&!rendered(source)){
          if(source.hasAttribute("data-o-folded")&&linked&&own(target,"[data-o-back]").some(n=>
            !n.closest(":disabled,[aria-disabled=true],[inert],[aria-hidden=true]")&&box(n).complete))states[plan.primary]="detail";
          else required.add(plan.primary);
        }
      }
    }
    const regions = plan.regions.map(({key,name,relation,minItems,minWidth}) => {
      const flag = (code,detail) => issues.push({key,code,...detail});
      const nodes = marked.filter(el => keys(el).includes(key));
      const active = nodes.filter(el => {
        if (!rendered(el)||states&&el.closest("[aria-hidden=true],[inert]")) return false;
        if (!modal && plan.layout==="free" && ["main","same","selection"].includes(relation) && !el.closest(custom))
          flag("host-layout");
        if (relation === "action" && (keys(el).length > 1 || el.matches(controls) || !own(el,controls).some(rendered) ||
          (!modal && !includes(el,"form,[role=form],input,select,textarea,[data-o-item]")))) {
          flag("action-binding");
          return false;
        }
        const row = (plan.rows?.length ? plan.rows : [plan]).find(r => [r.primary,r.secondary].includes(key));
        const slot = el.closest(custom)?null:el.closest("[data-o-slot]")?.dataset.oSlot;
        if (row && ["primary","secondary"].includes(slot) && row[slot] !== key) flag("slot-mismatch",{slot});
        return true;
      });
      if(states){
        states[key]??=active.length?regionState(plan,key,active,box,options,flag):
          required.has(key)?nodes.length?"hidden":"missing":"inactive";
        if(["hidden","missing"].includes(states[key]))flag(states[key]+"-region");
      }
      const alternate=["empty","complete","loading","error","detail"].includes(states?.[key]);
      const subject=current&&primary(key,active);
      const items = (subject?[subject]:active).flatMap(el => {
        const explicit = local(el,"[data-o-item]");
        if (explicit.length) return explicit;
        const native = local(el,rows).filter(n => !n.closest("nav,header,footer,[role=toolbar]")&&
          (!records||!n.matches("thead tr,tfoot tr,tr:has(.no-orders)")));
        if (native.length) return native;
        // Repeated sibling buttons are common in unannotated choice grids.
        const group = "button,[role=button]";
        return own(el,group).filter(n => n !== el && (!records||!n.matches("[data-o-write],[data-o-next]")) && !n.closest("nav,header,footer,[role=toolbar],[role=tablist]") &&
          (n.nextElementSibling?.matches(group) || n.previousElementSibling?.matches(group)));
      });
      const buttons = active.flatMap(el => local(el,controls)).filter(el =>
        !el.matches(":disabled") && !el.closest('[inert],[aria-disabled=true],[aria-hidden=true]') &&
        getComputedStyle(el).pointerEvents !== "none" && box(el).complete);
      const main = subject || active.find(el => items.some(item => el.contains(item))) || active[0];
      const result = {key,name,relation,mounted:!!nodes.length,inViewport:subject?box(subject).inViewport:active.some(el=>box(el).inViewport),
        complete:!!main && box(main).complete,operable:!!buttons.length,top:main ? box(main).top : null,width:main ? box(main).width : 0,
        items:{total:items.length,inViewport:items.filter(el=>box(el).inViewport).length,complete:items.filter(el=>box(el).complete).length,
          operable:items.filter(el=>buttons.some(button=>el.contains(button))).length}};
      if(records)records.set(key,regionEvidence(active,items,local,box,result));
      const selfPlaced=active.some(el=>el.closest(custom));
      if (required.has(key)) {
        if (result.inViewport && (alternate || !items.length || result.items.inViewport)) seen.add(key);
        if (!alternate && !narrow && !compact && minItems > result.items.complete) flag("min-items",{expected:minItems,actual:result.items.complete});
      }
      if ((required.has(key)||selfPlaced) && !narrow && !compact && minWidth > result.width) flag("min-width",{expected:minWidth,actual:result.width});
      if (!modal && plan.layout === "master-detail" && nodes.length&&!selfPlaced) {
        if (key === plan.primary && !nodes.some(el=>includes(el,"[data-o-select]"))) flag("missing-select");
        if (key === plan.secondary && !nodes.some(el=>includes(el,"[data-o-detail]"))) flag("missing-detail");
      }
      return result;
    });
    if(records)snapshots.set(states,records);
    return {...base,state,regions,issues,...(scopedSurface?{alignment:alignment(scope,issues,records)}:{}),
      ...(states?{states}:{}),unseen:[...required].filter(key=>key && !seen.has(key))};
  };
  globalThis.OrbitInspect196.takeRegions=states=>{
    const records=snapshots.get(states);
    snapshots.delete(states);
    return records;
  };
})();

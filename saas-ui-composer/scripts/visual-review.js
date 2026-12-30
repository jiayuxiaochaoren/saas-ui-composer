// Page evidence is collected from rendered elements, independent of planned imports.
"use strict";
const {createHash} = require("node:crypto");
const {inspectOriginals} = require("./original-probe.js");
const {experience} = require("./experience-review.js");
const geometry = require("./geometry-audit.js");
const modes = ["mount","native","structure","nested","unknown"];
const basic = /^(?:ui-(?:search|select|filters|segment|status|feedback|progress|field)|list-pagination|ld-|tk-|ck-|pk-|fk-)/;

// Standalone Playwright probe. Keep only positions, semantics and counts, never record text or inputs.
const collectVisual=require("./component-contract.js").browserProbe(function collectVisual(_,contract) {
  const parent = el => el.parentElement || el.getRootNode().host;
  function nearest(el, selector) {
    for (let e=el; e; e=parent(e)) if (e.matches(selector)) return e;
  }
  const visible = el => {
    if (el.closest("[hidden],dialog:not([open])") ||
        (el.checkVisibility && !el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))) return false;
    const box=el.getBoundingClientRect();
    return box.width>0 && box.height>0 && getComputedStyle(el).visibility==="visible";
  };
  const entries = new Map(), byNode=new Map(), graphs = new Map(), cards = new Map();
  const issues = new Set(), warnings = new Set(), metrics = [];
  const roots=[document], elements=[];
  for(const root of roots) for (const el of root.querySelectorAll("*")) {
    if(el.shadowRoot) roots.push(el.shadowRoot);
    const id=el.dataset?.orbitItem;
    if(!id && !el.matches("[data-visual],[data-rank-by],[data-metric-card],.metric-card,.kpi,.stat-card,[role=progressbar],progress,.product-share .strip,.donut")) continue;
    if (!visible(el)) continue;
    elements.push(el);
    if (!id || (id==="ui-feedback"&&!el.textContent.trim()) ||
        el.shadowRoot?.querySelector("[data-orbit-item]")?.dataset.orbitItem===id) continue;
    const {mode}=contract.identify(el);
    const owner=nearest(el,"[data-region]");
    const region=(owner && (!owner.dataset.orbitItem||owner.dataset.orbitItem===id) && owner.dataset.region)
      || el.closest("[data-widget]")?.dataset.widget || id;
    const key=JSON.stringify([region,id]);
    const prev=entries.get(key);
    if(prev && prev.mode!==mode) issues.add(region+" · 同一位置混用不同接入方式");
    const entry={id,region,mode,parent:null,instances:(prev?.instances||0)+1};
    // Skip the custom-element wrapper for an original whose rendered root
    // repeats its own ID. Keep the nearest *different* observed position.
    for(let a=parent(el);a;a=parent(a)) {
      const outer=byNode.get(a);
      if(!outer || (outer.id===id && outer.region===region)) continue;
      entry.parent={id:outer.id,region:outer.region};
      break;
    }
    if(prev && JSON.stringify(prev.parent)!==JSON.stringify(entry.parent))
      issues.add(region+" · 同一位置属于不同上级，请按容器拆分位置");
    entries.set(key,entry);
    byNode.set(el,entry);
    if(mode==="unknown") issues.add(region+" · 原件标记缺少可核验的挂载或原生结构");
  }
  const readMetric = s => /销售额|金额|收入|amount|revenue/i.test(s) ? "amount"
    : /件数|数量|销量|qty|quantity|units/i.test(s) ? "qty" : /单数|订单数|orders/i.test(s) ? "orders" : "";
  function addShape(list,shape,region,el) {
    const group = nearest(el,"[data-comparison-group]")?.dataset.comparisonGroup;
    const key=JSON.stringify([shape,group || region]);
    if (!list.has(key)) list.set(key,{shape,region,count:0,rect:el.getBoundingClientRect()});
    list.get(key).count++;
  }
  for(const el of elements){
    const id=el.dataset.orbitItem;
    const owner=nearest(el,"[data-orbit-item]");
    const region=byNode.get(owner)?.region || nearest(el,"[data-region]")?.dataset.region ||
      nearest(el,"section,article")?.id || id || "page";
    // Multiple bars in one region encode one set. A comparison group can span sibling slots.
    if(el.dataset.visual) addShape(graphs,el.dataset.visual,region,el);
    else if(el.matches(".donut")) addShape(graphs,"donut",region,el);
    else if(el.matches(".product-share .strip,progress,[role=progressbar]")) {
      const meter=el.previousElementSibling;
      addShape(graphs,"bar",byNode.get(meter)?.region || region,el);
    } else if(id==="ui-trend" && el.matches("section.trend")) addShape(graphs,"trend",region,el);
    if (/^(dc-|card-|live-income$)/.test(id)||el.matches(".metric-card,[data-metric-card],.kpi,.stat-card"))
      addShape(cards,id || el.dataset.metricCard || "metric",region,el);
    if (el.hasAttribute("data-rank-by") || (id==="ui-ranking" && el.matches("section"))) {
      const label=el.querySelector(".headline [aria-pressed=true],.rank-guide");
      const share=el.querySelector(".product-share .strip");
      const rank=el.dataset.rankBy || readMetric(label?.textContent || "");
      const visual=el.dataset.visualBy || (share && visible(share) ? "amount" : "");
      if (visual) {
        metrics.push({region,rank,visual});
        if(rank && rank!==visual) issues.add(region+" · 排序口径 "+rank+" 与图形口径 "+visual+" 不一致");
        if(!rank) warnings.add(region+" · 图形未取得排序口径，请核对排序和占比依据");
      }
    }
  }
  for (const graph of graphs.values()) {
    const same=[...graphs.values()].filter(other=>other.shape===graph.shape);
    if (same.length>1) warnings.add("不同区域重复图形 "+graph.shape+" · "+same.map(g=>g.region+" × "+g.count).join(" / "));
  }
  const all=[...cards.values()];
  for (const [i,a] of all.entries()) for (const b of all.slice(i+1)) {
    const x=a.rect,y=b.rect;
    const gapX=Math.max(x.left-y.right,y.left-x.right),gapY=Math.max(x.top-y.bottom,y.top-x.bottom);
    if(a.shape===b.shape && ((gapX<0 && gapY>=-1 && gapY<=40) || (gapY<0 && gapX>=-1 && gapX<=40)))
      warnings.add("相邻同类卡片 "+a.shape+" · "+a.region+" / "+b.region+"，核对是否需要横向对照");
  }
  return {positions:[...entries.values()],graphs:[...graphs.values()].map(({rect,...g})=>g),metrics,
    issues:[...issues],warnings:[...warnings]};
});

async function inspect(page,spec) {
  const visual=await page.evaluate(collectVisual);
  if(spec){
    visual.experience=await page.evaluate(experience,spec);
    visual.issues.push(...visual.experience.issues);
  }
  visual.originals=await page.evaluate(inspectOriginals);
  for (const o of visual.originals) for(const issue of o.issues) visual.issues.push(o.region+" · "+issue);
  return visual;
}

// Test only caller-declared interactions. Never click a project action without an explicit callback.
const interactionStates=["idle","hover","focus","expanded","selected","selected-hover","disabled"];
function validateInteractions(p,fail) {
  if (p.interactions==null) return;
  if (!Array.isArray(p.interactions)) return fail("interactions 需要交互数组");
  const keys=new Set();
  for(const r of p.interactions) {
    if(!r?.key || !p.regions.some(x=>x?.key===r.key) || keys.has(r.key) ||
        typeof r.selector!=="string" || !r.selector.trim() || (r.state && !p.states?.includes(r.state)) ||
        !Array.isArray(r.states) || !r.states.includes("idle") || r.states.length<2 ||
        new Set(r.states).size!==r.states.length || r.states.some(x=>!interactionStates.includes(x)) ||
        (r.states.includes("expanded") && !r.panel) ||
        (r.states.includes("selected-hover") && (!r.states.includes("selected") ||
          typeof r.adjacent!=="string" || !r.adjacent.trim() || r.adjacent===r.selector)))
      fail("交互验收需独立位置、操作选择器、常态和实际可触发的状态");
    keys.add(r?.key);
  }
}

function stateOf(el,{state,selected,adjacent}) {
  const matches=el.matches(selected || '[aria-pressed=true],[aria-selected=true],[aria-current]:not([aria-current=false]),:checked');
  const focused=el.matches(":focus-visible"), hovered=el.matches(":hover");
  const hit=el.getBoundingClientRect();
  const root=el.getRootNode();
  const target=root.elementFromPoint(hit.x+hit.width/2,hit.y+hit.height/2);
  const css=getComputedStyle(el);
  let neighbor;
  if(state==="selected-hover") {
    const css2=getComputedStyle(adjacent);
    const rect=adjacent.getBoundingClientRect();
    const adjacentHit=root.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2);
    neighbor={adjacent:el.previousElementSibling===adjacent || el.nextElementSibling===adjacent,
      hover:adjacent.matches(":hover"),hit:adjacent.contains(adjacentHit),
      gap:Math.max(rect.top-hit.bottom, hit.top-rect.bottom, rect.left-hit.right, hit.left-rect.right),
      distinct:css.backgroundColor!==css2.backgroundColor || css.color!==css2.color ||
        css.boxShadow!==css2.boxShadow || css.borderColor!==css2.borderColor};
  }
  const disabled=el.matches(":disabled,[aria-disabled=true]");
  const ok=state==="expanded"?el.getAttribute("aria-expanded")==="true":state==="disabled"?disabled:state==="hover"?hovered:state==="focus"?focused:state==="selected"?matches:
    state==="selected-hover"?matches && !hovered && neighbor.hover && neighbor.adjacent && neighbor.hit:
    !hovered&&!focused&&!matches;
  const owner=el.closest("[data-orbit-item]") || root.host;
  const slot=owner?.closest("[data-region]") || root.host?.closest("[data-region]");
  const inspectInsets=el.matches(".measures > button,.ranked > button,[data-action-row],[data-inset-row],[data-metric-row],[data-ranking-row]");
  return {ok,disabled,focused,hovered,selected:matches,hit:el.contains(target),
    inert:state==="disabled" && disabled && css.pointerEvents==="none",width:hit.width,height:hit.height,
    x:el.offsetLeft,y:el.offsetTop,neighbor,inspectInsets,
    id:owner?.dataset.orbitItem,region:slot?.dataset.region || owner?.dataset.orbitItem,
    style:[css.backgroundColor,css.color,css.boxShadow,css.outline,css.borderColor].join("|")};
}
// Trigger focus through actual sequential navigation. Direct focus() would
// silently admit tabindex=-1 and controls outside a modal's focus trap.
async function tabTo(page,loc){
  const webkit=page.context().browser()?.browserType().name()==="webkit";
  const tabKey=webkit&&process.platform==="darwin"?"Alt+Tab":"Tab";
  const limit=await page.evaluate(()=>{
    let count=3;
    const roots=[document];
    for(const root of roots)for(const n of root.querySelectorAll("*")){
      if(n.shadowRoot)roots.push(n.shadowRoot);
      if(n.tabIndex>=0)count++;
    }
    return count;
  });
  for(let step=0;step<limit;step++){
    await page.keyboard.press(tabKey);
    if(await loc.evaluate(n=>n===n.getRootNode().activeElement&&n.matches(":focus-visible"),null,{timeout:1500}))return tabKey;
  }
  throw Error("键盘 Tab 未到达目标");
}
function focusReturned(el){
  const active=el.getRootNode().activeElement;
  if(!active||active.matches(":disabled,[hidden],[aria-disabled=true]"))return false;
  if(active===el)return true;
  // On a date/time editor Escape deliberately returns to its own editable
  // input. A sibling field, the other end of a range or the body is wrong.
  return el.matches(".oe-editor > .oe-shell > .oe-clock")&&
    active===el.parentElement.querySelector(":scope > input[data-kind]:is([type=date],[type=time],[type=datetime-local])");
}
async function replay(page,{row,plan,select,disable,expand}) {
  const p=plan.pages.find(p=>p.id===row.route);
  row.interactions=[];
  for(const spec of p.interactions || []) {
    if ((spec.state ?? p.states[0])!==row.state) continue;
    const loc=page.locator(spec.selector).first();
    for (const state of interactionStates.filter(s=>spec.states.includes(s))) {
      const record={key:spec.key,state,issues:[]};
      row.interactions.push(record);
      try {
        const combined=state==="selected-hover";
        if(!await loc.count()) throw Error("未找到交互目标");
        await loc.scrollIntoViewIfNeeded({timeout:2500});
        const adjacent=combined && spec.adjacent ? page.locator(spec.adjacent).first() : null;
        if(state==="hover") await loc.hover({timeout:2500});
        else if(combined) {
          if(!adjacent || !await adjacent.count()) throw Error("未找到相邻悬停目标");
          await adjacent.hover({timeout:2500});
        }
        else {
          await page.mouse.move(0,0);
          if(state==="idle") await loc.blur({timeout:2500});
          if(state==="focus")record.tabKey=await tabTo(page,loc);
          if(state==="disabled") {
            if(!disable) throw Error("需要显式提供可恢复的禁用操作 disable");
            await disable(loc,spec);
          }
          if(state==="selected") {
            if(!select) throw Error("需要显式提供安全选择操作 select");
            await select(loc,spec);
            await page.mouse.move(0,0);
          }
          if(state==="expanded"){
            if(!expand)throw Error("展开需提供可恢复的 expand 操作");
            await expand(loc,spec);
            await page.locator(spec.panel).first().waitFor({state:"visible",timeout:2500});
            record.experience=await page.evaluate(experience,{popup:{trigger:spec.selector,panel:spec.panel,choice:spec.choice}});
            record.issues.push(...record.experience.issues);
          }
        }
        const snapshot=combined ? loc.locator("..") : loc;
        await snapshot.evaluate(async el=>{
          await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())));
          const finite=el.getAnimations({subtree:true}).filter(a=>a.effect?.getComputedTiming().endTime<1000);
          await Promise.allSettled(finite.map(a=>a.finished));
        },null,{timeout:2500});
        const neighbor=await adjacent?.elementHandle({timeout:2500});
        try {
          record.actual=await loc.evaluate(stateOf,{state,selected:spec.selected,adjacent:neighbor},{timeout:2500});
        } finally { await neighbor?.dispose(); }
        if(!record.actual.ok || (!record.actual.hit && !record.actual.inert)) record.issues.push("未触发指定交互或中心点被遮挡");
        const region=p.regions.find(r=>r.key===spec.key);
        if (region.id && (record.actual.id!==region.id || record.actual.region!==spec.key))
          record.issues.push("交互目标与原件位置不符");
        if(combined && (record.actual.neighbor.gap < -0.5 || !record.actual.neighbor.distinct))
          record.issues.push("选中与相邻悬停区域重叠或反馈不可区分");
        const idle=row.interactions.find(r=>r.key===spec.key && r.state==="idle")?.actual;
        if(idle && ["width","height","x","y"].some(k=>Math.abs(idle[k]-record.actual[k])>1))
          record.issues.push("交互区域位置或尺寸变化");
        const metrics=await page.evaluate(geometry,{autoBoundaries:true});
        record.insets=metrics.insetRows.filter(s=>s.region===spec.key);
        if(record.actual.inspectInsets && (!record.insets.length ||
          (combined && (!record.insets.some(s=>s.pressed) || !record.insets.some(s=>s.hover)))))
          record.issues.push("未取得目标交互状态的内容内距");
        for(const m of metrics.boundaryIssues) record.issues.push(m);
        const probes=await page.evaluate(inspectOriginals);
        record.originals=probes.filter(o=>o.region===spec.key);
        for(const o of record.originals) record.issues.push(...o.issues);
        if(row.visual?.originals.some(o=>o.region===spec.key&&o.tested) &&
            !record.originals.some(o=>o.tested)) record.issues.push("交互后原件探针未命中");
        record.screenshot=row.screenshot.replace(/\.(?:jpe?g|png)$/i,"-"+encodeURIComponent(spec.key)+"-"+state+".png");
        if(record.screenshot===row.screenshot) throw Error("需独立的截图路径");
        // Include the painted outline outside the border box in both images.
        let clip;
        if(["idle","focus","hover"].includes(state)){
          const box=await loc.boundingBox(),viewport=page.viewportSize();
          if(box&&viewport){
            const x=Math.max(0,Math.floor(box.x)-6),y=Math.max(0,Math.floor(box.y)-6);
            clip={x,y,width:Math.min(viewport.width,Math.ceil(box.x+box.width)+6)-x,
              height:Math.min(viewport.height,Math.ceil(box.y+box.height)+6)-y};
          }
        }
        const bytes=await (state==="expanded"||clip?page:snapshot).screenshot({path:record.screenshot,clip,timeout:3000});
        record.sha256=createHash("sha256").update(bytes).digest("hex");
      } catch(error) { record.issues.push(error.message); }
      finally {
        if(state==="expanded" && expand){
          try{
            if(await loc.getAttribute("aria-expanded",{timeout:1500})==="true")await page.keyboard.press("Escape");
            await page.locator(spec.panel).first().waitFor({state:"hidden",timeout:1800});
            record.returned=await loc.evaluate(focusReturned);
            if(!record.returned)record.issues.push("浮层收起后未回焦");
          }catch(e){record.issues.push(e.message)}
        }
      }
      const idle=row.interactions.find(r=>r.key===spec.key && r.state==="idle");
      if(state!=="idle" && idle?.sha256 && idle.sha256===record.sha256) record.issues.push("交互后与常态截图完全相同");
      row.issues.push(...record.issues.map(issue=>spec.key+" · "+state+" · "+issue));
    }
  }
  return row;
}

function checkVisual(p,row,required,checkImage) {
  const issues=[];
  if (!row.visual) return required ? ["缺少业务页原件与图形验收"] : [];
  const {positions,originals,issues:errors}=row.visual;
  if(![positions,originals,errors].every(Array.isArray)) return ["原件验收记录不完整"];
  issues.push(...errors);
  for(const o of row.observations) {
    const same=x=>x.id===o.id && x.region===o.region;
    const entry=positions.find(same);
    if (!entry || entry.mode==="unknown" || !modes.includes(entry.mode)) issues.push(o.region+" · 缺少接入方式证据");
    if (required && ["mount","native","nested"].includes(entry?.mode)) {
      const probes=originals.filter(same);
      if(!probes.length || probes.length!==entry.instances ||
          probes.some(x=>x.mode!==entry.mode || x.integrity!=="passed" || !Array.isArray(x.checks) ||
              !Array.isArray(x.issues) || x.issues.length))
        issues.push(o.region+" · 原件实例或样式完整性未通过");
    }
  }
  for(const spec of p.interactions || []) {
    if ((spec.state ?? p.states[0])!==row.state) continue;
    for(const state of spec.states) {
      const r=row.interactions?.find(x=>x.key===spec.key && x.state===state);
      const reason=!r?.actual?.ok || (!r.actual.hit && !(state==="disabled"&&r.actual.inert)) ? "缺少有效交互证据" : checkImage(r) || r.issues?.join(" / ");
      if(reason) issues.push(spec.key+" · "+state+" · "+reason);
      if(r?.actual?.inspectInsets && (!r.insets?.length || r.insets.some(s=>s.issues?.length)))
        issues.push(spec.key+" · "+state+" · 内容内距证据缺失或异常");
      if(state==="expanded" && (!r?.experience?.passed||r.returned===false)) issues.push(spec.key+" · 缺少展开浮层证据");
      if(state==="disabled" && !r?.actual?.disabled) issues.push(spec.key+" · 缺少禁用状态证据");
      if(state==="selected-hover" && !(r?.actual?.selected && r.actual.neighbor?.adjacent &&
        r.actual.neighbor.hover && r.actual.neighbor.hit && r.actual.neighbor.distinct && r.actual.neighbor.gap>=-0.5))
        issues.push(spec.key+" · 缺少选中与相邻悬停共存证据");
    }
  }
  return issues;
}

// Count each verified route/region once regardless of repeated rows, themes or viewport samples.
function summarizeReuse(pages,rows) {
  const positions=[];
  for (const p of pages) for(const r of p.regions) {
    if (r.status!=="reused") continue;
    const same=o=>o.id===r.id && o.region===r.region;
    const samples=rows.filter(row=>row?.route===p.id && row.observations?.some(same));
    const entries=samples.map(row=>row.visual?.positions?.find(same));
    const seen=new Set(entries.map(e=>e?.mode || "unknown"));
    const mode=seen.size===1 && modes.includes(entries[0]?.mode) ? entries[0].mode : "unknown";
    const instances=Math.max(0,...entries.map(e=>e ? e.instances??1 : 0));
    const parent=entries.find(e=>e?.parent)?.parent;
    const actions=samples.flatMap(row=>(row.interactions || []).filter(x=>x.key===r.region));
    const checks=samples.map(row=>(row.visual?.originals || []).filter(same));
    const all=[...checks.flat(),...actions.flatMap(x=>(x.originals || []).filter(same))];
    const complete=checks.length && checks.every((list,i)=>list.length && list.length===(entries[i]?.instances??1));
    const integrity=all.some(o=>o.integrity==="failed") ? "failed" :
      complete && all.every(o=>o.integrity==="passed") ? "passed" : "untested";
    const features=[...new Set(all.flatMap(o=>o.checks || []).filter(c=>c!=="sheets"))];
    // Only legacy aggregate records lacked the checks array. A historical
    // sheets-only sample is never proof of any visual feature.
    const tested=o=>o.tested===true && Array.isArray(o.issues) &&
      (o.checks===undefined || (Array.isArray(o.checks) && o.checks.some(c=>c!=="sheets")));
    const fidelity=all.some(o=>o.issues?.length || o.integrity==="failed") ? "failed" :
      complete && all.every(tested) && ["mount","nested","native"].includes(mode) ? "passed" : "untested";
    const states=[...new Set(actions.map(x=>x.state))];
    const status=actions.some(a=>a.issues?.length || a.actual?.ok===false || (a.actual?.hit===false && !a.actual?.inert)) ? "failed" :
      states.includes("idle") && states.length>1 && actions.every(a=>a.actual?.ok && (a.actual.hit || a.actual.inert) &&
        /^[a-f0-9]{64}$/.test(a.sha256)) ? "passed" : "untested";
    positions.push({route:p.id,key:r.region,id:r.id,mode,category:basic.test(r.id)?"basic":"business",
      parent:parent??null,instances,integrity,features,fidelity,interactions:{states,status}});
  }
  const count=(field,values)=>Object.fromEntries(values.map(value=>[value,positions.filter(p=>p[field]===value).length]));
  const statuses=["passed","failed","untested"];
  const children=positions.filter(p=>p.parent).length;
  return {positions,total:positions.length,mode:count("mode",modes.filter(m=>m!=="native" || positions.some(p=>p.mode===m))),
    category:count("category",["business","basic"]),hierarchy:{roots:positions.length-children,children},
    integrity:count("integrity",statuses),fidelity:count("fidelity",statuses),
    interaction:Object.fromEntries(statuses.map(s=>[s,positions.filter(p=>p.interactions.status===s).length]))};
}
module.exports={tabTo,collectVisual,inspect,replay,validateInteractions,checkVisual,summarizeReuse,blind:require("./blind-review.js")};

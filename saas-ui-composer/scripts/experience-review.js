"use strict";
// Serialized into the actual page. No DOM text, customer IDs, values or event handlers leave it.
// Expectations refer to visible business positions, not to implementation-specific class counts.
function experience(spec={}) {
  const roots=[document],issues=[],checks=[];
  for(const root of roots)for(const el of root.querySelectorAll("*"))if(el.shadowRoot)roots.push(el.shadowRoot);
  const visible=n=>n&&n.getClientRects().length&&(!n.checkVisibility||n.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))&&n.getBoundingClientRect().width>0;
  const all=css=>roots.flatMap(root=>[...root.querySelectorAll(css)]).filter(visible);
  const rule=(name,ok)=>{checks.push(name);if(!ok)issues.push(name)};
  const one=css=>all(css)[0];
  rule("页面横向溢出",document.documentElement.scrollWidth<=innerWidth+1);
  // A flex child with inline-size containment can collapse while its controls still paint.
  for(const root of roots)for(const carrier of root.querySelectorAll('[data-orbit-item],[data-orbit-native]')){
    const host=carrier.parentElement;
    if(!host||!host.getClientRects().length||host.getBoundingClientRect().width>=1)continue;
    const content=carrier.shadowRoot||carrier;
    if([...content.querySelectorAll('button,input,[role=status]')].some(visible))
      rule('组件容器宽度为零 '+(carrier.dataset.orbitItem||carrier.dataset.orbitNative),false);
  }
  for(const [i,g] of (spec.groups||[]).entries()){
    const members=g.selectors.map(one);
    const edge=g.edge||"top";
    if(!["left","right","top","bottom","width","height"].includes(edge))throw Error("未知对齐轴");
    const coords=members.map(n=>n?.getBoundingClientRect()[edge]);
    rule("同组对齐 "+i,members.length>1&&members.every(Boolean)&&Math.max(...coords)-Math.min(...coords)<=(g.tolerance??1));
  }
  if(spec.queue){
    const q=spec.queue, rows=all(q.rows),list=one(q.list), page=q.page||1;
    const wanted=Math.max(0,Math.min(q.expected-(page-1)*q.size,q.size));
    rule("待办先筛后分页",Number.isInteger(q.expected)&&q.expected>=0&&q.size>0&&rows.length===wanted&&
        page>=1&&page<=Math.max(1,Math.ceil(q.expected/q.size)));
    if(q.expected<=q.size&&q.pager)rule("无多余分页",!one(q.pager));
    if(!wanted)rule("空队列清除详情",!!q.empty&&!!one(q.empty)&&!one(q.detail));
    else {
      rule("当前项与详情",rows.filter(n=>n.matches(q.selected||'[aria-current=true],[aria-selected=true]')).length===1&&!!one(q.detail));
      if(q.picture)rule("队列图片齐全",rows.every(n=>{
        const pic=n.querySelector(q.picture);return visible(pic)&&(pic.tagName==="IMG"?pic.naturalWidth>0:getComputedStyle(pic).backgroundImage!=="none");
      }));
      if(innerWidth>=1440)rule("宽屏队列宽度",!!list&&list.getBoundingClientRect().width<=(q.maxWidth||440));
    }
  }
  if(spec.popup){
    const pop=one(spec.popup.panel),trigger=one(spec.popup.trigger);
    rule("浮层展开",!!pop&&!!trigger&&trigger.getAttribute("aria-expanded")==="true");
    if(pop){
      const r=pop.getBoundingClientRect(), x=r.left+r.width/2,y=r.top+r.height/2;
      rule("浮层在可视区",r.top>=-1&&r.left>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1);
      rule("浮层可命中",pop.contains(pop.getRootNode().elementFromPoint(x,y)));
      if(spec.popup.choice)rule("浮层包含可用选项",[...pop.querySelectorAll(spec.popup.choice)].some(n=>visible(n)&&!n.matches(":disabled,[aria-disabled=true]")));
    }
  }
  for(const css of spec.required||[])rule("业务内容缺失 "+css,!!one(css));
  for(const css of spec.forbidden||[])rule("不应出现 "+css,!one(css));
  const lines=all(".orbit-pager");
  for(const p of lines){
    const container=p.getRootNode().host?.parentElement||p.parentElement;
    const edge=n=>{const c=getComputedStyle(n);return parseFloat(c.borderTopWidth)>0&&!/^(transparent|rgba\(.+, 0\))$/.test(c.borderTopColor)};
    if(container?.childElementCount===1)rule("分页分隔线重复",!(edge(container)&&edge(p)));
  }
  return {width:innerWidth,height:innerHeight,checks,issues,passed:!issues.length};
}

// Reconcile decisions by original slot AND final route + region. A selected ID
// in a different part of the app cannot resolve a missing implementation.
function decisions(pages,records,positions){
  const key=(...keys)=>JSON.stringify(keys), used=new Set(),rows=[],issues=[],index=new Map();
  for(const d of records){
    const k=key(d.route,d.key);
    if(index.has(k))issues.push("决策重复 "+k);
    index.set(k,d);
  }
  for(const p of pages)for(const s of p.automatic){
    const k=key(p.id,s.key),d=index.get(k),trials=d?.trials||[];
    used.add(k);
    const offered=s.candidates.map(c=>c.id);
    const real=d&&positions.find(x=>x.route===(d.finalRoute||p.id)&&x.region===d.region&&x.id===d.id&&x.mode===d.mode);
    const verified=!!(real&&real.visible!==false&&real.integrity!=="failed"&&real.fidelity!=="failed");
    const moved=d&&(s.id!==d.id||d.region!==s.key||d.mode==="custom"||d.finalRoute&&d.finalRoute!==p.id);
    const trialValid=t=>t&&offered.includes(t.id)&&["accepted","rejected"].includes(t.outcome)&&
       typeof t.reason==="string"&&!!t.reason.trim()&&typeof t.evidence==="string"&&!!t.evidence.trim();
    const tried=trials.filter(trialValid);
    if(tried.length!==trials.length)issues.push(k+" 试接记录缺少依据");
    if(moved&&!d.reason?.trim())issues.push(k+" 需补充取舍");
    if(!verified)issues.push(k+" 没有同区域实测证据");
    rows.push({route:p.id,key:s.key,checked:s.checked,offered,first:s.id,plan:s.recommendedPlan,
      trials:tried,trialStatus:tried.length?"recorded":"unverified",status:verified?"observed":"pending",
      region:d?.region,mode:d?.mode,actual:verified?d.id:null,reason:d?.reason||null});
  }
  for(const k of index.keys())if(!used.has(k))issues.push(k+" 非首轮位置");
  return {rows,issues,selectionPassed:!issues.length && rows.length>0 && rows.every(r=>!r.offered.length||r.trials.length>0),observed:rows.filter(r=>r.status==="observed").length,untried:rows.filter(r=>!r.trials.length).length};
}
module.exports={experience,decisions};

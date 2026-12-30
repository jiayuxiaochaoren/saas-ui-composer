"use strict";
// Make each state a separate replayable brief. Browser observations are labels
// for presence, never a source of permissions, row values, or decision IDs.
const {compose}=require("./compose.js");
const clean=value=>JSON.parse(JSON.stringify(value));
const key=value=>typeof value==="string" && /^[\w.-]+$/.test(value) && !["__proto__","prototype","constructor"].includes(value);
const stamp=(id,state)=>id+"/"+state;
const mode={list:"table",table:"table",gallery:"gallery",queue:"queue",board:"board",timeline:"history-list",picking:"picking",grouped:"grouped"};
const viewSlot=(slots,k)=>Object.hasOwn(mode,k)?mode[k]:
 [...slots.values()].find(s=>s.request?.intentKey===k&&["view","need"].includes(s.request.source))?.key;
function inventory(routes,observations){
  const pages=[],slots=new Map(),issues=[],seen=new Set(),observed=new Set();
  if(!Array.isArray(routes)||!routes.length||!Array.isArray(observations))throw Error("需要业务简报及独立状态观测");
  function add(id,state,brief,layer){
    const position=stamp(id,state);
    if(!key(id)||!key(state)||seen.has(position)||!brief||brief.component||brief.regions||brief.decisions)throw Error("无效或重复的业务状态 "+position);
    seen.add(position);
    const b=clean({...brief,selectionMode:"business"});
    const {automatic,warnings}=compose(b).design.library;
    const page={id:state==="page"?id:position,route:id,state,layer,brief:b,automatic:clean(automatic),warnings:warnings||[]};
    pages.push(page);
    slots.set(position,new Map(automatic.map(s=>[s.key,s])));
  }
  for(const {id,brief,surfaces=[]} of routes){
    add(id,"page",brief,"page");
    pages.at(-1).surfaces=surfaces.filter(s=>s.visible!==false && s.authorized!==false && s.permission!=="none")
      .map(({state,layer})=>({state,layer}));
    for(const s of surfaces){
      if(s.visible===false||s.authorized===false||s.permission==="none")continue;
      if(!["dialog","drawer","popover","page"].includes(s.layer)||!s.brief?.evidence)throw Error("弹层或次级页面必须有独立证据");
      const scoped={...s.brief};
      if(!["write","review"].includes(brief.access)||s.permission==="read"||s.readOnly)scoped.access="read";
      add(id,s.state,scoped,s.layer);
    }
  }
  const expected=new Set();
  for(const p of pages){
    const name=stamp(p.route,p.state);
    expected.add(name);
    for(const v of p.brief.evidence?.views||[]){
      if(v?.visible===false||v?.authorized===false||v?.disabled||v?.permission==="none")continue;
      const k=viewSlot(slots.get(name),v.key||v);
      if(!slots.get(name).has(k))issues.push(name+" 声明的视图缺少可见依据 "+k);
      expected.add(name+"/"+k);
    }
  }
  for(const o of observations){
    const name=stamp(o.route,o.state||"page"),row=slots.get(name);
    if(!row){issues.push("未发现已观察到的状态 "+name);continue;}
    if(!o.visible || o.layer!==pages.find(p=>stamp(p.route,p.state)===name).layer){
      issues.push("当前层未命中 "+name);continue;
    }
    observed.add(name);
    if(o.view){
      const k=viewSlot(row,o.view);
      if(!k||!row.has(k))issues.push(name+" 缺少已出现的视图 "+o.view);
      observed.add(name+"/"+k);
    }
    for(const k of o.slots||[])if(!row.has(k))issues.push(name+" 缺少已出现的位置 "+k);
    for(const action of o.actions||[])if(!row.get("actions")?.request.actionKeys?.includes(action))
      issues.push(name+" 缺少已出现的动作 "+action);
  }
  for(const name of expected)if(!observed.has(name))issues.push("缺少独立观测 "+name);
  return {pages,issues,ok:!issues.length};
}
// Executed in a browser for one interaction state. Labels come from the host
// mapping. Only present selectors are emitted, with no text or values.
function observeSurface({route,state="page",layer="page",selector="main",views={},slots={},actions={}}){
  const visible=n=>!!n && n.getClientRects().length && (n.checkVisibility?.({checkOpacity:true,checkVisibilityCSS:true})??true);
  const query=(root,css)=>{
    const list=[root],out=[];
    for(const r of list) for(const n of r.querySelectorAll("*")){
      if(n.shadowRoot)list.push(n.shadowRoot);
      if(n.matches(css)&&visible(n))out.push(n);
    }
    return out;
  };
  const roots=query(document,selector),root=roots[0];
  const present=map=>Object.keys(map).filter(k=>root && query(root,map[k]).length);
  const active=present(views);
  const visibleLayer=roots.length===1 && (layer!=="page"||!query(document,'dialog[open],[aria-modal="true"]').length);
  return (active.length?active:[null]).map(view=>({route,state,layer,view,visible:!!visibleLayer,slots:present(slots),actions:present(actions)}));
}
module.exports={inventory,observeSurface};

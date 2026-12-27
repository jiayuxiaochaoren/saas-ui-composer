"use strict";
// Serializable with Playwright. Only geometry, counts, selectors and explicit design tokens leave the page.
function measurePage(spec={}) {
  const issues=[],checks=[],warnings=[],fallbacks=[];
  const width=innerWidth,height=innerHeight;
  const rect=n=>n.getBoundingClientRect(), style=n=>getComputedStyle(n);
  const visible=n=>!!n && n.getClientRects().length && rect(n).width>0 && rect(n).height>0 &&
    (n.checkVisibility?n.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}):style(n).visibility==="visible");
  const up=n=>n?.assignedSlot||n?.parentElement||n?.getRootNode()?.host;
  const inside=(n,ancestor)=>{for(;n;n=up(n))if(n===ancestor)return true;return false};
  const nodes=[],roots=[document];
  for(const root of roots)for(const n of root.querySelectorAll("*")){
    nodes.push(n);
    if(n.shadowRoot)roots.push(n.shadowRoot);
  }
  const take=(code,selector,pass,values={})=>{
    const x={code,selector,pass:!!pass,...values};
    checks.push(x);
    if(!x.pass)issues.push(x);
  };
  const scopeKey=spec.scope||"body";
  const scopes=nodes.filter(n=>n.matches(scopeKey)&&visible(n));
  const scope=scopes[0];
  take("scope",scopeKey,scopes.length===1,{matches:scopes.length});
  const result=()=>({width,height,checks,issues,warnings,fallbacks,passed:!issues.length});
  if(!scope)return result();
  const all=(css,root=scope)=>nodes.filter(n=>n.matches(css)&&inside(n,root)&&visible(n));
  const pick=(css,root=scope)=>all(css,root)[0];
  const round=v=>Math.round(v*10)/10;
  const inWindow=r=>r.top>=-1&&r.left>=-1&&r.right<=width+1&&r.bottom<=height+1;
  const canHit=n=>{
    if(!visible(n)||n.matches(":disabled,[aria-disabled=true]"))return false;
    const r=rect(n);
    for(const [dx,dy] of [[.5,.5],[.25,.5],[.75,.5],[.5,.25],[.5,.75]]){
      const x=r.x+r.width*dx,y=r.y+r.height*dy;
      let hit=document.elementFromPoint(x,y);
      while(hit?.shadowRoot){
        const next=hit.shadowRoot.elementFromPoint?.(x,y);
        if(!next||next===hit)break;
        hit=next;
      }
      if(inside(hit,n))return true;
    }
    return false;
  };
  // Text ranges include the actual ink line height even in a flex wrapper with zero padding.
  const textBoxes=root=>{
    const boxes=[],range=document.createRange();
    for(const n of nodes){
      if(!inside(n,root)||n.matches("style,script,template,option,svg,svg *")||!visible(n))continue;
      for(const child of n.childNodes)if(child.nodeType===3 && child.nodeValue.trim()){
        range.selectNodeContents(child);
        for(const r of range.getClientRects())if(r.width>0&&r.height>0)boxes.push(r);
      }
    }
    return boxes;
  };
  const media="img,canvas,video,svg,input:not([type=hidden]),textarea,select,button,[role=img]";
  const axis=(boxes,start,end,lo,hi)=>{
    let cursor=lo,fill=0,blank=0;
    for(const b of boxes.sort((a,b)=>a[start]-b[start])){
      const from=Math.max(cursor,b[start]),to=Math.min(hi,b[end]);
      if(to<=from)continue;
      blank=Math.max(blank,from-cursor);
      fill+=to-from;
      cursor=to;
    }
    return {fill:round(100*fill/(hi-lo))/100,blank:round(Math.max(blank,hi-cursor))};
  };
  const occupancy=n=>{
    const r=rect(n),t=textBoxes(n),m=all(media,n).map(rect);
    const boxes=t.concat(m).filter(b=>b.bottom>r.top&&b.right>r.left&&b.top<r.bottom&&b.left<r.right);
    return {x:axis(boxes,"left","right",r.left,r.right),y:axis(boxes,"top","bottom",r.top,r.bottom),
      items:boxes.length};
  };
  const rootMetrics=occupancy(scope);
  take("content",scopeKey,rootMetrics.items>0,rootMetrics);
  take("overflow",scopeKey,document.documentElement.scrollWidth<=document.documentElement.clientWidth+1,
    {overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth});
  if(rootMetrics.y.blank>Math.max(200,height*.4))warnings.push({code:"empty-band",selector:scopeKey,...rootMetrics});
  for(const css of spec.required||[])take("required",css,!!pick(css));
  for(const image of all("img"))if(image.complete||inWindow(rect(image)))take("image","img",image.complete&&image.naturalWidth>0);
  for(const b of spec.bands||[]){
    const {selector,selectors,edge="top",gap,tolerance=1}=b;
    if(!["top","left","bottom","right","width","height"].includes(edge))throw Error("未知对齐方向");
    const elements=selectors?selectors.map(s=>pick(s)):all(selector);
    const label=selectors?.join(" | ")||selector;
    const ready=elements.length>1&&elements.every(Boolean);
    const bounds=ready?elements.map(rect):[];
    const spread=values=>round(Math.max(...values)-Math.min(...values));
    const offset=ready?spread(bounds.map(b=>b[edge])):null;
    take("alignment",label,ready&&offset<=tolerance,{edge,offset});
    if(gap){
      const [start,end]=gap.axis==="y"?["top","bottom"]:["left","right"];
      bounds.sort((a,b)=>a[start]-b[start]);
      const gaps=bounds.slice(1).map((r,i)=>round(r[start]-bounds[i][end]));
      take("spacing",label,ready&&gaps.every(v=>v>=(gap.min??0)&&v<=(gap.max??Infinity))&&
        spread(gaps)<=(gap.spread??Infinity),{gaps});
    }
  }
  // Compare the painted elements. Shadow roots and transparent grid wrappers
  // cannot stand in for a panel. Rows are measured independently.
  for(const {hosts,face=".panel",tolerance=2} of spec.panels||[]){
    const panels=hosts.map(s=>{const a=all(s);if(a.length===1){
      const b=all(face,a[0]);if(b.length===1)return b[0];
    }});
    const ready=panels.length>=2 && panels.every(n=>n && (style(n).backgroundColor!=="rgba(0, 0, 0, 0)" ||
      style(n).backgroundImage!=="none" || parseFloat(style(n).borderTopWidth)>0));
    const offsets=ready?["top","bottom"].map(k=>{const a=panels.map(n=>rect(n)[k]);return round(Math.max(...a)-Math.min(...a))}):[];
    take("panel-edges",hosts.join(" | "),ready && offsets.every(x=>x<=tolerance),{offsets});
  }
  for(const {selector,item,box,picture,baseline,minFill=.32,minWidth=0,avoidOrphan=false,tolerance=2} of spec.galleries||[]){
    const grids=all(selector);
    if(!grids.length)take("gallery",selector,false);
    for(const g of grids){
      const rows=[],cards=all(item,g),fill=[],widths=[];
      for(const n of cards){
        const r=rect(n),b=pick(box,n),p=b&&all(picture,b).find(x=>x!==b);
        widths.push(round(r.width));
        const bounds=b&&rect(b),source=p&&rect(p);
        const loaded=p && (p.matches("img")?p.complete&&p.naturalWidth>0:p.matches("svg,canvas")||style(p).backgroundImage!=="none");
        let area=0;
        if(loaded){
          let w=source.width,h=source.height;
          if(p.matches("img") && style(p).objectFit==="contain"){
            const scale=Math.min(w/p.naturalWidth,h/p.naturalHeight);
            w=p.naturalWidth*scale;h=p.naturalHeight*scale;
          }
          if(source.left>=bounds.left-1 && source.top>=bounds.top-1 && source.right<=bounds.right+1 && source.bottom<=bounds.bottom+1)
            area=w*h/(bounds.width*bounds.height);
        }
        fill.push(Math.round(area*1000)/1000);
        let row=rows.find(x=>Math.abs(x.top-r.top)<=tolerance);
        if(!row)rows.push(row={top:r.top,lines:[]});
        const mark=baseline?pick(baseline,n):n;
        row.lines.push(mark?rect(mark).top:NaN);
      }
      const count=rows.map(r=>r.lines.length),delta=rows.map(r=>round(Math.max(...r.lines)-Math.min(...r.lines)));
      take("gallery-pictures",selector,fill.length && fill.every(v=>v>=minFill),{fill});
      take("gallery-rows",selector,widths.length && widths.every(w=>w>=minWidth) &&
        delta.every(v=>v<=tolerance) && (!avoidOrphan||count[0]<=2||count.at(-1)!==1),{count,delta,widths});
    }
  }
  for(const selector of spec.flatNavigation||[]){
    const current=all(selector);
    const marked=current.some(n=>{
      const c=style(n);
      return /inset/.test(c.boxShadow)||parseFloat(c.borderLeftWidth)>parseFloat(c.borderRightWidth)||
        ["::before","::after"].some(part=>{const s=getComputedStyle(n,part);
          return !["none","normal"].includes(s.content)&&s.display!=="none"&&parseFloat(s.width)<=6&&parseFloat(s.height)>8;});
    });
    take("flat-navigation",selector,current.length===1&&!marked,{count:current.length,marked});
  }
  for(const {selector,content,minX=6,minY=2} of spec.selected||[]){
    const active=all(selector);
    if(!active.length)take("selected",selector,false);
    for(const n of active){
      const r=rect(n),lines=content?all(content,n).map(rect):textBoxes(n);
      const pads=lines.length?[
        Math.min(...lines.map(b=>b.left))-r.left,r.right-Math.max(...lines.map(b=>b.right)),
        Math.min(...lines.map(b=>b.top))-r.top,r.bottom-Math.max(...lines.map(b=>b.bottom))
      ].map(round):[];
      take("selected",selector,pads.length===4&&pads.every((v,i)=>v>=(i<2?minX:minY)),{pads});
    }
  }
  for(const css of spec.actions||[]){
    const list=all(css);
    take("unreachable",css,list.length>0&&list.every(n=>inWindow(rect(n))&&canHit(n)),{matches:list.length});
  }
  for(const {panel,trigger,choice} of spec.popups||[]){
    // Portals can be siblings of the checked form.
    const p=pick(panel,document.body),button=pick(trigger);
    const options=p&&choice?all(choice,p):[];
    take("popup",panel,p&&button?.getAttribute("aria-expanded")==="true"&&inWindow(rect(p))&&
      canHit(p)&&(!choice||options.some(canHit)),{choices:options.length});
  }
  for(const {selector,axis="y",minFill=0,maxFill=1,maxBlank=Infinity} of spec.density||[]){
    const list=all(selector);
    if(!list.length)take("density",selector,false);
    for(const n of list){
      const {fill,blank}=occupancy(n)[axis];
      take("density",selector,fill>0&&fill>=minFill&&fill<=maxFill&&blank<=maxBlank,{axis,fill,blank});
    }
  }
  const ctx=document.createElement("canvas").getContext("2d");
  const normalize=value=>{
    if(!value||/var\(|currentcolor|inherit|initial|unset/i.test(value)||!CSS.supports("color",value))return null;
    ctx.fillStyle="#000";ctx.fillStyle=value;
    return ctx.fillStyle;
  };
  for(const {selector,property="background-color",value} of spec.colors||[]){
    const list=all(selector);
    const expected=normalize(value.startsWith("--")?style(scope).getPropertyValue(value).trim():value);
    const colors=[...new Set(list.map(n=>normalize(style(n).getPropertyValue(property).trim())))];
    take("color",selector,expected&&colors.length===1&&colors[0]===expected,{property,expected,colors});
  }
  const native="input[type=date],input[type=time],input[type=datetime-local],select";
  for(const {selector,enhanced,allowNative} of spec.controls||[]){
    const controls=all(selector);
    if(!controls.length)take("control",selector,false);
    for(const n of controls){
      const custom=!!pick(enhanced,n);
      const fallback=!custom&&!!pick(native,n);
      const allowed=fallback&&typeof allowNative==="string"&&!!allowNative.trim();
      take(custom?"control":"native",selector,custom||allowed);
      if(fallback)fallbacks.push({selector,allowed,reason:allowed?allowNative:""});
    }
  }
  for(const entry of all(native)){
    const editor=entry.closest(".oe-editor");
    if(!editor?.querySelector("[aria-haspopup]")&&!entry.matches("[data-page-size]")&&
      !(spec.controls||[]).some(c=>all(c.selector).some(n=>inside(entry,n))))
      warnings.push({code:"verify-native",type:entry.type});
  }
  return result();
}
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const sha=data=>crypto.createHash("sha256").update(data).digest("hex");
const text=x=>typeof x==="string"&&!!x.trim();

async function capturePage(page,{id,file,...spec}){
  if(!text(id)||!text(file)||!file.toLowerCase().endsWith(".png"))throw Error("需提供场景 ID 和 PNG 文件名");
  await page.evaluate(async()=>{
    await document.fonts.ready;
    await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
  });
  const measured=await page.evaluate(measurePage,spec);
  const png=await page.screenshot({type:"png",fullPage:true,animations:"disabled",scale:"css"});
  fs.mkdirSync(path.dirname(file),{recursive:true});
  fs.writeFileSync(file,png);
  return {id,file,sha256:sha(png),...measured};
}

// Keep final-page screenshots independent from component similarity and plan ranking.
function reviewPages({samples=[],reviews=[],expected=[],baseDir="."}={}){
  const geometry=[],visual=[];
  const wanted=new Set(expected);
  const unique=(list,id)=>list.filter(x=>x?.id===id);
  if(!wanted.size||wanted.size!==expected.length||!expected.every(text))geometry.push("未声明唯一场景");
  if(samples.some(s=>!wanted.has(s?.id)))geometry.push("出现计划外采样");
  if(reviews.some(s=>!wanted.has(s?.id)))visual.push("出现计划外评阅");
  const files=new Set();
  for(const id of wanted){
    const matches=unique(samples,id),notes=unique(reviews,id);
    if(matches.length!==1){geometry.push(id+" 采样缺失或重复");visual.push(id+" 无唯一截图");continue}
    const s=matches[0];
    const checks=Array.isArray(s.checks)?s.checks:[];
    if(!(s.width>0&&s.height>0&&s.passed===true&&s.issues?.length===0&&
      ["scope","content","overflow"].every(code=>checks.some(x=>x.code===code))&&checks.every(x=>x.pass===true)))
      geometry.push(id+" 页面测量未通过");
    let verified=false;
    if(text(s.file))try{
      const file=fs.realpathSync(path.resolve(baseDir,s.file));
      const png=fs.readFileSync(file);
      verified=!files.has(file)&&png.subarray(0,8).toString("hex")==="89504e470d0a1a0a"&&
        png.readUInt32BE(16)>=s.width&&png.readUInt32BE(20)>=s.height&&sha(png)===s.sha256;
      files.add(file);
    }catch{/* Missing files do not qualify as visual evidence. */}
    if(!verified)visual.push(id+" 截图缺失、重复或校验失败");
    const note=notes[0];
    if(notes.length!==1||note.sha256!==s.sha256||note.verdict!=="pass"||!text(note.note))
      visual.push(id+" 缺少绑定当前截图的通过记录");
  }
  const geometryPassed=geometry.length===0,visualPassed=wanted.size>0&&visual.length===0;
  return {geometryPassed,visualPassed,passed:geometryPassed&&visualPassed,issues:[...geometry,...visual],
    warnings:samples.flatMap(s=>(s?.warnings||[]).map(w=>({id:s.id,...w}))),
    fallbacks:samples.flatMap(s=>(s?.fallbacks||[]).map(f=>({id:s.id,...f})))};
}

function diversity(positions){
  const workflows=new Set(["ui-document","ui-master-detail","ui-work-queue","ui-allocation","ui-trace"]);
  const basic=/^(?:ui-(?:search|select|filters|segment|status|feedback|progress|field)|list-pagination|ld-|tk-|ck-|pk-|fk-)/;
  const known=new Set(require("../components/manifest.json").map(c=>c.id));
  const rows=new Map(),variants=new Set(),variantPositions=new Set();
  for(const p of positions){
    const region=p.region||p.key;
    if(!text(p.route)||!text(region)||!known.has(p.id)||p.visible===false||
      p.integrity==="failed"||p.fidelity==="failed"||!["mount","native","nested"].includes(p.mode))continue;
    const key=JSON.stringify([p.route,region,p.id,p.mode]);
    rows.set(key,p);
    if(text(p.variant)){
      variants.add(p.id+"/"+p.variant);
      variantPositions.add(key);
    }
  }
  const items=[...rows.values()];
  const group=xs=>{
    const ids=[...new Set(xs.map(x=>x.id))].sort();
    return {types:ids.length,positions:xs.length,ids};
  };
  return {components:group(items),business:group(items.filter(x=>!basic.test(x.id))),
    workflows:group(items.filter(x=>workflows.has(x.id)&&x.mode==="mount"&&!x.parent)),
    variants:{types:variants.size,positions:variantPositions.size,ids:[...variants].sort()},
    byMode:Object.fromEntries(["mount","native","nested"].map(mode=>[mode,items.filter(x=>x.mode===mode).length]))};
}
module.exports={measurePage,capturePage,reviewPages,diversity};

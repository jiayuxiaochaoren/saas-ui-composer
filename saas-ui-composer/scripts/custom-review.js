"use strict";
// Independent of the foreground "has content" probe. Expectations come from
// the authorized model. No form values, row identifiers or DOM text in receipts.
const {createHash}=require("node:crypto");
const hash=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const text=x=>typeof x==="string"&&!!x.trim();
const semantic=require("./semantic-audit.js");
const array=x=>Array.isArray(x)?x:[];
const theme=s=>s.theme??"light";
const context=s=>JSON.stringify([s.route,s.state,s.width,s.view??null,theme(s)]);
const key=s=>JSON.stringify([context(s),s.region]);
const label=s=>[s.route,s.state,s.view,s.width,theme(s),s.region].filter(Boolean).join("/");
const enabled=plan=>["1.8.6","1.8.7","1.8.8"].includes(plan.reviewVersion)||plan.customReview===true||plan.designReview===true;
function validateScene(s){
  const issues=[];
  const receipt=s?.kind==="receipt";
  if(!s||!["route","state","region","selector",...(receipt?[]:["title","reference"])].every(k=>text(s[k]))||
    !Number.isInteger(s.width)||s.width<1||!text(theme(s))||!text(s.group??"standard"))
    return ["定制区域需登记入口、状态、宽度、标题与独立参照"];
  if(receipt&&(s.empty||s.actions?.length||array(s.fields).some(f=>f?.scope!=="region")))
    issues.push("行内回执只核对当前区域实测反馈");
  if(s.rowRole&&!/^(record|order|product|customer|resource|candidate|account|project|station|run|event|id|key|[a-z]+(?:Id|Key))$/.test(s.rowRole))
    issues.push("rowRole 只能绑定对象标识");
  if(s.tokens!=null&&(!Array.isArray(s.tokens)||s.tokens.some(k=>!text(k)||!/^--[\w-]+$/.test(k))||
    new Set(s.tokens).size!==s.tokens.length))issues.push("主题变量需使用唯一 CSS 自定义属性");
  if(s.themeProbe&&(!text(s.themeProbe.selector)||!/^data-[\w-]+$/.test(s.themeProbe.attr??"data-theme")||
    !text(s.themeProbe.value??theme(s))))issues.push("主题探针需声明容器和主题属性");
  if(s.minCompleteRows!=null&&(!Number.isSafeInteger(s.minCompleteRows)||s.minCompleteRows<1||s.empty))
    issues.push("首屏完整记录数需为正整数，空态单独验证");
  const fields=array(s.fields),actions=array(s.actions);
  if(!fields.length&&!s.empty)issues.push("缺少定制字段与独立预期值");
  if(s.empty&&(!text(s.empty.selector)||!text(s.empty.expected)||fields.length||actions.length))
    issues.push("空态需声明独立说明，不得提供行数据或行操作");
  if(s.actions!=null&&!Array.isArray(s.actions))issues.push("操作清单无效");
  for(const list of [fields,actions]){
    if(list.some(f=>!text(f?.key)||!text(f?.selector))||new Set(list.map(f=>f?.key)).size!==list.length)
      issues.push("字段和操作分别需要唯一键及选择器");
  }
  const compiled=semantic.compile(s);
  issues.push(...compiled.issues);
  const keys=JSON.stringify(compiled.ids.sort());
  for(const a of actions){
    if(!["row","region"].includes(a?.scope??"row")||
      (a?.attr!=null&&!/^data-[\w-]+$/.test(a.attr)))issues.push("操作位置或动作属性无效");
    const states=a?.expectedByKey;
    if(a?.keyboard){
      const {entry,paths}=a.keyboard,enabled=compiled.ids.filter(k=>!states||states[k]==="enabled");
      if(a.scope==="region"||!text(entry)||!enabled.length||!paths||typeof paths!=="object"||
        JSON.stringify(Object.keys(paths).sort())!==JSON.stringify(enabled.sort())||
        !Object.values(paths).every(path=>Array.isArray(path)&&path.every(k=>/^(Arrow(Left|Right|Up|Down)|Home|End)$/.test(k))))
        issues.push("复合控件需提供 Tab 入口与逐对象方向键路径");
    }
    if(states!=null&&(a.scope==="region"||typeof states!=="object"||Array.isArray(states)||
      JSON.stringify(Object.keys(states).sort())!==keys||
      !Object.values(states).every(v=>["enabled","hidden","disabled"].includes(v))))
      issues.push("逐行权限需覆盖全部对象，使用 enabled、hidden 或 disabled");
  }
  return issues;
}
function validatePlan(plan){
  const issues=[],scenes=array(plan.customScenes),seen=new Set(),pages=array(plan.pages);
  if(plan.customScenes!=null&&!Array.isArray(plan.customScenes))issues.push("customScenes 需为数组");
  for(const s of scenes){
    const errors=validateScene(s);
    if(errors.length){issues.push(...errors.map(e=>"定制场景 "+(s?.region||"?")+" · "+e));continue}
    const p=pages.find(p=>p?.id===s.route),r=array(p?.regions).find(r=>r?.key===s.region);
    const fail=msg=>issues.push(label(s)+" · "+msg);
    if(seen.has(key(s)))fail("重复的定制场景");
    seen.add(key(s));
    if(!p||r?.status!=="project"||r.selector!==s.selector||!array(p.states).includes(s.state)||
      (r.state&&r.state!==s.state)||!array(p.widths??plan.widths).includes(s.width)){
      fail("定制区域、选择器或场景与交付计划不符");continue;
    }
    if(s.kind==="receipt"&&r.kind!=="feedback")fail("无标题回执仅适用于反馈控件");
    if(s.empty)continue;
    const sources=array(p.automatic).filter(a=>a&&([r.key,r.from,r.completes].includes(a.key)||p.decisions?.[a.key]?.key===r.key));
    for(const d of array(plan.selectionEvidence?.records)){
      if(d?.id!=="custom"||d.region!==r.key||(d.finalRoute??d.route)!==p.id)continue;
      const origin=array(pages.find(x=>x?.id===d.route)?.automatic).find(x=>x?.key===d.key);
      if(origin&&!sources.includes(origin))sources.push(origin);
    }
    const fields=new Set(s.fields.map(f=>f.key)),actions=new Set(array(s.actions).map(a=>a.key));
    for(const slot of sources){
      for(const field of Object.keys(slot.bindings||{}))
        if(s.rowRole!==field&&!fields.has(field))fail("缺少定制字段断言 "+field);
      const opening=slot.request?.readOnly&&slot.request?.events?.includes("onOpen");
      for(const action of [...array(slot.request?.actionKeys),...(opening?["open"]:[])])
        if(!actions.has(action))fail("缺少定制动作断言 "+action);
    }
  }
  for(const p of pages)for(const r of array(p?.regions).filter(r=>r?.status==="project")){
    for(const width of array(p.widths??plan.widths)){
      const at=scenes.filter(s=>s?.route===p.id&&s.region===r.key&&s.width===width);
      const where=[p.id,r.key,width].join("/");
      if(!at.some(s=>!s.empty))issues.push(where+" · 缺少定制内容实测计划");
      for(const f of array(plan.review184?.scenes)){
        if(f?.route!==p.id||f.width!==width||!array(f.targets).some(t=>t?.region===r.key&&t.id==="custom"))continue;
        if(!at.some(s=>s.state===f.state&&(s.view??null)===(f.view??null)))issues.push(where+" · 缺少定制前景 "+f.state);
      }
    }
  }
  return issues;
}

// Self-contained for Playwright. Query each open shadow root independently.
// An assertion never consults hidden text, editable values or a second row.
const inspect=require("./component-contract.js").browserProbe(function inspect(scene,contract){
  const issues=[],checks=[],styles={},tokens={};
  // Keep the public page.evaluate(inspect, legacyScene) route working.
  if(!scene.ids)scene={...scene,ids:Object.keys(scene.fields?.[0]?.expectedByKey||{}),
    fields:(scene.fields||[]).map(f=>({scope:"row",...f}))};
  const check=(name,pass,extra={})=>{
    checks.push({name,pass:!!pass,...extra});
    if(!pass)issues.push(name);
  };
  const clean=v=>String(v??"").replace(/\s+/g," ").trim();
  const up=n=>n.assignedSlot||n.parentElement||n.getRootNode()?.host;
  const inside=(n,parent)=>{for(;n;n=up(n))if(n===parent)return true;return false};
  const css=n=>getComputedStyle(n),box=n=>n.getBoundingClientRect();
  function visible(n){
    if(!n||!box(n).width||!box(n).height)return false;
    for(let p=n;p;p=up(p)){
      const st=css(p);
      if(p.matches('[hidden],[aria-hidden="true"],[inert]')||st.visibility!=="visible"||
        st.contentVisibility==="hidden"||+st.opacity===0)return false;
    }
    return true;
  }
  function find(root,sel){
    if(sel===":scope")return visible(root)?[root]:[];
    const roots=[root],out=[];
    if(root.shadowRoot)roots.push(root.shadowRoot);
    for(const r of roots){
      for(const n of r.querySelectorAll("*"))if(n.shadowRoot)roots.push(n.shadowRoot);
      for(const n of r.querySelectorAll(sel))if(visible(n))out.push(n);
    }
    return out;
  }
  function one(root,sel){
    const found=find(root,sel);
    if(found.length!==1)throw Error("可见目标需唯一 "+sel+" × "+found.length);
    return found[0];
  }
  function read(n){
    if(n.matches("input,textarea,select,[contenteditable],script,style,template"))return "";
    return [...n.childNodes].map(c=>c.nodeType===3?c.data:c.nodeType===1&&visible(c)?read(c):"").join("");
  }
  const font=["fontFamily","fontSize","fontWeight","lineHeight","letterSpacing","color"];
  const signature=(n,props)=>Object.fromEntries(props.map(p=>[p,css(n)[p]]));
  const rectInside=(r,p)=>r.left>=p.left-1&&r.right<=p.right+1&&r.top>=p.top-1&&r.bottom<=p.bottom+1;
  function hit(n,x,y){
    for(let el=n;el;el=el.getRootNode().host){
      if(!el.contains(el.getRootNode().elementFromPoint(x,y)))return false;
    }
    return true;
  }
  function within(n,host){
    const r=box(n);
    if(!rectInside(r,box(host))||(n.clientWidth&&n.scrollWidth>n.clientWidth+1))return false;
    for(let p=up(n);p;p=up(p)){
      const st=css(p),b=box(p);
      if(st.overflowX!=="visible"&&(r.left<b.left-1||r.right>b.right+1)||
        st.overflowY!=="visible"&&(r.top<b.top-1||r.bottom>b.bottom+1))return false;
    }
    return true;
  }
  // Do not classify a later row as inaccessible just because it starts below
  // the fold. Scroll only actual scrollports. Clipping by overflow:hidden
  // remains a failure. Restore inner scrollers before the page itself.
  function visit(n,test){
    const scrolls=[];
    for(let p=up(n);p;p=up(p)){
      const st=css(p);
      if(p===document.scrollingElement||/auto|scroll/.test(st.overflowY)&&p.scrollHeight>p.clientHeight+1)
        scrolls.push({p,top:p.scrollTop,left:p.scrollLeft});
    }
    let moved=false;
    try{
      for(const {p} of scrolls){
        const r=box(n),top=p===document.scrollingElement?0:box(p).top+p.clientTop;
        const height=p===document.scrollingElement?innerHeight:p.clientHeight;
        if(r.top<top-1||r.bottom>top+height+1){
          p.scrollTo({top:p.scrollTop+r.top-top+(r.height-height)/2,behavior:"instant"});
          moved=true;
        }
      }
      const r=box(n);
      return r.top>=-1&&r.bottom<=innerHeight+1&&test(r);
    }finally{
      if(moved)for(const {p,top,left} of scrolls){
        p.scrollTo({top,left,behavior:"instant"});
        if(Math.abs(p.scrollTop-top)>1||Math.abs(p.scrollLeft-left)>1)issues.push("未能恢复原滚动位置");
      }
    }
  }
  function readable(n,host){
    return visit(n,()=>{
      if(!within(n,host)||css(n).fontSize==="0px"||css(n).color==="rgba(0, 0, 0, 0)")return false;
      const range=document.createRange();
      range.selectNodeContents(n);
      const lines=[...range.getClientRects()].filter(b=>b.width>0&&b.height>0);
      return lines.length>0&&contract.painted(n,()=>lines.every(b=>hit(n,b.left+b.width/2,b.top+b.height/2)));
    });
  }
  function checkTitle(title,ref,host){
    check("标题或独立参照不符",!inside(ref,host)&&!inside(host,ref)&&clean(read(title))&&clean(read(ref))&&
      readable(title,host)&&readable(ref,document.documentElement));
    const ctx=document.createElement("canvas").getContext("2d",{willReadFrequently:true});
    const color=value=>{
      ctx.clearRect(0,0,1,1);
      ctx.fillStyle=value;ctx.fillRect(0,0,1,1);
      return [...ctx.getImageData(0,0,1,1).data].map(x=>x/255);
    };
    const mix=(fg,bg,a=fg[3])=>bg.map((x,i)=>fg[i]*a+x*(1-a));
    const luminance=rgb=>[.2126,.7152,.0722].reduce((sum,k,i)=>{
      const c=rgb[i];
      return sum+k*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
    },0);
    function heading(n){
      const level=Number(n.getAttribute("aria-level")||n.localName.match(/^h([1-6])$/)?.[1])||0;
      const style=css(n),size=parseFloat(style.fontSize),weight=Number(style.fontWeight);
      let bg=[1,1,1],layers=[],complex=false;
      for(let p=n;p;p=up(p)){
        const st=css(p),layer=color(st.backgroundColor);
        if(st.backgroundImage!=="none"||+st.opacity<1)complex=true;
        layers.push(layer);
        if(layer[3]===1)break;
      }
      for(const layer of layers.reverse())bg=mix(layer,bg);
      const a=luminance(bg),b=luminance(mix(color(style.color),bg));
      const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
      if(complex)issues.push("需人工复核标题合成背景对比度");
      else check("标题对比不足",ratio>=(size>=24||size>=18.66&&weight>=700?3:4.5),{ratio});
      return {level,size,weight,dark:a<.18};
    }
    const target=heading(title),base=heading(ref),refFont=signature(ref,font);
    styles.title={...signature(title,font),level:target.level,dark:target.dark};
    const peers=!target.level||!base.level||target.level===base.level;
    if(!peers){
      const [higher,lower]=target.level<base.level?[target,base]:[base,target];
      check("标题层级倒置或无法区分",higher.size>lower.size||higher.size===lower.size&&higher.weight>lower.weight);
    }
    for(const k of font){
      if(!peers&&k!=="fontFamily"||target.dark!==base.dark&&["color","letterSpacing"].includes(k))continue;
      check("标题与参照不符 "+k,styles.title[k]===refFont[k]);
    }
  }
  function action(a,parent,host,expected="enabled"){
    if(expected==="hidden"){
      check("无权动作仍可见 "+a.key,!find(parent,a.selector).length);
      return;
    }
    const n=one(parent,a.selector);
    const attr=a.attr||"data-action";
    let disabled=false;
    for(let p=n;p;p=up(p))if(p.matches(':disabled,[aria-disabled="true"]'))disabled=true;
    const bound=n.hasAttribute(attr)?n.getAttribute(attr)===a.key:!a.attr;
    if(expected==="disabled"){
      check("禁用状态或动作不符 "+a.key,disabled&&bound&&visit(n,()=>within(n,host)));
      return;
    }
    const reachable=n.matches('button,a[href],input[type=button],input[type=submit],[role="button"],[role="link"]')&&
      (n.tabIndex>=0||a.keyboard)&&!disabled&&css(n).pointerEvents!=="none"&&bound&&
      !!clean(n.getAttribute("aria-label")||read(n)||n.getAttribute("title")||n.getAttribute("aria-labelledby"))&&
      visit(n,r=>within(n,host)&&hit(n,r.left+r.width/2,r.top+r.height/2));
    check("动作不可达或归属不符 "+a.key,reachable);
    styles.action??=signature(n,[...font,"borderRadius","height","backgroundColor"]);
  }
  try{
    const host=one(document,scene.selector),receipt=scene.kind==="receipt";
    const title=receipt?null:one(host,scene.title),ref=receipt?host:one(document,scene.reference);
    const r=box(host);
    check("视口不符",innerWidth===scene.width);
    if(scene.themeProbe){
      const probe=scene.themeProbe;
      check("实际主题不符",one(document,probe.selector).getAttribute(probe.attr||"data-theme")===(probe.value??scene.theme??"light"));
    }
    check("容器溢出或不在前景",r.left>=-1&&r.right<=innerWidth+1&&r.bottom>0&&r.top<innerHeight&&
      host.scrollWidth<=host.clientWidth+1&&document.documentElement.scrollWidth<=document.documentElement.clientWidth+1,
      {width:r.width,height:r.height});
    styles.region=signature(host,["fontFamily","backgroundColor","borderRadius","paddingTop","paddingLeft","paddingRight","paddingBottom"]);
    if(receipt)check("未命中真实行内反馈",host.matches('[role=status],[role=alert],[aria-live]:not([aria-live=off])')&&clean(read(host)));
    else checkTitle(title,ref,host);
    for(const k of scene.tokens||[]){
      const z=css(host).getPropertyValue(k).trim();
      check("主题变量不符 "+k,z&&z===css(ref).getPropertyValue(k).trim());
      tokens[k]=z;
    }
    const rows=scene.rows?find(host,scene.rows):[],seen=new Set(),axes=new Map(),targets=new Set();
    if(scene.empty){
      const note=one(host,scene.empty.selector);
      check("空态与预期不符",!rows.length&&note!==title&&clean(read(note))===clean(scene.empty.expected)&&readable(note,host));
    }else{
      if(scene.minCompleteRows){
        const complete=rows.filter(n=>{
          const b=box(n);
          if(b.top<0||b.bottom>innerHeight||b.left<0||b.right>innerWidth)return false;
          for(let parent=up(n);parent;parent=up(parent)){
            if(css(parent).overflowY!=="visible"&&!rectInside(b,box(parent)))return false;
          }
          return true;
        });
        check("首屏完整记录不足",complete.length>=scene.minCompleteRows,{count:complete.length});
      }
      const {ids,groupIds}=scene;
      check("对象数不符",rows.length===ids.length,{count:rows.length});
      const groups=new Map();
      if(scene.groups){
        const g=scene.groups;
        for(const n of find(host,g.selector)){
          const id=n.getAttribute(g.key);
          check("分组键错误或重复",groupIds.includes(id)&&!groups.has(id));
          groups.set(id,n);
        }
        check("缺少分组",groups.size===groupIds.length);
      }
      function verify(f,part,container,expected){
        const n=one(part,f.selector);
        const value=clean(read(n));
        check("字段与对象预期不符 "+f.key,n!==title&&![...targets].some(e=>inside(n,e)||inside(e,n))&&
          !!value&&value===clean(expected));
        targets.add(n);
        check("字段遮挡或超出容器 "+f.key,readable(n,container));
        if(f.scope==="row")styles.body??=signature(n,font);
        if(f.align){
          const range=document.createRange();
          range.selectNodeContents(n);
          const b=range.getBoundingClientRect();
          const axis=f.align==="center"?(b.left+b.right)/2:b[f.align];
          if(!axes.has(f.key))axes.set(f.key,axis);
          const delta=Math.abs(axis-axes.get(f.key));
          check("同列错位 "+f.key,b.width>0&&delta<=1,{delta});
        }
        return n;
      }
      for(const row of rows){
        const id=row.getAttribute(scene.rowKey);
        check("缺少、重复或意外的对象键",!!id&&!seen.has(id)&&ids.includes(id));
        seen.add(id);
        if(scene.groups){
          const owners=[...groups].filter(([,n])=>inside(row,n));
          check("记录所属分组不符",owners.length===1&&owners[0][0]===scene.groups.byRow[id]);
        }
        for(const f of scene.fields.filter(f=>f.scope==="row"))verify(f,row,host,f.expectedByKey[id]);
        for(const a of scene.actions||[])if(a.scope!=="region")action(a,row,host,a.expectedByKey?.[id]);
      }
      for(const f of scene.fields){
        if(f.scope==="row")continue;
        if(f.scope==="group"){
          for(const [id,g] of groups){
            const n=verify(f,g,g,f.expectedByKey[id]);
            check("组字段误用行内容 "+f.key,!rows.some(row=>inside(n,row)));
          }
        }else if(f.scope==="linked"){
          const selected=one(host,f.link.selected),target=one(document,f.link.selector);
          const active=rows.filter(r=>r.matches('[aria-selected=true],[aria-current]:not([aria-current=false]),[data-selected=true]'));
          check("联动来源或目标对象不符 "+f.key,rows.includes(selected)&&selected.getAttribute(scene.rowKey)===f.link.value&&
            !selected.matches('[aria-selected=false],[aria-current=false],[data-selected=false]')&&
            (!active.length||active.length===1&&active[0]===selected)&&
            target.getAttribute(f.link.key)===f.link.value&&!rows.some(row=>inside(target,row)));
          verify(f,target,target,f.expected);
        }else{
          const page=f.scope==="page";
          const n=verify(f,page?document:host,page?document.documentElement:host,f.expected);
          check("字段位置不符 "+f.key,page?!inside(n,host):!rows.some(r=>inside(n,r))&&![...groups.values()].some(g=>inside(n,g)));
        }
      }
      if(styles.body){
        const t=styles.title,b=styles.body;
        check("标题与正文缺少层级",parseFloat(t.fontSize)>parseFloat(b.fontSize)||+t.fontWeight>+b.fontWeight);
      }
      for(const a of scene.actions||[])if(a.scope==="region")action(a,host,host);
    }
  }catch(e){issues.push(e.message)}
  return {issues,checks,styles,tokens,height:innerHeight};
});
// Opt-in only. Tab must reach the declared entry. Each path then travels from
// that same entry, verifying the actual focus, including aria-activedescendant.
async function checkNavigation(page,scene,action,result){
  const {entry,paths}=action.keyboard,host=page.locator(scene.selector);
  const start=host.locator(entry);
  const name="复合控件方向键不可达 "+action.key;
  try {
    if(await start.count()!==1)throw Error("入口不唯一");
    await require("./visual-review.js").tabTo(page,start);
    for(const [key,path] of Object.entries(paths)){
      for(const k of path)await page.keyboard.press(k);
      const actual=await host.locator(scene.rows).evaluateAll((rows,{rowKey,key,selector})=>{
        const row=rows.find(n=>n.getAttribute(rowKey)===key);
        const n=selector===":scope"?row:row?.querySelector(selector);
        if(!n)return false;
        const root=n.getRootNode(),active=root.activeElement;
        return !!active&&active.matches(":focus-visible")&&(n===active||!!n.id&&active.contains(n)&&
          active.getAttribute("aria-activedescendant")===n.id&&root.getElementById(n.id)===n);
      },{rowKey:scene.rowKey,key,selector:action.selector});
      result.checks.push({name,pass:actual,steps:path.length});
      if(!actual)result.issues.push(name);
      // Require the reverse path to return to the same entry.
      const inverse={ArrowLeft:"ArrowRight",ArrowRight:"ArrowLeft",ArrowUp:"ArrowDown",ArrowDown:"ArrowUp",Home:"End",End:"Home"};
      for(const k of [...path].reverse())await page.keyboard.press(inverse[k]);
      if(!await start.evaluate(n=>n===n.getRootNode().activeElement,null,{timeout:1000}))throw Error("不能返回入口");
    }
  }catch(e){result.issues.push(name+" · "+e.message)}
}
async function capture(page,scene){
  const problems=validateScene(scene);
  if(problems.length)throw Error(problems.join(" / "));
  const {route,state,width,region,view}=scene;
  const {records,...safe}=scene;
  const {ids,fields,groupIds}=semantic.compile(scene);
  const result={route,state,width,region,...(view?{view}:{}),theme:theme(scene),spec:hash(scene),
    ...await page.evaluate(inspect,{...safe,ids,fields,groupIds})};
  for(const a of scene.actions||[])if(a.keyboard)await checkNavigation(page,scene,a,result);
  return {...result,sha256:hash(result)};
}
function review(scenes,samples){
  const issues=[],comparisons=[],valid=[],wanted=new Map(),seen=new Set();
  if(!Array.isArray(scenes)||!scenes.length||!Array.isArray(samples))issues.push("缺少定制计划或实测数组");
  for(const s of array(scenes)){
    const errors=validateScene(s);
    if(errors.length){issues.push(...errors);continue}
    if(wanted.has(key(s)))issues.push(label(s)+" · 重复的定制场景");
    wanted.set(key(s),s);
  }
  for(const sample of array(samples)){
    const k=sample&&key(sample),s=wanted.get(k);
    if(!s||seen.has(k)){issues.push("未计划或重复的定制证据 "+k);continue}
    seen.add(k);
    const {sha256,...data}=sample;
    if(sha256!==hash(data)||data.spec!==hash(s)||!array(data.checks).length||!(s.kind==="receipt"?data.styles?.region:data.styles?.title)||
      !Array.isArray(data.issues)||data.issues.length||data.checks.some(c=>c?.pass!==true)){
      issues.push(label(s)+" · 定制核验未通过 "+array(data.issues).join(" / "));continue;
    }
    valid.push({s,sample});
  }
  for(const [k,s] of wanted)if(!seen.has(k))issues.push(label(s)+" · 缺少实测");
  const groups=new Map();
  for(const {s,sample} of valid){
    const group=JSON.stringify([theme(s),s.width,s.group??"standard",sample.styles.title?.level,sample.styles.title?.dark]);
    const baselines=groups.get(group)||new Map();
    groups.set(group,baselines);
    for(const [role,signature] of Object.entries({...sample.styles,tokens:sample.tokens})){
      if(!baselines.has(role)){baselines.set(role,{s,signature});continue}
      const ref=baselines.get(role);
      const changed=[...new Set([...Object.keys(signature),...Object.keys(ref.signature)])]
        .filter(k=>signature[k]!==ref.signature[k]);
      comparisons.push({from:label(ref.s),to:label(s),role,changed});
      if(changed.length)issues.push(label(s)+" · 与 "+label(ref.s)+" 的 "+role+" 不一致 "+changed.join("/"));
    }
  }
  return {ok:!issues.length,issues,covered:valid.length,required:wanted.size,comparisons};
}
function reviewRows(scenes,rows){
  const samples=[],issues=[];
  for(const row of rows){
    for(const sample of array(row?.custom)){
      if(!sample||context(row)!==context(sample)||row.height!==sample.height)issues.push("定制证据与当前页面不符");
      else samples.push(sample);
    }
  }
  const result=review(scenes,samples);
  result.issues.push(...issues);
  result.ok=!result.issues.length;
  return result;
}
module.exports={enabled,context,validateScene,validatePlan,inspect,capture,review,reviewRows};

// Mounted components stay owned by the host. Apply only public appearance
// options for the closest scope, with explicit host props taking precedence.
(() => {
  "use strict";
  const mark="[data-o-region]",matches=(el,key)=>el?.dataset.oRegion?.split(/\s+/).includes(key);
  const visible=el=>!!el?.getClientRects().length&&el.getBoundingClientRect().width>0&&el.getBoundingClientRect().height>0&&
    !el.closest("[hidden],[aria-hidden=true],dialog:not([open])")&&
    (el.checkVisibility?el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}):getComputedStyle(el).visibility==="visible");
  const token=(css,key)=>css?.getPropertyValue("--"+key).trim();
  const localPaint=intent=>["1.10.1","1.10.2","1.10.3","1.10.4","1.10.5","1.10.6","1.10.7","1.10.8","1.10.9","1.10.10","1.10.11","1.10.12"].includes(intent.productVersion);
  const palette=("canvas surface soft subtle recessed control raised hover selected surface-edge surface-shadow control-shadow inset-shadow "+
    "ink muted line hair accent tint primary feature on-feature feature-line on-accent on-primary chart-2 chart-3 chart-4 chart-5 "+
    "chart-neutral series-stripes series-dots shadow danger success warning info chart-2-ink chart-3-ink chart-neutral-ink select-arrow "+
    "on-danger danger-ink on-success success-ink on-warning warning-ink on-info info-ink").split(" ");
  function controlProps(id,host,props={}){
    const zone=host.closest(mark),plan=OrbitPage.current();
    const list=plan?.reuse??OrbitPagePlan.reuse;
    const entry=list.find(p=>p.id===id&&matches(zone,p.key)),defaults=entry?.props;
    const intent=plan?.intent??OrbitPagePlan.intent,skin=intent?.render;
    const merged={...defaults,...props};
    if(["1.10.10","1.10.11","1.10.12"].includes(intent?.productVersion)&&id==="ui-ranking"&&entry?.binding?.metrics){
      const {metrics,activeMetric}=entry.binding;
      const current=merged.metric;
      const metric=metrics.find(m=>m.field===(current?.field??activeMetric));
      if(metric){
        merged.metric={field:metric.field,label:metric.label,...current};
        if(metric.additive===false)merged.metric.additive=false;
        if(metric.unit&&!current?.format)merged.metric.unit??=metric.unit;
      }
    }
    if(skin){
      const css=localPaint(intent)?getComputedStyle(host):null,appearance={};
      if(css&&!merged.theme&&(!merged.mode||merged.mode===skin.mode)){
        // Setting mode also selects a fallback palette in the library. Preserve
        // the actual colours of this host, including local surfaces.
        merged.mode=[token(css,"o-local-mode"),css.colorScheme,skin.mode].find(v=>v==="dark"||v==="light");
        const tokens={};
        for(const key of palette){
          const v=token(css,key);
          if(v)tokens[key]=v;
        }
        merged.tokens={...tokens,...merged.tokens};
      }
      const limits=globalThis.OrbitUI?.appearanceSizes??{controlHeight:[32,52],radius:[0,20],spacing:[4,20]};
      for(const [key,k,name] of [["controlHeight","controlHeight","control-h"],["controlRadius","radius","control-radius"],["space","spacing","space"]]){
        const [min,max]=limits[k];
        const value=token(css,name),n=/^\d+(?:\.\d+)?px$/.test(value)?parseFloat(value):skin.sizing[key];
        if(Number.isFinite(n)&&n>=min&&n<=max)appearance[k]=n;
      }
      if(["1.10.10","1.10.11","1.10.12"].includes(intent.productVersion)){
        const px=(name,fallback)=>{
          const v=token(css,name);
          return /^\d+(?:\.\d+)?px$/.test(v)?parseFloat(v):fallback;
        };
        const limit=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
        const density=plan?.density??OrbitPagePlan.density,chart=["ui-trend","ui-ranking","ui-donut"].includes(id);
        merged.density??=density==="compact"?"compact":"normal";
        const compact=merged.density==="compact",font=css.fontFamily;
        if(font.length<=200&&font.split(",").every(s=>/^(?:[\p{L}\p{N}_ -]+|"[\p{L}\p{N}_ -]+"|'[\p{L}\p{N}_ -]+')$/u.test(s.trim())))
          appearance.fontFamily=font;
        appearance.valueSize=id==="ui-trend"?limit(px("expr-muted-figure",compact?20:24),12,40):limit(parseFloat(css.fontSize),12,18);
        appearance.rowInset=limit(px("row-inset",px("o-edge",12)),12,40);
        if(chart){
          const gap=px("o-gap",skin.sizing.space??(density==="open"?24:18));
          appearance.panelInset=limit(px("panel-inset",compact?12:gap),0,48);
          if(merged.placement!=="inline"||id==="ui-donut")
            appearance.radius=limit(px("panel-radius",skin.sizing.panelRadius??appearance.radius??14),0,20);
        }
        if((chart||id==="ui-table")&&host.closest("[data-o-equal]")?.dataset.oEqual.trim()){
          merged.fillHeight??=true;
          if(merged.fillHeight)merged.distribution??="space-evenly";
        }
      }
      if(Object.keys(appearance).length&&(!Object.hasOwn(props,"appearance")||props.appearance&&typeof props.appearance==="object"&&!Array.isArray(props.appearance)))
        merged.appearance={...appearance,...merged.appearance};
    }
    if(["1.10.7","1.10.8","1.10.9","1.10.10","1.10.11","1.10.12"].includes(intent?.productVersion)&&["ui-select","ui-filters","ui-field","ui-pagination"].includes(id)){
      if(merged.enhanced===false&&!String(merged.nativeReason??"").trim())delete merged.enhanced;
      merged.enhanced??=true;
      if(merged.enhanced===false)host.dataset.oNativeReason=merged.nativeReason;
      else delete host.dataset.oNativeReason;
    }
    if(["1.10.7","1.10.8","1.10.9","1.10.10","1.10.11","1.10.12"].includes(intent?.productVersion)&&id==="list-pagination"&&merged.sizes?.length===1)
      merged.fixedSize??=true;
    return merged;
  }
  globalThis.OrbitMount=(id,host,props)=>OrbitUI.mount(id,host,controlProps(id,host,props));
  if(["1.10.7","1.10.8","1.10.9","1.10.10","1.10.11","1.10.12"].includes(globalThis.OrbitPagePlan?.intent?.productVersion))OrbitMount.props=controlProps;
  // Only report contrast when a solid, opaque foreground and background can
  // be resolved. Gradients, images and blended surfaces need the screenshot.
  function contrast(el,layers){
    function luminance(color){
      const m=/^rgb\((\d+), (\d+), (\d+)\)$/.exec(color);
      if(!m)return null;
      return m.slice(1).reduce((n,v,i)=>{
        const x=v/255;
        return n+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
      },0);
    }
    const ink=luminance(getComputedStyle(el).color);
    if(ink===null)return null;
    let bg=null;
    for(let node=el;node;node=node.parentElement){
      const s=getComputedStyle(node);
      if(+s.opacity!==1||s.mixBlendMode!=="normal"||s.filter!=="none")return null;
      if(bg!==null)continue;
      if(s.backgroundImage!=="none"||layers?.(node).length)return null;
      if(s.backgroundColor==="rgba(0, 0, 0, 0)")continue;
      bg=luminance(s.backgroundColor);
      if(bg===null)return null;
    }
    return bg===null?null:(Math.max(ink,bg)+.05)/(Math.min(ink,bg)+.05);
  }
  globalThis.OrbitIntent198=(plan,reuse,options)=>{
    const {answer,sync=[],adapt=[],emphasis}=plan.intent;
    const paint=localPaint(plan.intent),product=paint||plan.intent.productVersion==="1.10.0";
    const scoped=["1.10.9","1.10.10","1.10.11","1.10.12"].includes(plan.intent.productVersion);
    const layers=reuse.state==="page"||scoped?[]:
      [...document.querySelectorAll("dialog[open],[role=dialog],[role=alertdialog],[data-o-overlay]")].filter(visible);
    const scope=reuse.state==="page"?document:scoped?globalThis.OrbitSurface109():
      (product&&layers.findLast(n=>n.contains(document.activeElement)))||layers.at(-1);
    const regions=[...(scope?.querySelectorAll(mark)||[])];
    if(scope?.matches?.(mark))regions.unshift(scope);
    const owners=k=>regions.filter(r=>matches(r,k)&&visible(r));
    const current=["1.10.10","1.10.11","1.10.12"].includes(plan.intent.productVersion);
    const primary=k=>current?globalThis.OrbitPrimaryNode(k,owners(k)):owners(k)[0];
    const keyed=["1.10.5","1.10.6","1.10.7","1.10.8","1.10.9","1.10.10","1.10.11","1.10.12"].includes(plan.intent.productVersion),taskFirst=keyed||plan.intent.productVersion==="1.10.4",modern=taskFirst||plan.intent.productVersion==="1.10.3";
    const outside=(k,q)=>owners(k).flatMap(r=>[...(r.matches(q)?[r]:[]),...r.querySelectorAll(q)]
      .filter(el=>(current?el.closest(mark)===r:matches(el.closest(mark),k))&&visible(el)));
    const live=reuse.mounted.filter(m=>m.integrity&&m.visible);
    const parts=key=>outside(key,"[data-orbit-item],[data-orbit-native]").filter(el=>
      live.some(r=>r.key===key&&r.id===globalThis.OrbitUI?.identify?.(el)));
    // Prefer the host's current object to repeated values in a backing table.
    const inZone=(key,q)=>{
      const nodes=outside(key,q);
      if(!modern||nodes.length||!/^\[data-o-(value|next|result)\b/.test(q))return nodes;
      return parts(key).flatMap(el=>[...el.shadowRoot?.querySelectorAll(q)||[]].filter(n=>!n.closest(mark)&&visible(n)));
    };
    const issues=[],checks=[],render=plan.intent.render,observed={};
    // CSS colour is just a base. Record layer kinds, never URLs, content or selectors.
    const cache=(modern||plan.intent.productVersion==="1.10.2")&&new WeakMap();
    function paintLayers(el){
      if(cache.has(el))return cache.get(el);
      const kinds=[];
      for(const part of ["","before","after"]){
        const s=getComputedStyle(el,part?"::"+part:null),prefix=part?part+"-":"";
        if(part&&(["none","normal"].includes(s.content)||s.display==="none"||s.visibility!=="visible"||+s.opacity===0))continue;
        const bg=s.backgroundImage;
        if(bg.includes("gradient("))kinds.push(prefix+"gradient");
        if(/url\(|image-set\(/.test(bg)||part&&s.content.startsWith("url("))kinds.push(prefix+"image");
        if(part&&bg==="none"&&s.backgroundColor!=="rgba(0, 0, 0, 0)")kinds.push(prefix+"solid");
      }
      cache.set(el,kinds);
      return kinds;
    }
    function sample(key,role,el,id){
      const css=getComputedStyle(el),stack=new Set();
      let backdrop=null;
      for(let n=el;n;n=n.parentElement||n.getRootNode().host){
        for(const kind of paintLayers(n))stack.add(kind);
        const bg=getComputedStyle(n).backgroundColor;
        if(bg!=="rgba(0, 0, 0, 0)")backdrop??=bg;
        if(bg.startsWith("rgb("))break;
      }
      const graphic=el.matches("img,canvas,svg")?el:
        role==="custom"||role==="component"?el.querySelector(".plot svg")||el.querySelector("img,canvas,svg"):null;
      const type=graphic?.getBoundingClientRect().width>0&&graphic.localName;
      const line=id==="ui-trend"&&graphic?.querySelector("path[stroke]:not([stroke-dasharray])");
      const stroke=line&&getComputedStyle(line).stroke;
      observed.paint.push({key,role,...(id?{id}:{}),ink:css.color,background:css.backgroundColor,
        backdrop,layers:[...stack],size:parseFloat(css.fontSize),weight:css.fontWeight,radius:css.borderRadius,
        ...(type?{graphic:type}:{}),...(stroke&&CSS.supports("color",stroke)?{stroke}:{}),owned:!!el.closest("[data-o-own]")});
    }
    const inside=el=>visible(el)&&globalThis.OrbitMeasure199(el).complete;
    const reading=el=>{
      const s=getComputedStyle(el);
      return {size:parseFloat(s.fontSize),color:s.color,weight:s.fontWeight,font:s.fontFamily,visible:inside(el)};
    };
    const start=render&&scope===document&&scrollY<=1&&!(document.querySelector(".o-content")?.scrollTop);
    const actionable=el=>el.matches('button,a[href],summary,input[type=submit],[role=button][tabindex]')&&
      !el.closest('[inert],:disabled,[aria-disabled=true]')&&getComputedStyle(el).pointerEvents!=="none";
    const check=(key,test,ok)=>{checks.push({key,test,ok});if(!ok)issues.push({key,code:test})};
    const outcomes=Object.create(null);
    if(modern){
      observed.outcomes=outcomes;
      for(const key of plan.states?Object.keys(plan.states):reuse.active){
        if(plan.states){
          const state=plan.states[key];
          if(["empty","complete","loading","error","detail","folded"].includes(state))outcomes[key]=state;
          continue;
        }
        const declared=outside(key,"[data-o-outcome=empty],[data-o-outcome=complete]");
        const zero=owners(key).some(n=>n.dataset.oTotal==="0");
        const tables=parts(key).filter(n=>OrbitUI.identify(n)==="ui-table");
        if(!declared.length&&!(zero&&tables.length))continue;
        const notice=declared.find(n=>n.innerText?.trim()&&(!start||inside(n)));
        const empty=zero&&tables.some(n=>[...(n.shadowRoot||n).querySelectorAll(".no-orders")]
          .some(el=>el.innerText.trim()&&visible(el)&&(!start||OrbitMeasure199(el).inViewport)));
        // A notice in one column must never excuse pending work in another.
        const queue=taskFirst&&plan.flow?.opening&&key===plan.flow.job;
        const pending=queue?"[data-o-next][data-o-action-id],[data-o-selected-id] [data-o-next]":"[data-o-next]";
        if(!notice&&!empty||inZone(key,pending).some(actionable)||
          queue&&inZone(key,"[data-o-item],.orbit-record[data-id],[role=row]:has([role=cell],[role=gridcell])").length||
          outside(key,"[data-o-item],tbody tr:not(:has(.no-orders))").length||
          tables.some(n=>[...(n.shadowRoot||n).querySelectorAll("tbody tr:not(:has(.no-orders)),.orbit-record")].some(visible)))continue;
        const state=notice?.dataset.oOutcome||"empty";
        if(state==="empty"&&owners(key).some(n=>Number(n.dataset.oTotal)>0))continue;
        outcomes[key]=state;
      }
    }
    const role=(key,f)=>inZone(key,'[data-o-value="'+f+'"]').find(el=>el.textContent.trim()||el.matches("svg[aria-label],canvas[aria-label],img[alt]"));
    // Compare equivalent CSS colours without inserting a probe into a live page.
    let context;
    function color(v){
      if(!CSS.supports("color",v))return null;
      context??=document.createElement("canvas").getContext("2d");
      context.fillStyle=v;
      return context.fillStyle;
    }
    function painted(key,el,property,name,fallback){
      const css=getComputedStyle(el);
      if(fallback&&!token(css,name))name=fallback;
      const expected=color(token(css,name));
      const actual=color(css[property]);
      if(taskFirst&&el.matches(".o-action:is(:active,:hover,:disabled,[aria-disabled=true])")){
        (observed.states??=[]).push({key,property,state:el.matches(":disabled,[aria-disabled=true]")?"disabled":el.matches(":active")?"active":"hover",actual});
        return;
      }
      check(key,"paint-"+name,expected!==null&&expected===actual);
    }
    if(render){
      const page=document.querySelector(".o-page")||document.documentElement;
      const css=getComputedStyle(page),scopeLead=primary(plan.spotlight);
      const vars={...render.expected,...(render.sizing.space?{"o-gap":render.sizing.space+"px"}:{})};
      observed.variables=Object.fromEntries(Object.entries(vars).map(([k,expected])=>{
        const actual=token(css,k),hue=paint&&color(expected);
        const differs=hue?color(actual)!==hue:actual.toLowerCase()!==expected.toLowerCase();
        if(paint&&(!scoped||scope===document))check(plan.primary,"variable-"+k,!differs);
        return [k,{expected,actual,differs}];
      }));
      if(paint&&scope){
        if(scope===document&&page.matches(".o-page:not([data-o-own])")){
          painted(plan.primary,page,"backgroundColor","canvas");
          painted(plan.primary,page,"color","ink");
        }
        for(const el of scope.querySelectorAll(".o-panel,.o-action,.o-trace,[data-o-type=trace],.o-legend i,[data-o-type=key]")){
          if(el.closest("[data-o-own]")||!visible(el))continue;
          const key=reuse.active.find(k=>matches(el.closest(mark),k))||plan.primary;
          if(el.matches(".o-action")){
            painted(key,el,"backgroundColor","primary");
            painted(key,el,"color","on-primary");
          }else if(el.matches(".o-panel"))painted(key,el,"backgroundColor","surface");
          else painted(key,el,el.matches(".o-trace,[data-o-type=trace]")?"stroke":"backgroundColor","series","accent");
        }
      }
      observed.guidance=render.advice;
      if(scopeLead){
        const s=getComputedStyle(scopeLead);
        observed.surface={color:s.backgroundColor,ink:s.color,radius:s.borderRadius,width:scopeLead.clientWidth};
        if(render.local&&(!paint||!scopeLead.matches("[data-o-own]"))){
          const rgb=hex=>"rgb("+hex.slice(1).match(/../g).map(v=>parseInt(v,16)).join(", ")+")";
          check(render.local.key,"local-surface",s.backgroundColor===rgb(render.local.surface)&&s.color===rgb(render.local.ink));
        }
      }
      observed.readings=Object.create(null);
      if(start)for(const {key,fields,local} of plan.intent.essential||[]){
        if(outcomes[key])continue;
        for(const f of fields){
          const el=role(key,f);
          check(key,"essential-"+f,!!el&&(local&&taskFirst?visible(el):inside(el)));
        }
      }
      if(start&&answer&&!reuse.active.includes(answer.key)&&!outcomes[answer.key])check(answer.key,"primary-region",false);
    }
    if(answer&&reuse.active.includes(answer.key)&&!outcomes[answer.key]){
      const {key,value,compare}=answer;
      const a=role(key,value),c=compare&&role(key,compare);
      check(key,"primary-readout",!!a);
      if(compare)check(key,"comparison-readout",!!c);
      if(render){
        for(const f of [value,compare,...(answer.evidence||[])].filter(Boolean)){
          const el=role(key,f);
          if(el)observed.readings[f]=reading(el);
          if(f!==value&&f!==compare)check(key,"evidence-"+f,!!el);
          if(start&&el)check(key,"opening-"+f,inside(el));
        }
        if(answer.action&&plan.states?.[key]!=="readonly")check(key,"next-action",inZone(key,"[data-o-next]").some(el=>actionable(el)&&(!start||inside(el))));
      }
      if(a&&!a.closest("[data-o-own]")){
        const s=getComputedStyle(a);
        check(key,"emphasis-applied",s.getPropertyValue("--o-intent").trim()===emphasis);
        if(paint){
          const name={feature:"on-feature",dual:"accent",glow:"accent",series:"series",muted:"ink"}[emphasis];
          if(name)painted(key,a,"color",name,emphasis==="series"?"accent":undefined);
          if(emphasis==="feature")painted(key,a,"backgroundColor","feature");
        }
        if(!product&&c&&!a.matches("svg,canvas,img")&&!c.matches("svg,canvas,img"))
          check(key,"readout-order",parseFloat(s.fontSize)>=parseFloat(getComputedStyle(c).fontSize));
      }
    }
    const points=new Map(),pointIds=new Map();
    if(cache)observed.paint=[];
    for(const key of reuse.active){
      if(cache){
        // Bounded per role, independent of the row count or the number of data points.
        for(const [kind,q,limit] of [["region",mark,2],["figure","[data-o-type=figure],[data-o-value],[data-o-result]",4],
          ["action","[data-o-next],.o-action",2],["custom","[data-o-custom],.o-graphic,[data-o-type=graphic]",2]]){
          const set=inZone(key,q);
          if(kind==="figure"&&key===answer?.key)set.sort((a,b)=>Number(b.dataset.oValue===answer.value)-Number(a.dataset.oValue===answer.value));
          for(const el of set.slice(0,limit))sample(key,kind,el);
        }
      }
      for(const host of parts(key)){
        const root=host.shadowRoot||host,id=OrbitUI.identify(host);
        const share=[...root.querySelectorAll(".product-share")];
        if(id==="ui-ranking"&&share.length)check(key,"distribution-visible",share.every(visible));
        if(id==="ui-trend"&&root.querySelector(".measures[data-single]"))
          check(key,"single-readout",visible(root.querySelector(".measures strong"))&&!root.querySelector(".measures button"));
        if(paint&&id==="ui-segment")for(const el of root.querySelectorAll(".segment [aria-pressed=true]")){
          painted(key,el,"color","ink");
          painted(key,el,"backgroundColor","raised");
        }
        if(paint&&id==="ui-trend"){
          if(scoped){
            const chart=root.querySelector(".trend[data-o-selected-id]");
            if(visible(chart)){
              const dots=[...chart.querySelectorAll(".points [aria-current=true]")].filter(visible);
              const id=chart.dataset.oSelectedId;
              check(key,"point-selection",!!id&&dots.length===1&&dots[0].dataset.value===id);
              if(!pointIds.has(key))pointIds.set(key,[]);
              pointIds.get(key).push(id);
            }
          }
          const output=root.querySelector(".selected-point");
          if(visible(output)){
            if(!points.has(key))points.set(key,[]);
            points.get(key).push(output);
            for(const el of output.querySelectorAll("strong"))painted(key,el,"color","ink");
          }
          for(const line of root.querySelectorAll(".plot svg path[stroke],.plot svg rect"))
            painted(key,line,line.matches("rect")?"fill":"stroke",line.hasAttribute("stroke-dasharray")?"compare":"accent");
        }
        const expected=plan.reuse.find(x=>x.key===key&&x.id===id)?.props;
        const frame=root.querySelector(".original-root");
        if(cache)sample(key,"component",frame||host,id);
        if(expected?.placement==="inline"&&frame)check(key,"inline-surface",frame.dataset.placement==="inline");
        if(expected?.density==="compact"&&frame)check(key,"compact-control",frame.dataset.density==="compact");
      }
    }
    const selected=k=>{
      const nodes=inZone(k,"[data-o-selected-id]").filter(n=>!scoped||!n.closest("[data-orbit-item],[data-orbit-native]"));
      // A region may select an object while an embedded chart independently
      // selects a point. A standalone chart can itself still drive a detail.
      if(scoped&&nodes.length)return new Set(nodes.map(el=>el.dataset.oSelectedId));
      for(const host of parts(k)){
        const dot=(host.shadowRoot||host).querySelector("[data-o-selected-id]");
        if(visible(dot))nodes.push(dot);
      }
      return new Set(nodes.map(el=>el.dataset.oSelectedId).filter(Boolean));
    };
    for(const [a,b] of sync)if(reuse.active.includes(a)&&reuse.active.includes(b)){
      if(plan.states&&(outcomes[a]||outcomes[b]))continue;
      const from=selected(a),to=selected(b);
      check(a,"selection-linked",from.size===1&&to.size===1&&to.has([...from][0]));
      if(render&&owners(a).some(el=>OrbitMeasure199(el).inViewport)){
        const targets=inZone(b,"[data-o-result]");
        const readout=targets.length?targets:inZone(b,"[data-o-selected-id]");
        const seen=readout.some(el=>inside(el)&&!!(el.textContent.trim()||el.getAttribute("aria-label")));
        const jump=inZone(a,"[aria-controls]").some(el=>{
          const dest=document.getElementById(el.getAttribute("aria-controls"));
          return dest&&owners(b).some(zone=>zone.contains(dest))&&inside(el)&&actionable(el);
        });
        check(b,"result-in-reach",seen||jump);
      }
    }
    for(const {key,capability,mode,parts:ids} of adapt)if(reuse.active.includes(key)&&["custom","parts"].includes(mode)){
      if(plan.states&&["empty","complete","loading","error"].includes(outcomes[key])&&
        ["table","work-queue","trace-records"].includes(capability))continue;
      const custom=inZone(key,"[data-o-custom]").some(el=>el.dataset.oCustom.split(/\s+/).includes(capability)&&
        (el.textContent.trim()||el.matches("canvas,svg,img")||el.querySelector("svg,canvas,img")));
      check(key,"custom-content",custom);
      if(mode==="parts")check(key,"reused-parts",ids?
        ids.every(id=>reuse.mounted.some(p=>p.key===key&&p.id===id&&p.integrity&&(p.visible||p.empty))):
        live.some(p=>p.key===key));
    }
    if(render)for(const [a,b] of sync){
      if(plan.states&&(outcomes[a]||outcomes[b]==="folded"))continue;
      if(reuse.active.includes(a)&&!reuse.active.includes(b)&&owners(a).some(el=>OrbitMeasure199(el).inViewport))
        check(b,"selection-target",false);
    }
    const result={checks,issues,...(render?{observed}:{})};
    if(product){
      // Owning the typography bypasses the prescribed CSS, not legibility.
      const measures=observed.typography=[],advice=observed.review=[];
      const expected=options?.expect,fields=[],text=v=>String(v).trim().replace(/\s+/g," ");
      const record=o=>o!==null&&typeof o==="object"&&!Array.isArray(o);
      const own=(o,k)=>Object.hasOwn(o??{},k)?o[k]:undefined;
      function verify(key,type,want,actual){
        const status=want===undefined?"unverified":
          !(typeof want==="string"&&text(want)||Number.isFinite(want))?"invalid":
          !actual.length?"missing":actual.every(v=>v===String(want))?"matched":"mismatch";
        fields.push({key,type,status});
        if(status!=="unverified")check(key,"verify-"+type,status==="matched");
      }
      // Non-queue cards can be reordered. Match the full set of object keys,
      // then compare only the fields inside each object, never its neighbours.
      function verifyItems(key,rows){
        const valid=v=>typeof v==="string"&&text(v)||Number.isFinite(v);
        const sample=new Map(),seen=new Set();
        const items=outside(key,"[data-o-item]");
        let ok=rows.length===items.length&&(rows.length>0||["empty","complete"].includes(outcomes[key]));
        for(const row of rows){
          if(!record(row)||!valid(row.id)||sample.has(String(row.id))||
              Object.keys(row).some(k=>k!=="id"&&k!=="values")||!record(row.values)||!Object.keys(row.values).length||
              Object.entries(row.values).some(([k,v])=>!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(k)||!valid(v))){
            ok=false;break;
          }
          sample.set(String(row.id),row.values);
        }
        for(const item of items){
          const id=item.dataset.oItem,expected=sample.get(id);
          if(!expected||seen.has(id)){ok=false;break}
          seen.add(id);
          const cells=[item,...item.querySelectorAll("[data-o-value]")].filter(n=>
            n.closest("[data-o-item]")===item&&n.closest(mark)===item.closest(mark)&&visible(n));
          for(const [name,value] of Object.entries(expected)){
            const found=cells.filter(n=>n.dataset.oValue===name);
            if(found.length!==1||text(found[0].innerText??found[0].textContent)!==text(value))ok=false;
          }
        }
        fields.push({key,type:"rows",status:ok?"matched":"mismatch"});
        check(key,"verify-rows",ok);
        return {fields:Object.keys(rows[0]?.values??{}).filter(k=>rows.every(r=>Object.hasOwn(r?.values??{},k)))};
      }
      function measure(key,field,el){
        if(el.matches("img,canvas,svg"))return;
        const css=getComputedStyle(el),size=parseFloat(css.fontSize),line=parseFloat(css.lineHeight);
        const {width,height}=el.getBoundingClientRect(),ratio=contrast(el,cache?paintLayers:null);
        measures.push({key,field,size,lineHeight:line||null,width:Math.round(width),height:Math.round(height),
          weight:css.fontWeight,contrast:ratio===null?null:+ratio.toFixed(2)});
        check(key,"small-"+field,size>=11);
        // A flex/grid caption can have cramped siblings while its strong
        // element sets a healthy line-height of its own.
        const parent=el.parentElement,caption=parent&&matches(parent.closest(mark),key)&&
          [...parent.children].some(e=>e!==el&&visible(e)&&e.textContent.trim())?getComputedStyle(parent):null;
        check(key,"line-height-"+field,!(line<size*.9||caption&&parseFloat(caption.lineHeight)<parseFloat(caption.fontSize)*.9));
        if(ratio!==null)check(key,"contrast-"+field,ratio>=(size>=24||size>=18.67&&+css.fontWeight>=700?3:4.5));
      }
      for(const key of reuse.active){
        const given=own(expected,key);
        if(["1.10.11","1.10.12"].includes(plan.intent.productVersion)&&given?.objectId!=null){
          const objects=OrbitPage.drawingNodes(scope,key,scope===document&&start&&plan.visible.includes(key)).map(el=>{
            const item=el.closest("[data-o-object],[data-o-item]");
            return item?.dataset.oObject??item?.dataset.oItem;
          });
          verify(key,"objectId",String(given.objectId),objects);
        }
        const hasRows=keyed&&Array.isArray(given?.rows);
        const opening=hasRows&&plan.flow?.job===key&&plan.flow.opening;
        const perRow=opening||current&&hasRows&&verifyItems(key,given.rows);
        const values=given?.values,primary=key===answer?.key?answer:null;
        const names=new Set([primary?.value,primary?.compare,...(primary?.evidence||[]),
          ...(plan.intent.essential||[]).filter(e=>e.key===key).flatMap(e=>e.fields),
          ...Object.keys(record(values)?values:{})].filter(Boolean));
        for(const name of names){
          if(!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(name)){check(key,"invalid-field",false);continue}
          const nodes=inZone(key,'[data-o-value="'+name+'"]');
          const want=own(values,name);
          if(want!==undefined||!perRow||!perRow.fields.includes(name))
            verify(key,"value-"+name,typeof want==="string"?text(want):want,nodes.map(n=>text(n.innerText??n.textContent)));
          for(const n of nodes)measure(key,name,n);
        }
        if(primary){
          const group=measures.filter(m=>m.key===key),lead=group.find(m=>m.field===primary.value);
          if(lead){
            const comparison=group.find(m=>m.field===primary.compare);
            if(comparison)check(key,"readout-order",lead.size>=comparison.size);
            if(group.some(m=>m.size>lead.size*1.15))advice.push({key,code:"larger-evidence"});
          }
        }
        const entries=inZone(key,"[data-o-result]");
        if(entries.length||given?.result!==undefined){
          for(const n of entries)measure(key,"result",n);
          const want=given?.result;
          verify(key,"result",typeof want==="string"?text(want):want,entries.map(n=>text(n.innerText??n.textContent)));
        }
        const ids=selected(key);
        if(ids.size||given?.selectedId!==undefined)verify(key,"selectedId",given?.selectedId,[...ids]);
        if(scoped&&given?.point?.id!==undefined)
          verify(key,"point-id",given.point.id,pointIds.get(key)||[]);
        if(paint)for(const [i,name] of ["current","previous"].entries()){
          const want=own(given?.point,name);
          const nodes=(points.get(key)||[]).map(o=>o.querySelector("span:nth-child("+(i+1)+") strong")).filter(visible);
          if(nodes.length||want!==undefined)
            verify(key,"point-"+name,typeof want==="string"?text(want):want,nodes.map(n=>text(n.innerText)));
        }
        const actions=inZone(key,"[data-o-next]").filter(actionable);
        if(!opening&&actions.some(el=>el.hasAttribute("data-o-action-id"))||given?.actionId!==undefined)
          verify(key,"actionId",given?.actionId,actions.map(el=>el.dataset.oActionId).filter(id=>paint||id));
      }
      // A caller can keep its page expectations while a picker is open.
      // Defer only regions actually behind the layer. Unknown keys still fail.
      const background=k=>scoped&&scope!==document&&plan.regions?.some(r=>r.key===k&&r.relation!=="action")&&
        [...document.querySelectorAll(mark)].some(n=>matches(n,k)&&visible(n)&&!scope?.contains(n));
      const invalid=expected!==undefined&&(!record(expected)||Object.entries(expected).some(([k,g])=>
        !reuse.active.includes(k)&&!background(k)||!record(g)||!Object.keys(g).length||
        Object.keys(g).some(n=>g[n]===undefined||!["values","selectedId","result","actionId"].includes(n)&&!(paint&&n==="point")&&
          !(["1.10.11","1.10.12"].includes(plan.intent.productVersion)&&n==="objectId"&&plan.intent.reading?.drawing?.key===k&&
            plan.intent.reading.drawing.role==="identity"&&(typeof g[n]==="string"&&g[n].trim()||Number.isFinite(g[n])))&&
          !(keyed&&n==="rows"&&(current||plan.flow?.opening&&plan.flow.job===k)&&Array.isArray(g.rows)))||
        paint&&Object.hasOwn(g,"point")&&(!record(g.point)||!Object.keys(g.point).length||
          Object.entries(g.point).some(([n,v])=>!["current","previous"].includes(n)&&!(scoped&&n==="id")||v===undefined))||
        Object.hasOwn(g,"values")&&(!record(g.values)||!Object.keys(g.values).length||
          Object.entries(g.values).some(([n,v])=>!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(n)||v===undefined))));
      if(invalid)check(plan.primary,"invalid-expectation",false);
      const count=fields.filter(f=>f.status==="matched").length;
      const failed=invalid||fields.some(f=>!["matched","unverified"].includes(f.status));
      // Do not retain or report actual or expected text and identifiers.
      result.verification={status:failed?"failed":!count?"unverified":count<fields.length?"partial":"matched",fields};
    }
    return result;
  };
})();

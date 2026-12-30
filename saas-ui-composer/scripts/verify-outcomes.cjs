"use strict";

// Runs inside Locator.evaluateAll, including on pages without the Orbit runtime.
// Observe the current frame. Never scroll, focus, move the pointer or submit.
function observe(nodes,{kind,text,region,scoped,lines,rows}){
  const parent=n=>n.parentElement||n.getRootNode().host;
  const norm=s=>s.replace(/\s+/g," ").trim();
  function shown(n){
    const r=n.getBoundingClientRect();
    if(!(r.width>0&&r.height>0)||getComputedStyle(n).visibility!=="visible")return false;
    for(let p=n;p;p=parent(p)){
      if(p.matches("[hidden],[inert],dialog:not([open]),[aria-busy=true]")||+getComputedStyle(p).opacity===0)return false;
    }
    return true;
  }
  // Only veto a provable solid-on-identical-solid label. Composited
  // backgrounds, shadows, outlines and generated paint need visual review.
  function insetMayShade(n,css,fragment){
    if(!css.boxShadow.includes("inset"))return false;
    // Only exclude a sharp inset frame strictly outside the text. Blurred
    // or transformed shadows are ambiguous even with a small spread.
    if(css.transform!=="none")return true;
    const bounds=n.getBoundingClientRect();
    const margin=Math.min(fragment.left-bounds.left-n.clientLeft,fragment.top-bounds.top-n.clientTop,
      bounds.left+n.clientLeft+n.clientWidth-fragment.right,bounds.top+n.clientTop+n.clientHeight-fragment.bottom);
    return css.boxShadow.replace(/\([^)]*\)/g,"").split(",").some(layer=>{
      if(!layer.includes("inset"))return false;
      const values=layer.match(/-?[\d.]+px/g)?.map(parseFloat);
      if(values?.length!==4)return true;
      const [x,y,blur,spread]=values;
      return blur!==0||margin<=spread+Math.max(Math.abs(x),Math.abs(y));
    });
  }
  function invisibleInk(el,fragment){
    const ink=getComputedStyle(el);
    if(ink.textShadow!=="none"||parseFloat(ink.webkitTextStrokeWidth)>0)return false;
    const color=ink.webkitTextFillColor||ink.color;
    if(!color.startsWith("rgb("))return false;
    for(let n=el;n;n=parent(n)){
      const css=getComputedStyle(n);
      if(css.backgroundImage!=="none"||css.mixBlendMode!=="normal"||css.filter!=="none"||+css.opacity!==1||
         insetMayShade(n,css,fragment)||["::before","::after"].some(pseudo=>
           !["none","normal"].includes(getComputedStyle(n,pseudo).content)))return false;
      if(css.backgroundColor!=="rgba(0, 0, 0, 0)")return css.backgroundColor===color;
    }
    return false;
  }
  // Test the actual box and text fragments, including clipping and occlusion
  // through open shadow roots. A single clickable centre can hide a cut edge.
  function complete(el,r){
    if(r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||!r.width||!r.height)return false;
    const x=r.left+r.width/2,y=r.top+r.height/2,dx=Math.max(0,r.width/2-1),dy=Math.max(0,r.height/2-1);
    return [[x,y],[x-dx,y],[x+dx,y],[x,y-dy],[x,y+dy]].every(([a,b])=>{
      let root=el.getRootNode(),hit=root.elementFromPoint(a,b);
      if(!el.contains(hit)&&!(hit?.contains(el)&&getComputedStyle(el).pointerEvents==="none"))return false;
      while(root.host){
        const host=root.host;
        root=host.getRootNode();
        if(root.elementFromPoint(a,b)!==host)return false;
      }
      return true;
    });
  }
  const rendered=nodes.filter(shown),sample={matches:nodes.length,rendered:rendered.length,
    frame:{width:innerWidth,height:innerHeight},embedded:window!==window.top};
  // Identity is measured on the actual result, never inferred from the selector,
  // expected key, message text, CSS pixels, or an ID supplied in the proof.
  if(scoped){
    const symbol=Symbol.for("orbit.proof.nodes");
    if(!document[symbol])Object.defineProperty(document,symbol,{value:{
      nodes:new WeakMap(),next:0,session:crypto.getRandomValues(new Uint32Array(4)).join("-")
    }});
    const registry=document[symbol];
    function id(el){
      if(!registry.nodes.has(el))registry.nodes.set(el,registry.session+"/"+(++registry.next));
      return registry.nodes.get(el);
    }
    // Look for content, not the wrapper box. Text and replaced elements
    // can paint outside a zero-height parent. A boxless parent can also
    // contain nothing visible. Busy and inert are not visibility styles.
    const style=new Map(),css=n=>{
      if(!style.has(n))style.set(n,getComputedStyle(n));
      return style.get(n);
    };
    let uncertain=false;
    function reaches(n,rect,text,row){
      let {left,top,right,bottom}=rect;
      if(!(right>left&&bottom>top))return false;
      let positioned;
      for(let p=n;p;p=parent(p)){
        const c=css(p);
        if(c.display==="contents")continue;
        if(c.display==="none"||+c.opacity===0||c.contentVisibility==="hidden")return false;
        if(c.clipPath!=="none"||c.maskImage&&c.maskImage!=="none")uncertain=true;
        // Absolute content can escape intermediate overflow before the
        // containing block. A scrollable record still counts beyond the fold.
        if(p===positioned)positioned=undefined;
        const cuts=axis=>c["overflow"+axis]==="clip"||c["overflow"+axis]==="hidden"&&
          !(row&&(axis==="X"?p.scrollWidth>p.clientWidth:p.scrollHeight>p.clientHeight));
        if((p!==n||text)&&positioned===undefined&&(cuts("X")||cuts("Y"))){
          const b=p.getBoundingClientRect();
          if(cuts("X")){left=Math.max(left,b.left);right=Math.min(right,b.right)}
          if(cuts("Y")){top=Math.max(top,b.top);bottom=Math.min(bottom,b.bottom)}
          if(!(right>left&&bottom>top))return false;
        }
        if(c.position==="absolute"||c.position==="fixed")positioned=p.offsetParent;
      }
      return true;
    }
    function content(el,row){
      const range=document.createRange(),nodes=[el];
      for(const n of nodes){
        const c=css(n);
        if(c.display==="none"||c.display!=="contents"&&(+c.opacity===0||c.contentVisibility==="hidden"))continue;
        nodes.push(...n.children,...(n.shadowRoot?.children||[]));
        if(c.visibility!=="visible")continue;
        for(const part of n.childNodes)if(part.nodeType===3&&part.data.trim()){
          range.selectNodeContents(part);
          if([...range.getClientRects()].some(r=>reaches(n,r,true,row)))return true;
        }
        // A generated label may have no DOM rectangle of its own.
        for(const pseudo of ["::before","::after"]){
          const ink=getComputedStyle(n,pseudo);
          if(!["none","normal"].includes(ink.content)&&ink.display!=="none"&&
             ink.visibility==="visible"&&+ink.opacity>0)return true;
        }
        if(c.display==="contents")continue;
        const face=n.matches("img,canvas,video,input,textarea,select,button,iframe,svg :not(g,defs,title,desc)")||
          c.backgroundImage!=="none"||c.backgroundColor!=="rgba(0, 0, 0, 0)"||
          [c.borderTopWidth,c.borderRightWidth,c.borderBottomWidth,c.borderLeftWidth].some(x=>parseFloat(x)>0);
        if(face&&[...n.getClientRects()].some(r=>reaches(n,r,false,row)))return true;
      }
      return false;
    }
    // Positive grammar only. One local row selector or the standard HTML table
    // body row pattern describes the rows. A qualified pair names a real collection
    // followed by its rows. Unsupported forms supply no proof of absence.
    function collection(rows,root,owner){
      if(typeof rows!=="string")return;
      const parts=rows.trim().split(/\s+/);
      const atom=/^(?:[a-zA-Z][\w-]*)?(?:[.#][\w-]+|\[[\w-]+(?:=(?:"[\w-]+"|'[\w-]+'|[\w-]+))?\])*$/;
      if(!parts.every(p=>p&&atom.test(p)))return;
      if(parts.length===1||parts.join(" ").toLowerCase()==="tbody tr")
        return {scope:root,query:parts.join(" "),basis:"region"};
      if(parts.length!==2)return;
      const candidates=owner.getRootNode().querySelectorAll(parts[0]);
      if(candidates.length!==1)return;
      for(let n=owner;n;n=parent(n)){
        if(n===candidates[0])return {scope:n,query:parts[1],basis:"collection"};
        if(n===root)break;
      }
      return {foreign:true};
    }
    // Read membership, row count and the visible outcome together. Do not
    // infer an empty collection from a global query that returned no nodes.
    function resultSet(el,root){
      let owner;
      for(let n=el;n;n=parent(n)){
        if(n.hasAttribute("data-o-outcome"))owner=n;
        if(n===root)break;
      }
      const result={state:owner?.getAttribute("data-o-outcome"),owner:owner&&id(owner)};
      const group=owner&&collection(rows,root,owner);
      if(!group?.scope)return group?.foreign?{...result,foreign:true}:result;
      const {scope,query,basis}=group;
      uncertain=false;
      const all=[scope],states=[];
      let found=0,items=0;
      for(const n of all){
        for(const child of [...n.children,...(n.shadowRoot?.children||[])])
          if(!child.hasAttribute("data-o-region"))all.push(child);
        const row=n!==scope&&n.matches(query);
        const item=n!==scope&&n.hasAttribute("data-o-item");
        const state=n.getAttribute("data-o-outcome");
        const busy=n.getAttribute("aria-busy")==="true";
        if(!(row||item||state!==null||busy)||!content(n,row||item))continue;
        if(row)found++;
        if(item)items++;
        if(state!==null)states.push(state);
        if(busy)states.push("busy");
      }
      return {...result,basis,collection:id(scope),measurement:"content",uncertain,states,rows:found,items,
        total:scope.getAttribute("data-o-total")};
    }
    sample.bindings=rendered.map(el=>{
      const binding={node:id(el)};
      for(let n=el;n;n=parent(n)){
        if(!binding.root){
          const mark=n.getAttribute("data-o-region");
          if(mark!=null||n.id&&"#"+n.id===region){
            binding.root=id(n);
            if(kind==="empty")binding.result=resultSet(el,n);
            binding.region=mark?.trim().split(/\s+/).find(k=>k===region)??mark??"#"+n.id;
          }
        }
        binding.object??=n.getAttribute("data-o-object")??n.getAttribute("data-o-item")??n.getAttribute("data-o-selected-id")??undefined;
        binding.action??=n.getAttribute("data-o-action")??undefined;
      }
      return binding;
    });
  }
  if(kind==="count"||rendered.length!==1)return sample;
  const el=rendered[0],r=el.getBoundingClientRect();
  sample.complete=complete(el,r);
  // Store measured CSS pixels, not a rounded or clipped rectangle.
  Object.assign(sample,{left:r.left,top:r.top,right:r.right,bottom:r.bottom});
  if(kind==="action"){
    // The browser paints the label of these native controls from value
    // (or a localized fallback), outside the document's text tree.
    if(el instanceof HTMLInputElement&&["submit","reset","button"].includes(el.type)&&invisibleInk(el,r))
      sample.invisibleInk=true;
    sample.control=el.matches("button,a[href],input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=menuitem],[role=option]");
    sample.enabled=!el.closest(":disabled,[aria-disabled=true]")&&getComputedStyle(el).pointerEvents!=="none";
  }else{
    const content=norm(el.innerText??el.textContent);
    sample.matched=kind==="empty"?!!content:content===norm(text);
  }
  const it=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),range=document.createRange();
  let fragments=0;
  const bands=[];
  for(let n=it.nextNode();n;n=it.nextNode()){
    if(!n.data.trim())continue;
    const owner=n.parentElement;
    if(getComputedStyle(owner).visibility!=="visible")continue;
    range.selectNodeContents(n);
    for(const rect of range.getClientRects()){
      if(!rect.width||!rect.height)continue;
      fragments++;
      if(lines===1)bands.push([rect.top,rect.bottom]);
      if(invisibleInk(owner,rect))sample.invisibleInk=true;
      if(kind==="action")continue;
      const style=getComputedStyle(owner);
      if(!shown(owner)||/rgba\([^)]*, 0\)$/.test(style.color)||!complete(owner,rect))sample.complete=false;
    }
  }
  if(lines===1&&bands.length)sample.singleLine=Math.max(...bands.map(b=>b[0]))<Math.min(...bands.map(b=>b[1]));
  if(kind!=="action")sample.complete=sample.complete&&fragments>0;
  return sample;
}

const nonempty=s=>typeof s==="string"&&!!s.trim();
// Replay the observed facts without trusting a caller-supplied verdict.
const integer=n=>Number.isSafeInteger(n)&&n>=0;
function measurement(sample,viewport){
  const {key,kind,matches,rendered,expected,empty,matched,complete,control,enabled}=sample||{};
  const failed=code=>({status:"failed",code}),unknown=(code="incomplete-outcome")=>({status:"unverified",code});
  if(!nonempty(key)||!integer(matches)||!integer(rendered)||matches<rendered)return unknown();
  if(![viewport?.width,viewport?.height].every(v=>Number.isFinite(v)&&v>0))return unknown("missing-viewport");
  if(sample.embedded)return unknown("frame-unmapped");
  const frame=sample.frame;
  if(![frame?.width,frame?.height].every(v=>Number.isFinite(v)&&v>0))return unknown("missing-frame");
  if(frame.width!==viewport.width||frame.height!==viewport.height)return failed("viewport-mismatch");
  if(sample.lines===1&&sample.singleLine!==true)return sample.singleLine===false?failed("result-wrap"):unknown();
  if(kind==="count"){
    if(!integer(expected))return unknown();
    if(rendered!==expected)return failed("result-count");
    if(expected===0&&empty!==true)return empty===false?failed("empty-not-visible"):unknown("empty-proof");
    if(expected===0){
      if(sample.emptySample?.kind!=="empty")return unknown("empty-proof");
      return measurement(sample.emptySample,viewport);
    }
  }else if(["text","action","empty"].includes(kind)){
    if(rendered!==1)return failed("result-visibility");
    if(complete===false)return failed("result-clipped");
    if(sample.invisibleInk===true)return failed("result-ink");
    const {left,right,top,bottom}=sample;
    if(![left,right,top,bottom].every(Number.isFinite))return unknown("incomplete-box");
    if(!(left<right&&top<bottom)||left<-.5||right>frame.width+.5||top<-.5||bottom>frame.height+.5)
      return failed("result-clipped");
    if(complete!==true)return unknown();
    if(kind!=="action"){
      if(matched!==true)return matched===false?failed("result-mismatch"):unknown();
    }else{
      if(control===false)return failed("result-action");
      if(control!==true||typeof enabled!=="boolean"||expected!==undefined&&typeof expected!=="boolean")return unknown();
      if(expected!==undefined&&enabled!==expected)return failed("result-action");
    }
  }else return unknown();
  return {status:"verified"};
}
// The evidence tree has two levels: one measured result, and an optional
// empty-state observation owned only by a zero count. Validate inherited
// identity before reducing measurements. An observation cannot grant a pass.
const identity=["key","version","revision","object","action","source"];
function classify(sample,viewport,owner={},seen=new Map()){
  const decisions=[];
  const reject=code=>decisions.push({status:"failed",code});
  const pending=code=>decisions.push({status:"unverified",code});
  const canonical=(field,v)=>field==="version"&&typeof v==="string"?v.replace(/^v/,""):v;
  function visit(node,parent,child){
    if(!node||typeof node!=="object"||Array.isArray(node)){pending("missing-observation");return}
    const here={...parent};
    for(const field of identity)if(Object.hasOwn(node,field)){
      const inherited=parent[field],observed=node[field];
      if(inherited!==undefined&&canonical(field,inherited)!==canonical(field,observed))reject("conflicting-observation");
      else here[field]=observed;
    }
    if(node.status==="failed"||node.passed===false||node.issues?.length)reject("observation-failed");
    if(node.status!==undefined&&node.status!=="verified"||node.missing?.length)pending("observation-unverified");
    if(!nonempty(node.key))pending("missing-observation-key");
    if(child?node.kind!=="empty":node.kind==="empty")reject("misplaced-observation");
    if(node.samples!==undefined)reject("nested-report");
    const branch=!child&&node.kind==="count"&&node.expected===0&&node.rendered===0;
    if(!branch&&(node.empty!==undefined||node.emptySample!==undefined))reject("misplaced-empty");
    if(branch&&node.emptySample!==undefined)visit(node.emptySample,here,true);
  }
  // Old unscoped non-empty observations can still be replayed. A zero
  // result has no rows to identify it, so the visible substitute must do so.
  const zero=sample?.kind==="count"&&sample.expected===0;
  const expected=Array.isArray(owner.targets)&&owner.targets.find(x=>x?.key===sample?.key);
  const scoped=expected||sample?.region!==undefined||sample?.bindings!==undefined||
    sample?.emptySample?.bindings!==undefined||zero&&owner.strict!==false;
  if(scoped){
    const region=sample?.region;
    if(!nonempty(region))pending("missing-region");
    if(expected){
      if(expected.region!==region||expected.kind!==sample.kind||expected.lines!==sample.lines||
          expected.expected!==sample?.expected||expected.assertion!==sample?.assertion)reject("outcome-contract");
    }
    const measured=zero?sample.emptySample:sample;
    const bindings=measured?.bindings;
    if(!Array.isArray(bindings)||!bindings.length)pending("missing-dom-identity");
    else{
      if(bindings.length!==measured.rendered)reject("binding-count");
      for(const b of bindings){
        if(!nonempty(b?.node)||!nonempty(b?.root))pending("missing-dom-identity");
        for(const [k,value] of Object.entries({region,object:owner.object,action:owner.action})){
          if(value==null)continue;
          if(!nonempty(b?.[k]))pending("missing-"+k);
          else if(b[k]!==value)reject("wrong-"+k);
        }
        if(zero&&nonempty(b?.node)){
          const r=b.result;
          if(!nonempty(r?.owner)||!nonempty(r?.state)||!nonempty(r?.collection)||
             r?.measurement!=="content"||!["region","collection"].includes(r?.basis)||!Array.isArray(r?.states)||
             !r.states.includes("empty")||
             !integer(r?.rows)||!integer(r?.items))pending("empty-semantics");
          if(r?.uncertain)pending("uncertain-visibility");
          if(r?.foreign||r?.basis==="region"&&r.collection!==b.root||
             r?.total!=null&&!/^0+$/.test(r.total)||r?.owner&&r.owner!==b.node||r?.state&&r.state!=="empty"||
             !r?.uncertain&&(Array.isArray(r?.states)&&r.states.some(state=>state!=="empty")||
             r?.rows>0||r?.items>0))reject("contradictory-empty");
          for(const token of new Set([b.node,r?.owner].filter(nonempty))){
            if(seen.has(token)&&seen.get(token)!==sample.key)reject("reused-empty");
            seen.set(token,sample.key);
          }
        }
      }
    }
  }
  visit(sample,owner,false);
  decisions.push(measurement(sample,viewport));
  return decisions.find(r=>r.status==="failed")||decisions.find(r=>r.status==="unverified")||{status:"verified"};
}
const sampleStatus=(sample,viewport,owner,seen)=>classify(sample,viewport,owner,seen).status;
async function verifyOutcomes(page,{checks,source,revision,object,action,version,scoped=false}={}){
  const viewport=await page.evaluate(()=>({width:innerWidth,height:innerHeight}));
  const samples=[],issues=[],missing=[],seen=new Set();
  const nodes=new Map();
  const locate=v=>nonempty(v)?page.locator(v):v?.page?.()===page?v:null;
  if(!Array.isArray(checks)||!checks.length)missing.push({code:"outcomes-absent"});
  for(const check of Array.isArray(checks)?checks:[]){
    const key=nonempty(check?.key)?check.key.trim():"";
    const kinds=["count","text","action"].filter(k=>Object.hasOwn(check||{},k));
    const kind=kinds[0],target=locate(check?.locator);
    const bind=scoped||check?.region!==undefined||kind==="count"&&check.count===0;
    const region=check?.region??key;
    if(bind&&!nonempty(region)||check?.lines!==undefined&&(kind!=="text"||check.lines!==1)||!key||seen.has(key)||!target||kinds.length!==1||
       kind==="count"&&(!Number.isSafeInteger(check.count)||check.count<0)||
       kind==="text"&&!nonempty(check.text)||
       kind==="action"&&(check.action!==true||check.enabled!==undefined&&typeof check.enabled!=="boolean")){
      missing.push({key,code:"invalid-outcome"});
      continue;
    }
    seen.add(key);
    try{
      const empty=kind==="count"&&check.count===0&&locate(check.empty);
      let evidence,observation;
      if(empty){
        evidence=await empty.evaluateAll(observe,{kind:"empty",region,scoped:true,
          rows:typeof check.locator==="string"?check.locator:undefined});
        const count=evidence.bindings?.[0]?.result?.rows??0;
        observation={frame:evidence.frame,embedded:evidence.embedded,matches:count,rendered:count,bindings:[]};
      }else observation=await target.evaluateAll(observe,{kind,text:check.text,scoped:bind,region,lines:check.lines});
      const sample={key,kind,...observation,...(bind?{region}:{}),...(check.lines?{lines:check.lines}:{})};
      if(scoped)sample.assertion=assertion(check);
      if(kind==="action"&&check.enabled!==undefined)sample.expected=check.enabled;
      if(kind==="count"){
        sample.expected=check.count;
        if(evidence&&sample.rendered===0){
          sample.emptySample={key,kind:"empty",...evidence};
          sample.empty=measurement(sample.emptySample,viewport).status==="verified";
        }
      }
      const {status,code}=classify(sample,viewport,{object,action,version,revision,source},nodes);
      sample.status=status;
      if(status==="failed")issues.push({key,code});
      if(status==="unverified")missing.push({key,code});
      samples.push(sample);
    }catch(error){
      missing.push({key,code:"outcome-unavailable",error:error.name});
    }
  }
  const status=issues.length?"failed":missing.length||!samples.length?"unverified":"verified";
  return {...(object!==undefined?{object}:{}),...(action!==undefined?{action}:{}),...(version!==undefined?{version}:{}),revision,source,viewport,samples,issues,missing,status,passed:status==="verified"};
}
// Persist the assertion, not the plain text or the selector, in a replay.
function assertion({locator,empty,count,text,action,enabled,lines}){
  return require("node:crypto").createHash("sha256").update(JSON.stringify(
    [String(locator),String(empty),count,text,action,enabled,lines])).digest("hex");
}
module.exports={verifyOutcomes,sampleStatus,assertion};

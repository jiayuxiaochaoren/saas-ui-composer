"use strict";
// Self-contained browser probe. Drive the actual workflow and scrolling outside
// this function. A selector may change between editions, a business key may not.
async function inspectTask(spec = {}) {
  const checks = [];
  const clean = value => String(value ?? "").replace(/\s+/g, " ").trim();
  const box = el => el.getBoundingClientRect();
  const parent = el => el.parentElement || el.getRootNode().host;
  const regions = el => {
    const result=[];
    for (let n=el; n; n=parent(n)) {
      if (n.dataset?.region) result.push(n.dataset.region);
      for (const p of spec.projects || []) if (n.matches(p.selector)) result.push(p.key);
    }
    return result;
  };
  const rendered = el => {
    if (!el || !box(el).width || !box(el).height || getComputedStyle(el).visibility !== "visible") return false;
    for (let n=el; n; n=parent(n)) {
      const style=getComputedStyle(n);
      if (Number(style.opacity)===0 || style.contentVisibility==="hidden") return false;
    }
    return true;
  };
  // Explicit shadow boundaries keep repeated selectors local to the intended host.
  function find(root, selector) {
    if (!root || !clean(selector)) return [];
    if (selector === ":scope") return [root].filter(rendered);
    let roots=[root];
    for (const [i,part] of selector.split(/\s*>>>\s*/).entries()) {
      roots=roots.flatMap(n => [...((i ? n.shadowRoot : n)?.querySelectorAll(part) || [])]);
    }
    return roots.filter(rendered);
  }
  function one(root, selector) {
    const nodes=find(root,selector);
    if (nodes.length!==1) throw Error(selector+" · 可见目标 "+nodes.length+" 个，需唯一命中");
    return nodes[0];
  }
  // No input values, textarea contents or hidden text. Only explicitly selected
  // display fields from the caller's anonymised fixture are read.
  function read(el) {
    if (el.matches("input,select,textarea,[contenteditable]")) return "";
    return clean([...el.childNodes].map(n => n.nodeType===3 ? n.textContent :
      n.nodeType===1 && rendered(n) ? read(n) : "").join(""));
  }
  const disabled = el => {
    for (let n=el; n; n=parent(n))
      if (n.matches(':disabled,[aria-disabled="true"],[inert]')) return true;
    return false;
  };
  function inView(el) {
    const b=box(el);
    if (b.left < -1 || b.right>innerWidth+1 || b.top < -1 || b.bottom>innerHeight+1) return false;
    for (let n=parent(el); n; n=parent(n)) {
      const p=box(n), css=getComputedStyle(n);
      if ((css.overflowX!=="visible" && (b.left<p.left-1 || b.right>p.right+1)) ||
          (css.overflowY!=="visible" && (b.top<p.top-1 || b.bottom>p.bottom+1))) return false;
    }
    const x=b.left+b.width/2, y=b.top+b.height/2;
    for (let n=el; n; n=n.getRootNode().host) {
      const root=n.getRootNode();
      if (!n.contains(root.elementFromPoint(x,y))) return false;
    }
    return true;
  }
  function probe(kind, s, record, measure) {
    const row={kind,key:s.key,record,state:s.state};
    try {
      if (!clean(s.key)) throw Error("缺少稳定业务键");
      Object.assign(row,measure(),{status:"passed"});
      if (s.region && !row.regions?.includes(s.region)) throw Error("检查目标不在指定区域 "+s.region);
    } catch (error) {
      row.status="failed";
      row.reason=error.message;
    }
    checks.push(row);
  }
  // Never substitute index for a missing object key, even in one-row samples.
  function each(kind,s,measure) {
    let rows;
    try {
      rows=s.rows ? find(document,s.rows) : [document];
      if (!rows.length) throw Error("没有可见记录 "+s.rows);
    } catch(error) { return probe(kind,s,null,()=>{throw error;}); }
    const seen=new Set();
    rows.forEach((el,index)=>{
      const id=s.rows ? clean(el.getAttribute(s.rowKey || "data-id")) : null;
      probe(kind,s,id,()=>{
        if (s.rows && (!id || seen.has(id))) throw Error("记录键为空或重复");
        seen.add(id);
        return measure(el,id,index);
      });
    });
    for (const id of Object.keys(s.expectedByKey || {})) {
      if (!seen.has(id)) probe(kind,s,id,()=>{throw Error("缺少指定记录");});
    }
  }
  for (const s of spec.items || []) each(s.kind,s,(root,id)=>{
    if (s.kind==="permission" && s.expected==="hidden") {
      if (!clean(s.selector) || find(root,s.selector).length) throw Error("无权操作仍然可见或缺少选择器");
      return {value:"hidden"};
    }
    const el=one(root,s.selector);
    let value;
    switch (s.kind) {
      case "field": case "metric": case "outcome":
        value=read(el);
        if (!value || (s.unit && !value.includes(s.unit))) throw Error("缺少可见读数或单位 "+(s.unit || ""));
        break;
      case "action": case "batch": case "permission": case "link": {
        const target=el.getAttribute(s.targetAttr || "href");
        if ((s.targetAttr || s.kind==="link") && !clean(target)) throw Error("缺少跳转目标");
        if (!el.matches("button,input,select,textarea,a[href],[role=button],[role=link],[tabindex]") && !s.targetAttr)
          throw Error("目标缺少操作语义");
        if (!disabled(el) && getComputedStyle(el).pointerEvents==="none") throw Error("操作不可点击");
        value=s.kind==="permission" ? (disabled(el) ? "disabled" : "enabled") :
          {enabled:!disabled(el),target};
        break;
      }
      case "validation":
        value=Object.fromEntries(["type","required","aria-required","pattern","min","max","minlength","maxlength","step","aria-invalid"]
          .map(name=>[name,el.getAttribute(name)]));
        value.invalid=el.matches(":invalid,[aria-invalid=true]");
        break;
      case "asset":
        if (!el.complete || !el.naturalWidth || !el.currentSrc) throw Error("图片未加载");
        value=el.currentSrc;
        break;
      case "color":
        value=getComputedStyle(el).getPropertyValue(s.property || "color").trim();
        if (!value) throw Error("未读取到配色");
        break;
      default: throw Error("未知业务检查 "+s.kind);
    }
    const expected=s.expectedByKey ? s.expectedByKey[id] : s.expected;
    if (s.expectedByKey && !Object.hasOwn(s.expectedByKey,id)) throw Error("未登记的对象键");
    if (expected!==undefined && (typeof expected==="object" && expected!==null ?
      Object.entries(expected).some(([k,v])=>value?.[k]!==v) : value!==expected))
      throw Error("读数、权限或操作结果与预期不符");
    return {value,regions:regions(el)};
  });
  for (const s of spec.rankings || []) {
    let previous;
    each("ranking",s,(root,id,index)=>{
      if (!s.rows || !s.field || !s.unit || !Object.hasOwn(s.values || {},id) || !Number.isFinite(s.values[id]))
        throw Error("缺少排序字段、单位或独立验算值");
      if (s.sort) {
        const button=one(document,s.sort);
        const selected=s.sortAttr ? button.getAttribute(s.sortAttr) : read(button);
        if (selected!==(s.sortLabel ?? s.field)) throw Error("当前排序控件与字段不符");
      }
      const main=one(root,s.main);
      const label=read(main), number=Number(label.replaceAll(",","").replace(s.unit,"").trim());
      const actual=s.values[id];
      if (!label.includes(s.unit) || !/\d/.test(label) || number!==actual)
        throw Error("主读数或单位与排序字段 "+s.field+"（"+s.unit+"）不符");
      if (s.secondary) {
        const other=getComputedStyle(one(root,s.secondary)), css=getComputedStyle(main);
        if (parseFloat(other.fontSize)>parseFloat(css.fontSize) ||
            (other.fontSize===css.fontSize && Number(other.fontWeight)>Number(css.fontWeight)))
          throw Error("次读数比排序读数更突出");
      }
      if (previous!==undefined && (s.direction==="asc" ? actual<previous : actual>previous))
        throw Error("可见顺序与排序字段 "+s.field+" 不符");
      previous=actual;
      if (s.bar || s.track) {
        const track=box(one(root,s.track)).width, bar=!actual && !find(root,s.bar).length ? 0 : box(one(root,s.bar)).width;
        if (!(s.total>0) || actual>s.total || Math.abs(bar-track*actual/s.total)>1)
          throw Error("图形与主读数、分母不一致");
      }
      return {value:{field:s.field,unit:s.unit,number,index},regions:regions(main)};
    });
  }

  function actionable(root,s) {
    const rows=find(root,s.rows);
    let choices=rows.map(row=>({row,action:find(row,s.action).find(el=>!disabled(el))})).filter(x=>x.action);
    if (s.axis==="y" && s.point==="end") choices.reverse();
    if (s.axis==="y" && s.point==="middle") {
      const center=box(root).top+root.clientHeight/2;
      choices.sort((a,b)=>Math.abs(box(a.row).top-center)-Math.abs(box(b.row).top-center));
    }
    const candidate=choices[0];
    if (!candidate) throw Error("未找到可办理记录");
    const {row,action}=candidate, bounds=box(row);
    if (!action.matches("button,input,select,textarea,a[href],[role=button],[role=link],[tabindex]"))
      throw Error("首要操作缺少操作语义");
    const id=clean(row.getAttribute(s.rowKey || "data-id"));
    if (!id) throw Error("首笔或滚动样本缺少记录键");
    if (s.expected!=null && id!==String(s.expected)) throw Error("首笔或滚动记录不符 "+id);
    if (!s.axis) {
      for (let n=parent(row);n;n=parent(n)) if (Math.abs(n.scrollTop)>1 || Math.abs(n.scrollLeft)>1)
        throw Error("初始视口已经滚动");
    }
    if (bounds.top < -1 || bounds.bottom>innerHeight+1 || !inView(action))
      throw Error(id+" · "+(s.axis ? "滚动后" : "首屏")+"记录或操作未完整可见、被遮挡");
    if (!s.columns?.length) throw Error("未指定关键列");
    for (const col of s.columns) {
      const cell=one(row,col);
      if (!inView(cell) || !read(cell) || (cell.clientWidth && cell.scrollWidth>cell.clientWidth+1))
        throw Error(id+" · 关键列不可见或读数截断 "+col);
    }
    return {value:id,top:bounds.top,bottom:bounds.bottom,regions:regions(row)};
  }
  for (const s of spec.first || []) probe("first",s,null,()=>actionable(document,s));
  for (const s of spec.scroll || []) probe("scroll",{...s,state:s.axis+"-"+s.point},null,()=>{
    const node=one(document,s.container), horizontal=s.axis==="x";
    if (!["x","y"].includes(s.axis) || !["start","middle","end"].includes(s.point))
      throw Error("缺少滚动轴或位置");
    const extent=horizontal ? node.scrollWidth-node.clientWidth : node.scrollHeight-node.clientHeight;
    const offset=horizontal ? Math.abs(node.scrollLeft) : node.scrollTop;
    const overflow=getComputedStyle(node)[horizontal ? "overflowX" : "overflowY"];
    if (extent<2 || !["auto","scroll","overlay"].includes(overflow)) throw Error("没有可操作的滚动范围");
    if (Math.abs(offset-extent*({start:0,middle:0.5,end:1})[s.point])>1) throw Error("未到达指定滚动位置");
    return {...actionable(node,s),extent,offset};
  });

  for (const s of spec.matrices || []) probe("matrix",s,null,()=>{
    const nodes=find(document,s.cells);
    const cells=nodes.map(box).sort((a,b)=>a.top-b.top || a.left-b.left);
    if (cells.length<2 || (s.count && cells.length!==s.count)) throw Error("规格数量不足或与预期不符");
    const lines=[];
    for (const cell of cells) {
      if (!lines.length || Math.abs(lines.at(-1)[0].top-cell.top)>1) lines.push([]);
      lines.at(-1).push(cell);
    }
    const counts=lines.map(line=>line.length);
    if (Math.max(...counts)-Math.min(...counts)>1) throw Error("规格分行不均衡 "+counts.join("+"));
    const diff=values=>Math.max(...values)-Math.min(...values);
    const gaps=lines.flatMap(row=>row.slice(1).map((cell,i)=>cell.left-row[i].right));
    const vertical=lines.slice(1).map((row,i)=>row[0].top-Math.max(...lines[i].map(c=>c.bottom)));
    if (diff(cells.map(c=>c.width))>1 || diff(cells.map(c=>c.height))>1 ||
        [gaps,vertical].some(values=>values.length && (Math.min(...values)<-1 || diff(values)>1)))
      throw Error("规格宽高、间距或对齐异常");
    return {value:cells.length,counts,gaps,vertical,regions:regions(nodes[0]).filter(k=>nodes.every(n=>regions(n).includes(k)))};
  });

  function appearance(el,pseudo) {
    const css=getComputedStyle(el,pseudo);
    return Object.fromEntries(["borderRadius","border","outline","boxShadow","clipPath","padding","backgroundColor",
      "backgroundImage","color","fontSize","fontWeight","lineHeight","opacity","transform","filter","content"]
      .map(name=>[name,css[name]]));
  }
  for (const s of spec.surfaces || []) probe("surface",s,null,()=>{
    const el=one(document,s.selector), reference=one(document,s.reference);
    if (el===reference) throw Error("需独立的同环境原件");
    for (const pseudo of [null,"::before","::after"]) {
      const expected=appearance(reference,pseudo), actual=appearance(el,pseudo);
      const changed=Object.keys(expected).filter(k=>actual[k]!==expected[k]);
      if (changed.length) throw Error((pseudo || "本体")+" 与原件不同 "+changed.join("/"));
    }
    const {width,height}=box(el), other=box(reference);
    if (Math.abs(width-other.width)>1 || Math.abs(height-other.height)>1) throw Error("原件宽高差超过 1px");
    return {width,height,regions:regions(el)};
  });
  for (const s of spec.controls || []) probe("control",s,null,()=>{
    const el=one(document,s.selector);
    const selected=el.matches(s.selected || '[aria-pressed=true],[aria-selected=true],[aria-current]:not([aria-current=false]),:checked');
    const active={
      idle:!el.matches(":hover,:focus") && !selected && !disabled(el),
      hover:el.matches(":hover"), selected, focus:el.matches(":focus-visible"), disabled:disabled(el),
      error:el.matches(':invalid,[aria-invalid=true],[role=alert]'), loading:el.matches('[aria-busy=true],[role=progressbar]')
    };
    const custom=["error","loading"].includes(s.state) && s.expect;
    if (!Object.hasOwn(active,s.state) || !(custom ? el.matches(s.expect) : active[s.state]))
      throw Error("未进入指定交互状态 "+s.state);
    if (s.state!=="disabled" && !inView(el)) throw Error("交互目标不可达或被遮挡");
    const indicator=s.indicator && one(document,s.indicator);
    const fingerprint=JSON.stringify([appearance(el),appearance(el,"::before"),appearance(el,"::after"),
      indicator ? appearance(indicator) : null]);
    return {fingerprint,regions:regions(el)};
  });
  const notes=c=>[c.kind,c.key,c.record,c.state,c.reason].filter(Boolean).join(" · ");
  return {width:innerWidth,height:innerHeight,checks,issues:checks.filter(c=>c.status==="failed").map(notes),
    untested:checks.length ? [] : ["没有登记任务检查"]};
}

const idOf=c=>JSON.stringify([c.kind,c.key,c.record??null,c.state??null]);
const sceneOf=r=>JSON.stringify([r.route,r.state,r.width,r.height]);
const businessKinds=["field","metric","ranking","link","permission","action","batch","validation","outcome","asset","color"];
const controlStates=["idle","hover","selected","focus","disabled","error","loading"];
const kinds={items:null,rankings:"ranking",first:"first",scroll:"scroll",matrices:"matrix",surfaces:"surface",controls:"control"};
const matchesScene=(r,s)=>r.route===s.route && r.state===s.state && r.width===s.width &&
  (s.height==null || r.height===s.height);
function requiredChecks(scene) {
  const result=[...(scene.checks || [])];
  for (const [collection,kind] of Object.entries(kinds)) {
    for (const s of scene.spec?.[collection] || []) {
      const item={kind:kind || s.kind,key:s.key,region:s.region,state:kind==="scroll" ? s.axis+"-"+s.point : s.state};
      result.push(item);
      for (const record of Object.keys(s.expectedByKey || {})) result.push({...item,record});
    }
  }
  return result;
}
function validateScenes(plan,issues) {
  if (plan.requiredScenes===undefined) return;
  if (!Array.isArray(plan.requiredScenes) || !plan.requiredScenes.length) {
    issues.push("requiredScenes 需登记非空任务场景清单"); return;
  }
  const seen=[];
  for (const s of plan.requiredScenes) {
    const p=plan.pages.find(p=>p?.id===s?.route);
    if (!s || !p || !p.states?.includes?.(s.state) || !(p.widths ?? plan.widths)?.includes?.(s.width) ||
        (s.height!=null && (!Number.isInteger(s.height) || s.height<1)) ||
        seen.some(r=>matchesScene(s,r) || matchesScene(r,s))) {
      issues.push("任务场景重复或路由、状态、视口无效 "+sceneOf(s || {}));
      continue;
    }
    seen.push(s);
    if ((s.checks!=null && !Array.isArray(s.checks)) || (s.spec!=null &&
      !Object.entries(s.spec).every(([k,list])=>Object.hasOwn(kinds,k) && Array.isArray(list) && list.every(Boolean)))) {
      issues.push("任务检查格式错误 "+sceneOf(s)); continue;
    }
    const checks=requiredChecks(s);
    if (!checks.length || checks.some(c=>!c || typeof c.key!=="string" || !c.key.trim() ||
        ![...businessKinds,...Object.values(kinds).filter(Boolean)].includes(c.kind) ||
        (c.region && !p.regions?.some?.(r=>r?.key===c.region && (!r.state || r.state===s.state)))))
      issues.push("任务需明确检查类型、业务键及有效区域 "+sceneOf(s));
  }
}
function hasEvidence(c) {
  if (c.status!=="passed" || !c.key) return false;
  if (businessKinds.includes(c.kind)) return c.value!=null && c.value!=="";
  if (c.kind==="control") return !!c.fingerprint && controlStates.includes(c.state);
  if (c.kind==="scroll") return !!c.value && /^[xy]-(start|middle|end)$/.test(c.state) &&
    c.extent>=2 && Number.isFinite(c.offset) &&
    Math.abs(c.offset-c.extent*({start:0,middle:.5,end:1})[c.state.split("-")[1]])<=1;
  if (c.kind==="first") return !!c.value && Number.isFinite(c.top) && c.bottom>c.top;
  if (c.kind==="matrix") return c.value>1 && Array.isArray(c.counts) &&
    c.counts.reduce((a,b)=>a+b,0)===c.value;
  if (c.kind==="surface") return c.width>0 && c.height>0;
  return false;
}
function reviewTasks(samples, requiredScenes=[]) {
  const details=[], groups=new Map(), seen=new Set(), coverage=[];
  const note=(r,status,reason,c={})=>details.push({scene:sceneOf(r),status,reason,
    kind:c.kind,key:c.key,record:c.record,state:c.state});
  if (!samples.length && !requiredScenes.length) note({},"untested","没有任务样本");
  for (const r of samples) {
    if (seen.has(sceneOf(r))) note(r,"failed","重复场景");
    seen.add(sceneOf(r));
    if (!r.route || !r.state || !r.width || !r.height ||
        r.task?.width!==r.width || r.task?.height!==r.height)
      note(r,"untested","路由、状态或实测视口缺失或不匹配");
    if (!Array.isArray(r.task?.checks) || !r.task.checks.length) {
      note(r,"untested","没有任务检查记录");
      continue;
    }
    const keys=new Set();
    for (const c of r.task.checks) {
      if (keys.has(idOf(c))) note(r,"failed","重复业务键",c);
      keys.add(idOf(c));
      if (c.status==="failed") note(r,"failed",c.reason || "实测未通过",c);
      else if (!hasEvidence(c)) note(r,"untested","缺少可核对的实测结果",c);
      if (["control","scroll"].includes(c.kind)) {
        const group=JSON.stringify([r.route,r.width,r.height,c.kind,c.key,c.kind==="scroll" && c.state?.split("-")[0]]);
        if (!groups.has(group)) groups.set(group,{r,states:new Map()});
        groups.get(group).states.set(c.state,c);
      }
    }
    for (const issue of r.task.untested || []) note(r,"untested",issue);
  }
  for (const target of requiredScenes) {
    const matching=samples.filter(r=>matchesScene(r,target));
    if (!matching.length) note(target,"untested","缺少必测场景");
    for (const r of matching) for (const required of requiredChecks(target)) {
      if (!r.task?.checks?.some?.(c=>c.kind===required.kind && c.key===required.key &&
          (required.state==null || required.state===c.state) && (required.record==null || required.record===c.record) &&
          (!required.region || c.regions?.includes(required.region))))
        note(r,"untested","缺少指定检查",required);
    }
  }
  for (const {r,states} of groups.values()) {
    const sample=states.values().next().value;
    const axis=sample.kind==="scroll" && sample.state?.split("-")[0];
    const expected=axis ? ["start","middle","end"].map(point=>axis+"-"+point) : controlStates;
    coverage.push({route:r.route,width:r.width,height:r.height,key:sample.key,kind:sample.kind,
      measured:[...states.keys()],untested:expected.filter(s=>!states.has(s))});
    if (sample.kind==="scroll") {
      for (const point of ["start","middle","end"]) {
        const state=axis+"-"+point;
        if (!states.has(state)) note(r,"untested","缺少滚动实测",{...sample,state});
      }
    } else {
      const idle=states.get("idle");
      if (!idle) note(r,"untested","缺少交互常态",{...sample,state:"idle"});
      else if (states.size===1) note(r,"untested","仅采集常态，缺少实际交互",sample);
      else for (const [state,c] of states) {
        if (state!=="idle" && idle.fingerprint && c.fingerprint===idle.fingerprint)
          note(r,"failed","交互样式与常态不可区分",c);
      }
      const selected=states.get("selected"), hover=states.get("hover");
      if (selected?.fingerprint && selected.fingerprint===hover?.fingerprint)
        note(r,"failed","选中与悬停不可区分",selected);
    }
  }
  const list=status=>details.filter(d=>d.status===status).map(d=>
    [d.scene,d.kind,d.key,d.record,d.state,d.reason].filter(Boolean).join(" · "));
  return {ok:details.length===0,issues:list("failed"),untested:list("untested"),details,coverage};
}
module.exports={inspectTask,reviewTasks,idOf,businessKinds,validateScenes,matchesScene};

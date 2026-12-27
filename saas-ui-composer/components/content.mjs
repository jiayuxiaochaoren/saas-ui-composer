// Bind role keys, never column captions, project-specific field names or sample records.
// Host supplies only the current, authorized scope. Do not attempt to reconstruct missing observations.
const validKey=v=>typeof v==="string" && !!v.trim() || typeof v==="number" && Number.isFinite(v);
const requireValue=(ok,what)=>{if(!ok)throw TypeError("展示绑定不成立 · "+what);};
const number=(value,role)=>{
  requireValue(Number.isFinite(value),role);
  return value;
};
function distinct(rows,key) {
  const keys=rows.map(r=>r[key]);
  requireValue(keys.every(validKey) && new Set(keys.map(String)).size===rows.length,"稳定且唯一的 "+key);
}
function requireRead(options){
  requireValue(!options.write && !options.sensitive && !options.masked && !options.private && !options.hidden &&
    options.readable!==false && options.permission!=="none" && options.authorized!==false && options.visible!==false,"需要可读范围");
}
const visibleRow=r=>r && r.visible!==false && r.authorized!==false && r.readable!==false && !r.hidden && !r.private && !r.masked && !r.sensitive;
export function bindContent(plan,records,options={}) {
  const q=plan?.portable;
  requireRead(options);
  requireValue(q && plan.id===plan.component+":content" && plan.props?.readOnly===true,"须使用当前选型的展示方案");
  requireValue(Array.isArray(records),"可见数据范围");
  requireValue(!q.required.some(k=>options.hiddenFields?.includes(k)),"不可见字段");
  const rows=records.filter(visibleRow);
  requireValue(rows.length && rows.every(r=>q.required.every(k=>Object.hasOwn(r,k) && r[k]!=null)),"空态或缺失字段，请保留原业务的空态与错误提示");
  const action={id:"open",label:options.openLabel||"查看",readOnly:true};
  const label=options.label||q.label;
  const unit=q.unit;
  const {key}=q;
  let content,targets=new Map();
  if(q.transfer && !["scale","flag","series"].includes(q.kind)){
    content=transferRows(q,plan.component,rows,options,label,action,targets);
  } else if(q.kind==="pictures" || q.kind==="groups"){
    distinct(rows,key);
    const list=rows.map(r=>{
      const id=String(r[key]),disabled=r.disabled===true||r.busy===true||options.disabled===true||options.busy===true;
      if(!disabled)targets.set(id,r[key]);
      if(q.kind==="pictures"){
        requireValue(typeof r.preview==="string" && r.preview.trim() || r.preview?.src,"原图来源");
        return {id,disabled,label:q.required.includes("title")?String(r.title):id,
          ...(q.required.includes("stage")?{status:String(r.stage)}:{}),picture:typeof r.preview==="string"?r.preview:Object.fromEntries(["src","alt","row","rows","column","columns"].filter(k=>Object.hasOwn(r.preview,k)).map(k=>[k,r.preview[k]])),action};
      }
      requireValue(Number.isSafeInteger(r.count) && r.count>=0,"非负分组计数");
      return {id,disabled,label:id,value:r.count,action};
    });
    content=q.kind==="pictures"?{label,rows:list}:{groups:[{id:"group",label,rows:list}]};
  } else if(q.kind==="flag"){
    const selected=new Map();
    for(const r of rows){
      requireValue(validKey(r[key]) && typeof r.alert==="boolean","预警必须提供对象键和布尔判定");
      if(r.alert)selected.set(String(r[key]),r[key]);
    }
    // Keep the full visible count. Never route a disabled record through a
    // group action or silently open a smaller set than the displayed count.
    const disabled=options.disabled===true || options.busy===true ||
      rows.some(r=>selected.has(String(r[key])) && (r.disabled===true || r.busy===true));
    if(!disabled)targets.set("alert",Array.from(selected.values()));
    content={id:"alert",disabled,label,value:selected.size,action};
  } else if(q.kind==="scale"){
    const [r]=rows;
    requireValue(rows.length===1 && number(r.capacity,"capacity")>0 && number(r.used,"used")>=0 &&
      r.used<=r.capacity,"需同单位且在量程内，超量必须单独展示");
    content={label,value:r.used,capacity:r.capacity,unit};
  } else if(q.kind==="series"){
    distinct(rows,"time");
    requireValue(rows.length>=2 && rows.length<=31 && rows.every(r=>number(r[q.value],q.value)>=0),"按时间排好的非负序列");
    content={label,unit,value:rows.at(-1)[q.value],series:rows.map(r=>({label:String(r.time),value:r[q.value]}))};
  } else {
    requireValue(q.kind==="scalar" && rows.length===1,"只接受一个已核定的读数，不能代为求和");
    content={label,unit,value:number(rows[0][q.value],q.value)};
  }
  // An in-process receipt for the trial runner. Non-enumerable so it cannot
  // travel via JSON, and checked against the projection before any mutation.
  if(q.additive)content.additive=true;
  const snapshot=JSON.stringify(content),component=plan.component;
  Object.defineProperty(content,Symbol.for("orbit.content.binding"),{
    value:(id,actual)=>id===component && actual===content && JSON.stringify(actual)===snapshot
  });
  const props={content,readOnly:true};
  if(q.navigate){
    requireValue(typeof options.open==="function","必须提供只读定位方法 open");
    props.onEvent=(name,e)=>{
      if(name==="navigate" && e?.id===action.id && targets.has(String(e.value)))
        options.open(targets.get(String(e.value)));
    };
  }
  return props;
}

// Keep dataset-specific rules outside the renderers. Only map roles requested
// by the plan, and never forward the source records wholesale.
function transferRows(q,component,rows,options,label,action,targets){
  const {kind,key,unit}=q, base={label,unit,navigate:!!q.navigate};
  const has=k=>q.required.includes(k);
  const disabled=r=>!!(r.disabled||r.busy||options.disabled||options.busy);
  const route=(r,id,target=id)=>{
    const off=disabled(r);
    if(q.navigate&&!off)targets.set(String(id),target);
    return {id,disabled:off,...(q.navigate?{action}:{})};
  };
  const numberAt=(r,k)=>{
    const n=number(r[k],k);
    requireValue(n>=0,"非负 "+k);
    return n;
  };
  const count=(r,k)=>{
    const n=numberAt(r,k);
    requireValue(Number.isSafeInteger(n),"整数 "+k);
    return n;
  };
  const textAt=(r,k)=>{requireValue(validKey(r[k]),k);return String(r[k]);};
  const day=d=>typeof d==="string"&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
  if(kind==="groups"){
    distinct(rows,key);
    const groups=new Map();
    for(const r of rows){
      const k=q.source, name=textAt(r,k);
      if(!groups.has(name))groups.set(name,{id:r[k],label:name,count:0,disabled:false});
      const g=groups.get(name);
      g.count+=k==="stage"?1:count(r,"count");
      g.disabled||=disabled(r);
    }
    const items=[...groups.values()].map(g=>({...route(g,g.id),label:g.label,count:g.count,value:g.count}));
    return component==="widgets"?{...base,groups:[{id:"group",label,rows:items}]}:{...base,rows:items};
  }
  if(kind==="calendar"){
    distinct(rows,"time");
    requireValue(rows.length<=31&&rows.every((r,i)=>day(r.time)&&r.time===q.month+"-"+String(i+1).padStart(2,"0")),"从月初开始的连续自然日");
    requireValue(!q.navigate||rows.every(r=>!disabled(r)),"整月跳转不可越过禁用日期");
    return {...base,month:q.month,values:rows.map(r=>{route(r,r.time);return numberAt(r,q.value);}),...(q.navigate?{action}:{})};
  }
  distinct(rows,key);
  if(kind==="phases"){
    const r=rows[0],stage=q.stages.indexOf(r.stage);
    requireValue(rows.length===1&&stage>=0,"唯一对象和已登记阶段");
    return {...base,...route(r,r[key]),title:textAt(r,"title"),stages:[...q.stages],stage,value:numberAt(r,q.value)};
  }
  if(component==="live-event")requireValue(rows.length===1,"仅一条事件");
  if(["prism-ring","prism-factory"].includes(component))requireValue(rows.length<=5,"最多五个步骤");
  const keys=new Set(rows.map(r=>r[key]));
  const items=rows.map(r=>{
    const ref=route(r,r[key]);
    const title=textAt(r,has("title")?"title":key);
    const item={...ref,label:title};
    if(has("description"))item.note=textAt(r,"description");
    if(kind==="timeline")return {...item,time:textAt(r,"time"),title,description:item.note,
      ...(has("owner")?{owner:textAt(r,"owner")}:{ }),...(has("stage")?{status:textAt(r,"stage")}:{})};
    if(["receipt","document","review","recovery"].includes(kind)){
      requireValue(["waiting","running","done","review","failed","rejected","unknown"].includes(r.state) &&
        (!q.outcome||q.outcome===r.state),"状态与结果口径");
      const data={...item,stage:textAt(r,"stage"),state:r.state};
      for(const k of ["input","output","body","subject","summary"])if(has(k))data[k]=textAt(r,k);
      return data;
    }
    if(kind==="milestone"){
      requireValue(["waiting","running","done","review","failed","rejected","unknown"].includes(r.state),"步骤状态");
      return {...item,stage:textAt(r,"stage"),state:r.state,...(has("elapsed")?{ms:numberAt(r,"elapsed")}:{})};
    }
    if(kind==="locations"||kind==="flagged")return {...item,stage:textAt(r,"stage"),...(has("group")?{group:textAt(r,"group")}:{})};
    if(kind==="movement")return {...item,from:textAt(r,"origin"),to:textAt(r,"destination")};
    if(kind==="intervals"){
      requireValue(day(r.start)&&day(r.end)&&r.start<=r.end,"含首尾的自然日区间");
      return {...item,start:r.start,end:r.end};
    }
    if(kind==="dependencies"){
      requireValue(Array.isArray(r.dependency)&&new Set(r.dependency).size===r.dependency.length&&
        r.dependency.every(k=>keys.has(k)&&k!==r[key]),"缺失、重复或不可见的依赖");
      return {...item,deps:[...r.dependency]};
    }
    if(kind==="checklist"){
      const completed=count(r,"completed"),total=count(r,"total");
      requireValue(total>0&&completed<=total,"完成数和总数");
      return {...item,completed,total};
    }
    if(kind==="resources"){
      const used=numberAt(r,"used"),capacity=numberAt(r,"capacity");
      requireValue(capacity>0&&used<=capacity,"用量和上限");
      return {...item,used,capacity};
    }
    if(kind==="distribution"||kind==="slots")return {...item,value:numberAt(r,q.value)};
    requireValue(kind==="comparison"&&day(r.time)&&day(q.asOf)&&r.time<=q.asOf&&
      Date.parse(q.asOf)-Date.parse(r.time)<q.span*2*86400000,"本期或上期日期");
    return {...item,time:r.time,group:textAt(r,"group"),value:numberAt(r,q.value)};
  });
  if(kind==="comparison"){
    requireValue(new Set(items.map(r=>r.group)).size<=6,"分组上限");
    return {...base,asOf:q.asOf,span:q.span,rows:items,additive:true,complete:true};
  }
  return {...base,rows:items};
}

// Explicit, allow-listed field mapping from the host schema. The host owns
// authorization; check visibility before even reading the requested fields.
export function bindSource(plan, records, columns, options={}) {
  const required=plan?.portable?.required;
  requireRead(options);
  requireValue(Array.isArray(required)&&Array.isArray(records)&&columns&&typeof columns==="object","来源和角色");
  const fields=new Set();
  for(const role of required){
    const col=columns[role];
    requireValue(Object.hasOwn(columns,role)&&typeof col==="string"&&col.trim()&&!fields.has(col),"缺少或重复映射 "+role);
    requireValue(![col,role].some(k=>options.hiddenFields?.includes(k)),"不可见字段");
    fields.add(col);
  }
  const rows=records.filter(visibleRow).map(source=>{
    const row={disabled:source.disabled===true,busy:source.busy===true};
    for(const role of required){
      const key=columns[role];
      requireValue(Object.hasOwn(source,key),"缺失来源 "+role);
      row[role]=source[key];
    }
    return row;
  });
  return bindContent(plan,rows,options);
}

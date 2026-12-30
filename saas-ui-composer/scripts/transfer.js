// Read-only projections. These identify data and events, never an industry,
// a component chosen by a caller, or an example application's field names.
(function(){
"use strict";
const families={
  timeline:["live-timeline","live-event","dc-summary"],
  milestone:["prism-steps","prism-ring","prism-factory","prism-spectrum"],
  intervals:["weft-gantt","res-timeline"], dependencies:["weft-deps"], movement:["weft-flow","ops-routes"],
  checklist:["weft-swatches"], distribution:["dc-money"], slots:["ops-volume","weft-ridge"],
  series:["dc-volume","dc-wait","live-income"], scale:["dc-capacity","pk-storage"],
  receipt:["prism-receipt"], document:["prism-artifact"], review:["prism-review"], recovery:["prism-recover"],
  resources:["res-capacity","ops-capacity","weft-load"], locations:["res-map"], phases:["live-deal"],
  flagged:["ops-exceptions"], flag:["dc-flag"], calendar:["live-calendar"],
  comparison:["motion-revenue"], groups:["widgets","ops-deadlines","res-location"],
};
const names={
 receipt:"按对象核对输入与回执",document:"对照摘要与全文",review:"预览复核对象和内容",recovery:"核对失败或未知结果",
 locations:"按实际分区定位不同状态的对象",timeline:"按独立事件键查看时间与经过",milestone:"按步骤键核对实际顺序和状态",
 intervals:"按日期范围核对对象排期",dependencies:"核对同一集合中可访问的依赖",
 movement:"按来源和去向核对流向",checklist:"按对象核对已完成与总项数",
 distribution:"按稳定分组查看同单位读数",slots:"按业务时段查看同单位数值",
 series:"按观测时间显示同口径变化",scale:"以同一单位显示用量和上限",
 resources:"逐个对象核对实际占用和上限",phases:"查看单据当前阶段和同口径数值",
 flagged:"按稳定键打开队列记录",flag:"按业务判定统计并定位异常对象",
 calendar:"按月内真实日期显示读数",comparison:"以完整明细核对本期与上期",
 groups:"按稳定分类键打开同一范围的队列"
};
const reverse=new Map();
for(const [kind,ids] of Object.entries(families))for(const id of ids)reverse.set(id,[...reverse.get(id)||[],kind]);
function shapes(id){return reverse.get(id)||[];}
const oneOf=(b,keys)=>keys.split(" ").find(k=>Object.hasOwn(b,k));

const objects="record product resource order customer station candidate account project run";
const numTypes=new Set("number integer count quantity decimal money currency amount percent rate ratio".split(" "));
const text=x=>typeof x==="string"&&!!x.trim();
function resolve(task,b,h,relation){
 const out=new Map(),meta=h.fieldMeta||{},key=oneOf(b,objects),value=oneOf(b,"metric quantity value");
 const all=Object.keys(b),events=Array.isArray(h.events)?h.events:[];
 const isOpen=t=>t==="navigate"||t==="onOpen";
 const active=Array.isArray(h.rowActions)?h.rowActions.filter(a=>a && a.authorized!==false&&a.visible!==false&&!a.disabled):[];
 const open=h.hasNavigation===true||events.some(isOpen)||active.some(a=>a.readOnly);
 const unit=h.currency||meta[value]?.currency||h.unit||meta[value]?.unit;
 const grain=h.grain||meta.time?.grain;
 const total=h.count;
 const metric=meta[value]?.type||h.metricType;
 const aggregate=h.additive===true && h.nonNegative!==false && !["ratio","rate","percent","price"].includes(metric);
 const quantitative=value&&numTypes.has(meta[value]?.type||h.metricType);
 const evidence=(optional)=>optional.split(" ").filter(k=>k&&b[k]);
 const exactly=(required,optional="")=>required.every(k=>k&&b[k])&&all.every(k=>required.includes(k)||evidence(optional).includes(k));
 const capUnit=meta.used?.unit||h.numeratorUnit||h.unit;
 const maxUnit=meta.capacity?.unit||h.denominatorUnit;
 const onlyView=task==="presentation" || !task && h.operation==="display";
 function offer(kind,props={},why=""){
   for(const id of families[kind]){
     let issue=why;
     if(h.invalidEvent||h.hidden||h.private||h.readable===false||h.access==="none"||h.write||h.editable||h.onSubmit||h.receipt===true||h.requiresMask||h.sensitive||h.masked||
        active.length>1||active.some(a=>a.readOnly!==true)||h.permission==="none"||
        all.some(k=>meta[k]?.visible===false||meta[k]?.authorized===false||meta[k]?.sensitive||meta[k]?.masked||meta[k]?.hidden||meta[k]?.private||meta[k]?.readable===false))
       issue="只读投影不能代办写入、敏感字段或处理结果。";
     else if(!issue && (h.events!=null && (!Array.isArray(h.events)||events.some(t=>!isOpen(t))||
              (props.navigate&&!events.some(isOpen))) || !props.navigate&&(open||active.length)))
       issue="原件没有与目标一致的定位或交互入口。";
     else if(!issue && (h.compare||h.comparison) && kind!=="comparison" && !props.partial)
       issue="不能省略要求的对照数据。";
     else if(!issue && (h.complete===false||h.mixedCurrency||h.sameCurrency===false||h.sameUnit===false||
       h.sameDimension===false||Array.isArray(unit)||value&&meta[value]?.nonNegative===false||
       value&&h.nonNegative===false))issue="范围不完整、量纲冲突或存在不支持的负数。";
     if(!issue){
       if(kind==="groups" && props.source==="group" && meta.count?.type && !["integer","count","quantity","number"].includes(meta.count.type))issue="分组计数需要整数量。";
       if(["calendar","comparison","distribution","series","phases","slots"].includes(kind)&&["money","currency","amount"].includes(metric)&&!text(h.currency||meta[value]?.currency))issue="金额需要明确币种。";
       if(id==="live-event" && total!==1)issue="单条详情只接受一件已确定的事件。";
       if(id==="dc-summary" && !b.description)issue="摘要需要宿主提供真实正文。";
       if(["prism-factory","prism-ring"].includes(id) && (!Number.isSafeInteger(total)||total<1||total>5))issue="请提供一至五个独立步骤。";
       if(id==="prism-spectrum" && (!b.elapsed||meta.elapsed?.unit!=="ms"))issue="耗时必须来自同一毫秒口径。";
       if(["live-income","dc-volume"].includes(id)&&(!aggregate || ["ratio","rate","percent","price"].includes(h.metricType)))
         issue="必须确认各期读数可加。";
       if(id==="ops-volume" && (!text(unit)||!["hour","hourly","slot"].includes(grain)))issue="需要分时数据和单位。";
     }
     out.set(id,{kind,required:all,label:h.displayLabel||b.title||b[value]||b.stage||b.group||b[key]||names[kind],
       transfer:true,key,fitText:names[kind],...props,...(issue?{issue}:{})});
   }
 }
 const nav=open?{navigate:true}:{};
 const eventIntent=onlyView||task==="history-list"||relation==="events/trace";
 if(eventIntent && exactly(["event","time","title"],"description owner stage") && h.invalidEvent!==true)
   offer("timeline",{key:"event",...nav,count:total});
 if((onlyView||relation==="steps/trace")&&exactly(["step","title","stage","state"],"description elapsed"))
   offer("milestone",{key:"step",count:total,...nav});
 if(onlyView||relation==="intervals/trace"){
   if(exactly([key,"title","start","end"]))offer("intervals",nav);
   if(exactly([key,"title","dependency"]))offer("dependencies",nav);
 }
 if(onlyView){
   const item=[key,"title","stage","state"];
   if((b.input||b.output)&&exactly(item,"input output")){
     offer("receipt",{});
     if(b.output&&!b.input&&["failed","unknown"].includes(h.outcome))offer("recovery",{outcome:h.outcome});
   }
   if(exactly([...item,"body"],"summary"))offer("document",{});
   if(exactly([...item,"subject","body"]))offer("review",{});
   if(exactly([key,"title","group","stage"]))offer("locations",nav);
   if(exactly([key,"title","origin","destination"]))offer("movement",nav);
   if(exactly([key,"title","completed","total"]))offer("checklist",nav);
   if(exactly([key,"title","stage",value])&&quantitative&&text(unit)&&Array.isArray(h.stages)&&
      h.stages.length>1&&h.stages.every(text)&&new Set(h.stages).size===h.stages.length&&total===1)
     offer("phases",{...nav,stages:h.stages,value,unit});
   if(exactly([key,"title","stage"],"description"))offer("flagged",nav);
   if(exactly([key,"time","group","title",value])&&quantitative && aggregate&&text(unit)&&h.exclusive!==false&&
      grain==="day"&&h.previousComplete===true&&[7,14,30].includes(h.span)&&text(h.asOf))
     offer("comparison",{...nav,value,unit,span:h.span,asOf:h.asOf});
 }
 if((onlyView||["capacity","progress"].includes(task))&&b.used&&b.capacity&&
    (h.sameUnit===true||capUnit&&capUnit===maxUnit)&&text(capUnit)&&
    ["used","capacity"].every(k=>!meta[k]?.type||numTypes.has(meta[k].type))){
   const issue=maxUnit&&capUnit!==maxUnit?"用量与上限单位不一致。":"";
   if(exactly(["used","capacity"]))offer("scale",{unit:capUnit},issue);
   if(exactly([key,"title","used","capacity"]))offer("resources",{...nav,unit:capUnit},issue);
 }
 if((onlyView||["trend","daily-amount","time-series","service-volume"].includes(task))&&
     exactly(["time",value])&&quantitative&&text(unit)&&text(grain)&&h.count!==0){
   if(text(h.month)&&grain==="day"&&onlyView)offer("calendar",{key:"time",...nav,value,unit,month:h.month});
   else {
     const partial=onlyView?{}:{partial:"只保留同口径小趋势，精确查值、来源和同期对照仍由宿主承担。"};
     if(total==null||total>=2&&total<=31)offer("series",{value,unit,additive:aggregate,...partial});
     if(onlyView&&(!total || total<=31) && (open||["hour","hourly","slot"].includes(grain)))offer("slots",{...nav,key:"time",value,unit,...partial});
   }
 }
 if((onlyView||task==="inbox"&&h.inboxMode==="queue") && h.exclusive!==false){
   const inbox=task==="inbox";
   if(exactly(["group","count"])&&(inbox||open&&h.exclusive===true&&numTypes.has(meta.count?.type)))
     offer("groups",{key:"group",navigate:true,source:"group"});
   if(exactly([key,"stage"])&&(inbox&&open||open&&h.exclusive===true))
     offer("groups",{key,navigate:true,source:"stage"});
 }
 if((onlyView?open:task==="overdue")&&exactly([key,"alert"])&&
    (h.statistic===true || open&&meta.alert?.type==="boolean") && (!meta.alert?.type||meta.alert.type==="boolean"))
   offer("flag",{navigate:true,label:b.alert});
 if(onlyView && exactly(["group",value],"title")&&quantitative&&text(unit)&&h.exclusive===true)
    offer("distribution",{...nav,key:"group",value,unit});
 return out;
}
const api={resolve,shapes,families};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
else globalThis.OrbitTransfer=api;
})();

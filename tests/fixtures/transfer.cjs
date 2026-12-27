"use strict";
const lib=require("../../saas-ui-composer/scripts/library");
function fixtures(){
 const day=n=>"2026-12-"+String(n).padStart(2,"0");
 const items=Array.from({length:9},(_,pic)=>({id:"A"+pic,pic,name:"展品 "+(pic+1),exposure:pic*60}));
 const orders=Array.from({length:14},(_,i)=>({
   id:"B"+i,item:items[i%items.length].name,day:day(i+1),due:day(i+2),
   party:["北馆","东馆","南馆"][i%3],qty:[i,1]
 }));
 const tasks=["预约","布置","验收","开放"].map((title,i)=>({
   id:"T"+i,title,start:day(i*2+1),end:day(i*2+2),description:title+"情况",
   checks:[{done:true},{done:false}],deps:i?["T"+(i-1)]:[]
 }));
 const daily=Array.from({length:14},(_,i)=>{
   const day="2026-12-"+String(i+1).padStart(2,"0");
   return {day,units:orders.filter(o=>o.day===day).reduce((n,o)=>n+o.qty.reduce((s,v)=>s+v,0),0)};
 });
 const samples=[];
 const add=(name,columns,rows,props={},open=true)=>{
   const bindings=Object.fromEntries(Object.keys(columns).map(k=>[k,name+"·"+k]));
   const request={operation:"display",bindings,displayLabel:name,...props,...(open?{events:["onOpen"]}:{})};
   const plans=lib.match(request).plans.filter(p=>p.portable);
   if (!plans.length)throw Error("no plans for "+name);
   samples.push({name,columns,rows,request,plans});
 };
 const quantity={metricType:"quantity",unit:"件"};
 add("藏品数量",{value:"n"},[{n:items.length}],{unit:"件",metricType:"count"},false);
 add("项目核对进度",{used:"n",capacity:"max"},tasks.slice(0,1).map(t=>({n:t.checks.filter(c=>c.done).length,max:t.checks.length})),{unit:"项",sameUnit:true},false);
 add("需光照复核",{record:"id",alert:"low"},items.map(i=>({...i,low:i.exposure<300})),{fieldMeta:{alert:{type:"boolean"}}});
 const groups=Array.from(new Set(orders.map(o=>o.party)),channel=>({channel,n:orders.filter(o=>o.party===channel).length}));
 add("各馆预约",{group:"channel",count:"n"},groups,{exclusive:true,fieldMeta:{count:{type:"integer"}}});
 add("每日调拨",{time:"day",metric:"units"},daily,{...quantity,additive:true,grain:"day"},false);
 add("藏品图册",{record:"id",preview:"photo",title:"name"},items.map(i=>({...i,photo:{src:"/tiles.svg",columns:3,rows:3,column:i.pic%3,row:Math.floor(i.pic/3)}})));
 add("借调排期",{record:"id",title:"item",start:"day",end:"due"},orders.slice(0,4));
 add("项目排期",{record:"id",title:"title",start:"start",end:"end"},tasks);
 add("项目依赖",{record:"id",title:"title",dependency:"deps"},tasks);
 add("项目检查项",{record:"id",title:"title",completed:"n",total:"max"},tasks.map(t=>({...t,n:t.checks.filter(c=>c.done).length,max:t.checks.length})));
 add("交接纪要",{event:"id",time:"end",title:"title",description:"description"},tasks.slice(0,1),{count:1});
 const steps=["收样","登记","复核","签发"].map((label,i)=>({no:i,name:"样本 "+(i+1),label,state:["done","done","running","waiting"][i],ms:[300,220,49,0][i]}));
 add("检验流程",{step:"no",title:"name",stage:"label",state:"state",elapsed:"ms"},steps,{count:steps.length,fieldMeta:{elapsed:{unit:"ms"}}});
 const visits=["北馆","东馆","南馆"].map((hall,i)=>({no:i,exhibit:["文献","标本","字画"][i],hall,next:["东馆","南馆","北馆"][i],room:i+1,limit:4,state:steps[i].label}));
 add("展品动线",{record:"no",title:"exhibit",origin:"hall",destination:"next"},visits);
 add("展位用量",{record:"no",title:"exhibit",used:"room",capacity:"limit"},visits,{unit:"位",sameUnit:true});
 add("展览清单",{record:"no",title:"exhibit",stage:"state"},visits);
 add("展品分布",{record:"no",title:"exhibit",stage:"state",group:"hall"},visits);
 add("分时入馆",{time:"ts",metric:"value"},daily.map((d,i)=>({ts:(i+7)+":00",value:3*i})),{metricType:"count",unit:"人",grain:"hour"});
 add("各馆单量",{group:"channel",metric:"n"},groups,{exclusive:true,unit:"单",metricType:"count"});
 add("送检进度",{record:"no",title:"exhibit",stage:"state",metric:"room"},visits.slice(0,1),{...quantity,count:1,stages:steps.map(s=>s.label)});
 add("月内调拨",{time:"day",metric:"units"},daily,{...quantity,grain:"day",month:"2026-12"});
 add("各馆调拨对照",{record:"id",title:"item",group:"party",time:"day",metric:"units"},
    orders.filter(o=>daily.some(d=>d.day===o.day)).map(o=>({...o,units:o.qty.reduce((s,v)=>s+v,0)})),
    {...quantity,grain:"day",span:7,asOf:"2026-12-14",previousComplete:true,additive:true});
 const log=[{ref:0,topic:"馆藏移交",progress:"核实中",status:"unknown",result:"尚未得到签收回执",note:"交接清单",who:"北馆库房",detail:"逐册核对并登记外观"}];
 const fields={record:"ref",title:"topic",stage:"progress",state:"status"};
 add("签收核对",{...fields,output:"result"},log,{outcome:"unknown"},false);
 add("交接文书",{...fields,summary:"note",body:"detail"},log,{},false);
 add("交接复核",{...fields,subject:"who",body:"detail"},log,{},false);
 add("展览场次",{value:"rounds"},[{rounds:5}],{unit:"场",metricType:"integer"},false);
 add("展品占位",{used:"taken",capacity:"limit"},[{taken:1,limit:7}],{unit:"位",sameUnit:true},false);
 add("待查展品",{record:"no",alert:"pending"},visits.map(v=>({...v,pending:v.no===0})),{fieldMeta:{alert:{type:"boolean"}}});
 add("展馆件数",{group:"hall",count:"room"},visits,{exclusive:true,fieldMeta:{count:{type:"integer"}}});
 add("参观人数",{time:"date",metric:"visitors"},[{date:"12-08",visitors:0},{date:"12-09",visitors:26}],{unit:"人",metricType:"count",additive:true,grain:"day"},false);
 add("空间档案",{record:"no",preview:"image",title:"exhibit"},[
   {no:0,exhibit:"总览图",image:"/tiles.svg"},{no:1,exhibit:"局部图",image:"/tiles.svg"}]);
 return samples;
}
module.exports={fixtures};

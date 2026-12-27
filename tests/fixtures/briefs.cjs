"use strict";
// Synthetic museum records. Each test may change permissions or field bindings independently.
const qty=label=>({label,type:"quantity",unit:"件"});
const object={id:"藏品编号",name:"名称",picture:{label:"藏品图",role:"preview"},status:"状态"};
const documents={id:"单据编号",party:"接收馆",qty:qty("数量"),date:"交接日期",status:"状态",
  amount:{label:"金额",currency:"CNY",type:"money",nonNegative:true,additive:true}};
function page(id,entity,goal,action,schema,access="read",extra={}){
  const actions=[{key:"open",label:"查看详情",readOnly:true,authorized:true}];
  const events=["onOpen","onPage","onExport"];
  if(access==="write"){
    actions.push({key:"approve",label:"确认",authorized:true,receipt:true});
    events.push("onSubmit");
  }
  return {id,brief:{role:"馆员",entity,goal,projectMode:"existing",selectionMode:"business",
    intent:"lookup",access,scene:{action},evidence:{schema,scope:entity,search:["id"],
      filters:schema.status?["status"]:[],pagination:true,actions,events,...extra}}};
}
module.exports=[
  page("assets","展品档案","通过图册查看展品并确认登记","identify",object,"write"),
  page("inventory","馆藏清单","核对馆藏余量和不足记录","compare",
    {...object,qty:qty("在馆数量"),alert:{label:"余量不足",type:"boolean",role:"alert"}}),
  page("requests","借调申请","审核借调数量和保证金","compare",documents,"write"),
  page("distribution","借调出库","按规格核对出库需求和可用库存","pick",
    {...documents,variant:"规格",requiredQty:qty("需求量"),availableQty:qty("库存量")},"write",
    {tasks:["compare"],slots:{picking:{actions:["open"],checkOnly:true}}}),
  page("events","借调日志","追溯操作和来源","trace",{id:"业务编号",action:"操作",time:"时间"},"read",
    {slots:{trace:{external:true,authorized:true,events:["onExternal"]}}}),
  {id:"create-assets",brief:{role:"馆员",entity:"展品档案",goal:"登记新展品",projectMode:"existing",
    selectionMode:"business",intent:"lookup",access:"write",scene:{action:"compare"},evidence:{
      surface:"form",scope:"登记一件展品",form:[{key:"name",label:"展品名称",type:"text",required:true}],
      actions:[{key:"create",label:"登记",authorized:true,receipt:true,target:"form"}],
      events:["onInput","onSubmit","onCancel"]}}}
];

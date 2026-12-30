"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const fit=require("../saas-ui-composer/scripts/fit-review");
const {compose}=require("../saas-ui-composer/scripts/compose");
test("合并试接逐来源验签，保留不同候选，同一原件也不可挪用",async()=>{
  const plan={reviewVersion:"1.8.8",trials:{}},region={key:"all",adaptations:{}};
  const page={id:"capture",regions:[region],decisions:{},automatic:[]};
  for(const [slot,candidate] of [["a","alpha"],["b","beta"],["c","alpha"]]){
    page.automatic.push({key:slot,request:{},candidates:[{id:candidate}]});
    page.decisions[slot]={key:"all",reason:"同一组提交需要原子更新"};
    plan.trials[slot]=await fit.measureTrial({candidate,mode:"mount",source:"probe.js#"+slot,
      route:page.id,slot,check:"独立重置",expected:true},()=>false);
    region.adaptations[slot]={candidate,attempt:"重置时连带清空相邻值",
      trials:{mount:slot,structure:{skip:"结构不含独立状态"},behavior:{skip:"没有局部重置方法"}}};
  }
  function check(p){const issues=[];fit.assess(plan,p,p.regions[0],x=>issues.push(x));return issues}
  assert.deepEqual(check(page),[]);
  assert.deepEqual(fit.summarize([page],[]).tried,["a","b","c"]);
  for(const f of [x=>delete x.a,x=>x.a=x.c,x=>x.z=x.c,x=>x.b.candidate="alpha",x=>x.a.trials={}]) {
    const copy=structuredClone(page);f(copy.regions[0].adaptations);assert.ok(check(copy).length);
  }
  assert.ok(check({...page,id:"other"}).length);
  plan.trials.a.slot="c";region.adaptations.c.trials.mount="a";
  assert.ok(check(page).length>=2);
});
test("区间授权异常不会实际产生第二个提交键",()=>{
  const range={key:"start",type:"date-range",endName:"end"};
  function inspect(form,schema) {
    const p=compose({role:"经办",entity:"记录",intent:"lookup",goal:"核对并办理",selectionMode:"business",
      scene:{action:"compare"},access:"review",evidence:{surface:"form",form,schema}});
    const r=p.design.library.automatic.find(x=>x.key==="form-start");
    return [r.request.endName,r.candidates.some(c=>c.id==="ui-field"),p.warnings.some(w=>w.includes("endName"))];
  }
  assert.deepEqual(inspect([range]),["end",true,false]);
  for(const variant of [{readOnly:true},{editable:false},{disabled:true},{visible:false},{authorized:false}])
    assert.deepEqual(inspect([range],[{key:"end",...variant}]),[undefined,false,true]);
  for(const form of [[range,{key:"end",type:"date",readOnly:true}],[range,{...range,key:"other"}],
    [{...range,endName:""}],[{...range,endName:"start"}]])
    assert.deepEqual(inspect(form),[undefined,false,true]);
});

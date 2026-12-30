"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),path=require("node:path");
const root=path.resolve(process.env.TEST_COMPOSER_DIR||path.join(__dirname,"../saas-ui-composer"));
const lib=name=>require(path.join(root,"scripts",name));
const {design}=lib("design"),{prepare}=lib("workspace"),{route,currentVersion,select}=lib("regional-match");
const fields={time:"日期",metric:"读数"};
const brief=(task,more={},version="1.10.1")=>({version,goal:"核对读数",scopes:{数据:{id:"data",task,fields,...more}}});
const summary=b=>{
  const {page,parts}=design(b).plan;
  return [page.regions[0].kind,parts.map(p=>p.id),page.benchmarks.map(x=>x.id),page.reference];
};

test("新版为结构化简报默认版本，显式 1.10.0 和 1.9.9 保留原来的选择",()=>{
  assert.equal(currentVersion,"1.10.12");
  const b=brief("按天比较",{grain:"day",count:14});
  for(const version of [undefined,"1.10.1","v1.10.1","1.10.2","v1.10.2","1.10.3","v1.10.3","1.10.4","v1.10.4","1.10.5","v1.10.5","1.10.6","v1.10.6","1.10.7","v1.10.7","1.10.8","v1.10.8","1.10.9","v1.10.9","1.10.10","v1.10.10","1.10.11","v1.10.11","1.10.12","v1.10.12"]){
    const q={...b,version};
    assert.ok(route(q).product&&route(q).studio);
    assert.deepEqual(summary(q),["trend",["ui-trend"],["waveon"],"series"]);
  }
  for(const version of ["1.10.0","1.9.9"]){
    const q={...b,version};
    assert.equal(!!route(q).product,version==="1.10.0");
    assert.ok(!route(q).studio);
    assert.deepEqual(summary(q),["compare",["ui-trend"],[],"measure"]);
  }
  for(const version of ["1.10.13","v1.10.13","1.11.0"])assert.throws(()=>route({version}),/版本/);
});

test("周期与同口径读数在编排、单独匹配和标杆之间一致，不依赖任务措辞和列序",()=>{
  const daily=task=>design(brief(task,{fields:{time:"采样日",quantity:"数量"},grain:"day",count:14})).plan;
  assert.deepEqual(daily("逐日比较"),daily("按天比较"));
  for(const [task,more] of [
    ["逐日比较",{}],["按天比较",{}],["每周对读",{}],["按小时比较",{fields:{quantity:"件数",time:"时段"}}],
    ["核对读数",{grain:"month",count:6}],["查看",{fieldMeta:{time:{grain:"day"}}}],
    ["对照",{fields:{date:"结算月",amount:"支出"},fieldMeta:{date:{grain:"month"},amount:{type:"money",unit:"元"}}}],
    ["核对同口径数据",{fields:{baseline:"上期",...fields},grain:"day",
      fieldMeta:{time:{grain:"daily"},metric:{unit:"件"},baseline:{unit:"件"}}}]
  ]){
    const b=brief(task,more);
    assert.deepEqual(summary(b),["trend",["ui-trend"],["waveon"],"series"],task);
    assert.deepEqual(select(b),prepare(b).parts,task);
  }
});

test("单个时点、事件、办理和口径冲突不能凭周期措辞变成趋势",()=>{
  for(const more of [
    {count:1},{fields:{...fields,time:"所选日期"}},{fields:{...fields,time:"创建时间"}},
    {fields:{...fields,metric:"日期"}},{fields:{time:"日期",forecast:"预测值"}},
    {sameDimension:false},{sameUnit:false},{mixedCurrency:true},{metricType:"text"},{fieldMeta:{metric:{type:"text"}}},
    {fieldMeta:{time:{grain:"hour"}}},{fields:{...fields,baseline:"上期"},fieldMeta:{metric:{unit:"件"},baseline:{unit:"kg"}}},
    {task:"逐日核对，无需趋势"},{fields:{...fields,event:"操作",record:"编号"},task:"按天回查办理记录"},
    {fields:{...fields,stage:"状态",record:"编号"},actions:[{key:"done",readOnly:false}]},
    {task:"按天筛选记录列表",fields:{...fields,record:"编号"}}
  ]){
    const b=brief("按天比较",{grain:"day",count:14,...more}),[kind,ids,marks]=summary(b);
    assert.notEqual(kind,"trend",JSON.stringify(more));
    assert.ok(!ids.includes("ui-trend")&&!marks.includes("waveon"));
    assert.ok(!select(b).some(p=>p.id==="ui-trend"));
  }
  const denied=brief("核对",{grain:"day",actions:[{key:"done",readOnly:false,authorized:false}]});
  assert.equal(summary(denied)[0],"trend");
  const incompatible=brief("核对",{grain:"day",sameDimension:false,relation:"trend",needs:["trend"]});
  assert.deepEqual(select(incompatible).map(p=>p.custom),[true]);
});

test("用量、进度和前后差异按独立字段与单位核对，拒绝无效分母",()=>{
  for(const [pair,id] of [[{used:"已用",capacity:"上限"},"dc-capacity"],[{completed:"完成",total:"总量"},"ui-progress"]]){
    const [a,z]=Object.keys(pair);
    const read=extra=>summary(brief("核对",{fields:pair,...extra}));
    assert.deepEqual(read({}).slice(0,3),["capacity",[id],["commerce"]]);
    for(const extra of [{sameScope:false},{denominator:0},{numeratorUnit:"件",denominatorUnit:"吨"},
      {fieldMeta:{[a]:{unit:"件"},[z]:{unit:"人"}}},{fields:{[a]:"值",[z]:"值"}}]){
      const [kind,ids,marks]=read(extra);
      assert.notEqual(kind,"capacity");
      assert.ok(!ids.includes(id)&&!marks.includes("commerce"));
    }
  }
  const pair={before:"原值",after:"新值"};
  assert.equal(prepare(brief("核对",{fields:pair})).main.region.kind,"change");
  assert.notEqual(prepare(brief("对照前后差异",{fields:pair,sameDimension:false})).main.region.kind,"change");
});

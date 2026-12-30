"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const path=require("node:path"),{spawnSync}=require("node:child_process");
const root=path.resolve(process.env.TEST_COMPOSER_DIR||path.join(__dirname,"../saas-ui-composer"));
const cli=path.join(root,"scripts/page-evidence.js");
const assess=require(cli),{route}=require(path.join(root,"scripts/regional-match.js"));

function run(file,args,data){
  return spawnSync(process.execPath,[file,...args],{encoding:"utf8",input:JSON.stringify(data),
    env:{...process.env,SAAS_UI_COMPOSER_OFFLINE:"1"}});
}
const frame={width:390,height:844},bounds={frame,top:24,bottom:66,left:16,right:374};
function outcome(){
  return {source:"screen.json",revision:"r7",status:"verified",passed:true,issues:[],missing:[],
    viewport:{width:390,height:844},samples:[{frame,key:"line",kind:"count",matches:12,expected:12,rendered:12,status:"verified"}]};
}
function record(version="1.10.11",authored=true){
  const object="42",action="confirm",revision="r7";
  const proof=source=>({revision,status:"verified",source});
  const steps=["selection","confirmation","submit","receipt","change","refresh","failure"]
    .map(phase=>({...proof("walk.json#"+phase),phase,object,action}));
  steps[0].state="open";steps[3].visible=true;steps[4].state=steps[5].state="confirmed";
  Object.assign(steps[6],{before:"same",after:"same",recovered:true});
  if(authored){
    for(const row of steps.slice(1,4))row.origin={instance:4,generation:2};
    Object.assign(steps[2].origin,{action,ids:[42]});
  }
  const checks=Object.fromEntries("running foundation interaction responsive frozen regression independent package"
    .split(" ").map(k=>[k,proof(k+".log")]));
  const findings=authored?{first:"待确认",support:"数量",next:"选单"}:"确认后可回查";
  if(authored)checks.outcomes=outcome();
  return {version,revision,object,action,blockers:[],checks,steps,...(authored?{requiredOutcomes:["line"]}:{}),visual:{...proof("screen.png"),reviewer:"A",findings}};
}
test("版本不合法不走旧模板，未传版本的设计仍沿用项目默认值",()=>{
  const bad=["1.10.13","v1.10.13","1.11.0","2.0.0","v1.10.011","1.010.11","1.10.10 ",
    "1.10.10\n","v1.10.11-beta","unknown","",false,0,["1.10.10"],{}];
  for(const version of bad){
    assert.throws(()=>route({version}),/版本/,JSON.stringify(version));
    for(const authored of [true,false]){
      const result=assess(record(version,authored));
      assert.ok(!Object.values(result.levels).includes("verified"),JSON.stringify(version));
    }
  }
  for(const version of ["1.9.9","1.10.0","1.10.9"]){
    assert.ok(route({version}).design);
    assert.equal(assess(record(version,false)).levels.release,"failed");
  }
  assert.equal(route({goal:"核对",pages:{}}).authored,true);
  for(const version of [undefined,null]){
    const data=record();data.version=version;
    assert.equal(assess(data).levels.basic,"unverified");
  }
});
test("验收 CLI 和模块返回一致，坏版本、缺版本与只读基础检查分层处理",()=>{
  const read=record();delete read.steps;delete read.object;delete read.action;delete read.visual;
  const missing=record("1.10.10",false);delete missing.version;
  const mixed=record("v1.10.11");mixed.steps[2].version="1.10.11";
  const rows=[[record("1.10.13",false),"release","failed"],[record("1.10.12",false),"release","unverified"],[missing,"basic","unverified"],
    [read,"basic","verified"],[read,"template","unverified"],[mixed,"release","verified"],
    [record("v1.10.10",false),"release","verified"]];
  for(const [data,level,expected] of rows){
    const runCLI=run(cli,["-",level],data);
    assert.equal(runCLI.status,expected==="verified"?0:1,runCLI.stderr||String(data.version));
    const result=JSON.parse(runCLI.stdout);
    assert.deepEqual(result,JSON.parse(JSON.stringify(assess(data))));
    assert.equal(result.levels[level],expected);
  }
});
test("校验实际发起实例和提交目标，缺失待验，矛盾失败，不泄露记录",()=>{
  const confirm=record();
  assert.equal(assess(confirm).levels.release,"verified");
  for(const phase of [1,2,3]){
    for(const key of ["object","action","revision","source","origin"]){
      const data=record();delete data.steps[phase][key];
      assert.equal(assess(data).levels.release,"unverified",phase+" "+key);
    }
    for(const key of ["instance","generation"]){
      const data=record();delete data.steps[phase].origin[key];
      assert.equal(assess(data).levels.release,"unverified");
    }
    for(const mismatch of [{revision:"other"},{version:"v1.10.10"},{instance:2},{generation:1},
      {ids:["other"]},{ids:["42","other"]},{action:"cancel"},{object:"other"}]){
      const data=record();Object.assign(data.steps[phase].origin,mismatch);
      const result=assess(data);
      assert.equal(result.levels.release,"failed",phase+" "+JSON.stringify(mismatch));
      assert.ok(!JSON.stringify(result).includes("other"));
    }
  }
  for(const key of ["action","ids"]){
    const data=record();delete data.steps[2].origin[key];
    assert.equal(assess(data).levels.template,"unverified",key);
  }
  for(const step of confirm.steps.slice(1,4))step.origin.ids=[42,57];
  assert.equal(assess(confirm).levels.release,"verified");
  confirm.steps[3].origin.ids=[42,82];
  assert.equal(assess(confirm).levels.release,"failed");
});
test("实测结果必须能回查，失败和缺样本不能被汇总状态覆盖",()=>{
  const data=record();data.requiredOutcomes=["line"];
  const check=(expected,proof)=>{
    data.checks.outcomes=proof;
    const result=assess(data);
    assert.equal(result.checks.outcomes,expected);
    assert.equal(result.levels.template,expected);assert.equal(result.levels.release,expected);
    assert.equal(result.levels.basic,"verified");
  };
  check("unverified");check("unverified",[]);check("verified",outcome());
  for(const required of [undefined,null,[],["line","line"],["other"],[""]]){
    data.requiredOutcomes=required;
    check("unverified",outcome());
  }
  data.requiredOutcomes=["line"];
  for(const change of [{status:"failed"},{revision:"r6"},{issues:[{key:"line",code:"hidden"}]},
    {samples:[{...outcome().samples[0],status:"failed"}]}])
    check("failed",{...outcome(),...change});
  for(const change of [{status:"unverified"},{samples:[]},{samples:[{key:"line",status:"verified"}]},
    {missing:[{key:"line",code:"absent"}]},{source:""},{revision:undefined},{viewport:null}])
    check("unverified",{...outcome(),...change});
  data.requiredOutcomes.push("empty");
  check("unverified",outcome());
  const empty=outcome();
  Object.assign(empty.samples[0],{key:"empty",matches:0,rendered:0,expected:0,empty:true,emptySample:{key:"empty",kind:"empty",...bounds,matched:true,complete:true,matches:1,rendered:1}});
  check("unverified",[outcome(),empty]);
  empty.samples[0].region="empty-zone";
  empty.samples[0].emptySample.bindings=[{node:"d/2",root:"d/1",result:{state:"empty",basis:"region",measurement:"content",owner:"d/2",collection:"d/1",states:["empty"],rows:0,items:0},region:"empty-zone",object:data.object,action:data.action}];
  check("verified",[outcome(),empty]);
  data.requiredOutcomes=["line"];
  check("verified",[outcome(),empty]);
  delete data.requiredOutcomes;
  check("failed",[outcome(),{...empty,status:"failed"}]);
});

test("采集断言需与样本一致，全部状态自报通过仍要核验",()=>{
  const data=record(),report=data.checks.outcomes;
  const single={...bounds,key:"line",matches:1,rendered:1,complete:true,status:"verified"};
  const text={...single,kind:"text",matched:true};
  const action={...single,kind:"action",control:true,expected:true,enabled:true};
  const count=report.samples[0];
  const check=(status,...samples)=>{
    report.samples=samples;
    const result=assess(data);
    assert.equal(result.levels.template,status,JSON.stringify(samples));
    assert.equal(result.levels.release,status);
  };
  for(const good of [text,action,count])check("verified",good);
  for(const weak of [{...text,matched:undefined},{...text,complete:undefined},{...action,control:undefined},
    {...action,enabled:undefined},{...count,expected:undefined},{...count,status:undefined}])
    check("unverified",weak);
  check("unverified",text,text);
  for(const mismatch of [{...text,matched:false},{...text,complete:false},{...action,control:false},
    {...action,enabled:false},{...count,expected:24},{...count,rendered:0,expected:0,empty:false}])
    check("failed",mismatch);
  check("failed",{...count,status:"unverified"},{...text,key:"other",matched:false});
  const cliResult=run(cli,["-","template"],data);
  assert.equal(cliResult.status,1);
  assert.equal(JSON.parse(cliResult.stdout).checks.outcomes,"failed");
});

test("同一帧的可见区域与采集值是联合约束，不能用汇总结论覆盖",()=>{
  const input=record(),base=input.checks.outcomes;
  const frame={width:390,height:844},box={left:18,right:370,top:757,bottom:799};
  const action={key:"line",kind:"action",matches:1,rendered:1,control:true,complete:true,enabled:false,expected:false,status:"verified",frame,...box};
  const good={...base,samples:[action]};
  function verify(status,sample,viewport=frame){
    input.checks.outcomes={...good,samples:[sample],viewport};
    const result=assess(input);
    assert.equal(result.levels.template,status);assert.equal(result.levels.release,status);
    const cmd=run(cli,["-","release"],input);
    assert.equal(cmd.status,status==="verified"?0:1,cmd.stderr);
    assert.equal(JSON.parse(cmd.stdout).checks.outcomes,status);
  }
  const text={...action,kind:"text",matched:true};
  const empty={...base.samples[0],frame,rendered:0,expected:0,matches:0,empty:true,region:"results",emptySample:{...text,kind:"empty",bindings:[{node:"d/2",root:"d/1",result:{state:"empty",basis:"region",measurement:"content",owner:"d/2",collection:"d/1",states:["empty"],rows:0,items:0},region:"results",object:input.object,action:input.action}]}};
  for(const original of [action,text,empty]){
    verify("verified",original);
    for(const mismatch of [{width:390,height:780},{width:400,height:850}])verify("failed",original,mismatch);
    const change=rect=>original===empty?{...empty,emptySample:{...empty.emptySample,...rect}}:{...original,...rect};
    for(const rect of [{bottom:856},{left:-1},{right:392},{top:-2},{top:800},{bottom:757}]) verify("failed",change(rect));
    verify("verified",change({bottom:844.25}));
    for(const rect of [{bottom:undefined},{top:null},{frame:undefined}])verify("unverified",change(rect));
  }
  input.checks.outcomes=[good,{...good,source:"second.json"}];assert.equal(assess(input).checks.outcomes,"verified");
  input.checks.outcomes=[good,{...good,samples:[text]}];assert.equal(assess(input).checks.outcomes,"failed");
  input.checks.outcomes=[{...good,samples:[{...action,bottom:856}]},good];assert.equal(assess(input).checks.outcomes,"failed");
});
test("拒绝样本与验收对象的自报矛盾",()=>{
  for(const change of [{object:"other"},{version:"1.10.10"},{revision:"r6"},{action:"delete"}]){
    const d=record();Object.assign(d.checks.outcomes.samples[0],change);
    assert.equal(assess(d).levels.release,"failed");
  }
});

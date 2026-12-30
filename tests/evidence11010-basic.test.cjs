"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const path=require("node:path");
const {spawnSync}=require("node:child_process");
const scripts=path.resolve(process.env.TEST_COMPOSER_DIR||path.join(__dirname,"../saas-ui-composer"),"scripts");
const cli=path.join(scripts,"page-evidence.js"),assess=require(cli);
const version="1.10.10",revision="fixture-7";
function journey(){
  const proof=source=>({revision,source,status:"verified"});
  const record={object:"id-01",action:"approve"};
  const steps=["selection","confirmation","submit","receipt","change","refresh","failure"]
    .map(phase=>({...record,phase,...proof("journey.json#"+phase)}));
  steps[0].state="pending";steps[3].visible=true;
  steps[4].state=steps[5].state="approved";
  Object.assign(steps[6],{before:"unchanged",after:"unchanged",recovered:true});
  const checks=Object.fromEntries(["running","foundation","interaction","responsive","frozen","regression","independent","package"]
    .map(k=>[k,proof(k+".log")]));
  return {version,revision,...record,steps,checks,blockers:[],visual:{...proof("shots.png"),reviewer:"reviewer-a",findings:"确认栏完整，返回入口可辨认"}};
}
test("11010 三层验收各自需要可回看的证据，缺项不升级",()=>{
  const all=journey();
  assert.deepEqual(assess({blockers:[]}).levels,{basic:"unverified",template:"unverified",release:"unverified"});
  assert.deepEqual(assess(all).levels,{basic:"verified",template:"verified",release:"verified"});
  for(const key of Object.keys(all.checks)){
    const input=journey();delete input.checks[key];
    const result=assess(input);
    assert.deepEqual(result.unverified,[key]);
    assert.equal(result.levels.basic,["running","foundation"].includes(key)?"unverified":"verified");
    assert.equal(result.levels.template,["frozen","regression","independent","package"].includes(key)?"verified":"unverified");
    assert.equal(result.levels.release,"unverified");
  }
  for(const key of ["source","reviewer","findings","revision","status"]){
    const input=journey();delete input.visual[key];
    assert.equal(assess(input).levels.template,"unverified");
  }
  const bad=journey();bad.checks.package.revision="old";
  assert.deepEqual(assess(bad).levels,{basic:"verified",template:"verified",release:"failed"});
  bad.blockers.push({code:"overlay-geometry"});
  assert.equal(assess(bad).levels.basic,"failed");
  const r=spawnSync(process.execPath,[cli,"-","release"],{input:JSON.stringify(bad)});
  assert.equal(r.status,1);assert.deepEqual(JSON.parse(r.stdout),assess(bad));
});
test("11010 同对象同动作同版，错序、假回执、写入丢失、失败副作用均能阻断",()=>{
  for(const phase of journey().steps.map(s=>s.phase)){
    const input=journey();
    input.steps=input.steps.filter(s=>s.phase!==phase);
    assert.ok(assess(input).unverified.includes(phase));
  }
  for(const mutate of [
    s=>s[1].object="other",s=>s[2].action="cancel",s=>s[3].version="1.10.9",
    s=>s[0].revision="old",s=>s[3].visible=false,s=>s[4].state="pending",s=>s[5].state="pending",
    s=>s[6].after="changed",s=>s[6].recovered=false,s=>s[1].status="failed",
    s=>s.reverse(),s=>s.push(s[0])
  ]){
    const input=journey();mutate(input.steps);
    const r=assess(input);assert.equal(r.levels.template,"failed",String(mutate));
    assert.ok(!JSON.stringify(r).includes(input.object));
  }
});

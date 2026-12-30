"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),path=require("node:path");
const scripts=path.resolve(process.env.TEST_COMPOSER_DIR||path.join(__dirname,"../saas-ui-composer"),"scripts");
const {verifyOutcomes}=require(path.join(scripts,"verify-outcomes.cjs")), assess=require(path.join(scripts,"page-evidence.js"));
const version=require(path.join(scripts,"regional-match.js")).currentVersion;
const scope={version,revision:"build",object:"r1",action:"check"};
const verdict=(reports,keys=["a","b"])=>assess({...scope,checks:{outcomes:reports},requiredOutcomes:keys}).checks.outcomes;
const engine=process.env.CHROMIUM_PATH;
test("空态回放缺少真实归属时不判通过，历史版不补造新证据",()=>{
  const frame={width:480,height:600};
  const samples=["a","b"].map(key=>({key,kind:"count",matches:0,expected:0,rendered:0,empty:true,frame,status:"verified",
    emptySample:{key,kind:"empty",frame,complete:true,matched:true,left:15,right:215,top:25,bottom:46,matches:1,rendered:1}}));
  const proof={revision:scope.revision,source:"view",passed:true,status:"verified",issues:[],missing:[],viewport:frame,samples};
  assert.equal(verdict(proof),"unverified");
  assert.equal(verdict({...proof,samples:samples.slice(0,1)},["a"]),"unverified");
  assert.equal(assess({...scope,version:"1.10.10",checks:{outcomes:proof},requiredOutcomes:["a","b"]}).checks.outcomes,"verified");
});
test("同文案不同区域、同一空态复用、错对象及跨帧证据", {skip:!engine},async t=>{
  const b=await require("playwright").chromium.launch({executablePath:engine,args:["--disable-gpu"]});
  t.after(()=>b.close());const p=await b.newPage();
  await p.setContent('<main data-o-object="r1" data-o-action="check">'+["one","two"].map(id=>
   '<section data-o-region="'+id+'"><p id="'+id+'" data-o-outcome="empty">无记录</p></section>').join("")+'</main>');
  const a={key:"a",region:"one",locator:".row",count:0,empty:"#one"},z={...a,key:"b",region:"two",empty:"#two"};
  const take=checks=>verifyOutcomes(p,{...scope,checks,source:"screen"});
  const good=await take([a,z]);assert.equal(good.status,"verified");assert.equal(verdict(good),"verified");
  assert.equal(verdict([good,await take([a,z])]),"verified");
  for(const patch of [{empty:"#one"},{region:"one",empty:"#one"}]){
    const wrong=await take([a,{...z,...patch}]);
    assert.equal(wrong.status,"failed");assert.equal(verdict(wrong),"failed");
  }
  const reuse=await take([{...z,region:"one",empty:"#one"}]);
  assert.equal(verdict([await take([a]),reuse]),"failed");
  const renamed=structuredClone(good);
  renamed.samples[1].emptySample={...renamed.samples[0].emptySample,key:"b"};
  assert.equal(verdict(renamed),"failed");
  for(const attr of ["data-o-object","data-o-action"]){
    await p.locator("#two").evaluate((el,k)=>el.setAttribute(k,"other"),attr);
    const wrong=await take([a,z]);assert.equal(wrong.status,"failed");assert.equal(verdict(wrong),"failed");
    await p.locator("#two").evaluate((el,k)=>el.removeAttribute(k),attr);
  }
  await p.locator("main").evaluate(el=>el.removeAttribute("data-o-object"));
  assert.equal(verdict(await take([a,z])),"unverified");
});

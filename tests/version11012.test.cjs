"use strict";
// Self-contained checks for both a checkout and an unpacked Skill.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), os = require("node:os");
const vm = require("node:vm"), {spawnSync} = require("node:child_process");
const root = path.resolve(process.env.TEST_COMPOSER_DIR || path.join(__dirname,"../saas-ui-composer"));
const read = name => fs.readFileSync(path.join(root,name),"utf8");
const api = name => require(path.join(root,"scripts",name));
const {route,currentVersion} = api("regional-match"), {design} = api("design"), {guide} = api("product");
const assess = api("page-evidence");
const previous = "1.10.11", current = "1.10.12", future = "1.10.13";
const brief = {
  goal:"核对队列并分派", access:"local", projectMode:"isolated", preferences:{mode:"dark"},
  pages:{
    items:{name:"队列",scopes:{
      队列:{id:"queue",primary:true,task:"检索并核对记录列表",fields:{record:"编号",query:"名称",owner:"归属"},count:50,pageSize:10},
      分派:{id:"assign",state:"open",placement:"action",follows:"队列",task:"录入分派信息",
        fields:{bay:"办事处",arrival:"到期日期"},fieldMeta:{bay:{type:"select"},arrival:{type:"date"}}}
    }},
    daily:{name:"统计",scopes:{
      数值:{id:"daily",task:"逐日走势",fields:{metric:"数量",time:"日期"},count:12,nonNegative:true,grain:"day",decisive:"metric"}
    }}
  }
};

test("Default and explicit versions keep the intended reading, scope and guide", () => {
  assert.equal(read("VERSION").trim(),"v"+current);
  assert.ok(read("SKILL.md").includes("v"+current));
  assert.equal(currentVersion,current);
  assert.ok(read("SKILL.md").includes("verify-page.cjs"));
  const review = read("references/page-review.md");
  for (const stage of ["first","retest"]) assert.ok(review.includes("walk.cjs "+stage));
  assert.ok(review.includes('version: "' + current + '"'));
  assert.equal(typeof api("verify-page.cjs").verifyPage,"function");
  assert.deepEqual(design(brief),design({...brief,version:current}));
  assert.equal(route({version:"1.10.10"}).authored,undefined);
  assert.equal(design({...brief,version:"1.10.10"}).plan.page.intent.reading,undefined);
  for (const version of [previous,current]) {
    const typed = {...brief,version}, prefixed = {...brief,version:"v"+version};
    assert.equal(route(typed).authored,true);
    assert.deepEqual(guide(typed),guide(prefixed));
    assert.equal(guide(typed).routes[1].required[0].required,"metric");
    assert.equal(guide(typed).product.navigation,undefined);
    assert.ok(guide(typed,{suggest:true}).product.navigation);
    const result = design(typed), {page,product,parts} = result.plan;
    assert.deepEqual(result,design(prefixed));
    assert.deepEqual([page,...page.routes].map(p=>p.intent.productVersion),[version,version,version]);
    assert.deepEqual(page.routes[1].intent.reading.required,{key:"daily",value:"metric"});
    assert.equal(product.trace.preference.strength,"ignored");
    for (const id of ["ui-table","ui-field","ui-select","ui-trend"]) assert.ok(parts.some(p=>p.id===id),id);
  }
});

test("Standalone HTML runs the same planner and rejects the same malformed and future versions", () => {
  // Load the bundled compiler in its browser branch without the demo host or a network.
  const html = read("assets/orbit.html"), context = vm.createContext({});
  const modules = /<script>\n\/\/ (demo\/component-bundle\.js|saas-ui-composer\/scripts\/[\w-]+\.js)\n([\s\S]*?)\n<\/script>/g;
  for (const [,filename,code] of html.matchAll(modules)) vm.runInContext(code,context,{filename});
  assert.equal(context.OrbitRegional.currentVersion,current);
  for (const version of [undefined,previous,"v"+current]) {
    const input = {...brief,version};
    const json = x => JSON.parse(JSON.stringify(x));
    assert.deepEqual(json(context.OrbitDesign.design(input)),json(design(input)));
    assert.deepEqual(json(context.OrbitProduct.guide(input)),json(guide(input)));
  }
  for (const version of [future,"v"+future,"1.11.0","2.0.0","1.10.012","v1.10.12-beta","1.10.12\n",["1.10.12"],false,null]) {
    const bad = {...brief,version};
    for (const run of [route,design,guide,context.OrbitDesign.design,context.OrbitProduct.guide]) {
      assert.throws(()=>run(bad),/版本/);
    }
    // Missing evidence (including null) stays unverified; a future version fails.
    const expected = version===null ? "unverified" : "failed";
    assert.deepEqual(assess({version}).levels,{basic:expected,template:expected,release:expected},JSON.stringify(version));
  }
});

test("CLI exports the intended revision, field bindings and runtime checks", t => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(),"composer-release-"));
  t.after(()=>fs.rmSync(temp,{recursive:true,force:true}));
  const run = (version,...args) => spawnSync(process.execPath,[path.join(root,"scripts/design.js"),"-",...args],{
    cwd:temp,env:{...process.env,SAAS_UI_COMPOSER_OFFLINE:"1"},encoding:"utf8",input:JSON.stringify({...brief,version})
  });
  for (const version of [undefined,"v"+current,previous,"v"+previous,"1.10.10"]) {
    const out = path.join(temp,version||"default");
    const result = run(version,"--out",out);
    assert.equal(result.status,0,result.stderr);
    const plan = JSON.parse(result.stdout), artifact = name => fs.readFileSync(path.join(out,name),"utf8");
    assert.equal(plan.export.version,version||current);
    assert.deepEqual(JSON.parse(artifact("decision.json")).export,plan.export);
    assert.equal(plan.page.intent.productVersion,(version||current).replace(/^v/,""));
    assert.ok(artifact("controls.js").includes(read("scripts/form-kit.js")));
    const body = artifact("page.js");
    // Load the runtime before DOMContentLoaded. Only the public bindings are tested here.
    const ctx = vm.createContext({
      document:{readyState:"loading",head:{append(){}},createElement:()=>({dataset:{}}),documentElement:{},
        addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[]},
      CSS:{supports:()=>false},MutationObserver:class {observe(){}},
      getComputedStyle:()=>({getPropertyValue:()=>"",fontFamily:"sans-serif",fontSize:"16px"})
    });
    vm.runInContext(body,ctx);
    assert.equal(ctx.OrbitPagePlan.intent.productVersion,plan.page.intent.productVersion);
    assert.equal(typeof ctx.OrbitPrimaryNode,"function");
    assert.equal(typeof ctx.OrbitPage.open,"function");
    const check = ctx.OrbitCheck.toString();
    if (version==="1.10.10") assert.ok(!check.includes("result.journey="));
    else assert.match(check,/result\.journey=\{status:'unverified',runner:'scripts\/verify-page\.cjs',stages:\['first','retest'\]\}/);
    const host = {dataset:{},closest:()=>null};
    assert.equal(ctx.OrbitMount.props("ui-select",host,{}).enhanced,true);
    assert.equal(ctx.OrbitMount.props("list-pagination",host,{sizes:[10]}).fixedSize,true);
    for (const hook of ["OrbitVisual.check()","OrbitInteraction.check(","OrbitReuse197.owner(","OrbitIntent198(","result.blockers="]) {
      assert.ok(body.includes(hook),hook);
    }
  }
  for (const args of [["--guide"],["--suggest"],["--out","unsupported"]]) {
    const rejected = run("v"+future,...args);
    assert.equal(rejected.status,1);
    assert.match(rejected.stderr,/版本/);
    assert.ok(!fs.existsSync(path.join(temp,"unsupported")));
  }
});

test("Evidence has no implicit revision and cannot mix patch versions", () => {
  const proof = {status:"verified",source:"fixture",revision:"r1"};
  const checks = {running:proof,foundation:proof};
  const input = {revision:"r1",blockers:[],object:"A",action:"assign",checks};
  assert.equal(assess(input).levels.basic,"unverified");
  assert.equal(assess({...input,version:"1.10.10"}).checks.origin,undefined);
  for (const version of [previous,current]) {
    const withVersion = {...input,version:"v"+version};
    const clean = assess({...withVersion,checks:{...checks,running:{...proof,version}}});
    assert.equal(clean.levels.basic,"verified");
    assert.equal(clean.checks.origin,"unverified");
    assert.equal(clean.checks.outcomes,"unverified");
    assert.equal(clean.levels.release,"unverified");
    const other = version===current ? previous : current;
    const mixed = assess({...withVersion,checks:{...checks,running:{...proof,version:other}}});
    assert.equal(mixed.levels.basic,"failed");
    const origin = {version,instance:"form",generation:1,action:"assign",ids:["A"]};
    const steps = ["confirmation","submit","receipt"].map(phase=>({...proof,phase,action:"assign",object:"A",origin:{...origin}}));
    assert.equal(assess({...withVersion,steps}).checks.origin,"verified");
    steps[1].origin.version = other;
    assert.equal(assess({...withVersion,steps}).checks.origin,"failed");
  }
});

test("Nested observations normalize only the v prefix and keep patch identity", () => {
  const frame = {width:390,height:844};
  // Frozen assertion for zero rows in #queue .row, with #queue .empty as its fallback.
  const target = {key:"awaiting",kind:"count",region:"queue",expected:0,phase:"receipt",
    assertion:"9529efcb73c6f17a7452774a63e2b833bfae5371807460c20c43746121519e46"};
  for (const version of [previous,current]) {
    const emptySample = {
      key:target.key,kind:"empty",frame,version:"v"+version,matches:1,rendered:1,
      complete:true,matched:true,left:8,right:382,top:52,bottom:86,
      bindings:[{node:"sample/2",root:"sample/1",result:{state:"empty",basis:"region",measurement:"content",owner:"sample/2",collection:"sample/1",states:["empty"],rows:0,items:0},region:target.region,object:"A",action:"assign"}]
    };
    const sample = {...target,version,frame,matches:0,rendered:0,status:"verified",empty:true,emptySample};
    const step = {phase:target.phase,object:"A",action:"assign",source:"receipt.png",revision:"r1",status:"verified"};
    const outcomes = {...step,version,passed:true,
      viewport:frame,samples:[sample],issues:[],missing:[]};
    const review = () => assess({version:"v"+version,revision:"r1",object:"A",action:"assign",
      steps:[step],checks:{outcomes},targets:[target],requiredOutcomes:[target.key]}).checks.outcomes;
    assert.equal(review(),"verified");
    for (const invalid of [version===current ? previous : current,future,"vv"+version,"1.10.012"]) {
      emptySample.version = invalid;
      assert.equal(review(),"failed",invalid);
    }
    emptySample.version = version;
    assert.equal(review(),"verified");
  }
});

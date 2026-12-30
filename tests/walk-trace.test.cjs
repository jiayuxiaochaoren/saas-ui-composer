"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const scripts=path.resolve(process.env.TEST_COMPOSER_DIR||path.join(__dirname,"../saas-ui-composer"),"scripts");
const {verifyPage}=require(path.join(scripts,"verify-page.cjs")),assess=require(path.join(scripts,"page-evidence.js"));
const version=require(path.join(scripts,"regional-match.js")).currentVersion;

test("旧格式的提交和恢复沿用原证据，新入口不能用交互汇总代替实点",()=>{
  const proof={revision:"r",source:"log",status:"verified"},scope={object:"A",action:"save"};
  const origin={instance:1,generation:1,ids:["A"],action:"save"};
  const steps=[{phase:"confirmation",origin},{phase:"submit",origin},{phase:"failure",before:"a",after:"a",recovered:true}]
    .map(step=>({...step,...proof,...scope}));
  const data={...scope,version,revision:"r",steps,checks:{interaction:proof}};
  for(const phase of ["submit","failure"]){
    assert.equal(assess(data).checks[phase],"verified");
    assert.equal(assess({...data,targets:[]}).checks[phase],"unverified");
  }
});

test("首次和同进程复测按实际加载的业务依赖与各步实点留证",{skip:!process.env.CHROMIUM_PATH},async t=>{
  const dir=fs.mkdtempSync(path.join(require("node:os").tmpdir(),"walk-trace-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const write=(name,body)=>{
    const f=path.join(dir,name);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,body);return f;
  };
  const file=write("app/index.html",'<main data-o-region="box" data-o-object="A" data-o-action="save">'+
    '<button>保存</button><output></output></main><script src="view.js"></script>');
  write("app/view.js",`window.OrbitPagePlan={intent:{productVersion:"${version}"}};
    window.OrbitCheck=()=>({blockers:[]});
    const out=document.querySelector("output");out.textContent=localStorage.state||"待保存";
    window.owner={instance:"save",generation:1};
    document.querySelector("button").onclick=()=>{
      if(localStorage.state){out.textContent="重复保存";return}
      const {oObject,oAction}=document.querySelector("main").dataset;
      window.sent={...owner,action:oAction,ids:[oObject]};out.textContent=localStorage.state="已保存";
    };`);
  const walk=write("checks/walk.cjs",'module.exports=require("./lib/operation.cjs")');
  write("checks/node_modules/tool/index.js","module.exports=true");
  write("checks/unused.cjs","throw Error()");
  write("checks/lib/messages.json",'["待保存","待保存","已保存","已保存","已保存","已保存","重复保存"]');
  write("checks/lib/tag.cjs",'module.exports="first"');
  const operation=write("checks/lib/operation.cjs",`require("tool");
    module.exports={object:"A",action:"save",steps:
      ["selection","confirmation","submit","receipt","change","refresh","failure"].map((phase,i)=>({
        phase,checks:[{key:phase,region:"box",locator:"output",text:require("./messages.json")[i]}],
        async run(p){
          const tag=require("./tag.cjs"),before=await p.evaluate(()=>localStorage.state);
          if(phase==="submit"||phase==="failure")await p.click("button");
          return p.evaluate(({tag,before})=>{
            const {oObject:object,oAction:action}=document.querySelector("main").dataset;
            const state=localStorage.state||"待保存";
            return {tag,object,action,origin:window.sent||owner,state,visible:document.querySelector("output").checkVisibility(),
              before,after:state,recovered:!document.querySelector("button").disabled};
          },{tag,before})
        }
      }))}`);
  const run=(stage,visual)=>verifyPage({file,walk,stage,visual,output:path.join(dir,"proof")});
  const read=(r,f)=>JSON.parse(fs.readFileSync(path.join(path.dirname(r.path),f)));
  const first=await run("first");
  const visual=write("visual.json",JSON.stringify({revision:first.revision,source:path.join(path.dirname(first.path),"00-opening.png"),
    status:"verified",reviewer:"fixture",findings:{first:"待保存",support:"记录",next:"保存"}}));
  const next=await run("retest",visual),data=read(next,"evidence.json");
  assert.equal(next.status,"verified",JSON.stringify(next));assert.equal(next.revision,first.revision);
  for(const phase of ["submit","failure"])await t.test(phase+" 必须有本步事件",()=>{
    for(const events of [undefined,[],"click",["other"],["click",false]]){
      const copy=structuredClone(data);copy.steps.find(s=>s.phase===phase).events=events;
      assert.notEqual(assess(copy).levels.template,"verified",JSON.stringify(events));
    }
  });
  write("checks/lib/tag.cjs",'module.exports="changed"');
  const changed=await run("retest",visual);
  await t.test("同进程重新执行依赖，旧实图失效，目标未变",()=>{
    assert.equal(read(changed,"evidence.json").steps[0].tag,"changed");
    assert.notEqual(changed.revision,first.revision);assert.equal(changed.contract,first.contract);
    assert.ok(changed.errors.some(e=>e.code==="visual-source"));assert.notEqual(changed.status,"verified");
  });
  await t.test("清单包含真实依赖，逐轮副本保留修改前的内容",()=>{
    for(const r of [first,next,changed]){
      const {manifest}=read(r,"frames.json");
      assert.deepEqual(manifest.map(([f])=>f).sort(),["../checks/lib/messages.json","../checks/lib/operation.cjs",
        "../checks/lib/tag.cjs","../checks/walk.cjs","index.html","view.js"].map(f=>path.normalize(f)).sort());
      for(const [name,digest] of manifest){
        const bytes=fs.readFileSync(path.join(path.dirname(r.path),"sources",digest));
        assert.equal(require("node:crypto").createHash("sha256").update(bytes).digest("hex"),digest);
        if(name.endsWith("tag.cjs"))assert.equal(bytes.toString(),r===changed?'module.exports="changed"':'module.exports="first"');
      }
    }
  });
  await t.test("另一入口重载同一业务脚本，页面可引用上级资源，根外文件只留摘要",async()=>{
    const other=write("checks/other.cjs",fs.readFileSync(walk));
    write("checks/lib/operation.cjs",fs.readFileSync(operation,"utf8").replace("tag,object","tag:tag+'-shared',object"));
    write("checks/shared.js","/* walk root */");write("external.js","/* outside */");
    fs.appendFileSync(file,'<script src="../checks/shared.js"></script><script src="../external.js"></script>');
    const result=await verifyPage({file,walk:other,stage:"first",output:path.join(dir,"proof")});
    assert.deepEqual(result.errors,[]);
    assert.equal(read(result,"evidence.json").steps[0].tag,"changed-shared");
    const files=new Map(read(result,"frames.json").manifest);
    for(const [name,copy] of [["../checks/shared.js",true],["../external.js",false]]){
      const digest=files.get(path.normalize(name));
      assert.match(digest,/^[\da-f]{64}$/);
      assert.equal(fs.existsSync(path.join(path.dirname(result.path),"sources",digest)),copy);
    }
  });
});

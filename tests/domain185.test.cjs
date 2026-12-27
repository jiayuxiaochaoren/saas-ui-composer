"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),os=require("node:os");
const {addTo}=require("../saas-ui-composer/scripts/library");
const {inspectOriginals}=require("../saas-ui-composer/scripts/original-probe");

// Compare the original frame AND one named visual feature per renderer. This
// does not compare unrelated business text or assert pixel-level identity.
const features={
  "ops-routes":[".ops-road i","borderTopStyle"],
  "ops-capacity":[".ops-choices","display"],
  "ops-volume":[".ops-bars i","borderRadius"],
  "ops-deadlines":[".dsx-meter i","height"],
  "ops-exceptions":[".ops-ticket","borderRadius"],
  "res-capacity":[".rk-meter i","borderRadius"],
  "res-location":[".rk-zones","display"],
  "res-map":[".rk-room","backgroundColor"],
  "res-cards":[".rk-cards","display"],
  "res-timeline":[".rk-track","backgroundImage"],
  "prism-steps":[".pr-index","borderRadius"],
  "prism-factory":[".station .machine svg","position"],
  "prism-spectrum":[".pr-B","backgroundImage"],
  "prism-ring":[".orbit-stage .core-brand","display"],
  "weft-gantt":[".wf-track i","backgroundImage"],
  "weft-deps":[".wf-graph","backgroundImage"],
  "weft-flow":[".wf-flow svg","display"],
  "weft-load":[".wf-load button","backgroundImage"],
  "weft-swatches":[".wf-stitches i","height"],
  "weft-ridge":[".wf-ridge svg","position"],
};
const ids=Object.keys(features);
// Supply only the data this role can use. A queue must be independent
// of clinic resources, a load of vehicle details, and a plan of project IDs.
function forRole(id,c) {
  const fields=["id","label","action","disabled","authorized",...
    (id.startsWith("prism-")?["stage","state","ms","note"]:
    /capacity|load/.test(id)?["used","capacity"]:
    /routes|flow/.test(id)?["from","to"]:
    /ridge|volume/.test(id)?["value"]:
    /deadlines|location/.test(id)?["count","note"]:
    /gantt|timeline/.test(id)?["start","end"]:
    id==="weft-deps"?["deps"]:id==="weft-swatches"?["completed","total"]:
    id==="res-map"?["stage","note","group"]:["stage","note"])];
  const rows=c.rows.map(row=>Object.fromEntries(Object.entries(row).filter(([k])=>fields.includes(k))));
  return {...c,rows};
}
const nav={id:"open",label:"查看",readOnly:true};
const contexts=[
  {name:"馆藏巡展",unit:"件",labels:["入库","装箱","运输","布展"],states:["已入库","装箱中","待发车","延期"],sites:["一号馆","展厅","库房"]},
  {name:"产线巡检",unit:"台",labels:["点检","校准","复核","复位","交班"],states:["已点检","已校准","复核中","待复位","待交班"],sites:["东区","保养站","北区","西区"]}
];
function sample(index) {
  const ctx=contexts[index];
  const rows=ctx.labels.map((label,i)=>({
    id:i===0?0:ctx.name+"/"+i,label,stage:ctx.states[i],state:["done","running","waiting","failed"][i],
    ms:[1350,8480,0,3460][i],note:ctx.sites[i%3],value:[0,2,12,8][i],
    completed:[2,5,0,1][i],total:5,used:[1,4,10,0][i],capacity:10,count:[0,76,14,2][i],
    group:ctx.sites[i%3],from:ctx.sites[i%2],to:ctx.sites[2],
    deps:i?[i>1?ctx.name+"/"+(i-1):0]:[],start:"2026-07-0"+(1+i),end:"2026-07-0"+(2+i*2),
    action:nav,disabled:i===2
  }));
  // A longer path, a branch and a merge, another capacity, crossed routes
  // and a multi-month interval. No scheduling metadata from the original app.
  if(index===1)rows.forEach((r,i)=>Object.assign(r,{
    state:["done","done","review","waiting","waiting"][i],
    deps:[[],[0],[0],["产线巡检/1","产线巡检/2"],["产线巡检/3"]][i],
    ms:[8200,5400,1100,0,0][i],count:[52,2,20,11,0][i],value:[16,4,7,8,22][i],
    used:[8,14,0,5,7][i],capacity:16,total:30,completed:[30,26,14,0,0][i],
    from:ctx.sites[i%3],to:ctx.sites[i%2?0:3],
    start:"2026-09-0"+(1+i),end:"2026-10-0"+(1+i)
  }));
  return {label:ctx.name,unit:ctx.unit,rows:[...rows,{id:"secret",label:"隐藏数据",authorized:false}]};
}
test("新行业数据在进入原件前拒绝重复键、未知依赖、循环、非法日期、缺字段和越权动作",async()=>{
  const packs={};
  for(const family of ["operations","prism","weft","resources"])
    packs[family]=await import("../saas-ui-composer/components/original/"+family+".mjs");
  function render(id,c) {
    const family={ops:"operations",prism:"prism",weft:"weft",res:"resources"}[id.split("-")[0]];
    return packs[family].create({originalProps:{content:c,readOnly:true},esc:String,icon:()=>"",Scene:{icon:()=>""}}).renderItem(id);
  }
  for(const id of ids){
    const data=forRole(id,sample(0));
    assert(!render(id,data).includes("隐藏数据"),id);
    const plain=structuredClone(data);
    plain.rows.forEach(row=>delete row.action);
    assert.ok(!render(id,plain).includes("data-view-command"),id);
    const blocked=structuredClone(data);blocked.rows[0].action={id:"remove",authorized:true};
    assert.throws(()=>render(id,blocked),TypeError);
    data.rows[1].id="0";
    assert.throws(()=>render(id,data),TypeError);
    assert(!render(id,{rows:[]}).includes("data-view-command"));
  }
  for(const [id,bad] of [["weft-gantt",{start:"2026-02-30"}],["res-timeline",{end:"2025-01-01"}],
    ["weft-deps",{deps:["secret"]}],["weft-deps",{deps:["馆藏巡展/3"]}],["weft-load",{capacity:0}],
    ["ops-capacity",{used:15}],["ops-volume",{value:-1}],["ops-deadlines",{count:1.2}],
    ["weft-swatches",{total:1}],["prism-steps",{state:"fake"}],["prism-spectrum",{ms:undefined}]]){
    const c=sample(0); Object.assign(c.rows[0],bad);
    assert.throws(()=>render(id,c),TypeError,id);
  }
});
if(process.env.ORBIT_BROWSER)test("20 个原件跨馆藏与巡检场景，比较母版视觉特征、命中、权限与实际回传键",async t=>{
  const engine=process.env.ORBIT_BROWSER;
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"domain185-"));
  const output=process.env.DOMAIN_SHOTS && path.resolve(process.env.DOMAIN_SHOTS,engine);
  if(output)fs.mkdirSync(output,{recursive:true});
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  addTo(ids,dir);
  const b=await require("playwright")[engine].launch();
  t.after(()=>b.close());
  const p=await b.newPage({viewport:{width:1328,height:900},reducedMotion:"reduce"});
  const errors=[];
  p.on("pageerror",e=>errors.push(String(e)));p.setDefaultTimeout(4000);
  await p.route("**/*",route=>{
    const f=new URL(route.request().url()).pathname.slice(1);
    if(!f)return route.fulfill({contentType:"text/html",body:'<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:16px;background:#f4f5fa;font:14px system-ui}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,545px),1fr));gap:16px}main>div{min-width:0}</style><main></main>'});
    if(!/^(original\/)?[\w-]+\.mjs$/.test(f))return route.abort();
    return route.fulfill({path:path.join(dir,f),contentType:"text/javascript"});
  });
  await p.goto("https://portable.invalid/");
  const results=[];
  for(const width of [1328,390]){
    await p.setViewportSize({width,height:900});
    let original;
    for(const scenario of [-1,0,1]){
      const data=scenario===-1?null:sample(scenario);
      const views=data?Object.fromEntries(ids.map(id=>[id,forRole(id,data)])):null;
      const metrics=await p.evaluate(async({data,features,views})=>{
        const {mount}=await import("/index.mjs");
        window.instances?.forEach(i=>i.destroy());
        document.querySelector("main").replaceChildren();
        window.calls=[];
        window.instances=Object.keys(features).map(id=>{
          const host=document.createElement("div"); host.id=id;document.querySelector("main").append(host);
          return mount(id,host,{theme:"violet",...(data?{readOnly:true,selected:0,content:views[id],onEvent:(type,e)=>calls.push([id,type,e.id,e.value])}:{})});
        });
        await document.fonts.ready;await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
        return instances.map(i=>{
          const root=i.root,id=i.element.dataset.orbitItem, [selector,prop]=features[id];
          const panel=root.querySelector(".kit-cell"),style=getComputedStyle(panel),feature=root.querySelector(selector);
          const active=[...root.querySelectorAll("button[data-view-command]")];
          return {id,feature:feature&&getComputedStyle(feature)[prop],visible:!!feature?.getClientRects().length,
            frame:[style.backgroundColor,style.borderRadius,style.boxShadow,style.color],
            overflow:panel.scrollWidth-panel.clientWidth,
            labels:active.map(b=>b.getAttribute("data-id")),disabled:active.find(b=>b.getAttribute('data-id')===String(data?.rows[2]?.id))?.disabled,
            leaked:data&&/隐藏数据|病区|调用耗时|车牌|床位|接手异常|品牌设计|tokens|飞书群/.test(panel.innerText)};
        });
      },{data,features,views});
      if(output)await p.screenshot({path:path.join(output,(scenario===-1?"original":data.label)+"-"+width+".png"),fullPage:true});
      if(!data){original=metrics;continue;}
      const probes=await p.evaluate(inspectOriginals);
      const mismatches=[];
      for(const [i,r] of metrics.entries()){
        const ref=original[i];
        // The fill stop encodes live load, so compare its direction and colors independent of the quantity.
        const motif=s=>r.id==="weft-load"?s?.replace(/[\d.]+%/g,"<value>%"):s;
        if(!r.visible||!ref.visible||!r.feature||motif(r.feature)!==motif(ref.feature)||JSON.stringify(r.frame)!==JSON.stringify(ref.frame)||r.overflow>1||r.leaked||!r.disabled)
          mismatches.push([r.id,r.feature,ref.feature,r.visible,ref.visible,r.overflow,r.leaked,r.disabled]);
        assert.deepEqual(r.labels.slice().sort(),data.rows.filter(x=>x.authorized!==false).map(x=>String(x.id)).sort(),r.id);
      }
      if(mismatches.length) console.error("mismatch",width,mismatches);
      assert.deepEqual(mismatches,[]);
      assert.deepEqual(probes.flatMap(p=>p.issues),[]);
      for(const id of ids){
        const index=scenario===0?0:1;
        const target=p.locator("main>#"+id+" button[data-view-command][data-id='"+data.rows[index].id+"']");
        if(width===1328)await target.click();else await target.press("Enter");
      }
      const calls=await p.evaluate(()=>window.calls);
      assert.deepEqual(calls,ids.map(id=>[id,"navigate","open",data.rows[scenario===0?0:1].id]));
      results.push({width,scenario:data.label,metrics,original,calls});
    }
  }
  assert.deepEqual(errors,[]);
  if(output)fs.writeFileSync(path.join(output,"evidence.json"),JSON.stringify({engine,features,results,errors},null,2));
});

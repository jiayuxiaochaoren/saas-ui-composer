"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),path=require("node:path");
const root=process.env.TEST_COMPOSER_DIR||path.resolve(__dirname,"../saas-ui-composer");
const lib=id=>require(path.join(root,"scripts",id));
const engine=process.env.ORBIT_BROWSER||(process.env.DELIVERY_BROWSER==="1"&&(process.env.ENGINE||"chromium"));
const pager="list-pagination";
const scope={task:"按名称搜索并逐列核对编号和分类",fields:{record:"编号",query:"名称",group:"分类",time:"日期"},count:24,pageSize:10};
const brief={version:"1.10.11",goal:"核对当前条目与历史记录",access:"local",scopes:{
  条目:{...scope,id:"items",primary:true},归档:{...scope,id:"history",placement:"same"}
}};
const adapt=key=>({key,capability:"table",mode:"parts",parts:["ui-search",pager],
  why:"逐列核对需要从编号直接跳转关联版本",gap:{kind:"interaction",field:"record",check:"点击编号查看同一条目的历史修订"}});
const fixture=whole=>lib("design").design(brief,{adapt:(whole?["history"]:["items","history"]).map(adapt)});
test("两个区域各自计划搜索与分页子件，整件对照保留表格",()=>{
  const {plan:{page}}=fixture(false);
  for(const key of ["items","history"]){
    assert.deepEqual(page.intent.adapt.find(a=>a.key===key).parts,["ui-search",pager]);
    assert.deepEqual(page.reuse.filter(r=>r.key===key).map(r=>r.id).sort(),[pager,"ui-search"]);
  }
  assert.ok(fixture(true).plan.page.reuse.some(r=>r.key==="items"&&r.id==="ui-table"));
});
async function open(t,browser,whole=false){
  const {plan,css}=fixture(whole);
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:"reduce"});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  t.after(async()=>{await page.close();assert.deepEqual(errors,[])});
  const sections=["items","history"].map(key=>
    `<section data-o-region="${key}" data-o-size="10" ${whole&&key==="items"?"":'data-o-custom="table"'}>
     <div class="query" style="width:260px;height:48px"></div><div class="rows"></div><div class="paging"></div></section>`);
  await page.setContent('<!doctype html><body class="o-page"><main>'+sections.join("")+'</main></body>');
  await page.addStyleTag({content:css});
  await page.addScriptTag({content:lib("offline-controls.cjs")([...new Set(plan.page.reuse.map(r=>r.id))])});
  await page.addScriptTag({content:lib("page-plan").bundle(plan.page)});
  return async(items,history={total:24})=>page.evaluate(inputs=>{
    const expect={};
    for(const [key,{total=0,mode,passed=total}] of Object.entries(inputs)){
      const section=document.querySelector(`[data-o-region="${key}"]`);
      const query=section.querySelector(".query"),rows=section.querySelector(".rows"),paging=section.querySelector(".paging");
      for(const el of [query,rows,paging]){el.control?.destroy();el.replaceChildren();el.hidden=false}
      section.dataset.oTotal=total;
      section.dataset.oSize=mode==="invalid"?"0":"10";
      if(mode==="unknown"){delete section.dataset.oTotal;delete section.dataset.oSize}
      query.control=OrbitMount("ui-search",query,{id:key+"-find",label:"查询"});
      if(mode==="hide-search")query.hidden=true;
      const values=Array.from({length:Math.min(total,10)},(_,i)=>({id:key+i,values:{record:key+i}}));
      expect[key]={rows:values};
      if(!section.dataset.oCustom){
        rows.control=OrbitMount("ui-table",rows,{columns:[{key:"id",label:"编号"}],rows:[]});
      }else if(total&&mode!=="conflict"){
        rows.innerHTML=values.map(r=>`<div data-o-item="${r.id}"><span data-o-value="record">${r.id}</span></div>`).join("");
      }else{
        rows.innerHTML='<p data-o-outcome="empty">暂无条目</p>';
        if(mode==="unmarked")rows.firstChild.removeAttribute("data-o-outcome");
        if(mode!=="plain")rows.firstChild.insertAdjacentHTML("beforeend","<button>显示全部</button>");
      }
      if(mode==="omit")continue;
      if(mode==="fake"){
        paging.innerHTML='<div data-orbit-item="list-pagination"><button>下一页</button></div>';
        continue;
      }
      paging.control=OrbitMount("list-pagination",paging,{total:passed,size:10});
      if(mode==="tamper")paging.control.root.querySelector(".lib-group").append("占位");
      if(mode==="hide")paging.hidden=true;
    }
    const {states,reuse,trace,blockers,delivery}=OrbitCheck({expect});
    return {states,reuse,trace:trace.ownership,blockers,status:delivery.status};
  },{items,history});
}
const owner=(r,key,id)=>r.reuse.ownership.find(o=>o.key===key&&o.id===id);
function accepted(r){
  assert.deepEqual(r.blockers,[]);
  assert.notEqual(r.status,"failed");
  assert.deepEqual(r.reuse.issues,[]);
  assert.deepEqual(r.reuse.missing,[]);
  assert.deepEqual(r.reuse.ownership,r.trace);
}
test("分页作为子件时同时核对本区实测状态、原件完整性与可见实例",{skip:!engine},async t=>{
  const browser=await require("playwright")[engine].launch({executablePath:process.env[engine.toUpperCase()+"_PATH"]});
  try{
    const check=await open(t,browser);
    for(const total of [4,24])await t.test("正常分页 "+total,async()=>{
      const r=await check({total});accepted(r);
      const table=owner(r,"items","ui-table"),page=owner(r,"items",pager);
      assert.equal(table.owner,"behavior");
      assert.equal(page.instances.length,1);
      assert.deepEqual(table.parts.find(p=>p.id===pager).instances,page.instances);
    });
    await t.test("整件空表与空分页",async t=>{
      const whole=await open(t,browser,true),r=await whole({});accepted(r);
      assert.equal(r.states.items,"empty");
      assert.equal(owner(r,"items",pager).inactive,"empty");
    });
    for(const mode of ["plain","reset"])await t.test("合法空态 "+mode,async()=>{
      const r=await check({mode});
      const table=owner(r,"items","ui-table"),page=owner(r,"items",pager);
      assert.equal(r.states.items,"empty");
      assert.ok(r.reuse.mounted.some(m=>m.key==="items"&&m.id===pager&&m.integrity&&m.empty&&!m.visible));
      assert.equal(page.inactive,"empty");
      assert.deepEqual(page.instances,[]);
      assert.equal(page.used,false);
      assert.deepEqual(table.parts.find(p=>p.id===pager).instances,[]);
      assert.equal(owner(r,"history",pager).instances.length,1);
      accepted(r);
      assert.equal(table.owner,mode==="plain"?"inactive":"behavior");
    });
    for(const [label,config,code] of [
      ["漏挂",{mode:"omit"}],["伪造",{mode:"fake"},"unverified-instance"],
      ["篡改",{mode:"tamper"},"modified-original"],["隐藏其他子件",{mode:"hide-search"},"hidden-instance"],
      ["缺少空态证据",{mode:"unmarked"}],["未声明本区总量和页容量",{mode:"unknown"}],["页容量无效",{mode:"invalid"},"pagination-state"],
      ["单页误传零",{total:4,passed:0}],["多页误传零",{total:24,passed:0},"hidden-instance"],
      ["非空隐藏",{total:24,mode:"hide"},"hidden-instance"],["非空漏挂",{total:24,mode:"omit"},"missing-instance"],
      ["总量与空态冲突",{total:24,passed:0,mode:"conflict"},"state-conflict"]
    ])await t.test(label,async()=>{
      const r=await check(config);
      assert.equal(owner(r,"items","ui-table").owner,"missing");
      assert.ok(r.blockers.some(b=>b.key==="items"&&b.code==="replacement-parts"));
      if(code)assert.ok(r.blockers.some(b=>b.key==="items"&&b.code===code));
      assert.equal(owner(r,"history","ui-table").owner,"behavior");
      assert.equal(r.status,"failed");
    });
    await t.test("两区同时为空，只能使用本区分页，其他区的漏挂仍拦截",async()=>{
      const r=await check({},{mode:"omit"});
      assert.equal(owner(r,"items","ui-table").owner,"behavior");
      assert.equal(owner(r,"history","ui-table").owner,"missing");
      assert.deepEqual(r.blockers,[{key:"history",id:"ui-table",code:"replacement-parts"}]);
    });
  }finally{await browser.close()}
});

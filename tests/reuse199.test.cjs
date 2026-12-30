"use strict";
const test=require("node:test"), assert=require("node:assert/strict"), path=require("node:path");
const root=process.env.TEST_COMPOSER_DIR||path.resolve(__dirname,"../saas-ui-composer");
const lib=id=>require(path.join(root,"scripts",id));
const {design}=lib("design"),{bundle}=lib("page-plan");
const b={version:"1.9.9",goal:"核对各组",access:"local",scopes:{
  分组:{id:"groups",primary:true,task:"对照净变化并分组切换",relation:"group",fields:{metric:"净变化",group:"分组"},optionCount:2,nonNegative:false,needs:["ranking"],events:["change"]},
  列表:{id:"items",task:"分页查阅记录",fields:{record:"编号",name:"名称"},count:35,pageSize:10,placement:"same"}
}};
const item={key:"groups",capability:"ranking",mode:"parts",why:"净增与净减沿共同零点对齐",parts:["ui-segment"]};
const vision={adapt:[item]};
test("199 允许自绘无整件的主体，只接纳同区、已匹配、未替换的独立子件",()=>{
  const r=design(b,vision),base=design(b);
  assert.deepEqual(r.plan.page.reuse,base.plan.page.reuse);
  assert.deepEqual(lib("compose").compose({...b,vision}),r);
  assert.deepEqual(r.plan.page.intent.adapt[0].parts,item.parts);
  assert.deepEqual(design(b,{adapt:[{...item,parts:undefined}]}).plan.page.intent.adapt[0].parts,item.parts);
  assert.deepEqual(design(b,{adapt:[{...item,capability:"signed-plot"}]}).plan.page.intent.adapt[0].parts,item.parts);
  assert.throws(()=>design({...b,version:"1.9.8"},vision));
  for(const parts of [[],["ui-table"],["list-pagination"],["ui-segment","ui-segment"],["ui-status"],["ui-ranking"],"ui-segment"])
    assert.throws(()=>design(b,{adapt:[{...item,parts}]}));
  assert.throws(()=>design(b,{adapt:[item,{key:"groups",capability:"segment",mode:"custom",why:"选项过长"}]}));
  assert.throws(()=>design(b,{adapt:[item,item]}));
  assert.throws(()=>design(b,{adapt:[{...item,key:"wrong"}]}));
  assert.throws(()=>design({...b,scopes:{...b.scopes,分组:{...b.scopes.分组,authorized:false}}},vision));
});
test("199 逐一回放 30 组跨业务只读映射，组件、作用域和绑定保持兼容",async()=>{
  const examples=await require("./fixtures/transfer.cjs").fixtures();
  const {projection}=lib("regional-match");
  const {bindSource}=await import(require("node:url").pathToFileURL(path.join(root,"components/content.mjs")));
  assert.equal(examples.length,30);
  for(const {name,columns,rows,request:{bindings,operation,...facts},plans} of examples){
    const brief={version:b.version,goal:"核对记录",access:"read",scopes:{值域:{fields:bindings,task:"展示",...facts}}};
    const {plan}=design(brief),[part]=plan.parts;
    assert.deepEqual(plan.page.reuse,design({...brief,version:"1.9.8"}).plan.page.reuse,name);
    assert.equal(plan.parts.length,1,name);
    const mapping=projection(brief,part);
    assert.ok(plans.some(p=>p.id===mapping?.id),name);
    const bound=bindSource(mapping,rows,columns,{open(){}});
    assert.ok(bound.readOnly&&bound.content[Symbol.for("orbit.content.binding")](part.id,bound.content),name);
  }
});
const engine=process.env.ORBIT_BROWSER;
if(engine)test("199 实例验收区分同区子件、合法空分页、移除内容和伪造空态",async t=>{
 const browser=await require("playwright")[engine].launch({executablePath:process.env[engine.toUpperCase()+"_PATH"]});
 t.after(()=>browser.close());
 const page=await browser.newPage({reducedMotion:"reduce"});
 const {plan,css}=design(b,vision);
 const controls=lib("offline-controls.cjs")(plan.page.reuse.map(r=>r.id));
 await page.setContent('<main class="o-page"><section data-o-region="groups"><p data-o-custom="ranking">+8 / −15</p><div id="seg"></div><div id="other"></div></section><section data-o-region="items"><div id="rows"></div><div id="pager"></div></section></main>');
 await page.addStyleTag({content:css});await page.addScriptTag({content:controls});await page.addScriptTag({content:bundle(plan.page)});
 await page.evaluate(()=>{
   const host=id=>document.getElementById(id);
   globalThis.segInstance=OrbitMount("ui-segment",host("seg"),{label:"分组",items:[{label:"甲",value:1},{label:"乙",value:2}],value:1});
   OrbitMount("ui-table",host("rows"),{columns:[{label:"编号",key:"id"}],rows:[{id:1}]});
   globalThis.pagerInstance=OrbitMount("list-pagination",host("pager"),{total:35});
 });
 const report=()=>page.evaluate(()=>{const r=OrbitCheck();return {reuse:r.reuse,intent:r.intent.issues}});
 const valid=await report();
 assert.deepEqual(valid.reuse.issues,[]);
 assert.ok(!valid.intent.some(x=>x.code==="reused-parts"));
 await page.evaluate(()=>pagerInstance.update({total:0}));
 const zero=await report();
 assert.deepEqual(zero.reuse.issues,[]);assert.deepEqual(zero.reuse.missing,[]);
 assert.deepEqual(zero.reuse.mounted.find(x=>x.id==="list-pagination"),{key:"items",id:"list-pagination",mode:"mount",integrity:true,visible:false,empty:true});
 await page.evaluate(()=>pagerInstance.root.querySelector(".lib-group").append("伪造"));
 const tampered=async()=>assert.ok((await report()).reuse.issues.some(x=>x.id==="list-pagination"&&x.code==="modified-original"));
 await tampered();
 await page.evaluate(()=>pagerInstance.update({total:35}));
 assert.deepEqual((await report()).reuse.issues,[]);
 await page.evaluate(()=>pagerInstance.root.querySelector(".lib-group").replaceChildren());
 await tampered();
 await page.evaluate(()=>{
   pagerInstance.update({total:0});
   const el=pagerInstance.root.querySelector(".lib-group");el.replaceWith(el.cloneNode());
 });
 await tampered();
 await page.evaluate(()=>{
   document.querySelector("[data-o-region=items]").append(document.getElementById("seg"));
   OrbitMount("list-pagination",document.getElementById("other"),{total:12});
 });
 const swapped=await report();
 assert.ok(swapped.intent.some(x=>x.code==="reused-parts"&&x.key==="groups"));
 assert.ok(swapped.reuse.missing.some(x=>x.id==="ui-segment"&&x.key==="groups"));
});

"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),p=require("node:path");
const {pathToFileURL}=require("node:url");
const root=process.env.TEST_COMPOSER_DIR||p.resolve(__dirname,"../saas-ui-composer"),lib=file=>p.join(root,"scripts",file),{design}=require(lib("design.js"));
test("原有 30 组跨业务投影在新版完整导出后仍只绑定本区授权字段",async()=>{
 const samples=await require("./fixtures/transfer.cjs").fixtures();
 const {bindSource}=await import(pathToFileURL(p.join(root,"components/content.mjs")));
 const {projection}=require(lib("regional-match.js"));
 assert.equal(samples.length,30);
 for(const {name,rows,columns,request:{bindings,operation,...facts},plans} of samples){
  const b={version:"1.9.6",goal:"核对范围",access:"read",scopes:{范围:{fields:bindings,task:"展示",...facts}}};
  const {plan}=design(b),[part]=plan.parts;
  assert.equal(plan.parts.length,1,name);assert.equal(plan.page.primary,part.region);
  const real=projection(b,part);assert.ok(plans.some(a=>a.id===real?.id),name);
  const {content,readOnly}=bindSource(real,rows,columns,{open(){}});
  assert.ok(readOnly&&content[Symbol.for("orbit.content.binding")](part.id,content),name);
 }
});

"use strict";
const assert=require("node:assert/strict");
const test=require("node:test");
const fs=require("node:fs"),path=require("node:path"),os=require("node:os");
const {execFileSync}=require("node:child_process");
const {pathToFileURL}=require("node:url");
const kit=require("../saas-ui-composer/scripts/compose.js");
const {catalog,addTo}=require("../examples/standalone-shop/legacy/library.cjs");
const all={...kit.presets,...kit.templates,...kit.workflowPresets,...kit.resourcePresets};
const library=b=>require("../examples/standalone-shop/legacy/library.cjs").select(kit.compose(b));
const ids=b=>library(b).items.map(x=>x.id);
const without=(b,...keys)=>({...b,fields:Object.fromEntries(Object.entries(b.fields).filter(([k])=>!keys.includes(k)))});
function target(t) {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"orbit-copy-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  return dir;
}
test("native modules, offline manifest and fixture ids agree without requiring a DOM",async()=>{
  const lib=await import("../examples/standalone-shop/legacy/index.mjs");
  assert.deepEqual(lib.catalog,catalog);
  const ctx={};
  require("node:vm").runInNewContext(fs.readFileSync(path.join(__dirname,"../examples/standalone-shop/legacy/library-examples.js"),"utf8"),ctx);
  assert.deepEqual(Object.keys(ctx.OrbitExamples).sort(),Object.keys(lib.components).sort());
  assert.ok(catalog.length>=36);
  for(const {id,exportName} of catalog) {
    assert.equal(lib.components[id],lib[exportName]);
    assert.ok(!("example" in lib.components[id].meta));
  }
  assert.throws(()=>lib.mount("constructor",null),RangeError);
});
test("new and existing commerce pages bind the actual fields and narrow the selection",()=>{
  for (const brief of [all.commerce,{...all.commerce,designRequest:"重构这个工作台"}]) {
    assert.deepEqual(ids(brief),["trend","period","pagination","data-table","metric"]);
    assert.deepEqual(ids({...brief,intent:"lookup"}),["pagination","data-table","search"]);
    assert.deepEqual(ids({...brief,component:{kind:"collection",name:"列表分页"}}),["pagination"]);
    assert.ok(!ids(without(brief,"time")).includes("trend"));
    assert.ok(!ids(without(brief,"order")).includes("pagination"));
  }
  const scoped={...all.reports,scope:"self",fields:{...all.reports.fields,owner:all.reports.fields.record}};
  assert.ok(!JSON.stringify(library(scoped)).includes(all.reports.fields.record));
  const single=library({...all.commerce,access:"read",component:{kind:"switch",name:"回执开关"}});
  assert.equal(single.items.length,1);
  assert.equal(single.items[0].readOnly,true);
});
test("scene choices are capability based, not dependent on a template title",()=>{
  for(const [key,expected] of Object.entries({routes:["routes","route-map"],crm:["board","objects","timeline"],
    agent:["steps","receipt"],collaboration:["gantt","dependencies","workload"],finance:["allocation"],
    beds:["capacity","resources","occupancy","location"]})) {
    assert.deepEqual(ids(all[key]),expected);
    assert.deepEqual(ids({...all[key],entity:"对象",role:"操作员"}),expected);
  }
  assert.ok(!ids(without(all.routes,"geo")).includes("route-map"));
  assert.ok(!ids(without(all.collaboration,"dependency")).includes("dependencies"));
  assert.ok(library(all.agent).unmatched.includes("prism&item=prism-review"));
  for(const brief of Object.values(all)) {
    const plan=library(brief);
    assert.equal(new Set(plan.items.map(c=>c.id)).size,plan.items.length);
    for(const item of plan.items) {
      assert.ok(catalog.some(c=>c.id===item.id && c.exportName===item.exportName));
      for (const [key,value] of Object.entries(item.bindings)) assert.equal(value,brief.fields[key]);
    }
  }
});
test("copy from a brief outside the skill, extend, repeat without writes, refuse conflicts before writing",async t=>{
  const dir=target(t),out=path.join(dir,"src","ui");
  const cli=path.resolve(__dirname,"../examples/standalone-shop/legacy/library.cjs");
  function run(...args) {
    return JSON.parse(execFileSync(process.execPath,[cli,...args],{cwd:dir,input:JSON.stringify(all.commerce),encoding:"utf8"}));
  }
  assert.deepEqual(run("plan","--brief","-"),library(all.commerce));
  const first=run("add","--brief","-","--out",out);
  assert.deepEqual(first.ids,ids(all.commerce).sort());
  assert.ok(!fs.existsSync(path.join(out,"workflows.mjs")));
  assert.deepEqual(addTo(["trend"],out).files,[]);
  assert.deepEqual(addTo(["board"],out).ids,["board",...first.ids]);
  const pkg=await import(pathToFileURL(path.join(out,"index.mjs")).href);
  assert.deepEqual(Object.keys(pkg.components).sort(),["board",...first.ids]);
  for (const file of fs.readdirSync(out)) {
    const content=fs.readFileSync(path.join(out,file),"utf8");
    assert.doesNotMatch(content,/orbit\.html|OrbitExamples|商品访问量|飞书周报|demo\/|\.\/\.\.\//);
  }
  const index=path.join(out,"index.mjs");
  fs.appendFileSync(index,"// project changes");
  const snap=()=>fs.readdirSync(out).map(f=>[f,fs.readFileSync(path.join(out,f),"utf8")]);
  const before=snap();
  assert.throws(()=>addTo(["feedback"],out),/目标文件/);
  assert.deepEqual(snap(),before);
  assert.throws(()=>addTo(["../forbidden"],out),/未注册/);
  assert.throws(()=>addTo(["summary-card"],dir+"/empty/..//src/ui"),/目标文件/);
});
test("every individual component is independently importable from the selected package",async t=>{
  const base=target(t);
  for(const c of catalog) {
    const out=path.join(base,c.id);
    addTo([c.id],out);
    const mod=await import(pathToFileURL(path.join(out,"index.mjs")).href);
    assert.equal(mod.components[c.id],mod[c.exportName]);
    assert.deepEqual(mod.catalog,[c]);
  }
});

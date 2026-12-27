"use strict";
const assert=require("node:assert/strict");
const test=require("node:test");
const fs=require("node:fs"),path=require("node:path"),os=require("node:os");
const {execFileSync}=require("node:child_process");
const {pathToFileURL}=require("node:url");
const kit=require("../saas-ui-composer/scripts/compose.js");
const {catalog,addTo}=require("../saas-ui-composer/scripts/library.js");
const all={...kit.presets,...kit.templates,...kit.workflowPresets,...kit.resourcePresets};
const library=b=>kit.compose(b).design.library;
const ids=b=>library(b).items.map(x=>x.id);
const without=(b,...keys)=>({...b,fields:Object.fromEntries(Object.entries(b.fields).filter(([k])=>!keys.includes(k)))});
function target(t) {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"orbit-copy-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  return dir;
}
test("native modules, offline manifest and fixture ids agree without requiring a DOM",async()=>{
  const lib=await import("../saas-ui-composer/components/index.mjs");
  assert.deepEqual(lib.catalog,catalog);
  const context={};
  require("node:vm").runInNewContext(fs.readFileSync(path.join(__dirname,"../demo/component-bundle.js"),"utf8"),context);
  assert.deepEqual(JSON.parse(JSON.stringify(context.OrbitUI.catalog)), catalog);
  assert.ok(catalog.length>=100);
  assert.ok(!catalog.some(c=>["metric","trend","range","stepper","pagination"].includes(c.id)));
  const dir=path.join(__dirname,"../saas-ui-composer/components/original");
  for (const [group,source] of Object.entries({precision:"precision-kit",choice:"choice-kit",tactile:"tactile-kit",operations:"operations-kit",cards:"card-library",featured:"featured-library",fields:"pagination",charts:"chart-library",panels:"catalog-panels"})){
    const file=fs.readFileSync(path.join(dir,group+".mjs"),"utf8");
    assert.ok(file.includes(fs.readFileSync(path.join(__dirname,"../demo",source+".js"),"utf8").trimEnd()),source);
  }
  const shared=fs.readFileSync(path.join(dir,"shared.mjs"),"utf8");
  for(const css of ["--control-shadow","--surface-shadow",".pk-qty", ".kit-cell > h3"]) assert.ok(shared.includes(css));
  for(const {id,exportName} of catalog) {
    assert.equal(lib.components[id],lib[exportName]);
    assert.ok(!("example" in lib.components[id].meta));
  }
  assert.throws(()=>lib.mount("constructor",null),RangeError);
});
test("new and existing commerce pages bind the actual fields and narrow the selection",()=>{
  for (const brief of [all.commerce,{...all.commerce,designRequest:"重构这个工作台"}]) {
    assert.deepEqual(ids(brief),["ui-segment","ui-select","card-texture","ui-trend","ui-donut","ui-ranking",
      "ui-progress","ui-table","ui-status","ui-detail","ui-feedback"]);
    assert.deepEqual(ids({...brief,intent:"lookup"}),["ui-segment","ui-select","dc-money","ui-search","ui-filters",
      "ui-table","ui-status","list-pagination","ui-detail","ui-feedback"]);
    assert.deepEqual(ids({...brief,component:{kind:"collection",name:"列表分页"}}),["list-pagination"]);
    assert.ok(!ids(without(brief,"time")).includes("ui-trend"));
    assert.ok(!ids(without({...brief,intent:"lookup"},"order")).includes("list-pagination"));
  }
  const scoped={...all.reports,scope:"self",fields:{...all.reports.fields,owner:all.reports.fields.record}};
  assert.ok(!JSON.stringify(library(scoped)).includes(all.reports.fields.record));
  const single=library({...all.commerce,access:"read",component:{kind:"switch",name:"联动开关"}});
  assert.equal(single.items.length,1);
  assert.equal(single.items[0].readOnly,true);
});
test("scene choices are capability based, not dependent on a template title",()=>{
  for(const [key,expected] of Object.entries({routes:["ops-routes","ops-map"],crm:["live-timeline"],
    agent:["prism-steps","prism-receipt","prism-artifact","prism-review","prism-recover"],
    collaboration:["weft-gantt","weft-deps","weft-load","weft-impact"],finance:["motion-cash"],
    beds:["res-capacity","res-cards","res-map","res-timeline","res-location"]})) {
    assert.deepEqual(ids(all[key]),expected);
    assert.deepEqual(ids({...all[key],entity:"对象",role:"操作员"}),expected);
  }
  assert.ok(!ids(without(all.routes,"geo")).includes("ops-map"));
  assert.ok(!ids(without(all.collaboration,"dependency")).includes("weft-deps"));
  assert.ok(!ids({...all.agent,access:"read"}).includes("prism-review"));
  assert.ok(!ids({...all.collaboration,access:"read"}).includes("weft-impact"));
  assert.ok(!ids(all.production).includes("feedback"));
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
  const cli=path.resolve(__dirname,"../saas-ui-composer/scripts/library.js");
  function run(...args) {
    return JSON.parse(execFileSync(process.execPath,[cli,...args],{cwd:dir,input:JSON.stringify(all.commerce),encoding:"utf8"}));
  }
  assert.deepEqual(run("plan","--brief","-"),library(all.commerce));
  const first=run("add","--brief","-","--out",out);
  assert.deepEqual(first.ids,ids(all.commerce).sort());
  assert.ok(!fs.existsSync(path.join(out,"original","weft.mjs")));
  assert.deepEqual(addTo(["ui-trend"],out).files,[]);
  assert.deepEqual(addTo(["weft-board"],out).ids,[...first.ids,"weft-board"].sort());
  const pkg=await import(pathToFileURL(path.join(out,"index.mjs")).href);
  assert.deepEqual(Object.keys(pkg.components).sort(),[...first.ids,"weft-board"].sort());
  for (const file of fs.readdirSync(out,{recursive:true}).filter(f=>fs.statSync(path.join(out,f)).isFile())) {
    const content=fs.readFileSync(path.join(out,file),"utf8");
    assert.doesNotMatch(content,/import .*from [\x22']\.\.|OrbitExamples|\.ocu-/);
  }
  const index=path.join(out,"index.mjs");
  fs.appendFileSync(index,"// project changes");
  const snap=()=>fs.readdirSync(out,{recursive:true}).filter(f=>fs.statSync(path.join(out,f)).isFile()).map(f=>[f,fs.readFileSync(path.join(out,f),"utf8")]);
  const before=snap();
  assert.throws(()=>addTo(["feedback"],out),/目标文件/);
  assert.deepEqual(snap(),before);
  assert.throws(()=>addTo(["../forbidden"],out),/未注册/);
  assert.throws(()=>addTo(["tk-sync"],dir+"/empty/..//src/ui"),/目标文件/);
});
test("every individual component is independently importable from the selected package",async t=>{
  const base=target(t);
  for(const c of catalog) {
    const out=path.join(base,c.id);
    addTo([c.id],out);
    const mod=await import(pathToFileURL(path.join(out,"index.mjs")).href);
    assert.equal(mod.components[c.id],mod[c.exportName]);
    assert.deepEqual(mod.catalog,catalog.filter(x=>x===c || c.dependencies?.includes(x.id)));
  }
});

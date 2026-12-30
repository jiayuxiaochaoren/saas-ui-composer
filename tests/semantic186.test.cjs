"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path");
const {pathToFileURL}=require("node:url");
const {isDeepStrictEqual:equal}=require("node:util");
const brief={role:"管理员",entity:"运行记录",intent:"lookup",goal:"核对明细",access:"read",selectionMode:"business"};
function surface(compose,relation,{roles,item={},slot={},...evidence}) {
  const key=relation?"relation-pane":"display-pane";
  const definition={key:"pane",...item};
  const declarations=relation?
    {relations:[{...definition,operation:"display",fields:roles}]}:
    {presentations:[{...definition,roles}]};
  const lib=compose({...brief,evidence:{...evidence,...declarations,slots:{[key]:slot}}}).design.library;
  return {row:lib.automatic.find(r=>r.key===key),fallback:lib.contentPlan.find(r=>r.key===key)};
}

// Replay the source columns and rows used by the standalone matcher through
// both page-level discovery paths. No component identifiers go in the briefs.
function source({columns,rows,request}){
  const {bindings,operation,displayLabel,events,stages,fieldMeta,metricType,...item}=request;
  const roles=Object.keys(columns);
  const schema=roles.map(role=>({key:columns[role],role,label:bindings[role],
    ...(["metric","value","quantity"].includes(role)?{type:metricType,unit:item.unit,additive:item.additive}:{}),
    ...(role==="time"?{grain:item.grain}:{}),
    ...(["used","capacity"].includes(role)?{unit:item.unit}:{}),
    ...fieldMeta?.[role]}));
  return {roles,schema,rows,stages,item:{...item,label:displayLabel},slot:{events:events||[]}};
}

async function load(base){
  const kit=path.join(base,"saas-ui-composer");
  return {
    version:fs.readFileSync(path.join(kit,"VERSION"),"utf8").trim(),
    compose:require(path.join(kit,"scripts/compose.js")).compose,
    library:require(path.join(kit,"scripts/library.js")),
    bindSource:(await import(pathToFileURL(path.join(kit,"components/content.mjs")))).bindSource
  };
}

function replaySamples({compose,library,bindSource},samples){
  const cases=samples.map(sample=>{
    const {name,request,columns,rows}=sample, e=source(sample);
    const direct=library.match(request).plans.filter(p=>p.portable);
    const read=p=>bindSource(p,rows,columns,{open(){}}).content;
    const fieldsChanged=(a,b)=>[...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>!equal(a[k],b[k]));
    const project=relation=>{
      const {row,fallback}=surface(compose,relation,e);
      const plans=row?.plans||[],ids=plans.map(p=>p.id);
      const fields=new Set();
      for(const p of plans){
        const content=read(p),ref=direct.find(r=>r.id===p.id);
        if(!ref)continue;
        for(const key of fieldsChanged(p.portable,ref.portable))fields.add("portable."+key);
        for(const key of fieldsChanged(content,read(ref)))fields.add("content."+key);
      }
      const samePlans=equal(plans.map(p=>[p.id,p.fit]),direct.map(p=>[p.id,p.fit])) &&
        row?.recommendedPlan===direct[0]?.id;
      return {ids,first:row?.recommendedPlan??null,custom:fallback?.mode==="custom",samePlans,
        changedFields:[...fields]};
    };
    return {name,rows:rows.length,direct:direct.map(p=>p.id),presentations:project(false),relations:project(true)};
  });
  const summary={samples:cases.length,direct:cases.reduce((n,r)=>n+r.direct.length,0)};
  for(const key of ["presentations","relations"]){
    const ids=cases.flatMap(r=>r[key].ids);
    const changed=cases.filter(r=>r[key].samePlans && r[key].changedFields.length);
    summary[key]={plans:ids.length,originals:new Set(ids).size,
      mismatches:cases.filter(r=>!r[key].samePlans).map(r=>r.name),
      samePlansDifferentFields:changed.length,fields:[...new Set(changed.flatMap(r=>r[key].changedFields))]};
  }
  // A single period must never pass as a comparison. Check both page inputs.
  const trend=source(samples.find(f=>f.name==="每日调拨"));
  summary.incompleteComparison=[false,true].map(relation=>{
    const {row}=surface(compose,relation,{...trend,item:{...trend.item,comparison:true}});
    return row.plans.filter(p=>p.fit==="full").map(p=>p.id);
  });
  return {summary,cases};
}

const {fixtures}=require("./fixtures/transfer.cjs");
const {compose}=require("../saas-ui-composer/scripts/compose");
const {discover}=require("../saas-ui-composer/scripts/discovery");
const {resolve}=require("node:path");

test("30 组来源经两个页面入口选型，完整方案、顺序和真实绑定内容与直接选型一致",async()=>{
  const kit=await load(resolve(__dirname,".."));
  const {summary,cases}=replaySamples(kit,await fixtures());
  assert.equal(summary.samples,30);
  assert.equal(summary.direct,68);
  for(const name of ["presentations","relations"]){
    assert.deepEqual(summary[name],{plans:68,originals:44,mismatches:[],samePlansDifferentFields:0,fields:[]});
    assert.deepEqual(cases.find(c=>c.name==="送检进度")[name].ids,["live-deal:content"]);
    assert.deepEqual(cases.find(c=>c.name==="月内调拨")[name].ids,["live-calendar:content"]);
    assert.deepEqual(cases.find(c=>c.name==="各馆调拨对照")[name].ids,["motion-revenue:content"]);
    assert(cases.find(c=>c.name==="签收核对")[name].ids.includes("prism-recover:content"));
  }
  assert.deepEqual(summary.incompleteComparison,[[],[]]);
});

test("双期范围、互斥分组与可加性须同时满足，缺失上期不降为单期图",async()=>{
  const samples=await fixtures();
  const e=source(samples.find(f=>f.name==="各馆调拨对照"));
  e.item.comparison=true;
  for(const relation of [false,true]){
    const {row,fallback}=surface(compose,relation,e);
    assert.equal(row.recommendedPlan,"motion-revenue:content");
    assert.equal(fallback,undefined);
    assert.equal(row.request.span,7);
    assert.equal(row.request.asOf,"2026-12-14");
    for(const patch of [{previousComplete:false},{span:10},{asOf:""},{exclusive:false},
                       {additive:false},{complete:false},{sameUnit:false},{mixedCurrency:true}]){
      const result=surface(compose,relation,{...e,item:{...e.item,...patch}});
      assert.equal(result.row.recommendedPlan,null,JSON.stringify(patch));
      assert.equal(result.fallback.mode,"custom");
    }
    const bad=structuredClone(e);
    bad.schema.find(f=>f.role==="metric").additive=false;
    assert.equal(surface(compose,relation,bad).row.recommendedPlan,null);
  }
});

test("两种只读入口遵循相同的字段、位置权限与事件范围，不能代办写入或回执",async()=>{
  const e=source((await fixtures()).find(f=>f.name==="空间档案"));
  for(const relation of [false,true]){
    const {row}=surface(compose,relation,e);
    assert.equal(row.request.readOnly,true);
    assert.deepEqual(row.request.events,["onOpen"]);
    assert.equal(row.recommendedPlan,"res-cards:content");
    for(const patch of [{permission:"none"},{authorized:false},{hidden:true},{sensitive:true},{masked:true}]){
      assert.equal(surface(compose,relation,{...e,item:{...e.item,...patch}}).row,undefined);
      assert.equal(surface(compose,relation,{...e,slot:{...e.slot,...patch}}).row,undefined);
    }
    const hidden=structuredClone(e);
    hidden.schema.find(f=>f.role==="preview").visible=false;
    assert.equal(surface(compose,relation,hidden).row,undefined);
    assert.deepEqual(surface(compose,relation,{...e,events:[]}).row.plans,[]);
    for(const patch of [{write:true},{editable:true},{receipt:true},{onSubmit:true},{requiresMask:true}]){
      for(const field of ["item","slot"]){
        const input={...e,[field]:{...e[field],...patch}};
        assert.deepEqual(surface(compose,relation,input).row.plans,[],field+JSON.stringify(patch));
      }
    }
  }
});

test("未知合法视图保留待处理标识，已有视图正常发现，未授权和非法键不进入待处理列表",()=>{
  const views=["list","温度分布","温度分布",{key:"route-map"},{key:"hidden",authorized:false},
    {key:"internal",permission:"none"},{key:"muted",disabled:true}];
  const r=discover({evidence:{schema:{id:"编号",stage:"状态"},views,tasks:["review-schedule"]}});
  assert(r.requests.some(item=>item.key==="table"));
  assert.deepEqual(r.unhandled,[{key:"温度分布",kind:"view"},{key:"route-map",kind:"view"},{key:"review-schedule",kind:"task"}]);
  assert(r.warnings.some(w=>w.includes("未识别的视图 温度分布")));
  assert(r.warnings.some(w=>w.includes("未识别的次要任务")));
  assert(!Object.hasOwn(discover({evidence:{views:["list"]}}),"unhandled"));
  for(const key of [null,{},false,1,"","../notes","<img>","x.constructor","__proto__","prototype","constructor"]){
    assert.throws(()=>discover({evidence:{views:[key]}}),/views/);
  }
});

test("只有显式定制需求可取得可见列的说明，不能取得样本、私有字段或原始列配置",()=>{
  const evidence={schema:{noise:{label:"噪声",type:"number",unit:"dB",options:["不可复用"]},
    phone:{label:"电话",sensitive:true},secret:{label:"内部说明",authorized:false},raw:{hidden:true},
    restricted:{label:"禁止查看",permission:"none"}},
    rows:[{noise:57,phone:"私人号码",secret:"无权说明"}]};
  assert(!Object.hasOwn(discover({evidence}),"visibleColumns"));
  evidence.needs=[];
  assert(!Object.hasOwn(discover({evidence}),"visibleColumns"));
  evidence.needs=[{key:"equipment",roles:["noise"]}];
  const facts=discover({evidence});
  assert.deepEqual(facts.visibleColumns,{noise:{label:"噪声",type:"number",unit:"dB"}});
  assert.doesNotMatch(JSON.stringify(facts),/私人号码|无权说明|不可复用|57/);
});

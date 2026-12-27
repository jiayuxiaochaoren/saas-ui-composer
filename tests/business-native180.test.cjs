"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"), os=require("node:os"), path=require("node:path");
const {addTo}=require("../saas-ui-composer/scripts/library.js");
function kitFor(t) {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"native-orbit-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  addTo(["ui-table","ui-detail","ui-field","ui-filters","ui-select","ui-actions","ui-matrix","ui-status","ui-ranking","ui-trend"],dir);
  return dir;
}
test("按需导出原生入口，四种预设仍是同一个 ui-table，产权状态、资源、事件跨业务复用",async t=>{
  const {renderWorkflow,renderBusiness,embedBusiness}=await import(path.join(kitFor(t),"index.mjs"));
  assert.equal(typeof embedBusiness,"function");
  for(const [name,action,resource] of [["设备借用","归还","会议室"],["样品检测","复检","试剂"],["合同审批","通过","分期额度"]]){
    const row={id:0,name,time:"2026-03-12",status:{stage:1,label:"待办理"},
      actions:[{label:action,action:"handle"},{label:"撤销",action:"revert",authorized:false},
               {label:"关联记录",action:"link",readOnly:true}],
      fields:[["申请人","<甲>"],["数量",0]],pictureHTML:()=>'<img alt="">',
      dimensions:[{label:resource,requiredQty:.3,availableQty:.1},{label:"库存",requiredQty:0,availableQty:0}]};
    const props={region:"records",rows:[row,{...row,id:2,name:"秘密",authorized:false}]};
    for(const view of ["gallery","queue","picking","timeline"]) {
      const html=renderWorkflow(view,props);
      assert.equal(html,renderBusiness("ui-table",{view,...props}));
      assert.match(html,/data-orbit-item="ui-table" data-region="records"/);
      assert.match(html,/data-orbit-item="ui-(status|matrix|actions)"/);
      assert.ok(html.includes(name) && html.includes(action) && html.includes(resource));
      assert.match(html,/&lt;甲&gt;/);
      assert.match(html,/缺口 0\.2</);
      assert.match(html,/可用 0</);
      assert.doesNotMatch(html,/撤销|秘密/);
      const locked=renderWorkflow(view,{...props,readOnly:true,density:"compact"});
      assert.doesNotMatch(locked,/data-shop="handle"/);
      assert.match(locked,/data-navigation/);
      assert.match(locked,/data-layout="compact"/);
    }
  }
  assert.throws(()=>renderWorkflow("timeline",{rows:[{id:1}]}),/time/);
  assert.throws(()=>renderWorkflow("timeline",{rows:[1,1].map(id=>({id,time:"12:00"}))}),/行键/);
  assert.throws(()=>renderWorkflow("gallery",{rows:[{id:1}]}),/pictureHTML/);
  assert.throws(()=>renderWorkflow("picking",{rows:[{id:1,dimensions:[{name:"A",requiredQty:0}]}]}),/availableQty/);
  assert.throws(()=>renderBusiness("ui-matrix",{dimensions:[{name:"A",requiredQty:-1,availableQty:1}]}),/非负/);
  assert.doesNotMatch(renderWorkflow("queue",{rows:[{id:1,title:"不能办理",actions:[{action:"a",label:"A",visible:false}]}]}),/不能办理/);
});
if(process.env.ORBIT_BROWSER) test("真实文档中的样式隔离、完整原件对照、原生表单、窄栏切换和销毁",async t=>{
  const dir=kitFor(t);
  const browser=await require("playwright")[process.env.ORBIT_BROWSER].launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:1152,height:940}});
  await page.route("**/*",route=>{
    const name=new URL(route.request().url()).pathname.slice(1);
    if(!name)return route.fulfill({contentType:"text/html",body:'<!doctype html><meta charset="utf-8"><body><span class="stage s2">外部</span><form></form><table><tbody><tr><td></td></tr></tbody></table>'});
    if(!/^(original\/)?[a-z-]+\.mjs$/.test(name))return route.abort();
    return route.fulfill({contentType:"text/javascript",path:path.join(dir,name)});
  });
  await page.goto("http://example.test/");
  const result=await page.evaluate(async()=>{
    const {mount,embedBusiness,bindBusinessForm}=await import("/index.mjs");
    const form=document.querySelector("form"),events=[],submitted=[],lifecycle=[];
    const external=document.querySelector("body>.stage");
    const symbol=Symbol.for("orbit.native.integrity");
    function use(id,props={},parent=document.body,render=embedBusiness){
      const host=document.createElement("div");
      parent.append(host);
      const part=render(id,host,{...props,onEvent:(type,detail)=>events.push([type,detail])});
      lifecycle.push(part);
      return part;
    }
    const externalStyle=()=>[getComputedStyle(external).display,getComputedStyle(external,"::before").content];
    const before=externalStyle(),count=document.adoptedStyleSheets.length;
    const matrix=use("ui-matrix",{editable:true,required:true,minTotal:2,dimensions:[{name:"qty",label:"需求",value:2}]},form);
    const price=use("ui-field",{type:"money",name:"fee",label:"金额",value:1.25,submitUnit:"cents"},form);
    use("ui-select",{name:"owner",label:"负责人",choices:["张","李"]},form);
    use("ui-filters",{search:{},select:{}});
    use("ui-filters",{search:{},select:{}});
    const binder=bindBusinessForm(form,{onSubmit(data){submitted.push(Object.fromEntries(data))}});
    const input=matrix.root.querySelector("input");
    input.value=0;
    input.dispatchEvent(new InputEvent("input",{bubbles:true}));
    form.requestSubmit();
    const invalid=[!form.checkValidity(),binder.dirty(),input.validationMessage,submitted.length];
    form.reset();
    await Promise.resolve();
    const reset=[form.checkValidity(),!binder.dirty(),matrix.root.querySelector("output").value];
    form.requestSubmit();
    await Promise.resolve();
    const status=use("ui-status",{stage:2,label:"完成"},document.querySelector("td"));
    const row={id:5,title:"值班申请",status:{stage:1,label:"待处理"},actions:[{action:"approve",label:"确认"},{action:"link",label:"关联",readOnly:true}],
      dimensions:[{label:"班次",requiredQty:8,availableQty:5}]};
    const table={rows:[row],columns:[{key:"title",label:"申请"},{key:"status",kind:"status",label:"状态"},
      {kind:"matrix",props:r=>({dimensions:r.dimensions})},{kind:"actions",props:r=>({actions:r.actions})}]};
    const pairs=[];
    for(const [id,props,selectors] of [
      ["ui-table",table,["table","td",".stage",".orbit-cells",".orbit-actions button"]],
      ["ui-field",{label:"数值",value:0},["label","input"]],
      ["ui-status",{stage:2,label:"完成"},[".stage"]],
      ["ui-ranking",{items:[{id:1,sku:"A",amount:1,qty:1}]},[".ranked button"]]
    ]) {
      const native=use(id,props), full=use(id,props,document.body,mount);
      for(const selector of selectors){
        const styles=part=>{
          const el=part.root.querySelector(selector);
          if(!el) throw Error("Missing "+selector);
          const css=getComputedStyle(el);
          return [css.display,css.color,css.backgroundColor,css.padding,css.fontSize,css.gap,css.borderRadius,css.lineHeight,
            getComputedStyle(el,"::before").width];
        };
        pairs.push([selector,styles(native),styles(full)]);
      }
    }
    const after=externalStyle();
    const checks=[status.root[symbol](),getComputedStyle(status.root.querySelector(".stage"),"::before").width,
      price.root.querySelector("input").form===form,document.adoptedStyleSheets.length-count];
    const workflow=use("ui-table",{view:"queue",rows:[row]});
    const click=key=>workflow.root.querySelector('[data-shop="'+key+'"]').click();
    click("approve");
    workflow.update({readOnly:true});
    click("link");
    const denied=!workflow.root.querySelector('[data-shop="approve"]');
    const flows=[];
    for(const view of ["gallery","queue","picking","timeline"]){
      const r={...row,time:"2026-01-01",pictureHTML:()=>'<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="5"></circle></svg>'};
      workflow.update({view,rows:[r,{...r,id:6}],readOnly:false});
      const root=workflow.root, action=root.querySelector(".orbit-actions");
      for(const width of [780,300]){
        root.parentElement.style.width=width+"px";
        const record=root.querySelector(".orbit-record");
        flows.push([view,width,record.scrollWidth<=record.clientWidth+1,action.getBoundingClientRect().bottom<=record.getBoundingClientRect().bottom+1,
          getComputedStyle(action).gridRowStart]);
      }
    }
    const real=workflow.root.querySelector(".orbit-actions");
    checks.push(workflow.root[symbol](new WeakMap(),real));
    const copy=real.cloneNode(true);
    real.replaceWith(copy);
    checks.push(workflow.root[symbol](new WeakMap(),copy));
    const ids=[...document.querySelectorAll("[id]")].map(x=>x.id);
    document.adoptedStyleSheets.at(-1).insertRule(".changed{opacity:.7}");
    checks.push(status.root[symbol]());
    binder.destroy();
    for(const part of lifecycle)part.destroy();
    checks.push(status.root[symbol](),document.adoptedStyleSheets.length-count);
    return {before,after,invalid,reset,submitted,checks,pairs,events,denied,flows,ids};
  });
  assert.deepEqual(result.after,result.before);
  assert.deepEqual(result.invalid,[true,true,"合计不能低于 2",0]);
  assert.deepEqual(result.reset,[true,true,"合计 2"]);
  assert.deepEqual(result.submitted,[{fee:"125",owner:"0",qty:"2"}]);
  assert.deepEqual(result.checks,[true,"6px",true,1,true,false,false,false,0]);
  for(const [selector,native,full] of result.pairs)assert.deepEqual(native,full,selector);
  assert.equal(result.denied,true);
  assert.deepEqual(result.events.slice(-2),[["request",{id:5,action:"approve",value:"5"}],["navigate",{action:"link",value:"5"}]]);
  assert.equal(new Set(result.ids).size,result.ids.length);
  for(const [view,width,fit,actions,order] of result.flows){
    assert.ok(fit&&actions,view+" at "+width);
    if(width<520)assert.equal(order,"auto",view);
  }
});

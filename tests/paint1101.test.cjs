"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),path=require("node:path");
const root=process.env.TEST_COMPOSER_DIR||path.resolve(__dirname,"../saas-ui-composer");
const lib=id=>require(path.join(root,"scripts",id));
const brief={version:"1.10.1",goal:"复查逐日数量并查阅相关记录",access:"local",scopes:{
  趋势:{id:"dates",task:"切换对比逐日趋势",primary:true,fields:{time:"日",metric:"数量",baseline:"上期"},
    grain:"day",count:14,optionCount:2,nonNegative:true}
}};
const vision={theme:"fleet",surface:"teal",answer:{key:"dates",value:"metric",compare:"baseline",action:true},
  sizing:{space:12,controlHeight:41,controlRadius:7}};
const engine=process.env.ORBIT_BROWSER;
test("1101 从实际挂载位置取色与尺寸，核对绘制结果和同一次选择的独立期望",{skip:!engine},async t=>{
  const b=await require("playwright")[engine].launch({executablePath:process.env[engine.toUpperCase()+"_PATH"]});
  t.after(()=>b.close());
  const page=await b.newPage({viewport:{width:1080,height:850},reducedMotion:"reduce"});
  const {plan,css}=lib("design").design(brief,vision);
  await page.setContent(`<!DOCTYPE html><main class="o-page"><section data-o-region="dates" class="o-panel">
    <strong data-o-value="metric">12</strong> <span data-o-value="baseline">5</span>
    <button data-o-next data-o-action-id="private-B" class="o-action">查阅</button>
    <div id="tabs" style="--control-h:47px;--control-radius:2px;--space:9px"></div>
    <div id="graph" style="--accent:#325499"></div>
  </section></main>`);
  await page.addStyleTag({content:css});
  await page.addScriptTag({content:lib("offline-controls.cjs")(["ui-trend","ui-segment"])});
  await page.addScriptTag({content:lib("page-plan").bundle(plan.page)});
  const mounted=await page.evaluate(()=>{
    const el=q=>document.querySelector(q);
    OrbitMount("ui-segment",el("#tabs"),{items:[{value:0,label:"甲"},{value:1,label:"乙"}],value:0,
      appearance:{radius:5},tokens:{ink:"#202324"}});
    const days=["private-A","private-B"].map((id,i)=>({id,label:"D"+i,previousLabel:"P"+i}));
    const metric={title:"数量",values:[0,12],previous:[17,5]};
    OrbitMount("ui-trend",el("#graph"),{days,metrics:[metric],showToolbar:false,selectedReadout:"top",onEvent(type,{id}){
      if(type!=="select")return;
      const index=days.findIndex(d=>d.id===id);
      el("[data-o-value=metric]").textContent=metric.values[index];
      el("[data-o-value=baseline]").textContent=metric.previous[index];
      el("[data-o-next]").dataset.oActionId=id;
    }});
    const tabs=el("#tabs [data-orbit-item]").shadowRoot,frame=tabs.querySelector(".original-root");
    const line=el("#graph [data-orbit-item]").shadowRoot.querySelector(".plot path[stroke]");
    const button=getComputedStyle(tabs.querySelector("[aria-pressed=true]"));
    return [frame.dataset.mode,button.color,button.minHeight,button.borderRadius,
      getComputedStyle(frame).getPropertyValue("--orbit-spacing"),getComputedStyle(line).stroke];
  });
  assert.deepEqual(mounted,["light","rgb(32, 35, 36)","47px","5px","9px","rgb(50, 84, 153)"]);
  await page.setViewportSize({width:390,height:844});
  await page.locator("#graph [data-shop=day]").first().click();
  const sample=await page.evaluate(()=>{
    const dates={values:{metric:0,baseline:17},selectedId:"private-A",actionId:"private-A",point:{current:0,previous:17}};
    const read=(props={})=>OrbitCheck({expect:{dates:{...dates,...props}}});
    const initial=read(),issues=(props)=>read(props).intent.issues.map(i=>i.code);
    const change=(el,prop,value)=>{
      const before=el.style.cssText;
      el.style.setProperty(prop,value,"important");
      const codes=issues();
      el.style.cssText=before;
      return codes;
    };
    const el=q=>document.querySelector(q),graph=el("#graph [data-orbit-item]").shadowRoot;
    const tests={
      "variable-control-h":change(el("main"),"--control-h","initial"),
      "variable-brand":change(el("main"),"--brand","#f00"),
      "paint-canvas":change(el("main"),"background-color","#f00"),
      "paint-primary":change(el(".o-action"),"background-color","#f00"),
      "paint-accent":change(el("strong"),"color","#801133"),
      "paint-compare":change(graph.querySelector(".plot path[stroke-dasharray]"),"stroke","#f00"),
      "verify-value-baseline":issues({values:{baseline:"18"}}),
      "verify-point-current":issues({point:{current:2}}),
      "verify-point-previous":issues({point:{previous:16}}),
      "verify-actionId":issues({actionId:"private-B"}),
      "invalid-expectation":issues({point:{other:0}})
    };
    const plan=OrbitPage.current()??OrbitPagePlan;
    el("main").style.setProperty("--brand","#f00");
    const old=OrbitIntent198({...plan,intent:{...plan.intent,productVersion:"1.10.0"}},initial.reuse);
    return {tests,initial:initial.intent,old:old.issues,reuse:initial.reuse.mounted};
  });
  assert.deepEqual(sample.initial.issues,[]);
  assert.equal(sample.initial.verification.status,"matched");
  assert.equal(sample.reuse.filter(r=>r.visible&&r.integrity).length,2);
  for(const [code,issues] of Object.entries(sample.tests))assert.ok(issues.includes(code),code+" / "+issues);
  assert.deepEqual(sample.old,[]);
  assert.ok(!JSON.stringify(sample).includes("private-"));
});

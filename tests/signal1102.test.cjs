"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),path=require("node:path");
const root=process.env.TEST_COMPOSER_DIR||path.resolve(__dirname,"../saas-ui-composer");
const lib=id=>require(path.join(root,"scripts",id));
const engine=process.env.ORBIT_BROWSER;
const brief={version:"1.10.2",goal:"复核每日完成量与目标，定位选中的记录",access:"local",scopes:{
  变化:{id:"change",task:"对比逐日变化",primary:true,fields:{time:"日",metric:"完成量",baseline:"目标"},
    grain:"day",count:14,nonNegative:true}
}};
const proposal={theme:"fleet",answer:{key:"change",value:"metric",compare:"baseline",action:true}};
test("1102 样式溯源区分底色、图层与原件，装饰不写入内容，不冒充纯色对比",{skip:!engine},async t=>{
  const b=await require("playwright")[engine].launch({executablePath:process.env[engine.toUpperCase()+"_PATH"]});
  t.after(()=>b.close());
  const p=await b.newPage({viewport:{width:1050,height:840},reducedMotion:"reduce",offline:true});
  const {plan,css}=lib("design").design(brief,proposal);
  assert.equal(plan.page.intent.productVersion,"1.10.2");
  await p.setContent(`<!DOCTYPE html><main class="o-page"><section class="o-panel" data-o-region="change">
    <div id="hero" data-o-custom="private-mark" data-o-own>
      <b data-o-value="metric">private-result</b> <span data-o-value="baseline">14</span>
      <button data-o-next data-o-action-id="private-id">查看</button>
      <svg width="15" height="15" viewBox="0 0 15 15"><circle cx="7" cy="7" r="6" fill="green"/></svg>
    </div>
    <div id="chart" style="--accent:#8155c2"></div>
  </section></main>`);
  await p.addStyleTag({content:css});
  await p.addStyleTag({content:`
    #hero{background:white;position:relative;padding:10px}
    #hero::before{content:"";position:absolute;inset:0;pointer-events:none;background-image:url("data:image/svg+xml,%3Csvg%3Eprivate-image%3C/svg%3E")}
    #hero::after{content:"private-words";display:none;background-image:linear-gradient(red,blue)}
    #hero b{font:700 32px/1.3 sans-serif;color:#fff}
    #hero span{font:14px/1.5 sans-serif}
    #hero button{background:linear-gradient(red,blue);font-size:17px}
  `});
  await p.addScriptTag({content:lib("offline-controls.cjs")(["ui-trend"])});
  await p.addScriptTag({content:lib("page-plan").bundle(plan.page)});
  const result=await p.evaluate(()=>{
    const q=s=>document.querySelector(s),el=q("#hero"),line="#chart [data-orbit-item]";
    OrbitMount("ui-trend",q("#chart"),{days:[{id:"a",label:"甲"},{id:"b",label:"乙"}],
      metrics:[{title:"private-label",values:[11,20],previous:[9,17]}],showToolbar:false,selectedReadout:"top"});
    const first=OrbitCheck(),plan=OrbitPage.current()??OrbitPagePlan;
    const legacy=OrbitIntent198({...plan,intent:{...plan.intent,productVersion:"1.10.1"}},first.reuse);
    const path=q(line).shadowRoot.querySelector(".plot path[stroke]");
    const lineColor=getComputedStyle(path).stroke;
    path.style.setProperty("stroke","#ff0011","important");
    const bad=OrbitCheck().intent.issues.map(x=>x.code);
    el.style.display="none";
    const hidden=OrbitCheck().intent.observed.paint;
    return {paint:first.intent.observed.paint,ratios:first.intent.observed.typography,issues:first.intent.issues,
      old:legacy.observed.paint!==undefined,oldContrast:legacy.issues.map(x=>x.code),lineColor,bad,hidden};
  });
  assert.equal(result.old,false);
  assert.ok(result.oldContrast.includes("contrast-metric"));
  assert.deepEqual(result.issues,[]);
  const sample=role=>result.paint.find(x=>x.role===role);
  assert.ok(sample("region"));
  assert.equal(sample("custom").graphic,"svg");
  assert.equal(sample("figure").owned,true);
  assert.equal(sample("figure").size,32);
  assert.equal(sample("figure").backdrop,"rgb(255, 255, 255)");
  assert.deepEqual(sample("figure").layers,["before-image"]);
  assert.equal(result.ratios.find(x=>x.field==="metric").contrast,null);
  assert.equal(sample("action").size,17);
  assert.ok(sample("action").layers.includes("gradient"));
  assert.equal(sample("component").id,"ui-trend");
  assert.equal(sample("component").graphic,"svg");
  assert.equal(sample("component").stroke,result.lineColor);
  assert.equal(result.lineColor,"rgb(129, 85, 194)");
  assert.ok(result.bad.includes("paint-accent"));
  assert.equal(result.hidden.some(x=>x.role==="figure"||x.role==="custom"),false);
  assert.ok(!/private-|data:image|url\(/i.test(JSON.stringify(result)));
});

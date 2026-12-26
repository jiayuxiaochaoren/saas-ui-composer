// Exercise the same records via strands, calendar samples, tiles and task views.
"use strict";
const assert=require("node:assert/strict");
const {pathToFileURL}=require("node:url");
const {resolve}=require("node:path");
const kit=require("playwright");
const {seed,workdays}=require("../demo/weft-data.js");
const tasks=seed().tasks.filter(t=>t.project==="p1");
const url=pathToFileURL(resolve(__dirname,"../saas-ui-composer/assets/project.html")).href;
const engine=process.env.ENGINE||"chromium";
const sorted=ids=>ids.sort().join(",");
(async()=>{
  const browser=await kit[engine].launch({executablePath:process.env[engine.toUpperCase()]});
  try{
    const p=await browser.newPage({viewport:{width:1536,height:960},reducedMotion:"reduce"});
    const errors=[];
    p.on("pageerror",e=>errors.push(e.message));
    p.setDefaultTimeout(3800);
    const el=selector=>p.locator(selector),click=selector=>el(selector).click();
    const boardIDs=()=>el(".task-card").evaluateAll(rows=>rows.map(n=>n.dataset.key));
    const activeId=()=>el("#box[open]").getAttribute("data-id");
    await p.goto(url+"?view=A&compare=C#board");
    const ids=sorted(tasks.map(t=>t.id));
    assert.equal(sorted(await boardIDs()),ids);
    for(const sel of [".strand",".swatch"]){
      assert.equal(sorted(await el(sel).evaluateAll(nodes=>nodes.map(n=>n.dataset.key))),ids);
    }
    // A horizontal stroke has no bounding-box height. Its paint must not use objectBoundingBox.
    const hits=await p.evaluate(()=>[...document.querySelectorAll(".strand")].map(n=>{
      const path=n.querySelector("path"),point=path.getPointAtLength(17);
      const loc=new DOMPoint(point.x,point.y).matrixTransform(path.getScreenCTM());
      return {key:n.dataset.key,x:loc.x,y:loc.y,hit:document.elementFromPoint(loc.x,loc.y)?.closest(".strand")?.dataset.key};
    }));
    assert.ok(await el("#silk0").getAttribute("gradientUnits")==="userSpaceOnUse");
    for(const h of hits)assert.equal(h.hit,h.key);
    const spot=hits.find(h=>h.key==="SN-111");
    await p.mouse.move(spot.x,spot.y);
    assert.equal(await el('.swatch.lit[data-id="SN-111"]').count(),1);
    assert.equal(await el('.task-card.lit[data-key="SN-111"]').count(),1);
    await p.mouse.click(spot.x,spot.y);
    assert.equal(await activeId(),"SN-111");
    await p.keyboard.press("Escape");
    await el('.strand[data-id="SN-114"]').focus();
    await p.keyboard.press("Enter");
    assert.equal(await activeId(),"SN-114");
    await p.keyboard.press("Escape");
    await click('.swatch[data-id="SN-106"]');
    assert.equal(await activeId(),"SN-106");
    await p.keyboard.press("Escape");
    await click('.ports [data-field=group][data-id="0"]');
    assert.equal(sorted(await boardIDs()),sorted(tasks.filter(t=>t.group===0).map(t=>t.id)));
    await click('[data-act=view][data-id=B]');
    await click('[data-act=second][data-id=A]');
    assert.equal(await el(".graphic[data-variant=A]").count(),1);
    assert.equal((await boardIDs()).length,4);
    await click('#chips [data-act=clear]');
    const day="2026-09-15",sample=tasks.filter(t=>workdays(t.start,t.end).includes(day));
    const hours=sample.reduce((sum,t)=>sum+t.hours/workdays(t.start,t.end).length,0);
    const dayButton=el('.ridge button[data-id="'+day+'"]');
    assert.ok((await dayButton.getAttribute("aria-label")).includes(hours+" h"));
    await dayButton.click();
    assert.equal(sorted(await boardIDs()),sorted(sample.map(t=>t.id)));
    await click('[data-act=route][data-id=deps]');
    assert.equal(await el(".node").count(),sample.length);
    await p.reload();
    assert.equal(await el(".node").count(),sample.length);
    await click('#chips [data-act=clear]');
    await click('.node[data-id="SN-115"]');
    await click('.graph-box header [data-act=task]');
    assert.equal(await activeId(),"SN-115");
    await click('#box [data-act=locate][data-route=gantt]');
    assert.equal(await el(".ws-job.located").getAttribute("data-key"),"SN-115");
    await click('.ws-job.located .ws-job-name');
    await click('#box [data-act=locate][data-route=deps]');
    assert.equal(await el('.node[aria-pressed=true]').getAttribute("data-id"),"SN-115");
    await click('[data-act=route][data-id=gantt]');
    const bar=await el('.ws-band[data-id="SN-111"]').boundingBox();
    await p.mouse.move(bar.x+bar.width/2,bar.y+bar.height/2);
    await p.mouse.down();
    await p.mouse.move(bar.x+bar.width*.75,bar.y+bar.height/2,{steps:8});
    await p.mouse.up();
    await el('form[data-kind=confirm]').waitFor();
    assert.match(await el("#box").innerText(),/顺延 3 项/);
    await p.keyboard.press("Escape");
    await click('[data-act=route][data-id=board]');
    if(engine==="chromium"){
      await el('.task-card[data-key="SN-114"]').dragTo(el('.lane[data-status=doing] header'));
      await el('.lane[data-status=doing] [data-key="SN-114"]').waitFor();
      assert.equal(await el('.ports [data-id=doing] b').innerText(),"5");
    }
    const touch=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:"reduce"});
    touch.on("pageerror",e=>errors.push(e.message));
    touch.setDefaultTimeout(4000);
    await touch.goto(url+"?view=C&compare=B#board");
    await touch.tap('.swatch[data-id="SN-106"]');
    assert.equal(await touch.locator("#box[open]").getAttribute("data-id"),"SN-106");
    await touch.tap("#box header [data-act=close]");
    await touch.tap('.sw-owner[data-id=u2]');
    await touch.tap('.lane[data-status=doing] .card-hit');
    await touch.tap('[data-act=locate][data-route=gantt]');
    assert.equal(await touch.locator(".ws-job.located").getAttribute("data-key"),"SN-110");
    for(const w of [320,390,640,768,921,1024,1120,1121,1280,1440,1920,2560,3440]){
      await p.setViewportSize({width:w,height:940});
      await p.goto(url+"?view=C&compare=B#board");
      await p.evaluate(()=>document.fonts.ready);
      const issues=await p.evaluate(()=>[...document.querySelectorAll("body,.graphic,.variants,.title-wrap,.sw-owner,.lane,.card-hit,.routes,.ridge,#top,#tools,#graphics")].filter(n=>n.scrollWidth>n.clientWidth+2).map(n=>n.className||n.id||n.nodeName));
      assert.deepEqual(issues,[],"Width "+w+" "+issues);
    }
    assert.deepEqual(errors,[]);
    console.log(engine,"Weft · chart hit testing, keyboard, cross-view filtering, dependency selection, drag, touch, 13 widths passed");
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});

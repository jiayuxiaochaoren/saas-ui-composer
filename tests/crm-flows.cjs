// Run against an isolated local browser context. Keep the sample store outside the user's session.
"use strict";
const assert=require("node:assert/strict");
const path=require("node:path");
const {pathToFileURL}=require("node:url");
const engine=process.env.ENGINE||"chromium";
const url=pathToFileURL(process.env.CRM_FILE||path.resolve(__dirname,"../saas-ui-composer/assets/crm.html")).href;
async function exercise(browser,width){
  const phone=width<800,errors=[];
  const page=await browser.newPage({viewport:{width,height:920},hasTouch:phone,isMobile:phone,reducedMotion:"reduce"});
  page.setDefaultTimeout(3200);
  page.on("pageerror",e=>errors.push(e.message));
  page.on("request",r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  const one=s=>page.locator(s).first();
  const click=s=>phone?one(s+":visible").tap():one(s+":visible").click();
  const act=(name,root="")=>click(root+'[data-act="'+name+'"]');
  const submit=id=>click('button[form="'+id+'"]');
  const fill=async (form,values)=>{
    for(const [k,v] of Object.entries(values))await one("#"+form+' [name="'+k+'"]').fill(v);
  };
  const nav=async key=>{
    if(phone)await act("sidebar","#top ");
    await click('#rail nav [data-id="'+key+'"]');
    assert.equal(await page.evaluate(()=>C.route.page),key);
  };
  const close=()=>click("#dialog button[data-act=close]");
  const initial=async()=>page.evaluate(()=>[C.db.customers.length,C.db.contracts.length,C.db.payments.length,C.db.tasks.filter(t=>t.date===C.db.today&&!t.done).length]);
  try{
    await page.goto(url+"#overview");
    assert.deepEqual(await initial(),[28,35,33,6]);
    await act("cs-period");
    await click('.cs-point[data-id="1"]');
    assert.match(await one(".cs-read").innerText(),/874,000/);
    await click('[data-act=cs-period][data-id="1"]');
    assert.equal(await page.locator(".cs-point").count(),8);
    await act("cs-task");
    await act("ct-call","#dialog ");
    await fill("ct-edit",{note:"确认试点，明天评估报价。"});
    await close();
    await act("cs-task");
    await act("ct-call","#dialog ");
    assert.equal(await one("#ct-edit textarea").inputValue(),"确认试点，明天评估报价。");
    await one("#ct-edit [name=again]").check();
    await fill("ct-edit",{title:"评估报价",date:"2026-06-18",time:"09:30"});
    // A different employee cannot block scheduling, but the same owner and time conflict.
    await page.evaluate(()=>C.db.tasks.push({id:"collision",customer:"KH001",owner:"林悦",date:C.db.today,time:"09:30",done:false,title:"会议"}));
    await submit("ct-edit");
    assert.match(await one("#dialog .notice").textContent(),/已有安排/);
    await page.evaluate(()=>C.db.tasks.pop());
    await fill("ct-edit",{date:"2026-06-19",time:"11:15"});
    await submit("ct-edit");
    assert.equal((await initial())[3],5);
    assert.equal(await page.evaluate(()=>C.next("KH001","SJ001").title),"评估报价");
    await nav("customers");
    if(phone)await act("ac-pick");
    assert.match(await one(".ac-timeline").innerText(),/确认试点/);
    await nav("leads");
    await act("ac-lead");
    await fill("ac-editor",{name:"溪山智能装备",contact:"徐航",phone:"13900003210",city:"杭州",industry:"制造",note:"采购研发套件"});
    await submit("ac-editor");
    const lead=await page.evaluate(()=>C.route.id);
    await click('[data-act=ac-convert][data-id="'+lead+'"]');
    await one('#ac-editor [name=deal]').check();
    await submit("ac-editor");
    const customer=await page.evaluate(()=>C.route.id);
    assert.equal(await one("#cp-deal-form [name=customer]").inputValue(),customer);
    await fill("cp-deal-form",{title:"研发团队首期授权",amount:"120000.50"});
    await submit("cp-deal-form");
    await act("cp-move","#dialog ");
    await one('#cp-move-form [name=to]').selectOption("4");
    await submit("cp-move-form");
    assert.equal(await page.evaluate(()=>C.db.contracts[0].customer),customer);
    await act("cp-pay","#dialog ");
    await fill("cp-pay-form",{amount:"120001"});
    await submit("cp-pay-form");
    assert.equal(await page.evaluate(()=>C.remaining(C.db.contracts[0])),120000.5);
    await fill("cp-pay-form",{amount:"50000.25",note:"首期款"});
    await submit("cp-pay-form");
    assert.equal(await page.evaluate(()=>C.remaining(C.db.contracts[0])),70000.25);
    await nav("overview");
    assert.match(await one(".cs-main").innerText(),/1,629,000.50/);
    assert.match(await one(".cs-kpi[data-id=payments]").innerText(),/1,327,000.25/);
    if(await page.locator("#top .xg-editions").count()){
      const snapshot=await page.evaluate(()=>JSON.stringify(C.db));
      for(const edition of ["original","library"]){
        await click('#top [data-edition="'+edition+'"]');
        assert.equal(await page.evaluate(()=>JSON.stringify(C.db)),snapshot);
        assert.match(await one(".cs-main").innerText(),/1,629,000.50/);
        assert.match(await one(".cs-kpi[data-id=payments]").innerText(),/1,327,000.25/);
      }
    }
    await one("#crm-scope").selectOption("林悦");
    assert.match(await one(".cs-main").innerText(),/646,000.50/);
    await one("#crm-scope").selectOption("");
    await act("search","#top ");
    await one("#crm-query").fill("溪山智能装备");
    await act("crm-result");
    assert.equal(await page.evaluate(()=>C.route.id),customer);
    await nav("team");await act("cr-goals");
    await one("#cr-goals input").fill("570000");await submit("cr-goals");
    await nav("overview");assert.match(await one(".cs-main").innerText(),/2,000,000/);
    await act("settings","#top ");await click('[data-act=crm-theme][data-id=glass]');await close();
    assert.equal(await page.evaluate(()=>document.documentElement.dataset.palette),"glass");
    assert.deepEqual(await initial(),[29,36,34,5]);
    const stored=await page.evaluate(()=>!C.ui.transient);
    if(stored){
      await page.reload();
      assert.deepEqual(await initial(),[29,36,34,5]);
      assert.equal(await page.evaluate(()=>C.remaining(C.db.contracts[0])),70000.25);
    }
    await page.goto(url+"?labFrame=1#overview");
    assert.deepEqual(await initial(),[28,35,33,6]);
    await page.goto(url+"?access=read#overview");
    assert.equal(await page.locator("[data-act=cs-new]").count(),0);
    await act("cs-task");assert.equal(await page.locator("#dialog [data-act=ct-call]").count(),0);
    await close();await nav("pipeline");
    assert.equal(await page.locator("[data-act=cp-move]").count(),0);
    assert.deepEqual(errors,[]);
    console.log(engine,width,"lead to receipt, appointments, drafts, scope, goals, theme, read-only and preview isolation passed");
  }finally{await page.close()}
}
(async()=>{
  const b=await require("playwright")[engine].launch({executablePath:process.env[engine.toUpperCase()]});
  try{for(const width of [1440,390,320])await exercise(b,width)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

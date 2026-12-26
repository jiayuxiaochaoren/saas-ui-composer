// Run with the same Playwright installation as tests/themes.cjs. No remote dependencies.
const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { once } = require("node:events");
const playwright = require("playwright");
const assets = path.resolve(__dirname,"../saas-ui-composer/assets");
const server = http.createServer((req,res)=>{
  const file = req.url.split("?")[0].slice(1);
  if (!/^[a-z]+\.html$/.test(file) || !fs.existsSync(path.join(assets,file))) return res.writeHead(404).end();
  res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});
  fs.createReadStream(path.join(assets,file)).pipe(res);
});
async function run(){
  server.listen(0,"127.0.0.1");
  await once(server,"listening");
  const engine=process.env.ENGINE||"chromium";
  const browser=await playwright[engine].launch({executablePath:process.env[engine.toUpperCase()]});
  try{
    const page=await browser.newPage({viewport:{width:1600,height:950},reducedMotion:"no-preference"});
    page.setDefaultTimeout(6000);
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    page.on("console",m=>{if(m.type()==="error") errors.push(m.text())});
    const address="http://127.0.0.1:"+server.address().port+"/orbit.html";
    const panel=id=>'[data-slot="'+id+'"]';
    const loc=key=>page.locator(panel("A")+' [data-key="'+key+'"]');
    const click=name=>page.locator('[data-tl="'+name+'"]').first().click();
    const doc=id=>page.frameLocator(panel(id)+" iframe");
    const ready=()=>page.waitForFunction(()=>document.querySelectorAll(".tl-ready").length===2);
    const settled=()=>page.waitForFunction(()=>[...document.querySelectorAll(".tl-pane")].every(slot=>{
      const root=slot.querySelector("iframe").contentDocument.documentElement;
      return root.hasAttribute("data-lab-frame") && ["style","emphasis"].every(k=>root.dataset[k]===slot.querySelector('[data-key="'+k+'"]').value);
    }));
    const result=async(label)=> {
      const rows=await page.locator(".la-result").allInnerTexts();
      if(rows.some(r=>r.includes("处偏低"))) console.log(label,await page.locator(".la-result details p").allTextContents());
      console.log(label,rows.map(x=>x.split("\n").slice(0,4).join(" ")).join(" / "));
      assert.equal(await page.locator(".la-result .la-low").count(),0,label+" low-contrast samples");
      assert.ok(rows.length>0 && rows.every(r=>r.includes("抽检")),label+" sample missing");
    };
    await page.goto(address+"?tool=lab");
    await ready();await settled();
    await doc("A").locator('[data-interval="30"]').click();
    // Opting in should visibly change the content, never reload either frame.
    assert.equal(await loc("expression").locator("option").count(),14);
    assert.equal(await loc("style").locator("option").count(),6);
    const appearance=async id=>doc(id).locator("html").evaluate(root=>{
      const read=selector=>getComputedStyle(root.querySelector(selector));
      return [read(".metric .value").fontFamily,read(".trend path[stroke]").strokeWidth,
        read(".metric").borderRadius,root.style.getPropertyValue("--expr-weight")];
    });
    const initial=[await appearance("A"),await appearance("B")];
    for(const [lang,font,line] of [["brand",/Georgia/,"2.5px"],["productivity",/monospace/,"1.5px"]]) {
      await loc("expression").selectOption(lang);
      await doc("A").locator(`html[data-lab-expression="${lang}"]`).waitFor();
      const selected=await appearance("A");
      assert.match(selected[0],font);
      assert.equal(selected[1],line);
      assert.notEqual(selected[2],initial[0][2]);
      assert.deepEqual(await appearance("B"),initial[1]);
    }
    await loc("expression").selectOption("");
    await doc("A").locator("html:not([data-lab-expression])").waitFor();
    assert.deepEqual(await appearance("A"),initial[0]);
    await click("clone");
    await loc("style").selectOption("industrial");
    await loc("emphasis").selectOption("dual");
    await settled();
    assert.equal(await doc("A").locator('[data-interval="30"]').getAttribute("aria-pressed"),"true");
    assert.equal(await doc("B").locator('[data-interval="15"]').getAttribute("aria-pressed"),"true");
    for(const [id,radius] of [["A","6px"],["B","20px"]]){
      const first=doc(id).locator(".metric").first();
      assert.equal(await first.evaluate(el=>getComputedStyle(el).borderTopLeftRadius),radius);
    }
    await loc("theme").selectOption("amber");
    await loc("area").fill("18");
    await loc("saturation").fill("68");
    await page.waitForFunction(()=>document.querySelector("iframe").contentDocument.documentElement.style.getPropertyValue("--emphasis-saturation")==="68%");
    await click("save");
    await page.fill(".tl-form input","青岚 <试色>");
    await page.click(".tl-confirm");
    await click("use-B");await settled();
    for(const kind of ["css","json"]){
      const [dl]=await Promise.all([page.waitForEvent("download"),click(kind)]);
      const text=fs.readFileSync(await dl.path(),"utf8");
      if(kind==="css") assert.match(text,/--emphasis-area: 18%/);
      else {const data=JSON.parse(text);assert.equal(data.saturation,68);assert.equal(data.style,"industrial")}
    }
    await page.reload();await ready();
    await click("library");
    assert.equal(await page.textContent(".tl-saved b"),"青岚 <试色>");
    await click("use-B");await settled();
    await click("remove");await click("remove");
    await click("dismiss");
    await click("still");
    await page.waitForFunction(()=>[...document.querySelectorAll("iframe")].every(f=>f.contentDocument.body.inert && f.inert && getComputedStyle(f).filter.includes("grayscale")));
    await page.waitForTimeout(420);
    await result("静态首屏");
    await page.locator(".la-questions input").first().check();
    await click("still");await page.waitForTimeout(400);
    assert.equal(await page.locator(".la-samples button").count(),12);
    await page.locator('.la-samples [data-state="异常"]').first().click();
    assert.equal(await page.locator('.la-samples [data-state="已恢复"]').count(),1);
    await click("recommend");
    const cases=await page.locator("#tl-scene option").evaluateAll(all=>all.map(el=>el.value));
    assert.equal(cases.length,41);
    assert.equal(cases.filter(k=>k.startsWith("crm")).length,11);
    assert.ok(["components","launch","finance","financeBudget","financeAssets"].every(id=>cases.includes(id)));
    for(const key of cases){
      await page.selectOption("#tl-scene",key);
      await ready();await settled();
      await page.waitForTimeout(330);
      await page.click(".la-reset");
      await result(key);
      const orbitPages = { orbit:"回款概览", ledger:"回款明细", pipeline:"销售管道", schedule:"跟进日程", renewal:"续费跟进" };
      if (orbitPages[key]) assert.ok((await doc("A").locator("h1").first().innerText()).includes(orbitPages[key]));
      assert.ok(await doc("A").locator("h1").first().innerText());
      assert.equal(await doc("A").locator("h1").first().innerText(),await doc("B").locator("h1").first().innerText());
      if(key==="home") assert.equal(await loc("emphasis").inputValue(),"glow");
      if(key==="timeline") assert.equal(await loc("emphasis").inputValue(),"series");
      if(key==="beds") assert.equal(await loc("emphasis").inputValue(),"muted");
      if (key.startsWith("crm")) {
        const selected = await page.locator("#tl-scene option:checked").textContent();
        assert.equal(await doc("A").locator("h1").first().innerText(),selected.split(" · ").pop());
        const strategy = {crm:"feature", crmCustomers:"micro", crmReports:"dual"}[key];
        if(strategy) assert.equal(await loc("emphasis").inputValue(),strategy);
      }
    }
    await click("dismiss");
    for (const width of [2560,1440,1140,1024,768,390,320]){
      await page.setViewportSize({width,height:850});
      await page.waitForTimeout(150);
      const spills=await page.evaluate(()=>[...document.querySelectorAll("#theme-lab,.tl-bar,.tl-modes,.tl-tools,.tl-base,.tl-views,.tl-screen,.tl-pane,.tl-panes")].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2&&!el.matches(".tl-screen")).map(el=>[el.className,el.scrollWidth-el.clientWidth]));
      assert.deepEqual(spills,[],String(width)+" "+JSON.stringify(spills));
    }
    await click("B");
    assert.ok(await page.isVisible(panel("B")));
    await click("exit");
    for (const [key, field, label] of [
      ["finance","currency","预算与实际支出对照"],
      ["crm","time","跟进时间线"],
      ["agent","receipt","执行回执"],
      ["collaboration","dependency","甘特图依赖线"],
    ]) {
      await page.goto(address+"?tool=planner&scene="+key);
      const recipe=page.locator("#result .recipe");
      assert.ok((await recipe.innerText()).includes(label),key);
      await page.fill('[name="field-'+field+'"]',"");
      assert.ok(!(await recipe.innerText()).includes(label),field);
    }
    await page.goto(address+"?tool=planner&scene=home");
    assert.equal(await page.inputValue('#brief [name="entity"]'),"家居设备");
    assert.match(await page.innerText("#result"), /遮挡检查[\s\S]*透明热区/);
    if (!(await page.locator("#brief .visual-form").evaluate(el=>el.open))) await page.locator("#brief .visual-form summary").click();
    await page.selectOption('#brief [name="style"]',"workstation");
    assert.match(await page.innerText("#result"),/编辑工作站/);
    // Compare the real controls. Only scrolling is shared, never values or permissions.
    await page.setViewportSize({width:1600,height:950});
    await page.goto(address+"?tool=lab&scene=components");
    await ready();await settled();
    const a=doc("A"), b=doc("B");
    const switcher="#tk-linked .ui-switch";
    for (const [frame,key] of [[a,"ink"],[b,"glass"]]) {
      assert.equal(await frame.locator("html").getAttribute("data-palette"),key);
      assert.equal(await frame.locator(".kit-cell").count(),28);
      assert.match(await frame.locator(".pk-qty").evaluate(el=>getComputedStyle(el).boxShadow),/inset/);
      assert.notEqual(await frame.locator(".kit-cell").first().evaluate(el=>getComputedStyle(el).boxShadow),"none");
    }
    const contents=frame=>frame.locator(".kit-cell").evaluateAll(cells=>cells.map(el=>[el.id,el.innerText]));
    assert.deepEqual(await contents(a),await contents(b));
    await a.locator(".pk-qty button").last().click();
    assert.equal(await a.locator(".pk-qty input").inputValue(),"13");
    assert.equal(await b.locator(".pk-qty input").inputValue(),"12");
    await loc("theme").selectOption("glass");
    await a.locator('html[data-palette="glass"]').waitFor();
    assert.equal(await a.locator(".pk-qty input").inputValue(),"13");
    await loc("theme").selectOption("ink");
    await page.locator('[data-group="tactile"][data-tl="jump"]').click();
    const scrollToGroup=async key=>page.waitForFunction(id=>[...document.querySelectorAll(".tl-pane iframe")].every(f=>
      Math.abs(f.contentDocument.getElementById("jump-"+id).getBoundingClientRect().top-14)<3),key);
    await scrollToGroup("tactile");
    await a.locator(switcher).first().press("Space");
    assert.ok(await a.locator(switcher).nth(1).isDisabled());
    assert.ok(await b.locator(switcher).nth(1).isEnabled());
    await b.locator("#jump-choice").evaluate(el=>window.scrollTo(0,el.getBoundingClientRect().top+scrollY-14));
    await scrollToGroup("choice");
    await a.locator(".ck-week button").first().click();
    assert.notEqual(await a.locator(".ck-week button").first().getAttribute("aria-pressed"),
      await b.locator(".ck-week button").first().getAttribute("aria-pressed"));
    for(const width of [2560,1920,1440,1140,768,390,320]){
      await page.setViewportSize({width,height:950});
      await page.waitForTimeout(120);
      const spills=await page.evaluate(()=>[...document.querySelectorAll(".tl-pane:not([hidden]) iframe")].flatMap(f=>{
        const root=f.contentDocument;
        return [...root.querySelectorAll("html,.kit-grid,.kit-cell,.kit-body")].filter(el=>el.scrollWidth>el.clientWidth+2)
          .map(el=>[el.id||el.parentElement.id,el.scrollWidth,el.clientWidth]);
      }));
      assert.deepEqual(spills,[],width+"px "+JSON.stringify(spills));
      for(const [selector,limit] of [[".pk-qty",270],[".pk-stars",244],[".pk-digits",320]]){
        assert.ok(await a.locator(selector).evaluate((el,max)=>el.offsetWidth<=max,limit),selector+" at "+width);
      }
    }
    await click("B");
    assert.equal(await b.locator(".pk-qty input").inputValue(),"12");
    // Both finance panes start on the same seeded route. Only the viewport follows the other pane.
    await page.setViewportSize({width:1660,height:930});
    await page.goto(address+"?tool=lab&scene=finance&pair=mono");
    await ready();await settled();
    const pair=async (left,right)=>{
      await a.locator('html[data-palette="'+left+'"]').waitFor();
      await b.locator('html[data-palette="'+right+'"]').waitFor();
      assert.equal(await page.getAttribute('[data-tl="mono"]',"aria-pressed"),String(left==="ink" && right==="glass"));
    };
    await pair("ink","glass");
    for (const frame of [a,b]) {
      assert.equal(await frame.locator(".hd-card").count(),4);
      assert.match(await frame.locator('.hd-wheel [data-series="3"]').evaluate(el=>getComputedStyle(el).stroke),/hd-hatch/);
    }
    await a.locator("#main").evaluate(()=>window.scrollTo(0,180));
    await page.waitForFunction(()=>Math.abs(document.querySelector('[data-slot=B] iframe').contentWindow.scrollY-180)<3);
    await a.locator("#dash-period").selectOption("week");
    const fourthSeries = () => a.locator("html").evaluate(el=>el.style.getPropertyValue("--chart-4"));
    const monoFill = await fourthSeries();
    await click("mono"); await pair("mulberry","pine");
    assert.notEqual(await fourthSeries(), monoFill);
    await click("mono"); await pair("ink","glass");
    assert.equal(await fourthSeries(), monoFill);
    assert.equal(await a.locator("#dash-period").inputValue(),"week");
    assert.equal(await b.locator("#dash-period").inputValue(),"month");
    await a.locator(".hd-main").click();
    await a.locator("h1").filter({hasText:"资金账户"}).waitFor();
    assert.equal(await b.locator("h1").innerText(),"财务总览");
    const finance=cases.filter(k=>k.startsWith("finance"));
    assert.equal(finance.length,12);
    await click("audit");
    for (const key of [...finance.slice(1), "finance"]) {
      await page.selectOption("#tl-scene",key);
      await ready(); await settled(); await pair("ink","glass");
      const title=(await page.locator("#tl-scene option:checked").textContent()).split(" · ").pop();
      assert.equal(await a.locator("h1").innerText(),title);
      assert.equal(await b.locator("h1").innerText(),title);
      await page.waitForTimeout(330);
      await page.click(".la-reset");
      await result("黑白 "+key);
      if (key==="financeBudget") {
        const value=await b.locator("#hb-value").inputValue();
        await a.locator("#hb-range").fill(String(Number(value)+1000));
        assert.ok(await a.locator("#hb-review").isEnabled());
        assert.equal(await b.locator("#hb-value").inputValue(),value);
        assert.ok(await b.locator("#hb-review").isDisabled());
      }
    }
    await click("dismiss");
    await page.setViewportSize({width:320,height:850});
    await click("B");
    assert.ok(await b.locator("#dash-period").isVisible());
    assert.ok(await page.locator(".tl-modes").evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await page.setViewportSize({width:1640,height:980});
    await page.goto(address+"?tool=lab&scene=crmPipeline");
    await ready(); await settled(); await pair("iris","glass");
    await a.locator("#cp-sort").selectOption("amount");
    await click("mono"); await pair("ink","glass");
    await click("mono"); await pair("iris","glass");
    assert.equal(await a.locator("#cp-sort").inputValue(),"amount");
    assert.equal(await b.locator("#cp-sort").inputValue(),"due");
    const { themes, pageTokens } = require("../saas-ui-composer/scripts/themes.js");
    const { emphases } = require("../saas-ui-composer/scripts/component.js");
    for (const [scene, left, right] of [["production","production","fleet"],["finance","flight","ink"]]) {
      await page.goto(address+"?tool=lab&scene="+scene+"&theme="+left+"&compare="+right);
      await ready(); await settled();
      const emphasis = await loc("emphasis").inputValue();
      for (const [frame, key] of [[a,left],[b,right]]) {
        const expected = pageTokens(themes[key].tokens, emphases[emphasis]);
        const roles = ["canvas","surface","primary","feature","on-feature","chart-2","chart-3","chart-4","chart-5","control-shadow"];
        const got = await frame.locator('html[data-palette="'+key+'"]').evaluate((el,keys)=>
          keys.map(k=>getComputedStyle(el).getPropertyValue("--"+k).trim()),roles);
        assert.deepEqual(got,roles.map(k=>expected[k]),scene+" "+key);
      }
    }
    // The generic comparison-frame hover must not wash out room labels on the floor image.
    await page.goto(address+"?tool=lab&scene=home&theme=ink&compare=glass");
    await ready(); await settled();
    const audit = require("../saas-ui-composer/scripts/interaction-audit.js");
    for (const id of ["A","B"]) {
      const frame = await (await page.locator(panel(id)+" iframe").elementHandle()).contentFrame();
      const target = '.pin[data-room="1"]';
      const pin = frame.locator(target);
      await pin.hover();
      await pin.evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
      const check = expect => frame.evaluate(audit, {target, expect, minContrast:4.5});
      assert.deepEqual((await check(":hover")).issues, []);
      await pin.click();
      await pin.evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
      assert.deepEqual((await check('[aria-pressed="true"]')).issues, []);
    }
    await page.goto(pathToFileURL(path.join(assets,"orbit.html")).href+"?tool=lab&scene=timeline");
    await ready();
    assert.equal(await loc("style").inputValue(),"workstation");
    // Direct file URLs and served pages use the same message channel.
    await page.goto(pathToFileURL(path.join(assets,"orbit.html")).href+"?tool=lab&scene=launch");
    await ready();
    const matchLaunch=(frame,layout,expression)=>frame.locator(
      `.pane[data-composition="${layout}"]`+(expression?`[data-expression="${expression}"]`:":not([data-expression])")
    ).waitFor();
    assert.equal(await loc("theme").inputValue(),"blue");
    assert.equal(await page.inputValue(panel("B")+' [data-key="theme"]'),"blue");
    await matchLaunch(a,"A","productivity");
    await matchLaunch(b,"A","brand");
    await click("by-layout");
    await matchLaunch(b,"B","productivity");
    await loc("layout").selectOption("D");
    await click("by-expression");
    await matchLaunch(a,"D","productivity");
    await matchLaunch(b,"D","brand");
    await loc("layout").selectOption("C");
    await matchLaunch(a,"C","productivity");
    await click("save");
    await page.fill(".tl-form input","出海运营");
    await page.click(".tl-confirm");
    for (const kind of ["css","json"]) {
      const [dl]=await Promise.all([page.waitForEvent("download"),click(kind)]);
      const text=fs.readFileSync(await dl.path(),"utf8");
      if(kind==="css") {
        assert.match(text,/--chart-stroke: 1\.5px/);
        assert.match(text,/--expr-numeric: .*monospace/);
      } else {
        const data=JSON.parse(text);
        assert.equal(data.layout,"C");
        assert.equal(data.expression,"productivity");
      }
    }
    await click("dismiss");
    await loc("expression").selectOption("");
    await matchLaunch(a,"C","");
    await click("reset");
    await matchLaunch(a,"A","productivity");
    await click("library"); await click("use-B"); await click("dismiss");
    await matchLaunch(b,"C","productivity");
    await page.goto(address+"?tool=lab&scene=launch&expression=airy&pair=layout");
    await ready();await settled();
    await matchLaunch(a,"A","airy");await matchLaunch(b,"B","airy");
    assert.equal(await page.getAttribute('[data-tl="by-layout"]',"aria-pressed"),"true");
    await page.goto(address+"?tool=lab&scene=launch&expression=brand");
    await ready();await settled();
    await matchLaunch(a,"A","brand");await matchLaunch(b,"A","productivity");
    for (const width of [1600,1320,1120,920,540,390,320]) {
      await page.setViewportSize({width,height:900});
      await page.waitForTimeout(80);
      assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll(".tl-bar,.tl-modes,.tl-tools,.tl-base,.tl-pane")]
        .filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>el.className)),[],"launch "+width);
    }
    assert.deepEqual(errors,[]);
    console.log(engine+" lab passed");
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());

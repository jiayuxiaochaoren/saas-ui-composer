// Exercise the shared control in the final offline finance bundle.
"use strict";
const assert = require("node:assert/strict");
const {readFileSync} = require("node:fs");
const path = require("node:path");
const {pathToFileURL} = require("node:url");
const url = pathToFileURL(path.resolve(__dirname,"../saas-ui-composer/assets/finance.html")).href;
const engine = process.env.ENGINE || "chromium";

async function exercise(browser,width) {
  const touch = width < 760;
  const page = await browser.newPage({
    viewport: {width,height:900}, hasTouch:touch, isMobile:touch, reducedMotion:"reduce"
  });
  page.setDefaultTimeout(4000);
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  const at = s=>page.locator(s);
  const open = async route=>{
    await page.goto(url+"#"+route);
    await page.waitForFunction(k=>document.querySelector("#rail [aria-current=page]")?.dataset.id===k,route.split("?")[0]);
  };
  const activate = el=>touch?el.tap():el.click();
  const pager = at("#main .orbit-pager");
  const next = pager.locator("[data-page-step=next]");
  const size = pager.locator("select[data-page-size]");
  const check = async (n,isLast=false,root=pager)=>{
    assert.equal(await root.locator("[aria-current=page]").innerText(),String(n),page.url());
    assert.equal(await root.locator("[data-page-step=prev]").isDisabled(),n===1);
    assert.equal(await root.locator("[data-page-step=next]").isDisabled(),isLast);
    const issue=await root.evaluate(el=>{
      const r=el.getBoundingClientRect();
      const steps=[...el.querySelectorAll("[data-page-step]")].map(b=>b.getBoundingClientRect().top);
      if(r.width<=0||r.left<-1||r.right>innerWidth+1||Math.abs(steps[0]-steps[1])>=1||
        el.closest(".table-wrap")||el.scrollWidth>el.clientWidth+1||document.documentElement.scrollWidth>innerWidth+1)
        return [r.left,r.right,steps,el.scrollWidth,el.clientWidth,document.documentElement.scrollWidth,innerWidth];
    });
    assert(!issue,"misaligned or overflowing pager at "+width+" "+page.url()+" "+issue);
  };
  const axes = async ()=>{
    if(touch)return [];
    const rows=await at("table tr").evaluateAll(elements=>elements.map(row=>[...row.cells].map(cell=>{
      const r=cell.getBoundingClientRect();
      const range=document.createRange();
      range.selectNodeContents(cell);
      const column=row.closest("table").tBodies[0].rows[0].cells[cell.cellIndex];
      return cell.classList.contains("right")&&!column.querySelector("button")&&cell.textContent
        ?range.getBoundingClientRect().right:r.right;
    })));
    assert(rows.length>1);
    for(const values of rows)assert(values.every((v,i)=>Math.abs(v-rows[0][i])<=1),"amount alignment "+page.url()+" "+JSON.stringify([values,rows[0]]));
    return rows[0];
  };
  const exportCount = async (action,n)=>{
    if(touch)return;
    const [download] = await Promise.all([page.waitForEvent("download"),at("[data-act="+action+"]").click()]);
    assert.equal(readFileSync(await download.path(),"utf8").trim().split("\r\n").length-1,n);
  };
  try {
    await open("ledger");
    await check(1);
    const totals=await at(".jl-totals").innerText();
    const head=await axes();
    if(touch)await activate(next);
    else {
      await next.press("Enter");
      assert(await next.evaluate(el=>el===document.activeElement));
    }
    await check(2);
    assert.equal(await at(".jl-totals").innerText(),totals);
    await exportCount("jl-export",585);
    if(!touch) {
      await activate(pager.locator('[data-page-to="59"]'));
      await check(59,true);
      assert.equal(await at("tbody tr").count(),5);
      assert.deepEqual(await axes(),head);
    }
    await size.selectOption("20");
    await check(touch?1:30,!touch);
    await at("#jl-filter [name=q]").fill("LS2606");
    await activate(at("#jl-filter [type=submit]"));
    await check(1);
    await at("#jl-filter [name=q]").fill("绝无匹配流水");
    await activate(at("#jl-filter [type=submit]"));
    assert.equal(await pager.count(),0);
    await activate(at("[data-act=jl-reset]"));
    await check(1);

    await open("reconcile?matched=1");
    await check(1);
    await activate(next);
    await check(2);
    const selected = at(".jl-tasks [aria-pressed=true]");
    const selectedId = await selected.getAttribute("data-id");
    await size.selectOption("14");
    await check(1);
    assert.equal(await selected.getAttribute("data-id"),selectedId);
    assert.equal(await at(".jl-compare [data-act=row-detail]").innerText(),selectedId);
    assert(await selected.evaluate(el=>{
      const r=el.getBoundingClientRect(),inner=el.parentElement.getBoundingClientRect();
      return r.top>=inner.top-1&&r.bottom<=inner.bottom+1;
    }));
    await activate(at('[data-act=jl-tab][data-id="0"]'));
    assert.equal(await pager.count(),0);

    await open("assets");
    const cards=at(".ha-grid button");
    const count=touch?6:12;
    assert.equal(await cards.count(),count);
    const ids=await cards.evaluateAll(nodes=>nodes.map(n=>n.dataset.id));
    await activate(next);
    await check(2,!touch);
    const newId=await cards.first().getAttribute("data-id");
    assert(!ids.includes(newId));
    await activate(at("[data-act=ha-view][data-id=table]"));
    await check(2,!touch);
    assert.equal(await at("tbody .ha-link").first().getAttribute("data-id"),newId);
    await exportCount("ha-export",18);
    await at("#ha-find input").fill(ids[0]);
    await activate(at("#ha-find button"));
    assert.equal(await at("tbody tr").count(),1);
    assert.equal(await pager.count(),0);
    await activate(at("[data-act=ha-reset]"));
    await check(1);

    for (const [route,rows,tail,total,action] of [
      ["log","tbody tr",2,12,"log-export"],
      ["inventory",".ha-count-row",8,18,"ha-count-export"],
      ["depreciation","tbody tr",8,18,"ha-dep-export"],
      ["reports?by=name","tbody tr",10,36,"report-export"]
    ]) {
      await open(route);
      await check(1);
      const columns=route==="inventory"?null:await axes();
      assert.equal(await at(rows).count(),10);
      await activate(next);
      await check(2,total<=20);
      assert.equal(await at(rows).count(),tail);
      if(columns)assert.deepEqual(await axes(),columns,route+" column drift");
      await exportCount(action,total);
      if(route==="inventory"){
        await activate(at('[data-act=ha-filter][data-id="待盘点"]'));
        await check(1);
        await activate(next);
        await activate(at("[data-act=ha-same]").first());
        assert.equal(await at(rows).count(),10);
        assert.equal(await pager.count(),0);
      }
    }
    await activate(at("[data-act=report-drill]").first());
    await at("#jl-filter").waitFor();
    await page.goBack();
    await at("#report-month").waitFor();
    await check(2);

    // No data beyond the first 24 search results used to be accessible.
    await activate(at("#top [data-act=search]"));
    const results=at("#quick .orbit-pager");
    await at("#keyword").fill("LS26");
    for(let i=0;i<4;i++)await activate(results.locator("[data-page-step=next]"));
    await check(5,false,results);
    const found = await at("#quick-results button").first().getAttribute("data-id");
    await activate(at("#quick-results button").first());
    await page.waitForSelector("dialog[open] .jl-receipt");
    await page.keyboard.press("Escape");
    assert(await at('#main [data-act=row-detail][data-id="'+found+'"]').isVisible());

    // Grow queues that start short, without altering sample data in the bundle.
    await page.evaluate(()=>{
      for(let i=0;i<14;i++){
        F.db.approvals.push({...F.db.approvals[0],id:"TEST-A"+i});
        F.db.bills.push({...F.db.bills[0],id:"TEST-B"+i});
      }
    });
    await open("bills");
    await check(1);
    await activate(next);
    await check(2);
    await activate(at("[data-act=hb-period][data-id=soon]"));
    assert.equal(await pager.count(),0);
    await open("approvals");
    await activate(next);
    await check(2);
    const picked = await at(".hb-request[aria-pressed=true]").getAttribute("data-id");
    await size.selectOption("12");
    assert.equal(await at(".hb-request[aria-pressed=true]").getAttribute("data-id"),picked);
    assert((await at(".hb-brief").innerText()).includes(picked));
    assert.deepEqual(errors,[]);
    console.log(engine,width,"finance pagination passed");
  } finally {await page.close();}
}
(async()=>{
  const browser=await require("playwright")[engine].launch({executablePath:process.env[engine.toUpperCase()]});
  try{for(const width of [2560,1440,390,320])await exercise(browser,width);}
  finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

// Compare both live commerce workspaces in the same offline Theme Lab session.
"use strict";
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");
const engine = process.env.ENGINE || "chromium";
const asset = name => pathToFileURL(resolve(__dirname, "../saas-ui-composer/assets", name + ".html")).href;
const styles = ["minimal", "soft", "industrial", "immersive", "workstation", "spatial"];

// Read actual control values, daily data and row keys, independently of the chosen presentation.
const read = view => view.locator("#shop").evaluate(root => {
  const selected = key => root.querySelector('[data-shop="' + key + '"][aria-pressed=true]')?.dataset.value;
  const nodes = selector => [...root.querySelectorAll(selector)];
  const data = element => Number(element.textContent.replace(/[^\d.]/g, ""));
  return {
    days: selected("days"), channel: root.querySelector("#channel").value,
    metric: selected("metric"), bars: selected("bars"),
    compare: root.querySelector("[data-shop=compare]").getAttribute("aria-pressed"),
    total: data(root.querySelector(".turnover strong")),
    metrics: nodes("[data-shop=metric] strong").map(data),
    trend: nodes("[data-shop=day]").map(el=>el.getAttribute("aria-label")),
    products: nodes("[data-shop=product]").map(el=>[el.dataset.value, data(el.querySelector(".pvalue b"))]),
    orders: nodes(".recent tr[data-id]").map(row=>row.dataset.id),
  };
});
async function filter(view) {
  await view.locator('[data-shop=days][data-value="7"]').click();
  await view.locator("#channel").selectOption("1");
  await view.locator('[data-shop=metric][data-value="1"]').click();
  await view.locator('[data-shop=bars][data-value="1"]').click();
}
const paint = view => view.locator("html").evaluate(root => {
  const css = selector => getComputedStyle(root.querySelector(selector));
  const palette = ["--canvas","--surface","--primary","--accent","--chart-2","--chart-3","--ink"]
    .map(key=>getComputedStyle(root).getPropertyValue(key).trim());
  const card = css(".panel.overview");
  const button = css("[data-shop=days][aria-pressed=true]");
  const chart = [...root.querySelectorAll(".plot svg :is(path,rect,circle,line)")].map(node => {
    const s=getComputedStyle(node);
    return [node.localName, node.getAttribute("d")?.replace(/[^a-z]/gi,""),
      s.strokeWidth, s.strokeDasharray, s.strokeLinecap, s.rx, s.opacity, s.fillOpacity, s.filter];
  });
  return {
    palette:[root.dataset.palette, root.dataset.emphasis, ...palette],
    card:[card.borderRadius,card.padding,card.boxShadow,card.borderWidth],
    button:[button.borderRadius,button.padding,button.boxShadow,button.borderWidth],
    chart:JSON.stringify(chart),
  };
});
async function fit(view, selector, label) {
  const overflow = await view.locator(selector).evaluateAll(nodes=>nodes.filter(el=>
    el.clientWidth && el.scrollWidth > el.clientWidth + 2).map(el=>[el.id || el.className,el.scrollWidth-el.clientWidth]));
  assert.deepEqual(overflow,[],label);
}
async function checkHint(view,label) {
  const day=view.locator('[data-shop=day][data-value="58"]');
  await day.hover();
  await day.locator(".day-tip").waitFor();
  const clear=await day.evaluate(el=>{
    const plot=el.closest(".plot").getBoundingClientRect();
    const tip=el.querySelector(".day-tip").getBoundingClientRect();
    const dot=el.querySelector("i").getBoundingClientRect();
    return tip.left>=plot.left-1 && tip.right<=plot.right+1 &&
      (tip.right<=dot.left || tip.left>=dot.right || tip.bottom<=dot.top || tip.top>=dot.bottom);
  });
  assert.ok(clear,label+" · hover must keep the data point visible");
}

(async()=>{
  const browser=await require("playwright")[engine].launch({executablePath:process.env[engine.toUpperCase()]});
  try {
    const page=await browser.newPage({viewport:{width:1680,height:980},reducedMotion:"reduce"});
    page.setDefaultTimeout(6000);
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    page.on("request",r=>{if (/^https?:/.test(r.url())) errors.push(r.url());});
    await page.goto(asset("commerce"));
    assert.equal(await page.locator("html[data-lab-frame]").count(),0);
    const full=await read(page);
    assert.equal(full.total,493497);
    assert.equal(full.metrics[1],627);
    await filter(page);
    const subset=await read(page);
    assert.deepEqual([subset.days,subset.channel,subset.metric,subset.bars],["7","1","1","1"]);
    assert.equal(subset.trend.length,7);
    assert.ok(subset.total>0 && subset.total<full.total);

    await page.goto(asset("orbit")+"?tool=lab&scene=commerce&pair=style");
    const slot=id=>page.locator('[data-slot="'+id+'"]');
    const frame=id=>slot(id).frameLocator("iframe");
    const picker=id=>slot(id).locator('select[data-key=style]');
    const waitStyle=(id,key)=>frame(id).locator('html[data-lab-frame][data-style="'+key+'"] #shop').waitFor();
    const settle=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
    const a=frame("A"), b=frame("B");
    const config=async id=>slot(id).locator("[data-key]:not([data-key=style])")
      .evaluateAll(controls=>Object.fromEntries(controls.map(el=>[el.dataset.key,el.value])));
    const fixed=await config("A");
    assert.equal(fixed.theme,"commerce");
    assert.deepEqual(await config("B"),fixed);
    assert.notEqual(await picker("A").inputValue(),await picker("B").inputValue());
    for (const id of ["A","B"]) {
      await waitStyle(id,await picker(id).inputValue());
      assert.deepEqual(await picker(id).locator("option").evaluateAll(els=>els.map(el=>el.value).sort()),[...styles].sort());
      assert.deepEqual(await read(frame(id)),full);
    }
    const start=(await paint(a)).palette;
    assert.equal(start[0],"commerce");
    assert.ok(start.every(Boolean));
    const toggle=page.locator('[data-tl="by-style"]');
    assert.equal(await toggle.getAttribute("aria-pressed"),"true");
    const theme=id=>slot(id).locator("select[data-key=theme]");
    await theme("B").selectOption("ink");
    for (const side of [a,b]) await side.locator('html[data-palette="ink"]').waitFor();
    await toggle.click();
    await theme("A").selectOption("commerce");
    assert.equal(await theme("B").inputValue(),"ink");
    await toggle.click();
    assert.deepEqual(await config("B"),fixed);
    for (const [i,keys] of [["soft","industrial"],["minimal","immersive"],["workstation","spatial"]].entries()) {
      await page.locator('[data-tl=styles][data-set="'+i+'"]').click();
      await Promise.all([waitStyle("A",keys[0]),waitStyle("B",keys[1])]);
      assert.deepEqual(await read(a),full);
      assert.deepEqual(await read(b),full);
    }
    const divider=a.getByRole("separator",{name:"左右面板宽度"});
    const width=()=>a.locator(".overview").evaluate(el=>el.clientWidth);
    const initial=await width();
    await divider.press("ArrowLeft");
    assert.ok(await width()<initial);
    await divider.press("Enter");
    assert.equal(await width(),initial);
    await a.locator(".toolbar").scrollIntoViewIfNeeded();
    await filter(a);
    const cards=new Set(), controls=new Set(), lines=new Set(), bars=new Set();
    for (const [i,key] of styles.entries()) {
      const other=styles[(i+1)%styles.length];
      await picker("A").selectOption(key);
      await picker("B").selectOption(other);
      await Promise.all([waitStyle("A",key),waitStyle("B",other)]);
      await settle();
      for (const [id,expected] of [["A",subset],["B",full]]) {
        assert.deepEqual(await read(frame(id)),expected,id+" data · "+key);
        assert.deepEqual(await config(id),fixed);
        const visual=await paint(frame(id));
        assert.deepEqual(visual.palette,start);
        cards.add(JSON.stringify(visual.card));
        controls.add(JSON.stringify(visual.button));
        (id==="A"?bars:lines).add(visual.chart);
        await fit(frame(id),"html,#scene,.dashboard,.toolbar,.measures,.filters",id+" · "+key);
      }
      await fit(page,"#theme-lab,.tl-bar,.tl-tools,.tl-panes,.tl-pane,.tl-base","pair · "+key);
      await checkHint(b,other);
    }
    assert.equal(cards.size,6,"six distinct card treatments");
    assert.ok(controls.size>=3 && lines.size>=3 && bars.size>=2,"check component and chart shapes");

    await page.click('[data-tl="A"]');
    for (const width of [390,320]) {
      await page.setViewportSize({width,height:844});
      for (const key of styles) {
        await picker("A").selectOption(key);
        await waitStyle("A",key);
        await settle();
        await fit(page,"#theme-lab,.tl-bar,.tl-modes,.tl-tools,.tl-panes,.tl-pane,.tl-base",width+" shell · "+key);
        await fit(a,"html,#scene,.dashboard,.toolbar,.measures,.filters",width+" commerce · "+key);
        assert.deepEqual(await read(a),subset);
        await checkHint(a,width+" · "+key);
      }
    }
    // Drill into a particular day, then switch styles on the live filtered ledger.
    await a.locator('[data-shop=day][data-value="59"]').focus();
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("Enter");
    const date=a.locator('[data-shop=clear][data-value=day]');
    assert.match(await date.innerText(),/11\/29/);
    const row=a.locator("#results [data-shop=order]").first();
    const order=await row.getAttribute("data-value");
    await picker("A").selectOption("minimal");
    await waitStyle("A","minimal");
    assert.match(await date.innerText(),/11\/29/);
    assert.equal(await row.getAttribute("data-value"),order);
    await row.click();
    assert.ok((await a.locator("#receipt-title").innerText()).includes(order));
    await page.keyboard.press("Escape");
    await a.getByRole("button",{name:"返回店铺概览"}).click();
    await a.locator(".dashboard").waitFor();
    assert.equal((await read(a)).days,"7");
    assert.deepEqual(errors,[]);
    console.log(engine+" · standalone commerce, six styles on both sides, colors, data, phone widths and order drill-through passed");
  } finally { await browser.close(); }
})().catch(error=>{ console.error(error); process.exitCode=1; });

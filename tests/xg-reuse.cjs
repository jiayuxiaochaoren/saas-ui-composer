// Run against the local standalone server or a bundled HTML via CRM_FILE.
// The reference is opened in a separate page, never inside the CRM.
"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs/promises"),path=require("node:path"),{pathToFileURL}=require("node:url");
const {compose}=require("../saas-ui-composer/scripts/compose.js");
const {observe,audit,inspect}=require("../saas-ui-composer/scripts/library.js");
const brief=require("../examples/xg/brief.json");
const kit=require("../examples/xg/ui/orbit-ui.json");
const shop=require("../examples/sono/ui/orbit-ui.json");
const engine=process.env.ENGINE||"chromium";
const base=process.env.CRM_FILE?pathToFileURL(path.resolve(process.env.CRM_FILE)):new URL(process.env.BASE_URL||"http://127.0.0.1:55210/");
const spec={
  overview:["销售工作台","analyze","owner goal period status key-deals detail global-search","trend"],
  tasks:["跟进日程","schedule","owner task-mode status day-progress","week"],
  leads:["线索管理","triage","owner lead-status filters search source leads status pagination feedback"],
  customers:["客户档案","advance","owner filters search level status pagination active-deal feedback","history"],
  contacts:["联系人","lookup","owner filters search customer primary contacts status pagination feedback"],
  pipeline:["销售管道","advance","owner search stage sort view deal table status pagination feedback","board"],
  contracts:["合同管理","lookup","owner progress search table status pagination feedback","balances"],
  payments:["回款管理","triage","owner view search summary status progress pagination table feedback","aging"],
  reports:["销售分析","analyze","owner period report-mix report-dimension report-customers feedback","trend"],
  team:["团队目标","analyze","team-progress status member-detail feedback","time-axis"],
  log:["操作记录","lookup","table status pagination feedback"]
};
const mappings=[
  ["select","owner","owner"],["select","source level customer primary stage sort","group"],
  ["segment","period","time"],["segment","lead-status task-mode view member-detail","stage"],
  ["segment","report-dimension","group"],["filters","filters","record group"],
  ["search","search global-search","record"],["table","table contacts leads key-deals","record"],
  ["pagination","pagination","record"],["progress","progress goal team-progress day-progress","completed total"],
  ["status","status","stage"],["detail","detail","record"],["feedback","feedback","record"],
  ["amount-summary","summary","metric"],["deal","deal active-deal","customer record stage metric"],
  ["donut","report-mix","group metric"],["ranking","report-customers","customer metric"]
];
const retained={
  trend:[".cs-lines","签约、回款是同一时段的两项指标，保留双线和逐点读数。"],
  week:[".ct-days","按天切换、改期并检查同一人员的时间冲突。"],
  history:[".ac-timeline","记录仅含联系时间和纪要，缺少预约时长，保留客户历史及商机链接。"],
  board:[".cp-board","拖动仅预览目标阶段，提交时还需要 CRM 的确认与合同校验。"],
  balances:[".cp-filters","在累计、待收、逾期和结清四个口径间筛选，未提供上期快照。"],
  aging:[".cp-term-filter","按回款期限筛选未结合同，保留催收与登记操作。"],
  "time-axis":[".cr-axis","团队业绩需要同时参照当月时间进度。"]
};
const exporters={leads:"ac-export",customers:"ac-export",contacts:"ac-export",pipeline:"cp-export",contracts:"cp-export",payments:"cp-export",reports:"cr-export",team:"cr-performance",log:"crm-export"};
function plan(intent,keys,keep){
  const regions=keys.split(" ").map(key=>{
    const [capability,,fields]=mappings.find(([,names])=>names.split(" ").includes(key));
    return {key,capability,fields:fields.split(" ")};
  });
  if(keep)regions.push({key:keep,capability:"unmapped",fields:[],reason:retained[keep][1]});
  return compose({...brief,intent,regions}).design.library;
}
const settle=p=>p.evaluate(()=>document.fonts.ready.then(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))));
const fingerprint=()=>({
  db:JSON.stringify(C.db),palette:document.documentElement.dataset.palette,
  colors:["canvas","ink","surface","primary","feature","chart-2","chart-3","chart-4","chart-5"].map(k=>getComputedStyle(document.documentElement).getPropertyValue("--"+k))
});
async function exercise(browser){
  const p=await browser.newPage({viewport:{width:1440,height:960},reducedMotion:"reduce"});
  const reference=await browser.newPage();
  await reference.goto(pathToFileURL(path.resolve(__dirname,"../saas-ui-composer/assets/crm.html")).href+"?preview=1");
  const original=await reference.evaluate(fingerprint);
  await reference.close();
  const errors=[],ids=new Set(),reports=[];
  p.setDefaultTimeout(3800);
  p.on("pageerror",e=>errors.push(e.message));
  p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url())});
  await p.route("**/*",r=>{
    const u=new URL(r.request().url());
    if(u.href.startsWith("blob:")||u.protocol==="data:"||u.origin===base.origin&&!/\/(orbit|crm)\.html$/i.test(u.pathname))return r.continue();
    errors.push(u.href);return r.abort();
  });
  const action=name=>p.locator('[data-act="'+name+'"]:visible').first();
  const change=async ed=>{
    const hash=new URL(p.url()).hash;
    await p.locator('.xg-editions [data-edition="'+ed+'"]').click();
    await settle(p);
    assert.equal(new URL(p.url()).hash,hash);
    assert.equal(await p.evaluate(()=>document.body.dataset.edition),ed);
    assert.deepEqual(await p.evaluate(fingerprint),original);
  };
  const go=async key=>{
    await p.goto(base.href.split("?")[0]+"?preview=1&edition=library#"+key);
    await p.waitForFunction(k=>document.body.dataset.page===k,key);
    await settle(p);
  };
  const download=async name=>{
    const [file]=await Promise.all([p.waitForEvent("download"),action(name).click()]);
    return fs.readFile(await file.path(),"utf8");
  };
  for(const [key,[title,intent,keys,keep]] of Object.entries(spec)){
    const planned=plan(intent,keys,keep);
    await go(key);
    assert.deepEqual(await p.evaluate(fingerprint),original);
    assert.equal(await p.locator("#main h1").innerText(),title);
    const rows=await p.evaluate(observe);
    const collect=async root=>{
      await settle(p);
      for(const item of await root.evaluate(observe))
        if(!rows.some(a=>a.id===item.id&&a.region===item.region))rows.push(item);
    };
    if(keep){
      const [selector,reason]=retained[keep];
      await p.locator(selector).first().waitFor({state:"visible"});
      rows.push({region:keep,status:"project",reason});
    }
    const initial=new Set(rows.filter(r=>r.id).map(r=>r.id));
    await action("usage").click();
    const listed=await p.locator("#dialog .xg-audit code").allTextContents();
    assert.deepEqual(new Set(listed),initial,title+" 组件清单不相符");
    if(key==="overview"){
      await p.click('[aria-controls=xg-across]');
      const shared=await p.locator('#xg-across [data-shared]:visible').evaluateAll(els=>els.map(el=>el.dataset.shared));
      assert.deepEqual(new Set(shared),new Set(kit.ids.filter(id=>shop.ids.includes(id))));
      await p.click('[aria-controls=xg-local]');
    }
    await p.keyboard.press("Escape");
    if(key==="overview"){
      await action("search").click();
      await p.locator("#crm-query").fill("云帆科技");
      await collect(p.locator("#dialog"));
      await p.click('#dialog [data-act=close]');
      await p.click('[data-act=cs-period][data-id="1"]');
      await p.click('.cs-point[data-id="2"]');
    }
    if(key==="pipeline"||key==="payments"){
      if(key==="pipeline")assert.equal(await p.locator('.lib-opportunity .mark svg').count(),4);
      await p.click(key==="payments"?"#cp-cash-view-ledger":"#cp-view-list");
      await collect(p.locator("#main"));
    }
    if(key==="contracts"){
      await p.locator('[data-page-to="2"]').first().click();
      await p.locator('.orbit-pager [aria-current="page"]').first().waitFor();
    }
    const name=exporters[key];
    const csv=name?await download(name):null;
    if(name)await collect(p.locator("#toast"));
    const first=p.locator("#main tbody tr:first-child").first();
    const before=await first.count()?await first.textContent():null;
    await change("original");
    assert.deepEqual(await p.evaluate(observe),[],title+" 原版载入了独立组件");
    if(name)assert.equal(await download(name),csv,title+" 导出不同");
    await change("library");
    if(before)assert.equal(await p.locator("#main tbody tr:first-child").first().textContent(),before);
    if(key==="overview"){
      assert.equal(await p.locator(".cs-point").count(),8);
      assert.equal(await p.locator('.cs-point[aria-pressed="true"]').getAttribute("data-id"),"2");
    }
    const result=audit(planned,rows);
    assert.deepEqual(result.issues,[],title+" "+JSON.stringify(result.issues));
    for(const item of rows)if(item.id)ids.add(item.id);
    console.log(key,result.counts.reused);
    reports.push({title,result});
  }
  await go("contacts");
  await p.selectOption("#ac-primary","true");
  await p.fill("#ac-q","云帆");await p.press("#ac-q","Enter");
  await change("original");await change("library");
  assert.equal(await p.inputValue("#ac-primary"),"true");
  assert.equal(await p.inputValue("#ac-q"),"云帆");
  await action("ac-reset").click();assert.equal(await p.inputValue("#ac-q"),"");
  await go("customers");
  await p.click("#ac-item-KH002");await change("original");await change("library");
  assert.equal(await p.getAttribute(".ac-rows [aria-pressed=true]","data-id"),"KH002");
  assert.deepEqual(errors,[]);
  assert.deepEqual(ids,new Set(kit.ids));
  const shared=[...ids].filter(id=>shop.ids.includes(id));
  const n=reports.reduce((n,r)=>n+r.result.counts.reused,0);
  console.log(engine,n,"mounted regions,",ids.size,"distinct,",shared.length,"also in SONO");
  if(process.env.REPORT_PATH){
    const lines=["# 弦光 CRM 组件复用对照","",
      `核对 ${reports.length} 页，${n} 个页面区域使用独立库，按组件编号去重为 ${ids.size} 种，其中 ${shared.length} 种也用于 SONO 电商仪表盘。`,"",
      "按页面和区域合并重复行、徽标和切换前后的同一位置。筛选栏和里面的搜索、单选分开登记。含打开全局搜索、切换商机列表、回款流水和触发导出后的可见组件。下表只统计登记过的区域，不表示整站复用率。","",
      "## 跨业务复用","",
      "| 组件 | 标识 | 在 CRM 中出现的页面 | SONO 共用 |","|---|---|---|---|",
      ...[...ids].sort().map(id=>`| ${id==="ui-ranking"?"金额排行":inspect(id).name} | ${'``'}${id}${'``'} | ${reports.filter(p=>p.result.regions.some(r=>r.id===id)).map(p=>p.title).join("、")} | ${shared.includes(id)?"是":"否"} |`),
      "","## 逐页核对","",
      "| 页面 | 复用区域 | 组件编号（页内去重） | 保留的 CRM 交互 |","|---|---:|---|---|",
      ...reports.map(({title,result})=>`| ${title} | ${result.counts.reused} | ${[...new Set(result.regions.map(r=>r.id).filter(Boolean))].join("、")} | ${result.regions.find(r=>r.status==="project")?.reason||"—"} |`),
      "","## 核对方法","",
      `使用 ${engine} 在 1440 × 960 下触发页面，检查实际显示的组件及其区域。对照原样例的初始数据和九个颜色变量，切换时检查当前页面、客户、选中周期、联系人筛选和合同分页。共比较 ${Object.keys(exporters).length} 组导出文件。`,
      "","可在左侧底部打开「组件清单」核对当前视图。弹窗和短暂提示只在对应状态计入报告。"
    ];
    await fs.writeFile(process.env.REPORT_PATH,lines.join("\n")+"\n");
  }
}
(async()=>{
  const browser=await require("playwright")[engine].launch({executablePath:process.env[engine.toUpperCase()]});
  try{await exercise(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

"use strict";
const {test,before}=require("node:test");
const assert=require("node:assert/strict");
const path=require("node:path");
const dir=path.resolve(process.env.TEST_COMPOSER_DIR||__dirname+"/../saas-ui-composer","components");
const engine=process.env.ORBIT_BROWSER||(process.env.DELIVERY_BROWSER==="1"&&(process.env.ENGINE||"chromium"));
const days=[{id:0,label:"周一"},{id:"w2",label:"周二"},{id:42,label:"周三"}];
const metric={title:"等待时长",value:"15 分钟",delta:20,direction:"lower",values:[2,8,5],previous:[2,6,4]};
const trend={title:"排队趋势",days,metrics:[metric],selectedId:"w2",labels:{point:"查看记录"}};
const ranking={title:"分组新增",metric:{field:"increase",label:"新增",total:1000},
  items:[{id:"b",label:"二组",increase:112},{id:0,label:"一组",increase:738}]};
let render;
before(async()=>({renderBusiness:render}=await import(path.join(dir,"original/business.mjs"))));

test("198 单指标用静态读数，显示方向与业务好坏独立，图例与图表控件按需挂载",()=>{
  const single=render("ui-trend",trend);
  assert.match(single,/data-single><span>等待时长<\/span><strong>15 分钟<\/strong>/);
  assert.match(single,/<em class="neg" aria-label="上升 20.0%"/);
  assert.doesNotMatch(single,/data-shop="metric"/);
  const extra={...metric,title:"处理量",direction:"higher"};
  const multi=render("ui-trend",{...trend,index:1,metrics:[metric,extra,{...metric,direction:"neutral"}]});
  assert.equal((multi.match(/data-shop="metric"/g)||[]).length,3);
  assert.match(multi,/data-shop="metric" data-value="1" aria-pressed="true"/);
  for(const tone of ["pos","neg","neutral"])assert.ok(multi.includes('<em class="'+tone+'"'));
  const quiet=render("ui-trend",{...trend,showToolbar:false,metrics:[{...metric,delta:-5}]});
  assert.match(quiet,/<em class="pos" aria-label="下降 5.0%"/);
  assert.match(quiet,/series prior">上期/);
  assert.doesNotMatch(quiet,/ui-segment|data-shop="compare"/);
  const fixed=render("ui-trend",{...trend,showToolbar:false,showLegend:false,bars:true,metrics:[{...metric,delta:0}]});
  assert.doesNotMatch(fixed,/plot-head|ui-segment|class="series/);
  assert.match(fixed,/<em class="neutral" aria-label="持平 0.0%">0.0%<\/em>/);
  assert.match(fixed,/<rect /);
  assert.match(fixed,/stroke-dasharray/);
});

test("198 保留零键、转义键和唯一可达点，范围清空或键过期时不冒用末日",()=>{
  const plot=patch=>render("ui-trend",{...trend,...patch});
  for(const [selectedId,key] of [[undefined,"42"],[0,"0"],["w2","w2"]]){
    const html=plot({selectedId});
    assert.ok(html.includes('data-o-selected-id="'+key+'"'));
    assert.equal((html.match(/tabindex="0"/g)||[]).length,1);
    const current=html.match(/<button [^>]*aria-current="true"/g);
    assert.equal(current.length,1);
    assert.ok(current[0].includes('data-value="'+key+'"'));
    assert.ok(current[0].includes('tabindex="0"'));
  }
  for(const patch of [{selectedId:null},{selectedId:"unknown"},{days:[]},{metrics:[{...metric,values:[]}]}])
    assert.doesNotMatch(plot(patch),/data-o-selected-id|aria-current/);
  const id='"><img>';
  assert.match(plot({days:[{id,label:"周一"}],selectedId:id}),/data-o-selected-id="&quot;&gt;&lt;img&gt;"/);
  assert.throws(()=>plot({days:[days[0],{id:"0",label:"周二"}]}),/唯一/);
});

test("198 排行内嵌与空态可省略标题，横排和列表均保留外部分母与读数",()=>{
  const plot=patch=>render("ui-ranking",{...ranking,showTitle:false,...patch});
  for(const compact of [true,false]){
    assert.match(plot({compact}),/<small>新增占比 73.8%<\/small>/);
    assert.doesNotMatch(plot({compact}),/class="headline"|<h2/);
    for(const metric of [{...ranking.metric,additive:false},{...ranking.metric,total:849}])
      assert.doesNotMatch(plot({compact,metric}),/占比|product-share|sku-track/);
  }
  assert.match(plot({items:[]}),/暂无数据/);
  assert.doesNotMatch(plot({items:[]}),/headline|<h2/);
});

if(engine)test("198 桌面与窄屏原件保留选择和贡献比例，键盘预览、确认、宿主回写及完整性",async t=>{
  const {inspectOriginals}=require(path.join(dir,"../scripts/original-probe.js"));
  const browser=await require("playwright")[engine].launch({executablePath:engine==="webkit"?process.env.WEBKIT_PATH:process.env.CHROMIUM_PATH});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:1440,height:960},reducedMotion:"reduce"});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.route("**/*",r=>{
    const file=new URL(r.request().url()).pathname;
    if(file==="/")return r.fulfill({contentType:"text/html",body:'<!doctype html><meta charset="utf-8"><main style="width:615px"><div id="chart"></div><div id="rank"></div><button id="clear">返回</button></main>'});
    if(!/^\/original\/[a-z-]+\.mjs$/.test(file))return r.abort();
    return r.fulfill({path:path.join(dir,file),contentType:"text/javascript"});
  });
  await page.goto("http://plots.invalid/");
  await page.evaluate(async({trend,ranking})=>{
    const {createLibrary}=await import("/original/runtime.mjs");
    const business=await import("/original/business.mjs");
    const lib=createLibrary(["ui-trend","ui-ranking"].map(id=>({id,group:"business"})),{business});
    const common={placement:"inline",showTitle:false,onEvent:(type,detail)=>events.push([type,detail])};
    window.events=[];
    window.a=lib.mount("ui-trend",document.querySelector("#chart"),{...trend,...common});
    window.b=lib.embedBusiness("ui-ranking",document.querySelector("#rank"),{...ranking,...common});
    window.selection=()=>{
      const current=a.root.querySelector(".trend");
      const keys=selector=>[...current.querySelectorAll(selector)].map(el=>el.dataset.value);
      return [current.getAttribute("data-o-selected-id"),keys(".points [aria-current]"),keys('.points [tabindex="0"]'),
        [...current.querySelectorAll(".points i")].filter(el=>el.offsetWidth).map(el=>el.parentElement.dataset.value)];
    };
  },{trend,ranking});
  const check=async key=>assert.deepEqual(await page.evaluate(()=>selection()),key===null?[null,[],["42"],[]]:[key,[key],[key],[key]]);
  const leave=async()=>{await page.mouse.move(1,1);await page.locator("#clear").focus();};
  await check("w2");
  assert.ok((await page.locator(".measures").boundingBox()).height<40);
  const points=page.locator(".points button");
  await points.first().click();
  await page.keyboard.press("ArrowRight");
  assert.deepEqual(await page.evaluate(()=>selection()),["0",["0"],["w2"],["w2"]]);
  await points.last().hover();
  assert.deepEqual(await page.evaluate(()=>selection()),["0",["0"],["w2"],["42"]]);
  await leave();
  await check("0");
  await points.last().hover();
  assert.deepEqual(await page.evaluate(()=>selection()),["0",["0"],["0"],["42"]]);
  await leave();
  await check("0");
  await points.first().press("ArrowRight");
  assert.deepEqual(await page.evaluate(()=>selection()),["0",["0"],["w2"],["w2"]]);
  await leave();
  await check("0");
  await points.first().press("End");
  await page.keyboard.press("Enter");
  await leave();
  await check("42");
  await points.last().press("Home");
  await page.keyboard.press("Space");
  await leave();
  await page.locator('[data-shop="bars"][data-value="1"]').click();
  await page.evaluate(()=>a.update({title:"更新范围"}));
  await check("0");
  assert.deepEqual(await page.evaluate(()=>events),[
    ["select",{action:"day",id:0}],["select",{action:"day",id:42}],["select",{action:"day",id:0}],
    ["change",{action:"bars",value:true}]
  ]);
  await page.evaluate(()=>a.update({controlled:true,selectedId:"w2"}));
  await points.first().click();
  await leave();
  await check("w2");
  assert.deepEqual(await page.evaluate(()=>events.at(-1)),["select",{action:"day",id:0}]);
  await points.nth(1).focus();
  await page.evaluate(()=>a.update({selectedId:0}));
  assert.equal(await page.evaluate(()=>a.root.activeElement?.dataset.value),"0");
  await leave();
  await check("0");
  await page.evaluate(()=>a.update({selectedId:null,showToolbar:false,showLegend:false}));
  await check(null);
  for(const [viewport,width] of [[1440,394],[1440,442],[1920,609],[1280,820],[360,312]]){
    await page.setViewportSize({width:viewport,height:960});
    for(const picture of [true,false]){
      const data=await page.evaluate(({width,picture})=>{
        document.querySelector("main").style.width=width+"px";
        b.update({picture:picture?()=>'<svg class="product-image" viewBox="0 0 40 40" aria-hidden="true"></svg>':null});
        const share=b.root.querySelector(".product-share"),bar=share.querySelector("i");
        return {
          border:[a,b].map(x=>getComputedStyle(x.root.querySelector(".panel")).borderTopWidth),
          ratio:share.innerText.trim(),fraction:bar.getBoundingClientRect().width/bar.parentNode.getBoundingClientRect().width,
          overflow:[a,b].some(x=>x.root.firstElementChild.scrollWidth>width+1)
        };
      },{width,picture});
      assert.deepEqual(data.border,["0px","0px"]);
      assert.equal(data.ratio,"新增占比 73.8%");
      assert.ok(Math.abs(data.fraction-.738)<.002);
      assert.equal(data.overflow,false,"overflow "+width);
    }
  }
  await page.locator(".ranked button").first().click();
  assert.deepEqual(await page.evaluate(()=>events.at(-1)),["select",{action:"product",id:0}]);
  const result=await page.evaluate(inspectOriginals);
  assert.deepEqual(result.map(x=>x.id).sort(),["ui-ranking","ui-trend"]);
  assert.deepEqual(result.flatMap(x=>x.issues),[]);
  assert.deepEqual(errors,[]);
});

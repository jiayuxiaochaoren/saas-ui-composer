"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),path=require("node:path");
const root=path.resolve(process.env.TEST_COMPOSER_DIR||path.join(__dirname,"../saas-ui-composer"));
const engine=process.env.ORBIT_BROWSER||(process.env.DELIVERY_BROWSER==="1"&&(process.env.ENGINE||"chromium"));
const {inspectOriginals}=require(path.join(root,"scripts/original-probe.js"));
const items=["待核对","草稿","处理中","已排期","已完成"].map((label,i)=>({
  label,value:i,count:[1,1,2,2,9][i],icon:["info","note-pencil","clock","calendar-blank","check-circle"][i],
  color:["var(--warning)","var(--muted)","var(--info)","#4599a4","var(--success)"][i]
}));

test("1107 计数分段沿用原件，隐藏项不入分母，未知计数不按零渲染",async()=>{
  const {renderBusiness}=await import(path.join(root,"components/original/business.mjs"));
  const render=patch=>renderBusiness("ui-segment",{variant:"counts",value:0,items,...patch});
  const html=render({items:[...items,{label:"不可读",value:5,count:99,authorized:false}]});
  assert.match(html,/data-orbit-item="ui-segment"/);
  assert.match(html,/data-value="0" aria-pressed="true"/);
  assert.match(html,/--steps:15/);
  assert.match(html,/--share:60%/);
  assert.doesNotMatch(html,/不可读/);
  assert.equal(render({readOnly:true}).match(/ disabled/g).length,5);
  const zero=render({items:[{label:"<x>",value:"a",count:0,color:'red;background:url(x)'}]});
  assert.match(zero,/&lt;x&gt;.*>0<\/strong>/);
  assert.doesNotMatch(zero,/url\(|count-track|NaN/);
  const missing=render({items:[...items,{label:"待确认",value:"?",count:null}]});
  assert.match(missing,/>—<\/strong>/);
  assert.doesNotMatch(missing,/count-track/);
  assert.doesNotMatch(render({variant:undefined}),/count-label|count-track/);
});

test("1107 实点计数分段，清除后保留焦点，复核窄屏及排行和渠道行内距",{skip:!engine},async t=>{
  const browser=await require("playwright")[engine].launch({executablePath:process.env[engine.toUpperCase()+"_PATH"]});
  t.after(()=>browser.close());
  const p=await browser.newPage({reducedMotion:"reduce"});
  p.setDefaultTimeout(3500);
  await p.setContent('<!doctype html><main></main><div id="rank"></div><div id="share"></div>');
  await p.addScriptTag({content:require(path.join(root,"scripts/offline-controls.cjs"))(["ui-segment","ui-ranking","ui-donut"])});
  await p.evaluate(items=>{
    window.changes=[];
    items[1].disabled=true;
    window.segment=OrbitUI.mount("ui-segment",document.querySelector("main"),{
      variant:"counts",label:"处理进度",allowClear:true,items,value:"",
      onEvent(type,data){changes.push([type,data]);segment.update(data)}
    });
    const rows=items.map(({value:id,label,count:value})=>({id,label,value}));
    OrbitUI.mount("ui-ranking",document.querySelector("#rank"),{placement:"inline",items:rows,metric:{field:"value",label:"数量"}});
    OrbitUI.mount("ui-donut",document.querySelector("#share"),{items:rows});
  },items);
  const cards=p.getByRole("group",{name:"处理进度"}).getByRole("button");
  assert.equal(await cards.count(),5);
  assert.ok(await cards.nth(1).isDisabled());
  await cards.first().click();
  await cards.first().press("ArrowRight");
  assert.equal(await p.evaluate(()=>segment.root.activeElement?.dataset.value),"2");
  await p.keyboard.press("Enter");
  await p.keyboard.press("Space");
  assert.equal(await p.evaluate(()=>segment.root.activeElement?.dataset.value),"2");
  assert.deepEqual(await p.evaluate(()=>changes),[["change",{value:0}],["change",{value:2}],["change",{value:""}]]);
  assert.equal(await p.locator('main [aria-pressed=true]').count(),0);
  await cards.last().click();
  for(const width of [320,440,534,537,815,816,1280]){
    await p.setViewportSize({width,height:950});
    await p.evaluate(mode=>segment.update({mode}),width<800?"dark":"light");
    assert.equal(await p.locator('main [aria-pressed=true]').getAttribute("data-value"),"4");
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,"宽度 "+width);
    const probe=await p.evaluate(inspectOriginals);
    assert.deepEqual(probe.flatMap(x=>x.issues),[],"宽度 "+width+" "+JSON.stringify(probe));
    for(const q of [".ranked button",".by-channel button"]){
      const row=p.locator(q).first();
      await row.hover();
      // The old narrow override is an archived regression. 1.10.9 applies the
      // foundation's 12px inset to both rows irrespective of container width.
      const legacy=/^v?1\.10\.[78]$/.test(require("node:fs").readFileSync(path.join(root,"VERSION"),"utf8").trim());
      const gap=legacy&&width<=536?"8px":"12px";
      assert.deepEqual(await row.evaluate(b=>[getComputedStyle(b).paddingLeft,getComputedStyle(b).paddingRight]),[gap,gap]);
    }
  }
  await p.evaluate(()=>{segment.root.querySelector("strong").hidden=true});
  assert.ok((await p.evaluate(inspectOriginals)).some(x=>x.id==="ui-segment"&&x.issues.length));
  await p.evaluate(()=>{segment.update({readOnly:true});segment.root.querySelector("button").click()});
  assert.equal(await p.evaluate(()=>changes.length),4);
});

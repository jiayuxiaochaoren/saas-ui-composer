"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),path=require("node:path");
const scripts=path.resolve(process.env.TEST_COMPOSER_DIR||path.join(__dirname,"../saas-ui-composer"),"scripts");
const {verifyOutcomes}=require(path.join(scripts,"verify-outcomes.cjs"));
const assess=require(path.join(scripts,"page-evidence.js"));
const version=require(path.join(scripts,"regional-match.js")).currentVersion;
const engine=process.env.CHROMIUM_PATH;
test("计数与空态在同一集合取证，不能跨区、忽略忙碌内容或误伤邻区数据",{skip:!engine},async t=>{
  const b=await require("playwright").chromium.launch({executablePath:engine,args:["--disable-gpu","--disable-background-networking"]});
  t.after(()=>b.close());
  const p=await b.newPage({offline:true,viewport:{width:390,height:844}});
  const scope={version,revision:"r5",object:"entry",action:"read"};
  const marker='<div id="none" data-o-outcome="empty"><h3>No entries</h3><button>Clear</button></div>';
  const record='<p data-o-item="item" class="row">A</p>';
  const show=async(inside="",adjacent="",attrs="")=>p.setContent('<main data-o-object="entry" data-o-action="read">'+
    '<section data-o-region="list" id="here" class="this" '+attrs+'>'+inside+marker+'</section>'+
    '<section data-o-region="another" id="there" class="other">'+adjacent+'</section></main>');
  async function check(locator,ok){
    const c={key:"n",region:"list",locator,count:0,empty:"#none"};
    const report=await verifyOutcomes(p,{...scope,checks:[c],scoped:true,source:"frame"});
    const r=assess({...scope,checks:{outcomes:JSON.parse(JSON.stringify(report))},requiredOutcomes:["n"]});
    assert.equal(report.status==="verified",ok,locator+" capture");
    assert.equal(r.checks.outcomes==="verified",ok,locator+" replay");
  }
  for(const [own,other] of [["#here","#there"],[".this",".other"],['[data-o-region="list"]','[data-o-region="another"]']]){
    await t.test(own,async()=>{await show(); await check(own+" .row",true);await check(other+" .row",false)});
  }
  await t.test("相对行只在所属区域计数",async()=>{
    await show("",record);await check(".row",true);
    await show();await check("tbody tr",true);
    await show(record);await check(".row",false);await check("#here .typo",false);
    await show();await check(".missing .row",false);
  });
  for(const attr of ["","aria-busy=true","inert","hidden",'style="display:none"']){
    await t.test("呈现独立于交互 "+attr,async()=>{
      await show('<p data-o-outcome="loading" '+attr+'>Loading</p>');
      await check("#here .row",attr==="hidden"||attr.includes("display:none"));
    });
  }
  await t.test("集合必须存在且唯一，标签名称不能跨区",async()=>{
    await p.setContent('<main data-o-object="entry" data-o-action="read">'+
      '<article class="group" data-o-region="list">'+marker+'</article><aside class="group"></aside></main>');
    await check("article tr",true);
    await check("aside tr",false);
    await check(".group tr",false);
  });
  await t.test("按实际绘制的后代判断状态冲突",async()=>{
    for(const style of ["display:contents","visibility:hidden"]){
      await show('<div data-o-outcome="loading" aria-busy="true" style="'+style+'"><span style="visibility:visible">Loading</span></div>');
      await check(".row",false);
    }
    await show('<div data-o-outcome="loading" style="opacity:0">Loading</div>');
    await check(".row",true);
  });
  await t.test("可见图文按实际片段和裁剪范围判断，容器尺寸与内容分离",async t=>{
    const samples=[
      ["line-height:0","Loading",false],
      ["position:relative;height:0",'<span style="position:absolute;top:0;right:0">Loading</span>',false],
      ["height:0;overflow:hidden","Loading",true],
      ["height:0;overflow:visible","Loading",false],
      ["height:0;overflow:clip","Loading",true],
      ["display:contents",'<span style="visibility:hidden">Loading</span>',true],
      ["display:contents",'<span style="opacity:0">Loading</span>',true],
      ["display:contents",'<span style="display:none">Loading</span>',true],
      ["display:contents",'<svg width="18" height="18"><circle r="7" cx="9" cy="9"/></svg>',false]
    ];
    for(const [style,body,ok] of samples)await t.test(style+" "+body,async()=>{
      await show('<div style="'+style+'" data-o-outcome="loading" aria-busy="true">'+body+'</div>');
      await check("#here .row",ok);
    });
  });
  await t.test("无法还原非矩形裁剪时不假定冲突可见或不可见",async()=>{
    await show('<aside data-o-outcome="loading" style="clip-path:circle(1px)">Loading</aside>');
    const checks=[{key:"n",region:"list",locator:".row",count:0,empty:"#none"}];
    const r=await verifyOutcomes(p,{...scope,checks,scoped:true,source:"frame"});
    assert.equal(r.status,"unverified");
    assert.equal(assess({...scope,checks:{outcomes:r},requiredOutcomes:["n"]}).checks.outcomes,"unverified");
  });
  await t.test("状态矛盾与零项对照",async()=>{
    await show("","","data-o-outcome=loading");await check(".row",false);
    await show("","","data-o-total=1");await check(".row",false);
    await show("","","data-o-total=0");await check(".row",true);
    await show("",'<p aria-busy="true" data-o-outcome="loading">Loading</p>');await check(".row",true);
  });
});

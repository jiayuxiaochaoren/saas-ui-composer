"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),path=require("node:path");
const scripts=path.resolve(process.env.TEST_COMPOSER_DIR||path.join(__dirname,"../saas-ui-composer"),"scripts");
const {verifyOutcomes}=require(path.join(scripts,"verify-outcomes.cjs"));
const assess=require(path.join(scripts,"page-evidence.js"));
const version=require(path.join(scripts,"regional-match.js")).currentVersion;
const scope={version,revision:"receipt-1",object:"part-3",action:"receive"};
const viewport={width:390,height:844};
const records={key:"records",region:"records",locator:"#records .row",count:0,empty:"#rec"};
const nearby={key:"history",region:"history",locator:"#history .row",count:0,empty:"#line"};
const replay=(reports,checks=[records])=>assess({...scope,requiredOutcomes:checks.map(c=>c.key),
  checks:{outcomes:JSON.parse(JSON.stringify(reports))}}).checks.outcomes;

test("只有几何、文字匹配和节点归属的零项旧读数缺少空态证据",()=>{
  const binding={object:scope.object,action:scope.action,region:"records",node:"n2",root:"n1"};
  const emptySample={key:"records",kind:"empty",frame:viewport,bindings:[binding],matches:1,rendered:1,
    matched:true,complete:true,left:12,right:180,top:20,bottom:42};
  const sample={key:"records",kind:"count",region:"records",frame:viewport,matches:0,rendered:0,expected:0,
    bindings:[],status:"verified",empty:true,emptySample};
  assert.equal(replay({...scope,source:"entry",viewport,samples:[sample],issues:[],missing:[],status:"verified",passed:true}),"unverified");
});

const engine=process.env.CHROMIUM_PATH;
test("零项在真实 DOM 采集和序列化回放中采用相同的空态证据",{skip:!engine},async t=>{
  const browser=await require("playwright").chromium.launch({executablePath:engine,args:["--disable-gpu","--disable-background-networking"]});
  t.after(()=>browser.close());
  const p=await browser.newPage({viewport,offline:true});
  const empty='<p id="rec" data-o-outcome="empty"><span>No records</span></p>';
  const adjacent='<p id="line" data-o-outcome="empty">No records</p>';
  const row='<p class="row">Part A</p>';
  const item='<p class="row" data-o-item="r1">Part A</p>';
  const show=(body,other=adjacent)=>p.setContent('<main data-o-object="part-3" data-o-action="receive">'+
    '<section id="records" data-o-region="records"><h3>Records</h3>'+body+'</section>'+
    '<section id="history" data-o-region="history"><h3>History</h3>'+other+'</section></main>');
  async function take(checks,source="entry"){
    const report=await verifyOutcomes(p,{...scope,scoped:true,source,checks});
    assert.equal(report.samples.length,checks.length,JSON.stringify(report.missing));
    assert.equal(report.missing.some(m=>m.code==="outcome-unavailable"),false);
    assert.equal(report.passed,report.status==="verified");
    return report;
  }
  async function check(checks,valid){
    const report=await take(checks);
    const statuses=[report.status,replay(report,checks)];
    if(valid)assert.deepEqual(statuses,["verified","verified"]);
    else assert.ok(statuses.every(s=>s==="failed"||s==="unverified"),JSON.stringify(statuses));
    return report;
  }

  // Keep the label fixed while varying only the state. No language-specific matching.
  for(const state of ["error","loading","complete","readonly",null]){
    await t.test((state||"未标记")+" 文案不能证明零项",async()=>{
      const mark=state?' data-o-outcome="'+state+'"':"";
      await show('<p id="rec"'+mark+'>No records</p>');
      const report=await check([records,nearby],false);
      assert.equal(report.samples[1].status,"verified");
      // A stale success summary must not override the measured state.
      Object.assign(report,{status:"verified",passed:true,issues:[],missing:[]});
      Object.assign(report.samples[0],{status:"verified",empty:true});
      assert.notEqual(replay(report,[records,nearby]),"verified");
    });
  }
  for(const [name,body,patch] of [
    ["错误回执",'<p id="rec" data-o-outcome="error" role="alert">Request failed. Try again.</p>'],
    ["标题旁的真实空态隐藏",empty.replace("<p ","<p hidden "),{empty:"#records h3"}],
    ["错区查询加办结提示",row+'<p id="rec" data-o-outcome="complete">Done</p>',{locator:nearby.locator}],
    ["邻区的明确空态",row,{empty:nearby.empty,locator:nearby.locator}],
    ["错误对象",empty.replace("<p ",'<p data-o-object="part-4" ')],
    ["错误动作",empty.replace("<p ",'<p data-o-action="cancel" ')],
    ["空态不可见",empty.replace("<p ","<p hidden ")],
    ["上层仍在加载",'<div aria-busy="true">'+empty+'</div>'],
    ["空态无可见文本",empty.replace("No records"," ")],
    ["遗漏空态定位",empty,{empty:undefined}],
    ["实际还有一项",row+empty]
  ])await t.test(name,async()=>{
    await show(body);
    await check([{...records,...patch}],false);
  });

  // A zero-hit locator cannot establish which collection was actually read.
  // Keep the visible empty notice fixed and vary the selector, item and owner.
  for(const [name,body,locator] of [
    ["两区确实为空也不能跨区查行",empty,nearby.locator],
    ["本区有真实行却跨区查行",item+empty,nearby.locator],
    ["行选择器拼错时仍有可见条目",item+empty,"#records .rowz"],
    ["外层错误状态内仍有空态",'<div data-o-outcome="error">Request failed'+empty+'</div>'],
    ["空态容器内的标题不能代替隐藏文案",'<div data-o-outcome="empty"><h4 id="rec">Records</h4><p hidden>No records</p></div>'],
    ["内层键不能替换外层空态的错误对象",'<div data-o-outcome="empty" data-o-object="part-4"><span id="rec" data-o-object="part-3">No records</span></div>'],
    ["同一个结果区同时存在加载和空态",'<div><div data-o-outcome="loading">Loading</div>'+empty+'</div>'],
    ["同一个结果区同时存在错误和空态",'<div><div data-o-outcome="error">Request failed</div>'+empty+'</div>']
  ])await t.test(name,async()=>{
    await show(body);
    const report=await check([{...records,locator:locator??records.locator},nearby],false);
    assert.equal(report.samples[1].status,"verified");
    assert.notEqual(report.samples[0].status,"verified");
  });

  await t.test("同区的独立分组分别核对空态、行数与加载状态",async()=>{
    const groups=second=>show('<div id="alpha">'+empty+'</div><div id="beta">'+second+'</div>');
    const a={...records,locator:"#alpha .row"};
    const b={key:"other",region:"records",locator:"#beta .row",count:1};
    await groups(row);
    await check([a,b],true);
    await groups(empty.replace('id="rec"','id="more"'));
    await check([a,{...b,count:0,empty:"#more"}],true);
    await groups('<p data-o-outcome="loading">Loading</p>');
    await check([a],true);
  });

  const extra={...records,key:"other"};
  for(const [name,body,selector] of [
    ["同节点",empty,"#rec"],
    ["祖先和子孙",empty,"#rec span"],
    ["嵌套标记的同一句",empty.replace("<span>",'<span data-o-outcome="empty">'),"#rec span"]
  ])await t.test(name+"不能分别证明两个键",async()=>{
    await show(body);
    const other={...extra,empty:selector};
    const split=[await take([records]),await take([other],"second")];
    assert.equal(split[0].status,"verified");
    assert.notEqual(replay(split,[records,other]),"verified");
    await check([records,other],false);
    await check([other,records],false);
  });

  await t.test("同一键再次核对真实空态，成功不能覆盖另一次失败",async()=>{
    await show(empty);
    const a=await check([records],true),b=await take([records],"second");
    assert.equal(replay([a,b]),"verified");
    await p.locator("#rec").evaluate(el=>el.dataset.oOutcome="error");
    const error=await take([records],"third");
    assert.notEqual(replay([error,b]),"verified");
    assert.notEqual(replay([a,error]),"verified");
  });
  await t.test("同区同文案的两个独立空态与相邻区域的空态分别有效",async()=>{
    await show(empty+empty.replace('id="rec"','id="more"'));
    const other={...extra,empty:"#more"};
    await check([records,other,nearby],true);
    assert.equal(replay([await take([records]),await take([other],"second")],[records,other]),"verified");
  });
  await t.test("邻区有记录不影响本区空态，非空计数照常校验",async()=>{
    await show(empty,row);
    await check([records,{...nearby,count:1}],true);
    await show(row);
    await check([{...records,count:1},nearby],true);
  });
});

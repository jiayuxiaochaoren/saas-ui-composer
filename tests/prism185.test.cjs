"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),os=require("node:os");
const {addTo}=require("../saas-ui-composer/scripts/library");
const {inspectOriginals}=require("../saas-ui-composer/scripts/original-probe");
const ids=["prism-receipt","prism-artifact","prism-review","prism-recover"];
const grant=(id,label)=>({id,label,authorized:true});
function records(inspection){
  const name=inspection?"验收记录":"展品交接";
  const subject=inspection?"自动分拣线":"木雕藏品";
  const body=inspection?"耐久测试通过，安全标识完整。":"包装封条完整，固定支架已验收。";
  const row={label:name,id:0,stage:"待复核",state:"review"};
  return {
    "prism-receipt":{label:"登记回执",rows:[{...row,state:"done",stage:"已登记",input:subject,output:body}]},
    "prism-artifact":{label:"记录预览",rows:[{...row,body,summary:subject,actions:[grant("download","下载记录")]}]},
    "prism-review":{label:"复核申请",rows:[{...row,subject,body,actions:[grant("confirm-reject","退回"),grant("approve","确认通过")]}]},
    "prism-recover":{label:"异常处理",rows:[
      {...row,state:"unknown",stage:"待核对",output:"未收到确认",actions:[grant("verify","核对回执")]},
      {...row,id:"R/02",state:"failed",stage:"失败",output:"校验未通过",actions:[grant("retry","重新校验")]}
    ]}
  };
}
test("原件按当前状态核验动作，未知回执禁止重试，无授权不渲染写入口",async()=>{
  const {create}=await import("../saas-ui-composer/components/original/prism.mjs");
  const show=(id,content,extra={})=>create({
    originalProps:{content,...extra},Scene:{icon:()=>""},icon:()=>"",esc:String
  }).renderItem(id);
  for(const id of ids){
    const content=records(0)[id];
    assert(!show(id,content,{readOnly:true}).includes("data-request"));
    assert.match(show(id,{rows:[]}),/暂无记录/);
    const first=content.rows[0];
    if(first.actions){
      assert.match(show(id,content),/data-request/);
      content.rows.forEach(row=>row.actions.forEach(a=>delete a.authorized));
      assert(!show(id,content).includes("data-request"));
    }
    first.actions=[grant("retry","重试")];
    assert.throws(()=>show(id,content),TypeError);
  }
  for(const [id,patch] of [["prism-receipt",{input:null,output:null}],["prism-review",{state:"done"}],
    ["prism-artifact",{body:""}],["prism-recover",{state:"unknown",output:""}]]){
    const content=records(1)[id];
    Object.assign(content.rows[0],patch);
    assert.throws(()=>show(id,content),TypeError);
  }
});
if(process.env.ORBIT_BROWSER)test("展品交接与设备验收，切换预览和授权请求，未收到回执前禁止重复请求",async t=>{
  const engine=process.env.ORBIT_BROWSER;
  const out=process.env.DOMAIN_SHOTS&&path.resolve(process.env.DOMAIN_SHOTS,engine);
  if(out)fs.mkdirSync(out,{recursive:true});
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"prism185-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  addTo(ids,dir);
  const b=await require("playwright")[engine].launch();
  t.after(()=>b.close());
  const p=await b.newPage({viewport:{width:1240,height:960},reducedMotion:"reduce"});
  p.setDefaultTimeout(2500);
  const errors=[],results=[];
  p.on("pageerror",e=>errors.push(e.message));
  await p.route("**/*",r=>{
    const name=new URL(r.request().url()).pathname.slice(1);
    if(!name)return r.fulfill({contentType:"text/html",body:'<!doctype html><meta charset="utf-8"><style>body{background:#f6f7fa;font:14px system-ui;padding:16px;margin:0}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,510px),1fr));gap:16px}main>div{min-width:0}</style><main></main>'});
    if(!/^(original\/)?[\w-]+\.mjs$/.test(name))return r.abort();
    return r.fulfill({path:path.join(dir,name),contentType:"text/javascript"});
  });
  await p.goto("https://records.invalid/");
  for(const width of [1240,390]){
    await p.setViewportSize({width,height:960});
    let original;
    for(const context of [-1,0,1]){
      const data=context===-1?null:records(context);
      const metrics=await p.evaluate(async({ids,data})=>{
        const {mount}=await import("/index.mjs");
        window.panels?.forEach(p=>p.destroy());
        document.querySelector("main").replaceChildren();
        window.calls=[];
        window.panels=ids.map(id=>{
          const host=document.createElement("div");
          host.id=id;document.querySelector("main").append(host);
          return mount(id,host,{theme:"violet",...(data?{content:data[id],onEvent:(k,d)=>calls.push([id,k,d])}:{})});
        });
        await document.fonts.ready;
        await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
        return panels.map(({root},i)=>{
          const frame=root.querySelector(".kit-cell"),style=getComputedStyle(frame);
          const motif=[...root.querySelectorAll([".pr-paper",".pr-paper",".pr-address",".pr-case"][i])].find(el=>el.getBoundingClientRect().height>0),css=getComputedStyle(motif);
          return {id:ids[i],frame:[style.backgroundColor,style.borderRadius,style.boxShadow],
            feature:[css.display,css.backgroundColor,css.borderRadius],
            visible:motif.getBoundingClientRect().height>0,overflow:frame.scrollWidth-frame.clientWidth,
            leaked:!!data&&/群消息|调用记录|调用耗时|tokens|生成文档|确认发送|重置示例/.test(frame.innerText)};
        });
      },{ids,data});
      if(out)await p.screenshot({path:path.join(out,"prism-"+["原件","展品交接","设备验收"][context+1]+"-"+width+".png"),fullPage:true});
      if(!data){original=metrics;continue}
      for(const [i,r] of metrics.entries()){
        assert(r.visible&&!r.leaked&&r.overflow<2,r.id);
        assert.deepEqual(r.feature,original[i].feature);
        assert.deepEqual(r.frame,original[i].frame);
      }
      const probes=await p.evaluate(inspectOriginals);
      assert.equal(probes.length,4);
      assert.deepEqual(probes.flatMap(p=>p.issues),[]);
      const click=(i,j=0)=>p.locator("main>#"+ids[i]+" button[data-request]").nth(j).click();
      await click(1);
      if(context===0){
        await click(2);
        assert.equal(await p.evaluate(()=>calls.length),1);
        await p.locator("textarea").fill(" 补充说明 ");
        await click(2);
      }else await click(2,1);
      await click(3);
      await click(3,1);
      const calls=await p.evaluate(()=>{
        for(const el of panels.slice(2))el.root.querySelectorAll("[data-request]").forEach(b=>b.click());
        return window.calls;
      });
      assert.deepEqual(calls,[
        [ids[1],"request",{id:0,action:"download"}],
        [ids[2],"request",context===0?{id:0,action:"confirm-reject",reason:"补充说明"}:{id:0,action:"approve"}],
        [ids[3],"request",{id:0,action:"verify"}],[ids[3],"request",{id:"R/02",action:"retry"}]
      ]);
      await p.evaluate(()=>panels.forEach(el=>el.update({readOnly:true})));
      assert.equal(await p.locator("button[data-request]").count(),0);
      await p.locator("main>#prism-receipt [data-preview='0']").click();
      await p.locator("main>#prism-artifact [data-preview='1']").press("Enter");
      assert.equal(await p.locator("main>#prism-receipt .pr-paper:visible").innerText(),data[ids[0]].rows[0].input);
      assert.equal(await p.locator("main>#prism-artifact .pr-paper:visible").innerText(),data[ids[1]].rows[0].body);
      assert.equal(await p.evaluate(()=>window.calls.length),4);
      results.push({width,context:data[ids[0]].rows[0].label,metrics,original,calls,readOnlyPreview:true});
    }
  }
  assert.deepEqual(errors,[]);
  if(out)fs.writeFileSync(path.join(out,"prism.json"),JSON.stringify({engine,results,errors},null,2)+"\n");
});

"use strict";
const {test,before}=require("node:test");
const assert=require("node:assert/strict");
const path=require("node:path");
const root=path.resolve(__dirname,"../saas-ui-composer/components");
let render, weft, flow, panels, shared;
before(async()=>{
  ({renderBusiness:render}=await import(path.join(root,"original/business.mjs")));
  ({create:weft}=await import(path.join(root,"original/weft.mjs")));
  ({create:flow}=await import(path.join(root,"original/flow.mjs")));
  ({create:panels}=await import(path.join(root,"original/panels.mjs")));
  const esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");
  shared={icon:()=>"",esc,Scene:{escape:esc,icon:()=>""}};
});
const rank={
  title:"款式排行",metric:{field:"pieces",label:"销量",unit:"件"},
  items:Array.from({length:9},(_,i)=>({id:i,label:"款式 "+i,pieces:i+1,amount:10-i,qty:10-i,orders:i,price:300,series:[100,200]})),
  channels:["渠道甲","渠道乙"]
};
const stages=["待领料","裁剪中","缝制中","待质检","返工中","已入库"].map((label,id)=>({label,id}));
const board={data:{stages,items:[
  {id:0,stage:3,title:"轻量短款羽绒服",subtitle:"待检 5 件",actions:[{id:"redo",label:"退回返工",to:4}]},
  {id:"M-02",stage:4,title:"返工工单",actions:[{id:"recheck",label:"再次送检",to:3}]}
]}};
const groups=[{id:0,label:"待审核",count:0},{id:"a",label:"待质检",count:3}];
const chart={
  plans:["天猫","上海","杭州","抖音","经销商"],
  rows:[{plan:0,day:-2,amount:4},{plan:3,day:-1,amount:3},{plan:4,day:0,amount:1}],
  days:7,asOf:"2026-12-26",labels:{share:"渠道贡献",trend:"销售额",overview:"",daily:"每日销售",contribution:"渠道金额"}
};
const kit=(create,id,originalProps)=>create({...shared,originalProps}).items.find(i=>i.id===id).render();

test("单指标排行在列表及横排保留九条，原始键、主读数、排序和占比使用同一字段",()=>{
  const copy=structuredClone(rank);
  for(const compact of [false,true]){
    const html=render("ui-ranking",{...rank,compact});
    assert.deepEqual([...html.matchAll(/data-shop="product" data-value="(\d+)"/g)].map(m=>+m[1]),[8,7,6,5,4,3,2,1,0]);
    assert.match(html,/9 件/);
    assert.match(html,/销量占比 20\.0%/);
    assert.doesNotMatch(html,/¥|金额|订单|渠道|销售额|sort|单价|NaN/);
  }
  const legacy=render("ui-ranking",{...rank,metric:undefined,compact:true,sort:1});
  assert.match(legacy,/data-shop="product" data-value="0"/);
  assert.match(legacy,/10 件/);
  assert.deepEqual(rank,copy);
});
test("排行支持完整分母和非加总指标，拒绝用不完整观测推断占比",()=>{
  const output=(extra,items=rank.items)=>render("ui-ranking",{...rank,items,metric:{...rank.metric,...extra}});
  const single=[rank.items[8]];
  assert.match(output({total:45},single),/销量占比 20\.0%/);
  for(const total of [null,0,3]) assert.doesNotMatch(output({total},single),/占比|NaN|Infinity/);
  assert.doesNotMatch(output({},[...single,{id:"unknown",label:"待核"}]),/占比/);
  const rate=output({unit:"%",format:n=>"<"+n,additive:false},single);
  assert.match(rate,/&lt;9 %/);
  assert.doesNotMatch(rate,/占比|<9/);
  assert.throws(()=>output({field:""}),/排行指标/);
});
test("动态看板可保留空列、数字零键和返工路径，拒绝重复记录、未知阶段与越界目标",()=>{
  const view=data=>kit(weft,"weft-board",{data,selected:0});
  const html=view(board.data);
  assert.equal((html.match(/class="wf-lane-name"/g)||[]).length,6);
  assert.match(html,/data-select aria-pressed="true"/);
  assert.match(html,/再次送检/);
  assert.doesNotMatch(html,/恢复看板|验收完成|SN-111|undefined/);
  assert.doesNotMatch(kit(weft,"weft-board",{...board,readOnly:true}),/data-action/);
  assert.match(view({stages,items:[]}),/暂无记录/);
  assert.doesNotMatch(view(null),/SN-111|全部任务/);
  for(const items of [[{id:1,stage:7,title:"X"}],Array(2).fill(board.data.items[0]),
    [{id:1,stage:1,title:"X",actions:[{id:0,label:"跳过",to:9}]}]]){
    assert.match(view({stages,items}),/请核对/);
  }
  assert.match(view({stages,items:[{id:"<x>",stage:2,title:'<img src="bad">'}]}),/&lt;img/);
});
test("真实分组和空分组不回退至样例，待办模式无一键已读操作",()=>{
  const view=groups=>kit(flow,"fk-inbox",{groups,inboxMode:"queue"});
  assert.match(view(groups),/待质检/);
  for(const rows of [groups,[],undefined,[{id:"x",count:-1,label:"异常"}]]){
    assert.doesNotMatch(view(rows),/合同审批|对账结果|全部已读/);
  }
  assert.match(view([]),/暂无记录/);
  assert.match(view([...groups,groups[0]]),/请核对/);
});
test("任意分组图表按各组真实金额计算，拒绝越界记录及重复名称，零总额不绘制扇区",()=>{
  const view=props=>panels({...shared,originalProps:props,clients:[],owners:[],plans:[],currency:String,dateLabel:String,
    sumAmounts:rows=>rows.reduce((s,r)=>s+r.amount,0)}).charts();
  const html=view({...chart,colors:["red;display:none"]});
  assert.match(html,/经销商<b>12\.5%/);
  assert.match(html,/conic-gradient/);
  assert.doesNotMatch(html,/套餐|企业版|display:none|NaN|undefined/);
  assert.equal((html.match(/data-lib-plan=/g)||[]).length,5);
  assert.doesNotMatch(view({...chart,rows:[]}),/conic-gradient|NaN|Infinity/);
  assert.throws(()=>view({...chart,plans:["一组"]}),/plan/);
  assert.throws(()=>view({...chart,plans:["一组","一组"]}),/分组/);
});

if(process.env.DELIVERY_BROWSER==="1")test("业务挂载在桌面与窄栏可通过键盘选中并提交，宿主确认前不写状态",async t=>{
  const engine=process.env.ENGINE||"chromium";
  const browser=await require("playwright")[engine].launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({reducedMotion:"reduce",viewport:{width:1480,height:980}});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.route("**/*",route=>{
    const url=new URL(route.request().url());
    if(url.origin!=="https://example.test")return route.abort();
    if(url.pathname==="/")return route.fulfill({contentType:"text/html",body:"<!doctype html><meta charset=utf-8><main></main>"});
    if(!/^\/(original\/)?[\w-]+\.mjs$/.test(url.pathname))return route.abort();
    return route.fulfill({path:path.join(root,url.pathname),contentType:"text/javascript"});
  });
  await page.goto("https://example.test/");
  await page.evaluate(async({rank,board,groups,chart})=>{
    const {mount}=await import("/index.mjs");
    window.events=[];
    const confirm={label:"审核本单",requestOnly:true,labels:{on:"已审",off:"待审",enable:"审核",description:"请检查金额",confirm:"确认审核"}};
    const picture=()=>'<img alt="" class="product-image" src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2240%22 height=%2250%22/%3E">';
    const mounts=window.mounts={};
    for(const [id,props] of Object.entries({"weft-board":{...board,picture},"chart-panels":chart,
      "ui-ranking":{...rank,picture},"fk-inbox":{groups,inboxMode:"queue"},"fk-guard":confirm,"tk-hold":confirm})){
      const host=document.createElement("div");
      document.querySelector("main").appendChild(host);
      mounts[id]=mount(id,host,{...props,showTitle:false,onEvent:(type,payload)=>events.push([id,type,payload])});
    }
  },{rank,board,groups,chart});
  const {discover}=require("../saas-ui-composer/scripts/delivery-audit.js");
  const inboxFeedback=async()=>(await page.evaluate(discover,{scope:"main"})).manual.filter(x=>x.kind==="feedback"&&x.within==="fk-inbox");
  assert.deepEqual(await inboxFeedback(),[]);
  await page.evaluate(()=>{
    const root=mounts["fk-inbox"].root;
    const extra=document.createElement("output");
    extra.setAttribute("role","status");
    extra.textContent="额外提示";
    root.querySelector(".fk-groups").after(extra);
  });
  assert.equal((await inboxFeedback())[0].at,"output");
  const line=await page.evaluate(()=>{
    const button=mounts["ui-ranking"].root.querySelector(".ranked > button + button");
    const css=getComputedStyle(button);
    return [css.boxShadow,css.borderTopWidth,css.borderRadius];
  });
  assert.deepEqual(line,["none","1px","0px"]);
  for(const width of [1280,640,330]){
    for(const compact of [false,true]){
      const bad=await page.evaluate(({width,compact})=>{
        document.querySelector("main").style.width=width+"px";
        mounts["ui-ranking"].update({compact});
        return Object.entries(mounts).filter(([,c])=>c.root.firstElementChild.scrollWidth>width+1).map(([id])=>id);
      },{width,compact});
      assert.deepEqual(bad,[],"overflow at "+width);
    }
  }
  await page.locator("[data-select]").first().press("Enter");
  await page.locator('[data-ticket="1"] [data-action]').press("Enter");
  await page.locator("[data-shop=product]").first().press("Enter");
  await page.locator("[data-group]").first().press("Enter");
  await page.locator('[data-lib-plan="4"]').press("Enter");
  for (const button of [".fk-switch",".tk-hold"]){
    const trigger=page.locator(button);
    await trigger.press("Enter");
    await page.keyboard.press("Escape");
    await trigger.press("Enter");
    await page.locator(button===".tk-hold"?button:"#fk-guard-review .primary").press("Enter");
  }
  assert.deepEqual(await page.evaluate(()=>events),[
    ["weft-board","select",{id:0,stage:3}],
    ["weft-board","request",{id:"M-02",stage:4,action:"recheck",to:3}],
    ["ui-ranking","select",{action:"product",id:8}],
    ["fk-inbox","select",{id:0,count:0}],
    ["chart-panels","select",{days:7,plan:4}],
    ["fk-guard","request",{value:true}],
    ["tk-hold","request",{value:true}]
  ]);
  assert.equal(await page.locator(".fk-switch").getAttribute("aria-checked"),"false");
  assert.equal(await page.locator(".tk-state").textContent(),"待审");
  assert.equal(await page.locator('[aria-label="返工中"] .wf-ticket').count(),1);
  await page.evaluate(()=>Object.values(mounts).forEach(m=>m.destroy()));
  assert.deepEqual(errors,[]);
});

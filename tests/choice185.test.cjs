"use strict";
const {test,before}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),os=require("node:os");
const {addTo}=require("../saas-ui-composer/scripts/library.js");
const examples={
  "ck-repeat":{content:{label:"开放排班",asOf:"2028-02-28",time:"17:40",zone:"UTC",workdays:[2,6]},value:[2]},
  "ck-quiet":{content:{label:"设备维护",step:10,zone:"UTC"},value:["23:50","00:20"]},
  "ck-area":{content:{levels:["馆","楼层","室","架"],tree:{甲馆:{二层:{展室:["甲架"]}},乙馆:{一层:{藏室:["乙架"]}}}},value:["甲馆","二层","展室","甲架"]},
  "ck-book":{content:{label:"天文观测",dates:["2028-02-29","2028-04-01"],slots:[{start:"18:20",end:"19:00"},{start:"20:05",end:"21:40"}],busy:[[1],[0]]},value:["2028-02-29","18:20"]}
};
const controls={
  "ck-period":{min:"2028-02-01",max:"2028-03-12",value:["2028-02-15","2028-02-16"]},
  "ck-team":{members:[{id:0,label:"甲架"},{id:1,label:"乙架"}],unit:"架",value:[0]},
  "ck-tags":{options:[{id:0,label:"天文"},{id:1,label:"考古"}],value:[]},
  "fk-team":{members:[{id:0,label:"林琪"},{id:1,label:"陈筠"}],value:[0]},
  "fk-privacy":{label:"样本",unit:"份",data:[0,5,8],value:true},
  "pk-shortcut":{label:"添加观测点",value:["Ctrl","B"],defaultKeys:["Alt","D"],reserved:[["Shift","Alt","j"]]}
};
let create;
before(async()=>{({create}=await import("../saas-ui-composer/components/original/choice.mjs"));});
function render(id,props){
  const kit=create({originalProps:props,icon:()=>"",esc:x=>String(x).replaceAll("<","&lt;")});
  return kit.items.find(item=>item.id===id).render();
}
test("185 重复日、跨日时段、多级路径和预约使用业务数据，保留旧展示",()=>{
  const legacy=["周报发送日","北京时间","省份","会议室"];
  for(const [id,props] of Object.entries(examples)){
    assert.ok(render(id,{}).includes(legacy.shift()));
    assert.doesNotMatch(render(id,props),/周报|发送日|北京时间|免打扰|省份|会议|undefined|NaN/);
    assert.throws(()=>render(id,{content:null}),TypeError);
  }
  assert.equal((render("ck-quiet",examples["ck-quiet"]).match(/<option /g)||[]).length,288);
  assert.match(render("ck-area",{content:{levels:["<标本>"],tree:[]}}),/&lt;标本/);
  assert.equal((render("ck-book",examples["ck-book"]).match(/data-ck-date/g)||[]).length,2);
});
test("185 禁止非法周次、日期、非刻度值、失效路径和冲突时段",()=>{
  const invalid=(id,update,value=examples[id].value)=>assert.throws(()=>render(id,{content:{...examples[id].content,...update},value}),TypeError);
  invalid("ck-repeat",{workdays:[0,1]});
  invalid("ck-repeat",{asOf:"2027-02-29"});
  invalid("ck-repeat",{time:"25:28"});
  invalid("ck-quiet",{step:13});
  invalid("ck-quiet",{},["00:01","00:10"]);
  invalid("ck-area",{},["甲馆","一层"]);
  invalid("ck-area",{levels:["馆","架"]});
  invalid("ck-book",{busy:[[1],[2]]});
  invalid("ck-book",{slots:[{start:"09:20",end:"10:00"},{start:"09:50",end:"10:30"}]},null);
});
test("185 有外部数据时，标签、对话框和辅助名称均移除演示业务假设",async()=>{
  for(const [id,props] of Object.entries(controls)){
    const name={ck:"choice",pk:"precision",fk:"flow"}[id.slice(0,2)];
    const {create}=await import("../saas-ui-composer/components/original/"+name+".mjs");
    const kit=create({originalProps:props,icon:()=>"",esc:String,Scene:{icon:()=>""}});
    const item=kit.items.find(x=>x.id===id);
    assert.doesNotMatch(item.title+item.render(),/报价复核|回款单|对账|客户|实收|金额隐私/);
  }
});
if(process.env.ORBIT_BROWSER)test("185 导出宿主键盘改排、跨日、清空下级、换日和占用禁选",async t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"choice185-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  addTo(Object.keys({...examples,...controls}),dir);
  const browser=await require("playwright")[process.env.ORBIT_BROWSER].launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:380,height:1000}});
  const errors=[];
  page.on("pageerror",err=>errors.push(err.message));
  await page.route("**/*",r=>{
    const file=new URL(r.request().url()).pathname.slice(1);
    if(!file)return r.fulfill({contentType:"text/html",body:'<!doctype html><meta charset="utf-8"><main></main>'});
    if(!/^(original\/)?[\w-]+\.mjs$/.test(file))return r.abort();
    return r.fulfill({contentType:"text/javascript",path:path.join(dir,file)});
  });
  await page.goto("http://choice.invalid/");
  await page.evaluate(async examples=>{
    const {mount}=await import("/index.mjs");
    window.changes=[];
    window.testMount=(id,props)=>{
      const el=document.createElement("aside");
      document.body.append(el);
      return mount(id,el,props);
    };
    for(const [id,props] of Object.entries(examples)){
      const el=document.createElement("div");
      document.querySelector("main").append(el);
      mount(id,el,{...props,onEvent:(type,detail)=>{if(type==="change")changes.push(detail.value);}});
    }
  },{...examples,...controls});
  const events=()=>page.evaluate(()=>window.changes);
  assert.deepEqual(await events(),[]);
  assert.match(await page.locator(".ck-next").innerText(),/02\/29 · 17:40 UTC/);
  await page.locator("[data-ck-work]").press("Enter");
  assert.deepEqual((await events()).at(-1),[2,6]);
  assert.match(await page.locator("#ck-quiet [role=status]").innerText(),/跨日.*30 分/);
  await page.locator(".ck-hours select").last().selectOption({label:"23:50"});
  assert.deepEqual((await events()).at(-1),["23:50","23:50"]);
  assert.match(await page.locator("#ck-quiet [role=status]").innerText(),/已关闭/);
  const levels=page.locator(".ck-path select");
  assert.equal(await levels.count(),4);
  await levels.first().selectOption("乙馆");
  assert.deepEqual((await events()).at(-1),["乙馆"]);
  assert.ok(await levels.last().isDisabled());
  const slots=page.locator(".ck-slots button");
  assert.ok(await slots.last().isDisabled());
  await page.locator("[data-ck-date]").last().press("Space");
  assert.deepEqual((await events()).at(-1),["2028-04-01",null]);
  assert.ok(await slots.first().isDisabled());
  await slots.last().press("Enter");
  assert.deepEqual((await events()).at(-1),["2028-04-01","20:05"]);
  assert.match(await page.locator("#ck-book [role=status]").innerText(),/20:05 – 21:40/);
  await page.locator("[data-ck-last='7']").press("Enter");
  assert.deepEqual((await events()).at(-1),["2028-03-06","2028-03-12"]);
  assert.match(await page.locator("#ck-team [role=status]").textContent(),/1 架/);
  await page.locator(".ck-parent input").press("Space");
  assert.deepEqual((await events()).at(-1),[0,1]);
  await page.locator("[data-ck-restore]").press("Enter");
  assert.deepEqual((await events()).at(-1),[0]);
  await page.locator(".ck-query input").fill("考古");
  await page.locator(".ck-query input").press("Enter");
  assert.deepEqual((await events()).at(-1),[1]);
  await page.locator(".fk-stack").click();
  await page.locator("#fk-picker input").last().check();
  await page.locator(".fk-apply").click();
  assert.deepEqual((await events()).at(-1),[0,1]);
  assert.doesNotMatch(await page.locator(".fk-total").innerText(),/[0-9¥]/);
  await page.locator(".fk-mask").press("Enter");
  assert.equal(await page.locator(".fk-total").innerText(),"13 份");
  assert.equal((await events()).at(-1),false);
  const recorder=page.locator(".pk-recorder");
  await recorder.press("Enter");
  await recorder.press("Alt+Shift+j");
  assert.match(await page.locator("#pk-shortcut-hint").textContent(),/冲突/);
  assert.equal((await events()).at(-1),false);
  await recorder.press("Control+k");
  assert.deepEqual((await events()).at(-1),["Ctrl","K"]);
  await page.locator(".pk-default").press("Enter");
  assert.deepEqual((await events()).at(-1),["Alt","D"]);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.evaluate(()=>{testMount("fk-team",{members:[]});testMount("fk-privacy",{unit:"件",data:[]});});
  assert.ok(await page.locator("aside .fk-stack").isDisabled());
  assert.equal(await page.locator("aside .fk-total").innerText(),"暂无数据");
  await assert.rejects(page.evaluate(()=>{testMount("fk-privacy",{unit:"件",data:[0,null]});}),/非负数值/);
  await assert.rejects(page.evaluate(()=>{testMount("pk-shortcut",{defaultKeys:["Ctrl","X"]});}),/已占用/);
  assert.deepEqual(errors,[]);
});

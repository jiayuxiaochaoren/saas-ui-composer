"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),os=require("node:os");
const {addTo}=require("../saas-ui-composer/scripts/library.js");
const {inspectOriginals}=require("../saas-ui-composer/scripts/original-probe.js");
const profile={
  "live-income":[".live-income","svg polyline"],
  "live-deal":[".lib-opportunity",".lib-steps .filled i"],
  "live-event":["#live-event",".od-page"],
  "live-timeline":["#live-timeline",".live-stream button i"],
  "live-calendar":["#live-calendar",".lib-heat button"],
  "dc-summary":["#dc-summary",".dc-ribbon path"],
  "dc-volume":["#dc-volume","svg path"],
  "dc-capacity":["#dc-capacity",".dc-gauge i"],
  "dc-flag":["#dc-flag",".dc-line > span svg"],
  "dc-money":[".dc-account",".dc-entry"],
  "dc-wait":["#dc-wait",".dc-dots i"],
  "pk-aspect":["#pk-aspect",".pk-art b"],
  "pk-storage":["#pk-storage",".pk-segments i"],
  "motion-revenue":[".rev-chart",".rev-area"],
  "chart-panels":["#lib-charts",".lib-ring i"],
  "chart-quality":["#oc-quality",".oq-line"],
};
const action={id:"open",label:"查看",readOnly:true};
function samples(kind){
  const equipment=kind==="equipment";
  const [label,unit,item,stages,groups]=kind==="library"?
    ["馆际借阅","册","南馆调书",["申请","拣书","交接","入馆"],["古籍","文学","科普"]]:
    ["设备巡检","台","东区巡检",["登记","巡查","归档"],["电机","冷柜","风机","水泵"]];
  const idFor=i=>equipment?"EQ-"+(40+i):i;
  const events=stages.map((status,i)=>({id:idFor(i),title:item+" · "+(i+1),time:"2026-12-0"+(i+1)+(equipment?" 08:30":" 14:00"),
    status,description:groups[i%groups.length]+" · "+(i+2)+" "+unit,owner:equipment?null:"方敏",action}));
  const values=equipment?[0,6,10,4,0,9,7]:[1,4,20,6,14,32,35],series=values.map((value,i)=>({label:"12/"+(i+1),value}));
  const data={label,unit,series,additive:true};
  const chart=(plans,days)=>({unit,title:label,plans,days,asOf:"2026-12-14",
    rows:Array.from({length:28},(_,i)=>({id:idFor(i),amount:values[i%7]+i%4,day:i-27,plan:i%plans.length}))});
  return {
   "pk-aspect":equipment?{value:[1500,1000],content:{label:"检修面板",unit:"毫米",axes:["长","宽"],min:1,max:15000,ratio:[3,2]}}:
      {value:[24,16],content:{label:"书套尺寸",unit:"厘米",axes:["高","宽"],min:1,max:100,step:0.5}},
   "pk-storage":equipment?{content:{label:"本班已检",unit,value:12,capacity:20}}:
      {value:30,content:{label:"借阅名额",unit,max:50}},
   "chart-quality":chart(groups.slice(0,3),14),"chart-panels":chart(groups,14),
   "live-income":data,"live-event":{label,rows:events.slice(0,1)},
   "live-deal":{label,unit,value:56,title:item,id:idFor(0),action,stages,stage:equipment?1:2},
   "live-timeline":{label,rows:events},"live-calendar":{label,unit,month:"2026-12",values,action},
   "dc-summary":{label,rows:events},"dc-volume":data,
   "dc-capacity":{label,unit,value:equipment?64:39,capacity:64},"dc-flag":{label,id:idFor(0),value:3,note:"明日到期",action},
   "dc-money":{label,unit,rows:groups.map((label,id)=>({id:idFor(id),label,value:values[id],action}))},
   "dc-wait":data,
   "motion-revenue":{label,unit,asOf:"2026-12-14",span:7,complete:true,additive:true,
    rows:Array.from({length:14},(_,i)=>({id:idFor(i),time:"2026-12-"+String(i+1).padStart(2,"0"),title:item+" "+i,
      group:groups[i%groups.length],value:i<7?i:values[i-7],action}))},
  };
}
test("185 统计、时间线、进度、分析原件不继承业务写权限或示例记录",async()=>{
  const pack=async group=>import("../saas-ui-composer/components/original/"+group+".mjs");
  const featured=await pack("featured"), cards=await pack("cards"), motion=await pack("motion");
  const esc=v=>String(v).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");
  const env={esc,owners:[],clients:[],Scene:{escape:esc,icon:()=>""},icon:()=>"",originalEmit:()=>{}};
  const data=samples("library");
  const render=(id,x)=> (id.startsWith("dc-")?cards:id.startsWith("live-")?featured:motion)
    .create({...env,originalProps:{content:{...data[id],...x}}}).renderItem(id);
  assert.throws(()=>render("live-timeline",{rows:[{id:0,time:"今",title:"x"},{id:"0",time:"昨",title:"y"}]}),/唯一/);
  assert.throws(()=>render("live-deal",{stage:4}));
  assert.throws(()=>render("live-calendar",{month:"2025-02",values:new Array(29).fill(1)}));
  assert.throws(()=>render("live-income",{additive:false}));
  assert.throws(()=>render("dc-volume",{series:[{label:"A",value:-1}]}));
  assert.throws(()=>render("dc-capacity",{value:70}));
  assert.throws(()=>render("dc-flag",{value:-1}));
  assert.throws(()=>render("motion-revenue",{complete:false}));
  const [r,s]=data["live-timeline"].rows;
  const html=render("live-timeline",{rows:[{...r,title:"<img>" ,action:{id:"pass",authorized:true}},{...s,title:"密文",authorized:false}]});
  assert.match(html,/&lt;img>/);
  assert.doesNotMatch(html,/密文|data-view-command|data-sc=|回访|客户/);
});
test("185 物理尺寸和容量要求显式量程，不回退到像素或存储空间",async()=>{
  const {create}=await import("../saas-ui-composer/components/original/precision.mjs");
  const render=(id,originalProps)=>create({originalProps,esc:String}).items.find(item=>item.id===id).render();
  const pair=samples("equipment")["pk-aspect"];
  assert.match(render("pk-aspect",pair),/毫米/);
  assert.throws(()=>render("pk-aspect",{...pair,value:[1500,999]}),TypeError);
  assert.throws(()=>render("pk-aspect",{...pair,locked:false}),TypeError);
  assert.throws(()=>render("pk-aspect",{...pair,value:[18000,12000]}),TypeError);
  const scale=samples("equipment")["pk-storage"].content;
  assert.throws(()=>render("pk-storage",{content:{...scale,capacity:8}}),TypeError);
  assert.throws(()=>render("pk-storage",{content:{...scale,sameUnit:false}}),TypeError);
  assert.match(render("pk-storage",{content:{...scale,value:0}}),/可用 20 台/);
  assert.equal(render("pk-storage",{content:{...scale,authorized:false}}),"");
  assert.match(render("pk-storage",{}),/GiB/);
  assert.match(render("pk-aspect",{}),/1920/);
});
if(process.env.ORBIT_BROWSER)test("185 两个行业接入十六件原件，核对原始表面、宽窄布局和真实回调",async t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"displays185-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  addTo(Object.keys(profile),dir);
  const engine=process.env.ORBIT_BROWSER;
  const browser=await require("playwright")[engine].launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:1400,height:1000},reducedMotion:"reduce"});
  page.setDefaultTimeout(3800);
  const errors=[],evidence=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.route("**/*",r=>{
    const file=new URL(r.request().url()).pathname.slice(1);
    if(!file)return r.fulfill({contentType:"text/html",body:'<!doctype html><meta charset=utf-8><style>body{margin:0;background:#f5f6fa;font:14px system-ui}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,385px),1fr));gap:20px;align-items:start;padding:16px}main>div{min-width:0}#motion-revenue,#chart-panels,#chart-quality{grid-column:1/-1}</style><main></main>'});
    if(!/^(original\/)?[a-z-]+\.mjs$/.test(file))return r.abort();
    return r.fulfill({contentType:"text/javascript",path:path.join(dir,file)});
  });
  await page.goto("http://checks.invalid/");
  const shots=process.env.DISPLAYS185;
  if(shots) fs.mkdirSync(shots,{recursive:true});
  for(const kind of ["original","library","equipment"]){
   await page.evaluate(async ({profile,kind,content})=>{
     const {mount}=await import("/index.mjs");
     window.models?.forEach(m=>m.destroy());
     document.querySelector("main").replaceChildren();
     window.calls=[];
     window.models=Object.keys(profile).map(id=>{
       const host=document.createElement("div");
       document.querySelector("main").append(host);
       host.id=id;
       const direct=/^(chart|pk)-/.test(id);
       const onEvent=(event,d)=>calls.push([id,event,direct?d:d.value]);
       const props=direct?content[id]:{content:content[id]};
       return mount(id,host,{theme:"violet",showTitle:id.startsWith("pk-"),onEvent,...(kind==="original"?{}:{...props,readOnly:id!=="pk-aspect"})});
     });
   },{kind,profile,content:samples(kind)});
   for(const width of [1400,390]){
     await page.mouse.move(0,0);
     await page.setViewportSize({width,height:1000});
     await page.evaluate(async()=>{await document.fonts.ready;await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))});
     const metrics=await page.evaluate(profile=>models.map(m=>{
       const root=m.root,id=root.host.dataset.orbitItem;
       const [surface,feature]=profile[id],node=root.querySelector(surface),mark=root.querySelector(feature);
       if(!node||!mark)throw Error(id+" 组件缺少视觉锚点");
       const css=getComputedStyle(node), box=mark.getBoundingClientRect();
       return {id,style:[css.backgroundColor,css.borderRadius,css.boxShadow,css.fontFamily],
         shape:box.width>0&&box.height>0,overflow:root.querySelector(".original-root").scrollWidth-root.host.clientWidth,
         defaults:/接待会话|实收|回款|回访|订阅|接手|客户|商机|座席|坐席|北京时间|缓存|GiB|MiB|像素/.test(node.innerText)};
     }),profile);
     if(shots)await page.screenshot({path:path.join(shots,[engine,kind,width].join("-")+".png"),fullPage:true});
     evidence.push({kind,width,metrics});
     if(kind!=="original"){
       assert(await page.locator(".lib-range").evaluate(node=>node.getBoundingClientRect().top>=node.getRootNode().host.getBoundingClientRect().top-1));
       const original=evidence.find(e=>e.kind==="original"&&e.width===width);
       for(const [i,m] of metrics.entries()){
        assert.equal(m.defaults,false,m.id);
        assert.equal(m.overflow<=2,true,m.id+" "+width+" overflow "+m.overflow);
        assert.equal(m.shape,true,m.id+" "+width);
        assert.deepEqual(m.style,original.metrics[i].style,m.id);
       }
       const probes=await page.evaluate(inspectOriginals);
       assert.deepEqual(probes.flatMap(p=>p.issues),[]);
     }
   }
   if(kind!=="original"){
     for(const [id,num] of Object.entries({"live-deal":0,"live-calendar":3,"live-timeline":2,"live-event":0,"dc-flag":0,"dc-money":1,"dc-summary":2,"motion-revenue":0}))
       await page.locator("main>#"+id+" [data-view-command]").nth(num).click();
     const trace=await page.evaluate(()=>calls);
     const equipment=kind==="equipment";
     assert.deepEqual(trace.map(x=>x[2]),[0,"2026-12-04",2,0,0,1,2,13].map(v=>equipment&&typeof v==="number"?"EQ-"+(40+v):v));
     assert(trace.every(x=>x[1]==="navigate"));
     const plot=page.locator(".rev-plot");
     await plot.press("ArrowLeft");
     await page.locator("main>#motion-revenue [data-view-command]").click();
     assert.equal(await page.evaluate(()=>calls.at(-1)[2]),equipment?"EQ-52":12);
     assert((await page.locator(".rev-kpi strong").innerText()).includes(equipment?"36":"112"));
     await page.locator(".rev-type").first().click();
     assert((await page.locator(".rev-kpi strong").innerText()).includes(equipment?"21":"60"));
     await page.locator("[data-reading]").first().click();
     assert.equal(await page.locator(".dc-clock strong").innerText(),equipment?"0":"1");
     await page.locator(".oq-plot").press("Shift+ArrowLeft");
     await page.locator(".oq-plot").press("Enter");
     assert.deepEqual(await page.evaluate(()=>calls.at(-1)[2].ids),equipment?["EQ-66","EQ-67"]:[26,27]);
     assert.deepEqual(await page.evaluate(()=>calls.at(-1).slice(0,2)),["chart-quality","select"]);
     await page.locator("[data-lib-days='7']").click();
     await page.locator("[data-lib-plan='1']").click();
     assert.deepEqual(await page.evaluate(()=>calls.slice(-2)),[
       ["chart-panels","change",{days:7}],["chart-panels","select",{days:7,plan:1}]
     ]);
     assert.equal(await page.locator(".pk-remaining").innerText(),equipment?"可用 8 台":"可用 20 册");
     assert.equal(await page.locator("main>#pk-storage .lib-group").getAttribute("data-view-commands"),"0");
     assert.equal(await page.locator("main>#pk-storage button").count(),0);
     const inputs=page.locator(".pk-pixels input"),lock=page.locator(".pk-pixels button");
     assert.equal(await lock.isDisabled(),equipment);
     if(!equipment)await lock.click();
     await inputs.first().fill(equipment?"12000":"17.5");
     const expected=equipment?{value:[12000,8000],locked:true}:{value:[17.5,16],locked:false};
     assert.deepEqual(await page.evaluate(()=>calls.at(-1)),["pk-aspect","change",expected]);
     assert.equal(await inputs.last().inputValue(),String(expected.value[1]));
     const before=await page.evaluate(()=>calls.length);
     await inputs.first().fill(equipment?"12001":"17.9");
     assert.equal(await inputs.first().getAttribute("aria-invalid"),"true");
     await inputs.first().press("Enter");
     assert.equal(await inputs.first().inputValue(),String(expected.value[0]));
     await page.evaluate(disabled=>{
       const m=models.find(m=>m.root.host.dataset.orbitItem==="pk-aspect");
       m.update({disabled,readOnly:!disabled});
       m.root.querySelector(".pk-reset").dispatchEvent(new Event("click"));
     },equipment);
     assert(await inputs.first().isDisabled());
     assert.equal(await page.evaluate(()=>calls.length),before);
     evidence.at(-1).calls=await page.evaluate(()=>calls);
   }
  }
  assert.deepEqual(errors,[]);
  if(shots)fs.writeFileSync(path.join(shots,engine+".json"),JSON.stringify(evidence,null,2));
});

"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const path=require("node:path"),fs=require("node:fs"),os=require("node:os");
const {addTo}=require("../saas-ui-composer/scripts/library.js");

function exportFields(t){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"orbit-fields-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  addTo(["ui-field","ui-select","ui-filters","ui-matrix"],dir);
  return dir;
}

test("日期范围、图文选择和分码草稿共用原生提交与下线回退",async t=>{
  const {renderBusiness:render}=await import(path.join(exportFields(t),"index.mjs"));
  assert.throws(()=>render("ui-field",{type:"date-range",name:"day",endName:"day"}),/endName/);
  const html=render("ui-field",{type:"date-range",name:"from",endName:"to",value:["2027-01-01","2027-01-02"]});
  assert.match(html,/name="from".+value="2027-01-01"/);
  assert.match(html,/name="to".+value="2027-01-02"/);
  const options=render("ui-select",{enhanced:true,multiple:true,choices:[{value:1,label:"<unsafe>",description:"<alt>"},{value:2,label:"b"}],value:[1,2]});
  assert.doesNotMatch(options,/<unsafe>|<alt>/);
  assert.equal(options.match(/ selected/g).length,2);
  assert.match(render("ui-matrix",{enhanced:true,editable:true,dimensions:[{key:"S"}]}),/data-oe="quantity"/);
});

if(process.env.ORBIT_BROWSER)test("离线导出包实测单日期、可搜索图文多选、时间、区间、错误恢复、重置与金额提交",async t=>{
  const dir=exportFields(t);
  const browser=await require("playwright")[process.env.ORBIT_BROWSER].launch();
  t.after(()=>browser.close());
  const p=await browser.newPage({viewport:{width:950,height:790}});
  const errors=[];
  p.setDefaultTimeout(3200);
  p.on("pageerror",e=>errors.push(e.message));
  await p.route("**/*",route=>{
    const file=new URL(route.request().url()).pathname.slice(1);
    if(!file)return route.fulfill({contentType:"text/html",body:'<!doctype html><meta charset="utf-8"><body style="margin:20px;background:#f5f6fa"><form><div id="style"></div><div id="due"></div><div id="cost"></div><div id="time"></div><div id="range" data-form-full></div><button type="submit">提交</button></form><main></main>'});
    if(!/^(original\/)?[a-z-]+\.mjs$/.test(file))return route.abort();
    return route.fulfill({contentType:"text/javascript",path:path.join(dir,file)});
  });
  await p.goto("http://editors.test/");
  await p.evaluate(async()=>{
    const {embedBusiness,mount,bindBusinessForm}=await import("/index.mjs");
    const form=document.querySelector("form");
    const tokens={primary:"#2666b4","on-primary":"white",surface:"#fff",line:"#e1e6ef",ink:"#1d2536",muted:"#68738b"};
    window.events=[];
    const draw=(key,props,kind="ui-field")=>embedBusiness(kind,document.getElementById(key),{name:key,enhanced:true,required:true,tokens,onEvent:(t,e)=>events.push([t,e]),...props});
    window.styleEditor=draw("style",{label:"产品",showLabel:true,searchable:true,multiple:true,value:[1],choices:[
      {value:1,label:"复古阅读台灯",description:"LT-1001 · 胡桃木",pictureHTML:()=>'<i style="width:32px;height:36px;background:#c2aa98;border-radius:6px"></i>'},
      {value:2,label:"小型便携夜灯",description:"LT-1002 · 雾白色"},{value:3,label:"缺货",disabled:true}]},"ui-select");
    draw("due",{type:"date",label:"交付日期",min:"2026-12-27",max:"2027-02-10",value:"2027-01-03"});
    draw("time",{type:"time",label:"时间",value:"09:20"});
    draw("range",{type:"date-range",name:"start",endName:"end",value:"2027-01-10",endValue:"2027-01-11"});
    draw("cost",{type:"money",label:"加工费",value:95,unit:"元 / 件",submitUnit:"cents",min:0});
    window.business=bindBusinessForm(form,{layout:"grid",onSubmit(data){window.sent=[...data]}});
    window.shadow=mount("ui-field",document.querySelector("main"),{type:"date",value:"2028-02-28",enhanced:true,tokens});
  });
  const due=p.locator('#due input[type=date]');
  assert.equal(await p.locator("form").evaluate(n=>getComputedStyle(n).display),"grid");
  assert.equal(await due.evaluate(n=>getComputedStyle(n).borderTopColor),"rgba(0, 0, 0, 0)");
  await due.click();
  const day=s=>p.locator('[data-date="'+s+'"]');
  assert.equal(await day("2027-01-03").getAttribute("aria-pressed"),"true");
  if(process.env.ORBIT_EDITOR_CAPTURE)await p.screenshot({path:path.join(os.tmpdir(),"fields182-calendar.png")});
  await p.getByRole("button",{name:"上个月"}).click();
  assert.equal(await day("2026-12-26").isDisabled(),true);
  await day("2026-12-31").focus();
  await p.keyboard.press("ArrowRight");
  await p.keyboard.press("Enter");
  assert.equal(await due.inputValue(),"2027-01-01");
  assert.ok(await due.evaluate(n=>n.matches(":focus")));
  await p.locator("#due .oe-clock").click();
  await p.keyboard.press("Escape");
  assert.equal(await p.locator(".oe-pop").count(),0);
  await p.locator("#style .oe-trigger").click();
  assert.equal(await p.getByRole("option",{name:"缺货"}).isDisabled(),true);
  await p.getByRole("searchbox").fill("1002");
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("Enter");
  await p.keyboard.press("Escape");
  assert.deepEqual(await p.evaluate(()=>new FormData(document.forms[0]).getAll("style")),["1","2"]);
  assert.ok(await p.evaluate(()=>events.some(([t,e])=>t==="change"&&e.value?.[1]===2)));
  await p.locator("#time .oe-clock").click();
  await p.locator(".oe-time input").first().fill("14");
  await p.getByRole("button",{name:"确定"}).click();
  assert.equal(await p.locator("#time input").inputValue(),"14:20");
  await p.locator('#range [name=start]').fill("2027-01-17");
  assert.ok(await p.locator('#range [name=end]').evaluate(el=>el.validity.rangeUnderflow));
  await p.locator('#range [name=end]').fill("2027-01-19");
  await p.locator('#cost input').fill("-1");
  await p.locator('[type=submit]').click();
  assert.ok(await p.locator('#cost .oe-error').isVisible());
  await p.locator('#cost input').fill("12.34");
  assert.ok(await p.evaluate(()=>events.some(([t,e])=>t==="input"&&e.value===12.34)));
  await p.locator('[type=submit]').click();
  assert.equal(await p.evaluate(()=>Object.fromEntries(sent).cost),"1234");
  await p.evaluate(()=>document.forms[0].reset());
  assert.equal(await due.inputValue(),"2027-01-03");
  assert.equal(await p.locator("#style .oe-trigger").innerText().then(t=>t.includes("台灯")),true);
  await p.setViewportSize({width:342,height:690});
  await p.locator("main .oe-clock").click();
  const rect=await p.locator("main .oe-pop").boundingBox();
  assert.ok(rect.x>=0 && rect.y>=0 && rect.x+rect.width<=342 && rect.y+rect.height<=690);
  await day("2028-02-29").click();
  assert.equal(await p.locator("main input").inputValue(),"2028-02-29");
  await p.evaluate(()=>{shadow.destroy();styleEditor.destroy();business.destroy()});
  assert.deepEqual(errors,[]);
});

test("增强、原生回退和传统控件的原件核验，弹层仅豁免被实际覆盖的点",{
  skip:!process.env.ORBIT_BROWSER && process.env.DELIVERY_BROWSER!=="1"
},async t=>{
  const dir=exportFields(t);
  const visual=require("../saas-ui-composer/scripts/visual-review.js");
  const geometry=require("../saas-ui-composer/scripts/geometry-audit.js");
  const engine=process.env.ORBIT_BROWSER||process.env.ENGINE||"chromium";
  const browser=await require("playwright")[engine].launch();
  t.after(()=>browser.close());
  for(const native of [false,true]){
    const page=await browser.newPage({viewport:{width:900,height:800},reducedMotion:"reduce"});
    page.setDefaultTimeout(2500);
    if(native)await page.addInitScript(()=>Object.defineProperty(HTMLElement.prototype,"showPopover",{value:undefined}));
    await page.route("**/*",r=>{
      const file=new URL(r.request().url()).pathname.slice(1);
      if(!file)return r.fulfill({contentType:"text/html",body:'<!doctype html><meta charset=utf-8><main><dialog style="width:440px"><form style="display:grid;gap:8px"></form></dialog></main>'});
      if(!/^(original\/)?[a-z-]+\.mjs$/.test(file))return r.abort();
      return r.fulfill({contentType:"text/javascript",path:path.join(dir,file)});
    });
    await page.goto("https://offline.test/");
    await page.evaluate(async()=>{
      const {embedBusiness,mount}=await import("/index.mjs");
      const form=document.querySelector("form"), choices=["展示","核对"];
      const add=(region,id,opt,fn=embedBusiness)=>{
        const host=document.createElement("div");
        form.append(host);
        fn(id,host,{name:region,region,enhanced:true,...opt});
      };
      add("choice","ui-select",{choices,showLabel:true,searchable:true});
      add("due","ui-field",{type:"date",value:"2027-01-03",min:"2026-12-27",max:"2027-02-12"});
      add("range","ui-field",{type:"date-range",endName:"until"});
      add("money","ui-field",{type:"money",value:42});
      add("legacy","ui-field",{type:"text",enhanced:false});
      add("filter","ui-select",{choices,enhanced:false});
      add("time","ui-field",{type:"time"},mount);
      document.querySelector("dialog").showModal();
    });
    const snapshot=await visual.inspect(page);
    assert.deepEqual(snapshot.issues,[]);
    assert.equal(snapshot.positions.length,7);
    assert.equal(snapshot.positions.filter(x=>x.mode==="native").length,6);
    assert.equal(snapshot.positions.filter(x=>x.mode==="mount").length,1);
    if(!native){
      for(const trigger of [".oe-trigger",".oe-clock"]){
        await page.locator(trigger).first().click();
        await page.locator(".oe-pop").waitFor();
        const opened=await visual.inspect(page);
        assert.deepEqual(opened.issues,[]);
        assert.ok(opened.originals.some(k=>k.checks.includes("picker-panel")));
        const audit=await page.evaluate(geometry,{});
        assert.deepEqual(audit.controlIssues,[]);
        assert.deepEqual(audit.boundaryIssues,[]);
        assert.equal(audit.boundaryChecks.containers,2);
        assert.equal(audit.controls.length,2);
        if(trigger===".oe-clock"){
          await page.getByRole("button",{name:"上个月"}).click();
          assert.equal(await page.getByRole("button",{name:"上个月"}).isDisabled(),true);
          assert.ok(await page.locator(".oe-pop").evaluate(el=>el.matches(":focus-within")));
        }
        await page.keyboard.press("Escape");
        assert.equal(await page.locator("dialog[open]").count(),1);
        assert.equal(await page.locator(".oe-pop").count(),0);
      }
      await page.locator(".oe-clock").first().click();
      await page.getByRole("button",{name:"下个月"}).click();
      assert.equal(await page.getByRole("button",{name:"下个月"}).isDisabled(),true);
      await page.keyboard.press("Escape");
      assert.ok(await page.locator('input[name="due"]').evaluate(el=>el.matches(":focus")));
      assert.equal(await page.locator('input[name="due"]').inputValue(),"2027-01-03");
      await page.evaluate(()=>{
        const dlg=document.querySelector("dialog");
        const input=dlg.querySelector('input[name="money"]');
        const r=input.getBoundingClientRect();
        const cover=document.createElement("div");
        cover.style.cssText="position:fixed;z-index:20;width:30px;height:14px;top:"+r.top+"px;left:"+(r.left+20)+"px";
        dlg.append(cover);
        dlg.querySelector(".oe-trigger svg").style.display="none";
        dlg.querySelector(".oe-shell").style.setProperty("border","none","important");
      });
      const broken=await visual.inspect(page);
      assert.ok(broken.issues.some(x=>x.includes("选择框箭头")));
      assert.ok(broken.issues.some(x=>x.includes("输入边框")));
      assert.ok((await page.evaluate(geometry,{})).boundaryIssues.some(x=>x.includes("被遮挡")));
    }
    await page.close();
  }
});

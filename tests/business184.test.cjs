"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const path=require("node:path"),fs=require("node:fs"),os=require("node:os");
const {addTo}=require("../saas-ui-composer/scripts/library.js");
const components=path.resolve(__dirname,"../saas-ui-composer/components");
function exportKit(t) {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"portable-detail-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  addTo(["ui-master-detail","ui-work-queue","ui-document","ui-detail","ui-actions","ui-table","ui-matrix","ui-status"],dir);
  return dir;
}

test("详情原件跨品类、设备和账务使用同一接口，嵌套内容逐项过滤，普通值按文本处理",async t=>{
  const {renderBusiness:render}=await import(path.join(exportKit(t),"index.mjs"));
  for(const [name,keys] of [["成衣",["S","M","L","XL"]],["巡检站",["进线","出线"]],["费用",["未核销","已核销","退款"]]]){
    const props={embedded:true,hideHeading:true,value:0,
      item:{name,description:"<编号>",act:"view:0",value:0,status:{label:"在用",stage:2}},
      fields:[["数量",0],{label:"供应方",value:"<甲>"},{label:"隐藏字段",authorized:false}],
      matrices:[{label:"分项",region:"first",dimensions:[...keys.map((name,value)=>({name,value})),{label:"隐藏数量",authorized:false}]},
        {label:"补充",region:"second",dimensions:[{name:"<补充>",value:0}]},{visible:false,label:"隐藏矩阵",dimensions:[{name:"Y",value:99}]}],
      related:[{value:12,label:"来源",act:"view:12",description:"<来源>",status:{label:"进行中"}},{label:"隐藏单",authorized:false}],
      history:[{time:"12:00",label:"<复核>"},{time:"隐藏事件",visible:false}],
      actions:[{action:"review",label:"复核",act:"review:0"},{action:"hidden",label:"隐藏操作",authorized:false}]};
    const html=render("ui-detail",props);
    assert.doesNotMatch(html,/<h2|隐藏|<复核>|<甲>|<来源>|<编号>/);
    assert.match(html,/&lt;复核&gt;/);
    assert.match(html,/data-shop="review" data-value="0"/);
    assert.match(html,/data-record="0"/);
    assert.equal(html.match(/data-orbit-item="ui-matrix"/g).length,2);
    assert.equal(html.match(/data-orbit-item="ui-actions"/g).length,2);
    assert.ok(keys.every(key=>html.includes(">"+key+"<")));
    const readOnly=render("ui-detail",{...props,readOnly:true});
    assert.match(readOnly,/data-act="view:12"/);
    assert.doesNotMatch(readOnly,/data-shop="review"/);
    assert.equal(render("ui-detail",{...props,authorized:false}),"");
    const single=render("ui-detail",{embedded:true,matrix:{dimensions:[
      {name:"公开",value:0},{name:"隐藏",value:4,visible:false},{name:"私有",value:8,authorized:false}
    ]}});
    assert.match(single,/公开/);
    assert.doesNotMatch(single,/隐藏|私有/);
  }
});

test("原生提交与普通动作分开，平衡图册需显式启用",async t=>{
  const {renderBusiness:render}=await import(path.join(exportKit(t),"index.mjs"));
  const props={form:"outer",actions:[{action:"cancel",readOnly:true,act:"close",label:"取消"},
    {action:"save",type:"submit",act:"duplicate",name:"intent",label:"确认"},
    {action:"hidden",type:"submit",label:"禁止",authorized:false}]};
  const html=render("ui-actions",props);
  assert.match(html,/<button type="submit" form="outer" name="intent" value="save">确认/);
  assert.doesNotMatch(html,/data-shop="save"|duplicate|禁止/);
  assert.doesNotMatch(render("ui-actions",{...props,readOnly:true}),/submit/);
  const input={view:"gallery",rows:[{id:0,pictureHTML:()=>"<img>"}]};
  assert.doesNotMatch(render("ui-table",input),/data-gallery/);
  assert.match(render("ui-table",{...input,galleryLayout:"balanced"}),/data-gallery="balanced"/);
});

if(process.env.ORBIT_BROWSER)test("原件离线导出与真实宿主集成",async t=>{
  const dir=exportKit(t);
  const browser=await require("playwright")[process.env.ORBIT_BROWSER].launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:2230,height:1080},reducedMotion:"reduce"});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.setDefaultTimeout(4200);
  await page.route("**/*",route=>{
    const file=new URL(route.request().url()).pathname.slice(1);
    if(!file)return route.fulfill({contentType:"text/html",body:'<!doctype html><meta charset="utf-8"><body style="margin:0"><dialog></dialog><main></main>'});
    if(file==="tiles.svg")return route.fulfill({contentType:"image/svg+xml",path:path.join(__dirname,"fixtures",file)});
    if(!/^(original\/)?[\w-]+\.mjs$/.test(file))return route.abort();
    return route.fulfill({contentType:"text/javascript",path:path.join(file==="business-dialog.mjs"?components:dir,file)});
  });
  await page.goto("http://portable.test/");
  await page.evaluate(async()=>{
    window.kit=await import("/index.mjs");
    window.modals=await import("/business-dialog.mjs");
    window.box=document.querySelector("dialog");
    window.host=document.querySelector("main");
    // Host resize, deferred column update, then the newly painted geometry.
    window.afterLayout=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  });
  await t.test("表单外部提交走原生校验，回车只发一次，阻止忙碌时关闭，失败保留草稿，取消可恢复",async()=>{
    assert.equal(await page.evaluate(()=>{
      const denied=kit.embedBusiness("ui-detail",host,{authorized:false,title:"受限"});
      const count=host.querySelectorAll("button,dialog").length;
      denied.destroy();
      return count;
    }),0);
    await page.evaluate(()=>{
      window.requests=[];
      modals.openBusinessDialog(box,{title:"提交费用",kind:"edit",html:'<form id="claim"><input required name="ref"></form>',footerHTML:'<div id="footer"></div>'});
      const form=box.querySelector("form");
      window.actions=kit.embedBusiness("ui-actions",document.querySelector("#footer"),{
        form:"claim",actions:[
          {action:"cancel",label:"取消",readOnly:true},
          {action:"locked",label:"不可用",disabled:true},
          {type:"submit",action:"save",name:"intent",label:"保存",primary:true}
        ],onEvent(type){if(type==="navigate")modals.requestDialogClose(box);else requests.push(type)}
      });
      window.editor=kit.bindBusinessForm(form,{onSubmit(data){
        requests.push(Object.fromEntries(data));
        return new Promise(resolve=>window.finish=resolve);
      }});
    });
    const submit=page.locator("#footer [type=submit]");
    await submit.click();
    assert.equal(await page.evaluate(()=>requests.length),0);
    await page.locator("#claim input").fill("A41");
    await page.locator("#claim input").press("Enter");
    await page.waitForSelector('#claim[aria-busy="true"]');
    await page.keyboard.press("Escape");
    assert.deepEqual(await page.evaluate(()=>{
      box.querySelector("form").requestSubmit();
      return [box.open,!!box.ownerDocument.querySelector("dialog[data-business-dialog=confirm]"),requests,box.querySelectorAll("#footer button:disabled").length];
    }),[true,false,[{ref:"A41",intent:"save"}],3]);
    await page.evaluate(()=>finish(false));
    await page.locator("#footer [data-shop=cancel]").click();
    await page.locator("[data-bd-decision=keep]").click();
    assert.deepEqual(await page.evaluate(()=>[editor.dirty(),box.querySelector("input").value,box.querySelectorAll("#footer button:disabled").length]),[true,"A41",1]);
    await submit.click();
    await page.evaluate(()=>finish(true));
    assert.deepEqual(await page.evaluate(()=>[editor.dirty(),requests.length]),[false,2]);
    await page.evaluate(()=>{editor.destroy();actions.destroy();box.close()});
  });
  await t.test("按宿主宽度平衡九件商品，图块随宽度缩放，长名称不推歪数量行，队列与外框同轴",async()=>{
    await page.evaluate(()=>{
      host.style.width="1898px";
      window.gallery=kit.embedBusiness("ui-table",host,{view:"gallery",galleryLayout:"balanced",
        rows:Array.from({length:9},(_,i)=>({id:i,title:i===1?"大型机柜与线路网络组合套装".repeat(3):"电缆",
          description:"B"+i+" · 四芯",status:{label:"在库",stage:2},fields:[["材质","铜"],["单位","米"],["规格","常规"]],
          pictureHTML:()=>'<span style="background:#ebebeb 50% 100% / 300% 300%;width:72px;height:84px"></span>',
          dimensions:["甲","乙","丙","丁"].map((name,value)=>({name,value}))}))});
      window.galleryStats=async width=>{
        host.style.width=width+"px";
        await afterLayout();
        const cards=[...host.querySelectorAll(".orbit-record")],first=cards[0],image=first.querySelector(".orbit-picture span");
        return [cards.filter(el=>el.offsetTop===first.offsetTop).length,
          image.offsetWidth,getComputedStyle(image).backgroundPosition,
          new Set([...first.querySelectorAll(".orbit-cells > div")].map(el=>el.offsetTop)).size,
          first.querySelector(".orbit-matrix").getBoundingClientRect().top===cards[1].querySelector(".orbit-matrix").getBoundingClientRect().top,
          host.scrollWidth<=host.clientWidth+1];
      };
    });
    const wide=await page.evaluate(()=>galleryStats(1898));
    assert.deepEqual([wide[0],...wide.slice(2)],[5,"50% 100%",1,true,true]);
    const medium=await page.evaluate(()=>galleryStats(1080));
    assert.equal(medium[0],3);
    assert.ok(wide[1]>medium[1] && medium[1]>100);
    const narrow=await page.evaluate(()=>galleryStats(308));
    assert.deepEqual([narrow[0],narrow.at(-1)],[1,true]);
    assert.deepEqual(await page.evaluate(()=>{
      gallery.destroy();host.style.width="1898px";
      const queue=kit.mountWorkflow("ui-work-queue",host,{placement:"inline",queueWidth:"host",rows:[{id:1,title:"领用"}]});
      const edges=()=>{const rect=queue.root.querySelector(".wf-split").getBoundingClientRect();return [rect.left,rect.width]};
      const full=edges();queue.update({queueWidth:"default"});const classic=edges();queue.destroy();
      return [full,classic];
    }),[[0,1898],[289,1320]]);
  });
  await t.test("图册与检查器使用同一份资产记录，过滤与键盘选中不丢对象键",async()=>{
    const result=require("../saas-ui-composer/scripts/library").match({task:"gallery",
      bindings:{record:"资产",preview:"实拍图",stage:"状态"},partner:{key:"detail",role:"record",sharedKey:"资产"}});
    const proposal=result.plans.find(p=>p.component==="ui-master-detail");
    assert.equal(proposal.props.masterView,"gallery");
    await page.evaluate(plan=>{
      host.style.width="1440px";
      window.inspector=kit.mountWorkflow(plan.component,host,{...plan.props,readOnly:true,
        rows:["器材甲","器材乙","器材丙"].map((title,id)=>({id,title,authorized:id!==2,
          item:{name:title,pictureHTML:()=>'<img src="/tiles.svg" alt="实拍">'},
          status:{label:"待核对",stage:1},fields:[["位置","机房"+id]]}))});
    },proposal);
    const cards=page.locator("main [data-view=gallery] .orbit-open");
    assert.equal(await cards.count(),2);
    await cards.nth(1).press("Enter");
    assert.equal(await page.evaluate(()=>inspector.getState().selectedId),1);
    assert.match(await page.locator("main [data-orbit-item=ui-detail]").innerText(),/机房1/);
    await page.locator("main .wf-search").fill("器材甲");
    assert.equal(await page.evaluate(()=>inspector.getState().selectedId),0);
    await page.locator("main .wf-search").fill("器材丙");
    assert.equal(await cards.count(),0);
    assert.equal(await page.locator("main [data-orbit-item=ui-detail]").count(),0);
    await page.evaluate(()=>inspector.destroy());
  });
  assert.deepEqual(errors,[]);
});

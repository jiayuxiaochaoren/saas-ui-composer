"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"), os=require("node:os"), path=require("node:path");
const visual=require("../saas-ui-composer/scripts/visual-review");
const geometry=require("../saas-ui-composer/scripts/geometry-audit");
const {observe}=require("../saas-ui-composer/scripts/library");
const interaction={key:"history",selector:"#history .measures button:nth-child(2)",
  adjacent:"#history .measures button:first-child",states:["idle","hover","focus","selected","selected-hover"]};
const route={id:"report",states:["initial"],regions:[{id:"ui-trend",key:"history"}],interactions:[interaction]};
test("状态回放 · 缺少相邻控件、相邻目标相同或未先选中均无效",()=>{
  for(const patch of [{},{adjacent:undefined},{adjacent:interaction.selector},{states:["idle","selected-hover"]}]) {
    const errors=[];
    visual.validateInteractions({...route,interactions:[{...interaction,...patch}]},x=>errors.push(x));
    assert.equal(errors.length,Object.keys(patch).length?1:0);
  }
});
test("视觉分项 · 样式表、实例数量、专项和交互不能互相替代",()=>{
  const item={id:"ui-status",region:"label",mode:"native",parent:{id:"ui-table",region:"book"},instances:2};
  const pages=[{id:"book",regions:[{...item,status:"reused"}]}];
  const sheets={...item,integrity:"passed",tested:true,checks:["sheets"],issues:[]};
  const checked={...sheets,checks:["status-dot","badge"]};
  const sample=(...originals)=>({route:"book",observations:[item],visual:{positions:[item],originals,issues:[]}});
  const summary=(...orig)=>visual.summarizeReuse(pages,[sample(...orig)]);
  assert.equal(summary(sheets,sheets).fidelity.untested,1);
  assert.equal(summary(checked).integrity.untested,1);
  assert.equal(summary(checked).fidelity.untested,1);
  assert.equal(visual.checkVisual({},sample(checked),true).length,1);
  const report=summary(checked,checked);
  assert.equal(report.mode.native,1);
  assert.equal(report.integrity.passed,1);
  assert.equal(report.fidelity.passed,1);
  assert.equal(report.interaction.untested,1);
  assert.deepEqual(report.hierarchy,{children:1,roots:0});
  assert.deepEqual(report.positions[0].features,["status-dot","badge"]);
  assert.equal(report.positions[0].instances,2);
  assert.equal(summary(checked,{...checked,integrity:"failed"}).fidelity.failed,1);
});
if(process.env.DELIVERY_BROWSER==="1") {
  const fixture=async t=>{
    const engine=process.env.ENGINE||"chromium";
    const browser=await require("playwright")[engine].launch();
    t.after(()=>browser.close());
    const page=await browser.newPage({viewport:{width:1280,height:940},reducedMotion:"reduce"});
    await page.route("**/*",route=>{
      const name=new URL(route.request().url()).pathname.slice(1);
      if(!name)return route.fulfill({contentType:"text/html",body:'<!doctype html><main><div id="history" data-region="history"></div><div id="work"></div></main>'});
      if(!/^(original\/)?[a-z-]+\.mjs$/.test(name))return route.abort();
      return route.fulfill({contentType:"text/javascript",path:path.join(__dirname,"../saas-ui-composer/components",name)});
    });
    await page.goto("http://visual.invalid/");
    return page;
  };
  test("趋势 · 普通 DOM 和开放 Shadow DOM 五态回放，窄屏、缺失命中和贴边反例",async t=>{
    const page=await fixture(t);
    const temp=fs.mkdtempSync(path.join(os.tmpdir(),"visual180-"));
    t.after(()=>fs.rmSync(temp,{recursive:true,force:true}));
    for(const method of ["mount","embedBusiness"]) {
      await page.evaluate(async method=>{
        const build=(await import("/index.mjs"))[method];
        const days=Array.from({length:15},(_,i)=>({id:i,label:"12/"+(i+1)}));
        const values=days.map(d=>100+d.id);
        const metrics=["销售额","销售件数 · 件","销售订单 · 笔","生产入库 · 件"].map((title,i)=>({
          title,value:i?"4,285":"¥2,616,455",values,previous:values,delta:55.8
        }));
        window.chart=build("ui-trend",document.querySelector("#history"),{days,metrics,title:"产销趋势"});
        await document.fonts.ready;
      },method);
      for(const width of [320,390,520,521,699,700,916]) {
        await page.evaluate(w=>document.querySelector("#history").style.width=w+"px",width);
        const metrics=await page.evaluate(geometry,{autoBoundaries:true,surfaces:{trend:{
            selector:"#history >>> .measures button",minInline:8,minBlock:4
          }}});
        assert.equal(metrics.insetRows.length,4);
        assert.equal(metrics.surfaces.trend.length,4);
        assert.deepEqual(metrics.issues,[],method+width+" "+metrics.issues.join("/"));
      }
      await page.evaluate(()=>document.querySelector("#history").style.width="362px");
      const row={route:"report",state:"initial",issues:[],visual:await visual.inspect(page),
        observations:await page.evaluate(observe),screenshot:path.join(temp,method+".png")};
      assert.deepEqual(row.visual.issues,[]);
      const item=row.visual.positions.find(x=>x.region==="history");
      assert.equal(item.mode,method==="mount"?"mount":"native");
      assert.equal(item.parent,null);
      assert.deepEqual(row.visual.positions.find(x=>x.region==="chart-mode").parent,{id:"ui-trend",region:"history"});
      const play=async spec=>visual.replay(page,{plan:{pages:[{...route,interactions:[spec]}]},row,select:loc=>loc.click()});
      await play(interaction);
      assert.deepEqual(row.issues,[],method+" "+row.issues.join("/"));
      const both=row.interactions.at(-1);
      assert.equal(both.insets.filter(s=>s.pressed).length,1);
      assert.equal(both.insets.filter(s=>s.hover).length,1);
      assert(both.actual.neighbor.distinct);
      assert.deepEqual(visual.checkVisual(route,row,true,()=>null),[]);
      const report=visual.summarizeReuse([{...route,regions:[{...item,status:"reused"}]}],[row]);
      assert.equal(report.interaction.passed,1);
      await page.evaluate(()=>{
        for(const button of chart.root.querySelectorAll(".measures button")) button.style.paddingInline="0px";
      });
      const bad=await page.evaluate(geometry,{autoBoundaries:true,surfaces:{no:{selector:"#history >>> .absent"}}});
      assert.match(bad.issues.join(),/未找到可见的交互区域/);
      assert.match(bad.boundaryIssues.join(),/贴边/);
      assert(bad.insetRows.some(r=>r.pressed && r.start===0 && r.end===0));
      await play({...interaction,selector:".absent",states:["idle","hover"]});
      assert.match(row.issues.join(),/未找到交互目标/);
    }
  });
  test("空队列的原生提示与额外手写反馈分开识别",async t=>{
    const p=await fixture(t);
    await p.evaluate(async()=>{
      const {embedBusiness}=await import("/index.mjs");
      embedBusiness("ui-table",document.querySelector("#work"),{view:"queue",region:"todo",rows:[],empty:"没有待办"});
      const other=document.createElement("div");other.setAttribute("role","status");other.textContent="另一个回执";document.body.append(other);
    });
    const shot=await visual.inspect(p);
    assert.deepEqual(shot.issues,[]);
    assert(shot.originals.find(r=>r.checks.includes("records-empty")));
    const result=await p.evaluate(require("../saas-ui-composer/scripts/delivery-audit").discover);
    assert.deepEqual(result.manual.filter(r=>r.kind==="feedback").map(r=>r.at),["div"]);
  });
  test("禁用行不执行操作，验证呈现内距和禁用语义",async t=>{
    const page=await fixture(t);
    const temp=fs.mkdtempSync(path.join(os.tmpdir(),"disabled180-"));
    t.after(()=>fs.rmSync(temp,{recursive:true,force:true}));
    await page.setContent('<style>button{display:flex;justify-content:space-between;width:200px;padding:8px}button:disabled{opacity:.5;pointer-events:none}</style><button data-region="task" data-inset-row><span>发送</span><span>1</span></button>');
    const spec={key:"task",selector:"button",states:["idle","disabled"]};
    const p={id:"page",regions:[{key:"task"}],states:["initial"],interactions:[spec]};
    const row={route:"page",state:"initial",issues:[],visual:await visual.inspect(page),observations:[],screenshot:path.join(temp,"task.png")};
    await visual.replay(page,{plan:{pages:[p]},row,disable:loc=>loc.evaluate(el=>el.disabled=true)});
    assert.deepEqual(row.issues,[]);
    assert.equal(row.interactions.at(-1).insets[0].disabled,true);
    assert.deepEqual(visual.checkVisual(p,row,true,()=>null),[]);
    row.interactions.at(-1).actual.disabled=false;
    assert.match(visual.checkVisual(p,row,true,()=>null).join(),/缺少禁用/);
  });
  test("排行、环图、表单 · 逐项核验可见特征，不向浏览器证据写入输入值",async t=>{
    const page=await fixture(t);
    await page.evaluate(async()=>{
      const {mount,embedBusiness}=await import("/index.mjs");
      const add=(fn,id,props)=>{
        const host=document.createElement("div");
        document.querySelector("#work").appendChild(host);
        host.dataset.region=id;
        return fn(id,host,{region:id,...props});
      };
      add(mount,"ui-filters",{search:{region:"keyword",label:"关键词",value:"test-secret"},
        select:{region:"status",choices:["草稿","已提交"]}});
      add(embedBusiness,"ui-matrix",{editable:true,dimensions:[{name:"S",value:1},{name:"M",value:3}]});
      add(mount,"ui-progress",{used:2,total:5});
      add(embedBusiness,"ui-detail",{embedded:true,title:"订单详情",fields:[["数量","3 件"]]});
      const items=["A店","B店"].map((label,i)=>({id:i+1,label,value:80+i}));
      add(mount,"ui-donut",{items});
      add(embedBusiness,"ui-ranking",{items,metric:{field:"value",label:"销量",unit:"件"}});
      await document.fonts.ready;
    });
    for(const w of [360,720]) {
      await page.evaluate(w=>document.querySelector("#work").style.width=w+"px",w);
      const shot=await visual.inspect(page);
      assert.deepEqual(shot.issues,[],shot.issues.join("/"));
      assert(!JSON.stringify(shot).includes("test-secret"));
      assert(shot.originals.every(o=>o.integrity==="passed" && o.tested));
      const audit=await page.evaluate(geometry,{autoBoundaries:true});
      assert.equal(audit.insetRows.filter(r=>r.kind==="ranking").length,2);
      assert.equal(audit.insetRows.filter(r=>r.kind==="legend").length,2);
      assert.deepEqual(audit.boundaryIssues,[],w+" "+audit.boundaryIssues.join("/"));
    }
    for (const width of [390,530,531]) {
      await page.setViewportSize({width,height:940});
      await page.evaluate(w=>document.querySelector("#work").style.width=(w-32)+"px",width);
      const result=await visual.inspect(page);
      assert.deepEqual(result.issues,[],result.issues.join("/"));
      assert(result.originals.find(o=>o.id==="ui-ranking").checks.includes(width<=530?"rank-compact":"rank-number"));
    }
    await page.setViewportSize({width:1280,height:940});
    await page.evaluate(()=>document.querySelector("#work").style.width="720px");
    await page.addStyleTag({content:".ranked button>.ordinal{transform:translateX(-8px)}"});
    const broken=await page.evaluate(geometry,{autoBoundaries:true});
    assert.match(broken.boundaryIssues.join(),/ranking.*贴边/);
  });
  test("空预警保留中性样式，办理看板和状态回执均检查可见内容",async t=>{
    const page=await fixture(t);
    await page.evaluate(async()=>{
      const {mount}=await import("/index.mjs");
      for(const [id,props] of [["dc-flag",{count:0,label:"预警",note:"暂无记录"}],
        ["ui-feedback",{text:"提交成功",inline:true,duration:0}],
        ["weft-board",{data:{stages:[{id:"w",label:"待处理"},{id:"d",label:"完成"}],items:[{id:"42",title:"核对",stage:"w"}]}}]]) {
        const host=document.createElement("div");
        document.querySelector("#work").appendChild(host);
        host.dataset.region=id;
        mount(id,host,{...props,region:id});
      }
    });
    await page.locator("#dc-flag[data-clear]").waitFor({timeout:3000});
    const shot=await visual.inspect(page);
    assert.deepEqual(shot.issues,[],shot.issues.join("/"));
    for(const id of ["ui-feedback","weft-board","dc-flag"])assert(shot.originals.find(o=>o.id===id)?.tested,id);
    await page.locator(".wf-ticket [data-select] b").evaluate(n=>n.hidden=true);
    assert.match((await visual.inspect(page)).issues.join(),/看板/);
  });
  test("业务嵌入 · 表格、四种记录视图、矩阵与重复子控件均有实测，替换节点、隐藏标识均被发现",async t=>{
    const page=await fixture(t);
    for(const view of ["table","queue","gallery","timeline","picking"]) {
      await page.evaluate(async view=>{
        const {embedBusiness}=await import("/index.mjs");
        const rows=[1,2].map(id=>({id,title:"工单"+id,time:"01-01",status:{label:"待收货",stage:1},
          dimensions:[{label:"件",requiredQty:2,availableQty:1}],actions:[{label:"查看",action:"show"}]}));
        const columns=[{key:"title",kind:"entity",label:"工单"},{key:"status",kind:"status",label:"状态"},
          {kind:"actions",label:"操作",props:r=>({actions:r.actions})}];
        const pictureHTML=()=>'<svg viewBox="0 0 20 20" width="25" height="25"><circle cx="10" cy="10" r="8"/></svg>';
        window.table=embedBusiness("ui-table",document.querySelector("#work"),{region:"book",columns,rows,view,pictureHTML});
      },view);
      const shot=await visual.inspect(page);
      assert.deepEqual(shot.issues,[],view+" "+shot.issues.join("/"));
      const statuses=shot.positions.find(p=>p.id==="ui-status");
      assert.equal(statuses.instances,2);
      assert.deepEqual(statuses.parent,{id:"ui-table",region:"book"});
      assert.equal(shot.originals.filter(o=>o.id==="ui-status" && o.checks.includes("status-dot")).length,2);
      assert(shot.originals.every(o=>o.integrity==="passed" && o.tested));
    }
    await page.addStyleTag({content:".stage::before{display:none!important}"});
    const broken=await visual.inspect(page);
    assert.match(broken.issues.join(),/状态点/);
    await page.evaluate(()=>{ const status=table.root.querySelector(".stage"); status.replaceWith(status.cloneNode(true)); });
    assert.match((await visual.inspect(page)).issues.join(),/原件样式表或实例/);
  });
}

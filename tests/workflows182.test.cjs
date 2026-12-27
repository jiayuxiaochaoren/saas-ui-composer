"use strict";

const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path"), os=require("node:os");
const {addTo}=require("../saas-ui-composer/scripts/library.js");
const ids=["ui-document","ui-master-detail","ui-work-queue","ui-allocation","ui-trace"];
function exportKit(t) {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"workflow-182-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  addTo(ids,dir);
  return dir;
}

test("离线导出的五种业务流程使用当前项目原件",t=>{
  const src=fs.readFileSync(path.resolve(__dirname,"../saas-ui-composer/components/workflows.mjs"));
  assert.deepEqual(fs.readFileSync(path.join(exportKit(t),"workflows.mjs")),src);
});

if(process.env.ORBIT_BROWSER) test("真实浏览器验证单款录入、主从、队列、只读核对和跨对象事件跳转",async t=>{
  const dir=exportKit(t),browser=await require("playwright")[process.env.ORBIT_BROWSER].launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:2336,height:1120},reducedMotion:"reduce"});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.route("**/*",route=>{
    const file=new URL(route.request().url()).pathname.slice(1);
    if (!file) return route.fulfill({contentType:"text/html",body:'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><main></main>'});
    if (!/^(original\/)?[\w-]+\.mjs$/.test(file)) return route.abort();
    return route.fulfill({contentType:"text/javascript",path:path.join(dir,file)});
  });
  await page.goto("http://workflow.local/");
  await page.evaluate(async()=>{
    const {mountWorkflow}=await import("/index.mjs");
    window.host=document.querySelector("main");
    window.show=(id,props)=>{
      window.flow=mountWorkflow(id,host,{...props,tokens:{primary:"#2666b4","on-primary":"#fff",soft:"#f5f6fa",line:"#e1e6ee"}});
    };
    window.q=s=>flow.root.querySelector(s);
    window.all=s=>[...flow.root.querySelectorAll(s)];
    window.state=()=>flow.getState();
    window.fill=(input,value)=>{input.value=value;input.dispatchEvent(new Event("input",{bubbles:true}))};
    window.wait=()=>new Promise(resolve=>setTimeout(resolve,0));
    window.item=name=>({name,description:"Z-42 · 棕色",pictureHTML:()=>'<img alt="产品样图" src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 3 4%22%3E%3Cpath fill=%22%23e1dad4%22 d=%22M0 0h3v4H0z%22/%3E%3Cpath fill=%22%235a4132%22 d=%22M.4 1L1 .6H2l.6.4v1h-.4v1H.8V2H.4z%22/%3E%3C/svg%3E">'});
  });
  await t.test("单款表头和分码矩阵共同校验，只提交可见字段，支持实时合计和回执",async()=>{
    const r=await page.evaluate(async()=>{
      let calls=[],cancelled=false;
      show("ui-document",{authorized:true,header:{item:"A",unit:18.25,private:7},
        fields:[{name:"item",choices:["A","B"],label:"款号"},{name:"unit",type:"money",submitUnit:"cents",label:"加工费"}],
        matrix:{label:"分码数量",minTotal:1,dimensions:[{name:"S",value:0},{name:"M",value:0},{name:"X",value:99,visible:false}]},
        summary:({header,dimensions})=>"金额 "+header.unit*dimensions.reduce((n,d)=>n+d.value,0),
        onCancel:()=>cancelled=true,onSubmit:d=>{calls.push(d);return {ok:true}}});
      const before=[q("form").checkValidity(),!!q("[data-wf-add]"),all(".orbit-cells input").length];
      q("[data-wf-cancel]").click();
      fill(q(".orbit-cells input"),3);
      const summary=q("form > .wf-bar output").value;
      q("form").requestSubmit();
      await wait();
      const result=[cancelled,before,summary,calls,state().dirty];
      try{show("ui-document",{matrix:{dimensions:[{name:"S"},{name:"S"}]}})}
      catch(e){result.push(/唯一/.test(e.message))}
      return result;
    });
    assert.deepEqual(r,[true,[false,false,2],"金额 54.75",[{header:{item:"A",unit:1825},rows:[],dimensions:[{name:"S",value:3},{name:"M",value:0}]}],false,true]);
  });
  await t.test("主从带图并且按稳定键保留当前行，授权变化和筛空时撤回详情",async()=>{
    const r=await page.evaluate(()=>{
      const rows=[{id:0,title:"甲",item:item("甲")},{id:1,title:"乙",item:item("乙")}];
      show("ui-master-detail",{rows,columns:[{key:"title",label:"名称"}],detail:r=>({title:r.title+" · 详情"})});
      all('[data-shop=open]')[1].click();
      flow.update({rows:[...rows]});
      const result=[state().selectedId,all('tbody img').length,q('.order-item b').textContent];
      flow.update({rows:[rows[0],{...rows[1],authorized:false}]});
      result.push(state().selectedId,all('tbody img').length);
      fill(q('.wf-search'),"乙");
      return [...result,!!q('[data-wf-detail]'),!!q('[data-wf-empty]')];
    });
    assert.deepEqual(r,[1,2,"乙",0,1,false,true]);
  });
  await t.test("22 条记录先筛出 2 条，跨页办理后移除已回执项目并退出最后一个详情",async()=>{
    await page.evaluate(()=>{
      const rows=Array.from({length:22},(_,i)=>({id:i,state:[1,20].includes(i)?3:5,
        title:"MO-"+(1070+i),queueTitle:i===1?"收腰长袖连衣裙":"双排扣风衣",subtitle:"MO-"+(1070+i)+" · 550 件 · 12/30 交付",
        status:{label:"待质检",stage:0},item:item(i===1?"收腰长袖连衣裙":"双排扣风衣"),
        fields:[["加工厂","宁波合顺服饰"],["交期","2026-12-30"],["加工费用","¥52,250"]],
        matrix:{dimensions:[100,250,120,80].map((value,j)=>({name:["S","M","L","XL"][j],value}))},
        related:[{label:"查看工单",value:i}]}));
      show("ui-work-queue",{label:"连续质检",rows,isPending:r=>r.state===3,pageSize:10,authorized:true,
        actions:[{label:"不合格返工",action:"return",authorized:true},{label:"合格入库",action:"approve",authorized:true,primary:true}],
        onNavigate:()=>{},onSubmit:()=>({ok:true})});
    });
    await page.locator('.wf-choice').nth(1).hover();
    const r=await page.evaluate(()=>{
      const [selected,over]=all('.wf-choice'),buttons=all('.wf-footer button');
      return [state().ids,!!q('[data-wf-pages]'),all('.wf-choice img').length,!!q('.order-item img'),
        getComputedStyle(selected).backgroundColor!==getComputedStyle(over).backgroundColor,selected.clientWidth<=352,
        Math.abs(buttons[0].getBoundingClientRect().top-buttons.at(-1).getBoundingClientRect().top)<3];
    });
    assert.deepEqual(r,[[1,20],false,2,true,true,true,true]);
    for(const width of [2336,1280,721,719,390,280]) {
      const overflow=await page.evaluate(width=>{
        host.style.width=width+"px";
        return all('[data-workflow],.wf-panel,.wf-choice,.orbit-detail,.wf-footer').some(el=>el.scrollWidth>el.clientWidth+1);
      },width);
      assert.equal(overflow,false,"容器宽度 "+width);
      if(process.env.ORBIT_WORKFLOW_SCREENSHOTS && [1280,390].includes(width))
        await page.locator("main").screenshot({path:path.join(os.tmpdir(),"orbit-queue-182-"+width+".png")});
    }
    const result=await page.evaluate(async()=>{
      host.style.width="";
      flow.update({pageSize:1});
      all('[data-wf-pages] button')[1].click();
      const next=[state().page,state().selectedId];
      q("[data-shop=approve]").click();await wait();
      const after=[state().page,state().selectedId,!!q('[data-wf-pages]')];
      q("[data-shop=approve]").click();await wait();
      return [next,after,state().total,!!q("[data-wf-detail]"),!!q('[data-wf-empty]')];
    });
    assert.deepEqual(result,[[2,20],[1,1,false],0,false,true]);
  });
  await t.test("只读核对保留需求、可用、缺口、图片与关联操作，不虚构本次数量",async()=>{
    const r=await page.evaluate(()=>{
      let target;
      show("ui-allocation",{checkOnly:true,authorized:true,onSubmit:()=>({ok:true}),onNavigate:id=>target=id,
        rows:[{id:1,item:item("防护手套"),related:[{label:"查看",value:"R1"}],
          dimensions:[{name:"M",requiredQty:9,availableQty:4}]}]});
      q("[data-shop=related]").click();
      const result=[target,!!q("img"),q("[data-shortage=true] small").textContent,!!q("input,[type=submit],[data-wf-fill]"),
        q("form").textContent.includes("本次分配"),Object.hasOwn(state().rows[0].dimensions[0],"value")];
      flow.update({checkOnly:false,authorized:false});
      return [...result,all(".orbit-matrix").length];
    });
    assert.deepEqual(r,["R1",true,"缺口 5",false,false,false,1]);
  });
  await t.test("跨对象、跨页来源只通过显式授权解析，独立事件键保持事件归属",async()=>{
    const r=await page.evaluate(()=>{
      const calls=[],link={label:"查来源",value:"A",authorized:true,external:true};
      const rows=[{id:"R",title:"关联单",related:[link,{...link,authorized:false,value:"B"}],
        events:[{id:"1",time:"09:44",title:"生效",target:link},{id:"2",time:"09:47",title:"处理",target:{...link,authorized:undefined}}]}];
      show("ui-trace",{rows,onExternal:(id,row,{event})=>calls.push([id,row.id,event?.id??null])});
      all("[data-navigation]").forEach(b=>b.click());
      const selected=state().selectedId;
      flow.update({onExternal:null});
      return [calls,selected,all("[data-navigation]").length];
    });
    assert.deepEqual(r,[[["A","R",null],["A","R","1"]],"R",0]);
  });
  assert.deepEqual(errors,[]);
});

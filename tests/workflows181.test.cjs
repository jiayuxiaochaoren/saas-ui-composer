"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const {addTo}=require("../saas-ui-composer/scripts/library.js");
const ids=["ui-document","ui-master-detail","ui-work-queue","ui-allocation","ui-trace"];
function kit(t,ids) {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"workflows-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  addTo(ids,dir);
  return dir;
}
test("业务流程可按需离线导出，同一入口保留原件、独立示例和所需子控件",async t=>{
  for (const id of ids) {
    const pack=await import(path.join(kit(t,[id]),"index.mjs"));
    assert.deepEqual(pack.workflowIds,ids);
    assert.equal(typeof pack.mountWorkflow,"function");
    assert.equal(pack.components[id].meta.workflow,true);
    for (const part of ["ui-table","ui-field","ui-select","ui-matrix","ui-actions","ui-detail"])
      assert.equal(typeof pack.components[part],"function");
    const example=pack.workflowExample(id);
    assert.ok(example.rows.length);
    example.rows.length=0;
    assert.ok(pack.workflowExample(id).rows.length);
    assert.throws(()=>pack.mountWorkflow(ids.find(i=>i!==id),null),/导出/);
    assert.throws(()=>pack.embedBusiness(id,null),/完整流程/);
    assert.throws(()=>pack.workflowExample("unknown"),/未知/);
  }
});

if (process.env.ORBIT_BROWSER) test("直接使用独立包的五个流程",async t=>{
  const dir=kit(t,ids);
  const browser=await require("playwright")[process.env.ORBIT_BROWSER].launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:1080,height:960}});
  const errors=[];
  page.on("pageerror",error=>errors.push(error.message));
  await page.route("**/*",route=>{
    const file=new URL(route.request().url()).pathname.slice(1);
    if (!file) return route.fulfill({contentType:"text/html",body:'<!doctype html><meta charset="utf-8"><body><main></main>'});
    if (!/^(original\/)?[a-z-]+\.mjs$/.test(file)) return route.abort();
    return route.fulfill({contentType:"text/javascript",path:path.join(dir,file)});
  });
  await page.goto("http://workflows.test/");
  await page.evaluate(async()=>{
    const {mountWorkflow,workflowExample}=await import("/index.mjs");
    window.host=document.querySelector("main");
    window.show=(id,patch={})=>{
      window.item=mountWorkflow(id,host,{...workflowExample(id),...patch});
      window.q=sel=>item.root.querySelector(sel);
      window.all=sel=>[...item.root.querySelectorAll(sel)];
      window.state=()=>item.getState();
      window.fill=(el,value)=>{
        el.value=value;
        el.dispatchEvent(new Event("input",{bubbles:true}));
      };
      window.wait=()=>new Promise(resolve=>setTimeout(resolve,0));
    };
  });
  await t.test("明暗及容器断点两侧，真实空态、只读权限、原件和生命周期",async()=>{
    for (const id of ids) {
      const results=await page.evaluate(id=>{
        const result=[];
        for (const mode of ["light","dark"]) for (const width of [930,721,719,419,280]) {
          host.style.width=width+"px";
          show(id,{mode,region:"sample"});
          const panel=q("[data-workflow]");
          const ok=item.element[Symbol.for("orbit.original.integrity")]();
          if (!ok||panel.scrollWidth>panel.clientWidth+1)
            result.push([mode,width,ok,panel.scrollWidth,panel.clientWidth]);
          if (q(".wf-split") && (getComputedStyle(q(".wf-split")).gridTemplateColumns.split(" ").length>1)!==(width>720))
            result.push(["columns",width]);
        }
        for (const patch of [{authorized:false},{onSubmit:null},{readOnly:true}]) {
          show(id,patch);
          if (q("[data-wf-add],[data-wf-remove],[data-wf-fill],[type=submit],.wf-check,[data-shop=confirm]"))
            result.push(["write",patch]);
        }
        show(id,{rows:[]});
        if (!q("[data-wf-empty]")) result.push(["empty"]);
        const verify=item.element[Symbol.for("orbit.original.integrity")];
        item.root.querySelector("style").sheet.insertRule(".changed{display:none}");
        if (verify()) result.push(["tampered"]);
        item.destroy();
        if (verify()||host.children.length||item.root.adoptedStyleSheets.length) result.push(["cleanup"]);
        host.style.width="930px";
        return result;
      },id);
      assert.deepEqual(results,[],id);
    }
  });
  await t.test("表头改变收回无效选项，行键不随删除改变，失败留稿，成功后禁止重复提交",async()=>{
    const result=await page.evaluate(async()=>{
      const results=[],sent=[];
      show("ui-document",{onSubmit:async payload=>{
        sent.push(payload);
        if (sent.length===1) throw Error("需重新核对");
        return {ok:true,message:"单据已登记"};
      }});
      const submit=()=>q("form").requestSubmit();
      fill(q("[data-wf-header] select"),"西区");
      submit();
      results.push([q("[data-wf-line] select").value,sent.length,state().dirty]);
      fill(q("[data-wf-line] select"),"安全帽");
      q("[data-wf-add]").click();
      const key=state().rows[1].id;
      fill(all("[data-wf-line] select")[1],"安全帽");
      fill(all("[data-wf-line] input")[1],5);
      submit();
      await wait();
      results.push([sent.length,q("[role=status]").textContent]);
      q("[data-wf-remove]").click();
      submit();
      submit();
      await wait();
      results.push([state().dirty,sent.length,sent[0]?.rows[0]?.id===key,q("[role=status]").textContent]);
      submit();
      await wait();
      submit();
      results.push([state().dirty,sent.length,sent[1]?.rows[0]?.qty,q("[role=status]").textContent,q("[type=submit]").disabled]);
      return results;
    });
    assert.deepEqual(result,[["",0,true],[0,"请合并相同物品"],[true,1,true,"需重新核对"],[false,2,5,"单据已登记",true]]);
  });
  await t.test("主从核单保留当前对象，筛空收回详情，只读保留关联导航",async()=>{
    const result=await page.evaluate(()=>{
      show("ui-master-detail",{readOnly:true});
      all("[data-shop=open]")[1].click();
      const before=state().selectedId;
      q('[data-shop=sort][data-value=qty]').click();
      const sorted=all("tbody tr").map(row=>row.dataset.id),after=state().selectedId;
      fill(q(".wf-search"),"缺失");
      const none=!q("[data-wf-detail]")&&!state().selectedId;
      fill(q(".wf-search"),"手套");
      const found=state().selectedId;
      let link;
      show("ui-master-detail",{rows:[{id:0,title:"表头",related:[{value:12,label:"查看"}]}],onNavigate:id=>link=id,readOnly:true});
      q("[data-shop=related]").click();
      return [before,sorted,after,none,found,link];
    });
    assert.deepEqual(result,["R-18",["R-18","R-17"],"R-18",true,"R-17",12]);
  });
  await t.test("窄屏队列换单同时保留页面滚动、长列表滚动和焦点",async()=>{
    await page.setViewportSize({width:390,height:844});
    try {
      const r=await page.evaluate(async()=>{
        const previous=host.style.cssText;
        host.style.cssText="width:360px;padding-top:430px";
        const rows=Array.from({length:16},(_,i)=>({id:String(i),title:"工单 "+i,status:{label:"待检"},
          fields:Array.from({length:8},(_,j)=>["检查项 "+j,"待处理"])}));
        show("ui-work-queue",{rows});
        const el=all(".wf-choice")[9];
        el.scrollIntoView({block:"center"});
        el.focus({preventScroll:true});
        window.scrollTo(0,200);
        const read=()=>[window.scrollY,q("[data-wf-list]").scrollTop];
        const before=read();
        el.click();
        await wait();
        const after=read(), focused=item.root.activeElement===all(".wf-choice")[9];
        host.style.cssText=previous;
        item.destroy();
        return {before,after,focused};
      });
      assert.ok(r.before.every(x=>x>0));
      assert.deepEqual(r.after,r.before);
      assert.equal(r.focused,true);
    } finally {await page.setViewportSize({width:1080,height:960});}
  });
  await t.test("队列拒绝未授权动作，批量只处理已回执的键，更新后忽略旧请求",async()=>{
    const result=await page.evaluate(async()=>{
      const calls=[];
      const rows=[{id:0,title:"甲"},{id:1,title:"乙"},{id:2,title:"丙",actions:[{action:"x",label:"禁",authorized:false}]},
        {id:3,title:"不可见",authorized:false}];
      show("ui-work-queue",{rows,onSubmit(data){
        calls.push(data);
        return {ok:true,completedIds:[data.ids[0]]};
      }});
      const checks=all(".wf-check").length;
      q(".wf-check").click();
      all(".wf-check")[1].click();
      q("[data-shop=confirm]").click();
      const noWrite=calls.length;
      q("[data-wf-confirm]").click();
      await wait();
      const partial=state();
      q(".wf-check").click();
      q("[data-shop=confirm]").click();
      await wait();
      const next=state();
      const denied=!q("[data-shop=x]")&&!q(".wf-check");
      let release,signal;
      show("ui-work-queue",{rows,onSubmit:(_,context)=>new Promise(resolve=>{release=resolve;signal=context.signal;})});
      q("[data-shop=confirm]").click();
      item.update({readOnly:true});
      release({ok:true,message:"旧请求"});
      await wait();
      return [checks,noWrite,calls,partial.checkedIds,partial.ids,next.selectedId,denied,signal.aborted,state().ids,q("[role=status]").textContent];
    });
    assert.deepEqual(result,[2,0,[{action:"confirm",ids:[0,1]},{action:"confirm",ids:[1]}],[1],[1,2],2,true,true,[0,1,2],""]);
  });
  await t.test("拣配限制需求及可用量，拒绝超发、缺失和未获准的部分分配",async()=>{
    const result=await page.evaluate(async()=>{
      const calls=[];
      show("ui-allocation",{allowPartial:false,onSubmit:payload=>{calls.push(payload);return {ok:true};}});
      q("[data-wf-fill]").click();
      q("form").requestSubmit();
      await wait();
      const warning=q("[role=status]").textContent;
      item.update({allowPartial:true});
      fill(q("input"),9);
      q("form").requestSubmit();
      const invalid=!q("form").checkValidity();
      q("[data-wf-fill]").click();
      q("form").requestSubmit();
      await wait();
      let missing=false;
      try {show("ui-allocation",{rows:[{id:"x",dimensions:[{name:"S",requiredQty:1}]}]});}
      catch(error){missing=/availableQty/.test(error.message);}
      return [calls,warning,invalid,missing];
    });
    assert.deepEqual(result,[[{rows:[{id:"L-3",dimensions:[{name:"M",value:6},{name:"L",value:4}]}]}],
      "本次需要足额分配，请检查各规格的需求与库存",true,true]);
  });
  await t.test("重复键、越权键和无回执都不能移除任何待办，行级只读不参与批量",async()=>{
    const result=await page.evaluate(async()=>{
      const cases=[];
      for (const receipt of [undefined,{ok:true,completedIds:[0,0]},{ok:true,completedIds:[1]}]) {
        show("ui-work-queue",{rows:[{id:0,title:"甲"},{id:1,title:"乙",readOnly:true}],onSubmit:()=>receipt});
        q("[data-shop=confirm]").click();
        await wait();
        cases.push([state().ids,q("[role=status]").dataset.error,all(".wf-check").length]);
      }
      return cases;
    });
    assert.deepEqual(result,Array(3).fill([[0,1],"true",1]));
  });
  await t.test("显示单位与提交单位分离，只发送声明的列，新增键不复用已删除的键",async()=>{
    const result=await page.evaluate(async()=>{
      let payload;
      show("ui-document",{fields:[],rows:[{id:"new-1",price:0,internal:"hidden"}],
        columns:[{name:"price",type:"money",label:"金额",submitUnit:"cents",required:true}],
        onSubmit:p=>{payload=p;return {ok:true};},summary:null,validate:null});
      q("[data-wf-remove]").click();
      q("[data-wf-add]").click();
      fill(q("input"),"1.25");
      q("form").requestSubmit();
      await wait();
      return [payload,state().rows[0].price];
    });
    assert.deepEqual(result,[{header:{},rows:[{id:"new-2",price:125}]},1.25]);
  });
  await t.test("追溯筛除不可达关联，键盘进入及返回，重复对象键拒绝挂载",async()=>{
    await page.evaluate(()=>show("ui-trace",{readOnly:true}));
    await page.locator("[data-shop=related]").press("Enter");
    assert.deepEqual(await page.evaluate(()=>[state().selectedId,state().history,q("time").textContent]),["O-5",["R-17"],"10:18"]);
    await page.locator("[data-wf-back]").press("Enter");
    assert.deepEqual(await page.evaluate(()=>{
      const previous=state().selectedId;
      show("ui-trace",{rows:[{id:1,title:"<b>安全</b>",related:[{label:"不可访问",value:2}]},{id:2,authorized:false}]});
      const safe=!q("[data-shop=related]")&&!q("h2 b");
      try {show("ui-trace",{rows:[{id:1},{id:"1"}]});}
      catch (error) {return [previous,safe,/唯一/.test(error.message)];}
    }),["R-17",true,true]);
  });
  assert.deepEqual(errors,[]);
});

test("逐条核对布局保留表头与字段，缺标签或有排序时自动退回表格",async()=>{
  const {renderBusiness}=await import("../saas-ui-composer/components/original/business.mjs");
  const sample={rows:[{id:"100",name:"甲 & 乙"}],mobileLabels:true,mobileLayout:"records"};
  const build=(extra={},options={})=>renderBusiness("ui-table",{...sample,columns:[{key:"name",label:"商品",mobileSpan:"full",...extra}],...options});
  assert.match(build(),/data-mobile="records"/);
  assert.match(build(),/<thead>.*商品.*<\/thead>/s);
  assert.match(build(),/data-label="商品" data-span="full".*甲 &amp; 乙/s);
  for (const html of [build({label:""}),build({sortable:true}),build({},{mobileLabels:false}),build({},{mobileLayout:undefined})])
    assert.doesNotMatch(html,/data-mobile="records"/);
  assert.match(build({sortable:true}),/aria-sort="none"/);
});

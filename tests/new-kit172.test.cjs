const {test,before}=require("node:test")
const assert=require("node:assert/strict")
let ui
before(async()=>{
  const kit=await import("../saas-ui-composer/components/original/business.mjs")
  ui=kit.renderBusiness
  assert.equal(typeof kit.bindBusinessForm,"function")
  assert.equal(typeof kit.bindBusinessActions,"function")
})

test("行与单据分开标识，保留移动标签、零值和独立按钮",()=>{
  const columns=[
    {key:"doc",label:"单号",action:"open",act:r=>"doc:"+r.doc},
    {key:"total",label:"金额",kind:"amount",sortable:true},
    {key:"item",kind:"entity",label:"对象"},
    {key:"status",label:"状态",kind:"status"},
    {key:"parts",label:"规格",kind:"matrix"},
    {key:"ops",label:"操作",kind:"actions"}
  ]
  const rows=[1,2].map(event=>({event,doc:'X"<A',day:"周一",total:0,
    item:{name:"<img>",description:"001"},status:{label:"待办",stage:1},
    parts:{dimensions:[{label:"东仓",value:0}]},ops:{actions:[{action:"view",label:"查看"}]}}))
  const props={columns,rows,rowKey:r=>r.event,rowAct:r=>"doc:"+r.doc,mobileLabels:true,groupBy:"day",sort:{key:"total",direction:"desc"}}
  const html=ui("ui-table",props)
  assert.match(html,/data-id="1" data-act="doc:X&quot;&lt;A"/)
  assert.match(html,/data-id="2" data-act="doc:X&quot;&lt;A"/)
  assert.equal(html.match(/class="orbit-group"/g).length,1)
  assert.match(html,/aria-sort="descending"/)
  assert.match(html,/data-label="金额">0</)
  assert.match(html,/&lt;img&gt;/)
  assert.match(html,/ui-status/)
  assert.match(html,/ui-matrix/)
  assert.match(html,/ui-actions/)
  const empty=ui("ui-table",{...props,rows:[]})
  assert.match(empty,/<thead>/)
  assert.match(empty,/colspan="6">暂无数据/)
})

test("生产、仓储、财务使用同一数量组，无固定行业维度",()=>{
  for(const names of [["S","M","L","XL"],["一仓","二仓"],["首款","进度款","尾款"]]){
    const dimensions=names.map(name=>({name,label:name,region:"part-"+name,value:0}))
    const props={dimensions,required:true,editable:true,minTotal:1,step:.01}
    const html=ui("ui-matrix",props)
    assert.equal(html.match(/<input /g).length,names.length)
    assert.match(html,/data-min-total="1"/)
    assert.match(html,/required min="0" step="0.01"/)
    for(const name of names)assert.ok(html.includes(`name="${name}"`))
    assert.doesNotMatch(ui("ui-matrix",{...props,readOnly:true}),/<input/)
  }
  assert.throws(()=>ui("ui-matrix",{editable:true,dimensions:[{name:"one"},{name:"one"}]}),/唯一/)
})

test("单日日期、文本、金额与选择采用原生约束，金额不预设税率",()=>{
  assert.match(ui("ui-field",{type:"date",name:"due",min:"2026-01-01",required:true}),/name="due" required min="2026-01-01"/)
  assert.match(ui("ui-field",{name:"customer",value:'<"客户'}),/value="&lt;&quot;客户"/)
  const amount=ui("ui-field",{type:"money",name:"fee",submitUnit:"cents",value:500})
  assert.match(amount,/data-to-cents/)
  assert.match(amount,/step="0.01" value="500"/)
  assert.doesNotMatch(amount,/税率/)
  assert.match(ui("ui-select",{name:"owner",required:true,choices:["甲"]}),/name="owner" required/)
})

test("质检、财务、审批共用操作组，权限和关联导航独立",()=>{
  for(const pair of [["入库","返工"],["收款","红冲"],["批准","退回"]]){
    const props={embedded:true,region:"detail",related:[{value:"order1",label:"查看来源"}],
      actionsRegion:"actions",actions:pair.map((label,i)=>({label,action:"act"+i,authorized:!i}))}
    const html=ui("ui-detail",props)
    assert.ok(html.includes(pair[0]))
    assert.ok(!html.includes(pair[1]))
    assert.match(html,/data-region="actions"/)
    assert.match(html,/data-navigation/)
    const locked=ui("ui-detail",{...props,readOnly:true})
    assert.match(locked,/查看来源/)
    assert.doesNotMatch(locked,/data-shop="act/)
    assert.equal(ui("ui-actions",{actions:props.actions,readOnly:true}),"")
  }
})


// Set ORBIT_BROWSER=chromium or webkit with a local Playwright installation.
if(process.env.ORBIT_BROWSER) test("原生表单与办理行为跨页面实测",async()=>{
  const browser=await require("playwright")[process.env.ORBIT_BROWSER].launch()
  try{
    const page=await browser.newPage()
    const source=require("node:fs").readFileSync(require.resolve("../saas-ui-composer/components/original/business.mjs"),"utf8")
    await page.route("**/*",route=>route.request().url().endsWith("business.mjs")
      ?route.fulfill({contentType:"text/javascript",body:source})
      :route.fulfill({contentType:"text/html",body:"<!doctype html><meta charset=utf-8><body>"}))
    await page.goto("http://127.0.0.1/")
    const record=await page.evaluate(async()=>{
      const {renderBusiness:ui,bindBusinessForm,bindBusinessActions,create}=await import("./business.mjs")
      const form=document.createElement("form")
      document.body.append(form)
      const actions=[{action:"edit",label:"办理"},{action:"return",label:"退回"}]
      form.innerHTML=ui("ui-field",{name:"fee",type:"money",value:1.01,required:true,submitUnit:"cents"})
        +ui("ui-field",{name:"due",type:"date",value:"2026-12-26",required:true})
        +ui("ui-matrix",{editable:true,minTotal:1,dimensions:["S","M","L","XL"].map(name=>({name,value:0}))})
        +ui("ui-actions",{actions})+'<button type="submit">提交</button>'
      const log=[]
      const behavior=bindBusinessForm(form,{onSubmit:d=>log.push([d.get("fee"),d.get("M")])})
      log.push(form.checkValidity(),behavior.dirty())
      const set=(name,value)=>{
        const f=form.elements.namedItem(name)
        f.value=value
        f.dispatchEvent(new Event("input",{bubbles:true}))
      }
      set("M","500")
      set("fee","2.55")
      log.push(form.checkValidity(),behavior.dirty())
      form.requestSubmit()
      form.requestSubmit()
      await Promise.resolve()
      log.push(behavior.dirty())
      form.reset()
      await Promise.resolve()
      log.push(form.checkValidity(),behavior.dirty())
      behavior.destroy()
      let failed=true
      const dispose=bindBusinessActions(form,{
        onRequest:async({action})=>{log.push(action);if(failed)throw Error("失败");return "成功"},
        onSuccess:result=>log.push(result),onError:e=>log.push(e.message)})
      const btn=form.querySelector("button")
      btn.click();btn.click()
      await Promise.resolve()
      log.push(document.activeElement===btn,!btn.disabled)
      failed=false
      btn.click()
      await Promise.resolve()
      dispose()
      const section=document.createElement("section")
      const props={columns:[{key:"id",label:"编号",action:"open"},{kind:"actions",props:{actions}}],
        rows:[{id:"a"}]}
      const table=create({originalProps:props,originalEmit:(t,d)=>log.push([t,d.action,d.id])})
      section.innerHTML=table.renderItem("ui-table")
      const detach=table.bindItem(section,"ui-table")
      section.querySelector("td").click()
      section.querySelector(".orbit-actions button").click()
      detach()
      return log
    })
    assert.deepEqual(record,[false,false,true,true,["255","500"],false,false,true,"edit","失败",true,true,"edit","成功",["select","open","a"],["request","edit","a"]])
  }finally{await browser.close()}
})

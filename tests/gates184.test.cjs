const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const gate=require('../saas-ui-composer/scripts/selection-gate.js');
const delivery=require('../saas-ui-composer/scripts/delivery-audit.js');
const {compose}=require('../saas-ui-composer/scripts/compose.js');
const {trialCoverage}=require('../saas-ui-composer/scripts/quality-review.js');
const lib=require('../saas-ui-composer/scripts/library.js');
const json=x=>JSON.parse(JSON.stringify(x));
function briefPage(evidence){
 const brief={selectionMode:'business',intent:'lookup',access:evidence.form?'write':'read',role:'运营',goal:'核对样本',entity:'任务',scene:{action:'compare'},evidence};
 const automatic=json(compose(brief).design.library.automatic);
 return {id:'item',brief,automatic,task:'核对对象',states:['edit'],widths:[1200],
  regions:automatic.map(({key,id})=>({key,id,state:'edit'}))};
}
const field=briefPage({surface:'form',form:[{key:'memo',label:'备注',type:'text'}]});
const catalog=briefPage({schema:{id:'型号',picture:'图片'},views:['list','gallery']});
const scene={route:'item',state:'edit',width:1200,layer:'dialog',selector:'dialog[open]',
 object:{selector:'h2',attr:'data-id',value:'A1'},actions:[{key:'save',selector:'button.save',attr:'data-act',objectAttr:'data-id'}],
 receipt:{selector:'.receipt',attr:'data-result',value:'saved',objectAttr:'data-id',action:'save'},
 targets:[{region:'form-memo',selector:'#field',id:'ui-field'}]};
const review184={environments:[{key:'wide',width:420,sample:'memo',semantics:['input']}],scenes:[scene]};
const plan={routes:['item'],reviewVersion:'1.8.4',pages:[field],review184};
const browser={skip:process.env.DELIVERY_BROWSER!=='1'&&!process.env.ORBIT_BROWSER};
async function fixture(t,html){
 const base=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'gate184-'));
 t.after(()=>fs.rmSync(base,{recursive:true,force:true}));
 const script='check.cjs';fs.copyFileSync(__filename,path.join(base,script));
 const b=await require('playwright')[process.env.ORBIT_BROWSER||process.env.ENGINE||'chromium'].launch();t.after(()=>b.close());
 const page=await b.newPage({viewport:{width:1200,height:800}});
 await page.route('**/*',r=>{
  const url=new URL(r.request().url()).pathname;
  if(url==='/')return r.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="utf-8">'+html});
  if(url==='/index.mjs')return r.fulfill({contentType:'text/javascript',body:lib.entry(lib.catalog.filter(x=>['ui-field','ui-table','res-cards'].includes(x.id)))});
  if(url==='/content.mjs')return r.fulfill({contentType:'text/javascript',path:path.join(__dirname,'../saas-ui-composer/components/content.mjs')});
  if(!/^\/original\/[\w-]+\.mjs$/.test(url))return r.abort();
  return r.fulfill({contentType:'text/javascript',path:path.join(__dirname,'../saas-ui-composer/components',url)});
 });
 await page.goto('https://offline.test/');
 return {base,script,page};
}
test('184 预检按每个状态、宽度、区域要求前景计划，禁止丢掉新计划回退旧规则',()=>{
 const records=gate.prepare([field],[],{review184});
 assert.equal(gate.jobs(records).length,1);
 assert.throws(()=>gate.prepare([field],records),/review184/);
 const initial=delivery.preflight(plan);
 assert(initial.ok,initial.issues.join(' / '));
 for(const edit of [
  x=>delete x.review184,x=>x.review184.scenes=[],x=>x.pages[0].states.push('confirm'),
  x=>x.pages[0].widths.push(1920),x=>delete x.review184.scenes[0].object,
  x=>x.review184.scenes[0].targets[0].region='not-here',
  x=>x.review184.environments.push(x.review184.environments[0]),x=>x.review184.environments[0].semantics=[]
 ]){
  const copy=json(plan);edit(copy);assert(!delivery.preflight(copy).ok);
 }
});
function gallery(){
 const environments=['wide','narrow'].map((key,i)=>({key,width:i?400:740,sample:'samples',semantics:['identify'],
  items:'.orbit-record',count:2,ids:['A1','B2'],variants:{'ui-table:gallery-columns':{items:'tr[data-id]'},
    'res-cards:content':{items:'.rk-object',rowKey:'text:strong'}}}));
 const review184={environments,scenes:['list','gallery'].map(view=>({...scene,view,viewSelector:'.'+view,layer:'page',selector:'main',
  targets:catalog.automatic.filter(s=>view==='gallery'?s.key==='gallery':s.key!=='gallery')
    .map(s=>({region:s.key,id:s.id,selector:'#'+s.key}))}))};
 const records=gate.prepare([catalog],[],{review184});
 const row=records.find(r=>r.key==='gallery');
 return {row,review184,jobs:gate.jobs([row]).filter(j=>j.id==='ui-table')};
}
test('184 同一原件两种方案、两种宽度独立计数，缺测和拒绝不计入有效候选',()=>{
 const {row,review184,jobs}=gallery();
 assert.equal(jobs.length,4);
 const trials=jobs.map(j=>({...j,outcome:'accepted'}));
 const counts=trialCoverage([row],trials);
 assert.equal(counts.effectiveTargets.one,1);
 assert.equal(counts.effective.one,1);
 assert.equal(counts.effectiveSolutions.multiple,1);
 const partial=trials.filter(t=>t.environment.key==='narrow');
 assert.equal(trialCoverage([row],partial).effectiveSolutions.none,1);
 assert.equal(trialCoverage([row],trials.map(t=>({...t,outcome:'rejected'}))).effective.none,1);
 const change={route:'item',key:'gallery',id:'ui-table',plan:jobs.find(j=>j.plan!==row.plan).plan};
 assert.throws(()=>gate.prepare([catalog],[change],{review184}),/改选/);
 const missing=json(review184);missing.scenes.pop();
 assert.throws(()=>gate.prepare([catalog],[],{review184:missing}),/前景/);
 const borrowed=json(review184);borrowed.scenes[1].view='timeline';
 assert.throws(()=>gate.prepare([catalog],[],{review184:borrowed}),/切换视图/);
 const wrongLayer=json(field);wrongLayer.layer='drawer';
 assert.throws(()=>gate.prepare([wrongLayer],[],{review184:plan.review184}),/声明/);
});
test('184 真实浏览器按方案、容器、行键及交互试接，图册截图不能冒充列对照',browser,async t=>{
 const {page,base,script}=await fixture(t,'<main data-trial-sample="samples"></main>');
 const {jobs,row}=gallery();
 const locator=page.locator('main'),trials=[];
 const exercise=async host=>[{name:'逐条核对稳定的样本键',key:'identify',pass:await host.locator('[data-id="B2"]').count()===1}];
 for(const job of jobs){
  await page.evaluate(async job=>{
   const host=document.querySelector('main');host.style.width=job.environment.width+'px';
   const rows=['A1','B2'].map(id=>({id,name:id,title:id}));
   (await import('/index.mjs')).mount(job.id,host,{...job.props,rows,pictureHTML:r=>'<span>'+r.id+'</span>',
    columns:[{key:'name',label:'样本'}]});
  },job);
  const receipt=await gate.captureTrial({base,script,job,locator,exercise});
  trials.push(receipt);
  const view=job.props.view||'list';
  const fg=await gate.captureForeground(page,{route:'item',state:'switch',view,width:1200,layer:'page',selector:'main',
   viewSelector:view==='list'?'table':'[data-view=gallery]',targets:[{region:'view',id:job.id,selector:':scope'}]});
  assert.equal(fg.positions.length,1,JSON.stringify(fg));
  assert.equal(fg.positions[0].presentation,view==='list'?'table':'gallery');
  if(view==='gallery'&&job.environment.width===400)assert.equal(job.props.layout,'compact');
  const other=jobs.find(j=>j.plan!==job.plan&&j.environment.key===job.environment.key);
  await assert.rejects(gate.captureTrial({base,script,job:other,locator,exercise}),/未渲染|视图/);
  const wrong=jobs.find(j=>j.plan===job.plan&&j.environment.key!==job.environment.key);
  await assert.rejects(gate.captureTrial({base,script,job:wrong,locator,exercise}),/容器/);
  const reordered={...job,environment:{...job.environment,ids:['B2','A1']}};
  await assert.rejects(gate.captureTrial({base,script,job:reordered,locator,exercise}),/次序/);
 }
 assert.equal(trialCoverage([row],trials).effectiveSolutions.multiple,1);
});
test('184 内容方案必须真正绑定角色字段并按对象回调，示例数据和修改后的内容均不能过关',browser,async t=>{
 const {page,base,script}=await fixture(t,'<main data-trial-sample="samples" style="width:740px"></main>');
 const {row}=gallery(),job=gate.jobs([row]).find(j=>j.plan==='res-cards:content');
 assert(job?.props.readOnly&&job.contentPlan?.portable);
 const locator=page.locator('main');
 const exercise=async host=>{
  await host.locator('button').nth(1).click();
  return [{key:'identify',name:'当前样本记录数量正确',pass:await host.locator('.rk-object').count()===2},
    {key:'open',name:'打开的是第二个样本对象',pass:await host.evaluate(n=>n.dataset.last==='B2')}];
 };
 await page.evaluate(async job=>{
  const {bindContent}=await import('/content.mjs'),{mount}=await import('/index.mjs');
  const target=document.querySelector('main');
  const canvas=document.createElement('canvas');canvas.width=canvas.height=40;
  const data=['A1','B2'].map(record=>({record,preview:canvas.toDataURL()}));
  const props=bindContent(job.contentPlan,data,{open:id=>target.dataset.last=id});
  window.bound=props;
  mount(job.id,target,props);
 },job);
 const trial=await gate.captureTrial({base,script,job,locator,exercise});
 assert.equal(trial.outcome,'accepted');
 const sample={route:'item',state:'list',width:1200,layer:'page',selector:'main',
   targets:[{id:job.id,region:'gallery',selector:':scope'}]};
 const fg=await gate.captureForeground(page,sample);
 assert(fg.positions[0]?.contentBound,JSON.stringify(fg));
 await page.evaluate(()=>window.bound.content.rows[1].label='X');
 await assert.rejects(gate.captureTrial({base,script,job,locator,exercise}),/bindContent/);
 await page.evaluate(async id=>(await import('/index.mjs')).mount(id,document.querySelector('main'),{readOnly:true}).element.nodeName,job.id);
 await assert.rejects(gate.captureTrial({base,script,job,locator,exercise}),/bindContent/);
});
test('184 前景只认当前层的对象、原件、动作和结果，遮挡、背景冒用和删除证据均失败',browser,async t=>{
 const {page,base,script}=await fixture(t,`
  <main><h2 data-id="A1">A1</h2><div id="background"></div></main>
  <dialog><h2 data-id="A1">A1</h2><div data-region="form-memo" id="field" data-trial-sample="memo" style="width:420px"></div>
  <button class="save" data-id="A1" data-act="save">保存</button><span class="receipt" data-id="A1" data-action="save">未保存</span></dialog>`);
 await page.evaluate(async()=>{
  const lib=await import('/index.mjs');
  for(const id of ['field','background'])lib.mount('ui-field',document.getElementById(id),{name:'memo',label:'备注',value:'待定'});
  document.querySelector('dialog').showModal();
  document.querySelector('button.save').onclick=()=>{
   const status=document.querySelector('.receipt');status.dataset.result='saved';status.textContent='已保存';
  };
 });
 const pages=[field],records=gate.prepare(pages,[],{review184}),job=gate.jobs(records)[0];
 const locator=page.locator('#field');
 const trial=await gate.captureTrial({base,script,job,locator,exercise:async host=>{
  const input=host.locator('input[name=memo]');await input.fill('核查');
  return [{key:'input',name:'输入后取回同一对象值',pass:await input.inputValue()==='核查'}];
 }});
 await assert.rejects(gate.captureTrial({base,script,job,locator,exercise:async()=>[{key:'generic',name:'只确认页面可见',pass:true}]}),/动作/);
 await assert.rejects(gate.captureTrial({base,script,job,locator,exercise:async()=>[{key:'input',name:'只填写成功声明',pass:true}]}),/真实交互/);
 const early=await gate.captureForeground(page,scene);assert.match(early.issues.join(),/回执/);
 await page.locator('.save').click();
 const row=await delivery.capture(page,{plan,route:'item',state:'edit'});
 assert(row.foreground,JSON.stringify(row.issues));assert.deepEqual(row.foreground.issues,[]);
 const pilot=delivery.audit({...plan,pilots:['item']},[{...row,foreground:null}],{phase:'pilot'});
 assert(pilot.issues.some(s=>s.includes('前景')),JSON.stringify(pilot.issues));
 const data={base,pages,records,trials:[trial],review184,foreground:[row.foreground]};
 const ok=gate.audit(data);assert(ok.ok,JSON.stringify(ok));
 assert.equal(ok.coverage.effective.one,1);assert.equal(ok.foreground.covered,1);
 assert(!gate.audit({...data,foreground:[],positions:ok.foreground.positions}).ok);
 assert(!gate.audit({...data,trials:[]}).ok);
 assert(!gate.audit({...data,foreground:[{...row.foreground,actions:[]}]}).ok);
 assert(!gate.audit({...data,trials:[{...trial,plan:'other'}]}).ok);
 for(const edit of [
  s=>s.object.value='B2',s=>s.selector='main',s=>s.targets[0].selector='#background',
  s=>s.actions[0].key='cancel',s=>s.receipt.value='failure',s=>s.receipt.action='delete',s=>s.width=1500
 ]){
  const s=json(scene);edit(s);
  const sample=await gate.captureForeground(page,s);
  assert(!gate.reviewForeground([s],[sample]).ok,JSON.stringify(s));
 }
 await page.evaluate(()=>document.querySelector('.receipt').dataset.id='B2');
 assert.match((await gate.captureForeground(page,scene)).issues.join(),/其他对象/);
 await page.evaluate(()=>{document.querySelector('.receipt').dataset.id='A1';document.querySelector('dialog').insertAdjacentHTML('beforeend','<div style="position:fixed;inset:0;background:white"></div>')});
 assert((await gate.captureForeground(page,scene)).issues.length);
});

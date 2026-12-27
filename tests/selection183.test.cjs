const {test}=require('node:test'),a=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {compose}=require('../saas-ui-composer/scripts/compose.js');
const gate=require('../saas-ui-composer/scripts/selection-gate.js');
const brief={intent:'lookup',access:'read',projectMode:'existing',selectionMode:'business',role:'运营',goal:'核对发货记录与状态',entity:'工单',scene:{action:'compare'},evidence:{schema:{id:'单号',status:'状态',qty:'数量'},pagination:true}};
const pages=[{id:'ship',brief,automatic:JSON.parse(JSON.stringify(compose(brief).design.library.automatic))}];
const frozen=()=>JSON.parse(JSON.stringify(pages));
test('183 只剩路由和位置、删去推荐、改分或冒用旧首轮均不能交付',()=>{
 for(const mutate of [s=>delete s.candidates,s=>s.id='other',s=>s.checked=[],s=>s.candidates[0].score++,s=>s.plans=[],s=>s.recommendedPlan='other']){
  const p=frozen();mutate(p[0].automatic.find(x=>x.id));a.throws(()=>gate.prepare(p));
 }
 a.throws(()=>gate.prepare([{id:'ship',automatic:[{key:'table'}]}]));
 a.throws(()=>gate.prepare([]));a.throws(()=>gate.prepare([...pages,...pages]));
});
test('183 选型依赖真实的完整方案和首选，改选须有理由，不接纳空试接',()=>{
 const rows=gate.prepare(pages);a(rows.length);
 const s=rows.find(x=>x.offered.length>1);a(s);
 const [first,alt]=s.offered;a.equal(s.first,first);
 a.throws(()=>gate.prepare(pages,[{route:s.route,key:s.key,id:alt}]));
 const changed=gate.prepare(pages,[{route:s.route,key:s.key,id:alt,reason:'分栏空间只够展示原单入口'}]).find(x=>x.key===s.key);
 a(changed.required.includes(first)&&changed.required.includes(alt));a.equal(changed.id,alt);
 a.notEqual(changed.id,s.id);
 const miss=gate.audit({pages,records:rows,trials:[],positions:[]});a(!miss.ok);a(miss.missing.length>0);
 const forged=gate.audit({pages,records:rows,trials:rows.map(x=>({...x,outcome:'accepted',evidence:'claimed.png'})),positions:rows});
 a(!forged.ok);a(forged.issues.length);
 a.throws(()=>gate.prepare(pages,[{route:'ship',key:s.key,id:'invented',reason:'随意换一个没有试过的组件'}]));
});
test('183 即使成品 DOM 可见，未试接也不算通过',()=>{
 const rows=gate.prepare(pages),res=gate.audit({pages,records:rows,positions:rows.map(r=>({...r,visible:true})),trials:[]});
 a(!res.ok);a(res.missing.length>0);a.equal(res.tried,0);
});
test('183 真实原件可试接，替换探针、截图、来源或实际接入均拦截',{skip:process.env.DELIVERY_BROWSER!=='1'},async t=>{
 const base=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'gate183-'));
 t.after(()=>fs.rmSync(base,{recursive:true,force:true}));
 const script='check.cjs';fs.copyFileSync(__filename,path.join(base,script));
 const b=await require("playwright")[process.env.ENGINE||'chromium'].launch();t.after(()=>b.close());
 const page=await b.newPage(),lib=require('../saas-ui-composer/scripts/library.js');
 await page.route('**/*',r=>{
  const url=new URL(r.request().url()).pathname;
  if(url==='/')return r.fulfill({contentType:'text/html',body:'<main></main>'});
  if(url==='/index.mjs')return r.fulfill({contentType:'text/javascript',body:lib.entry(lib.catalog.filter(x=>x.id==='ui-field'))});
  if(!/^\/original\/[\w-]+\.mjs$/.test(url))return r.abort();
  return r.fulfill({contentType:'text/javascript',path:path.join(__dirname,'../saas-ui-composer/components',url)});
 });
 await page.goto('https://offline.test/');
 const brief={selectionMode:'business',intent:'lookup',access:'write',role:'运营',goal:'录入信息',entity:'工单',scene:{action:'compare'},evidence:{surface:'form',form:[{key:'memo',label:'备注',type:'text'}]}};
 const pages=[{id:'create',brief,automatic:JSON.parse(JSON.stringify(compose(brief).design.library.automatic))}];
 const records=gate.prepare(pages),job=gate.jobs(records)[0];
 await page.evaluate(async id=>(await import('/index.mjs')).mount(id,document.querySelector('main'),{name:'memo',label:'备注',value:'待定'}).element.nodeName,job.id);
 const receipt=await gate.captureTrial({base,script,job,locator:page.locator('main'),exercise:async host=>{
   const input=host.locator('input[name=memo]');await input.fill('核查');
   return [{name:'输入后备注可读回',pass:await input.inputValue()==='核查'}];
 }});
 const data={base,pages,records,trials:[receipt],positions:records.map(r=>({...r,visible:true}))};
 const ok=gate.audit(data);a(ok.ok,JSON.stringify(ok));a.equal(ok.tried,1);
 a(!gate.audit({...data,trials:[{...receipt,source:'other'}]}).ok);
 a(!gate.audit({...data,positions:[{...data.positions[0],region:'wrong'}]}).ok);
 fs.appendFileSync(path.join(base,script),' ');a(!gate.audit(data).ok);
 fs.copyFileSync(__filename,path.join(base,script));a(gate.audit(data).ok);
 fs.appendFileSync(path.join(base,receipt.image),' ');a(!gate.audit(data).ok);
});

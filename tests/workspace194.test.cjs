const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=path.resolve(__dirname,'../saas-ui-composer/scripts');
const {design}=require(src+'/design'),{compose}=require(src+'/compose');
const fields={resource:'对象键',zone:'归属',stage:'阶段',alert:'异常',time:'逐时',metric:'读数',forecast:'预期',event:'活动',start:'起',end:'止'};
const brief=(task,...extra)=>Object.assign({version:'1.9.4',goal:'使用系统核对',task,fields},...extra);
const v={style:'soft',expression:'nordic',emphasis:'dual',theme:'paper',focus:'核对状态',structure:'摘要与依据联动',graphic:'读数定位明细'};
test('同一数据和视觉决定，按实际任务重排，业务名称和字段顺序不干预',()=>{
 const a=design(brief('逐时核对趋势'),v), b=design(brief('处理异常'),v);
 assert.equal(a.plan.workspace.regions[0].kind,'trend');
 assert.equal(b.plan.workspace.regions[0].kind,'triage');
 assert.notEqual(a.plan.layout,b.plan.layout);
 assert.notEqual(a.css,b.css);
 assert.equal(a.plan.theme,b.plan.theme);
 assert.equal(a.plan.workspace.mark.encoding.time,fields.time);
 assert.deepEqual(compose({...brief('逐时核对趋势'),vision:v}),a);
 assert.deepEqual(design(brief('逐时核对趋势',{goal:'另一家企业',fields:Object.fromEntries(Object.entries(fields).reverse())}),v),a);
});
test('跨区域只按明确来源联动，同名字段不做隐含连接，拒绝循环',()=>{
 const scopes={甲:{task:'逐时核对趋势',fields,primary:true},乙:{task:'核对趋势',fields:{time:'所选小时',metric:'读数'},follows:'甲',relation:'trend',needs:['trend']}};
 const {plan:p}=design({goal:'核对趋势',version:'1.9.4',scopes},v);
 assert.equal(p.workspace.regions[1].follows,p.workspace.primary);
 assert.equal(p.workspace.regions[1].kind,'inspect');
 assert.ok(!p.parts.some(x=>x.scope==='乙'&&x.id==='ui-trend'));
 assert.throws(()=>design({goal:'核对',scopes:{...scopes,甲:{...scopes.甲,follows:'乙'}}}),/循环/);
 assert.throws(()=>design({goal:'核对',scopes:{...scopes,甲:{...scopes.甲,follows:'丙'}}}),/来源/);
});
test('受限字段和模拟写入不会进入可执行方案，锁定保留宿主',()=>{
 assert.throws(()=>design(brief('核对',{hiddenFields:['读数']})),/可见/);
 assert.throws(()=>design(brief('核对',{fieldMeta:{metric:{masked:true}}})),/可见/);
 const actions=[{key:'open',readOnly:true},{key:'send',readOnly:false}];
 for(const access of ['local','read','write']){
   const r=design(brief('处理异常',{access,actions})).plan.workspace.regions[0];
   assert.deepEqual(r.actions,access==='write'?['open','send']:['open']);
 }
 const system={name:'宿主',canvas:'#FFFFFF',ink:'#161616',brand:'#405070',surface:'#F6F6F6',controlHeight:36,panelRadius:9,controlRadius:6,space:8,preferences:{designMode:'modern',preferredExpression:'ledger'},designLock:{layout:'保持结构',style:'minimal'}};
 const {plan,css}=design(brief('处理异常',{system}),v);
 assert.equal(plan.layout,'project');assert.equal(plan.expression,'ledger');assert.ok(!css.includes('.o-work'));
});
test('完整主题和表达同时作用于读数、刻度和控件，不带入作用域字符串',()=>{
 const input={goal:'判断',scopes:{'"} body{display:none}':{task:'逐时核对趋势',fields}}};
 const x=design(input,v),y=design(input,{...v,expression:'instrument',theme:'glass'});
 assert.ok(x.css.includes('--o-marker:50%')&&y.css.includes('--o-marker:2px'));
 for(const s of ['.o-legend','.o-stat','.o-trace','.o-work','data-o-region="r1"','@container'])assert.ok(y.css.includes(s),s);
 assert.ok(!x.css.includes('body{display:none}'));
 assert.equal(x.plan.mode,'light');assert.equal(y.plan.mode,'dark');
});
test('保持信号、阅读、逐笔、顺序和图片等业务能力，冲突有共同对象和起止证据',()=>{
 for(const [kind,task,f] of [['signal','波形',{samples:'采样',sampleRate:'频率'}],['reading','原文',{text:'正文'}],['ledger','对账',{amount:'金额'}],['identify','预览',{image:'图像'}],['sequence','步骤',{step:'步骤'}],['conflict','查看冲突',fields]]){
   assert.equal(design(brief(task,{fields:f})).plan.workspace.regions[0].kind,kind);
 }
 const r=design(brief('冲突',{fields:{start:'时间',end:'时间'},relation:'conflict'})).plan.workspace.regions[0];
 assert.ok(r.limit);assert.equal(r.kind,'inspect');
});
test('离线页面与 Node 使用同一条逐区设计路线',()=>{
 const html=fs.readFileSync(path.join(src,'../assets/orbit.html'),'utf8');
 for(const file of ['workspace','regional-match','design'])assert.ok(html.includes(fs.readFileSync(path.join(src,file+'.js'),'utf8').trim()));
 const context=vm.createContext({setTimeout,clearTimeout,console,URL,TextEncoder,TextDecoder,structuredClone});
 vm.runInContext(fs.readFileSync(path.join(src,'../../demo/component-bundle.js'),'utf8'),context);
 const index=fs.readFileSync(path.join(src,'../../index.html'),'utf8');
 for(const [,file] of index.matchAll(/src="saas-ui-composer\/scripts\/(.*?\.js)"/g)){
   vm.runInContext(fs.readFileSync(path.join(src,file),'utf8'),context,{filename:file});
   if(file==='design.js')break;
 }
 const input=brief('逐时核对趋势');
 assert.deepEqual(JSON.parse(JSON.stringify(context.OrbitDesign.design(input,v))),JSON.parse(JSON.stringify(design(input,v))));
});

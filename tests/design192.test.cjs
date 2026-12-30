const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
const {design}=require('../saas-ui-composer/scripts/design'),{compose}=require('../saas-ui-composer/scripts/compose');
const {emphases}=require('../saas-ui-composer/scripts/component');
const brief={goal:'核对当期记录与计划的偏差',fields:{time:'周期',metric:'本期值',forecast:'预期值',alert:'告警'},access:'local'};
const palette={name:'自行配色',canvas:'#FCF9F4',surface:'#FFFFFF',brand:'#325642',ink:'#252D26'};
const v={palette,style:'soft',expression:'nordic',emphasis:'dual',focus:'超出预期的条目',structure:'共用一根轴，局部展开',graphic:'双线在偏离处连到原记录'};
test('原始需求与设计选择分离，词语和行业不劫持外观',()=>{
 const a=design(brief,v);
 assert.equal(a.plan.layout,'custom');assert.equal(a.plan.focus,v.focus);
 assert.equal(a.plan.graphic,v.graphic);assert.equal(a.plan.theme,'custom');
 assert.ok(!a.css.includes('.o-layout')&&!a.css.includes('.o-stage'));
 assert.match(a.css,/--primary: #325642;/);
 for(const goal of ['值守人员核对目标','值班员核对计划','批量处理记录'])assert.equal(design({...brief,goal},v).css,a.css);
 assert.equal(design({...brief,goal:'值班员核对计划'}).css,design({...brief,goal:'值守人员核对目标'}).css);
 assert.deepEqual(compose({...brief,version:'1.9.2',vision:v}),a);
 assert.equal(brief.vision,undefined);
 const wide=design(brief,{...v,columns:[1.5,1,2]});
 assert.deepEqual(wide.plan.columns,[1.5,1,2]);assert.match(wide.css,/minmax\(0,1.5fr\) minmax\(0,1fr\) minmax\(0,2fr\)/);
 assert.doesNotMatch(wide.css,/minmax\(0,2fr\) minmax\(16rem/);
});
test('每个强调方式有可消费的选择器及正确参数，动作节奏独立',()=>{
 const turns={micro:'.o-key',dual:'.o-compare',feature:'var(--on-feature)',glow:'var(--emphasis-area)',series:'[data-o-series',muted:'var(--emphasis-saturation)'};
 const cssSet=new Set();
 for(const [k,entry] of Object.entries(emphases)){
  const {plan,css}=design(brief,{...v,emphasis:k});
  assert.equal(plan.emphasis,k);assert.ok(css.includes(turns[k]));
  assert.ok(css.includes('--emphasis-area: '+entry.area+'%'));cssSet.add(css);
 }
 assert.equal(cssSet.size,6);assert.match(design({...brief,frequency:'high'},v).css,/--o-enter-ms:180/);
});
test('用户和项目规范优先，设计者的描述及比例不能注入样式或权限',()=>{
 const system={...palette,name:'项目',brand:'#273962',controlHeight:34,controlRadius:4,panelRadius:7,space:8,preferences:{designMode:'modern',preferredExpression:'swiss'},designLock:{layout:'保留工作区',style:'industrial'}};
 const locked=design({...brief,system},{...v,columns:[1,2]});
 assert.equal(locked.plan.focus,'保留工作区');assert.equal(locked.plan.style,'industrial');assert.equal(locked.plan.expression,'swiss');
 assert.match(locked.css,/--primary: #273962/);assert.doesNotMatch(locked.css,/\.o-stage|\.o-layout/);
 const chosen=design({...brief,theme:'ink',style:'minimal',expression:'refined'},v);
 assert.equal(chosen.plan.theme,'ink');assert.equal(chosen.plan.style,'minimal');assert.equal(chosen.plan.expression,'refined');
 for(const invalid of [{columns:[]},{columns:['1fr']},{columns:[NaN]},{columns:[-1]},{palette:{...palette,brand:'url(bad)'}},{emphasis:'auto-fake'},{theme:'ink'},{access:'write'}])
   assert.throws(()=>design(brief,{...v,...invalid}));
 assert.doesNotMatch(design(brief,{...v,graphic:'url(bad)'}).css,/url\(bad\)/)
});
test('CLI 分离原始简报与设计输入，和 Node 接口同源',()=>{
 const fs=require('node:fs'),dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'v192-'));
 try{
  fs.writeFileSync(path.join(dir,'v.json'),JSON.stringify(v));
  const plan=require('node:child_process').execFileSync(process.execPath,[require.resolve('../saas-ui-composer/scripts/design'),'-','--vision','v.json','--css-out','a.css'],{cwd:dir,input:JSON.stringify(brief),encoding:'utf8'});
  const actual=design(brief,v);
  assert.deepEqual(JSON.parse(plan),actual.plan);assert.equal(fs.readFileSync(path.join(dir,'a.css'),'utf8'),actual.css);
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
});

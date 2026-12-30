const test=require('node:test'),assert=require('node:assert/strict');
const {design}=require('../saas-ui-composer/scripts/design');
const {compose}=require('../saas-ui-composer/scripts/compose');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawnSync}=require('node:child_process');
const script=require.resolve('../saas-ui-composer/scripts/design');
const fields={time:'时刻',metric:'数值',issue:'异常',source:'起点',target:'终点',image:'原图'};
const brief=(goal,rest={})=>({goal,fields,...rest});
test('主要任务优先于偶然共存的字段，输入顺序和场景名不改变决定',()=>{
 const e=design(brief('先核对来源，重点比较趋势')).plan;
 assert.equal(e.layout,'trend');assert.equal(e.stage,'split');
 assert.match(e.graphic,/明细/);assert.match(e.direction,/刻度/);
 assert.deepEqual(e,design(brief('另一团队重点比较趋势，追溯来源',{fields:Object.fromEntries(Object.entries(fields).reverse())})).plan);
 assert.equal(design(brief('核对趋势，优先追溯来源')).plan.layout,'network');
 assert.equal(design(brief('先按图像鉴别，追溯来源')).plan.layout,'media');
 assert.equal(design(brief('无需处理异常，核对趋势')).plan.layout,'trend');
 assert.equal(design('核对可用时段并找出重叠').plan.layout,'interval');
 assert.equal(design({goal:'查看趋势',fields:{time:'日期'}}).plan.layout,'object');
});
test('构图、材质、图形和色板由工作方式约束，并保留用户指定项',()=>{
 const a=design(brief('核对趋势')),b=design(brief('值守时实时监测走势'));
 assert.equal(a.plan.layout,b.plan.layout);assert.notEqual(a.plan.expression,b.plan.expression);
 assert.notEqual(a.plan.mode,b.plan.mode);assert.notEqual(a.css,b.css);
 assert.match(a.css,/grid-template-columns:minmax\(0,2fr\)/);
 assert.equal(design({goal:'查看趋势',fields:{time:'日期',metric:'小时'}}).plan.stage,'wide');
 const data=brief('值守时实时监测走势',{theme:'paper',style:'minimal',expression:'swiss',version:'1.9.1'});
 const out=design(data);assert.equal(out.plan.theme,'paper');assert.equal(out.plan.style,'minimal');
 assert.equal(out.plan.expression,'swiss');assert.deepEqual(compose(data),out);
 const locked=design({...data,system:{name:'host',canvas:'#FFFFFF',ink:'#161616',brand:'#405070',surface:'#F6F6F6',controlHeight:36,panelRadius:9,controlRadius:6,space:8,preferences:{designMode:'modern',preferredExpression:'ledger'},designLock:{layout:'保持结构',style:'minimal'}}});
 assert.equal(locked.plan.stage,'host');assert.doesNotMatch(locked.css,/\.o-stage|\.o-layout/);
 assert.equal(locked.plan.theme,'project');assert.equal(locked.plan.focus,'保持结构');
});
test('离线页面的动效和等待状态可直接导出，不能覆盖用户文件',()=>{
 const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'orbit191-'));
 try{
  const run=(js,css)=>spawnSync(process.execPath,[script,'--css-out',css,'--motion-out',js],{cwd,input:'逐笔核对收支',encoding:'utf8',env:{...process.env,SAAS_UI_COMPOSER_OFFLINE:'1'}});
  const r=run('motion.js','theme.css');assert.equal(r.status,0,r.stderr);
  assert.equal(JSON.parse(r.stdout).layout,'ledger');
  const css=fs.readFileSync(path.join(cwd,'theme.css'),'utf8');
  for(const key of ['aria-busy=true','aria-selected=true','aria-pressed=true','prefers-reduced-motion','orbit-load','orbit-select'])assert.ok(css.includes(key),key);
  assert.deepEqual(fs.readFileSync(path.join(cwd,'motion.js')),fs.readFileSync(path.join(path.dirname(script),'motion.js')));
  assert.notEqual(run('motion.js','extra.css').status,0);
  assert.ok(!fs.existsSync(path.join(cwd,'extra.css')));
 }finally{fs.rmSync(cwd,{recursive:true,force:true})}
});

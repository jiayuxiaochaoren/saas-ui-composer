const assert=require('node:assert/strict'),test=require('node:test'),fs=require('node:fs'),path=require('node:path');
const vm=require('node:vm'),{execFileSync}=require('node:child_process');
const src='../saas-ui-composer/scripts/',{design}=require(src+'design'),{compose}=require(src+'compose');
const vision={focus:'偏差及关联条目',structure:'比较与回查',graphic:'同轴对照',theme:'blue',expression:'data',style:'minimal',emphasis:'dual'};
const goal='按当期与基准核对各组记录',fields={time:'时刻',metric:'实际值',group:'部门',record:'编号',alert:'异常',related:'关联编号'};
test('自主设计和主关系都不截断其他可用原件，字段顺序与业务名称无关',()=>{
  const v=design({goal,fields},vision);
  const ids=d=>d.plan.parts.map(x=>x.id);
  assert.deepEqual(ids(v),['ui-trend','ui-ranking','ui-work-queue','ui-trace']);
  assert.deepEqual(ids(v),ids(design({goal,fields})));
  assert.deepEqual(ids(v),ids(design({goal:'切实核对数值',fields:Object.fromEntries(Object.entries(fields).reverse())},vision)));
  assert.deepEqual(v,compose({version:'1.9.3',goal,fields,vision}));
  assert.equal(v.plan.access,'read');
  assert.ok(!v.css.includes('.o-stage'));
});
test('分区只在同范围里匹配，独立渲染时不提升权限，不误用其他区数据',()=>{
  const scopes={a:{fields:{time:'时间',record:'编号'}},b:{fields:{metric:'件数',used:'使用',capacity:'上限'}},c:{fields:{time:'月份',metric:'件数',value:'填写'},needs:['field']}};
  const {plan}=design({goal,scopes,access:'local'},vision);
  assert.deepEqual(plan.parts.map(x=>[x.scope,x.id]),[['b','dc-capacity'],['c',undefined],['c','ui-trend']]);
  assert.throws(()=>design({goal,scopes:{abc:{needs:['search']}}},vision));
  assert.throws(()=>design({goal,scopes:{a:{fields:{value:[]}}}},vision));
});
test('自主选择的主题保留完整色板，工作区与微交互共用令牌',()=>{
  for(const [theme,t] of Object.entries(require(src+'themes').themes)){
    const {css}=design({goal,fields},{...vision,theme,emphasis:'micro'});
    for(const key of ['canvas','surface','ink','primary','chart-2','chart-3','tint','feature','hair'])
      assert.ok(css.includes('--'+key+': '+t.tokens[key]+';'),theme+' '+key);
  }
});
test('单次 CLI 离线导出跨组原件、许可图标和图形，未匹配时仍能制作独立页面',()=>{
 const cwd=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'compose193-'));
 const run=(input,...extras)=>execFileSync(process.execPath,[require.resolve(src+'design'),'-','--controls-out','components.js',...extras],{input:JSON.stringify(input),cwd,encoding:'utf8',stdio:'pipe'});
 const read=name=>fs.readFileSync(path.join(cwd,name),'utf8');
 try{
  run({goal:'浏览' },'--css-out','a.css');
  assert.ok(!fs.existsSync(path.join(cwd,'components.js'))&&read('a.css').includes('--canvas'));
  run({goal,fields:{...fields,capacity:'容积',used:'已用'}},'--plot-out','plot.js','--icons-out','icons.js');
  const env={};for(const name of ['components.js','icons.js','plot.js'])vm.runInNewContext(read(name),env);
  assert.ok(env.OrbitUI.components['dc-capacity']&&env.OrbitUI.components['ui-trend']);
  assert.match(env.OrbitIcon('chart-line'),/<path/);
  assert.match(read('icons.js'),/Phosphor Icons/);
  assert.throws(()=>env.OrbitIcon('constructor'));
  assert.match(env.OrbitPlot.spark([1,2,3]),/<svg/);
 }finally{fs.rmSync(cwd,{recursive:true,force:true})}
});

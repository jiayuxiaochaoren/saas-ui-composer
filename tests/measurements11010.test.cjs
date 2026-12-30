"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),path=require("node:path");
const dir=path.resolve(process.env.TEST_COMPOSER_DIR||path.join(__dirname,"../saas-ui-composer"),"scripts");
const {design}=require(path.join(dir,"design")),{select}=require(path.join(dir,"regional-match"));
const version="1.10.10",brief=s=>({version,goal:s.task,access:"read",scopes:{区:{id:"area",...s}}});
const get=(s,id)=>select(brief(s)).find(p=>p.id===id);
test("11010 ranking distinguishes the metric, unit and subject independently of labels or field order",()=>{
  for(const [object,label] of [["商品名","销售额"],["项目名","费用"],["团队名","收入"],["设备名称","金额"]]){
    const s={task:"按"+object+"看"+label+"排名",fields:{cost:label,name:object,quantity:"次数"},
      fieldMeta:{quantity:{unit:"次"},cost:{unit:"欧元",currency:"EUR"}}};
    const {binding:b}=get(s,"ui-ranking");
    assert.equal(b.activeMetric,"cost");assert.equal(b.identity,"name");
    assert.deepEqual(b.metrics.map(m=>[m.field,m.unit,m.currency]),[["cost","欧元","EUR"],["quantity","次",undefined]]);
    assert.deepEqual(get({...s,fields:Object.fromEntries(Object.entries(s.fields).reverse())},"ui-ranking").binding,b);
    assert.equal(get({...s,activeMetric:"quantity"},"ui-ranking").binding.activeMetric,"quantity");
    assert.equal(get({...s,activeMetric:"absent"},"ui-ranking"),undefined);
  }
  const base={task:"比较费用排名",fields:{record:"项目名",resource:"设备名",amount:"费用"}};
  assert.equal(get(base,"ui-ranking"),undefined);
  const valid={...base,activeDimension:"resource"};
  assert.equal(get(valid,"ui-ranking").binding.identity,"resource");
  for(const extra of [{sameUnit:false},{sameScope:false},{mixedCurrency:true},{nonNegative:false},{hiddenFields:["amount"]},
    {fieldMeta:{amount:{type:"text"}}},{fieldMeta:{resource:{unique:false}}},{fieldMeta:{amount:{hidden:true}}}])
    assert.equal(get({...valid,...extra},"ui-ranking"),undefined);
});
test("11010 supplied shares need the whole partition, computed shares need comparable nonnegative additive data",()=>{
  const base={task:"比较各组构成",fields:{group:"类型",amount:"费用"}};
  assert.equal(get(base,"ui-donut").binding.share.source,"computed");
  const raw={...base,fields:{group:"类型",share:"占比"},exclusive:true,complete:true};
  assert.equal(get(raw,"ui-donut").binding.activeMetric,"share");
  assert.equal(get({...raw,complete:undefined},"ui-donut"),undefined);
  for(const extra of [{additive:false},{exclusive:false},{complete:false},{denominator:0},{total:0},{nonNegative:false},
    {mixedCurrency:true},{unit:["次","元"]},{fields:{group:"类别",metric:"平均费用"}},{fieldMeta:{amount:{type:"price"}}}])
    assert.equal(get({...base,...extra},"ui-donut"),undefined);
});
test("11010 resolve the named non-additive measurement before using any fallback",()=>{
  for(const [role,label,extra,fieldMeta] of [
    ["rate","取消率",{quantity:"数量"},{rate:{type:"rate",unit:"%"}}],
    ["price","均价",{amount:"销售额"},{}],
    ["delay","等候时长",{amount:"费用"},{delay:{type:"decimal",unit:"分钟"}}]
  ]){
    const s={task:"按"+label+"排名",fields:{group:"渠道",[role]:label,...extra},fieldMeta};
    for(const row of [get(s,"ui-ranking"),design(brief(s)).plan.page.candidates.find(c=>c.id==="ui-ranking")]){
      assert.equal(row.binding.activeMetric,role);
      const m=row.binding.metrics.find(m=>m.field===role);
      assert.equal(m.additive,false);assert.equal(m.unit,fieldMeta[role]?.unit);
    }
    assert.equal(get({...s,task:"按"+label+"看构成"},"ui-donut"),undefined);
    assert.equal(get({...s,task:"按"+Object.values(extra)[0]+"排名"},"ui-ranking").binding.activeMetric,Object.keys(extra)[0]);
  }
  for(const fieldMeta of [{},{custom:{type:"text"}}])
    assert.equal(get({task:"按综合评定排名",fields:{group:"组",custom:"综合评定",quantity:"数量"},fieldMeta},"ui-ranking"),undefined);
});
test("11010 chart denials take precedence over request and inference, without suppressing other clauses",()=>{
  for(const [word,cap,other] of [["排名","ranking","占比"],["占比","donut","排名"]]){
    const id="ui-"+cap,allowed=cap==="ranking"?"ui-donut":"ui-ranking";
    for(const fields of [{group:"组别",amount:"费用"},{group:"组别",quantity:"数量"}]){
      const s={task:"按组显示"+(fields.amount||fields.quantity),fields};
      for(const deny of ["不显示","不做","不要","不展示","禁止"]){
        const a={...s,task:s.task+"，"+deny+word};
        assert.equal(get(a,id),undefined,a.task);
        assert.ok(!design(brief({...a,needs:[cap]})).plan.page.candidates.some(c=>c.id===id));
        const b={...s,task:s.task+other+"，"+deny+word};
        assert.equal(get(b,id),undefined);assert.ok(get(b,allowed),b.task);
        if(word==="占比")assert.equal(design(brief(b)).plan.page.reuse.find(c=>c.id===allowed).props.showShare,false);
      }
      assert.ok(get({...s,task:s.task+word},id));
    }
  }
});

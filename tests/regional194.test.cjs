"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const src="../saas-ui-composer/scripts/";
const {select,projection,allowed,instant}=require(src+"regional-match");
const ids=b=>select(b).map(p=>p.id);
const scope=(fields,task,more={})=>({goal:"查看范围",scopes:{区:{fields,task,...more}}});

test("兼容平面简报，各范围只消费自己的字段和任务",()=>{
  const fields={time:"时刻",metric:"实际值",group:"部门",record:"编号",alert:"异常",related:"关联编号"};
  assert.deepEqual(ids({goal:"核对各组记录",fields}),["ui-trend","ui-ranking","ui-work-queue","ui-trace"]);
  const brief={goal:"核对任务",scopes:{
    first:{fields:{record:"键",time:"日期"},needs:["trend"]},
    second:{fields:{metric:"件数",related:"来源"},needs:["trace-records"]},
    last:{fields,task:"按组排名",primary:true},
    history:{fields,task:"追溯关联记录"}
  }};
  assert.deepEqual(select(brief).map(p=>[p.scope,p.id||p.custom]),
    [["first",true],["second",true],["last","ui-ranking"],["history","ui-trace"]]);
  for(const value of [{},{fields:null},{fields:{metric:9}},{fields,needs:[""]},{fields,task:3},{fields,primary:"yes"}])
    assert.throws(()=>select({goal:"查看",scopes:{bad:value}}));
});

test("不把单次记录、一般数值或状态推成时序、关联键和完成率",()=>{
  const fields={record:"标识",time:"创建时间",metric:"初值",value:"关联次数",stage:"当前阶段"};
  const brief=scope(fields,"追溯来源与完成情况",{needs:["trend","trace-records","progress"]});
  assert.ok(select(brief).every(p=>p.custom&&!p.id));
  assert.deepEqual(ids(scope({...fields,time:"采样日"},"查看趋势",{count:1})),[]);
  assert.deepEqual(ids(scope({...fields,time:"采样日"},"查看趋势",{count:9})),["ui-trend"]);
  assert.deepEqual(ids(scope({time:"时点",metric:"时点"},"查看趋势")),[]);
  assert.deepEqual(ids(scope({record:"标识",time:"登记时间"},"按事件回溯",{needs:["history-list"]})),[undefined]);
});

test("全页趋势不扩散至其他范围，局部时点也不能通过只读投影绕过检查",()=>{
  const fields={time:"小时",metric:"流量"};
  const brief={version:"1.9.4",goal:"重点查看逐时变化趋势",scopes:{
    曲线:{fields,relation:"trend"},未声明:{fields},
    快照:{fields:{...fields,time:"所选小时"},grain:"hour",unit:"次",metricType:"count"},
    当前:{fields,task:"核对当前时刻",needs:["trend"]}
  }};
  assert.deepEqual(select(brief).map(p=>[p.scope,p.id||p.custom]),[["曲线","ui-trend"],["当前",true]]);
  assert.ok(instant(brief.scopes.快照)&&instant(brief.scopes.当前));
  assert.ok(!instant(brief.scopes.曲线));
  assert.deepEqual(ids({goal:"无需趋势",fields}),[]);
  for(const hidden of [{hiddenFields:["流量"]},{fieldMeta:{metric:{readable:false}}},{access:"none"}]){
    const input={...brief.scopes.曲线,...hidden};
    assert.equal(allowed(input),false);
    assert.deepEqual(ids({...brief,scopes:{隐藏:input}}),[]);
  }
});

test("按操作和控件限制选用完整方案，保留组合的子件和局部缺口",()=>{
  const choice=n=>scope({options:"选项"},"选择范围",{needs:["select"],optionCount:n});
  assert.deepEqual(ids(choice(3)),["ui-segment"]);
  assert.deepEqual(ids(choice(30)),["ui-select"]);
  assert.deepEqual(ids(scope({state:"请求"},"首次加载")),["ld-skeleton"]);
  assert.deepEqual(ids(scope({state:"请求"},"局部刷新")),["ld-spinner"]);
  const fields={record:"键",variant:"规格",quantity:"需求量"};
  const partial=select(scope(fields,"逐规格拣配"));
  assert.deepEqual(partial.map(p=>p.id),["ui-table","ui-matrix"]);
  assert.match(partial[0].fit,/局部.*ui-matrix.*可用量/);
  assert.deepEqual(ids(scope({...fields,available:"可用"},"逐规格拣配",{sameUnit:true})),["ui-allocation"]);
  assert.deepEqual(ids(scope({record:"编号",title:"标题"},"列表和详情联动")),["ui-master-detail"]);
  assert.deepEqual(ids(scope({group:"渠道",metric:"成功率"},"看构成",{needs:["donut"]})),[undefined]);
  assert.match(select(scope({record:"键",stage:"节点"},"核对",{relation:"transition"}))[0].fit,/readOnly:true/);
  assert.match(select(scope({record:"键",title:"标题",start:"起",end:"止"},"核对",{relation:"conflict"}))[0].fit,/局部.*重叠/);
  const gallery=scope({record:"编号",preview:"图片"},"浏览",{relation:"identify",events:["onOpen"]});
  assert.equal(projection(gallery,select(gallery)[0]).portable.kind,"pictures");
});

test("只读和本地模式不能由动作文字、区域参数或显式 needs 提权",()=>{
  const fields={value:"输入值",action:"提交指令",record:"键"};
  const b=scope(fields,"提交修改",{needs:["actions","field","reorder","wave-position"],access:"write"});
  for(const access of ["read","local"])assert.deepEqual(ids({...b,access}),[undefined,undefined,undefined,undefined]);
  assert.deepEqual(ids({...b,access:"write"}),["ui-actions","ui-field","fk-reorder",undefined]);
  for(const denied of [{visible:false},{authorized:false},{hiddenFields:["value"]},{fieldMeta:{value:{sensitive:true}}}])
    assert.deepEqual(ids({...scope(fields,"填写",{needs:["field"],...denied}),access:"write"}),[undefined]);
});

test("同一关系跨业务用真实只读分支，定位与动作不同会改变选型",()=>{
  const movement={record:"编号",title:"品名",origin:"来源",destination:"去处"};
  const a=scope(movement,"按流向查看",{events:["onOpen"]});
  const b=scope({record:"批次",title:"材料",origin:"库房",destination:"工位"},"按流向查看",{events:["onOpen"]});
  assert.deepEqual(select(a),select(b));
  assert.deepEqual(ids(b),["weft-flow"]);
  assert.deepEqual(ids(scope(movement,"核对双向线路")),["ops-routes"]);
  const [part]=select(a);
  assert.equal(projection(b,part).portable.kind,"movement");
  assert.equal(projection(scope({...movement,extra:"另一个职责"},"按流向查看"),part),undefined);
  assert.equal(projection({...a,authorized:false},part),undefined);
  assert.deepEqual(ids(scope(movement,"提交流向调整")),[]);
  assert.deepEqual(ids(scope(movement,"按流向查看",{events:["request"]})),[]);
});

test("v1.8.5 真实投影逐一通过 bindSource，单次选型不输出备选或评分",async()=>{
  const {fixtures}=require("./fixtures/transfer.cjs");
  const {bindSource}=await import("../saas-ui-composer/components/content.mjs");
  for(const {name,columns,rows,request:{bindings,operation,...facts},plans} of await fixtures()){
    const brief=scope(bindings,"展示",facts),parts=select(brief);
    assert.equal(parts.length,1,name);
    const [part]=parts,plan=projection(brief,part);
    assert.ok(part.portable&&plans.some(p=>p.id===plan.id),name);
    assert.equal(part.score,undefined);
    assert.match(part.fit,/ESM bindContent/);
    const {content,readOnly}=bindSource(plan,rows,columns,{open(){}});
    assert.equal(readOnly,true);
    assert.equal(content[Symbol.for("orbit.content.binding")](part.id,content),true);
  }
});

test("浏览器使用同一套匹配及投影接口",()=>{
  const context={OrbitUI:{catalog:require(src+"library").catalog}};
  for(const name of ["transfer","matching","library","regional-match"])
    vm.runInNewContext(fs.readFileSync(require.resolve(src+name),"utf8"),context);
  const b=scope({record:"编号",title:"物料",dependency:"前项"},"核对依赖");
  const [part]=select(b);
  const portable=api=>JSON.stringify([api.select(b),api.projection(b,part)]);
  assert.equal(portable(context.OrbitRegional),portable({select,projection}));
});

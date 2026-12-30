const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {design,forms}=require("../saas-ui-composer/scripts/design");
const kit=require("../saas-ui-composer/scripts/component"),{themes}=require("../saas-ui-composer/scripts/themes");
const gen=require("../saas-ui-composer/scripts/offline-controls.cjs");
const basic={goal:"核对当日对象",fields:{record:"单号"}};
test("v1.9 单稿路径直接消费色板、材质、语言与布局",()=>{
  assert.equal(Object.keys(themes).length,15);
  assert.equal(Object.keys(kit.expressions).length,13);
  assert.equal(require("../saas-ui-composer/components/manifest").length,124);
  for(const [theme,entry] of Object.entries(themes)){
    const {css,plan}=design({...basic,theme});
    assert.ok(css.includes("--primary: "+entry.tokens.primary+";"));
    assert.ok(css.includes("--canvas: "+entry.tokens.canvas+";"));
    assert.equal(plan.mode,entry.mode);
    assert.equal(plan.alternatives,undefined);
  }
  for(const [expression,def] of Object.entries(kit.expressions)){
    const {css}=design({...basic,expression});
    assert.ok(css.includes("--expr-title: "+def.tokens["expr-title"]+";"));
  }
  for(const [style,profile] of Object.entries(kit.styles)){
    const {css}=design({...basic,style});
    assert.ok(css.includes("--control-h: "+profile.controlHeight+"px"));
    assert.ok(css.includes("--radius: "+profile.panelRadius+"px"));
  }
});
test("业务关系控制主体，行业名、次要字段及排序不覆盖主关系",()=>{
  for(const [kind,keys] of Object.entries({network:["source","target"],spatial:["x","y"],interval:["start","end"],trend:["time","metric"],reading:["text"],media:["image"],sequence:["sequence"],ledger:["amount"],change:["before","after"],capacity:["used","capacity"],matrix:["row","column"],signal:["time","amplitude"]})){
    const fields=Object.fromEntries(keys.map(k=>[k,"读数"+k]));
    const res=design({...basic,fields:{...fields,record:"编号",group:"组别"}});
    assert.equal(res.plan.layout,kind);
    assert.ok(res.css.includes("grid-template-columns:"+forms[kind][2]));
    assert.equal(design({goal:"另一行业",fields}).plan.layout,kind);
  }
  assert.equal(design({goal:"查看记录",fields:{start:"开始"}}).plan.layout,"object");
  assert.equal(design("无需搜索，不需要切换").plan.parts.length,0);
});
test("可用组件按数据选择，原件和工作流可以离线导出，不凭描述提高权限",()=>{
  const {plan}=design({...basic,goal:"切换对象",needs:["progress","actions"]});
  assert.equal(plan.access,"read");
  assert.ok(plan.parts.some(p=>p.id==="ui-segment"));
  assert.ok(plan.parts.find(p=>p.capability==="progress").custom);
  assert.ok(!plan.parts.some(p=>p.id==="ui-actions"));
  const ctx={}; vm.runInNewContext(gen(["ui-trace","ui-segment"]),ctx);
  assert.ok(ctx.OrbitUI.components["ui-trace"]&&ctx.OrbitUI.components["ui-segment"]);
  assert.throws(()=>gen(["bogus"]));
});
test("保留宿主项目锁，拒绝无效变量，兼容原有入口",()=>{
  const system={name:"当前项目",canvas:"#FFFFFF",brand:"#004433",ink:"#101010",surface:"#FAFAFA",controlHeight:37,panelRadius:3,controlRadius:6,space:8,designLock:{style:"industrial",layout:"项目结构"},preferences:{designMode:"modern",preferredExpression:"ledger"}};
  const input={...basic,version:"1.9.0",theme:"amber",expression:"nordic",system};
  const result=design(input);
  assert.equal(result.plan.style,"industrial");
  assert.equal(result.plan.expression,"ledger");
  assert.ok(result.css.includes("--control-h: 37px;")&&!result.css.includes(".o-layout"));
  assert.deepEqual(require("../saas-ui-composer/scripts/compose").compose(input),result);
  assert.throws(()=>design({...basic,system:{...system,brand:"url(x)"}}));
  assert.throws(()=>design({...basic,projectMode:"existing"}));
});

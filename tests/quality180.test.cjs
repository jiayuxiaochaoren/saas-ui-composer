const test=require("node:test"),assert=require("node:assert/strict");
const q=require("../saas-ui-composer/scripts/quality-review.js");
const feedback=key=>({key,capability:"feedback",candidates:[{id:"ui-feedback"}],plans:[{id:"live",fit:"full"}]});
test("shared feedback does not swallow action evidence or independent grids",()=>{
 const route=id=>({id,automatic:[{key:"actions",request:{actionKeys:["add","send"]},candidates:[{id:"a"},{id:"a"},{id:"b",partial:true}],plans:[{id:"a",fit:"full"},{id:"b",fit:"partial"}]},feedback("feedback-add"),feedback("feedback-send")]});
 const pages=[route("a"),route("b")],r=q.choices(pages,{feedbackTarget:"#toast"});
 assert.equal(r.requests,6);assert.equal(r.actions,4);assert.equal(r.receipts,4);assert.equal(r.feedbackTargets,1);
 assert.equal(r.components.total,3);assert.equal(r.components.multiple,0);assert.equal(r.solutions.one,3);assert.equal(r.raw.multiple,2);
 assert.equal(q.choices(pages).components.total,6);
});
test("merged targets require compatible coverage, omitted rows remain in the ledger",()=>{
 const p={id:"x",automatic:["a","b","c"].map(key=>({key,candidates:[{id:key}]})),selection:{rows:[{key:"a",finalKey:"both"},{key:"b",finalKey:"both"},{key:"c",status:"omitted"}]}};
 const r=q.choices([p]);assert.equal(r.components.total,1);assert.equal(r.components.none,1);assert.equal(r.ledger.length,3);assert.equal(r.omitted,1);
});
test("paired states only, no visual credit for stylesheets, fail closed on environmental drift",()=>{
 const env={engine:"a",theme:"b",dataset:"v1"};
 const sample=(state,checks)=>({route:"r",state,width:340,height:500,visual:{positions:[{id:"a",region:"k",mode:"mount"}],originals:[{id:"a",region:"k",tested:true,checks,issues:[]}]}});
 const x=sample("a",["sheets","grid"]),y=sample("a",["sheets"]);
 const a=q.snapshot([x,sample("b",["sheets"])],env), b=q.snapshot([y],env);
 const c=q.compare(a,b);assert.equal(c.paired,1);assert.equal(c.onlyBefore.length,1);assert.equal(c.regressions.length,1);
 assert.equal(c.after.features.untested,1);assert.throws(()=>q.compare(a,{...b,env:{...env,theme:"c"}}));
 assert.throws(()=>q.snapshot([x,x],env));
});
test("mount, native and nested positions do not multiply by simultaneous rows or states",()=>{
 const page={id:"p"},positions=[{mode:"mount",parent:null},{mode:"native",parent:null,category:"business"},{mode:"nested",parent:{id:"a"}}];
 const row={route:"p",visual:{positions:[{instances:6},{instances:1}]}};
 const r=q.summarize({pages:[page]},[page],positions,[row,row]);
 assert.deepEqual([r.peakVisible,r.positions,r.roots,r.children,r.full,r.fullBusiness],[7,3,2,1,2,1]);
});

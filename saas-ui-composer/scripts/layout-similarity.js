// Compare the organisation of a task, not names, colours or component IDs.
// Capture atoms are [kind, x, y, width, height?] relative to a 16×16 scope.
(function(){
  "use strict";
  const list=v=>Array.isArray(v)?v:[];
  const round=n=>Math.round(n*1000)/1000;
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const average=xs=>xs.reduce((s,x)=>s+x,0)/xs.length;
  const atoms=s=>list(s?.atoms).filter(a=>Array.isArray(a)&&a.length>=4&&
    typeof a[0]==="string"&&a.slice(1,5).every(Number.isFinite)).slice(0,500);
  function geometry(left,right){
    const a=atoms(left),b=atoms(right);
    if(!a.length||!b.length)return null;
    // Match once, so adding or removing a repeated row is visible. Ignore DOM
    // order and allow text to wrap by one quantisation cell. Compare controls
    // separately so changing the action path can be seen among many labels.
    const scores=[];
    for(const kind of new Set([...a,...b].map(p=>p[0]))){
      const src=a.filter(p=>p[0]===kind),dst=b.filter(p=>p[0]===kind);
      let total=0;
      for(const [,x,y,w,h] of src){
        let best=0,index=-1;
        for(let i=0;i<dst.length;i++){
          const p=dst[i];
          if(!p)continue;
          const distance=Math.hypot(p[1]-x,p[2]-y,.65*(p[3]-w),.65*((p[4]??0)-(h??0)));
          const score=Math.max(0,1-Math.max(0,distance-1.1)/4);
          if(score>best){best=score;index=i}
          if(!distance)break;
        }
        if(index>=0){dst[index]=null;total+=best}
      }
      scores.push(2*total/(src.length+dst.length));
    }
    return round(average(scores));
  }
  function topology(sample){
    const c=sample?.composition||sample;
    const regions=list(c?.regions);
    if(!regions.length||!regions.every(r=>r?.key&&r.role)||
      !Array.isArray(c.flow)||!c.flow.length||!Array.isArray(c.desktop)||!c.desktop.every(Array.isArray))return null;
    const roles=new Map(regions.map(r=>[r.key,r.role]));
    const role=k=>roles.get(k)||k;
    return {
      grouping:c.grouping,position:c.evidencePosition,
      order:c.flow.map(role),path:list(c.actionPath).map(role),
      links:list(c.links).filter(Array.isArray).map(pair=>pair.map(role).join(">")).sort(),
      hierarchy:regions.map(r=>[r.role,r.emphasis]).sort(),
      partition:c.desktop.map(row=>row.map(role)),
      // Use broad size classes. Minor changes in gutters do not change the plan.
      proportions:list(c.tracks).filter(Array.isArray).map(row=>row.map(n=>n<=4?"s":n<8?"m":"l"))
    };
  }
  function compare(a,b){
    const x=topology(a),y=topology(b),g=geometry(a,b);
    const matched=[],changed=[];
    let semantics=null;
    if(x&&y){
      for(const k of Object.keys(x))(same(x[k],y[k])?matched:changed).push(k);
      semantics=round(matched.length/(matched.length+changed.length));
    }
    const comparable=g!==null||semantics!==null;
    const score=g==null?semantics:semantics==null?g:round(.6*g+.4*semantics);
    const reasons=[];
    if(g!==null&&g>=.88)reasons.push("正文、图形与操作的实测分布接近，微移或换色不足以构成新布局。");
    if(semantics!==null&&semantics>=.75)
      reasons.push("主要分区、分组、证据联动及操作顺序高度相近。");
    if(g!==null&&semantics!==null&&score>=.78&&!reasons.length)
      reasons.push("版面实测和任务路径同时相近，需复核实质差异。");
    return {comparable,nearDuplicate:!!reasons.length,score,geometry:g,semantics,matched,changed,reasons,
      issues:comparable?[]:["没有可对照的结构或实测几何。"]};
  }
  // Different projects can use different region IDs. Compare only the work
  // area at a corresponding breakpoint, never a whole shared navigation shell.
  function portfolio(entries){
    const warnings=[],pairs=[],skipped=[];
    const identity=s=>[s.project,s.route,s.region].filter(Boolean).join("/");
    for(const [i,a] of entries.entries())for(const b of entries.slice(i+1)){
      const names=[identity(a),identity(b)];
      if(names[0]===names[1])continue;
      const band=s=>s.breakpoint||(s.metrics?.scopeWidth||s.width?
        ((s.metrics?.scopeWidth||s.width)<651?"narrow":"wide"):null);
      const task=s=>s.task||s.composition?.task;
      if(band(a)&&band(b)&&band(a)!==band(b)||a.state&&b.state&&a.state!==b.state){
        skipped.push({names,reason:"容器断点或操作状态不同。"});continue;
      }
      const check=compare(a,b);
      if(!check.comparable||!task(a)||!task(b)){
        skipped.push({names,reason:"缺少任务、布局或实测依据。"});continue;
      }
      const sameTask=task(a)===task(b);
      const flag=check.nearDuplicate&&!sameTask;
      pairs.push({names,sameTask,flag,...check});
      if(flag)warnings.push(names.join(" 与 ")+" · 不同任务的定制区布局接近，请对照首要判断与操作路径。");
    }
    return {pairs,skipped,warnings};
  }
  const api={compare,portfolio,topology};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  else globalThis.OrbitLayoutSimilarity=api;
})();

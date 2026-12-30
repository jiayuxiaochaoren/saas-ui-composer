// Compose with the same evidence and authority first. No candidate changes
// the business question, the scope, the raw data or the visual system.
(function(){
  "use strict";
  const similarity=typeof module!=="undefined"&&module.exports?
    require("./layout-similarity.js"):globalThis.OrbitLayoutSimilarity;
  const unique=xs=>[...new Set(xs.filter(Boolean))];
  function study(model,{fixed=false,single=false}={}){
    const {objectKey:id,roles,judgment,relation,groups,profile,actions,labels}=model;
    const {kind,title,axes}=relation;
    const scope=model.scope;
    const constraints={scope,permission:model.permission,objectKey:id,fields:roles,
      simultaneous:judgment,actions,retain:["范围与权限","过滤条件与选中对象","原值、单位与缺失","返回位置和焦点","同一主题与视口"]};
    const ideas=[],rejected=[],shortlist=[];
    const result={model,constraints,ideas,shortlist,rejected,stage:"proposal",limitation:null};
    if(!relation.complete){
      result.limitation="缺少完成首要判断的可见字段、时间粒度或关系轴，保留原始可读信息待核。";
      return result;
    }
    if(fixed){
      result.limitation="沿用已锁定的页面结构或明确限定的改动范围。";
      return result;
    }
    const tight=model.narrow,dense=model.density==="compact";
    const labelsOf=keys=>keys.map(k=>"「"+labels[k]+"」").join("、");
    const axisName=labelsOf(axes.slice(0,2));
    const subject=id?labelsOf([id]):"当前观测";
    const group=groups.find(k=>k!==id);
    const groupName=group?labelsOf([group]):null;
    const remaining=roles.filter(k=>!judgment.includes(k));
    const related=remaining.length?remaining:axes;
    const address=unique([id,model.subject,model.types.state]);
    const evidence=unique([id,...related]);
    const main=unique([...judgment,...model.primary]);
    const axisTask=["spatial","dependency","occupancy","conflict","trend","distribution","schedule","trace","dimension"].includes(kind);
    const grouped=["transition","group","schedule","triage","distribution"].includes(kind);
    const keyed=id&&roles.length>=2;
    const actionable=!!actions.length;
    const long=!!profile.long?.length;
    const singular=scope==="selected"||profile.count===1;
    const write=actions.some(a=>!a.readOnly);
    // Each operator owns a grouping, an evidence surface, a graph of
    // interactions, a concrete grid and a return path. Fields are role keys.
    function offer(key,fits,whyNot,fit,spec){
      if(!fits){rejected.push({key,reason:whyNot});return}
      const {grouping,position,structure,why,entry,linkage,rows,links,flow,anchor,compact}=spec;
      const regions=[],desktop=[],tracks=[];
      for(const row of rows){
        desktop.push(row.map(r=>r[0]));
        tracks.push(row.map(r=>r[4]));
        for(const [key,role,title,fields] of row)regions.push({key,role,title,
          emphasis:key==="decision"?"primary":key===anchor||role==="evidence"?"secondary":"context",
          fields:unique(fields),actionKeys:anchor===key?actions.map(a=>a.key):[]});
      }
      const coverage=new Set(regions.flatMap(r=>r.fields));
      if(roles.some(k=>!coverage.has(k))||[...coverage].some(k=>!roles.includes(k)))throw Error("试排字段投影不符");
      const operation={axis:"locate-source",index:"switch-object",lens:"inspect-selection",
        sequence:"expand-context",group:"select-group",inline:"read-row"}[key];
      const actionPath=[operation,...flow,...(actionable?["invoke",...(write?["receipt"]:[])]:[]),"return"];
      const path=[entry,linkage,...(actionable?[write?"核实当前对象与权限，收到真实回执后同步原位。":"从当前对象打开授权内容。"]:[]),
        "回到原位置，恢复范围、筛选和焦点。"];
      const mobile=compact.map(k=>regions.find(r=>r.key===k).title).join(" → ");
      ideas.push({key,task:kind,focus:title,structure,why,fit,entry,grouping,evidencePosition:position,
        regions,desktop,tracks,compact,mobile,flow,links,linkage,actionPath,path,
        actionAnchor:actionable?anchor:null,permission:model.permission,scope});
    }
    const axisFocus=["decision","relationship",title,main];
    const source=["source","evidence","原始依据",evidence];
    const index=["index","index","对象索引",address];
    const first=id?"按"+subject+"定位对象":"先确认当前范围";
    const facts=labelsOf(related.slice(0,2));
    const shared="在同一范围内核对"+axisName;
    // A single authorized value is not a reason to invent a sidebar.
    offer("inline",true,"",axisTask?55:dense||["compare","change","capacity"].includes(kind)?94:74,{
      grouping:"record",position:"inline",structure:axisTask?title+"与原值同行对读":"逐项对读与行内依据",
      why:"把判断所需的字段和依据放在同一阅读行，缩短核对距离。",
      entry:shared,linkage:"沿同一"+subject+"读取其余字段，长值在原行展开。",
      rows:[[["decision",axisTask?"relationship":"record",title,unique([...main,...roles]),12]]],
      links:[],flow:["decision"],anchor:"decision",compact:["decision"]
    });
    offer("axis",roles.length>=2&&(axisTask||remaining.length||model.types.numeric.length),
      "无独立的对照轴或下游证据。",axisTask&&!tight?97:long?85:73,{
      grouping:"axis",position:"below",structure:title+"通栏，下接原始依据",
      why:"共用刻度或字段占连续宽度，便于跨对象核对，原始记录保持列序。",
      entry:"沿"+axisName+"核对当前范围",linkage:id?"定位对应标记，下方同步原始记录和选择。":"按共同字段上下对照，两区保持相同范围。",
      rows:[[[...axisFocus,12]],[[...source,12]]],links:[["decision","source"]],
      flow:["decision","source"],anchor:"source",compact:["decision","source"]
    });
    offer("index",keyed&&!singular&&!tight,
      "选择与换项需要多条有稳定键的记录及足够的并栏宽度。",
      ["identify","inspect","triage"].includes(kind)||write?96:long?91:79,{
        grouping:"object",position:"beside",structure:"常驻对象索引与所选"+title,
        why:"连续切换对象时保留上一次位置，当前证据和动作同步换选。",
        entry:first,linkage:"用稳定键同步主区与原值，清空选择时撤下旧依据和入口。",
        rows:[[[...index,3],["decision","relationship",title,unique([...main,...remaining]),9]]],
        links:[["index","decision"],["decision","index"]],flow:["index","decision"],
        anchor:"decision",compact:["index","decision"]
      });
    offer("lens",keyed&&!singular&&!tight&&(remaining.length||axisTask),
      "并置原值核实区需要可选择的对象和独立依据。",write||kind==="triage"?94:axisTask?89:75,{
        grouping:"selection",position:"rail",structure:title+"与固定原值核实栏",
        why:"主区持续保留全部可比对象，逐条核对时只更新当前依据。",
        entry:"从"+axisName+"定位要核实的对象",linkage:"主区选择联动侧栏"+facts+"，侧栏返回时原选中项保持可见。",
        rows:[[[...axisFocus,8],[...source,4]]],links:[["decision","source"],["source","decision"]],
        flow:["decision","source"],anchor:"source",compact:["decision","source"]
      });
    offer("group",!!group&&!singular&&keyed&&kind!=="conflict"&&kind!=="dependency",
      "分组须有可见维度，且不能割裂跨组关联。",grouped?98:dense?88:79,{
        grouping:"dimension",position:"section",structure:"按"+groupName+"分组，组内"+title,
        why:"收拢重复的分组信息，组内使用同一套字段与标尺，保留未归组对象。",
        entry:"从"+groupName+"定位相关对象",linkage:"选择组后同步本组记录，在原组核对原值，返回恢复分组位置。",
        rows:[[["group","group","分组定位",[group],12]],[["decision","relationship",title,unique([...main,...remaining]),12]]],
        links:[["group","decision"]],flow:["group","decision"],anchor:"decision",compact:["group","decision"]
      });
    offer("sequence",keyed&&!!remaining.length||!!id&&axisTask&&roles.length>=3,
      "逐项展开需要稳定键和独立证据。",tight?96:long?89:73,{
        grouping:"evidence",position:"expand",structure:"从原始依据逐项展开"+title,
        why:"先定位需复核的来源，再展开完整关系，减少在多个位置之间反复查找。",
        entry:"从"+facts+"锁定需核实的记录",linkage:"在来源位置展开同一对象的关系与上下文，收起后焦点回到来源。",
        rows:[[[...source,12]],[[...axisFocus,12]]],links:[["source","decision"]],
        flow:["source","decision"],anchor:"decision",compact:["source","decision"]
      });
    ideas.sort((a,b)=>b.fit-a.fit);
    if(single){
      ideas.splice(1);
      shortlist.push(ideas[0]);
      result.limitation="按简报仅提供首选结构。";
      return result;
    }
    // Choose the strongest business fit first, then balance fit with actual
    // differences from *every* already retained proposal. No random tie breaks.
    while(shortlist.length<3){
      let best=null,bestScore=-Infinity;
      for(const c of ideas){
        if(shortlist.includes(c))continue;
        const checks=shortlist.map(s=>similarity.compare(c,s));
        if(checks.some(x=>x.nearDuplicate))continue;
        const score=c.fit-40*Math.max(0,...checks.map(x=>x.score));
        if(score>bestScore){bestScore=score;best=c}
      }
      if(!best)break;
      shortlist.push(best);
    }
    for(const c of ideas)if(!shortlist.includes(c)){
      const duplicate=shortlist.some(s=>similarity.compare(c,s).nearDuplicate);
      rejected.push({key:c.key,reason:duplicate?"与已保留方案的分区和联动过于接近。":"在当前密度、阅读距离和操作路径下，其他方向更适合先试排。"});
    }
    if(shortlist.length<3)result.limitation="仅有 "+shortlist.length+" 种可行结构。"+
      unique(rejected.map(x=>x.reason)).join("");
    return result;
  }
  const api={study};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  else globalThis.OrbitCompositionPlanner=api;
})();

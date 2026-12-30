// Input is an authorized projection. Never infer fields from a row value,
// a product name, a template ID or a component recommendation.
(function(){
  "use strict";
  const unique=xs=>[...new Set(xs.filter(Boolean))];
  const positive=goal=>String(goal||"").split(/[。；，、,;！!\n]/)
    .filter(v=>!/禁止|不要|不需|无需|不用|不做|不考虑|\b(?:without|do not|exclude)\b/i.test(v)).join("，");
  const relations={
    spatial:["空间位置与边界","按原始单位与坐标还原相对位置，保留范围外和定位未知的对象。","没有坐标时只按已知位置层级组织，不推断距离。"],
    dependency:["依赖方向与影响路径","从来源沿真实有向边逐步确认影响范围，核对断链和环路。","缺边或对象键时只列原始记录，不推断传递。"],
    occupancy:["同一资源的占用区间","起止端点共用时标，按资源辨认连续区间与空档。","覆盖范围不明时留作未知，不判定空闲。"],
    conflict:["相交区间与受影响对象","将同一对象放在共同刻度上，分别标识完整区间和相交部分。","端点或冲突对象不明时保留原始时段，不标冲突。"],
    distribution:["业务日期分布","对齐业务日，同日对象逐条保留，跨周延续星期次序。","日期粒度未确认时沿用原始时间，不补零。"],
    schedule:["同一时段的安排","按时段组织，同刻多项共享时间标记，标出相应资源。","缺少结束时间时展示时间点，不推断持续时间。"],
    trace:["事件顺序与依据","按有依据的次序保留同刻事件，原记录和事件使用各自的键。","未知次序单列，不以加载顺序推断先后。"],
    triage:["风险与处置依据","先定位状态或风险标记，再核对关联对象、原因和时限。","没有判定规则时只展示原始状态。"],
    transition:["阶段与对象","在同一阶段内核对对象，换选时同步上下文。","缺少互斥性时保留标签，禁止推断迁移或拖动。"],
    change:["变更前后对读","原值与拟变更值按同一字段、单位对齐，保留对象标识。","不具备可比口径时只列原值，不计算差异。"],
    capacity:["用量与上限","同一对象下对照用量与上限，精确值同屏可见。","单位不一致或分母无效时不计算占比。"],
    dimension:["维度与数量","同一维度沿固定列对读各对象的原始数量和单位。","缺维度时保留空位，不补造数量。"],
    trend:["时点与读数","沿同一时间刻度读出观测值，保留精确值与原始范围。","缺失时点保留断点，仅一个时点时展示原值。"],
    group:["组别与组内记录","同一分组内对齐对象的关键读数，保留未归组记录。","没有完整口径时不显示跨组汇总。"],
    compare:["共同字段核对","同一读数共享基线、列序和单位，先看主字段再核对原记录。","口径不明时逐项标明来源，不自动加总。"],
    identify:["对象识别与定位","按可辨认的属性定位对象，用稳定键核实同名项。","没有图片时使用文字，不添加占位预览。"],
    inspect:["对象与证据","一个对象的相关属性就近组织，长说明随对象自然展开。","无选中对象时清除旧依据。"]
  };
  function extract({task,goal,fields,rowRole,subject,time,primary,secondary,defer,profile,
    constraints,actions,permission,scope="filtered",axes,day,source,context={}}){
    const roles=fields.map(f=>f.key),has=k=>roles.includes(k);
    const only=xs=>unique(xs).filter(has);
    const all=(...ks)=>ks.every(has);
    const ask=positive(goal);
    const group=only(["group","stage","zone","owner","resource","category","site","variant","floor","room"]);
    const state=only(["alert","issue","stage","status","state","description"])[0];
    const measure=fields.filter(f=>f.numeric).map(f=>f.key);
    const objectKey=has(rowRole)?rowRole:null;
    const named=fields.filter(f=>f.label?.length>1&&ask.includes(f.label))
      .sort((a,b)=>ask.indexOf(a.label)-ask.indexOf(b.label)).map(f=>f.key);
    const grouping=only([...named.filter(k=>group.includes(k)),...group]);
    const numeric=only([...primary.filter(k=>measure.includes(k)),...measure]);
    let kind=task,required=axes;
    if(!required){
      if(all("before","after")&&/变更|差异|原值|前后|修改|before|after|diff/i.test(ask)){
        kind="change";required=["before","after"];
      }else if(has("capacity")&&(has("used")||has("load"))&&/用量|容量|负载|余量|上限|占用率|capacity|usage/i.test(ask)){
        kind="capacity";required=[has("used")?"used":"load","capacity"];
      }else if(all("variant","quantity")&&/维度|规格|分配|拣|逐项|variant|dimension/i.test(ask)){
        kind="dimension";required=["variant","quantity"];
      }else if(has("stage")&&/阶段|流转|推进|进度|积压|stage|progress/i.test(ask)&&task!=="triage"){
        kind="transition";required=["stage",objectKey];
      }else if(time&&numeric.length&&/走向|趋势|逐日|变化|波动|时间序列|trend|series/i.test(ask)&&!["schedule","trace","distribution"].includes(task)){
        kind="trend";required=[time,numeric[0]];
      }else if(grouping.length&&/分组|逐组|组内|group by/i.test(ask)&&!["schedule","trace","distribution","triage"].includes(task)){
        kind="group";required=[grouping[0],...primary];
      }else required={
        distribution:[time],schedule:[time,...grouping.slice(0,1)],trace:[time,"event"],
        triage:[state,time],identify:[subject,objectKey,"preview"],compare:primary,inspect:primary
      }[task]||primary;
    }
    const [title,check,fallback]=relations[kind];
    const verified=only(required);
    const groupingAxes=only([
      ...(kind==="transition"?["stage"]:kind==="triage"?[state]:
        ["schedule","distribution"].includes(kind)?[time]:kind==="occupancy"?[verified[0]]:[]),
      ...grouping
    ]);
    const incomplete=axes?.length===0||!roles.length||!verified.length||
      (kind==="distribution"&&!day)||(["trace","schedule"].includes(kind)&&!time)||
      (kind==="triage"&&!state);
    // Shared constraints are persisted once. No source rows, handlers, option
    // values, action labels or project tokens travel with the study.
    const permitted=objectKey?actions.filter(a=>a.readOnly||permission!=="read")
      .map(a=>({key:a.key,target:objectKey,readOnly:a.readOnly,receipt:!a.readOnly})):[];
    const density=constraints.density==="compact"||profile.count>=24||roles.length>8?"compact":"normal";
    const judgment=only([...verified,...primary,objectKey]);
    return {
      task,source:source||"projection",objectKey,subject:subject||objectKey,
      judgment,relation:{kind,title,axes:verified,check,fallback,complete:!incomplete},
      groups:groupingAxes,roles,primary,secondary,defer,
      labels:Object.fromEntries(fields.map(f=>[f.key,f.label])),
      types:{numeric,temporal:only([time,"start","end","deadline"]),state:state||null},
      actions:permitted,permission,scope,profile,density,
      narrow:!!constraints.narrow,...(constraints.width?{width:constraints.width}:{}),
      ...(context.frequency?{frequency:context.frequency}:{})
    };
  }
  const api={extract,positive};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  else globalThis.OrbitBusinessRelations=api;
})();

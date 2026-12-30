// Visual language is selected independently of how regions are arranged.
// It controls type, rhythm and emphasis only. The host owns all colour tokens.
(function(){
  "use strict";
  function recommend(model){
    const {density,types,actions,profile,relation}=model;
    const dense=density==="compact",long=profile.long?.length>0;
    const candidates=[];
    function offer(key,reason){if(!candidates.some(c=>c.key===key))candidates.push({key,reason})}
    if(actions.some(a=>!a.readOnly)||model.frequency==="high"||["triage","transition"].includes(relation.kind))
      offer("productivity","连续核实和办理需要稳定的命中区、状态与回执位置。");
    if(["occupancy","spatial","conflict","schedule"].includes(relation.kind))
      offer("instrument","时标或位置需要固定刻度、等宽标记和可复核的精确读数。");
    if(types.numeric.length&&model.roles.some(k=>["balance","currency","amount"].includes(k)))
      offer("ledger","金额、小数点与单位需要稳定列轴，正负和未知值分别标明。");
    if(types.numeric.length>1||relation.kind==="trend")
      offer("data","多组精确读数使用一致字宽、量程和弱网格，原值可查。");
    if(relation.kind==="dependency"||relation.kind==="trace")
      offer(dense?"productivity":"editorial","用方向和字级区分源头、中间证据及后续对象，避免无意义装饰。");
    if(long&&!dense)offer("japanese","长文本和依据连续阅读，说明依附于对象，控制行长。");
    if(!dense&&relation.kind==="identify")offer("nordic","突出对象识别信息，选中轮廓与背景保持对比。");
    if(!dense&&relation.kind==="distribution")offer("airy","低密度分布保留组间留白和同日多项的独立入口。");
    if(dense||types.numeric.length)offer("swiss","共用字阶和对齐线，保留数字与单位间距。");
    offer("refined","主信息使用清楚的字阶，辅助依据压低层级，统一相邻控件。");
    return candidates;
  }
  function resolve(model,{expression,system,style}){
    const locked=!!system.designLock;
    const candidates=recommend(model).filter(c=>!system.preferences?.avoidExpressions?.includes(c.key));
    return {expression:expression.key,style:style.key,locked,source:locked?"locked":expression.source,
      reason:locked?"沿用已确认的项目视觉与操作规格。":
        expression.source!=="recommended"?"沿用页面指定或项目认可的视觉语言。":
        candidates.find(c=>c.key===expression.key)?.reason||"沿用项目可用的视觉语言。",
      ...(locked?{}:{candidates}),brand:system.brand,
      checks:["继承原色板、字体、命中区和焦点环。","同一构图内比较字阶、间距和材质，保留状态与单位。"]};
  }
  const api={recommend,resolve};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  else globalThis.OrbitVisualDirection=api;
})();

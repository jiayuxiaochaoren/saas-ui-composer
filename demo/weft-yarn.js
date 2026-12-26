// Shared geometry for Weft and Orbit. Rendering, interaction and state stay with each host.
const WeftYarn = (() => {
  function bundle(tasks,key,slots,rank){
    return new Map(slots.map(s=>[s,tasks.filter(t=>key(t)===s).sort((a,b)=>rank(a)-rank(b))]));
  }
  function flow(tasks,stages){
    const left=bundle(tasks,t=>t.group,[0,1,2,3],t=>stages.indexOf(t.status)),right=bundle(tasks,t=>t.status,stages,t=>t.group);
    // Labels get equal lanes. Vary line density inside each lane to preserve a usable hit area.
    const port=(side,task,k)=>{
      const lane=[...side.keys()].indexOf(k),list=side.get(k);
      return lane*40+20+(list.indexOf(task)-(list.length-1)/2)*pitch;
    };
    const pitch=Math.min(9,33/Math.max(...[...left.values(),...right.values()].map(arr=>arr.length)));
    const path=t=>{
      const y=port(left,t,t.group),z=port(right,t,t.status);
      return `M0 ${y}H50 C370 ${y} 430 ${z} 750 ${z}H800`;
    };
    return {left,right,pitch,path};
  }
  function ridge(tasks,groupNames){
    const {days,workdays}=WeftData;
    const dated=tasks.filter(t=>t.start&&t.end);
    if(!dated.length)return null;
    const first=dated.map(t=>t.start).sort()[0],last=dated.map(t=>t.end).sort().at(-1);
    const dates=days(first,last);
    const slots=dates.length>31?Math.ceil(dates.length/24):1;
    const work=dated.map(t=>({t,range:workdays(t.start,t.end)}));
    const points=[];
    for(let i=0;i<dates.length;i+=slots){
      const span=dates.slice(i,i+slots), values=groupNames.map(()=>0),ids=[];
      for(const {t,range} of work){
        const n=range.filter(d=>d>=span[0]&&d<=span.at(-1)).length;
        if(n){values[t.group]+=t.hours*n/range.length;ids.push(t.id)}
      }
      points.push({date:span[0],end:span.at(-1),ids,values,total:values.reduce((a,b)=>a+b,0)});
    }
    const max=Math.max(...points.map(p=>p.total),1);
    const x=i=>(i+.5)*1000/points.length;
    const y=(p,k)=>129-p.values.slice(k).reduce((a,b)=>a+b,0)*98/max;
    const polygons=groupNames.map((_,g)=>{
      const coords=points.map((p,i)=>x(i)+","+y(p,g));
      return `0,129 0,${y(points[0],g)} ${coords.join(" ")} 1000,${y(points.at(-1),g)} 1000,129`;
    });
    return {points,max,x,y,slots,polygons};
  }
  return {flow,ridge};
})();

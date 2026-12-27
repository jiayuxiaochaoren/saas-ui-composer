// Synchronize actual, adjoining panels, not their transparent grid wrappers.
// The wider panel's plot absorbs space. The other panel can switch to a
// stacked presentation. Never force a height when panels wrap to two rows.
export function linkPanels(trend,breakdown,{minimum=192,maximum=560,size=224}={}){
  if(!trend||!breakdown||trend===breakdown||!(maximum>=minimum&&minimum>0&&size>0))
    throw TypeError("需要两个独立面板和有效尺寸");
  const saved=new Map(),watched=new Set();
  let frame=0,closed=false;
  const panel=host=>host.shadowRoot?.querySelector(".panel") ||
    Array.from(host.children).map(c=>c.shadowRoot?.querySelector(".panel")).find(Boolean)||host.querySelector(".panel");
  function apply(host,key,value){
    if(!saved.has(key))saved.set(key,[host,host.style.getPropertyValue(key),host.style.getPropertyPriority(key)]);
    const [,initial,priority]=saved.get(key);
    if(value==null)value=initial;
    if(host.style.getPropertyValue(key)!==value)host.style.setProperty(key,value,value===initial?priority:"");
  }
  function reset(){
    for(const [key,[host]] of saved)apply(host,key,null);
  }
  const schedule=()=>{if(!closed&&!frame)frame=requestAnimationFrame(update)};
  const resize=new ResizeObserver(schedule),mount=new MutationObserver(schedule);
  function update(){
    frame=0;
    const a=panel(trend),b=panel(breakdown);
    const next=new Set([trend,breakdown,a,b].filter(Boolean));
    for(const n of watched)if(!next.has(n)){resize.unobserve(n);watched.delete(n)}
    for(const n of next)if(!watched.has(n)){resize.observe(n);watched.add(n)}
    if(!a||!b)return reset();
    const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();
    if(!x.width||!y.width||Math.abs(x.top-y.top)>2||
      Math.min(x.right,y.right)>Math.max(x.left,y.left)+1)return reset();
    apply(breakdown,"--business-donut-layout","flex");
    apply(breakdown,"--business-donut-size",size+"px");
    const plot=a.querySelector(".plot");
    if(!plot)return;
    const fixed=a.getBoundingClientRect().height-plot.getBoundingClientRect().height;
    const wanted=Math.min(maximum,Math.max(minimum,b.getBoundingClientRect().height-fixed));
    apply(trend,"--business-plot-min",Math.round(wanted*10)/10+"px");
  }
  for(const host of [trend,breakdown])mount.observe(host,{childList:true});
  schedule();
  return ()=>{closed=true;resize.disconnect();mount.disconnect();cancelAnimationFrame(frame);reset()};
}

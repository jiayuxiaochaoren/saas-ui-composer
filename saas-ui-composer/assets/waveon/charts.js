'use strict';
const metrics={amount:'销售总额',count:'支付订单',avg:'客单价'};
const valText=(name,v)=>name==='count'?fmt(v)+' 笔':'¥'+fmt(v,name==='avg'?2:0);
function pctDiff(curr,last){
 if(!last)return '—';
 const v=(curr/last-1)*100;
 return '<span class="delta '+(v<0?'negative':'')+'">'+svg(v<0?'arrow-down-right':'arrow-up-right',15)+fmt(Math.abs(v),1)+'%</span>'
}
// Cubic segments turn at observations. Bounded tangents keep extrema on the samples.
function curve(a){
 const slope=i=>{
   const p=a[i][1],d=p-(a[i-1]?.[1]??p),e=(a[i+1]?.[1]??p)-p;
   return d*e>0?Math.sign(d)*Math.min(Math.abs(d),Math.abs(e),Math.abs(d+e)*.18):0
 };
 return a.slice(1).reduce((s,[x,y],i)=>{
   const [xx,yy]=a[i],h=(x-xx)*.39;
   return s+' C'+[xx+h,yy+slope(i),x-h,y-slope(i+1),x,y].join(' ')
 },'M'+a[0].join(' '));
}
function miniChart(field,data){
 const vals=data.map(d=>d[field]),low=Math.min(...vals),high=Math.max(...vals);
 const h=v=>8+31*(v-low)/(high-low||1),step=300/vals.length;
 if(field==='count'){
   return '<svg class="mini" viewBox="0 0 300 44" preserveAspectRatio="none" aria-hidden="true">'+vals.map((v,i)=>'<rect x="'+step*(i+.1)+'" y="'+(43-h(v))+'" width="'+step*.68+'" height="'+h(v)+'" rx="2.1" fill="#ad9afc" opacity="'+(.45+.55*h(v)/39)+'"/>').join('')+'</svg>'
 }
 const line=curve(vals.map((v,i)=>[i*300/(vals.length-1),42-h(v)]));
 return '<svg class="mini" viewBox="0 0 300 44" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="apricot" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffaf72" stop-opacity=".29"/><stop offset="1" stop-color="#ffaf72" stop-opacity="0"/></linearGradient></defs><path d="'+line+'V44H0Z" fill="url(#apricot)"/><path d="'+line+'" stroke="#ffb079" stroke-width="2" vector-effect="non-scaling-stroke" fill="none"/></svg>'
}
function soundLines(){
 const lines=Array.from({length:24},(_,i)=>'<path d="M -12 '+(155+i*1.55)+' C 69 '+(103+i*1.1)+' 142 '+(230-i*.9)+' 258 '+(144-i*2)+' S 436 '+(185+i*2)+' 624 '+(46+i*3)+'" />');
 return '<svg class="ripple" viewBox="0 0 600 202" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width=".7">'+lines.join('')+'</g></svg>';
}
function indicators(){
 const days=series(period),curr=totals(orderSet(period)),last=totals(orderSet(period,period));
 return '<section class="indicators">'+Object.entries(metrics).map(([key,text],i)=>{
   const price=key!=='count',hero=!i;
   return '<article class="panel kpi k'+i+'">'+(hero?soundLines()+'<div class="headphones"></div>':'')+
    '<div class="kpi-top"><b>'+text+'</b>'+(hero?iconBtn('private',masked?'eye-slash':'eye',masked?'显示经营数据':'隐藏经营数据',16):iconBtn('metric:'+key,'arrow-up-right','查看'+text+'趋势',16))+'</div>'+
    '<strong class="num">'+(price?'<em>¥</em>':'')+(masked?'•••••':fmt(curr[key],key==='avg'?2:0))+'</strong>'+
    '<div class="change">'+(masked?'金额已隐藏':pctDiff(curr[key],last[key])+'<span>较上期</span>')+'</div>'+
    (hero?'<button class="hero-link" data-act="item:0" aria-label="查看 Airframe Pro 耳机"></button>':masked?'':miniChart(key,days))+'</article>'
 }).join('')+'</section>'
}
function donut(){
 const orders=orderSet(period),total=sum(orders,o=>o.amount);
 const group=types.map((label,i)=>{
   const rows=orders.filter(o=>lineup[o.sku].type===i);
   return {i,label,amount:sum(rows,o=>o.amount),count:rows.length}
 });
 const n=group.filter(g=>g.count).length;
 let a=-Math.PI/2;
 const polar=(r,t)=>[110+Math.cos(t)*r,110+Math.sin(t)*r].join(',');
 const arc=(r,t,u)=>'M'+polar(r,t)+' A'+r+' '+r+' 0 '+(u-t>Math.PI?1:0)+' 1 '+polar(r,u);
 const ring=group.filter(g=>g.count).map(g=>{
   const angle=g.amount/total*Math.PI*2, gap=n>1?Math.min(.022,angle*.15):.001;
   const seg='<path data-cat="'+g.i+'" d="'+arc(91,a+gap,a+angle-gap)+'" fill="none" stroke="'+typeColors[g.i]+'" stroke-width="25" />';
   a+=angle;return seg
 }).join('');
 const ticks=Array.from({length:80},(_,j)=>'<path d="M'+polar(j%5?69:65,j*Math.PI/40)+'L'+polar(73,j*Math.PI/40)+'" stroke="#777e8b" opacity="'+(j%5?.4:.9)+'"/>').join('');
 return '<section class="panel shares"><div class="subhead"><h2>品类销售占比</h2>'+iconBtn('categories','arrow-up-right','查看各品类销售明细',18)+'</div><div class="category">'+
   '<div class="gauge"><svg viewBox="0 0 220 220" aria-label="各品类销售金额占比" role="img">'+ticks+ring+'</svg><div id="readout" data-total="'+(masked?'••••':fmt(total))+'"><span>总销售额</span><b>'+(masked?'••••':'¥'+fmt(total))+'</b></div></div>'+
   '<div class="keylist">'+group.map(g=>'<button data-act="category:'+g.i+'" data-cat="'+g.i+'" data-amount="'+(masked?'••••':'¥'+fmt(g.amount))+'" title="查看'+g.label+'的订单"><i style="background:'+typeColors[g.i]+'"></i>'+g.label+'<strong>'+(masked?'••':fmt(g.amount*100/total,1)+'%')+'</strong></button>').join('')+'</div></div></section>'
}
function listenGauge(){
 const root=$('.category'),out=$('#readout');
 const sync=i=>{
   const btn=root.querySelector('button[data-cat="'+i+'"]');
   out.innerHTML=btn?'<span>'+types[i]+'</span><b>'+btn.dataset.amount+'</b>':'<span>总销售额</span><b>'+(masked?'':'¥')+out.dataset.total+'</b>';
   root.querySelectorAll('path[data-cat]').forEach(p=>p.style.opacity=i===null||p.dataset.cat===i?1:.45);
 };
 for(const el of root.querySelectorAll('[data-cat]')){
  el.onpointerenter=el.onfocus=()=>sync(el.dataset.cat);el.onpointerleave=el.onblur=()=>sync(null);
  if(el.tagName==='path')el.onclick=()=>go('orders','cat'+el.dataset.cat);
 }
}
function drawTrend(){
 const el=$('#chart');if(!el||!el.clientWidth)return;
 if(masked){el.innerHTML='<div class="protected">'+svg("eye-slash")+' 数据已隐藏</div>';return}
 const w=el.clientWidth,h=el.clientHeight,small=w<465,left=small?40:55,right=w-19,base=h-29,top=10;
 const sets=[series(period),series(period,period)],key=metric;
 const max=Math.max(...sets.flat().map(d=>d[key])),mag=10**Math.floor(Math.log10(max/4));
 const step=([1,1.5,2,2.5,3,4,5,6,7,8,9,10].find(n=>n*mag>=max/4)||10)*mag;
 const X=i=>left+(right-left)*i/(period-1),Y=n=>base-(base-top)*n/(step*4);
 const points=sets.map(s=>s.map((d,i)=>[X(i),Y(d[key])]));
 const lines=points.map(curve);
 let content='<defs><linearGradient id="wash" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#46e5be" stop-opacity=".32"/><stop offset="1" stop-color="#46e5be" stop-opacity=".014"/></linearGradient></defs>';
 for(let i=0;i<=4;i++){
  const y=Y(step*i),v=step*i;
  const txt=small&&v>=10000?Number((v/10000).toFixed(2))+'万':fmt(v,v%1!==0?1:0);
  content+='<path d="M'+left+' '+y+'H'+right+'" stroke="#303238" stroke-dasharray="3 4"/><text y="'+(y+4)+'" x="0">'+txt+'</text>'
 }
 const labels=Math.min(period,small?4:w<660?6:8);
 for(let j=0;j<labels;j++){
  const i=Math.round((period-1)*j/(labels-1));
  content+='<text y="'+(h-4)+'" x="'+X(i)+'" text-anchor="middle">'+md(period-1-i)+'</text>'
 }
 el.innerHTML='<svg width="100%" height="100%" aria-hidden="true">'+content+
 '<path fill="url(#wash)" d="'+lines[0]+' V'+base+' H'+left+'Z"/><path fill="none" d="'+lines[1]+'" stroke="#a594ff" stroke-opacity=".82" stroke-width="1.9" stroke-dasharray="5.5 5"/><path d="'+lines[0]+'" stroke="#57ebca" fill="none" stroke-width="2.8" stroke-linecap="round"/>'+
 '<g id="cross"><path d="M0 '+top+'V'+base+'" stroke="#8c969a" stroke-dasharray="3 4"/><circle r="10" fill="#51eaca33"/><circle r="4.6" stroke="#d8fff6" stroke-width="2" fill="#29d8b4"/></g></svg><div class="tip"></div>';
 const cross=$('#cross'),tip=el.lastElementChild;
 let currentIndex=0;
 function focusAt(i){
  currentIndex=Math.min(period-1,Math.max(0,i));const n=currentIndex,x=X(n),y=points[0][n][1];
  cross.setAttribute('transform','translate('+x+' 0)');
  for(const c of cross.querySelectorAll('circle'))c.setAttribute('cy',y);
  tip.innerHTML=sets.map((s,j)=>'<div><i style="background:'+typeColors[j]+'"></i>'+md(s[n].age)+'<b>'+valText(key,s[n][key])+'</b></div>').join('');
  tip.style.left=Math.max(0,Math.min(w-tip.offsetWidth,x+(x+tip.offsetWidth+16>w?-tip.offsetWidth-13:13)))+'px';
  tip.style.top=Math.max(0,Math.min(base-tip.offsetHeight,y-tip.offsetHeight*.6))+'px';
  el.setAttribute("aria-valuetext",tip.innerText);el.setAttribute('aria-valuenow',n+1)
 }
 el.setAttribute('aria-valuemax',period);
 const start=Math.floor(period*.63);
 const input=e=>focusAt(Math.round((e.clientX-el.getBoundingClientRect().left-left)/(right-left)*(period-1)));
 el.onpointermove=e=>{if(e.pointerType!=='touch')input(e)};
 el.onpointerdown=input;
 el.onpointerleave=e=>{if(e.pointerType==='mouse')focusAt(start)};
 el.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();focusAt(currentIndex+(e.key==='ArrowRight'?1:-1))}};
 focusAt(start)
}

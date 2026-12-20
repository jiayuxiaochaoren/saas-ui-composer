(()=>{
  const {db,ui,route,go,render,esc,money,num,icon,head,btn,tag,options,empty,modal,closeModal,toast,canWrite,log,balance,round,sum,post,monthRows,csv,actions} = F;
  window.bindChartHint({trigger:'.hd-bin', tip:'.hd-tip', plot:'.hd-plot', marks:'i'});
  const ranges={month:['本月','2026-06-01','2026-05-01'],week:['近 7 天','2026-06-24','2026-06-17'],quarter:['本季度','2026-04-01','2026-01-01']};
  const period=()=>Object.hasOwn(ranges,route.period)?route.period:'month';
  const range=()=>ranges[period()];
  const filter=(from,to)=>db.rows.filter(r=>r.date>=from&&r.date<=to);
  const past=date=>new Date(Date.parse(date)-86400000).toISOString().slice(0,10);
  const rows=()=>filter(range()[1],db.today);
  const totals=(all)=>{const income=sum(all.filter(r=>r.type==='in')),expense=sum(all.filter(r=>r.type==='out'));return {in:income,out:expense,net:round(income-expense)}};
  const dateText=d=>d.slice(5).replace('-','/');
  const intervals=()=> {
    const list=[];
    for(let start=range()[1];start<=db.today;){
      const end=new Date(Math.min(Date.parse(db.today),Date.parse(start)+(period()==='quarter'?6:0)*86400000)).toISOString().slice(0,10);
      list.push({label:dateText(start)+(start===end?'':' – '+dateText(end)),start,end,...totals(filter(start,end))});
      start=new Date(Date.parse(end)+86400000).toISOString().slice(0,10)
    }
    return list;
  };
  const curve=(points)=>points.map(([x,y],i)=>{
    if(!i)return `M${x},${y}`;
    const [a,b]=points[i-1],h=(x-a)*.44;
    return `C${a+h},${b} ${x-h},${y} ${x},${y}`;
  }).join('');
  const colors=['var(--accent)','var(--chart-2)','var(--chart-3)','var(--chart-4)','var(--chart-5)'];
  const financeTitle=()=>head('财务总览','',`<label class="date-range">${icon('calendar-blank',17)}<select aria-label="统计期间" id="dash-period">${options(Object.entries(ranges).map(([k,v])=>[k,(v[1].slice(5).replace('-','.')+' – 06.30')+' · '+v[0]]),period())}</select></label>${canWrite()?btn('记一笔','new-row','','plus','primary'):''}`);
  document.addEventListener('change',e=>{if(e.target.id==='dash-period')go('overview',{period:e.target.value},true)});
  const lineIcon=(g,name)=>`<span class="row">${icon(g,18)}${name}</span>`;
  // Layered lines, clipped to the right edge like a cut banknote. None of the ornament encodes data.
  function etching(){
    return `<svg class="etch" viewBox="0 0 230 160" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="foil" x1="0" y1="1" x2=".85" y2="0"><stop stop-color="var(--chart-3)"/><stop offset=".48" stop-color="var(--chart-2)"/><stop offset="1" stop-color="var(--chart-4)"/></linearGradient></defs>
      <g fill="none" stroke="url(#foil)" stroke-width="1.45">${Array.from({length:47},(_,i)=>`<path d="M${-30+i*2},182 C${152+i*2},${130+i*1.7} ${64+i*2.8},${43-i*1.25} 259,${34-i*1.8}" />`).join('')}</g>
      <g fill="none" stroke="var(--chart-4)" stroke-width=".85" opacity=".57">${Array.from({length:36},(_,i)=>`<path d="M${45+i*2.6},188 C${155+i*1.3},144 ${161+i*1.2},${62+i*2.1} 250,${70+i*2.6}" />`).join('')}</g></svg>`;
  }
  function spark(key,values){
    const max=Math.max(...values,1),min=Math.min(...values);
    if(key==='net')return `<span class="hd-ticks" aria-hidden="true">${values.slice(-18).map(v=>`<i style="height:${Math.max(8,100*Math.abs(v)/Math.max(max,-min))}%;opacity:${v<0?.4:1}"></i>`).join('')}</span>`;
    const path=curve(values.map((v,i)=>[i*100/(values.length-1),29-24*(v-min)/(max-min||1)]));
    return `<svg class="hd-spark" viewBox="0 0 100 36" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="wash${key}" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="currentColor" stop-opacity=".26"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="${path}V36H0Z" fill="url(#wash${key})"/><path d="${path}" stroke="currentColor" fill="none" stroke-width="1.9" vector-effect="non-scaling-stroke"/></svg>`;
  }
  function tiles(){
    const values=totals(rows()),prev=totals(filter(range()[2],past(range()[1]))),list=intervals();
    const amount=db.accounts.reduce((s,a)=>s+balance(a.id),0);
    const cmp=period()==='month'?'上月':period()==='week'?'前 7 天':'上季';
    return `<section class="hd-metrics" aria-label="资金概况">
      <button class="panel hd-card hd-main" data-act="go" data-id="accounts">
      ${etching()}<span class="between">${lineIcon('wallet','资金余额')}${icon('arrow-up-right',17)}</span>
      <strong data-roll="balance">${money(amount)}</strong>
      <span class="hd-banks">${db.accounts.map((a,i)=>`<i style="--bank:${colors[i+1]}">${a.name[0]}</i>`).join('')}<span>${db.accounts.length} 个资金账户</span></span></button>
      ${[['in','收入','arrow-down-right'],['out','支出','arrow-up-right'],['net','净现金流','arrows-left-right']].map(([key,label,g],index)=>{
        const change=prev[key]?(values[key]-prev[key])/Math.abs(prev[key])*100:null;
        return `<button class="panel hd-card hd-${key}" data-act="drill-money" data-id="${key}" style="--series:${colors[index]}">
        <span class="between">${lineIcon(g,range()[0]+label)}${icon('arrow-up-right',16)}</span>
        <strong data-roll="${key}">${money(values[key])}</strong>
        <span class="between hd-delta"><span>${change===null?'':`<b>${icon(change>=0?'trend-up':'trend-down',15)}${num(Math.abs(change),1)}%</b>`}<small>较${cmp}</small></span>
        ${spark(key,list.map(x=>x[key]))}</span></button>`
      }).join('')}</section>`;
  }
  actions['drill-money']=b=>go('ledger',{from:range()[1],to:db.today,type:b.dataset.id==='net'?'':b.dataset.id});
  const duo=(a,b)=>`<div class="hd-grid">${a}${b}</div>`;
  const link=(txt,id)=>`<button class="plain hd-more" data-act="go" data-id="${id}">${txt}${icon('caret-right',14)}</button>`;
  function graph(items,report=false){
    const type=report?'reportPlot':'dashboardPlot';
    const bars=ui[type]==='bar';
    const raw=Math.max(1,...items.flatMap(r=>[r.in,r.out]))/4;
    const step=Math.ceil(raw/Math.pow(10,Math.floor(Math.log10(raw))))*Math.pow(10,Math.floor(Math.log10(raw)));
    const top=step*4,sz=items.length,x=i=>(i+.5)*800/sz,y=v=>214-v/top*207;
    const series=(key,c)=>{
      const d=curve(items.map((v,i)=>[x(i),y(v[key])]));
      return bars?items.map((v,i)=>`<rect x="${x(i)+(key==='out'?1:-190/sz-1)}" y="${y(v[key])}" width="${190/sz}" height="${214-y(v[key])}" fill="${c}" rx="2.5"/>`).join(''):`<defs><linearGradient x1="0%" y1="0%" x2="0%" y2="100%" id="fade-${key}"><stop stop-color="${c}" stop-opacity=".18"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs><path d="${d}V214H${x(0)}Z" fill="url(#fade-${key})"/><path d="${d}" fill="none" stroke="${c}" stroke-width="2.6" vector-effect="non-scaling-stroke" stroke-linecap="round" class="fx-${key}"/>`;
    };
    const periodLabel=report?'2026 年 1 – 6 月':period()==='quarter'?'按 7 天汇总':'按日汇总';
    const tick=v=>v===0?'0':num(v/10000,v%10000===0?0:1)+'万';
    return `<section class="hd-trend panel"><div class="panel-head"><h2>${report?'月度收支':'收支趋势'}</h2>
      <div class="tabs">${[['line','chart-line','折线图'],['bar','chart-bar','柱状图']].map(([k,g,t])=>`<button data-act="chartType" data-id="${k}" data-name="${type}" title="${t}" aria-label="${t}" aria-pressed="${bars===(k==='bar')}">${icon(g,17)}</button>`).join('')}</div></div>
      <div class="hd-legend"><span><i></i>收入</span><span><i></i>支出</span><small>${periodLabel}</small></div>
      <div class="hd-plot">
        ${Array.from({length:5},(_,i)=>`<div class="hd-rule" style="top:${(7+207*i/4)/2.14}%"><span>${tick((4-i)*step)}</span></div>`).join('')}
        <svg viewBox="0 0 800 214" preserveAspectRatio="none" class="hd-traces" aria-hidden="true">${series('in',colors[0])}${series('out',colors[1])}</svg>
        ${items.map((r,i)=>`<button class="hd-bin" data-act="drill-range" data-from="${r.start}" data-to="${r.end}" style="--x:${100*(i+.5)/sz}%;width:${100/sz}%;--y:${y(r.in)/2.14}%;--z:${y(r.out)/2.14}%" aria-label="${r.label} 收入 ${money(r.in)}，支出 ${money(r.out)}，查看流水">
          <i></i><i></i>
          ${i===sz-1||i%Math.ceil(sz/7)===0?`<span class="hd-tick">${r.label.split(' ')[0]}</span>`:''}
          <span class="hd-tip"><b>${r.label}</b><span>收入　${money(r.in)}</span><span>支出　${money(r.out)}</span><small>查看流水 ↗</small></span>
        </button>`).join('')}
      </div></section>`;
  }
  actions.chartType=b=>{ui[b.dataset.name]=b.dataset.id;render()};
  actions['drill-range']=b=>go('ledger',{from:b.dataset.from,to:b.dataset.to});
  function structure(){
    const records=rows().filter(r=>r.type==='out'),amount=sum(records);
    const data=db.cats.map((name,i)=>({name,index:i,color:colors[i],value:sum(records.filter(r=>r.cat===name))})).filter(d=>d.value).sort((a,b)=>b.value-a.value);
    let acc=0;
    return `<section class="hd-break panel"><div class="panel-head"><h2>支出结构</h2>${link('预算管理','budget')}</div>
      <div class="hd-distribution"><div class="hd-wheel">
        <svg viewBox="0 0 200 200" aria-label="支出占比">
        <defs>
          <pattern id="hd-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <rect width="5" height="5" fill="var(--chart-4)"/><path d="M2 0V5" stroke="var(--chart-2)" stroke-width="1.45"/>
          </pattern>
          <pattern id="hd-dots" width="5" height="5" patternUnits="userSpaceOnUse">
            <rect width="5" height="5" fill="var(--chart-5)"/><path d="M2.5 2.5h.01" stroke="var(--chart-2)" stroke-width="2.2" stroke-linecap="round"/>
          </pattern>
        </defs>${data.map(d=>{
          const start=acc;const p=d.value/amount*100;acc+=p;
          return `<circle r="83" cx="100" cy="100" fill="none" stroke-width="27" stroke="${d.color}" pathLength="100" stroke-dasharray="${Math.max(0,p-.55)} 100" stroke-dashoffset="${-start}" transform="rotate(-90 100 100)" data-act="drill-cat" data-id="${d.name}" data-series="${d.index}"/>`
        }).join('')}</svg>
        <div><small>支出合计</small><b>${num(amount/10000,2)}<small>万</small></b></div>
      </div>
      <div class="hd-categories">${data.map(d=>`<button class="plain" data-act="drill-cat" data-id="${d.name}" data-series="${d.index}" style="--dot:${d.color}"><i></i>${d.name}<strong>${num(d.value/amount*100,1)}%</strong><small>${money(d.value)}</small></button>`).join('')}</div></div>
      <div class="hd-bottom">最大支出为${data[0].name}<b>${money(data[0].value)}</b></div>
    </section>`
  }
  actions['drill-cat']=b=>go('ledger',{cat:b.dataset.id,from:range()[1],to:db.today,type:'out'});
  F.tasks=()=>{
    const bills=db.bills.filter(b=>b.amount>b.paid&&b.due<db.today);
    const apps=db.approvals.filter(a=>a.status==='待审批');
    const count=db.rows.filter(r=>!r.matched).length;
    const tasks=[
      ['stamp','费用待审批',apps.length,'approvals',apps[0]?.title,'chart-2'],
      ['hand-coins','逾期应收',bills.filter(b=>b.type==='in').length,'in','跟进已到期的应收单据','accent'],
      ['arrows-left-right','银行待对账',count,'reconcile','核对银行回单与收支流水','chart-3'],
      ['receipt','逾期应付',bills.filter(b=>b.type==='out').length,'out','核对到期应付与付款账户','chart-5']
    ];
    return `<div class="hd-tasks">${tasks.filter(t=>t[2]>0).map(([g,title,n,id,sub,color])=>`<button class="plain" data-act="task" data-id="${id}"><i class="hd-icon" style="--tone:var(--${color})">${icon(g,19)}</i><span>${title}<small>${esc(sub)}</small></span><b>${n}</b>${icon('caret-right',15)}</button>`).join('')||empty('当前待办已处理完毕')}</div>`
  };
  actions.task=b=>['in','out'].includes(b.dataset.id)?go('bills',{type:b.dataset.id,status:'late'}):go(b.dataset.id);
  function recent(){
    return `<section class="panel hd-recent"><div class="panel-head"><h2>最近流水</h2>${link('全部流水','ledger')}</div>
      <div class="table-wrap"><table><thead><tr><th>往来单位</th><th>分类</th><th>日期</th><th class="right">金额（元）</th><th>对账状态</th><th></th></tr></thead>
      <tbody>${rows().slice(0,5).map(r=>`<tr><td><button class="plain" data-act="row-detail" data-id="${esc(r.id)}"><i class="hd-icon" style="--tone:${colors[(r.name.codePointAt(0)||0)%5]}">${esc(r.name[0])}</i>${esc(r.name)}</button></td>
      <td class="muted">${r.cat}</td><td class="muted">${dateText(r.date)}</td><td class="right amount ${r.type}"><strong>${r.type==='in'?'+':'−'}${num(r.amount,2)}</strong></td><td>${r.matched?tag('已对账','ok'):tag('待对账','warn')}</td><td><button class="plain square" data-act="row-detail" data-id="${esc(r.id)}" aria-label="查看 ${r.id}">${icon('caret-right',14)}</button></td></tr>`).join('')}</tbody></table></div></section>`;
  }
  F.pages.overview=()=>financeTitle()+tiles()+duo(graph(intervals()),structure())+duo(recent(),`<section class="panel hd-queue"><div class="panel-head"><h2>待办事项</h2><span class="muted sm">截至 6 月 30 日</span></div>${F.tasks()}</section>`);

  function months(){
    return Array.from({length:6},(_,i)=>{
      const start='2026-0'+(i+1)+'-01',end=past('2026-0'+(i+2)+'-01');
      return {label:(i+1)+'月',start,end,...totals(filter(start,end))}
    });
  }
  function analysis(){
    const key=['account','cat','name'].includes(route.by)?route.by:'account';
    const mm=months()[Number(route.m)-1];
    const data=mm?filter(mm.start,mm.end):db.rows;
    const groups=[...new Set(data.map(r=>r[key]))].map(id=>{
      const entries=data.filter(r=>r[key]===id);
      const name=key==='account'?db.accounts.find(a=>a.id===id).name:id;
      return {id,name,n:entries.length,...totals(entries)}
    }).sort((a,b)=>b.in+b.out-a.in-a.out);
    return {key,mm,data,groups}
  }
  actions['report-group']=b=>go('reports',{m:route.m,by:b.dataset.id},true);
  actions['report-drill']=b=>{
    const {key,mm}=analysis();
    go('ledger',{[key==='name'?'party':key]:b.dataset.id,from:mm?.start,to:mm?.end});
  };
  actions['report-export']=()=>{
    const {groups,mm}=analysis();
    csv('收支分析-'+(mm?.label||'2026上半年'),[['分组','笔数','收入','支出','净现金流'],...groups.map(r=>[r.name,r.n,r.in,r.out,r.net])]);
  };
  document.addEventListener('change',e=>{if(e.target.id==='report-month')go('reports',{by:route.by,m:e.target.value},true)});
  F.pages.reports=()=>{
    const {key,data,mm,groups}=analysis(),total=totals(data),max=groups[0].in+groups[0].out;
    const page=F.paginate(groups,'收支构成');
    const held=db.assets.filter(a=>!a.retired),net=sum(held,'net'),cost=sum(held,'cost');
    const pending=type=>sum(db.bills.filter(b=>type===b.type).map(b=>({amount:b.amount-b.paid})));
    return head('经营分析','2026 年上半年 · 收付实现口径，金额单位为元',btn('导出分组','report-export','','download-simple'))
    +duo(graph(months(),true),`<section class="panel hd-now"><div class="panel-head"><h2>期末资产与往来</h2><span class="muted sm">6 月 30 日</span></div>
    <button class="plain hd-worth" data-act="go" data-id="depreciation"><span class="muted">固定资产净值 ${icon('arrow-up-right',16)}</span><b>${money(net)}</b><span class="bar"><i style="width:${cost?100*net/cost:0}%"></i></span><span class="between sm muted">留存原值 ${money(cost)}<span>净值率 ${cost?num(100*net/cost,1)+'%':'—'}</span></span></button>
    <div class="hd-pending">${['in','out'].map(t=>`<button class="plain" data-act="report-open" data-id="${t}"><span class="muted">未结${t==='in'?'应收':'应付'} ${icon('arrow-up-right',15)}</span><b>${money(pending(t))}</b></button>`).join('')}</div></section>`)
    +`<section class="panel hd-detail"><div class="panel-head"><h2>收支构成</h2><div class="row wrap"><div class="tabs">${[['account','资金账户'],['cat','收支分类'],['name','往来单位']].map(([k,n])=>`<button data-act="report-group" data-id="${k}" aria-pressed="${key===k}">${n}</button>`).join('')}</div>
      <select id="report-month" aria-label="明细月份">${options([['','上半年'],...months().map((m,i)=>[i+1,m.label])],route.m)}</select></div></div>
      <div class="hd-totals">${['收入','支出','净现金流'].map((n,i)=>`<div><span class="muted">${n}</span><b>${money([total.in,total.out,total.net][i])}</b></div>`).join('')}</div>
      <div class="table-wrap"><table><thead><tr><th>分组</th><th>收入 / 支出</th><th class="right">流水笔数</th><th class="right">收入</th><th class="right">支出</th><th class="right">净现金流</th><th></th></tr></thead><tbody>
      ${page.items.map(g=>`<tr><td><strong>${esc(g.name)}</strong></td><td><div class="hd-stack"><i style="width:${100*g.in/max}%"></i><i style="width:${100*g.out/max}%"></i></div></td><td class="right">${g.n}</td><td class="right">${money(g.in)}</td><td class="right">${money(g.out)}</td><td class="right">${money(g.net)}</td><td class="right">${btn('查流水','report-drill',g.id,'arrow-up-right','link')}</td></tr>`).join('')}</tbody></table></div>${page.html}</section>`
  };
  actions['report-open']=b=>go('bills',{type:b.dataset.id,status:'open'});
  F.afterRender=()=>{
    if(document.documentElement.hasAttribute('data-lab-still')) return;
    const plot=document.querySelector('.hd-plot');
    if(plot)orbitChartIntro('heng-'+route.page,plot,'trace','.hd-traces');
    const wheel=document.querySelector('.hd-wheel');
    if(wheel)orbitChartIntro('heng-categories',wheel,'ring','svg');
    document.querySelectorAll('[data-roll]').forEach(el=>orbitChartIntro.number('heng-'+el.dataset.roll,el));
  };
})();

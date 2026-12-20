(()=>{
  const {db,ui,route,actions,pages,go,scope,esc,head,btn,tag,empty,icon,logo,avatar,money,num,company,short,paid,remaining,sum,modal,closeModal,render,canWrite,log,toast,csv}=C;
  const month=db.today.slice(0,7);
  const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const aMonth=n=>"2026-"+String(n).padStart(2,"0");
  const contractOf=p=>db.contracts.find(c=>c.id===p.contract);
  const open=()=>scope(db.deals).filter(d=>d.stage<4);
  const receipts=()=>db.payments.filter(p=>!ui.owner||contractOf(p)?.owner===ui.owner);
  const total=(rows,key,m=month)=>sum(rows.filter(r=>r[key].startsWith(m)));
  const signed=()=>total(scope(db.contracts),"signed");
  const target=()=>ui.owner?db.goals[db.owners.indexOf(ui.owner)]:db.goals.reduce((n,x)=>n+x,0);
  const wan=n=>num(n/10000,Number.isInteger(n/10000)?0:1);
  const dName=d=>esc(company(d.customer)?.name);
  const action=(label,act,id="",ic="caret-right")=>`<button class="link crm-more" data-act="${act}" data-id="${esc(id)}">${label}${icon(ic,14)}</button>`;
  const goButton=(label,page)=>action(label,"go",page);
  const cardHead=(title,right="")=>`<header class="panel-head"><h2>${title}</h2>${right}</header>`;
  const statHead=(glyph,title)=>`<span class="cs-label">${icon(glyph,18)}${title}${icon("arrow-up-right",16)}</span>`;
  function ribbon(){
    return `<svg class="cs-ribbon" viewBox="0 0 400 170" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <defs><linearGradient id="strand" x1="0" y1=".6" x2="1" y2=".4"><stop stop-color="var(--chart-3)" stop-opacity="0"/><stop offset=".5" stop-color="var(--chart-3)"/><stop offset=".78" stop-color="var(--on-feature)"/><stop offset="1" stop-color="var(--chart-2)"/></linearGradient></defs>
      <g stroke="url(#strand)" fill="none" stroke-width=".8">${list(38,i=>`<path d="M150 ${180+i*2} C ${225+i*2} ${100-i*4} ${270+i*1.7} ${196+i*2} ${356+i*2.2} -26"/>`).join("")}</g></svg>`;
  }
  function miniBar(){
    const data=list(6,i=>total(receipts(),"date",aMonth(i+1)));
    return `<span class="cs-mini-bars" aria-hidden="true">${data.map(n=>`<i style="height:${Math.max(3,n*100/Math.max(...data,1))}%"></i>`).join("")}</span>`;
  }
  function miniLine(){
    const n=list(6,i=>db.today.slice(0,8)+String(i*3+3).padStart(2,"0"));
    const vals=n.map(day=>scope(db.customers).filter(c=>c.created>=month&&c.created<=day).length);
    const path=curve(vals.map(v=>33-v*29/Math.max(1,...vals)),16);
    return `<svg aria-hidden="true" class="cs-mini-curve" viewBox="-2 -2 85 40"><defs><linearGradient id="cs-l" x1="0" y1="0" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".2"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="${path} V36H0Z" fill="url(#cs-l)"/><path d="${path}" stroke="currentColor" stroke-width="2.4" fill="none"/></svg>`;
  }
  function stats(){
    const sales=signed(),goal=target(),pct=sales/goal*100,all=open(),cash=total(receipts(),"date");
    const customers=scope(db.customers),fresh=customers.filter(r=>r.created.startsWith(month));
    const balances=scope(db.contracts).filter(c=>remaining(c)>0);
    return `<div class="cs-stats">
      <button class="panel cs-kpi cs-main" data-act="go" data-id="team">${ribbon()}${statHead("target","本月签约额")}
        <strong data-roll="signed">${money(sales)}</strong>
        <span class="cs-foot">目标 ${money(goal)}<b>${num(pct,1)}%</b></span>
        <span class="cs-track"><i style="width:${Math.min(100,pct)}%"></i></span>
      </button>
      <button class="panel cs-kpi" data-act="go" data-id="pipeline">${statHead("kanban","在谈商机")}
        <strong data-roll="deal">${money(sum(all))}</strong>
        <span class="cs-foot"><span>共 <b>${all.length}</b> 笔商机</span><span class="cs-dots" aria-hidden="true">${list(24,i=>`<i class="${i<Math.round(all.filter(d=>d.stage>1).length*24/Math.max(all.length,1))?"on":""}"></i>`).join("")}</span></span>
        <span class="cs-small">已报价或谈判 ${all.filter(d=>d.stage>1).length} 笔</span>
      </button>
      <button class="panel cs-kpi" data-act="go" data-id="payments">${statHead("wallet","本月回款")}
        <strong data-roll="cash">${money(cash)}</strong>
        <span class="cs-foot"><span>待收 <b>${wan(balances.reduce((n,c)=>n+remaining(c),0))} 万</b></span>${miniBar()}</span>
        <span class="cs-small">其中逾期 ${balances.filter(c=>c.due<db.today).length} 笔</span>
      </button>
      <button class="panel cs-kpi" data-act="go" data-id="customers">${statHead("user-plus","本月新增客户")}
        <strong data-roll="client">${fresh.length}<small> 家</small></strong>
        <span class="cs-foot"><span>客户总数 <b>${customers.length}</b></span>${miniLine()}</span>
        <span class="cs-small">其中 A 级 ${customers.filter(c=>c.level==="A").length} 家</span>
      </button></div>`;
  }
  // Horizontal tangents avoid overshooting actual values between snapshots.
  function curve(y,dx){
    return y.reduce((s,v,i)=>i?s+` C${(i-.58)*dx},${y[i-1]} ${(i-.42)*dx},${v} ${i*dx},${v}`:`M0,${v}`,"");
  }
  function trendSeries(byWeek){
    return list(byWeek?8:6,i=>{
      const start=byWeek?C.date((i-7)*7-6):aMonth(i+1)+"-01";
      const end=byWeek?C.date((i-7)*7):i===5?db.today:new Date(Date.parse(aMonth(i+2)+"-01")-86400000).toISOString().slice(0,10);
      const range=d=>d>=start&&d<=end;
      return {label:byWeek?short(end):i+1+" 月",start,end,sales:sum(scope(db.contracts).filter(c=>range(c.signed))),cash:sum(receipts().filter(p=>range(p.date)))};
    });
  }
  let series=[],active=-1,weekly=false;
  function readout(i){
    const p=series[i];
    return `<span class="cs-pair"><i></i>签约额 <b>${money(p.sales)}</b></span><span class="cs-pair"><i></i>回款额 <b>${money(p.cash)}</b></span><span class="cs-range">${short(p.start)} – ${short(p.end)}</span>`;
  }
  function trend(){
    const data=series=trendSeries(weekly),n=data.length,dx=600/(n-1);
    active=n-1;
    const top=Math.max(1,...data.flatMap(d=>[d.sales,d.cash]));
    const unit=10**Math.floor(Math.log10(top/4)), step=Math.ceil(top/4/unit)*unit;
    const y=v=>200-(v/step)*50;
    const lines=["sales","cash"].map(k=>curve(data.map(d=>y(d[k])),dx));
    return `<section class="panel cs-trend">
      ${cardHead("签约与回款",`<div class="tabs" aria-label="统计周期">${["近 6 个月","近 8 周"].map((t,i)=>`<button data-act="cs-period" data-id="${i}" aria-pressed="${i===Number(weekly)}">${t}</button>`).join("")}</div>`)}
      <div class="cs-read" aria-live="polite">${readout(active)}</div>
      <div class="cs-plot" role="group" aria-label="各期金额，选择日期查看明细">
        ${list(5,i=>`<div class="cs-axis" style="top:${25*i}%"><span>${i===4?0:step>=10000?wan(step*(4-i))+"万":num(step*(4-i))}</span></div>`).join("")}
        <svg class="cs-lines" viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id="cs-area" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--primary)" stop-opacity=".16"/><stop offset="1" stop-color="var(--primary)" stop-opacity="0"/></linearGradient></defs>
          <path fill="url(#cs-area)" d="${lines[0]}V200H0Z"/>
          <path d="${lines[0]}" stroke="var(--primary)" fill="none" stroke-width="2.8" vector-effect="non-scaling-stroke"/>
          <path d="${lines[1]}" stroke="var(--chart-2)" fill="none" stroke-width="2.6" stroke-dasharray="6 5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
        </svg>
        ${data.map((r,i)=>`<button data-act="cs-datum" data-id="${i}" class="cs-point" style="left:${100*i/(n-1)}%;--x:${y(r.sales)/2}%;--y:${y(r.cash)/2}%" aria-pressed="${i===active}" aria-label="${r.label}，签约 ${money(r.sales)}，回款 ${money(r.cash)}"><i></i><i></i><span>${r.label}</span></button>`).join("")}
      </div>
    </section>`;
  }
  function highlight(i){
    if(!series[i])return;
    const box=document.querySelector(".cs-read");
    if(!box)return;
    box.innerHTML=readout(i);
    document.querySelectorAll(".cs-point").forEach((p,n)=>p.classList.toggle("is-current",n===i));
  }
  for(const type of ["pointerover","focusin","pointerout","focusout"])document.addEventListener(type,e=>{
    const p=e.target.closest?.(".cs-point");
    if(!p||p.contains(e.relatedTarget))return;
    const inside=type==="pointerover"||type==="focusin";
    const other=document.querySelector(type==="pointerout"?".cs-point:focus-visible":".cs-point:hover");
    highlight(inside?+p.dataset.id:other?+other.dataset.id:active);
  });
  actions["cs-datum"]=b=>{
    active=+b.dataset.id;
    document.querySelectorAll(".cs-point").forEach(p=>p.setAttribute("aria-pressed",p===b));
    highlight(active);
  };
  actions["cs-period"]=b=>{
    weekly=b.dataset.id==="1";
    b.closest(".cs-trend").outerHTML=trend();
    document.querySelector('.cs-trend button[aria-pressed=true]').focus({preventScroll:true});
    highlight(active);
  };
  C.after.push(()=>{
    const p=document.querySelector(".cs-plot");
    if(p){highlight(active);orbitChartIntro("crm-"+route.page,p,"trace",".cs-lines")}
    document.querySelectorAll("[data-roll]").forEach(el=>orbitChartIntro.number("crm-"+el.dataset.roll,el));
  });
  function upcoming(){
    const items=scope(db.tasks).filter(t=>!t.done&&t.date===db.today).sort((a,b)=>a.time.localeCompare(b.time));
    return `<section class="panel cs-agenda">
      ${cardHead(`今日跟进 <span class="tag">${items.length}</span>`,goButton("全部日程","tasks"))}
      <div class="cs-today">${items.slice(0,5).map(t=>`<button class="plain cs-to" data-act="cs-task" data-id="${t.id}">
        <time>${t.time}</time>${logo(t.customer,35)}<span><b>${dName(t)}</b><small>${esc(t.title)}</small></span>${icon("caret-right",15)}
      </button>`).join("")||empty("今日跟进已完成",goButton("查看后续安排","tasks"))}</div>
    </section>`;
  }
  function keyDeals(){
    const rows=open().sort((a,b)=>b.amount-a.amount).slice(0,5);
    return `<section class="panel cs-top">${cardHead("重点商机",goButton("销售管道","pipeline"))}
      ${rows.length?`<div class="table-wrap"><table><thead><tr><th>客户与商机</th><th>预计签约</th><th>阶段</th><th>负责人</th><th class="right">金额</th></tr></thead><tbody>
      ${rows.map(d=>`<tr><td><button class="plain cs-company" data-act="cs-deal" data-id="${d.id}">${logo(d.customer,34)}<span><b>${dName(d)}</b><small>${esc(d.title)}</small></span></button></td>
      <td>${short(d.due)}</td><td>${tag(db.stages[d.stage],["","brand","warn","ok"][d.stage])}</td><td><span class="row">${avatar(d.owner,23)}${esc(d.owner)}</span></td><td class="right"><b>${money(d.amount)}</b></td></tr>`).join("")}
      </tbody></table></div>`:empty("暂无在谈商机")}</section>`;
  }
  function stages(){
    const all=open(),rows=db.stages.slice(0,4).map((title,i)=>({title,rows:all.filter(d=>d.stage===i)}));
    return `<section class="panel cs-stages">${cardHead("商机阶段分布",tag(all.length+" 笔在谈"))}
      <div class="cs-stage-body"><div class="cs-share" aria-hidden="true">
      ${rows.map(({rows},i)=>rows.length?`<i style="--tone:var(--s${i});flex:${rows.length}">${rows.length}</i>`:"").join("")}</div>
      ${rows.map(({title,rows},i)=>`<button class="plain" style="--tone:var(--s${i})" data-act="cs-stage" data-id="${i}"><i></i>${title}<small>${rows.length} 笔</small><b>${money(sum(rows))}</b>${icon("caret-right",14)}</button>`).join("")}
      <div class="between cs-sum">预计签约总额 <strong>${money(sum(all))}</strong></div></div></section>`;
  }
  function collections(){
    const rows=scope(db.contracts).filter(c=>remaining(c)>0&&c.due<=C.date(7))
      .sort((a,b)=>a.due.localeCompare(b.due)).slice(0,5);
    return `<section class="panel cs-bills">${cardHead("回款提醒",goButton("全部回款","payments"))}
      <div>${rows.map(c=>{
        const days=Math.round((Date.parse(c.due)-Date.parse(db.today))/86400000);
        const due=days<0?tag("逾期 "+(-days)+" 天","bad"):tag(days?short(c.due)+" 到期":"今天到期","warn");
        return `<button class="plain" data-act="cp-contract" data-id="${c.id}">${logo(c.customer,34)}
          <span><b>${dName(c)}</b><small>${esc(c.id)}</small></span>${due}<b>${money(remaining(c))}</b>${icon("caret-right",15)}</button>`;
      }).join("")||empty("暂无逾期或七天内到期的合同")}</div></section>`;
  }
  actions["cs-task"]=b=>C.taskDetail(b.dataset.id);
  actions["cs-stage"]=b=>go("pipeline",{stage:b.dataset.id});
  actions["cs-deal"]=b=>C.deal(b.dataset.id);
  actions["cs-new"]=()=>C.editDeal();
  actions["cs-lead"]=()=>C.editLead();
  pages.overview=()=>head("销售工作台","2026 年 6 月 18 日　星期四",ui.read?"":btn("录入线索","cs-lead","","user-plus")+btn("新建商机","cs-new","","plus","primary"))+
    stats()+`<div class="cs-grid">${trend()}${upcoming()}${keyDeals()}${stages()}${collections()}</div>`;

  C.salesTrend=trend;
})();

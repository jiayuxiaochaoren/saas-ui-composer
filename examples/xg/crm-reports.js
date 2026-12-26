// The report follows the selected owner. Monthly goal allocation always spans the whole team.
(() => {
  const {db,ui,pages,actions,go,scope,company,head,btn,tag,esc,empty,icon,avatar,logo,short,
    sum,num,money,round,paid,modal,closeModal,log,toast,canWrite,render,csv}=C;
  const $=s=>document.querySelector(s);
  const month=db.today.slice(0,7);
  const monthRows=(rows,key)=>rows.filter(r=>r[key]?.startsWith(month));
  const pct=(n,total)=>total?num(n*100/total,1)+"%":"—";
  const signed=()=>monthRows(scope(db.contracts),"signed");
  const won=()=>monthRows(scope(db.deals),"closed").filter(d=>d.stage===4);
  const closed=()=>monthRows(scope(db.deals),"closed").filter(d=>d.stage>=4);
  const cash=()=>{
    const contracts=new Set(scope(db.contracts).map(c=>c.id));
    return monthRows(db.payments,"date").filter(p=>contracts.has(p.contract));
  };
  const name=r=>company(r.customer)?.name||"未关联客户";
  const dimensions={source:"来源",industry:"行业",city:"城市"};
  let group="source";
  const grouped=(rows,key,value=sum)=>{
    const map=new Map();
    for(const r of rows){
      const value=key(r)||"未归类";
      if(!map.has(value))map.set(value,[]);
      map.get(value).push(r);
    }
    return Array.from(map,([label,list])=>({label,list,amount:value(list)})).sort((a,b)=>b.amount-a.amount);
  };
  const breakdown=rows=>grouped(rows,c=>company(c.customer)?.[group]);
  const colors=["accent","chart-2","chart-3","chart-5","chart-4"];
  // Native business controls share the existing CRM delegation and focus restoration.
  // Keep the original keys (including the whole set of contract IDs for a group).
  function contractButtons(html,style){
    return html.replace(/data-shop="(?:channel|product)" data-value=/g,
      `class="plain ${style}" data-act="cr-part" data-id=`);
  }
  const contractKeys=list=>list.map(c=>c.id).join(",");
  function mixView(parts){
    const switcher=Kit.segment("report-dimension","签约维度","cr-group",group,Object.entries(dimensions));
    const items=parts.map(r=>({id:contractKeys(r.list),label:r.label,value:r.amount,color:`var(--${r.color})`}));
    const html=Kit.render("ui-donut",{
      region:"report-mix",title:"本月签约构成",items,format:money,
      countLabel:`${signed().length} 份合同`,emptyLabel:"本月暂无签约",
    });
    return contractButtons(html,"cr-part")
      .replace('class="panel split"','class="panel split cr-break"')
      .replace("</h2>",`</h2>${switcher}`);
  }
  function revenue(){
    // Preserve the series colour and the meaning of “其他” when selecting an owner.
    const legend=breakdown(monthRows(db.contracts,"signed")).slice(0,4);
    const rows=breakdown(signed()),total=sum(signed());
    const parts=[],additional=[];
    for(const row of rows) {
      const pos=legend.findIndex(item=>item.label===row.label);
      if(pos<0)additional.push(...row.list);
      else parts.push({...row,color:colors[pos]});
    }
    if(additional.length)parts.push({label:"其他",amount:sum(additional),list:additional,color:colors[4]});
    if(ui.library)return mixView(parts);
    let offset=0;
    const marks=parts.map(({amount,color})=>{
      const start=offset;
      offset+=amount*100/total;
      return `var(--${color}) ${start}% ${offset}%`;
    }).join(",");
    return `<section class="panel cr-break">
      <div class="panel-head"><h2>本月签约构成</h2><div class="tabs" aria-label="签约维度">${Object.entries(dimensions).map(([k,label])=>
      `<button data-act="cr-group" data-id="${k}" aria-pressed="${group===k}">${label}</button>`).join("")}</div></div>
      ${rows.length?`<div class="cr-mix">
        <div class="cr-ring" aria-hidden="true" style="background:conic-gradient(${marks})"><div><b>${signed().length}</b>份合同</div></div>
        <div>${parts.map(r=>`<button class="cr-part plain" data-act="cr-part" data-id="${esc(r.list.map(c=>c.id).join(","))}">
          <i style="background:var(--${r.color})"></i><span>${esc(r.label)}</span><b>${money(r.amount)}</b><small>${pct(r.amount,total)}</small>
        </button>`).join("")}</div></div>`:empty("本月暂无签约")}</section>`;
  }
  function indicators(){
    const deals=closed(), wins=won(), contracts=signed(), receipts=cash();
    const customers=new Set(contracts.map(c=>c.customer));
    const report=[
      ["signed","合同签约额","signature",money(sum(contracts)),`${contracts.length} 份合同 · ${customers.size} 家客户`],
      ["cash","实际回款","wallet",money(sum(receipts)),`按到账日 · ${receipts.length} 笔`],
      ["closed","结单赢单率","seal-check",pct(wins.length,deals.length),`${wins.length} 单赢 / ${deals.length} 单结案`],
      ["avg","平均合同额","file-text",contracts.length?money(round(sum(contracts)/contracts.length)):"—","签约金额 / 合同数"]
    ];
    return `<div class="panel cr-indicators">${report.map(([id,title,g,value,hint])=>`<button class="plain" data-act="cr-detail" data-id="${id}">
      <span>${icon(g,17)}${title}${icon("arrow-up-right",15)}</span><strong>${value}</strong><small>${hint}</small></button>`).join("")}</div>`;
  }
  const channels=()=>grouped(scope(db.leads),l=>l.source,list=>list.length).map(r=>({
    ...r, count:r.list.filter(l=>l.status==="已转化").length
  })).sort((a,b)=>b.count/b.list.length-a.count/a.list.length);
  function conversion(){
    const rows=channels();
    return `<section class="panel">
      <div class="panel-head"><h2>线索转化</h2><span class="sm muted">累计 · 已转客户 / 录入线索</span></div>
      <div class="cr-list">${rows.map(({label,list,count},i)=>`<button class="plain cr-conversion" data-act="cr-leads" data-id="${i}">
        <span>${esc(label)}</span><div class="bar"><i style="width:${count*100/list.length}%"></i></div>
        <small>${count} / ${list.length}</small><b>${pct(count,list.length)}</b>${icon("caret-right",14)}</button>`).join("")||empty("暂无录入线索")}</div>
    </section>`;
  }
  function customers(){
    const rows=grouped(signed(),r=>r.customer).slice(0,5);
    if(ui.library){
      const logos=new Map(rows.map(r=>[contractKeys(r.list),logo(r.label,30)]));
      const items=rows.map(r=>({id:contractKeys(r.list),label:name(r.list[0]),amount:r.amount,qty:r.list.length}));
      const html=Kit.render("ui-ranking",{
        region:"report-customers",title:"本月签约客户",emptyLabel:"本月暂无签约客户",
        items,total:sum(signed()),format:money,picture:key=>logos.get(key),showSort:false,
        labels:{guide:"",open:"查看该客户本月合同",share:"签约占比",qtyUnit:"份"},
      });
      return contractButtons(html,"cr-client")
        .replace("</h2>",`</h2>${btn("全部合同","cr-detail","signed","arrow-up-right","link small")}`);
    }
    return `<section class="panel"><div class="panel-head"><h2>本月签约客户</h2>${btn("全部合同","cr-detail","signed","arrow-up-right","link small")}</div>
      <div class="cr-list">${rows.map(({label,list,amount},i)=>`<button class="plain cr-client" data-act="cr-part" data-id="${esc(list.map(r=>r.id).join(","))}">
      <small>${i+1}</small>${logo(label,28)}<b>${esc(name(list[0]))}</b><small>${list.length} 份</small><b>${money(amount)}</b>${icon("caret-right",14)}</button>`).join("")||empty("本月暂无签约客户")}</div></section>`;
  }
  pages.reports=()=>{
    const title=head("销售分析","2026 年 6 月 1 日至 18 日 · 人民币",btn("导出本月签约","cr-export","","download-simple"));
    if(ui.library)return title+`<div class="cr-report">
      <div class="cr-top panel">${indicators()}${C.salesTrend()}</div>
      <div class="cr-bottom">${revenue()}${customers()}${conversion()}</div>
    </div>`;
    return title+indicators()+`<div class="cr-top">${C.salesTrend()}${revenue()}</div><div class="cr-bottom">${conversion()}${customers()}</div>`;
  };
  actions["cr-group"]=b=>{
    group=b.dataset.id;
    b.closest(".cr-break").outerHTML=revenue();
    $('.cr-break [aria-pressed=true]').focus({preventScroll:true});
  };
  const contractLine=c=>`<button class="plain cr-detail-row" data-act="cp-contract" data-id="${esc(c.id)}">${logo(c.customer,34)}
    <span><b>${esc(name(c))}</b><small>${esc(c.title+" · "+c.signed)}</small></span><b>${money(c.amount)}</b>${icon("caret-right",14)}</button>`;
  const lines=rows=>`<div class="cr-details">${rows.join("")||empty("该范围暂无数据")}</div>`;
  const contractsModal=rows=>modal(`本月签约 · ${rows.length} 份 · ${money(sum(rows))}`,lines(rows.map(contractLine)),"",true);
  actions["cr-part"]=b=>{
    const ids=new Set(b.dataset.id.split(","));
    contractsModal(signed().filter(c=>ids.has(c.id)));
  };
  const dealLine=d=>`<button class="plain cr-detail-row" data-act="cp-deal" data-id="${esc(d.id)}">
    ${logo(d.customer,32)}<span><b>${esc(name(d))}</b><small>${esc(d.title+" · "+db.stages[d.stage])}</small></span><b>${money(d.amount)}</b>${icon("caret-right",14)}</button>`;
  actions["cr-detail"]=b=>{
    const k=b.dataset.id;
    if(k==="closed")return modal("本月结单商机",lines(closed().map(dealLine)),"",true);
    if(k==="cash")return modal("本月实收回款",lines(cash().map(p=>{
      const c=db.contracts.find(r=>r.id===p.contract);
      return `<button class="plain cr-detail-row" data-act="cp-contract" data-id="${esc(c.id)}">
        ${logo(c.customer,32)}<span><b>${esc(name(c))}</b><small>${esc(p.date+" · "+p.id)}</small></span><b>${money(p.amount)}</b>${icon("caret-right",14)}</button>`;
    })),"",true);
    contractsModal(signed());
  };
  actions["cr-export"]=()=>csv("六月签约明细",[["合同编号","签约日期","合同名称","客户","行业","来源","负责人","签约金额","累计回款"],
    ...signed().map(c=>[c.id,c.signed,c.title,name(c),company(c.customer)?.industry,company(c.customer)?.source,c.owner,c.amount,paid(c.id)])]);
  actions["cr-leads"]=b=>{
    const r=channels()[+b.dataset.id];
    modal(r.label+" · 线索转化",lines(r.list.map(l=>`<button class="plain cr-detail-row" data-act="cr-lead" data-id="${esc(l.id)}">
      <span><b>${esc(l.name)}</b><small>${esc(l.owner+" · "+l.created)}</small></span>${tag(l.status,l.status==="已转化"?"ok":"neutral")}${icon("caret-right",14)}</button>`)));
  };
  actions["cr-lead"]=b=>{
    const l=db.leads.find(r=>r.id===b.dataset.id);
    if(l.customer)go("customers",{id:l.customer});
    else go("leads",{id:l.id});
  };

  // Goal attainment compares June contracts to each owner's own quota.
  const monthLength=new Date(Date.UTC(+db.today.slice(0,4),+db.today.slice(5,7),0)).getUTCDate();
  const elapsed=Number(db.today.slice(-2))/monthLength;
  const members=()=>db.owners.map((owner,i)=>{
    const rows=monthRows(db.contracts,"signed").filter(c=>c.owner===owner);
    const deals=db.deals.filter(d=>d.owner===owner&&d.stage<4&&d.due.startsWith(month));
    const amount=sum(rows), goal=db.goals[i];
    return {i,owner,goal,amount,rows,deals,pipeline:sum(deals),rate:amount/goal};
  }).sort((a,b)=>b.rate-a.rate);
  let active=0;
  function memberRow(m){
    return `<button class="plain cr-member" id="cr-member-${m.i}" data-act="cr-member" aria-pressed="${active===m.i}" data-id="${m.i}" aria-controls="cr-portfolio">
      ${avatar(m.owner,36)}<div><b>${esc(m.owner)}</b><small>${m.rows.length} 份合同</small></div>
      <div class="cr-progress"><div class="between"><b>${money(m.amount)}</b><small>目标 ${money(m.goal)}</small></div>
      <div><i style="width:${Math.min(100,m.rate*100)}%"></i><u style="left:${elapsed*100}%"></u></div></div>
      <div class="right"><b>${pct(m.amount,m.goal)}</b><small>${m.rate>=1?"已达标":m.rate>=elapsed?"进度领先":"进度落后"}</small></div>${icon("caret-right",16)}</button>`;
  }
  let detail="signed";
  function portfolio(m) {
    const done=m.amount>=m.goal,gap=round(Math.abs(m.goal-m.amount));
    return `<section class="panel" id="cr-portfolio">
      <div class="panel-head"><div class="row">${avatar(m.owner,34)}<h2>${esc(m.owner)}</h2></div>${tag(done?"已达标":m.rate<elapsed?"进度落后":"进度领先",done?"ok":m.rate<elapsed?"warn":"brand")}</div>
      <div class="cr-facts">
        <div><small>${done?"超出目标":"距目标还差"}</small><strong>${money(gap)}</strong></div>
        <div><small>预计本月签约 · 在谈</small><strong>${money(m.pipeline)}</strong></div></div>
      <div class="cr-detail-head">${ui.library?Kit.segment("member-detail","成员业绩明细","cr-tab",detail,[
        ["signed",`签约合同 ${m.rows.length}`],["open",`在谈商机 ${m.deals.length}`]
      ]):`<div class="tabs">
        <button data-act="cr-tab" data-id="signed" aria-pressed="${detail==="signed"}">签约合同 ${m.rows.length}</button>
        <button data-act="cr-tab" data-id="open" aria-pressed="${detail==="open"}">在谈商机 ${m.deals.length}</button>
      </div>`}</div>
      <div class="cr-list">${lines(detail==="signed"?m.rows.map(contractLine):m.deals.map(dealLine))}</div>
    </section>`;
  }
  const teamGoal=()=>db.goals.reduce((a,b)=>a+b,0);
  function teamView(rows,amount,goal){
    const complete=rows.filter(m=>m.rate>=1).length;
    const remaining=monthLength-Number(db.today.slice(-2));
    const progress=Kit.render("ui-progress",{
      region:"team-progress",used:amount,total:goal,label:"本月已签",unit:"",precision:1,
    }).replaceAll(`${amount} / ${goal}`,`${money(amount)} / 全员目标 ${money(goal)}`);
    const chosen=rows.find(r=>r.i===active);
    return `<div class="cr-goal-layout"><div class="cr-team">
      <section class="panel cr-members">
        <div class="cr-summary">
          <div class="cr-highlight">
            <div class="between"><span>${icon("target",18)}团队签约完成率</span><small>剩余 ${remaining} 天</small></div>
            ${progress}
          </div>
          <div class="cr-gap"><span>${amount>=goal?"已超额":"团队缺口"}</span><strong>${money(round(Math.abs(goal-amount)))}</strong>
            <small>${rows.length} 位销售成员 · ${complete} 人达标</small></div>
        </div>
        <div class="panel-head"><h2>成员达成率</h2><span class="cr-axis">时间进度 ${pct(elapsed,1)}</span></div>
        <div class="cr-list">${rows.map(memberRow).join("")}</div>
      </section>
      ${portfolio(chosen)}
    </div></div>`;
  }
  pages.team=()=>{
    const rows=members(),amount=sum(rows),goal=teamGoal(),done=amount>=goal;
    const title=head("团队目标","2026 年 6 月 · 全部成员",btn("导出业绩","cr-performance","","download-simple")+
      (ui.read?"":btn("调整目标","cr-goals","","sliders-horizontal","primary")));
    if(ui.library)return title+teamView(rows,amount,goal);
    return title+`<section class="panel cr-summary">
      <div class="cr-highlight"><div class="between"><span>签约完成率</span>${icon("target",20)}</div><strong>${pct(amount,goal)}</strong>
        <div class="cr-ticks" aria-hidden="true">${Array.from({length:40},(_,i)=>`<i class="${i<Math.round(amount*40/goal)?"on":""}"></i>`).join("")}</div></div>
      <div><span>全员目标</span><strong>${money(goal)}</strong><small>${rows.length} 位销售成员</small></div>
      <div><span>本月已签</span><strong>${money(amount)}</strong><small>${rows.filter(m=>m.rate>=1).length} 人达标</small></div>
      <div><span>${done?"已超额":"团队缺口"}</span><strong>${money(round(Math.abs(goal-amount)))}</strong><small>剩余 ${monthLength-Number(db.today.slice(-2))} 天</small></div>
    </section>
    <div class="cr-team"><section class="panel"><div class="panel-head"><h2>成员达成率</h2><span class="cr-axis">时间进度 ${pct(elapsed,1)}</span></div>
      <div class="cr-list">${rows.map(memberRow).join("")}</div></section>${portfolio(rows.find(r=>r.i===active))}</div>`;
  };
  actions["cr-member"]=b=>{
    active=+b.dataset.id;
    const m=members().find(r=>r.i===active);
    detail=m.rows.length||!m.deals.length?"signed":"open";
    render();
    if($("#cr-portfolio").getBoundingClientRect().top>=innerHeight*.65)$("#cr-portfolio").scrollIntoView({block:"start"});
  };
  actions["cr-tab"]=b=>{detail=b.dataset.id;render()};
  actions["cr-performance"]=()=>csv("六月业绩",[["负责人","签约目标","已签","达成率","预计本月签约的在谈金额"],
    ...members().map(m=>[m.owner,m.goal,m.amount,pct(m.amount,m.goal),m.pipeline])]);
  actions["cr-goals"]=()=>{
    if(!canWrite())return;
    const snapshot=db.goals.join(",");
    modal("调整 6 月签约目标",`<form id="cr-goals" class="stack">
      ${db.owners.map((owner,i)=>`<label class="between cr-quota"><span class="row">${avatar(owner,28)}${esc(owner)}</span>
        <input type="number" min="1" max="999999999" step="1" required name="quota" value="${db.goals[i]}">元</label>`).join("")}
      <div class="between cr-total">团队目标 <b aria-live="polite">${money(teamGoal())}</b></div>
      <p class="muted sm">保存后同步更新销售工作台的签约完成率，已签合同金额保持不变。</p></form>`,
      btn("取消","close")+'<button type="submit" form="cr-goals" class="primary">保存目标</button>');
    const form=$("#cr-goals");
    const values=()=>new FormData(form).getAll("quota").map(Number);
    form.oninput=()=>{$(".cr-total b").textContent=form.matches(":valid")?money(values().reduce((a,b)=>a+b,0)):"请核对金额"};
    form.onsubmit=e=>{
      e.preventDefault();
      if(!canWrite())return;
      if(db.goals.join(",")!==snapshot){$("#dialog .notice").textContent="目标已变更，当前输入已保留，请重新核对";return}
      const before=teamGoal();
      db.goals=values();
      closeModal();log("调整团队目标",month,money(before)+" → "+money(teamGoal()));render();toast("已更新本月目标");
    };
  };
})();

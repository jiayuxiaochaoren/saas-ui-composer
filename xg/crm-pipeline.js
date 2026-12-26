// Commercial lifecycle. The board, cash queue and receipts share the same records.
(() => {
  const {db, ui, pages, route, actions, go, esc, money, sum, round, btn, head, icon, tag,
    options, empty, modal, closeModal, toast, canWrite, log, csv, render, scope, avatar, logo,
    company, date, short, paid, remaining} = C;
  const $ = s => document.querySelector(s);
  const dealBy = id => db.deals.find(r => r.id === id);
  const contractBy = id => db.contracts.find(r => r.id === id);
  const client = id => company(id)?.name || "未关联客户";
  const dueDays = d => Math.round((Date.parse(d) - Date.parse(db.today)) / 86400000);
  const owner = r => `<span class="row cp-person">${avatar(r.owner, 23)}${esc(r.owner)}</span>`;
  const companyRow = (r, action) => `<button class="cp-company plain" data-act="${action}" data-id="${esc(r.id)}">
    ${logo(r.customer, 34)}<span><b>${esc(client(r.customer))}</b><small>${esc(r.title)}</small></span></button>`;
  const customerLink = r => `<button class="cp-company plain" data-act="cp-customer" data-id="${esc(r.customer)}">
    ${logo(r.customer, 35)}<span><b>${esc(client(r.customer))}</b><small>${esc(r.title)}</small></span>${icon("arrow-up-right", 16)}</button>`;
  const error = text => { $("#dialog .notice").textContent = text; };
  const write = (...args) => ui.read ? "" : btn(...args);
  const reveal = (action, key) => {
    let control = Array.from(document.querySelectorAll("#main [data-act]")).find(b => b.dataset.act === action && b.dataset.id === key && b.offsetWidth);
    if (ui.library && !control && action==="cp-deal") {
      const card=Array.from(document.querySelectorAll(".cp-leader")).find(el=>el.dataset.cpId===key&&el.offsetWidth);
      control=card?.querySelector("[data-orbit-item]")?.shadowRoot?.querySelector("button");
    }
    if (control) {
      control.scrollIntoView({block:"nearest", behavior:"instant"});
      control.focus({preventScroll:true});
    }
  };
  let changedId;
  const commit = (action, row, message, target, selectId=row.id) => {
    closeModal();
    log(action, row.id, message);
    changedId=selectId;
    render();
    changedId=undefined;
    if (target) reveal(target, row.id);
    toast(message);
  };
  const submit = (name, label) => btn("取消", "close") + `<button class="primary" type="submit" form="${name}">${label}</button>`;
  const dateField = (label, name, value, min, max="2099-12-31") => `<label class="field">${label}
    <input type="date" name="${name}" value="${esc(value)}" min="${min}" max="${max}" required></label>`;
  const amountField = (amount, max=999999999) => `<input name="amount" type="number" required min="0.01" step="0.01" max="${max}" value="${amount}" placeholder="0.00" inputmode="decimal">`;
  const field = (label, value) => `<div><small>${label}</small><b>${value}</b></div>`;
  const next = r => C.next(r.customer,r.id);
  const searchBox = (value, label) => ui.library ?
    `<div class="cp-search">${Kit.render("ui-search",{region:"search",id:"cp-query",value,label,placeholder:label})}</div>` :
    `<label class="cp-search">${icon("magnifying-glass",17)}
    <input type="search" id="cp-query" aria-label="${label}" placeholder="${label}" value="${esc(value)}" autocomplete="off"></label>`;
  const match = (q, ...fields) => !q.trim() || fields.join(" ").toLowerCase().includes(q.trim().toLowerCase());
  function switcher(action, selected, choices) {
    // Lane labels also carry a live count. Keep the narrow board's original tabs.
    if (ui.library && action!=="cp-lane") {
      const view=Kit.segment("view",action==="cp-view"?"商机视图":"回款视图",action,selected,choices);
      return `<div class="cp-tabs">${view.replace(/data-id="([a-z]+)"/g,(attr,id)=>`${attr} id="${action}-${id}"`)}</div>`;
    }
    return `<div class="tabs cp-tabs">${choices.map(([id,label,g]) =>
    `<button type="button" data-act="${action}" data-id="${id}" id="${action}-${id}" aria-pressed="${id===selected}">${g?icon(g,16):""}${label}</button>`).join("")}</div>`;
  }
  const salesSelect=(region,label,value,pairs)=>Kit.render("ui-select",{
    region,id:"cp-"+region,label,value,choices:pairs.map(([value,label])=>({value,label}))
  });
  const ledgerTable=(kind,label,rows,columns)=>`<div class="table-wrap cp-records cp-${kind}-list">
    ${Kit.render("ui-table",{region:"table",label,rows,columns,rowKey:"id"})}</div>`;
  const activity = (d, note) => db.activities.unshift({
    id:C.id("A"),customer:d.customer,deal:d.id,owner:d.owner,date:db.today,
    time:new Date().toTimeString().slice(0,5),type:"系统",note
  });
  actions["cp-customer"] = b => go("customers",{id:b.dataset.id});
  actions["cp-deal"] = b => C.deal(b.dataset.id);
  actions["cp-new"] = b => C.editDeal("", "", Number(b.dataset.id || 0));
  actions["cp-edit"] = b => C.editDeal("", b.dataset.id);
  actions["cp-move"] = b => move(b.dataset.id);
  actions["cp-follow"] = b => {
    const d=dealBy(b.dataset.id);
    if (canWrite() && d) C.follow(d.customer,d.id);
  };

  // The board shows actionable stages. Closing a deal moves it to the results filter.
  const pipe = {view:"board",query:"",sort:"due",urgent:false,mobileStage:0};
  const stageTone = ["chart-3","chart-5","chart-4","chart-2","success-ink","danger-ink"];
  const stageGlyph = ["chats-circle","list-checks","file-text","signature","seal-check","x"];
  const activeStages = () => db.stages.slice(0,4).map((n,i) => [i,n]);
  function followLine(d) {
    if (d.stage >= 4) return esc(d.reason || "已签约");
    const t = next(d);
    if (!t) return `<span class="muted">待安排跟进</span>`;
    const days = dueDays(t.date);
    const text = days < 0 ? `超期 ${Math.abs(days)} 天` : days === 0 ? "今天" : days === 1 ? "明天" : short(t.date);
    return `<span class="cp-when ${days<0?"cp-late":days===0?"cp-today":""}">${text}</span><span>${esc(t.title)}</span>`;
  }
  function dealCard(d,index) {
    if (ui.library) {
      const lead=index===0;
      const due=`<span class="${d.due<db.today?"cp-late":""}">${d.due<db.today?"延期":"预计"} ${short(d.due)} 签</span>`;
      const task=next(d);
      const urgency=task?.date<db.today?"late":task?.date===db.today?"today":"";
      const identity=lead ? Kit.slot("live-deal",{
        deal:{id:d.id,client:client(d.customer),topic:d.title,amount:d.amount,stage:d.stage},
        stages:db.stages.slice(0,4),showTitle:false,
        onEvent:(type,{id})=>{if(type==="select")C.deal(id)}
      },"deal") : companyRow(d,"cp-deal");
      return `<article class="cp-card ${lead?"cp-leader":"panel"}" data-cp-id="${esc(d.id)}" draggable="${!ui.read}">
        ${identity}
        <div class="cp-context">
          ${lead?`<div class="between cp-assigned">${owner(d)}${due}</div>`:
            `<div class="cp-value"><strong>${money(d.amount)}</strong><small>${due}</small></div>`}
          <div class="cp-next" data-urgency="${urgency}">${icon("clock",15)}${followLine(d)}</div>
          <footer>${lead?`<span class="cp-ref">${esc(d.id)}</span>`:owner(d)}
            <span class="row">${write("跟进","cp-follow",d.id,"","link small")}${ui.read ? btn("详情","cp-deal",d.id,"","small") : btn("推进","cp-move",d.id,"arrow-right","small")}</span>
          </footer>
        </div>
      </article>`;
    }
    return `<article class="panel cp-card" data-cp-id="${esc(d.id)}" draggable="${!ui.read}">
      ${companyRow(d,"cp-deal")}
      <div class="cp-value"><strong>${money(d.amount)}</strong><small class="${d.due<db.today?"cp-late":""}">${d.due<db.today?"延期":"预计"} ${short(d.due)} 签</small></div>
      <div class="cp-next">${icon("clock",15)}${followLine(d)}</div>
      <footer>${owner(d)}<span class="row">${write("跟进","cp-follow",d.id,"","link small")}${ui.read ? btn("详情","cp-deal",d.id,"","small") : btn("推进","cp-move",d.id,"arrow-right","small")}</span></footer>
    </article>`;
  }
  function boardView(rows) {
    if(!rows.some(d=>d.stage===pipe.mobileStage))pipe.mobileStage=rows[0].stage;
    const tabs=activeStages().map(([i,name])=>[String(i),name+"<small>"+rows.filter(d=>d.stage===i).length+"</small>"]);
    const largest=ui.library&&Math.max(...activeStages().map(([i])=>sum(rows.filter(d=>d.stage===i))));
    return `<div class="cp-stage-tabs">${switcher("cp-lane",String(pipe.mobileStage),tabs)}</div>
    <div class="cp-board">${activeStages().map(([i,name])=>{
      const items=rows.filter(d=>d.stage===i);
      const pending=ui.library&&items.filter(d=>next(d)?.date<=db.today).length;
      return `<section class="cp-lane ${pipe.mobileStage===i?"cp-current":""}" data-cp-stage="${i}" style="--lane:var(--${stageTone[i]})">
        <header><div class="between"><h2>${icon(stageGlyph[i],17)}${name} <small>${items.length}</small></h2>
          ${ui.read?"":`<button class="plain square" aria-label="在${name}新建商机" data-act="cp-new" data-id="${i}">${icon("plus",17)}</button>`}</div>
          ${ui.library?`<div class="between cp-stage-value"><b>${money(sum(items))}</b><small>今日及逾期 ${pending}</small></div>
            <div class="cp-stage-bar" aria-hidden="true"><i style="width:${largest?sum(items)*100/largest:0}%"></i></div>`:
          `<div class="between cp-sub"><b>${money(sum(items))}</b><span aria-label="第 ${i+1} 阶段">${activeStages().map(([n])=>`<i class="${n<=i?"filled":""}"></i>`).join("")}</span></div>`}
        </header><div class="cp-stack">${items.map(dealCard).join("") || `<div class="cp-clear">暂无商机</div>`}</div>
      </section>`;
    }).join("")}</div>`;
  }
  function dealList(rows) {
    const page=C.paginate(rows,{key:"pipeline",label:"商机",filter:[selectedStage(),pipe.query,pipe.sort,pipe.urgent],selected:route.id||changedId});
    if(!rows.length)return noDeals();
    if(ui.library) return `<section class="panel">${ledgerTable("deal","商机清单",page.rows,[
      {label:"客户 / 商机",renderHTML:d=>companyRow(d,"cp-deal")},
      {label:"销售阶段",renderHTML:d=>tag(db.stages[d.stage],d.stage===4?"ok":d.stage===5?"neutral":"brand")},
      {label:"商机金额",className:"cp-money",renderHTML:d=>`<b>${money(d.amount)}</b>`},
      {label:"负责人",renderHTML:owner},
      {label:selectedStage()>=4?"结单日期":"预计签约",className:selectedStage()>=4?"cp-closed":"cp-planned",text:d=>d.closed || d.due},
      {label:"下次跟进 / 结果",renderHTML:d=>`<span class="cp-note">${followLine(d)}</span>`},
      {label:"操作",className:"right",renderHTML:d=>d.stage<4&&!ui.read?btn("推进","cp-move",d.id,"arrow-right","small"):btn("详情","cp-deal",d.id,"","small")}
    ])}${page.html}</section>`;
    return `<section class="panel"><div class="table-wrap cp-records cp-deal-list"><table><thead><tr><th>客户 / 商机</th><th>销售阶段</th><th class="right">商机金额</th><th>负责人</th>
      <th>预计签约 / 结单</th><th>下次跟进 / 结果</th><th class="right">操作</th></tr></thead><tbody>${page.rows.map(d=>
      `<tr><td>${companyRow(d,"cp-deal")}</td><td>${tag(db.stages[d.stage],d.stage===4?"ok":d.stage===5?"neutral":"brand")}</td>
      <td class="cp-money" data-label="商机金额"><b>${money(d.amount)}</b></td><td>${owner(d)}</td><td data-label="${d.closed?"结单日期":"预计签约"}">${esc(d.closed || d.due)}</td>
      <td><span class="cp-note">${followLine(d)}</span></td><td class="right">${d.stage<4&&!ui.read?btn("推进","cp-move",d.id,"arrow-right","small"):btn("详情","cp-deal",d.id,"","small")}</td></tr>`
    ).join("")}</tbody></table></div>${page.html}</section>`;
  }
  const noDeals=()=>`<div class="panel">${empty("没有符合条件的商机",btn("重置筛选","cp-reset"))}</div>`;
  const selectedStage = () => /^[0-5]$/.test(route.stage) ? Number(route.stage) : -1;
  function pipeRows() {
    const stage=selectedStage();
    return scope(db.deals).filter(d=>(stage===-1 ? d.stage<4 : d.stage===stage) &&
      (!pipe.urgent || d.stage>=4 || (next(d)?.date||"") && next(d).date<=db.today) &&
      match(pipe.query,d.title,d.id,d.owner,client(d.customer)))
      .sort((a,b)=>pipe.sort==="amount" ? b.amount-a.amount :
        pipe.sort==="recent" ? b.updated.localeCompare(a.updated) : (a.closed||a.due).localeCompare(b.closed||b.due));
  }
  pages.pipeline = () => {
    const stage=selectedStage(),rows=pipeRows(), board=stage===-1&&pipe.view==="board";
    const stages=[[-1,"全部在谈"],...db.stages.map((s,i)=>[i,s])];
    const sorts=[["due","日期优先"],["amount","金额最高"],["recent","最近更新"]];
    return head("销售管道",`${stage===-1?"在谈":db.stages[stage]} ${rows.length} 个商机 · ${money(sum(rows))}`,
      btn("导出","cp-export","","download-simple")+write("新建商机","cp-new",stage>=0&&stage<4?stage:"","plus","primary"))+
    `<div class="between wrap cp-tools"><div class="row wrap">
      ${searchBox(pipe.query,"搜索客户或商机")}
      ${ui.library?salesSelect("stage","销售阶段",stage,stages):`<select id="cp-stage" aria-label="销售阶段">${options(stages,stage)}</select>`}
      ${ui.library?salesSelect("sort","商机排序",pipe.sort,sorts):`<select id="cp-sort" aria-label="商机排序">${options(sorts,pipe.sort)}</select>`}
      ${stage<4?`<button id="cp-urgent" data-act="cp-urgent" aria-pressed="${pipe.urgent}">${icon("clock",16)}今天及逾期跟进</button>`:""}</div>
      ${switcher("cp-view",board?"board":"list",[["board","看板","kanban"],["list","列表","rows"]])}</div>` +
    (board ? rows.length?boardView(rows):noDeals() : dealList(rows));
  };
  actions["cp-view"] = b => {
    pipe.view=b.dataset.id;
    if(pipe.view==="board" && selectedStage()!==-1) go("pipeline",{},true);
    else render();
  };
  actions["cp-lane"] = b => {
    pipe.mobileStage=Number(b.dataset.id);
    document.querySelectorAll("[data-cp-stage]").forEach(n=>n.classList.toggle("cp-current",Number(n.dataset.cpStage)===pipe.mobileStage));
    document.querySelectorAll('[data-act="cp-lane"]').forEach(n=>n.setAttribute("aria-pressed",n===b));
  };
  actions["cp-urgent"] = ()=>{pipe.urgent=!pipe.urgent;render()};
  actions["cp-reset"] = ()=>{pipe.query="";pipe.urgent=false;go("pipeline",{},true)};
  document.addEventListener("change",e=>{
    if (route.page!=="pipeline") return;
    if (e.target.id==="cp-stage") {
      pipe.urgent=false;
      go("pipeline",{stage:e.target.value==="-1"?"":e.target.value},true);
    }
    if(e.target.id==="cp-sort"){pipe.sort=e.target.value;render()}
  });
  document.addEventListener("click", e=>{
    const card=e.target.closest(".cp-card");
    if(card && !e.target.closest("button,[data-orbit-item]")) C.deal(card.dataset.cpId);
  });

  // Dragging previews the target. Only the common confirmation form mutates the deal.
  let drag;
  function stopDrag() {
    document.querySelectorAll(".cp-over,.cp-drag").forEach(n=>n.classList.remove("cp-over","cp-drag"));
    drag=null;
  }
  document.addEventListener("dragstart", e=>{
    const card=e.target.closest(".cp-card");
    if(!card || ui.read) return;
    const d=dealBy(card.dataset.cpId);
    if(!d || d.stage>=4) return;
    e.dataTransfer.effectAllowed="move";
    e.dataTransfer.setData("text/plain",d.id);
    drag={id:d.id,from:d.stage};
    card.classList.add("cp-drag");
  });
  document.addEventListener("dragover", e=>{
    if(!drag) return;
    const lane=e.target.closest("[data-cp-stage]");
    if(!lane || Number(lane.dataset.cpStage)===drag.from) {
      $(".cp-over")?.classList.remove("cp-over");
      return;
    }
    e.preventDefault();
    if(!lane.classList.contains("cp-over")){
      $(".cp-over")?.classList.remove("cp-over");
      lane.classList.add("cp-over");
    }
  });
  document.addEventListener("dragend",stopDrag);
  document.addEventListener("drop",e=>{
    if(!drag) return;
    const target=e.target.closest("[data-cp-stage]"), {id,from}=drag;
    stopDrag();
    if(!target) return;
    e.preventDefault();
    const dest=Number(target.dataset.cpStage);
    if(dest!==from && dealBy(id)?.stage===from) move(id,dest);
  });

  C.deal = id => {
    const d=dealBy(id);
    if(!d) return toast("商机不存在");
    const contract=db.contracts.find(c=>c.deal===d.id);
    const events=db.activities.filter(r=>r.deal===id).sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time));
    const t=next(d),open=d.stage<4;
    const stages=open?db.stages.slice(0,4):[...db.stages.slice(0,4),db.stages[d.stage]];
    modal("商机详情",`<div class="stack">
      <div class="between wrap">${customerLink(d)}${tag(db.stages[d.stage],open?"brand":d.stage===4?"ok":"bad")}</div>
      <div class="cp-facts">${field("商机金额",money(d.amount))}${field(open?"预计签约":"结单日期",esc(d.closed||d.due))}${field("负责人",owner(d))}</div>
      <ol class="cp-track" aria-label="销售进度">${stages.map((name,i)=>`<li class="${i<=d.stage?"done":""}" ${i===Math.min(d.stage,4)?'aria-current="step"':""}>${name}</li>`).join("")}</ol>
      ${open ? `<div class="between wrap cp-plan"><div><small>下次跟进</small><p>${t?esc(t.date+" "+t.time+" · "+t.title):"暂无安排"}</p></div>
        ${t?btn("查看任务","cp-task",t.id,"arrow-up-right","small"):write("安排跟进","cp-schedule",id,"plus","small")}</div>` : d.stage===5?`<p>输单原因　${esc(d.reason)}</p>`:""}
      <h3>商机动态 <small> · ${esc(id)}</small></h3>
      <div class="cp-events">${events.map(a=>`<section><small>${esc(a.date+" "+a.time+" · "+a.owner+" · "+a.type)}</small><p>${esc(a.note)}</p></section>`).join("")}
        <section><small>${esc(d.created)}</small><p>创建商机</p></section></div>
    </div>`,open?write("编辑","cp-edit",id,"pencil-simple")+write("记跟进","cp-follow",id,"note-pencil")+write("变更阶段","cp-move",id,"arrow-right","primary"):
      contract?btn("查看合同","cp-contract",contract.id,"file-text","primary"):btn("查看客户","cp-customer",d.customer,"arrow-up-right"),true);
  };
  actions["cp-task"]=b=>go("tasks",{id:b.dataset.id});
  actions["cp-schedule"]=b=>{const d=dealBy(b.dataset.id);if(canWrite()&&d)C.newTask(d.customer,d.id)};
  C.editDeal = (customerId="",dealId="",stage=0) => {
    if(!canWrite())return;
    const old=dealBy(dealId);
    if(dealId && (!old||old.stage>=4))return toast("已结单的商机无法编辑");
    const clients=old||customerId ? db.customers.filter(c=>c.id===(old?.customer||customerId)) : scope(db.customers);
    if(!clients.length) return toast("请先添加客户");
    const row=old||{customer:clients[0].id,title:"",amount:"",due:date(30),stage};
    modal(old?"编辑商机":"新建商机",`<form id="cp-deal-form" class="form-grid">
      <label class="field full">关联客户<select name="customer" required ${old?"disabled":""}>${options(clients.map(c=>[c.id,c.name+" · "+c.owner]),row.customer)}</select></label>
      <label class="field full">商机名称<input name="title" required maxlength="60" value="${esc(row.title)}" placeholder="例如，华东区门店系统升级" autofocus></label>
      <label class="field">商机金额（元）${amountField(row.amount)}</label>
      ${dateField("预计签约日","due",row.due,old?.created||db.today)}
      <label class="field full">销售阶段<select name="stage" ${old?"disabled":""}>${options(activeStages(),row.stage)}</select></label>
      <p class="sm muted full">负责人沿用客户归属。${old?"请通过变更阶段更新进度。":""}</p>
    </form>`,submit("cp-deal-form",old?"保存":"创建商机"));
    const snapshot=JSON.stringify(old);
    $("#cp-deal-form").onsubmit=e=>{
      e.preventDefault();
      if(!canWrite())return;
      if(dealId && JSON.stringify(dealBy(dealId))!==snapshot) return error("商机已更新，当前输入已保留。请核对后重新编辑");
      const data=Object.fromEntries(new FormData(e.target));
      const c=company(old?.customer || data.customer);
      if(!c||!data.title.trim()||!(+data.amount>0))return error("请填写客户、商机名称与金额");
      const values={title:data.title.trim(),amount:+data.amount,due:data.due,updated:db.today};
      const d=old || {id:C.id("D"),customer:c.id,owner:c.owner,created:db.today,closed:"",stage:+data.stage,reason:""};
      Object.assign(d,values);
      if(old)activity(d,`更新商机 · ${d.title} · ${money(d.amount)} · 预计 ${d.due} 签约`);
      else db.deals.unshift(d);
      if(!old){pipe.query="";pipe.urgent=false}
      commit(old?"编辑商机":"创建商机",d,`${d.title} 已${old?"更新":"创建"}`,"cp-deal");
      if (!old) C.deal(d.id);
    };
  };
  function move(id,target) {
    if(!canWrite()) return;
    const d=dealBy(id);
    if(!d||d.stage>=4)return toast("商机已经结单");
    const snapshot=JSON.stringify(d), to=target??d.stage+1;
    const pending=db.tasks.filter(t=>t.deal===d.id&&!t.done);
    modal("变更销售阶段",`<form id="cp-move-form" class="stack">
      <div class="cp-plan"><h3>${esc(client(d.customer))} · ${esc(d.title)}</h3><p>${esc(d.owner)}　${money(d.amount)}</p></div>
      <div class="cp-shift">${tag(db.stages[d.stage],"brand")}${icon("arrow-right")}
        <select name="to" aria-label="目标阶段">${options(db.stages.map((s,i)=>[i,s]).filter(([i])=>i!==d.stage),to)}</select></div>
      <fieldset class="form-grid" id="cp-win">
        <label class="field full">合同名称<input name="title" maxlength="80" value="${esc(d.title+"服务合同")}" required></label>
        ${dateField("回款截止日","due",date(30),db.today)}${dateField("合同到期日","end",date(365),db.today)}
        <p class="sm muted full">按商机金额生成合同，签约日为 ${db.today}。</p>
      </fieldset>
      <fieldset id="cp-reason"><label class="field">输单原因<textarea rows="3" required name="reason" maxlength="300" placeholder="记录关键原因与后续机会"></textarea></label></fieldset>
      <p id="cp-consequence" class="sm muted">同时结束 ${pending.length} 项关联待办。结单后不可再更改阶段。</p>
    </form>`,submit("cp-move-form","确认变更"));
    const form=$("#cp-move-form");
    function adjust(){
      const to=+form.elements.to.value;
      for(const [selector,value] of [["#cp-win",4],["#cp-reason",5]]){
        const block=$(selector);
        block.hidden=block.disabled=to!==value;
      }
      $("#cp-consequence").hidden=to<4;
      $("#dialog .notice").textContent="";
      $('#dialog button[form="cp-move-form"]').textContent=to===4?"赢单并生成合同":to===5?"确认输单":"确认变更";
    }
    form.elements.to.onchange=adjust;
    adjust();
    form.onsubmit=e=>{
      e.preventDefault();
      if(!canWrite())return;
      if(JSON.stringify(dealBy(id))!==snapshot||db.contracts.some(c=>c.deal===id))
        return error("商机已变更，当前输入已保留。请重新核对阶段与金额");
      const {to,title,due,end,reason}=Object.fromEntries(new FormData(form));
      if(+to===4 && (!title.trim() || due>end))return error("请填写合同名称，回款截止日不能晚于到期日");
      if(+to===5 && !reason.trim())return error("请填写输单原因");
      const message=`${db.stages[d.stage]} → ${db.stages[to]}`;
      d.stage=+to;
      d.updated=db.today;
      if(d.stage>=4){
        d.closed=db.today;
        pending.forEach(t=>t.done=true);
      }
      if(d.stage===5)d.reason=reason.trim();
      if(d.stage===4)db.contracts.unshift({id:C.id("HT"),customer:d.customer,deal:d.id,owner:d.owner,title:title.trim(),amount:d.amount,signed:db.today,due,end});
      if(d.stage<4)pipe.mobileStage=d.stage;
      activity(d,message+(d.reason?" · "+d.reason:""));
      commit("变更销售阶段",d,`${d.title} · ${message}`,"cp-deal");
      if(d.stage===4)contractDetail(db.contracts[0].id);
    };
  }


  // A receipt reduces the outstanding balance on a single signed contract.
  const search={contracts:"",payments:""};
  const open=c=>remaining(c)>0;
  const late=c=>open(c)&&c.due<db.today;
  const week=c=>open(c)&&c.due>=db.today&&c.due<=date(7);
  const later=c=>open(c)&&c.due>date(7);
  const matches={
    all:()=>true, open, overdue:late, paid:c=>!open(c), week,later
  };
  const filterKey=()=>Object.hasOwn(matches,route.filter)?route.filter:route.page==="payments"?"open":"all";
  const balanceOf=rows=>round(rows.reduce((total,c)=>total+remaining(c),0));
  const contractRows=()=>scope(db.contracts).filter(c=>match(search[route.page],c.id,c.title,c.owner,client(c.customer)));
  const ledgerRows=rows=>rows.filter(matches[filterKey()]).sort((a,b)=>b.signed.localeCompare(a.signed));
  const collectRows=rows=>rows.filter(c=>open(c)&&matches[filterKey()](c)).sort((a,b)=>a.due.localeCompare(b.due));
  const findReceipts=rows=>{
    const ids=new Set(rows.map(c=>c.id));
    return db.payments.filter(p=>ids.has(p.contract)).sort((a,b)=>b.date.localeCompare(a.date));
  };
  const dueStatus=c=>!open(c)?tag("已结清","ok"):
    late(c)?tag(`逾期 ${Math.abs(dueDays(c.due))} 天`,"bad"):
      c.due===db.today?tag("今日截止","warn"):week(c)?tag(`剩 ${dueDays(c.due)} 天`,"warn"):tag("待回款","brand");
  const progress = c => {
    const pct = Math.min(100,paid(c.id)*100/c.amount);
    return `<div class="cp-meter ${!open(c)?"cp-complete":""}">
      <div class="bar"><i style="width:${pct}%"></i></div><small>${Math.floor(pct)}%</small></div>`;
  };
  const register = c => open(c)?write("登记回款","cp-pay",c.id,"","small"):"";
  const csvButton=()=>btn("导出","cp-export","","download-simple");
  const payButton=()=>scope(db.contracts).some(open)?write("登记回款","cp-pay","","plus","primary"):"";
  function collectionProgress(used,total) {
    // A final unpaid cent must not display as 100% settled.
    if (used<total&&used/total>=.9995) return '<span class="cp-limit">＜100%</span>';
    return `<div class="cp-rate ${total===used&&total>0?"cp-complete":""}">
      ${Kit.render("ui-progress",{region:"progress",label:"已收",unit:"元",used,total,precision:1})}
    </div>`;
  }
  function contractTable(rows) {
    if(ui.library) return ledgerTable("contract","合同台账",rows,[
      {label:"客户 / 合同",renderHTML:c=>companyRow(c,"cp-contract")},
      {label:"编号 / 负责人",className:"cp-code",renderHTML:c=>`<div>${esc(c.id)}</div>${owner(c)}`},
      {label:"合同期限",className:"cp-term",renderHTML:c=>`${esc(c.signed)}<small class="cp-block">至 ${esc(c.end)}</small>`},
      {label:"合同金额",className:"cp-money cp-total",renderHTML:c=>`<b>${money(c.amount)}</b>`},
      {label:"已回款",className:"cp-money cp-paid",text:c=>money(paid(c.id))},
      {label:"待收金额",className:"cp-money cp-balance",renderHTML:c=>`<b class="${late(c)?"cp-late":""}">${money(remaining(c))}</b>`},
      {label:"回款进度",className:"cp-progress",renderHTML:c=>collectionProgress(paid(c.id),c.amount)},
      {label:"状态 / 截止日",className:"cp-state",renderHTML:c=>dueStatus(c)+`<small class="cp-block">${esc(c.due)}</small>`},
      {label:"操作",className:"right",renderHTML:c=>register(c)+btn("详情","cp-contract",c.id,"","link")}
    ]);
    return `<div class="table-wrap cp-records cp-contract-list"><table>
      <thead><tr><th>客户 / 合同</th><th>合同编号</th><th>合同期限</th><th>负责人</th>
        <th class="cp-money">合同金额</th><th class="cp-money">已回款</th><th class="cp-money">待收金额</th>
        <th>回款进度</th><th class="cp-deadline">回款截止日</th><th>回款状态</th><th class="right">操作</th></tr></thead>
      <tbody>${rows.map(c=>`<tr>
        <td>${companyRow(c,"cp-contract")}</td><td>${esc(c.id)}</td>
        <td>${esc(c.signed)}<small class="cp-block">至 ${esc(c.end)}</small></td><td>${owner(c)}</td>
        <td class="cp-money" data-label="合同金额"><b>${money(c.amount)}</b></td>
        <td class="cp-money" data-label="已回款">${money(paid(c.id))}</td>
        <td class="cp-money" data-label="待收金额">${money(remaining(c))}</td>
        <td data-label="回款进度">${progress(c)}</td><td class="cp-deadline">${esc(c.due)}</td><td>${dueStatus(c)}</td>
        <td class="right">${register(c)}${btn("详情","cp-contract",c.id,"","link")}</td></tr>`).join("")}</tbody>
    </table></div>`;
  }
  function receiptTable(rows) {
    if(ui.library) return ledgerTable("receipt","回款流水",rows,[
      {label:"回款日期",key:"date"},
      {label:"客户 / 合同",renderHTML:p=>companyRow(contractBy(p.contract),"cp-contract")},
      {label:"回款编号",key:"id"},
      {label:"负责人",renderHTML:p=>owner(contractBy(p.contract))},
      {label:"回款说明",renderHTML:p=>`<span class="cp-note">${esc(p.note||"—")}</span>`},
      {label:"实收金额",className:"right",renderHTML:p=>`<b>${money(p.amount)}</b>`}
    ]);
    return `<div class="table-wrap cp-records cp-receipt-list"><table><thead><tr><th>回款日期</th><th>客户 / 合同</th><th>回款编号</th><th>负责人</th><th>回款说明</th><th class="right">实收金额</th></tr></thead>
      <tbody>${rows.map(p=>{
        const c=contractBy(p.contract);
        return `<tr><td>${esc(p.date)}</td><td>${companyRow(c,"cp-contract")}</td><td>${esc(p.id)}</td>
          <td>${owner(c)}</td><td><span class="cp-note">${esc(p.note||"—")}</span></td><td class="right" data-label="实收金额"><b>${money(p.amount)}</b></td></tr>`;
      }).join("")}</tbody></table></div>`;
  }
  const contractStats=[
    ["all","全部合同","file-text","accent"],["open","待回款","clock","chart-3"],
    ["overdue","逾期未收","warning-circle","chart-2"],["paid","已结清","seal-check","chart-5"]
  ];
  function statStrip(rows) {
    if (ui.library) {
      const total=sum(rows),received=round(total-balanceOf(rows));
      const choices=contractStats.map(([key,label,g,color])=>{
        const items=rows.filter(matches[key]);
        const amount=key==="all"||key==="paid"?sum(items):balanceOf(items);
        return `<button data-act="cp-filter" data-id="${key}" aria-pressed="${filterKey()===key}" style="--tone:var(--${color})">
          <span>${icon(g,16)}${label}<small>${items.length} 份</small></span><b>${money(amount)}</b></button>`;
      }).join("");
      return `<section class="cp-stats cp-ledger-summary panel">
        <div class="cp-collected"><div class="between"><h3>累计已回款</h3><span>占合同额</span></div>
          <strong>${money(received)}</strong>${collectionProgress(received,total)}
        </div>
        <div class="cp-filters" role="group" aria-label="按回款状态筛选合同">${choices}</div>
      </section>`;
    }
    return `<div class="cp-stats panel">${contractStats.map(([key,label,g,color])=>{
      const items=rows.filter(matches[key]);
      const amount=key==="all"||key==="paid"?sum(items):balanceOf(items);
      return `<button data-act="cp-filter" data-id="${key}" aria-pressed="${filterKey()===key}" style="--tone:var(--${color})">
        <i>${icon(g,22)}</i><span>${label} · ${items.length} 份<b>${money(amount)}</b></span></button>`;
    }).join("")}</div>`;
  }
  const noContracts = () => empty("没有符合条件的合同",btn("重置筛选","cp-clear"));
  pages.contracts=()=>{
    const rows=contractRows();
    const visible=ledgerRows(rows);
    const page=C.paginate(visible,{key:"contracts",label:"合同",filter:[filterKey(),search.contracts],selected:route.id||changedId});
    return head("合同管理","从已赢单商机追踪合同期限与回款进度",csvButton()+payButton()) +
      `<div class="cp-contracts stack">${statStrip(rows)}<section class="panel">
      <div class="panel-head"><h2>合同台账　<small>${visible.length} 份</small></h2>${searchBox(search.contracts,"搜索客户、合同或编号")}</div>
      ${visible.length?contractTable(page.rows)+page.html:noContracts()}</section></div>`;
  };
  const collectionGroups=[
    ["overdue","已逾期","chart-2"],["week","7 天内到期","chart-4"],["later","7 天后到期","chart-3"]
  ];
  function collectQueue(rows) {
    const key=filterKey(), total=balanceOf(rows);
    const groups=collectionGroups.map(([key,label,color])=>{
      const list=rows.filter(matches[key]);
      return {key,label,color,list,amount:balanceOf(list)};
    });
    const visible=collectRows(rows);
    const page=C.paginate(visible,{key:"collections",label:"待回款合同",filter:[key,search.payments],selected:route.id||changedId});
    if (ui.library) {
      const summary=Kit.slot("card-texture",{label:"待收总额",amount:money(total),showTitle:false,
        note:`${rows.filter(open).length} 份未结合同 · ${esc(C.scopeText())}`,reference:db.today},"summary");
      const filters=groups.map(g=>`<button class="plain" data-act="cp-filter" data-id="${g.key}" aria-pressed="${key===g.key}"
        style="--tone:var(--${g.color});--part:${total?g.amount*100/total:0}%">
          <span>${g.label}<small>${g.list.length} 份</small></span><i aria-hidden="true"></i>
          <b>${money(g.amount)}</b>${icon("caret-right",15)}</button>`).join("");
      return `<div class="cp-collections">
        <div class="cp-aging-summary">${summary}
          <section class="cp-term-filter panel">
            <div class="between"><h2>回款时限</h2>${btn("全部","cp-filter","open","","link small")}</div>
            ${filters}
          </section>
        </div>
        <section class="panel">
          <div class="panel-head"><h2>${groups.find(g=>g.key===key)?.label||"待收款合同"} <small> · ${visible.length} 份</small></h2>
            <span class="muted sm">按回款截止日排序</span></div>
          ${visible.length?`<div class="cp-queue">${page.rows.map(c=>`<section class="cp-due-row">
            ${companyRow(c,"cp-contract")}
            <div class="cp-due">${dueStatus(c)}<small>截止 ${esc(c.due)}</small></div>
            <div class="cp-due-balance"><small>剩余应收</small><b>${money(remaining(c))}</b></div>
            <div class="cp-due-progress"><small>已收 / 合同额</small><span>${money(paid(c.id))} / ${money(c.amount)}</span>
              ${collectionProgress(paid(c.id),c.amount)}</div>
            <div class="row wrap cp-row-actions">${owner(c)}
              ${ui.read?btn("详情","cp-contract",c.id,"","small"):write("催收计划","cp-remind",c.id,"","link small")+register(c)}
            </div>
          </section>`).join("")}</div>${page.html}`:noContracts()}
        </section></div>`;
    }
    return `<div class="cp-collections">
      <aside class="panel cp-aging">
        <header>
          <div class="between"><span>待收总额</span>${icon("wallet",22)}</div>
          <strong>${money(total)}</strong>
          <div class="cp-stripes" aria-hidden="true">${groups.filter(g=>g.amount).map(g=>`<i style="flex:${g.amount};background:var(--${g.color})"></i>`).join("")}</div>
          <p>共 ${rows.filter(open).length} 份合同 · ${db.today}</p>
        </header>
        <div class="cp-breakdown"><div class="between"><h3>回款时限</h3>${btn("全部","cp-filter","open","","link small")}</div>
        ${groups.map(g=>`<button class="plain" data-act="cp-filter" aria-pressed="${key===g.key}" data-id="${g.key}">
          <span><i style="background:var(--${g.color})"></i>${g.label}<small>${g.list.length} 份</small></span>
          <b>${money(g.amount)}</b></button>`).join("")}</div>
      </aside>
      <section class="panel"><div class="panel-head"><h2>${groups.find(g=>g.key===key)?.label||"待收款合同"} <small> · ${visible.length} 份</small></h2>
        <span class="muted sm">按回款截止日排序</span></div>
        ${visible.length ? `<div class="cp-queue">${page.rows.map(c=>`<section class="cp-due-row">
          ${companyRow(c,"cp-contract")}
          <div class="cp-due"><small>截止 ${esc(c.due)}</small>${dueStatus(c)}</div>
          <div><small>剩余应收</small><b>${money(remaining(c))}</b></div>
          <div><small>已收 / 合同额</small><span>${money(paid(c.id))} / ${money(c.amount)}</span></div>
          <div class="row wrap cp-row-actions">${owner(c)}
            ${ui.read?btn("详情","cp-contract",c.id,"","small"):write("催收计划","cp-remind",c.id,"","link small")+register(c)}</div>
        </section>`).join("")}</div>${page.html}` : noContracts()}
      </section></div>`;
  }
  const ledgerMode=()=>route.view==="ledger"||filterKey()==="paid";
  pages.payments=()=>{
    const rows=contractRows(),receipts=findReceipts(rows), ledger=ledgerMode();
    const page=ledger&&C.paginate(receipts,{key:"receipts",label:"回款流水",filter:[search.payments],selected:changedId||receipts.find(r=>r.contract===route.id)?.id});
    return head("回款管理",ledger?`已实收 ${money(sum(receipts))} · ${receipts.length} 笔回款`:"按合同核对到期金额，分次登记到账记录",csvButton()+payButton())+
    `<div class="cp-payments stack"><div class="between wrap cp-tools">
      ${switcher("cp-cash-view",ledger?"ledger":"queue",[["queue","待回款","clock"],["ledger","回款流水","rows"]])}
      ${searchBox(search.payments,"搜索客户、合同或编号")}</div>
      ${ledger?`<section class="panel">${receipts.length?receiptTable(page.rows)+page.html:empty("暂无匹配的回款记录")}</section>`:collectQueue(rows)}</div>`;
  };
  actions["cp-filter"]=b=>go(route.page,{filter:b.dataset.id},true);
  actions["cp-cash-view"]=b=>go("payments",{view:b.dataset.id},true);
  actions["cp-clear"]=()=>{search[route.page]="";go(route.page,{},true)};
  actions["cp-pay"]=b=>C.pay(b.dataset.id);
  actions["cp-contract"]=b=>contractDetail(b.dataset.id);
  actions["cp-remind"]=b=>{
    const c=contractBy(b.dataset.id);
    if(!canWrite()||!c)return;
    C.newTask(c.customer,c.deal,{title:"催收 "+c.title+" · "+c.id,date:c.due<db.today?db.today:c.due});
  };
  document.addEventListener("input",e=>{
    if(e.target.id!=="cp-query"||e.isComposing)return;
    if(route.page==="pipeline")pipe.query=e.target.value;
    else search[route.page]=e.target.value;
    render();
  });
  function contractDetail(id) {
    const c=contractBy(id);
    if(!c)return toast("合同不存在");
    const receipts=findReceipts([c]);
    modal("合同详情",`<div class="stack">
      <div class="between wrap">${customerLink(c)}${dueStatus(c)}</div>
      <div class="cp-plan">
        <div class="between wrap"><b>${esc(c.id)}</b>${owner(c)}</div>
        <div class="cp-facts">${field("合同金额",money(c.amount))}${field("已回款",money(paid(id)))}${field("待收金额",money(remaining(c)))}</div>
        <div class="bar"><i style="width:${paid(id)*100/c.amount}%"></i></div>
        <div class="cp-facts">${field("签约日",esc(c.signed))}${field("回款截止日",esc(c.due))}${field("合同到期日",esc(c.end))}</div>
      </div>
      <h3>已登记回款 · ${receipts.length} 笔</h3>
      ${receipts.map(r=>`<div class="cp-receipt between wrap"><div><small>${esc(r.date)}　${esc(r.id)}</small><p>${esc(r.note||"合同回款")}</p></div><b>${money(r.amount)}</b></div>`).join("")||'<p class="muted sm">暂无回款记录</p>'}
      </div>`,btn("关联商机","cp-deal",c.deal,"arrow-up-right","plain")+
      (open(c)?write("催收计划","cp-remind",c.id)+write("登记回款","cp-pay",c.id,"plus","primary"):""),true);
  }
  C.contract=contractDetail;
  C.pay=(id="")=>{
    if(!canWrite())return;
    const candidates=id?[contractBy(id)].filter(Boolean):scope(db.contracts);
    const rows=candidates.filter(open).sort((a,b)=>a.due.localeCompare(b.due));
    if(!rows.length)return toast("当前范围没有可登记的回款");
    modal("登记回款",`<form id="cp-pay-form" class="stack">
      <label class="field">收款合同<select name="contract">${options(rows.map(c=>[c.id,client(c.customer)+" · "+c.title+" · "+c.id]),id)}</select></label>
      <div id="cp-outstanding" class="cp-plan"></div>
      <label class="field">实收金额（元）<span class="row cp-pay-field">${amountField("")}
        ${btn("全部结清","cp-total","","","small")}</span></label>
      ${dateField("到账日期","date",db.today,rows[0].signed,db.today)}
      <label class="field">回款说明<input name="note" maxlength="100" placeholder="如首付款、验收尾款"></label>
      <div id="cp-left" class="sm muted" aria-live="polite"></div></form>`,submit("cp-pay-form","确认登记"));
    const form=$("#cp-pay-form"), fields=form.elements;
    const selected=()=>contractBy(fields.contract.value);
    const refresh=()=>{
      const c=selected();
      fields.amount.max=remaining(c);
      fields.amount.value=fields.note.value="";
      fields.date.min=c.signed;
      fields.date.value=db.today;
      $("#cp-outstanding").innerHTML=`<div class="between wrap"><b>${esc(client(c.customer))}</b>${dueStatus(c)}</div><p>${esc(c.title)} · ${esc(c.id)}</p>
        <div class="cp-facts">${field("合同总额",money(c.amount))}${field("已回款",money(paid(c.id)))}${field("待收",money(remaining(c)))}</div>`;
      $("#cp-left").textContent="";
    };
    refresh();
    fields.contract.onchange=refresh;
    fields.amount.oninput=()=>{
      const diff=round(remaining(selected())-Number(fields.amount.value));
      $("#cp-left").textContent=diff<0?"金额超出合同未收余额":!diff?"登记后合同将结清":"登记后剩余应收 "+money(diff);
    };
    form.querySelector("[data-act=cp-total]").onclick=()=>{
      fields.amount.value=remaining(selected());
      fields.amount.oninput();
    };
    form.onsubmit=e=>{
      e.preventDefault();
      if(!canWrite())return;
      const c=selected(), amount=round(Number(fields.amount.value));
      if(!c||amount<=0||amount>remaining(c)||fields.date.value<c.signed||fields.date.value>db.today)
        return error("请核对本次收款金额与到账日期");
      const payment={id:C.id("HK"),contract:c.id,amount,date:fields.date.value,note:fields.note.value.trim()};
      db.payments.unshift(payment);
      const message=`${client(c.customer)} 到账 ${money(amount)}，${open(c)?"剩余 "+money(remaining(c)):"合同已结清"}`;
      activity(dealBy(c.deal)||{...c,id:""},message);
      commit("登记回款",c,message,"cp-contract",route.page==="payments"&&ledgerMode()?payment.id:c.id);
    };
  };
  actions["cp-export"]=()=>{
    if(route.page==="pipeline"){
      csv("商机清单",[["商机编号","客户","名称","阶段","金额","负责人","预计签约","结单日期","输单原因"],
        ...pipeRows().map(d=>[d.id,client(d.customer),d.title,db.stages[d.stage],d.amount,d.owner,d.due,d.closed,d.reason])]);
      return;
    }
    const rows=contractRows();
    if(route.page==="payments"&&ledgerMode()){
      csv("回款流水",[["编号","到账日","合同","客户","金额","说明"],...findReceipts(rows).map(r=>
        [r.id,r.date,r.contract,client(contractBy(r.contract).customer),r.amount,r.note])]);
      return;
    }
    const visible=route.page==="payments"?collectRows(rows):ledgerRows(rows);
    csv("合同回款",[["合同编号","客户","合同名称","负责人","合同总额","签约","到期","回款截止","已收","剩余"],
      ...visible.map(c=>[c.id,client(c.customer),c.title,c.owner,c.amount,c.signed,c.end,c.due,paid(c.id),remaining(c)])]);
  };

  // Deep links open the named record once, not after every search, save or redraw.
  C.after.push(()=>{
    if(!route.id||!["pipeline","contracts","payments"].includes(route.page))return;
    const key=route.id;
    delete route.id;
    if(route.page==="pipeline")C.deal(key);else contractDetail(key);
  });
})();

// Receivables, payables and expense commitments all use the same postings.
(() => {
  "use strict";
  const { db, actions, pages, route, head, go, render, canWrite, btn, tag, icon, esc, options,
    money, num, post, monthRows, balance, round, modal, closeModal, toast, log, empty, csv } = F;
  const { today, cats, inCats } = db;
  const total = (xs, fn) => round(xs.reduce((acc, x) => acc + fn(x), 0));
  const open = b => round(b.amount - b.paid);
  const label = t => t === "in" ? "收" : "付";
  const dueDays = b => (Date.parse(b.due) - Date.parse(today)) / 86400000;
  const bucket = b => !open(b) ? "done" : dueDays(b) < 0 ? "late" : dueDays(b) <= 7 ? "soon" : "later";
  const when = b => !open(b) ? "已结清" : dueDays(b) < 0 ? "逾期 " + -dueDays(b) + " 天" :
    dueDays(b) === 0 ? "今日到期" : dueDays(b) + " 天后";
  const state = b => tag(when(b), ({done:"ok",late:"bad",soon:"warn"})[bucket(b)]);
  const listOptions = xs => options(xs.map(x => [x,x]));
  const formField = (label, control, full=false) => `<label class="field${full?" full":""}">${label}${control}</label>`;
  const amountField = (max = 99999999.99, v = "") => `<input required name="amount" type="number" inputmode="decimal" min="0.01" step="0.01" max="${max}" value="${v}" placeholder="0.00">`;
  const submit = (id, text) => btn("取消","close")+`<button type="submit" form="${id}" class="primary">${text}</button>`;
  const pair = (name, value) => `<div class="hb-pair"><span class="muted sm">${name}</span><strong>${value}</strong></div>`;
  const tabs = (act,items,chosen) => `<div class="tabs">${items.map(([key,name])=>
    `<button type="button" data-act="${act}" data-id="${esc(key)}" aria-pressed="${key===chosen}">${esc(name)}</button>`).join("")}</div>`;
  const percent = (n, all) => all > 0 ? Math.min(100,Math.max(0,n/all*100)) : 0;
  const bar = (used, reserved, max) => `<div class="hb-track" aria-hidden="true"><i style="width:${percent(used,max)}%"></i><i style="width:${percent(reserved,max)}%"></i></div>`;
  const bill = id => db.bills.find(b => b.id === id);
  const approval = id => db.approvals.find(a => a.id === id);
  const month = today.slice(0,7);
  const ref = (prefix, records) => prefix + "2606" + String(records.length+1).padStart(3,"0");
  db.bills = [
    ["in","一川建筑设计",126400,"06-18",0],["in","林间文化",58200,"06-26",1],
    ["in","北屿零售",95300,"06-30",0],["in","明屿家居",148500,"07-02",0],
    ["in","浅岸科技",62800,"07-07",1],["in","行云智能",250000,"07-15",0],
    ["in","拾方文旅",36800,"07-25",1],["out","启山印务",26800,"06-25",0],
    ["out","明月数字传媒",13200,"06-30",2],["out","章禾物业",8600,"07-01",3],
    ["out","宸光供应链",64200,"07-04",0],["out","星澜会展",36000,"07-11",2],
    ["out","方寸空间",16800,"07-14",3],["out","薪酬代发专户",82000,"07-25",1],
  ].map(([type,name,amount,due,c],i)=>({id:"WL2606"+String(i+1).padStart(3,"0"), type,name,amount,
    due:"2026-"+due,cat:(type==="in"?inCats:cats)[c],paid:0,date:"2026-06-12"}));
  // Settled examples come from real demo rows and never create a second posting.
  for (const type of ["in","out"]) {
    const rows = monthRows().filter(r => r.type === type && !r.source && r.cat !== cats[4] && r.matched);
    for (const r of rows.slice(0,2)) {
      const id=ref("WL",db.bills);
      db.bills.push({id,type,name:r.name,amount:r.amount,paid:r.amount,date:r.date,due:r.date,cat:r.cat});
      r.source=id;
    }
  }
  db.approvals = [
    ["新品发布会展陈制作","弥合展览","唐沐","市场部",16200,2],
    ["工作室网络年费","光合互联","许岚","行政部",5800,3],
    ["样品打样与寄送","正和工坊","李为","产品部",3680,0],
    ["季度品牌视频后期","不晚影像","陈南","品牌部",9600,2],
    ["办公区物业服务","章禾物业","许岚","行政部",8600,3,"已通过","WL2606010"],
    ["行业调研差旅费","行迹旅行","苏景","市场部",2560,2,"已退回"],
  ].map(([title,name,owner,dept,amount,c,status="待审批",billId],i)=>({
    id:"FY260600"+(i+1),title,name,owner,dept,amount,cat:cats[c],status,billId,
    date:"2026-06-"+(30-i*2),reason:status==="已退回"?"请补充差旅明细。":""
  }));
  bill("WL2606010").date="2026-06-23";
  const spent = cat => total(monthRows().filter(r => r.cat===cat && r.type==="out"),r=>r.amount);
  const committed = cat => total(db.bills.filter(b=>b.type==="out" && b.cat===cat),open);
  const locked = cat => round(spent(cat)+committed(cat));
  db.budgets = Object.fromEntries(cats.map((c,i)=>[c,Math.ceil((locked(c)*[1.08,1.24,1.38,1.19,1.64][i]+10000)/10000)*10000]));
  const ceiling = total(cats,c=>db.budgets[c])+50000;
  const remaining = cat => round(db.budgets[cat]-locked(cat));
  const over = (cat,amount) => amount>remaining(cat);
  const bad = text=>`<span class="hb-alert">${icon("warning-circle",16)}${esc(text)}</span>`;
  function notify(action,id,note) {
    log(action,id,note);
    closeModal();
    render();
    toast(action + "成功");
  }
  function entries() {
    const current = bill(route.id);
    const type = current?.type || (route.type==="out"?"out":"in");
    const cat = current ? "" : route.cat || "";
    const all = db.bills.filter(b=>b.type===type && (!cat || b.cat===cat));
    const status = current ? bucket(current) : route.status || "open";
    const rows = all.filter(b => status==="open"? open(b)>0 : bucket(b)===status)
      .sort((a,b)=>a.due.localeCompare(b.due));
    return { type,cat,all,status,rows };
  }
  pages.bills=()=>{
    const {type,cat,all,status,rows} = entries(), side=label(type);
    const active = rows.find(b=>b.id===route.id);
    const page=F.paginate(rows,"应"+side+"明细",{selected:active,params:{type,cat,status}});
    const periods=[["open","未结清"],["late","已逾期"],["soon","7 天内到期"],["later","7 天后到期"],["done","已结清"]];
    const shapes=["wallet","clock-countdown","calendar-dots","calendar","check-circle"];
    return head("应收应付","截至 "+today+" · 人民币",btn("导出","hb-export","","download-simple")+
      (canWrite()?btn("登记应"+side,"hb-new",type,"plus","primary"):""))+
    `<div class="between wrap row">${tabs("hb-type",[["in","应收款"],["out","应付款"]],type)}
    <select id="hb-category" aria-label="往来科目">${options([["","全部科目"],...(type==="in"?inCats:cats).map(c=>[c,c])],cat)}</select></div>
    <section class="panel hb-aging">${periods.map(([key,name],i)=>{
      const sub=all.filter(b=>key==="open"?open(b):bucket(b)===key);
      const value=total(sub,key==="done"?b=>b.amount:open);
      const basis=key==="done"?total(all,b=>b.amount):total(all,open);
      return `<button type="button" data-act="hb-period" data-id="${key}" class="hb-period" aria-pressed="${status===key}">
       <span class="row">${icon(shapes[i],16)}${name}<small>${sub.length} 笔</small></span>
       <b class="amount">${money(value)}</b>
       ${i>0&&i<4?`<span class="hb-weight" aria-hidden="true"><i style="width:${percent(value,basis)}%"></i></span>`:""}</button>`;
    }).join("")}</section>
    <section class="panel"><div class="panel-head"><h2>应${side}明细 · ${periods.find(x=>x[0]===status)?.[1]||"全部"}</h2>
      <span class="muted sm">共 ${rows.length} 笔</span></div>
      ${!rows.length?empty():`<div class="table-wrap"><table class="hb-table ${status==="done"?"hb-cleared":""}"><thead><tr><th>往来单位<span class="hb-serial"> / 单号</span><span class="hb-mobile-inline"> / 到期</span></th><th>科目</th><th>到期日</th>
      <th class="right">单据金额</th><th class="right">已${side}金额</th><th class="right">${status==="done"?"已":"待"}${side}金额</th><th>到期状态</th><th class="right">操作</th></tr></thead>
      <tbody>${page.items.map(b=>`<tr class="${b===active?"hb-active":""}"><td>${btn(b.name,"bill-detail",b.id,"","link")}<div class="muted sm hb-serial">${esc(b.id)}</div><div class="hb-mobile muted sm">${esc(b.due.slice(5))} 到期</div></td>
      <td>${esc(b.cat)}</td><td>${esc(b.due)}</td><td class="right amount">${money(b.amount)}</td><td class="right amount">${money(b.paid)}</td>
      <td class="right amount"><strong>${money(status==="done"?b.paid:open(b))}</strong><div class="hb-mobile">${state(b)}</div></td><td>${state(b)}</td>
      <td class="right">${open(b)&&canWrite()?btn("登记"+side+"款","hb-settle",b.id,"","small"):btn("详情","bill-detail",b.id,"","small")}</td></tr>`).join("")}</tbody></table></div>${page.html}`}
    </section>`;
  };
  actions["hb-export"]=()=>csv("往来明细",[["单号","往来单位","科目","到期日","单据金额","已结金额","未结金额"],...entries().rows.map(b=>[b.id,b.name,b.cat,b.due,b.amount,b.paid,open(b)])]);
  actions["hb-type"]=el=>go("bills",{type:el.dataset.id},true);
  actions["hb-period"]=el=>go("bills",{type:entries().type,cat:entries().cat,status:el.dataset.id},true);
  actions["bill-detail"]=el=>{
    const b=bill(el.dataset.id);
    if(!b)return;
    const side=label(b.type);
    const a=db.approvals.find(a=>a.billId===b.id);
    const payments=db.rows.filter(r=>r.source===b.id);
    modal("应"+side+"单 · "+b.id,`<div class="stack">
      <div class="between wrap row"><h2>${esc(b.name)}</h2>${state(b)}</div>
      <div class="hb-fields">${pair("单据金额",money(b.amount))}${pair("待"+side+"金额",money(open(b)))}
        ${pair("科目",esc(b.cat))}${pair("到期日",esc(b.due))}</div>
      ${a?btn("关联审批 · "+a.id,"approval-detail",a.id,"receipt","subtle"):""}
      <strong>${side}款记录 · ${payments.length} 笔</strong>
      ${payments.map(r=>`<div class="row between wrap">${btn(r.id,"row-detail",r.id,"arrow-up-right","link")}<span class="muted">${esc(r.date)}</span><b>${money(r.amount)}</b></div>`).join("")||'<span class="muted">尚无核销记录</span>'}
    </div>`,btn("关闭","close")+(canWrite()&&open(b)?btn("登记"+side+"款","hb-settle",b.id,"","primary"):""));
  };
  actions["hb-settle"]=el=>{
    const b=bill(el.dataset.id);
    if(!canWrite()||!b||!open(b))return;
    const side=label(b.type);
    modal("登记"+side+"款",`<form class="stack" id="hb-pay" data-id="${b.id}" data-due="${open(b)}">
      <strong>${esc(b.name)} · ${b.id}</strong><span>未结金额　${money(open(b))}</span>
      ${F.bankPicker(side+"款账户")}
      ${formField("本次"+side+"款（元）",amountField(open(b),open(b)))}
      <span class="muted sm">可分次核销。确认后计入 ${today} 的${b.type==="in"?"收入":"支出"}流水，等待银行对账。</span>
    </form>`,submit("hb-pay","确认入账"));
  };
  function request(type, expense=false) {
    if(!canWrite())return;
    const out=type==="out";
    modal(expense?"发起费用申请":"登记应"+label(type),`<form id="hb-add" class="form-grid" data-kind="${expense?"approval":type}">
      ${expense?formField("申请事项",'<input required name="title" maxlength="40" placeholder="费用用途">',true)+
        formField("申请人",'<input required name="owner" maxlength="16">')+formField("所属部门",'<input required name="dept" maxlength="16">'):""}
      ${formField("往来单位",'<input required name="name" maxlength="50" placeholder="单位全称">',true)}
      ${formField("科目",`<select name="cat">${listOptions(out?cats:inCats)}</select>`)}
      ${formField("金额（元）",amountField())}
      ${expense?"":formField("到期日",`<input type="date" name="due" required min="${today}" max="2099-12-31" value="${today}">`,true)}
      <div class="full muted sm" id="hb-limit" role="status"></div></form>`,submit("hb-add",expense?"提交申请":"确认登记"));
    updateLimit();
  }
  function updateLimit() {
    const form=document.getElementById("hb-add");
    if(!form || form.dataset.kind==="in")return;
    const cat=form.elements.cat.value;
    const amount=Number(form.elements.amount.value);
    form.querySelector("#hb-limit").innerHTML=over(cat,amount)?bad("超出可用额度 "+money(amount-remaining(cat))+"，请先调整预算。"):
      "6 月可用额度 "+money(remaining(cat))+(form.dataset.kind==="approval"?"，通过后占用预算。":"，本次登记将计入 6 月待付。");
  }
  actions["hb-new"]=el=>request(el.dataset.id);
  actions["hb-apply"]=()=>request("out",true);

  const pending = "待审批", done = "已通过", rejected = "已退回";
  const statuses = [pending,done,rejected];
  const approvalState = a => tag(a.status,a.status===pending?"warn":a.status===done?"ok":"bad");
  const byStatus = s => db.approvals.filter(a=>a.status===s);
  const currentStatus = () => approval(route.id)?.status || (statuses.includes(route.status)? route.status:pending);
  function approvalPanel(a) {
    const reserve = remaining(a.cat), b = bill(a.billId);
    const review = a.status===pending&&canWrite();
    return `<div class="hb-brief">
      <div class="row wrap between"><span class="row sm muted">${icon("receipt")} ${a.id}</span>${approvalState(a)}</div>
      <h2>${esc(a.title)}</h2>
      <strong class="hb-hero-number amount">${money(a.amount)}</strong>
      <div class="hb-fields">
        ${pair("付款对象",esc(a.name))}${pair("费用科目",esc(a.cat))}
        ${pair("申请人",esc(a.owner)+" · "+esc(a.dept))}${pair("申请日期",a.date)}
      </div>
      <div class="hb-preview">
        <div class="between wrap row"><b>${esc(a.cat)} · 6 月预算</b>${btn("查看预算","hb-budget",a.cat,"arrow-up-right","plain small")}</div>
        ${bar(spent(a.cat),committed(a.cat),db.budgets[a.cat])}
        <div class="row wrap between"><span class="sm">可用 ${money(reserve)}</span><span class="muted sm">总额 ${money(db.budgets[a.cat])}</span></div>
        ${a.status===pending?(over(a.cat,a.amount)?bad("超出可用额度 "+money(a.amount-reserve)+"，请先调整预算。"):'<div class="sm muted">通过后可用 '+ money(reserve-a.amount)+'</div>'):""}
      </div>
      <div class="hb-history">
       <div>${icon("check-circle")}<span>${esc(a.owner)} 提交申请</span><span class="muted sm">${a.date}</span></div>
       <div>${icon(a.status===pending?"clock":a.status===done?"check-circle":"arrow-u-up-left")}<span>财务复核 · ${a.status}</span>${a.updated?'<span class="muted sm">'+a.updated+'</span>':""}</div>
       ${a.reason?`<div class="sm muted hb-reason">退回原因 · ${esc(a.reason)}</div>`:""}
       ${b?`<div>${icon("file-text")}${btn("应付单 "+b.id,"bill-detail",b.id,"","link")}${state(b)}</div>`:""}
      </div>
      ${review?`<div class="row wrap hb-buttons">${btn("退回","hb-reject",a.id,"arrow-u-up-left")}
        <button type="button" class="primary" data-act="hb-confirm" data-id="${a.id}" ${over(a.cat,a.amount)?"disabled":""}>${icon("check")}通过并生成应付</button></div>`:""}
    </div>`;
  }
  pages.approvals=()=>{
    const status=currentStatus(), rows=byStatus(status), selected=approval(route.id);
    const page=F.paginate(rows,"费用审批",{sizes:[6,12,24],compact:true,selected,params:{status}});
    const a=selected||page.items[0];
    return head("费用审批", "审批通过后生成应付单，付款时登记实际支出",canWrite()?btn("发起申请","hb-apply","","plus","primary"):"")+
      `<div class="hb-review-grid">
        <section class="panel hb-queue">
          ${tabs("hb-stage",statuses.map(s=>[s,s+" "+byStatus(s).length]),status)}
          <div class="between row wrap hb-subtotal"><span>${status}合计</span><strong class="amount">${money(total(rows,x=>x.amount))}</strong></div>
          <div class="hb-scroller">${!rows.length? empty("暂无"+status+"申请"):page.items.map(x=>`
            <button type="button" class="hb-request" aria-pressed="${a===x}" data-act="hb-pick" data-id="${x.id}">
              <span class="hb-avatar">${esc(x.owner.slice(0,1))}</span>
              <span><b>${esc(x.title)}</b><small>${esc(x.owner)} · ${esc(x.dept)} · ${x.date.slice(5)}</small></span>
              <b class="amount">${money(x.amount)}</b>${icon(a===x?"check-circle":"caret-right",16)}
            </button>`).join("")}</div>${page.html}
        </section>
        <section class="panel hb-selected" id="hb-current" tabindex="-1">${a?approvalPanel(a):empty("切换状态以查看其他申请")}</section>
      </div>`;
  };
  actions["hb-stage"]=el=>go("approvals",{status:el.dataset.id},true);
  actions["hb-pick"]=el=>{
    go("approvals",{id:el.dataset.id},true);
    if (matchMedia("(max-width:760px)").matches) requestAnimationFrame(()=>document.getElementById("hb-current")?.focus());
  };
  actions["approval-detail"]=el=> {
    const a=approval(el.dataset.id);
    if(a)modal("费用申请",approvalPanel(a),"");
  };
  actions["hb-confirm"]=el=>{
    const a=approval(el.dataset.id);
    if(!canWrite()||a?.status!==pending||over(a.cat,a.amount))return;
    modal("复核应付信息",`<div class="stack">
      <strong>${esc(a.title)} · ${a.id}</strong><div class="hb-fields">
      ${pair("应付对象",esc(a.name))}${pair("应付金额",money(a.amount))}
      ${pair("占用科目",esc(a.cat))}${pair("通过后可用",money(remaining(a.cat)-a.amount))}</div>
      <form id="hb-confirm" data-id="${a.id}">${formField("约定付款日",`<input name="due" required type="date" value="${today}" min="${today}" max="2099-12-31">`)}</form>
      <span class="sm muted">确认后占用本月预算。实际付款请前往应收应付。</span>
    </div>`,submit("hb-confirm","确认通过"));
  };
  actions["hb-reject"]=el=>{
    const a=approval(el.dataset.id);
    if(!canWrite()||a?.status!==pending)return;
    modal("退回申请",`<form class="stack" id="hb-reject" data-id="${a.id}"><b>${esc(a.title)} · ${a.id}</b>
    ${formField("退回原因",'<textarea name="reason" required maxlength="120" rows="3" placeholder="请说明需要补充或更正的信息"></textarea>')}</form>`,submit("hb-reject","确认退回"));
  };

  // Reallocating the envelope only changes category limits. It never creates a posting.
  const currentCat=()=>cats.includes(route.cat)?route.cat:cats[0];
  const unassigned=()=>round(ceiling-total(cats,c=>db.budgets[c]));
  const room=cat=>round(unassigned()+db.budgets[cat]);
  const summaries=()=>{
    const used=total(cats,spent), pendingAmount=total(cats,committed);
    const allocated=total(cats,c=>db.budgets[c]);
    return `<div class="hb-summary">
      <section class="panel hb-cover">
        <svg aria-hidden="true" viewBox="0 0 240 220">${Array.from({length:44},(_,i)=>
          `<path d="M${-52+i*4} 222 L${145+i*3} ${i*5-55} L280 ${75+i*4}" stroke="var(--chart-${i<24?3:4})" opacity="${.3+i*.01}"/>`).join("")}</svg>
        <span class="row">${icon("wallet")}6 月预算总额</span><strong class="hb-hero-number amount">${money(ceiling)}</strong>
        <span>尚未分配　<b class="amount">${money(unassigned())}</b></span>
      </section>
      <section class="panel hb-ratio">
        <div class="between row wrap"><h2>预算执行</h2><span class="muted sm">已支付占分配额 ${num(used/allocated*100,1)}%</span></div>
        ${bar(used,pendingAmount,allocated)}
        <div class="hb-ratio-values">${pair("已支付",money(used))}${pair("待支付",money(pendingAmount))}${pair("科目可用",money(allocated-used-pendingAmount))}</div>
      </section></div>`;
  };
  const budgetData=cat=>[cat,db.budgets[cat],spent(cat),committed(cat),remaining(cat)];
  function editor(c) {
    const floor=locked(c), max=room(c), value=db.budgets[c], enabled=canWrite()&&max>=floor;
    const control=enabled?`<div class="hb-adjust">
      <label for="hb-value" class="muted sm">调整后分配额（元）</label>
      <input id="hb-value" name="amount" type="number" min="${floor}" max="${max}" step="0.01" value="${value.toFixed(2)}" required inputmode="decimal">
      <input aria-label="调整分配额" id="hb-range" type="range" step="0.01" value="${value}" min="${floor}" max="${max}">
      <div class="row wrap between sm muted"><span>下限 ${money(floor)}</span><span>上限 ${money(max)}</span></div>
      <div class="hb-preview" id="hb-trial" aria-live="polite">${trial(c,value)}</div>
      <button type="submit" id="hb-review" class="primary" disabled>${icon("calculator")}复核调整</button>
      </div>`:canWrite()?bad("剩余额度不足，请先从其他科目释放预算。"):tag("仅查看");
    return `<form class="panel hb-editor" data-id="${esc(c)}" id="hb-editor">
      <div class="between row wrap"><h2>${esc(c)} · ${canWrite()?"试算":"明细"}</h2>${tag("6 月","brand")}</div>
      <div class="hb-transfers">
        <button type="button" class="plain" data-act="hb-spent" data-id="${esc(c)}"><span>本月已付</span><b>${money(spent(c))}</b>${icon("arrow-up-right",16)}</button>
        <button type="button" class="plain" data-act="hb-unpaid" data-id="${esc(c)}"><span>已承诺待付</span><b>${money(committed(c))}</b>${icon("arrow-up-right",16)}</button>
      </div>${control}
    </form>`;
  }
  function trial(c,v) {
    if(!Number.isFinite(v)||v<locked(c)||v>room(c))return bad("额度需覆盖已付与待付，且不能超出可分配余额。");
    return `<div class="between row wrap sm"><span>调整后科目可用</span><strong>${money(v-locked(c))}</strong></div>
    <div class="between row wrap sm"><span>剩余未分配</span><strong>${money(room(c)-v)}</strong></div>`;
  }
  pages.budget=()=>{
    const current=currentCat();
    return head("预算管理","2026 年 6 月 · 已付支出与当月登记的待付金额共同占用预算",btn("导出预算","hb-bud-export","","download-simple"))+
      summaries()+`<div class="hb-budget-grid">
      <section class="panel hb-spending">
        <div class="panel-head"><h2>科目分配</h2><span class="muted sm">选择科目查看${canWrite()?"与试算":""}</span></div>
        <div class="hb-labels"><span>科目 / 占用进度</span><span>分配额</span><span>已付 / 待付</span><span>可用额度</span><span></span></div>
        ${cats.map(c=>{
          const [name,limit,paid,hold,available]=budgetData(c);
          return `<button class="hb-category" aria-pressed="${current===c}" type="button" data-act="hb-budget" data-id="${esc(name)}">
          <span><b>${esc(name)}</b>${bar(paid,hold,limit)}</span>
          <span><small>分配额</small>${money(limit)}</span>
          <span><small>已付 / 待付</small>${money(paid)}<em>${money(hold)}</em></span>
          <strong class="${available<0?"hb-alert":""}"><small>可用额度</small>${money(available)}</strong>
          ${icon(current===c?"check-circle":"caret-right",16)}</button>`;
        }).join("")}
        <div class="hb-key sm muted">横条依次表示已付、待付与剩余额度。试算不改动流水。</div>
      </section>${editor(current)}</div>`;
  };
  actions["hb-budget"]=el=>{
    const same=route.page==="budget";
    go("budget",{cat:el.dataset.id},same);
    if(same&&matchMedia("(max-width:900px)").matches)document.getElementById("hb-editor").scrollIntoView({block:"start"});
  };
  actions["hb-bud-export"]=()=>csv("6月预算",[["科目","分配额","已付","待付","可用"],...cats.map(budgetData)]);
  actions["hb-spent"]=el=>go("ledger",{cat:el.dataset.id,type:"out",from:month+"-01",to:today});
  actions["hb-unpaid"]=el=>go("bills",{type:"out",cat:el.dataset.id,status:"open"});
  actions["hb-save"]=el=>{
    if(!canWrite())return;
    const {id,amount,old}=el.dataset, next=Number(amount);
    if(!cats.includes(id)||!Number.isFinite(next)||next<locked(id)||next>room(id)||Number(old)!==db.budgets[id]||next===Number(old))return;
    db.budgets[id]=next;
    notify("调整预算",id,money(Number(old))+" → "+money(next));
  };

  document.addEventListener("change",e=>{
    if(e.target.id==="hb-category")go("bills",{type:entries().type,cat:e.target.value},true);
    if(e.target.closest("#hb-add"))updateLimit();
  });
  document.addEventListener("input",e=>{
    if(e.target.closest("#hb-add"))updateLimit();
    if(!["hb-range","hb-value"].includes(e.target.id))return;
    const form=e.target.form, c=form.dataset.id;
    const v=e.target.valueAsNumber;
    if(Number.isFinite(v))form.querySelector(e.target.id==="hb-range"?"#hb-value":"#hb-range").value=round(v);
    form.querySelector("#hb-trial").innerHTML=trial(c,v);
    form.querySelector("#hb-review").disabled=!form.checkValidity()||v===db.budgets[c];
  });
  document.addEventListener("submit",e=>{
    const form=e.target;
    if(!["hb-add","hb-pay","hb-confirm","hb-reject","hb-editor"].includes(form.id))return;
    e.preventDefault();
    if(!canWrite()||!form.isConnected||!form.reportValidity())return;
    if(form.id!=="hb-editor"&&!form.closest("dialog")?.open)return;
    const data=Object.fromEntries(new FormData(form));
    const {id,kind}=form.dataset;
    for(const k of Object.keys(data)){
      data[k]=data[k].trim();
      if(!data[k]){form.elements.namedItem(k)?.focus();return toast("请填写完整信息");}
    }
    const amount=Number(data.amount);
    if(form.id==="hb-pay"){
      const b=bill(id);
      if(!b||Number(form.dataset.due)!==open(b)||!open(b)||!amount||amount>open(b))return;
      const r=post({type:b.type,account:data.account,amount,name:b.name,cat:b.cat,note:"应"+label(b.type)+"核销",source:b.id});
      if(!r)return;
      b.paid=round(b.paid+amount);
      notify("登记"+label(b.type)+"款",id,r.id+" · "+money(amount));
    }else if(form.id==="hb-editor"){
      if(!cats.includes(id)||amount===db.budgets[id]||amount<locked(id)||amount>room(id))return;
      modal("复核预算调整",`<div class="stack"><h2>${esc(id)} · 6 月</h2>
        <div class="hb-fields">${pair("当前分配额",money(db.budgets[id]))}${pair("调整后",money(amount))}</div>${trial(id,amount)}
        <div class="sm muted">将改动本月科目分配，预算总额保持 ${money(ceiling)}。</div></div>`,
        btn("继续试算","close")+`<button type="button" data-act="hb-save" data-id="${esc(id)}" data-old="${db.budgets[id]}" data-amount="${amount}" class="primary">确认调整</button>`);
    }else if(form.id==="hb-confirm"||form.id==="hb-reject"){
      const a=approval(id);
      if(a?.status!==pending||a.billId)return;
      if(data.reason){a.status=rejected;a.reason=data.reason;}
      else {
        if(over(a.cat,a.amount))return toast("预算已变化，请重新核对");
        a.status=done;
        a.billId=ref("WL",db.bills);
        db.bills.unshift({id:a.billId,name:a.name,type:"out",amount:a.amount,cat:a.cat,due:data.due,paid:0,date:today});
      }
      a.updated=today;
      closeModal();
      log(a.status,id,a.billId||data.reason);
      go("approvals",{id},route.page==="approvals");
      toast(a.billId?"已通过，生成应付单 "+a.billId:"已退回申请");
    }else{
      if(!amount||amount<=0)return;
      if(kind!=="in"&&over(data.cat,amount))return toast("超出预算，请先调整科目额度");
      if(kind==="approval"){
        const no=ref("FY",db.approvals);
        db.approvals.unshift({...data,id:no,amount,status:pending,date:today});
        log("提交费用申请",no,data.title+" · "+money(amount));
        closeModal();go("approvals",{id:no},true);toast("申请已提交");
      }else{
        const no=ref("WL",db.bills);
        db.bills.unshift({...data,id:no,type:kind,amount,paid:0,date:today});
        log("登记应"+label(kind),no,data.name+" · "+money(amount));
        closeModal();go("bills",{type:kind,id:no},true);toast("往来单已登记");
      }
    }
  });
})();

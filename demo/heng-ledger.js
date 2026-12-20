// Accounts, cash journal and statement verification share the same posted rows.
(() => {
  const {db,ui,route,go,render,esc,money,num,icon,head,btn,tag,options,empty,
    modal,closeModal,toast,canWrite,log,balance,round,sum,post,csv,actions} = F;
  const bank = id => db.accounts.find(a=>a.id===id);
  const label = id => bank(id).name+' · '+bank(id).code;
  const accountOptions = () => db.accounts.map(a=>[a.id,label(a.id)]);
  const row = id => db.rows.find(r=>r.id===id);
  const signed = r => (r.type==='in'?'+':'−') + money(r.amount);
  const tone = r => r.type==='in'?'in':'out';
  const status = r => r.matched?tag('已对账','ok'):tag('待对账','warn');
  const flow = (all, type) => all.filter(r=>r.type===type);
  const add = account => canWrite()?btn('登记流水','new-row',account,'plus','primary'):'';
  const select = (key,title,values,cur=route[key])=>`<select name="${key}" aria-label="${title}">${options(values,cur||'')}</select>`;
  const pairs = entries=>`<dl class="jl-facts">${entries.map(([key,value])=>`<div><dt>${key}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
  const thisMonth = db.today.slice(0,7)+'-01';
  const txTable = (rows,compact=false) => rows.length?`<div class="table-wrap jl-table ${compact?'jl-short':''}"><table>
    <thead><tr><th>入账日期</th><th>交易对方 / 流水号</th>${compact?'':'<th>资金账户</th>'}<th>分类</th>
    <th class="right">收支金额（元）</th><th>对账状态</th><th class="right">操作</th></tr></thead>
    <tbody>${rows.map(r=>`<tr><td class="amount jl-date-cell">${esc(r.date)}</td>
      <td class="jl-name-cell"><div class="jl-party"><span class="jl-disc ${tone(r)}">${icon(r.type==='in'?'arrow-down-right':'arrow-up-right',16)}</span>
      <div><b>${esc(r.name)}</b><small>${esc(r.id)}</small></div></div></td>
      ${compact?'':`<td class="jl-acct-cell">${esc(label(r.account))}</td>`}<td class="jl-cat-cell">${esc(r.cat)}</td>
      <td class="amount right jl-amount-cell ${tone(r)}">${signed(r)}</td><td class="jl-status-cell">${status(r)}</td>
      <td class="right jl-detail-cell">${btn('详情','row-detail',r.id,'','link small')}</td></tr>`).join('')}</tbody>
    </table></div>`:empty('没有符合条件的流水');

  // Start each day's closing balance with the real account opening and all earlier postings.
  function chart(a, all) {
    const days=ui.jlDays||30;
    const dates=Array.from({length:days},(_,i)=>new Date(Date.parse(db.today)-(days-i-1)*86400000).toISOString().slice(0,10));
    const values=dates.map(day=>all.reduce((acc,r)=>r.date>day?acc:acc+(r.type==='in'?1:-1)*r.amount,a.opening));
    const lo=Math.min(...values), hi=Math.max(...values), span=hi-lo||1;
    const coords=values.map((v,i)=>[i*600/(days-1),hi===lo?65:116-102*(v-lo)/span]);
    const d='M'+coords.map(x=>x.join(',')).join(' L');
    const selected=Math.max(0,dates.indexOf(ui.jlDay||db.today));
    const axisValues=hi===lo?[lo]:[hi,(lo+hi)/2,lo];
    const positions=[0,1,2,3].map(n=>Math.round(n*(days-1)/3));
    return `<section class="panel jl-curve"><div class="panel-head wrap"><h2>账户余额走势</h2>
      <div class="tabs">${[7,30].map(n=>`<button type="button" data-act="jl-days" data-id="${n}" aria-pressed="${n===days}">近 ${n} 天</button>`).join('')}</div></div>
      <div class="jl-chart-pad">
      <div class="between wrap"><span class="sm muted">${dates[selected].slice(5).replace('-','/')} 日终余额　<b class="amount">${money(values[selected])}</b></span>
      ${btn('当日流水','jl-day-rows',dates[selected],'arrow-right','plain small')}</div>
      <div class="jl-graph"><div class="jl-axis">${axisValues.map(v=>`<span>${num(v,2)}</span>`).join('')}</div>
      <div class="jl-plot">
        <svg aria-hidden="true" viewBox="0 0 600 130" preserveAspectRatio="none">
          <defs><linearGradient id="jl-grad" x2="0%" y2="100%"><stop stop-color="var(--chart-3)" stop-opacity=".5"/><stop offset="1" stop-color="var(--chart-3)" stop-opacity=".02"/></linearGradient></defs>
          ${[14,65,116].map(y=>`<line x1="0" x2="600" y1="${y}" y2="${y}" stroke="var(--line)" stroke-dasharray="4 4"/>`).join('')}
          <path d="${d} L600,130 L0,130 Z" fill="url(#jl-grad)"/><path d="${d}" stroke="var(--accent)" fill="none" stroke-width="2.2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
        </svg>
        ${coords.map(([x,y],i)=>`<button type="button" title="${dates[i]} · ${money(values[i])}" aria-label="${dates[i]} 日终余额 ${money(values[i])}" aria-pressed="${selected===i}" style="--x:${x/6}%;--y:${y/1.3}%;--w:${100/(days-1)}%" data-act="jl-day" data-id="${dates[i]}"></button>`).join('')}
        <div class="jl-dates">${positions.map(i=>`<span>${dates[i].slice(5).replace('-','/')}</span>`).join('')}</div>
      </div></div></div></section>`;
  }
  const selectedAccount=()=>bank(route.account||route.id)||db.accounts[0];
  F.pages.accounts=()=>{
    const a=selectedAccount(), all=db.rows.filter(r=>r.account===a.id);
    const entries=all.filter(r=>r.date>=thisMonth);
    const income=sum(flow(entries,'in')),expense=sum(flow(entries,'out'));
    const unverified=all.filter(r=>!r.matched).length;
    return head('资金账户',`${db.accounts.length} 个账户 · 人民币余额合计 ${money(round(db.accounts.reduce((s,b)=>s+balance(b.id),0)))}`,add(a.id))+
      `<div class="jl-cards" role="group" aria-label="选择账户查看明细">${db.accounts.map((b,i)=>`<button type="button" class="jl-card" data-act="jl-bank" data-id="${b.id}" aria-pressed="${a===b}" style="--jl-hue:var(--chart-${i+2})">
        <svg class="jl-guilloche" viewBox="0 0 160 130" aria-hidden="true">${Array.from({length:22},(_,k)=>`<ellipse cx="108" cy="80" rx="87" ry="${23+i*4}" transform="rotate(${k*7+i*30} 115 75)"/>`).join('')}</svg>
        <span class="row">${icon('bank',19)}<b>${esc(b.name)}</b>${a===b?icon('check-circle',18):''}</span>
        <span class="sm">${esc(b.kind)}　•••• ${esc(b.code)}</span>
        <strong class="amount">${money(balance(b.id))}</strong>
      </button>`).join('')}</div>
      <div class="between wrap"><h2>${esc(label(a.id))} <span class="sm muted">账户明细</span></h2>${btn('查看全部流水','jl-all',a.id,'arrow-right','plain small')}</div>
      <div class="jl-bank-body">${chart(a,all)}
        <section class="panel"><div class="panel-head"><h2>本月收支</h2><span class="sm muted">6 月</span></div>
        <div class="jl-summary">${[['收入',income,'--accent'],['支出',expense,'--chart-2']].map(([name,value,color])=>`<div class="between"><span class="muted">${name}</span><b class="amount">${money(value)}</b></div>
        <div class="bar"><i style="width:${value/Math.max(income,expense,.01)*100}%;background:var(${color})"></i></div>`).join('')}
        <div class="between"><b>净流入</b><b class="amount">${money(round(income-expense))}</b></div>
        <button type="button" class="jl-recon-link" data-act="jl-recon-bank" data-id="${a.id}">${icon('seal-check',18)}银行对账 <span>${unverified?unverified+' 笔待对账':'已全部核对'}</span>${icon('caret-right',15)}</button></div></section>
      </div>
      <section class="panel"><div class="panel-head"><h2>最近流水</h2>${tag(all.length+' 笔')}</div>${txTable(all.slice(0,5),true)}</section>`;
  };
  actions['jl-bank']=b=>go('accounts',{account:b.dataset.id},true);
  actions['jl-all']=b=>go('ledger',{account:b.dataset.id});
  actions['jl-recon-bank']=b=>go('reconcile',{account:b.dataset.id});
  actions['jl-days']=b=>{ui.jlDays=Number(b.dataset.id);ui.jlDay=db.today;render()};
  actions['jl-day']=b=>{ui.jlDay=b.dataset.id;render()};
  actions['jl-day-rows']=b=>go('ledger',{account:selectedAccount().id,day:b.dataset.id});


  const categories = type => type==='in'?db.inCats:type==='out'?db.cats:[...db.inCats,...db.cats];
  function filtered() {
    const {q='',account,type,cat,matched,from,to,day,sort}=route;
    const result=db.rows.filter(r=>(!account||r.account===account)&&(!type||r.type===type)&&(!cat||r.cat===cat)
      &&(!route.party||r.name===route.party)&&(!day||r.date===day)&&(!from||r.date>=from)&&(!to||r.date<=to)
      &&(!matched||r.matched===(matched==='1'))
      &&(!q||[r.name,r.note,r.id,r.source,r.cat].join(' ').toLowerCase().includes(q.trim().toLowerCase())));
    if(sort==='old')return result.reverse();
    if(sort==='high'||sort==='low')return result.sort((a,b)=>(a.amount-b.amount)*(sort==='high'?-1:1));
    return result;
  }
  function changePage(params) {
    const {page,id,...current}=route;
    go('ledger',{...current,...params},true);
  }
  F.pages.ledger=()=>{
    const rows=filtered(),income=sum(flow(rows,'in')),expense=sum(flow(rows,'out'));
    const page=F.paginate(rows,'收支流水',{selected:row(route.id)});
    if(route.id&&row(route.id)&&ui.jlOpened!==route.id) {
      ui.jlOpened=route.id;
      const id=route.id;
      queueMicrotask(()=>{if(route.page==='ledger'&&route.id===id)detail(row(id))});
    } else if(!route.id) ui.jlOpened=null;
    return head('收支流水','人民币 · 按入账日核对交易',btn('导出明细','jl-export','','download-simple')+add(route.account||''))+
      `<div class="panel jl-totals">${[['收入',income,'arrow-down-right'],['支出',expense,'arrow-up-right'],['净流入',round(income-expense),'arrows-left-right']].map(([title,amount,glyph])=>`<div><span class="row muted sm">${icon(glyph,17)}筛选内${title}</span><strong class="amount">${money(amount)}</strong></div>`).join('')}</div>
      <section class="panel">
        <form id="jl-filter" class="toolbar jl-filter">
          <input name="q" type="search" aria-label="关键词" placeholder="对方、流水号或摘要" value="${esc(route.party||route.q||'')}" ${route.party?'title="按往来单位完整名称匹配，修改后可按关键词搜索"':''}>
          ${select('account','资金账户',[['','全部账户'],...accountOptions()])}
          ${select('type','收支方向',[['','全部收支'],['in','收入'],['out','支出']])}
          ${select('cat','交易分类',[['','全部分类'],...categories(route.type).map(k=>[k,k])])}
          ${select('matched','对账状态',[['','全部状态'],['0','待对账'],['1','已对账']])}
          <span class="row jl-range"><input type="date" name="from" aria-label="起始日期" value="${esc(route.from||route.day||'')}" max="${db.today}">至<input type="date" name="to" aria-label="截止日期" value="${esc(route.to||route.day||'')}" max="${db.today}"></span>
          <span class="row jl-buttons"><button type="submit" class="subtle">筛选</button>${btn('重置','jl-reset','','','plain')}</span>
        </form>
        <div class="between wrap jl-sort"><span class="muted sm">${route.party?'往来单位精确匹配 · ':''}共 ${rows.length} 笔 · 待对账 ${rows.filter(r=>!r.matched).length} 笔</span>
          ${select('sort','流水排序',[['new','日期从新到旧'],['old','日期从旧到新'],['high','金额从高到低'],['low','金额从低到高']])}
        </div>
        ${txTable(page.items)}${page.html}
      </section>`;
  };
  actions['jl-reset']=()=>go('ledger',{},true);
  actions['jl-export']=()=>{
    const rows=filtered();
    if(!rows.length)return toast('暂无可导出的流水');
    csv('收支流水',[['流水号','入账日期','资金账户','收支方向','交易对方','分类','人民币金额','摘要','对账状态','关联单号'],
      ...rows.map(r=>[r.id,r.date,label(r.account),r.type==='in'?'收入':'支出',r.name,r.cat,r.amount,r.note,r.matched?'已对账':'待对账',r.source||''])]);
  };
  function detail(r){
    if(!r)return;
    const asset=db.assets?.find(a=>a.source===r.id);
    const extra=asset?btn('查看资产','asset-detail',asset.id)
      :r.cat==='设备购置'&&r.type==='out'&&canWrite()&&actions['new-asset']?btn('登记资产','new-asset',r.id)
      :r.source&&db.bills?.some(b=>b.id===r.source)?btn('关联单据','bill-detail',r.source):'';
    modal('流水详情',`<div class="jl-receipt"><span>${esc(r.name)}</span>
      <strong class="amount ${tone(r)}">${signed(r)}</strong>${status(r)}</div>`+
      pairs([['流水号',esc(r.id)],['入账日期',r.date],['资金账户',esc(label(r.account))],['交易分类',esc(r.cat)],
        ['摘要',esc(r.note||'—')],['关联单号',esc(r.source||'—')]]),
      btn('关闭','close')+extra+btn(r.matched?'查看对账':'前往对账','jl-verify',r.id,'arrow-right','primary'));
  }
  actions['row-detail']=b=>detail(row(b.dataset.id));
  actions['jl-verify']=b=>go('reconcile',{id:b.dataset.id});
  actions['new-row']=b=>{
    if(!canWrite())return;
    modal('登记流水',`<form id="jl-add" class="form-grid">
      <label class="field">收支方向${select('type','收支方向',[['in','收入'],['out','支出']],route.type||'in')}</label>
      ${F.bankPicker('资金账户',b.dataset.id)}
      <label class="field">金额（元）<input type="number" name="amount" min=".01" max="999999999.99" step=".01" placeholder="0.00" inputmode="decimal" required></label>
      <label class="field">入账日期<input type="date" name="date" min="2026-01-01" max="${db.today}" value="${db.today}" required></label>
      <label class="field">交易对方<input name="name" placeholder="公司或个人名称" maxlength="48" required></label>
      <label class="field">分类${select('cat','交易分类',categories(route.type||'in').map(k=>[k,k]),route.cat||'')}</label>
      <label class="field full">摘要<input name="note" maxlength="80" placeholder="选填，记录款项用途"></label>
      <div class="full sm muted">登记后立即更新账户余额，此笔交易进入待对账队列。</div>
      <div class="full sm jl-error" role="alert"></div>
    </form>`,btn('取消','close')+'<button type="submit" form="jl-add" class="primary">确认登记</button>');
  };
  document.addEventListener('change',({target:t})=>{
    if(t.matches('.jl-sort select')) changePage({sort:t.value,p:'1'});
    if(t.matches('#jl-filter [name=type],#jl-add [name=type]')){
      const items=categories(t.value).map(k=>[k,k]);
      if(t.form.id==='jl-filter')items.unshift(['','全部分类']);
      t.form.elements.cat.innerHTML=options(items,'');
    }
  });
  document.addEventListener('submit',e=>{
    const form=e.target;
    if(!['jl-add','jl-filter'].includes(form.id))return;
    e.preventDefault();
    const data=Object.fromEntries(new FormData(form));
    if(form.id==='jl-filter'){
      if(data.from&&data.to&&data.from>data.to)return toast('起始日期不能晚于截止日期');
      if(route.sort)data.sort=route.sort;
      if(route.party && route.party===data.q){ data.party=data.q;delete data.q; }
      go('ledger',Object.fromEntries(Object.entries(data).filter(([k,v])=>v)),true);
      return;
    }
    if(!canWrite()||!form.isConnected)return;
    const error=msg=>{form.querySelector('.jl-error').textContent=msg};
    data.amount=Number(data.amount);
    data.name=data.name.trim();
    data.note=data.note.trim();
    if(!data.name)return error('请填写交易对方');
    if(!categories(data.type).includes(data.cat)||!bank(data.account))return error('请检查账户和交易分类');
    if(data.type==='out'&&data.amount>balance(data.account))return error('支出金额超过账户余额');
    const r=post({...data,source:''});
    if(!r)return error('登记失败，请核对金额、日期和余额');
    log('登记流水',r.id,label(r.account)+' · '+signed(r));
    closeModal();render();toast('已登记流水 · '+r.id);
  });


  // Simulated statement receipts are evidence only. Matching never inserts a second posting.
  const slips=new Map();
  function receive(r,split=false){
    if(!r||slips.has(r.id))return;
    const first=round(r.amount*.6);
    const parts=split&&first>0&&first<r.amount?[first,round(r.amount-first)]:[r.amount];
    slips.set(r.id,parts.map((amount,i)=>({
      id:'BK'+r.id.slice(2)+'-'+(i+1),account:r.account,date:r.date,name:r.name,type:r.type,amount
    })));
  }
  let unmatched=0;
  for (const r of db.rows) {
    if(r.matched) receive(r);
    else if(++unmatched!==3)receive(r,unmatched===2||unmatched===5);
  }
  function queue(){
    const target=row(route.id);
    const account=target?.account&&route.account&&target.account!==route.account?'':route.account;
    const all=db.rows.filter(r=>!account||r.account===account);
    const done=target?target.matched:route.matched==='1';
    const list=all.filter(r=>r.matched===done);
    const page=F.paginate(list,'银行对账',{sizes:[7,14,28],compact:true,base:0,selected:target,
      params:{account,matched:done?'1':'0'}});
    return {all,visible:page.items,pager:page.html,done,selected:target||page.items[0],account};
  }
  const picks=new Map();
  function evidence(r){
    const candidates=slips.get(r.id)||[];
    const selected=r.matched?candidates:candidates.filter((s,i)=>picks.get(r.id)?.has(s.id)??i===0);
    const diff=round(r.amount-sum(selected));
    const valid=diff===0&&selected.length&&selected.every(s=>s.account===r.account&&s.type===r.type&&s.name===r.name&&s.date===r.date);
    return {candidates,selected,diff,valid};
  }
  function compare(r){
    const {candidates,selected,diff,valid}=evidence(r);
    return `<div class="stack">
      <section class="panel">
        <div class="panel-head wrap"><h2>${esc(r.name)} · ${r.type==='in'?'收入':'支出'}</h2>${status(r)}</div>
        <div class="jl-compare">
          <div><div class="between wrap"><h3>账面流水</h3>${btn(r.id,'row-detail',r.id,'','link small')}</div>
            <strong class="amount">${signed(r)}</strong>
            ${pairs([['入账日',r.date],['交易账户',esc(label(r.account))],['分类',esc(r.cat)],['摘要',esc(r.note||'—')]])}
          </div>
          <div><div class="between wrap"><h3>银行回单</h3><span class="muted sm">${candidates.length} 笔</span></div>
            ${candidates.length?`<p class="sm muted">${esc(label(r.account))} · ${esc(r.name)}</p>
            ${candidates.map(s=>`<label class="jl-slip">
              <input type="checkbox" data-slip="${esc(s.id)}" ${selected.includes(s)?'checked':''} ${r.matched||!canWrite()?'disabled':''}>
              <span><b class="amount">${signed(s)}</b><small>${s.date} · ${esc(s.id)}</small></span>
            </label>`).join('')}`:`<p class="muted">尚无银行回单，暂不能对账。</p>${canWrite()?btn('模拟接收回单','jl-receive',r.id,'arrows-clockwise'):''}`}
          </div>
        </div>
        <div class="jl-verdict">
          <div><b>${valid?icon('check-circle',18):icon('warning-circle',18)} ${valid?'账面与回单一致':'未抵金额 '+money(diff)}</b>
          <small>${!valid&&candidates.length?'勾选同笔交易的全部回单，核对合计金额。':r.matched?'已完成核对，账面金额未变。':valid?'已选 '+selected.length+' 笔回单，合计 '+money(sum(selected)):'等待银行回单'}</small></div>
          ${canWrite()&&!r.matched?`<button type="button" data-act="jl-match" data-id="${esc(r.id)}" class="primary" ${valid?'':'disabled'}>${icon('check',16)}确认对账</button>`:''}
        </div>
      </section></div>`;
  }
  F.pages.reconcile=()=>{
    const {all,visible,pager,done,selected,account}=queue();
    const count=all.filter(r=>r.matched).length;
    const pending=all.length-count;
    const pct=all.length?Math.floor(count*1000/all.length)/10:0;
    return head('银行对账','核对账面流水与模拟银行回单 · 全部账期',select('jl-account','选择对账账户',[['','全部账户'],...accountOptions()],account||''))+
      `<div class="panel jl-review">
        <div><span class="muted sm">核对进度</span><strong class="amount">${count} / ${all.length} 笔</strong>
          <div class="bar"><i style="width:${pct}%;background:var(--accent)"></i></div></div>
        ${[['待对账',pending],['多笔回单',all.filter(r=>!r.matched&&slips.get(r.id)?.length>1).length],['缺少回单',all.filter(r=>!r.matched&&!slips.has(r.id)).length]].map(([k,n])=>`<div><span class="muted sm">${k}</span><strong class="amount">${n} <small>笔</small></strong></div>`).join('')}
      </div>
      <div class="jl-match-grid">
        <aside class="panel"><div class="tabs">
          ${['待对账','已对账'].map((t,i)=>`<button type="button" data-act="jl-tab" data-id="${i}" aria-pressed="${Boolean(i)===done}">${t} ${i?count:pending}</button>`).join('')}</div>
          <div class="jl-tasks">${visible.map(r=>`<button type="button" data-act="jl-select" data-id="${esc(r.id)}" aria-pressed="${r===selected}">
            <span><b>${esc(r.name)}</b><small>${r.date.slice(5).replace('-','/')} · ${esc(bank(r.account).code)}</small></span>
            <span><b class="amount">${signed(r)}</b><small>${r.matched?'已对账':!slips.has(r.id)?'缺少回单':slips.get(r.id).length>1?'多笔回单':'单笔回单'}</small></span>${icon('caret-right',14)}</button>`).join('')||empty(done?'还没有对账记录':'当前范围已全部对账')}</div>
          ${pager}
        </aside>
        ${selected?compare(selected):''}
      </div>`;
  };
  const move=params=>go('reconcile',{account:queue().account||'',...params},true);
  actions['jl-tab']=b=>move({matched:b.dataset.id});
  actions['jl-select']=b=>{
    move({id:b.dataset.id});
    const active=document.querySelector('.jl-tasks [aria-pressed=true]');
    if(active) {
      active.focus({preventScroll:true});
      const holder=active.parentElement;
      if(holder.scrollHeight>holder.clientHeight)holder.scrollTop=active.offsetTop-holder.offsetTop;
    }
  };
  document.addEventListener('change',({target:t})=>{
    if(t.matches('select[name=jl-account]'))move({account:t.value});
    if(!t.matches('[data-slip]')||!canWrite())return;
    const r=queue().selected;
    if(!r||r.matched)return;
    picks.set(r.id,new Set([...document.querySelectorAll('[data-slip]:checked')].map(b=>b.dataset.slip)));
    render();
    document.querySelector('[data-slip="'+CSS.escape(t.dataset.slip)+'"]')?.focus({preventScroll:true});
  });
  actions['jl-receive']=b=>{
    const r=row(b.dataset.id);
    if(!canWrite()||!r||r.matched||slips.has(r.id))return;
    receive(r);log('接收回单',r.id,'模拟银行回单');render();toast('已接收模拟回单');
  };
  actions['jl-match']=b=>{
    const r=row(b.dataset.id);
    if(!canWrite()||!r||r!==queue().selected||r.matched||!evidence(r).valid)return;
    r.matched=true;
    log('确认对账',r.id,label(r.account)+' · '+signed(r));
    picks.delete(r.id);
    move({matched:'0'});toast(r.id+' 已完成对账');
  };
})();

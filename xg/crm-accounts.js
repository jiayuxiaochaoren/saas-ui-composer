// A single customer key joins the selected queue row, profile, pipeline, receipts and history.
(() => {
  const { db, ui, route, pages, actions, head, btn, tag, options, empty, icon, esc, money, sum,
    modal, closeModal, canWrite, go, render, log, toast, csv } = C;
  const $ = s => document.querySelector(s);
  const related = (rows, id) => rows.filter(r => r.customer === id);
  const unique = list => [...new Set(list.filter(Boolean))];
  const levels = ['A', 'B', 'C'];
  const states = ['待联系', '跟进中', '已转化', '无效'];
  const closed = l => ['已转化','无效'].includes(l.status);
  const statusTag = s => tag(s, ({'待联系':'warn','跟进中':'brand','已转化':'ok'})[s]);
  const grade = l => tag(l+' 级', l === 'A' ? 'brand' : '');
  const glyph = (label, act, id, name) => `<button type="button" class="plain square" data-act="${act}" data-id="${esc(id)}" aria-label="${esc(label)}" title="${esc(label)}">${icon(name,17)}</button>`;
  const write = (...args) => ui.read ? '' : btn(...args);
  const initials = p => {
    const tone=Array.from(p.id).reduce((n,c)=>n+c.codePointAt(0),0)%3;
    return `<span class="ac-initial ac-tone-${tone}" aria-hidden="true">${esc([...p.name].slice(-2).join(''))}</span>`;
  };
  const owner = n => `<span class="row ac-owner">${C.avatar(n,24)}${esc(n)}</span>`;
  const searchRows = (rows, fields) => {
    const query = (route.q || '').trim().toLowerCase();
    return rows.filter(r => fields(r).some(value => String(value ?? '').toLowerCase().includes(query)));
  };
  const filters = () => ({q:route.q, level:route.level, status:route.status, source:route.source, primary:route.primary, customer:route.customer});
  // Keep CRM field names, row keys and action hooks on the library's native controls.
  function accountControl(id, props, bind) {
    const template=document.createElement('template');
    template.innerHTML=Kit.render(id,props);
    bind(template.content.firstElementChild);
    return template.innerHTML;
  }
  const accountTable = (region,label,rows,columns) => accountControl('ui-table',{region,label,rows,columns},table=>{
    table.classList.add(region==='leads'?'ac-leads':'ac-addresses');
    for(const row of table.tBodies[0].rows){
      row.dataset[region==='leads'?'lead':'contact']=row.dataset.id;
      if(route.id===row.dataset.id)row.classList.add('ac-current');
    }
  });
  const search = (hint, fields='') => {
    if(ui.library){
      const [first,...others]=[fields].flat();
      const controls=accountControl('ui-filters',{
        region:'filters',search:{region:'search',id:'ac-q',value:route.q||'',label:hint,placeholder:hint},
        select:first,resetLabel:Object.values(filters()).some(Boolean)?'重置':''
      },bar=>{
        const label=bar.querySelector('label'), input=label.querySelector('input');
        input.name='q';input.maxLength=64;
        const find=document.createElement('div');
        find.className='ac-find';label.replaceWith(find);find.append(label);
        find.insertAdjacentHTML('beforeend',`<button class="small plain" aria-label="搜索" type="submit">${icon('arrow-right',16)}</button>`);
        const reset=bar.querySelector('[data-shop=reset]');
        if(reset){reset.className='link small';reset.dataset.act='ac-reset'}
        for(const item of others)bar.querySelector('select:last-of-type').insertAdjacentHTML('afterend',Kit.render('ui-select',item));
        for(const el of bar.querySelectorAll('select'))el.name=el.dataset.region;
        bar.classList.add('ac-search');
      });
      return `<form id="ac-search">${controls}</form>`;
    }
    return `<form class="ac-search" id="ac-search">
    <div class="ac-find">${icon('magnifying-glass',17)}<input type="search" name="q" id="ac-q" maxlength="64" value="${esc(route.q)}" placeholder="${hint}" aria-label="${hint}">
    <button class="small plain" aria-label="搜索" type="submit">${icon('arrow-right',16)}</button></div>${fields}
    ${Object.values(filters()).some(Boolean) ? btn('重置','ac-reset','','arrow-counter-clockwise','link small') : ''}</form>`;
  };
  const select = (name, label, pairs) => {
    if(ui.library){
      const choices=[['',label],...pairs].map(pair=>Array.isArray(pair)
        ? {value:pair[0],label:pair[1]} : {value:pair,label:pair});
      return {region:name,id:'ac-'+name,label,choices,value:route[name]||''};
    }
    return `<select id="ac-${name}" name="${name}" aria-label="${label}">${options([['',label],...pairs],route[name])}</select>`;
  };
  function submitSearch() {
    const params = Object.fromEntries(new FormData($('#ac-search')));
    go(route.page, { ...filters(), ...params, q:params.q.trim() }, true);
  }
  document.addEventListener('submit', e => {
    if(e.target.id !== 'ac-search') return;
    e.preventDefault();
    submitSearch();
  });
  document.addEventListener('change', e => {
    if(e.target.matches('#ac-search select')) submitSearch();
  });
  actions['ac-reset'] = () => go(route.page,{},true);
  const noMatch = () => empty('当前范围暂无匹配记录',Object.values(filters()).some(Boolean) ? btn('清空筛选','ac-reset') : '');
  const input = (label,name,value='',extra='',full=false) =>
    `<label class="field${full?' full':''}">${label}<input name="${name}" value="${esc(value)}" ${extra}></label>`;
  const picker = (label,name,pairs,v) =>
    `<label class="field">${label}<select name="${name}" required>${options(pairs,v)}</select></label>`;
  const notes = (label, v='',required=false) =>
    `<label class="field full">${label}<textarea rows="3" name="note" maxlength="400" ${required?'required':''}>${esc(v)}</textarea></label>`;
  function editor(title,body,submit,save) {
    if(!canWrite()) return;
    modal(title,`<form id="ac-editor" class="form-grid">${body}</form>`,
      btn('取消','close') + `<button type="submit" class="primary" form="ac-editor">${submit}</button>`);
    const form=$('#ac-editor');
    form.onsubmit=e=>{
      e.preventDefault();
      if(!canWrite()) return;
      const data=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
      const missing=[...form.querySelectorAll('[required]')].find(el=>!data[el.name]);
      const issue=missing?'请填写'+missing.parentElement.firstChild.textContent:save(data);
      if(issue && form.isConnected) {
        $('#dialog .notice').textContent=issue;
        $('#dialog .notice').scrollIntoView({block:'nearest'});
        missing?.focus({preventScroll:true});
      }
    };
  }
  const invalidPhone = p => !/^\+?[\d(][\d() -]{5,22}$/.test(p) || p.replace(/\D/g,'').length < 7;
  const phoneField = v => input('联系电话','phone',v,'type="tel" required maxlength="23"');
  const same = (a,b) => a.replace(/\s/g,'').toLowerCase()===b.replace(/\s/g,'').toLowerCase();
  const companyFields = (r,lead=false) =>
    input('企业名称','name',r.name,'required autofocus maxlength="48"',true) +
    (lead ? input('联系人','contact',r.contact,'required maxlength="20"') + phoneField(r.phone) : '') +
    input('所在城市','city',r.city,'required maxlength="20"') + input('所属行业','industry',r.industry,'required maxlength="24"') +
    input('获取来源','source',r.source || '主动开发','required maxlength="20" list="ac-sources"') +
    `<datalist id="ac-sources">${options(unique([...db.customers,...db.leads].map(x=>x.source)))}</datalist>` +
    picker('负责人','owner',db.owners,r.owner || ui.owner || db.owners[0]);
  const event = (id,note,by) => db.activities.unshift({id:C.id('A'),customer:id,deal:'',date:db.today,
    time:new Date().toTimeString().slice(0,5),owner:by,type:'系统',note});
  function finish(action,id,note,page,params) {
    closeModal();
    log(action,id,note);
    if(page) go(page,params);
    else render();
    toast(action+'成功');
  }

  C.editCustomer = (id='') => {
    const current=id&&C.company(id);
    if(id&&!current) return toast('未找到客户');
    const r=current||{};
    editor(id?'编辑客户':'新建客户',companyFields(r)+
      picker('客户等级','level',levels,r.level || 'B') +
      (id ? '<p class="full muted sm">更换负责人将一并移交在谈商机、待办和合同。历史跟进仍保留原记录人。</p>':'')+
      notes('客户备注',r.note),'保存客户', data=>{
        if(db.customers.some(x=>x.id!==id&&same(x.name,data.name))) return '该企业已有客户档案，请核对名称。';
        if(id && data.owner!==r.owner) {
          for(const items of [db.deals.filter(x=>x.stage<4),db.tasks.filter(x=>!x.done),db.contracts]) {
            for(const item of related(items,id)) item.owner=data.owner;
          }
          event(id,`负责人由${r.owner}变更为${data.owner}`,data.owner);
        }
        if(id) Object.assign(r,data);
        else {
          Object.assign(r,data,{id:C.id('C'),created:db.today});
          db.customers.unshift(r);
          event(r.id,'新建客户档案',r.owner);
        }
        finish(id?'编辑客户':'新建客户',r.id,r.name,'customers',{id:r.id});
      });
  };
  actions['ac-customer'] = b => C.editCustomer(b.dataset.id);
  actions['ac-open'] = b => go('customers',{id:b.dataset.id});
  actions['ac-pick'] = b => {
    const scroll=$('.ac-rows').scrollTop;
    go('customers',{...filters(),id:b.dataset.id});
    const selected=$('.ac-rows [aria-pressed=true]');
    if(!selected) return;
    const list=$('.ac-rows');
    list.scrollTop=scroll;
    if(selected.offsetTop<list.scrollTop || selected.offsetTop+selected.offsetHeight>list.scrollTop+list.clientHeight)
      list.scrollTop=selected.offsetTop-Math.round(list.clientHeight/2);
    const sameButton=document.getElementById(b.id);
    const target=sameButton?.offsetWidth&&!sameButton.disabled?sameButton:$('#ac-heading');
    target?.focus({preventScroll:true});
  };
  actions['ac-back'] = () => {
    const key=route.id;
    go('customers',{...filters(),pick:key});
    const item=document.getElementById('ac-item-'+key);
    item?.scrollIntoView({block:'nearest',behavior:'instant'});
    item?.focus({preventScroll:true});
  };
  actions['ac-deal'] = b => C.editDeal(b.dataset.id);
  actions['ac-inspect'] = b => C.deal(b.dataset.id);
  actions['ac-bill'] = b => go('contracts',{id:b.dataset.id});
  actions['ac-follow'] = b => C.follow(b.dataset.id);
  actions['ac-task'] = b => C.newTask(b.dataset.id);
  actions['ac-schedule'] = b => go('tasks',{id:b.dataset.id});
  actions['ac-people'] = b => go('contacts',{customer:b.dataset.id});
  const customerRows = () => searchRows(C.scope(db.customers),c=>[c.name,c.city,c.industry,...related(db.contacts,c.id).map(x=>x.name)])
    .filter(c=>!route.level||c.level===route.level);
  const step = (rows,at,d) => `<button class="square" aria-label="${d===1?'下一家':'上一家'}客户" id="ac-step-${d}" data-act="ac-pick" data-id="${esc(rows[at+d]?.id)}" ${!rows[at+d]?'disabled':''}>${icon(d===1?'caret-right':'caret-left',16)}</button>`;
  const timeline = (c) => {
    const glyphs={电话:'phone',拜访:'map-pin',邮件:'envelope',微信:'chat-text',会议:'users',系统:'clock'};
    const list=related(db.activities,c.id).sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time));
    return `<section class="panel ac-history"><div class="panel-head"><h2>跟进时间线 <small class="muted">${list.length}</small></h2>${write('记录跟进','ac-follow',c.id,'note-pencil','small')}</div>
      ${list.length?`<ol class="ac-timeline">${list.map(a=>{
        const d=db.deals.find(d=>d.id===a.deal&&d.customer===c.id);
        return `<li><span class="ac-event">${icon(glyphs[a.type]||'note',16)}</span><div>
          <div class="between wrap"><b>${esc(a.type)} · ${esc(a.owner)}</b><span class="muted sm">${a.date===db.today?'今天':esc(a.date)} ${esc(a.time)}</span></div>
          <p>${esc(a.note)}</p>${d?btn(d.title,'ac-inspect',d.id,'briefcase','link small'):''}</div></li>`;
      }).join('')}</ol>`:empty('暂无跟进记录')}</section>`;
  };
  function portfolio(c,rows,at) {
    const deals=related(db.deals,c.id),open=deals.filter(x=>x.stage<4);
    const contracts=related(db.contracts,c.id);
    const people=related(db.contacts,c.id).sort((a,b)=>Number(b.primary)-Number(a.primary));
    const next=C.next(c.id);
    const linked=next && deals.find(d=>d.id===next.deal);
    const total=sum(contracts), paid=C.round(contracts.reduce((v,r)=>v+C.paid(r.id),0));
    const due=next && next.date<db.today;
    const identity = `<div class="between wrap"><div class="row">${C.logo(c.id,48)}
      <div><div class="row wrap"><h2 id="ac-heading" tabindex="-1" aria-live="polite">${esc(c.name)}</h2>${grade(c.level)}</div>
      <p class="muted sm">${esc([c.city,c.industry,c.source].filter(Boolean).join(' · '))}</p></div></div>
      <div class="row">${write('编辑资料','ac-customer',c.id,'pencil-simple','small')}
        <span class="muted sm">${at+1} / ${rows.length}</span>${step(rows,at,-1)}${step(rows,at,1)}</div></div>`;
    const totals = `<div class="ac-totals"><div><small>在谈商机 · ${open.length} 笔</small><b>${money(sum(open))}</b></div>
        <div><small>签约总额 · ${contracts.length} 份</small><b>${money(total)}</b></div>
        <div><small>累计回款</small><b>${money(paid)}</b></div>
        <div><small>待收金额</small><b>${money(C.round(total-paid))}</b></div></div>`;
    const byline = `<div class="row wrap ac-byline">${owner(c.owner)}<span class="sm muted">${esc(c.created)} 建档</span>${c.note?`<span class="ac-note">${esc(c.note)}</span>`:''}</div>`;
    const h = `<section class="panel ac-summary">
      ${identity}
      ${totals}
      ${byline}</section>`;
    const agenda = `<article class="panel ac-agenda${due?' late':''}">
      <div class="ac-plan row">
        <span class="ac-date">${next?`<small>${Number(next.date.slice(5,7))} 月</small><b>${Number(next.date.slice(-2))}</b>`:icon('calendar-plus',24)}</span>
        <div><div class="row wrap"><h2>下次跟进</h2>${next?tag(due?'已逾期':next.date===db.today?'今天':'已安排',due?'bad':'brand'):''}
          ${next?`<span class="sm muted">${esc(next.time+' · '+next.owner)}</span>`:''}</div>
        <h3>${esc(next?.title||'尚未安排')}</h3></div>
      </div>
      ${linked?`<button class="plain ac-context" data-act="ac-inspect" data-id="${esc(linked.id)}">
        ${icon('briefcase',16)}<span>${esc(linked.title)}</span>${tag(db.stages[linked.stage])}<b>${money(linked.amount)}</b>${icon('caret-right',14)}</button>`:''}
      <div class="row wrap ac-plan-actions">${next?btn('查看待办','ac-schedule',next.id,'arrow-up-right','small'):''}${write('安排跟进','ac-task',c.id,'calendar-plus','small')}</div>
    </article>`;
    // Prefer the deal tied to the next appointment, then the nearest open signing.
    const focus=ui.library && (open.find(d=>d.id===next?.deal) ||
      open.slice().sort((a,b)=>a.due.localeCompare(b.due))[0]);
    const activeDeal=focus ? `<div class="ac-active-deal">${Kit.slot('live-deal',{
      deal:{id:focus.id,client:c.name,topic:focus.title,amount:focus.amount,stage:focus.stage},
      stages:db.stages.slice(0,5),
      onEvent(type,{id}){if(type==='select' && id===focus.id) C.deal(id);}
    },'active-deal')}<div class="ac-signing sm muted">${icon('calendar-blank',15)}预计签约 ${esc(focus.due)}</div></div>`:'';
    const remainingDeals=focus?deals.filter(d=>d!==focus):deals;
    const pipeline = `<section class="panel ac-deals"><div class="panel-head"><h2>关联商机 <small class="muted">${deals.length}</small></h2>${write('新建商机','ac-deal',c.id,'plus','small')}</div>
      ${activeDeal}<div class="ac-related">${deals.length?remainingDeals.map(d=>`<button data-act="ac-inspect" data-id="${esc(d.id)}">
        <span class="ac-key"><b>${esc(d.title)}</b><small>${d.closed?'结案':'预计签约'} ${esc(d.closed||d.due)}</small></span>
        <span aria-hidden="true" class="ac-stage ${d.stage===5?'lost':''}">${[0,1,2,3,4].map(n=>`<i class="${d.stage!==5&&n<=d.stage?'filled':''}"></i>`).join('')}</span>
        ${tag(db.stages[d.stage],d.stage===4?'ok':d.stage===5?'':'brand')}<strong>${money(d.amount)}</strong>${icon('caret-right',15)}</button>`).join(''):empty('暂无关联商机')}</div></section>`;
    const receipts = contracts.length ? `<section class="panel ac-receipts"><div class="panel-head"><h2>合同与回款 <small class="muted">${contracts.length}</small></h2></div><div class="ac-related">${contracts.map(r=>{
      const left=C.remaining(r);
      return `<button data-act="ac-bill" data-id="${esc(r.id)}">
        <span class="ac-key"><b>${esc(r.title)}</b><small>${esc(r.id)} · ${esc(r.signed)}</small></span>
        <span class="bar"><i style="width:${r.amount?100*C.paid(r.id)/r.amount:0}%"></i></span>
        ${tag(!left?'已结清':r.due<db.today?'已逾期':'待回款',!left?'ok':r.due<db.today?'bad':'warn')}
        <span class="ac-cash"><strong>已收 ${money(C.paid(r.id))}</strong>${left?`<small>待收 ${money(left)}</small>`:''}</span>${icon('arrow-up-right',15)}</button>`;
    }).join('')}</div></section>` : '';
    const directory = `<section class="panel ac-contacts"><div class="panel-head"><h2>联系人 <small class="muted">${people.length}</small></h2><div class="row">${people.length?btn('通讯录','ac-people',c.id,'arrow-up-right','small link'):''}${write('添加','ac-add-person',c.id,'plus','small')}</div></div>
      <div class="ac-list">${people.length?people.map(p=>`<div class="row">${initials(p)}<div><div class="row wrap"><b>${esc(p.name)}</b>${p.primary?tag('首要','brand'):''}<span class="sm muted">${esc(p.title)}</span></div>
      <p class="sm">${esc(p.phone)}</p></div>${ui.read?'':glyph('编辑'+p.name,'ac-edit-person',p.id,'pencil-simple')}</div>`).join(''):empty('暂无联系人')}</div></section>`;
    if(ui.library) return `<article class="ac-case ac-profile" data-customer="${esc(c.id)}">
      <div class="ac-return">${btn('客户列表','ac-back','','arrow-left','small')}</div>
      <section class="panel ac-summary">${identity}${byline}
        <div class="ac-priorities">${agenda}${totals}</div>
      </section>
      <div class="ac-evidence ac-columns">
        <div class="panel ac-journal">${timeline(c)}${directory}</div>
        <div class="panel ac-transactions">${pipeline}${receipts}</div>
      </div>
    </article>`;
    return `<article class="ac-case" data-customer="${esc(c.id)}"><div class="ac-return">${btn('客户列表','ac-back','','arrow-left','small')}</div>
      <div class="ac-overview">${h}${agenda}</div>
      <div class="ac-evidence">${pipeline}${timeline(c)}${receipts}${directory}</div></article>`;
  }
  pages.customers = () => {
    const rows=customerRows(), selected=route.id||route.pick;
    const page=C.paginate(rows,{key:'customers',label:'客户',filter:filters(),selected,sizes:[8,16,24],compact:true});
    const at=selected?rows.findIndex(c=>c.id===selected):page.start, shown=rows[at];
    return head('客户档案',`${ui.owner||'团队'} · ${rows.length} 家客户`,btn('导出','ac-export','','download-simple')+write('新建客户','ac-customer','','plus','primary'))+
      `<div class="ac-wrap"><div class="ac-grid ${route.id&&shown?'ac-chosen':''}">
        <section class="panel ac-queue">${search('搜客户',select('level','全部等级',levels.map(l=>[l,l+' 级'])))}
        <div class="ac-rows">${page.rows.map(c=>{
          const next=C.next(c.id);
          return `<button aria-pressed="${shown===c}" data-act="ac-pick" data-id="${esc(c.id)}" id="ac-item-${esc(c.id)}">
          ${C.logo(c.id,36)}<span><b>${esc(c.name)}</b><small>${esc([c.city,c.industry,c.owner].filter(Boolean).join(' · '))}</small></span>
          <span>${grade(c.level)}${next&&next.date<db.today?'<small>已逾期</small>':''}</span></button>`;
        }).join('')||noMatch()}</div>${page.html}</section>
        ${shown?portfolio(shown,rows,at):route.id?empty('该客户不在当前列表内',btn('查看全部客户','ac-reset')):''}</div></div>`;
  };
  C.after.push(()=>{
    if(route.page!=='customers') return;
    const list=$('.ac-rows'),active=$('.ac-rows [aria-pressed=true]');
    if(active && list.offsetHeight && active.offsetTop+active.offsetHeight>list.clientHeight) {
      list.scrollTop=active.offsetTop-Math.round(list.clientHeight/2);
    }
  });

  // One primary contact per customer. Promoting a new one keeps all other fields intact.
  function editPerson(customer='',id='') {
    const p=db.contacts.find(x=>x.id===id);
    if(id&&!p) return toast('未找到联系人');
    const companies=C.scope(db.customers);
    const target=p?.customer||customer||companies[0]?.id;
    if(target&&!C.company(target)) return toast('未找到客户');
    if(!target) return toast('请先新建客户');
    const fixed=customer||id;
    editor(p?'编辑联系人':'添加联系人',
      (fixed?`<div class="row full">${C.logo(target,32)}<strong>${esc(C.company(target).name)}</strong></div>`:
        `<label class="field full">所属客户<select required name="customer">${options(companies.map(c=>[c.id,c.name]),target)}</select></label>`) +
      input('姓名','name',p?.name,'required autofocus maxlength="20"') + input('职务','title',p?.title,'required maxlength="26"') +
      phoneField(p?.phone) + input('电子邮箱（选填）','email',p?.email,'type="email" maxlength="88"') +
      `<label class="row full"><input type="checkbox" name="primary" ${p?.primary?'checked disabled':''}>设为首要联系人</label>
      <p class="full sm muted">每家客户只设一位首要联系人。添加首位联系人时自动设为首要。</p>`, '保存联系人', data=>{
        const company=fixed?target:data.customer;
        const others=related(db.contacts,company).filter(x=>x.id!==id);
        if(invalidPhone(data.phone)) return '请检查联系电话，至少应有 7 位数字。';
        if(others.some(x=>samePhone(x.phone,data.phone))) return '该客户已有相同联系电话。';
        const primary=Boolean(data.primary||p?.primary||!others.some(x=>x.primary));
        if(primary) others.forEach(x=>x.primary=false);
        const contact=p||{id:C.id('P')};
        Object.assign(contact,data,{customer:company,primary});
        if(!p) db.contacts.unshift(contact);
        const action=p?'编辑联系人':'添加联系人';
        event(company,action+' · '+data.name,C.company(company).owner);
        finish(action,contact.id,C.company(company).name+' · '+data.name);
      });
  }
  actions['ac-add-person'] = b => editPerson(b.dataset.id);
  actions['ac-edit-person'] = b => editPerson('',b.dataset.id);
  const personRows = () => searchRows(db.contacts.filter(x=>{
    const c=C.company(x.customer);
    return c&&(!ui.owner||ui.owner===c.owner)&&(!route.customer||x.customer===route.customer)&&
      (!route.primary||String(x.primary)===route.primary);
  }),p=>[p.name,p.title,p.phone,p.email,C.company(p.customer).name]);
  function contactLedger(rows){
    const columns=[
      {label:'联系人 / 职务',renderHTML:p=>`<div class="row ac-person-key">${initials(p)}
        <div><div class="row wrap"><b>${esc(p.name)}</b>${p.primary?tag('首要','brand'):''}</div>
        <small class="muted">${esc(p.title)}</small></div></div>`},
      {label:'所属客户',renderHTML:p=>{
        const c=C.company(p.customer);
        return `<button class="plain ac-company" data-act="ac-open" data-id="${esc(c.id)}">${C.logo(c.id,28)}<span>${esc(c.name)}</span>${icon('arrow-up-right',15)}</button>`;
      }},
      {label:'电话 / 邮箱',renderHTML:p=>`<div class="ac-reach"><span>${esc(p.phone)}</span><small class="muted">${esc(p.email||'未填写邮箱')}</small></div>`},
      {label:'负责人',renderHTML:p=>owner(C.company(p.customer).owner)},
    ];
    if(!ui.read)columns.push({label:'操作',className:'right',renderHTML:p=>
      `<div class="row ac-person-actions">${write('记跟进','ac-follow',p.customer,'note-pencil','link small')}${glyph('编辑'+p.name,'ac-edit-person',p.id,'pencil-simple')}</div>`});
    return `<div class="table-wrap">${accountTable('contacts','联系人',rows,columns)}</div>`;
  }
  pages.contacts = () => {
    const rows=personRows(), all=C.scope(db.customers);
    const page=C.paginate(rows,{key:'contacts',label:'联系人',filter:filters(),selected:route.id,sizes:[12,24,48]});
    const controls=[select('customer','全部客户',all.map(c=>[c.id,c.name])),
      select('primary','全部联系人',[['true','首要联系人'],['false','其他联系人']])];
    const heading=head('联系人',`${unique(rows.map(r=>r.customer)).length} 家企业 · ${rows.length} 位联系人`,
      btn('导出','ac-export','','download-simple')+
      (all.length?write('添加联系人','ac-add-person',route.customer||'','user-plus','primary'):write('新建客户','ac-customer','','plus','primary')));
    if(ui.library)return heading+`<section class="panel ac-wrap ac-book">
      ${search('姓名、企业、电话或邮箱',controls)}${page.rows.length?contactLedger(page.rows):noMatch()}${page.html}</section>`;
    return heading+`<section class="panel">${search('姓名、企业、电话或邮箱',controls.join(''))}</section>
      <div class="ac-directory">${page.rows.map(p=>{
        const c=C.company(p.customer);
        return `<article class="panel ac-person" data-contact="${esc(p.id)}">
          <div class="row">${initials(p)}
            <div><div class="row wrap"><h2>${esc(p.name)}</h2>${p.primary?tag('首要','brand'):''}</div><p class="muted sm">${esc(p.title)}</p></div>
            ${ui.read?'':glyph('编辑'+p.name,'ac-edit-person',p.id,'pencil-simple')}</div>
          <div class="ac-channels"><span class="row">${icon('phone',16)}${esc(p.phone)}</span>
          <span class="row">${icon('envelope',16)}${esc(p.email||'未填写邮箱')}</span></div>
          <div class="ac-org"><button class="plain" data-act="ac-open" data-id="${esc(c.id)}">${C.logo(c.id,28)}<span>${esc(c.name)}</span>${icon('arrow-up-right',15)}</button>
          ${write('记跟进','ac-follow',c.id,'','link small')}</div></article>`;
      }).join('')||noMatch()}</div>${page.html}`;
  };

  const leadBy = id => db.leads.find(l=>l.id===id);
  const samePhone = (a,b) => a.replace(/\D/g,'')===b.replace(/\D/g,'');
  function active(id) {
    const l=leadBy(id);
    if(l&&!closed(l)) return l;
    toast('线索状态已变更，请重新查看');
  }
  C.editLead = (id='') => {
    const l=id?active(id):{};
    if(!l) return;
    editor(id?'编辑线索':'新建线索',companyFields(l,true)+notes('客户需求（选填）',l.note),'保存线索',data=>{
      if(invalidPhone(data.phone)) return '请检查联系电话，至少应有 7 位数字。';
      if(db.leads.some(x=>!closed(x)&&x.id!==id&&(same(x.name,data.name)||samePhone(x.phone,data.phone))))
        return '当前线索池中已存在相同企业或电话，请核对后再提交。';
      Object.assign(l,data);
      if(!id) {
        Object.assign(l,{id:C.id('L'),created:db.today,status:'待联系',customer:''});
        db.leads.unshift(l);
      }
      finish(id?'编辑线索':'新建线索',l.id,l.name,'leads',{id:l.id});
    });
  };
  function inspectLead(id) {
    const l=leadBy(id);
    if(!l) return;
    const readout = [['联系人',l.contact],['电话',l.phone],['来源',l.source],['负责人',l.owner],
      ['城市',l.city],['行业',l.industry],['创建日期',l.created],['线索编号',l.id]];
    const entries=l.entries||[];
    modal('线索详情',`<div class="stack"><div class="between wrap"><h2>${esc(l.name)}</h2>${statusTag(l.status)}</div>
      <dl class="form-grid ac-fields">${readout.map(([label,v])=>`<div><dt class="sm muted">${label}</dt><dd>${esc(v||'未填写')}</dd></div>`).join('')}</dl>
      <div class="ac-callout">${esc(l.note||'暂无需求说明')}</div>
      ${entries.length?`<h3>处理记录</h3>${entries.map(x=>`<div><div class="muted sm">${esc(x.date)} · ${esc(x.owner)} · ${esc(x.type)}</div><p>${esc(x.note)}</p></div>`).join('')}`:''}</div>`,
      l.customer?btn('查看客户','ac-open',l.customer,'arrow-up-right','primary'):
      l.status==='无效'?write('恢复线索','ac-restore',id,'arrow-counter-clockwise'):
      write('标为无效','ac-invalid',id,'','danger plain')+write('编辑','ac-lead',id,'pencil-simple')+
      write('记录沟通','ac-touch',id,'phone')+write('转为客户','ac-convert',id,'','primary'));
  }
  actions['ac-lead'] = b=>C.editLead(b.dataset.id);
  actions['ac-inspect-lead'] = b=>inspectLead(b.dataset.id);
  function noteLead(id,mode) {
    const l=leadBy(id);
    if(!l||l.customer) return;
    const restoring=mode==='恢复线索', invalid=mode==='标为无效';
    editor(mode,`<strong class="full">${esc(l.name)} · ${esc(l.contact)}</strong>`+
      notes(invalid?'无效原因':restoring?'恢复原因':'沟通结果及下一步','',true),'确认'+(invalid?'标记':restoring?'恢复':'记录'),data=>{
        if(restoring && db.leads.some(x=>!closed(x)&&(same(x.name,l.name)||samePhone(x.phone,l.phone))))
          return '已有同名或同电话线索在处理中。';
        (l.entries??=[]).unshift({date:db.today,type:mode,owner:l.owner,note:data.note});
        l.status=invalid?'无效':restoring?'待联系':'跟进中';
        finish(mode,id,l.name+' · '+data.note,'leads',{id});
      });
  }
  actions['ac-invalid'] = b=>noteLead(b.dataset.id,'标为无效');
  actions['ac-restore'] = b=>noteLead(b.dataset.id,'恢复线索');
  actions['ac-touch'] = b=>noteLead(b.dataset.id,'记录沟通');
  actions['ac-convert'] = b=>{
    const l=active(b.dataset.id);
    if(!l) return;
    const existing=db.customers.find(x=>same(x.name,l.name));
    const contact=existing&&related(db.contacts,existing.id).find(p=>samePhone(p.phone,l.phone));
    const copy=existing?`已匹配客户「${esc(existing.name)}」，将沿用原负责人${esc(existing.owner)}和已有资料。${contact?'联系电话已登记，将沿用已有联系人。':'将加入新联系人。'}`:'将建立客户档案，将线索联系人设为首要联系人，并保留沟通记录。';
    editor('转为客户',`<div class="stack full"><h2>${esc(l.name)}</h2><div class="sm muted">${esc(l.contact)} · ${esc(l.phone)} · ${esc(l.source)}</div><div class="ac-callout">${copy}</div></div>`+
      (existing?'':picker('客户等级','level',levels,'B')+picker('负责人','owner',db.owners,l.owner))+
      (contact?'':input('联系人职务（选填）','title','','maxlength="26"',true))+
      '<label class="row full"><input type="checkbox" name="deal">转化后继续新建商机</label>','确认转化',data=>{
        if(closed(l)) return '线索已处理，请重新查看。';
        const customer=existing||{id:C.id('C'),name:l.name,city:l.city,industry:l.industry,source:l.source,
          level:data.level,owner:data.owner,created:db.today,note:l.note};
        if(!existing) db.customers.unshift(customer);
        if(!contact) db.contacts.unshift({id:C.id('P'),customer:customer.id,name:l.contact,phone:l.phone,
          primary:!related(db.contacts,customer.id).some(p=>p.primary),email:'',title:data.title||'职务待确认'});
        const entries=(l.entries||[]).map(x=>({id:C.id('A'),customer:customer.id,deal:'',owner:x.owner,
          date:x.date,time:'',type:'系统',note:x.type+' · '+x.note}));
        db.activities.unshift(...entries);
        event(customer.id,`来自${l.source}的线索转化 · ${l.contact}${existing&&l.note?' · '+l.note:''}`,customer.owner);
        l.status='已转化';
        l.customer=customer.id;
        finish('线索转化',l.id,l.name,'customers',{id:customer.id});
        if(data.deal) C.editDeal(customer.id);
      });
  };
  const inSource=()=>searchRows(C.scope(db.leads),l=>[l.name,l.contact,l.phone,l.note,l.city])
    .filter(l=>!route.source||l.source===route.source)
    .sort((a,b)=>Number(closed(a))-Number(closed(b))||b.created.localeCompare(a.created));
  const leadRows=()=>inSource().filter(l=>!route.status||route.status===l.status);
  const checked = () => [...document.querySelectorAll('.ac-lead-check:checked')].map(el=>leadBy(el.value)).filter(l=>l&&!closed(l));
  function updateChecks() {
    const boxes=[...document.querySelectorAll('.ac-lead-check')], total=checked().length;
    const submit=$('#ac-assign'),all=$('#ac-all');
    if(!submit||!all) return;
    all.indeterminate=total>0&&total<boxes.length;
    all.checked=!!total&&total===boxes.length;
    submit.disabled=!total;
    submit.textContent='批量分配'+(total?' · '+total:'');
  }
  document.addEventListener('change',e=>{
    if(!e.target.matches('#ac-all,.ac-lead-check')) return;
    if(e.target.id==='ac-all') document.querySelectorAll('.ac-lead-check').forEach(c=>c.checked=e.target.checked);
    updateChecks();
  });
  actions['ac-assign'] = ()=>{
    const list=checked();
    if(!list.length) return;
    editor('批量分配线索',`<div class="full ac-callout"><strong>本次分配 ${list.length} 条线索</strong>
      <p>${list.map(l=>esc(l.name)).join('、')}</p></div>`+
      picker('新负责人','owner',db.owners,ui.owner||db.owners[0]),'确认分配',({owner})=>{
        if(list.some(closed)) return '部分线索已处理，请重新选择。';
        list.forEach(l=>{
          if(l.owner!==owner) (l.entries??=[]).unshift({date:db.today,type:'分配',note:l.owner+' → '+owner,owner});
          l.owner=owner;
        });
        finish('批量分配',list.map(l=>l.id).join('、'),list.length+' 条线索交给'+owner);
      });
  };
  actions['ac-state'] = b=>go('leads',{...filters(),status:b.dataset.id},true);
  function leadActions(l) {
    if(l.customer) return btn('查看客户','ac-open',l.customer,'arrow-up-right','link small');
    if(ui.read) return btn('查看详情','ac-inspect-lead',l.id,'','link small');
    if(l.status==='无效') return btn('恢复','ac-restore',l.id,'arrow-counter-clockwise','small');
    return btn('记沟通','ac-touch',l.id,'','link small')+btn('转为客户','ac-convert',l.id,'','small');
  }
  function leadSegments(source){
    const items=['',...states].map(value=>{
      const n=value?source.filter(l=>l.status===value).length:source.length;
      return {value,label:(value||'全部线索')+'  '+n};
    });
    return accountControl('ui-segment',{region:'lead-status',label:'按线索状态筛选',
      value:route.status||'',action:'ac-state',items},group=>{
      group.classList.add('tabs','ac-status');
      group.querySelectorAll('button').forEach((button,i)=>{
        button.dataset.act='ac-state';
        button.dataset.id=button.dataset.value;
        button.id='ac-state-'+i;
      });
    });
  }
  function leadLedger(rows,batch){
    const columns=[
      {label:'企业 / 联系人',renderHTML:l=>`<div class="row">
        ${batch?(!closed(l)?`<input class="ac-lead-check" type="checkbox" value="${esc(l.id)}" aria-label="选择${esc(l.name)}">`:'<span class="ac-spacer"></span>'):''}
        <button class="plain ac-name" data-act="ac-inspect-lead" data-id="${esc(l.id)}"><b>${esc(l.name)}</b>
          <small>${esc(l.contact)} · ${esc(l.phone)}</small></button></div>`},
      {label:'来源',key:'source'},
      {label:'状态',renderHTML:l=>statusTag(l.status)},
      {label:'需求与沟通',renderHTML:l=>`<span class="ac-brief">${esc(l.entries?.find(x=>x.type==='记录沟通')?.note||l.note||'暂无沟通记录')}</span>`},
      {label:'负责人',renderHTML:l=>owner(l.owner)},
      {label:'录入日期',className:'muted',key:'created'},
      {label:'操作',headerClass:'right',renderHTML:l=>`<div class="row">${leadActions(l)}</div>`},
    ];
    return `<div class="table-wrap">${accountTable('leads','线索',rows,columns)}</div>`;
  }
  pages.leads=()=>{
    const source=inSource(),rows=leadRows();
    const page=C.paginate(rows,{key:'leads',label:'线索',filter:filters(),selected:route.id});
    const batch=!ui.read&&page.rows.some(l=>!closed(l));
    const tabs=ui.library?leadSegments(source):['',...states].map((s,i)=>{
      const n=s?source.filter(l=>l.status===s).length:source.length;
      const selected=(route.status||'')===s;
      return `<button type="button" aria-pressed="${selected}" data-act="ac-state" data-id="${s}" id="ac-state-${i}">
        <span class="row">${icon(['stack','clock','phone-call','user-check','x'][i],17)}${s||'全部线索'}</span>
        <b>${n}</b><span class="bar"><i style="width:${source.length?100*n/source.length:0}%"></i></span></button>`;
    }).join('');
    const tools=select('source','全部来源',unique(C.scope(db.leads).map(l=>l.source)));
    const heading=head('线索管理',`${ui.owner||'团队'} · ${rows.length} 条线索`,btn('导出','ac-export','','download-simple')+
      write('新建线索','ac-lead','','plus','primary'));
    const toolbar=`<div class="between wrap ac-tools">${search('企业、联系人或电话',tools)}
      ${batch?`<div class="row ac-batch"><label class="row"><input type="checkbox" id="ac-all">全选本页可分配线索</label><button id="ac-assign" data-act="ac-assign" disabled>批量分配</button></div>`:''}</div>`;
    if(ui.library)return heading+`<section class="panel ac-wrap ac-pool">
      <div class="ac-phases">${tabs}</div>${toolbar}
      ${page.rows.length?leadLedger(page.rows,batch)+page.html:noMatch()}</section>`;
    return heading+`<div class="ac-wrap"><div class="ac-status" role="group" aria-label="按线索状态筛选">${tabs}</div></div>
      <section class="panel ac-wrap">${toolbar}
      ${rows.length?`<div class="table-wrap"><table class="ac-leads"><thead><tr><th>企业 / 联系人</th><th>来源</th><th>状态</th><th>需求与沟通</th><th>负责人</th><th>录入日期</th><th class="right">操作</th></tr></thead><tbody>
      ${page.rows.map(l=>`<tr data-lead="${esc(l.id)}"${l.id===route.id?' class="ac-current"':''}><td><div class="row">
        ${batch?(!closed(l)?`<input class="ac-lead-check" type="checkbox" value="${esc(l.id)}" aria-label="选择${esc(l.name)}">`:'<span class="ac-spacer"></span>'):''}
        <button class="plain ac-name" data-act="ac-inspect-lead" data-id="${esc(l.id)}"><b>${esc(l.name)}</b>
          <small>${esc(l.contact)} · ${esc(l.phone)}</small></button></div></td>
        <td>${esc(l.source)}</td><td>${statusTag(l.status)}</td>
        <td><span class="ac-brief">${esc(l.entries?.find(x=>x.type==='记录沟通')?.note||l.note||'暂无沟通记录')}</span></td>
        <td>${owner(l.owner)}</td><td class="muted">${esc(l.created)}</td>
        <td><div class="row">${leadActions(l)}</div></td></tr>`).join('')}</tbody></table></div>${page.html}`:noMatch()}</section>`;
  };
  C.after.push(()=>{
    if(!route.id) return;
    const list=route.page==='leads'?['[data-lead]','lead']:route.page==='contacts'?['[data-contact]','contact']:null;
    if(!list) return;
    const item=[...document.querySelectorAll(list[0])].find(el=>el.dataset[list[1]]===route.id);
    if(item && item.getBoundingClientRect().top>innerHeight-item.offsetHeight) item.scrollIntoView({block:'center',behavior:'instant'});
  });
  actions['ac-export']=()=>{
    const links={
      leads:['销售线索',['企业','联系人','电话','状态','来源','负责人','录入日期','需求'],leadRows,l=>[l.name,l.contact,l.phone,l.status,l.source,l.owner,l.created,l.note]],
      contacts:['联系人',['客户','姓名','职务','电话','邮箱','首要联系人'],personRows,p=>[C.company(p.customer).name,p.name,p.title,p.phone,p.email,p.primary?'是':'否']],
      customers:['客户',['名称','行业','城市','等级','负责人','来源','建档日期'],customerRows,c=>[c.name,c.industry,c.city,c.level,c.owner,c.source,c.created]]
    };
    const [name,fields,get,map]=links[route.page],list=get();
    if(!list.length) return toast('当前范围暂无可导出的记录');
    csv(name,[fields,...list.map(map)]);
  };
})();

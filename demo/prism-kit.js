"use strict";
// A private run history, shared by the eight examples. No template storage,
// live tools or message transport are involved in these local receipts.
const orbitPrismKit = (() => {
  const { optical, label, duration, fmt, subtotal } = createPrismOptics({
    esc, icon: Scene.icon, action: "data-prism", repeatUnit: false,
  });
  const props = typeof originalProps === "undefined" ? {} : originalProps;
  if (Object.hasOwn(props,"content")) {
    let view;
    return {
      renderItem(id){
        view=["prism-receipt","prism-artifact","prism-review","prism-recover"].includes(id)
          ? recordsView(id) : portablePanel(props,progress,bindProgress);
        return view.renderItem(id);
      },
      bindItem(root){return view.bindItem(root)}
    };
  }

  // Display one or more independent records. No simulated service calls,
  // attempts, file extensions, recipients, timestamps or optimistic receipts.
  function recordsView(id) {
    let requests=[];
    const allowed={
      "prism-receipt":()=>[],
      "prism-artifact":()=>["download"],
      "prism-review":r=>r.state==="review"?["approve","confirm-reject"]:[],
      "prism-recover":r=>r.state==="unknown"?["verify"]:r.state==="failed"?["retry"]:[]
    }[id];
    return portableView(props,(_,c,{text,key,visible,records})=>{
      requests=[];
      const rows=records(c.rows);
      const title=props.title??c.label;
      const head=props.showTitle!==false && key(title)?'<h3>'+text(title)+'</h3>':"";
      function requireValue(ok,reason){if(!ok)throw TypeError(id+" · "+reason)}
      const line=(a,b)=>'<div class="pr-row">'+a+b+'</div>';
      const paper=(name,content)=>'<div class="pr-paper" tabindex="0" role="region" aria-label="'+
        text(name)+'"><p>'+text(content)+'</p></div>';
      function preview(r,a,b,aLabel,bLabel) {
        if(!key(r[a]) || !key(r[b]))return paper(key(r[a])?aLabel:bLabel,key(r[a])?r[a]:r[b]);
        const selected=id==="prism-receipt"?1:0;
        const tabs=[aLabel,bLabel].map((name,i)=>'<button type="button" data-preview="'+i+
          '" aria-pressed="'+(i===selected)+'">'+name+'</button>').join("");
        return '<div class="pr-tabs" role="group" aria-label="预览范围">'+tabs+'</div>'+
          [a,b].map((field,i)=>'<div data-reading="'+i+'"'+(i===selected?"":" hidden")+'>'+
            paper(i?bLabel:aLabel,r[field])+'</div>').join("");
      }
      function renderRecord(r) {
        requireValue(key(r.stage)&&["done","running","waiting","review","rejected","unknown","failed"].includes(r.state),
          "需要明确的业务状态与显示名称");
        requireValue(!r.action && (r.actions==null||Array.isArray(r.actions)),"请逐项声明 actions");
        const label=id==="prism-artifact"?'<b class="pr-file">'+icon("FileText",18)+text(r.label)+'</b>':
          '<b>'+text(r.label)+'</b>';
        let body=line(label,'<span class="pr-state st-'+r.state+'">'+text(r.stage)+'</span>');
        if(id==="prism-receipt"){
          requireValue(key(r.input)||key(r.output),"需提供输入或回执");
          body+=preview(r,"input","output","输入","回执");
        } else if(id==="prism-artifact"){
          requireValue(key(r.body),"需提供全文");
          body+=preview(r,"summary","body","摘要","全文");
        } else if(id==="prism-review"){
          requireValue(key(r.subject)&&key(r.body),"需提供复核对象和内容");
          body+='<div class="pr-address"><small>复核对象</small><b>'+text(r.subject)+'</b></div><p>'+text(r.body)+'</p>';
        } else {
          requireValue(["failed","unknown"].includes(r.state)&&key(r.output),"需提供失败或未知状态和原始说明");
          body+='<p>'+text(r.output)+'</p>';
        }
        const offered=new Set();
        const actions=(r.actions??[]).filter(visible).map(a=>{
          const action=a?.id;
          requireValue(allowed(r).includes(action)&&key(a.label)&&!offered.has(action),
            "操作与原件、状态不符或重复");
          offered.add(action);
          const scopes=[props,c,r,a];
          const granted=()=>a.authorized===true && scopes.every(s=>visible(s)&&!s.readOnly);
          if(!granted())return "";
          const objectId=r.id;
          const enabled=()=>granted() && r.id===objectId && a.id===action && allowed(r).includes(action) &&
            r.actions?.includes(a) && c.rows?.includes(r) && scopes.every(s=>!s.busy&&!s.disabled);
          const index=requests.push({enabled,objectId,action})-1;
          if(action==="confirm-reject")body+='<label class="pr-reason">退回原因<textarea required rows="2" maxlength="180"'+
            (enabled()?"":" disabled")+'></textarea></label>';
          const symbol={verify:"Search",retry:"RefreshCw",download:"Download"}[action];
          return '<button type="button" data-request="'+index+'"'+(action==="approve"?' class="primary"':"")+
            (enabled()?"":" disabled")+'>'+(symbol?icon(symbol,15):"")+text(a.label)+'</button>';
        }).join("");
        if(key(r.note)||actions)body+=line('<small>'+text(r.note)+'</small>','<span class="pr-actions">'+actions+'</span>');
        return '<section class="pr-case">'+body+'</section>';
      }
      return '<div class="kit-grid" style="grid-template-columns:minmax(0,1fr)"><article id="'+id+
        '" data-portable-panel class="kit-cell'+(head?"":" original-bare")+'">'+head+'<div class="kit-body">'+
        (rows.length?rows.map(renderRecord).join(""):'<small role="status">'+text(c.empty??"暂无记录")+'</small>')+
        '</div></article></div>';
    },root=>{
      const buttons=root.querySelectorAll("button[data-preview],button[data-request]");
      root.dataset.viewCommands=String(buttons.length);
      buttons.forEach((button,i)=>{
        button.dataset.viewCommand=String(i);
        const panel=button.closest(".pr-case");
        const request=requests[button.dataset.request];
        button.onclick=()=>{
          if(button.disabled)return;
          if(!request){
            for(const tab of panel.querySelectorAll("[data-preview]"))tab.setAttribute("aria-pressed",String(tab===button));
            for(const p of panel.querySelectorAll("[data-reading]"))p.hidden=p.dataset.reading!==button.dataset.preview;
            return;
          }
          if(!request.enabled()||typeof originalEmit!=="function")return;
          const {objectId,action}=request;
          const detail={id:objectId,action};
          if(action==="confirm-reject"){
            const field=panel.querySelector("textarea");
            detail.reason=field.value.trim();
            if(!detail.reason||detail.reason.length>180){field.focus();return}
          }
          // Until the host supplies a fresh record, never allow a second
          // approve, retry or conflicting decision on the same snapshot.
          if(action!=="download"){
            for(const el of panel.querySelectorAll("[data-request],textarea"))el.disabled=true;
          }
          originalEmit("request",detail);
        };
      });
      return ()=>buttons.forEach(button=>button.onclick=null);
    });
  }

  // Retain the original optical geometry. Display positions are local only;
  // actions use the supplied business key, even when that key is numeric 0.
  function progress(id,c,rows,{text,key,amount,note,attrs,requireField}) {
    const view={"prism-factory":"A","prism-spectrum":"B","prism-ring":"C"}[id];
    requireField(view || id==="prism-steps", "此原件需提供专用流程数据");
    requireField(view!=="A" && view!=="C" || rows.length<=5,"工坊与星环最多五步");
    requireField(rows.every(r=>key(r.stage) &&
      ["waiting","running","done","review","failed","rejected","unknown"].includes(r.state) &&
      (view!=="B" && r.ms==null || amount(r.ms))),"需提供步骤状态与名称，光谱还需每步耗时");
    const complete=rows.filter(r=>r.state==="done").length;
    if(id==="prism-steps") return '<div class="pr-steps">'+rows.map((r,i)=>
      '<button '+attrs(r)+' class="st-'+r.state+'"><span class="pr-index">'+
      String(i+1).padStart(2,"0")+'</span><b>'+text(r.label)+'</b><small>'+note(r)+
      '</small><small>'+(r.ms==null?"":duration(r.ms))+'</small><span class="pr-state st-'+r.state+'">'+
      text(r.stage)+'</span></button>').join("")+'</div>';
    const steps=rows.map((r,i)=>({id:String(i),name:String(r.label),status:r.state,ms:r.ms,
      kind:["source","search","analyze","compose","send"][i%5]}));
    const active=rows.findIndex(r=>r.id===props.selected);
    // Only replace the generator's index attributes. Its SVG and gradients
    // are the same ones used by the original execution monitor.
    const html=optical[view]({steps},String(active),"ms").replace(
      /<button type="button" class="([^"]*)" data-prism="step" data-step="(\d+)" aria-pressed="(?:true|false)"/g,
      (_,style,i)=>'<button class="'+style+'" data-step="'+i+'" '+attrs(rows[i]));
    const head=view==="B" ? "合计 "+duration(subtotal({steps},"ms")) : "已完成 "+complete+" / "+rows.length;
    return '<div class="pr-plot pr-'+view+'" style="--step-count:'+rows.length+'">'+html+'</div>'+
      '<div class="pr-row"><small>'+head+'</small></div>';
  }
  function bindProgress(root,rows) {
    for(const button of root.querySelectorAll("button.station")) {
      const r=rows[button.dataset.step];
      const time=r.ms==null ? "" : duration(r.ms);
      button.setAttribute("aria-label",[r.label,r.stage,time,r.note].filter(x=>x!=null&&x!=="").join(" · "));
      const detail=button.querySelector(".optic-label small");
      if(!button.closest(".pr-B"))detail.textContent=r.stage;
      button.title=button.getAttribute("aria-label");
    }
    const sectors=root.querySelectorAll(".sector[data-step]");
    for(const sector of sectors) sector.onclick=()=>root.querySelector('button.station[data-step="'+sector.dataset.step+'"]')?.click();
    return ()=>sectors.forEach(node=>node.onclick=null);
  }
  const data = props.data;
  const db = data || PrismData.seed();
  const validIds = rows => Array.isArray(rows) && rows.length && rows.every(r=>typeof r?.id==="string" && /^[\w-]+$/.test(r.id))
    && new Set(rows.map(r=>r.id)).size === rows.length;
  const measure = v => v == null || Number.isFinite(v) && v >= 0;
  const state = v => ["running","done","review","unknown","failed","rejected","waiting"].includes(v);
  const valid = validIds(db.runs) && db.runs.every(run=>validIds(run.steps) && state(run.status) &&
    run.steps.every(s=>state(s.status) && measure(s.ms) && measure(s.tokens) && measure(s.previous?.ms) && measure(s.previous?.tokens)));
  const samples = data ? valid ? db.runs : [] : ["review", "failed", "unknown"].map(status => db.runs.find(r => r.status === status));
  const cases = samples.filter(r=>["failed","unknown"].includes(r.status)).map(run => ({
    id: run.id, status: run.status, step: (run.steps.find(s => s.status === run.status) || activeStep(run)).id,
  }));
  const current = samples.find(r=>r.id===props.runId) || samples[0];
  const ui = {
    run: current, stepId: current && (current.steps.find(s=>s.id===props.selected)||activeStep(current)).id,
    metric: "ms", tab: "output", preview: "summary", drafts: new Map(),
  };
  const selected = () => ui.run.steps.find(s => s.id === ui.stepId);
  const tool = step => db.tools?.find(t => t.id === step.toolId)?.name || step.tool || step.name;
  const emit = (type, detail) => {
    if (typeof originalEmit === "function") originalEmit(type,{runId:ui.run.id,id:ui.stepId,...detail});
  };
  const row = (left, right, extra = "") => `<div class="pr-row ${extra}">${left}${right}</div>`;
  const jump = (id, title) =>
    `<button type="button" class="pr-jump" data-prism="jump" aria-controls="prism-${id}">${title}${icon("ArrowUpRight",14)}</button>`;
  const segment = (title, options, active) =>
    `<div class="pr-tabs" role="group" aria-label="${title}">${Object.entries(options).map(([action,name]) =>
      `<button type="button" data-prism="${action}" aria-pressed="${action === active}">${name}</button>`
    ).join("")}</div>`;
  const badge = status => `<span class="pr-state st-${status}">${label(status)}</span>`;
  const runName = () => `<b>${esc(ui.run.title)}</b>`;
  const recipients = () => data ? esc(ui.run.target||"未指定") : `飞书群「${esc(ui.run.target)}」`;
  const plot = view =>
    `<div class="pr-plot pr-${view}" role="group" aria-label="${esc(ui.run.title)}，选择执行步骤">${optical[view](ui.run, ui.stepId, ui.metric)}</div>`;
  const caption = () => row(
    `<span class="pr-caption"><b>${esc(selected().name)}</b>${badge(selected().status)}</span>`,
    jump("receipt","查看回执"),
  );
  function factory() {
    const task = `<select data-prism-run aria-label="切换执行任务">${samples.map(run =>
      `<option value="${run.id}" ${run === ui.run ? "selected" : ""}>${esc(run.title)}</option>`).join("")}</select>`;
    return row(task, `<small>${ui.run.id}</small>`) + plot("A") + caption();
  }
  function spectrum() {
    const measure = n => ui.metric === "ms" ? duration(n) : fmt(n) + " tokens";
    const total = subtotal(ui.run, ui.metric);
    const step = selected();
    const current = step[ui.metric];
    const value = (current ?? 0) + (step.previous?.[ui.metric] || 0);
    const share = current != null && total ? " · 占 " + Math.round(value / total * 100) + "%" : "";
    const amount = current == null ? "未记录" : measure(value) + share;
    return row(`<b>合计 ${measure(total)}</b>`, segment("比较指标", {ms:"耗时",tokens:"Token"}, ui.metric)) +
      plot("B") + row(`<small>${esc(step.name)} · <b>${amount}</b></small>`,
        step.previous ? `<small>含上次调用</small>` : `<small>${esc(ui.run.title)}</small>`);
  }
  function ring() {
    if (ui.run.steps.length>5) return steps();
    return row(runName(), badge(ui.run.status)) + plot("C") +
      row(`<small>${esc(selected().name)} · ${label(selected().status)}</small>`, jump("steps","定位步骤"));
  }
  function steps() {
    const run = ui.run;
    return row(runName(), `<small>${run.id}</small>`) +
      `<div class="pr-steps">${run.steps.map((s,i) => `<button type="button" data-prism="step" data-step="${s.id}"
        aria-pressed="${s.id === ui.stepId}" aria-controls="prism-receipt" class="st-${s.status}">
        <span class="pr-index">${String(i+1).padStart(2,"0")}</span><b>${esc(s.name)}</b>
        <small>${esc(tool(s))}</small><small>${duration(s.ms)}</small>${badge(s.status)}
      </button>`).join("")}</div>` +
      row(`<small>调用耗时 ${duration(subtotal(run,"ms"))}</small>`, jump("receipt","查看回执"));
  }
  function receipt() {
    const s = selected();
    const choose = `<select data-prism-step aria-label="查看步骤回执">${ui.run.steps.map((step,i) =>
      `<option value="${step.id}" ${s === step ? "selected" : ""}>${i+1} · ${esc(step.name)}</option>`
    ).join("")}</select>`;
    const empty = data ? "暂无调用记录。" : s.status === "review" ? "确认后才会提交群消息。" : "尚未执行，暂无调用记录。";
    const previous = ui.tab === "output" && s.previous ?
      `<div class="pr-previous"><b>上次调用 · ${duration(s.previous.ms)}</b><p>${esc(s.previous.output)}</p></div>` : "";
    return row(choose, segment("工具调用记录",{input:"参数",output:"回执"}, ui.tab)) +
      row(`<b>${esc(tool(s))}</b>`, badge(s.status)) +
      `<div class="pr-paper" tabindex="0" role="region" aria-label="${ui.tab === "input" ? "调用参数" : "工具回执"}"><p>${esc(s[ui.tab] || empty)}</p>${previous}</div>` +
      row(`<small>${s.id}</small>`, `<small>${Number.isInteger(s.attempts)?s.attempts+" 次 · ":""}${duration(s.ms)} · ${s.tokens == null ? "未记录用量" : fmt(s.tokens) + " tokens"}</small>`);
  }
  function artifact() {
    const r = ui.run;
    if (data && !r.artifact) return row(runName(), badge(r.status)) + '<div class="pr-paper">暂无交付物</div>';
    if (!r.artifact) return row(runName(), badge(r.status)) +
      `<div class="pr-paper">生成文档前，需先恢复「${esc(activeStep(r).name)}」。</div>` +
      row(`<small>暂无交付物</small>`, jump("recover","查看异常"));
    const compose = r.steps.find(s => s.kind === "compose") || activeStep(r);
    return row(`<b class="pr-file">${icon("FileText",18)}${esc(r.title)}.txt</b>`,
      segment("预览范围",{summary:"摘要",full:"全文"},ui.preview)) +
      row(`<b>${esc(tool(compose))}</b>`, `<small>${compose.at ? esc(compose.at)+" 生成":""}</small>`) +
      `<div class="pr-paper" tabindex="0" role="region" aria-label="交付物内容"><p>${esc(ui.preview === "full" ? r.artifact : r.reply ?? r.artifact)}</p></div>` +
      row(`<small>纯文本 · ${new Blob([r.artifact]).size} 字节</small>`,
        `<button type="button" data-prism="download">${icon("Download",15)}下载全文</button>`);
  }
  function review() {
    const r = ui.run, send = r.steps.find(s => s.kind === "send") || activeStep(r);
    const head = row(runName(), badge(r.status)) +
      `<div class="pr-address"><small>接收方${data?"":" · 本地模拟"}</small><b>${recipients()}</b></div>`;
    if (data && (props.readOnly || !r.target || r.status!=="review")) {
      return head + `<p class="pr-resolution" role="status">${esc(send.output || r.reply || label(r.status))}</p>` + jump("artifact","查看交付物");
    }
    if (r.status === "failed" || r.status === "unknown") {
      return head + `<p>${esc(activeStep(r).output)}</p>` + row(`<small>暂停发送</small>`, jump("recover","查看异常"));
    }
    if (r.status !== "review") {
      return head + `<p class="pr-resolution" role="status">${esc(send.output)}</p>` +
        row(jump("artifact","查看交付物"), `<button type="button" data-prism="reset">${icon("RotateCcw",15)}重置示例</button>`);
    }
    if (ui.drafts.has(r.id)) {
      return head + `<label class="pr-reason">退回原因<textarea rows="2" required maxlength="180" placeholder="请说明需要补充的内容">${esc(ui.drafts.get(r.id))}</textarea></label>` +
        row(`<button type="button" data-prism="cancel">取消</button>`,
          `<button type="button" data-prism="confirm-reject" class="primary">确认退回</button>`);
    }
    return head + `<p>${esc(r.reply || r.artifact || "暂无交付物")}</p>` + row(jump("artifact","核对全文"),
      `<span class="pr-actions"><button type="button" data-prism="reject">退回</button>
      <button type="button" data-prism="approve" class="primary">确认发送</button></span>`);
  }
  function recover() {
    if (!cases.length) return '<small role="status">暂无待恢复任务</small>';
    return cases.map(example => {
      const r = samples.find(run => run.id === example.id);
      const s = r.steps.find(step => step.id === example.step);
      const retry = example.status === "failed";
      const resolved = s.status === "done";
      const action = resolved ? "reset" : retry ? "retry" : "verify";
      const title = resolved ? "重置示例" : retry ? "重试本步" : "查证回执";
      const message = resolved && retry && s.previous ? `首次查询超时（${duration(s.previous.ms)}），已重试并恢复。` : esc(s.output || label(s.status));
      return `<div class="pr-case" data-run="${r.id}">
        ${row(`<b>${esc(r.title)}</b>`, badge(s.status))}
        <p>${message}</p>
        ${row(`<small>${esc(s.name)}${Number.isInteger(s.attempts)?" · "+s.attempts+" 次调用":""}</small>`,
          props.readOnly || data && s.status!==example.status ? "" : `<button type="button" data-prism="${action}">${icon(resolved ? "RotateCcw" : retry ? "RefreshCw" : "Search",15)}${title}</button>`)}
      </div>`;
    }).join("");
  }

  const item = (id, title, glyph, keywords, render) => ({
    id: "prism-" + id, title, icon: glyph, keywords: "AI Agent 智能体 Prism " + keywords,
    render: current ? render : () => '<small role="status">暂无可定位的执行记录</small>',
  });
  const items = [
    item("factory","棱镜工坊","Blocks","任务会话 工具调用 执行流程 步骤 工位 品牌图形",factory),
    item("spectrum","耗时光谱","ChartColumn","Token 用量 分布 时长 工具开销 调用耗时",spectrum),
    item("ring","回执星环","ChartPie","扇区 执行进度 完成数 状态定位",ring),
    item("steps","执行步骤","ListChecks","工具调用 任务链 运行记录 进度",steps),
    item("receipt","调用参数与回执","ReceiptText","工具 输入 输出 返回 结果 耗时 历史",receipt),
    item("artifact","交付物预览","FileText","附件 下载 摘要 全文 文档",artifact),
    item("review","发送复核","Approve","人工审批 确认发送 飞书 退回 群消息",review),
    item("recover","异常恢复","RefreshCw","重试 失败 未知回执 查证 超时 防重发",recover),
  ];

  function activeStep(run) {
    return run.steps.find(s => s.status !== "done") || run.steps.at(-1);
  }
  function choose(run, step = activeStep(run)) {
    ui.run = run;
    ui.stepId = step.id;
    ui.tab = "output";
  }
  function download() {
    const a = document.createElement("a");
    a.download = ui.run.title + ".txt";
    a.href = URL.createObjectURL(new Blob([ui.run.artifact], {type:"text/plain;charset=utf-8"}));
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  function bind(root) {
    if (!current) return;
    const events = new AbortController();
    const on = (name,handler)=>root.addEventListener(name,handler,{signal:events.signal});
    const cards = items.map(item => ({...item, el: root.querySelector("#" + item.id + " .kit-body")})).filter(c=>c.el);
    const live = document.createElement("span");
    live.className = "sr-only";
    live.setAttribute("role","status");
    root.append(live);

    // Only replace changed panels. A correction can resize earlier cards,
    // so keep the triggering panel and its keyboard position in view.
    function repaint(source, focus, feedback = "") {
      const card = source.closest(".kit-cell");
      const top = card.getBoundingClientRect().top;
      for (const panel of cards) {
        const html = panel.render();
        if (panel.html !== html) {
          panel.el.innerHTML = panel.html = html;
        }
        if (panel.id !== "prism-recover") panel.el.dataset.run = ui.run.id;
      }
      const target = card.querySelector(focus) || card;
      target.focus({preventScroll:true});
      const shift = card.getBoundingClientRect().top - top;
      if (Math.abs(shift) > 1 && typeof originalProps === "undefined") window.scrollBy({top:shift,behavior:"instant"});
      live.textContent = feedback || [ui.run.title,selected().name,label(selected().status)].join("，");
    }
    cards.forEach(panel => {
      panel.html = panel.render();
      if (panel.id !== "prism-recover") panel.el.dataset.run = ui.run.id;
    });

    on("change", event => {
      const field = event.target;
      if (field.matches("[data-prism-run]")) {
        choose(samples.find(r => r.id === field.value));
        repaint(field,"[data-prism-run]");
        emit("select",{tab:ui.tab});
      } else if (field.matches("[data-prism-step]")) {
        ui.stepId = field.value;
        repaint(field,"[data-prism-step]");
        emit("select",{tab:ui.tab});
      }
    });
    on("input", event => {
      if (!event.target.matches(".pr-reason textarea")) return;
      ui.drafts.set(ui.run.id, event.target.value);
      event.target.setCustomValidity("");
    });
    on("click", event => {
      const el = event.target.closest("[data-prism]");
      if (!el) return;
      const action = el.dataset.prism;
      let focus = `[data-prism="${action}"]`, feedback = "";
      const caseId = el.closest(".pr-case")?.dataset.run;
      const r = caseId ? samples.find(run => run.id === caseId) : ui.run;
      switch (action) {
        case "jump": {
          const id = el.getAttribute("aria-controls");
          if (id === "prism-artifact") ui.preview = "full";
          if (id === "prism-receipt") ui.tab = "output";
          repaint(el,focus);
          const target = root.querySelector("#" + id);
          if (!target) return emit("open",{target:id});
          target.scrollIntoView({block:"start"});
          const active = target.querySelector('button[data-step][aria-pressed="true"]');
          (active || target).focus({preventScroll:true});
          return;
        }
        case "step":
          ui.stepId = el.dataset.step;
          focus = `button[data-step="${ui.stepId}"]`;
          break;
        case "tokens": case "ms":
          ui.metric = action;
          feedback = action === "tokens" ? "已按 Token 用量比较" : "已按调用耗时比较";
          break;
        case "input": case "output": ui.tab = action; break;
        case "full": case "summary": ui.preview = action; break;
        case "download": return data ? emit("request",{action}) : download();
        case "reject":
          ui.drafts.set(r.id,"");
          focus = "textarea";
          break;
        case "cancel":
          ui.drafts.delete(r.id);
          focus = '[data-prism="reject"]';
          break;
        case "confirm-reject": case "approve": {
          const reason = ui.drafts.get(r.id)?.trim();
          if (action === "confirm-reject" && !reason) {
            const area = root.querySelector(".pr-reason textarea");
            area.setCustomValidity("请填写退回原因");
            area.reportValidity();
            return;
          }
          if (data) return emit("request",{action,reason,id:(r.steps.find(s=>s.kind==="send")||activeStep(r)).id});
          PrismData.decide(db,r.id,action === "approve",reason);
          ui.drafts.delete(r.id);
          choose(r);
          focus = '[data-prism="reset"]';
          feedback = selected().output;
          break;
        }
        case "retry": case "verify": {
          if (data) return emit("request",{action,runId:r.id,id:cases.find(c=>c.id===r.id).step});
          const step = activeStep(r);
          if (action === "retry") {
            PrismData.retry(db,r.id);
            while (r.status === "running") PrismData.tick(db,r.id);
          } else PrismData.verify(db,r.id);
          choose(r,step);
          feedback = action === "retry" ? r.title + "已恢复，待确认发送" : step.output;
          focus = `.pr-case[data-run="${r.id}"] [data-prism="reset"]`;
          break;
        }
        case "reset": {
          const fresh = PrismData.seed().runs.find(run => run.id === r.id);
          Object.assign(r,fresh);
          ui.drafts.delete(r.id);
          choose(r);
          focus = caseId ? `.pr-case[data-run="${r.id}"] button` :
            (r.status === "review" ? '[data-prism="approve"]' : '[data-prism="jump"]');
          break;
        }
      }
      repaint(el,focus,feedback);
      emit("select",{action,tab:ui.tab,metric:ui.metric});
    });
    return () => {
      events.abort();
      live.remove();
    };
  }
  return {items, bind};
})();

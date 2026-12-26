"use strict";
// A private run history, shared by the eight examples. No template storage,
// live tools or message transport are involved in these local receipts.
const orbitPrismKit = (() => {
  const { optical, label, duration, fmt, subtotal } = createPrismOptics({
    esc, icon: Scene.icon, action: "data-prism", repeatUnit: false,
  });
  const props = typeof originalProps === "undefined" ? {} : originalProps;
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

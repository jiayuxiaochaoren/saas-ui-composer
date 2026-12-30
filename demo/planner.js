// The planner and CLI share exactly the same field and task definitions.
const { compose, describe, fields, intents } = SaaSComposer;
const $ = (selector) => document.querySelector(selector);
const sheet = $("#sheet");
const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch],
  );
function options(choices, current) {
  return Object.entries(choices)
    .map(
      ([key, label]) =>
        `<option value="${esc(key)}" ${key === String(current) ? "selected" : ""}>${esc(label)}</option>`,
    )
    .join("");
}
let toastTimer;
function notify(message) {
  $("#notice").textContent = message;
  $("#notice").classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#notice").classList.remove("visible"), 2300);
}
function dialog(title, content, kind = "") {
  sheet.className = kind;
  sheet.innerHTML = `<div class="sheet-head"><h2 id="sheet-title">${title}</h2>
    <button class="icon-btn" aria-label="关闭" data-do="close">${icon("X", 20)}</button></div>${content}`;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
  if (sheet.querySelector("[autofocus]")) sheet.querySelector("[autofocus]").focus();
}
sheet.addEventListener("click", (event) => {
  if (event.target !== sheet) return;
  const { top, right, bottom, left } = sheet.getBoundingClientRect();
  if (
    event.clientX < left ||
    event.clientX > right ||
    event.clientY < top ||
    event.clientY > bottom
  )
    sheet.close();
});
function download(text, name, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

let activePlan;
// A project stores visual preferences only. A scene change keeps the project and
// clears page overrides. No brief, customer data or global default goes to storage.
const planPreferences = (() => {
  const storageKey = "orbit.visual-projects.v1:" + location.pathname;
  const labels = Object.fromEntries(Object.entries(OrbitComponents.expressions).map(([key,v]) => [key,v.name]));
  const notes = [["references", "沿用页面", "如 财务总览"], ["likes", "保留细节", "如 分层底色"], ["dislikes", "避免细节", "如 重复粗线"]];
  let current = "";
  const drafts = new Map();
  const locks = new Map();
  function projects() {
    const list = new Map();
    locks.clear();
    try {
      for (const [name, prefs, system] of JSON.parse(localStorage.getItem(storageKey) || "[]")) {
        if (typeof name !== "string" || !name.trim() || name.length > 24 || !prefs) continue;
        try {
          OrbitComponents.validate({preferences:prefs});
          if (system?.designLock) {
            OrbitComponents.validate({system});
            locks.set(name,system);
          }
          list.set(name,prefs);
        } catch { /* Skip an obsolete profile. */ }
      }
    } catch { /* Local storage may be unavailable in an offline tab. */ }
    return list;
  }
  function choices() {
    return '<option value="">临时项目</option>' + [...projects().keys()].map(name =>
      `<option value="${esc(name)}" ${name===current?"selected":""}>${esc(name)}</option>`).join("");
  }
  function controls(b) {
    return `<label>项目偏好<select id="visual-project">${choices()}</select></label>
      ${selectField("本页设计模式", "designMode", {"":"跟随项目", ...OrbitDesignModes.labels}, b.designMode)}
      ${selectField("页面用途", "pageType", {"":"按任务判断", ...OrbitDesignModes.pageTypes}, b.pageType)}
      ${selectField("本页视觉语言", "expression", {"":"跟随项目", ...labels}, b.expression)}
      <section class="span plan-preferences">
        <button type="button" id="profile-toggle" class="plain" aria-expanded="false" aria-controls="profile-details">${icon("ChevronRight",15)}编辑项目偏好</button>
        <div id="profile-details" hidden>
        <div class="field-grid">
          <label>项目名称<input id="profile-name" maxlength="24" placeholder="保存时填写"></label>
          <label>项目视觉语言<select id="profile-expression">${options({"":"按任务推荐", ...labels})}</select></label>
          <label>项目设计模式<select id="profile-mode">${options(OrbitDesignModes.labels,"modern")}</select></label>
          <label>允许特色设计的页面<select id="profile-scope">
            <option value="auto">按任务判断</option><option value="overview">仅概览</option>
            <option value="overview,execution">概览与执行过程</option>
            <option value="none">全部关闭</option></select></label>
          <label class="span">品牌图形（可选）<input id="profile-brandMotif" maxlength="100" placeholder="例如，标志中的折角或产品轮廓"></label>
          <div class="span profile-exclude" role="group" aria-label="避用的视觉语言"><strong>避用的视觉语言</strong>
            ${Object.entries(labels).map(([key,label])=>`<label><input type="checkbox" value="${key}">${esc(label)}</label>`).join("")}
          </div>
          ${notes.map(([key,label,tip])=>`<label class="${key==="references"?"span":""}">${label}<input id="profile-${key}" maxlength="100" placeholder="${tip}"></label>`).join("")}
        </div>
        <div class="profile-actions">
          <button type="button" class="plain" id="profile-remove" hidden>删除偏好</button>
          <button type="button" id="profile-lock">保存并锁定</button>
          <button type="button" id="profile-save">保存到本机</button>
        </div>
        <small id="profile-note" role="status">沿用页面和细节可用顿号分隔。切换场景沿用项目偏好，本页选择仅用于当前简报。</small>
        </div>
      </section>`;
  }
  function read() {
    const prefs = {};
    const mode = $("#profile-mode").value, scope = $("#profile-scope").value;
    if (mode !== "modern") prefs.designMode = mode;
    if (scope !== "auto") prefs.brandPages = scope==="none" ? [] : scope.split(",");
    const preferred = $("#profile-expression").value;
    if (preferred) prefs.preferredExpression = preferred;
    const motif = $("#profile-brandMotif").value.trim();
    if (motif) prefs.brandMotif = motif;
    const avoid = Array.from(document.querySelectorAll(".profile-exclude :checked"), el=>el.value);
    if (avoid.length) prefs.avoidExpressions = avoid;
    for (const [key] of notes) {
      const values = $("#profile-"+key).value.split("、").map(v=>v.trim()).filter(Boolean);
      if (values.length) prefs[key] = values;
    }
    return prefs;
  }
  function mount(form, b, draft) {
    const name = $("#profile-name"), picker = $("#visual-project"), preferred = $("#profile-expression");
    const language = form.elements.expression, remove = $("#profile-remove"), note = $("#profile-note");
    const excluded = Array.from(form.querySelectorAll(".profile-exclude input"));
    const toggle = $("#profile-toggle"), details = $("#profile-details");
    const lock = $("#profile-lock");
    toggle.onclick = () => {
      details.hidden = !details.hidden;
      toggle.setAttribute("aria-expanded", String(!details.hidden));
      update();
    };
    const update = () => {
      const avoid = excluded.filter(el=>el.checked).map(el=>el.value);
      for (const field of [language, preferred]) {
        for (const opt of field.options) opt.disabled = avoid.includes(opt.value);
        if (avoid.includes(field.value)) field.value = "";
      }
      for (const el of excluded) el.disabled = !el.checked && avoid.length === excluded.length-1;
      const locked = !!form.approvedSystem;
      remove.hidden = !current || locked;
      lock.textContent = locked ? "解除锁定" : "保存并锁定";
      $("#profile-save").hidden = locked;
      for (const el of details.querySelectorAll(".field-grid input,.field-grid select"))
        if (locked || !excluded.includes(el)) el.disabled = locked;
      form.elements.style.disabled = locked;
      form.elements.projectMode.disabled = locked;
      delete remove.dataset.confirm;
      remove.textContent = "删除偏好";
    };
    function fill(prefs) {
      form.approvedSystem = locks.get(current);
      if (form.approvedSystem) {
        prefs=form.approvedSystem.preferences;
        form.elements.projectMode.value="existing";
        form.elements.style.value=form.approvedSystem.designLock.style;
      }
      name.value = current;
      $("#profile-mode").value=prefs.designMode || "modern";
      const scope=$("#profile-scope"), value=prefs.brandPages?.join(",") ?? "auto";
      if(value && !Array.from(scope.options).some(o=>o.value===value))
        scope.add(new Option(prefs.brandPages.map(k=>OrbitDesignModes.pageTypes[k]).join("、"),value));
      scope.value=value || "none";
      preferred.value = prefs.preferredExpression || "";
      $("#profile-brandMotif").value = prefs.brandMotif || "";
      for (const el of excluded) el.checked = !!prefs.avoidExpressions?.includes(el.value);
      for (const [key] of notes) $("#profile-"+key).value = (prefs[key] || []).join("、");
      update();
    }
    if (current && picker.value !== current) current = "";
    fill(draft || projects().get(current) || {...b.system?.preferences, ...b.preferences});
    picker.oninput = () => {
      current = picker.value;
      language.value = "";
      form.elements.designRequest.value = "";
      form.elements.designMode.value="";
      form.elements.style.value="";
      form.elements.projectMode.value=b.system && !b.system.designLock?"existing":"new";
      fill(projects().get(current) || {});
      note.textContent = form.approvedSystem ? "沿用已锁定的配色、控件和页面规范。本页试用不会覆盖锁定值。" :
        current ? "已载入项目偏好。" : "已切回临时项目。";
    };
    form.querySelector(".plan-preferences").oninput = () => {
      update();
      note.textContent = "正在试排。保存后可以在本机再次载入。";
    };
    function persist(deleting, toggleLock = false) {
      const target = name.value.trim(), list = projects();
      const wasLocked = !!form.approvedSystem;
      if (current && locks.has(current) && !(wasLocked && toggleLock)) {
        note.textContent="当前项目已锁定，请重新载入后解锁。"; return;
      }
      if (!deleting) {
        if (!target) {name.focus(); note.textContent="请先填写项目名称。"; return}
        if (target!==current && list.has(target)) {note.textContent="名称已存在，请先切换到该项目。"; return}
        if (toggleLock) {
          if (wasLocked) {
            locks.delete(target);
            form.elements.projectMode.value="new";
          } else {
            if(!activePlan){ note.textContent="请先完成有效的业务简报。"; return; }
            try { locks.set(target,SaaSComposer.lockProject(activePlan)); }
            catch (error) {note.textContent=error.message;return}
          }
        }
        list.set(target,read());
      } else {
        if (!remove.dataset.confirm) {
          remove.dataset.confirm = "true";
          remove.textContent = "确认删除";
          note.textContent = `仅删除「${current}」在本机的偏好。`;
          return;
        }
        list.delete(current);
        locks.delete(current);
      }
      try {
        localStorage.setItem(storageKey,JSON.stringify([...list].map(([key,prefs])=>
          locks.has(key) ? [key,prefs,locks.get(key)] : [key,prefs])));
      } catch {note.textContent="浏览器无法保存偏好，本次仍可试排。";return}
      if (deleting) drafts.delete(current);
      current = deleting ? "" : target;
      picker.innerHTML = choices();
      fill(list.get(current) || {});
      refreshPlan();
      note.textContent = deleting ? "已删除本机偏好。" : "已保存项目偏好。本页选择不会写入项目。";
      if (toggleLock) note.textContent=wasLocked ? "已解除锁定，可重新调整项目。" :
        "已锁定项目设计。本页试用不会覆盖项目模式和视觉语言。";
    }
    $("#profile-save").onclick = () => persist(false);
    lock.onclick = () => persist(false,true);
    remove.onclick = () => persist(true);
  }
  return {
    controls, mount, read,
    draft: () => drafts.get(current)?.[state.view],
    remember(brief) {
      if (!drafts.has(current)) drafts.set(current,{});
      drafts.get(current)[state.view] = brief;
    },
  };
})();

// Constrain links to examples in this bundle. A compact design can point
// directly to the underlying control instead of a full branded view.
function graphicExample(v, compare = "") {
  if (!v?.href || Scene.online) return null;
  const component = /^orbit\.html\?tool=(prism|weft)&item=([a-z-]+)$/.exec(v.href);
  if (component) return { label: v.name, href: Scene.url("orbit") + v.href.slice("orbit.html".length) };
  const url = /^(agent|project)\.html\?view=([ABC])(&access=read)?(?:#(\w+))?$/.exec(v.href);
  if (!url) return null;
  const [, key, view, access = "", page] = url;
  const label = (key === "agent" ? Scene.agentViews : Scene.projectViews)[view];
  const params = "view=" + view + access + (compare ? "&compare=" + compare : "");
  return { label: view + " · " + label + (access ? "（只读）" : ""), href: Scene.url(key, page, params) };
}
function benchmarkSummary({benchmarks}) {
  if (!benchmarks.length) return "";
  const active = benchmarks.filter(ref => ref.active);
  return `<details class="visual-review benchmark-review">
    <summary>审美基准 · ${active.map(ref=>esc(ref.name)).join(" / ")}</summary>
    <dl>${active.map(ref=>`<div><dt>${esc(ref.role)}</dt><dd>${esc(ref.rule)}</dd></div>`).join("")}</dl>
    ${Scene.online ? "" : `<nav class="plan-modules" aria-label="现代精致参考">
      ${benchmarks.map(ref => {
        const href = ref.key === "commerce" ? Scene.url("commerce") : Scene.url("orbit","","tool=precision&theme="+ref.key);
        return `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(ref.name)} ${icon("ArrowUpRight",13)}</a>`;
      }).join("")}
    </nav>`}
  </details>`;
}

function brandSummary({brandGraphic, acceptance}) {
  if (!brandGraphic) return "";
  const {mode, reason, target, motif, variants, compact} = brandGraphic;
  const labels = {"A6.1":"潮汐航迹", "A6.2":"市场海图", "A6.3":"灯塔夜航"};
  const examples = [...new Set(variants.map(v => v.example).filter(id => typeof id === "string" && Object.hasOwn(labels,id)))];
  const [first, second = first === "A6.3" ? "A6.1" : "A6.3"] = examples;
  const checks = acceptance.brandGraphic || [];
  const row = (title, copy) => copy ? `<div><dt>${esc(title)}</dt><dd>${esc(copy)}</dd></div>` : "";
  function workflowGraphic(v) {
    const example = graphicExample(v);
    return example ? `<div><dt>交互示例</dt><dd><a target="_blank" rel="noopener" href="${esc(example.href)}">${esc(example.label)} ${icon("ArrowUpRight",13)}</a></dd></div>` : "";
  }
  const fieldsFor = v => [
    workflowGraphic(v),
    row("数据字段", Object.values(v.bindings).join("、")),
    row("定位依据", v.keys.join("、")),
    row("交互", v.interaction),
    row("数据不足", v.fallback),
  ].join("");
  const [primary, ...alternatives] = variants;
  return `<details class="visual-review brand-review" data-graphic="main">
    <summary>品牌图形 · ${esc(primary?.name || "沿用原视图")}</summary>
    <p>${esc(reason)}</p>
    ${Scene.online || !first ? "" : `<nav class="plan-modules" aria-label="出海工作台图形参考">
      ${examples.map(id => `<a href="${Scene.url("launch",id)}" target="_blank" rel="noopener">${id} ${labels[id]} ${icon("ArrowUpRight",13)}</a>`).join("")}
      <a href="${Scene.url("launch",first)}&amp;compare=${second}" target="_blank" rel="noopener">对照 ${first} / ${second} ${icon("ArrowUpRight",13)}</a>
    </nav>`}
    ${primary ? `<dl>
      ${row(mode === "integrated" ? "沿用图形" : "简化图形", motif)}
      ${row("推荐 · "+target, primary.geometry)}
      ${fieldsFor(primary)}
      ${row("窄屏与密集数据", compact)}
    </dl>` : ""}
    ${alternatives.map(v => `<details data-graphic="${esc(v.key)}">
      <summary>备选 · ${esc(v.name)}</summary>
      <dl>${row("绘制", v.geometry)}${fieldsFor(v)}</dl>
    </details>`).join("")}
    ${checks.length ? `<ol>${checks.map(text => `<li>${esc(text)}</li>`).join("")}</ol>` : ""}
  </details>`;
}

function revisionSummary(revision) {
  if (!revision) return "";
  const { level, name, reason, directions, verify } = revision;
  return `<section class="revision-result" aria-label="改版建议">
    <div class="visual-name"><strong>${esc(level)} · ${esc(name)}</strong><small>改版幅度</small></div>
    <p>${esc(reason)}</p>
    ${directions.map(({ focus, structure, entry, craft }, index) => `
      <details class="revision-direction" ${index === 0 ? "open" : ""}>
        <summary>${directions.length > 1 ? "方案 " + (index + 1) : "调整重点"} · ${esc(focus)}</summary>
        <dl>
          <div><dt>结构</dt><dd>${esc(structure)}</dd></div>
          <div><dt>入口</dt><dd>${esc(entry)}</dd></div>
          <div><dt>细节</dt><dd>${esc(craft)}</dd></div>
        </dl>
      </details>`).join("")}
    <div class="revision-verify"><strong>验收</strong> · ${esc(verify)}</div>
  </section>`;
}

// The editor has authorized role labels, not row data. Preview the actual
// proposed partitions without inventing readings or interactive commands.
function proposedRegions(design,idea){
  const {labels}=design.layoutStudy.model;
  const {ink,muted,line,accent,tint,surface}=design.system;
  const areas=new Map(idea.regions.map(r=>[r.key,r]));
  return `<div aria-label="结构草图" style="display:grid;gap:5px;margin:10px 0">
    ${idea.desktop.map((row,i)=>`<div style="display:grid;grid-template-columns:${idea.tracks[i].map(w=>"minmax(0,"+w+"fr)").join(" ")};gap:5px">
      ${row.map(k=>{
        const r=areas.get(k),lead=r.emphasis==="primary",step=idea.flow.indexOf(k)+1;
        return `<div style="background:${lead?tint:surface};padding:10px;border:1px solid ${lead?accent:line};border-radius:6px;overflow-wrap:anywhere;color:${ink}">
          <strong>${step} · ${esc(r.title)}</strong>
          <div style="color:${muted};font-size:12px;margin-top:4px">${esc(r.fields.map(f=>labels[f]).join(" · "))}</div>
        </div>`;
      }).join("")}
    </div>`).join("")}
  </div>`;
}
function visualSummary(design) {
  const { expression, hierarchy, acceptance } = design;
  const {key, name, type, surface, source} = expression;
  const sample = {refined:"A1", airy:"A2", finance:"A3", data:"A4", productivity:"A5", brand:"A6"}[key];
  const pair = [["A1","A2"],["A3","A4"],["A5","A6"]].find(ids=>ids.includes(sample)) || ["A1","A2"];
  const {chart, composition} = design;
  const workflow = design.reuse.items.find(item => ["prism", "weft"].includes(item.group));
  const [first, second] = design.brandGraphic?.variants || [];
  const compare = first?.example && second?.example && second.href && graphicExample(first, second.example);
  const alternatives = composition?.alternatives || [];
  const showChart = chart && chart.kind !== "none";
  const tokens = OrbitComponents.expressionTokens(key);
  const style = Object.entries(tokens).map(([k,v])=>`--${k}:${v}`).join(";");
  const origin = {page:"本页指定",project:"项目偏好",recommended:"按任务推荐"}[source];
  const emphasis = {primary:"主要",secondary:"辅助",context:"背景信息"};
  const material = {flat:"平面",raised:"悬浮",inset:"内嵌",solid:"实体操作",feature:"重点展示"};
  return `<section class="plan-visual" aria-label="视觉语言与页面层级">
    <div class="visual-name mode-result"><strong>${esc(design.mode.name)}</strong>
      <small>${design.system.designLock?"项目已锁定 · ":""}${design.mode.reduced?"按页面调整":design.mode.source==="page"?"本页试用":"项目模式"}</small></div>
    <p>${esc(design.mode.reason ? design.mode.reason+"。" : "")}${esc(design.mode.presentation)}</p>
    ${benchmarkSummary(design.mode)}
    <div class="visual-name"><strong>${esc(name)}</strong><small>${esc(origin)}</small></div>
    <div class="profile-sample" aria-label="数字排印示例" style="${style}">
      <span>排印示例</span><strong>1,286</strong><b>628</b>
    </div>
    <p>${esc(type)}${esc(surface)}</p>
    ${design.visualDirection?`<p>${esc(design.visualDirection.reason)}</p>`:""}
    ${design.layoutStudy?`<details class="visual-review"><summary>构图依据 · ${design.layoutStudy.shortlist.length} 种待试排</summary>
      <p>${esc(design.layoutStudy.model.relation.check)}${esc(design.layoutStudy.limitation||"")}</p>
      ${design.layoutStudy.shortlist.map(c=>`<p><strong>${esc(c.structure)}</strong> · ${esc(c.why)}</p>`).join("")}
      ${design.layoutStudy.rejected.map(c=>`<p>${esc(c.reason)}</p>`).join("")}
    </details>`:""}
    ${hierarchy ? `<div class="plan-lead"><strong>先看${esc(hierarchy.primary.title)}</strong> · ${esc(hierarchy.primary.action)}</div>`:""}
    ${Scene.online ? "" : workflow ? `<nav class="plan-modules" aria-label="业务交互参考">
      <a target="_blank" rel="noopener" href="${Scene.url("orbit")}?tool=${workflow.group}">${workflow.group === "prism" ? "AI Agent" : "项目协作"}组件 ${icon("ArrowUpRight",13)}</a>
      ${compare ? `<a target="_blank" rel="noopener" href="${esc(compare.href)}">对照 ${esc(first.name)} / ${esc(second.name)} ${icon("ArrowUpRight",13)}</a>` : ""}
    </nav>` : `<nav class="plan-modules" aria-label="出海工作台视觉参考">
      ${sample ? `<a target="_blank" rel="noopener" href="${Scene.url("launch",sample)}">出海工作台 · ${sample} ${icon("ArrowUpRight",13)}</a>`:""}
      <a target="_blank" rel="noopener" href="${Scene.url("launch",pair[0])}&amp;compare=${pair[1]}">出海对照 · ${pair.join(" / ")} ${icon("ArrowUpRight",13)}</a>
      <a target="_blank" rel="noopener" href="${Scene.url("orbit")}?tool=lab&amp;scene=launch&amp;expression=${key}&amp;pair=layout">实验室 · 布局对照 ${icon("ArrowUpRight",13)}</a>
    </nav>`}
    ${showChart ? `<details class="visual-review chart-review"><summary>图表 · ${esc(chart.title)}</summary>
      <dl>${[["绘制",chart.geometry],["尺度",chart.axes],["系列",chart.series],["联动",chart.interaction],
        ["数据密集",chart.dense],["缺失与异常",chart.fallback]].map(([label,copy])=>`<div><dt>${label}</dt><dd>${esc(copy)}</dd></div>`).join("")}</dl>
      ${Scene.online || chart.kind==="distribution" ? "" : `<nav class="plan-modules"><a href="${Scene.url("orbit")}?tool=charts&amp;item=chart-quality&amp;expression=${key}&amp;kind=${chart.kind}" target="_blank" rel="noopener">回款数据 · 图表示例 ${icon("ArrowUpRight",13)}</a></nav>`}
    </details>`:""}
    ${Scene.online?"":`<nav class="plan-modules mode-preview"><a href="${Scene.url("modes")}?scene=${workflow?.group==="prism"?"agent":workflow?.group==="weft"?"project":"launch"}&amp;mode=${design.mode.requested}" target="_blank" rel="noopener">对照四种设计模式 ${icon("ArrowUpRight",14)}</a></nav>`}
    ${brandSummary(design)}
    ${alternatives.map(alt=>`<details class="visual-review layout-option">
      <summary>备选 · ${esc(alt.tracks?alt.structure:alt.focus)}</summary>
      ${alt.tracks?proposedRegions(design,design.layoutStudy.shortlist.find(c=>c.key===alt.key)):`<p>${esc(alt.structure)}</p>`}
      <dl><div><dt>桌面布局</dt><dd class="plan-rows">${alt.desktop.map(row=>`<span>${row.map(title=>`<b>${esc(title)}</b>`).join("")}</span>`).join("")}</dd></div>
      <div><dt>窄屏顺序</dt><dd>${esc(alt.hierarchy.compact.join(" → "))}</dd></div>
      <div><dt>组件</dt><dd>${esc(alt.components.join("、"))}</dd></div>
      ${alt.chart.kind==="none"?"":`<div><dt>${esc(alt.chart.title)}</dt><dd>${esc(alt.chart.axes)}</dd></div>`}
      </dl><ol>${alt.path.map(text=>`<li>${esc(text)}</li>`).join("")}</ol>
    </details>`).join("")}
    <details class="visual-review"><summary>${hierarchy?"整页层级与":""}视觉验收要点</summary>
      ${hierarchy ? `<dl>${hierarchy.regions.map(r=>`<div>
        <dt>${esc(r.title)} · ${emphasis[r.emphasis]} · ${material[r.material]}</dt>
        <dd>${esc(r.action)}<br>${esc(r.fallback)}</dd>
        </div>`).join("")}
        <div><dt>窄屏</dt><dd>${esc(hierarchy.compact.join(" → "))}</dd></div></dl>` : ""}
      <ol>${acceptance.quality.map(text=>`<li>${esc(text)}</li>`).join("")}</ol>
    </details>
    <details class="visual-review style-review"><summary>风格细则 · ${esc(design.style.name)}</summary>
      <dl>${[["components","组件造型"],["cards","卡片设计"],["charts","图表表现"],["interaction","交互细节"],["verify","风格验收"]]
        .map(([k,label])=>`<div><dt>${label}</dt><dd>${esc(design.style.craft[k])}</dd></div>`).join("")}</dl>
      ${Scene.online ? "" : `<nav class="plan-modules"><a href="${Scene.url("orbit")}?tool=lab&amp;scene=commerce&amp;pair=style&amp;style=${design.style.key}" target="_blank" rel="noopener">用电商仪表盘对照风格 ${icon("ArrowUpRight",13)}</a></nav>`}
    </details>
  </section>`;
}

const domainExamples = Object.entries(SaaSComposer.templates).map(([key, brief]) => [
  Scene.profiles[key][0],
  brief,
]);
const homeBrief = {
  projectMode: "new", environment: "living",
  role: "家庭管理员", entity: "家居设备", intent: "edit", access: "write",
  goal: "选择房间调节设备，核对当前状态并设置全屋定时场景",
  fields: {zone: "房间", geo: "户型图热区", station: "设备名称", setting: "目标温度", metric: "实测温度"},
};
const medicalBrief = {
  role: "门诊协调员", entity: "门诊候诊记录", intent: "triage", access: "write",
  goal: "按科室核对到诊记录和接诊医生，依次叫号并跟踪候诊状态",
  fields: { record: "就诊编号", group: "科室", stage: "候诊状态", time: "报到时间", owner: "接诊医生" },
};
const dispatchBrief = {
  role: "物流调度员", entity: "异常运单", intent: "triage", access: "write",
  goal: "优先查看临近承诺时限的异常运单，核对运输轨迹和延误变化，跟进处置",
  fields: {
    record: "运单号", now: "班次当前时间",
    alert: "异常等级", deadline: "承诺送达时间", stage: "处置状态", owner: "调度员",
    group: "运输线路", geo: "上报坐标", metric: "预计延误分钟数", time: "上报时间",
  },
};
const operationLabels = {
  routes: "运输线路", depots: "仓网管理", shift: "当班时限", capacity: "派车核载", reports: "经营分析",
};
const examples = [
  [
    "售后 · 退款审核",
    {
      role: "审核专员",
      entity: "退款申请",
      goal: "依次核对退款依据，复核金额后提交处理结果",
      intent: "triage",
      fields: { deadline: "处理截止时间", stage: "审核状态", owner: "经办人" },
      access: "review",
    },
  ],
  [
    "维修 · 缺件分析",
    {
      role: "仓储主管",
      entity: "维修单",
      goal: "看当前哪类设备的缺件工单最多",
      intent: "analyze",
      fields: { metric: "缺件工单数", group: "设备类型" },
    },
  ],
  [
    "出行 · 车辆排班",
    {
      role: "车队调度",
      entity: "用车预约",
      goal: "找出同一辆车的重叠排班",
      intent: "schedule",
      fields: { start: "出车时间", end: "归还时间", group: "车牌号", owner: "司机" },
      access: "write",
    },
  ],
  [
    "门店 · 到店预约",
    {
      role: "门店接待",
      entity: "预约",
      goal: "确认今天每个时段有谁到店",
      intent: "schedule",
      fields: { start: "预约到店时间", owner: "顾问" },
      device: "mobile",
    },
  ],
  [
    "运维 · 服务告警",
    {
      role: "值班工程师",
      entity: "服务",
      goal: "定位出错的服务，查看受影响的请求",
      intent: "monitor",
      fields: { alert: "服务告警等级", metric: "请求失败率", time: "采样时间", owner: "值班人" },
    },
  ],
  [
    "物流 · 附近网点",
    {
      role: "配送员",
      entity: "自提网点",
      goal: "按位置比较附近的自提点",
      intent: "locate",
      fields: { geo: "网点经纬度" },
      device: "mobile",
    },
  ],
  [
    "设计 · 选取素材",
    {
      role: "视觉设计师",
      entity: "素材",
      goal: "按画面挑选已获授权的封面",
      intent: "browse",
      fields: { preview: "素材缩略图" },
      volume: "large",
    },
  ],
  [
    "客服 · 客户沟通",
    {
      role: "客服专员",
      entity: "客户会话",
      goal: "读完客户历史消息后回复本人负责的会话",
      intent: "reply",
      fields: { thread: "客户消息列表", owner: "接待人" },
      scope: "self",
      access: "write",
    },
  ],
  [
    "空间 · 设备控制",
    {
      role: "设施管理员",
      entity: "会议室设备",
      goal: "按房间核对温度与设定值并调整当前设备",
      intent: "edit",
      access: "write",
      fields: {
        zone: "房间编号",
        geo: "平面热区",
        station: "设备编号",
        setting: "目标温度",
        metric: "实测温度",
      },
    },
  ],
  [
    "财务 · 预算分配",
    {
      role: "财务负责人",
      entity: "部门预算",
      goal: "在总额和科目下限内调整预算，核对各项差额",
      intent: "edit",
      access: "review",
      fields: {
        group: "费用科目",
        budget: "部门总额",
        allocated: "已分配额",
        committed: "已承诺金额",
      },
    },
  ],
  [
    "系统 · 角色权限",
    {
      role: "管理员",
      entity: "角色",
      goal: "检查角色的生效范围，复核权限变更后保存",
      intent: "edit",
      fields: {},
      access: "review",
    },
  ],
];
function workflowPreview(p) {
  if (Scene.online) return "";
  const { entity, fields: f } = p.brief;
  const { agent, collaboration } = SaaSComposer.workflowPresets;
  const link = (key, label, view, page = "") => {
    const query = new URLSearchParams({ view });
    if (p.permission === "read") query.set("access", "read");
    return `<a target="_blank" rel="noopener" href="${esc(Scene.url(key, page, query.toString()))}">${label} ${icon("ArrowUpRight", 13)}</a>`;
  };
  const views = (key, options, page) => Object.entries(options)
    .map(([id, label]) => link(key, id + " " + label, id, page)).join("");
  const has = id => p.design.reuse.items.some(item => item.id === id);
  if (entity === agent.entity && has("prism-steps") && ["lookup", "triage"].includes(p.brief.intent)) {
    const triage = p.brief.intent === "triage";
    return `<nav class="plan-modules" aria-label="棱镜 Prism 记录核对">
      ${link("agent", "运行记录", "A", "runs")}
      ${triage && has("prism-review") ? link("agent", "待我确认", "A", "reviews") : ""}
    </nav>`;
  }
  if (entity === agent.entity && p.layout === "conversation" && has("prism-steps"))
    return `<nav class="plan-modules" aria-label="棱镜 Prism 执行视图">${views("agent", Scene.agentViews)}</nav>
      <small class="example-changes">棱镜 Prism · 同一组模拟任务。${p.permission === "read" ? "以只读身份打开。" : "工具调用仅在本地模拟。"}</small>`;
  if (entity !== collaboration.entity || !f.project || !f.record || f.project === f.record) return "";
  const page = { timeline: "gantt", board: "board", table: "list", queue: "list" }[p.layout];
  if (!page) return "";
  const related = [];
  if (has("weft-load")) related.push(link("project", "资源负载", "A", "load"));
  if (has("weft-deps")) related.push(link("project", "任务依赖", "A", "deps"));
  return `<nav class="plan-modules" aria-label="织序 Weft 项目视图">${views("project", Scene.projectViews, page)}</nav>
    ${related.length ? `<nav class="plan-modules" aria-label="改期影响">${related.join("")}</nav>` : ""}
    <small class="example-changes">织序 Weft · 同一组模拟任务。${p.permission === "read" ? "以只读身份打开。" : "改期时先复核受影响的任务。"}</small>`;
}
function explainPlan(p, editable = false) {
  const { title, reason, main, support, action, mobile, density, warnings } = p;
  const rows = [
    ["承载", p.admin.placement],
    ["组合", p.admin.composition.join(" → ")],
    ...(main === p.admin.composition.join("，") ? [] : [["首屏", main]]),
    ...(support.length ? [["辅助", support.join("。")]] : []),
    ["归属", p.pageLayout.scope],
    ["排版", p.pageLayout.alignment],
    ["验收", p.pageLayout.verify],
    ["视觉", p.visual],
    ["风格", p.design.style.name + " · " + p.design.style.description],
    ["撞色", p.design.emphasis.name + " · " + p.design.emphasis.description],
    ["节奏", p.design.interaction.guidance],
    ["静态验收", p.design.acceptance.verify],
    ["遮挡检查", p.design.acceptance.occlusion],
    ["动效", p.design.motion.feedback],
    ["弱动效", p.design.motion.reduced],
    ["复测", p.design.motion.verify],
    ["操作", action],
    ["宽屏", p.wide],
    ["小屏", mobile],
  ];
  if (p.brief.device === "mobile") rows.unshift(rows.pop());
  const finance = !Scene.online && p.layout === "allocation" && p.brief.fields.account;
  const crm = !Scene.online && p.brief.entity === SaaSComposer.workflowPresets.crm.entity &&
    p.brief.fields.customer && {
      board: ["pipeline", "crmPipeline", "销售管道"],
      table: ["customers", "crmCustomers", "客户档案"],
      queue: ["customers", "crmCustomers", "客户档案"],
      transition: p.brief.intent === "lookup" && ["customers", "crmCustomers", "客户档案"],
      calendar: ["tasks", "crmTasks", "跟进日程"],
      comparison: ["reports", "crmReports", "销售分析"],
      trend: ["reports", "crmReports", "销售分析"],
    }[p.layout];
  const preview = crm ? crm[1] : finance ? "financeBudget" : p.template === "studio" ? (p.admin.entry === "timeline" ? "timeline" : "studio")
    : p.layout === "facility" ? "beds" : p.template || (p.brief.entity === homeBrief.entity ? "home" :
      /门诊|住院|医疗/.test(p.brief.entity) ? "medical" :
      /物流|运单|调度|运输|线路/.test(p.brief.entity+p.brief.role) ? (p.pageLayout.mode === "routes" ? "routes" : "dispatch") :
      p.layout === "board" ? "pipeline" : ["calendar", "timeline"].includes(p.layout) ? "schedule" :
      p.layout === "table" ? "ledger" : p.layout === "conversation" ? "timeline" :
      p.layout === "queue" ? "renewal" : "orbit");
  const labQuery = new URLSearchParams({tool:"lab",scene:preview,style:p.design.style.key,
    emphasis:p.design.emphasis.key,theme:p.palette.key,expression:p.design.expression.key});
  if (preview==="commerce" && p.design.expression.source==="recommended") labQuery.delete("expression");
  const params = new URLSearchParams(p.parameters).toString();
  const example = (id) => Scene.url(p.template, id, esc(params));
  const reference = p.admin.reference;
  const names = SaaSComposer.moduleNames[p.template];
  const waitingRoom = p.layout === "queue" && p.brief.entity === medicalBrief.entity &&
    p.brief.fields.record && p.brief.fields.stage;
  const bedPreview = !Scene.online && p.layout === "facility" && /床位|转床/.test(p.brief.entity)
    ? ({"res-capacity": ["beds","beds"], "res-timeline": ["turnover","beds?view=time"],
        "res-transfer": ["transfer","beds?patient=ZY061801"],
        "res-map": ["ward","beds?zone=W01"]}[p.resourceView] || ["bedcards","beds?view=cards"])
    : null;
  const c = p.design.component;
  const cards = p.design.cards;
  const dispatch = cards.reference;
  const dispatchUrl = dispatch ? Scene.url(dispatch.template, dispatch.page) : "";
  const dispatchLabel = dispatch && {overview: "调度总览", depots: "仓网管理", routes: "双向卡片", "route-map": "线路地图", dispatch: "派车工作台", orders: "运单管理", tracking: "在途追踪", exceptions: "异常中心", reports: "经营分析"}[dispatch.page];
  const projectColors = {...p.design.system,...p.design.color.page};
  const paletteQuery = p.palette.source === "project" ? "" : "&amp;theme=" + p.palette.key;
  const bindings = Object.entries(p.design.color.bindings).map(([part, variable]) => {
    const role = variable.slice(2);
    const color = projectColors[role === "primary" ? "brand" : role];
    return `<span><i aria-hidden="true" style="background:${color}"></i>${esc(part)}<code>${variable}</code></span>`;
  }).join("");
  const changes = [
    p.parameters.frames && "隐藏时间轴",
    p.parameters.rights && "音乐仅试听",
    p.parameters.music && "隐藏音乐库",
    p.parameters.access && "只读",
    p.parameters.history && "仅当前读数",
    p.parameters.metric && "仅设备状态",
    p.parameters.line && "单产线",
    p.parameters.product && "收起商品区",
    p.parameters.preview && (p.template === "studio" ? "项目仅显示文字" : "商品仅显示文字"),
    p.parameters.channel && "收起渠道区",
    p.parameters.schedule === "off" && "隐藏日程",
    p.parameters.schedule === "view" && "排期仅查看",
    p.parameters.volume && "列表优先",
    p.parameters.view === "orders" && "订单优先",
    p.parameters.view === "rows" && "列表优先",
  ].filter(Boolean);
  return `<div class="plan-title"><h3>${icon("PanelsTopLeft", 19)}${esc(title)}</h3><span>${esc(density)}</span></div>
    ${revisionSummary(p.design.revision)}
    ${
      p.template
        ? `<a class="example-shot" href="${example(p.admin.entry)}" target="_blank" rel="noopener">
      <img alt="${names[p.admin.entry]}界面" src="${scenePreviews[p.template + "#" + p.admin.entry]}">
      <span>${Scene.online ? "查看截图 · " : "打开"}${names[p.admin.entry]} ${icon("ArrowUpRight", 14)}</span></a>
      ${
        p.admin.modules.length > 1
          ? `<nav class="plan-modules" aria-label="其他后台入口">${p.admin.modules
              .filter((id) => id !== p.admin.entry)
              .map(
                (id) =>
                  `<a target="_blank" rel="noopener" href="${example(id)}">${names[id]}${icon("ArrowUpRight", 13)}</a>`,
              )
              .join("")}</nav>`
          : ""
      }
      ${changes.length ? `<small class="example-changes">${Scene.online ? "截图保留默认数据，以下调整写入简报" : "示例将按当前条件打开"} · ${changes.join(" · ")}</small>` : ""}`
        : crm
          ? `<a class="example-shot" href="${Scene.url("crm",crm[0],p.brief.access==="write"?"":"access=read")}" target="_blank" rel="noopener">
            <img alt="弦光 CRM · ${crm[2]}" src="${crmShots[crm[0]]}">
            <span>打开演示 · ${crm[2]} ${icon("ArrowUpRight", 14)}</span></a>
            <small class="example-changes">演示使用模拟客户数据。${p.brief.access==="write"?"":"以只读身份打开。"}</small>`
        : finance
          ? `<a class="example-shot" href="${Scene.url("finance","budget")}" target="_blank" rel="noopener">
            <img alt="衡序财务 · 预算管理" src="${financeShots.budget}">
            <span>打开演示 · 预算管理 ${icon("ArrowUpRight", 14)}</span></a>
            <small class="example-changes">使用模拟账本，调整仅写入简报。</small>`
        : dispatch
          ? `<a class="example-shot" href="${dispatchUrl}" target="_blank" rel="noopener">
            <img alt="行川物流 · ${dispatchLabel}" src="${Scene.online ? scenePreviews["dispatch#" + dispatch.page] : dispatchShots[dispatch.page]}">
            <span>打开演示 · ${dispatchLabel} ${icon("ArrowUpRight", 14)}</span></a>
            <small class="example-changes">独立演示数据，调整仅写入简报。</small>`
        : reference
          ? `<a class="example-shot" href="${Scene.url(reference.template, reference.page)}" target="_blank" rel="noopener">
          <img alt="${reference.label}页面" src="${scenePreviews[reference.template + "#" + reference.page]}">
          <span>参考${reference.label}布局 ${icon("ArrowUpRight", 14)}</span></a>`
          : bedPreview
            ? `<a class="example-shot" href="${Scene.url("medical", bedPreview[1])}" target="_blank" rel="noopener">
              <img alt="清和医疗 · ${esc(p.title)}" src="${medicalShots[bedPreview[0]]}">
              <span>打开演示 · ${esc(p.title)} ${icon("ArrowUpRight", 14)}</span></a>
              <small class="example-changes">演示使用独立的模拟数据，业务字段与权限以简报为准。</small>`
          : waitingRoom
            ? `<a class="example-shot" href="${Scene.url("medical", "queue")}" target="_blank" rel="noopener">
              <img alt="清和医疗 · 分诊叫号" src="${Scene.online ? scenePreviews["medical#queue"] : medicalShots.queue}">
              <span>${Scene.online ? "查看截图" : "打开演示"} · 分诊叫号 ${icon("ArrowUpRight", 14)}</span></a>
              <small class="example-changes">示例采用独立模拟数据，编排修改仅写入简报。</small>`
          : p.layout === "space" && p.brief.entity.includes("家居")
            ? `<a class="example-shot" href="${Scene.url("home")}" target="_blank" rel="noopener"><img alt="智能家居 · 全屋总览" src="${Scene.online ? scenePreviews.home : homeShots.overview}"><span>${Scene.online ? "查看截图" : "打开演示"} · 智能家居 ${icon("ArrowUpRight", 14)}</span></a>
              <small class="example-changes">示例采用独立模拟数据，编排修改仅写入简报。</small>`
          : ["space", "allocation"].includes(p.layout)
            ? `<a class="example-shot" href="${Scene.url("orbit")}?tool=motion&case=${p.design.motion.scene}${paletteQuery}" target="_blank" rel="noopener"><img alt="${esc(p.title)} · 模拟数据" src="${orbitLabShots[p.layout]}"><span>交互示例 · ${esc(p.title)} ${icon("ArrowUpRight", 14)}</span></a>
              <small class="example-changes">使用独立模拟数据，示例操作不代表项目权限。</small>`
            : p.design.layoutStudy?.applied
              ? proposedRegions(p.design,p.design.layoutStudy.shortlist[0])
              : wireframe(p.layout, projectColors)
    }
    ${workflowPreview(p)}
    <p>${esc(reason)}</p>
    ${p.design.motion.scene === "revenue" ? `<nav class="plan-modules"><a href="${Scene.url("orbit")}?tool=motion&case=revenue${paletteQuery}" target="_blank" rel="noopener">体验分组与日期联动 ${icon("ArrowUpRight", 14)}</a></nav>` : ""}
    <div class="recipe" aria-label="推荐组件">${p.components.map((c) => `<span>${esc(c)}</span>`).join("")}</div>
    ${visualSummary(p.design)}
    <section class="plan-reuse" aria-label="组件复用">
      <strong>可复用组件</strong>
      <details class="plan-imports plan-regions">
        <summary>按区域查看选型 · ${p.design.library.regions.length} 处</summary>
        <small>按当前任务和可用字段推荐。各区域独立核对，导入时合并相同组件。</small>
        ${p.design.library.regions.map(r => {
          const info=r.id ? `<a href="${Scene.url("orbit")}?tool=library&item=${encodeURIComponent(r.id)}${paletteQuery}" target="_blank" rel="noopener">${esc(r.name)} ${icon("ArrowUpRight",13)}</a>` :
            r.status==="adapt" ? "需要适配" : "缺少可用原件";
          return `<p><b>${esc(r.key)}</b> · ${info}<br>${esc(r.reason)}
            <small>${esc(Object.values(r.bindings).join(" · "))}</small></p>`;
        }).join("")}
      </details>
      ${p.design.library.items.length ? `<section class="plan-imports">
        <b>可直接引入 · ${p.design.library.items.length} 项</b>
        <details><summary>接入项目</summary><code>${esc(p.design.library.command)}</code><code>${esc(p.design.library.imports)}</code>
        <small>在目标项目执行，可更改输出目录。下方示例用于核对交互。</small>
        ${p.design.library.items.map(c=>`<p><b>${esc(c.name)}</b> · ${esc(c.adapt)}</p>`).join("")}</details>
      </section>` : ""}
      ${p.design.reuse.items.map((item) => `<div>
        <a target="_blank" rel="noopener" href="${Scene.url("orbit")}?tool=${esc(item.example)}${paletteQuery}">${esc(item.name)} ${icon("ArrowUpRight", 14)}</a>
        <span>${esc(Object.values(item.bindings).join(" · "))}</span>
        <div>${esc(item.apply)}</div>
        <small>${esc(item.fallback)}</small>
      </div>`).join("")}
      <small>${esc(p.design.reuse.scope)}示例使用模拟数据。</small>
    </section>
    <div class="plan-theme">${p.palette.source === "project" ? `<span class="system-colors">${p.palette.colors.map((color) => `<i style="background:${color}"></i>`).join("")}</span>` : orbitLook.swatch(p.palette.key)}<b>${esc(p.palette.name)}</b>
      ${editable ? `<select aria-label="简报配色" id="brief-theme">${options({ auto: p.brief.projectMode === "existing" ? "沿用已有配色" : "按业务推荐", ...Object.fromEntries(Object.entries(OrbitThemes.themes).map(([k, t]) => [k, t.name])) }, p.brief.theme || "auto")}</select>` : ""}
      <small>${p.palette.usage}</small>
      ${Scene.online || !Object.hasOwn(OrbitThemes.themes,p.palette.key) || p.palette.source==="project" ? "" :
        `<a href="${Scene.url("orbit")}?${esc(labQuery.toString())}" target="_blank" rel="noopener">主题实验室 · ${esc(ThemeLab.sceneName(preview))}试色 ${icon("ArrowUpRight", 14)}</a>`}
    </div>
    ${cards.items.length || dispatch ? `<section aria-label="卡片组合">
      <p><strong>卡片组合</strong> · ${esc(cards.guidance)}</p>
      <dl>${cards.items.map((item) => `<div><dt>${item.role === "辅助" ? "辅卡" : item.role}</dt><dd><b>${item.name}</b> · ${esc(item.reason)}</dd></div>`).join("")}</dl>
      <nav class="plan-modules" aria-label="卡片组合示例">
        ${cards.items.map((item) => `<a href="${Scene.url("orbit")}?tool=${esc(item.example)}${paletteQuery}" target="_blank" rel="noopener">${item.name} ${icon("ArrowUpRight", 13)}</a>`).join("")}
        ${dispatch ? `<a href="${dispatchUrl}" target="_blank" rel="noopener">物流调度参考 ${icon("ArrowUpRight", 13)}</a>` : ""}
      </nav></section>` : `<p>${esc(cards.guidance)}</p>`}
    <details class="component-plan" ${p.brief.component || p.template === "studio" ? "open" : ""}><summary>组件规范 · ${esc(c.name)}</summary>
    <p>${esc(p.design.baseline)}</p>
    <div class="plan-bindings" role="group" aria-label="控件部位与配色变量">${bindings}</div>
    ${c.example ? `<nav class="plan-modules" aria-label="组件示例"><a href="${Scene.url("orbit")}?tool=${esc(c.example)}${paletteQuery}" target="_blank" rel="noopener">查看${c.example.includes("&item=") ? esc(c.name) : OrbitComponents.kinds[c.kind]}示例 ${icon("ArrowUpRight", 13)}</a>${["import", "batch"].includes(c.kind) ? `<a href="${Scene.url("orbit")}?tool=loading${paletteQuery}" target="_blank" rel="noopener">查看任务进度 ${icon("ArrowUpRight", 13)}</a>` : ""}</nav>` : ""}
    <dl>
    ${[["沿用", c.anchor], ["构成", c.structure], ["间距", c.spacing], ["层次", c.treatment],
      ["明暗", p.design.color.guidance],
      ...(p.design.color.series.length ? [["图例", "按实际系列取用，排序后保持对应。" + p.design.color.series.map(s => s.color + " " + s.mark).join(" · ")]] : []),
      ["材质", p.design.material.target + " · " + p.design.material.name + "。" + p.design.material.guidance],
      ["适配", c.fit.guidance], ["换肤", p.design.color.verify], ["状态", c.states.join("、")], ["等待", c.loading.guidance], ["键盘", c.keyboard], ["小屏", c.compact], ...c.gates.map((g) => ["条件", g])].map(([key, value]) => `<div><dt>${key}</dt><dd>${esc(value)}</dd></div>`).join("")}
    </dl><button class="plain" type="button" id="system-export">${icon("Download", 15)}导出控件 CSS 变量</button></details>
    ${warnings.map((w) => `<div class="warning">${icon("CircleAlert", 16)}${esc(w)}</div>`).join("")}
    <dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
}
function explain() {
  const p = (activePlan = compose(scenarios[state.view].brief));
  dialog(
    "布局依据",
    `<section class="plan"><p class="goal">${esc(p.brief.role)} · ${esc(p.brief.goal)}</p>
    ${explainPlan(p)}</section>
    <footer><button data-do="copy">${icon("Copy")}复制简报</button><button class="primary" data-do="adapt">基于此页调整${icon("ArrowRight")}</button></footer>`,
  );
}
function selectField(label, name, list, value) {
  return `<label class="${name === "projectMode" ? "span" : ""}">${label}<select name="${name}">${options(list, value)}</select></label>`;
}
function planner(seed = planPreferences.draft() || scenarios[state.view].brief, draft) {
  const b = { access: "read", volume: "normal", scope: "permitted", device: "desktop", ...seed };
  const input = (k, name, full = false) =>
    `<label class="${full ? "span" : ""}">${name}<input required maxlength="${full ? 150 : 36}" name="${k}" value="${esc(b[k])}"></label>`;
  const renderFields = (keys) =>
    keys
      .map(
        (k) =>
          `<label>${fields[k]}<input name="field-${k}" maxlength="48" placeholder="未提供" value="${esc(b.fields[k] || "")}"></label>`,
      )
      .join("");
  const choices = [
    ...Object.values(scenarios)
      .slice(0, 4)
      .map((s) => [s.name, s.brief]),
    ...examples,
    [scenarios.schedule.name, scenarios.schedule.brief],
    ...domainExamples,
    [
      "系统 · 操作记录",
      {
        role: "值班长",
        entity: "操作记录",
        intent: "lookup",
        goal: "筛选操作并核对关联对象，返回后继续查看同一批记录",
        fields: { time: "操作时间", group: "所属模块" },
        access: "read",
        volume: "large",
      },
    ],
    ["住宅 · 智能家居",homeBrief],
    ["物流 · 运输异常调度", dispatchBrief],
    ...Object.entries(SaaSComposer.presets).map(([key, brief]) => ["物流 · " + operationLabels[key], brief]),
    ["医疗 · 门诊分诊叫号", medicalBrief],
    ...Object.values(SaaSComposer.resourcePresets).map(brief => ["医疗 · " + brief.entity, brief]),
    ...Object.values(SaaSComposer.workflowPresets).map(brief => [brief.entity, brief]),
  ];
  dialog(
    "自定义编排",
    `<div class="editor">
    <form id="brief">
      <h3 class="tit">${icon("SlidersHorizontal", 17)}业务需求</h3>
      <div class="field-grid">
        <label>业务场景<select id="examples" aria-label="载入业务场景">
          <option value="" disabled selected>切换场景</option>${options(
            choices.map((e) => e[0]),
            choices.findIndex(([, brief]) => brief.goal === b.goal),
          )}
        </select></label>
        ${selectField("优先设备", "device", { desktop: "桌面端", mobile: "移动端" }, b.device)}
        ${selectField("项目阶段", "projectMode", { new: "新项目", redesign: "重新设计", existing: "已有项目" }, b.projectMode || (b.system ? "existing" : "new"))}
        <label class="span" hidden>改版要求（可选）<input name="designRequest" maxlength="150" autocomplete="off" disabled
          placeholder="例如，保留布局，提升质感" value="${esc(b.designRequest || "")}"></label>
        ${input("role", "使用者")}${input("entity", "业务对象")}${input("goal", "要解决的问题", true)}
        ${selectField("主要动作", "intent", intents, b.intent)}
        ${selectField("预计数据量", "volume", { normal: "常规数量", large: "大量记录" }, b.volume)}
        ${selectField("操作权限", "access", { read: "仅查看", write: "可操作", review: "需复核" }, b.access)}
        ${selectField("数据范围", "scope", { permitted: "已有授权范围", self: "仅本人" }, b.scope)}
      </div>
      <details class="more-fields visual-form" ${b.style || b.emphasis || b.frequency || b.environment || b.expression || b.compareLayouts !== undefined || draft || b.preferences ? "open" : ""}>
        <summary>${icon("ChevronRight", 15)}场景与视觉偏好</summary>
        <div class="field-grid">
          ${planPreferences.controls(b)}
          ${selectField("布局编排", "compareLayouts", {"":"自动判断", compare:"同时生成备选布局", off:"仅推荐方案"},
            b.compareLayouts === false ? "off" : b.compareLayouts ? "compare" : "")}
          ${selectField("使用环境", "environment", { "": "按场景推荐", office: "日常办公", night: "低照度", control: "值班监控", editing: "内容制作", living: "居家控制" }, b.environment)}
          ${selectField("操作频率", "frequency", { "": "按任务推荐", high: "高频", normal: "常规", low: "低频" }, b.frequency)}
          ${selectField("视觉风格", "style", { "": "按环境推荐", ...Object.fromEntries(Object.entries(OrbitComponents.styles).map(([k,t]) => [k,t.name])) }, b.style)}
          ${selectField("撞色方式", "emphasis", { "": "按数据推荐", ...Object.fromEntries(Object.entries(OrbitComponents.emphases).map(([k,t]) => [k,t.name])) }, b.emphasis)}
        </div>
      </details>
      <details class="more-fields component-form" ${b.component ? "open" : ""}><summary>${icon("ChevronRight", 15)}补充项目组件</summary>
       <div class="field-grid">
       <label>组件名称<input name="customName" placeholder="例如，自动降噪" maxlength="80" value="${esc(b.component?.name || "")}"></label>
       ${selectField("交互方式", "customKind", OrbitComponents.kinds, b.component?.kind || "switch")}
       <label class="span">沿用的项目控件<input name="customAnchor" maxlength="80" placeholder="例如，音轨面板的静音开关" value="${esc(b.component?.anchor || "")}"></label>
       </div>
       <small class="example-changes" id="progress-note" role="status"></small>
      </details>
      <div class="fields-head"><h3 class="tit">${icon("Database", 17)}可用字段</h3><button type="button" class="plain" data-do="clear-fields">清空字段</button></div>
      <div class="field-grid">${renderFields(Object.keys(b.fields))}</div>
      <details class="more-fields" ${Object.keys(b.fields).length ? "" : "open"}><summary>${icon("ChevronRight", 15)}其他字段</summary>
      <div class="field-grid">${renderFields(Object.keys(fields).filter((k) => !Object.hasOwn(b.fields, k)))}</div></details>
    </form>
    <section class="plan" id="result"></section>
    </div>
    <footer>
      <button class="plain" data-do="reset-brief">${icon("RotateCcw", 15)}还原示例</button>
      <button class="compact" data-do="view-plan">看布局</button>
      <button data-do="save-brief">${icon("Download", 16)}下载 JSON</button>
      <button class="primary" data-do="copy">${icon("Copy", 16)}复制简报</button>
    </footer>`,
    "planner",
  );
  const form = $("#brief");
  form.originalSeed = seed;
  form.dataset.theme = b.theme || "auto";
  planPreferences.mount(form, b, draft);
  if (b.system && !b.system.designLock) {
    // Preferences are read from this form, keeping the inherited design system intact.
    const { preferences, ...host } = b.system;
    form.designSystem = host;
  }
  // Keep the two count mappings together and scoped to this dialog and task.
  const progress = new Map();
  const scopeKey = () =>
    JSON.stringify(
      ["entity", "goal", "intent", "customName", "customKind", "field-stage"].map((k) =>
        form.elements[k].value.trim(),
      ),
    );
  let currentTask = scopeKey();
  const counts = ["field-completed", "field-total"].map((k) => form.elements[k]);
  form.syncProgress = (reset = false) => {
    const key = scopeKey();
    if (reset) progress.clear();
    else if (key !== currentTask) {
      const prev = counts.map((el) => el.value);
      if (prev.some(Boolean)) progress.set(currentTask, prev);
      else progress.delete(currentTask);
      counts.forEach((el, i) => {
        el.value = progress.get(key)?.[i] || "";
      });
    }
    currentTask = key;
    $("#progress-note").textContent = ["import", "loading", "batch"].includes(
      form.elements.customKind.value,
    )
      ? "完成量和总量仅用于当前任务阶段。切换任务后请核对两个字段。"
      : "";
  };
  form.syncProgress();
  form.addEventListener("submit", (e) => e.preventDefault());
  $("#examples").onchange = (e) => {
    // Browsing use cases changes the task, not the project or a pinned theme.
    const next = { ...choices[e.target.value][1], projectMode: form.elements.projectMode.value };
    if (form.dataset.theme === "auto") delete next.theme;
    else next.theme = form.dataset.theme;
    if (form.designSystem) next.system = form.designSystem;
    const prefs = planPreferences.read();
    planner(next, $("#visual-project").value || Object.keys(prefs).length ? prefs : null);
  };
  form.addEventListener("input", (e) => {
    if (e.target.id !== "examples") {
      if (!e.target.closest(".visual-form")) $("#examples").value = "";
      form.syncProgress();
      refreshPlan();
    }
  });
  refreshPlan();
}
function refreshPlan() {
  const form = $("#brief");
  const request = form.elements.designRequest;
  request.disabled = form.elements.projectMode.value === "new";
  request.parentElement.hidden = request.disabled;
  if (request.disabled) request.value = "";
  const data = Object.fromEntries(new FormData(form));
  if (data.designRequest?.trim()) data.designRequest = data.designRequest.trim();
  else delete data.designRequest;
  if (data.compareLayouts) data.compareLayouts = data.compareLayouts === "compare";
  else delete data.compareLayouts;
  const preferences = planPreferences.read();
  if (Object.keys(preferences).length) data.preferences = preferences;
  for (const key of ["environment", "frequency", "style", "emphasis", "expression","designMode","pageType"]) if (!data[key]) delete data[key];
  const theme = form.dataset.theme;
  if (theme !== "auto") data.theme = theme;
  if (form.approvedSystem) {
    data.projectMode = "existing";
    data.system = form.approvedSystem;
    delete data.preferences;
    delete data.theme;
  } else if (form.designSystem) data.system = form.designSystem;
  else if (data.projectMode === "existing") {
    const host = OrbitThemes.themes[orbitLook.current];
    data.system = {name: "Orbit · " + host.name, ...OrbitComponents.colorRoles(host.tokens)};
  }
  if (data.customName.trim())
    data.component = {
      name: data.customName.trim(),
      kind: data.customKind,
      ...(data.customAnchor.trim() ? { anchor: data.customAnchor.trim() } : {}),
    };
  delete data.customName;
  delete data.customKind;
  delete data.customAnchor;
  if(!data.component)data.selectionMode=form.originalSeed.selectionMode||"business";
  data.fields = {};
  for (const k in fields) {
    const value = data["field-" + k].trim();
    if (value) data.fields[k] = value;
    delete data["field-" + k];
  }
  try {
    activePlan = compose(data);
    planPreferences.remember(activePlan.brief);
    const reviewing = $("#result .visual-review:not(.brand-review, .benchmark-review)")?.open;
    const benchmarksOpen = $("#result .benchmark-review")?.open;
    const directions = Array.from(document.querySelectorAll("#result .revision-direction"), el => el.open);
    const openGraphics = new Set(Array.from(document.querySelectorAll("#result [data-graphic][open]"), el=>el.dataset.graphic));
    const wasOpen = $("#result .component-plan")?.open;
    $("#result").innerHTML = explainPlan(activePlan, true);
    document.querySelectorAll("#result .revision-direction").forEach((el, i) => {
      if (i < directions.length) el.open = directions[i];
    });
    if (wasOpen) $("#result .component-plan").open = true;
    if (reviewing) $("#result .visual-review:not(.brand-review, .benchmark-review)").open = true;
    if (benchmarksOpen && $("#result .benchmark-review")) $("#result .benchmark-review").open = true;
    for (const el of document.querySelectorAll("#result [data-graphic]"))
      el.open = openGraphics.has(el.dataset.graphic);
    $("#system-export").onclick = () =>
      download(OrbitComponents.css(activePlan.design.system, activePlan.design), "project-tokens.css", "text/css");
    $("#brief-theme").disabled = !!form.approvedSystem;
    $("#brief-theme").onchange = (event) => {
      form.dataset.theme = event.target.value;
      refreshPlan();
      $("#brief-theme").focus({ preventScroll: true });
    };
  } catch (e) {
    activePlan = null;
    $("#result").innerHTML = "<p>请填完整使用者、业务对象和要解决的问题。</p>";
  }
  sheet
    .querySelectorAll('[data-do="copy"],[data-do="save-brief"]')
    .forEach((btn) => (btn.disabled = !activePlan));
}
async function copyPlan() {
  const text = describe(activePlan);
  try {
    await navigator.clipboard.writeText(text);
    const btn = sheet.querySelector('[data-do="copy"]');
    if (btn) {
      const old = btn.innerHTML;
      btn.innerHTML = icon("Check") + "已复制";
      setTimeout(() => (btn.innerHTML = old), 1400);
    }
  } catch {
    dialog(
      "复制简报",
      `<section class="plan"><p>浏览器未允许自动复制，可选中下方文字手动复制。</p><textarea aria-label="编排简报" readonly rows="14">${esc(text)}</textarea></section>`,
    );
    sheet.querySelector("textarea").select();
  }
}

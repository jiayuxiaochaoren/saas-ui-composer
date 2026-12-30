// Project-side runner. Browser probes are self-contained and never read input values.
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const library = require("./library.js");
const { isDeepStrictEqual } = require("node:util");
const geometry = require("./geometry-audit.js");
const fit = require("./fit-review.js");
const balance = require("./layout-balance.js");
const qualityReview = require("./quality-review.js");
const gate = require("./selection-gate.js");
const strictSelection=plan=>plan.review184!=null||["1.8.4","1.8.5","1.8.6","1.8.7","1.8.8"].includes(plan.reviewVersion)||
  array(plan.selectionEvidence?.records).some(r=>r?.requirements);
const diagnostics = require("./audit-diagnostics.js");
const array=x=>Array.isArray(x)?x:[];
const taskReview = require("./task-review.js");
const customReview = require("./custom-review.js");
const adoptionReview = require("./portfolio.js");
const visual = require("./visual-review.js");
const { inspectPage, reviewPages, validateReview, planReview } = require("./page-review.js");
const byId = new Map(library.capabilities.map(c => [c.id, c]));
const text = s => typeof s === "string" && !!s.trim();
const unique = a => Array.isArray(a) && a.length && new Set(a).size === a.length;
const widthsOf = (plan, page) => page.widths ?? plan.widths;
const withReview = plan => plan.pageReview === true || plan.pages.some(p => p?.review != null);
// A retained layout owns its geometry only. A control is a separate decision.
const candidates = {
  search:["ui-search"], select:["ui-select"], table:["ui-table"],
  chart:["ui-trend","ui-donut","chart-panels"], status:["ui-status"],
  feedback:["ui-feedback"], progress:["ui-progress"], pagination:["list-pagination"],
  dialog:["ui-detail"], form:[], ranking:["ui-ranking"], segment:["ui-segment"],
  filters:["ui-filters"], region:[], field:[], action:[],
  metric:library.capabilities.filter(c=>c.usage==="component" && /^(?:dc-|card-|live-|motion-)/.test(c.id)).map(c=>c.id)
};
const manualKinds = Object.keys(candidates);

// Route inventory is independent of the page plans. Never derive it from the
// list of screens that happened to render successfully in a test run.
function preflight(plan){
  const log=diagnostics.create();
  let result;
  try{result=validatePlan(plan)}
  catch(e){result={ok:false,issues:["计划格式无效 · "+e.message]}}
  log.add("preflight",result.issues,{status:result.ok?"PASS":"FAIL"});
  return log.finish(result);
}
function validatePlan(plan) {
  const issues = [];
  if (!unique(plan?.routes) || !plan.routes.every(text))
    issues.push("需要独立的路由清单 routes，入口不能为空或重复");
  if (!Array.isArray(plan?.pages) || !plan.pages.length)
    return { ok: false, issues: [...issues, "未逐页选型"] };
  if(plan.reviewVersion==="1.8.8"){
    for(const flag of ["businessReview","contentReview","pageReview","visualReview","layoutReview"])
      if(plan[flag]!==true)issues.push("完整验收必须开启 "+flag);
    if(!array(plan.requiredScenes).length)issues.push("完整验收缺少 requiredScenes");
  }
  const routes = new Set(Array.isArray(plan.routes) ? plan.routes : []);
  const keys = new Set();
  for (const p of plan.pages) {
    if (!text(p?.id) || keys.has(p.id) || !routes.has(p.id)) {
      issues.push("计划页重复或不在路由清单内 · " + (p?.id ?? "?"));
      continue;
    }
    keys.add(p.id);
    const fail = msg => issues.push(p.id + " · " + msg);
    if (!text(p.task)) fail("缺少本页任务");
    const widths = widthsOf(plan,p);
    if(plan.reviewVersion==="1.8.8"){
      for(const state of array(p.states))for(const width of array(widths))
        if(!array(plan.requiredScenes).some(s=>s?.route===p.id&&s.state===state&&s.width===width))
          fail("未覆盖必测任务场景 "+state+"/"+width);
    }
    if (!unique(widths) || !widths.every(w => Number.isInteger(w) && w > 0)) fail("请列出实测宽度");
    if (!unique(p.states) || !p.states.every(text)) fail("请列出要回放的状态");
    if (plan.layoutReview && !p.review?.bands && !(text(p.review?.naturalReason) && p.review.naturalReason.trim().length>=6))
      fail("需明确对齐组 review.bands 或自然增长理由 naturalReason");
    if(p.review?.bands!=null) geometry.validateBands(p.review.bands).forEach(fail);
    if (withReview(plan)) {
      if (!p.review) fail("缺少本页结构与主操作验收计划 review");
      else {
        const spec = planReview(p);
        validateReview(spec).forEach(fail);
        if (p.scene?.action && spec.decision !== p.scene.action &&
            (!text(spec.overrideReason) || spec.overrideReason.trim().length < 6))
          fail("实测决策与编排结果不符，请记录变更依据 overrideReason");
        if (p.review.state != null && !p.states?.includes?.(p.review.state))
          fail("结构验收状态不在本页状态清单");
        if (Array.isArray(spec.cards)) {
          const available = spec.mounts.map(r => r.id);
          for (const id of spec.cards) {
            const i = available.indexOf(id);
            if (i < 0) fail("统计卡未在指定状态登记实际位置 · " + id);
            else available.splice(i,1);
          }
        }
      }
    }
    if (!Array.isArray(p.regions) || !p.regions.length) {
      fail("尚未逐区选择组件");
      continue;
    }
    if (plan.businessReview || p.automatic?.some?.(r=>r?.request)) {
      if (!p.brief || p.brief.component || p.brief.selectionMode==="legacy") {
        fail("新版选型需保留未预选原件的业务简报 brief");
      } else {
        try {
          const {regions,decisions,...original}=p.brief;
          const result=require("./compose.js").compose(original).design.library;
          const snapshot=x=>JSON.parse(JSON.stringify(x??null));
          if (result.selectionMode!=="business" || !isDeepStrictEqual(snapshot(result.automatic),snapshot(p.automatic)))
            fail("首轮推荐与原始业务简报重新推导的结果不符，请核对全部位置、字段、权限和候选顺序。");
        } catch(error) { fail("无法复算首轮推荐 · "+error.message); }
      }
    }
    if (plan.businessReview || plan.visualReview || p.automatic != null)
      library.reviewSelection(p.automatic,p.regions,p.decisions).issues.forEach(fail);
    visual.validateInteractions(p,fail);
    const regions = new Set();
    for (const r of p.regions) {
      if (!text(r?.key) || regions.has(r.key)) {
        fail("区域缺失或重复 · " + (r?.key ?? "?"));
        continue;
      }
      regions.add(r.key);
      if (r.state != null && !(Array.isArray(p.states) && p.states.includes(r.state)))
        fail(r.key + " 未登记出现状态");
      if (r.status === "project") {
        fit.assess(plan,p,r,fail);
        if (!text(r.reason) || r.reason.trim().length < 6 ||
            !text(r.source) || !/\.[a-z0-9]+(?:[#:]\S.*)?$/i.test(r.source) ||
            !text(r.selector) || /^(?:body|main|html|\*|:root)$/i.test(r.selector.trim()))
          fail(r.key + " 保留项目实现需要具体理由、源码位置与可测的局部选择器");
        if (r.covers != null && (!Array.isArray(r.covers) || r.covers.length))
          fail(r.key + " 禁止用 covers 代替逐件选型，布局只保留自身，子控件分别选择原件或逐一登记");
        if (r.kind != null) {
          const attempts=r.adaptations?Object.values(r.adaptations):[r];
          if (!manualKinds.includes(r.kind)) fail(r.key + " 未知控件种类");
          else if (candidates[r.kind].length && !attempts.some(a=>candidates[r.kind].includes(a?.candidate)))
            fail(r.key + " 需核对候选原件 " + candidates[r.kind].join("/"));
          if (!attempts.length||attempts.some(a=>!text(a?.attempt)||a.attempt.trim().length<6||a.attempt.trim()===r.reason?.trim()))
            fail(r.key + " 需另列尝试过的适配及无法满足的行为 attempt");
          if (typeof r.selector==="string" && /,|^\s*(?:input|select|table|button|span|div|form|dialog|progress|svg|canvas)\s*$/i.test(r.selector))
            fail(r.key + " 需要直接定位单个业务位置的选择器");
        }
      } else if (byId.get(r.id)?.usage !== "component" || (r.status && r.status !== "planned")) {
        fail(r.key + " 需明确可复用原件或补全项目实现依据，不能使用参考件或待适配项");
      }
    }
  }
  for (const id of routes) if (!keys.has(id)) issues.push(id + " · 缺少选型计划");
  if(strictSelection(plan)){
    if(!plan.review184)issues.push("新版计划缺少 review184");
    else try{
      const {scenes}=plan.review184;
      const errors=gate.validateScenes(scenes,plan.pages,plan.widths);
      if(errors.length)issues.push(...errors);
      else gate.prepare(plan.pages,plan.selectionEvidence?.records||[],{review184:plan.review184});
    }catch(e){issues.push("新版选型计划不完整 · "+e.message)}
  }
  taskReview.validateScenes(plan,issues);
  if (customReview.enabled(plan)) issues.push(...customReview.validatePlan(plan));
  if (visual.blind.enabled(plan)) issues.push(...visual.blind.validatePlan(plan));
  if (plan.visualReview && !plan.pages.some(p=>p?.interactions?.length))
    issues.push("视觉验收需至少一处实际交互回放 interactions");
  if (routes.size >= 6 || plan.pilots != null) {
    if (!unique(plan.pilots) || !plan.pilots.every(id => routes.has(id)))
      issues.push("请从已登记的页面中选择代表性试点 pilots");
  }
  return { ok: !issues.length, issues, portfolio:library.reviewPortfolio(plan.pages.filter(p=>p && Array.isArray(p.automatic) && Array.isArray(p.regions))) };
}

// Playwright page.evaluate(discover, ...). Look for native substitutes even
// when neither the layout plan nor the DOM contains a data-region marker.
const discover=require("./component-contract.js").browserProbe(function discover({ scope = "body", projects = [], expected } = {},contract) {
  const visible = el => {
    if (el.closest("[hidden],dialog:not([open])")) return false;
    if (el.checkVisibility && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && getComputedStyle(el).visibility !== "hidden";
  };
  const rules = [
    ["dialog", 'dialog[open],[role="dialog"],[role="alertdialog"],[aria-modal="true"]'],
    ["search", 'input[type="search"],[role="searchbox"],input[placeholder*="搜索"],input[placeholder*="search" i]'],
    ["select", 'select,[role="combobox"],[data-select-trigger]'],
    ["table", 'table,[role="table"],[role="grid"]'],
    ["progress", 'progress,[role="progressbar"]'],
    ["status", '.status,.tag,.badge,span.stage,[data-status]'],
    ["feedback", '[role="status"],[role="alert"],[data-toast]'],
    ["chart", 'canvas,svg,.chart,.plot,[data-chart],[role="graphics-document"]'],
    ["ranking", '.rank,.ranking,.rankings,.ranked,[data-ranking]'],
    ["pagination", '.pagination,.pager,[aria-label*="分页"],[aria-label*="pagination" i]'],
    ["segment", '[role="tablist"],[role="radiogroup"],.segmented,.segment,.switch,[role=group]:has(> button[aria-pressed])'],
    ["filters", '.filters,[data-filters]'],
    ["form", 'form'],
    ["metric", '.kpi,.stat-card,.metric-card,[data-metric-card]'],
    ["field", 'input:not([type=hidden]),textarea,[contenteditable=true]'],
    ["action", 'button,[role=button],a[href],input[type=submit]'],
    ["region", '[data-region]'],
  ];
  const routeKey = el => el.dataset.route || el.getAttribute("data-act")?.split(":")[1] ||
    el.getAttribute("href")?.slice(1).split(/[?:]/)[0];
  const nav = [...document.querySelectorAll('nav [data-route],nav [data-act^="go:"],nav a[href^="#"]')];
  const routes = [...new Set(nav.map(routeKey).filter(Boolean))];
  const current = nav.find(el => el.matches('.active,[aria-current="page"]'));
  const manual = new Map(), retained = new Set(), issues = [], seen = new Set();
  const inventory = new Map(), owners = new Map();
  const roots = [...document.querySelectorAll(scope)];
  if (!roots.length) issues.push("未找到约定的检查范围 " + scope);
  if (expected && ![...document.querySelectorAll(expected)].some(visible))
    issues.push("未进入预期状态 " + expected);
  // A portal can sit outside the selected workspace. Narrowing a custom probe
  // must not hide an unregistered hand-written control in the main region.
  roots.push(...document.querySelectorAll('main,[role="main"],' + rules[0][1]));
  function scan(el) {
    if (seen.has(el)) return;
    seen.add(el);
    if(el.dataset?.orbitItem&&visible(el)&&contract.identify(el).mode==="unknown")
      issues.push("原件标记与实际结构或装载来源不符 "+el.dataset.orbitItem);
    const hint = el.dataset?.controlKind;
    const match = hint ? [hint] : rules.find(([, selector]) => el.matches(selector));
    const matches = projects.filter(p => el.matches(p.selector));
    if ((match || matches.length) && visible(el)) {
      for (const p of matches) if (!p.kind) retained.add(p.key);
      if (match) {
        const [kind] = match;
        const rect = el.getBoundingClientRect();
        const icon = el.localName === "svg" && (rect.width < 64 || rect.height < 32);
        const empty = ["status", "feedback"].includes(kind) && (!el.textContent.trim() || contract.clipped(el));
        const face = el.closest("[data-orbit-item]");
        const original = face?.dataset.orbitItem;
        const self = el.dataset.orbitItem;
        // Original isolated kits label their host. Ignore only the exact
        // internals of a known kit, never the whole shadow tree.
        const hostId = el.getRootNode().host?.dataset.orbitItem;
        const inPager = hostId==="list-pagination" && el.closest(".original-root .lib-group .orbit-pager") &&
          el.matches(".orbit-pager,.op-range,select[data-page-size],button,input[data-jump]");
        const kitButton = kind==="action" && hostId && el.closest(".original-root .lib-group");
        const accountGroup = kind==="segment" && hostId==="dc-money" &&
          el.matches(".original-root .lib-group #dc-money") && el.querySelector(":scope > .dc-account");
        const plausible = original&&contract.identify(face).mode!=="unknown";
        const native = {search:"ui-search",select:"ui-select",status:"ui-status",dialog:"ui-detail",
          feedback:"ui-feedback",table:"ui-table",ranking:"ui-ranking",pagination:"list-pagination",
          segment:"ui-segment",filters:"ui-filters",progress:"ui-progress"};
        // Only exclude the component's own implementation. A custom cell in a
        // library table and a control inside a shadow host still get visited.
        const intrinsic = original && plausible && (original === native[kind] ||
          (original==="ui-select"&&kind==="search"&&el.matches(".oe-editor[data-search] > .oe-pop > input[type=search]")) ||
          (kind==="feedback" && original==="ui-table" && el.matches(".orbit-workflow[data-view] > .no-orders[role=status]:only-child")) ||
          (kind==="field" && ["ui-field","ui-matrix"].includes(original)) ||
          (kind==="region" && self) || (kind==="select" && original==="list-pagination") ||
          (kind==="metric" && /^(dc-|card-|live-|motion-)/.test(original)) ||
          (kind==="chart" && /^(ui-trend|ui-donut|chart-|live-|dc-|motion-|card-)/.test(original)) ||
          (kind==="progress" && original==="ui-ranking") ||
          (kind==="action" && original!=="ui-table"));
        const wrapper = kind==="region" && (el.querySelector("[data-orbit-item]") ||
          el.shadowRoot?.querySelector("[data-orbit-item]") || matches.length);
        const linkedMeter = kind==="progress" && el.matches(".meter") &&
          el.previousElementSibling?.dataset.orbitItem==="ui-progress";
        const nestedPlot = kind==="chart" && el.matches("svg,canvas") && el.parentElement?.closest(".chart,.plot,[data-chart]");
        // The standalone income button draws its own sparkline inside its
        // shadow root. Any other chart in that slot still needs a decision.
        const incomeSeries = kind==="chart" && hostId==="live-income" &&
          el.matches('.original-root #jump-featured button#live-income[data-lib="income"] > svg[aria-hidden="true"]') &&
          el.querySelector("polyline") && el.querySelector("linearGradient#income-fill");
        const volumeSeries = kind==="chart" && hostId==="dc-volume" &&
          el.matches('.original-root section#dc-volume.dc-tile > svg[viewBox="-1 0 142 63"][aria-hidden="true"]') &&
          el.querySelector("linearGradient#dc-af") && el.querySelector('path[fill="url(#dc-af)"]');
        const inboxCount = kind==="feedback" && hostId==="fk-inbox" &&
          el.matches('.original-root .fk-split > b[role="status"]') &&
          el.parentElement.nextElementSibling?.matches(".fk-groups");
        if (!icon && !empty && !wrapper && !intrinsic && !linkedMeter && !nestedPlot && !inPager && !kitButton && !accountGroup && !incomeSeries && !volumeSeries && !inboxCount) {
          const exact = matches.filter(p => p.kind===kind);
          const host = exact[0];
          if (exact.length>1) issues.push("控件重复登记 " + exact.map(p=>p.key).join("/"));
          if (host) {
            retained.add(host.key);
            const n = (owners.get(host.key)||0)+1;
            owners.set(host.key,n);
            if(n===2 && host.repeat!==true) issues.push(host.key+" 匹配多个位置，重复行需声明 repeat:true");
          }
          const at = el.id ? "#" + CSS.escape(el.id) :
            el.localName + [...el.classList].slice(0,2).map(c => "." + CSS.escape(c)).join("");
          const owner = el.closest("[data-region],dialog,form,article,section,header,nav");
          const within = owner?.dataset.region || owner?.id || owner?.classList[0] || owner?.localName;
          const action = el.getAttribute("data-act")?.split(":")[0];
          const key = JSON.stringify([kind, within, at, action, host?.key]);
          // Generic actions and input fields without an interchangeable primitive
          // are inventoried separately. They never inflate reuse totals.
          const list = !host && ["field","action"].includes(kind) ? inventory : manual;
          if (!list.has(key)) list.set(key, { kind, within, at, action, project: host?.key, count: 0 });
          list.get(key).count++;
        }
      }
    }
    if (el.shadowRoot) for (const child of el.shadowRoot.children) scan(child);
    for (const child of el.children) scan(child);
  }
  for (const root of roots) scan(root);
  return { routes, current: current && routeKey(current), width: innerWidth, height: innerHeight,
    retained: [...retained], manual: [...manual.values()], inventory:[...inventory.values()], issues };
});

const digest = bytes => createHash("sha256").update(bytes).digest("hex");
async function capture(page, { plan, route, state, view, theme, screenshot, quality = 76, scope, issues = [] }) {
  const p = plan.pages.find(p => p.id === route);
  const row = { route, state, ...(view?{view}:{}), screenshot, issues: [...issues] };
  if (theme) row.theme=theme;
  if (!p) return { ...row, issues: [...row.issues, "未登记的页面 " + route] };
  // A failed probe must not erase independent measurements or the screenshot.
  const projects = array(p.regions).filter(r => r?.status === "project" && (!r.state || r.state === state));
  const stages=row.captureStages=[];
  async function probe(name,run) {
    const before=row.issues.length;
    try{
      await run();
      stages.push({name,status:row.issues.length===before?"PASS":"FAIL"});
    }catch(e){
      stages.push({name,status:"TOOL_ERROR"});
      row.issues.push("浏览器未完成验收 · "+name+" · "+e.message);
    }
  }
  await probe("discovery",async()=>{
    const scan = await page.evaluate(discover, { projects, scope, expected: p.selectors?.[state] });
    Object.assign(row, scan, { issues: [...row.issues, ...scan.issues] });
  });
  if(!row.width&&page.viewportSize?.())Object.assign(row,page.viewportSize());
  if(customReview.enabled(plan)){
    row.custom=[];
    for(const scene of array(plan.customScenes)){
      if(!scene||customReview.context(scene)!==customReview.context(row))continue;
      await probe("custom/"+scene.region,async()=>{
        const invalid=customReview.validateScene(scene);
        if(invalid.length){row.issues.push(...invalid);return}
        const evidence=await customReview.capture(page,scene);
        row.custom.push(evidence);
        row.issues.push(...evidence.issues.map(msg=>scene.region+" · "+msg));
      });
    }
  }
  if(strictSelection(plan))await probe("foreground",async()=>{
    const scene=array(plan.review184?.scenes).find(s=>gate.sceneKey(s)===gate.sceneKey(row));
    if(!scene)row.issues.push("未登记当前前景场景");
    else {
      const invalid=gate.validateScenes([scene]);
      if(invalid.length){row.issues.push(...invalid);return}
      row.foreground=await gate.captureForeground(page,scene);
      row.issues.push(...row.foreground.issues);
    }
  });
  const required=array(plan.requiredScenes).find(s=>s&&taskReview.matchesScene(row,s));
  if(required?.spec)await probe("tasks",async()=>{
    row.task=await page.evaluate(taskReview.inspectTask,{...required.spec,
      projects:projects.map(({key,selector})=>({key,selector}))});
    row.task.specHash=digest(JSON.stringify(required.spec));
    row.issues.push(...row.task.issues);
  });
  await probe("balance",async()=>{
    row.balanceIssues=await page.evaluate(balance.collect);
    row.issues.push(...row.balanceIssues);
  });
  await probe("originals",async()=>{row.observations=await page.evaluate(library.observe)});
  await probe("visual",async()=>{
    row.visual=await visual.inspect(page,required?.experience || p.experience?.[state]);
    row.issues.push(...row.visual.issues);
  });
  const structure=p.review&&state===(p.review.state??p.states?.[0]);
  if(structure)await probe("structure",async()=>{row.structure=await page.evaluate(inspectPage,p.review)});
  await probe("geometry",async()=>{
    const bands=structure&&p.review.bands;
    const metrics=await page.evaluate(geometry,{autoBoundaries:true,...(bands?{bands}:{})});
    if(bands){
      row.layout={bands:metrics.bands,bandChecks:metrics.bandChecks,layoutIssues:metrics.layoutIssues};
      row.issues.push(...geometry.reviewBands(bands,row.layout));
    }
    row.boundaryChecks=metrics.boundaryChecks;
    row.insetRows=metrics.insetRows||[];
    row.boundaryIssues=metrics.boundaryIssues;
    if(Array.isArray(row.boundaryIssues))row.issues.push(...row.boundaryIssues);
    else row.issues.push("未取得边界检查结果");
    if(!row.boundaryChecks?.containers)row.issues.push("未覆盖实际内容边界");
    if(metrics.pageOverflow>1)row.issues.push("页面横向溢出 "+metrics.pageOverflow+"px");
  });
  if(screenshot)await probe("screenshot",async()=>{
    const type=/\.jpe?g$/i.test(screenshot)?"jpeg":"png";
    const bytes=await page.screenshot({path:screenshot,type,...(type==="jpeg"?{quality}:{})});
    row.sha256=digest(bytes);
  });
  return row;
}

// Verify files again when reading a saved run. Moving a report without its
// screenshots or overwriting an earlier capture is not a passing visual test.
function checkImage(row, base) {
  if (!text(row.screenshot) || !text(row.sha256)) return "缺少截图";
  try {
    const bytes = fs.readFileSync(path.resolve(base,row.screenshot));
    const png = bytes.subarray(0,8).toString("hex") === "89504e470d0a1a0a";
    const jpeg = bytes.subarray(0,3).toString("hex") === "ffd8ff";
    if ((!png && !jpeg) || row.sha256 !== digest(bytes)) return "截图无效或内容已变化";
  } catch { return "截图不可读"; }
}

function checkWidth(p, width, samples, base, strict) {
  const issues = [];
  const expected = new Map(p.regions.map(r => [r.key, r]));
  const actual = [];
  for (const state of p.states) {
    const rows = samples.filter(row => row.state === state);
    const fail = message => issues.push(state + " · " + message);
    if (!rows.length) fail("缺少浏览器实测");
    const seen = [];
    for (const row of rows) {
      if (!row.height || !Array.isArray(row.observations) || !Array.isArray(row.retained) ||
          !Array.isArray(row.manual) || !Array.isArray(row.boundaryIssues) || !(row.boundaryChecks?.containers > 0) ||
          !Array.isArray(row.issues) || !Array.isArray(row.routes)) {
        fail("浏览器未完成组件、内容边界或路由检查");
        if (Array.isArray(row.issues)) row.issues.forEach(fail);
        continue;
      }
      const missing = checkImage(row,base);
      if (missing) fail(missing);
      new Set([...row.issues, ...row.boundaryIssues]).forEach(fail);
      visual.checkVisual(p,row,strict,r=>checkImage(r,base)).filter(issue=>!row.issues.includes(issue)).forEach(fail);
      if (!Array.isArray(row.inventory) || !Array.isArray(row.balanceIssues))
        fail("缺少逐件盘点或版面检查，请用新版 capture 重新采集");
      else row.balanceIssues.filter(issue=>!row.issues.includes(issue)).forEach(fail);
      for (const control of row.manual) {
        if (!control || !manualKinds.includes(control.kind)) fail("无效的手写控件记录");
        else if (expected.get(control.project)?.status !== "project" || !row.retained.includes(control.project) ||
            expected.get(control.project).kind!==control.kind || !Number.isInteger(control.count) || control.count<1)
          fail("未登记的手写 " + control.kind + " · " + control.at + " × " + control.count +
            " · 核对 " + (candidates[control.kind].join("/") || "项目控件"));
      }
      for (const key of row.retained) {
        const r = expected.get(key);
        if (r?.status !== "project" || (r.state && r.state !== state)) fail("未计划的项目实现 " + key);
        else if(r.kind && !row.manual.some(c=>c?.project===key && c.kind===r.kind))
          fail(key + " 缺少对应控件实测");
        else seen.push({ region:key, status:"project", reason:r.reason });
      }
      for (const o of row.observations) {
        // A declaration is not a rendered original. Status overrides must come
        // from independently probed project selectors above.
        if (!text(o?.region) || !text(o.id) || o.status) fail("无效的原件观测记录");
        else seen.push({ region:o.region, id:o.id });
      }
    }
    for (const r of p.regions.filter(r => r.state === state)) {
      if (!seen.some(o => o.region === r.key && (r.status === "project" ? o.status === "project" : o.id === r.id)))
        fail(r.key + " 未在指定状态出现");
    }
    // Another state can leave a component mounted behind a modal. It must
    // not fill a slot whose designated state was never observed.
    actual.push(...seen.filter(o => {
      const r = expected.get(o.region);
      return !r?.state || r.state === state || o.id !== r.id;
    }));
  }
  // library.audit treats a no-ID region's plan status as its fallback. Never
  // let a planned exception serve as proof that the selector actually matched.
  const regions = p.regions.map(r => r.status === "project" ?
    { ...r, status:"omitted", reason:"未在浏览器观察到保留的项目实现" } : r);
  const report = library.audit({ regions }, actual);
  for (const problem of report.issues) issues.push((problem.key || problem.region) + " · " + problem.reason);
  return { ...report, width, issues, ok: !issues.length };
}

function audit(plan, rows, { phase = "final", base = process.cwd() } = {}) {
  const log=diagnostics.create();
  const { issues, portfolio }=preflight(plan),pages=[];
  if(!Array.isArray(rows))issues.push("需提供浏览器记录数组");
  if(!["pilot","final"].includes(phase))issues.push("未知验收阶段");
  if(phase==="pilot"&&!array(plan?.pilots).length)issues.push("未指定试点页面");
  log.add("preflight",issues,{status:issues.length?"FAIL":"PASS"});
  // Report all runnable stages even when a preceding contract failed.
  // Preserve the original plan for checks that compare it with evidence.
  plan=plan||{};
  rows=array(rows);
  const planned=new Map(array(plan.pages).filter(p=>text(p?.id)).map(p=>[p.id,p]));
  const scope=[...planned.values()].filter(p=>phase!=="pilot"||array(plan.pilots).includes(p.id));
  const routes=scope.map(p=>p.id),included=new Set(routes);
  const samples=rows.filter(r=>included.has(r?.route));
  function stage(name,run,{missing,status}={}){
    const first=issues.length;
    try{
      run();
      const messages=issues.slice(first);
      if(missing){
        if(!messages.length)issues.push(missing);
        log.add(name,[],{executed:false,reason:missing});
      }else log.add(name,messages,{status:status?.()});
    }catch(e){
      const message=name+" · 工具执行异常 · "+e.message;
      issues.push(message);
      log.add(name,[message],{status:"TOOL_ERROR"});
    }
  }
  stage("inventory",()=>{
    const files = new Set();
    for (const row of rows) {
      const p = planned.get(row?.route);
      if (!p || !array(p.states).includes(row.state) || !array(widthsOf(plan,p)).includes(row.width)) {
        issues.push("未登记的实测入口、状态或宽度 · " + [row?.route,row?.state,row?.width].join("/"));
        if (Array.isArray(row?.issues)) issues.push(...row.issues);
        continue;
      }
      for (const shot of [row,...array(row.interactions)]) if (text(shot.screenshot)) {
        const file = path.resolve(base,shot.screenshot);
        if (files.has(file)) issues.push("重复的截图路径 · " + shot.screenshot);
        files.add(file);
      }
      if (Array.isArray(row.routes)) for (const id of row.routes) {
        if (!planned.has(id)) issues.push("导航发现未登记入口 · " + id);
      }
      if (row.current && row.current !== row.route) issues.push("导航选中与验收页不符 · " + row.current + "/" + row.route);
    }
  });
  if(!scope.length){
    issues.push("没有可核对的验收页面");
    log.add("delivery",[],{executed:false,reason:"没有可核对的验收页面"});
  }
  for (const p of scope) {
    const samples=rows.filter(r=>r?.route===p.id);
    const name="delivery/"+p.id;
    if(!array(p.states).length||!array(p.regions).length||p.regions.some(r=>!r?.key)||!array(widthsOf(plan,p)).length){
      const reason=p.id+" · 页面计划不完整，无法核对实测";
      issues.push(reason);
      log.add(name,[],{executed:false,reason});
      continue;
    }
    stage(name,()=>{
      const widths = widthsOf(plan,p).map(w => checkWidth(p,w,samples.filter(r => r.width === w),base,plan.visualReview));
      const pageIssues = widths.flatMap(w => w.issues.map(msg => w.width + "px · " + msg));
      if(p.review?.bands){
        const states=samples.filter(s=>s.state===(p.review.state??p.states[0]));
        for(const s of states) {
          const messages=geometry.reviewBands(p.review.bands,s.layout);
          pageIssues.push(...messages.map(m=>s.width+"px · "+m));
        }
        for(const key of Object.keys(p.review.bands)) if(!states.some(s=>s.layout?.bandChecks?.[key]?.status==="passed"))
          pageIssues.push(key+" · 没有通过实测的对齐样本");
      }
      // Count a region once, and only as reused if it passed at every width.
      const counts = { reused:0, omitted:0, adapt:0, project:0, missing:0 };
      const regions = p.regions.map((r,i) => {
        const records = widths.map(w => w.regions[i]);
        const result = records.find(record => !["project","reused"].includes(record.status)) || records[0];
        counts[result.status]++;
        return { ...result, ...(r.status === "project" ? { source:r.source, selector:r.selector,
          kind:r.kind || "layout", candidate:r.candidate, attempt:r.attempt, trials:r.trials, adaptations:r.adaptations } : {}) };
      });
      const ids = [...new Set(regions.filter(r => r.status === "reused").map(r => r.id))];
      const selection = p.automatic && library.reviewSelection(p.automatic,p.regions,p.decisions);
      const unselected = selection?.unselected || (Array.isArray(p.suggested) ?
        p.suggested.filter(id => !p.regions.some(r => r.id === id)) : []);
      const warnings=[...new Set(samples.flatMap(row=>row.visual?.warnings || []))];
      const reuse=visual.summarizeReuse([{id:p.id,regions}],samples);
      pages.push({ id:p.id, task:p.task, ok:!pageIssues.length, ids, counts, regions,
        selection, unselected, reuse, warnings, issues:pageIssues, widths });
      issues.push(...pageIssues.map(msg => p.id + " · " + msg));
    },{missing:!samples.length&&p.id+" · 缺少浏览器实测"});
  }
  if(plan.pageReview||scope.some(p=>p.review))stage("structure",()=>{
    const templates=scope.filter(p=>p.review&&array(widthsOf(plan,p)).length&&array(p.states).length);
    const specs = templates.map(p => ({ ...planReview(p),id:p.id }));
    // Include missing measurements explicitly, even when other widths were captured.
    const snapshots = templates.flatMap(p => widthsOf(plan,p).flatMap(width => {
      const samples = rows.filter(r => r?.route === p.id && r.width === width &&
        r.state === (p.review.state ?? p.states[0]));
      return samples.length ? samples : [{route:p.id,width}];
    }));
    const review = reviewPages(specs,snapshots);
    issues.push(...review.issues);
    for (const page of pages) {
      page.review = review.pages.filter(v => v.id === page.id);
      for (const v of page.review) page.issues.push(...v.issues.map(msg => v.width + "px · " + msg));
      page.ok = !page.issues.length;
    }
  },{missing:!samples.some(s=>s.structure)&&"未采集页面结构"});
  if(plan.visualReview){
    const registered=scope.some(p=>p.interactions?.length);
    const interactions=samples.flatMap(row=>array(row.interactions));
    if(!registered)issues.push("当前验收阶段缺少交互回放");
    if(!interactions.length){
      issues.push("未采集交互回放");
      log.add("interactions",[],{executed:false,reason:"未采集交互回放"});
    }else log.add("interactions",interactions.flatMap(i=>array(i?.issues)));
  }
  let tasks;
  if(plan.reviewVersion==="1.8.8"||array(plan.requiredScenes).some(s=>included.has(s?.route)))stage("tasks",()=>{
    const required=array(plan.requiredScenes).filter(s=>included.has(s?.route));
    const samples=rows.filter(r=>r && required.some(s=>taskReview.matchesScene(r,s)));
    tasks=taskReview.reviewTasks(samples,required);
    for (const r of samples) {
      const {spec}=required.find(s=>taskReview.matchesScene(r,s));
      if (spec && r.task?.specHash!==digest(JSON.stringify(spec))) {
        const scene=JSON.stringify([r.route,r.state,r.width,r.height]), reason="任务断言已变化或没有采集凭据，请重测";
        tasks.untested.push(scene+" · "+reason);
        tasks.details.push({scene,status:"untested",reason});
        tasks.ok=false;
      }
    }
    for (const d of tasks.details) {
      const p=pages.find(p=>p.id===JSON.parse(d.scene)[0]);
      const note=[d.status==="untested" ? "任务未测" : "任务失败",d.scene,d.kind,d.key,d.record,d.state,d.reason]
        .filter(Boolean).join(" · ");
      issues.push(note);
      if (p) { p.issues.push(note); p.ok=false; }
    }
  },{missing:!samples.some(row=>row.task)&&"未采集任务断言"});
  let custom;
  if(customReview.enabled(plan)){
    const scenes=array(plan.customScenes).filter(s=>included.has(s?.route));
    if(scenes.length||samples.some(row=>row.custom?.length)||scope.some(p=>array(p.regions).some(r=>r?.status==="project")))
      stage("custom",()=>{
      custom=customReview.reviewRows(scenes,samples);
      issues.push(...custom.issues);
      for(const page of pages){
        const relevant=custom.issues.filter(msg=>msg.startsWith(page.id+"/"));
        if(relevant.length){page.issues.push(...relevant);page.ok=false}
      }
    },{missing:!samples.some(row=>row.custom?.length)&&"未采集定制内容"});
  }
  let design;
  if(visual.blind.enabled(plan))stage("design",()=>{
    design=visual.blind.auditPlan(plan,rows,{base,routes});
    issues.push(...design.issues);
    for(const page of pages){
      const relevant=design.issues.filter(msg=>msg.startsWith(page.id+"/"));
      if(relevant.length){page.issues.push(...relevant);page.ok=false}
      page.warnings.push(...design.warnings.filter(msg=>msg.startsWith(page.id+"/")));
    }
  },{status:()=>design.status==="pending"&&!design.results.some(r=>!r.ok&&r.status!=="pending")?"REVIEW":undefined});
  let reuse={positions:[]},funnel,adoption,quality;
  stage("reuse",()=>{reuse=visual.summarizeReuse(pages,rows)},
    {missing:!samples.length&&"缺少复用实测"});
  stage("funnel",()=>{funnel=fit.summarize(pages.map(p=>({...p,automatic:planned.get(p.id).automatic})),reuse.positions)});
  stage("adoption",()=>{
    adoption=adoptionReview.review(pages.map(p=>({...planned.get(p.id),selection:p.selection})),
      {positions:reuse.positions,feedbackTarget:plan.feedbackTarget,scope:phase});
    if(plan.contentReview===true||["1.8.6","1.8.7","1.8.8"].includes(plan.reviewVersion)){
      for(const {route,key} of adoption.missing){
        const msg=route+" · "+key+" 的业务缺口缺少可定位的项目实现";
        issues.push(msg);
        const entry=pages.find(p=>p.id===route);
        if(entry){entry.ok=false;entry.issues.push(msg);}
      }
      for(const key of adoption.conflicts) issues.push("业务位置标记冲突 "+key);
    }
  });
  let selection;
  if(strictSelection(plan)){
    const required=array(plan.review184?.scenes).filter(s=>included.has(s?.route));
    const evidence=samples.filter(r=>r.foreground&&gate.sceneKey(r)===gate.sceneKey(r.foreground)).map(r=>r.foreground);
    stage("foreground",()=>{
      selection={foreground:gate.reviewForeground(required,evidence)};
      issues.push(...selection.foreground.issues);
    },{missing:!evidence.length&&"未采集匹配的前景"});
  }
  if(phase==="final"&&(strictSelection(plan)||plan.businessReview||plan.selectionReview||scope.some(p=>p.brief?.selectionMode==="business"))){
    const proof=plan.selectionEvidence||{};
    stage("selection",()=>{
      const foreground=rows.map(row=>row?.foreground&&gate.sceneKey(row)===gate.sceneKey(row.foreground)?row.foreground:null);
      const positions=reuse.positions.map(p=>({...p,region:p.key,visible:p.instances>0}));
      for(const row of rows)for(const o of array(row?.observations)){
        if(o?.id==="custom"&&o.visible===true&&o.contentVerified===true)
          positions.push({route:row.route,region:o.region,id:"custom",mode:"custom",visible:true,contentVerified:true});
      }
      const checked=gate.audit({pages:plan.pages,records:proof.records,trials:proof.trials,base,positions,
        review184:plan.review184,foreground});
      selection={...selection,...checked};
      issues.push(...checked.issues);
    },{missing:!Array.isArray(proof.records)&&"未提供选型记录"});
    stage("pageQuality",()=>{
      const experience=require("./page-quality.js").reviewPages({...plan.pageEvidence,baseDir:base});
      selection={...selection,pageQuality:experience};
      if(!experience.passed)issues.push(...experience.issues);
    },{missing:!array(plan.pageEvidence?.samples).length&&"未提供整页体验实测",
      status:()=>array(plan.pageEvidence?.reviews).some(r=>r?.verdict&&r.verdict!=="pass")?"FAIL":undefined});
  }
  stage("quality",()=>{quality=qualityReview.summarize({...plan,pages:scope},pages,reuse.positions,samples)});
  return log.finish({ ok:!issues.length, phase, issues:[...new Set(issues)], pages,selection,...(custom?{custom}:{}),...(design?{design}:{}),
    portfolio,adoption,tasks,reuse,funnel,quality,warnings:[...array(portfolio?.warnings),...pages.flatMap(p=>p.warnings.map(w=>p.id+" · "+w))],
    ids:[...new Set(pages.flatMap(p => p.ids))], reused:pages.reduce((sum,p) => sum + p.counts.reused,0) });
}

module.exports = { candidates, preflight, discover, capture, audit, inspectPage, reviewPages, measureTrial:fit.measureTrial,
  inspectTask:taskReview.inspectTask, reviewTasks:taskReview.reviewTasks,
  replay:visual.replay, collectVisual:visual.collectVisual, summarizeReuse:visual.summarizeReuse };

if (require.main === module) {
  const [action,planFile,sampleFile] = process.argv.slice(2);
  if (!["preflight","pilot","audit"].includes(action) || !planFile || (action !== "preflight" && !sampleFile))
    throw Error("用法 node delivery-audit.js preflight|pilot|audit plan.json [samples.json]");
  const read = file => JSON.parse(fs.readFileSync(file,"utf8"));
  const plan = read(planFile);
  const result = action === "preflight" ? preflight(plan) :
    audit(plan, read(sampleFile), { phase:action === "pilot" ? "pilot" : "final" });
  console.log(JSON.stringify(result,null,2));
  if (!result.ok) process.exitCode = 1;
}

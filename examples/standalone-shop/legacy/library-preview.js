// Orbit is a consumer. A shadow boundary keeps page-wide button and table rules
// out of the sample while allowing the host's theme tokens to pass through.
const OrbitLibraryView = (() => {
  const groups={data:"数据与图表",controls:"输入与操作",cards:"卡片与反馈",workflows:"业务协作"};
  const scenes={commerce:"电商概览",reports:"经营报表",crm:"客户管理",finance:"财务预算",
    collaboration:"项目协作",agent:"智能体执行",routes:"物流线路",depots:"仓网管理",beds:"病区资源",
    production:"生产监控",hiring:"招聘管理",studio:"解说项目",shift:"当班运单",capacity:"运力匹配",
    turnover:"病区周转",transfer:"跨病区转床"};
  const sources={...SaaSComposer.presets,...SaaSComposer.templates,...SaaSComposer.workflowPresets,...SaaSComposer.resourcePresets};
  const order=["trend","metric","ranking","distribution","data-table","pagination","period","search","multi-select",
    "segments","stepper","range","money","switch","action","progress","status","summary-card","allocation","batch",
    "feedback","board","gantt","dependencies","workload","steps","receipt","routes","route-map","slots","capacity",
    "resources","occupancy","location","objects","timeline"];
  const glyphs={trend:"ChartSpline",metric:"TrendingUp",ranking:"ChartBar",distribution:"ChartPie",
    "data-table":"Rows4",pagination:"Ellipsis",period:"CalendarRange",search:"Search","multi-select":"ListChecks",
    controls:"SlidersHorizontal",cards:"PanelsTopLeft",workflows:"Layers3",board:"Columns3",gantt:"CalendarClock",
    "route-map":"MapPin",workload:"Users",location:"Building2",allocation:"Wallet",timeline:"Clock3",feedback:"CircleAlert"};
  const items=OrbitUI.catalog.slice().sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
  function open(initial, scene) {
    if (document.querySelector(".oui-window[open]")) return;
    const dialog=document.createElement("dialog");
    dialog.className="oui-window";
    dialog.setAttribute("aria-labelledby","oui-label");
    dialog.innerHTML=`<div class="oui-bar"><strong id="oui-label">${icon("Package",20)}独立组件库</strong>
      <select aria-label="按业务场景筛选"><option value="">全部业务场景</option>
      ${Object.entries(scenes).map(([key,name])=>`<option value="${key}">${name}</option>`).join("")}</select>
      <button class="plain" data-leave aria-label="关闭组件库">${icon("X",18)}</button></div>
      <div class="oui-split"><div class="oui-menu">
        <label>${icon("Search",16)}<input type="search" aria-label="查找独立组件" placeholder="搜索名称或用途"></label>
        <div class="oui-list" role="navigation" aria-label="独立组件"></div>
      </div><div class="oui-main"></div></div>`;
    const $=s=>dialog.querySelector(s);
    const list=$(".oui-list"), main=$(".oui-main"), search=$("input"), filter=$("select");
    let current=initial, instance, mode="default", style="", match;
    if (Object.hasOwn(scenes,scene)) filter.value=scene;
    function selectScene() {
      match=filter.value ? SaaSComposer.compose(sources[filter.value]).design.library : null;
      style=match?.style||"";
      search.value="";
      update();
    }
    function update() {
      const term=search.value.trim().toLocaleLowerCase();
      const visible=items.filter(c=>(!match||match.items.some(i=>i.id===c.id)) &&
        [c.name,c.id,c.description,c.exportName,groups[c.group]].join(" ").toLocaleLowerCase().includes(term));
      if (!visible.some(c=>c.id===current)) current=visible[0]?.id;
      list.innerHTML=Object.entries(groups).map(([key,title])=>{
        const pair=visible.filter(c=>c.group===key);
        if (!pair.length) return "";
        return `<div><h3>${title}<span>${pair.length}</span></h3>${pair.map(c=>`<button data-item="${c.id}" class="plain" aria-current="${c.id===current}">${icon(glyphs[c.id]||glyphs[key]||"Blocks",16)}${esc(c.name)}</button>`).join("")}</div>`;
      }).join("");
      if (!current) {
        instance?.destroy();
        main.innerHTML='<div class="oui-nothing">没有匹配的组件，请换个关键词或业务场景。</div>';
        return;
      }
      show();
      list.querySelector('[aria-current="true"]')?.scrollIntoView({block:"nearest",inline:"nearest"});
    }
    function show() {
      instance?.destroy();
      const component=items.find(c=>c.id===current);
      const {name,description,props,exportName,id,group}=component;
      const example=OrbitSceneExamples[filter.value]?.[id]||OrbitExamples[id];
      const binding=match?.items.find(i=>i.id===current)?.bindings;
      const command='node "$HOME/.codex/skills/saas-ui-composer/scripts/library.js" add '+id+" --out ./src/orbit-ui";
      const snippet=()=>`import { ${exportName} } from "./orbit-ui/index.mjs";
import "./orbit-ui/style.css";

const view = ${exportName}(document.querySelector("#example"), {
  ...${JSON.stringify({...example,...(style?{style}:{}),...(mode==="default"?{}:{[mode]:true})},null,2).replaceAll("\n","\n  ")},
  onEvent(type, detail) { console.log(type, detail); }
});

// 数据变化时调用 view.update({ ... })
// 离开页面时调用 view.destroy()`;
      main.innerHTML=`<div class="oui-title"><h2>${esc(name)}</h2><code>${exportName}</code></div>
        <p>${esc(description)}</p>
        ${binding?`<div class="oui-fields">${scenes[filter.value]} · ${Object.values(binding).map(esc).join(" / ")}</div>`:""}
        <section class="oui-preview">
        <div class="oui-tools">
          <div>${[["default","常态"],["readOnly","只读"],["disabled","禁用"]].map(([key,name])=>`<button class="plain" data-mode="${key}" aria-pressed="${mode===key}">${name}</button>`).join("")}</div>
          <select aria-label="组件风格"><option value="">默认风格</option>
           ${Object.entries(OrbitComponents.styles).map(([key,s])=>`<option value="${key}">${s.name}</option>`).join("")}</select>
          <button type="button" class="plain" data-again aria-label="重置示例" title="重置示例">${icon("RotateCcw",16)}</button>
        </div>
        <div class="oui-board"><div class="oui-host" data-pack="${group}" data-component="${id}"></div></div>
        <div class="oui-events"><span>交互事件</span><output aria-live="polite"></output></div></section>
        <div class="oui-build"><h3>在项目中使用</h3><button data-copy="snippet" class="plain">${icon("Copy",15)}复制示例</button></div>
        <div class="oui-command"><code>${esc(command)}</code><button class="plain" data-copy="command" aria-label="复制引入命令">${icon("Copy",15)}</button></div>
        <p class="oui-props">${esc(props)}</p>
        <details><summary>示例代码</summary><pre></pre></details>`;
      const host=createHost($(".oui-host"));
      const output=$("output"), styleControl=$(".oui-tools select");
      styleControl.value=style;
      function preview() {
        $("pre").textContent=snippet();
        output.textContent=mode==="disabled"?"组件已禁用":"暂无事件";
        instance=OrbitUI.mount(current,host,{...structuredClone(example),style,readOnly:mode==="readOnly",disabled:mode==="disabled",
          onEvent(type,detail) {output.textContent=type+"  "+JSON.stringify(detail);}});
      }
      styleControl.onchange=()=>{style=styleControl.value;preview();};
      for (const b of main.querySelectorAll("[data-mode]")) b.onclick=()=>{
        mode=b.dataset.mode;
        for (const el of main.querySelectorAll("[data-mode]")) el.setAttribute("aria-pressed",String(el===b));
        preview();
      };
      $("[data-again]").onclick=preview;
      for (const b of main.querySelectorAll("[data-copy]")) b.onclick=async()=>{
        try {
          await navigator.clipboard.writeText(b.dataset.copy==="snippet"?snippet():command);
          const original=b.innerHTML;
          b.disabled=true;
          b.innerHTML=icon("Check",16)+"已复制";
          setTimeout(()=>{b.disabled=false;b.innerHTML=original;},1350);
        } catch {
          if (b.dataset.copy==="snippet") $("details").open=true;
          const r=document.createRange();
          r.selectNodeContents(b.dataset.copy==="snippet"?$("pre"):$(".oui-command code"));
          getSelection().removeAllRanges();
          getSelection().addRange(r);
          output.textContent="内容已选中，请用快捷键复制";
        }
      };
      preview();
      main.scrollTop=0;
    }
    list.onclick=e=>{
      const b=e.target.closest("[data-item]");
      if (!b) return;
      current=b.dataset.item;
      for (const el of list.querySelectorAll("button")) el.setAttribute("aria-current",String(b===el));
      show();
    };
    filter.onchange=selectScene;
    search.oninput=update;
    $("[data-leave]").onclick=()=>dialog.close();
    dialog.addEventListener("close",()=>{instance?.destroy(); dialog.remove();},{once:true});
    dialog.addEventListener("click",e=>e.stopPropagation());
    dialog.addEventListener("keydown",e=>e.stopPropagation());
    document.body.append(dialog);
    dialog.showModal();
    selectScene();
  }
  function createHost(parent) {
    const shadow=parent.attachShadow({mode:"open"});
    const sheet=document.createElement("style"), host=document.createElement("div");
    sheet.textContent=OrbitUI.styles;
    shadow.append(sheet,host);
    return host;
  }
  return {open,createHost};
})();

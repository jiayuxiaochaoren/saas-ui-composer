"use strict";

// Run in the business page with page.evaluate(inspectOriginals). Do not switch
// states here: changing a filter or committing an action belongs to its owner.
// Return no labels, field values or actual customer data.
function inspectOriginals() {
  const results=[], checked=new WeakMap();
  const box=node=>node.getBoundingClientRect();
  const visible=node=>!!node && box(node).width>0 && box(node).height>0 &&
    (!node.checkVisibility || node.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}));
  const transparent=c=>c==="transparent" || /^rgba\(.+, 0\)$/.test(c);
  const forced=matchMedia("(forced-colors: active)").matches;
  const same=(x,y)=>Math.abs(x-y)<=1;
  // A stylesheet proves provenance, never the appearance of a component.
  // These probes exercise visible original-specific features, per instance.
  function business(id, source, checks, fail) {
    const one=selector=>source.querySelector(selector);
    const all=selector=>[...source.querySelectorAll(selector)];
    const style=getComputedStyle(source);
    const displayed=node=>visible(node) && (forced || !transparent(getComputedStyle(node).color));
    const surface=node=>visible(node) && (forced || !transparent(getComputedStyle(node).backgroundColor) ||
      getComputedStyle(node).boxShadow!=="none");
    const readable=(el,min)=>displayed(el) && box(el).height>=min-0.5;
    const bordered=el=>{
      if(!readable(el,30))return false;
      const s=getComputedStyle(el);
      return parseFloat(s.borderTopWidth)>0 && (forced || !transparent(s.borderTopColor)) &&
        parseFloat(s.paddingInlineStart)>=6 && parseFloat(s.paddingInlineEnd)>=6;
    };
    const hasPopover=typeof HTMLElement.prototype.showPopover==="function";
    function checkPicker(trigger) {
      checks.push("picker-trigger");
      const expanded=trigger?.getAttribute("aria-expanded");
      if(!displayed(trigger) || !displayed(trigger.querySelector("svg")) ||
         !["true","false"].includes(expanded)) return fail("选择入口或图标缺失");
      if(expanded==="true"){
        checks.push("picker-panel");
        const panel=trigger.parentElement.closest(".oe-editor").querySelector(":scope > .oe-pop");
        if(!surface(panel) || panel.id!==trigger.getAttribute("aria-controls") ||
            !panel.matches(":popover-open") || !parseFloat(getComputedStyle(panel).borderRadius))
          fail("展开层未显示、关联丢失或外观缺失");
      }
    }
    if(id==="ui-status") {
      checks.push("status-dot","badge");
      const dot=getComputedStyle(source,"::before");
      if(dot.content==="none" || dot.display==="none" || +dot.opacity===0 ||
        !same(parseFloat(dot.width),6) || !same(parseFloat(dot.height),6) ||
        !parseFloat(dot.borderRadius) || (!forced && transparent(dot.backgroundColor)))
        fail("状态点缺失、隐藏或变形");
      if(!style.display.includes("flex") || !parseFloat(style.borderRadius) ||
          parseFloat(style.columnGap)<4 || !readable(source,18)) fail("状态标签对齐或间距丢失");
    }
    if(id==="ui-actions") {
      checks.push("action-group");
      const buttons=all(":scope > button[data-shop]");
      if(!buttons.length || !style.display.includes("flex") || style.flexWrap==="nowrap" ||
          buttons.some(b=>!readable(b,30) || !parseFloat(getComputedStyle(b).borderRadius) ||
            (source.getAttribute("aria-busy")==="true" && !b.disabled)))
        fail("操作组换行、按钮尺寸或忙碌态丢失");
    }
    if(id==="ui-matrix" && one(".orbit-cells > *")) {
      checks.push("matrix-grid","cell-labels");
      const grid=one(".orbit-cells");
      if(!visible(grid) || getComputedStyle(grid).display!=="grid" ||
         [...grid.children].some(cell=>!visible(cell.querySelector("span")) ||
           !visible(cell.querySelector("strong,input")))) fail("矩阵网格、标签或数值槽缺失");
    }
    if(id==="ui-field") {
      checks.push("field-label","input-frame");
      if(source.matches(".oe-editor,.oe-range")){
        const fields=source.matches(".oe-range") ? all(":scope > .oe-editor") : [source];
        if(source.matches(".oe-range") && fields.length!==2) fail("日期范围字段数量异常");
        for(const field of fields){
          const shell=field.querySelector(":scope > .oe-shell"),input=shell?.querySelector(":scope > input[data-kind]");
          if(!visible(field.querySelector(":scope > span")) || !readable(input,26) || !bordered(shell))
            fail("字段标签、输入边框或内距丢失");
          if(hasPopover && input?.matches('[type=date],[type=time],[type=datetime-local]'))
            checkPicker(shell.querySelector(".oe-clock"));
        }
      }else{
        const input=one("input[data-kind]");
        if(!visible(one("span")) || !readable(input,30) || !parseFloat(getComputedStyle(input).borderWidth) ||
          parseFloat(getComputedStyle(input).paddingInlineStart)<6) fail("字段标签、输入边框或内距丢失");
      }
    }
    if(id==="ui-search") {
      checks.push("search-icon");
      const icon=one("svg"), field=one("input[type=search]");
      if(!displayed(icon) || !visible(field) || box(icon).right>box(field).left+parseFloat(getComputedStyle(field).paddingLeft)+1 ||
          Math.abs((box(icon).top+box(icon).bottom-box(field).top-box(field).bottom)/2)>3)
        fail("搜索图标缺失、错位或遮挡输入");
    }
    if(id==="ui-select") {
      checks.push("select-arrow");
      if(source.matches(".oe-editor") && hasPopover){
        const trigger=one(":scope > .oe-trigger"),icon=trigger?.querySelector(":scope > svg"),value=trigger?.querySelector(".oe-value");
        checkPicker(trigger);
        const rtl=style.direction==="rtl";
        if(!bordered(trigger) || !displayed(value) || !visible(icon) ||
          (rtl?box(value).left-box(icon).right:box(icon).left-box(value).right)<5 ||
          Math.abs(box(icon).y+box(icon).height/2-box(trigger).y-box(trigger).height/2)>2)
          fail("选择框箭头或文字预留空间缺失");
      }else{
        const select=source.matches("select")?source:one("select");
        const s=select&&getComputedStyle(select);
        if(!readable(select,26) || (!select.multiple && s.appearance==="none" &&
          (s.backgroundImage==="none" || parseFloat(s.paddingInlineEnd)<16)))
          fail("选择框箭头或文字预留空间缺失");
      }
    }
    if(id==="ui-filters" && source.children.length) {
      checks.push("filter-flow");
      if(!["flex","grid"].includes(style.display) || ![...source.children].some(visible))
        fail("筛选控件未按行或网格显示");
    }
    if(id==="ui-segment" && source.dataset.variant==="counts") {
      checks.push("segment-counts");
      const cards=all(":scope > button");
      if(!cards.length || cards.some(b=>!surface(b) || !bordered(b) || !displayed(b.querySelector(".count-label")) ||
         !displayed(b.querySelector("strong")) || !["true","false"].includes(b.getAttribute("aria-pressed"))) ||
         all("button[aria-pressed=true]").length>1) fail("计数分段的卡面、标签、读数或选中状态异常");
    } else if(id==="ui-segment" && one("button")) {
      checks.push("segment-track");
      if(!surface(source) || !parseFloat(style.borderRadius) ||
         all("button[aria-pressed=true]").some(b=>!surface(b)))
        fail("分段控件轨道或选中面丢失");
    }
    if(id==="ui-table" && source.matches("table")) {
      checks.push("table-columns");
      const count=one("thead tr")?.cells.length;
      const rows=all("tbody > tr");
      if(!count || !rows.length || rows.some(r=>[...r.cells].reduce((n,c)=>n+c.colSpan,0)!==count ||
        ![...r.cells].some(visible))) fail("表头与数据行列数不符或内容不可见");
      const entities=all(".orbit-entity");
      if(entities.length) {
        checks.push("table-entity");
        if(entities.some(e=>visible(e.closest("td")) && (!visible(e) || !getComputedStyle(e).display.includes("flex"))))
          fail("表格主对象的图文排列丢失");
      }
    }
    if(id==="ui-table" && source.matches(".orbit-workflow")) {
      const view=source.dataset.view;
      const rows=all(".orbit-record[data-id]");
      if(!rows.length){
        const empty=one(":scope > .no-orders[role=status]:only-child");
        checks.push("records-empty");
        if(!visible(empty)||!empty.textContent.trim())fail("业务视图缺少可见的空态提示");
      } else {
        checks.push("records-"+view);
        if(!["gallery","picking","timeline","queue"].includes(view) ||
           rows.some(r=>!visible(r) || !["grid","flex"].includes(getComputedStyle(r).display)))
          fail("业务视图的记录布局或可见性异常");
        const marker={gallery:".orbit-picture",timeline:"time",picking:".orbit-cells",queue:".stage,.orbit-actions"}[view];
        if(marker && one(marker)) {
          checks.push("record-slots");
          if(all(marker).some(slot=>!visible(slot))) fail("业务记录的关键内容被隐藏");
        }
      }
    }
    if(id==="ui-detail" && one("h2")) {
      checks.push("detail-heading");
      if(!displayed(one("h2")) || all("dl > div").some(d=>!visible(d.querySelector("dt")) ||
         !visible(d.querySelector("dd")))) fail("详情标题或键值对缺失");
    }
    if(id==="ui-trend" && one(".measures")) {
      const single=one(".measures[data-single]");
      checks.push(single?"metric-single":"metric-selection");
      const current=all(".measures > button[aria-pressed=true]");
      if(single?(!displayed(single.querySelector("strong"))||!displayed(single.querySelector("span"))||!!single.querySelector("button")):
        current.length!==1 || !surface(current[0]) ||
        all(".measures > button").some(b=>!displayed(b.querySelector("strong")) || !displayed(b.querySelector("span"))))
        fail("趋势选中面、指标或数值不可见");
      if(one(".plot")) {
        checks.push("plot");
        if(!visible(one(".plot > svg")) || !visible(one(".points button"))) fail("趋势图或数据点层丢失");
      }
    }
    if(id==="ui-ranking" && one(".ranked,.shelf-row")) {
      const compact=matchMedia("(max-width:530px)").matches && one(".catalog .ordinal");
      checks.push(compact?"rank-compact":"rank-number","rank-value");
      if(all(".ranked > button,.shelf-row > button").some(b=>{
        const number=b.querySelector(".ordinal,.rank");
        const collapsed=compact && number?.matches(".catalog .ordinal") && getComputedStyle(number).display==="none";
        return (!collapsed && !displayed(number)) || (b.closest(".catalog .ranked") && !displayed(b.querySelector(".pname b"))) ||
          !displayed(b.querySelector(".pvalue b,.sku-stat strong"));
      })) fail("排行序号、名称或数值不可见");
    }
    if(id==="ui-feedback") {
      const notice=source.matches('[role=status]')?source:one('[role=status]');
      checks.push("feedback-surface","feedback-message");
      if(!notice?.textContent.trim() || !surface(notice) || !readable(notice,20) ||
        parseFloat(getComputedStyle(notice).paddingInlineStart)<6) fail("反馈内容、底色或间距丢失");
    }
    if(id==="ui-donut" && one(".breakdown")) {
      checks.push("arcs","legend");
      const arcs=all(".donut circle"), rows=all(".by-channel button");
      if(!visible(one(".donut svg")) || !arcs.length || arcs.length!==rows.length ||
        arcs.some(a=>!visible(a) || getComputedStyle(a).stroke==="none") ||
        rows.some(b=>!surface(b.querySelector("i")) || !displayed(b.querySelector("b"))))
        fail("环图、色标或数值未一一可见");
    }
    if(id==="ui-progress" && source.nextElementSibling?.matches(".meter")) {
      checks.push("progress-track");
      if(!visible(source.nextElementSibling) || !displayed(one("strong"))) fail("进度轨道或读数缺失");
    }
  }
  const integrityByHost=new WeakMap();
  function inspect(el,owner,source,mode) {
    const root=el.shadowRoot || el;
    const id=source.dataset.orbitItem;
    const slot=source.closest("[data-region]")||owner;
    const registered=slot && (!slot.dataset.orbitItem || slot.dataset.orbitItem===id);
    const region=(registered && slot.dataset.region) || source.closest("[data-widget]")?.dataset.widget || id;
    const frame=root.querySelector(".original-root");
    const errors=new Set(), fail=message=>errors.add(message);
    const verify=el[Symbol.for(mode==="native"?"orbit.native.integrity":"orbit.original.integrity")];
    const checks=[];
    const key=mode==="native"?source:el;
    if(!integrityByHost.has(key))
      integrityByHost.set(key,typeof verify==="function" && verify.call(el,checked,source)===true);
    const integrity=integrityByHost.get(key) ? "passed" : "failed";
    if(integrity==="failed") fail("原件样式表或实例被改写、移除或追加，请通过 tokens 或组件参数适配");
    if(id.startsWith("ui-")) business(id,source,checks,fail);
    if(el.shadowRoot && ["ui-document","ui-work-queue","ui-master-detail","ui-allocation","ui-trace"].includes(id)) {
      checks.push("workflow-surface","workflow-task");
      const region=root.querySelector('[data-workflow="'+id+'"]');
      const essential={
        "ui-document":"form [data-wf-lines]","ui-work-queue":"[data-wf-list]",
        "ui-master-detail":"[data-wf-list]","ui-allocation":"form",
        "ui-trace":"[data-wf-detail]"
      };
      if(!visible(region) || !visible(region.querySelector("[data-wf-content]"))) fail("流程主体或内容缺失");
      if(!visible(region?.querySelector(essential[id])) && !visible(region?.querySelector("[data-wf-empty]"))) fail("流程核对位置和空状态均不可见");
    }
    if(id==="weft-board" && root.querySelector(".wf-stages.wf-lanes")) {
      checks.push("stage-counts","ticket-content");
      const lanes=[...root.querySelectorAll(".wf-stages.wf-lanes > [role=group]")];
      if(!lanes.length || lanes.some(l=>{
        const count=l.querySelector(".wf-lane-name b"), cards=[...l.querySelectorAll(".wf-ticket")];
        return !visible(count) || String(cards.length)!==count.textContent.trim() ||
          (cards.length===0 && !visible(l.querySelector(":scope > small"))) ||
          cards.some(c=>!visible(c.querySelector("[data-select] b")) || !visible(c.querySelector("[data-select] small")));
      })) fail("看板阶段计数、空态、记录编号或标题缺失");
    }
    const placement=frame?.dataset.placement;
    const bound=(button)=>{
      if(!visible(button) || typeof button.onclick!=="function" ||
          (!button.disabled && getComputedStyle(button).pointerEvents==="none"))
        fail("原件操作入口被隐藏或失去交互绑定");
      else if(button.matches(":focus-visible") && getComputedStyle(button).outlineStyle==="none")
        fail("键盘焦点轮廓丢失");
    };
    const content=root.querySelector(".lib-group[data-view-commands]");
    if(content){
      const buttons=content.querySelectorAll("button[data-view-command]");
      if(buttons.length!==Number(content.dataset.viewCommands)) fail("宿主声明的操作入口缺失");
      if(buttons.length) checks.push("action");
      buttons.forEach(bound);
      if(id.startsWith("card-")) {
        checks.push("metric");
        if(!visible(content.querySelector(".dsx-head")) || !visible(content.querySelector(".dsx-value strong")))
          fail("指标标题或读数缺失");
        if(id==="card-integrated" && !visible(content.querySelector(".dsx-chart"))) fail("趋势曲线不可见");
        if(id==="card-gradient" && !visible(content.querySelector(".dsx-bars"))) fail("柱状序列区域不可见");
      }
      if(id==="res-cards" && content.querySelector(".rk-gallery")){
        checks.push("object-pictures");
        for(const card of content.querySelectorAll(".rk-object")){
          const image=card.querySelector("img"), holder=card.querySelector(".rk-picture");
          if(!visible(image) || !visible(holder) || !visible(card.querySelector("strong")) ||
             (image.complete && !image.naturalWidth) || box(image).width<box(holder).width*.75)
            fail("图册原图、对象名或图片自适应尺寸异常");
        }
      }
      if(id==="widgets" && content.querySelector(".lib-panel")){
        checks.push("groups");
        for(const row of content.querySelectorAll(".lib-entry"))
          if(!visible(row.querySelector("b"))) fail("业务列表对象名称不可见");
      }
    }
    if(id==="dc-money" || id==="card-cutout") {
      const cards=root.querySelectorAll(".dc-account,#card-cutout .dsx-face");
      if(!cards.length && !root.querySelector(".dc-tile[role=status]")) fail("凹角卡片主体缺失");
      if(cards.length) checks.push("corner","material",...(content?[]:["action"]));
      for(const card of cards) {
        if(!content) bound(card);
        const arrow=card.querySelector(".dc-entry"), skin=card.querySelector(".dc-skin");
        const join=skin?.querySelector("i"), icon=arrow?.querySelector("svg");
        if(!visible(arrow) || !visible(skin) || !visible(join) || !visible(icon)) {
          fail("凹角、曲面或箭头缺失");
          continue;
        }
        const c=box(card), a=box(arrow), style=getComputedStyle(card);
        const before=getComputedStyle(skin,"::before"), after=getComputedStyle(skin,"::after");
        // Use the unscaled layout edges while the arrow is depressed.
        if(!same(c.bottom,(a.top+a.bottom+arrow.offsetHeight)/2) ||
           !same(c.right,(a.left+a.right+arrow.offsetWidth)/2) ||
           !same(parseFloat(before.right),arrow.offsetWidth+8) ||
           !same(parseFloat(after.bottom),arrow.offsetHeight+8))
          fail("箭头未贴合右下凹角或尺寸不匹配");
        if(!forced) {
          if(style.backgroundImage!=="none" || !transparent(style.backgroundColor) ||
              parseFloat(style.borderTopWidth)>0 || style.boxShadow!=="none")
            fail("矩形底色或描边封住了凹角");
          if([before,after].some(s=>s.content==="none" || transparent(s.backgroundColor)) ||
             !getComputedStyle(join).backgroundImage.includes("radial-gradient") ||
             !getComputedStyle(skin).filter.includes("drop-shadow") ||
             getComputedStyle(arrow).boxShadow==="none")
            fail("凹角曲面或接触阴影缺失");
          if(id==="dc-money" && card.matches(":hover,:focus-visible") && !card.disabled &&
              getComputedStyle(icon).transform==="none") fail("箭头交互反馈丢失");
        }
        for(const label of card.querySelectorAll("strong,.dc-change,.dc-name,.dsx-car")) {
          const range=document.createRange();
          range.selectNodeContents(label);
          if([...range.getClientRects()].some(r=>r.bottom>a.top-6 && r.right>a.left-9))
            fail("文字与凹角箭头间距不足");
        }
      }
    }
    if(id==="card-texture" || id==="dc-flag") {
      checks.push("texture",...(content?[]:["action"]));
      const flag=id==="dc-flag", face=root.querySelector(flag?"#dc-flag":"#card-texture .dsx-face");
      const layer=flag?face:face?.querySelector(".dsx-foil");
      if(!content) bound(flag?face:face?.querySelector("button"));
      if(!visible(layer)) fail("纹理层缺失");
      else if(!forced) {
        const t=getComputedStyle(layer,flag?"::before":null);
        if(t.maskImage==="none" || Number(t.opacity)===0 ||
           (flag ? !t.backgroundImage.includes("repeating-linear-gradient") :
            !layer.querySelector("path") || t.stroke==="none")) fail("纹理或渐隐遮罩缺失");
        if(getComputedStyle(face).boxShadow==="none") fail("卡面阴影丢失");
        if(flag) {
          const label=face.querySelector("small");
          if(label) {
            const range=document.createRange();
            range.selectNodeContents(label);
            if(box(face).left+parseFloat(t.left)<range.getBoundingClientRect().right-1)
              fail("卡面纹理覆盖说明文字");
          }
        }
      }
    }
    if(id==="list-pagination") {
      const pager=root.querySelector(".orbit-pager");
      if(visible(pager)) {
        checks.push("divider","action");
        const host=el.parentElement, css=host && getComputedStyle(host);
        const independent=host?.childElementCount===1 && parseFloat(css.borderTopWidth)>0 &&
          parseFloat(css.borderBottomWidth)>0 && parseFloat(css.borderRadius)>0;
        const line=parseFloat(getComputedStyle(pager).borderTopWidth)>0;
        const hostLine=host?.childElementCount===1 && parseFloat(css.borderTopWidth)>0 && !transparent(css.borderTopColor);
        if(line && (placement==="standalone" || independent || hostLine)) fail("分页与容器重复绘制顶部分隔线");
        if(!line && placement==="inline" && !independent && !hostLine) fail("内嵌分页缺少列表分隔线");
        const section=pager.closest(".lib-group");
        if(typeof section?.onclick!=="function" || typeof section?.onchange!=="function" ||
           !visible(pager.querySelector('[aria-current="page"]'))) fail("页码或容量操作绑定缺失");
      }
    }
    results.push({id,region,mode,placement,integrity,checks,tested:checks.length>0,issues:[...errors]});
  }
  function walk(container,parentRegion,host) {
    for(const el of container.querySelectorAll("*")) {
      const id=el.dataset?.orbitItem;
      if(!id && !el.shadowRoot) continue;
      const owner=el.closest("[data-region]")||parentRegion;
      if(el.shadowRoot) walk(el.shadowRoot,owner,el);
      if(!id || !visible(el) || el.closest("[hidden],dialog:not([open])") ||
         (id==="ui-feedback" && !el.textContent.trim()) ||
         el.shadowRoot?.querySelector("[data-orbit-item]")?.dataset.orbitItem===id) continue;
      const mounted=el.shadowRoot ? el : host;
      const native=el.closest("[data-orbit-native]");
      if(native) inspect(native,owner,el,"native");
      else if(el.shadowRoot && el.shadowRoot.querySelector("[data-workflow]"))
        inspect(el,owner,el,"mount");
      else if(mounted?.shadowRoot?.querySelector(".original-root .lib-group"))
        inspect(mounted,owner,el,mounted.dataset.orbitItem===id?"mount":"nested");
    }
  }
  walk(document);
  return results;
}

module.exports={inspectOriginals};

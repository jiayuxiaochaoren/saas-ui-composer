// Shared by the compiler, interactive planner and local business templates.
// This axis controls the permitted presentation, independently of a palette.
(function () {
  "use strict";
  const labels = Object.freeze({ classic: "经典稳健", modern: "现代精致", brand: "品牌特色", explore: "创意探索" });
  const guidance = {
    classic: "沿用标准控件、稳定列轴和常显操作，保留准确原值。",
    modern: "优先用成熟组件。通过排印、层次、材质、对齐和反馈打磨细节。",
    brand: "仅在一个主区域用品牌形状辅助判断，保留文字与标准操作。",
    explore: "围绕同一个业务判断尝试新的空间或数据表达，保留标准视图与返回路径。"
  };
  const pageTypes = {
    overview:"概览", execution:"执行过程", analysis:"分析", workspace:"工作区",
    list:"普通列表", detail:"详情", log:"日志与记录", ledger:"逐笔核对",
    settings:"设置与权限", form:"表单与录入", review:"审核与处置"
  };
  const keys = Object.keys(labels);
  const valid = k => typeof k === "string" && Object.hasOwn(labels,k);
  function resolve({requested = "modern", pageType = "workspace", constrained = false,
    excluded = false, allowed = true, evidence = true, source = "default"} = {}) {
    if (!valid(requested)) throw Error("designMode 可选 "+keys.join(", ")+"。vision.mode 表示创作倾向，明暗由 theme 或 palette 决定");
    if (typeof pageType!=="string" || !Object.hasOwn(pageTypes,pageType)) throw Error("未知 pageType "+pageType);
    let ceiling = "explore", reason = "";
    if (["ledger","settings","log","review","form"].includes(pageType)) {
      ceiling = "classic"; reason = pageTypes[pageType]+"需要固定读数和操作位置";
    } else if (["detail","list"].includes(pageType)) {
      ceiling = "modern"; reason = "常规"+pageTypes[pageType]+"优先复用项目控件";
    } else if (constrained || excluded || !allowed || !evidence) {
      ceiling = "modern";
      reason = excluded ? "项目已排除品牌表达" : !allowed ? "超出项目允许的特色区域" :
        constrained ? "密集、高频或窄屏操作优先保持稳定" : "缺少可验证的图形与业务数据关系";
    }
    const reduced = keys.indexOf(requested)>keys.indexOf(ceiling);
    const effective = reduced ? ceiling : requested;
    const functionalOnly = reduced && constrained && !excluded && allowed &&
      ["overview","execution","workspace","analysis"].includes(pageType);
    return {requested, effective, source, pageType, reduced, functionalOnly,
      name:labels[effective], reason: reduced ? reason : "", guidance:guidance[effective],
      maxFeatureAreas: ["brand","explore"].includes(effective) ? 1 : 0};
  }

  // A template opts in only the areas for which it has a working alternate.
  const templates = {
    agent: {home:"workspace", pages:{workspace:"execution",runs:"log",reviews:"review",agents:"list",tools:"settings",reports:"analysis"}},
    project: {home:"board", pages:{board:"workspace",gantt:"workspace",load:"analysis",deps:"workspace",list:"ledger"}},
    launch: {home:"overview", pages:{overview:"overview",projects:"list",tasks:"list",discover:"list",keywords:"list",rivals:"analysis",links:"list",seo:"analysis",income:"ledger",tools:"form"}}
  };
  function forTemplate(id, route, requested) {
    const spec=templates[id];
    const page=route || spec.home;
    const pageType=Object.hasOwn(spec.pages,page)?spec.pages[page]:"detail";
    return resolve({requested,pageType,allowed: page===spec.home,source:"trial"});
  }
  // Classify the actual work before consulting a project preference. A caller
  // can narrow a page, but naming an approval queue "overview" cannot lift it.
  function forPlan(plan, evidence = true) {
    const b = plan.brief, layout = plan.pageLayout.mode;
    const prefs = {...b.system?.preferences,...b.preferences};
    const reference = plan.admin.reference?.page;
    const strict = reference === "log" ? "log" : reference === "access" ? "settings" :
      plan.layout === "queue" ? "review" :
      ({form:"form",queue:"review",assignment:"review",shift:"review",matrix:"settings",table:"ledger"})[layout];
    const inferred = ({conversation:b.fields.run ? "execution":"detail", gallery:"list", profiles:"detail",
      comparison:"analysis",ranking:"analysis"})[layout] || "workspace";
    const narrower = ["log","ledger","review","settings","form"].includes(b.pageType);
    const pageType = narrower ? b.pageType : strict || b.pageType || inferred;
    const source = b.designMode ? "page" : b.system?.designLock ? "locked" : prefs.designMode ? "project" : "default";
    return resolve({
      requested:b.designMode ?? prefs.designMode ?? "modern", pageType, source, evidence,
      constrained: (b.frequency || plan.design?.interaction.frequency) === "high" || b.volume === "large" || b.device === "mobile" ||
        Boolean(b.component && b.component.kind !== "chart"),
      excluded:prefs.avoidExpressions?.includes("brand"),
      allowed:!prefs.brandPages || prefs.brandPages.includes(pageType)
    });
  }

  // Read the resolved task and surfaces. References must never replace a project token.
  function benchmarks(plan) {
    const { brief, design, palette } = plan;
    if (design.mode.effective !== "modern") return [];
    const { color, emphasis, chart, hierarchy, mode } = design;
    const light = color.mode === "light";
    const scope = brief.component
      ? "只对齐控件内的标签、读数和操作，保留宿主尺寸与布局。"
      : design.revision?.level === "L1"
        ? "只核对指定部位与相邻控件的对齐和反馈，不扩大修改范围。"
      : ["list","detail"].includes(mode.pageType)
        ? "对象名称、状态和操作各自对齐，切换对象时保留选中标记和操作位置。"
        : chart.kind !== "none" && mode.pageType === "analysis"
          ? "主图与明细共用筛选范围。主值、单位和图例对齐，缺失数据时收回相应标记和空位。"
          : "先辨认「" + hierarchy.primary.title + "」，对齐同组标题、读数和操作，辅助信息降低视觉权重。";
    const preview = palette.provisional ? "暂按示例试排，核实项目背景明暗后再应用。" : "";
    return [
      { key:"commerce", name:"电商仪表盘", role:"层级与强调", active:true,
        rule:scope + "沿用项目色板，按「" + emphasis.name + "」分配强调色。" },
      { key:"ink", name:"白透黑", role:"浅色材质", active:light,
        rule:preview + "让卡面比画布更亮，内嵌槽压暗，活动件用细边或短阴影区分。保留原有色温。" },
      { key:"glass", name:"黑透白", role:"深色材质", active:!light,
        rule:preview + "用明度差分开画布、卡面和浮层，弱化边缘。局部提亮主读数、活动件和焦点，避免整块发光。" }
    ];
  }
  function presentation(mode, layout, graphic) {
    // An alternative uses the same bindings and never displaces required controls.
    const alternate = {conversation:"spectrum",board:"swatches",comparison:"group"}[layout];
    if (mode.effective==="explore" && alternate) {
      const i=graphic.variants.findIndex(v=>v.key===alternate);
      if (i>0) graphic.variants.unshift(...graphic.variants.splice(i,1));
    }
    const pair = ({
      board:["列头显示数量，保留标准任务卡和拖动入口。","按分组对齐分段进度，选中后定位同一批任务。"],
      conversation:["按顺序列步骤名、状态和读数，右侧保留回执。","沿用标准步骤条，用图标、状态与真实耗时辅助查找。"],
      comparison:["对齐主值、对比期与差值，配标准趋势图。","在同一坐标轴区分本期与上期，读数与明细跟随选择。"],
      time:["保留日期、泳道、区间及原始起止值。","沿用时间轴，在同一刻度下对齐区间、依赖和冲突提示。"]
    })[layout] || ["保持既有信息顺序，用分隔与固定列轴组织内容。","优先优化对象标题、主值、分组间距及选中反馈。"];
    return mode.maxFeatureAreas ? "主区仅使用「"+graphic.variants[0].name+"」，其余区域沿用项目控件。" :
      pair[mode.effective==="classic"?0:1];
  }
  const api = {labels, pageTypes, templates, resolve, forTemplate, forPlan, presentation, benchmarks, valid};
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else globalThis.OrbitDesignModes = api;
})();

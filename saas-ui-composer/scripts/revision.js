// Page revision scope is independent of palette selection and custom graphics.
// Only interpret a design request. Business goals, project names and data are not prompts.
(function () {
  "use strict";
  const names = { L1: "细节优化", L2: "视觉升级", L3: "深度改版", L4: "创意重构" };
  const verify = {
    L1: "重放原问题，逐态检查修复点与邻近控件，其余区域保持原状。",
    L2: "保持现有骨架，对照主次读数、分隔、选中与焦点，确认原路径可用。",
    L3: "同数据同视口对照主体结构和第一步。只换肤、缩卡或新增快捷区时重新试排。",
    L4: "对照原版和常规路径，实测新交互能否更快找到依据、完成操作并返回。保留标准视图。",
  };
  function resolveRevision(request, { revisionLevel, component, system } = {}) {
    if (typeof request !== "string" || !request.trim()) throw Error("designRequest 需要非空改版要求");
    if (revisionLevel !== undefined && (typeof revisionLevel !== "string" || !Object.hasOwn(names, revisionLevel)))
      throw Error("revisionLevel 可选 L1、L2、L3、L4");
    const text = request.trim();
    // “不要只微调” leaves the structure open. “不改布局” freezes it.
    const positive = text.replace(/(?:别|不要|不想|无需)(?:再)?只?(?:微调|小修|改间距|换色|调颜色|改颜色)/g, "");
    const small = /微调|小修|\b(?:tweak|minor fix|fix spacing)\b/i.test(positive)
      || /(?:只|仅)(?:需|要)?(?:调整|修复?|改|调|优化)[^，。；,]{0,8}(?:间距|对齐|错位|字号|字重|圆角|边距|溢出|遮挡|重叠|颜色)/.test(positive)
      || /(?:修复|解决)[^，。；,]{0,8}(?:错位|溢出|遮挡|重叠|截断)/.test(positive);
    const clauses = positive.split(/[，。；,！!]|但|同时|只需|只要/);
    const keepLayout = clauses.some(part => {
      const keep = part.match(/保留|保持|沿用|维持|(?:不|别)(?:要)?(?:改动?|改变|动|调整|重排)/);
      if (!keep) return false;
      const subject = part.slice(keep.index + keep[0].length);
      return /^[^改调换动重优]{0,12}(?:布局|骨架|结构|版式|排版)/.test(subject);
    });
    const fixed = keepLayout || /(?:布局|结构|版式|排版)(?:保持)?不(?:动|变|改)|(?:不|别)(?:要)?(?:大改|重构|重排)|(?:只|仅限?)(?:改|优化|美化|提升)?(?:配色|视觉|样式|质感)/.test(positive)
      || /\b(?:keep|preserve|don't change) (?:the )?(?:current |existing )?layout\b/i.test(positive);
    const local = component || clauses.some(part =>
      /(?:美化|优化|改|调整|重做|重新设计)[^页台，,]{0,10}(?:按钮|弹窗|表格|侧栏|侧边栏|组件|图标|搜索框|导航栏|下拉框)(?:的?(?:样式|视觉|交互))?$/.test(part.trim()));
    const explore = /大胆|突破常规|推翻重做|创意(?:探索|重构)|全新交互|探索(?:全新|新的)|\b(?:reimagine|radical|experimental)\b/i.test(text)
      && !/(?:别|不要|无需|不想|避免)(?:再)?(?:大胆|突破|探索|推翻|创意)/.test(text);
    let level = revisionLevel || (explore ? "L4" : "L3");
    let reason = revisionLevel ? "采用指定改版幅度。" : explore
      ? "在相同任务和权限下探索新的操作方式。" : "整页优化先重排主次和操作路径，再打磨视觉。";
    if (small) {
      level = "L1";
      reason = "只处理指定细节与受影响的状态。";
    } else if (level !== "L1" && (system?.designLock || fixed || local)) {
      level = "L2";
      reason = system?.designLock ? "项目已锁定，仅在约定内优化，保留页面骨架。" :
        local ? "限定在当前组件与交互状态内。" : "按要求保留原有布局和操作路径。";
    }
    return { level, name: names[level], reason, verify: verify[level], deep: level === "L3" || level === "L4" };
  }

  // Directions are sketches, never evidence that a change has been implemented.
  const treatments = {
    analysis: "共用刻度和原值列，日期或类别联动证据。单日有业务时改用紧凑逐日表，区分零值与缺测。",
    metric: "主值与范围形成一组，次要数字收成一行。只有口径一致且可复算时才合计。",
    objects: "把可核对字段按列对齐，当前项与详情共享标识。弱化同级容器。",
    process: "按阶段划分连续区域，标清阶段名和当前对象，避免逐张重复状态装饰。",
    tasks: "把待选项与核对依据并排，选中标记沿用到详情。窄屏先显示当前项。",
    events: "异常标记紧邻判定依据，常态回收强调色，空队列收起旧详情。",
    spatial: "让空间关系占连续区域，索引与位置共享标识，缺定位信息时仍能按名称查找。",
  };
  function planRevision(plan, scope) {
    const { brief: b, design, pageLayout } = plan;
    const directions = [];
    const revision = { ...scope, directions };
    if (!scope.deep || !design.composition) return revision;
    const { primary, alternatives } = design.composition;
    const constrained = ["ledger", "review", "settings", "log", "form"].includes(design.mode.pageType);
    const evidence = design.hierarchy.primary.fields;
    const label = evidence[0] || b.entity;
    const add = ({focus, structure, entry, craft}) => directions.push({focus, structure, entry, craft});
    const craft = constrained ? "保留列轴、复核和提交位置，在外围重排范围、依据与反馈。" : treatments[primary.key];
    add({ ...primary, craft });
    if (!Object.keys(b.fields).length)
      revision.reason += "暂缺已核实字段，先核对原页，暂不扩展候选。";
    if (b.compareLayouts !== false && Object.keys(b.fields).length) {
      // Select only proposals grounded in this task. No new rows, actions or inferred permissions.
      const related = {
        analysis: ["metric", "objects"], metric: ["analysis", "objects"],
        tasks: ["events", "process", "objects"], events: ["tasks", "spatial", "objects"],
        objects: ["process", "tasks", "spatial"], spatial: ["events", "objects"],
        process: ["tasks", "objects"],
      };
      for (const key of related[primary.key]) {
        const option = alternatives.find(a => a.key === key);
        if (constrained || !option || !option.hierarchy.primary.fields.length) continue;
        add({ ...option, craft: treatments[key] });
        if (directions.length === 3) break;
      }
      // One task can still admit different structures without a second dataset.
      if (directions.length < 3) add({
        focus: "范围与结果对读", structure: "范围和定位条件置于窄栏，主区连续展示" + pageLayout.relation,
        entry: "先确认「" + b.entity + "」范围，再核对「" + label + "」",
        craft: "用共享基线连接范围与结果，窄屏将范围收在标题下。" + (constrained ? craft : ""),
      });
      if (directions.length < 3) add({
        focus: "沿证据核对", structure: "主内容通栏，依据在对应位置就地展开，避免多层卡片",
        entry: "从「" + label + "」直接核对当前项的已有信息",
        craft: "用缩进和分隔说明归属，必要值常显，收起后焦点回原处。" + (constrained ? craft : ""),
      });
    }
    if (scope.level === "L4" && directions.length > 1) {
      const trial = directions[directions.length - 1];
      trial.craft += "另试从「" + label + "」直接定位同一范围内的关联证据，保留原入口与键盘返回。";
    }
    revision.select = "先记录原页的视觉重心、依据和第一步。固定数据与权限，优先保留能同时看见判断依据和下一步的方案。";
    return revision;
  }
  const api = { resolveRevision, planRevision };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else globalThis.OrbitRevision = api;
})();

// Rules for composing unfamiliar controls from the host's existing primitives.
// Neither the component name nor a palette can grant behavior.
(function () {
  "use strict";
  const themeKit =
    typeof module !== "undefined" && module.exports
      ? require("./themes.js")
      : globalThis.OrbitThemes;
  const patterns = typeof module !== "undefined" && module.exports
    ? require("./patterns.js") : globalThis.OrbitPatterns;
  const studio = {
    name: "Orbit Studio",
    icons: "Phosphor",
    space: 8,
    controlHeight: 35,
    controlRadius: 7,
    panelRadius: 12,
    canvas: "#f1f6ff",
    surface: "#ffffff",
    ink: "#101e36",
    muted: "#526786",
    line: "#dce6fb",
    brand: "#2053dd",
    accent: "#2358f4",
  };
  const sizes = {
    space: "space",
    controlHeight: "control-h",
    controlRadius: "radius-sm",
    panelRadius: "radius",
  };
  // Keep the resolved system reusable as input. Never accept arbitrary CSS, URLs or shadows.
  const colors = Object.keys(themeKit.themes.blue.tokens)
    .filter((key) => /^#[0-9a-f]{6}$/i.test(themeKit.themes.blue.tokens[key]))
    .map((key) => key === "primary" ? "brand" : key);
  const kinds = {
    range: "精确调值",
    switch: "即时开关",
    login: "身份验证",
    chart: "数据比较",
    collection: "检索与选择",
    timeline: "时间定位",
    media: "试听与应用",
    form: "编辑与确认",
    command: "按钮与单次操作",
    tag: "状态标签与筛选项",
    loading: "加载与任务进度",
    batch: "多选与批量处理",
    import: "文件导入与校验",
  };
  // Apply one interaction rule across the product, with role-specific alignment.
  const alignment = {
    range: "为手柄端点保留命中区，数值列按最大位数留槽。",
    tag: "标签图标、文字与移除键按基线对齐，标签组按项换行，切换选中态不改变高度。",
    loading: "骨架与最终内容共用栅格及行高，状态图标预留固定宽度。更新数据时保留当前位置。",
    batch: "复选框、对象、状态、数值各自对齐。半选和全选占同一位置，出现批量操作时保持表头稳定。",
    import: "步骤标题、可点选的文件区和错误行共用起始线。长文件名可换行，保留扩展名和替换入口。",
    switch: "设置行首尾对齐，说明换行不挤压开关。切换时仅滑块移动。",
    login: "表单标签与输入框同轴。密码显隐按钮独立居中，预留图标与文本间距。",
    chart: "图表与标题对齐。为刻度、首末标记和浮层留空间，指示线不挤动绘图区。",
    collection: "导航与菜单共用起始线，末端操作留槽。表格按列对齐，卡片图片区和文字区分开量。",
    timeline: "固定轨道名与工具栏，时间按刻度定位。游标移动不挤动标签和片段。",
    media: "播放键在命中区居中。标题、时长、音量与操作按列对齐，切换曲目不挤动相邻操作。",
    form: "字段与提示沿用同一条起始线。为前后缀、清除按钮和箭头预留空间，焦点环不被裁切。",
    command: "按钮内图文作为一组居中，纯图标检查四边。加载时保留按钮宽度及相邻操作位置。",
  };
  const anatomy = {
    range: [
      "现有数值字段、滑块与步进按钮",
      "当前值、目标值、单位、区间、步长和生效范围",
      "方向键按步长调节，Home 与 End 直达端点，支持步进替代",
      "保留数值和单位，提供拖动以外的精确调节入口",
    ],
    tag: [
      "现有状态徽标和筛选按钮",
      "静态状态、可选筛选项、可移除标签分别定义，不把状态值当操作",
      "静态标签不进入焦点顺序。选择项用原生按钮，移除后聚焦邻项或新增入口",
      "组内换行，保留完整状态说明和移除命中区",
    ],
    loading: [
      "现有列表行、局部忙碌提示和任务进度条",
      "区分首次请求、局部刷新和长任务，保留对象、范围、当前阶段与恢复入口",
      "只让真实操作获得焦点。结果变化用简短状态播报，支持减少动态效果",
      "按真实内容重排占位，避免占位把已有内容挤出视口",
    ],
    batch: [
      "筛选栏、带复选框的记录表和批量工具栏",
      "可选范围、稳定标识、未选或半选或全选、选中计数、执行结果和失败项",
      "空格切换复选框，列菜单可按 Esc 返回。完成后定位失败项或原列表",
      "保留对象与选中状态，批量操作始终能看见作用范围",
    ],
    import: [
      "现有文件选择、步骤提示、映射表与行级错误",
      "格式和容量、选择文件、检查字段、预览有效与异常记录、确认与结果",
      "拖放必须有文件选择替代。校验后定位首个错误，返回保留已有映射",
      "逐步展示文件信息与字段映射，长字段名和错误说明可展开",
    ],
    switch: [
      "带说明的设置行与原生开关",
      "设置名称、影响范围、已提交值、保存反馈",
      "Tab 聚焦，空格切换。提交后生效或多选改用复选框",
      "说明换行，开关不缩小，整行可点",
    ],
    login: [
      "现有身份表单与主按钮",
      "工作区身份、认证方式、校验、提交、恢复入口",
      "保留自动填充与粘贴，回车提交，失败聚焦错误或重试入口",
      "单列，键盘弹出时提交和错误可达",
    ],
    chart: [
      "指标摘要与可查明细的图表",
      "范围、指标和单位、比较基准、标记、来源记录",
      "聚焦与悬停显示同一精确值，提供可读的明细替代",
      "精简刻度，点选查数，保留统计口径",
    ],
    collection: [
      "现有筛选栏、可选行和详情",
      "范围、搜索、稳定标识、识别字段、当前项与下一步",
      "回车进入，退出后恢复原筛选、滚动和焦点",
      "主次字段分行，低频字段进详情",
    ],
    timeline: [
      "可键盘调节的范围控件与选中项详情",
      "共享时间基准、轨道、区间、游标、属性面板",
      "方向键精调，提供逐段定位，缩放保持选中时间",
      "轨道名固定，仅时间区域横滚，属性可单独展开",
    ],
    media: [
      "媒体列表、单一播放器与确认动作",
      "资源名、可用性、播放进度、目标和应用结果",
      "播放与应用分开，进度条支持方向键，切换资源停止上一个",
      "播放器与选中项相邻，主动作不遮住列表",
    ],
    form: [
      "现有字段组与表单页脚",
      "对象、可编辑字段、约束、字段错误、保存结果",
      "Tab 按阅读顺序移动，失败保留输入，关闭时保护草稿",
      "按优先级单列，底部操作避开软键盘",
    ],
    command: [
      "项目中同风险级别的按钮和结果反馈",
      "动作、作用对象、影响范围、执行反馈",
      "Enter 或空格执行，避免重复提交，完成后焦点返回",
      "保留动词和对象，危险操作与常用动作分开",
    ],
  };
  const text = (x) => typeof x === "string" && x.trim().length > 0 && x.length <= 100;
  const record = (x) => !!x && typeof x === "object" && !Array.isArray(x);
  function validate(b) {
    if ("component" in b) {
      const c = b.component;
      if (
        !record(c) ||
        !text(c.name) ||
        !text(c.kind) ||
        !Object.hasOwn(kinds, c.kind) ||
        ("anchor" in c && !text(c.anchor)) ||
        Object.keys(c).some((k) => !["name", "kind", "anchor"].includes(k))
      )
        throw Error("组件需要名称、交互类型和可选的现有参照");
    }
    if ("system" in b) {
      const s = b.system;
      if (!record(s) || !text(s.name)) throw Error("请提供项目设计系统名称");
      for (const [k, v] of Object.entries(s)) {
        const ok = Object.hasOwn(sizes, k)
          ? Number.isFinite(v) &&
            v >= 0 &&
            v <= 256 &&
            (!["space", "controlHeight"].includes(k) || v > 0)
          : colors.includes(k)
            ? typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v)
            : ["name", "icons"].includes(k) && text(v);
        if (!ok) throw Error("设计系统参数无效 " + k);
      }
    }
  }
  function css(system) {
    validate({ system });
    const { tokens, mode } = themeKit.project(system);
    const variables = Object.entries(sizes)
      .filter(([k]) => Object.hasOwn(system, k))
      .map(([k, key]) => `  --${key}: ${system[k]}px;`);
    for (const [key, value] of Object.entries({ brand: tokens.primary, ...tokens })) {
      variables.push(`  --${key}: ${value};`);
    }
    return `:root {\n  color-scheme: ${mode};\n` + variables.join("\n") + "\n}";
  }

  // The same bindings apply when a project invents a control that isn't in the gallery.
  function colorPlan(kind, mode) {
    const parts = {
      range: ["滑轨 / 已调区 / 手柄", "line", "primary", "on-primary"],
      switch: ["开关底 / 滑块 / 焦点", "accent", "on-accent", "accent"],
      login: ["输入框 / 焦点 / 登录按钮 / 按钮文字", "surface", "accent", "primary", "on-primary"],
      chart: ["主线 / 对照 / 另一系列 / 标注", "accent", "chart-2", "chart-3", "chart-2-ink"],
      collection: ["选中行 / 标题 / 次要值", "tint", "accent", "muted"],
      timeline: ["时间刻度 / 选区 / 游标", "muted", "tint", "accent"],
      media: ["波形 / 已播放 / 播放键", "chart-neutral", "accent", "primary"],
      form: ["字段 / 边界 / 焦点 / 校验", "surface", "line", "accent", "danger-ink"],
      command: ["主按钮 / 文字 / 焦点", "primary", "on-primary", "accent"],
      tag: ["已选标签 / 文字 / 移除图标", "tint", "accent", "accent"],
      loading: ["骨架 / 高光 / 进度", "subtle", "surface", "accent"],
      batch: ["已选行 / 复选框 / 勾选标记", "tint", "accent", "on-accent"],
      import: ["放置区 / 进度 / 错误行提示", "soft", "accent", "danger-ink"],
    };
    const [label, ...keys] = parts[kind];
    const bindings = Object.fromEntries(label.split(" / ").map((part, i) => [part, "--" + keys[i]]));
    return {
      mode,
      bindings,
      verify: "同一数据切换同明度和相反明度的主题，核对实际文字、控件、伪元素和图形颜色。保留选择、输入和任务进度。",
    };
  }

  function loadingFor(kind, f) {
    if (["loading", "import", "batch"].includes(kind)) {
      if (f.completed && f.total && f.completed !== f.total)
        return {
          mode: "measured",
          guidance:
            "仅当「" +
            f.completed +
            "」与「" +
            f.total +
            "」属于同一任务的同一阶段、单位一致、总量为正且已完成量在有效范围内时显示进度比例。其余情况只显示当前阶段。",
        };
      return {
        mode: "indeterminate",
        guidance: "总量或完成量不明确时显示当前阶段和不定进度指示，不推算百分比。失败保留上下文。",
      };
    }
    if (["collection", "chart", "timeline"].includes(kind))
      return {
        mode: "skeleton",
        guidance: "首次等待且布局已知时使用等尺寸骨架。局部刷新保留原内容，标明更新中和失败重试。",
      };
    if (kind === "media")
      return {
        mode: "buffering",
        guidance: "只在正在缓冲的资源旁提示，保留播放位置。避免把缓冲进度当成播放进度。",
      };
    return {
      mode: "inline",
      guidance: "需要等待时在触发控件旁显示状态，保留按钮宽度和已有输入，只阻止重复操作。",
    };
  }
  // Choose feedback from the actual action and available evidence. Timing never controls state.
  function motionFor(plan, kind, loading, group, timelineMode, operation) {
    const { layout, permission, brief: b, pageLayout } = plan;
    const f = b.fields;
    const scene =
      layout === "space"
        ? "space"
        : layout === "allocation"
          ? "cash"
          : layout === "trend" && group
            ? "revenue"
            : null;
    function motion(signal, duration, feedback, reduced, verify) {
      return { scene, signal, durationMs: duration, feedback, reduced, verify };
    }
    if (kind === "loading")
      return loading.mode === "measured"
        ? motion(
            "progress",
            180,
            "进度条跟随同阶段已确认值，进度文字同步真实数量。",
            "取消补间，直接显示当前量和总量。",
            "中断或重试不会先跑满，百分比有明确分母。",
          )
        : motion(
            "pending",
            0,
            "只在等待区显示当前阶段，不模拟进度。",
            "静态等待图标与状态文字同在。",
            "快速完成不闪烁，失败后停止忙碌提示。",
          );
    if (kind === "chart") {
      if (operation?.enabled)
        return motion("group", 140, "选中时只强调当前分组与对应明细。", "直接显示选择结果。", "切换时数据范围和所选对象一致。");
      if (!f.metric)
        return motion(
          "static",
          0,
          "指标口径不明，保留原始记录。",
          "用文字标记来源与缺项。",
          "缺值不显示成零。",
        );
      if (f.time)
        return motion(
          "cursor",
          100,
          "趋势首次可见时可沿时间轴展开一次，概览主值可逐位滚入，单位固定。筛选、明细与实时更新直接呈现。游标跟随查看，点按或键盘锁定日期再联动明细。周期改变后重算刻度和选中日期。",
          "省略入场，立即定位标记并显示日期和精确值，取消曲线变形。",
          "悬停离开恢复原日期。首尾日期、缺测、空组与明细总和逐项核对。",
        );
      if (!group)
        return motion(
          "static",
          0,
          "只有当前指标，保留精确值、单位和来源。",
          "直接显示数值和口径。",
          "没有可比时间或有效分组时，不渲染趋势和分组动画。",
        );
      return motion(
        "group",
        160,
        "分组图首次可见时可从基线或起始角展开一次，概览主值可逐位滚入，刻度与单位固定。点选分组时突出对应图形和来源行，条形沿用统一零点。",
        "省略入场，静态勾选和标题重复组名。",
        "去掉时间字段仍能查组内记录，不显示虚构环比。",
      );
    }
    if (kind === "range" && permission !== "read") {
      if (layout === "allocation")
        return motion(
          "estimate",
          160,
          "拖动仅预演科目差额、余量和刻度，确认前保留原额。",
          "直接显示原额、试算额、差额与约束。",
          "触及上下限、切换科目、取消和撤销后验算总额。",
        );
      return motion(
        "adjust",
        120,
        "手柄与局部预览同步，回报值独立显示。" +
          (permission === "review" ? "先复核再下发。" : "按接口约定单次提交。"),
        "取消惯性与回弹，保留精确数字及步进键。",
        "中途取消拖动、连改和迟到响应不覆盖另一对象。",
      );
    }
    if (
      ["switch", "command", "form", "batch", "import", "login"].includes(kind) &&
      (permission !== "read" || kind === "login")
    ) {
      return motion(
        "commit",
        150,
        (permission === "review" ? "复核前只预览。" : "") +
          "原位显示等待，收到成功回执再更新标记，失败保留可重试输入。",
        "用状态文字代替旋转和滑动，播报完成或失败。",
        "连点不能重复执行，失败不留成功标记，重试后焦点可达。",
      );
    }
    if (timelineMode === "interval") {
      const resource = group && group === f.group;
      return motion(
        "interval",
        120,
        "选中安排时，同步突出对应区间和起止时间。" +
          (resource ? "仅提示同一资源的重叠。" : "") +
          (permission === "read" ? "" : "移动时只预览，确认后再改排期。"),
        "直接标明所选安排与起止时间，保留清单入口。",
        "检查首尾相接与跨日区间。" +
          (permission === "read" ? "只读时不能拖动改期。" : "取消或失败后恢复原排期与焦点。"),
      );
    }
    if (timelineMode === "track" || kind === "media")
      return motion(
        "scrub",
        0,
        "实际播放位置、时间尺与选中片段同源。拖动中区分预览与已确认位置。",
        "游标直接定位，保留时间码和步进键。",
        "中断拖动不误提交，跨版本后不沿用旧时间码。",
      );
    if (pageLayout.mode === "board" && permission !== "read")
      return motion(
        "move",
        180,
        "保留目标插入标记，确认流转后同时更新两列计数。",
        "提供阶段选择器和结果文字，无需拖拽。",
        "取消和失败恢复原顺序，不丢键盘焦点。",
      );
    if (kind === "tag" || pageLayout.mode === "table")
      return motion(
        "filter",
        140,
        "仅更新筛选标记和命中数量，保留列轴、选中范围与返回位置。",
        "选中项以文字、边框或勾选表达。",
        "清空结果和撤销筛选后，焦点仍在原控件。",
      );
    return motion(
      "selection",
      150,
      "保留来源选中标记，只淡入当前对象的关联内容，独立汇总不重播。",
      "立即更新对象名及内容，用持续选中态标识来源。",
      "连续切换时最后选中项与详情一致，收起后返回原位置。",
    );
  }
  // Choose depth from the task and evidence, independently of the palette.
  function treatmentFor(plan, kind, loading, signal) {
    const { layout, pageLayout, permission, brief: { fields } } = plan;
    if (kind === "loading")
      return loading.mode === "measured"
        ? "完成量与总量同源时使用分段轨道或进度环，失败项保留独立标记。"
        : "只在等待区提示当前阶段。刷新时保留旧内容及时间，不给整页加遮罩。";
    if (["switch","range","command"].includes(kind) && permission !== "read")
      return layout === "space" && kind !== "command"
        ? "设备卡仅在受控设备上表现亮度、弧尺或开关位置。实测值不随预览改变，离线时保留文字状态。"
        : "按下只反馈当前控件，等待时保持命中区。成功更新对应标记，失败回到确认值并提供重试。";
    if (kind === "batch" || pageLayout.mode === "table")
      return "密集记录保持平面列轴，以行底色和勾选计数辨认范围。仅给浮层阴影，禁止逐行浮起或整表淡出。";
    if (kind === "chart" && fields.metric && (signal === "cursor" || signal === "group"))
      return "比较指标共享数值基线。只突出当前系列，弱化参照线并保留精确值。能进入明细的卡片才显示方向箭头。";
    if (pageLayout.mode === "board" && permission !== "read")
      return "拖动对象短暂抬起并标明落位，释放即收回阴影。卡片按内容收尾，阶段列保持可比较。";
    return "用间距与标题分组。只有可操作对象显示操作提示，静态数值保持清晰，切换时仅更新对应详情。";
  }
  const cardNames = {
    solid: "纯色强调卡", gradient: "柔和渐变卡", glow: "局部光晕卡",
    texture: "纹理装饰卡", cutout: "异形结构卡", integrated: "内容融合卡",
  };
  const cardExample = (key) => "cards&item=card-" + key;

  // Evaluate the resolved destination, including fallbacks to tables and read-only access.
  function cardPlan({ brief: b, pageLayout: { mode }, permission, palette }, group) {
    const f = b.fields;
    const items = [];
    const compact = b.device === "mobile" || b.volume === "large";
    const trend = f.time && f.metric;
    const use = (key, reason) => items.push({
      key, name: cardNames[key], role: items.length ? "辅助" : "主卡", reason, example: cardExample(key),
    });
    const page = {
      routes: b.intent === "locate" && f.geo ? "route-map" : "routes",
      assignment: "dispatch", hub: "depots", shift: "overview",
      queue: f.alert ? "exceptions" : "orders", monitor: f.alert && !f.geo ? "exceptions" : "tracking", map: "tracking", comparison: "reports",
      ranking: "reports", time: "dispatch", dates: "dispatch", table: "orders",
    }[mode];
    // Business terms can suggest a demo only. They never grant fields or operations.
    const shippingTask = !/预约|自提网点|预约人|排班|日历|考勤|操作记录|权限/.test(b.entity);
    const reference = page && shippingTask && (patterns.layouts[mode] || /物流|货运|运单|配送|运输调度|在途|车队|\b(?:logistics|shipping|shipments?|freight)\b/i.test(b.role + " " + b.entity))
      ? { template: "dispatch", page } : null;
    const control = ["space", "allocation"].includes(mode) && ["range", "switch"].includes(b.component?.kind);
    if (b.component && !control && !["chart", "collection"].includes(b.component.kind)) {
      return { items, reference, guidance: "沿用当前控件的容器，不为单项操作添加展示卡。" };
    }
    if (mode === "routes" && f.load) {
      use("integrated", `用同一刻度并列两个方向的「${f.load}」，过滤后保留刻度。`);
    } else if (mode === "hub" && f.deadline && f.load) {
      use("integrated", `选中「${f.site}」后按「${f.deadline}」汇总「${f.load}」，点选时段定位记录。`);
    } else if (mode === "assignment") {
      use("cutout", `只突出当前「${f.resource}」的核对入口，先比较「${f.load}」与「${f.capacity}」。`);
    } else if (["monitor", "queue", "map", "shift"].includes(mode) && f.alert) {
      // A flag or a category is not an ordered severity scale.
      if (/等级|级别|优先|严重度|severity|priority|level/i.test(f.alert)) {
        use("solid", `按「${f.alert}」突出最高优先级，定位同一范围的来源记录。无异常时收回强调。`);
      } else {
        use("solid", `仅按「${f.alert}」标明待核查范围，不推断严重程度。无异常时收回强调。`);
      }
      if (trend && !compact)
        use("integrated", `在当前对象旁合并「${f.metric}」和「${f.time}」趋势，换对象时同步更新。`);
    } else if (mode === "queue" && f.stage && f.deadline) {
      use("cutout", `用「${f.stage}」限定队列，按「${f.deadline}」定位下一条，返回保留筛选。`);
    } else if (mode === "space") {
      use("glow", `只照亮选中的「${f.station}」，分开标注「${f.metric}」与「${f.setting}」。离线或无回报时撤光。`);
      if (trend && !compact)
        use("integrated", `在设备旁按「${f.time}」查看「${f.metric}」历史。实测曲线独立于目标值。`);
    } else if (mode === "allocation") {
      use("texture", `将「${f.budget}」与「${f.allocated}」归入同一账期摘要，纹理避开数值和调节区。`);
      if (!compact)
        use("integrated", `按「${f.group}」对齐分配额、构成条与「${f.committed}」，总额为零时只列金额。`);
    } else if (mode === "comparison" && trend) {
      if (group) {
        use("integrated", `合并「${f.metric}」趋势和「${group}」图例，选中分组后同步期间与明细。`);
      } else {
        use("gradient", `用柔和底色归拢按「${f.time}」观察的「${f.metric}」，没有可比期间时省略变化率。`);
      }
      if (f.order && !compact)
        use("cutout", `仅给来源订单一个次级入口，沿用筛选并按「${f.order}」定位，返回保留所选期间。`);
    } else if (mode === "ranking" && f.metric && group) {
      use("integrated", `按「${group}」并排显示「${f.metric}」的排名、数值和条形，共用刻度。`);
    } else if (mode === "gallery" && f.preview && b.volume !== "large") {
      use("cutout", `仅当前选中项使用一个详情入口，保留「${f.preview}」和对象名称，返回恢复位置。`);
    }
    const guidance = items.length ? [
      palette.source === "project" || b.projectMode === "existing"
        ? "沿用项目容器与变量，只迁移信息分组和反馈。" : "整屏保留一个视觉重点，其他区域保持平面。",
      b.scope === "self" ? "仅限本人数据。" : "",
      { read: "仅查看和定位。", review: "变更前先复核。", write: "写入以授权和回执为准。" }[permission],
    ].join("") : "保留原有布局与列轴，当前任务或字段无需强调卡。";
    return { items, guidance, reference };
  }

  // A match only changes the reference link. The brief still owns behavior and access.
  const examplesByAction = [
    [/^(?:switch)$/, /专注开关|专注模式/i, "tactile&item=tk-focus"],
    [/^(?:batch|form|collection)$/, /三态勾选|三态复选|部分选中/i, "tactile&item=tk-steps"],
    [/^(?:range|timeline|media)$/, /波形滑块|音频定位/i, "tactile&item=tk-wave"],
    [/^(?:command)$/, /长按按钮|按住确认|长按确认/i, "tactile&item=tk-hold"],
    [/^(?:switch)$/, /回执开关|异步开关|开关回滚/i, "tactile&item=tk-sync"],
    [/^(?:batch|form|collection)$/, /限选勾选|限选复选|限选渠道/i, "tactile&item=tk-cap"],
    [/^(?:range)$/, /档位滑块|离散滑块|刻度滑块/i, "tactile&item=tk-tier"],
    [/^(?:command)$/, /快捷操作组|快捷操作菜单/i, "tactile&item=tk-tools"],
    [/^(?:switch)$/, /联动开关|父子开关|总开关/i, "tactile&item=tk-linked"],
    [/^(?:form|batch)$/, /依赖勾选|依赖复选/i, "tactile&item=tk-deps"],
    [/^(?:range|media)$/, /对比滑块|分屏对比/i, "tactile&item=tk-split"],
    [/^(?:command)$/, /连点按钮|累计投票/i, "tactile&item=tk-vote"],
    [/^(?:loading|import)$/, /分片续传|断点续传/i, "loading&item=ld-resume"],
    [/^(?:loading|batch|import)$/, /失败项重试|部分失败重试/i, "loading&item=ld-batch"],
    [/^(?:loading|import)$/, /阶段进度|阶段等待/i, "loading&item=ld-stages"],
    [/^(?:loading)$/, /流式摘要|流式生成|流式输出/i, "loading&item=ld-stream"],
    [/^(?:loading|chart)$/, /趋势刷新|图表刷新/i, "loading&item=ld-trend"],
    [/^(?:loading|collection)$/, /按需加载|加载更多/i, "loading&item=ld-more"],
    [/^(?:collection|chart|command)$/, /回款入口卡|金额下钻|金额入口卡/i, "cards&item=dc-money"],
    [/^(?:chart)$/, /微趋势卡|迷你趋势卡/i, "cards&item=dc-volume"],
    [/^(?:chart|collection)$/, /重点指标卡|异常指标卡/i, "cards&item=dc-flag"],
    [/^(?:chart)$/, /容量刻度卡|占用率卡/i, "cards&item=dc-capacity"],
    [/^(?:chart)$/, /点阵时段卡|分时点阵/i, "cards&item=dc-wait"],
    [/^(?:collection|command)$/, /AI\s*摘要卡|值班摘要卡|交接摘要/i, "cards&item=dc-summary"],
    [/^(?:range|form)$/, /席位步进|数量步进|席位数量/i, "precision&item=pk-quantity"],
    [/^(?:range|collection)$/, /价格区间|双端滑块|价格范围/i, "precision&item=pk-price"],
    [/^(?:range|form|switch)$/, /比例锁|锁定比例|宽高比/i, "precision&item=pk-aspect"],
    [/^(?:range|form|chart)$/, /容量换算|存储用量/i, "precision&item=pk-storage"],
    [/^(?:form|range)$/, /金额输入|含税金额/i, "precision&item=pk-money"],
    [/^(?:login|form)$/, /验证码|OTP/i, "precision&item=pk-code"],
    [/^(?:form|command)$/, /快捷键录制|录制快捷键/i, "precision&item=pk-shortcut"],
    [/^(?:form|range)$/, /星级评分|服务评分|满意度评分/i, "precision&item=pk-rating"],
    [/^(?:collection|form|range)$/, /日期范围|日期区间|对账周期/i, "choice&item=ck-period"],
    [/^(?:form|collection)$/, /每周重复|重复日期|每周计划/i, "choice&item=ck-repeat"],
    [/^(?:range|form)$/, /免打扰|静默时段/i, "choice&item=ck-quiet"],
    [/^(?:collection|tag|batch)$/, /搜索多选|标签多选/i, "choice&item=ck-tags"],
    [/^(?:batch|collection)$/, /组织树|部门树|组织多选/i, "choice&item=ck-team"],
    [/^(?:form|collection)$/, /地址级联|地区级联|省市区/i, "choice&item=ck-area"],
    [/^(?:collection|form|timeline)$/, /预约时段|时段预约/i, "choice&item=ck-book"],
    [/^(?:collection|form)$/, /套餐单选|套餐选择/i, "choice&item=ck-price"],
    [/^(?:collection|command|batch)$/, /拖动排序|拖拽排序|队列排序/i, "flow&item=fk-reorder"],
    [/^(?:switch)$/, /二次确认开关|公开分享|公开权限/i, "flow&item=fk-guard"],
    [/^(?:collection|batch|form)$/, /成员选择|选择成员|选择复核人/i, "flow&item=fk-team"],
    [/^(?:switch|command|chart)$/, /金额隐私|金额遮罩|隐藏金额/i, "flow&item=fk-privacy"],
    [/^(?:command|chart)$/, /撤销与重做|撤销重做|版本回退/i, "flow&item=fk-version"],
    [/^(?:form|command)$/, /重命名|行内改名/i, "flow&item=fk-rename"],
    [/^(?:collection|command|batch)$/, /分组通知|通知分组|通知已读/i, "flow&item=fk-inbox"],
    [/^(?:command|batch)$/, /可撤销归档|文件归档/i, "flow&item=fk-archive"],
  ];
  function derive(plan, group) {
    const { brief: b, admin, layout, template, palette } = plan;
    const f = b.fields;
    const refresh = b.projectMode === "new" || b.projectMode === "redesign";
    const source = b.system || (template === "studio" && !refresh ? studio : null);
    const { tokens, mode } = palette.source === "project"
      ? themeKit.project(b.system)
      : themeKit.themes[palette.key];
    const system = {
      name: refresh ? palette.name : "项目默认值",
      icons: refresh ? "Phosphor" : "沿用项目图标",
      space: 8,
      controlHeight: 36,
      controlRadius: 8,
      panelRadius: 12,
      ...source,
      ...Object.fromEntries(colors.map((k) => [k, k === "brand" ? tokens.primary : tokens[k]])),
    };
    const kind =
      b.component?.kind ||
      (["allocation", "space"].includes(layout) &&
        (plan.permission === "read" ? "collection" : "range")) ||
      (template === "studio"
        ? { music: "media", timeline: "timeline", projects: "collection" }[admin.entry]
        : ["trend", "ranking", "commerce"].includes(layout)
          ? "chart"
          : layout === "timeline"
            ? "timeline"
            : layout === "form"
              ? "form"
              : "collection");
    // A resource schedule and a media editor share a time axis but not their controls.
    const timelineMode =
      kind !== "timeline"
        ? null
        : f.start && f.end && plan.pageLayout.mode !== "track"
          ? "interval"
          : f.frame && f.duration && f.track && f.fps
            ? "track"
            : "list";
    const [anchor, structure, keyboard, compact] =
      timelineMode === "interval"
        ? [
            "日期导航、区间条和安排详情",
            "日期范围、对象、时区、起止时间和选中安排",
            "方向键切换安排，回车查看详情，退出后聚焦原区间",
            "先列当天安排，选中后显示起止时间，提供清单替代",
          ]
        : anatomy[timelineMode === "list" ? "collection" : kind];
    const operation = b.component && patterns.named(plan, kind, b.component.name);
    const gates = [];
    if (operation && !operation.enabled) gates.push("当前任务或字段不适用该组件。" + operation.fallback);
    if (plan.permission === "read" && !["login", "chart"].includes(kind))
      gates.push("当前只读，保留已知值和查看入口，禁用写入并说明原因。");
    if (kind === "range")
      gates.push(
        "确认单位、合法区间、步长和授权。无依据时仅显示原值。焦点和滑块移动不能直接触发高影响操作。",
      );
    if (kind === "tag")
      gates.push("状态用文字和图形表达，计数说明范围。没有删除权限时隐藏移除键。");
    if (kind === "batch")
      gates.push(
        "明确本页与全量边界。变更范围后核对选择，写入前复核权限和对象。部分失败单独报告，避免重复执行成功项。",
      );
    if (kind === "import")
      gates.push("依据真实格式、大小及重复处理规则校验文件。预览与写入分开，未获授权不提交。");
    if (kind === "loading")
      gates.push(
        "骨架仅用于尚无内容且结构明确的首次加载。刷新保留旧值，进度终态区分成功、失败与取消。暂停或取消须有接口支持。",
      );
    if (kind === "switch")
      gates.push("读取真实布尔值，未知值不可当作关闭。保存中拦截重复切换，失败还原并可重试。");
    if (kind === "login")
      gates.push("沿用已有认证与会话接口。禁止把凭据写入日志、链接或简报，成功后恢复授权目的页。");
    if (kind === "chart" && !operation) {
      if (!f.metric) gates.push("缺指标口径，退回来源明细。");
      if (!f.time) gates.push("缺可比时间，省略趋势与环比。");
      if (f.metric && f.time)
        gates.push("主系列共用单位和时间范围，缺测断开。构成图需确认分母与互斥关系。");
    }
    if (kind === "media")
      gates.push(
        f.rights
          ? "授权、资源可用、目标可写且未锁定时才允许应用。"
          : "缺授权依据，只提供已许可的浏览或试听。",
      );
    if (timelineMode)
      gates.push(
        timelineMode === "track"
          ? "起始帧加帧数得到排他终点，使用项目帧率。锁定轨道禁止写入。"
          : timelineMode === "interval"
            ? "通过起止时间展示区间，统一时区并标明跨日边界。"
            : "缺少区间依据，退回按时刻或顺序排列的记录。",
      );
    const states = ["默认", "悬停", "键盘焦点", "按下", "禁用", "加载", "异常与恢复"];
    if (["chart", "collection", "media", "timeline"].includes(kind))
      states.push("空数据", "选中与返回");
    if (kind === "loading") states.push("首次等待", "刷新", "完成", "减少动态效果");
    if (kind === "tag") states.push("只读状态", "可选与已选");
    if (kind === "batch") states.push("半选", "全选", "范围变化", "空结果");
    if (kind === "import") states.push("已选文件", "字段不匹配", "部分有效", "重新选择");
    if (plan.permission !== "read" && !["chart", "collection", "loading"].includes(kind))
      states.push("提交中", "成功", "失败保留原值");
    const loading = loadingFor(kind, f);
    const motion = motionFor(plan, kind, loading, group, timelineMode, operation);
    if (kind === "range" && plan.permission !== "read") states.push("局部试算", "边界", "取消调节");
    const name = b.component?.name || (template === "studio" ? plan.title : plan.title + "主区");
    const namedCard = b.component && Object.keys(cardNames).find((key) => cardNames[key] === name);
    return {
      system,
      color: colorPlan(kind, mode),
      cards: cardPlan(plan, group),
      motion,
      component: {
        name,
        kind,
        loading,
        treatment: treatmentFor(plan, kind, loading, motion.signal),
        example: operation ? operation.example :
          (namedCard && cardExample(namedCard)) ||
          (b.component && examplesByAction.find(([type, label]) => type.test(kind) && label.test(name))?.[2]) ||
          {
            range: motion.scene ? null : "motion&case=space",
            command: "actions",
            tag: "actions",
            loading: "loading",
            batch: "batch",
            import: "imports",
            switch: "access",
            login: "access",
            chart: "charts",
          }[kind] || null,
        anchor: b.component?.anchor || (refresh ? anchor.replace(/^现有/, "") : anchor),
        structure,
        spacing:
          "常态按控件自身的高亮边界留足四边空间，父层留白不能抵扣。悬停、键盘聚焦、按下与选中时保持内容和命中区稳定。" +
          (timelineMode === "interval"
            ? "固定行标题，按起止刻度对齐区间。选中不改变行高。"
            : timelineMode === "list"
              ? "时间与事项各占一列，缺时间时保留列位，焦点与选中态不改变行距。"
              : alignment[kind]),
        keyboard: kind === "command" && (plan.permission === "read" || operation?.enabled === false)
          ? "仅查看状态和限制原因，禁用执行快捷键。" : keyboard,
        compact,
        states,
        gates,
      },
      baseline: `${system.name} · 间距基数 ${system.space}px · 控件高 ${system.controlHeight}px · 控件圆角 ${system.controlRadius}px · 面板圆角 ${system.panelRadius}px · ${system.icons}`,
    };
  }
  const api = { derive, validate, css, kinds, studio };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else globalThis.OrbitComponents = api;
})();

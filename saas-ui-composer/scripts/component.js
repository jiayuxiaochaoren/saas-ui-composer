// Rules for composing unfamiliar controls from the host's existing primitives.
// Neither the component name nor a palette can grant behavior.
(function () {
  "use strict";
  const themeKit =
    typeof module !== "undefined" && module.exports
      ? require("./themes.js")
      : globalThis.OrbitThemes;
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
  const colors = ["canvas", "surface", "ink", "muted", "line", "brand", "accent"];
  const kinds = {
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
    const variables = Object.entries({ ...sizes, ...Object.fromEntries(colors.map((k) => [k, k])) })
      .filter(([k]) => Object.hasOwn(system, k))
      .map(([k, key]) => `  --${key}: ${system[k]}${Object.hasOwn(sizes, k) ? "px" : ""};`);
    return ":root {\n" + variables.join("\n") + "\n}";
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
  function derive(plan) {
    const { brief: b, admin, layout, template, palette } = plan;
    const f = b.fields,
      theme = themeKit.themes[palette.key].tokens;
    const project = template === "studio" ? studio : null;
    const source = b.system || project;
    // When a host is supplied, fill gaps from one stable base, never per-page intent.
    const base = source ? themeKit.themes.blue.tokens : theme;
    const system = {
      name: "项目默认值",
      icons: "沿用项目图标",
      space: 8,
      controlHeight: 36,
      controlRadius: 8,
      panelRadius: 12,
      ...Object.fromEntries(colors.map((k) => [k, k === "brand" ? base.primary : base[k]])),
      ...source,
    };
    if (source?.brand && !source.accent) system.accent = source.brand;
    if (b.theme) for (const k of colors) system[k] = k === "brand" ? theme.primary : theme[k];
    const kind =
      b.component?.kind ||
      (template === "studio"
        ? { music: "media", timeline: "timeline", projects: "collection" }[admin.entry]
        : ["trend", "ranking", "commerce"].includes(layout)
          ? "chart"
          : layout === "timeline"
            ? "timeline"
            : layout === "form"
              ? "form"
              : "collection");
    const [anchor, structure, keyboard, compact] = anatomy[kind];
    const gates = [];
    if (plan.permission === "read" && !["login", "chart"].includes(kind))
      gates.push("当前只读，保留已知值和查看入口，禁用写入并说明原因。");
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
    if (kind === "chart") {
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
    if (kind === "timeline")
      gates.push(
        f.frame && f.duration && f.track && f.fps
          ? "起始帧加帧数得到排他终点，使用项目帧率。锁定轨道禁止写入。"
          : f.start && f.end
            ? "通过起止时间展示区间，区分时区和资源占用。"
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
    const name = b.component?.name || (template === "studio" ? plan.title : plan.title + "主区");
    return {
      system,
      component: {
        name,
        kind,
        loading: loadingFor(kind, f),
        example:
          {
            command: "actions",
            tag: "actions",
            loading: "loading",
            batch: "batch",
            import: "imports",
            switch: "access",
            login: "access",
            chart: "charts",
          }[kind] || null,
        anchor: b.component?.anchor || anchor,
        structure,
        spacing:
          "常态按控件自身的高亮边界留足四边空间，父层留白不能抵扣。悬停、键盘聚焦、按下与选中时保持内容和命中区稳定。" +
          alignment[kind],
        keyboard,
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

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
    name: "AICS",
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
  function colorRoles(tokens) {
    return Object.fromEntries(colors.map(k => [k, k === "brand" ? tokens.primary : tokens[k]]));
  }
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
  // Presentation changes never add a field, a permission or a workflow. The lab and
  // the brief compiler use the same profiles. Percentages are starting points only.
  const craftProfiles = {
    minimal: {
      components: "同组按钮共用细边，选中用短底线或勾选，图标和标签沿同一基线。",
      cards: "同一范围的读数共用一块平面，细线分组，单位与金额列各自对齐。",
      charts: "弱化网格，保留基线和必要刻度。小标记配直接标签，精确值留在同一列。",
      interaction: "悬停只改变当前行底色，键盘焦点另加轮廓。切换选项时固定列宽。",
      verify: "切换到最长读数，再用键盘返回，检查列轴、焦点和选中标记。",
    },
    soft: {
      components: "分段选择器共用内嵌底槽，活动按钮用短投影抬起，边缘给焦点环留空。",
      cards: "只给独立内容区柔影，标题和主值靠拢，辅助行用留白分组。",
      charts: "圆点贴合真实读数，放宽标签间距。色面仅用于零点可见的单一非负系列。",
      interaction: "按下时收短投影，松开恢复。移动到邻项时保留原选择和内容位置。",
      verify: "关闭投影和动效，确认仍能从轮廓和文字分清底槽、当前项与禁用项。",
    },
    industrial: {
      components: "短直边控件紧凑成组，数字等宽，单位预留固定位置，状态带文字。",
      cards: "用直角分区和细分隔线对齐标题、数值与状态，同量纲共用读数基线。",
      charts: "刻度与原值对齐，准线止于绘图区。缺测留断点，异常用形状和文字定位。",
      interaction: "聚焦后原位显示精确值。连续更新沿用选中对象，跳过重复入场。",
      verify: "交替显示零值、长值和缺测，检查单位不跳位、缺测与零值可区分。",
    },
    immersive: {
      components: "常态弱化边线，当前项用局部亮边和文字标明。焦点另加清晰轮廓。",
      cards: "靠相邻表面的明度差分层，主值最醒目，说明与状态保留可读对比。",
      charts: "突出当前系列和定位点，弱化次网格。比较系列保留线型或纹理及名称。",
      interaction: "悬停或聚焦仅强调目标，提示避让读数。离开后恢复原选中状态。",
      verify: "用灰度查看选中项，再悬停旁边的对象，核对两者的轮廓和可读数值。",
    },
    workstation: {
      components: "工具条紧贴作用区，同一操作组共享边框，保留工具名和按下状态。",
      cards: "让面板标题与工具条共用分隔线。相邻工作区按需调宽，滚动时保留标题。",
      charts: "让游标、刻度和对应明细共用定位键，精确读数放在固定区域。",
      interaction: "键盘可达工具和分隔条。调宽面板保持当前对象，退出工具时焦点回到原处。",
      verify: "缩窄工作区并切换工具，核对选区、滚动位置及键盘返回路径。",
    },
    spatial: {
      components: "触控面留出指间距，活动件与底槽分层，名称和当前读数靠近对应对象。",
      cards: "关联对象共用一块操作面，当前对象与反馈相邻。无坐标时按归属分组。",
      charts: "有明确量程时用分段刻度辅助定位，精确值常显。缺量程保留原图与读数。",
      interaction: "点按只反馈当前对象，手指移开后仍能读数。有调节时区分预览与实际回报。",
      verify: "触屏连续选择相邻对象，确认读数跟随目标，手指和浮层不遮挡结果。",
    },
  };
  function style(key, name, description, space, controlHeight, controlRadius, panelRadius, shadow, border) {
    return Object.freeze({ key, name, description, space, controlHeight, controlRadius, panelRadius, shadow, border,
      craft: Object.freeze(craftProfiles[key]) });
  }
  const styles = Object.freeze({
    minimal: style("minimal", "极简专业", "细线分组，小圆角，数值按列对齐。仅浮层和控件局部使用阴影。", 8, 34, 6, 10, "none", 1),
    soft: style("soft", "柔和悬浮", "宽松留白和柔和投影分层，渐变限于重点区域。", 10, 40, 11, 20, "var(--surface-shadow, 0 2px 4px #17223806, 0 10px 26px #17223810)", .55),
    industrial: style("industrial", "精密工业", "紧凑分区，等宽数字配刻度，状态常显并带文字。", 6, 32, 4, 6, "none", 1),
    immersive: style("immersive", "沉浸暗色", "用表面明度和弱边线区分层次，保留当前操作的局部高亮。", 8, 36, 9, 16, "var(--surface-shadow, 0 6px 20px #00000024)", .65),
    workstation: style("workstation", "编辑工作站", "工具栏紧贴工作区，面板可调宽并独立滚动，保留定位刻度。", 6, 32, 5, 8, "var(--control-shadow, 0 1px 2px #0000000c)", 1),
    spatial: style("spatial", "空间控制", "实物与位置对应，读数和目标并置，调节时只反馈当前对象。", 12, 44, 12, 24, "var(--surface-shadow, 0 4px 16px #00000012, 0 12px 36px #0000000a)", .6),
  });
  // Resolve these notes after card selection and chart field validation. They are
  // scoped to the current task, so a local edit cannot prescribe a new workspace.
  function styleCraft({ brief, design, permission }) {
    const { style, chart, cards } = design;
    const craft = { ...styles[style.key].craft };
    if (brief.component) {
      craft.cards = "沿用当前容器，仅处理控件内部的形态和状态。";
      craft.verify = "检查控件的焦点、禁用和反馈，确保相邻内容与命中区不移动。";
    } else if (!cards.items.length) {
      craft.cards = "保留现有内容分组，用留白和对齐体现层级，省去额外展示卡。";
    }
    if (style.key === "workstation" && (brief.component || brief.device === "mobile" || style.inherited || !cards.items.length)) {
      craft.components = "工具与作用对象相邻，对齐图标和文字，保留常用入口。";
      if (!brief.component) craft.cards = "沿用已有分区，工具按组换行，保留当前对象。";
      craft.interaction = "保持原操作顺序和焦点，关闭工具后返回原对象。";
    }
    if (chart.kind === "none") craft.charts = chart.fallback;
    else if (chart.treatment === "sampled") craft.charts = "按实测间隔直线连接，不填色，缺测处断开。精确值可回查。";
    else if (style.key === "soft" && chart.treatment === "grouped")
      craft.charts = "圆润的标记与原值对齐，用线型或纹理区分分组，省去面积填充。";
    if (permission === "read") craft.interaction = style.key === "spatial"
      ? "只读时点按切换查看对象，读数避开手指，保留定位和返回路径。"
      : craft.interaction + "只读操作保留查看和定位。";
    if (permission === "review") craft.interaction += "单独复核对象与范围，明确确认后才提交。";
    if (style.inherited) craft.verify += "与项目中同类控件对照，核对原有尺寸、图标与布局约束。";
    return craft;
  }
  function emphasis(key, name, description, area, saturation) {
    return Object.freeze({ key, name, description, area, saturation });
  }
  const emphases = Object.freeze({
    micro: emphasis("micro", "微强调", "颜色集中在主操作、当前项和关键值，正文与大面积背景保持中性。", 5, 100),
    dual: emphasis("dual", "双强调", "主色标当前数据，辅色标对照。全页保持相同含义，并配直接标签或不同线型。", 12, 100),
    feature: emphasis("feature", "大面积撞色", "只给一张主卡完整色面，卡内文字和图形用配对前景色，其余区域保持平静。", 24, 100),
    glow: emphasis("glow", "局部光影", "环境色跟随当前对象，预览与实际回报分开，离线撤光并保留状态文字。", 14, 95),
    series: emphasis("series", "多系列撞色", "系列色配合线型、标记或纹理，固定图例顺序，标注名称与数值。", 18, 100),
    muted: emphasis("muted", "低饱和撞色", "弱化装饰色，浅淡分区配清晰文字，状态用图标和标签复述。", 8, 60),
  });
  const frequencies = { high: "高频", normal: "常规", low: "低频" };
  const environments = { office: "日常办公", night: "低光值守", control: "监控调度", editing: "专业编辑", living: "空间控制" };
  // These are opt-in presentation variables, scoped to content. Buttons, input
  // hit areas, project colours and business layout keep their host values.
  const monoFigures = "SF Mono,Menlo,Consolas,monospace";
  function expression(name, type, surface, title, weight, tracking, divider, stroke, radius, row, figure, mutedFigure, font = "Helvetica Neue,Arial,sans-serif") {
    const tokens = Object.freeze({
      "expr-numeric": font,
      "expr-title": title + "px", "expr-weight": String(weight), "expr-tracking": tracking + "em",
      "expr-divider": String(divider), "expr-stroke": stroke + "px", "expr-radius": radius + "px",
      "expr-row": row + "px", "expr-figure": figure + "px", "expr-muted-figure": mutedFigure + "px",
    });
    return Object.freeze({ name, type, surface, tokens });
  }
  const expressions = Object.freeze({
    swiss: expression("瑞士现代", "标题与大数字沿同一基线，单位降一级。", "平面网格用粗细横线分层，轴标签贴近数据。",
      18, 650, -.045, .9, 2, 2, 8, 46, 29),
    bauhaus: expression("包豪斯", "短标题与数字形成明确的大小对比。", "用几何标记区分可比较的类别，保留文字图例和统一尺度。",
      17, 700, -.035, .7, 3, 6, 10, 46, 30),
    japanese: expression("日式极简", "正文轻重两级，短注紧跟对象。", "同组共底，组间留白，边界只用在可操作部位。",
      16, 500, -.01, .36, 1.5, 8, 12, 36, 24),
    nordic: expression("北欧现代", "短标题、舒展行距，说明和主值分行。", "分区用柔和表面，独立控件轻微抬高，行内保持平面。",
      18, 550, -.025, .45, 2, 18, 11, 40, 26),
    editorial: expression("当代编辑", "大标题与短摘要构成导读，正文限制行长。", "用不等宽分栏和细线区分主文、注释与来源。",
      20, 600, -.04, .62, 1.5, 4, 12, 48, 28),
    instrument: expression("精密仪表", "等宽读数，单位和小数位固定。", "面板共享刻度，读数贴近对象，通过形状和文字区分状态。",
      15, 600, 0, .8, 1, 4, 6, 34, 27, monoFigures),
    ledger: expression("金融账簿", "金额按小数位对齐，负号、单位与币种留槽。", "流水平铺，合计行加重分隔，差额附上下文。",
      15, 550, -.01, .8, 1, 5, 7, 36, 28),
    refined: expression("现代精致", "主值收紧字距，辅助值降一级，标签与单位对齐。", "同组内容共用表面，轻边界只分隔独立问题。",
      17, 600, -.04, .65, 2, 14, 9, 44, 29),
    airy: expression("轻盈通透", "主值略轻，正文留足行距。", "通过柔和明度和间隔分区，浮层与文字保持可读的实底。",
      17, 500, -.035, .34, 2, 20, 10, 43, 30),
    finance: expression("高级金融", "总额优先，币种与小数点有稳定位置。", "重点表面收于主值，明细以细分隔和固定列轴便于复核。",
      16, 550, -.025, .72, 1, 12, 9, 42, 31, "Georgia,Times New Roman,serif"),
    data: expression("现代数据", "等宽数字紧邻基准和单位，比较值保持可读。", "刻度和细线共用对齐轴，突出选中点并常显关键读数。",
      16, 600, -.03, .55, 1, 9, 8, 39, 32, monoFigures),
    productivity: expression("专业生产力", "短标题和状态同排，等宽数字便于连续核对。", "工具条沿操作轴对齐，常用列表用细分隔和清晰的选中标记。",
      15, 600, -.02, .58, 1.5, 8, 7, 36, 27, monoFigures),
    brand: expression("精品品牌", "沿用已确认的品牌字形，主值与短标题拉开字阶。", "让一个主区承载品牌细节，辅助区收敛到正文与分隔，保持业务控件清楚。",
      19, 550, -.045, .42, 2.5, 16, 11, 48, 28, "Georgia,Times New Roman,serif"),
  });
  function expressionTokens(key) {
    if (typeof key !== "string" || !Object.hasOwn(expressions, key))
      throw Error("expression 可选 " + Object.keys(expressions).join(", "));
    return expressions[key].tokens;
  }

  // The stroke and dot describe the visible mark, never its pointer hit area.
  // Bar width is relative to a category slot. Dash is reserved for a comparison.
  function chartMarks(stroke, dot, bar, radius, grid, area, dash, curve = "linear") {
    return Object.freeze({
      "chart-stroke": stroke + "px", "chart-dot": dot + "px", "chart-bar": bar + "%",
      "chart-radius": radius + "px", "chart-grid-opacity": String(grid),
      "chart-area-opacity": String(area), "chart-dash": dash, "chart-curve": curve,
    });
  }
  const chartProfiles = {
    swiss:        chartMarks(2,   3,   64, 0, .30, 0,   "6 3"),
    bauhaus:      chartMarks(3,   4,   72, 0, .22, .10, "8 4"),
    japanese:     chartMarks(1.5, 2.5, 50, 1, .16, 0,   "3 3"),
    nordic:       chartMarks(2,   3,   56, 5, .18, .10, "5 4", "monotone"),
    editorial:    chartMarks(1.5, 3,   62, 0, .24, .08, "6 4"),
    instrument:   chartMarks(1.5, 2,   76, 0, .34, 0,   "3 2"),
    ledger:       chartMarks(1.5, 2.5, 68, 0, .25, 0,   "4 3"),
    refined:      chartMarks(2,   3,   58, 3, .20, .08, "5 3", "monotone"),
    airy:         chartMarks(2,   3.5, 52, 6, .14, .12, "6 4", "monotone"),
    finance:      chartMarks(1.5, 3,   64, 0, .24, .05, "6 3"),
    data:         chartMarks(1.5, 2.5, 70, 1, .30, 0,   "4 2"),
    productivity: chartMarks(1.5, 2.5, 66, 2, .22, 0,   "4 3"),
    brand:        chartMarks(2.5, 4,   54, 4, .16, .09, "7 4", "monotone"),
  };
  // Only use these defaults for an unlocked visual study. Explicit graphic
  // languages and existing projects retain the established marks above.
  const styleMarks = {
    minimal:     chartMarks(1.6, 2.5, 62, 1, .18, 0,   "5 4"),
    soft:        chartMarks(2.4, 3.5, 60, 6, .14, .12, "6 5", "monotone"),
    industrial:  chartMarks(1.5, 2.5, 78, 0, .32, 0,   "3 2"),
    immersive:   chartMarks(2.6, 4,   58, 3, .12, .09, "8 4"),
    workstation: chartMarks(1.8, 3,   70, 1, .24, 0,   "4 3"),
    spatial:     chartMarks(3,   4.5, 64, 5, .16, .06, "6 4"),
  };
  function chartTokens(key, treatment, styleKey) {
    expressionTokens(key);
    if (styleKey !== undefined && (typeof styleKey !== "string" || !Object.hasOwn(styleMarks, styleKey)))
      throw Error("style 可选 " + Object.keys(styleMarks).join(", "));
    const marks = styleKey === undefined ? chartProfiles[key] : styleMarks[styleKey];
    if (treatment === "sampled")
      return Object.freeze({ ...marks, "chart-curve": "linear", "chart-area-opacity": "0" });
    if (treatment === "grouped")
      return Object.freeze({ ...marks, "chart-area-opacity": "0" });
    return marks;
  }

  const visualOptions = { style: styles, emphasis: emphases, frequency: frequencies, environment: environments };
  function exampleFor(component) {
    return component && examplesByAction.find(([type, label]) => type.test(component.kind) && label.test(component.name));
  }
  function localOnly(component, mode) {
    if (exampleFor(component)?.[3]) return true;
    return !!component && !["collection", "chart", "timeline"].includes(component.kind)
      && !(["space", "allocation"].includes(mode) && ["range", "switch"].includes(component.kind));
  }
  function validateVisual(input) {
    for (const [key, options] of Object.entries(visualOptions)) {
      if (key in input && (typeof input[key] !== "string" || !Object.hasOwn(options, input[key])))
        throw Error(key + " 可选 " + Object.keys(options).join(", "));
    }
  }

  // Resolve layout first. A missing time axis that became a table cannot inherit
  // multi-track decoration just because the brief mentioned editing.
  function visualPlan(options = {}) {
    validateVisual(options);
    const { template, intent, kind, device, volume, fields, group } = options;
    const mode = options.mode || ({ analyze: "comparison", monitor: "monitor", lookup: "table" }[intent]) ||
      ({ home: "space", production: "monitor", medical: "facility", commerce: "comparison", dispatch: "shift" }[template]);
    const sensitive = ["medical", "hiring"].includes(template) || /医院|病区|床位|门诊|住院|医疗|招聘|候选人|协作/.test(options.entity || "");
    const comparison = ["comparison", "ranking", "routes", "hub"].includes(mode);
    const operational = ["monitor", "assignment", "shift", "routes", "hub", "facility"].includes(mode);
    const urgent = ["monitor", "queue", "map", "shift"].includes(mode) && !!fields?.alert;
    const environment = options.environment || (mode === "space" ? "living"
      : ["track", "music"].includes(mode) ? "editing" : operational ? "control" : "office");
    const frequency = options.frequency || (["track", "queue", "assignment", "facility", "matrix"].includes(mode) ||
      ["batch", "range"].includes(kind) ? "high" : "normal");
    const styleKey = options.style || ({ night: "immersive", editing: "workstation", living: "spatial", control: "industrial" }[environment]) ||
      (frequency !== "high" && volume !== "large" && (comparison || sensitive || mode === "allocation") ? "soft" : "minimal");
    const density = device === "mobile" ? "触控优先"
      : frequency === "high" ? "紧凑"
      : ["form", "conversation"].includes(mode) ? "阅读优先"
      : volume === "large" ? "紧凑"
      : frequency === "low" ? "舒展"
      : ["table", "queue"].includes(mode) || ["industrial", "workstation"].includes(styleKey) ? "紧凑" : "适中";

    // A standalone preview can sample every combination. A real brief must have
    // evidence for a comparison, a large surface or a controllable device.
    const local = localOnly(options.component, mode) || (kind === "chart" && fields && !fields.metric);
    const canCompare = !local && comparison && (!fields || group || mode === "routes" || mode === "hub");
    const canFeature = !local && (urgent || mode === "allocation" || (comparison && (!fields || fields.metric)));
    const automatic = local ? "micro" : mode === "track" ? "series" : mode === "space" ? "glow"
      : mode === "allocation" || urgent ? "feature"
      : canCompare ? "dual" : sensitive ? "muted" : "micro";
    const eligible = {
      dual: canCompare, feature: canFeature, glow: !local && mode === "space",
      series: !local && (mode === "track" || canCompare || (mode === "time" && group)),
      micro: true, muted: true,
    };
    const fallback = fields && options.emphasis && !eligible[options.emphasis];
    const key = !fallback && options.emphasis || automatic;
    const reason = fallback ? "缺少适合「" + emphases[options.emphasis].name + "」的可用数据或承载区域，按实际布局回退。"
      : options.emphasis ? "按指定方式分配强调范围。"
      : { micro: "以定位单项或核对数值为主。", dual: "同屏需要辨认两组数据。", feature: "当前有一个优先核对的对象或总额。",
        glow: "当前设备的目标与实测可分别读取。", series: "多个轨道共享同一时间基准。", muted: "多人协作或连续处理需要保留清晰的状态层级。" }[key];
    const profile = styles[styleKey];
    return {
      style: {
        ...profile,
        controlHeight: device === "mobile" ? Math.max(44, profile.controlHeight) : profile.controlHeight,
        reason: options.style ? "使用指定风格。" : environments[environment] + "，" + density + "。",
      },
      emphasis: { ...emphases[key], reason },
      interaction: {
        frequency, environment, density, durationMs: { high: 80, normal: 180, low: 220 }[frequency],
        guidance: environments[environment] + " · " + frequencies[frequency] + "操作 · " + density + "。" +
          { high: "原位更新，跳过重复入场。", normal: "只反馈发生变化的局部。", low: "保留上下文，必要时用短过渡提示前后关系。" }[frequency],
      },
      acceptance: {
        grayscale: true, reducedMotion: true, hover: false,
        checks: ["页面各区怎样关联？", "当前对象与范围是什么？", "哪里异常或受限？", "下一步可以做什么？"],
        states: ["常态", "悬停", "聚焦", "选中", "禁用", "异常"],
        verify: "关闭颜色和动效，指针移出工作区，首屏逐项记录依据。恢复主题后再检查六态、文字对比度及图形辨识度。",
        occlusion: "实测悬停、按下、点击选中、移出和键盘往返，确认目标可见且相邻操作仍能命中。" +
          (kind === "chart" || comparison
            ? "只读提示避开当前数据点，不拦截指针。窄栏放不下时改用独立读数区。"
            : kind === "timeline" || kind === "media" || ["space", "monitor", "facility", "track", "map", "shift"].includes(mode)
              ? "叠在图形上的透明热区保留底图，高亮只作用于对象或标记。复查通用按钮样式与伪元素。"
              : "浮层避开触发控件，吸顶栏不盖焦点。关闭浮层后恢复原操作位置。"),
        material: "固定数据、组件、尺寸与交互状态，对照明暗两版。撤去阴影后仍能识别可操作部位、选中标记和键盘焦点。",
        fit: "在窄栏、宽卡和侧栏开合前后试最长标签、最大位数与报错。确认命中区和焦点环完整，相邻内容不跳动。",
      },
    };
  }

  const text = (x) => typeof x === "string" && x.trim().length > 0 && x.length <= 100;
  const record = (x) => !!x && typeof x === "object" && !Array.isArray(x);
  function validatePreferences(p) {
    if (!record(p)) throw Error("preferences 需要项目偏好对象");
    for (const [key, value] of Object.entries(p)) {
      if (key === "designMode" || key === "brandPages") {
        const modes = typeof module !== "undefined" && module.exports
          ? require("./design-modes.js") : globalThis.OrbitDesignModes;
        if (key === "designMode" ? !modes.valid(value) :
          !Array.isArray(value) || !value.every(k => text(k) && Object.hasOwn(modes.pageTypes,k)))
          throw Error("项目偏好无效 preferences." + key);
      } else if (key === "preferredExpression") {
        if (value !== null) expressionTokens(value);
      } else if (key === "brandMotif") {
        if (value !== null && !text(value)) throw Error("preferences.brandMotif 需要 1–100 字的图形描述或 null");
      } else if (["references", "likes", "dislikes", "avoidExpressions"].includes(key)) {
        if (!Array.isArray(value) || !value.every(text)) throw Error("preferences." + key + " 需要短文本数组");
        if (key === "avoidExpressions") value.forEach(expressionTokens);
      } else throw Error("未知偏好 preferences." + key);
    }
    if (p.avoidExpressions?.includes(p.preferredExpression))
      throw Error("preferredExpression 与 avoidExpressions 冲突");
    if (new Set(p.avoidExpressions).size === Object.keys(expressions).length)
      throw Error("avoidExpressions 需要保留一种可用的视觉语言");
  }
  function validate(b) {
    validateVisual(b);
    if ("preferences" in b) validatePreferences(b.preferences);
    if ("expression" in b) expressionTokens(b.expression);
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
        if (k === "designLock") {
          if (!record(v) || !Object.hasOwn(styles,v.style) || !s.preferences?.designMode ||
            !["canvas","ink","brand","surface","controlHeight","panelRadius","space","controlRadius"].every(prop=>Object.hasOwn(s,prop)) ||
            !Object.keys(v).every(key => ["style","navigation","layout","type","surfaces","density","components"].includes(key) && text(v[key])))
            throw Error("designLock 需要已确认的模式、项目配色、控件尺寸和视觉风格");
          continue;
        }
        if (k === "preferences") {
          validatePreferences(v);
          continue;
        }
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

  // The material belongs to one part. A panel can contain a recessed track and a
  // raised thumb without inheriting either treatment across the whole page.
  const materials = {
    flat: { name: "平面", background: "--surface", foreground: "--ink", shadow: "none",
      guidance: "靠留白和细分隔线分组，行内状态保留图标或文字。" },
    raised: { name: "悬浮", background: "--raised", foreground: "--ink", shadow: "var(--surface-shadow)",
      guidance: "只抬起独立面板，面板内的数据共享一层底色。" },
    inset: { name: "内嵌", background: "--recessed", foreground: "--ink", shadow: "var(--inset-shadow)",
      guidance: "底槽收进容器，活动部件用 --control 与 --control-shadow 单独分层。" },
    solid: { name: "实体操作", background: "--control", foreground: "--ink", shadow: "var(--control-shadow)",
      guidance: "按下时收轻投影，保留轮廓与焦点。主操作另用 --primary 与 --on-primary。" },
    feature: { name: "重点展示", background: "--feature", foreground: "--on-feature", shadow: "none",
      guidance: "仅主值使用完整色面，图形用 --feature-line，旁边的明细保持平面。" },
  };
  function materialFor(plan, { kind, style, cards, loading, operation, fit }) {
    const primary = cards.items[0];
    const part = (key, target) => ({ key, target, ...materials[key] });
    if (operation?.enabled === false || (kind === "chart" && !plan.brief.fields.metric))
      return part("flat", "来源信息");
    if (fit.key === "choices") return part("flat", "选项组");
    if (fit.key === "storage") return part("inset", "单位切换底槽");
    if (fit.key === "range" && kind === "collection") return part("inset", "区间筛选底槽");
    if (["solid", "texture"].includes(primary?.key) && (!plan.brief.component || ["collection", "chart"].includes(kind)))
      return part("feature", primary.name);
    if (kind === "loading") return loading.mode === "measured"
      ? part("inset", "进度底槽") : part("flat", "阶段提示");
    if (kind === "login") return part("inset", "认证字段");
    if (["command", "switch", "range", "form", "import"].includes(kind)) {
      if (plan.permission === "read") return part("flat", "只读值");
      if (fit.key === "rating") return part("flat", "评分组");
      if (fit.key === "stepper") return part("inset", "步进器底槽");
      if (kind === "command") return part("solid", "可执行按钮");
      return part("inset", { switch: "开关底槽", range: "调值区", form: "字段输入区", import: "文件放置区" }[kind]);
    }
    if (style.key === "soft" && (primary || plan.pageLayout.mode === "gallery"))
      return part("raised", primary?.name || "独立预览区");
    return part("flat", "内容区");
  }

  // Size the inner group, never the workspace. Bind known control anatomy only
  // after matching both the requested kind and the gallery example.
  const compactGap = "clamp(4px, 2cqi, var(--space))";
  function fit(maxInlineSize, guidance, gap = "var(--space)") {
    return { maxInlineSize, gap, guidance };
  }
  const fits = {
    fluid: fit("100%", "沿数据列展开，工具按钮按内容成组，多余宽度留给数据。"),
    action: fit("fit-content", "图标与文字成组居中，按最长状态预留宽度，窄栏按整项换行。"),
    setting: fit("min(100%, 32rem)", "说明可折行，开关或勾选框保持自身尺寸，按同一列对齐。"),
    field: fit("min(100%, 28rem)", "字段按典型输入长度试排，标签、帮助和错误共用起始线。"),
    range: fit("100%", "滑轨与刻度共宽，首尾各留半个手柄的命中宽度，窄栏把读数移到上行。"),
    progress: fit("100%", "进度与当前对象对齐，数值和单位留槽，窄栏将说明换行。"),
    storage: fit("100%", "容量刻度随容器展开，单位切换按内容成组，读数与单位相邻。"),
    stepper: fit("min(100%, calc(2 * var(--control-h) + 10ch + 4 * var(--space)))", "加减键等宽，数值按最大位数留槽，整组居中。", compactGap),
    rating: fit("fit-content", "星标按命中宽度等距成组，宽卡居中，窄栏优先压缩间距。", compactGap),
    code: fit("min(100%, 20rem)", "按实际位数均分一行，窄栏先缩间距，再缩分格，保留单一输入焦点。", compactGap),
    money: fit("min(100%, 28ch)", "按最大金额、分隔符与币种留足宽度，金额和税额按小数位对齐。"),
    choices: fit("min(100%, 24rem)", "选项紧邻排列，等长项等宽，长标签按项换行。", compactGap),
  };
  // Some discrete inputs share the range or form contract but have no drag handle.
  // Supply their own anatomy, keyboard path and feedback without changing permission.
  const inputs = {
    stepper: ["数值框与加减键", "当前数量、单位、步长与上下限", "可直接输入，方向键按步长调整",
      "数量居中，保留两端按键", "按键只反馈当前一步，数值随输入更新，到达上下限时禁用对应按键。"],
    rating: ["星级单选组", "可选等级、当前分值与含义", "Tab 进入选项组，方向键选择，空格确认",
      "保留各等级的命中区，说明另起一行", "预览和已选等级分开标识，选中时同步分值与文字。"],
    storage: ["容量刻度与单位切换", "原始容量、显示单位、已用量与可选总量", "Tab 定位单位，空格切换",
      "切换单位时保留完整数值", "只换算显示值，原始容量和占用比例不变。缺少有效总量时省略比例。"],
    money: ["带币种的金额框", "原始金额、币种、精度与校验结果", "支持键入和粘贴，格式化时保持光标位置",
      "币种与金额保持相邻，错误提示换行", "按已确认的精度更新金额，保留输入中的小数和错误原值。"],
    choices: ["选项组", "可选范围、当前选择和限制说明", "Tab 进入选项组，键盘可选择和取消",
      "按整项换行，保留已选标记", "仅更新变化项和关联的选择结果，选中标记不挤动相邻项。"],
  };
  function fitFor(kind, special, loading) {
    const key = special || {
      command: "action", tag: "action", form: "field", login: "field", switch: "setting", range: "range",
      loading: loading.mode === "measured" ? "progress" : "action",
    }[kind] || "fluid";
    return { key, ...fits[key] };
  }
  function pageColors(system, visual) {
    const { tokens: base, mode } = themeKit.project(system);
    const emphasis = visual?.emphasis?.key;
    const tokens = !visual || visual.color?.inherited || !Object.hasOwn(emphases, emphasis)
      ? base : themeKit.pageTokens(base, emphases[emphasis]);
    return {tokens,mode};
  }
  function css(system, visual) {
    validate({ system });
    const {tokens,mode}=pageColors(system,visual);
    const variables = Object.entries(sizes)
      .filter(([k]) => Object.hasOwn(system, k))
      .map(([k, key]) => `  --${key}: ${system[k]}px;`);
    for (const [key, value] of Object.entries({ brand: tokens.primary, ...tokens })) {
      variables.push(`  --${key}: ${value};`);
    }
    const language = visual?.expression?.key || system.preferences?.preferredExpression;
    if (language) {
      const useStyle = visual?.chart?.kind && visual.chart.kind !== "none" &&
        !visual.style.inherited && visual.expression?.source === "recommended";
      const marks = chartTokens(language, visual?.chart?.treatment, useStyle ? visual.style.key : undefined);
      for (const [key, value] of Object.entries({ ...expressionTokens(language), ...marks }))
        variables.push(`  --${key}: ${value};`);
    }
    if (visual) {
      const style = visual.style.key;
      const emphasis = visual.emphasis.key;
      const frequency = visual.interaction.frequency;
      const profile = visualPlan({ style, emphasis, frequency });
      // The caller resolved emphasis with the actual region. A second inference
      // without its fields must not silently downgrade an explicit choice.
      const resolved = Object.hasOwn(emphases,emphasis) ? emphases[emphasis] : profile.emphasis;
      variables.push(
        "  --panel-shadow: " + (visual.style.inherited && !visual.style.explicit ? "var(--shadow)" : profile.style.shadow) + ";",
        "  --panel-border-opacity: " + profile.style.border + ";",
        "  --panel-border: color-mix(in srgb, var(--line) " + Math.round(profile.style.border*100) + "%, var(--surface));",
        "  --panel-radius: var(--radius);",
        "  --control-radius: var(--radius-sm);",
        "  --emphasis-area: " + resolved.area + "%;",
        "  --emphasis-saturation: " + resolved.saturation + "%;",
        "  --feedback-limit: " + profile.interaction.durationMs + "ms;",
      );
      // Re-resolve exported values from trusted profiles, never from CSS in a brief.
      const material = visual.material?.key;
      const fitKey = visual.component?.fit?.key;
      if (Object.hasOwn(materials, material)) {
        const m = materials[material];
        variables.push(
          "  --component-bg: var(" + m.background + ");",
          "  --component-fg: var(" + m.foreground + ");",
          "  --component-shadow: " + m.shadow + ";",
        );
      }
      if (Object.hasOwn(fits, fitKey)) {
        variables.push(
          "  --component-max-inline-size: " + fits[fitKey].maxInlineSize + ";",
          "  --component-gap: " + fits[fitKey].gap + ";",
        );
      }
    }
    return `:root {\n  color-scheme: ${mode};\n` + variables.join("\n") + "\n}" +
      (visual ? "\n@media (prefers-reduced-motion: reduce) { :root { --feedback-limit: 0ms; } }" : "");
  }

  // The same bindings apply when a project invents a control that isn't in the gallery.
  function colorPlan({ kind, mode, emphasis, cards, fields, timelineMode, fit, tokens, inherited }) {
    const parts = {
      stepper: ["步进底槽 / 加减键 / 数值", "recessed", "control", "ink"],
      storage: ["单位底槽 / 已选单位 / 用量刻度 / 读数", "recessed", "control", "chart-2-ink", "ink"],
      code: ["分格 / 当前格焦点 / 错误", "recessed", "accent", "danger-ink"],
      rating: ["已选星标 / 未选轮廓 / 分值", "accent", "muted", "ink"],
      money: ["金额框 / 币种 / 金额 / 校验", "recessed", "muted", "ink", "danger-ink"],
      choices: ["选项 / 悬停 / 已选 / 勾选标记", "control", "hover", "selected", "accent"],
      range: ["滑轨 / 已调区 / 手柄", "line", "primary", "on-primary"],
      switch: ["关闭底 / 关闭滑块 / 开启底 / 开启滑块 / 焦点", "recessed", "muted", "accent", "on-accent", "accent"],
      login: ["输入框 / 焦点 / 登录按钮 / 按钮文字", "recessed", "accent", "primary", "on-primary"],
      chart: fields.metric ? ["主值 / 标注", "accent", "ink"] : ["来源 / 缺项提示", "ink", "muted"],
      collection: ["选中行 / 标题 / 次要值", "tint", "accent", "muted"],
      timeline: timelineMode === "list" ? ["时间 / 当前项", "muted", "tint"] : ["时间刻度 / 选区 / 游标", "muted", "tint", "accent"],
      media: ["波形 / 已播放 / 播放键", "chart-neutral", "accent", "primary"],
      form: ["字段 / 边界 / 焦点 / 校验", "recessed", "surface-edge", "accent", "danger-ink"],
      command: ["主按钮 / 文字 / 焦点", "primary", "on-primary", "accent"],
      tag: ["已选标签 / 文字 / 移除图标", "selected", "accent", "accent"],
      loading: ["骨架 / 高光 / 进度", "subtle", "surface", "accent"],
      batch: ["已选行 / 复选框 / 勾选标记", "selected", "accent", "on-accent"],
      import: ["放置区 / 进度 / 错误行提示", "recessed", "accent", "danger-ink"],
    };
    const [label, ...keys] = parts[fit.key] || parts[kind];
    const bindings = Object.fromEntries(label.split(" / ").map((part, i) => [part, "--" + keys[i]]));
    if (emphasis.key === "muted") {
      bindings["分区底色"] = "--soft";
      bindings["分区文字"] = "--ink";
      if (kind === "collection") bindings["标题"] = "--ink";
    }
    if (emphasis.key === "series" && ["chart", "timeline"].includes(kind)) {
      bindings["系列一"] = "--accent";
      bindings["系列二"] = "--chart-2";
      bindings["系列三"] = "--chart-3";
      bindings["系列文字"] = "--ink";
    }
    if (emphasis.key === "dual" && ["collection", "chart"].includes(kind)) {
      bindings["当前标记"] = "--accent";
      bindings["对照标记"] = "--chart-2";
      bindings["对照文字"] = "--chart-2-ink";
    }
    if (cards.items.some(i => i.key === "glow")) bindings["局部光源"] = "--primary";
    if (cards.items.some(i => i.key === "solid" || i.key === "texture")) {
      bindings["主卡底色"] = "--feature";
      bindings["主卡文字"] = "--on-feature";
      bindings["主卡线条"] = "--feature-line";
    }
    const page = inherited ? tokens : themeKit.pageTokens(tokens, emphasis);
    const chart = !!fields.metric && (kind === "chart" || cards.items.length || fields.group || fields.time)
      || kind === "timeline" && timelineMode !== "list";
    return {
      mode, inherited,
      // Only the changed roles belong to the page. Never carry them to the next brief as project colors.
      page: Object.fromEntries(Object.entries(colorRoles(page)).filter(([k,v])=>v!==tokens[k==="brand"?"primary":k])),
      series: chart ? [
        { color:"--accent", mark:"实线", shape:"圆点" },
        { color:"--chart-2", mark:"虚线", shape:"方块" },
        { color:"--chart-3", mark:"点线", shape:"菱形" },
        { color:"--chart-4", mark:"斜纹", shape:"斜纹色块" },
        { color:"--chart-5", mark:"点阵", shape:"点阵色块" },
      ] : [],
      guidance: mode === "light"
        ? "浅色用低彩度画布托起白色卡面。底槽内收，活动件用短阴影，浮层以细边和柔影分开。强色限于主操作、当前项或单张重点卡。"
        : "深色靠表面明度和弱边缘分层，把高亮留给焦点、活动部件和关键值，减少大面积阴影。",
      neutrals: {
        页面: "--canvas", 分组: "--soft", 卡片: "--surface", 内嵌: "--recessed", 控件: "--control",
        悬停: "--hover", 选中: "--selected", 浮层: "--raised", 边缘: "--surface-edge",
      },
      bindings,
      verify: "同一数据切换同明度和相反明度的主题，核对控件与伪元素。按合成背景复核正文对比度 4.5∶1、关键图形及大号文字 3∶1。保留选择、输入和任务进度。",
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
  function motionFor(plan, kind, loading, group, timelineMode, operation, input) {
    const { layout, permission, brief: b, pageLayout } = plan;
    const f = b.fields;
    const scene =
      input ? null : layout === "space"
        ? "space"
        : layout === "allocation"
          ? "cash"
          : layout === "trend" && group
            ? "revenue"
            : null;
    function motion(signal, duration, feedback, reduced, verify) {
      return { scene, signal, durationMs: duration, feedback, reduced, verify };
    }
    if (input && permission === "read" && kind !== "collection")
      return motion("static", 0, "只读时保留原值和限制原因。", "直接显示原值。", "键盘和指针都不能触发写入。");
    if (input)
      return motion("adjust", 100, input[4] + (permission === "review" ? "写入前先复核。" : ""),
        "直接显示当前值与状态文字。", "复查键盘路径与边界，预览和切换显示方式不直接写入。");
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
    if (layout === "facility" && ["collection", "chart", "timeline"].includes(kind)) {
      return motion("group", 140, "切换范围只更新受影响的统计和选中项，详情同步位置。", "直接显示新范围和状态文字。", "核对同名对象、筛空与返回，提交结果只随回执改变。");
    }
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
      if (f.time && f.time !== f.metric)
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
      const resource = group && group === f.group && !(f.project && f.record);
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
  function cardPlan({ brief: b, pageLayout: { mode }, permission, palette, template, admin }, group, emphasis) {
    const f = b.fields;
    const items = [];
    const compact = b.device === "mobile" || b.volume === "large";
    const trend = f.time && f.metric && f.time !== f.metric;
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
    if (localOnly(b.component, mode) || b.component?.kind === "timeline" || (b.component?.kind === "chart" && !f.metric)) {
      return { items, reference, guidance: "沿用当前控件的容器，不为单项操作添加展示卡。" };
    }
    if (mode === "facility") {
      use("integrated", `用「${f.zone}」归组，对齐「${f.stage}」和数量，点选后追溯「${f.resource}」并保留范围。`);
    } else if (mode === "routes" && f.load) {
      use("integrated", `用同一刻度并列两个方向的「${f.load}」，过滤后保留刻度。`);
    } else if (mode === "hub" && f.deadline && f.load) {
      use("integrated", `选中「${f.site}」后按「${f.deadline}」汇总「${f.load}」，点选时段定位记录。`);
    } else if (mode === "assignment") {
      use("cutout", `只突出当前「${f.resource}」的核对入口，先比较「${f.load}」与「${f.capacity}」。`);
    } else if (["monitor", "queue", "map", "shift"].includes(mode) && f.alert && emphasis.key === "feature") {
      // A flag or a category is not an ordered severity scale.
      if (/等级|级别|优先|严重度|severity|priority|level/i.test(f.alert)) {
        use("solid", `按「${f.alert}」突出最高优先级，定位同一范围的来源记录。无异常时收回强调。`);
      } else {
        use("solid", `仅按「${f.alert}」标明待核查范围，不推断严重程度。无异常时收回强调。`);
      }
      if (trend && !compact)
        use("integrated", `先确认「${f.metric}」按「${f.time}」的统计范围。单项趋势随对象更新，整批指标保留原范围，归属未明时省略趋势。`);
    } else if (mode === "queue" && f.stage && f.deadline) {
      use("cutout", `用「${f.stage}」限定队列，按「${f.deadline}」定位下一条，返回保留筛选。`);
    } else if (mode === "space") {
      if (emphasis.key === "glow")
        use("glow", `只照亮选中的「${f.station}」，分开标注「${f.metric}」与「${f.setting}」。离线或无回报时撤光。`);
      if (trend && !compact)
        use("integrated", `在设备旁按「${f.time}」查看「${f.metric}」历史。实测曲线独立于目标值。`);
    } else if (mode === "allocation") {
      if (emphasis.key === "feature")
        use("texture", `将「${f.budget}」与「${f.allocated}」归入同一账期摘要，纹理避开数值和调节区。`);
      if (!compact)
        use("integrated", `按「${f.group}」对齐分配额、构成条与「${f.committed}」，总额为零时只列金额。`);
    } else if (template === "commerce" && admin.entry === "fulfillment" && !b.component) {
      use("integrated", `按「${f.time}」对齐「${f.stage}」分布，筛选后按「${f.order}」去重核对来源。`);
    } else if (mode === "comparison" && trend) {
      const spotlight = emphasis.key === "feature" ||
        (emphasis.key === "dual" && f.project && f.version && !compact);
      if (spotlight)
        use("solid", `仅强调当前范围的「${f.metric}」，同时标注「${f.time}」和单位，不能直接累加跨期比率。`);
      if (group && (!spotlight || !compact)) {
        use("integrated", `合并「${f.metric}」趋势和「${group}」图例，选中分组后同步期间与明细。`);
      } else if (!spotlight) {
        use("gradient", `用柔和底色归拢按「${f.time}」观察的「${f.metric}」，没有可比期间时省略变化率。`);
      }
      if (f.order && !compact && !spotlight)
        use("cutout", `仅给来源订单一个次级入口，沿用筛选并按「${f.order}」定位，返回保留所选期间。`);
    } else if (mode === "ranking" && f.metric && (group || f.product)) {
      const category = template === "commerce" && admin.entry === "products" ? f.product : group;
      if (emphasis.key === "feature")
        use("solid", `仅强调当前选中的「${category}」与对应「${f.metric}」，不汇总无合计依据的快照。`);
      else
        use("integrated", `按「${category}」并排显示「${f.metric}」的排名、数值和条形，共用刻度。`);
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

  // A match can refine presentation. The brief still owns behavior and access.
  const examplesByAction = [
    [/^collection$/, /分页器|列表分页|表格分页|页码跳转|pagination/i, "fields&item=list-pagination"],
    [/^(?:switch)$/, /专注开关|专注模式/i, "tactile&item=tk-focus"],
    [/^(?:batch|form|collection)$/, /三态勾选|三态复选|部分选中/i, "tactile&item=tk-steps"],
    [/^(?:range|timeline|media)$/, /波形滑块|音频定位/i, "tactile&item=tk-wave"],
    [/^(?:command)$/, /长按按钮|按住确认|长按确认/i, "tactile&item=tk-hold"],
    [/^(?:switch)$/, /回执开关|异步开关|开关回滚/i, "tactile&item=tk-sync"],
    [/^(?:batch|form|collection)$/, /限选勾选|限选复选|限选渠道/i, "tactile&item=tk-cap"],
    [/^(?:range)$/, /档位滑块|离散滑块|刻度滑块/i, "tactile&item=tk-tier"],
    [/^(?:command)$/, /快捷操作组|快捷操作菜单/i, "tactile&item=tk-tools"],
    [/^(?:switch)$/, /联动开关|父子开关|总开关/i, "tactile&item=tk-linked"],
    [/^(?:form|batch)$/, /依赖勾选|依赖复选/i, "tactile&item=tk-deps", "setting"],
    [/^(?:range|media)$/, /对比滑块|分屏对比/i, "tactile&item=tk-split"],
    [/^(?:command)$/, /连点按钮|累计投票/i, "tactile&item=tk-vote"],
    [/^loading$/, /转轮|加载指示器|spinner/i, "loading&item=ld-spinner"],
    [/^loading$/, /骨架屏|skeleton/i, "loading&item=ld-skeleton"],
    [/^(?:chart|collection)$/, /本月实收|实收趋势卡/, "featured&item=live-income"],
    [/^collection$/, /商机进度/, "featured&item=live-deal"],
    [/^(?:collection|timeline)$/, /回访时间线/, "featured&item=live-timeline"],
    [/^(?:collection|timeline)$/, /日程详情/, "featured&item=live-event"],
    [/^chart$/, /回款热力图/, "featured&item=live-calendar"],
    [/^chart$/, /回款图表组/, "charts&item=chart-panels"],
    [/^chart$/, /回款趋势对照/, "charts&item=chart-quality"],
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
    [/^(?:range|form)$/, /席位步进|数量步进|席位数量|步进器|stepper/i, "precision&item=pk-quantity", "stepper"],
    [/^(?:range|collection)$/, /价格区间|双端滑块|价格范围/i, "precision&item=pk-price", "range"],
    [/^(?:range|form|switch)$/, /比例锁|锁定比例|宽高比/i, "precision&item=pk-aspect", "field"],
    [/^(?:range|form|chart)$/, /容量换算|存储用量/i, "precision&item=pk-storage", "storage"],
    [/^(?:form|range)$/, /金额输入|含税金额/i, "precision&item=pk-money", "money"],
    [/^(?:login|form)$/, /验证码|OTP/i, "precision&item=pk-code", "code"],
    [/^(?:form|command)$/, /快捷键录制|录制快捷键/i, "precision&item=pk-shortcut", "field"],
    [/^(?:form|range)$/, /星级评分|服务评分|满意度评分|星标评分/i, "precision&item=pk-rating", "rating"],
    [/^(?:collection|form|range)$/, /日期范围|日期区间|对账周期/i, "choice&item=ck-period", "choices"],
    [/^(?:form|collection)$/, /每周重复|重复日期|每周计划/i, "choice&item=ck-repeat", "choices"],
    [/^(?:range|form)$/, /免打扰|静默时段/i, "choice&item=ck-quiet"],
    [/^(?:collection|tag|batch)$/, /搜索多选|标签多选/i, "choice&item=ck-tags", "choices"],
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
  function derive(plan, group, workflowOperation) {
    const { brief: b, admin, layout, template, palette } = plan;
    const f = b.fields;
    const refresh = b.projectMode === "new" || b.projectMode === "redesign";
    const source = b.system || (template === "studio" && !refresh ? studio : null);
    const { tokens, mode } = palette.source === "project"
      ? themeKit.project(b.system)
      : themeKit.themes[palette.key];
    const kind =
      b.component?.kind ||
      (["allocation", "space"].includes(layout) &&
        (plan.permission === "read" ? "collection" : "range")) ||
      (plan.resourceView === "res-timeline" && "timeline") ||
      (template === "studio"
        ? { music: "media", timeline: "timeline", projects: "collection" }[admin.entry]
        : ["trend", "ranking", "commerce"].includes(layout)
          ? "chart"
          : layout === "timeline"
            ? "timeline"
            : layout === "form"
              ? "form"
              : "collection");
    const visual = visualPlan({ ...b, mode: plan.pageLayout.mode, template, kind, group });
    const { style, emphasis, interaction } = visual;
    style.inherited = !refresh && (!!source || b.projectMode === "existing");
    style.explicit = !!b.style;
    // Host sizes have priority. Keep neutral fallbacks stable across partial briefs
    // so that e.g. switching from a list to a detail never resizes existing controls.
    const defaults = style.inherited
      ? { space: 8, controlHeight: 36, controlRadius: 8, panelRadius: 12 }
      : style;
    const system = {
      name: refresh ? palette.name : "项目默认值",
      icons: refresh ? "Phosphor" : "沿用项目图标",
      ...Object.fromEntries(Object.keys(sizes).map(k => [k, defaults[k]])),
      ...source,
      ...colorRoles(tokens),
    };
    for (const key of Object.keys(sizes)) style[key] = system[key];
    if (style.inherited && !style.explicit) {
      style.shadow = "var(--shadow)";
      style.reason += "优先使用项目的尺寸、边线及阴影，缺失值需向相邻控件核实。";
    } else if (style.inherited) style.reason += "保留项目尺寸，按指定风格试排边线和阴影。";
    if (style.key === "immersive" && mode === "light")
      style.reason += "保留当前浅色板，靠层次和局部对比表现沉浸感。";
    // A resource schedule and a media editor share a time axis but not their controls.
    const timelineMode =
      kind !== "timeline"
        ? null
        : plan.pageLayout.mode === "facility" && f.now && f.forecast && f.now !== f.forecast
          ? "turnover"
          : f.start && f.end && plan.pageLayout.mode !== "track"
          ? "interval"
          : f.frame && f.duration && f.track && f.fps
            ? "track"
            : "list";
    const operation = workflowOperation || (b.component && patterns.named(plan, kind, b.component.name));
    const match = !operation && exampleFor(b.component);
    const loading = loadingFor(kind, f);
    const fit = fitFor(kind, match?.[3], loading);
    const input = kind === "chart" && !f.metric ? null : inputs[fit.key];
    const [anchor, structure, keyboard, compact] =
      match?.[2] === "fields&item=list-pagination"
        ? ["筛选结果底部，放在横向滚动区外", "结果范围、总数、每页条数、页码和前后页",
           "回车翻页，焦点留在可用的翻页键或当前页。首末页禁用越界操作。",
           "窄栏保留前后页和当前页，按可用宽度折叠远端页码。"]
      : timelineMode === "turnover"
        ? ["分区目录与时间刻度", "分区汇总、单项状态、当前线与预计时刻", "展开分组，回车查看资源，退出恢复组内位置", "固定对象与状态，只滚动时段"]
        : timelineMode === "interval"
        ? [
            "日期导航、区间条和安排详情",
            "日期范围、对象、时区、起止时间和选中安排",
            "方向键切换安排，回车查看详情，退出后聚焦原区间",
            "先列当天安排，选中后显示起止时间，提供清单替代",
          ]
        : input || anatomy[timelineMode === "list" ? "collection" : kind];
    const gates = [];
    if (operation && !operation.enabled) gates.push("当前任务或字段不适用该组件。" + operation.fallback);
    if (plan.permission === "read" && !["login", "chart"].includes(kind))
      gates.push("当前只读，保留已知值和查看入口，禁用写入并说明原因。");
    if (kind === "range")
      gates.push(input
        ? "确认单位、有效选项或区间、步长和授权。无依据时仅显示原值，预览不触发写入。"
        : "确认单位、合法区间、步长和授权。无依据时仅显示原值。焦点和滑块移动不能直接触发高影响操作。");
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
      if (!f.time || f.time === f.metric) gates.push("缺可比时间，省略趋势与环比。");
      if (f.metric && f.time && f.time !== f.metric)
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
        timelineMode === "turnover"
          ? "当前时间和预计时刻共用时区，未知时刻单列。仅凭计划不能释放资源。"
          : timelineMode === "track"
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
    if (plan.permission !== "read" && fit.key !== "storage" && !["chart", "collection", "loading"].includes(kind))
      states.push("提交中", "成功", "失败保留原值");
    const motion = motionFor(plan, kind, loading, group, timelineMode, operation, input);
    motion.durationMs = Math.min(motion.durationMs, interaction.durationMs);
    if (interaction.frequency === "high" && kind === "chart" && ["cursor", "group"].includes(motion.signal))
      motion.feedback = "直接显示精确值，跳过数据入场。切换时仅更新当前标记与关联明细。";
    const cards = cardPlan(plan, group, emphasis);
    if (kind === "range" && plan.permission !== "read" && !input) states.push("局部试算", "边界", "取消调节");
    const name = b.component?.name || (template === "studio" ? plan.title : plan.title + "主区");
    const namedCard = b.component && Object.keys(cardNames).find((key) => cardNames[key] === name);
    visual.acceptance.fit += fit.maxInlineSize === "100%"
      ? "加宽时数据区继续延展，操作组保留原间距。"
      : "加宽至内容上限后，操作组停止拉伸。";
    return {
      system,
      ...visual,
      color: colorPlan({ kind, mode, emphasis, cards, fields: f, timelineMode, fit, tokens, inherited: palette.source === "project" }),
      material: materialFor(plan, { kind, style, cards, loading, operation, fit }),
      cards,
      motion,
      component: {
        name,
        kind,
        loading,
        fit,
        treatment: input ? "当前值与单位或说明相邻，保留可见焦点和状态文字。" : treatmentFor(plan, kind, loading, motion.signal),
        example: operation ? operation.example :
          (namedCard && cardExample(namedCard)) || match?.[2] ||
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
              : input ? "值和说明对齐，状态改变时保留组内间距。" : alignment[kind]),
        keyboard: kind === "command" && (plan.permission === "read" || operation?.enabled === false)
          ? "仅查看状态和限制原因，禁用执行快捷键。" : keyboard,
        compact,
        states,
        gates,
      },
      baseline: `${system.name} · 间距基数 ${system.space}px · 控件高 ${system.controlHeight}px · 控件圆角 ${system.controlRadius}px · 面板圆角 ${system.panelRadius}px · ${system.icons}`,
    };
  }
  const api = { derive, validate, colorRoles, pageColors, css, kinds, studio, styles, styleCraft, emphases, visualPlan, expressions, expressionTokens, chartTokens };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else globalThis.OrbitComponents = api;
})();

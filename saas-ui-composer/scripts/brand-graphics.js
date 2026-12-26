// Attach a visual identity to a resolved data relationship. This does not
// choose the layout, change permissions or supply a second source of values.
(function () {
  "use strict";
  function planGraphic(plan) {
    const { brief: b, design, pageLayout: { mode } } = plan;
    const { fields: f, component } = b;
    const { chart, hierarchy, interaction } = design;
    const prefs = design.system.preferences || {};
    const target = hierarchy?.primary.title || component?.name || plan.title;
    const none = reason => ({ mode: "none", target, reason, motif: null, variants: [], compact: "" });
    if (prefs.avoidExpressions?.includes("brand")) return none("项目已排除品牌表达，保留原有业务控件。");
    if (plan.admin.reference || (component && component.kind !== "chart"))
      return none("保持当前入口和控件边界，不增加展示区。");
    if (!component && ["table", "matrix", "queue", "form", "assignment", "shift"].includes(mode))
      return none("核对、录入与处置优先保留稳定列轴、状态文字和直接操作。");

    const variants = [];
    const motif = prefs.brandMotif || null;
    const shape = source => motif ? "「" + motif + "」的轮廓特征" : source;
    // Keys are the actual field names required to address a mark, never
    // display order. Treat aliases and a hidden owner as unavailable evidence.
    const distinct = (...names) => names.every(name => name && !(b.scope === "self" && name === f.owner))
      && new Set(names).size === names.length;
    function offer(key, name, example, bindings, keys, geometry, interaction, fallback, href) {
      if (!distinct(...Object.values(bindings))) return;
      variants.push({ key, name, example, bindings, keys, geometry, interaction, fallback, ...(href && { href }) });
    }
    // The component recommendation already owns field, scope and density
    // checks. A graphic may only visualize those same bindings.
    const controls = new Map(design.reuse.items.filter(i => i.id).map(i => [i.id, i]));
    function workflowView(id, key, view, draw) {
      const item = controls.get(id);
      if (!item) return;
      const { name, bindings, apply, fallback, group } = item;
      const prism = group === "prism";
      const keys = prism ? [bindings.run, bindings.step] : [bindings.project, bindings.record];
      const access = plan.permission === "read" ? "&access=read" : "";
      const page = mode === "time" ? "#gantt" : "#board";
      const href = (prism ? "agent" : "project") + ".html?view=" + view + access + (prism ? "" : page);
      offer(key, name, view, bindings, keys, draw(bindings), apply, fallback, href);
    }
    if (mode === "conversation") {
      workflowView("prism-factory", "execution", "A", () =>
        "将" + shape("棱镜切面") + "用于工具轮廓，沿实际执行顺序排列。状态文字常显，选中描边独立。");
      workflowView("prism-spectrum", "spectrum", "B", fields =>
        "沿共同零点按「" + [fields.elapsed, fields.tokens].filter(Boolean).join("」或「") + "」缩放柱高。" +
        shape("分光切面") + "只装饰柱体，柱顶读数对齐真实刻度。");
      workflowView("prism-ring", "ring", "C", () =>
        "以" + shape("环形分光刻线") + "分隔等角扇区，一步一格。角度不代表耗时，完成与等待保留文字。");
    }
    if (mode === "board" || mode === "time") {
      const ridge = () => workflowView("weft-ridge", "interval", "B", () =>
        "把" + shape("织带叠层") + "用于工时山脊，横轴为工作日期，分层厚度按各组工时同尺度绘制。保留每个日期桶的来源任务。");
      // A member grid cannot replace the time axis, even if ownership is known.
      if (mode === "time") {
        ridge();
        const gantt = controls.get("weft-gantt");
        if (!variants.length && gantt) offer("interval", "甘特排期", null, gantt.bindings, [f.project, f.record],
          "用" + shape("梭形端点") + "标出真实起止，按任务行定位，保持刻度不变。", gantt.apply, gantt.fallback,
          "orbit.html?tool=" + gantt.example);
      }
      workflowView("weft-flow", "flow", "A", () =>
        "用" + shape("交织的细带") + "连接分组与当前状态，一条对应一项任务。交叉处不表示依赖，带宽不表示工时。");
      if (mode === "board") ridge();
      workflowView("weft-swatches", "swatches", "C", fields =>
        "每行一名成员，" + shape("织片轮廓") + "一格一项任务。等宽保留任务数的比较。" +
        (fields.checklist ? "底边针脚逐项对应已核实的检查项完成状态。" : ""));
    }
    const record = f.record || f.order || f.candidate || f.project;
    if (!component && !variants.length) {
      switch (mode) {
        case "hub": {
          const { site, origin, destination, record } = f;
          if (!origin && !destination) break;
          const endpoints = { site, record, ...(origin && { origin }), ...(destination && { destination }) };
          offer("hub", "到发方向标", "A6.2", endpoints, [site, record],
            "以当前站点为中心，将" + shape("站点标牌的切角") + "用于方向标，按箭头朝向区分" +
              [destination && "到达", origin && "发出"].filter(Boolean).join("和") + "。仅显示有端点证据的方向。",
            "方向与任务清单同步，按站点和单号回查。切换站点后重算到发归属。",
            "方向无法确认时只显示原始端点，不以空白推断零任务。");
          break;
        }
        case "routes": {
          const { origin, destination, geo } = f;
          const mapped = distinct(origin, destination, geo);
          offer("direction", "方向标与线路", "A6.2",
            { origin, destination, ...(mapped && { geo }) }, [origin, destination],
            (mapped ? "按已核验坐标安放端点，用方向线标示关系。" : "并排显示两端，往返方向各用一行。") +
            "将" + shape("票签切角") + "用于箭尾，箭尖指向到达端。没有轨迹时不画实际行驶路径。",
            "方向标与清单按有序端点双向定位。交换起终点后重新查询，保留单向缺失。",
            "缺坐标改用双向卡，缺任一端只列已知记录。");
          break;
        }
        case "facility": {
          const { building, floor, zone, resource, stage, room, position, now, forecast, available } = f;
          if (plan.resourceView === "res-transfer")
            return none("转移时锁定原记录与目标资源，保留两端身份、可用性和复核入口。");
          if (plan.resourceView === "res-capacity") {
            offer("capacity", "分区余量与资源索引", "A6.2",
              { building, floor, zone, resource, stage, available }, [building, floor, zone],
              "用楼层切面组织分区，分区索引采用" + shape("楼层标牌外形") + "。沿同一基线显示可用量与总量，按授权全集去重。零总量不画比例。",
              "选中分区再显示其资源和状态。单项变化只更新受影响的分区及上层合计。",
              "缺楼层或可用依据时保留分区和对象编号，不从状态名称猜测空余。");
            break;
          }
          if (plan.resourceView === "res-timeline") {
            offer("release", "预计释放标记", "A6.1",
              { zone, resource, stage, now, forecast }, [zone, resource],
              "共享业务时钟，用" + shape("时钟外圈") + "做空心端点，标预计释放时刻。实际状态单列，禁止把预测画成已释放。",
              "按分区和资源定位同一行，切换时间窗保持选择。预计时刻不会触发状态变更。",
              "未排期单列，缺时钟或预测字段退回当前状态。");
            break;
          }
          const floorPlan = plan.resourceView === "res-map" && distinct(zone, resource, stage, room, position);
          offer("resource", "资源轮廓与状态", "A6.2",
            { zone, resource, stage, ...(floorPlan && { room, position }) }, [zone, resource],
            (floorPlan ? "按房间内的实际位置排布资源轮廓。" : "分区内用等大的资源符号和编号组成索引，不暗示实地位置。") +
            "轮廓表达类型，缺口与文字表达状态，选中环单独采用" + shape("对象外框") + "。",
            "图形与清单同选一个资源，分区切换不沿用同号对象。状态本身不能证明可分配。",
            "缺位置保留分区索引，缺稳定标识撤去单项定位。");
          break;
        }
        case "map": {
          const object = f.resource || f.station || f.site || record;
          offer("location", "定位标与对象清单", "A6.2", { object, geo: f.geo }, [object],
            "用" + shape("对象轮廓") + "做针头，针尖落在核实过的坐标。重叠点聚合并标数量。",
            "点位和清单双向定位，缩放后按对象标识恢复选择。",
            "缺坐标的对象进入未定位清单，不补造位置。");
          break;
        }
        case "monitor":
        case "space": {
          const station = f.station || f.resource || record;
          const signal = f.alert || f.metric || f.stage;
          const connected = mode === "monitor" && distinct(station, signal, f.sequence);
          const zoned = mode === "space" && distinct(station, signal, f.zone);
          offer("equipment", "设备轮廓与读数", "A6.3",
            { station, signal, ...(connected && { sequence: f.sequence }), ...(zoned && { zone: f.zone }) },
            zoned ? [f.zone, station] : [station],
            (connected ? "沿工艺顺序连接设备轮廓。" : "按已知归属排列设备轮廓，省去虚构连线。") +
            "读数引线固定到对应设备，端点采用" + shape("仪表刻线") + "。报警保留判定文字和独立符号，选中只描边。",
            "轮廓与设备明细双向定位，悬停保留底图。实测、目标和控制回执分开。",
            "缺工艺关系用设备清单，缺判定不从读数推断报警。");
          break;
        }
        case "allocation": {
          const { group, budget, allocated, committed } = f;
          offer("allocation", "额度与承诺刻线", "A6.1", { group, budget, allocated, committed }, [group],
            "把" + shape("凭证的切口") + "做成承诺刻线，分配条保留同一零点。总额和余额独立列出，金额及币种常显。",
            "选中科目同步刻线与明细，仅按同期间同币种试算。保留原始金额与待复核差额。",
            "口径不一致只列原值，缺承诺金额撤去刻线。");
          break;
        }
        case "board":
        case "profiles":
        case "jobs": {
          if (mode === "board" && f.project) {
            const board = controls.get("weft-board");
            if (board) offer("phase", "任务阶段标记", null, board.bindings, [f.project, f.record],
              "用" + shape("任务标识") + "标出当前任务，阶段文字常显。", board.apply, board.fallback,
              "orbit.html?tool=" + board.example);
            break;
          }
          const object = f.candidate || record || f.job;
          const job = object === f.candidate && f.job;
          const timed = distinct(object, f.stage, f.stageSince, f.now, ...(job ? [job] : []))
            && f.stageSince !== f.deadline && f.now !== f.deadline;
          offer("phase", "阶段标记与对象", "A6.3",
            { object, stage: f.stage, ...(job && { job }), ...(timed && { stageSince: f.stageSince, now: f.now }) },
            job ? [job, object] : [object],
            "对象标记沿用" + shape("业务单据外形") + "，以不同缺口区分阶段，阶段名与数量常显。" +
            (timed ? "用进入阶段时间与业务时钟计算停留时长，共用刻度。未来时间或无效值标待核实。" : "标记等大，不用截止时间推算停留时长。"),
            "选阶段定位分组，选标记只定位当前对象。阶段变化经原操作确认后再更新两组计数。",
            "大批量先看阶段汇总和分页清单。缺对象标识时撤去单项标记。");
          break;
        }
        case "time":
        case "track": {
          const clip = mode === "track";
          if (!clip && f.project && f.record) break;
          const bindings = clip
            ? { project: f.project, version: f.version, track: f.track, frame: f.frame, duration: f.duration, fps: f.fps }
            : { object: record || f.resource, start: f.start, end: f.end };
          offer("interval", clip ? "播放头与片段" : "时段端点与排程", "A6.1", bindings,
            clip ? [f.project, f.version, f.track, f.frame] : [bindings.object, f.start, f.end],
            clip ? "用" + shape("剪口造型") + "标当前帧，按帧率对齐时间码和轨道。不从时长合成波形。"
              : "用" + shape("成对切角") + "标出区间端点，长度按真实跨度绘制，重叠处错行。",
            "游标与时间、对象清单同步。核实复合键唯一后才能定位单项，定位不改变排程或素材。",
            "缺时间依据回到清单，缺终点不画持续区间。");
          break;
        }
        case "conversation": {
          const steps = controls.get("prism-steps");
          if (steps) offer("execution", "执行步骤", null, steps.bindings, [f.run, f.step],
            "用" + shape("步骤刻线") + "标当前步骤，节点旁写明执行状态。没有顺序证据不连线。",
            steps.apply, steps.fallback, "orbit.html?tool=" + steps.example);
          break;
        }
      }
    }

    // Reuse the chart compiler's *resolved* grain. Never invent a time series
    // from a due date, or turn a group name into a geographic position.
    const e = chart.encoding;
    if (chart.kind === "line" && !variants.length) {
      const keys = [e.time, ...(e.series ? [e.series] : [])];
      const inspect = e.series ? "按观测时间和系列共同定位，图例顺序不随筛选改变。" : "按观测时间同步精确读数。";
      const owned = distinct(record, ...Object.values(e));
      const bindings = { ...e, ...(owned && { object: record }) };
      const detail = owned ? "有明细授权时按同范围记录回查来源。" : "只定位现有读数，不添加单条记录入口。";
      const fallback = "缺测断开，单点只列原值。高密度保留首尾、峰谷与异常，图形避让对照线。";
      offer("cursor", "随数据移动的标记", "A6.1", bindings, keys,
        "取" + shape("业务对象轮廓") + "做游标，锚点与实测点共用坐标。只在当前点显示，轮廓避让时用引线回指。",
        inspect + (e.series ? "有贡献口径才突出最高项，并列时全部保留。" : "") + detail, fallback);
      offer("focus", "固定标记与指向线", "A6.3", bindings, keys,
        "用" + shape("仪表轮廓") + "做固定标记，置于绘图区边缘，只转动引线指向当前点。线束在数据线下方，不占用刻度。",
        inspect + "如有上期参照或异常判定，独立于选中标记显示。" + detail, fallback);
    }
    if (["ranking", "comparison"].includes(mode) && ["bar", "line"].includes(chart.kind)) {
      const category = e.category || e.series;
      const located = category === f.group && distinct(category, e.measure, ...(e.time ? [e.time] : []), f.geo);
      const bindings = { group: category, metric: e.measure, ...(e.time && { time: e.time }), ...(located && { geo: f.geo }) };
      const keys = [category, ...(e.time ? [e.time] : [])];
      offer("group", located ? "位置与分组标签" : "分组标记与排行", "A6.2", bindings, keys,
        (located ? "仅在坐标归属与分组一致时定位，未定位项单列。" : "用同形标签连接排行与分组，数值列按同一零点对齐。") +
        "标签边缘沿用" + shape("分组印记") + "，每个标记对应一组，标清归属口径，跨组记录按已确认规则去重。",
        "分组标签和同范围来源双向高亮，切换指标同步单位与排序。只获准看汇总时停在组值。",
        "缺坐标保留排行，缺分组回到原指标。");
    }
    if (!variants.length && controls.size) return none("沿用该组件的业务标记与选择，不增加独立展示区。");
    if (!variants.length) return none("没有可验证的图形与对象关系，保留原值和现有入口。");
    const compact = b.volume === "large" || interaction.frequency === "high" ||
      ["monitor","facility","track"].includes(mode) ||
      (controls.size && b.device === "mobile") || (mode === "conversation" && !variants[0].example);
    const integrated = !compact && (motif || design.expression.key === "brand");
    return {
      mode: integrated ? "integrated" : "functional", target, motif, variants,
      reason: compact ? "密集或高频操作仅保留定位标记，省去布景和循环动效。"
        : integrated ? "只在主区把识别图形绑定到数据，辅助区沿用小标记。"
        : "沿用对象或工具的可辨轮廓，不改变项目视觉语言。",
      compact: (variants[0].key === "cursor" ? "密集日期给出可选时点与原值。" : "窄屏保留可检索的同范围清单。") +
        "缩小或移除装饰，保留选中标记、精确值和键盘入口。",
    };
  }
  if (typeof module !== "undefined" && module.exports) module.exports = planGraphic;
  else globalThis.OrbitBrandGraphic = planGraphic;
})();

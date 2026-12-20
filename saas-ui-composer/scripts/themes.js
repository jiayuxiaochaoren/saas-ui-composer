// Business palettes are data. The preview, CLI and CSS exporter share the exact same role mapping.
(function () {
  "use strict";
  const signals = { danger: "#BF3D42", success: "#287458", warning: "#B56122", info: "#496695" };
  const darkSignals = { danger: "#F38B84", success: "#88C39F", warning: "#F1B266", info: "#98AFE9" };
  const presets = {
    production: [
      "生产监控",
      "dark",
      ["#161616", "#EFE8DB", "#D69C70"],
      "#212120",
      "#F8F6F1",
      "#EFE8DB",
      "#D69C70",
      "#9386B3",
      "石墨底和暖瓷白读数突出当前工位，铜杏标注对照产量，雾紫仅用于独立系列。",
    ],
    commerce: [
      "电商仪表盘",
      "dark",
      ["#0F0F0F", "#282828", "#C1E704"],
      "#1B1B1B",
      "#FAFAF7",
      "#C1E704",
      "#9E92FF",
      "#FF9057",
      "用炭黑区分层级，用酸黄绿标出主指标，紫色用于并行系列。",
    ],
    glass: [
      "黑透白",
      "dark",
      ["#000000", "#E4E4E8"],
      "#101012",
      "#F7F7FA",
      "#E4E4E8",
      "#A5A5B2",
      "#797986",
      "保留黑白对比，明度、线型与标签共同区分系列。",
    ],
    ink: [
      "白透黑",
      "light",
      ["#F1F1F2", "#FFFFFF", "#202023"],
      "#FFFFFF",
      "#19191B",
      "#202023",
      "#57575B",
      "#838389",
      "浅灰画布衬托白色卡面，深墨标明当前值与主操作，内嵌区域用中性灰。",
    ],
    fleet: [
      "船舶监控",
      "dark",
      ["#101721", "#E7CCA1", "#92A4E5"],
      "#1A2330",
      "#F8F6F0",
      "#E7CCA1",
      "#92A4E5",
      "#BC7C84",
      "夜海蓝衬托浅金航线与当前船舶，长春花蓝标注计划航迹，偏差另配线型。",
    ],
    robot: [
      "机械臂监控",
      "light",
      ["#EFEFEE", "#313236", "#A37249"],
      "#FFFFFF",
      "#202123",
      "#313236",
      "#A37249",
      "#596681",
      "石墨色突出操作与位置，铜棕标记基准，红色留给异常。",
    ],
    logistics: [
      "物流工作台",
      "light",
      ["#EFF0F2", "#254776", "#B46D4E"],
      "#FFFFFF",
      "#1C222C",
      "#254776",
      "#B46D4E",
      "#506962",
      "墨蓝标注选中运单与主线路，陶土色只在比较流向时出现。",
    ],
    hiring: [
      "招聘台",
      "light",
      ["#EFF1ED", "#244A3B", "#63816F"],
      "#FFFFFF",
      "#1F2822",
      "#244A3B",
      "#63816F",
      "#AC7846",
      "森林绿标记当前候选人与主操作，鼠尾草绿表现阶段对照。",
    ],
    flight: [
      "航空调度",
      "light",
      ["#F1F0EF", "#30385F", "#B36047"],
      "#FFFFFF",
      "#20222E",
      "#30385F",
      "#B36047",
      "#82749F",
      "珍珠浅底与墨靛色区分当前航班，赤陶色标记对照时段，雾紫区分第三组资源。",
    ],
    paper: [
      "轻量后台",
      "light",
      ["#F1EFEA", "#302D29", "#786956"],
      "#FFFEFB",
      "#25231F",
      "#302D29",
      "#786956",
      "#987562",
      "暖白纸面与墨色文字适合密集核对，浅褐仅用于比较。",
    ],
    stats: [
      "数据统计",
      "light",
      ["#F1F0F3", "#483966", "#A67837"],
      "#FFFFFF",
      "#24222A",
      "#483966",
      "#A67837",
      "#657888",
      "暗紫主线与琥珀对照区分两组口径，辅助数据退到中性底。",
    ],
    blue: [
      "群青蓝",
      "light",
      ["#EFF0F4", "#304FA8", "#AB7448"],
      "#FFFFFF",
      "#1D202B",
      "#304FA8",
      "#AB7448",
      "#696891",
      "群青标注当前项与主操作，赭色只在并列比较时出现。",
    ],
    violet: [
      "鸢尾紫",
      "light",
      ["#F2EFF3", "#624393", "#B56676"],
      "#FFFFFF",
      "#27232E",
      "#624393",
      "#B56676",
      "#51646F",
      "鸢尾紫标出进度与选中项，干玫瑰色区分对照组。",
    ],
    teal: [
      "松石青",
      "light",
      ["#EDF1EF", "#155F55", "#AC7056"],
      "#FFFFFF",
      "#192826",
      "#155F55",
      "#AC7056",
      "#666C96",
      "深松石标注当前对象，暖陶对照两组数据，异常另配文字。",
    ],
    amber: [
      "陶土橙",
      "light",
      ["#F3EFEB", "#94452A", "#535E87"],
      "#FFFFFF",
      "#2B211F",
      "#94452A",
      "#535E87",
      "#817451",
      "深陶土强调当前操作，靛蓝只给对照数据。",
    ],
  };
  const channels = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) =>
    "#" +
    channels(a)
      .map((v, i) =>
        Math.round(v * (1 - t) + channels(b)[i] * t)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
      .toUpperCase();
  function luminance(c) {
    return channels(c).reduce((s, i, j) => {
      const x = i / 255;
      return (
        s + [0.2126, 0.7152, 0.0722][j] * (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
      );
    }, 0);
  }
  function contrast(fg, bg) {
    const a = luminance(fg) + 0.05,
      b = luminance(bg) + 0.05;
    return Math.max(a, b) / Math.min(a, b);
  }
  function contrastInk(background) {
    return contrast("#000000", background) > contrast("#FFFFFF", background) ? "#000000" : "#FFFFFF";
  }
  function modeFor(bg) {
    return contrastInk(bg) === "#FFFFFF" ? "dark" : "light";
  }
  // A partial host theme is completed once against its own surfaces, never against a page's intent.
  function project(system) {
    const dark = modeFor(system.canvas || system.surface || presets.blue[2][0]) === "dark";
    return palette(dark ? "glass" : "blue", system);
  }
  function palette(key, host = {}) {
    if (!Object.hasOwn(presets, key)) throw Error("未知主题 " + key);
    const [name, mode, colors, panel, text, action, second, third, usage] = presets[key];
    const dark = mode === "dark";
    const ink = host.ink || text;
    const canvas = host.canvas || host.surface || colors[0];
    const surface = host.surface || (host.canvas ? mix(canvas, ink, dark ? 0.055 : 0.015) : panel);
    const brand = host.brand || host.accent || action;
    const subtle = host.subtle || (key === "commerce" ? "#282828" : mix(surface, ink, dark ? 0.047 : 0.045));
    const soft = host.soft || (dark ? mix(surface, ink, .065) : canvas);
    const tint = host.tint || mix(surface, host.accent || brand, dark ? 0.102 : 0.085);
    // A well, a moving control and a raised layer need different light and dark treatments.
    const recessed = host.recessed || mix(surface, ink, dark ? 0.066 : 0.09);
    const control = host.control || (dark ? mix(surface, ink, 0.013) : surface);
    const raised = host.raised || (dark ? mix(surface, ink, 0.095) : surface);
    const hover = host.hover || mix(surface, ink, dark ? 0.075 : 0.083);
    const selected = host.selected || mix(surface, ink, dark ? 0.118 : 0.104);
    const backgrounds = [surface, canvas, subtle, soft, tint, recessed, control, raised, hover, selected];
    const readable = (color, targets = backgrounds) => {
      for (let i = 0; i <= 40; i++) {
        const x = mix(color, ink, i / 40);
        if (targets.every((bg) => contrast(x, bg) >= 4.6)) return x;
      }
      return ink;
    };
    const accent = host.accent || readable(brand);
    const primary = brand;
    const on = (background) => {
      const candidate = contrast(ink, background) > contrast(canvas, background) ? ink : canvas;
      return contrast(candidate, background) >= 4.5 ? candidate : contrastInk(background);
    };
    // A large data surface and a high-emphasis action have different contrast needs.
    const feature = host.feature || primary;
    const featureText = host["on-feature"] || on(feature);
    const tones = dark ? darkSignals : signals;
    const tokens = {
      canvas,
      surface,
      soft,
      subtle,
      recessed, control, raised, hover, selected,
      "surface-edge": host["surface-edge"] || mix(surface, ink, dark ? 0.119 : 0.085),
      "surface-shadow": dark ? "inset 0 1px 0 #FFFFFF06, 0 3px 9px #00000020"
        : `0 1px 3px ${ink}0A, 0 7px 18px ${ink}07`,
      "control-shadow": dark ? "inset 0 1px 0 #FFFFFF0D, 0 2px 4px #00000033"
        : `0 1px 2px ${ink}16, 0 3px 7px ${ink}0C`,
      "inset-shadow": dark ? "inset 0 1px 2px #00000033" : `inset 0 1px 2px ${ink}0E`,
      ink,
      muted: host.muted || readable(mix(surface, ink, dark ? 0.63 : 0.6)),
      line: host.line || mix(surface, ink, dark ? 0.145 : 0.12),
      hair: host.hair || mix(surface, ink, dark ? 0.093 : 0.08),
      accent,
      tint,
      primary,
      feature,
      "on-feature": featureText,
      "feature-line": host["feature-line"] || featureText,
      "on-accent": host["on-accent"] || on(accent),
      "on-primary": host["on-primary"] || on(primary),
      "chart-2": host["chart-2"] || second,
      "chart-3": host["chart-3"] || third,
      // Low-chroma fills for additional categories. Pair them with patterns and labels.
      "chart-4": host["chart-4"] || mix(surface, ink, .38),
      "chart-5": host["chart-5"] || mix(surface, ink, .21),
      "chart-neutral": host["chart-neutral"] || mix(surface, ink, dark ? .4 : .55),
      "series-stripes": "repeating-linear-gradient(125deg, var(--chart-2) 0 1.2px, var(--chart-4) 1.2px 4px)",
      "series-dots": "radial-gradient(circle, var(--chart-2) 1px, transparent 1.2px) 0 0/4px 4px var(--chart-5)",
      shadow: dark ? "0 1px 3px #0000001a" : `0 1px 3px ${ink}0A`,
      ...tones,
    };
    for (const role of ["chart-2", "chart-3", "chart-neutral"]) {
      tokens[role + "-ink"] = host[role + "-ink"] || readable(tokens[role]);
    }
    // A URL background cannot inherit currentColor from the select.
    tokens["select-arrow"] = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23${tokens.muted.slice(1)}' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E")`;
    for (const role of Object.keys(signals)) {
      const base = tokens[role] = host[role] || tones[role];
      tokens["on-" + role] = host["on-" + role] || contrastInk(base);
      tokens[role + "-ink"] = host[role + "-ink"] || readable(base, [
        ...backgrounds,
        mix(surface, base, 0.1),
      ]);
    }
    return { key, name, mode, colors, tokens, usage };
  }
  // Keep the reusable project palette intact. The lab and generated CSS apply
  // the same page-level adjustments, including when the user drags a slider.
  function pageTokens(base, {key, area, saturation}) {
    const wash = area / 40;
    const chroma = (hex, percent = saturation) => {
      if (percent === 100) return hex;
      const [r,g,b] = channels(hex);
      const y = r * .2126 + g * .7152 + b * .0722;
      return "#" + [r,g,b].map(c => Math.max(0,Math.min(255,Math.round(y+(c-y)*percent/100)))
        .toString(16).padStart(2,"0")).join("").toUpperCase();
    };
    const graphic = (color) => {
      for (let i=0; i<=40; i++) {
        const value = mix(color,base.ink,i/40);
        if (contrast(value,base.surface)>=3 && contrast(value,base.canvas)>=3) return value;
      }
      return base.ink;
    };
    const {surface, ink, canvas} = base;
    const factor = {micro:.21, dual:.7, muted:.48, feature:1.7, glow:.36, series:.66}[key];
    const brand = chroma(base.primary);
    const feature = mix(surface, chroma(base.feature), Math.min(1,wash*factor));
    const host = {
      canvas, surface, ink, brand, feature,
      tint: mix(surface,brand,.055 + wash*.11),
    };
    for (const k of ["soft","subtle","control","recessed","raised","selected","hover","line","hair","surface-edge",
      "chart-neutral","chart-4","chart-5",...Object.keys(signals)]) host[k] = base[k];
    // Desaturate in place. Mixing both series towards the same gray erases their value difference.
    for (const k of ["chart-2","chart-3"]) {
      // For small controls, use a quieter shade of the action hue, not a second accent.
      const quiet = mix(chroma(base[k], 0), brand, .28);
      const weight = key === "dual" && k === "chart-3" ? .55 : 1;
      host[k] = graphic(key === "micro" ? quiet : chroma(base[k], saturation * weight));
    }
    const tokens = project(host).tokens;
    // Preserve a custom paired surface at full strength. Derive new foregrounds for other fills.
    if (feature===base.feature) {
      tokens["on-feature"]=base["on-feature"];
      tokens["feature-line"]=base["feature-line"];
    } else if (contrast(tokens.accent,feature)>=3) tokens["feature-line"]=tokens.accent;
    return tokens;
  }

  const themes = Object.fromEntries(Object.keys(presets).map((k) => [k, palette(k)]));
  function recommend(brief, template) {
    // Resolve colors separately from size, icon and permission inputs.
    const host = brief.system;
    const hasColors = host && Object.keys(host).some(k => k === "brand" || Object.hasOwn(themes.blue.tokens, k));
    const inherit = !brief.theme && hasColors && (!brief.projectMode || brief.projectMode === "existing");
    if (inherit) {
      const {mode, tokens} = project(host);
      return {
        key: null, name: host.name, mode, source: "project",
        colors: [tokens.canvas, tokens.ink, tokens.primary],
        usage: "沿用已有项目的配色和组件规范，新增部件使用相同的颜色职责。",
      };
    }
    // Map the task to an existing palette without inheriting that industry's UI.
    const studioKey = "commerce";
    const s = [brief.role, brief.entity, brief.goal].join(" ");
    const media = /视频工作台|剪辑工作台|视频编辑|视频剪辑|视频制作|视频解说|解说项目|多轨剪辑|影视后期|video (editing|editor|production|studio|workspace)|post[- ]production studio/i;
    const match = [
      [/白透黑|浅色黑白|黑白浅色/, "ink"],
      [media, studioKey],
      [/机械臂|机器人|机械手/, "robot"],
      [/船舶|航海|船队|港口/, "fleet"],
      [/航空|机场|机组|航班/, "flight"],
      [/电商|GMV|商城|店铺流量/i, "commerce"],
      [/招聘|人才|候选人|面试/, "hiring"],
      [/医疗|门诊|候诊|分诊|接诊|住院|病区|床位|outpatient|clinic/i, "teal"],
      [/仓库|物流|网点|配送|运单/, "logistics"],
      [/生产监控|产线|机房|工业|车间/, "production"],
      [/黑白|黑透白/, "glass"],
    ].find(([re]) => re.test(s));
    const key =
      brief.theme ||
      (template === "studio" ? studioKey : Object.hasOwn(themes, template) && template) ||
      match?.[1] ||
      {
        monitor: "production",
        analyze: "stats",
        lookup: "logistics",
        edit: "paper",
        schedule: "flight",
      }[brief.intent] ||
      "blue";
    const { name, mode, colors, usage } = themes[key];
    return {
      key,
      name,
      mode,
      colors,
      usage: key === studioKey && (template === "studio" || media.test(s))
        ? "炭黑与石墨灰衬托原片，酸黄绿标记播放头和当前操作，紫色区分并行音轨。"
        : usage,
      source: brief.theme ? "explicit" : template || match ? "scenario" : "intent",
      ...(!brief.theme && brief.projectMode === "existing" ? { provisional: true } : {}),
    };
  }
  const api = { themes, recommend, signals, contrast, project, pageTokens };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else globalThis.OrbitThemes = api;
})();

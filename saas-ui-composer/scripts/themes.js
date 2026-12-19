// Business palettes are data. The preview, CLI and CSS exporter share the exact same role mapping.
(function () {
  "use strict";
  const signals = { danger: "#D71018", success: "#30D018", warning: "#F76B1C", info: "#FFDD44" };
  const presets = {
    production: [
      "生产监控",
      "dark",
      ["#042529", "#98A9B4", "#C1E704"],
      "#0C3034",
      "#F1F9F8",
      "#C1E704",
      "#62CBBD",
      "#FFB775",
      "用酸黄绿突出当前产量或选中设备，银灰承载基线。",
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
    fleet: [
      "船舶监控",
      "dark",
      ["#243844", "#8A8A9A"],
      "#2C434F",
      "#F5FAFE",
      "#92E1FB",
      "#AAB3F2",
      "#F7BE78",
      "以冷灰表示参考线，浅青用于航线与当前对象。",
    ],
    robot: [
      "机械臂监控",
      "light",
      ["#F8F8F8", "#D8D8DF", "#D71018"],
      "#FFFFFF",
      "#19191C",
      "#D71018",
      "#52688D",
      "#E5A128",
      "正红标记异常和关键位置，常规操作使用石墨色。",
    ],
    logistics: [
      "物流工作台",
      "light",
      ["#FFFFFF", "#E0E0E0"],
      "#FFFFFF",
      "#17202A",
      "#1958C2",
      "#00A78F",
      "#EF9651",
      "用浅灰划分密集行，以蓝色标记当前运单。",
    ],
    hiring: [
      "招聘台",
      "light",
      ["#E0E7E0", "#184120", "#30D018"],
      "#FBFEFA",
      "#132F1C",
      "#184120",
      "#30D018",
      "#DE9959",
      "森林绿承载文字和主操作，亮绿标记通过与完成。",
    ],
    flight: [
      "航空调度",
      "light",
      ["#F2F7F9", "#98A9B4"],
      "#FFFFFF",
      "#142F42",
      "#075D87",
      "#079C9C",
      "#EF963D",
      "银灰用于航班分界，深蓝突出选中班次。",
    ],
    paper: [
      "轻量后台",
      "light",
      ["#FFFFF2", "#000000"],
      "#FFFFFB",
      "#000000",
      "#000000",
      "#6C7462",
      "#D19B32",
      "黑色主操作与暖白底建立层次，次要信息留在浅底。",
    ],
    stats: [
      "数据统计",
      "light",
      ["#F8F8F6"],
      "#FFFFFF",
      "#1A1C22",
      "#553EB8",
      "#128E88",
      "#EF9957",
      "冰白大面积铺底，紫色主线与青色分类形成对照。",
    ],
    blue: [
      "群青蓝",
      "light",
      ["#F6F7F9", "#315BDF"],
      "#FFFFFF",
      "#17191E",
      "#315BDF",
      "#12AC94",
      "#F6AA48",
      "用蓝色统一选中状态和主线。",
    ],
    violet: [
      "鸢尾紫",
      "light",
      ["#F6F4FA", "#6845CB"],
      "#FFFFFF",
      "#231F2D",
      "#6845CB",
      "#429EDA",
      "#F08A67",
      "用紫色标记工作进度。",
    ],
    teal: [
      "松石青",
      "light",
      ["#F2F8F7", "#007969"],
      "#FFFFFF",
      "#162525",
      "#007969",
      "#5482E8",
      "#EDAC3C",
      "让青色负责主操作，蓝色表示比较项。",
    ],
    amber: [
      "陶土橙",
      "light",
      ["#FAF7F4", "#B34C18"],
      "#FFFFFF",
      "#2B211D",
      "#B34C18",
      "#4783DC",
      "#26AF91",
      "陶土色用于强调，蓝绿用于比较。",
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
    const soft = host.soft || mix(surface, ink, dark ? 0.065 : 0.027);
    const tint = host.tint || mix(surface, host.accent || brand, dark ? 0.102 : 0.085);
    const readable = (color, targets = [surface, canvas, subtle, soft, tint]) => {
      for (let i = 0; i <= 40; i++) {
        const x = mix(color, ink, i / 40);
        if (targets.every((bg) => contrast(x, bg) >= 4.6)) return x;
      }
      return ink;
    };
    const accent = host.accent || readable(brand);
    const primary = key === "robot" ? ink : brand;
    const on = (background) => {
      const candidate = contrast(ink, background) > contrast(canvas, background) ? ink : canvas;
      return contrast(candidate, background) >= 4.5 ? candidate : contrastInk(background);
    };
    // A large data surface and a high-emphasis action have different contrast needs.
    const [feature, featureText, featureLine] = {
      fleet: [colors[1], "#0C1920", canvas],
      robot: [colors[1], ink, colors[2]],
      logistics: [colors[1], ink, accent],
      hiring: [primary, on(primary), colors[2]],
      flight: [colors[1], ink, ink],
      stats: [canvas, ink, accent],
    }[key] || [primary, on(primary), on(primary)];
    const tokens = {
      canvas,
      surface,
      soft,
      subtle,
      ink,
      muted: host.muted || readable(key === "production" ? colors[1] : mix(surface, ink, dark ? 0.63 : 0.6)),
      line: host.line || (["robot", "logistics"].includes(key) ? colors[1] : mix(surface, ink, dark ? 0.145 : 0.12)),
      hair: host.hair || mix(surface, ink, dark ? 0.093 : 0.08),
      accent,
      tint,
      primary,
      feature: host.feature || feature,
      "on-feature": host["on-feature"] || (host.feature ? on(host.feature) : featureText),
      "feature-line": host["feature-line"] || (host.feature ? on(host.feature) : featureLine),
      "on-accent": host["on-accent"] || on(accent),
      "on-primary": host["on-primary"] || on(primary),
      "chart-2": host["chart-2"] || second,
      "chart-3": host["chart-3"] || third,
      "chart-neutral":
        host["chart-neutral"] || (key === "fleet" || key === "flight" || key === "production"
          ? colors[1]
          : mix(surface, ink, 0.38)),
      shadow: dark ? "0 1px 3px #0000001a" : "0 1px 3px #11223309",
      ...signals,
    };
    for (const role of ["chart-2", "chart-3", "chart-neutral"]) {
      tokens[role + "-ink"] = host[role + "-ink"] || readable(tokens[role]);
    }
    // A URL background cannot inherit currentColor from the select.
    tokens["select-arrow"] = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23${tokens.muted.slice(1)}' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E")`;
    for (const role of Object.keys(signals)) {
      const base = tokens[role] = host[role] || signals[role];
      tokens["on-" + role] = host["on-" + role] || contrastInk(base);
      tokens[role + "-ink"] = host[role + "-ink"] || readable(base, [
        surface,
        subtle,
        soft,
        canvas,
        tint,
        mix(surface, base, 0.1),
      ]);
    }
    return { key, name, mode, colors, tokens, usage };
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
      [media, studioKey],
      [/机械臂|机器人|机械手/, "robot"],
      [/船舶|航海|船队|港口/, "fleet"],
      [/航空|机场|机组|航班/, "flight"],
      [/电商|GMV|商城|店铺流量/i, "commerce"],
      [/招聘|人才|候选人|面试/, "hiring"],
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
  const api = { themes, recommend, signals, contrast, project };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else globalThis.OrbitThemes = api;
})();

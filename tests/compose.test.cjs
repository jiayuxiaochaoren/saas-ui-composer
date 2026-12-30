"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const { readFileSync } = require("node:fs");
const { runInNewContext } = require("node:vm");

const script = require.resolve("../saas-ui-composer/scripts/compose.js");
const { compose, describe, layouts } = require(script);
const base = { role: "调度", entity: "维修记录", goal: "核对预约", intent: "lookup" };
const plan = (intent, fields, options) => compose({ ...base, intent, fields, ...options });

test("输入去除首尾空白，默认只读，不改写原简报", () => {
  const input = Object.freeze({
    ...base,
    role: " 调度 ",
    entity: "维修记录\n",
    goal: "\t核对预约",
  });
  const result = compose(input);
  assert.deepEqual(result.brief, {
    ...base,
    fields: {},
    access: "read",
    scope: "permitted",
    volume: "normal",
    device: "desktop",
  });
  assert.equal(input.role, " 调度 ");
  assert.equal(result.layout, "table");
  assert.deepEqual(result.warnings, []);
});

const metric = "缺件记录数",
  time = "每日快照",
  stage = "维修状态",
  owner = "服务人员列";
const start = "预约到场",
  end = "预计结束",
  deadline = "合同截止";
const cases = [
  [
    "edit",
    { zone: "房间", geo: "分区图坐标", station: "灯号", setting: "亮度目标", metric },
    "space",
    false,
  ],
  [
    "edit",
    { budget: "预算", allocated: "已分配", committed: "已承诺金额", group: "科目" },
    "allocation",
    false,
  ],
  ["lookup", { project: "项目", version: "版本", lock: "锁定状态", fps: "帧率" }, "studio", false],
  [
    "monitor",
    { station: "工位", sequence: "工序", alert: "告警", metric, time, stage },
    "production",
    false,
  ],
  [
    "analyze",
    { order: "交易号", product: "商品编号", group: "下单渠道", metric, time },
    "commerce",
    false,
  ],
  [
    "advance",
    { job: "招聘岗位", candidate: "求职者", stage, start, end, interviewer: "资源" },
    "hiring",
    false,
  ],
  // 意图、字段、结构、是否应说明限制。写操作在这里使用已授权场景，权限另测。
  ["browse", { origin: "from", destination:"to", geo:"coords" }, "routes", false],
  ["browse", { site:"hub",record:"id",origin:"from",load:"kg",deadline }, "hub", false],
  ["triage", { resource:"asset",record:"id",load:"kg",capacity:"max",available:"free",stage }, "assignment", false],
  ["monitor", { record:"id", now:"clock", deadline,stage }, "shift", false],
  ["analyze", { metric, time, stage }, "trend", false],
  ["analyze", { metric, stage, start }, "ranking", true],
  ["analyze", { metric }, "table", true],
  ["analyze", { time, stage }, "table", true],
  ["triage", { deadline, stage, owner }, "queue", false],
  ["schedule", { start, end }, "timeline", false],
  ["schedule", { start }, "calendar", true],
  ["schedule", { deadline }, "calendar", true],
  ["schedule", { time, end }, "table", true],
  ["monitor", { alert: "超限标记", metric, time }, "monitor", false],
  ["monitor", { metric, time }, "trend", true],
  ["monitor", { metric }, "table", true],
  ["advance", { stage }, "board", false],
  ["advance", {}, "table", true],
  ["reply", { thread: "往来消息" }, "conversation", false],
  ["reply", {}, "queue", true],
  ["browse", { preview: "设备缩略图" }, "gallery", false],
  ["browse", {}, "table", true],
  ["browse", { zone: "区域", resource: "工位", stage: "使用状态" }, "facility", false],
  ["locate", { geo: "地址坐标" }, "map", false],
  ["locate", {}, "table", true],
  ["edit", {}, "form", false],
];
for (const [intent, fields, layout, limited] of cases) {
  test(`${intent}(${Object.keys(fields).join(", ")}) → ${layout}`, () => {
    const result = plan(intent, fields, { access: "write" });
    assert.equal(result.layout, layout);
    for (const key of ["mode", "relation", "scope", "alignment", "verify"])
      assert.ok(result.pageLayout[key]?.trim(), key);
    if (result.pageLayout.mode === "form") {
      assert.match(result.pageLayout.verify, /字段行长/);
      assert.doesNotMatch(result.pageLayout.verify, /85%/);
    } else {
      assert.match(result.pageLayout.verify, /侧栏.*2560.*3440.*85%/);
    }
    assert.equal(result.warnings.length > 0, limited);
    for (const key of ["reason", "main", "visual", "mobile", "wide"])
      assert.ok(result[key].trim(), key);
  });
}

test("全部布局都给出可扫描的组件清单、超宽屏分栏和少数据处理，简报保留两项", () => {
  const seen = new Set();
  for (const [intent, fields] of cases) {
    for (const access of ["read", "write", "review"]) {
      const result = plan(intent, fields, { access });
      const { components, wide } = result;
      seen.add(result.layout);
      assert.ok(components.length >= 3 && components.length <= 5);
      assert.equal(new Set(components).size, components.length);
      for (const item of components) assert.match(item, /^[\p{Script=Han}]{2,12}$/u);
      assert.match(wide, /左侧/);
      assert.match(wide, /缺|无|空|未选/);
      assert.doesNotMatch(wide, /undefined|null/);
      if (access === "read") {
        assert.doesNotMatch(
          components.join("") + wide + result.mobile,
          /编辑|变更|提交|草稿|复核|校验/,
        );
      }
      const text = describe(result);
      assert.ok(text.includes(components.join("、")));
      assert.ok(text.includes(wide));
    }
  }
  assert.deepEqual(seen, new Set(Object.keys(layouts)));
});

test("同一趋势布局按分组证据改变右栏，本人范围不能透出负责人排行", () => {
  const team = plan("analyze", { metric, time, owner });
  const mine = plan("analyze", { metric, time, owner }, { scope: "self" });
  assert.ok(team.components.includes("分组横条图"));
  assert.ok(team.wide.includes(owner));
  assert.ok(!mine.components.includes("分组横条图"));
  assert.ok(!mine.wide.includes(owner));
  assert.match(mine.wide, /所选日期/);
  const monitored = plan("monitor", { alert: "临界值", metric });
  assert.doesNotMatch(monitored.components.join("") + monitored.wide, /历史|折线/);
});

test("排程只在资源字段可靠时标记同资源重叠，单个时间点不建议区间", () => {
  const fields = { start, end, owner, group: owner };
  const team = plan("schedule", fields);
  const mine = plan("schedule", fields, { scope: "self" });
  assert.ok(team.components.includes("同资源重叠标记"));
  assert.ok(team.wide.includes(owner));
  assert.doesNotMatch(
    [...mine.support, ...mine.components, mine.wide].join(""),
    /服务人员列|资源|负责人/,
  );
  const point = plan("schedule", { deadline }, { access: "write" });
  assert.doesNotMatch(point.components.join("") + point.wide + point.visual, /区间|占用|冲突|重叠/);
  assert.ok(point.wide.includes(deadline));
});

test("缺写入依据时降级查看，不推荐缺数据的组件或变更操作", () => {
  for (const [intent, fields, unsupported] of [
    ["reply", { deadline }, /消息|回复|处理操作/],
    ["schedule", { time }, /日历|区间|排期/],
    ["advance", { owner }, /阶段|卡片/],
    ["locate", {}, /地图|点位/],
    ["browse", {}, /缩略图|预览/],
  ]) {
    const result = plan(intent, fields, { access: "review" });
    assert.doesNotMatch(result.components.join("") + result.wide, unsupported);
    if (["reply", "schedule", "advance"].includes(intent)) assert.match(result.action, /只读/);
  }
});

test("数据量大时从阶段列转成按阶段筛选的表格", () => {
  const result = plan("advance", { stage }, { volume: "large", access: "write" });
  assert.equal(result.layout, "table");
  assert.ok(result.support.some((line) => line.includes(stage)));
  for (const item of ["阶段筛选", "分页器", "阶段选择器"])
    assert.ok(result.components.includes(item));
  assert.ok(result.wide.includes(stage));
});

test("目标提到地图但没有坐标时回到明细，保留对象名称且不重复后缀", () => {
  const result = plan("locate", { owner }, { goal: "在地图上按文字地址查找维修记录" });
  assert.equal(result.layout, "table");
  assert.ok(result.reason.includes(base.entity));
  assert.ok(!result.reason.includes(base.entity + "记录"));
});

const personal = {
  ...base,
  role: "师傅",
  goal: "看下一单",
  intent: "triage",
  device: "mobile",
  scope: "self",
  fields: { start, owner, stage },
};

test("本人队列按预约定位，隐藏负责人筛选，保留状态筛选；有截止时间时优先截止时间", () => {
  const mine = compose(personal);
  const team = compose({ ...personal, scope: "permitted" });
  assert.equal(mine.layout, "queue");
  assert.ok(mine.reason.includes(start));
  assert.ok(compose({ ...personal, fields: { start, deadline } }).reason.includes(deadline));
  assert.ok(mine.support.some((line) => line.includes(stage)));
  assert.ok(!mine.support.some((line) => line.includes(owner)));
  assert.ok(team.support.some((line) => line.includes(owner)));
  assert.ok(mine.components.includes("预约队列"));
  assert.ok(mine.wide.includes(start));
  assert.ok(compose({ ...personal, fields: { start, deadline } }).components.includes("到期队列"));
  assert.notEqual(mine.action, team.action);
  assert.notEqual(mine.density, compose({ ...personal, device: "desktop" }).density);
});

test("本人范围不能自动按负责人分组，仍可按业务维度拆解", () => {
  assert.equal(plan("analyze", { metric, owner }).layout, "ranking");
  assert.equal(plan("analyze", { metric, owner }, { scope: "self" }).layout, "table");
  const trend = plan(
    "analyze",
    { metric, time, owner, stage, group: "设备类别" },
    { scope: "self" },
  );
  assert.ok(trend.support.some((line) => line.includes("设备类别")));
  assert.ok(!trend.support.some((line) => line.includes(owner)));
});

test("只读范围提示写操作受限，需复核与普通写入的操作说明有区别", () => {
  for (const intent of ["advance", "reply", "edit"]) {
    const fields = { stage, thread: "消息" };
    const read = plan(intent, fields);
    const write = plan(intent, fields, { access: "write" });
    const review = plan(intent, fields, { access: "review" });
    assert.ok(read.warnings.length > write.warnings.length, intent);
    assert.equal(new Set([read.action, write.action, review.action]).size, 3, intent);
    assert.notDeepEqual(read.components, write.components);
    assert.match(review.components.join(""), /复核/);
  }
});

test("拒绝非对象、缺少必填项、无效枚举及未知键", () => {
  for (const input of [null, false, [], "维修", {}]) assert.throws(() => compose(input));
  const invalid = {
    role: "  ",
    entity: null,
    goal: 123,
    intent: "toString",
    access: "admin",
    scope: "all",
    device: "watch",
    volume: "tiny",
    unknown: true,
  };
  for (const [key, value] of Object.entries(invalid)) {
    assert.throws(() => compose({ ...base, [key]: value }), new RegExp(key));
  }
});

test("字段映射要求已知键和非空字符串，包括对原型属性名称的检查", () => {
  for (const fields of [
    null,
    [],
    "start",
    { start: "\t" },
    { end: 1 },
    { owner: {} },
    { address: "文字地址" },
    { constructor: "属性" },
    { ["__proto__"]: "属性" },
  ]) {
    assert.throws(() => compose({ ...base, fields }), JSON.stringify(fields));
  }
});

test("离线预览使用的浏览器接口与 Node 结果一致", () => {
  const context = {};
  runInNewContext(
    readFileSync(require.resolve("../saas-ui-composer/scripts/themes.js"), "utf8"),
    context,
  );
  runInNewContext(readFileSync(require.resolve("../saas-ui-composer/scripts/patterns.js"),"utf8"), context);
  runInNewContext(
    readFileSync(require.resolve("../saas-ui-composer/scripts/component.js"), "utf8"),
    context,
  );
  runInNewContext(readFileSync(require.resolve("../saas-ui-composer/scripts/brand-graphics.js"),"utf8"), context);
  runInNewContext(readFileSync(require.resolve("../saas-ui-composer/scripts/design-modes.js"),"utf8"), context);
  runInNewContext(readFileSync(require.resolve("../saas-ui-composer/scripts/revision.js"),"utf8"), context);
  runInNewContext(readFileSync(require.resolve("../demo/component-bundle.js"),"utf8"), context);
  for(const file of ["portability-audit","transfer","independent"])
    runInNewContext(readFileSync(require.resolve("../saas-ui-composer/scripts/"+file+".js"),"utf8"),context);
  runInNewContext(readFileSync(require.resolve("../saas-ui-composer/scripts/library.js"),"utf8"), context);
  runInNewContext(readFileSync(script, "utf8"), context);
  const api = context.SaaSComposer;
  const report = { ...base, intent: "analyze", fields: { time, metric, group: "车间编号" },
    preferences: { brandMotif: "扳手的开口" } };
  for (const brief of [personal, report, { ...report, designRequest: "优化一下这个页面" }]) {
    const preview = api.compose(brief);
    assert.deepEqual(JSON.parse(JSON.stringify(preview)), compose(brief));
    assert.equal(api.describe(preview), describe(compose(brief)));
  }
});

function cli(args, input) {
  return spawnSync(process.execPath, [script, ...args], { input, encoding: "utf8", timeout: 5000 });
}

test("CLI 默认从标准输入读 JSON，输出可直接解析且与模块结果一致", () => {
  const result = cli([], JSON.stringify(personal));
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, "");
  assert.deepEqual(JSON.parse(result.stdout), compose(personal));
});

test("CLI 显式指定 stdin 和文本模式时保留决策依据、操作边界及缺失条件", () => {
  const input = { ...base, intent: "schedule", fields: { start, owner } };
  const expected = compose(input);
  const result = cli(["-", "--text"], JSON.stringify(input));
  assert.equal(result.status, 0, result.stderr);
  for (const item of [
    input.goal,
    start,
    expected.title,
    expected.reason,
    expected.action,
    expected.components.join("、"),
    expected.wide,
    expected.mobile,
    ...expected.support,
    ...expected.warnings,
  ]) {
    assert.ok(result.stdout.includes(item), item);
  }
  assert.match(result.stdout, /方案|设计|规划/);
});

test("CLI 对非法 JSON、无效场景、未知选项及多个输入只在 stderr 报错", () => {
  const valid = JSON.stringify(base);
  for (const [args, input] of [
    [[], "{"],
    [["--text"], "{}"],
    [["--invalid"], valid],
    [["-", "-"], valid],
    [[__filename], valid], // 显式指定非 JSON 文件时，不能改读有效的 stdin。
  ]) {
    const result = cli(args, input);
    assert.equal(result.status, 1);
    assert.equal(result.stdout, "");
    assert.ok(result.stderr.trim());
  }
});

test("场景配色按显式选择、业务线索、主要任务依次匹配", () => {
  const { themes, contrast } = require("../saas-ui-composer/scripts/themes.js");
  for (const [key, theme] of Object.entries(themes)) {
    const result = compose({ ...base, theme: key });
    assert.equal(result.palette.key, key);
    assert.ok(describe(result).includes(theme.colors[0]));
    const t = theme.tokens;
    for (const name of [
      "ink",
      "muted",
      "accent",
      "success-ink",
      "danger-ink",
      "warning-ink",
      "info-ink",
    ])
      for (const bg of ["surface", "soft", "subtle", "canvas", "tint", "recessed", "control", "raised", "hover", "selected"])
        assert.ok(contrast(t[name], t[bg]) >= 4.5, [key, name, bg].join("/"));
    assert.ok(contrast(t.primary, t["on-primary"]) >= 4.5, key);
    assert.ok(contrast(t.feature, t["on-feature"]) >= 4.5, key);
    assert.ok(contrast(t.feature, t["feature-line"]) >= 3, key);
  }
  assert.equal(compose({ ...base, entity: "招聘申请" }).palette.key, "hiring");
  assert.equal(compose({ ...base, goal: "调整航班顺序" }).palette.key, "flight");
  assert.equal(compose({ ...base, entity: "电商订单", theme: "paper" }).palette.key, "paper");
  assert.throws(() => compose({ ...base, theme: "toString" }));
});
test("基础色板区分画布、操作、比较系列和业务状态", () => {
  const { signals, themes, contrast } = require("../saas-ui-composer/scripts/themes.js");
  assert.deepEqual(Object.keys(signals), ["danger", "success", "warning", "info"]);
  assert.equal(Object.values(themes).filter(t => t.mode === "dark").length, 4);
  assert.equal(Object.values(themes).filter(t => t.mode === "light").length, 11);
  for (const { key, mode, tokens: t } of Object.values(themes)) {
    if (mode === "light") assert.ok(contrast(t.canvas, t.surface) >= 1.1, key);
    assert.equal(new Set([t.primary, t["chart-2"], t["chart-3"]]).size, 3, key);
    if (["production", "fleet", "flight"].includes(key))
      assert.ok(!Object.values(t).some(c => ["#C1E704", "#30D018", "#042529"].includes(c)), key);
  }
});

test("同一套颜色不会覆盖业务字段选择的三种结构", () => {
  const { templates } = require(script);
  for (const [key, seed] of Object.entries(templates)) {
    const p = compose({ ...seed, theme: "paper" });
    assert.equal(p.layout, key);
    assert.equal(p.template, key);
    assert.equal(p.palette.key, "paper");
    assert.deepEqual(p.parameters, {});
    assert.equal(compose({ ...seed, access: "read" }).parameters.access, "read");
    assert.equal(compose({ ...seed, access: "review" }).parameters.access, "read");
    assert.match(describe(p), new RegExp("assets/" + key + ".html"));
  }
  assert.equal(compose({ ...base, theme: "production" }).template, null);
});
test("设备缺历史仍可定位，缺工序或判定退回有证据的布局", () => {
  const seed = require(script).templates.production;
  const { time, sequence, alert, ...f } = seed.fields;
  assert.deepEqual(compose({ ...seed, fields: { ...f, sequence, alert } }).parameters, {
    history: "off",
  });
  const { station, stage } = f;
  assert.deepEqual(compose({ ...seed, fields: { station, alert, sequence, stage } }).parameters, {
    metric: "off",
    line: "fixed",
  });
  assert.equal(compose({ ...seed, fields: { ...f, time, alert } }).layout, "monitor");
  assert.equal(compose({ ...seed, fields: { ...f, time, sequence } }).layout, "trend");
});
test("同样的电商记录区分经营分析与查单，来源参数不带业务文本", () => {
  const seed = require(script).templates.commerce;
  const { product, stage, order, ...f } = seed.fields;
  assert.deepEqual(
    compose({ ...seed, intent: "lookup", entity: "A&B", fields: { order, ...f } }).parameters,
    { access: "read", product: "off", view: "orders" },
  );
  assert.equal(compose({ ...seed, fields: f }).layout, "trend");
  assert.equal(
    compose({ ...seed, fields: { ...f, order } }).components.some((s) => s.includes("履约")),
    false,
  );
});
test("有商品但缺少图片或渠道时保留文字排行，分别收起无依据的内容", () => {
  const seed = require(script).templates.commerce;
  const { group, preview, ...fields } = seed.fields;
  const plan = compose({ ...seed, fields });
  assert.deepEqual(plan.parameters, { preview: "off", channel: "off" });
  assert.ok(plan.components.includes("商品排行"));
  assert.ok(!plan.components.includes("分组贡献"));
  assert.deepEqual(compose({ ...seed, fields: { ...fields, preview } }).parameters, {
    channel: "off",
  });
  assert.deepEqual(compose({ ...seed, fields: { ...fields, group } }).parameters, {
    preview: "off",
  });
});
test("招聘量、排期字段与权限独立改变编排", () => {
  const seed = require(script).templates.hiring;
  const { end, start, interviewer, ...f } = seed.fields;
  const p = compose({ ...seed, access: "read", volume: "large", fields: f });
  assert.deepEqual(p.parameters, { access: "read", volume: "large", schedule: "off" });
  assert.ok(p.components.includes("候选人列表"));
  assert.ok(!p.components.join().includes("面试"));
  assert.equal(compose({ ...seed, fields: { ...f, start, end } }).parameters.schedule, "view");
  assert.equal(compose({ ...seed, intent: "schedule" }).layout, "timeline");
});

test("同一业务变更主动作时，首屏入口与组件组合一起改变", () => {
  const { templates, moduleNames } = require(script);
  const scenarios = {
    production: { monitor: "monitor", lookup: "devices", triage: "alerts" },
    commerce: { analyze: "overview", lookup: "orders", browse: "products", triage: "fulfillment" },
    hiring: { analyze: "overview", advance: "candidates", browse: "jobs", schedule: "schedule" },
  };
  for (const [key, intents] of Object.entries(scenarios)) {
    const seed = templates[key];
    const fields =
      key === "hiring" ? { ...seed.fields, time: "登记日期", metric: "申请数" } : seed.fields;
    const parts = new Set();
    for (const [intent, entry] of Object.entries(intents)) {
      const result = compose({ ...seed, fields, intent, theme: "paper", access: "review" });
      assert.equal(result.template, key);
      assert.equal(result.admin.entry, entry);
      assert.ok(result.pageLayout.scope && result.pageLayout.verify);
      assert.ok(describe(result).includes(result.pageLayout.alignment));
      assert.deepEqual(
        result.pageLayout,
        compose({ ...seed, fields, intent, theme: "production", access: "review" }).pageLayout,
      );
      if (result.layout !== key) assert.equal(result.title, moduleNames[key][entry]);
      if (entry === "fulfillment")
        assert.ok(result.components.includes("分时点阵") && result.wide.includes("按小时"));
      assert.deepEqual(result.admin.modules, Object.keys(moduleNames[key]));
      assert.match(describe(result), new RegExp("#" + entry + "，"));
      assert.ok(describe(result).includes(moduleNames[key][entry]));
      assert.equal(result.parameters.access, "read");
      assert.equal(result.palette.key, "paper");
      parts.add(result.admin.composition.join("/"));
    }
    assert.equal(parts.size, Object.keys(intents).length);
  }
});
test("模块提议受时间、阶段、商品、排期字段限制，保留角色的数据范围", () => {
  const { templates } = require(script);
  const orders = plan("lookup", { order: "订单号" }, { scope: "self" });
  assert.deepEqual(orders.admin.modules, ["orders"]);
  assert.match(orders.admin.context, /仅本人范围/);
  assert.ok(!orders.admin.composition.join("").includes("阶段"));
  assert.equal(plan("triage", { order: "订单号", time: "付款日" }).admin.entry, null);
  const { start, ...withoutDate } = templates.hiring.fields;
  const people = plan("lookup", withoutDate);
  assert.equal(people.parameters.view, "rows");
  assert.deepEqual(people.admin.modules, ["candidates", "jobs"]);
  assert.doesNotMatch(people.admin.composition.join(""), /面试安排/);
  assert.equal(plan("schedule", withoutDate).admin.entry, null);
  assert.equal(plan("lookup", {}, { theme: "commerce" }).admin.entry, null);
});

test("视频项目、时间轴与曲库继承同一项目规格，按动作切换组件与入口", () => {
  const seed = require(script).templates.studio;
  const expected = compose(seed).design.system;
  assert.equal(expected.controlHeight, 35);
  for (const [intent, entry, kind] of [
    ["lookup", "projects", "collection"],
    ["edit", "timeline", "timeline"],
    ["browse", "music", "media"],
  ]) {
    const p = compose({ ...seed, intent });
    assert.equal(p.admin.entry, entry);
    assert.deepEqual(p.design.system, expected);
    assert.equal(p.design.component.kind, kind);
    assert.equal(p.permission, "write");
  }
});
test("无时间依据、锁定依据或授权时关闭对应能力", () => {
  const seed = require(script).templates.studio;
  function omit(k, intent = "edit") {
    const fields = { ...seed.fields };
    delete fields[k];
    return compose({ ...seed, fields, intent });
  }
  for (const key of ["fps", "duration", "frame", "track"]) {
    const p = omit(key);
    assert.equal(p.parameters.frames, "off");
    assert.equal(p.admin.entry, "projects");
    assert.equal(p.permission, "read");
  }
  assert.equal(omit("lock").parameters.access, "read");
  assert.equal(omit("music", "browse").admin.entry, "projects");
  const music = omit("rights", "browse");
  assert.equal(music.admin.entry, "music");
  assert.equal(music.permission, "read");
  assert.equal(music.parameters.rights, "off");
  assert.match(music.design.component.gates.join(""), /缺授权依据/);
});
test("库外控件复用项目变量，操作规范依据行为、权限和字段单独推导", () => {
  const system = { name: "审片台", icons: "项目 SVG", controlHeight: 38, brand: "#12345a" };
  const component = { name: "自动降低配乐音量", anchor: "混音面板的静音设置", kind: "switch" };
  const input = { ...base, component, system };
  const p = compose(input);
  assert.equal(p.design.component.name, component.name);
  assert.equal(p.design.component.anchor, component.anchor);
  assert.match(p.design.component.gates.join(""), /当前只读/);
  assert.match(p.design.component.keyboard, /空格/);
  assert.ok(!p.design.component.states.includes("提交中"));
  const writable = compose({ ...input, access: "write", intent: "edit" });
  assert.ok(writable.design.component.states.includes("提交中"));
  assert.match(writable.design.component.gates.join(""), /失败还原/);
  const comparison = compose({
    ...input,
    intent: "analyze",
    component: { name: "配乐遮盖率", kind: "chart" },
  });
  assert.deepEqual(comparison.design.system, p.design.system);
  assert.match(comparison.design.component.gates.join(""), /缺指标口径/);
  const css = cli(["-", "--css"], JSON.stringify(input));
  assert.equal(css.status, 0);
  assert.match(css.stdout, /--control-h: 38px;/);
  assert.match(css.stdout, /--brand: #12345a;/);
  assert.doesNotMatch(css.stdout, /自动降低/);
});
test("拒绝异常组件类型、样式注入和未知样式键", () => {
  for (const system of [
    { ink: "red;position:fixed" },
    { unexpected: "abc" },
    { controlHeight: -1 },
    { space: 0 },
  ]) {
    assert.throws(() => compose({ ...base, system: { name: "业务台", ...system } }));
  }
  for (const kind of ["constructor", "button2", ["switch"], null])
    assert.throws(() => compose({ ...base, component: { name: "标记变更", kind } }));
});
test("没有媒体证据的软件项目沿用原工作区，不因有版本号进入视频编辑", () => {
  const p = compose({
    ...base,
    fields: { project: "工程", version: "版本" },
    system: {
      name: "研发平台",
      canvas: "#151515",
      surface: "#222222",
      ink: "#ffffff",
      muted: "#cccccc",
    },
  });
  assert.equal(p.template, null);
  assert.equal(p.palette.mode, "dark");
  assert.equal(p.design.system.name, "研发平台");
});

test("所有内置交互和库外组件都收到按行为划分的边界与状态规范", () => {
  const { kinds } = require("../saas-ui-composer/scripts/component.js");
  const rules = new Set();
  for (const kind of Object.keys(kinds)) {
    const p = compose({ ...base, component: { name: "未收录的控件", kind } });
    const { spacing, states } = p.design.component;
    assert.match(spacing, /常态.*自身的高亮边界.*父层留白.*悬停.*键盘聚焦.*按下.*选中/);
    assert.ok(states.includes("按下"));
    assert.ok(describe(p).includes(spacing));
    rules.add(spacing);
  }
  assert.equal(rules.size, Object.keys(kinds).length);
});

test("同一色板下按实际模块、权限和字段决定排版与验收", () => {
  const { templates } = require(script);
  const same = { theme: "production", access: "read" };
  const queue = plan("triage", { deadline, stage }, same);
  const board = plan("advance", { stage }, same);
  assert.equal(queue.pageLayout.mode, "queue");
  assert.doesNotMatch(queue.pageLayout.verify, /草稿/);
  assert.match(
    plan("triage", { deadline, stage }, { ...same, access: "write" }).pageLayout.verify,
    /草稿/,
  );
  assert.match(board.pageLayout.alignment, /首卡起点/);
  assert.equal(plan("advance", {}, same).pageLayout.mode, "table");
  const fromScene = (name, intent, extra = {}) =>
    compose({ ...templates[name], ...same, intent, ...extra }).pageLayout;
  assert.equal(fromScene("hiring", "browse").mode, "jobs");
  assert.equal(fromScene("hiring", "advance").mode, "profiles");
  assert.equal(fromScene("hiring", "advance", { volume: "large" }).mode, "table");
  const { end: omitted, ...dates } = templates.hiring.fields;
  assert.equal(fromScene("hiring", "schedule", { fields: dates }).mode, "dates");
  assert.equal(fromScene("studio", "browse").mode, "music");
  assert.equal(fromScene("studio", "edit").mode, "track");
  assert.equal(fromScene("production", "triage").mode, "table");
  assert.equal(fromScene("commerce", "browse").mode, "ranking");
});

test("主导航中的操作记录使用列表页，授权仍由简报提供", () => {
  const audit = plan("lookup", { time: "发生时间" }, { entity: "操作记录" });
  assert.equal(audit.permission, "read");
  assert.equal(audit.admin.reference.page, "log");
  assert.match(audit.pageLayout.verify, /展开中间行/);
  assert.match(describe(audit), /独立列表页/);
  assert.ok(audit.components.includes("时间排序"));
  assert.ok(audit.components.includes("行内详情"));
  assert.equal(audit.components.includes("行详情栏"), false);
  assert.equal(plan("lookup", {}, { entity: "审计日志" }).components.includes("时间排序"), false);
});

test("角色权限使用模块矩阵，普通表单和业务详情不继承权限示例", () => {
  const check = plan("lookup", {}, { entity: "角色与权限" });
  assert.equal(check.admin.reference.page, "access");
  assert.equal(check.pageLayout.mode, "matrix");
  assert.ok(check.components.includes("权限矩阵"));
  assert.ok(!check.components.includes("变更复核"));
  assert.match(check.admin.placement, /只读/);
  assert.ok(plan("edit", {}, { entity: "角色", access: "review" }).components.includes("变更复核"));
  assert.match(plan("edit", {}).admin.placement, /单步/);
  const domain = plan("lookup", { order: "单号" }, { entity: "订单", goal: "核对操作记录" });
  assert.equal(domain.admin.reference, undefined);
  assert.equal(domain.admin.entry, "orders");
});

test("同一任务按可用进度数据切换等待方式，不改项目规格或凭空授予操作", () => {
  const component = { kind: "loading", name: "片段合成进度" };
  const options = { component, system: { name: "制作台", brand: "#1b51b2", controlHeight: 35 } };
  const planWith = (fields) => plan("lookup", fields, options);
  const counted = planWith({ completed: "已完成片段数", total: "本批片段数" });
  assert.equal(counted.design.component.loading.mode, "measured");
  assert.match(describe(counted), /已完成片段数/);
  assert.match(describe(counted), /orbit\.html\?tool=loading/);
  for (const partial of [
    {},
    { total: "本批片段数" },
    { completed: "当前分段" },
    { completed: "总数", total: "总数" },
  ]) {
    const pending = planWith(partial);
    assert.equal(pending.design.component.loading.mode, "indeterminate");
    assert.deepEqual(pending.design.system, counted.design.system);
    assert.equal(pending.permission, "read");
    assert(!pending.design.component.states.includes("提交中"));
  }
});

test("新增控件按行为匹配可操作示例，维持只读限制和默认值", () => {
  for (const [kind, example, mode] of [
    ["tag", "actions", "inline"],
    ["command", "actions", "inline"],
    ["import", "imports", "indeterminate"],
    ["batch", "batch", "indeterminate"],
    ["collection", null, "skeleton"],
    ["media", null, "buffering"],
  ]) {
    const p = plan("lookup", {}, { component: { name: "素材校对", kind } });
    const c = p.design.component;
    assert.equal(c.example, example);
    assert.equal(c.loading.mode, mode);
    assert.match(c.gates.join(""), /只读/);
    if (example) assert.ok(describe(p).includes("?tool=" + example));
  }
});

test("按组件操作和名称定位实例，链接不能改变权限", () => {
  for (const [name, kind, link] of [
    ["订单价格区间", "range", "precision&item=pk-price"],
    ["预约时段", "collection", "choice&item=ck-book"],
    ["二次确认开关", "switch", "flow&item=fk-guard"],
    ["二次确认开关", "collection", null],
    ["断点续传", "loading", "loading&item=ld-resume"],
    ["三态复选", "batch", "tactile&item=tk-steps"],
    ["按住确认", "command", "tactile&item=tk-hold"],
    ["分时点阵", "collection", null],
  ]) {
    const p = plan("lookup", {}, { component: {name,kind} });
    assert.equal(p.design.component.example, link);
    assert.match(p.design.component.gates.join(""), /只读/);
    if(link) assert.ok(describe(p).includes("?tool="+link));
  }
});

test("排班区间、单日清单与剪辑轨道按不同证据反馈", () => {
  const vehicle = plan("schedule", { start, end, group: "车牌" }, { access: "write" });
  assert.equal(vehicle.design.motion.signal, "interval");
  assert.match(vehicle.design.motion.feedback, /同一资源的重叠/);
  assert.match(vehicle.design.motion.verify, /恢复原排期/);
  assert.doesNotMatch(describe(vehicle), /播放|轨道|版本|时间码|片段/);
  const mine = plan("schedule", { start, end, owner, group: owner }, { scope: "self" });
  assert.equal(mine.design.motion.signal, "interval");
  assert.doesNotMatch(mine.design.motion.feedback, /资源|预览|改排期/);
  const point = plan("schedule", { start }, { component: { kind: "timeline", name: "预约" } });
  assert.notEqual(point.design.motion.signal, "interval");
  assert.doesNotMatch(point.design.motion.feedback, /播放|轨道|时间码|片段/);
  const clip = compose({ ...require(script).templates.studio, intent: "edit" });
  assert.equal(clip.design.motion.signal, "scrub");
  assert.match(clip.design.motion.feedback, /播放/);
});

test("分组动效和场景链接沿用实际可见分组，变化趋势须有观测依据", () => {
  const chart = (fields, scope = "self") =>
    plan("analyze", fields, { scope, component: { kind: "chart", name: "统计" } }).design.motion;
  for (const fields of [{ metric }, { metric, group: owner, owner }, { time, stage }]) {
    const m = chart(fields);
    assert.equal(m.signal, "static");
    assert.equal(m.durationMs, 0);
    assert.equal(m.scene, null);
    assert.doesNotMatch(m.feedback, /首次可见/);
  }
  assert.equal(chart({ metric, stage }).signal, "group");
  assert.match(chart({ metric, stage }).feedback, /首次可见/);
  const mine = chart({ metric, time, owner, group: owner });
  assert.equal(mine.signal, "cursor");
  assert.match(mine.feedback, /首次可见/);
  for (const value of [mine, chart({ metric, stage })]) {
    assert.match(value.feedback, /逐位滚入/);
    assert.match(value.reduced, /省略入场/);
  }
  assert.equal(mine.scene, null);
  assert.equal(chart({ metric, time, owner }, "permitted").scene, "revenue");
  assert.equal(chart({ metric, time, stage }).scene, "revenue");
});

for (const [layout, scene, signal] of [
  ["space", "space", "adjust"],
  ["allocation", "cash", "estimate"],
]) {
  const fields = cases.find(([, , name]) => name === layout)[1];
  test(layout + " 按权限选择观察、调节与复核，缺任意关键字段时不推导调节范围", () => {
    const read = plan("edit", fields);
    assert.equal(read.layout, layout);
    assert.equal(read.design.motion.signal, "selection");
    assert.equal(read.design.component.kind, "collection");
    assert.doesNotMatch(read.components.join("") + read.wide + read.mobile, /步进|调节|试算|上调/);
    assert.match(describe(read), /示例操作不代表项目权限/);
    for (const access of ["write", "review"]) {
      const p = plan("edit", fields, { access });
      assert.equal(p.permission, access);
      assert.equal(p.design.motion.scene, scene);
      assert.equal(p.design.motion.signal, signal);
      assert.equal(p.design.component.kind, "range");
      assert.match(p.design.component.keyboard, /方向键/);
      assert.match(p.design.component.gates.join(""), /步长/);
      assert.ok(p.design.motion.reduced && p.design.motion.verify);
      if (access === "review") assert.match(p.components.join(""), /复核/);
      for (const key of Object.keys(fields)) {
        const partial = { ...fields };
        delete partial[key];
        const short = plan("edit", partial, { access });
        assert.equal(short.layout, "form", key);
        assert.equal(short.permission, "read", key);
        assert.ok(short.warnings.length, key);
        assert.equal(short.design.motion.scene, null, key);
        assert.notEqual(short.design.motion.signal, "commit", key);
        assert.doesNotMatch(short.components.join(""), /调节|试算|提交|复核|保存/);
      }
    }
    if (layout === "allocation") {
      const mine = plan(
        "edit",
        { ...fields, owner: fields.group },
        { scope: "self", access: "write" },
      );
      assert.equal(mine.permission, "read");
      assert.equal(mine.design.motion.scene, null);
    }
  });
}

test("任务动效只按有效计数展示进度，不用动画时长模拟成功", () => {
  const options = { component: { kind: "loading", name: "导入进度" } };
  const motion = (fields) => plan("lookup", fields, options).design.motion;
  assert.equal(motion({ completed: "已导入", total: "总数" }).signal, "progress");
  for (const fields of [{}, { total: "总数" }, { completed: "总数", total: "总数" }]) {
    const m = motion(fields);
    assert.equal(m.signal, "pending");
    assert.equal(m.durationMs, 0);
    assert.match(m.reduced, /静态/);
  }
});

test("根据数据和权限分配局部反馈，避免整页套用同一效果", () => {
  const loading = (fields) => plan("lookup", fields, { component: { name: "阶段进度", kind: "loading" } });
  const measured = loading({ completed: "已处理", total: "待处理总数" });
  assert.match(measured.design.component.treatment, /同源/);
  assert.match(describe(loading({})), /视觉层次 · 只在等待区/);
  const component = { name: "回执开关", kind: "switch" };
  const read = plan("lookup", {}, { component });
  const write = plan("lookup", {}, { component, access: "write" });
  assert.equal(read.design.component.example, write.design.component.example);
  assert.doesNotMatch(read.design.component.treatment, /等待时保持命中区/);
  assert.match(write.design.component.treatment, /重试/);
  assert.equal(read.design.system.name, write.design.system.name);
});

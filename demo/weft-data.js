// Fictional project data. Calendar arithmetic uses UTC dates, never local midnights.
const WeftData = (() => {
  "use strict";
  const TODAY = "2026-09-15";
  const DAY = 86400000;
  const stamp = date => {
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return NaN;
    const value = Date.parse(date);
    return Number.isFinite(value) && iso(value) === date ? value : NaN;
  };
  const iso = value => new Date(value).toISOString().slice(0, 10);
  const weekday = value => [1, 2, 3, 4, 5].includes(new Date(value).getUTCDay());
  function shift(date, count) {
    const next = stamp(date) + count * DAY;
    return Number.isInteger(count) && next >= Date.parse("0001-01-01") && next <= Date.parse("9999-12-31")
      ? iso(next) : "";
  }
  function days(start, end) {
    const last = stamp(end), result = [];
    for (let d = stamp(start); d <= last; d += DAY) result.push(iso(d));
    return result;
  }
  const workdays = (start, end) => days(start, end).filter(date => weekday(Date.parse(date)));

  // Load cells need the same denominator for every day, without walking the
  // whole interval per cell. Count full weeks and only inspect the remainder.
  function duration(start, end) {
    const a = stamp(start), b = stamp(end);
    if (!(a <= b)) return 0;
    const count = (b - a) / DAY + 1;
    let n = 5 * Math.floor(count / 7);
    for (let i = 0; i < count % 7; i++) if (weekday(a + i * DAY)) n++;
    return n;
  }

  function seed() {
    const people = [
      ["林清", "项目负责人"], ["江野", "品牌设计师"], ["许棠", "内容策划"],
      ["陈屿", "前端工程师"], ["周朔", "产品经理"], ["沈禾", "市场运营"]
    ].map(([name, role], i) => ({id: "u" + (i + 1), name, role, capacity: 8}));
    const date = d => "2026-09-" + String(d).padStart(2, "0");
    const projects = [
      {id: "p1", name: "山野来信 · 秋季上新", end: date(25), members: people.map(p => p.id),
        description: "围绕轻量背包和防风外套，完成秋季徒步系列的视觉、专题页和开售准备。"},
      {id: "p2", name: "微屿 · 民宿预订改版", end: date(24), members: ["u1", "u2", "u4", "u5", "u6"],
        description: "从选房到入住确认，缩短海岛民宿的移动预订流程。"},
      {id: "p3", name: "空谷 · 城市影展", end: date(30), members: ["u1", "u2", "u3", "u6"],
        description: "为三个放映空间安排秋季纪录片展映、导演对谈和观众招募。"}
    ];
    const tasks = [];
    function series(project, prefix) {
      const key = n => prefix + "-" + n;
      return (num, title, group, status, owner, start, end, hours, priority, deps, description, steps, count, note) => {
        const checks = steps.split("|").map((text, i) => ({text, done: status === "done" || i < count}));
        const comments = note ? [{author: people[note[0]-1].name, time: "09/" + note[1], text: note[2]}] : [];
        tasks.push({id: key(num), project, title, description, group, status, owner: "u" + owner,
          start: date(start), end: date(end), hours, priority, deps: deps.map(key), checks, comments});
      };
    }
    const outdoor = series("p1", "SN");
    outdoor(101, "确认秋季首发款与定价", 3, "done", 1, 7, 8, 8, "高", [],
      "锁定首发颜色、容量与门店零售价，给商品组同步最终款号。", "核对款号|确认定价|同步商品组", 3,
      [6, "08 15:10", "首发保留松针绿、砂岩白两色，补货单按这个版本走。"]);
    outdoor(102, "山径图形与配色规范", 0, "done", 2, 7, 9, 18, "中", [],
      "从山径等高线提炼秋季图案，为海报、详情页和吊牌交付矢量文件。", "绘制等高线|校准印刷色|打包源文件", 3);
    outdoor(103, "竹岭徒步外景拍摄", 1, "done", 3, 8, 10, 18, "高", [],
      "拍摄背负系统、侧袋取水和雨后登顶三个场景，补齐竖版素材。", "确认场地|完成实拍|归档原片", 3,
      [3, "10 17:42", "最后一组广角镜头已补拍，横竖版都在原片目录。"]);
    outdoor(104, "接入商品与库存接口", 2, "done", 4, 9, 11, 15, "高", [101],
      "对齐商品款号和仓库可售库存，售罄时关闭购买入口。", "对齐规格字段|联调库存|测试售罄", 3);
    outdoor(105, "门店首批配货清单", 3, "done", 6, 9, 10, 10, "中", [101],
      "按门店样衣尺码和往年销量拆分首批配货。", "收齐门店需求|确认仓库配额", 2);

    outdoor(106, "轻量背包主视觉定稿", 0, "review", 2, 10, 14, 18, "高", [102],
      "核对松针绿背包在浅色背景上的轮廓，为专题页交付桌面与移动端首图。", "修整肩带边缘|检查移动端裁切|确认终稿", 2,
      [1, "14 16:40", "竖版的登山杖靠近标题，请留出一行字的位置再给我看一版。"]);
    outdoor(107, "三条轻徒步路线手册", 1, "review", 3, 11, 15, 12, "中", [103],
      "按路程由短到长编排路线和实拍图，为每条路线配一张装备清单。", "整理路线|补齐图注|核对里程", 2,
      [6, "15 09:20", "竹岭环线请从南入口起算，和线下活动一致。"]);
    outdoor(108, "下单转化埋点方案", 2, "review", 5, 14, 15, 8, "中", [104],
      "确认首图点击、切换规格、加入购物车和下单成功的事件口径。", "确认事件字段|排查重复上报", 1);
    outdoor(109, "会员预售权益核对", 3, "review", 6, 11, 15, 12, "高", [105],
      "核对会员提前购的时间、赠品门槛和库存上限。", "核实赠品数量|确认会员名单|复核叠加规则", 2,
      [1, "14 11:15", "请补充赠品领完后会员端的提示文案。"]);

    outdoor(110, "门店橱窗海报与吊旗", 0, "doing", 2, 15, 17, 21, "中", [102],
      "将山径图形延展成门店橱窗和窄幅吊旗两套印刷稿。", "确认尺寸|排版横竖两版|输出打样稿", 1);
    outdoor(111, "秋季上新专题页", 2, "doing", 4, 14, 17, 24, "高", [104],
      "完成路线推荐、颜色切换和一键加购，预留主视觉替换位。", "搭建页面骨架|接入商品数据|验证一键加购|适配小屏", 2,
      [4, "15 09:35", "已接入两款新品。林清，请确认门店自提是否也在首版开放。"]);
    outdoor(112, "剪辑 30 秒山径短片", 1, "doing", 3, 15, 18, 20, "高", [103],
      "用林间脚步声衔接三段徒步场景，交付竖版短片和静音字幕版。", "挑选镜头|完成粗剪|混音与字幕|输出双版本", 1,
      [2, "15 10:05", "片尾的山径标志用单色版，留两秒定格。"]);
    outdoor(113, "联名徒步店体验日排班", 3, "doing", 6, 14, 16, 12, "低", [],
      "和两家合作门店约定体验日分工，留出设备布置时间。", "确认活动场次|分配讲解员|通知门店", 1);

    outdoor(114, "整理新品客服问答", 1, "todo", 1, 16, 18, 9, "中", [],
      "汇总背负尺寸、防雨罩和退换货的常见问题，生成门店速查版。", "汇总问题|核实产品参数|发给客服", 0);
    outdoor(115, "专题页联调与验收", 2, "todo", 5, 18, 21, 12, "高", [111, 106],
      "替换正式首图，走查首屏加载、规格切换和售罄提示，留存验收截图。", "替换正式首图|走查购买路径|交付验收记录", 0,
      [5, "15 10:30", "排期留了两个工作日，等主视觉和专题页一起交付。"]);
    outdoor(116, "开售倒计时海报", 0, "todo", 2, 18, 21, 10, "低", [110],
      "沿用橱窗海报的构图，制作开售前三天的社交媒体配图。", "替换日期|导出方图与竖图", 0);
    outdoor(117, "开售前全链路演练", 3, "todo", 1, 22, 23, 10, "高", [115],
      "联合仓库与客服从加购走到取消订单，记录库存回补时间。", "准备演练账号|模拟下单|核对库存回补", 0);
    outdoor(118, "全渠道开售与首日复盘", 3, "todo", 6, 24, 25, 12, "高", [117],
      "确认门店与线上同步开售，次日复盘各渠道转化与缺货款。", "发布开售通知|核对渠道数据|整理首日复盘", 0);

    const stay = series("p2", "IS");
    stay(201, "梳理取消预订原因", 3, "done", 6, 7, 8, 8, "中", [],
      "抽取近期取消订单的反馈，归类费用、房型和交通问题。", "汇总访谈|标注原因", 2);
    stay(202, "重绘房型选择流程", 2, "done", 5, 9, 11, 15, "高", [201],
      "对齐日期、同住人和价格字段，补上无可订房型时的替代路径。", "整理字段|验证原型", 2);
    stay(203, "海景房详情页设计", 0, "review", 2, 14, 15, 6, "中", [202],
      "突出窗外朝向和实际床宽，将同类房型的差异放在图集下方。", "排布图集|复核大字模式", 1,
      [5, "15 10:10", "海景房的窗户朝西，已补充日落实拍图。"]);
    stay(204, "房态日历价格联动", 2, "doing", 4, 15, 18, 16, "高", [202],
      "切换入住日期时按晚展示价格，房态变化后保留可用日期。", "展示分日价格|处理不可订日期|测试跨月", 1);
    stay(205, "到店指引双语校对", 1, "doing", 1, 14, 16, 12, "低", [],
      "确认渡轮码头和夜间接驳的中英文地名。", "核对码头|核对时刻表", 1);
    stay(206, "预订流程回归测试", 2, "todo", 5, 21, 22, 10, "高", [203, 204],
      "用单人和家庭订单验证从选房到确认入住的全过程。", "单人订单|家庭订单|退订测试", 0);
    stay(207, "前台试用培训", 3, "todo", 6, 23, 24, 6, "中", [206],
      "用演示订单向岛上两班前台展示改版后的入住流程。", "准备演示|记录问题", 0);

    const film = series("p3", "FF");
    film(301, "锁定三个放映场地", 3, "done", 1, 9, 11, 12, "高", [],
      "核对放映规格、座位数量与散场路线。", "确认场地|归档场租凭证", 2);
    film(302, "导演对谈提纲", 1, "review", 3, 14, 15, 4, "低", [],
      "围绕城市声景与档案素材整理提问顺序。", "整理问题|发给主持人确认", 1);
    film(303, "影展场刊版式", 0, "doing", 2, 14, 18, 10, "中", [301],
      "用三种页眉区分放映地点，重点展示无障碍场次。", "设计网格|对齐场次表|检查出血", 1);
    film(304, "观众报名和候补规则", 3, "doing", 1, 15, 17, 9, "中", [301],
      "按场馆容量约定候补顺序和最晚入场时间。", "确定名额|确认退票规则", 1);
    film(305, "完成片目导赏文案", 1, "todo", 3, 21, 23, 18, "中", [302],
      "为六部纪录片各写一段不剧透的观影提示。", "写导赏|核对片名|确认授权", 0);
    film(306, "场刊合版送印", 0, "todo", 2, 24, 25, 8, "高", [303, 305],
      "核对最终放映场次和文字页，打样后发印厂。", "输出印刷稿|复核样张", 0);
    film(307, "首映签到与问卷回收", 3, "todo", 6, 28, 30, 15, "高", [304],
      "安排三个场馆的签到台和匿名反馈问卷。", "分配志愿者|布置签到台|汇总问卷", 0);
    return {projects, people, tasks};
  }

  const blocked = (db, task) => task.deps.map(id => db.tasks.find(t => t.id === id && t.project === task.project))
    .filter(t => t && t.status !== "done");

  // Capacity is shared across projects. Planned effort includes finished work and
  // is distributed across weekdays only, without rounding the individual shares.
  function load(db, owner, date) {
    if (!weekday(stamp(date))) return {hours: 0, capacity: 0, tasks: []};
    const capacity = db.people.find(p => p.id === owner)?.capacity;
    const tasks = db.tasks.filter(t => t.owner === owner && t.start <= date && t.end >= date);
    const hours = tasks.reduce((sum, t) => sum + t.hours / duration(t.start, t.end), 0);
    return {hours, capacity: Number.isFinite(capacity) ? capacity : null, tasks};
  }

  function nextWorkday(after) {
    let date = shift(after, 1);
    while (date && !weekday(stamp(date))) date = shift(date, 1);
    return date;
  }

  // Compute the full proposal before the user confirms. Affected successors
  // keep their original workday count, even across weekends and shared joins.
  function plan(db, task) {
    if (!task?.id || !task.title?.trim()) return {error: "请填写任务名称。"};
    const project = db.projects.find(p => p.id === task.project);
    const old = db.tasks.find(t => t.id === task.id);
    if (!project || (old && old.project !== task.project)) return {error: "任务与项目不匹配。"};
    if (!project.members.includes(task.owner) || !db.people.some(p => p.id === task.owner))
      return {error: "请选择项目内的负责人。"};
    if (!["todo", "doing", "review", "done"].includes(task.status)) return {error: "请选择任务状态。"};
    if (!Number.isFinite(task.hours) || task.hours <= 0) return {error: "计划工时必须大于 0。"};
    if (!duration(task.start, task.end)) return {error: "请检查起止日期，排期至少包含一个工作日。"};
    if (!Array.isArray(task.deps)) return {error: "请检查前置任务。"};

    const candidate = {...task, title: task.title.trim(), deps: [...new Set(task.deps)]};
    const tasks = old ? db.tasks.map(t => t.id === task.id ? candidate : t) : [...db.tasks, candidate];
    const local = new Map(tasks.filter(t => t.project === project.id).map(t => [t.id, t]));
    if (candidate.deps.some(id => !local.has(id))) return {error: "只能关联当前项目中存在的前置任务。"};

    // Topological order is independent of board sorting. Check for cycles
    // before comparing dates so a cycle cannot masquerade as a timing issue.
    const order = [], visiting = new Set(), visited = new Set();
    function visit(t) {
      if (visited.has(t.id)) return true;
      if (visiting.has(t.id)) return false;
      visiting.add(t.id);
      for (const id of t.deps) if (!local.has(id) || !visit(local.get(id))) return false;
      visiting.delete(t.id);
      visited.add(t.id);
      order.push(t);
      return true;
    }
    for (const t of local.values()) if (!visit(t)) return {error: "存在循环依赖或失效的前置任务，请重新选择。"};

    const changes = new Map([[task.id, candidate]]), moves = [];
    for (const t of order) {
      const direct = t === candidate;
      if (!direct && !t.deps.some(id => changes.has(id))) continue;
      const deps = t.deps.map(id => changes.get(id) || local.get(id));
      const pending = deps.find(d => d.status !== "done");
      if (t.status !== "todo" && pending) return {error: direct
        ? "前置任务「" + pending.title + "」未完成，暂时无法推进。"
        : "后续任务「" + t.title + "」已开始，请先将其退回待开始。"};
      const last = deps.reduce((latest, d) => d.end > latest ? d.end : latest, "");
      if (last < t.start) continue;
      if (direct) return {error: "前置任务排期至 " + last + "，请从次日或之后开始。"};
      if (t.status !== "todo") return {error: "后续任务「" + t.title + "」已开始，无法自动改期。"};
      const start = nextWorkday(last);
      let end = start;
      for (let n = duration(t.start, t.end); n > 1 && end; n--) end = nextWorkday(end);
      if (!end) return {error: "后续任务超出有效日期范围。"};
      changes.set(t.id, {...t, start, end});
      moves.push({id: t.id, start, end});
    }
    const next = {...db, tasks: tasks.map(t => changes.get(t.id) || t)};
    const overloads = [];
    const seen = new Set();
    // Only days receiving work from this edit can acquire new overloads.
    for (const t of changes.values()) {
      for (const date of workdays(t.start, t.end)) {
        const key = t.owner + "/" + date;
        if (seen.has(key)) continue;
        seen.add(key);
        const {hours, capacity} = load(next, t.owner, date);
        if (capacity != null && hours > capacity + 1e-9 && hours > load(db, t.owner, date).hours + 1e-9)
          overloads.push({owner: t.owner, date, hours, capacity});
      }
    }
    overloads.sort((a, b) => a.date.localeCompare(b.date) || a.owner.localeCompare(b.owner));
    return {tasks: next.tasks, moves, overloads};
  }

  return {TODAY, seed, days, workdays, shift, blocked, load, plan};
})();
if (typeof module !== "undefined" && module.exports) module.exports = WeftData;

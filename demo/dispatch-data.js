// Fictional Hangzhou depot network. Minutes after midnight within a single demo day.
const depots = [
  ["west", "西湖转运仓", "西湖", "西湖区 · 紫金港路", "周言", 8],
  ["north", "拱墅分拨中心", "拱墅", "拱墅区 · 康桥路", "陈沐", 12],
  ["east", "钱塘物流园", "钱塘", "钱塘区 · 江东大道", "江程", 18],
  ["south", "萧山配送中心", "萧山", "萧山区 · 通惠路", "李岚", 10],
  ["center", "滨江集配站", "滨江", "滨江区 · 江虹路", "沈远", 7],
].map(([id, name, short, address, owner, docks]) => ({ id, name, short, address, owner, docks }));
const depot = (id) => depots.find((d) => d.id === id);
const minute = (n) => String(n).padStart(2, "0");
const time = (n) => (n == null ? "—" : minute(Math.floor(n / 60)) + ":" + minute(n % 60));
const stamp = (s) => s.split(":").reduce((n, v) => n * 60 + Number(v), 0);
const kmTable = [
  [0, 16, 46, 32, 19],
  [16, 0, 36, 31, 22],
  [46, 36, 0, 29, 34],
  [32, 31, 29, 0, 14],
  [19, 22, 34, 14, 0],
];
const km = (a, b) => kmTable[depots.indexOf(depot(a))][depots.indexOf(depot(b))];
const phases = ["待调度", "待发车", "运输中", "异常", "已签收"];
const vehicleTypes = { 1500: "4.2 米厢车", 3000: "5.2 米厢车", 5000: "6.8 米厢车", 9000: "9.6 米厢车" };
const historyDays = [
  ["06/12", 31, 30],
  ["06/13", 28, 25],
  ["06/14", 35, 33],
  ["06/15", 32, 31],
  ["06/16", 39, 36],
  ["06/17", 36, 35],
];
function initialData() {
  const fleet = [
    ["7K268", "沈嘉明", 0, 5000],
    ["6A913", "陆子衡", 1, 3000],
    ["3D621", "周海", 3, 5000],
    ["F5021", "徐志远", 2, 9000],
    ["B2758", "张晨", 4, 1500],
    ["V9305", "吴敏", 1, 3000],
    ["5J613", "林涛", 2, 5000],
    ["D2951", "杨波", 0, 5000],
    ["G0987", "许清", 2, 9000],
    ["6L301", "陈铭", 1, 5000],
    ["S7902", "钟立", 3, 3000],
    ["C1203", "马远", 4, 1500],
    ["M6091", "顾俊", 0, 3000],
    ["Q5970", "唐一帆", 4, 5000],
    ["9T691", "何畅", 3, 5000],
    ["E2067", "方安", 1, 9000],
    ["N2397", "邱东", 2, 1500],
    ["V9718", "王聪", 4, 3000],
  ].map(([code, driver, d, max], i) => ({
    plate: "浙A·" + code,
    driver,
    home: depots[d].id,
    max,
    service: i === 16,
    rest: i === 17,
    phone: "1" + [38, 39, 50, 86][i % 4] + " **** " + (6317 + i * 37),
    years: 3 + ((i * 7) % 10),
  }));
  const clients = [
    "禾川生鲜",
    "栖岸家居",
    "西泠文创",
    "知味食品",
    "云杉电子",
    "木棉服饰",
    "明湖商贸",
    "青禾零售",
  ];
  const goods = [
    "常温食品",
    "家居用品",
    "文具礼盒",
    "包装食品",
    "电子元件",
    "服装箱包",
    "日用百货",
    "零售商品",
  ];
  // origin, destination, vehicle, load kg, deadline, progress %, issue and operating detail
  const jobs = [
    [0, 2, 0, 3450, 910, 64, "线路拥堵", "绕城东线通行缓慢，预计晚到 18 分钟。请复核收货时窗。"],
    [1, 4, 1, 2230, 935, 36, "定位中断", "车载终端已离线 12 分钟，核实司机位置。"],
    [3, 1, 2, 4100, 960, 47, "车辆故障", "车辆在服务区等待检修，需要安排同级运力接驳。"],
    [2, 3, 3, 6700, 950, 78],
    [4, 0, 4, 820, 935, 55],
    [1, 2, 5, 1780, 975, 23],
    [2, 1, 6, 3100, 1010, 0],
    [0, 3, 7, 4600, 1020, 0],
    [1, 3, null, 3250, 955, 0],
    [2, 0, null, 7600, 970, 0],
    [3, 4, null, 1840, 1025, 0],
    [4, 1, null, 1160, 1050, 0],
    [0, 2, null, 2470, 1080, 0],
  ];
  const orders = jobs.map(([a, b, j, kg, due, progress, issue, note], i) => ({
    id: "XC0618" + (1038 - i),
    from: depots[a].id,
    to: depots[b].id,
    client: clients[(i + 4) % 8],
    goods: goods[(i + 4) % 8],
    kg,
    due,
    progress,
    issue,
    note,
    plate: fleet[j]?.plate || "",
    status: issue ? "异常" : j == null ? "待调度" : progress ? "运输中" : "待发车",
    created: i < 8 ? 665 + i * 10 : 814 + (i - 8) * 8,
    start: progress ? 805 + i * 5 : null,
    reported: issue ? 866 - i * 7 : null,
  }));
  // Forecast snapshots are only available for the vehicle with a working terminal.
  orders[0].delays = [
    [836, 3],
    [841, 5],
    [846, 4],
    [851, 8],
    [856, 12],
    [861, 13],
    [866, 18],
  ];
  const origins = [2, 1, 2, 3, 0, 1, 4, 2, 1, 3, 2, 0, 1, 2, 4, 1, 0, 3, 2, 1, 3, 2, 1, 4, 2];
  for (let i = 0; i < 25; i++) {
    const j = (i + 4) % 16,
      from = depots[origins[i]].id,
      to = depots[(origins[i] + 1 + (i % 4)) % 5].id,
      end = 740 - 5 * i;
    orders.push({
      id: "XC0618" + (1025 - i),
      client: clients[i % 8],
      goods: goods[i % 8],
      from,
      to,
      kg: Math.floor(fleet[j].max * (0.48 + (i % 6) * 0.08)),
      due: end + (i === 3 ? -9 : 15),
      progress: 100,
      plate: fleet[j].plate,
      status: "已签收",
      created: end - 110,
      start: end - 72,
      end,
      receiver: ["吴经理", "陈女士", "叶先生", "秦主管"][i % 4],
      checked: i > 4,
    });
  }
  const events = orders
    .flatMap((o) => [
      {
        at: o.created,
        by: "业务系统",
        action: "运单录入",
        target: o.id,
        text: o.client + " · " + o.goods,
      },
      ...(o.plate
        ? [{ at: o.created + 6, by: "林悦", action: "派车", target: o.id, text: o.plate }]
        : []),
      ...(o.start
        ? [
            {
              at: o.start,
              by: "司机端",
              action: "发车",
              target: o.id,
              text: o.plate + " 从" + depot(o.from).name + "发车",
            },
          ]
        : []),
      ...(o.issue
        ? [{ at: o.reported, by: "监控系统", action: o.issue, target: o.id, text: o.note }]
        : []),
      ...(o.end
        ? [
            {
              at: o.end,
              by: "司机端",
              action: "签收",
              target: o.id,
              text: o.receiver + " · " + depot(o.to).name,
            },
          ]
        : []),
      ...(o.checked
        ? [{ at: o.end + 12, by: "林悦", action: "回单核验", target: o.id, text: "核验通过" }]
        : []),
    ])
    .sort((a, b) => b.at - a.at);
  return { fleet, orders, events, tick: 870 };
}
const storageKey = "saas-ui.dispatch.demo.1";
function loadShift() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(data?.orders) && Array.isArray(data.fleet) && Array.isArray(data.events))
      return data;
  } catch {}
  return initialData();
}
let db = loadShift();
const order = (id) => db.orders.find((o) => o.id === id);
const vehicle = (plate) => db.fleet.find((v) => v.plate === plate);
const ordersWith = (s) => db.orders.filter((o) => o.status === s);
const running = () =>
  db.orders.filter((o) => o.status === "运输中" || o.status === "异常").sort((a, b) => a.due - b.due);
const job = (v) => db.orders.find((o) => o.plate === v.plate && o.status !== "已签收");
const availability = (v) => (v.service ? "维保中" : v.rest ? "休班" : job(v)?.status || "空闲");
const eligible = (o) =>
  db.fleet
    .filter((v) => availability(v) === "空闲" && v.max >= o.kg)
    .sort((a, b) => km(o.from, a.home) - km(o.from, b.home) || a.max - b.max);
function record(action, target, text) {
  db.events.unshift({ at: db.tick, by: "林悦", action, target, text });
  try {
    localStorage.setItem(storageKey, JSON.stringify(db));
    return true;
  } catch {
    return false;
  }
}

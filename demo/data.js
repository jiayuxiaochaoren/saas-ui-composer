// This fixed dataset represents whole CNY amounts. Dates are business dates, not instants.
const scenarios = {
  overview: {
    name: "回款概览",
    icon: "ChartNoAxesCombined",
    person: "林清",
    team: "经营分析",
    brief: {
      role: "经营负责人",
      entity: "订阅回款",
      goal: "判断实收金额的变化，查清哪些套餐贡献了回款",
      intent: "analyze",
      fields: { metric: "实收金额合计", time: "入账日", group: "订阅套餐" },
    },
  },
  ledger: {
    name: "回款明细",
    icon: "ReceiptText",
    person: "方宁",
    team: "财务",
    brief: {
      role: "财务专员",
      entity: "回款单",
      goal: "按客户、单号和套餐逐行核对入账记录",
      intent: "lookup",
      volume: "large",
      fields: { metric: "实收金额", time: "入账日", group: "订阅套餐" },
    },
  },
  renewal: {
    name: "续费跟进",
    icon: "PhoneCall",
    person: "高悦",
    team: "客户成功",
    brief: {
      role: "客户成功专员",
      entity: "到期订阅",
      goal: "优先联系最早到期的客户并记录结果",
      intent: "triage",
      access: "write",
      fields: { deadline: "到期日", stage: "跟进状态", thread: "沟通记录" },
    },
  },
  pipeline: {
    name: "销售管道",
    icon: "Pipeline",
    person: "秦舟",
    team: "销售",
    brief: {
      role: "销售经理",
      entity: "增购商机",
      goal: "查找停滞的商机，确认下一步并更新阶段",
      intent: "advance",
      access: "write",
      fields: { stage: "销售阶段", owner: "负责人", deadline: "跟进日期", metric: "商机金额" },
    },
  },
};
scenarios.schedule = {
  name: "跟进日程",
  icon: "CalendarDays",
  person: "陈越",
  team: "客户运营",
  brief: {
    role: "客户经理",
    entity: "跟进活动",
    goal: "安排团队本周的客户沟通和会议",
    intent: "schedule",
    access: "write",
    fields: { start: "预约时间", owner: "负责人" },
  },
};
const plans = [
  { name: "企业版", color: "var(--accent)" },
  { name: "专业版", color: "var(--chart-2)" },
  { name: "基础版", color: "var(--chart-3)" },
];
const clients = [
  "云杉科技",
  "山海互联",
  "蓝鲸工作室",
  "栖木设计",
  "源点数据",
  "微澜网络",
  "织光文化",
  "动格数字",
  "方糖创意",
  "无界互动",
  "远帆咨询",
  "合页传媒",
  "松果科技",
  "知行教育",
  "轻舟软件",
  "日升制造",
  "赤道旅行",
  "春禾建筑",
  "北辰物流",
  "简墨出版",
  "立方影像",
  "新岸智造",
  "折线实验室",
  "原野空间",
];
const owners = ["秦舟", "陈越", "罗琳"];
const stages = ["需求沟通", "方案确认", "合同审批", "已签约"];
const leads = [8, 1, 3, 22, 12, 2, 17, 23, 6, 16, 19, 14].map((client, i) => ({
  client,
  stage: [0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 3][i],
  owner: owners[i % 3],
  amount: [36800, 14500, 8200, 56000, 24600, 12400, 16400, 22800, 34000, 18800, 39800, 11500][i],
  topic: ["团队扩容", "年度增购", "数据服务", "多组织授权"][i % 4],
}));
const asOf = Date.UTC(2026, 10, 30);
const dayKey = (offset) => new Date(asOf + offset * 86400000).toISOString().slice(0, 10);
const renewals = [15, 10, 11, 18, 7, 9, 21, 4].map((client, i) => ({
  client,
  days: [1, 2, 3, 5, 8, 10, 14, 18][i],
  name: ["马女士", "严先生", "顾女士", "江先生", "梁女士", "张先生", "郝女士", "柯先生"][i],
  log: [
    "财务需要更新年度报价，确认开票抬头。",
    "采购已收到续费方案，等待周会确认。",
    "下季度计划扩充 5 个席位。",
    "合同需增加服务周期说明。",
    "已申请新的采购单。",
    "等待对方确认续费预算。",
    "已预约续费回访。",
    "下月初再确认使用人数。",
  ][i],
  note: i > 5 ? "已发送续费信息，等待反馈。" : "",
}));
const dailyAmounts = [
  6100, 7400, 5500, 6800, 6900, 8700, 9800, 8500, 9300, 9900, 13200, 11700, 8600, 9100, 10700, 12500,
  12000, 9900, 10200, 9400, 11000, 12900, 10800, 11300, 11900, 14500, 11200, 10300, 12800, 13100, 7800,
  9300, 7900, 10400, 11600, 10500, 9200, 12300, 15100, 12600, 11900, 9600, 11500, 14100, 13500, 15900,
  16600, 13800, 12300, 14100, 11400, 12500, 14600, 17200, 15900, 14400, 16800, 18700, 16000, 18100,
];
const receipts = dailyAmounts
  .flatMap((total, idx) => {
    const day = idx - 59;
    const first = Math.round((total * (0.48 + 0.03 * (idx % 5))) / 10) * 10;
    const second = Math.round((total * (0.32 - 0.02 * (idx % 3))) / 10) * 10;
    return [first, second, total - first - second].map((amount, plan) => ({
      id: "RC-" + (60321 + idx * 3 + 2 - plan),
      day,
      date: dayKey(day),
      amount,
      plan,
      client: ((-day * 5) % 8) * 3 + plan,
      type: (idx + plan) % 4 === 0 ? "新购" : (idx + plan) % 3 === 0 ? "增购" : "续费",
    }));
  })
  .sort((a, b) => b.day - a.day);
const sumAmounts = (items) => items.reduce((s, x) => s + x.amount, 0);
const currency = (n) => "¥" + n.toLocaleString("zh-CN");

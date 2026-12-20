// Fictional outpatient appointments. This demo uses one fixed local day.
const Clinic = (() => {
  const now = "10:30";
  const depts = Object.freeze(["全科医学科", "内科", "儿科", "口腔科", "眼科"]);
  const actions = Object.freeze({
    add: "预约登记",
    arrive: "到诊报到",
    cancel: "取消预约",
    call: "叫号",
    recall: "重新叫号",
    return: "退回候诊",
    start: "开始接诊",
    finish: "完成接诊",
  });
  const transitions = {
    arrive: ["预约中", "候诊中"],
    cancel: ["预约中", "已取消"],
    call: ["候诊中", "已叫号"],
    recall: ["已叫号", "已叫号"],
    return: ["已叫号", "候诊中"],
    start: ["已叫号", "接诊中"],
    finish: ["接诊中", "已完成"],
  };
  const pad = (n, length = 2) => String(n).padStart(length, "0");
  const clock = (n) => pad(Math.floor(n / 60)) + ":" + pad(n % 60);

  function free(state, docId) {
    const doc = state.doctors.find((d) => d.id === docId);
    if (!doc) return [];
    const taken = new Set(
      state.visits
        .filter((v) => v.doctor === docId && v.status !== "已取消")
        .map((v) => v.time),
    );
    return doc.slots.filter((t) => t >= now && !taken.has(t));
  }

  function record(state, visit, action, time, actor) {
    state.logs.unshift({
      id: "L" + pad(state.logs.length + 1, 4),
      visit: visit.id,
      action: actions[action],
      time,
      actor,
    });
  }

  function booking(state, fields) {
    const visit = {
      id: "QH0618" + pad(state.visits.length + 1, 3),
      ...fields,
      status: "预约中",
      arrived: "",
      ticket: "",
    };
    state.visits.push(visit);
    return visit;
  }

  function add(state, { name, age, sex, doctor, time, kind } = {}) {
    if (typeof name !== "string" || !name.trim() || name.trim().length > 20)
      throw Error("请填写 1 至 20 个字的模拟姓名");
    if (!["男", "女"].includes(sex)) throw Error("请选择性别");
    if (
      !["string", "number"].includes(typeof age) ||
      !/^\d{1,3}$/.test(age) ||
      Number(age) > 120
    )
      throw Error("请填写 0 至 120 的整数年龄");
    if (!["初诊", "复诊"].includes(kind)) throw Error("请选择就诊类型");
    if (!state.doctors.some((d) => d.id === doctor))
      throw Error("请选择出诊医生");
    if (!free(state, doctor).includes(time))
      throw Error("该时段不可预约，请重新选择可用号源");
    const visit = booking(state, {
      name: name.trim(),
      age: Number(age),
      sex,
      doctor,
      time,
      kind,
      channel: "现场登记",
    });
    record(state, visit, "add", now, "林悦");
    return visit;
  }

  // Seed events and subsequent clicks follow exactly the same state transitions.
  function move(state, visit, action, time, actor) {
    if (!Object.hasOwn(transitions, action)) throw Error("未知的就诊操作");
    const [from, to] = transitions[action];
    if (visit.status !== from)
      throw Error("当前状态为" + visit.status + "，无法" + actions[action]);
    if (
      action === "call" &&
      state.visits.some(
        (v) =>
          v.doctor === visit.doctor &&
          (v.status === "已叫号" || v.status === "接诊中"),
      )
    )
      throw Error("该医生已有叫号或接诊中的患者，请先处理当前号码");
    if (action === "arrive") {
      const doctor = state.doctors.find((d) => d.id === visit.doctor);
      const prefix = "ABCDE"[depts.indexOf(doctor.dept)];
      const count = state.visits.filter((v) =>
        v.ticket.startsWith(prefix),
      ).length;
      visit.ticket = prefix + pad(count + 1, 3);
      visit.arrived = time;
    }
    visit.status = to;
    record(state, visit, action, time, actor);
    return visit;
  }

  function act(state, id, action) {
    const visit = state.visits.find((v) => v.id === id);
    if (!visit) throw Error("找不到就诊记录");
    return move(state, visit, action, now, "林悦");
  }

  // Twenty-minute slots. Empty string = off shift, dot = unbooked.
  // F finished, S in service, C called, Q waiting, P booked, X cancelled.
  const roster = [
    ["陈知远", "主治医师", "101", "FFFFFFQQ.P.P", "P.PP.P..P.."],
    ["徐晓岚", "主任医师", "102", "FFFFFSQQPP..", ""],
    ["沈清禾", "主任医师", "201", "FFFFF.CQ.PP.", "PP..PP...P."],
    ["周正阳", "副主任医师", "202", ".FFFF.QQP.PX", ""],
    ["许安宁", "副主任医师", "103", "FFFFF.SQQP.P", ".PP..P..P.."],
    ["秦明月", "主治医师", "104", "FFFFX.CQ..PP", "P..P....P.."],
    ["方景和", "主治医师", "301", "FFF.FFSQPP.P", ""],
    ["江予晴", "副主任医师", "302", ".FFF.PQQPP..", "PP..P.P...P"],
    ["谢云川", "主任医师", "303", "FFFF.X.Q.P.P", "P..P...P.X."],
    ["吴思远", "主治医师", "305", "", "P.PPP.P..P."],
  ];

  function create() {
    const state = { doctors: [], visits: [], logs: [] };
    const events = [];
    const surnames =
      "许陈刘苏李周蒋张任王沈金顾郝吴钱罗胡林徐朱赵叶唐曾夏何魏黄鲁孙";
    roster.forEach(([name, title, room, morning, afternoon], i) => {
      const dept = depts[Math.floor(i / 2)];
      const doctor = {
        id: "D" + pad(i + 1),
        name,
        dept,
        title,
        room: room + " 诊室",
        slots: [],
      };
      state.doctors.push(doctor);
      function shift(pattern, start) {
        [...pattern].forEach((code, slot) => {
          const minute = start + 20 * slot;
          doctor.slots.push(clock(minute));
          if (code === ".") return;
          const n = state.visits.length;
          const female = (n * 3) % 7 < 4;
          const suffix = female
            ? "妍宁晴悦月秋静兰莹禾柔"
            : "宇舟哲远阳凡松泽安伟毅";
          const visit = booking(state, {
            name:
              surnames[(n * 7) % surnames.length] +
              "＊" +
              suffix[n % suffix.length],
            age: dept === "儿科" ? 1 + ((n * 5) % 13) : 18 + ((n * 17) % 63),
            sex: female ? "女" : "男",
            doctor: doctor.id,
            time: clock(minute),
            channel: ["小程序", "电话预约", "小程序", "现场登记", "自助机"][
              n % 5
            ],
            kind: (n * 5) % 7 < 5 ? "初诊" : "复诊",
          });
          const at = (minute, action, actor = "林悦") =>
            events.push({ minute, visit, action, actor });
          const booked = 390 + ((n * 13) % 65);
          at(
            booked,
            "add",
            ["小程序", "自助机"].includes(visit.channel)
              ? visit.channel
              : "林悦",
          );
          if (code === "X") at(booked + 58, "cancel");
          if (code === "P" || code === "X") return;
          const arrival = Math.max(
            480,
            Math.min(630, minute - 1 - ((n * 7) % 19)),
          );
          at(arrival, "arrive");
          if (code === "Q") return;
          const call =
            code === "F"
              ? minute + (n % 4)
              : code === "C"
                ? 629 - (i % 3)
                : 614 + i;
          at(call, "call");
          if (code === "C") return;
          at(call + 1, "start", name);
          if (code === "F") at(call + 10 + (n % 6), "finish", name);
        });
      }
      shift(morning, 8 * 60);
      shift(afternoon, 14 * 60);
    });
    events.sort((a, b) => a.minute - b.minute);
    for (const { minute, visit, action, actor } of events) {
      if (action === "add") record(state, visit, action, clock(minute), actor);
      else move(state, visit, action, clock(minute), actor);
    }
    state.visits.sort((a, b) => a.time.localeCompare(b.time));
    return state;
  }

  return { date: "2026-06-18", now, depts, actions, create, free, add, act };
})();

if (typeof module !== "undefined" && module.exports) module.exports = Clinic;

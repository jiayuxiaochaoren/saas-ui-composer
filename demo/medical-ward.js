// Fictional hospital snapshot for the same local day as Clinic. Time never
// advances by itself. A planned departure is never an availability event.
const Ward = (() => {
  const now = "10:30",
    today = "06/18";
  // A clinical team can cover more than one physical ward. A transfer
  // changes the physical bed, not the doctor and team that admitted the stay.
  const teams = [
    ["内科", "内科三", "内科四", "沈清禾", "周正阳"],
    ["心血管内科", "心内一", "心内二", "顾时予", "裴清江"],
    ["呼吸内科", "呼吸一", "呼吸二", "孙恒", "叶青禾"],
    ["消化内科", "消化一", "消化二", "许向宁", "钟南溪"],
    ["普通外科", "普外一", "普外二", "何旭", "郑亦扬"],
    ["骨科", "骨科一", "骨科二", "陈为民", "林思远"],
    ["胸外科", "胸外一", "胸外二", "蒋景云", "陆新航"],
    ["泌尿外科", "泌外一", "泌外二", "谢屿", "程宗明"],
    ["妇科", "妇科一", "妇科二", "赵冬梅", "吴月晴"],
    ["产科", "产科一", "产科二", "柳依依", "曹雪琴"],
    ["儿科", "儿科一", "儿科二", "许安宁", "秦明月"],
    ["康复科", "康复一", "康复二", "周广彦", "梁佳仪"],
  ];
  const doctors = teams.flatMap((team) => team.slice(3));
  const sources = ["门诊转入", "预约入院", "现场登记"];
  const pad = (n) => String(n).padStart(2, "0");
  const hhmm = (minutes) =>
    pad(Math.floor(minutes / 60)) + ":" + pad(minutes % 60);
  function zone(ward, bedId) {
    if (!bedId) return;
    const key = ward.beds.find((b) => b.id === bedId)?.zone;
    return ward.zones.find((z) => z.id === key);
  }
  function short(ward, bedId) {
    const b = ward.beds.find((x) => x.id === bedId);
    return b ? b.room + "-" + b.number : "";
  }
  function label(ward, bedId) {
    const z = zone(ward, bedId);
    return z
      ? z.tower +
          " 号楼 · " +
          z.floor +
          " 层 · " +
          z.name +
          " · " +
          short(ward, bedId) +
          " 床"
      : "";
  }

  function log(
    ward,
    p,
    action,
    bed = "",
    time = now,
    date = today,
    actor = "林悦",
  ) {
    const entry = { date, time, action, bed, actor };
    p?.history.unshift(entry);
    if (date === today) ward.events.unshift({ ...entry, patient: p?.id || "" });
  }

  function assign(bed, status, p, time = now) {
    bed.status = status;
    bed.patient = p?.id || "";
    bed.since = time;
    bed.leave = "";
    bed.leaveDay = 0;
    bed.history.push({ time, status, patient: bed.patient });
    if (p) p.bed = bed.id;
  }

  function register(
    ward,
    { name, age, sex, doctor, source, zone = "W01" } = {},
    time = now,
    days = 0,
    seededId,
  ) {
    if (typeof name !== "string" || !name.trim() || name.trim().length > 20)
      throw Error("请填写 1 至 20 个字的模拟姓名");
    if (
      !["string", "number"].includes(typeof age) ||
      !/^\d{1,3}$/.test(age) ||
      +age > 120
    )
      throw Error("请填写 0 至 120 的整数年龄");
    const requested = ward.zones.find((z) => z.id === zone);
    if (!requested) throw Error("请选择申请病区");
    if (
      !["女", "男"].includes(sex) ||
      !requested.doctors.includes(doctor) ||
      !sources.includes(source)
    )
      throw Error("请核对性别、接收医生和登记来源");
    let id = seededId;
    if (!id) {
      do id = "ZY0618" + pad(++ward.sequence);
      while (ward.patients.some((patient) => patient.id === id));
    }
    const p = {
      id,
      name: name.trim(),
      age: +age,
      sex,
      doctor,
      source,
      dept: requested.dept,
      zone,
      time,
      days,
      status: "待分床",
      bed: "",
      history: [],
    };
    ward.patients.push(p);
    log(
      ward,
      p,
      "入院登记",
      "",
      time,
      days ? "06/" + String(19 - days).padStart(2, "0") : today,
    );
    return p;
  }

  function act(ward, action, bedId, patientId) {
    const bed = ward.beds.find((b) => b.id === bedId);
    if (!bed) throw Error("未找到该床位");
    if (action === "clean") {
      if (bed.status !== "待清洁") throw Error("当前床位无需清洁确认");
      assign(bed, "可分配");
      log(ward, null, "清洁确认", bed.id);
      return bed;
    }
    const p = ward.patients.find((x) => x.id === patientId);
    if (!p) throw Error("请选择住院记录");
    const matches = (b, status) =>
      b?.status === status && b.patient === p.id && p.bed === b.id;
    const free = bed.status === "可分配" && !bed.patient;
    switch (action) {
      case "reserve":
        if (!free || p.status !== "待分床" || p.bed)
          throw Error("仅能为待分床患者预留可分配床位");
        assign(bed, "已预留", p);
        p.status = "已预留";
        log(ward, p, "预留床位", bed.id);
        break;
      case "undo":
      case "admit":
        if (!matches(bed, "已预留") || p.status !== "已预留")
          throw Error("请核对预留人和床号");
        if (action === "undo") {
          p.status = "待分床";
          p.bed = "";
          assign(bed, "可分配");
          log(ward, p, "撤销预留", bed.id);
        } else {
          p.status = "在院";
          p.days = 1;
          assign(bed, "在住", p);
          log(ward, p, "确认收住", bed.id);
        }
        break;
      case "transfer": {
        const previous = ward.beds.find((b) => b.id === p.bed);
        if (p.status !== "在院" || !matches(previous, "在住") || !free)
          throw Error("请核对当前住院记录并选择可分配床位");
        const { leave, leaveDay } = previous;
        assign(previous, "待清洁");
        assign(bed, "在住", p);
        bed.leave = leave;
        bed.leaveDay = leaveDay;
        log(ward, p, "转床", previous.id + " → " + bed.id);
        break;
      }
      case "discharge":
        if (!matches(bed, "在住") || p.status !== "在院")
          throw Error("仅可为当前床位的在院患者办理出院");
        assign(bed, "待清洁");
        p.status = "已出院";
        p.bed = "";
        log(ward, p, "办理出院", bed.id);
        break;
      default:
        throw Error("未知的住院操作");
    }
    return p;
  }

  // Match the approved capacity model. The rows on every page are derived
  // from individual bed histories, including the reservations in those counts.
  function seedCampus(ward) {
    const available = [
      4, 1, 0, 3, 5, 2, 4, 6, 2, 7, 3, 2, 0, 1, 4, 2, 6, 4, 3, 4, 1, 0, 2, 3,
    ];
    const surnames =
      "江严傅鲍孟牛齐韩梁郭魏贺沈陈刘苏李周蒋张任王顾郝吴钱罗胡林徐朱赵叶唐曾夏何黄鲁孙";
    const suffixes = "琪禾彤晗凡悦华西宁明岚南铭琳泽维言钧怡宸璐方峰然子东竹馨";
    const used = new Set(ward.patients.map((p) => p.name));
    let cursor = 0;
    function uniqueName() {
      let name;
      do {
        const i = cursor++;
        name =
          surnames[i % surnames.length] +
          "＊" +
          suffixes[(i * 7 + Math.floor(i / surnames.length)) % suffixes.length];
      } while (used.has(name));
      used.add(name);
      return name;
    }
    for (let k = 1; k < ward.zones.length; k++) {
      const z = ward.zones[k],
        free = available[k],
        reserved = 2 - (k % 2),
        cleaning = 2 - (k % 3);
      function newStay(j, days, time) {
        const n = k * 31 + j * 17;
        const age =
          z.dept === "儿科"
            ? (n % 14) + 1
            : z.dept === "产科"
              ? (n % 16) + 23
              : (n % 56) + 20;
        return register(
          ward,
          {
            name: uniqueName(),
            age,
            sex: ["妇科", "产科"].includes(z.dept) || n % 2 ? "女" : "男",
            doctor: z.doctors[n % 2],
            source: sources[n % 3],
            zone: z.id,
          },
          time,
          days,
          "ZY06" + pad(19 - Math.max(1, days)) + (100 + k * 25 + j),
        );
      }
      for (let j = 0; j < 24; j++) {
        const b = ward.beds[24 * k + j],
          rank = (j * 7 + 5 * k) % 24;
        const early = hhmm(510 + ((j * 11 + k * 3) % 45));
        if (rank < free) {
          assign(b, "可分配", null, "00:00");
        } else if (rank < free + reserved) {
          const p = newStay(j, 0, "08:10");
          assign(b, "可分配", null, "00:00");
          assign(b, "已预留", p, early);
          p.status = "已预留";
          log(ward, p, "预留床位", b.id, early);
        } else if (rank < free + reserved + cleaning) {
          assign(b, "待清洁", null, hhmm(600 + ((j * 13 + k) % 27)));
        } else if (k % 4 === 0 && rank === 23) {
          assign(b, "停用", null, "00:00");
        } else {
          const days = 1 + ((j * 5 + k) % 11),
            p = newStay(j, days, "08:05");
          const date = p.history[0].date;
          log(ward, p, "预留床位", b.id, early, date);
          log(ward, p, "确认收住", b.id, "09:30", date, p.doctor);
          if (days === 1) {
            assign(b, "可分配", null, "00:00");
            assign(b, "已预留", p, early);
          }
          assign(b, "在住", p, days === 1 ? "09:30" : "00:00");
          p.status = "在院";
          const plan = (rank + 2 * k) % 4;
          if (plan < 3) {
            b.leaveDay = plan;
            b.leave = hhmm((plan ? 480 : 650) + ((j * 11 + k * 7) % 60) * 5);
          }
        }
      }
      if ([2, 5, 9, 12, 17, 21].includes(k)) newStay(24, 0, hhmm(540 + k * 4));
    }
  }

  function create() {
    const zones = teams.flatMap(([dept, first, second, ...staff], i) =>
      [first, second].map((name, side) => ({
        id: "W" + pad(i * 2 + side + 1),
        name: name + "病区",
        dept,
        doctors: staff,
        tower: Math.floor(i / 4) + 1,
        floor: 3 + (i % 4),
      })),
    );
    // Keep the original 24 links. Identical room numbers recur on other towers.
    const beds = zones.flatMap((z, k) =>
      Array.from({ length: 24 }, (_, i) => {
        const room = String(
            z.floor * 100 + (k % 2) * 8 + 1 + Math.floor(i / 3),
          ),
          number = pad(1 + (i % 3));
        return {
          room,
          number,
          zone: z.id,
          id: (k ? z.id + "-" : "") + room + "-" + number,
          history: [],
        };
      }),
    );
    const ward = { zones, beds, patients: [], events: [], sequence: 0 };
    function seed(name, time, days = 0) {
      const i = ward.patients.length;
      return register(
        ward,
        {
          name,
          age: 24 + ((i * 19) % 47),
          sex: i % 3 === 1 ? "男" : "女",
          doctor: zones[0].doctors[i % 2],
          source: sources[i % 3],
        },
        time,
        days,
      );
    }
    const residents = [
      [0, "沈＊青", 6, "13:20"],
      [1, "张＊言", 4],
      [3, "方＊若", 2],
      [5, "姜＊明", 1],
      [6, "许＊安", 5, "14:00"],
      [8, "田＊朝", 3],
      [10, "郑＊春", 8, "11:45"],
      [11, "潘＊青", 2],
      [12, "徐＊芯", 5],
      [13, "常＊石", 6],
      [14, "王＊婉", 9, "15:30"],
      [17, "刘＊云", 1],
      [19, "陆＊如", 3],
      [21, "钱＊仪", 7, "12:30"],
      [23, "蒋＊欣", 2],
    ];
    function occupied(index, name, days, leave = "") {
      const bed = beds[index],
        time = index % 2 ? "08:05" : "08:22";
      const p = seed(name, time, days),
        date = p.history[0].date;
      const reserved = index % 2 ? "08:21" : "08:49";
      const admitted = index % 2 ? "09:10" : "09:04";
      log(ward, p, "预留床位", bed.id, reserved, date);
      log(ward, p, "确认收住", bed.id, admitted, date, p.doctor);
      if (days === 1) {
        assign(bed, "可分配", null, "00:00");
        assign(bed, "已预留", p, reserved);
      }
      p.status = "在院";
      assign(bed, "在住", p, days === 1 ? admitted : "00:00");
      bed.leave = leave;
      return p;
    }
    residents.forEach((row) => occupied(...row));
    for (const [index, name, at] of [
      [9, "唐＊语", "09:26"],
      [22, "李＊宁", "10:00"],
    ]) {
      const bed = beds[index],
        p = seed(name, "09:00");
      assign(bed, "可分配", null, "00:00");
      assign(bed, "已预留", p, at);
      p.status = "已预留";
      log(ward, p, "预留床位", bed.id, at);
    }
    for (const [i, name, at, days] of [
      [7, "高＊琴", "09:20", 5],
      [4, "胡＊亦", "10:10", 3],
    ]) {
      const p = occupied(i, name, days);
      p.status = "已出院";
      p.bed = "";
      log(ward, p, "办理出院", beds[i].id, at);
      assign(beds[i], "待清洁", null, at);
    }
    assign(beds[7], "可分配", null, "09:52");
    assign(beds[15], "停用", null, "00:00");
    assign(beds[15], "待清洁", null, "10:22");
    assign(beds[18], "停用", null, "00:00");
    for (const index of [2, 16, 20])
      assign(beds[index], "可分配", null, "00:00");
    seed("林＊安", "09:12");
    seed("周＊宜", "09:36");
    seed("陈＊扬", "10:08");
    seedCampus(ward);
    log(ward, null, "清洁确认", beds[7].id, "09:52");
    ward.events.sort((a, b) => b.time.localeCompare(a.time));
    return ward;
  }

  return {
    short,
    label,
    zone,
    doctors,
    sources,
    create,
    add: (ward, values) => register(ward, values),
    act,
  };
})();
if (typeof module !== "undefined" && module.exports) module.exports = Ward;

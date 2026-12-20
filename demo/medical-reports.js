// Historical ledgers exclude the live shift. The live capacity tab reads the bed registry directly.
const Reports = (() => {
  const metrics = {
    net: ["净实收", "元", "wallet"],
    los: ["平均住院日", "天", "clock"],
    visits: ["门诊量", "人次", "users-three"],
    exits: ["出院人数", "人", "arrow-up-right"],
    usage: ["床位使用率", "%", "chart-donut"],
    repeat: ["复诊人次", "人次", "calendar-check"],
    average: ["门诊次均实收", "元", "receipt"],
  };
  const periods = [7, 14, 30];
  const hours = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
  const fmt = (n) => n.toLocaleString("zh-CN", { maximumFractionDigits: 1 });
  const percent = (n, total) =>
    total ? ((n * 100) / total).toFixed(1) + "%" : "—";
  const money = (n) => "¥" + fmt(n);
  const snapshot = (i) => new Date(Date.UTC(2026, 5, 17 - i));
  const date = (i) => snapshot(i).toISOString().slice(5, 10).replace("-", "/");
  const colors = [
    "var(--accent)",
    "var(--chart-2)",
    "var(--chart-3)",
    "var(--chart-neutral)",
  ];

  const departments = () => [
    ...new Set([...Clinic.depts, ...ward.zones.map((z) => z.dept)]),
  ];
  function generate() {
    // The demo archive shares the hospital's open bed baseline, not its live occupancy.
    let seed = 613;
    const capacity = new Map();
    for (const zone of ward.zones) {
      const opened = ward.beds.filter(
        (b) => b.zone === zone.id && b.status !== "停用",
      ).length;
      capacity.set(zone.dept, (capacity.get(zone.dept) || 0) + opened);
    }
    const rand = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const data = [];
    for (let i = 59; i >= 0; i--) {
      const traffic =
        [0.68, 1.12, 1.05, 1.01, 1, 1.14, 0.77][snapshot(i).getUTCDay()] *
        (1.1 - i / 400) *
        (0.87 + rand() * 0.26);
      departments().forEach((dept, k) => {
        const byHour = [5, 10, 9, 6, 2, 4, 7, 8, 6, 3].map((weight) =>
          Math.round(
            weight *
              ([1.1, 1.23, 0.91, 0.67, 0.57][k] ?? 0) *
              traffic *
              (0.68 + rand() * 0.64),
          ),
        );
        const visits = byHour.reduce((a, b) => a + b);
        const repeat = Math.round(visits * (0.22 + rand() * 0.18));
        const beds = capacity.get(dept) || 0;
        const occupied = Math.round(beds * (0.68 + rand() * 0.25));
        const exits = Math.floor(beds * (0.08 + rand() * 0.1));
        const exitHours = hours.map(() => 0);
        for (let j = 0; j < exits; j++)
          exitHours[Math.floor(rand() * hours.length)]++;
        const wardNet = exits * Math.round(3400 + rand() * 2350);
        const clinic =
          visits *
          Math.round(
            ([114, 225, 166, 312, 189][k] ?? 0) * (0.83 + rand() * 0.34),
          );
        const net = clinic + wardNet;
        const drugs = Math.round(net * (0.23 + rand() * 0.13));
        const tests = Math.round(net * (0.18 + rand() * 0.1));
        const care = Math.round(net * (0.24 + rand() * 0.04));
        data.push({
          i,
          dept,
          byHour,
          visits,
          repeat,
          beds,
          occupied,
          exitHours,
          exits,
          stay: Math.round(exits * (4.1 + rand() * 2.8)),
          ward: wardNet,
          clinic,
          net,
          drugs,
          tests,
          care,
          other: net - drugs - tests - care,
        });
      });
    }
    return data;
  }
  function total(rows) {
    const sum = {};
    for (const k of [
      "visits",
      "repeat",
      "beds",
      "occupied",
      "exits",
      "stay",
      "ward",
      "clinic",
      "net",
      "drugs",
      "tests",
      "care",
      "other",
    ])
      sum[k] = rows.reduce((n, row) => n + row[k], 0);
    sum.usage = sum.beds ? (sum.occupied * 100) / sum.beds : null;
    sum.average = sum.visits ? sum.clinic / sum.visits : null;
    sum.los = sum.exits ? sum.stay / sum.exits : null;
    return sum;
  }
  let rankingScope, rankingStart = 0;
  let ledger,
    days,
    dept,
    selectedMetric,
    day,
    slice,
    hour,
    live,
    tower,
    floor,
    zone;
  function route(params) {
    live = params.get("view") === "live";
    if (live) {
      zone = ward.zones.find((z) => z.id === params.get("zone"));
      tower =
        zone?.tower ??
        ward.zones.find((z) => z.tower === +params.get("tower"))?.tower;
      floor =
        zone?.floor ??
        ward.zones.find(
          (z) => z.tower === tower && z.floor === +params.get("floor"),
        )?.floor;
      return;
    }
    ledger ??= generate();
    days = periods.includes(+params.get("days")) ? +params.get("days") : 14;
    dept = departments().includes(params.get("dept")) ? params.get("dept") : "";
    selectedMetric = keys().includes(params.get("metric"))
      ? params.get("metric")
      : "net";
    day =
      /^\d+$/.test(params.get("day")) && +params.get("day") < days
        ? +params.get("day")
        : null;
    slice =
      params.get("slice") === "source" && hasWard() && hasClinic()
        ? "source"
        : "item";
    hour = hours.includes(+params.get("hour")) ? +params.get("hour") : null;
  }
  const hasWard = () => !dept || ward.zones.some((z) => z.dept === dept);
  const hasClinic = () => !dept || Clinic.depts.includes(dept);
  const keys = () => [
    "net",
    hasClinic() ? "visits" : "los",
    ...(hasWard() ? ["exits", "usage"] : ["repeat", "average"]),
  ];
  const range = () =>
    day === null ? date(days - 1) + " – " + date(0) : date(day);
  const scoped = () =>
    ledger.filter(
      (r) =>
        r.i < days &&
        (day == null || day === r.i) &&
        (!dept || dept === r.dept),
    );
  const tools = () =>
    live
      ? liveTools()
      : `<div class="tools mr-tools">
    <select id="mr-dept" aria-label="分析科室">${options([["", "全部科室"], ...departments().map((d) => [d, d])], dept)}</select>
    <select id="mr-days" aria-label="分析周期">${options(
      periods.map((i) => [i, "近 " + i + " 日"]),
      days,
    )}</select>
    <button class="btn" data-mr="basis">${icon("info", 17)}统计口径</button><a class="btn" href="#reports?view=live">${icon("bed", 17)}床位实况</a></div>`;

  const unique = (zones, property) => [
    ...new Set(zones.map((z) => z[property])),
  ];
  function liveTools() {
    const towers = unique(ward.zones, "tower");
    const levels = unique(
      ward.zones.filter((z) => z.tower === tower),
      "floor",
    );
    const zones = ward.zones.filter(
      (z) => (!tower || tower === z.tower) && (!floor || floor === z.floor),
    );
    return `<div class="tools mr-tools">
     <select id="mr-tower" aria-label="住院楼">${options([["", "全部住院楼"], ...towers.map((t) => [t, t + " 号楼"])], tower)}</select>
     <select id="mr-floor" aria-label="住院楼层" ${tower ? "" : "disabled"}>${options([["", "全部楼层"], ...levels.map((f) => [f, f + " 层"])], floor)}</select>
     <select id="mr-zone" aria-label="病区">${options([["", "全部病区"], ...zones.map((z) => [z.id, z.name])], zone?.id)}</select>
     <a class="btn" href="#reports">${icon("chart-line", 17)}日结分析</a></div>`;
  }
  function livePanel() {
    const zones = ward.zones.filter(
      (z) =>
        (!tower || tower === z.tower) &&
        (!floor || floor === z.floor) &&
        (!zone || zone.id === z.id),
    );
    const byZone = new Map(zones.map((z) => [z.id, []]));
    for (const b of ward.beds) byZone.get(b.zone)?.push(b);
    const beds = [...byZone.values()].flat();
    const numbers = Beds.counts(beds);
    const [occupied, free, booked, cleaning, closed] = numbers;
    const open = beds.length - closed;
    const scope = zone
      ? "&zone=" + zone.id
      : tower
        ? "&tower=" + tower + (floor ? "&floor=" + floor : "")
        : "";
    const dest = "beds?view=map" + scope;
    const filtered = (s) => "beds?view=cards" + scope + "&status=" + s;
    const areas = zone
      ? unique(beds, "room").map((room) => beds.filter((b) => b.room === room))
      : [...byZone.values()];
    const art = (status) => {
      const values = areas.map(
        (bs) => bs.filter((b) => b.status === status).length,
      );
      const peak = Math.max(1, ...values);
      return `<span class="mr-counts" ${Beds.attr(status)} aria-hidden="true">${values
        .map(
          (n) =>
            `<i style="--height:${percent(n, peak)}" ${n ? "" : "class='zero'"}></i>`,
        )
        .join("")}</span>`;
    };
    const tiles = `<div class="metrics mr-tiles">
      ${metric("床位使用率", "chart-donut", open ? ((occupied * 100) / open).toFixed(1) : "—", "%", `在住 ${occupied} / 开放 ${open} 张`, `<div class="mr-gauge" aria-hidden="true" style="--used:${open ? percent(occupied, open) : "0%"}"></div>`, dest, "feature")}
      ${metric("可分配", "bed", free, "张", byZone.size + " 个病区 · 共 " + beds.length + " 张床", art("可分配"), filtered("可分配"))}
      ${metric("已预留", "calendar-check", booked, "张", "等待办理收住", art("已预留"), filtered("已预留"), "cool")}
      ${metric("待清洁", "spark", cleaning, "张", "清洁后可重新分配", art("待清洁"), filtered("待清洁"), "warm")}
      </div>`;
    const legend = `<div class="panel mr-legend">${Beds.states.map((s, i) => `<a href="#${filtered(s)}">${Beds.dot(s)}${s}<b>${numbers[i]}</b></a>`).join("")}${more(dest, "床位管理")}</div>`;
    const row = (label, subset, id) => {
      const n = Beds.counts(subset);
      const opened = subset.length - n[4];
      const desc = Beds.states.map((s, i) => s + " " + n[i] + " 张").join("，");
      return `<a class="mr-place" href="#beds?${id}" aria-label="${label}，${desc}，查看床位">
         <div><b>${label}</b><strong>${percent(n[0], opened)}</strong>${icon("caret-right", 14)}</div>
         ${Beds.bar(n)}
         <div><small>在住 ${n[0]} / 开放 ${opened}</small><small>可分配 ${n[1]} 张</small></div>
       </a>`;
    };
    // The next level of comparison follows the selected physical scope.
    const groups = unique(zones, tower ? "floor" : "tower");
    const panels = groups.map((value) => {
      const members = zones.filter(
        (z) => (tower ? z.floor : z.tower) === value,
      );
      const items = members.flatMap((z) => byZone.get(z.id));
      const n = Beds.counts(items);
      const heading = tower
        ? tower + " 号楼 · " + value + " 层"
        : value + " 号楼";
      const roomCard = (bs, room) => {
        const group = bs.filter((b) => b.room === room);
        const free = group.filter((b) => b.status === "可分配").length;
        return `<article class="mr-room"><div><b>${room} 房</b><small>可分配 ${free} 张</small></div>
          <div>${group.map((b) => `<a href="#beds?bed=${b.id}" ${Beds.attr(b.status)} aria-label="${Ward.label(ward, b.id)} · ${b.status}">${b.number} 床<span>${Beds.dot(b.status)}${b.status}</span></a>`).join("")}</div>
        </article>`;
      };
      const children = members
        .map((z) =>
          row(
            (tower ? "" : z.floor + " 层 · ") + z.name,
            byZone.get(z.id),
            "zone=" + z.id,
          ),
        )
        .join("");
      const rooms = floor
        ? members
            .map((z) => {
              const bs = byZone.get(z.id);
              return `<section class="panel mr-areas mr-floor">${headline(z.name, more("beds?zone=" + z.id, "查看病区"), heading)}
          <div>${unique(bs, "room")
            .map((room) => roomCard(bs, room))
            .join("")}</div></section>`;
            })
            .join("")
        : "";
      const detail = tower
        ? "&tower=" + tower + "&floor=" + value
        : "&tower=" + value;
      return (
        rooms ||
        `<section class="panel mr-areas">${headline(heading, more("reports?view=live" + detail, tower ? "按房间查看" : "按楼层查看"), "可分配 " + n[1] + " 张")}
         <div>${children}</div></section>`
      );
    });
    return `<div class="mr-reports mr-capacity">${tiles}${legend}<div class="mr-live-grid ${tower && !floor ? "levels" : ""}">${panels.join("")}</div></div>`;
  }
  // The same spline supports both the micro-trend cards and the detailed chart.
  function spline(series, max) {
    const step = 600 / (series.length - 1);
    const y = (v) => 180 - (v * 180) / max;
    return series
      .map((v, i) =>
        i
          ? `C${(i - 0.65) * step} ${y(series[i - 1])} ${(i - 0.35) * step} ${y(v)} ${i * step} ${y(v)}`
          : `M0 ${y(v)}`,
      )
      .join(" ");
  }
  function line(series, max, id, cls) {
    const path = spline(series, max);
    return `<svg class="curves ${cls}" viewBox="0 0 600 180" fill="none" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".24"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
      <path fill="url(#${id})" d="${path}L600 180H0Z"/>
      <path d="${path}" stroke="currentColor" stroke-width="2.4" vector-effect="non-scaling-stroke"/></svg>`;
  }
  function tiles(current, previous, daily) {
    return `<div class="metrics mr-tiles" role="group" aria-label="切换趋势指标">${keys()
      .map((k, i) => {
        const [name, unit, sym] = metrics[k],
          value = current[k];
        const change =
          k === "usage" ? value - previous[k] : (value / previous[k] - 1) * 100;
        const down = change < 0;
        const series = daily.map((d) => d[k]);
        const max = Math.max(...series);
        const art =
          k === "usage"
            ? `<div class="mr-gauge" aria-hidden="true" style="--used:${value}%"></div>`
            : i === 2
              ? `<div class="mini-bars" aria-hidden="true">${series.map((n) => `<i style="--h:${(n * 100) / max}%"></i>`).join("")}</div>`
              : `<div class="mr-mini">${line(series, max, "mr-fill-" + k, "")}</div>`;
        const active = selectedMetric === k;
        return `<button class="metric panel ${active ? "feature" : ["", "", "warm", "cool"][i]}" data-mr="metric-${k}" aria-pressed="${active}" aria-controls="mr-plot">
        <div><span class="metric-icon">${icon(sym, 19)}</span>${name}${icon(active ? "check-circle" : "chart-line", 17)}</div>
        <div class="number"><b class="value">${k === "usage" ? value.toFixed(1) : k === "net" ? (value / 10000).toFixed(2) : fmt(value)}</b>${k === "net" ? "万" : ""}${unit}</div>
        <small><b>${icon(down ? "arrow-down-right" : "arrow-up-right", 14)}${Math.abs(change).toFixed(1)}${k === "usage" ? " 个百分点" : "%"}</b> 较上期</small>${art}</button>`;
      })
      .join("")}</div>`;
  }
  function plot(daily, prior) {
    const [name, unit] = metrics[selectedMetric];
    const now = daily.map((r) => r[selectedMetric]),
      before = prior.map((r) => r[selectedMetric]);
    const peak = Math.max(...now, ...before);
    const step = Math.max(1, 10 ** (Math.floor(Math.log10(peak)) - 1));
    const max =
      selectedMetric === "usage" ? 100 : Math.ceil(peak / 4 / step) * step * 4;
    const tick = (n) => (n >= 10000 ? fmt(n / 1000) + "k" : fmt(n));
    const label = (v) => (unit === "元" ? money(v) : fmt(v) + unit);
    const x = (i) => (100 * i) / (days - 1);
    return `<section class="panel plot-panel" id="mr-plot">
      ${headline(name + "趋势", `<small>单位 · ${unit}</small>`)}
      <div class="key"><span><i></i>${date(days - 1)} – ${date(0)}</span><span><i></i>${date(days * 2 - 1)} – ${date(days)}</span></div>
      <div class="trend">${[0, 1, 2, 3, 4].map((i) => `<div class="gridline" style="top:${25 * i}%"><span>${tick((max * (4 - i)) / 4)}</span></div>`).join("")}
      <svg class="curves mr-before" viewBox="0 0 600 180" preserveAspectRatio="none" aria-hidden="true"><path d="${spline(before, max)}" stroke="currentColor" stroke-dasharray="5 5" vector-effect="non-scaling-stroke" stroke-width="2" fill="none"/></svg>
      ${line(now, max, "mr-main-area", "mr-now")}
      ${now
        .map((value, i) => {
          const d = days - 1 - i;
          const a = date(d) + "  " + label(value),
            b = date(d + days) + "  " + label(before[i]);
          return `<button class="point" data-mr="day-${d}" aria-label="${a}，上期 ${b}，选择当日明细" aria-pressed="${d === day}" style="left:${x(i)}%;--size:${100 / (days - 1)}%;--y:${100 - (value * 100) / max}%">
          <i></i><span class="tip">${a}<br>${b}</span>
          </button>${i === days - 1 || (i < days - 2 && i % (days === 30 ? 5 : 2) === 0) ? `<span class="axis" style="left:${x(i)}%">${date(d)}</span>` : ""}`;
        })
        .join("")}</div>
      <div class="mr-context"><span class="mr-tag" aria-live="polite">${icon("calendar-blank", 16)}${day === null ? "按日期查看构成与明细" : date(day) + " · " + label(now[days - 1 - day])}</span>
        <button class="text" data-mr="clear" ${day === null ? "hidden" : ""}>查看全期 ${icon("x", 14)}</button>
        <div class="mr-jump">
          <button class="square" data-mr="prev" aria-label="前一天" ${day === days - 1 ? "disabled" : ""}>${icon("caret-left", 15)}</button>
          <button class="square" data-mr="next" aria-label="后一天" ${day === 0 ? "disabled" : ""}>${icon("caret-right", 15)}</button>
        </div></div></section>`;
  }

  function mix(t) {
    const choices =
      slice === "source"
        ? [
            ["clinic", "门诊"],
            ["ward", "住院"],
          ]
        : [
            ["care", "诊疗服务"],
            ["drugs", "药品"],
            ["tests", "检查检验"],
            ["other", "其他"],
          ];
    let offset = 0;
    const ring = choices
      .map(([k], i) => {
        const val = (100 * t[k]) / t.net;
        const stroke = `<circle cx="90" cy="90" r="76" pathLength="100" stroke="${colors[i]}" stroke-dasharray="${Math.max(0, val - 0.75)} 100" stroke-dashoffset="${-offset}" />`;
        offset += val;
        return stroke;
      })
      .join("");
    return `<section class="panel mr-split" aria-live="polite">
      ${headline(
        "实收构成",
        hasWard() && hasClinic()
          ? `<div class="seg" role="group" aria-label="切换构成维度">${[
              ["item", "收费项目"],
              ["source", "门诊住院"],
            ]
              .map(
                ([k, v]) =>
                  `<button data-mr="slice-${k}" aria-pressed="${k === slice}">${v}</button>`,
              )
              .join("")}</div>`
          : "",
      )}
      <div class="mr-sources">
        <div class="mr-wheel"><svg viewBox="0 0 180 180" aria-hidden="true" fill="none" stroke-width="20">${ring}</svg>
          <small>${range()}</small><strong>${money(t.net)}</strong></div>
        <div class="mr-key">${choices.map(([k, label], i) => `<div><i style="background:${colors[i]}"></i>${label}<b>${money(t[k])}</b><small>${percent(t[k], t.net)}</small></div>`).join("")}</div>
      </div>
    </section>`;
  }
  function hourly(rows) {
    const clinic = hasClinic();
    const unit = clinic ? "人次" : "人";
    const values = hours.map((h, i) =>
      rows.reduce((n, r) => n + (clinic ? r.byHour : r.exitHours)[i], 0),
    );
    const max = Math.max(...values),
      peak = hours[values.indexOf(max)];
    const active = hour ?? peak;
    const stamp = (h) => String(h).padStart(2, "0");
    return `<section class="panel mr-traffic">${headline(clinic ? "门诊时段分布" : "出院时段分布", `<small>${range()}</small>`)}
      <div class="mr-kicker"><strong>${fmt(values[hours.indexOf(active)])}</strong>${unit}
        <span>${active === peak ? "高峰 · " : ""}${stamp(active)}:00 – ${stamp(active + 1)}:00</span></div>
      <div class="mr-dots" role="group" aria-label="按小时查看${clinic ? "门诊人次" : "出院人数"}">${hours
        .map((h, i) => {
          const units = (values[i] * 10) / max;
          return `<button data-mr="hour-${h}" aria-pressed="${h === active}" aria-label="${h} 时 ${values[i]} ${unit}"><span aria-hidden="true">
          ${Array.from({ length: Math.ceil(units) }, (_, j) => `<i style="--tone:${Math.max(0.1, Math.min(1, units - j)) * (1 - j * 0.056)}"></i>`).join("")}</span><small>${stamp(h)}</small></button>`;
        })
        .join("")}</div></section>`;
  }
  function breakdown(rows, t) {
    const groups = dept
      ? [...new Set(rows.map((r) => r.i))].reverse()
      : departments();
    const ranking = groups.map((id) => {
      const subset = rows.filter((r) => (dept ? r.i === id : r.dept === id));
      return { id, ...total(subset) };
    });
    if (!dept) ranking.sort((a, b) => b.net - a.net);
    const max = Math.max(...ranking.map((r) => r.net));
    const tools = `<div class="mr-links">${dept ? `<button class="text" data-mr="all">全部科室</button>` : ""}<button class="text" data-mr="export">${icon("download-simple", 16)} 导出日报</button></div>`;
    const inpatient = !hasClinic();
    const head = `<div class="mr-row mr-label"><span>${dept ? "日期" : "科室"}</span>${inpatient ? "<span>出院人数</span><span>平均住院日</span><span>床位使用率</span>" : "<span>门诊人次</span><span>门诊实收</span><span>住院实收</span>"}<span>净实收</span></div>`;
    const scope = JSON.stringify([days, dept, day]);
    if (rankingScope !== scope) rankingStart = 0;
    rankingScope = scope;
    const { visible, html } = medicalPage(ranking, {
      label: "经营分析明细",
      anchor: rankingStart,
      sizes: [5, 10, 15, 30],
      onTurn(first) {
        rankingStart = first;
        content();
      },
    });
    const body = visible
      .map((r) => {
        const k = dept ? "day-" + r.id : "dept-" + r.id;
        return `<button class="mr-row" data-mr="${k}">
        <b>${dept ? date(r.id) : r.id}</b><span>${inpatient ? fmt(r.exits) : Clinic.depts.includes(dept || r.id) ? fmt(r.visits) : "—"}</span>
        <span>${inpatient ? fmt(r.los) + " 天" : r.clinic ? money(r.clinic) : "—"}</span><span>${inpatient ? fmt(r.usage) + "%" : r.beds ? money(r.ward) : "—"}</span>
        <span class="mr-bar"><b>${money(r.net)}</b><i style="--fill:${(r.net * 100) / max}%"></i></span>
        ${icon(day != null && dept ? "x" : "caret-right", 15)}</button>`;
      })
      .join("");
    const stay = hasWard()
      ? [
          ["开放床位", fmt(t.beds / (day == null ? days : 1)), "张"],
          ["使用率", t.usage.toFixed(1), "%"],
          [
            "周转次数",
            ((t.exits / t.beds) * (day == null ? days : 1)).toFixed(2),
            "次 / 床",
          ],
          ["平均住院日", (t.stay / t.exits).toFixed(1), "天"],
        ]
      : [
          ["初诊人次", fmt(t.visits - t.repeat), "人次"],
          ["复诊人次", fmt(t.repeat), "人次"],
          ["复诊占比", ((100 * t.repeat) / t.visits).toFixed(1), "%"],
          ["次均实收", fmt(t.average), "元"],
        ];
    return `<section class="panel mr-rank">
      ${headline(dept || "科室表现", tools, range())}
      <div class="mr-rows">${head}${body}</div>${html}
      <div class="mr-stay">
        <b>${hasWard() ? (dept || "全院") + "住院" : dept + "门诊"}</b>
        ${stay.map(([label, val, unit]) => `<div><small>${label}</small><strong>${val}</strong> ${unit}</div>`).join("")}
      </div></section>`;
  }
  function render() {
    if (live) return livePanel();
    ledger ??= generate();
    if (!days) route(new URLSearchParams());
    const all = ledger.filter((r) => !dept || dept === r.dept);
    const daily = Array.from({ length: days * 2 }, (_, i) =>
      total(all.filter((r) => r.i === days * 2 - 1 - i)),
    );
    const now = daily.slice(days);
    const rows = scoped(),
      t = total(rows);
    return `<div class="mr-reports">${tiles(total(all.filter((r) => r.i < days)), total(all.filter((r) => r.i >= days && r.i < days * 2)), now)}
      <div class="mr-grid">${plot(now, daily.slice(0, days))}${mix(t)}${breakdown(rows, t)}${hourly(rows)}</div>
    </div>`;
  }

  function download() {
    const headers =
      "日期,科室,门诊人次,复诊人次,门诊实收元,住院实收元,净实收元,诊疗服务元,药品元,检查检验元,其他元,开放床日,占用床日,出院人数,出院患者住院日," +
      [
        ...hours.map((h) => h + "时门诊人次"),
        ...hours.map((h) => h + "时出院人数"),
      ].join(",");
    const lines = scoped().map((r) =>
      [
        "2026/" + date(r.i),
        r.dept,
        r.visits,
        r.repeat,
        r.clinic,
        r.ward,
        r.net,
        r.care,
        r.drugs,
        r.tests,
        r.other,
        r.beds,
        r.occupied,
        r.exits,
        r.stay,
        ...r.byHour,
        ...r.exitHours,
      ].join(","),
    );
    const url = URL.createObjectURL(
      new Blob(["\ufeff" + [headers, ...lines].join("\r\n")], {
        type: "text/csv;charset=utf-8",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download =
      "清和医疗-" +
      (dept || "全院") +
      "-" +
      range().replaceAll("/", "") +
      ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function basis() {
    openDialog(
      "经营分析 · 统计口径",
      `
      <h3>日结范围</h3><p class="note">采用 2026 年 6 月 17 日及以前的虚构日结数据。上期为紧邻本期的等长时段。顶部指标和趋势保留整段周期，选中日期会更新构成、日表和时段分布。</p>
      <h3>实收和门诊量</h3><p class="note">人民币实收按结算日扣除当日退费，预交金在抵扣时计入。药品等收费项目已包含在门诊和住院实收中。门诊按接诊起始时间统计人次，次均实收为门诊净实收除以门诊人次。</p>
      <h3>住院日结</h3><p class="note">日结按病区归属科室汇总，以演示院区的开放床位为基准。床位实况单独显示当班数据。使用率为占用床日除以开放床日，变化用百分点表示。期间周转次数为出院人数除以日均开放床位数。平均住院日按本期出院患者的住院天数计算。</p>`,
    );
  }
  function update(focus) {
    if (!keys().includes(selectedMetric)) selectedMetric = "net";
    if (!hasWard() || !hasClinic()) slice = "item";
    const params = new URLSearchParams({ days, metric: selectedMetric, slice });
    if (dept) params.set("dept", dept);
    if (day !== null) params.set("day", day);
    if (hour !== null) params.set("hour", hour);
    history.replaceState(null, "", "#reports?" + params);
    $("#mr-dept").value = dept;
    const scrolled = $(".mr-rows").scrollTop;
    content();
    if (focus.startsWith("[data-mr=")) $(".mr-rows").scrollTop = scrolled;
    const target = $(focus) || $(".mr-rank");
    if (!target.hasAttribute("tabindex") && target.matches("section"))
      target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
  document.addEventListener("change", (e) => {
    if (["mr-zone", "mr-floor", "mr-tower"].includes(e.target.id)) {
      const params = new URLSearchParams({ view: "live" });
      const t = $("#mr-tower").value,
        f = $("#mr-floor").value,
        z = $("#mr-zone").value;
      if (t) params.set("tower", t);
      if (f && e.target.id !== "mr-tower") params.set("floor", f);
      if (z && e.target.id === "mr-zone") params.set("zone", z);
      location.hash = "reports?" + params;
      return;
    }
    if (e.target.id === "mr-days" || e.target.id === "mr-dept") {
      days = +$("#mr-days").value;
      dept = $("#mr-dept").value;
      if (e.target.id === "mr-days") day = null;
      hour = null;
      update("#" + e.target.id);
    }
  });
  document.addEventListener("click", (e) => {
    const button = e.target.closest("[data-mr]");
    if (!button) return;
    const cmd = button.dataset.mr,
      [action, value] = cmd.split("-");
    switch (action) {
      case "basis":
        return basis();
      case "export":
        return download();
      case "metric":
        selectedMetric = value;
        break;
      case "slice":
        slice = value;
        break;
      case "hour":
        hour = +value;
        break;
      case "dept":
        dept = value;
        hour = null;
        return update('[data-mr="all"]');
      case "all":
        dept = "";
        hour = null;
        return update(".mr-rank");
      case "clear":
        day = hour = null;
        return update('[data-mr="prev"]');
      case "prev":
      case "next":
        day = action === "prev" ? (day ?? -1) + 1 : (day ?? days) - 1;
        hour = null;
        if (!day || day === days - 1) return update('[data-mr="clear"]');
        break;
      case "day":
        day = day === +value ? null : +value;
        hour = null;
        if (button.closest(".mr-rank")) return update(".mr-rank");
        break;
    }
    update(`[data-mr="${cmd}"]`);
  });
  function afterRender() {
    document
      .querySelectorAll(".mr-tiles .value")
      .forEach((n, i) => orbitChartIntro.number("mr-kpi-" + i, n));
    if (live)
      return orbitChartIntro(
        "mr-breakdown",
        $(".mr-live-grid"),
        "rise",
        ".wc-bar",
      );
    orbitChartIntro("mr-line", $("#mr-plot"), "trace", ".curves");
    orbitChartIntro("mr-ring", $(".mr-wheel"), "ring", "svg");
    orbitChartIntro("mr-dots", $(".mr-dots"), "rise", "button span");
  }
  return {
    render,
    route,
    tools,
    subtitle: () =>
      live ? "床位实况 · 6 月 18 日当班" : "日结截至 2026 年 6 月 17 日",
    afterRender,
    reset: () => route(new URLSearchParams()),
  };
})();

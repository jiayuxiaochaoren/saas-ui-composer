import { define, esc, clamp, number } from "./core.mjs";

// Selection is a view operation. Never infer permission to move a resource,
// dispatch a shipment, advance a task or run a tool from a click.
const list = (items) => (Array.isArray(items) ? items.filter((item) => item && typeof item === "object") : []);
const validId = (id) => Number.isFinite(id) || (typeof id === "string" && id.trim() !== "");
const known = (value) => Number.isFinite(value) && value >= 0;
const text = (value) => esc(value == null || value === "" ? "—" : value);
const note = (value) => (value == null || value === "" ? "" : `<small>${esc(value)}</small>`);
const label = (item) => `<b>${text(item.label)}</b>`;
const tone = (item) => (["success", "warning", "danger", "accent"].includes(item.tone) ? item.tone : "muted");
const badge = (item) =>
  item.status ? `<span class="ocu-wf-badge" data-tone="${tone(item)}">${esc(item.status)}</span>` : "";
const pair = (a, b) => `<span class="ocu-wf-pair">${a}${b}</span>`;
const stack = (a, b) => `<span class="ocu-wf-stack">${a}${b}</span>`;
const pct = (a, b) => (b > 0 ? clamp((a / b) * 100, 0, 100) : 0);
const meter = (amount, limit, reversed = false) =>
  known(amount) && known(limit)
    ? `<span class="ocu-wf-meter" aria-hidden="true"><i style="width:${pct(amount, limit)}%"${reversed ? ' class="ocu-wf-return"' : ""}></i></span>`
    : "";
const amount = (value, unit) => (known(value) ? `${number(value)}${unit ? " " + esc(unit) : ""}` : "未记录");
const thread = (item) => `<i aria-hidden="true" class="ocu-wf-thread" data-tone="${tone(item)}"></i>`;
const empty = (msg) => `<small class="ocu-wf-empty" role="status">${esc(msg || "暂无记录")}</small>`;
const search = (name) =>
  `<input type="search" class="ocu-wf-filter" aria-label="${name}" placeholder="${name}"><small hidden role="status">无匹配结果</small>`;

function workflow(view) {
  return (root, props, ctx) => {
    const items = list(props.items);
    if (!items.length) {
      root.innerHTML = `<div class="ocu-wf">${empty(props.empty)}</div>`;
      return;
    }
    const counts = new Map();
    for (const { id } of items) counts.set(id, (counts.get(id) || 0) + 1);
    const reliable = (item) => validId(item.id) && counts.get(item.id) === 1;
    const selected = items.find((row) => reliable(row) && row.id === props.selected);
    const actions = [];
    // Use local indices for markup only. Events and updates preserve the caller's original ID type.
    function pick(item, body, style = "", { active = selected === item, extra = {}, patch = extra, attrs = "" } = {}) {
      const disabled = props.disabled || item.disabled || !reliable(item);
      const index = actions.push({ item, extra, patch, disabled }) - 1;
      return `<button class="ocu-wf-pick ${style}" type="button" data-wf-pick="${index}" aria-pressed="${active}" ${disabled ? "disabled" : ""} ${attrs}>${body}</button>`;
    }
    const model = { props, items, selected, current: selected || items.find(reliable) || items[0], pick, reliable };
    root.innerHTML = `<div class="ocu-wf">${view(model)}</div>`;

    function choose(item, extra, patch, focus) {
      if (!item || !reliable(item) || item.disabled || props.disabled) return;
      const offsets = [...root.querySelectorAll(".ocu-wf-scroll")].map((el) => [el.scrollLeft, el.scrollTop]);
      if (!props.readOnly) ctx.emit("select", { id: item.id, ...extra });
      if (!ctx.signal.aborted) ctx.update({ selected: item.id, ...patch });
      root.querySelectorAll(".ocu-wf-scroll").forEach((el, i) => {
        if (offsets[i]) [el.scrollLeft, el.scrollTop] = offsets[i];
      });
      const next = root.querySelector(focus) || root.querySelector("button[aria-pressed=true]");
      next?.focus({ preventScroll: true });
    }
    ctx.on(root, "click", (event) => {
      const target = event.target.closest("[data-wf-pick]");
      if (!target) return;
      const index = Number(target.dataset.wfPick);
      const action = actions[index];
      if (action && !action.disabled)
        choose(
          action.item,
          action.extra,
          action.patch,
          target.closest(".ocu-wf-chain")
            ? ".ocu-wf-chain button[aria-pressed=true]"
            : `button[data-wf-pick="${index}"]`,
        );
    });
    root.querySelectorAll("[data-wf-level]").forEach((select) => {
      ctx.on(select, "change", () => {
        const item = items[Number(select.value)];
        choose(item, item ? { path: pathOf(item) } : {}, {}, `[data-wf-level="${Number(select.dataset.wfLevel)}"]`);
      });
    });
    const filter = root.querySelector(".ocu-wf-filter");
    if (filter) {
      filter.value = ctx.state.query || "";
      const lines = root.querySelectorAll("svg [data-wf-pick]");
      const buttons = root.querySelectorAll("button[data-wf-pick]");
      const apply = () => {
        ctx.state.query = filter.value;
        const q = filter.value.trim().toLocaleLowerCase();
        let matches = 0;
        buttons.forEach((button) => {
          button.hidden = !button.textContent.toLocaleLowerCase().includes(q);
          if (!button.hidden) matches++;
        });
        for (const line of lines) {
          const button = buttons[Number(line.dataset.wfPick)];
          line.style.pointerEvents = button?.hidden ? "none" : "";
          line.style.opacity = button?.hidden ? ".25" : "";
        }
        filter.nextElementSibling.hidden = matches > 0;
      };
      apply();
      ctx.on(filter, "input", apply);
    }
  };
}

export const routes = define(
  {
    id: "routes",
    name: "双向线路卡",
    description: "按同一尺度比较站点之间的往返运量，选方向查明细。",
    references: ["operations&item=ops-routes"],
    props: "items[{id,label,from,to,outbound?,inbound?}]，unit、selected、direction；select → {id,direction}。",
  },
  workflow(({ items, props, selected, pick }) => {
    const max = items.reduce((n, row) => Math.max(n, ...[row.outbound, row.inbound].filter(known)), 0);
    return items
      .map((row) => {
        const directions =
          row.from != null && row.to != null && row.from !== "" && row.to !== ""
            ? ["outbound", "inbound"].filter((key) => known(row[key]))
            : [];
        const buttons = directions
          .map((direction) => {
            const back = direction === "inbound";
            const [a, b] = back ? [row.to, row.from] : [row.from, row.to];
            const route = `<b>${text(a)} <span aria-hidden="true">→</span> ${text(b)}</b>`;
            return pick(row, pair(route, amount(row[direction], props.unit)) + meter(row[direction], max, back), "", {
              active:
                selected === row &&
                direction === (directions.includes(props.direction) ? props.direction : directions[0]),
              extra: { direction },
            });
          })
          .join("");
        return `<div class="ocu-wf-block">${note(row.label)}${buttons || empty("站点或方向运量未记录")}</div>`;
      })
      .join("");
  }),
);

export const routeMap = define(
  {
    id: "route-map",
    name: "线路示意图",
    description: "用站点坐标标出所选线路，点线或搜索清单核对起终点。",
    references: ["operations&item=ops-map"],
    props: "stations[{id,label,x,y}] 北向为正，items[{id,label,from,to}] 引用站点 ID；select → {id}。",
  },
  workflow(({ items, props, current, pick, reliable }) => {
    const stations = new Map();
    for (const s of list(props.stations)) if (validId(s.id)) stations.set(s.id, stations.has(s.id) ? null : s);
    const points = [...stations.values()].filter((s) => s && Number.isFinite(s.x) && Number.isFinite(s.y));
    const axis = (key, start, end) => {
      const span = points.reduce(
        ([min, max], s) => [Math.min(min, s[key]), Math.max(max, s[key])],
        [Infinity, -Infinity],
      );
      return (s) =>
        span[0] === span[1] ? (start + end) / 2 : start + ((s[key] - span[0]) / (span[1] - span[0])) * (end - start);
    };
    const x = axis("x", 25, 295),
      y = axis("y", 116, 24);
    const coords = new Map(points.map((s) => [s.id, [x(s), y(s)]]));
    const edges = [],
      choices = [];
    let highlighted = "";
    for (const [i, row] of items.entries()) {
      const a = coords.get(row.from),
        b = coords.get(row.to),
        active = row === current;
      const source = stations.get(row.from)?.label ?? row.from,
        target = stations.get(row.to)?.label ?? row.to;
      const canPlot = a && b && String(a) !== String(b);
      const description = `<span>${text(source)} → ${text(target)}</span>`;
      choices.push(pick(row, pair(label(row), description) + (!canPlot ? note("无有效坐标") : ""), "", { active }));
      if (!canPlot) continue;
      const mark = (pos, letter) =>
        `<circle cx="${pos[0]}" cy="${pos[1]}" r="10"/><text x="${pos[0]}" y="${pos[1] + 4}">${letter}</text>`;
      const selectable = !row.disabled && reliable(row);
      const edge = `<g ${selectable ? `data-wf-pick="${i}"` : ""}><path d="M${a}L${b}"/><path d="M${a}L${b}" stroke="transparent" stroke-width="12"/><circle cx="${b[0]}" cy="${b[1]}" r="3"/></g>`;
      const markers = Math.hypot(a[0] - b[0], a[1] - b[1]) > 24 ? mark(a, "起") + mark(b, "终") : "";
      if (active) highlighted = `<g class="ocu-wf-chosen">${edge}${markers}</g>`;
      else edges.push(edge);
    }
    const plot =
      highlighted || edges.length
        ? `<svg class="ocu-wf-map" viewBox="0 0 320 140" aria-hidden="true">${edges.join("")}${highlighted}</svg>`
        : "";
    return (
      plot +
      note(highlighted ? "直线示意 · 非实际道路" : "当前线路缺少有效坐标，请核对清单") +
      search("搜索线路或站点") +
      `<div class="ocu-wf-scroll">${choices.join("")}</div>`
    );
  }),
);

export const slots = define(
  {
    id: "slots",
    name: "分时对比",
    description: "比较同单位的时段总量，选时段下钻同范围记录。",
    references: ["operations&item=ops-volume"],
    props: "items[{id,label,value,note?}]、unit；select → {id}。",
  },
  workflow(({ items, props, pick }) => {
    const max = items.reduce((n, row) => (known(row.value) ? Math.max(n, row.value) : n), 0);
    return `<div class="ocu-wf-scroll ocu-wf-columns">${items
      .map((row) =>
        pick(
          row,
          `<b>${amount(row.value, props.unit)}</b>
    <span class="ocu-wf-column" aria-hidden="true"><i style="height:${known(row.value) ? pct(row.value, max) : 0}%"></i></span>
    ${text(row.label)}${note(row.note)}`,
        ),
      )
      .join("")}</div>`;
  }),
);

export const capacity = define(
  {
    id: "capacity",
    name: "可用容量",
    description: "对照总量与当前可用量，或逐项核对单个资源能否满足需求。",
    references: ["operations&item=ops-capacity", "resources&item=res-capacity"],
    props: "items[{id,label,capacity,available}]，可用量为数值，单件运力模式传布尔并提供 demand；unit；select → {id}。",
  },
  workflow(({ items, props, pick }) =>
    items
      .map((row) => {
        const { capacity: limit, available } = row,
          { demand, unit } = props;
        let status = "数据待核对",
          tone = "warning",
          fill;
        if (known(limit) && known(available) && available <= limit) {
          status = "可用 " + number(available);
          tone = available ? "success" : "muted";
          fill = available;
        } else if (known(limit) && typeof available === "boolean" && known(demand)) {
          status = !available ? "不可用" : limit < demand ? "容量不足" : "容量满足";
          tone = available && limit >= demand ? "success" : "warning";
          fill = available ? demand : undefined;
        }
        const caption = typeof available === "boolean" && known(demand) ? "需求 " + number(demand) + " / 上限" : "上限";
        return pick(
          row,
          pair(label(row), badge({ status, tone })) + pair(note(caption), amount(limit, unit)) + meter(fill, limit),
        );
      })
      .join(""),
  ),
);

const bedIcon = `<svg class="ocu-wf-bed" viewBox="0 0 36 54" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true">
  <rect x="1" y="1" width="34" height="52" rx="5"/><rect x="8" y="5" width="20" height="10" rx="3" opacity=".62"/>
  <rect x="4" y="18" width="28" height="31" rx="3" fill="currentColor" stroke="none" opacity=".22"/><path d="M5 23h26" stroke-width="2" opacity=".6"/></svg>`;
export const resources = define(
  {
    id: "resources",
    name: "分组资源卡",
    description: "按真实房间或区域排列资源，保留位置、状态与当前选择。",
    references: ["resources&item=res-map", "resources&item=res-cards"],
    props: "items[{id,label,group,position?,status,tone?,note?}]，glyph 可选 bed，compact 紧凑排列；select → {id}。",
  },
  workflow(({ items, props, pick, selected }) => {
    const groups = new Map();
    for (const row of items) {
      const key = row.group || "未分组";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(row);
    }
    const grid = [...groups]
      .map(([name, rows]) => {
        const cards = rows
          .map((row) =>
            pick(
              row,
              `<span data-tone="${tone(row)}">${props.glyph === "bed" ? bedIcon : thread(row)}</span>` +
                stack(label(row), note(row.position)) +
                badge(row) +
                (props.compact ? "" : note(row.note)),
              "",
              {
                attrs: `aria-label="${esc([name, row.label, row.position, row.status, row.note].filter((v) => v != null).join(" · "))}"`,
              },
            ),
          )
          .join("");
        return `<div class="ocu-wf-block">${pair(`<b>${esc(name)}</b>`, note(rows.length + " 项"))}
      <div class="ocu-wf-cards" data-compact="${!!props.compact}">${cards}</div></div>`;
      })
      .join("");
    return (
      grid +
      (selected
        ? `<span role="status">${[selected.group, selected.position, selected.label, selected.status, selected.note]
            .filter((v) => v != null)
            .map(esc)
            .join(" · ")}</span>`
        : "")
    );
  }),
);

const pathOf = (row) => (Array.isArray(row.path) ? row.path.map(String) : []);
export const location = define(
  {
    id: "location",
    name: "多层级空间选择器",
    description: "逐级定位楼栋、楼层与区域，同名对象通过完整位置区分。",
    references: ["resources&item=res-location"],
    props: "levels 为层级名称，items[{id,label,path:[层级名称…],note?}]；select → {id,path}。",
  },
  workflow(({ items, props, pick, current, reliable }) => {
    const path = pathOf(current);
    let matches = items.map((item, index) => ({ item, index, path: pathOf(item) }));
    const levels = Array.isArray(props.levels) ? props.levels : [];
    const fields = levels
      .map((level, depth) => {
        const options = new Map();
        for (const entry of matches) {
          const key = entry.path[depth];
          const previous = options.get(key);
          if (!previous || previous.item.disabled || !reliable(previous.item)) options.set(key, entry);
        }
        matches = matches.filter((entry) => entry.path[depth] === path[depth]);
        return `<label>${esc(level)}<select data-wf-level="${depth}" ${props.disabled ? "disabled" : ""}>
      ${[...options].map(([name, { item, index }]) => `<option value="${index}" ${name === path[depth] ? "selected" : ""} ${item.disabled || !reliable(item) ? "disabled" : ""}>${text(name)}</option>`).join("")}
      </select></label>`;
      })
      .join("");
    return (
      `<div class="ocu-wf-fields">${fields}</div>` +
      matches
        .map(({ item, path }) =>
          pick(item, pair(label(item), note(item.note)), "", { active: item === current, extra: { path }, patch: {} }),
        )
        .join("") +
      `<span role="status">${[...path, current.label].map(text).join(" / ")}</span>`
    );
  }),
);

// Daily plans include their end date. Intraday schedules use one common wall
// clock and an exclusive end. Never mix granularities or guess a missing end.
function parseTime(value, daily) {
  const pattern = daily ? /^\d{4}-\d{2}-\d{2}$/ : /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
  if (typeof value !== "string" || !pattern.test(value)) return NaN;
  const ms = Date.parse(value + (daily ? "T00:00Z" : "Z"));
  return Number.isFinite(ms) && new Date(ms).toISOString().startsWith(value) ? ms : NaN;
}
function intervals(daily) {
  return workflow(({ items, props, pick }) => {
    const step = daily ? 86400000 : 0;
    const dates = items.map((row) => {
      const a = parseTime(row.start, daily),
        b = parseTime(row.end, daily);
      return { row, a, b: b + step, valid: b + step > a };
    });
    const [first, last] = dates.reduce(
      ([x, y], d) => (d.valid ? [Math.min(x, d.a), Math.max(y, d.b)] : [x, y]),
      [Infinity, -Infinity],
    );
    const date = (ms) =>
      new Date(ms)
        .toISOString()
        .slice(0, daily ? 10 : 16)
        .replace("T", " ");
    const sameDay = !daily && first < last && date(first).slice(0, 10) === date(last).slice(0, 10);
    const short = (ms) =>
      date(ms).slice(sameDay ? 11 : date(first).slice(0, 4) === date(last - step).slice(0, 4) ? 5 : 0);
    const now = parseTime(props.now, daily);
    const position = (ms) => pct(ms - first, last - first);
    const axis = first < last ? pair(note(date(first)), note(date(last - step))) : "";
    const ticks = (last - first) / (daily ? step : 3600000);
    const tickWidth = ticks > 0 && ticks <= 24 ? 100 / ticks : 100;
    const rows = dates
      .map(({ row, a, b, valid }) => {
        const range = valid
          ? `${short(a)} – ${short(b - step)}`
          : !Number.isFinite(a) || !Number.isFinite(b)
            ? "未排期"
            : "起止待核对";
        const caption = pair(label(row), note((row.estimated ? "预计 " : "") + range));
        const bar = valid
          ? `<span class="ocu-wf-band" style="--wf-tick:${tickWidth}%" aria-hidden="true">
        <i data-tone="${tone(row)}" data-planned="${!!row.estimated}" style="left:${position(a)}%;width:${pct(b - a, last - first)}%"></i>
        ${now >= first && now < last ? `<i class="ocu-wf-now" style="left:${position(now)}%"></i>` : ""}</span>`
          : note([row.start || "—", row.end || "—"].join(" – "));
        return pick(row, caption + bar + (row.status || row.note ? pair(badge(row), note(row.note)) : ""));
      })
      .join("");
    return axis + rows + (Number.isFinite(now) ? note("当前 " + date(now)) : "");
  });
}
export const occupancy = define(
  {
    id: "occupancy",
    name: "资源占用时间轴",
    description: "在统一时钟下查看占用与预计释放，斜纹区分预计时段。",
    references: ["resources&item=res-timeline"],
    props: "items[{id,label,start,end,estimated?,status?,tone?}] 和 now 均为同一时区 YYYY-MM-DDTHH:mm；select → {id}。",
  },
  intervals(false),
);
export const gantt = define(
  {
    id: "gantt",
    name: "甘特排期",
    description: "在共同日历上比较任务起止，缺失或异常区间保留待核对记录。",
    references: ["weft&item=weft-gantt"],
    props: "items[{id,label,start,end,status?,tone?,note?}]，日期 YYYY-MM-DD，含首尾；select → {id}。",
  },
  intervals(true),
);

export const steps = define(
  {
    id: "steps",
    name: "执行步骤",
    description: "按调用顺序定位单步耗时与状态，选择后可联动对应回执。",
    references: ["prism&item=prism-steps"],
    props: "items[{id,label,tool?,ms?,status,tone?}] 按执行顺序传入；select → {id}。",
  },
  workflow(({ items, pick }) => {
    const max = items.reduce((n, row) => (known(row.ms) ? Math.max(n, row.ms) : n), 0);
    return items
      .map((row, i) =>
        pick(
          row,
          `<span class="ocu-wf-index" data-tone="${tone(row)}">${String(i + 1).padStart(2, "0")}</span>` +
            stack(label(row), note(row.tool)) +
            stack(badge(row), note(known(row.ms) ? number(row.ms) + " ms" : "耗时未记录")) +
            meter(row.ms, max),
          "ocu-wf-step",
        ),
      )
      .join("");
  }),
);

export const receipt = define(
  {
    id: "receipt",
    name: "调用参数与回执",
    description: "核对所选步骤的参数和回执。未知结果保持未知，查看不触发重试。",
    references: ["prism&item=prism-receipt"],
    props:
      "items[{id,label,input?,output?,status,tone?}]，字段使用脱敏纯文本，tab 为 input 或 output；select → {id,tab}。",
  },
  workflow(({ items, pick, current, props }) => {
    const tab = props.tab === "input" ? "input" : "output";
    const buttons = items.map((row) => pick(row, label(row), "", { active: current === row, extra: { tab } })).join("");
    const tabs = ["input", "output"]
      .map((key) => pick(current, key === "input" ? "参数" : "回执", "", { active: tab === key, extra: { tab: key } }))
      .join("");
    const value = current[tab];
    return (
      `<div class="ocu-wf-scroll ocu-wf-columns">${buttons}</div>` +
      pair(badge(current), `<span class="ocu-wf-tabs" role="group" aria-label="记录类型">${tabs}</span>`) +
      `<pre tabindex="0" role="region" aria-label="${tab === "input" ? "调用参数" : "调用回执"}">${typeof value === "string" && value ? esc(value) : "暂无记录"}</pre>`
    );
  }),
);

export const board = define(
  {
    id: "board",
    name: "任务看板",
    description: "按业务阶段分列任务，点选任务查看详情，保留空列与未分类记录。",
    references: ["weft&item=weft-board"],
    props: "columns[{id,label}]，items[{id,label,column,owner?,note?,status?,tone?}]；select → {id}，不移动任务。",
  },
  workflow(({ items, props, pick }) => {
    const columns = new Map(
      list(props.columns)
        .filter((c) => validId(c.id))
        .map((c) => [c.id, { ...c, rows: [] }]),
    );
    for (const row of items) {
      if (!columns.has(row.column) && !columns.has(null)) columns.set(null, { label: "未分类", rows: [] });
      (columns.get(row.column) || columns.get(null)).rows.push(row);
    }
    return `<div class="ocu-wf-scroll ocu-wf-columns">${[...columns.values()]
      .map((col) => {
        const tasks = col.rows
          .map((row) =>
            pick(
              row,
              `<span class="ocu-wf-task">${thread(row)}${label(row)}</span>` +
                pair(note(row.owner), badge(row)) +
                note(row.note),
            ),
          )
          .join("");
        return `<div class="ocu-wf-lane" role="group" aria-label="${text(col.label)}">
      ${pair(label(col), note(col.rows.length))}${tasks || empty("暂无任务")}</div>`;
      })
      .join("")}</div>`;
  }),
);

export const dependencies = define(
  {
    id: "dependencies",
    name: "任务依赖",
    description: "围绕当前任务核对直接前置和后续，点击关联任务继续追溯。",
    references: ["weft&item=weft-deps"],
    props: "items[{id,label,dependsOn:[任务 ID],status?,tone?}]，selected 指定中心；select → {id}。",
  },
  workflow(({ items, current, pick, reliable }) => {
    const deps = (row) => (Array.isArray(row.dependsOn) ? [...new Set(row.dependsOn)] : []);
    const byId = new Map(items.filter(reliable).map((row) => [row.id, row]));
    const buttons = (rows) =>
      rows.map((row) => pick(row, pair(label(row), badge(row)), "", { active: current === row })).join("");
    const stages = items.map((row) => pick(row, label(row), "", { active: current === row })).join("");
    const earlier = deps(current).map((id) => byId.get(id));
    const missing = earlier.filter((row) => !row || row === current).length;
    const later = items.filter((row) => row !== current && reliable(current) && deps(row).includes(current.id));
    const incoming =
      buttons(earlier.filter((row) => row && row !== current)) +
      (missing ? note(missing + " 项引用待核对") : "") +
      (!Array.isArray(current.dependsOn) ? note("前置关系未记录") : "");
    const sections = [incoming, buttons([current]), buttons(later)];
    return `<div class="ocu-wf-scroll ocu-wf-columns">${stages}</div>
    <div class="ocu-wf-chain">${["直接前置", "当前任务", "直接后续"]
      .map((title, i) => `<div>${note(title)}${sections[i] || note("无已知关联")}</div>`)
      .join("")}</div>`;
  }),
);

export const workload = define(
  {
    id: "workload",
    name: "成员负载",
    description: "按人和时段核对实际用量与上限，选单元格查看超额或缺失数据。",
    references: ["weft&item=weft-load"],
    props: "columns[{id,label}]，items[{id,label,limit,values:[用量…]}]，unit、column；select → {id,column}。",
  },
  workflow(({ items, props, pick, selected }) => {
    const columns = list(props.columns);
    if (
      !columns.length ||
      columns.some((c) => !validId(c.id)) ||
      new Set(columns.map((c) => c.id)).size !== columns.length
    )
      return empty("时段待核对");
    let readout = "";
    const column = columns.some((c) => c.id === props.column) ? props.column : columns[0].id;
    const rows = items
      .map(
        (row) =>
          stack(label(row), note(known(row.limit) ? "上限 " + number(row.limit) + (props.unit || "") : "上限未知")) +
          columns
            .map((col, i) => {
              const value = row.values?.[i];
              const active = row === selected && column === col.id;
              const comparable = known(value) && known(row.limit);
              const over = comparable && value > row.limit;
              const summary = `${text(row.label)} · ${text(col.label)} · ${amount(value, props.unit)}${over ? " · 超额 " + number(value - row.limit) : ""}`;
              if (active) readout = summary;
              const intensity = comparable ? Math.round(pct(value, row.limit) * 0.21) : 0;
              return pick(row, `${known(value) ? number(value) : "—"}${over ? note("超额") : ""}`, "", {
                active,
                extra: { column: col.id },
                attrs: `data-over="${over}" aria-label="${summary}" style="--wf-intensity:${intensity}%"`,
              });
            })
            .join(""),
      )
      .join("");
    return `<div class="ocu-wf-scroll"><div class="ocu-wf-heat" style="--wf-days:${columns.length}"><span></span>
    ${columns.map((col) => note(col.label || col.id)).join("")}${rows}</div></div><span role="status">${readout}</span>`;
  }),
);

export const timeline = define(
  {
    id: "timeline",
    name: "跟进时间线",
    description: "按传入顺序复核跟进、审批或操作记录，点选单条查看关联对象。",
    references: [],
    props: "items[{id,label,time,owner?,note?,status?,tone?}]；select → {id}。",
  },
  workflow(({ items, pick }) =>
    items
      .map((row) =>
        pick(
          row,
          `<i class="ocu-wf-point" aria-hidden="true" data-tone="${tone(row)}"></i>` +
            pair(label(row), note(row.time)) +
            note(row.note) +
            pair(note(row.owner), badge(row)),
        ),
      )
      .join(""),
  ),
);

export const objects = define(
  {
    id: "objects",
    name: "对象选择列表",
    description: "按名称、摘要或状态查找对象，选择后联动详情。",
    references: [],
    props: "items[{id,label,initials?,note?,status?,tone?}]，仅搜索当前传入的项目；select → {id}。",
  },
  workflow(
    ({ items, pick }) =>
      search("搜索名称、摘要或状态") +
      `<div class="ocu-wf-scroll">${items
        .map((row) =>
          pick(
            row,
            `<span class="ocu-wf-task">
    ${row.initials ? `<span class="ocu-wf-index" data-tone="${tone(row)}">${esc(row.initials)}</span>` : ""}
    ${stack(label(row), note(row.note))}</span>${badge(row)}`,
          ),
        )
        .join("")}</div>`,
  ),
);

/* The register and each count refer to one physical item. A purchase can only
   be linked once. Allocation is in cents, with the rounding remainder carried. */
(() => {
  const {
    db,
    ui,
    route,
    go,
    head,
    btn,
    tag,
    icon,
    money,
    sum,
    esc,
    options,
    empty,
    render,
    modal,
    closeModal,
    canWrite,
    toast,
    log,
    post,
    csv,
  } = F;
  const categories = ["电脑设备", "影像设备", "办公家具", "网络设备"];
  const departments = ["产品设计部", "品牌中心", "综合管理部", "技术研发部"];
  const people = ["许南", "林知夏", "陈远", "周庭", "沈嘉禾", "吴越", "方然", "梁钰"];
  const places = ["A 座 5F", "影棚 02", "B 座 3F", "机房 01"];
  const catalog = [
    ["移动图形工作站", "全画幅微单套机", "升降工作台", "云存储服务器"],
    ["交互设计一体机", "数字电影机", "模块化会议桌", "核心交换机"],
    ["专业图形显示器", "中画幅相机", "人体工学座椅", "边缘计算主机"],
  ];
  const states = ["在用", "闲置", "维修中"];
  const inks = ["var(--accent)", "var(--chart-2)", "var(--chart-3)", "var(--chart-5)"];
  const current = Number(db.today.slice(5, 7));
  const month = (item) => Number(item.date.slice(5, 7));
  const year = db.today.slice(0, 4);
  const asset = (id) => db.assets.find((x) => x.id === id);
  const category = (x) => categories.indexOf(x.cat);
  const purchase = (r) => r.type === "out" && r.cat === "设备购置";
  const availableRows = () => db.rows.filter((r) => purchase(r) && !db.assets.some((a) => a.source === r.id));
  const total = (a, m) =>
    Math.round(
      (Math.round(a.cost * 100) *
        Math.max(0, Math.min(a.life, (a.retired ? Math.min(m, Number(a.retired.slice(5, 7))) : m) - month(a)))) /
        a.life,
    );
  const depreciation = (a, m) => ({
    ...a,
    accumulated: total(a, m) / 100,
    expense: (total(a, m) - total(a, m - 1)) / 100,
    net: a.retired && m >= Number(a.retired.slice(5, 7)) ? 0 : (Math.round(a.cost * 100) - total(a, m)) / 100,
    writeoff: a.retired && m >= Number(a.retired.slice(5, 7)) ? (Math.round(a.cost * 100) - total(a, m)) / 100 : 0,
  });
  function register(fields, row) {
    const a = depreciation(
      {
        ...fields,
        date: row.date,
        cost: row.amount,
        source: row.id,
        history: [[row.date, "购入", row.name + " · " + row.id]],
      },
      current,
    );
    db.assets.unshift(a);
    return a;
  }
  db.assets = [];
  const nextId = () => "FA-" + String(26001 + db.assets.length);
  db.rows
    .filter(purchase)
    .reverse()
    .forEach((r, i) => {
      const k = i % 4;
      const a = register(
        {
          id: nextId(),
          name: catalog[Math.floor(i / 4) % catalog.length][k],
          cat: categories[k],
          life: [36, 48, 60, 60][k],
          dept: departments[k],
          owner: people[i % people.length],
          place: places[k],
          status: [5, 12, 16].includes(i) ? "闲置" : i === 7 ? "维修中" : "在用",
        },
        r,
      );
      a.history.unshift([r.date, a.status === "闲置" ? "入库" : "领用", a.dept + " · " + a.owner + " · " + a.place]);
      if (a.status === "维修中") a.history.unshift([db.today, "送修", "主板故障，等待返厂检测"]);
    });
  const status = (a) =>
    tag(a.status, a.status === "在用" ? "ok" : a.retired ? "bad" : a.status === "闲置" ? "neutral" : "warn");
  const pairs = (values) => values.map((x) => [x, x]);
  const units = () => [...new Set(db.assets.map((x) => x.dept))];
  const heading = (a) =>
    '<span class="ha-ident"><strong>' + esc(a.name) + "</strong><small>" + esc(a.id) + "</small></span>";
  const link = (a) =>
    '<button type="button" class="plain ha-link" data-act="asset-detail" data-id="' +
    a.id +
    '">' +
    heading(a) +
    "</button>";
  const prop = (name, value) =>
    '<span class="ha-field"><small>' + name + "</small><strong>" + value + "</strong></span>";
  const save = (form, text) =>
    btn("取消", "close") + '<button class="primary" type="submit" form="' + form + '">' + text + "</button>";
  const field = (label, name, value = "", attrs = "") =>
    '<label class="field">' +
    label +
    '<input name="' +
    name +
    '" required maxlength="32" value="' +
    esc(value) +
    '" ' +
    attrs +
    "></label>";
  const select = (label, name, items, value) =>
    '<label class="field">' + label + '<select name="' + name + '">' + options(items, value) + "</select></label>";
  function error(form, text) {
    const output = form.querySelector("output");
    output.textContent = text;
    output.scrollIntoView({ block: "nearest" });
  }
  const formEnd = '<output role="alert" class="full ha-error"></output></form>';
  const transfer = (a) => btn("变更保管与状态", "ha-change", a.id, "swap", "primary");
  const show = (name, act, opts, value) =>
    '<select aria-label="' +
    name +
    '" data-ha="' +
    act +
    '">' +
    options([["", name], ...pairs(opts)], value) +
    "</select>";

  // Four custom objects built from the same paper, edge and inset inks.
  const shapes = [
    '<path class="ha-side" d="M16 49V14Q16 10 20 10H75L80 13V52Z"/><rect x="19" y="12" width="61" height="40" rx="3"/><rect x="23" y="16" width="53" height="32" rx="1" class="ha-side"/><path d="M23 44 42 21 53 34 63 25 76 41V48H23Z" class="ha-light"/><path d="M63 48 76 31V48Z" class="ha-warm"/><circle cx="53" cy="24" r="3" class="ha-warm"/><path d="M19 52H80L95 63Q94 66 90 66H11Q7 66 6 63Z"/><path d="M23 55H77L83 59H17Z" class="ha-side"/><path d="M42 62H58M9 63H34M66 63H92" fill="none"/>',
    '<path d="M13 24H29L35 14H56L63 24H78L86 30 83 57H19L12 52Z" class="ha-side"/><path d="M18 29H35L40 19H61L67 29H86V57H18Z"/><path class="ha-side" d="M68 29H86V57H68Z"/><rect x="20" y="20" width="8" height="4" rx="1"/><circle cx="47" cy="43" r="17" class="ha-side"/><path d="M37 56 43 61 66 34 57 29Z" class="ha-side"/><circle cx="54" cy="48" r="17"/><circle cx="54" cy="48" r="13" class="ha-side"/><circle cx="54" cy="48" r="8" class="ha-light"/><circle cx="50" cy="44" r="4" class="ha-warm"/><rect x="45" y="22" width="11" height="4" rx="1" class="ha-warm"/><path d="M74 35V52M78 35V52M82 35V52" fill="none"/>',
    '<path d="M16 32H21V57H16ZM47 21H52V47H47ZM79 33H84V58H79ZM45 44H50V67H45Z" class="ha-side"/><path d="M10 27 49 12 90 27 48 44Z" class="ha-warm"/><path d="M10 27 48 44V49L10 32Z"/><path d="M48 44 90 27V32L48 49Z" class="ha-side"/><path d="M28 25 52 34 71 26 46 18Z"/><path d="M30 26 52 33 50 19 28 12Z" class="ha-side"/><path d="M37 21 43 23" fill="none"/>',
    '<path d="M19 13 41 6 82 14V55L59 67 19 56Z" class="ha-side"/><path d="M19 13 59 21 82 14 41 6Z"/><path d="M19 13 59 21V67L19 56Z"/>' +
      [0, 1, 2]
        .map(
          (i) =>
            '<g transform="translate(0 ' +
            i * 14 +
            ')"><path d="M23 18 55 25V34L23 27Z" class="ha-side"/><circle cx="29" cy="24" r="2" class="ha-warm"/><path d="M37 26 49 29M37 29 49 32" class="ha-light"/></g>',
        )
        .join("") +
      '<path d="M65 27 76 23M65 31 76 27M65 35 76 31" class="ha-light"/>',
  ];
  const picture = (k) =>
    '<svg class="ha-art" width="96" height="76" viewBox="0 0 100 76" aria-hidden="true" style="--obj:' +
    inks[k] +
    '"><ellipse cx="52" cy="65" rx="39" ry="6" stroke="none" fill="var(--obj)" opacity=".14"/>' +
    shapes[k] +
    "</svg>";
  const card = (a) =>
    '<button class="ha-card panel" type="button" data-act="asset-detail" data-id="' +
    a.id +
    '" style="--obj:' +
    inks[category(a)] +
    '">' +
    '<span class="between"><span class="muted sm">' +
    a.cat +
    "　·　" +
    a.id +
    "</span>" +
    status(a) +
    "</span>" +
    '<span class="ha-copy">' +
    heading({ ...a, id: a.dept + " · " + a.owner }) +
    picture(category(a)) +
    "</span>" +
    '<span class="between ha-card-value">' +
    prop("账面净值", money(a.net)) +
    '<span class="ha-open">' +
    icon("arrow-up-right", 16) +
    "</span></span></button>";
  const prefs = (ui.ha = { q: "", cat: "", dept: "", status: "", view: "grid", period: current, invFilter: "" });
  function filtered() {
    const q = prefs.q.trim().toLowerCase();
    return db.assets.filter(
      (a) =>
        ["cat", "dept", "status"].every((k) => !prefs[k] || prefs[k] === a[k]) &&
        [a.name, a.id, a.owner, a.source].some((v) => v.toLowerCase().includes(q)),
    );
  }
  const columns = ["编号", "资产名称", "类别", "购置日期", "部门", "保管人", "状态", "原值", "净值", "流水号"];
  F.pages.assets = () => {
    const target = asset(route.id);
    if (route.id) {
      const id = route.id;
      if (target && !filtered().includes(target)) Object.assign(prefs, { q: "", status: "", cat: "", dept: "" });
      delete route.id;
      queueMicrotask(() => {
        if (route.page === "assets" && !document.getElementById("dialog").open)
          F.actions["asset-detail"]({ dataset: { id } });
      });
    }
    const rows = filtered();
    const sizes = matchMedia("(max-width:610px)").matches ? [6,12,24] : [12,24,48];
    const page = F.paginate(rows, "资产台账", {sizes,selected:target});
    if (target) route.p = String(page.page);
    const totalCost = sum(rows, "cost"),
      net = sum(rows, "net");
    const pct = totalCost ? Math.round((net / totalCost) * 1000) / 10 : 0;
    const tabs = [
      ["grid", "squares-four", "卡片"],
      ["table", "rows", "表格"],
    ]
      .map(
        ([id, glyph, label]) =>
          '<button type="button" data-act="ha-view" data-id="' +
          id +
          '" aria-pressed="' +
          (prefs.view === id) +
          '">' +
          icon(glyph, 15) +
          label +
          "</button>",
      )
      .join("");
    const body =
      prefs.view === "grid"
        ? '<section class="ha-register"><div class="ha-grid">' + page.items.map(card).join("") + "</div></section>" +
          (page.html ? '<div class="panel ha-pager">' + page.html + '</div>' : '')
        : '<section class="panel"><div class="table-wrap"><table class="ha-table"><thead><tr><th>资产 / 编号</th><th>类别</th><th>部门 / 保管人</th><th>购置日期</th><th>状态</th><th class="right">原值</th><th class="right">账面净值</th><th>操作</th></tr></thead><tbody>' +
          page.items
            .map(
              (a) =>
                "<tr><td>" +
                link(a) +
                "</td><td>" +
                a.cat +
                "</td><td>" +
                esc(a.dept + " · " + a.owner) +
                "</td><td>" +
                a.date +
                "</td><td>" +
                status(a) +
                '</td><td class="right">' +
                money(a.cost) +
                '</td><td class="right">' +
                money(a.net) +
                "</td><td>" +
                btn("详情", "asset-detail", a.id, "", "link") +
                "</td></tr>",
            )
            .join("") +
          "</tbody></table></div>" + page.html + "</section>";
    return (
      head(
        "资产台账",
        "截至 " + db.today + " · 人民币",
        btn("导出", "ha-export", "", "download-simple") +
          (canWrite() ? btn("登记资产", "new-asset", "", "plus", "primary") : ""),
      ) +
      '<section class="panel"><div class="toolbar ha-tools"><form id="ha-find"><input name="query" type="search" aria-label="搜索资产" placeholder="名称、编号、保管人或流水号" value="' +
      esc(prefs.q) +
      '"><button type="submit" aria-label="搜索">' +
      icon("magnifying-glass", 17) +
      "</button></form>" +
      show("全部类别", "cat", categories, prefs.cat) +
      show("全部部门", "dept", units(), prefs.dept) +
      show("全部状态", "status", [...states, "已报废"], prefs.status) +
      btn("重置", "ha-reset", "", "", "link") +
      '<div class="tabs">' +
      tabs +
      '</div></div><div class="ha-stats">' +
      prop("当前范围", rows.length + " 件资产") +
      prop("购置原值", money(totalCost)) +
      prop("累计折旧", money(sum(rows, "accumulated"))) +
      '<div class="ha-retain">' +
      prop("账面净值", money(net)) +
      '<span class="ha-meter"><small>净值率 ' +
      (rows.length ? pct + "%" : "—") +
      '</small><span class="bar"><i style="width:' +
      pct +
      '%"></i></span></span></div></div>' +
      (sum(rows, "writeoff")
        ? '<div class="ha-retired sm muted">本范围包含已报废资产，另扣除报废净值 ' +
          money(sum(rows, "writeoff")) +
          "</div>"
        : "") +
      "</section>" +
      (rows.length
        ? body
        : '<div class="panel pad">' + empty("没有符合条件的资产") + btn("重置筛选", "ha-reset") + "</div>")
    );
  };
  F.actions["ha-view"] = (b) => {
    prefs.view = b.dataset.id;
    render();
  };
  F.actions["ha-reset"] = () => {
    Object.assign(prefs, { dept: "", status: "", q: "", cat: "" });
    go("assets", {}, true);
  };
  F.actions["ha-export"] = () =>
    csv("资产台账", [
      columns,
      ...filtered().map((a) => [a.id, a.name, a.cat, a.date, a.dept, a.owner, a.status, a.cost, a.net, a.source]),
    ]);
  F.actions["asset-detail"] = (b) => {
    const a = asset(b.dataset.id);
    if (!a) return toast("未找到该资产");
    modal(
      "资产详情",
      '<div class="ha-hero">' +
        picture(category(a)) +
        "<div>" +
        heading(a) +
        "</div>" +
        status(a) +
        "</div>" +
        '<div class="ha-props">' +
        [
          ["购置原值", money(a.cost)],
          ["账面净值", money(a.net)],
          ["累计折旧", money(a.accumulated)],
          ...(a.retired ? [["报废净值", money(a.writeoff)]] : []),
          ["折旧期限", a.life + " 个月"],
          ["部门", esc(a.dept)],
          ["保管人", esc(a.owner)],
          ["存放位置", esc(a.place)],
          ["购置流水", btn(a.source, "row-detail", a.source, "", "link")],
        ]
          .map(([n, v]) => prop(n, v))
          .join("") +
        "</div>" +
        '<h3>资产履历</h3><ol class="ha-history">' +
        a.history
          .map(
            ([date, what, detail]) =>
              "<li><time>" +
              date +
              "</time><div><b>" +
              what +
              '</b><p class="muted">' +
              esc(detail) +
              "</p></div></li>",
          )
          .join("") +
        "</ol>",
      btn("关闭", "close") +
        (canWrite() && !a.retired ? btn("报废", "ha-retire", a.id, "", "danger") + transfer(a) : ""),
    );
  };
  const custody = (a) =>
    select("所属部门", "dept", pairs(departments), a.dept) +
    field("保管人", "owner", a.owner) +
    field("存放位置", "place", a.place) +
    select("使用状态", "status", pairs(states), a.status);
  F.actions["new-asset"] = (b) => {
    if (!canWrite()) return;
    const unlinked = availableRows();
    const selected = unlinked.find((x) => x.id === b.dataset.id);
    modal(
      "登记资产",
      '<form class="form-grid" id="ha-add">' +
        field("资产名称", "name", "", "placeholder=如移动工作站") +
        select("资产类别", "cat", pairs(categories)) +
        select(
          "折旧期限",
          "life",
          [36, 48, 60, 120].map((n) => [String(n), n + " 个月"]),
        ) +
        '<label class="field">购置来源<select name="source" id="ha-source">' +
        options(
          [["", "新建购置支出"], ...unlinked.map((r) => [r.id, r.id + " · " + money(r.amount)])],
          selected?.id || "",
        ) +
        "</select></label>" +
        '<div class="full ha-buy" ' +
        (selected ? "hidden" : "") +
        ">" +
        field("供应商", "vendor") +
        field("购置金额（元）", "amount", "", "type=number min=0.01 step=0.01") +
        '<div class="full">' +
        F.bankPicker("付款账户") +
        "</div></div>" +
        '<div id="ha-source-info" class="full sm muted"></div>' +
        custody({}) +
        formEnd,
      save("ha-add", "确认登记"),
    );
    sourceChanged(document.getElementById("ha-source"));
  };
  function sourceChanged(el) {
    const r = availableRows().find((r) => r.id === el.value);
    const buy = el.form.querySelector(".ha-buy");
    buy.hidden = !!r;
    buy.querySelectorAll("input,select").forEach((x) => (x.disabled = !!r));
    document.getElementById("ha-source-info").textContent = r
      ? r.date + " · " + r.name + " · " + money(r.amount) + "，关联后不重复扣款。"
      : "确认后会在 " + db.today + " 新增一笔设备购置支出。";
  }
  F.actions["ha-change"] = (b) => {
    if (!canWrite()) return;
    const a = asset(b.dataset.id);
    if (!a || a.retired) return;
    modal(
      "变更保管与状态",
      '<form class="form-grid" id="ha-handover" data-id="' +
        a.id +
        '"><div class="full ha-hero">' +
        picture(category(a)) +
        heading(a) +
        status(a) +
        "</div>" +
        custody(a) +
        '<label class="field full">变更原因<input required maxlength="64" name="note" placeholder="如部门转交、入库或维修"></label>' +
        formEnd,
      btn("返回", "asset-detail", a.id) + save("ha-handover", "确认变更"),
    );
  };

  F.actions["ha-retire"] = (b) => {
    const a = asset(b.dataset.id);
    if (!canWrite() || !a || a.retired) return;
    modal(
      "确认报废",
      '<form class="stack" id="ha-retire" data-id="' +
        a.id +
        '">' +
        heading(a) +
        "<p>以 " +
        db.today +
        " 为报废日，账面净值将减少 <strong>" +
        money(a.net) +
        "</strong>。本次模拟无回收款，不产生收支流水。</p>" +
        '<p class="muted sm">报废后不能转交，已有盘点清单保持不变。后续盘点将不再计入此资产。</p>' +
        field("报废原因", "reason") +
        formEnd,
      btn("取消", "asset-detail", a.id) + '<button type="submit" form="ha-retire" class="danger">确认报废</button>',
    );
  };

  // Stocktakes snapshot custodians and places so later transfers never rewrite history.
  function cycle(name, dept, date = db.today) {
    return {
      id: "PD-" + String(26001 + db.inventory.length),
      name,
      dept,
      date,
      closed: false,
      items: db.assets
        .filter((a) => (!a.retired || a.retired > date) && (!dept || a.dept === dept) && a.date <= date)
        .map((a) => ({
          id: a.id,
          place: a.place,
          owner: a.owner,
          result: "",
          note: "",
          resolved: "",
        })),
    };
  }
  db.inventory = [];
  const prior = cycle("五月月末抽盘", departments[0], year + "-05-31");
  prior.items.forEach((t) => (t.result = "相符"));
  prior.closed = true;
  db.inventory.push(prior);
  const active = cycle("半年度设备盘点", "");
  active.items.slice(0, 6).forEach((t) => (t.result = "相符"));
  if (active.items.length > 6)
    Object.assign(active.items[6], { result: "位置差异", note: "暂借至会议室，等待保管人核实。" });
  db.inventory.unshift(active);
  const pending = (item) => item.result && item.result !== "相符" && !item.resolved;
  const count = (c) => c.items.filter((t) => !!t.result).length;
  const pct = (c) => (c.items.length ? Math.round((count(c) / c.items.length) * 100) : 0);
  const chosen = () => db.inventory.find((x) => x.id === route.id) || db.inventory[0];
  const finishable = (c) => c.items.length === count(c) && !c.items.some(pending);
  const progress = (c) => '<div class="bar"><i style="width:' + pct(c) + '%"></i></div>';
  const countTag = (c) => (c.closed ? tag("已结束", "ok") : tag("进行中", "brand"));
  function countItem(t, c) {
    const a = asset(t.id);
    let controls = "";
    if (canWrite() && !c.closed) {
      if (pending(t)) controls = btn("复核差异", "ha-count-note", t.id, "", "small");
      else
        controls =
          (!t.result ? btn("相符", "ha-same", t.id, "check", "subtle small") : "") +
          btn(t.result ? "修改" : "差异", "ha-count-note", t.id, "", "plain small");
    }
    return (
      '<div class="ha-count-row"><div class="row">' +
      picture(category(a)) +
      link(a) +
      '</div><span class="ha-custody">' +
      esc(t.owner) +
      " · " +
      esc(t.place) +
      "</span><span>" +
      tag(
        t.resolved ? "已复核" : t.result || "待盘点",
        t.resolved || t.result === "相符" ? "ok" : pending(t) ? "warn" : "neutral",
      ) +
      '</span><div class="row">' +
      controls +
      "</div>" +
      (t.note
        ? '<div class="ha-diff sm">' +
          esc(t.result + " · " + t.note + (t.resolved ? "　复核结果 · " + t.resolved : "")) +
          "</div>"
        : "") +
      "</div>"
    );
  }
  F.pages.inventory = () => {
    const c = chosen(),
      diff = c.items.filter(pending);
    const groups = {
      全部: c.items,
      待盘点: c.items.filter((t) => !t.result),
      待复核: diff,
      已核实: c.items.filter((t) => t.result && !pending(t)),
    };
    const filter = prefs.invFilter || "全部";
    const page = F.paginate(groups[filter], "盘点清单", { params:{id:c.id} });
    return (
      head(
        "资产盘点",
        "按批次核对实物、保管人和存放位置",
        canWrite() ? btn("发起盘点", "ha-cycle", "", "plus", "primary") : "",
      ) +
      '<div class="ha-split"><section class="panel pad"><h2>盘点批次</h2><div class="ha-cycles">' +
      db.inventory
        .map(
          (batch) =>
            '<button type="button" data-act="ha-batch" aria-pressed="' +
            (batch === c) +
            '" data-id="' +
            batch.id +
            '"><span class="between"><strong>' +
            esc(batch.name) +
            "</strong>" +
            countTag(batch) +
            "</span><small>" +
            batch.date +
            " · " +
            esc(batch.dept || "全部部门") +
            "</small>" +
            progress(batch) +
            '<span class="between"><small>已实盘 ' +
            count(batch) +
            " / " +
            batch.items.length +
            "</small>" +
            icon("caret-right", 14) +
            "</span></button>",
        )
        .join("") +
      '</div></section><section class="panel ha-items"><div class="ha-count-top"><div class="between wrap"><div><h2>' +
      esc(c.name) +
      "</h2><small>" +
      c.id +
      " · " +
      esc(c.dept || "全部部门") +
      "</small></div>" +
      (c.closed
        ? countTag(c)
        : canWrite()
          ? '<button type="button" class="primary" data-act="ha-finish" ' +
            (finishable(c) ? "" : "disabled") +
            ">结束盘点</button>"
          : "") +
      '</div><div class="between wrap"><span><b>' +
      pct(c) +
      "%</b>　已实盘 " +
      count(c) +
      " / " +
      c.items.length +
      '</span><span class="sm">' +
      (diff.length
        ? diff.length + " 件差异待复核"
        : c.closed
          ? "本批次已归档"
          : finishable(c)
            ? "已全部核实"
            : "核实所有项目后可结束盘点") +
      "</span></div>" +
      progress(c) +
      "</div>" +
      '<div class="panel-head wrap"><div class="tabs">' +
      Object.entries(groups)
        .map(
          ([g, arr]) =>
            '<button type="button" data-act="ha-filter" data-id="' +
            g +
            '" aria-pressed="' +
            (filter === g) +
            '">' +
            g +
            " " +
            arr.length +
            "</button>",
        )
        .join("") +
      "</div>" +
      btn("导出批次", "ha-count-export", "", "download-simple", "small") +
      "</div>" +
      (groups[filter].length
        ? page.items.map((t) => countItem(t, c)).join("") + page.html
        : empty("此批次暂无" + filter + "资产")) +
      "</section></div>"
    );
  };
  F.actions["ha-count-export"] = () => {
    const c = chosen();
    csv(c.id, [
      ["资产编号", "名称", "盘点时保管人", "盘点时位置", "实盘结果", "差异说明", "复核结果"],
      ...c.items.map((t) => [t.id, asset(t.id).name, t.owner, t.place, t.result || "待盘点", t.note, t.resolved]),
    ]);
  };
  F.actions["ha-batch"] = (b) => {
    prefs.invFilter = "";
    go("inventory", { id: b.dataset.id });
  };
  F.actions["ha-filter"] = (b) => {
    prefs.invFilter = b.dataset.id;
    go("inventory", {id:chosen().id}, true);
  };
  F.actions["ha-cycle"] = () => {
    if (!canWrite()) return;
    modal(
      "发起盘点",
      '<form id="ha-create" class="stack">' +
        field("批次名称", "name") +
        select("盘点范围", "dept", [["", "全部部门"], ...pairs(units())]) +
        '<p class="muted sm">按当前时点生成清单。后续的资产登记与转交不会改动本次清单。</p>' +
        formEnd,
      save("ha-create", "生成清单"),
    );
  };
  function record(t, result, note = "", resolved = "") {
    if (!canWrite() || chosen().closed) return;
    Object.assign(t, { result, note, resolved });
    const a = asset(t.id);
    const detail = [chosen().name, result, note, resolved].filter(Boolean).join(" · ");
    a.history.unshift([db.today, resolved ? "差异复核" : "盘点", detail]);
    log(resolved ? "复核差异" : "资产盘点", a.id, detail);
    render();
    toast(resolved ? "差异复核已记录" : "已记录 · " + result);
  }
  F.actions["ha-same"] = (b) => {
    const t = chosen().items.find((t) => t.id === b.dataset.id);
    if (t && !t.result) record(t, "相符");
  };
  F.actions["ha-count-note"] = (b) => {
    if (!canWrite() || chosen().closed) return;
    const t = chosen().items.find((t) => t.id === b.dataset.id);
    const a = asset(t.id);
    modal(
      pending(t) ? "复核盘点差异" : "登记实盘结果",
      '<form class="stack" id="ha-note" data-id="' +
        a.id +
        '">' +
        heading(a) +
        '<div class="muted">清单记录　' +
        esc(t.owner + " · " + t.place) +
        "</div>" +
        (pending(t)
          ? "<div>" +
            esc(t.result + " · " + t.note) +
            '</div><p class="sm muted">请先核实差异。需调整保管信息时，在资产详情中完成变更。</p>' +
            field("复核结果", "resolved")
          : select(
              "实盘结果",
              "result",
              pairs(["位置差异", "未找到", "保管人差异", "相符"]),
              t.result || "位置差异",
            ) +
            '<label class="field">差异说明<input name="note" maxlength="80" placeholder="有差异时必填" value="' +
            esc(t.note) +
            '"></label>') +
        formEnd,
      btn("资产详情", "asset-detail", a.id) + save("ha-note", pending(t) ? "确认已核实" : "保存结果"),
    );
  };
  F.actions["ha-finish"] = () => {
    if (!canWrite() || !finishable(chosen()) || chosen().closed) return;
    const c = chosen();
    modal(
      "结束盘点",
      esc(c.name) + " 共 " + c.items.length + " 件，已核实所有差异。结束后清单将只读。",
      btn("取消", "close") + btn("确认结束", "ha-archive", c.id, "", "primary"),
    );
  };
  F.actions["ha-archive"] = (b) => {
    const c = chosen();
    if (!canWrite() || !finishable(c) || c.closed || b.dataset.id !== c.id) return;
    c.closed = true;
    log("结束盘点", c.id, c.name);
    closeModal();
    prefs.invFilter = "";
    render();
    toast("本批次已归档");
  };

  // Period selection affects the category rollup and register, not the trend's date range.
  function schedule() {
    return Array.from({ length: current }, (_, i) => {
      const rows = db.assets.filter((a) => month(a) <= i + 1).map((a) => depreciation(a, i + 1));
      return { rows, value: sum(rows, "expense"), m: i + 1 };
    });
  }
  function depSelection() {
    return schedule()[prefs.period - 1].rows.filter((a) => !prefs.depCat || a.cat === prefs.depCat);
  }
  F.pages.depreciation = () => {
    const periods = schedule(),
      max = Math.max(...periods.map((p) => p.value), 1);
    const { rows, value, m } = periods[prefs.period - 1];
    const selected = depSelection();
    const page = F.paginate(selected, "折旧明细");
    const showLoss = selected.some((a) => a.retired && a.writeoff > 0);
    return (
      head(
        "折旧分析",
        year + " 年 · 按月直线分摊，购入次月起计提，演示残值为零",
        btn("导出明细", "ha-dep-export", "", "download-simple"),
      ) +
      '<div class="ha-dep"><section class="panel pad"><div class="between wrap"><h2>每月折旧</h2><span class="sm muted">选择月份查看明细 · 元</span></div><div class="ha-chart">' +
      periods
        .map(
          (p) =>
            '<button type="button" aria-pressed="' +
            (p.m === m) +
            '" data-act="ha-month" data-id="' +
            p.m +
            '"><span class="ha-column" style="height:' +
            (p.value / max) * 71 +
            '%"><b data-short="' + Math.round(p.value) + '">' +
            F.num(p.value, 2) +
            "</b></span><span>" +
            p.m +
            " 月</span></button>",
        )
        .join("") +
      '</div></section><section class="panel pad"><div class="between"><h2>' +
      m +
      ' 月折旧构成</h2><b class="amount">' +
      money(value) +
      '</b></div><div class="ha-cats">' +
      categories
        .map((name, k) => {
          const v = sum(
            rows.filter((a) => a.cat === name),
            "expense",
          );
          return (
            '<button type="button" data-act="ha-dep-cat" data-id="' +
            name +
            '" aria-pressed="' +
            (prefs.depCat === name) +
            '"><span>' +
            name +
            '</span><span class="bar"><i style="width:' +
            (value ? (100 * v) / value : 0) +
            "%;background:" +
            inks[k] +
            '"></i></span><strong>' +
            money(v) +
            "</strong></button>"
          );
        })
        .join("") +
      "</div></section></div>" +
      '<section class="panel"><div class="panel-head wrap"><h2>' +
      m +
      " 月明细 · " +
      (prefs.depCat || "全部类别") +
      "</h2>" +
      (prefs.depCat ? btn("全部类别", "ha-dep-cat", "", "", "link") : "") +
      '<span class="muted sm">共 ' +
      selected.length +
      " 件 · 当月折旧 " +
      money(sum(selected, "expense")) +
      "</span></div>" +
      (selected.length
        ? '<div class="table-wrap"><table class="ha-dep-table"><thead><tr><th>资产 / 编号</th><th>购置日期</th><th>折旧期限</th><th class="right">原值</th><th class="right">当月折旧</th><th class="right">累计折旧</th>' +
          (showLoss ? '<th class="right">报废净值</th>' : "") +
          '<th class="right">期末净值</th></tr></thead><tbody>' +
          page.items
            .map(
              (a) =>
                "<tr><td>" +
                link(a) +
                "</td><td>" +
                a.date +
                "</td><td>" +
                a.life +
                ' 个月</td><td class="right">' +
                money(a.cost) +
                '</td><td class="right">' +
                money(a.expense) +
                '</td><td class="right">' +
                money(a.accumulated) +
                "</td>" +
                (showLoss ? '<td class="right">' + money(a.writeoff) + "</td>" : "") +
                '<td class="right">' +
                money(a.net) +
                "</td></tr>",
            )
            .join("") +
          "</tbody></table></div>" + page.html
        : empty("该月份暂无此类资产")) +
      "</section>"
    );
  };
  F.actions["ha-month"] = (b) => {
    prefs.period = Number(b.dataset.id);
    go("depreciation", {}, true);
  };
  F.actions["ha-dep-cat"] = (b) => {
    prefs.depCat = prefs.depCat === b.dataset.id ? "" : b.dataset.id;
    go("depreciation", {}, true);
  };
  F.actions["ha-dep-export"] = () =>
    csv("折旧明细-" + year + "-" + prefs.period, [
      ["资产编号", "名称", "购置日期", "期限（月）", "原值", "当月折旧", "累计折旧", "报废净值", "期末净值"],
      ...depSelection().map((a) => [
        a.id,
        a.name,
        a.date,
        a.life,
        a.cost,
        a.expense,
        a.accumulated,
        a.writeoff,
        a.net,
      ]),
    ]);

  document.addEventListener("change", (e) => {
    if (e.target.id === "ha-source") sourceChanged(e.target);
    if (e.target.dataset.ha) {
      prefs[e.target.dataset.ha] = e.target.value;
      prefs.q = document.querySelector("#ha-find input")?.value || "";
      go("assets", {}, true);
    }
  });
  document.addEventListener("submit", (e) => {
    const form = e.target;
    if (!form.id.startsWith("ha-")) return;
    e.preventDefault();
    const d = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
    if (form.id === "ha-find") {
      prefs.q = d.query;
      go("assets", {}, true);
      return;
    }
    if (!canWrite()) return;
    if ([...form.elements].some((x) => x.required && !x.disabled && !x.value.trim()))
      return error(form, "请填写完整信息。");
    if (form.id === "ha-add") {
      const id = nextId();
      const r = d.source
        ? availableRows().find((r) => r.id === d.source)
        : post({
            type: "out",
            account: d.account,
            name: d.vendor,
            amount: Number(d.amount),
            cat: "设备购置",
            note: d.name,
            source: id,
          });
      if (!r) return error(form, d.source ? "此流水已被关联。" : "请检查付款金额和可用余额。");
      const a = register(
        {
          id,
          name: d.name,
          dept: d.dept,
          cat: d.cat,
          life: Number(d.life),
          owner: d.owner,
          place: d.place,
          status: d.status,
        },
        r,
      );
      a.history.unshift([db.today, "登记", a.dept + " · " + a.owner + " · " + a.place + " · " + a.status]);
      log("登记资产", id, a.name + " · " + r.id);
      Object.assign(prefs, { q: "", status: "", cat: "", dept: "" });
      closeModal();
      if (route.page === "assets") go("assets", {}, true);
      else render();
      toast("已登记 " + id + "，关联流水 " + r.id);
    }
    if (form.id === "ha-handover") {
      const a = asset(form.dataset.id),
        changed = ["owner", "dept", "place", "status"].filter((k) => a[k] !== d[k]);
      if (a.retired) return error(form, "已报废资产不能修改。");
      if (!changed.length) return error(form, "请选择新的保管人、部门、位置或状态。");
      const message = changed.map((k) => a[k] + " → " + d[k]).join("，") + " · " + d.note;
      for (const k of changed) a[k] = d[k];
      a.history.unshift([db.today, "变更", message]);
      log("变更资产", a.id, message);
      closeModal();
      render();
      toast("已更新 " + a.id);
    }
    if (form.id === "ha-retire") {
      const a = asset(form.dataset.id);
      if (!a || a.retired) return;
      const detail = d.reason + " · 报废净值 " + money(a.net);
      Object.assign(a, depreciation({ ...a, retired: db.today, status: "已报废" }, current));
      a.history.unshift([db.today, "报废", detail]);
      log("资产报废", a.id, detail);
      closeModal();
      render();
      toast("已报废 " + a.id);
    }
    if (form.id === "ha-create") {
      const c = cycle(d.name, d.dept);
      if (!c.items.length) return error(form, "所选部门没有可盘点的资产。");
      db.inventory.unshift(c);
      prefs.invFilter = "";
      log("发起盘点", c.id, c.name);
      closeModal();
      go("inventory", { id: c.id });
      toast("已生成 " + c.items.length + " 件资产的盘点清单");
    }
    if (form.id === "ha-note") {
      const t = chosen().items.find((t) => t.id === form.dataset.id);
      if (d.result !== "相符" && !d.note && !d.resolved) return error(form, "请先填写差异说明。");
      closeModal();
      record(t, d.result || t.result, d.result === "相符" ? "" : d.note || t.note, d.resolved);
    }
  });
})();

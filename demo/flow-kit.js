"use strict";
// Each example owns its draft and never writes to the workspace or a network endpoint.
const orbitFlowKit = (() => {
  // One set of renderers serves both the Orbit group and individually mounted controls.
  const props = typeof originalProps === "object" && originalProps ? originalProps : {};
  const emit = typeof originalEmit === "function" ? originalEmit : () => {};
  const ph = (glyph, size = 17) => Scene.icon(glyph, size);
  const customMembers = Array.isArray(props.members);
  const teamLabel = props.label || (customMembers ? "成员" : "报价复核人");
  const measured = Object.hasOwn(props,"unit") || (props.label && Array.isArray(props.data));
  const members = customMembers ? props.members.map(x => String(x?.label))
    : ["林清", "高悦", "陈筱", "沈宇", "方言", "叶禾"];
  const memberId = i => customMembers ? props.members[i].id : i;
  const queue = Array.isArray(props.items) ? props.items :
    ["渠道归因", "套餐续费", "回款核对"].map((label, id) => ({ label, id }));
  const customGuard = !!(props.label || props.labels || props.requestOnly);
  const hints = props.labels ?? {};
  const groupQueue = props.inboxMode === "queue";
  const grouped = groupQueue || Object.hasOwn(props, "groups");
  const notifications = grouped ? props.groups :
    ["合同审批", "跟进提醒", "对账结果"].map((label,id)=>({id,label,count:[2,1,3][id]}));
  const readable = Array.isArray(notifications) && notifications.every(g =>
    (Number.isFinite(g?.id) || typeof g?.id==="string" && g.id.trim()) &&
    typeof g?.label==="string" && g.label.trim() && Number.isSafeInteger(g.count) && g.count>=0) &&
    new Set(notifications.map(g=>String(g.id))).size===notifications.length;
  const face = (i) =>
    !customMembers && typeof scenePortrait === "function"
      ? `<img class="fk-face" src="${scenePortrait(i)}" alt="">`
      : `<span class="fk-face" aria-hidden="true">${esc(members[i].slice(0, 1))}</span>`;
  const item = (key, title, keywords, glyph, render) => ({
    id: "fk-" + key,
    title,
    keywords,
    icon: glyph,
    render,
  });
  const items = [
    item(
      "reorder",
      "拖动排序",
      "顺序 队列 拖拽 移动 置顶 reorder drag",
      "ArrowUpDown",
      () => `<ol class="fk-list" aria-label="${esc(props.label || "报表生成队列")}">
    ${queue.map(x => esc(x.label))
      .map(
        (name) => `<li class="fk-job">
      <button type="button" class="fk-grip" aria-label="拖动调整${name}，或使用上下方向键" aria-keyshortcuts="ArrowUp ArrowDown"><i></i></button>
      <span>${name}</span>${["上移", "下移"].map((a, j) => `<button type="button" class="fk-nudge" data-shift="${j ? 1 : -1}" aria-label="${a}${name}">${icon("ChevronDown", 16)}</button>`).join("")}
      </li>`,
      )
      .join("")}</ol><span class="fk-sr" role="status"></span>`,
    ),
    item(
      "guard",
      "二次确认开关",
      "共享 公开 权限 保护 受保护 安全 风险 确认 switch",
      "BadgeCheck",
      () => `
      <div class="fk-split"><b>${esc(props.label ?? (customGuard ? "操作确认" : "分享经营周报"))}</b><button type="button" class="fk-switch" role="switch" aria-label="${esc(customGuard ? props.label ?? "操作确认" : "启用公开链接")}" aria-checked="false" aria-expanded="false" aria-controls="fk-guard-review"></button></div>
      <div class="fk-zone fk-security" role="status"></div>
      <div id="fk-guard-review" class="fk-pair" hidden><button type="button">取消</button><button type="button" class="primary">${esc(customGuard ? hints.confirm ?? "确认" : "确认公开")}</button></div>`,
    ),
    item(
      "team",
      "成员选择",
      "堆叠 头像 协作 团队 多人 选择器 avatar popover",
      "Users",
      () => `
      <div class="fk-split"><b>${esc(teamLabel)}</b><small class="fk-people-count" role="status"></small></div>
      <button type="button" popovertarget="fk-picker" class="fk-stack" aria-label="编辑${esc(teamLabel)}"></button>
      <small class="fk-people"></small>
      <div id="fk-picker" popover="auto" role="dialog" aria-label="编辑${esc(teamLabel)}">
      <b>${customMembers || props.label ? "选择" + esc(teamLabel) : "选择复核人"}</b>
      ${members.map((name, i) => `<label>${face(i)}${esc(name)}<input type="checkbox" value="${i}"></label>`).join("")}
      <div class="fk-pair"><button type="button" popovertarget="fk-picker" popovertargetaction="hide">取消</button><button type="button" class="primary fk-apply">应用</button></div></div>`,
    ),
    item(
      "privacy",
      measured ? "数值遮盖" : "金额隐私",
      "隐私屏蔽 敏感信息 隐藏 显示 遮罩 脱敏 mask privacy",
      measured ? "ChartColumn" : "Wallet",
      () => `
      <div class="fk-split"><span>${esc(props.label || (measured ? "合计" : "本周实收"))}</span><button type="button" class="fk-mask"></button></div>
      <div class="fk-total" role="status"></div><div class="fk-bars" aria-hidden="true"></div>
      `,
    ),
    item(
      "version",
      "撤销与重做",
      "历史版本 快照 还原 redo undo 图表",
      "RefreshCcw",
      () => `
      <div class="fk-split"><small role="status"></small><div class="fk-history">
      ${["撤销", "重做"].map((a) => `<button type="button" aria-label="${a}图表更改">${ph("arrow-u-up-left")}</button>`).join("")}
      </div></div>
      <div class="fk-chart" aria-hidden="true"></div>
      <div class="fk-shapes" role="group" aria-label="周报图表样式">
      ${["柱状", "折线", "面积"].map((label, i) => `<button type="button" data-shape="${i}">${label}</button>`).join("")}
      </div>`,
    ),
    item(
      "rename",
      "行内重命名",
      "内联 输入 编辑 文件夹 名称 校验 inline edit",
      "PencilLine",
      () => `
      ${(renameItems()?.map(r=>r.label) ?? (Array.isArray(props.value) ? props.value : ["年度合同", "客户报价"]))
        .map(
          (name, i) => `<div class="fk-dir">
      <button type="button" class="fk-name">${ph("folder-simple", 20)}<span>${esc(name)}</span>${icon("Pencil", 16)}</button>
      <div class="fk-edit" hidden><input type="text" aria-label="文件夹名称" maxlength="16" aria-describedby="fk-hint"><button type="button" aria-label="保存名称">${icon("Check", 16)}</button><button type="button" aria-label="取消修改">${icon("X", 16)}</button></div>
      </div>`,
        )
        .join("")}
      <small role="status" id="fk-hint">点选名称编辑</small>`,
    ),
    item(
      "inbox",
      "分组通知",
      "消息 未读 已读 提醒 清空 收件箱 notification",
      "Inbox",
      () => !readable || !notifications.length
        ? `<small role="status">${esc(!readable ? "请核对分组和数量" : props.emptyLabel ?? "暂无记录")}</small>`
        : `<div class="fk-split"><b role="status"></b>${groupQueue ? "" : '<button type="button" class="fk-all">全部已读</button>'}</div>
      <div class="fk-groups">${notifications.map(({label}, i) => `<button type="button" data-group="${i}">${icon(grouped ? "Inbox" : ["BadgeCheck", "Clock3", "ReceiptText"][i], 17)}<span>${esc(label)}</span><b></b></button>`).join("")}</div>`,
    ),
    item(
      "archive",
      "可撤销归档",
      "文件 恢复 移除 撤回 归档箱 archive undo",
      "Package",
      () => `
      <div class="fk-file"><span class="fk-icon">${icon("FileText", 26)}</span><span><b>渠道结算明细</b><small>XLSX · 2.4 MB</small></span></div>
      <div class="fk-split"><small role="status">进行中</small><button type="button" class="fk-archive">${icon("Inbox", 16)}归档</button></div>`,
    ),
  ];

  function reorder(root) {
    const list = root.querySelector("ol");
    const jobs = () => Array.from(list.children);
    const status = root.querySelector("[role=status]");
    const itemIds = new Map(jobs().map((el, i) => [el, queue[i].id]));
    let drag;
    const positions = () =>
      jobs().forEach((row, i) => {
        const [up, down] = row.querySelectorAll(".fk-nudge");
        up.disabled = i === 0;
        down.disabled = i === list.childElementCount - 1;
      });
    const visualPositions = () => jobs().map((el) => el.getBoundingClientRect().top);
    function move(row, to, source, old = visualPositions()) {
      const all = jobs();
      const from = all.indexOf(row);
      if (to === from || !all[to]) return;
      list.insertBefore(row, from < to ? all[to].nextSibling : all[to]);
      positions();
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        all.forEach((el, i) => {
          el.getAnimations().forEach((animation) => animation.cancel());
          const dy = old[i] - el.getBoundingClientRect().top;
          if (dy)
            el.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], {
              duration: 165,
              easing: "ease-out",
            });
        });
      (source.disabled ? row.querySelector(".fk-grip") : source).focus({ preventScroll: true });
      status.textContent = `${row.querySelector("span").textContent} 已移至第 ${to + 1} 位`;
      emit("change", { value: jobs().map(el => itemIds.get(el)) });
    }
    function end(commit) {
      if (!drag) return;
      const { row, handle, pointerId, slot } = drag;
      // Start the final snap from the dragged positions, including in-flight siblings.
      const old = visualPositions();
      drag = null;
      for (const el of jobs()) {
        el.classList.remove("fk-moving");
        el.style.removeProperty("translate");
      }
      if (handle.hasPointerCapture(pointerId)) handle.releasePointerCapture(pointerId);
      if (commit) move(row, slot, handle, old);
    }
    positions();
    list.onclick = (e) => {
      const btn = e.target.closest(".fk-nudge");
      if (btn && !drag)
        move(btn.parentElement, jobs().indexOf(btn.parentElement) + Number(btn.dataset.shift), btn);
    };
    list.onkeydown = (e) => {
      if (e.key === "Escape") return end(false);
      if (drag || !e.target.matches(".fk-grip")) return;
      const row = e.target.parentElement;
      const i = jobs().indexOf(row);
      const slot = { ArrowUp: i - 1, ArrowDown: i + 1, Home: 0, End: list.childElementCount - 1 }[
        e.key
      ];
      if (slot !== undefined) {
        e.preventDefault();
        move(row, slot, e.target);
      }
    };
    list.onpointerdown = (e) => {
      const handle = e.target.closest(".fk-grip");
      if (!handle || drag || e.button !== 0 || !e.isPrimary) return;
      const row = handle.parentElement;
      const from = jobs().indexOf(row);
      handle.focus({ preventScroll: true });
      handle.setPointerCapture(e.pointerId);
      drag = {
        row,
        handle,
        pointerId: e.pointerId,
        from,
        start: e.clientY,
        slot: from,
        step: list.children[1].offsetTop - list.children[0].offsetTop,
      };
      row.classList.add("fk-moving");
    };
    list.onpointermove = (e) => {
      if (!drag || e.pointerId !== drag.pointerId) return;
      const { step, start, from } = drag;
      const offset = Math.min(
        step * (list.children.length - 1 - from),
        Math.max(-from * step, e.clientY - start),
      );
      const slot = (drag.slot = from + Math.round(offset / step));
      jobs().forEach((r, i) => {
        const y =
          i === from ? offset : i > from && i <= slot ? -step : i < from && i >= slot ? step : 0;
        r.style.translate = `0 ${y}px`;
      });
    };
    list.onpointerup = (e) => {
      if (drag?.pointerId === e.pointerId) end(true);
    };
    list.onpointercancel = list.onlostpointercapture = (e) => {
      if (drag?.pointerId === e.pointerId) end(false);
    };
  }

  function guard(root) {
    const toggle = root.querySelector(".fk-switch");
    const review = root.querySelector(".fk-pair");
    const [cancel, apply] = review.querySelectorAll("button");
    const hint = root.querySelector(".fk-security");
    let shared = !!props.value;
    function draw(ask = false) {
      toggle.setAttribute("aria-checked", shared);
      toggle.setAttribute("aria-expanded", ask);
      review.hidden = !ask;
      hint.classList.toggle("fk-review", ask);
      if (customGuard) {
        const label=shared ? hints.on ?? "已开启" : hints.off ?? "未开启";
        const action=shared ? hints.disable ?? "关闭" : hints.enable ?? "开启";
        apply.textContent=hints.confirm ?? "确认"+action;
        hint.innerHTML=ask
          ? `${icon("CircleAlert",21)}<span>${esc(hints.description ?? "确认"+action+"？")}</span>`
          : `<span><b>${esc(label)}</b></span>`;
        return;
      }
      hint.innerHTML = ask
        ? `${icon("CircleAlert", 21)}<span>持链接者可查看全部业绩。确认公开？</span>`
        : `${ph(shared ? "eye" : "lock-key", 23)}<span><b>${shared ? "链接公开" : "团队私有"}</b><small>${shared ? "持链接者均可查看" : "仅团队成员可查看"}</small></span>`;
    }
    function finish(next) {
      const changed = shared !== next;
      if (!props.requestOnly) shared = next;
      draw();
      toggle.focus({ preventScroll: true });
      if (changed) emit(props.requestOnly ? "request" : "change", { value: next });
    }
    toggle.onclick = () => {
      if (!review.hidden) return finish(shared);
      if (shared && !props.requestOnly) return finish(false);
      draw(true);
      cancel.focus({ preventScroll: true });
    };
    cancel.onclick = () => finish(shared);
    apply.onclick = () => finish(!shared);
    root.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !review.hidden) finish(shared);
    });
    root.addEventListener("focusout", (e) => {
      if (!root.contains(e.relatedTarget) && e.relatedTarget) draw();
    });
    draw();
  }

  function team(root) {
    const panel = root.querySelector("#fk-picker");
    const boxes = [...panel.querySelectorAll("input")];
    const open = root.querySelector(".fk-stack"),
      apply = panel.querySelector(".fk-apply");
    if (Object.hasOwn(props,"members") && (!customMembers || new Set(props.members.map(x => String(x?.id))).size !== members.length ||
        [...props.members].some(m => !(Number.isFinite(m?.id) || typeof m?.id === "string" && m.id.trim()) ||
          typeof m.label !== "string" || !m.label.trim() || m.authorized === false || m.visible === false)))
      throw TypeError("成员需可见且具有唯一标识与名称");
    if (!members.length) {
      open.disabled = true;
      root.querySelector(".fk-people-count").textContent = "0 人";
      root.querySelector(".fk-people").textContent = props.emptyLabel || "暂无可选成员";
      return;
    }
    let chosen = Array.isArray(props.value) || customMembers
      ? boxes.flatMap((_, i) => props.value?.includes(memberId(i)) ? [i] : [])
      : [0, 1, 2, 3];
    function draw() {
      open.innerHTML =
        chosen.slice(0, 3).map(face).join("") +
        (chosen.length > 3 ? `<span class="fk-face">+${chosen.length - 3}</span>` : "") +
        `<span class="fk-add">${icon("Plus")}</span>`;
      root.querySelector(".fk-people-count").textContent = chosen.length + " 人";
      root.querySelector(".fk-people").textContent = chosen.map((i) => members[i]).join("、");
    }
    const place = () => placeOrbitPopover(open, panel, "center");
    const selected = () => boxes.filter((el) => el.checked).map((el) => Number(el.value));
    panel.onchange = () => {
      apply.disabled = !selected().length;
      apply.textContent = apply.disabled ? "至少选一人" : "应用";
    };
    let placement;
    panel.addEventListener("beforetoggle", (e) => {
      placement?.abort();
      if (e.newState !== "open") return;
      panel.style.top = "";
      panel.style.visibility = "hidden";
      boxes.forEach((el, i) => (el.checked = chosen.includes(i)));
      panel.onchange();
    });
    panel.addEventListener("toggle", (e) => {
      if (e.newState === "open" && panel.matches(":popover-open")) {
        placement = new AbortController();
        const { signal } = placement;
        window.addEventListener("resize", place, { signal });
        window.addEventListener("scroll", place, { capture: true, signal });
        place();
        panel.style.visibility = "";
        boxes[0].focus({ preventScroll: true });
      }
    });
    apply.onclick = () => {
      chosen = selected();
      draw();
      panel.hidePopover();
      open.focus({ preventScroll: true });
      emit("change", { value: chosen.map(memberId) });
    };
    draw();
    return () => placement?.abort();
  }

  function privacy(root) {
    const toggle = root.querySelector(".fk-mask"),
      total = root.querySelector(".fk-total"),
      bars = root.querySelector(".fk-bars");
    const unit = props.unit ?? "";
    const data = measured || Object.hasOwn(props,"data") ? props.data : [1900, 2200, 3700, 2650, 4100, 4650, 5340];
    if (typeof unit !== "string" || !Array.isArray(data) || [...data].some(n => !Number.isFinite(n) || n < 0))
      throw TypeError("请提供同一单位下可累计的非负数值");
    if (!data.length) {
      total.textContent = props.emptyLabel || "暂无数据";
      toggle.hidden = true;
      return;
    }
    const sum = data.reduce((a,b) => a+b, 0);
    if (!Number.isFinite(sum)) throw RangeError("累计值超出可表示范围");
    const label = measured ? "数值" : "金额";
    const peak = data.reduce((a, b) => Math.max(a, b), 1);
    function draw(hidden) {
      toggle.setAttribute("aria-label", (hidden ? "显示" : "隐藏") + label);
      toggle.innerHTML = ph(hidden ? "eye-slash" : "eye", 19);
      const text = hidden ? "••••••" : sum.toLocaleString("zh-CN",{maximumFractionDigits:10});
      total.textContent = measured ? [text,unit].filter(Boolean).join(" ") : (hidden ? "¥ " : "¥") + text;
      bars.classList.toggle("fk-redacted", hidden);
      bars.innerHTML = data
        .map(
          (n, i) =>
            `<i style="height:${hidden ? 40 : Math.round((n / peak) * 100)}%"></i>`,
        )
        .join("");
    }
    toggle.onclick = () => {
      const hidden = !bars.classList.contains("fk-redacted");
      draw(hidden);
      emit("change", { value: hidden });
    };
    draw(!!props.value);
  }

  function versions(root) {
    const buttons = root.querySelectorAll("[data-shape]");
    const [undo, redo] = root.querySelectorAll(".fk-history button");
    const data = [4, 7, 6, 9, 8, 5, 7, 6, 10, 8, 11];
    const points = data.map((value, i) => `${i * 20},${60 - value * 5}`).join(" ");
    const history = [0, 1, 2].includes(props.value) ? [props.value] : [0, 1];
    let index = history.length - 1;
    function draw(notify = true) {
      const style = history[index];
      buttons.forEach((b, i) => b.setAttribute("aria-pressed", i === style));
      undo.disabled = index === 0;
      redo.disabled = index === history.length - 1;
      root.querySelector("[role=status]").textContent = `周报图表 · V${index + 1}`;
      const shape = style
        ? `<polyline points="${points}" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="2" vector-effect="non-scaling-stroke"/>`
        : data
            .map(
              (n, i) =>
                `<rect x="${1 + i * 18.2}" y="${60 - n * 5}" width="14" height="${n * 5}" rx="2"/>`,
            )
            .join("");
      root.querySelector(".fk-chart").innerHTML =
        `<svg viewBox="0 0 200 62" preserveAspectRatio="none" width="100%" height="58" fill="currentColor">${style === 2 ? `<polygon points="0,60 ${points} 200,60" opacity=".18"/>` : ""}${shape}</svg>`;
      if (notify) emit("change", { value: style, revision: index + 1 });
    }
    buttons.forEach(
      (b, i) =>
        (b.onclick = () => {
          if (history[index] !== i) {
            history.splice(index + 1, history.length, i);
            index++;
            draw();
          }
        }),
    );
    undo.onclick = () => {
      index--;
      draw();
      if (undo.disabled) redo.focus({ preventScroll: true });
    };
    redo.onclick = () => {
      index++;
      draw();
      if (redo.disabled) undo.focus({ preventScroll: true });
    };
    draw(false);
  }
  function renameItems() {
    if (props.items === undefined) return null;
    if (!Array.isArray(props.items)) throw TypeError("名称列表必须为数组");
    const keys = new Set();
    return props.items.filter(r=>r&&r.visible!==false&&r.readable!==false&&r.authorized!==false&&!r.private&&!r.hidden&&!r.masked&&!r.sensitive)
      .map(r=>{
        if (!(Number.isFinite(r.id)||typeof r.id==="string"&&r.id.trim())||keys.has(String(r.id))||
            typeof r.label!=="string"||!r.label.trim()||r.label.length>16) throw TypeError("名称需要稳定键和不超过 16 字的文本");
        keys.add(String(r.id));
        return r;
      });
  }
  function rename(root) {
    const records=renameItems();
    const rows = [...root.querySelectorAll(".fk-dir")];
    const hint = root.querySelector("#fk-hint");
    function message(text, error = false) {
      hint.textContent = text;
      hint.classList.toggle("fk-invalid", error);
    }
    for (const row of rows) {
      const label = row.querySelector(".fk-name"),
        name = label.querySelector("span"),
        edit = row.querySelector(".fk-edit"),
        field = edit.querySelector("input"),
        [save, cancel] = edit.querySelectorAll("button");
      const item=records?.[rows.indexOf(row)];
      if (item) {
        field.setAttribute("aria-label", props.label || "名称");
        if(item.disabled||item.readOnly||item.busy){label.disabled=true;continue;}
      }
      const close = () => {
        label.hidden = false;
        edit.hidden = true;
        label.focus({ preventScroll: true });
      };
      label.onclick = () => {
        for (const other of rows) {
          other.querySelector(".fk-name").hidden = false;
          other.querySelector(".fk-edit").hidden = true;
        }
        edit.hidden = false;
        label.hidden = true;
        field.value = name.textContent;
        field.setAttribute("aria-invalid", "false");
        field.select();
        message("回车保存，Esc 取消");
      };
      save.onclick = () => {
        const next = field.value.trim();
        const duplicate = rows.some(
          (other) => other !== row && other.querySelector(".fk-name span").textContent === next,
        );
        if (!next || duplicate) {
          field.setAttribute("aria-invalid", "true");
          message(next ? "此名称已存在" : "名称不能为空", true);
          field.focus();
          return;
        }
        name.textContent = next;
        message("已保存名称");
        close();
        emit("change", { value: rows.map(el => el.querySelector(".fk-name span").textContent), index: rows.indexOf(row), ...(item ? {id:item.id} : {}) });
      };
      cancel.onclick = () => {
        message("已取消修改");
        close();
      };
      field.oninput = () => {
        field.setAttribute("aria-invalid", "false");
        message("回车保存，Esc 取消");
      };
      edit.onkeydown = (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === "Enter" && e.target === field) {
          e.preventDefault();
          save.click();
        }
        if (e.key === "Escape") cancel.click();
      };
    }
  }

  function inbox(root) {
    if (!readable || !notifications.length) return;
    const unread = notifications.map(g=>g.count),
      groups = root.querySelectorAll("[data-group]");
    if (groupQueue) {
      root.querySelector("[role=status]").textContent=props.label ?? "待办事项";
      groups.forEach((btn,i)=>{
        const {id,count,disabled}=notifications[i];
        btn.querySelector("b").textContent=count;
        btn.disabled=!!disabled;
        btn.onclick=()=>emit("select",{id,count});
      });
      return;
    }
    const all = root.querySelector(".fk-all");
    const seen = unread.map((n, i) => !n || !!props.value?.[i]);
    function draw(notify = true) {
      const n = unread.reduce((sum, value, i) => sum + (seen[i] ? 0 : value), 0);
      root.querySelector("[role=status]").textContent = `${n} 条未读`;
      all.disabled = !n;
      groups.forEach((btn, i) => {
        btn.disabled = !unread[i];
        btn.setAttribute(
          "aria-label",
          btn.querySelector("span").textContent +
            (seen[i] ? "，已读，标为未读" : `，${unread[i]} 条未读，标为已读`),
        );
        btn.querySelector("b").textContent = seen[i] ? "已读" : unread[i];
        btn.classList.toggle("fk-read", seen[i]);
      });
      if (notify) emit("change", { value: seen.slice(), unread: n, ...(grouped ? {ids:notifications.map(g=>g.id)} : {}) });
    }
    groups.forEach(
      (btn, i) =>
        (btn.onclick = () => {
          seen[i] = !seen[i];
          draw();
        }),
    );
    all.onclick = () => {
      seen.fill(true);
      draw();
      [...groups].find(btn=>!btn.disabled)?.focus({ preventScroll: true });
    };
    draw(false);
  }
  function archive(root) {
    const button = root.querySelector(".fk-archive"),
      status = root.querySelector("[role=status]"),
      file = root.querySelector(".fk-file");
    if (props.label) file.querySelector("b").textContent = props.label;
    if (props.description != null || props.label) file.querySelector("small").textContent = props.description || "";
    function draw(archived) {
      file.classList.toggle("fk-stored", archived);
      button.innerHTML = archived ? `${icon("RefreshCcw", 16)}撤销` : `${icon("Inbox", 16)}归档`;
      status.textContent = archived ? "已移入归档箱" : "已恢复到进行中";
    }
    if (props.value === true) draw(true);
    button.onclick = () => {
      const value = !file.classList.contains("fk-stored");
      draw(value);
      emit("change", { value, ...(props.recordId!=null?{id:props.recordId}:{}) });
    };
  }
  function bind(root) {
    const init = { reorder, guard, team, privacy, version: versions, rename, inbox, archive };
    const disposers = Object.entries(init).map(([id, start]) => {
      const cell = root.querySelector("#fk-" + id);
      if (cell) return start(cell);
    });
    return () => disposers.forEach((dispose) => dispose?.());
  }
  return { items, bind };
})();

// These local quotes live only for the current visit to the catalog.
// The list, actions and tag editor operate on the same selected customer.
const orbitActions = (() => {
  "use strict";
  const { icon: glyph, escape: safe } = Scene;
  const status = {
    draft: ["草稿", "note-pencil"],
    pending: ["待审核", "clock"],
    approved: ["已通过", "check-circle"],
    returned: ["已退回", "arrow-u-up-left"],
    void: ["已作废", "x"],
  };
  const choices = ["重点客户", "需回访", "年度续费", "意向扩容", "渠道推荐", "已沟通"];
  const records = [
    [15, "draft", 30, 600, ["重点客户", "年度续费", "制造业"]],
    [10, "pending", 12, 680, ["年度续费", "已沟通"]],
    [18, "approved", 60, 520, ["渠道推荐", "物流"]],
    [4, "returned", 20, 600, ["需回访", "意向扩容"]],
  ];
  function render() {
    const heading = (icon, title, action) =>
      `<div class="qa-head"><h3>${glyph(icon, 19, "duotone")}${title}</h3>${action}</div>`;
    return `<div class="qa-demo">
      <section class="lib-panel">
        ${heading("receipt", "续费报价单", '<small id="qa-count"></small>')}
        <div role="group" aria-label="选择报价单" class="qa-list"></div>
      </section>
      <section class="lib-panel qa-summary">
        ${heading("stamp", "报价操作", `<button class="icon-btn" data-qa="save" aria-label="收藏报价单" aria-pressed="false"></button>`)}
        <div id="qa-detail"></div>
        <div class="qa-actions">
          <div class="qa-split">
            <button class="primary" data-qa="submit"></button>
            <button class="primary" data-qa="menu" aria-label="选择提交方式" aria-controls="qa-menu" aria-haspopup="menu" aria-expanded="false">${glyph("caret-down", 15, "bold")}</button>
            <div role="menu" aria-label="提交方式" id="qa-menu" hidden>
              <button role="menuitem" tabindex="-1" data-qa="standard">${glyph("stamp", 16)}提交审核</button>
              <button role="menuitem" tabindex="-1" data-qa="urgent">${glyph("timer", 16)}加急提交</button>
            </div>
          </div>
          <button data-qa="details" aria-controls="qa-detail" aria-expanded="false">明细</button>
          <button data-qa="cancel" class="plain"></button>
        </div>
        <small role="status" id="qa-message"></small>
      </section>
      <section class="lib-panel qa-labels">
        ${heading("stack", "客户标签", '<button class="plain" data-qa="reset">还原标签</button>')}
        <div class="qa-meta"><span id="qa-client"></span><small id="qa-limit" role="status"></small></div>
        <div class="qa-chips" id="qa-tags" role="group" aria-label="已应用标签"></div>
        <form id="qa-add" hidden>
          <input type="text" maxlength="12" aria-label="新标签名称" placeholder="标签名称" autocomplete="off" aria-describedby="qa-error">
          <button class="primary" type="submit">添加</button>
          <button type="button" class="icon-btn" data-qa="dismiss" aria-label="取消添加">${glyph("x", 16)}</button>
          <small role="alert" id="qa-error"></small>
        </form>
        <small class="qa-recommended">常用标签</small>
        <div class="qa-chips" id="qa-choices" role="group" aria-label="选择常用标签"></div>
      </section>
    </div>`;
  }

  function bind() {
    const root = document.querySelector(".qa-demo");
    const one = (s) => root.querySelector(s),
      btn = (k) => one(`[data-qa="${k}"]`);
    const menu = one("#qa-menu"),
      trigger = btn("menu"),
      submit = btn("submit"),
      cancel = btn("cancel"),
      details = btn("details"),
      save = btn("save");
    const quotes = records.map(([client, state, seats, price, tags], i) => ({
      id: "QT-" + (1028 - i),
      client,
      state,
      seats,
      price,
      tags: new Set(tags),
    }));
    let active = 0;
    const quote = () => quotes[active];
    const editable = () => ["draft", "returned"].includes(quote().state);
    const message = (text) => (one("#qa-message").textContent = text);
    // Keep each button in place when an asynchronous submission finishes on another row.
    const list = one(".qa-list");
    list.innerHTML = quotes
      .map(
        (q, i) => `<button data-qa-row="${i}">
      ${mark(q.client)}<span><b>${safe(clients[q.client])}</b><small>${q.id}</small></span>
      <span class="qa-badge"></span></button>`,
      )
      .join("");
    function drawList() {
      const pending = quotes.filter((q) => q.state === "pending").length;
      one("#qa-count").innerHTML = `待审核 <b>${pending}</b>`;
      quotes.forEach((q, i) => {
        const row = list.children[i];
        row.setAttribute("aria-pressed", i === active);
        const badge = row.querySelector(".qa-badge");
        if (badge.dataset.state === q.state) return;
        const [name, icon] = status[q.state];
        badge.dataset.state = q.state;
        badge.innerHTML = glyph(icon, 14) + name;
      });
    }
    function drawSave() {
      const marked = !!quote().saved;
      save.dataset.tip = marked ? "取消收藏" : "收藏报价单";
      save.setAttribute("aria-pressed", marked);
      save.innerHTML = glyph("bookmark-simple", 19, marked ? "fill" : "regular");
    }
    function drawDetail() {
      const q = quote(),
        expanded = details.getAttribute("aria-expanded") === "true";
      details.textContent = expanded ? "收起" : "明细";
      const team = owners.slice(0, 2);
      one("#qa-detail").innerHTML =
        `<div class="qa-meta"><b>${safe(clients[q.client])}</b><small>${q.id}</small></div>
        <strong>${currency(q.price * q.seats)}</strong>
        ${
          expanded
            ? `<div class="qa-cost">${q.seats} 个席位 × ${currency(q.price)} / 年</div>`
            : `<div class="qa-team"><span aria-hidden="true">${team.map(avatarFor).join("")}</span>审核人 · ${team.join("、")}</div>`
        }`;
    }
    function drawQuote() {
      drawList();
      drawSave();
      drawDetail();
      const q = quote();
      const labels = { pending: "已提交", approved: "已通过", void: "已作废" };
      const busy = q.busy;
      submit.setAttribute("aria-busy", String(!!busy));
      submit.disabled = busy || !editable();
      submit.innerHTML = busy
        ? orbitLoading.spinner(16) + "提交中"
        : glyph(editable() ? "stamp" : status[q.state][1], 16) + (labels[q.state] || "提交审核");
      trigger.hidden = !editable();
      trigger.disabled = !!busy;
      cancel.hidden = q.state === "approved";
      cancel.disabled = !!busy;
      cancel.textContent =
        q.state === "void" ? "撤销作废" : q.state === "pending" ? "撤回" : "作废";
      cancel.classList.toggle("qa-undo", q.state === "void");
      message(
        busy
          ? "正在提交报价单…"
          : {
              draft: "提交后将进入审批队列。",
              pending: q.urgent ? "已加急，等待审核。" : "等待审核，可撤回修改。",
              approved: "审核已完成，报价已锁定。",
              returned: "退回原因 · 请重新核对席位数。",
              void: "本次作废可撤销。",
            }[q.state],
      );
    }
    function send(urgent) {
      const q = quote();
      if (q.busy || !editable()) return;
      q.busy = true;
      drawQuote();
      setTimeout(() => {
        if (!root.isConnected) return;
        Object.assign(q, { busy: false, state: "pending", urgent });
        if (q === quote()) {
          drawQuote();
          orbitCue(one("#qa-message"));
        } else drawList();
        orbitCue(list.children[quotes.indexOf(q)].querySelector(".qa-badge"));
      }, 850);
    }

    // Only listen for outside clicks while open. Keep tab order local to the disclosure.
    const split = one(".qa-split"),
      items = [...menu.querySelectorAll("button")];
    function outside(event) {
      if (!event.composedPath().includes(split)) closeMenu();
    }
    function closeMenu(restore = false) {
      if (menu.hidden) return;
      menu.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
      document.removeEventListener("pointerdown", outside, true);
      if (restore) trigger.focus();
    }
    function openMenu(index) {
      if (trigger.hidden || trigger.disabled) return;
      menu.hidden = false;
      const anchor = trigger.getBoundingClientRect();
      const below = window.innerHeight - anchor.bottom;
      menu.toggleAttribute("data-above", below < menu.offsetHeight + 12 && anchor.top - 70 > below);
      trigger.setAttribute("aria-expanded", "true");
      document.addEventListener("pointerdown", outside, true);
      items.at(index).focus({ preventScroll: true });
      menu.scrollIntoView({ block: "nearest" });
    }
    split.addEventListener("focusout", (e) => {
      if (!menu.hidden && !split.contains(e.relatedTarget)) closeMenu();
    });
    split.addEventListener("keydown", (e) => {
      const index = items.indexOf(e.target);
      if (e.key === "Escape" && !menu.hidden) {
        e.preventDefault();
        closeMenu(true);
      } else if (e.target === trigger && ["ArrowDown", "ArrowUp"].includes(e.key)) {
        e.preventDefault();
        openMenu(e.key === "ArrowUp" ? -1 : 0);
      } else if (index >= 0) {
        if (e.key === "Tab") {
          closeMenu(true);
          return;
        }
        const to = {
          ArrowDown: (index + 1) % items.length,
          ArrowUp: (index + items.length - 1) % items.length,
          Home: 0,
          End: items.length - 1,
        }[e.key];
        if (to != null) {
          e.preventDefault();
          items[to].focus();
        }
      }
    });

    const form = one("#qa-add"),
      input = one("#qa-add input"),
      error = one("#qa-error");
    function clearError() {
      error.textContent = "";
      input.removeAttribute("aria-invalid");
    }
    function closeForm() {
      form.hidden = true;
      input.value = "";
      clearError();
    }
    const limit = 6;
    function drawTags() {
      const { tags, client } = quote(),
        full = tags.size >= limit;
      one("#qa-client").textContent = clients[client];
      one("#qa-limit").textContent = tags.size + " / " + limit;
      one("#qa-tags").innerHTML =
        [...tags]
          .map(
            (name, i) =>
              `<button data-qa-remove="${i}" aria-label="移除标签 ${safe(name)}">${safe(name)}${glyph("x", 13, "bold")}</button>`,
          )
          .join("") +
        `<button data-qa="new" ${full ? "disabled" : ""}>${glyph("plus", 14, "bold")}新增标签</button>`;
      one("#qa-choices").innerHTML = choices
        .map((name, i) => {
          const on = tags.has(name);
          return `<button data-qa-choice="${i}" aria-pressed="${on}" ${full && !on ? "disabled" : ""}>${glyph(on ? "check" : "plus", 13, "bold")}${name}</button>`;
        })
        .join("");
      if (full) closeForm();
    }
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = input.value.trim(),
        tags = quote().tags;
      if (!name || tags.has(name)) {
        input.setAttribute("aria-invalid", "true");
        error.textContent = name ? "已有该标签" : "请填写标签名称";
        input.focus();
        return;
      }
      if (tags.size >= limit) return;
      tags.add(name);
      closeForm();
      drawTags();
      const added = one(`[data-qa-remove="${tags.size - 1}"]`);
      added.focus();
      orbitCue(added);
    });
    input.addEventListener("input", clearError);
    form.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !e.isComposing) {
        e.preventDefault();
        closeForm();
        btn("new").focus();
      }
    });

    root.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b || b.disabled) return;
      const { qa, qaRow, qaChoice, qaRemove } = b.dataset;
      if (qa !== "menu") closeMenu();
      if (qaRow != null) {
        const changed = active !== Number(qaRow);
        active = Number(qaRow);
        closeForm();
        details.setAttribute("aria-expanded", "false");
        drawQuote();
        drawTags();
        if (changed) orbitCue(one("#qa-detail"));
      } else if (qaRemove != null) {
        const tags = quote().tags;
        tags.delete([...tags][qaRemove]);
        drawTags();
        (one(`[data-qa-remove="${qaRemove}"]`) || btn("new")).focus();
      } else if (qaChoice != null) {
        const tags = quote().tags,
          name = choices[qaChoice];
        if (tags.has(name)) tags.delete(name);
        else if (tags.size < limit) tags.add(name);
        drawTags();
        const choice = one(`[data-qa-choice="${qaChoice}"]`);
        choice.focus();
        orbitCue(choice.querySelector("svg"), "mark");
      } else if (qa === "menu") {
        if (menu.hidden) openMenu(0);
        else closeMenu(true);
      } else if (qa === "save") {
        quote().saved = !quote().saved;
        drawSave();
        orbitCue(save.querySelector("svg"), "mark");
      } else if (qa === "details") {
        details.setAttribute("aria-expanded", details.getAttribute("aria-expanded") !== "true");
        drawDetail();
        orbitCue(one("#qa-detail").lastElementChild);
      } else if (["submit", "standard", "urgent"].includes(qa)) {
        send(qa === "urgent");
        details.focus({ preventScroll: true });
      } else if (qa === "cancel") {
        const q = quote();
        if (q.state === "void") q.state = q.previous;
        else if (q.state === "pending") q.state = "draft";
        else {
          q.previous = q.state;
          q.state = "void";
        }
        drawQuote();
        orbitCue(one("#qa-message"));
      } else if (qa === "reset") {
        quote().tags = new Set(records[active][4]);
        closeForm();
        drawTags();
      } else if (qa === "new") {
        form.hidden = false;
        input.focus();
      } else if (qa === "dismiss") {
        closeForm();
        btn("new").focus();
      }
    });
    drawQuote();
    drawTags();
  }
  return { render, bind };
})();

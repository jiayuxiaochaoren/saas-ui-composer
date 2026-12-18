// Role comparison is read-only. Capabilities follow the domain views and their
// optional fields. Nothing here grants access or changes the current identity.
const AdminRoles = (() => {
  "use strict";

  function capabilities({ key, params, pages }) {
    const off = (name) => params.get(name) === "off";
    const has = (id) => pages.some((page) => page.id === id);
    const view = (label, note) => ({ label, note, write: false, available: true });
    const change = (label, note, unavailable) => ({
      label,
      note: unavailable || note,
      write: true,
      available: !unavailable,
    });
    switch (key) {
      case "production":
        return {
          overview: [view("查看值班总览", "按班次核对产线进度与待办")],
          monitor: [
            view(
              "查看工位状态",
              params.get("line") === "fixed" ? "当前产线，可切换班次" : "可切换产线和班次",
            ),
            !off("metric") && view("查看设备读数", "在线设备的当前监测值"),
            !off("metric") && !off("history") && view("查看历史趋势", "可回看近 5、15 或 30 分钟"),
          ],
          devices: [
            view("检索设备", "按设备名称、工序或工位编号查找"),
            view("定位工位", "从设备详情返回产线监控"),
          ],
          alerts: [
            view("查阅报警记录", "包括处理过程和恢复记录"),
            change("确认报警", "仅限待确认的报警"),
            change("登记处理并复核", "填写处理记录并完成现场复核"),
          ],
        };
      case "commerce":
        return {
          overview: [
            view("查看经营趋势", "可按统计周期对比上一期"),
            !off("channel") && view("分析销售渠道", "可按渠道查看关联订单"),
          ],
          products: [
            view("查看商品排行", "统计所选期间内的商品表现"),
            view("追溯商品订单", "按商品定位关联订单"),
          ],
          orders: [
            view("查询订单详情", "可核对付款金额和履约状态"),
            view("导出订单", "导出筛选范围内的订单 CSV"),
          ],
          fulfillment: [
            view("查看发货进度", "按付款时段查看订单分布"),
            change("确认发货", "仅限待发货的订单"),
            change("标记已完成", "仅限已发货的订单"),
          ],
        };
      case "hiring":
        return {
          overview: [
            view("查看招聘趋势", "团队汇总与候选人阶段分布"),
            view("导出招聘记录", "导出所选期间的团队统计 CSV"),
          ],
          candidates: [
            view("查阅候选人资料", "限招聘团队内的申请记录"),
            change("添加候选人", "需选择应聘岗位"),
            change("收藏候选人", "可在个人收藏中筛选"),
            change("推进招聘阶段", "确认后进入下一阶段"),
          ],
          jobs: [
            view("查看岗位进度", "核对计划名额与录用人数"),
            change("调整招聘名额", "按岗位修改计划人数"),
          ],
          schedule: [
            view("查看面试日程", "查看团队日程和已安排的面试"),
            change(
              "安排、改期或取消面试",
              "排期需检查时间冲突",
              params.get("schedule") === "view" && "当前日程仅查看",
            ),
          ],
        };
      case "studio": {
        const blocked = !has("timeline")
          ? "当前缺少时间轴数据"
          : off("rights") && "当前缺少配乐授权依据";
        return {
          projects: [
            view("检索项目", "可按制作状态和内容类型筛选"),
            view("查看项目版本", "核对版本、负责人和制作状态"),
          ],
          timeline: [
            view("播放分镜", "逐段、逐帧定位字幕与画面"),
            change("修改字幕", "未发布版本的未锁定字幕轨"),
            has("music") && change("调整配乐音量", "未发布版本的未锁定背景音乐轨"),
            change("保存草稿", "仅未发布版本，支持自动保存"),
          ],
          music: [
            view("试听配乐", "仅限已解析的曲目"),
            change("收藏曲目", "当前项目须可编辑", blocked),
            change("替换背景音乐", "曲目已授权，版本可编辑且音乐轨未锁定", blocked),
          ],
        };
      }
    }
  }

  function render(host, ctx) {
    const { key, user, job, readOnly, pages, icon, esc, go } = ctx;
    const definitions = capabilities(ctx);
    const groups = pages
      .map((page) => ({ ...page, items: (definitions[page.id] || []).filter(Boolean) }))
      .filter((page) => page.items.length);
    const items = groups.flatMap((group) => group.items);
    const differs = (item) => item.write && item.available;
    const can = (item, limited) => item.available && (!limited || !item.write);
    const allowed = items.filter((item) => can(item, readOnly)).length;
    const currentRole = readOnly ? "只读成员" : job;
    const state = { module: "all", mode: "all", text: "" };

    const explanation = readOnly
      ? "仅查看和检索" +
        (key === "commerce" || key === "hiring"
          ? "，可导出表内标明的 CSV。"
          : "，无法修改业务数据。")
      : {
          production: "可在所辖车间确认报警、登记处理并复核恢复。",
          commerce: "可核对订单、确认发货和更新完成状态。",
          hiring: "可维护招聘名额、候选人资料和招聘阶段。",
          studio: groups.some((g) => g.id === "timeline")
            ? "可编辑未发布的项目版本，锁定轨道需先解锁。"
            : "当前缺少时间轴数据，仅可浏览已开放的内容。",
        }[key];
    const menu = [{ id: "all", label: "全部模块", icon: "squares-four", items }, ...groups];
    const heading = (
      limited,
    ) => `<th scope="col" class="ar-role" ${limited === readOnly ? 'aria-current="true"' : ""}>
      ${esc(limited ? "只读成员" : job)}${limited === readOnly ? '<span class="ar-now">当前</span>' : ""}</th>`;

    host.innerHTML = `<div class="ar-layout">
      <aside class="ar-side" aria-label="当前角色与模块筛选">
        <section class="aw-panel ar-summary">
          <div class="ar-who"><span class="ar-symbol">${icon(readOnly ? "eye" : "key", 24, "duotone")}</span>
            <div><small>${esc(user)} 的角色</small><h2 class="ar-current-role">${esc(currentRole)}</h2></div>
          </div>
          <p>${esc(explanation)}</p>
          <div class="ar-meter-label"><span>全部<span class="ar-meter-caption">模块可用</span>权限</span><span><b>${allowed}</b> / ${items.length}</span></div>
          <div class="ar-meter" aria-hidden="true">${items
            .map((_, n) => `<span${n < allowed ? ' class="is-on"' : ""}></span>`)
            .join("")}</div>
        </section>
        <section class="aw-panel ar-picker" aria-label="业务模块">
          <h2>按模块筛选</h2>
          <div role="group" aria-label="按模块筛选权限">${menu
            .map(
              (
                p,
              ) => `<button type="button" aria-controls="ar-results" data-ar-module="${esc(p.id)}">
            ${icon(p.icon, 18, "duotone")}<span>${esc(p.label)}</span><small>${p.items.length}</small></button>`,
            )
            .join("")}</div>
        </section>
      </aside>
      <section id="ar-results" class="aw-panel ar-main" aria-label="权限对照">
        <div class="ar-tools">
          <div class="ar-title"><h2>权限对照</h2><small class="ar-count" role="status"></small></div>
          <label class="aw-field ar-find">${icon("magnifying-glass", 17)}<input type="search" data-ar-search placeholder="搜索模块或权限" aria-label="搜索模块或权限" value="${esc(state.text)}" maxlength="80"></label>
          <div class="aw-tabs" role="group" aria-label="对照范围">
            <button type="button" data-ar-filter="all">全部权限</button>
            <button type="button" data-ar-filter="diff">仅看差异</button>
          </div>
        </div>
        <div class="ar-data"></div>
        <div class="ar-foot">${icon("info", 16)}<span>仅供核对，查看其他角色不会切换身份。<span class="ar-difference"></span></span></div>
      </section>
    </div>`;
    const root = host.querySelector(".ar-layout");
    const matrix = root.querySelector(".ar-data");
    const cell = (item, limited) => {
      const available = can(item, limited);
      const status = !item.available ? "未开放" : available ? "允许" : "无权限";
      return `<td class="ar-role${limited === readOnly ? " ar-mine" : ""}"><span class="ar-state${available ? " is-allowed" : ""}">
        ${icon(!item.available ? "minus" : available ? "check-circle" : "lock-key", 16, available ? "duotone" : "regular")}${status}</span></td>`;
    };
    function update() {
      for (const b of root.querySelectorAll("[data-ar-module]"))
        b.setAttribute("aria-pressed", String(state.module === b.dataset.arModule));
      for (const b of root.querySelectorAll("[data-ar-filter]"))
        b.setAttribute("aria-pressed", String(state.mode === b.dataset.arFilter));
      const needle = state.text.trim().toLowerCase();
      const shown = groups
        .filter((g) => state.module === "all" || state.module === g.id)
        .map((g) => ({
          ...g,
          items: g.items.filter(
            (item) =>
              (state.mode === "all" || differs(item)) &&
              [g.label, item.label, item.note].join(" ").toLowerCase().includes(needle),
          ),
        }))
        .filter((g) => g.items.length);
      const count = shown.reduce((total, g) => total + g.items.length, 0);
      const scope = menu.find((g) => g.id === state.module)?.label || "全部模块";
      const differences = shown.reduce((n, g) => n + g.items.filter(differs).length, 0);
      root.querySelector(".ar-count").textContent = scope + " · " + count + " 项";
      root.querySelector(".ar-difference").textContent = !count
        ? ""
        : differences
          ? "当前结果有 " + differences + " 项权限不同。"
          : "当前结果中权限一致。";
      matrix.innerHTML = count
        ? `<table class="ar-matrix" aria-label="业务权限对照">
        <thead><tr><th scope="col">权限项</th><th scope="col" class="ar-note">适用范围与条件</th>${heading(false)}${heading(true)}</tr></thead>
        ${shown
          .map(
            (g) => `<tbody>
          <tr><th scope="rowgroup" colspan="4" class="ar-group">
            <div>${icon(g.icon, 17, "duotone")}${esc(g.label)}
              <button type="button" data-ar-go="${esc(g.id)}" aria-label="进入${esc(g.label)}">进入模块 ${icon("arrow-up-right", 14)}</button>
            </div></th></tr>
          ${g.items
            .map(
              (item) => `<tr data-ar-row>
            <th scope="row">${esc(item.label)}<small>${esc(item.note)}</small></th>
            <td class="ar-note">${esc(item.note)}</td>${cell(item, false)}${cell(item, true)}
          </tr>`,
            )
            .join("")}
        </tbody>`,
          )
          .join("")}</table>`
        : `<div class="ar-empty">${icon("magnifying-glass", 24)}<b>${state.mode === "diff" && !needle ? "当前范围内没有权限差异" : "没有符合条件的权限"}</b>
          <button type="button" class="aw-btn" data-ar-reset>清除筛选</button></div>`;
    }
    const search = root.querySelector("[data-ar-search]");
    search.oninput = () => {
      state.text = search.value;
      update();
    };
    root.onclick = (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      const data = button.dataset;
      if (data.arGo) return go(data.arGo);
      if (data.arModule) state.module = data.arModule;
      if (data.arFilter) state.mode = data.arFilter;
      if ("arReset" in data) {
        state.text = search.value = "";
        state.mode = state.module = "all";
        search.focus({ preventScroll: true });
      }
      update();
    };
    update();
  }
  return { render };
})();

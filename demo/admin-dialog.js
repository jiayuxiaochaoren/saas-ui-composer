// Only short, contextual tasks use the shared dialog. The caller owns navigation.
const AdminDialog = (() => {
  const { icon, escape: esc } = Scene;

  function show(modal, title, content) {
    modal.innerHTML = `<header>
      <h2 id="ad-title">${esc(title)}</h2>
      <button type="button" data-admin-close aria-label="关闭">${icon("x", 19)}</button>
    </header>${content}`;

    const results = modal.querySelector("#admin-results");
    if (results) {
      results.setAttribute("role", "region");
      results.setAttribute("aria-label", "搜索结果");
      const input = modal.querySelector("#admin-query");
      input.setAttribute("aria-controls", results.id);
      input.setAttribute("autofocus", "");
      modal.insertAdjacentHTML(
        "beforeend",
        `<footer class="ad-keys">
          <span><kbd>↑</kbd><kbd>↓</kbd> 选择</span>
          <span><kbd>Enter</kbd> 打开</span>
          <span><kbd>Esc</kbd> 关闭</span>
        </footer>`,
      );
    }
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
  }

  function settings(modal, { user, org, product, job, readOnly, go, refresh }) {
    const html = document.documentElement;
    const preferences = [
      ["motion", "data-still", "wave-sine", "减少界面动效", "关闭界面动画和滚动过渡"],
      ["hide", "data-private", "eye-slash", "隐藏最近浏览记录", "仍显示业务操作记录"],
    ];
    const rows = preferences.map(
      ([name, attr, glyph, label, hint]) =>
        `<label>
        ${icon(glyph, 20)}
        <span><b id="ad-${name}-label">${label}</b><small id="ad-${name}-hint">${hint}</small></span>
        <input class="ui-switch" type="checkbox" role="switch" data-admin-${name}
          aria-labelledby="ad-${name}-label" aria-describedby="ad-${name}-hint"
          ${html.hasAttribute(attr) ? "checked" : ""}>
      </label>`,
    );
    show(
      modal,
      "个人设置",
      `<div class="ad-account">
        <div class="ad-identity">
          <i aria-hidden="true">${esc(user[0])}</i>
          <div>
            <div class="ad-name"><strong>${esc(user)}</strong><span>${readOnly ? "只读成员" : esc(job)}</span></div>
            <small>${esc(org)} · ${esc(product)}</small>
          </div>
        </div>
        <div class="ad-prefs" role="group" aria-label="界面偏好">${rows.join("")}</div>
      </div>
      <footer class="ad-pref-foot">
        <small>仅本次会话生效</small>
        <button type="button" data-ad-view-role>角色与权限 ${icon("arrow-right", 16)}</button>
      </footer>`,
    );
    for (const [name, attr] of preferences) {
      modal.querySelector(`[data-admin-${name}]`).onchange = (event) => {
        html.toggleAttribute(attr, event.target.checked);
        refresh();
      };
    }
    modal.querySelector("[data-ad-view-role]").onclick = () => {
      modal.close();
      go("access");
    };
  }

  return { show, settings };
})();

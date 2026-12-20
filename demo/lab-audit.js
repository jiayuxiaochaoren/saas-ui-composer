// Compare identical reference controls separately from sampled business-page text.
window.LabAudit = (() => {
  "use strict";
  const reviews = new Map();
  const questions = ["页面各区怎样关联？", "当前对象与范围是什么？", "哪里异常或受限？", "下一步可以做什么？"];
  const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const channels = [0, 1, 2];
  const weighted = ([r, g, b]) => .2126 * r + .7152 * g + .0722 * b;
  const linear = x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4;
  const light = (rgb, gray) => gray ? linear(weighted(rgb)) : weighted(rgb.map(linear));
  const fmt = value => (Math.floor(value * 100) / 100).toFixed(2);

  function contrast(a, b, gray) {
    const x = .05 + light(a, gray), y = .05 + light(b, gray);
    return Math.max(x, y) / Math.min(x, y);
  }

  function colors() {
    const cache = new Map();
    return value => {
      if (cache.has(value)) return cache.get(value);
      if (!ctx || !value || /var\(|currentcolor/i.test(value) || !CSS.supports("color", value)) return null;
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = value;
      ctx.fillRect(0, 0, 1, 1);
      const rgba = Array.from(ctx.getImageData(0, 0, 1, 1).data, x => x / 255);
      cache.set(value, rgba);
      return rgba;
    };
  }

  // Use rendered sRGB, including alpha compositing. Skip surfaces we cannot sample reliably.
  const over = (fg, bg) => channels.map(i => fg[i] * fg[3] + bg[i] * (1 - fg[3]));
  function inspect(doc, gray, rgba) {
    const view = doc?.defaultView;
    if (!view || !doc.body || doc.readyState === "loading") return null;
    const bg = new WeakMap();
    function background(el) {
      if (!el) return null;
      if (bg.has(el)) return bg.get(el);
      const style = view.getComputedStyle(el);
      let value = null;
      if (style.backgroundImage === "none" && style.opacity === "1" && style.mixBlendMode === "normal") {
        const own = rgba(style.backgroundColor);
        if (own?.[3] === 1) value = own;
        else if (own) {
          const under = background(el.parentElement);
          if (under) value = over(own, under);
        }
      }
      bg.set(el, value);
      return value;
    }
    const rows = [];
    const nodes = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
    const range = doc.createRange();
    let node;
    while ((node = nodes.nextNode()) && rows.length < 90) {
      const el = node.parentElement;
      if (!(el instanceof view.HTMLElement) || !/[\p{L}\p{N}]/u.test(node.data) ||
          el.closest("script,style,[hidden],[aria-hidden=true],:disabled,[aria-disabled=true],option")) continue;
      range.selectNodeContents(node);
      const { left, top, width, height } = range.getBoundingClientRect();
      const x = left + width / 2, y = top + height / 2;
      if (width < 2 || height < 2 || x < 0 || y < 0 || x >= view.innerWidth || y >= view.innerHeight) continue;
      // Still frames deliberately disable pointer targeting. Their laid-out
      // text can still be sampled, even though a hit test would miss it.
      if (!doc.body.inert && !el.contains(doc.elementFromPoint(x, y))) continue;
      const style = view.getComputedStyle(el);
      const fg = rgba(style.color), surface = background(el);
      if (!fg || !surface || style.visibility !== "visible") continue;
      const large = parseFloat(style.fontSize) >= (Number(style.fontWeight) >= 700 ? 18.67 : 24);
      const ratio = contrast(over(fg, surface), surface, gray);
      rows.push({ ratio, low: ratio < (large ? 3 : 4.5), label: node.data.trim().slice(0, 24) });
    }
    return rows.sort((a, b) => a.ratio - b.ratio);
  }

  function add(root, tag, cls, text) {
    const child = document.createElement(tag);
    child.className = cls;
    if (text != null) child.textContent = text;
    root.append(child);
    return child;
  }

  function section(root, title) {
    const part = add(root, "div", "la-section");
    const head = add(part, "div", "la-head");
    add(head, "h3", "", title);
    return { part, head };
  }

  function manual(root, variants, { staticMode, key, onStatic }) {
    const { part, head } = section(root, "静态首屏");
    const toggle = add(head, "button", "la-mode", staticMode ? "已开启" : "开启");
    toggle.type = "button";
    toggle.setAttribute("role", "switch");
    toggle.setAttribute("aria-label", "灰度、无动效、无悬停");
    toggle.setAttribute("aria-checked", String(!!staticMode));
    toggle.onclick = () => onStatic(!staticMode);
    add(part, "p", "la-meta", "关闭颜色和动效，保持鼠标静止。能回答再勾选。");
    const review = reviews.get(key) || new Set();
    reviews.set(key, review);
    if (reviews.size > 60) reviews.delete(reviews.keys().next().value);
    const grid = add(part, "div", "la-questions");
    const count = add(grid, "small", "");
    count.setAttribute("aria-live", "polite");
    const update = () => {
      count.textContent = "人工确认 · " + grid.querySelectorAll(":checked").length + " / " + questions.length * variants.length;
    };
    variants.forEach(v => add(grid, "b", "", v.id));
    questions.forEach((question, i) => {
      add(grid, "span", "", question);
      for (const variant of variants) {
        const entry = variant.id + i;
        const label = add(grid, "label", "");
        const input = add(label, "input", "");
        input.type = "checkbox";
        input.setAttribute("aria-label", variant.id + " · " + question);
        input.disabled = !staticMode;
        input.checked = review.has(entry);
        input.onchange = () => {
          if (input.checked) review.add(entry);
          else review.delete(entry);
          update();
        };
      }
    });
    update();
  }

  function measurements(root, variants, gray, rgba) {
    const { part, head } = section(root, "文字对比度");
    const again = add(head, "button", "la-reset", "重新抽检");
    again.type = "button";
    add(part, "p", "la-meta", (gray ? "灰度估算" : "当前配色") + " · 正文 ≥ 4.5，大字 ≥ 3");
    const reports = add(part, "div", "la-results");
    reports.setAttribute("aria-live", "polite");
    function scan() {
      reports.replaceChildren();
      for (const v of variants) {
        const line = add(reports, "div", "la-result");
        add(line, "b", "", v.id);
        let rows;
        try {
          rows = inspect(v.doc, gray, rgba);
        } catch {
          // Cross-origin and unloaded documents cannot be certified.
        }
        if (!rows?.length) {
          add(line, "small", "", "预览页暂无可测文字");
          continue;
        }
        const low = rows.filter(item => item.low);
        add(line, "span", "", "抽检 " + rows.length + " 处");
        add(line, "span", low.length ? "la-low" : "", low.length ? low.length + " 处偏低" : "未见偏低");
        add(line, "small", "", "最低 " + fmt(rows[0].ratio));
        if (low.length) {
          const details = add(line, "details", "");
          add(details, "summary", "", "查看偏低项");
          low.forEach(r => add(details, "p", "", fmt(r.ratio) + "　" + r.label));
        }
      }
    }
    again.onclick = scan;
    scan();
    add(part, "p", "la-meta", "仅抽检预览区纯色底文字，图片与渐变需目测。");
    const grid = add(part, "div", "la-scores");
    add(grid, "small", "", "主题样本");
    variants.forEach(v => add(grid, "b", "", v.id));
    for (const [title, text, paper] of [
      ["正文", "ink", "surface"], ["辅助文字", "muted", "surface"],
      ["主按钮", "on-primary", "primary"], ["选中", "accent", "tint"], ["异常", "danger-ink", "surface"],
    ]) {
      add(grid, "span", "", title);
      for (const { vars } of variants) {
        const fg = rgba(vars["--" + text]), surface = rgba(vars["--" + paper]);
        if (!fg || surface?.[3] !== 1) {
          add(grid, "small", "", "待核对");
          continue;
        }
        const ratio = contrast(over(fg, surface), surface, gray);
        const score = add(grid, "span", "la-score");
        const sample = add(score, "i", "", "Aa");
        sample.style.color = vars["--" + text];
        sample.style.backgroundColor = vars["--" + paper];
        add(score, "span", ratio < 4.5 ? "la-low" : "", (ratio < 4.5 ? "↓" : "") + fmt(ratio));
      }
    }
  }

  function chart(root, variants, gray, rgba) {
    const { part, head } = section(root, "图表辨识");
    add(head, "small", "", "三系列样本");
    const pair = add(part, "div", "la-pair");
    for (const { id, vars } of variants) {
      const box = add(pair, "div", "");
      const paper = add(box, "div", "la-plot");
      const keys = ["--accent", "--chart-2", "--chart-3"];
      const lines = keys.map(k => rgba(vars[k]));
      const surface = rgba(vars["--surface"]);
      if (surface?.[3] !== 1 || !lines.every(Boolean)) {
        add(box, "small", "", id + " · 待核对");
        continue;
      }
      paper.style.backgroundColor = vars["--surface"];
      paper.innerHTML = `<svg viewBox="0 0 144 64" fill="none" stroke-width="2.6" stroke-linejoin="round" aria-hidden="true">
        <path d="M6 41 29 26 53 34 85 12 111 21 138 6"/>
        <path d="M6 27 29 36 53 19 85 29 111 35 138 19" stroke-dasharray="7 4"/>
        <path d="M6 55 29 48 53 52 85 42 111 49 138 35" stroke-dasharray=".5 5" stroke-linecap="round"/>
      </svg>`;
      paper.querySelectorAll("path").forEach((p, i) => p.style.stroke = vars[keys[i]]);
      const series = lines.map(c => over(c, surface));
      const min = Math.min(...series.map(c => contrast(c, surface, gray)));
      add(box, "strong", min < 3 ? "la-low" : "", id + " · 最低 " + fmt(min) + (min < 3 ? " ↓" : ""));
      const pairs = [[0, 1], [1, 2], [0, 2]];
      const similar = pairs.filter(([i, j]) => contrast(series[i], series[j], true) < 1.5);
      add(box, "small", "", similar.length ? similar.length + " 组灰度接近" : "灰度有差异");
    }
    add(part, "p", "la-meta", "线与底色建议 ≥ 3。灰度比低于 1.5 提醒复核线型、标记和文字。");
  }

  function states(root, variants) {
    const { part, head } = section(root, "控件六态");
    add(head, "small", "", "样本可点击 · Tab 聚焦");
    const pair = add(part, "div", "la-pair");
    const status = add(part, "p", "la-meta", "试着切换选中项，或在异常项重试。");
    status.setAttribute("role", "status");
    for (const { id, name, vars } of variants) {
      const pane = add(pair, "div", "la-samples");
      for (const role of ["surface", "line", "ink", "accent", "tint", "danger-ink", "subtle", "muted"]) {
        const color = vars["--" + role];
        if (CSS.supports("color", color)) pane.style.setProperty("--" + role, color);
      }
      add(pane, "b", "", id + " · " + name);
      for (const [i, text] of ["常态", "悬停", "聚焦", "选中", "禁用", "异常"].entries()) {
        const b = add(pane, "button", "", text);
        b.type = "button";
        b.dataset.state = text;
        b.disabled = text === "禁用";
        if (i === 3) b.setAttribute("aria-pressed", "true");
        const notify = message => status.textContent = id + " · " + message;
        b.onfocus = () => notify(text + "样本已聚焦");
        b.onmouseenter = () => notify(text + (b.disabled ? "项不可操作" : "样本悬停中"));
        b.onclick = () => {
          if (i === 3) {
            const next = b.getAttribute("aria-pressed") !== "true";
            b.setAttribute("aria-pressed", String(next));
            b.textContent = next ? "选中" : "未选中";
            notify(next ? "已选中" : "已取消选择");
          } else if (i === 5) {
            const retry = b.dataset.state === "异常";
            b.textContent = b.dataset.state = retry ? "已恢复" : "异常";
            notify(retry ? "重试成功，点击可重现异常" : "操作异常，点击可重试");
          } else notify(text + "样本已触发");
        };
      }
    }
  }

  function render(host, variants, options) {
    const rgba = colors();
    const root = document.createElement("div");
    root.className = "la-audit";
    root.style.setProperty("--la-count", variants.length);
    root.classList.toggle("la-gray", !!options.staticMode);
    manual(root, variants, options);
    measurements(root, variants, options.staticMode, rgba);
    chart(root, variants, options.staticMode, rgba);
    states(root, variants);
    host.replaceChildren(root);
  }
  return { render };
})();

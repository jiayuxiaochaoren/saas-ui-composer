// Generated from the original Orbit catalog. Run node scripts/build-sample.cjs to refresh.
export const styles="/* Customer import reuses Orbit controls, step spacing and contrast tokens. */\n.om-import {\n  --om-pad: clamp(14px, 1.45cqw, 24px);\n  --om-gap: clamp(18px, 2cqw, 40px);\n  font-size: 13px;\n}\n.om-import\n  :where(\n    .om-head,\n    h3,\n    ol,\n    li,\n    .om-grid dt,\n    .om-grid dl > div,\n    .om-hint,\n    .om-file,\n    .om-map,\n    .om-foot,\n    .om-foot label,\n    .om-foot > div,\n    #om-drop > div\n  ) {\n  display: flex;\n  gap: 9px;\n  align-items: center;\n}\n.om-import :is(.om-head, .om-grid dl > div, .om-map) {\n  justify-content: space-between;\n}\n.om-head {\n  padding-bottom: var(--om-pad);\n  border-bottom: 1px solid var(--line);\n  margin-bottom: var(--om-pad);\n}\n.om-import h3 svg,\n.om-file svg,\n.om-hint svg,\n#om-drop > svg {\n  color: var(--accent);\n  flex: none;\n}\n.om-import ol {\n  list-style: none;\n  margin: 0;\n  padding: 0;\n}\n.om-head ol li {\n  color: var(--muted);\n  gap: 7px;\n  white-space: nowrap;\n}\n.om-head ol li + li:before {\n  content: \"\";\n  width: clamp(14px, 3.5cqw, 76px);\n  height: 1px;\n  background: var(--line);\n  margin-inline: 2px;\n}\n.om-head li span {\n  display: grid;\n  place-items: center;\n  width: 24px;\n  height: 24px;\n  border-radius: 50%;\n  border: 1px solid var(--line);\n  background: var(--soft);\n  font-size: 12px;\n}\n.om-head li[aria-current] {\n  color: var(--ink);\n  font-weight: 600;\n}\n.om-head li[aria-current] span {\n  color: var(--on-primary);\n  background: var(--primary);\n  border-color: var(--primary);\n}\n.om-head .om-past span {\n  color: var(--success-ink);\n  background: var(--orbit-good-bg);\n  border-color: transparent;\n}\n.om-grid {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);\n  gap: var(--om-gap);\n  align-items: start;\n}\n.om-grid > div,\n.om-import h3 {\n  min-width: 0;\n}\n.om-grid > div + div {\n  border-left: 1px solid var(--line);\n  padding-left: var(--om-gap);\n}\n#om-drop,\n.om-done {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 6px;\n  text-align: center;\n  padding: 18px var(--om-pad);\n  border-radius: 11px;\n  min-height: 198px;\n}\n#om-drop {\n  align-self: stretch;\n  background: linear-gradient(\n    to bottom,\n    color-mix(in srgb, var(--accent) 6%, var(--surface)),\n    color-mix(in srgb, var(--accent) 2%, var(--surface))\n  );\n  border: 1px dashed color-mix(in srgb, var(--accent) 46%, var(--surface));\n}\n#om-drop.om-over {\n  background: var(--tint);\n  border-color: var(--accent);\n  box-shadow: 0 0 0 3px var(--tint);\n}\n#om-drop > div,\n.om-done button {\n  margin-top: 9px;\n}\n#om-drop b,\n.om-done b {\n  font-size: 15px;\n}\n#om-error:empty {\n  display: none;\n}\n#om-error,\n#om-preview .om-invalid > small:last-child {\n  color: var(--danger-ink);\n}\n.om-import button.plain {\n  color: var(--accent);\n  padding: 4px 8px;\n  min-height: 32px;\n  gap: 6px;\n  border-radius: 7px;\n}\n.om-import button.plain:enabled:hover {\n  background: var(--orbit-row-hover);\n}\n.om-grid dl {\n  padding-top: 6px;\n  gap: 0;\n}\n.om-grid dl > div {\n  min-height: 43px;\n  gap: 8px;\n}\n.om-grid dl > div + div {\n  border-top: 1px solid var(--hair);\n}\n.om-grid dt {\n  font-weight: 530;\n  color: var(--ink);\n}\n.om-grid dt svg,\n.om-grid dt small {\n  color: var(--muted);\n}\n.om-grid dt small {\n  font-size: 11px;\n  background: var(--soft);\n  padding: 1px 5px;\n  border-radius: 4px;\n}\n.om-grid dd {\n  margin: 0;\n  color: var(--muted);\n}\n.om-hint {\n  margin-top: 12px;\n}\n.om-map {\n  min-height: 49px;\n  cursor: pointer;\n  font-weight: 520;\n}\n.om-map select {\n  width: 68%;\n}\n.om-file {\n  padding: 10px 12px;\n  background: var(--soft);\n  border-radius: 8px;\n  margin-bottom: 7px;\n}\n.om-file b,\n#om-preview b {\n  font-weight: 550;\n  overflow-wrap: anywhere;\n}\n.om-file small {\n  white-space: nowrap;\n  margin-left: auto;\n}\n.om-import .lib-between {\n  flex-wrap: wrap;\n}\n#om-preview ol {\n  display: block;\n  max-height: 228px;\n  overflow-y: auto;\n  scrollbar-gutter: stable;\n  margin-top: 4px;\n  border-radius: 7px;\n}\n#om-preview li {\n  min-height: 54px;\n  padding: 7px 9px;\n  border-radius: 7px;\n  gap: 12px;\n}\n#om-preview li > div {\n  flex: 1;\n  min-width: 0;\n  display: grid;\n  overflow-wrap: anywhere;\n}\n#om-preview li > small:first-child {\n  min-width: 1.5em;\n  text-align: center;\n}\n#om-preview li.om-invalid {\n  background: var(--orbit-alert-bg);\n}\n#om-preview svg,\n.om-done svg {\n  color: var(--success-ink);\n  flex: none;\n}\n.om-foot {\n  flex-wrap: wrap;\n  margin-top: var(--om-pad);\n  padding-top: var(--om-pad);\n  border-top: 1px solid var(--line);\n}\n.om-foot > div {\n  margin-left: auto;\n}\n.om-foot label {\n  min-height: 36px;\n  cursor: pointer;\n  padding: 5px 9px;\n  border-radius: 7px;\n}\n.om-foot label:hover,\n.om-foot label:focus-within {\n  background: var(--orbit-row-hover);\n}\n.om-foot input {\n  height: 16px;\n  width: 16px;\n  margin: 0;\n  padding: 0;\n  cursor: pointer;\n}\n.om-done span {\n  color: var(--muted);\n}\n.om-import :is(button, select, [tabindex]) {\n  scroll-margin-block: 82px;\n}\n@container surface (max-width:735px) {\n  .om-import .om-head {\n    flex-direction: column;\n    align-items: stretch;\n    gap: 14px;\n  }\n  .om-head ol {\n    justify-content: space-between;\n  }\n  .om-head ol li + li {\n    flex: auto;\n  }\n  .om-head ol li + li:before {\n    flex: 1;\n  }\n  .om-grid {\n    grid-template-columns: 100%;\n    gap: 14px;\n  }\n  .om-grid > div + div {\n    border-left: 0;\n    padding: 0;\n  }\n  #om-preview ol {\n    max-height: 222px;\n  }\n  .om-import :is(button, select) {\n    min-height: 40px;\n  }\n}\n@container surface (max-width:405px) {\n  .om-import .om-head ol,\n  .om-head ol li,\n  .om-grid dt {\n    gap: 5px;\n  }\n  .om-head ol li + li:before {\n    margin: 0;\n    width: 6px;\n  }\n  .om-grid dl > div {\n    font-size: 12px;\n  }\n  .om-head li span {\n    width: 20px;\n    height: 20px;\n  }\n  .om-head li,\n  .om-grid dl {\n    font-size: 12px;\n  }\n  .om-foot label {\n    min-height: 40px;\n  }\n  .om-foot > div {\n    width: 100%;\n  }\n  .om-foot button {\n    flex: auto;\n    padding-inline: 9px;\n  }\n  .om-hint {\n    align-items: flex-start;\n  }\n  .om-hint svg {\n    margin-top: 2px;\n  }\n  .om-import h3 {\n    flex-wrap: wrap;\n  }\n  #om-drop {\n    padding-inline: 8px;\n  }\n  #om-preview li {\n    gap: 6px;\n  }\n  #om-preview li > small:last-child {\n    max-width: 5em;\n  }\n}";
export function create(env) {
  const {document,window,matchMedia,ResizeObserver,IntersectionObserver,setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame,cancelAnimationFrame,originalProps,originalEmit,Scene,icon,esc,orbitCue,orbitChartIntro,scenePortrait,placeOrbitPopover,bindColumnMenu,options,clients,plans,owners,asOf,dayKey,dailyAmounts,receipts,sumAmounts,currency,mark,avatarFor,matches,dateLabel,paymentTypes,state,$,location,download,downloadReceipts,drill,receipt,dialog,sheet}=env;


// Local CSV demo. Only sample records go into the download. Never upload or persist a file.
const orbitImport = (() => {
  const icon = Scene.icon;
  const columns = ["客户名称", "联系邮箱", "负责人"];
  const sample = [
    ["海屿设计", "hi@isle.example", "秦舟"],
    ["青木工作室", "team@aoki.example", "罗琳"],
    ["方糖创意", "hello@cube.example", "陈越"],
  ];
  const csv = [columns, ...sample].map((row) => row.join(",")).join("\r\n");
  const steps = ["选择文件", "核对字段", "完成"];

  // Commas, escaped quotes and newlines inside quoted cells are all significant.
  function parseCsv(text) {
    const rows = [];
    let row = [],
      field = "",
      quoted = false,
      closed = false;
    const badQuote = () => {
      throw Error("引号格式有误，请检查各字段的起止引号。");
    };
    for (let i = 0; i <= text.length; i++) {
      const c = text[i] ?? "\n";
      if (quoted) {
        if (c !== '"') field += c;
        else if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          quoted = false;
          closed = true;
        }
      } else if (c === "," || c === "\n" || c === "\r") {
        if (field.length > 512) throw Error("单个字段不能超过 512 个字符。");
        row.push(field.trim());
        field = "";
        closed = false;
        if (row.length > 12) throw Error("文件最多支持 12 列，请精简后再试。");
        if (c !== ",") {
          if (row.some(Boolean)) rows.push(row);
          if (rows.length > 201) throw Error("每次最多导入 200 条客户记录，请拆分文件。");
          row = [];
          if (c === "\r" && text[i + 1] === "\n") i++;
        }
      } else if (closed) badQuote();
      else if (c === '"') {
        if (field) badQuote();
        quoted = true;
      } else field += c;
    }
    if (quoted) badQuote();
    const headers = rows.shift();
    if (!headers || !rows.length) throw Error("请提供表头和至少一条客户记录。");
    if (headers.length < 2 || headers.some((h) => !h) || new Set(headers).size !== headers.length)
      throw Error("至少需要两列，列名不能为空或重复。");
    if (rows.some((r) => r.length !== headers.length))
      throw Error("数据列数与表头不一致，请检查分隔符。");
    return { headers, rows };
  }

  function intro() {
    return `<div class="om-grid">
      <div id="om-drop">
        ${icon("file-text", 38, "duotone")}
        <b>拖入客户 CSV 文件</b>
        <small id="om-format">UTF-8 编码 · 最大 256 KB · 最多 200 条</small>
        <input type="file" accept=".csv,text/csv" id="om-file" hidden>
        <div><button id="om-choose" class="primary" aria-describedby="om-format om-error">${icon("folder-simple", 17)}选择文件</button>
          <button id="om-sample">使用示例</button></div>
        <small role="alert" id="om-error"></small>
      </div>
      <div class="om-spec">
        <div class="lib-between"><b>模板字段</b><button class="plain" id="om-download">${icon("download-simple", 16)}下载模板</button></div>
        <dl>${columns
          .map(
            (label, i) => `<div>
          <dt>${icon(["buildings", "envelope", "user"][i], 16)}${label}<small>${i === 2 ? "选填" : "必填"}</small></dt>
          <dd>${sample[0][i]}</dd></div>`,
          )
          .join("")}</dl>
        <small class="om-hint">${icon("info", 15)}同一文件内，按联系邮箱识别重复客户。</small>
      </div>
    </div>`;
  }

  function stepper(active) {
    return steps
      .map(
        (
          s,
          i,
        ) => `<li ${i === active ? 'aria-current="step"' : ""} class="${i < active ? "om-past" : ""}">
       <span>${i < active ? icon("check", 14, "bold") : i + 1}</span>${s}</li>`,
      )
      .join("");
  }
  function render() {
    return `<section class="lib-panel om-import" aria-labelledby="om-heading">
      <div class="om-head"><h3 id="om-heading">${icon("users", 20, "duotone")}导入客户<small>本地演示 · 不上传</small></h3>
      <ol aria-label="导入进度">${stepper(0)}</ol></div>
      <div id="om-stage">${intro()}</div>
    </section>`;
  }

  function mapping({ headers, rows }, name) {
    return `<div class="om-grid">
      <div>
        <div class="om-file">${icon("file-text", 19)}<b>${esc(name)}</b><small>${rows.length} 条</small></div>
        ${columns
          .map(
            (c, i) => `<label class="om-map">${c}
          <select data-om-col="${i}" aria-label="对应${c}的文件列">
          <option value="-1">${i < 2 ? "选择对应列" : "不导入"}</option>${options(headers, headers.indexOf(c))}</select>
        </label>`,
          )
          .join("")}
      </div>
      <div>
        <div class="lib-between"><b>导入预览</b><small role="status" id="om-count"></small></div>
        <div id="om-preview"></div>
      </div>
    </div>
    <div class="om-foot"><label hidden><input id="om-skip" type="checkbox">跳过异常记录</label>
      <div><button data-om-reset>重选文件</button><button class="primary" id="om-finish" disabled>模拟导入</button></div>
    </div>`;
  }

  function bind() {
    const root = $("#jump-imports .om-import");
    const find = (s) => root.querySelector(s);
    const stage = find("#om-stage");
    function show(step, body, focus) {
      find("ol").innerHTML = stepper(step);
      stage.innerHTML = body;
      find(focus).focus();
    }
    function review(data, name) {
      show(1, mapping(data, name), "select");
      const { rows } = data;
      const fields = Array.from(root.querySelectorAll("[data-om-col]"));
      const skip = find("#om-skip");
      const finish = find("#om-finish");
      const preview = find("#om-preview");
      function validate() {
        const [client, email, owner] = fields.map((el) => Number(el.value));
        let message = "";
        if (client < 0 || email < 0) message = "请为客户名称和联系邮箱各选一列。";
        else if (client === email || client === owner || email === owner)
          message = "同一列只能对应一个字段。";
        const seen = new Set();
        let passed = 0;
        const lines = message
          ? ""
          : rows
              .map((row, i) => {
                const addr = row[email].toLowerCase();
                const error = !row[client]
                  ? "缺少客户名称"
                  : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addr)
                    ? "邮箱格式有误"
                    : seen.has(addr)
                      ? "邮箱重复"
                      : "";
                if (!error) {
                  passed++;
                  seen.add(addr);
                }
                return `<li class="${error ? "om-invalid" : ""}">
            <small>${i + 1}</small>
            <div><b>${esc(row[client] || "未填写")}${row[owner] ? ` · ${esc(row[owner])}` : ""}</b>
              <small>${esc(row[email] || "未填写邮箱")}</small></div>
            ${error ? `<small>${esc(error)}</small>` : icon("check-circle", 18)}
          </li>`;
              })
              .join("");
        const failed = rows.length - passed;
        find("#om-count").textContent = message || `通过 ${passed} 条 · 异常 ${failed} 条`;
        preview.innerHTML = message
          ? ""
          : `<ol tabindex="0" aria-label="记录与校验结果">${lines}</ol>`;
        skip.closest("label").hidden = !!message || !failed;
        finish.disabled = !passed || (!!failed && !skip.checked);
        finish.textContent = `模拟导入 ${passed} 条`;
        finish.onclick = () => {
          if (finish.disabled) return;
          show(
            2,
            `<div class="om-done">${icon("check-circle", 38, "duotone")}
            <b>模拟导入完成</b>
            <span role="status">通过 ${passed} 条，跳过 ${failed} 条。客户库未改动。</span>
            <button data-om-reset>重新导入</button></div>`,
            "[data-om-reset]",
          );
        };
      }
      for (const field of fields)
        field.onchange = () => {
          skip.checked = false;
          validate();
        };
      skip.onchange = validate;
      validate();
    }

    async function read(files) {
      if (!files.length || find("#om-drop")?.hasAttribute("aria-busy")) return;
      const file = files[0];
      const drop = find("#om-drop");
      const error = find("#om-error");
      if (files.length !== 1 || !/\.csv$/i.test(file.name)) {
        error.textContent = "请每次选择一个 CSV 文件。";
        return;
      }
      if (file.size > 256 * 1024) {
        error.textContent = "文件超过 256 KB，请拆分后再试。";
        return;
      }
      drop.setAttribute("aria-busy", "true");
      for (const b of drop.querySelectorAll("button")) b.disabled = true;
      let text;
      try {
        text = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
        if (text.includes("\0")) throw Error();
      } catch {
        error.textContent = "读取失败，请选择 UTF-8 编码的 CSV 文件。";
        return;
      } finally {
        drop.removeAttribute("aria-busy");
        for (const b of drop.querySelectorAll("button")) b.disabled = false;
      }
      if (!drop.isConnected) return;
      let data;
      try {
        data = parseCsv(text);
      } catch (e) {
        error.textContent = e.message;
        return;
      }
      review(data, file.name);
    }

    function prepare() {
      const input = find("#om-file");
      const drop = find("#om-drop");
      find("#om-download").onclick = () =>
        download("\uFEFF" + csv, "客户导入模板.csv", "text/csv;charset=utf-8");
      find("#om-choose").onclick = () => input.click();
      find("#om-sample").onclick = () =>
        review(parseCsv(csv + "\r\n松果科技,hi@isle.example,罗琳"), "客户导入示例.csv");
      input.onchange = () => {
        read(input.files);
        input.value = "";
      };
      drop.ondragover = (e) => {
        e.preventDefault();
        drop.classList.add("om-over");
      };
      drop.ondragleave = (e) => {
        if (!drop.contains(e.relatedTarget)) drop.classList.remove("om-over");
      };
      drop.ondrop = (e) => {
        e.preventDefault();
        drop.classList.remove("om-over");
        read(e.dataTransfer.files);
      };
    }
    root.addEventListener("click", (e) => {
      if (!e.target.closest("[data-om-reset]")) return;
      show(0, intro(), "#om-choose");
      prepare();
    });
    prepare();
  }

  return { render, bind };
})();
  return orbitImport;
}

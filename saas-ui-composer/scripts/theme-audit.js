// Pass to page.evaluate after transitions settle. Collect paint only, never form values.
function auditTheme({ checks, previous = {}, root = ":root" }) {
  if (!Array.isArray(checks) || !checks.length) throw Error("请指定需要核对的着色部位");
  const scope = document.querySelector(root);
  if (!scope) throw Error("未找到主题容器 " + root);
  const variables = getComputedStyle(scope);
  const paint = {};
  const issues = [];
  const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  function rgba(value) {
    if (!CSS.supports("color", value)) return null;
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = value;
    ctx.fillRect(0, 0, 1, 1);
    return ctx.getImageData(0, 0, 1, 1).data.join();
  }
  for (const { selector, pseudo = null, property, token, change } of checks) {
    const key = selector + (pseudo || "") + " " + property;
    const nodes = scope.querySelectorAll(selector);
    if (!nodes.length) issues.push(key + " 未找到");
    if (!token && !change) throw Error(key + " 需指定 token 或 change");
    for (const [i, node] of nodes.entries()) {
      const id = key + "[" + i + "]";
      const style = getComputedStyle(node, pseudo);
      const actual = style.getPropertyValue(property).trim();
      paint[id] = actual;
      if (!actual || (pseudo && style.content === "none")) {
        issues.push(id + " 样式缺失");
        continue;
      }
      if (token) {
        const expected = variables.getPropertyValue(token).trim();
        const color = rgba(expected);
        if (!color || color !== rgba(actual)) issues.push(id + " 与 " + token + " 不符");
      }
      if (change && Object.hasOwn(previous, id) && actual === previous[id])
        issues.push(id + " 换肤后未变化");
    }
  }
  return { paint, issues };
}

if (typeof module !== "undefined" && module.exports) module.exports = auditTheme;

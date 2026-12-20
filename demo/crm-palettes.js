// Keep the neutral surfaces of the Stats family and separate actions from chart highlights.
function crmThemes(kit) {
  const stats = kit.themes.stats.tokens;
  const iris = kit.project({
    canvas: "#F4F4F7", surface: "#FFFFFF", ink: "#21212E", muted: "#686979",
    brand: "#5042A0", feature: "#2D2559", "on-feature": "#FFFFFF", "on-primary": "#FFFFFF",
    hair: "#ECECF1", line: "#E3E3EB", soft: "#F7F7FA", subtle: "#F2F2F6", tint: "#EEECFB",
    "chart-2": "#E9814C", "chart-3": "#9183DB", "chart-4": stats["chart-2"], "chart-5": "#4C9585"
  });
  Object.assign(iris, {key:"iris", name:"鸢尾与柿橙", usage:"客户管理 · 签约与回款", colors:[iris.tokens.canvas,iris.tokens.primary,iris.tokens["chart-2"]]});
  return {iris};
}
if (typeof module !== "undefined" && module.exports) module.exports = crmThemes;

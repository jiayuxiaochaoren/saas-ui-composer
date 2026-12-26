const fs = require("node:fs"),
  path = require("node:path");
const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8").trimEnd();
const componentKit = require("../saas-ui-composer/scripts/component.js");
const { themes } = require("../saas-ui-composer/scripts/themes.js");
const names = {
  production: "生产监控",
  commerce: "电商仪表盘",
  hiring: "招聘台",
  studio: "视频解说",
};
// All studio covers are vector illustrations generated locally at build time.
function studioCovers() {
  const art = {
    ...require("./harbor-art.cjs"),
    ...require("./landscape-art.cjs"),
    ...require("./city-art.cjs"),
  };
  const covers = {};
  for (const id of [
    "harbor",
    "harbor-crates",
    "harbor-fish",
    "harbor-market",
    "hills",
    "city",
    "coffee",
    "island",
    "rainforest",
    "workshop",
    "mist",
  ]) {
    const svg = art[id];
    if (!svg || !svg.includes("<svg") || /<(script|image|foreignObject)\b/i.test(svg))
      throw new Error("Invalid local cover: " + id);
    covers[id] = "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64");
  }
  return covers;
}
const symbols = JSON.parse(read("demo/phosphor.json"));
const subset = (source) => {
  const keys = [
    ...new Set(
      [...source.matchAll(/["'`]([a-z0-9-]+)["'`]/g)]
        .map((m) => m[1])
        .filter((k) => Object.hasOwn(symbols, k)),
    ),
  ].sort();
  return (
    "const OrbitPhosphor = " +
    JSON.stringify(Object.fromEntries(keys.map((k) => [k, symbols[k]]))) +
    ";"
  );
};
if (!process.argv[2] || ["orbit", "--check"].includes(process.argv[2])) {
  const orbit =
    "const phosphorLicense=" +
    JSON.stringify(read("demo/PHOSPHOR-LICENSE.txt")) +
    ";\n" +
    subset(
      [
        "scene",
        "icons",
        "theme-lab",
        "access-library",
        "chart-library",
        "loading-library",
        "action-library",
        "batch-library",
        "import-library",
        "catalog",
        "precision-kit",
        "choice-kit",
        "flow-kit",
      ]
        .map((name) => read("demo/" + name + ".js"))
        .join("\n"),
    ) +
    "\n";
  const file = path.join(root, "demo/orbit-symbols.js");
  if (process.argv.includes("--check")) {
    if (orbit !== fs.readFileSync(file, "utf8")) throw Error("Refresh Orbit icons");
  } else fs.writeFileSync(file, orbit);
}
for (const [key, name] of Object.entries(names)) {
  if (process.argv[2] && process.argv[2] !== "--check" && process.argv[2] !== key) continue;
  const css =
    [
      "demo/scene.css",
      "saas-ui-composer/assets/controls.css",
      "saas-ui-composer/assets/switch.css",
      ...(key === "studio" ? ["demo/studio-music.css"] : []),
      `demo/${key}.css`,
      "demo/switcher.css",
      "demo/admin.css",
      "demo/admin-work.css",
      "demo/admin-dialog.css",
      "demo/admin-activity.css",
      "demo/admin-roles.css",
      "demo/pagination.css",
    ]
      .map((x) => "/* " + x + " */\n" + read(x))
      .join("\n") + "\n" +
      (key === "studio"
        ? componentKit.css(componentKit.studio)
        : ["production", "hiring"].includes(key)
          ? `:root { ${Object.entries(themes[key].tokens).map(([k, v]) => `--${k}: ${v};`).join(" ")} }`
          : `:root { --select-arrow: ${themes[key].tokens["select-arrow"]}; }`);
  const js = [
    "demo/scene.js",
    "demo/pagination.js",
    "demo/list-pages.js",
    "demo/admin-dialog.js",
    "demo/admin-activity.js",
    "demo/admin-roles.js",
    "demo/admin.js",
    ...(key === "commerce" ? ["demo/chart-hint.js", "saas-ui-composer/scripts/chart-path.js", "demo/commerce-styles.js"] : []),
    ...(key === "hiring" ? ["demo/portraits.js"] : []),
    ...(key === "studio" ? ["demo/studio-music.js"] : []),
    `demo/${key}.js`,
  ]
    .map((x) => "// " + x + "\n" + read(x))
    .join("\n");
  if (/<\/style/i.test(css) || /<\/script/i.test(js)) throw Error("Invalid inline code");
  const shopStyles = key !== "commerce" ? "" : "\n" + Object.keys(componentKit.styles).map(style => {
    const marks = componentKit.chartTokens("data", "standard", style);
    return `html[data-lab-frame][data-style="${style}"] { ${Object.entries(marks).map(([k,v])=>`--${k}:${v};`).join(" ")} }`;
  }).join("\n") + "\n" + read("demo/commerce-styles.css");
  const html = `<!doctype html>
<html lang="zh-CN" data-template="${key}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name} · Orbit</title>
<!-- ${read("demo/PHOSPHOR-LICENSE.txt")} -->
<style>${css}
${read("demo/lab-frame.css")}
${read("demo/lab-admin.css")}${shopStyles}</style>
</head>
<body data-orbit><main id="scene"></main>
<script>
"use strict";
${subset(js)}
${key === "studio" ? "const studioStills = " + JSON.stringify(studioCovers()) + ";" : ""}
${js}
${read("demo/lab-frame.js")}
</script>
</body>
</html>
`;
  const output = path.join(root, "saas-ui-composer/assets", key + ".html");
  if (process.argv.includes("--check")) {
    if (html !== fs.readFileSync(output, "utf8")) throw Error("Rebuild " + key);
  } else fs.writeFileSync(output, html);
  console.log(name, Buffer.byteLength(html), "bytes");
}

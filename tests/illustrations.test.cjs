"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

test("视频解说离线模板只嵌入随仓库生成的分镜和封面", () => {
  const sources = {
    ...require("../scripts/harbor-art.cjs"),
    ...require("../scripts/landscape-art.cjs"),
    ...require("../scripts/city-art.cjs"),
  };
  const file = path.resolve(__dirname, "../saas-ui-composer/assets/studio.html");
  const html = fs.readFileSync(file, "utf8");
  const assets = JSON.parse(html.match(/const studioStills = (\{[^\n]+\});/)[1]);
  assert.equal(Object.keys(sources).length, 11);
  assert.deepEqual(Object.keys(assets).sort(), Object.keys(sources).sort());
  for (const [id, svg] of Object.entries(sources)) {
    assert.match(svg, /<svg\b/);
    assert.doesNotMatch(svg, /<(script|image|foreignObject)\b|(?:href|src)=["'](?!#)|url\((?!#)/i);
    assert.equal(assets[id], "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64"));
  }
});

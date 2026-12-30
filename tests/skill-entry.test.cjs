"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const root = path.resolve(__dirname, "../saas-ui-composer");
const read = file => fs.readFileSync(path.join(root, file),"utf8");

test("短入口按任务指向本地资料，版本、命令和主流程同步", () => {
  const doc = read("SKILL.md");
  assert.ok(doc.includes(read("VERSION").trim()));
  assert.ok(Array.from(doc).length <= 6000);
  const links = [...doc.matchAll(/\]\(([^)]+)\)/g)].map(m => m[1].split(/[?#]/)[0]);
  assert.ok(links.length < 35);
  for (const file of links) assert.ok(fs.statSync(path.join(root,file)).isFile(),file);
  for (const file of ["region-reuse","delivery-audit","versions","redesign","themes","page-review"])
    assert.ok(links.includes("references/"+file+".md"),file);
  const gate=require(path.join(root,"scripts/delivery-audit.js"));
  for (const name of ["preflight","capture","replay","audit"]) {
    assert.ok(doc.includes(name));
    assert.equal(typeof gate[name],"function");
  }
});

test("离线预览和独立组件选型使用相同的脚本",()=>{
  const demo=read("assets/orbit.html");
  for(const name of ["discovery","portability-audit","transfer","matching","independent","library","scenes","compose"]) {
    const code=read("scripts/"+name+".js").trimEnd();
    assert.ok(demo.includes(code), name+" 尚未同步");
  }
});

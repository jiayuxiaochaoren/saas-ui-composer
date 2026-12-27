"use strict";

const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const library = require("../saas-ui-composer/scripts/library.js");
const file = require.resolve("../saas-ui-composer/scripts/portability-audit.js");
const audit = require(file);

test("1.8.5 逐件审计只覆盖参与自动匹配的 99 个原件，并指向实际导出模块", () => {
  const ids = library.profiles().filter(p => p.auto).map(p => p.id).sort();
  assert.equal(ids.length, 99);
  assert.deepEqual(Object.keys(audit).sort(), ids);
  for (const id of ids) {
    const item = library.inspect(id);
    const row = audit[id];
    const expected = item.workflow ? "workflows" : "original/" + item.group;
    assert.equal(row.source, "components/" + expected + ".mjs", id);
    assert(fs.statSync(path.resolve(__dirname, "../saas-ui-composer", row.source)).isFile(), id);
    assert(["native", "adapter", "specialized"].includes(row.baseline), id);
    for (const field of ["shape", "operation"])
      assert.match(row[field], /^[a-z]+(?:-[a-z]+)*$/, id + " · " + field);
    for (const field of ["essential", "incidental", "constraint", "transfer"])
      assert.match(row[field], /\p{Script=Han}/u, id + " · " + field);
  }
  // A field combination alone doesn't explain what would be lost on transfer.
  // Reusing a group-wide boilerplate reason defeats the per-item audit.
  for (const field of ["essential", "incidental", "constraint", "transfer"])
    assert.equal(new Set(ids.map(id => audit[id][field])).size, ids.length, field);
});

test("1.8.5 审计区分展示必需项与旧实现额外要求，不把通用形态当作授权", () => {
  for (const [id, needed, application] of [
    ["live-timeline", /事件键/, /客户/],
    ["res-location", /分区键/, /床位/],
    ["weft-swatches", /检查项/, /工时/],
    ["weft-deps", /前序键/, /产能/],
    ["ui-trace", /事件键/, /销售单/],
    ["prism-recover", /回执/, /智能体/]
  ]) {
    const row = audit[id];
    assert.match(row.essential, needed);
    assert.match(row.incidental, application);
  }
  assert.equal(audit["live-timeline"].shape, audit["ui-trace"].shape);
  assert.notEqual(audit["live-timeline"].operation, audit["ui-trace"].operation);
  assert.match(audit["prism-recover"].constraint, /未知回执只能查证/);
  assert.match(audit["ui-work-queue"].constraint, /授权/);
  assert.match(audit["fk-privacy"].constraint, /未授权/);
});

test("1.8.5 审计可在无依赖的离线浏览器中读取，记录不可被调用方改写", () => {
  const context = vm.createContext({});
  vm.runInContext(fs.readFileSync(file, "utf8"), context);
  const data = context.OrbitPortabilityAudit;
  assert.deepEqual(JSON.parse(JSON.stringify(data)), audit);
  for (const source of [data, audit]) {
    assert(Object.isFrozen(source));
    assert(Object.values(source).every(row => Object.isFrozen(row)));
    assert.throws(() => { source["ui-actions"].operation = "submit"; }, TypeError);
  }
});

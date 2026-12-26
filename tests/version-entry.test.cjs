"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { compose, templates } = require("../saas-ui-composer/scripts/compose.js");
const source = path.resolve(__dirname, "../saas-ui-composer");
const lockfile = "saas-ui-composer.lock.json";
const brief = JSON.stringify(templates.commerce);

function workspace(t) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "composer cli ")));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const app = path.join(dir, "skills", "saas-ui-composer");
  const project = path.join(dir, "project");
  const cwd = path.join(project, "child");
  fs.mkdirSync(cwd, { recursive: true });
  fs.mkdirSync(path.join(project, ".git"));
  fs.mkdirSync(path.join(app, "components"), { recursive: true });
  fs.copyFileSync(path.join(source, "components/manifest.json"), path.join(app, "components/manifest.json"));
  fs.cpSync(path.join(source, "scripts"), path.join(app, "scripts"), {
    recursive: true, filter: name => !name.endsWith(".py"),
  });
  // Simulate the local manager without reaching GitHub or relying on installed releases.
  fs.writeFileSync(path.join(app, "scripts/versions.py"), `
import json, os, sys
assert sys.dont_write_bytecode and sys.argv[1:] == ["check", "--auto", "--project", os.getcwd()]
print(os.environ["MOCK_RESPONSE"])
`);
  const run = (args, response, env) => spawnSync(process.execPath, args, {
    cwd, input: brief, encoding: "utf8", timeout: 6000,
    env: { ...process.env, MOCK_RESPONSE: JSON.stringify(response), ...env },
  });
  return { app, project, cwd, dir, run };
}

test("installed CLIs check once, preserve stdin and JSON, and keep notices off stdout", t => {
  const { app, run } = workspace(t);
  const plan = JSON.parse(JSON.stringify(compose(templates.commerce)));
  const check = { active: app, locked: false, notice: "有新版本" };
  for (const [cli, args, expected] of [
    ["compose.js", ["-"], plan],
    ["library.js", ["plan", "--brief", "-"], plan.design.library],
  ]) {
    const file = path.join(app, "scripts", cli);
    const result = run([file, ...args], check);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stderr.trim(), check.notice);
    assert.deepEqual(JSON.parse(result.stdout), expected);
    const imported = run(["-e", "require(process.argv[1])", file], check);
    assert.equal(imported.status, 0);
    assert.equal(imported.stderr + imported.stdout, "");
  }
});

test("nested project pins forward both commands, arguments, cwd, pipes and exit status", t => {
  const { app, project, cwd, dir, run } = workspace(t);
  const active = path.join(dir, "verified snapshot");
  fs.mkdirSync(path.join(active, "scripts"), { recursive: true });
  fs.writeFileSync(path.join(project, lockfile), '{"active":"never-run-this"}');
  for (const cli of ["library.js", "compose.js"]) {
    fs.writeFileSync(path.join(active, "scripts", cli), `
      console.log(JSON.stringify([process.cwd(), process.argv.slice(2), require("node:fs").readFileSync(0,"utf8")]));
      console.error("快照");
      process.exitCode = 7;
    `);
    const args = ["--name", "文件 1.json"];
    const result = run([path.join(app, "scripts", cli), ...args], { active, locked: true });
    assert.equal(result.status, 7, result.stderr);
    assert.equal(result.stderr.trim(), "快照");
    assert.deepEqual(JSON.parse(result.stdout), [cwd, args, brief]);
  }
});

test("a verified snapshot can run the same CLI without a loop or duplicate notice", t => {
  const { app, project, dir, run } = workspace(t);
  const active = path.join(dir, "pinned");
  fs.cpSync(app, active, { recursive: true });
  fs.writeFileSync(path.join(project, lockfile), "{}");
  const result = run([path.join(app, "scripts/library.js"), "inspect", "ui-table"],
    { active, locked: true, notice: "已锁定" });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr.trim(), "已锁定");
  assert.equal(JSON.parse(result.stdout).id, "ui-table");
});

test("a missing manager is optional without a lock, but a broken lock cannot silently fall back", t => {
  const { app, project, dir, run } = workspace(t);
  const cli = [path.join(app, "scripts/library.js"), "inspect", "ui-table"];
  const missing = { PATH: dir };
  assert.equal(run(cli, {}, missing).status, 0);
  fs.writeFileSync(path.join(project, lockfile), "{");
  for (const result of [
    run(cli, {}, missing),
    run(cli, { active: app, locked: false }),
    run(cli, { active: "./other", locked: true }),
    run(cli, { active: dir, locked: true }, { SAAS_UI_COMPOSER_FORWARDED: "1" }),
  ]) {
    assert.equal(result.status, 1);
    assert.equal(result.stdout, "");
    assert.ok(result.stderr);
  }
  fs.writeFileSync(path.join(app, "scripts/versions.py"), `
import sys
sys.stderr.write('{"error":"锁文件损坏"}')
sys.exit(2)
`);
  const badLock = run(cli, {});
  assert.equal(badLock.status, 1);
  assert.equal(badLock.stdout, "");
  assert.equal(badLock.stderr.trim(), "锁文件损坏");
});

test("an unlocked source checkout ignores markers outside the project repository", t => {
  const { app, dir, run } = workspace(t);
  const root = path.join(dir, "source");
  fs.renameSync(app, root);
  fs.writeFileSync(path.join(dir, lockfile), "{}");
  const result = run([path.join(root, "scripts/library.js"), "inspect", "ui-table"],
    { active: root, locked: false, notice: "unexpected" });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, "");
  assert.equal(JSON.parse(result.stdout).id, "ui-table");
});

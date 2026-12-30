"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

// Look only for the marker, including broken links. The Python manager verifies
// its contents and resolves a trusted snapshot. A checkout never supplies a path.
function hasLock(directory) {
  for (;;) {
    const exists = (name) => fs.lstatSync(path.join(directory, name), { throwIfNoEntry: false });
    if (exists("saas-ui-composer.lock.json")) return true;
    const parent = path.dirname(directory);
    if (parent === directory || exists(".git")) return false;
    directory = parent;
  }
}

// Return true when this CLI invocation has already been handled. Never consume
// the brief on stdin, or mix update notices into JSON, CSS or text on stdout.
module.exports = function route(script) {
  try {
    const root = path.dirname(__dirname);
    const installed = path.basename(root) === "saas-ui-composer" &&
      path.basename(path.dirname(root)) === "skills";
    const locked = hasLock(process.cwd());
    if (!locked && (!installed || path.basename(script)==="design.js")) return false;

    const args = ["-B", path.join(__dirname, "versions.py"), "check", "--auto", "--project", process.cwd()];
    const check = spawnSync(process.platform === "win32" ? "python" : "python3", args, {
      env: { ...process.env, PYTHONIOENCODING: "utf-8" },
      encoding: "utf8", timeout: 7000, windowsHide: true, stdio: ["ignore", "pipe", "pipe"],
    });
    if (check.status !== 0) {
      if (!locked) return false;
      let reason;
      try { reason = JSON.parse(check.stderr).error; } catch {}
      throw Error(reason || "无法验证项目版本锁，请检查 Python 3 和版本管理脚本。");
    }
    const { active, notice, locked: resolvedLock } = JSON.parse(check.stdout);
    if (resolvedLock !== locked || typeof active !== "string" || !path.isAbsolute(active))
      throw Error("无法确认项目使用的版本，请重新检查版本锁。");
    const forwarded = process.env.SAAS_UI_COMPOSER_FORWARDED;
    if (notice && !forwarded) console.error(notice);
    if (fs.realpathSync(active) === fs.realpathSync(root)) return false;
    if (!locked || forwarded)
      throw Error("项目版本与解析结果不一致，已停止切换。");
    const target = path.join(active, "scripts", path.basename(script));
    const child = spawnSync(process.execPath, [target, ...process.argv.slice(2)], {
      stdio: "inherit", env: { ...process.env, SAAS_UI_COMPOSER_FORWARDED: "1" },
    });
    if (child.error) throw child.error;
    process.exitCode = child.status ?? 1;
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
  return true;
};

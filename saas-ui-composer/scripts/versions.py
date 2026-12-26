"""Release checks, project pins and reversible upgrades. Python 3.9+, no dependencies."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import sys
import tempfile
import time
import uuid
from contextlib import contextmanager

sys.dont_write_bytecode = True
import release_source as source

HERE = Path(__file__).resolve().parents[1]
LOCK = source.NAME + ".lock.json"
STATE = Path(os.environ.get("CODEX_HOME") or Path.home() / ".codex").expanduser().resolve() / source.NAME
DAY = 24 * 60 * 60
LEGACY = "legacy"
PERSONAL = ("config.local.json", "local")
# These releases predate VERSION. Match their unchanged entrypoint for migration only.
OLD_ENTRIES = {
    "af08b3fb6457fb1abd94c18a6259ae80041fd0d708336753dd7aa428a207762b": "v1.3.0",
    "0f71fb0729a29a96398dafb71fdbb18053307b8ca2ec9ffa8f70c738eca7ab02": "v1.4.0",
}


def version(root):
    skill = root / "SKILL.md"
    if root.is_symlink() or skill.is_symlink() or not skill.is_file():
        raise ValueError("请选择已安装的 saas-ui-composer 目录。")
    header = skill.read_text(encoding="utf-8").split("\n---\n", 1)
    if len(header) != 2 or "\nname: saas-ui-composer\n" not in header[0] + "\n":
        raise ValueError("安装目录中的 SKILL.md 不属于 saas-ui-composer。")
    marker = root / "VERSION"
    if marker.is_symlink():
        raise ValueError("版本文件不能是符号链接。")
    if not marker.exists():
        return OLD_ENTRIES.get(hashlib.sha256(skill.read_bytes()).hexdigest(), LEGACY)
    return source._version(marker.read_text(encoding="utf-8").strip())


def newer(tag, current):
    def parts(v):
        return tuple(map(int, source._version(v)[1:].split(".")))
    return current == LEGACY or parts(tag) > parts(current)


def read_json(file):
    if file.is_symlink() or not file.is_file() or file.stat().st_size > 16384:
        raise ValueError(f"无效的版本记录 {file.name}")
    data = json.loads(file.read_text(encoding="utf-8"))
    if not isinstance(data, dict):
        raise ValueError(f"无法读取版本记录 {file.name}")
    return data


def write_json(file, data):
    file.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=file.parent) as tmp:
        staged = Path(tmp) / "record"
        staged.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        staged.replace(file)


def fingerprint(root, *, portable=False):
    """Hash paths and contents identically across machines, ignoring transient files."""
    result = hashlib.sha256()
    if root.is_symlink() or not root.is_dir():
        raise ValueError("快照目录缺失或不安全。")
    for p in sorted(root.rglob("*"), key=lambda p: p.relative_to(root).as_posix()):
        if portable and p.relative_to(root).parts[0] in PERSONAL:
            continue
        if p.is_symlink() or not (p.is_dir() or p.is_file()):
            raise ValueError(f"请先检查链接或特殊文件 {p.name}")
        if ".git" in p.relative_to(root).parts:
            raise ValueError("请通过 Git 管理源码仓库，不能替换整个仓库。")
        if p.is_dir() or p.name == ".DS_Store" or "__pycache__" in p.relative_to(root).parts:
            continue
        result.update(p.relative_to(root).as_posix().encode() + b"\0")
        result.update(hashlib.sha256(p.read_bytes()).digest())
    return result.hexdigest()


def project_lock(project):
    if not project.is_dir():
        raise ValueError("项目目录不存在。")
    for parent in (project, *project.parents):
        candidate = parent / LOCK
        if candidate.is_symlink() or candidate.exists():
            pin = read_json(candidate)
            if (set(pin) != {"version", "sha256"} or not isinstance(pin["sha256"], str)
                    or not re.fullmatch("[0-9a-f]{64}", pin["sha256"])):
                raise ValueError(f"项目锁格式错误，请检查 {candidate}")
            source._version(pin["version"])
            return candidate, pin
        if (parent / ".git").exists():
            return candidate, None
    return project / LOCK, None


def snapshot_path(pin):
    return STATE / "snapshots" / pin["sha256"] / source.NAME


def verify_snapshot(root, pin, *, portable=False):
    if fingerprint(root, portable=portable) != pin["sha256"] or version(root) != pin["version"]:
        raise ValueError("快照与记录不一致，已停止切换。请从原始版本恢复。")


def freeze(root, pin):
    path = snapshot_path(pin)
    path.parent.parent.mkdir(parents=True, mode=0o700, exist_ok=True)
    if path.parent.is_symlink():
        raise ValueError("快照目录不能为链接。")
    if path.is_dir():
        try:
            verify_snapshot(path, pin)
            return path
        except (OSError, ValueError):
            pass

    def ignore(directory, names):
        return {n for n in names if n in (".DS_Store", "__pycache__")
                or (Path(directory) == root and n in PERSONAL)}

    with tempfile.TemporaryDirectory(dir=path.parent.parent) as tmp:
        folder = Path(tmp) / "snapshot"
        shutil.copytree(root, folder / source.NAME, symlinks=True, ignore=ignore)
        verify_snapshot(folder / source.NAME, pin)
        if path.parent.exists():
            path.parent.rename(path.parent.with_name("damaged-" + uuid.uuid4().hex))
        folder.rename(path.parent)
    return path


def resolve(root, project):
    installed = version(root)
    file, pin = project_lock(project)
    active = root
    if pin:
        saved = snapshot_path(pin)
        if saved.parent.is_symlink():
            raise ValueError("快照目录不能为链接。")
        if saved.is_dir():
            active = saved
        elif installed != pin["version"]:
            raise ValueError(f"本机缺少项目锁定的 {pin['version']}，请先使用 restore-lock 恢复。")
        verify_snapshot(active, pin, portable=active == root)
    return {"installed": installed, "active": str(active), "version": pin["version"] if pin else installed,
            "locked": bool(pin), "lock": str(file) if pin else None}


def offline():
    return os.environ.get("SAAS_UI_COMPOSER_OFFLINE") == "1"


def check(status, auto):
    if offline() or (auto and status["locked"]):
        return dict(status, check="offline" if offline() else "locked")
    cache = STATE / "checks" / (hashlib.sha256(status["active"].encode()).hexdigest() + ".json")
    now = int(time.time())
    if auto:
        try:
            prev = read_json(cache)
            interval = DAY if prev["ok"] else 3600
            if prev["installed"] == status["installed"] and 0 <= now - prev["time"] < interval:
                return dict(status, check="cached")
        except (KeyError, TypeError, ValueError, OSError):
            pass
    try:
        info = source.latest(timeout=5 if auto else 15)
        available = newer(info["version"], status["installed"])
        result = dict(status, check="ok", latest=info["version"], url=info["url"], available=available)
        if available and not status["locked"]:
            result["notice"] = f"SaaS UI Composer 可从 {status['installed']} 更新至 {info['version']}。确认后才会升级。"
    except (OSError, ValueError) as exc:
        if not auto:
            raise
        result = dict(status, check="unavailable", reason=str(exc))
    try:
        write_json(cache, {"time": now, "ok": result["check"] == "ok", "installed": status["installed"]})
    except OSError:
        pass  # A read-only home must not prevent work.
    return result


def backup_dir(root):
    return STATE / "backups" / hashlib.sha256(os.fsencode(root)).hexdigest()


def backup(root):
    label = time.strftime("%Y%m%dT%H%M%SZ", time.gmtime()) + "-" + uuid.uuid4().hex[:10]
    record = {"id": label, "version": version(root), "sha256": fingerprint(root)}
    folder = backup_dir(root) / label
    folder.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=folder.parent) as tmp:
        data = Path(tmp) / "backup"
        shutil.copytree(root, data / source.NAME, symlinks=True)
        verify_snapshot(data / source.NAME, record)
        write_json(data / "backup.json", record)
        data.rename(folder)
    return dict(record, path=str(folder))


def list_backups(root):
    records = []
    for folder in sorted(backup_dir(root).glob("*"), reverse=True):
        if re.fullmatch(r"\d{8}T\d{6}Z-[0-9a-f]{10}", folder.name) and not folder.is_symlink():
            try:
                record = read_json(folder / "backup.json")
                if (record.get("id") != folder.name or not isinstance(record.get("version"), str)
                        or not re.fullmatch("[0-9a-f]{64}", record.get("sha256", ""))):
                    raise ValueError("备份记录不匹配。")
                records.append(dict(record, path=str(folder)))
            except (TypeError, OSError, ValueError, RecursionError):
                records.append({"id": folder.name, "error": "备份记录损坏。"})
    return records


@contextmanager
def exclusive():
    STATE.mkdir(mode=0o700, parents=True, exist_ok=True)
    guard = STATE / "changing"
    try:
        guard.mkdir()
    except FileExistsError as e:
        raise ValueError(f"另一个版本操作尚未结束，请核对 {guard}") from e
    try:
        yield
    finally:
        guard.rmdir()


def replace(root, staged):
    """Keep an independently verified backup, then rename on the same filesystem."""
    desired = {"version": version(staged), "sha256": fingerprint(staged)}
    previous = backup(root)
    verify_snapshot(root, previous)
    # Keep the displaced installation outside TemporaryDirectory. Even if both
    # renames fail, the temporary cleanup must never remove the last local copy.
    old = root.with_name(f".{source.NAME}-previous-{previous['id']}")
    if old.exists() or old.is_symlink():
        raise ValueError("原版本暂存目录已存在。")
    root.rename(old)
    swapped = False
    try:
        staged.rename(root)
        swapped = True
        verify_snapshot(root, desired)
    except BaseException:
        try:
            if swapped:
                root.rename(staged)
            old.rename(root)
        except OSError as exc:
            raise OSError(f"自动恢复失败。原安装保留在 {old}，完整备份位于 {previous['path']}。") from exc
        raise
    result = {"version": desired["version"], "backup": previous, "target": str(root)}
    try:
        shutil.rmtree(old)
    except OSError:
        result["notice"] = f"已完成切换，旧目录暂存副本仍在 {old}。"
    return result


def require_network():
    if offline():
        raise ValueError("当前为离线模式，未查询或下载新版本。")


def change(root, project, operation, confirm):
    current = version(root)
    if project_lock(project)[1]:
        raise ValueError("当前项目已锁定。要保留项目版本，请在未锁定的目录管理个人安装。")
    if (root.parent / ".git").exists() and (root.parent / "scripts/build-sample.cjs").exists():
        raise ValueError("这是源码仓库，请更新已安装的副本。")
    if root == STATE or STATE in root.parents or root in STATE.parents:
        raise ValueError("不能替换版本管理的存储目录。")
    if operation == "rollback":
        records = list_backups(root)
        if not confirm:
            return {"installed": current, "backups": records, "requires_confirmation": True}
        saved = next((r for r in records if r["id"] == confirm), None)
        if not saved or "error" in saved:
            raise ValueError("找不到该安装的备份编号。")
        source_dir = Path(saved["path"]) / source.NAME
        verify_snapshot(source_dir, saved)
    else:
        require_network()
        info = source.latest(timeout=15)  # Never trust a previous check to authorize a swap.
        if not newer(info["version"], current):
            return {"installed": current, "latest": info["version"], "changed": False}
        if not confirm:
            return {"installed": current, **info, "requires_confirmation": True}
        if info["version"] != confirm:
            raise ValueError(f"确认的版本与最新正式版 {info['version']} 不符，未修改安装。")
    before = fingerprint(root)
    with tempfile.TemporaryDirectory(prefix=".composer-", dir=root.parent) as tmp:
        if operation == "rollback":
            staged = Path(tmp) / source.NAME
            shutil.copytree(source_dir, staged, symlinks=True)
            verify_snapshot(staged, saved)
        else:
            staged = source.fetch_into(info, Path(tmp) / "new")
            # Only carry forward explicit user settings, never overlay obsolete code.
            for name in PERSONAL:
                src = root / name
                if src.exists():
                    if (staged / name).exists():
                        raise ValueError(f"新版本与个人配置冲突 {name}")
                    if src.is_dir():
                        shutil.copytree(src, staged / name, symlinks=True)
                    else:
                        shutil.copy2(src, staged / name, follow_symlinks=False)
            source.validate_tree(staged, confirm)
        if project_lock(project)[1] or before != fingerprint(root):
            raise ValueError("项目锁或本地安装已变化，未执行切换。")
        return replace(root, staged)


def run(args):
    root = Path(args.target).expanduser().absolute()
    if root.name != source.NAME or root.is_symlink():
        raise ValueError("目标须为名为 saas-ui-composer 的真实安装目录。")
    root = root.resolve()
    project = Path(args.project).expanduser().resolve()
    op = args.command
    if op == "status":
        return resolve(root, project)
    if op == "check":
        return check(resolve(root, project), args.auto)
    if op == "backups":
        return {"target": str(root), "backups": list_backups(root)}
    with exclusive():
        if op == "backup":
            if root == STATE or root in STATE.parents:
                raise ValueError("安装目录与备份目录重叠。")
            return backup(root)
        if op in ("update", "rollback"):
            return change(root, project, op, args.confirm)
        file, pin = project_lock(project)
        if op == "lock":
            if not pin:
                current = version(root)
                if not (root / "VERSION").exists():
                    raise ValueError("请先将旧版升级到支持版本锁的版本。")
                source.validate_tree(root, current)
                pin = {"version": current, "sha256": fingerprint(root, portable=True)}
                freeze(root, pin)
                if file.exists():
                    raise ValueError("已有项目锁，请重新检查。")
                write_json(file, pin)
            return resolve(root, project)
        if not pin:
            raise ValueError("当前项目未锁定版本。")
        if op == "unlock":
            if args.confirm != pin["version"]:
                return {"requires_confirmation": True, "lock": str(file), "version": pin["version"]}
            file.unlink()
            return resolve(root, project)
        if args.confirm != pin["version"]:
            return {"requires_confirmation": True, "version": pin["version"], "lock": str(file)}
        if version(root) == pin["version"] and fingerprint(root, portable=True) == pin["sha256"]:
            freeze(root, pin)
        else:
            require_network()
            with tempfile.TemporaryDirectory() as tmp:
                staged = source.fetch_into(source.named(pin["version"], timeout=15), Path(tmp))
                verify_snapshot(staged, pin)
                freeze(staged, pin)
        return resolve(root, project)


def main():
    parser = argparse.ArgumentParser(allow_abbrev=False, description="管理 SaaS UI Composer 正式版本、项目锁和备份。")
    parser.add_argument("command", choices=("status", "check", "backup", "backups", "update", "rollback",
                                            "lock", "unlock", "restore-lock"))
    parser.add_argument("--project", default=os.getcwd(), help="项目目录，默认从当前目录向上查找到仓库根目录")
    parser.add_argument("--target", default=str(HERE), help="已安装的 saas-ui-composer 目录")
    parser.add_argument("--confirm", help="明确确认的版本 vX.Y.Z，回滚时传备份编号")
    parser.add_argument("--auto", action="store_true", help="按日检查，网络失败时继续当前任务")
    args = parser.parse_args()
    try:
        print(json.dumps(run(args), ensure_ascii=False))
    except (ValueError, OSError, RecursionError, shutil.Error) as e:
        print(json.dumps({"error": str(e)}, ensure_ascii=False), file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())

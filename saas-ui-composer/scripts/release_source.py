"""Fetch only stable saas-ui-composer releases. Never import downloaded code."""

import hashlib
import io
import json
import re
import shutil
import stat
import time
import zipfile
import zlib
from http.client import HTTPException
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import urljoin, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

NAME = "saas-ui-composer"
REPO = "jiayuxiaochaoren/" + NAME
API = "https://api.github.com/repos/" + REPO + "/releases/"
RELEASES = "https://github.com/" + REPO + "/releases/"
MAX_ZIP = 32 * 1024 * 1024
MAX_TOTAL = 128 * 1024 * 1024
REQUIRED = (
    "VERSION", "SKILL.md", "agents/openai.yaml", "assets/orbit.html",
    "references/page-layout.md", "scripts/versions.py", "scripts/release_source.py",
    "scripts/version-entry.cjs", "scripts/compose.js", "scripts/library.js", "components/index.mjs",
    "components/manifest.json", "components/original/runtime.mjs",
)


class _MissingAsset(OSError):
    pass


class _ManualRedirect(HTTPRedirectHandler):
    # urllib normally reuses the whole timeout on every redirect.
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def _redirect(url, location):
    target = urljoin(url, location)
    parts = urlsplit(target)
    if parts.scheme == "https" and parts.netloc in {
        "release-assets.githubusercontent.com", "objects.githubusercontent.com"
    }:
        return target
    if url == RELEASES + "latest/download/" + NAME + ".json":
        tag = _version(parts.path.split("/")[-2] if "/" in parts.path else "")
        if target == RELEASES + f"download/{tag}/{NAME}.json":
            return target
    raise ValueError("GitHub 下载地址重定向异常。")


def _remaining(deadline):
    seconds = deadline - time.monotonic()
    if seconds <= 0:
        raise TimeoutError("GitHub 请求超时。")
    return seconds


def _read(url, limit, deadline):
    opener = build_opener(_ManualRedirect())
    for _ in range(4):
        try:
            request = Request(url, headers={"User-Agent": NAME})
            with opener.open(request, timeout=_remaining(deadline)) as response:
                data = response.read(limit + 1)
                _remaining(deadline)
                if len(data) > limit:
                    raise ValueError("GitHub 返回的数据超过预期大小。")
                return data
        except HTTPError as exc:
            with exc:
                if exc.code in (301, 302, 303, 307, 308) and exc.headers.get("Location"):
                    url = _redirect(url, exc.headers["Location"])
                    continue
                if exc.code == 404:
                    raise _MissingAsset("未找到正式版附件。") from exc
                raise OSError(f"GitHub 请求失败（HTTP {exc.code}）。") from exc
        except (OSError, HTTPException) as exc:
            raise OSError("暂时无法连接 GitHub。") from exc
    raise OSError("GitHub 下载重定向次数过多。")


def _version(value):
    if not isinstance(value, str) or not re.fullmatch(r"v(?:0|[1-9][0-9]{0,8})(?:\.(?:0|[1-9][0-9]{0,8})){2}", value):
        raise ValueError("需要 vX.Y.Z 格式的正式版本号。")
    return value


def _check(release):
    if not isinstance(release, dict) or set(release) != {"version", "url", "size", "sha256"}:
        raise ValueError("正式版信息字段无效。")
    tag = _version(release.get("version"))
    size = release.get("size")
    if release.get("url") != RELEASES + "tag/" + tag or type(size) is not int or not 0 < size <= MAX_ZIP:
        raise ValueError("正式版地址或安装包大小异常。")
    digest = release.get("sha256")
    if not isinstance(digest, str) or not re.fullmatch("[0-9a-f]{64}", digest):
        raise ValueError("缺少可信的安装包 SHA-256 校验值。")
    return release


def _unique_fields(pairs):
    result = dict(pairs)
    if len(result) != len(pairs):
        raise ValueError("正式版信息字段重复。")
    return result


def _metadata(version, timeout):
    deadline = time.monotonic() + timeout
    path = f"download/{version}/" if version else "latest/download/"
    try:
        try:
            raw = _read(RELEASES + path + NAME + ".json", 4096, deadline)
            return _check(json.loads(raw, object_pairs_hook=_unique_fields))
        except _MissingAsset:
            # Versions before v1.5.0 have no JSON attachment. Only a 404
            # allows this fallback, and both calls share one time budget.
            endpoint = "tags/" + version if version else "latest"
            data = json.loads(_read(API + endpoint, 1024 * 1024, deadline))
        tag = _version(data["tag_name"])
        if data["draft"] is not False or data["prerelease"] is not False:
            raise ValueError("该版本不是正式发布版。")
        asset, = [a for a in data["assets"] if a["name"] == NAME + ".zip"]
        if asset["state"] != "uploaded" or not asset["digest"].startswith("sha256:"):
            raise ValueError("安装包未就绪或没有 SHA-256。")
        return _check({"version": tag, "url": data["html_url"], "size": asset["size"],
                       "sha256": asset["digest"][7:]})
    except (AttributeError, KeyError, TypeError, ValueError, RecursionError) as exc:
        raise ValueError("GitHub 正式版信息或安装包校验值无效。") from exc


def latest(timeout=3):
    return _metadata(None, timeout)


def named(version, timeout=5):
    info = _metadata(_version(version), timeout)
    if info["version"] != version:
        raise ValueError("GitHub 返回的版本与指定版本不符。")
    return info


def validate_tree(folder, version):
    root = Path(folder)
    if root.is_symlink() or not root.is_dir():
        raise ValueError("安装目录无效。")
    for item in root.rglob("*"):
        if item.is_symlink() or not (item.is_dir() or item.is_file()):
            raise ValueError("安装目录包含链接或特殊文件。")
    for name in REQUIRED:
        file = root / name
        if not file.is_file() or not file.stat().st_size:
            raise ValueError(f"缺少有效文件 {name}")
    if (root / "VERSION").read_text(encoding="utf-8") != _version(version) + "\n":
        raise ValueError("安装包版本不匹配。")
    skill = (root / "SKILL.md").read_text(encoding="utf-8")
    if not skill.startswith("---\n") or "\n---\n" not in skill:
        raise ValueError("SKILL.md 头部无效。")
    names = re.findall(r"^name:[ \t]*(.*)$", skill.split("\n---\n", 1)[0], re.M)
    if names != [NAME]:
        raise ValueError("SKILL.md 名称不匹配。")
    try:
        catalog = json.loads((root / "components/manifest.json").read_text(encoding="utf-8"))
        if not isinstance(catalog, list) or not catalog or not all(
            isinstance(row, dict) and isinstance(row.get("id"), str) and row["id"] for row in catalog
        ):
            raise ValueError
    except (ValueError, RecursionError) as exc:
        raise ValueError("组件清单无效。") from exc


def _unpack(data, destination):
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        members = archive.infolist()
        if len(members) > 2048 or sum(m.file_size for m in members) > MAX_TOTAL:
            raise ValueError("安装包文件过多或解压后过大。")
        seen = set()
        for item in members:
            name = item.orig_filename.removesuffix("/")
            parts = name.split("/")
            if parts[0] != NAME or len(parts) > 16 or name.lower() in seen:
                raise ValueError("安装包目录或文件名冲突。")
            for part in parts:
                if (not re.fullmatch(r"[a-zA-Z0-9_][a-zA-Z0-9_.-]{0,127}", part)
                        or part.endswith(".") or re.match(r"^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\.|$)", part, re.I)):
                    raise ValueError("安装包文件路径无效。")
            seen.add(name.lower())
            mode = stat.S_IFMT(item.external_attr >> 16)
            expected = stat.S_IFDIR if item.is_dir() else stat.S_IFREG
            if mode not in (0, expected) or item.flag_bits & 1 or item.compress_type not in (
                zipfile.ZIP_STORED, zipfile.ZIP_DEFLATED
            ):
                raise ValueError("安装包包含链接、特殊文件或不支持的压缩方式。")
            target = destination.joinpath(*parts)
            if item.is_dir():
                target.mkdir(parents=True, exist_ok=True)
                continue
            target.parent.mkdir(parents=True, exist_ok=True)
            with archive.open(item) as src, target.open("xb") as out:
                shutil.copyfileobj(src, out)
                if out.tell() != item.file_size:
                    raise ValueError("安装包中的文件不完整。")


def fetch_into(release, destination):
    """Pass fresh metadata from latest() or named() and a private staging directory."""
    tag = _check(release)["version"]
    dest = Path(destination)
    dest.mkdir(parents=True, exist_ok=True)
    if dest.is_symlink() or any(dest.iterdir()):
        raise ValueError("请使用空的临时目录。")
    url = RELEASES + "download/" + tag + "/" + NAME + ".zip"
    data = _read(url, release["size"], time.monotonic() + 60)
    if len(data) != release["size"] or hashlib.sha256(data).hexdigest() != release["sha256"]:
        raise ValueError("安装包大小或 SHA-256 校验失败。")
    try:
        _unpack(data, dest)
    except (zipfile.BadZipFile, EOFError, RuntimeError, zlib.error) as exc:
        raise ValueError("无法读取安装包。") from exc
    validate_tree(dest / NAME, tag)
    return dest / NAME

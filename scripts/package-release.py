"""Build the installer and its version manifest from tracked working-tree files."""

import hashlib
import io
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
NAME = "saas-ui-composer"


def tracked_files():
    records = subprocess.check_output(
        ["git", "ls-files", "--stage", "-z", "--", NAME + "/"], cwd=ROOT
    )
    files = {}
    for record in records.rstrip(b"\0").split(b"\0"):
        if not record:
            continue
        info, raw = record.split(b"\t", 1)
        mode, _, stage = info.split()
        name = raw.decode("utf-8")
        file = ROOT / name
        parts = Path(name).parts
        if (parts[0] != NAME or stage != b"0" or mode not in (b"100644", b"100755")
                or any(p.startswith(".") or p in ("__pycache__", "__MACOSX", "node_modules")
                       for p in parts)
                or file.suffix.lower() in {".pyc", ".pyo", ".log", ".zip", ".key", ".pem"}
                or file.resolve() != file or not file.is_file()):
            raise ValueError(f"请检查待打包文件 {name}")
        files[name] = int(mode, 8)
    for required in ("VERSION", "scripts/release_source.py"):
        if NAME + "/" + required not in files:
            raise ValueError(f"请先将 {required} 纳入版本控制")
    return files


def build():
    files = tracked_files()
    sys.dont_write_bytecode = True
    sys.path.insert(0, str(ROOT / NAME / "scripts"))
    import release_source as source

    version = source._version((ROOT / NAME / "VERSION").read_text(encoding="utf-8").strip())
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w") as archive:
        for name, mode in sorted(files.items()):
            # Fixed timestamp and Git permissions avoid machine-specific ZIP metadata.
            entry = zipfile.ZipInfo(name, (1980, 1, 1, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = mode << 16
            archive.writestr(entry, (ROOT / name).read_bytes(), zipfile.ZIP_DEFLATED, 6)

    data = buffer.getvalue()
    manifest = source._check({
        "version": version,
        "url": source.RELEASES + "tag/" + version,
        "size": len(data),
        "sha256": hashlib.sha256(data).hexdigest(),
    })
    output = ROOT / "dist" / version
    if output.resolve() != output:
        raise ValueError("发布目录不能包含符号链接")
    output.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output) as tmp:
        stage = Path(tmp)
        source._unpack(data, stage)
        source.validate_tree(stage / NAME, version)
        installer = stage / (NAME + ".zip")
        metadata = stage / (NAME + ".json")
        installer.write_bytes(data)
        metadata.write_bytes((json.dumps(manifest, indent=2) + "\n").encode("utf-8"))
        installer.replace(output / installer.name)
        metadata.replace(output / metadata.name)
    print(f"{output.relative_to(ROOT)} · {len(files)} files · SHA-256 {manifest['sha256']}")


if __name__ == "__main__":
    build()

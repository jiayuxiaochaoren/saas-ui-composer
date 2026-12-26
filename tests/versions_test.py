"""Exercise the shipped commands in isolated homes. The only mocked boundary is GitHub."""
import argparse
import hashlib
import io
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
import zipfile

PACKAGE = Path(__file__).resolve().parents[1] / "saas-ui-composer"
sys.path.insert(0, str(PACKAGE / "scripts"))
import versions as manager
from versions import source


def fixture(root, version):
    for name in source.REQUIRED:
        file = root / name
        file.parent.mkdir(exist_ok=True, parents=True)
        file.write_text("fixture\n", encoding="utf-8")
    (root / "SKILL.md").write_text("---\nname: saas-ui-composer\n---\nTest\n")
    (root / "VERSION").write_text(version + "\n")
    (root / "components/manifest.json").write_text('[{"id":"example"}]')
    (root / "assets/orbit.html").write_text("<p>" + version + "</p>")


def release(root):
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as archive:
        for file in root.rglob("*"):
            if file.is_file():
                archive.write(file, file.relative_to(root.parent))
    data = buf.getvalue()
    ver = manager.version(root)
    info = dict(version=ver, sha256=hashlib.sha256(data).hexdigest(),
                url=source.RELEASES + "tag/" + ver, size=len(data))

    def read(url, *args):
        if url.endswith(".json"):
            return json.dumps(info).encode()
        if url == source.RELEASES + "download/" + ver + "/" + source.NAME + ".zip":
            return data
        raise AssertionError(url)

    return read


class Versions(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.base = Path(tmp.name).resolve()
        self.home = self.base / "home"
        self.app = self.home / "skills" / source.NAME
        self.repo = self.base / "project"
        (self.repo / ".git").mkdir(parents=True)
        (self.repo / "nested").mkdir()
        self.new = self.base / "releases" / source.NAME
        fixture(self.app, "v1.5.0")
        fixture(self.new, "v1.10.0")
        env = patch.dict(os.environ, CODEX_HOME=str(self.home), SAAS_UI_COMPOSER_OFFLINE="0")
        state = patch.object(manager, "STATE", self.home / source.NAME)
        network = patch.object(source, "_read", side_effect=release(self.new))
        for mock in (env, state, network):
            self.network = mock.start()
            self.addCleanup(mock.stop)

    def invoke(self, command, confirm=None, project=None, auto=False):
        return manager.run(argparse.Namespace(command=command, target=self.app, auto=auto,
                                               project=project or self.repo, confirm=confirm))

    def test_automatic_check_throttled_and_manual_refresh(self):
        first = self.invoke("check", auto=True)
        self.assertEqual(first["latest"], "v1.10.0")
        self.assertIn("v1.10.0", first["notice"])
        self.assertEqual(self.invoke("check", auto=True)["check"], "cached")
        self.network.assert_called_once()
        self.invoke("check")
        self.assertEqual(self.network.call_count, 2)
        with patch.object(manager.time, "time", return_value=manager.time.time() + 86401):
            self.assertTrue(self.invoke("check", auto=True)["available"])
        self.assertEqual(self.network.call_count, 3)
        self.assertFalse(manager.newer("v1.9.99", "v1.10.0"))

    def test_offline_no_project_content_and_failure_backoff(self):
        self.network.side_effect = OSError("offline")
        self.assertEqual(self.invoke("check", auto=True)["check"], "unavailable")
        self.assertEqual(self.invoke("check", auto=True)["check"], "cached")
        self.assertEqual(self.network.call_args.args[0], source.RELEASES + "latest/download/saas-ui-composer.json")
        with patch.dict(os.environ, SAAS_UI_COMPOSER_OFFLINE="1"):
            self.assertEqual(self.invoke("check")["check"], "offline")
            with self.assertRaises(ValueError):
                self.invoke("update", "v1.10.0")
        self.network.assert_called_once()

    def test_exact_consent_and_no_downgrade(self):
        before = manager.fingerprint(self.app)
        self.assertTrue(self.invoke("update")["requires_confirmation"])
        with self.assertRaises(ValueError):
            self.invoke("update", "v1.6.0")
        self.assertFalse(self.invoke("backups")["backups"])
        self.assertEqual(manager.fingerprint(self.app), before)
        self.assertTrue(all(call.args[0].endswith(".json") for call in self.network.call_args_list))
        (self.app / "VERSION").write_text("v2.0.0\n")
        self.assertFalse(self.invoke("update", "v1.10.0")["changed"])

    def test_legacy_roundtrip_config_and_backups(self):
        (self.app / "VERSION").unlink()
        (self.app / "scripts/versions.py").unlink()
        (self.app / "config.local.json").write_text('{"mode":1}')
        (self.app / "local").mkdir()
        (self.app / "local/notes").write_text("personal")
        before = manager.fingerprint(self.app)
        upgrade = self.invoke("update", "v1.10.0")
        self.assertEqual(upgrade["backup"]["version"], "legacy")
        self.assertEqual((self.app / "local/notes").read_text(), "personal")
        self.assertEqual((self.app / "config.local.json").read_text(), '{"mode":1}')
        self.assertTrue(self.invoke("rollback")["requires_confirmation"])
        self.network.reset_mock()
        rollback = self.invoke("rollback", upgrade["backup"]["id"])
        self.assertEqual(manager.fingerprint(self.app), before)
        self.invoke("rollback", rollback["backup"]["id"])
        self.assertEqual(manager.version(self.app), "v1.10.0")
        self.assertEqual(len(self.invoke("backups")["backups"]), 3)
        self.network.assert_not_called()

    def test_bad_archive_and_failed_swap_leave_original(self):
        before = manager.fingerprint(self.app)
        original = self.network.side_effect
        self.network.side_effect = lambda u, *a: b"broken" if u.endswith(".zip") else original(u)
        with self.assertRaises(ValueError):
            self.invoke("update", "v1.10.0")
        self.assertEqual(manager.fingerprint(self.app), before)
        self.network.side_effect = original
        rename = Path.rename

        def fail_once(old, new):
            if new == self.app and old.parent.name == "new":
                raise OSError("injected failure")
            return rename(old, new)

        with patch.object(Path, "rename", fail_once), self.assertRaises(OSError):
            self.invoke("update", "v1.10.0")
        self.assertEqual(manager.fingerprint(self.app), before)
        self.assertEqual(self.invoke("backups")["backups"][0]["sha256"], before)

    def test_double_rename_failure_keeps_old_tree_and_verified_backup(self):
        before = manager.fingerprint(self.app)
        rename = Path.rename

        def deny_install(old, new):
            if new == self.app:
                raise OSError("destination locked")
            return rename(old, new)

        with patch.object(Path, "rename", deny_install), self.assertRaisesRegex(OSError, "原安装保留"):
            self.invoke("update", "v1.10.0")
        old, = self.app.parent.glob(".saas-ui-composer-previous-*")
        self.assertEqual(manager.fingerprint(old), before)
        saved, = self.invoke("backups")["backups"]
        self.assertEqual(manager.fingerprint(Path(saved["path"]) / source.NAME), before)

    def test_corrupt_backup_not_restored_other_records_available(self):
        good, bad = self.invoke("backup"), self.invoke("backup")
        item = Path(bad["path"])
        (item / source.NAME / "VERSION").write_text("v1.3.0\n")
        with self.assertRaises(ValueError):
            self.invoke("rollback", bad["id"])
        (item / "backup.json").write_text("invalid")
        self.assertEqual(self.invoke("rollback", good["id"])["version"], "v1.5.0")

    def test_lock_is_project_wide_portable_and_repairable(self):
        (self.app / "config.local.json").write_text('{"machine":true}')
        pinned = self.invoke("lock", project=self.repo / "nested")
        snap = Path(pinned["active"])
        self.assertFalse((snap / "config.local.json").exists())
        pin = json.loads((self.repo / manager.LOCK).read_text())
        self.assertEqual(set(pin), {"sha256", "version"})
        self.assertEqual(self.invoke("check", auto=True)["check"], "locked")
        with self.assertRaises(ValueError):
            self.invoke("update", "v1.10.0")
        self.network.assert_not_called()
        (snap / "VERSION").write_text("v8.0.0\n")
        with self.assertRaises(ValueError):
            self.invoke("status")
        self.invoke("restore-lock", "v1.5.0")
        self.assertEqual(manager.version(snap), "v1.5.0")
        self.invoke("update", "v1.10.0", project=self.base)
        self.assertEqual(self.invoke("status")["version"], "v1.5.0")
        self.assertEqual(self.invoke("status", project=self.base)["version"], "v1.10.0")
        self.assertTrue(self.invoke("unlock", "v2.0.0")["requires_confirmation"])
        self.assertFalse(self.invoke("unlock", "v1.5.0")["locked"])

    def test_another_machine_fetches_only_confirmed_pin_and_does_not_switch_install(self):
        (self.app / "local").mkdir()
        (self.app / "local/options").write_text("private")
        self.invoke("lock")
        with patch.object(manager, "STATE", self.base / "other-home"):
            (self.app / "VERSION").write_text("v2.0.0\n")
            with self.assertRaises(ValueError):
                self.invoke("status")
            self.assertTrue(self.invoke("restore-lock")["requires_confirmation"])
            self.network.assert_not_called()
            fixture(self.new, "v1.5.0")
            self.network.side_effect = release(self.new)
            result = self.invoke("restore-lock", "v1.5.0")
            self.assertEqual(result["installed"], "v2.0.0")
            self.assertEqual(result["version"], "v1.5.0")
            self.assertTrue(all("/download/v1.5.0/" in c.args[0] for c in self.network.call_args_list))

    def test_lock_must_not_select_an_external_path(self):
        (self.repo / manager.LOCK).write_text('{"version":"v1.5.0","sha256":"../../outside"}')
        with self.assertRaises(ValueError):
            self.invoke("status")
        self.network.assert_not_called()

    def test_real_node_entrypoint_uses_pinned_catalog_after_global_change(self):
        shutil.copytree(PACKAGE, self.app, dirs_exist_ok=True)
        self.invoke("lock")
        catalog = self.app / "components/manifest.json"
        data = json.loads(catalog.read_text(encoding="utf-8"))
        data[0]["name"] = "LOCAL_EDIT"
        catalog.write_text(json.dumps(data))
        for folder, edited in [(self.repo / "nested", False), (self.base, True)]:
            listing = subprocess.check_output(["node", self.app / "scripts/library.js", "list"],
                env=dict(os.environ, SAAS_UI_COMPOSER_OFFLINE="1"), cwd=folder, encoding="utf-8")
            self.assertEqual("LOCAL_EDIT" in listing, edited)


if __name__ == "__main__":
    unittest.main()

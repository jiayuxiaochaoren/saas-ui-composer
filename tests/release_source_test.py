"""Offline tests for GitHub metadata, content verification and archive boundaries."""

import hashlib
import io
import json
import stat
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path
from unittest.mock import patch
from urllib.error import HTTPError

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "saas-ui-composer/scripts"))
import release_source as source

TAG = "v1.5.0"
URL = "https://github.com/jiayuxiaochaoren/saas-ui-composer/releases/"


def package(changes=None, extra=None):
    files = {name: "placeholder" for name in source.REQUIRED}
    files.update({
        "SKILL.md": "---\nname: saas-ui-composer\ndescription: Example\n---\nExample\n",
        "VERSION": TAG + "\r\n",
        "components/manifest.json": '[{"id":"ui-table"}]',
        "scripts/versions.py": "raise AssertionError('do not execute')",
    })
    files.update(changes or {})
    data = io.BytesIO()
    with zipfile.ZipFile(data, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        archive.writestr("saas-ui-composer/", "")
        for name, body in files.items():
            if body is not None:
                archive.writestr("saas-ui-composer/" + name, body)
        if extra:
            archive.writestr(extra, "extra")
    return data.getvalue()


def manifest(data):
    return {"version": TAG, "url": URL + "tag/" + TAG, "size": len(data),
            "sha256": hashlib.sha256(data).hexdigest()}


def metadata(data):
    return {"tag_name": TAG, "html_url": URL + "tag/" + TAG, "draft": False,
            "prerelease": False, "assets": [{"name": "saas-ui-composer.zip", "state": "uploaded",
            "digest": "sha256:" + hashlib.sha256(data).hexdigest(), "size": len(data)}]}


class ReleaseSourceTest(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.path = Path(folder.name)
        mock = patch.object(source, "_read")
        self.read = mock.start()
        self.addCleanup(mock.stop)

    def _release(self, data):
        self.read.return_value = json.dumps(manifest(data)).encode()
        release = source.latest()
        self.read.return_value = data
        return release

    def test_stable_asset_uses_exact_tag_and_verifies_files(self):
        data = package()
        release = self._release(data)
        self.assertEqual(release, {"version": TAG, "url": URL + "tag/" + TAG,
                                  "sha256": hashlib.sha256(data).hexdigest(), "size": len(data)})
        self.assertEqual(self.read.call_args.args[0], URL + "latest/download/saas-ui-composer.json")
        skill = source.fetch_into(release, self.path)
        self.assertEqual(skill, self.path / source.NAME)
        self.assertEqual(self.read.call_args.args[0], URL + "download/" + TAG + "/saas-ui-composer.zip")
        self.assertIsNone(source.validate_tree(skill, TAG))
        with self.assertRaises(ValueError):
            source.fetch_into(release, self.path)

    def test_project_version_must_match(self):
        self.read.return_value = json.dumps(manifest(b"x")).encode()
        self.assertEqual(source.named(TAG)["version"], TAG)
        self.assertEqual(self.read.call_args.args[0], URL + "download/" + TAG + "/saas-ui-composer.json")
        with self.assertRaises(ValueError):
            source.named("v1.5.1")
        self.read.reset_mock()
        for tag in ["../latest", "v1.5.0-rc.1", "1.5.0", "v01.5.0", "v1.5.0/other"]:
            with self.subTest(tag=tag), self.assertRaises(ValueError):
                source.named(tag)
        self.read.assert_not_called()

    def test_untrusted_manifest_never_falls_back(self):
        for changes in [{"version": "v1.0.0-rc.1"}, {"url": "http://github.com/"},
                        {"url": URL + "tag/v9.9.9"}, {"size": False}, {"size": 0},
                        {"size": source.MAX_ZIP + 1}, {"sha256": "abc"}, {"script": "other"}]:
            self.read.reset_mock()
            self.read.return_value = json.dumps(dict(manifest(b"x"), **changes)).encode()
            with self.subTest(changes=changes), self.assertRaises(ValueError):
                source.latest()
            self.read.assert_called_once()
        self.read.return_value = b'{"size":2,' + json.dumps(manifest(b"x")).encode()[1:]
        with self.assertRaises(ValueError):
            source.latest()

    def test_unavailable_or_untrusted_api_metadata(self):
        asset = metadata(b"x")["assets"][0]
        for changes in [{"draft": True}, {"prerelease": True}, {"html_url": "https://invalid/"},
                        {"assets": []}, {"assets": [asset, asset]}, {"assets": [dict(asset, digest=None)]},
                        {"assets": [dict(asset, size=source.MAX_ZIP + 1)]}, {"assets": [dict(asset, state="new")]}]:
            self.read.side_effect = [source._MissingAsset(), json.dumps(dict(metadata(b"x"), **changes)).encode()]
            with self.subTest(changes=changes), self.assertRaises(ValueError):
                source.latest()
        self.read.reset_mock()
        self.read.side_effect = TimeoutError()
        with self.assertRaises(OSError):
            source.latest()
        self.read.assert_called_once()

    def test_rejects_insecure_redirects(self):
        for target in ["http://github.com/test", "https://github.com.example.org/test", "file:///tmp/test",
                       "https://github.com/another/repo", "http://objects.githubusercontent.com/test"]:
            with self.subTest(target=target), self.assertRaises(ValueError):
                source._redirect(URL + "latest/download/saas-ui-composer.json", target)

    def test_corrupt_or_substituted_download_never_extracted(self):
        data = package()
        for wrong in [data[:-1], b"x" + data[1:]]:
            release = self._release(data)
            self.read.return_value = wrong
            with self.assertRaises(ValueError):
                source.fetch_into(release, self.path)
            self.assertFalse(any(self.path.iterdir()))

    def test_incomplete_or_wrong_skill_fails(self):
        for i, changes in enumerate([{"SKILL.md": "---\nname: other\n---\n"}, {"VERSION": "v2.0.0\n"},
                                     {"components/manifest.json": "[]"}, {"assets/orbit.html": ""},
                                     {"scripts/versions.py": None}, {"scripts/release_source.py": None}]):
            with self.subTest(changes=changes), self.assertRaises(ValueError):
                source.fetch_into(self._release(package(changes)), self.path / str(i))

    def test_bad_paths_links_and_archive_limits(self):
        link = zipfile.ZipInfo("saas-ui-composer/symlink")
        link.external_attr = (stat.S_IFLNK | 0o777) << 16
        for i, entry in enumerate([link, "/absolute", "other/file", "saas-ui-composer/../escaped",
                                   "saas-ui-composer/..\\escaped", "saas-ui-composer/skill.md",
                                   "saas-ui-composer/C:/file", "saas-ui-composer/AUX.txt"]):
            with self.subTest(entry=entry), self.assertRaises(ValueError):
                source.fetch_into(self._release(package(extra=entry)), self.path / str(i))
        self.assertFalse(list(self.path.rglob("escaped")))
        with patch.object(source, "MAX_TOTAL", 20), self.assertRaises(ValueError):
            source.fetch_into(self._release(package()), self.path / "large")
        with self.assertRaises(ValueError):
            source.fetch_into(self._release(b"not a zip"), self.path / "broken")


class TransportTest(unittest.TestCase):
    def _simulate(self, steps, request):
        records, now = [], [100.0]

        def respond(req, timeout):
            records.append((req.full_url, timeout))
            now[0] += 1.0
            item = steps.pop(0)
            if isinstance(item, str):
                raise HTTPError(req.full_url, 302, "", {"Location": item}, io.BytesIO())
            if isinstance(item, int):
                raise HTTPError(req.full_url, item, "", {}, io.BytesIO())
            return io.BytesIO(json.dumps(item).encode())

        with patch.object(source, "build_opener") as opener, patch.object(source, "time") as clock:
            clock.monotonic.side_effect = lambda: now[0]
            opener.return_value.open.side_effect = respond
            result = request()
        self.assertEqual(result, manifest(b"x"))
        return records

    def test_404_falls_back_once_in_same_budget(self):
        latest = self._simulate([404, metadata(b"x")], source.latest)
        self.assertEqual(latest[-1], (source.API + "latest", 2))
        named = self._simulate([404, metadata(b"x")], lambda: source.named(TAG))
        self.assertEqual(named[-1], (source.API + "tags/" + TAG, 4))
        with self.assertRaises(OSError):
            self._simulate([403], source.latest)

    def test_multi_hop_deadline_is_not_reset(self):
        hops = [URL + "download/" + TAG + "/saas-ui-composer.json",
                "https://release-assets.githubusercontent.com/item", manifest(b"x")]
        trace = self._simulate(hops.copy(), lambda: source.latest(timeout=5))
        self.assertEqual([budget for _, budget in trace], [5, 4, 3])
        with self.assertRaises(OSError):
            self._simulate(hops, lambda: source.latest(timeout=3))


if __name__ == "__main__":
    unittest.main()

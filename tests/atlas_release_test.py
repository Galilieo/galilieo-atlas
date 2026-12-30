"""Test the restricted deployment receiver without SSH or a production web root."""
import hashlib
import io
import runpy
import tarfile
import tempfile
import unittest
from pathlib import Path

release = runpy.run_path(str(Path(__file__).resolve().parents[1] / "scripts/atlas-release.py"))


def archive(text, extra=(), omit=()):
    data = io.BytesIO()
    with tarfile.open(fileobj=data, mode="w:gz") as out:
        for name in release["REQUIRED"] + extra:
            if name in omit:
                continue
            item = tarfile.TarInfo(name)
            item.size = len(text)
            out.addfile(item, io.BytesIO(text))
    return data.getvalue()


class ReleaseTest(unittest.TestCase):
    def test_switch_and_rollback(self):
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp)
            def send(data):
                release["receive"](base, io.BytesIO(data), hashlib.sha256(data).hexdigest())

            send(archive(b"first"))
            send(archive(b"second"))
            for bad in (archive(b"x", omit=("404.html",)), archive(b"x", ("../other",)),
                        archive(b"x", (".env",)), archive(b"x", ("studio/index.html",))):
                with self.assertRaises(ValueError):
                    send(bad)
            with self.assertRaises(ValueError):
                release["receive"](base, io.BytesIO(b"truncated"), "wrong")
            self.assertEqual((base / "current/index.html").read_bytes(), b"second")
            release["switch"](base, (base / "previous").resolve())
            self.assertEqual((base / "current/index.html").read_bytes(), b"first")


if __name__ == "__main__":
    unittest.main()

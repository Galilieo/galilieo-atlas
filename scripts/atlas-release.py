"""Install outside the web root as the fixed SSH command for atlas-deploy."""
import fcntl
import hashlib
import re
import os
import shutil
import sys
import tarfile
import tempfile
from pathlib import Path

REQUIRED = ("index.html", "404.html", "notes/index.html", "blog/index.html", "rss.xml", "sitemap-index.xml")


def switch(base, release):
    current = base / "current"
    if not all((release / path).is_file() for path in REQUIRED):
        raise ValueError("Incomplete site")
    with tempfile.TemporaryDirectory(dir=base) as tmp:
        temp = Path(tmp)
        if current.is_symlink():
            (temp / "previous").symlink_to(current.resolve(strict=True))
            os.replace(temp / "previous", base / "previous")
        (temp / "current").symlink_to(release)
        os.replace(temp / "current", current)


def receive(base, stream, digest):
    with tempfile.TemporaryFile() as archive:
        checksum = hashlib.sha256()
        while chunk := stream.read(1024 * 1024):
            if archive.tell() + len(chunk) > 512 * 1024 * 1024:
                raise ValueError("Site archive too large")
            checksum.update(chunk)
            archive.write(chunk)
        if checksum.hexdigest() != digest:
            raise ValueError("Site archive checksum mismatch")
        archive.seek(0)
        publish(base, archive)


def publish(base, stream):
    releases = base / "releases"
    releases.mkdir(exist_ok=True)
    release = Path(tempfile.mkdtemp(dir=releases, prefix="atlas-"))
    try:
        total = 0
        with tarfile.open(fileobj=stream, mode="r|gz") as archive:
            for item in archive:
                if item.name == "." and item.isdir():
                    continue
                path = Path(item.name)
                if (not path.parts or path.is_absolute() or any(part.startswith(".") for part in path.parts)
                        or path.parts[0] in {"studio", "admin", "api"}
                        or path.suffix.lower() in {".md", ".mdx"}):
                    raise ValueError("Unexpected site path")
                if item.isdir():
                    continue
                if not item.isfile():
                    raise ValueError("Only static files are allowed")
                total += item.size
                if total > 1024 * 1024 * 1024:
                    raise ValueError("Expanded site too large")
                dest = release / path
                dest.parent.mkdir(parents=True, exist_ok=True)
                with archive.extractfile(item) as src, dest.open("xb") as out:
                    shutil.copyfileobj(src, out)
        release.chmod(0o755)
        switch(base, release)
    except Exception:
        if (base / "current").resolve() != release:
            shutil.rmtree(release)
        raise
    print("Active release", release.name)


if __name__ == "__main__":
    root = Path("/var/www/galilieo-portfolio")
    os.umask(0o022)
    with (root / ".release-lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        if sys.argv[1:] == ["--rollback"] and "SSH_ORIGINAL_COMMAND" not in os.environ:
            switch(root, (root / "previous").resolve(strict=True))
        elif len(sys.argv) == 1 and (command := re.fullmatch(
                r"atlas-release ([a-f0-9]{64})", os.environ.get("SSH_ORIGINAL_COMMAND", ""))):
            receive(root, sys.stdin.buffer, command[1])
        else:
            sys.exit("Only the restricted release command or local --rollback is supported")

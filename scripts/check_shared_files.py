#!/usr/bin/env python3
"""Check the files these sibling apps copy from one another for drift.

shas-radar, helech-va-ruach and ot-va-ot keep some files byte-identical by design
(the Drive sync, the AI model picker's logic, the rate limiter, ...). Each repository
lists them, with their SHA-256, in ``shared-files.sha256`` (the ``sha256sum`` format).

    python scripts/check_shared_files.py              # the files match this repo's list
    python scripts/check_shared_files.py --write      # rehash the listed files
    python scripts/check_shared_files.py --against URL [URL ...]

The first fails when a listed file was changed without its hash; ``--write`` records an
intended change, which then belongs in the sibling repositories too. ``--against`` reads
the siblings' lists and fails when a file listed in two of them has two hashes.
Standard library only.
"""

from __future__ import annotations

import argparse
import hashlib
import sys
import urllib.request
from collections.abc import Callable, Mapping
from pathlib import Path

MANIFEST = "shared-files.sha256"


class ManifestError(ValueError):
    """A line of a shared-files list is not ``<sha256>  <path>``."""


def parse_manifest(text: str) -> dict[str, str]:
    """The path -> SHA-256 pairs of a list in ``sha256sum`` format.

    Raises:
        ManifestError: If a line is not a 64-digit hash, two spaces and a path.
    """
    entries: dict[str, str] = {}
    for number, line in enumerate(text.splitlines(), start=1):
        if not line.strip() or line.startswith("#"):
            continue
        digest, sep, path = line.partition("  ")
        if not sep or len(digest) != 64 or not path or path in entries:
            raise ManifestError(f"line {number} is not '<sha256>  <path>' once: {line!r}")
        entries[path] = digest
    return entries


def format_manifest(entries: Mapping[str, str]) -> str:
    """The list as ``sha256sum`` writes it, sorted by path."""
    return "".join(f"{entries[path]}  {path}\n" for path in sorted(entries))


def file_digest(path: Path) -> str:
    """The SHA-256 of a file's bytes."""
    return hashlib.sha256(path.read_bytes()).hexdigest()


def local_drift(root: Path, entries: Mapping[str, str]) -> list[str]:
    """What differs between the listed hashes and the files under ``root``."""
    problems = []
    for path, digest in sorted(entries.items()):
        file = root / path
        if not file.is_file():
            problems.append(f"{path}: listed but missing")
        elif file_digest(file) != digest:
            problems.append(f"{path}: changed since it was listed")
    return problems


def sibling_drift(manifests: Mapping[str, Mapping[str, str]]) -> list[str]:
    """Files listed by more than one repository with different hashes.

    Args:
        manifests: Each repository's name and its parsed list.
    """
    by_path: dict[str, dict[str, str]] = {}
    for repo, entries in manifests.items():
        for path, digest in entries.items():
            by_path.setdefault(path, {})[repo] = digest
    return [
        f"{path}: " + ", ".join(f"{repo} {digest[:12]}" for repo, digest in sorted(seen.items()))
        for path, seen in sorted(by_path.items())
        if len(set(seen.values())) > 1
    ]


def fetch_text(url: str) -> str:
    """The body of an https URL, as UTF-8."""
    if not url.startswith("https://"):
        raise ValueError(f"only https URLs are read, got {url!r}")
    # Bandit's B310 is about file:// and other schemes; only https gets this far.
    with urllib.request.urlopen(url, timeout=30) as response:  # nosec B310
        body: bytes = response.read()
    return body.decode("utf-8")


def main(argv: list[str] | None = None, fetch: Callable[[str], str] = fetch_text) -> int:
    """Run the check the arguments ask for; 0 when nothing drifted, 1 otherwise."""
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--root", type=Path, default=Path("."), help="the repository root")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--write", action="store_true", help="rehash the listed files")
    mode.add_argument("--against", nargs="+", metavar="URL", help="sibling lists to compare")
    args = parser.parse_args(argv)

    manifest_path = args.root / MANIFEST
    entries = parse_manifest(manifest_path.read_text(encoding="utf-8"))
    if args.write:
        rehashed = {path: file_digest(args.root / path) for path in entries}
        manifest_path.write_text(format_manifest(rehashed), encoding="utf-8")
        print(f"wrote {manifest_path}")
        return 0
    if args.against:
        manifests = {url: parse_manifest(fetch(url)) for url in args.against}
        problems = sibling_drift(manifests)
        advice = "make the same change in every repository that lists the file"
    else:
        problems = local_drift(args.root, entries)
        advice = (
            "a shared file changed: make the same change in the sibling repositories, "
            f"then run scripts/check_shared_files.py --write to update {MANIFEST}"
        )
    for problem in problems:
        print(problem, file=sys.stderr)
    if problems:
        print(advice, file=sys.stderr)
        return 1
    print(f"ok - {len(entries)} shared files")
    return 0


if __name__ == "__main__":
    sys.exit(main())

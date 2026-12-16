"""Tests for scripts/check_shared_files.py: drift between the files the sibling apps share."""

import hashlib
from pathlib import Path

import pytest

from scripts import check_shared_files as check

A = "a" * 64
B = "b" * 64


def sha(text: str) -> str:
    return hashlib.sha256(text.encode()).hexdigest()


@pytest.mark.parametrize(
    ("text", "expected"),
    [
        (f"{A}  app/x.py\n{B}  static/y.js\n", {"app/x.py": A, "static/y.js": B}),
        (f"# shared\n\n{A}  app/x.py\n", {"app/x.py": A}),
        ("", {}),
    ],
)
def test_parse_manifest_reads_sha256sum_lines(text: str, expected: dict[str, str]) -> None:
    assert check.parse_manifest(text) == expected


@pytest.mark.parametrize(
    "text", [f"{A} app/x.py\n", "abc  app/x.py\n", f"{A}  \n", f"{A}  x\n{B}  x\n"]
)
def test_parse_manifest_refuses_a_malformed_line(text: str) -> None:
    with pytest.raises(check.ManifestError, match="line"):
        check.parse_manifest(text)


def test_format_manifest_round_trips_sorted() -> None:
    entries = {"static/y.js": B, "app/x.py": A}

    text = check.format_manifest(entries)

    assert text == f"{A}  app/x.py\n{B}  static/y.js\n"
    assert check.parse_manifest(text) == entries


def test_local_drift_names_changed_and_missing_files(tmp_path: Path) -> None:
    (tmp_path / "same.txt").write_text("one")
    (tmp_path / "edited.txt").write_text("two, edited")
    entries = {"same.txt": sha("one"), "edited.txt": sha("two"), "gone.txt": sha("three")}

    problems = check.local_drift(tmp_path, entries)

    assert problems == ["edited.txt: changed since it was listed", "gone.txt: listed but missing"]


@pytest.mark.parametrize(
    ("manifests", "expected"),
    [
        ({"one": {"x": A}, "two": {"x": A}}, []),
        ({"one": {"x": A}, "two": {"y": B}}, []),
        (
            {"one": {"x": A}, "two": {"x": B}, "three": {"x": A}},
            [f"x: one {A[:12]}, three {A[:12]}, two {B[:12]}"],
        ),
    ],
)
def test_sibling_drift_flags_a_path_with_two_hashes(
    manifests: dict[str, dict[str, str]], expected: list[str]
) -> None:
    assert check.sibling_drift(manifests) == expected


def test_fetch_text_refuses_plain_http() -> None:
    with pytest.raises(ValueError, match="https"):
        check.fetch_text("http://example.com/shared-files.sha256")


class TestMain:
    def make_repo(self, root: Path, content: str) -> None:
        (root / "shared.js").write_text(content)
        (root / check.MANIFEST).write_text(f"{sha('v1')}  shared.js\n")

    @pytest.mark.parametrize(("content", "status"), [("v1", 0), ("v2", 1)])
    def test_main_checks_the_files_against_the_list(
        self, tmp_path: Path, content: str, status: int
    ) -> None:
        self.make_repo(tmp_path, content)

        assert check.main(["--root", str(tmp_path)]) == status

    def test_main_write_records_the_new_hash(self, tmp_path: Path) -> None:
        self.make_repo(tmp_path, "v2")

        assert check.main(["--root", str(tmp_path), "--write"]) == 0
        assert check.main(["--root", str(tmp_path)]) == 0
        assert (tmp_path / check.MANIFEST).read_text() == f"{sha('v2')}  shared.js\n"

    @pytest.mark.parametrize(("sibling_hash", "status"), [(A, 0), (B, 1)])
    def test_main_against_compares_the_sibling_lists(
        self, tmp_path: Path, sibling_hash: str, status: int
    ) -> None:
        self.make_repo(tmp_path, "v1")
        lists = {
            "https://one/list": f"{A}  shared.js\n",
            "https://two/list": f"{sibling_hash}  shared.js\n",
        }

        result = check.main(["--root", str(tmp_path), "--against", *lists], fetch=lists.__getitem__)

        assert result == status

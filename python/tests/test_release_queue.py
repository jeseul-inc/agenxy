"""PRD v2.1.5 C4 · C5 · C6 — `skills/docs/scripts/release_queue.py` keeps PRD number, product
version and release order the same thing."""

from __future__ import annotations

import importlib.util
import subprocess
import sys
from pathlib import Path
from types import ModuleType

import pytest

SCRIPT = Path(__file__).resolve().parents[2] / "skills" / "docs" / "scripts" / "release_queue.py"


def _load() -> ModuleType:
    spec = importlib.util.spec_from_file_location("release_queue", SCRIPT)
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    sys.modules["release_queue"] = module  # dataclasses look their module up by name
    spec.loader.exec_module(module)
    return module


rq = _load()


def repo(root: Path, versions: dict[str, str], since: str | None = None) -> Path:
    """A repository with one PRD per version; the value is the text after `**상태:**`. What is done
    has its completion conditions ticked, the rest still has one open."""
    prd = root / "docs" / "product" / "prd"
    prd.mkdir(parents=True)
    rows = [f"<!-- release-queue: since={since} -->"] if since else []
    for v, state in versions.items():
        name = f"v{v}_feature-{v.replace('.', '-')}.md"
        box = "x" if rq.read_state(state) == rq.DONE else " "
        (prd / name).write_text(
            f"# v{v} — Feature\n\n> **상태:** {state}\n\n## 완료 조건\n\n- [x] C1 passes\n"
            f"- [{box}] checked live\n\n## 1. 목표\n\n- [ ] a task\n\nBuilt on v{v}.\n",
            encoding="utf-8",
        )
        rows.append(f"| [{name}]({name}) | **{v}** |")
    (prd / "INDEX.md").write_text("\n".join(rows) + "\n", encoding="utf-8")
    (root / "docs" / "product" / "roadmap.md").write_text(
        "\n".join(f"- v{v}" for v in versions), encoding="utf-8"
    )
    return root


def run(root: Path, *args: str) -> int:
    code: int = rq.main(["--root", str(root), *args])
    return code


def names(root: Path) -> list[str]:
    return sorted(p.name for p in (root / "docs" / "product" / "prd").glob("v*.md"))


def test_a_consistent_queue_passes(tmp_path: Path) -> None:
    r = repo(tmp_path, {"1.0.0": "완료 (2026-01-01)", "1.0.1": "개발 중", "1.1.0": "계획"})
    assert run(r, "check") == 0


def test_a_later_number_released_first_is_an_error(
    tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    r = repo(tmp_path, {"2.1.2": "개발 중", "2.1.3": "배포 완료"})
    assert run(r, "check") == 1
    assert "v2.1.3 is done but v2.1.2 is not" in capsys.readouterr().out


def test_a_recorded_exception_is_a_note(tmp_path: Path, capsys: pytest.CaptureFixture[str]) -> None:
    r = repo(tmp_path, {"2.1.2": "개발 중", "2.1.3": "배포 완료\n> **순서 예외:** 대표 결정"})
    assert run(r, "check") == 0
    assert "by exception: 대표 결정" in capsys.readouterr().out


@pytest.mark.parametrize(
    ("file", "text", "message"),
    [
        ("prd/v1.0.1_other.md", "# v1.0.1\n> **상태:** 계획\n", "two PRDs"),
        ("prd/INDEX.md", "empty\n", "no row for"),
        ("prd/v1.0.1_feature-1-0-1.md", None, "does not exist"),
        ("prd/v1.0.1_feature-1-0-1.md", "# v1.0.2\n> **상태:** 계획\n", "title does not name"),
        ("prd/v1.0.1_feature-1-0-1.md", "# v1.0.1\n> **상태:** 거의 끝\n", "상태 must start with"),
        ("roadmap.md", "v1.0.0 v1.0.10\n", "is not mentioned"),
    ],
)
def test_broken_queues_are_named(
    tmp_path: Path, capsys: pytest.CaptureFixture[str], file: str, text: str | None, message: str
) -> None:
    r = repo(tmp_path, {"1.0.0": "배포 완료", "1.0.1": "계획"})
    path = r / "docs" / "product" / file
    if text is None:
        path.unlink()
    else:
        path.write_text(text, encoding="utf-8")
    assert run(r, "check") == 1
    assert message in capsys.readouterr().out


def test_versions_before_since_are_left_alone(tmp_path: Path) -> None:
    """V5: a repository that already shipped v3.4.1 with its own documents."""
    r = repo(tmp_path, {"3.4.1": "shipped somehow", "3.4.2": "계획"}, since="3.4.2")
    assert run(r, "check") == 0


def test_next_makes_the_finished_later_version_wait(
    tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    r = repo(tmp_path, {"2.1.1": "배포 완료", "2.1.2": "개발 중", "2.1.3": "검증 대기"})
    assert run(r, "next") == 0
    out = capsys.readouterr().out
    assert "Last done: v2.1.1" in out
    assert "Next: v2.1.2" in out
    assert "  left: checked live\n" in out
    assert "a task" not in out  # only the boxes of the completion section count
    assert "After that: v2.1.3 (검증 대기, 1 of 2 conditions left) - finished, must wait" in out


def test_what_is_watched_blocks_nothing_and_shows_when_it_is_due(
    tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    r = repo(tmp_path, {"1.0.0": "완료", "1.0.1": "계획"})
    path = r / "docs" / "product" / "prd" / "v1.0.0_feature-1-0-0.md"
    watch = (
        "## 관찰 영역\n\n- [ ] 4주 뒤 · PM — traffic\n- [ ] 2999-01-01 · PM — later\n"
        "- [ ] 2020-01-01 · PM — sooner\n- [x] 2020-01-02 · PM — looked at\n\n## 1. 목표"
    )
    path.write_text(path.read_text(encoding="utf-8").replace("## 1. 목표", watch), encoding="utf-8")
    assert run(r, "check") == 0
    assert run(r, "next") == 0
    assert capsys.readouterr().out.split("Watching (blocks nothing):\n")[1].splitlines() == [
        "  v1.0.0: 2020-01-01 · PM — sooner  DUE",
        "  v1.0.0: 2999-01-01 · PM — later",
        "  v1.0.0: 4주 뒤 · PM — traffic",
    ]


def test_done_means_every_condition_of_that_prd_is_ticked(
    tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    r = repo(tmp_path, {"1.0.0": "완료", "1.0.1": "개발 중", "1.1.0": "계획"})
    prd = r / "docs" / "product" / "prd"
    assert run(r, "check") == 0

    first = prd / "v1.0.0_feature-1-0-0.md"
    text = first.read_text(encoding="utf-8")
    first.write_text(text.replace("- [x] checked", "- [ ] checked"), encoding="utf-8")
    assert run(r, "check") == 1
    assert "v1.0.0 is done but still open: checked live" in capsys.readouterr().out
    first.write_text(text, encoding="utf-8")

    for name, code in (("v1.1.0_feature-1-1-0.md", 0), ("v1.0.1_feature-1-0-1.md", 1)):
        path = prd / name  # a plan is reminded, work that has started must have conditions
        path.write_text(
            path.read_text(encoding="utf-8").replace("## 완료 조건", "## 메모"), encoding="utf-8"
        )
        assert run(r, "check") == code
        assert f"{name}: no checklist under '## 완료 조건'" in capsys.readouterr().out


def test_shift_previews_and_then_moves_minors_with_their_patches(tmp_path: Path) -> None:
    r = repo(
        tmp_path,
        {"2.1.0": "배포 완료", "2.2.0": "계획", "2.2.1": "계획", "2.3.0": "계획", "2.5.0": "계획"},
    )
    (r / "README.md").write_text(
        "[next](docs/product/prd/v2.2.0_feature-2-2-0.md) and [then](docs/product/prd/v2.3.0_feature-2-3-0.md)",
        encoding="utf-8",
    )
    before = names(r)
    assert run(r, "shift", "--at", "2.2.0") == 0
    assert names(r) == before
    assert run(r, "shift", "--at", "2.2.0", "--apply") == 0
    assert names(r) == [
        "v2.1.0_feature-2-1-0.md",
        "v2.3.0_feature-2-2-0.md",
        "v2.3.1_feature-2-2-1.md",
        "v2.4.0_feature-2-3-0.md",
        "v2.5.0_feature-2-5-0.md",  # the gap at 2.4 absorbs the move
    ]
    moved = (r / "docs" / "product" / "prd" / "v2.3.0_feature-2-2-0.md").read_text(encoding="utf-8")
    assert moved.startswith("# v2.3.0 — Feature\n\n> **재번호:** 구 v2.2.0")
    assert "Built on v2.2.0." in moved  # prose is listed for a person, never rewritten
    assert (r / "README.md").read_text(encoding="utf-8") == (
        "[next](docs/product/prd/v2.3.0_feature-2-2-0.md) and [then](docs/product/prd/v2.4.0_feature-2-3-0.md)"
    )
    assert "v2.2.0" not in "".join(names(r))


def test_a_patch_slot_moves_only_that_minor(tmp_path: Path) -> None:
    r = repo(tmp_path, {"2.1.4": "배포 완료", "2.1.5": "계획", "2.1.6": "계획", "2.2.0": "계획"})
    assert run(r, "shift", "--at", "2.1.5", "--apply") == 0
    assert [n[:6] for n in names(r)] == ["v2.1.4", "v2.1.6", "v2.1.7", "v2.2.0"]


@pytest.mark.parametrize("at", ["2.1.0", "2.0.5"])
def test_a_released_number_never_moves(
    tmp_path: Path, capsys: pytest.CaptureFixture[str], at: str
) -> None:
    r = repo(tmp_path, {"2.0.5": "배포 완료", "2.1.0": "배포 완료", "2.1.1": "계획"})
    before = names(r)
    assert run(r, "shift", "--at", at, "--apply") == 1
    assert "pick a number after v2.1.0" in capsys.readouterr().err
    assert names(r) == before


def test_a_git_tag_counts_as_released(tmp_path: Path) -> None:
    r = repo(tmp_path, {"1.0.0": "계획", "1.1.0": "계획"})
    for args in (
        ["init", "-q"],
        ["-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "--allow-empty", "-m", "x"],
        ["-c", "tag.gpgsign=false", "tag", "v1.0.0"],
    ):
        subprocess.run(["git", "-C", str(r), "-c", "commit.gpgsign=false", *args], check=True)
    assert run(r, "shift", "--at", "1.0.0") == 1
    assert run(r, "shift", "--at", "1.1.0") == 0

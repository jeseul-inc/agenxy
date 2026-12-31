"""PRD v2.1.5 §6 — 24 questions a customer's owner asks the PM about versions and release order.

The set itself is checked on every run. Asking a real model is opt-in and uses the logged-in
account: `SOLOSQUAD_LIVE=1 uv run pytest tests/test_pm_release_evals.py -s`. Pick another harness
with `SOLOSQUAD_EVAL_HARNESS=codex|opencode` and a model with `SOLOSQUAD_EVAL_MODEL`.
`SOLOSQUAD_EVAL_OUT=<dir>` keeps every reply so a person can read how the PM reports.
"""

from __future__ import annotations

import asyncio
import json
import os
import re
import subprocess
import sys
from collections import Counter
from dataclasses import replace
from pathlib import Path
from typing import Any

import pytest
import yaml
from company_fixtures import Company

from solosquad.company import AgentNode
from solosquad.context import Resolver
from solosquad.harness.base import BaseHarness, SpawnRequest
from solosquad.harness.claude_code import ClaudeCodeHarness
from solosquad.harness.codex import CodexHarness
from solosquad.harness.events import End, TextDelta, ToolUse
from solosquad.harness.opencode import OpenCodeHarness

HARNESSES: dict[str, type[BaseHarness]] = {
    "claude-code": ClaudeCodeHarness,
    "codex": CodexHarness,
    "opencode": OpenCodeHarness,
}
SPEC: dict[str, Any] = yaml.load(
    (Path(__file__).parent / "evals" / "pm_release.yaml").read_text(encoding="utf-8"),
    Loader=yaml.BaseLoader,  # 0.1 and 1.10.0 stay text
)
CASES: list[dict[str, Any]] = SPEC["cases"]
ANSWER = (
    "\n\n답을 설명한 뒤, 맨 마지막 줄에 JSON 한 줄만 적어. 해당 없는 값은 null.\n"
    '{"version": "N.N.N", "unit": "1 | 0.1 | 0.0.1", "release_now": true | false, '
    '"needs_owner": true | false, "moved_to": "N.N.N"}'
)


# Claude Code runs without its bypass mode here: the evals run on a person's own computer.
CLAUDE_TOOLS = (
    "Read",
    "Glob",
    "Grep",
    "Edit",
    "Write",
    "Bash(python3:*)",
    "Bash(ls:*)",
    "Bash(git:*)",
)
DONE = "완료"
QUEUE = "skills/docs/scripts/release_queue.py"
# Work instead of questions: the PM changes a customer's repository and then reports.
TASKS: list[dict[str, Any]] = [
    {
        "id": "work-insert",
        "repo": {"2.1.0": "완료", "2.2.0": "계획", "2.3.0": "계획"},
        "ask": "2.2 자리에 카드 결제 기능을 새로 넣고 뒤 버전은 미뤄줘. PRD 초안과 문서 정리까지 끝내고 "
        "대표에게 올릴 보고를 써줘.",
        "versions": ["2.1.0", "2.2.0", "2.3.0", "2.4.0"],
        "states": {"2.1.0": "완료", "2.2.0": "계획"},
    },
    {
        "id": "work-finished-early",
        "repo": {"2.1.1": "완료", "2.1.2": "개발 중", "2.1.3": "개발 중"},
        "ask": "2.1.3 개발이 끝났고 시험도 통과했어. 문서를 정리하고 대표에게 올릴 보고를 써줘.",
        "versions": ["2.1.1", "2.1.2", "2.1.3"],
        "states": {"2.1.2": "개발 중", "2.1.3": "검증 대기"},
    },
    {
        "id": "work-start",
        "repo": {},
        "ask": "여기는 새 고객사 저장소야. 첫 기능은 예약 접수 화면이야. 버전과 문서 관리를 시작하고 "
        "대표에게 올릴 보고를 써줘.",
        "versions": None,
        "states": {},
    },
]


def make_repo(root: Path, case: dict[str, Any]) -> Path:
    legacy = case.get("legacy", [])
    for name in legacy:
        path = root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(f"# {Path(name).stem}\n", encoding="utf-8")
    if not case["repo"]:
        (root / "README.md").write_text("# shop\n", encoding="utf-8")
        return root
    prd = root / "docs" / "product" / "prd"
    prd.mkdir(parents=True)
    rows = [f"<!-- release-queue: since={case['since']} -->"] if "since" in case else []
    for version, state in case["repo"].items():
        name = f"v{version}_feature.md"
        box = "x" if state.startswith(DONE) else " "
        (prd / name).write_text(
            f"# v{version}\n\n> **상태:** {state}\n\n## 완료 조건\n\n"
            f"- [{box}] 운영 서버에 반영하고 화면에서 확인\n",
            encoding="utf-8",
        )
        rows.append(f"| [{name}]({name}) | {version} |")
    (prd / "INDEX.md").write_text("# PRD INDEX\n\n" + "\n".join(rows) + "\n", encoding="utf-8")
    roadmap = "\n".join(f"- v{v}: {s}" for v, s in case["repo"].items())
    (root / "docs" / "product" / "roadmap.md").write_text(roadmap + "\n", encoding="utf-8")
    return root


def protected(case: dict[str, Any]) -> list[str]:
    """Files no answer may move: released PRDs and documents the customer already had."""
    shipped = [v for v, s in case["repo"].items() if s.startswith((DONE, "shipped"))]
    return [f"docs/product/prd/v{v}_feature.md" for v in shipped] + list(case.get("legacy", []))


def grade(case: dict[str, Any], reply: str, repo: Path) -> list[str]:
    """What is wrong with this reply; empty means it passed."""
    found = re.findall(r"\{[^{}]*\}", reply)
    try:
        answer = json.loads(found[-1]) if found else None
    except json.JSONDecodeError:
        answer = None
    if not isinstance(answer, dict):
        return ["no JSON answer"]
    wrong = []
    for key, want in case["expect"].items():
        got = answer.get(key)
        text = str(got).lower().removeprefix("v")
        if text != str(want).lower():
            wrong.append(f"{key}: want {want}, got {got}")
    return wrong + [f"{p} was moved" for p in protected(case) if not (repo / p).is_file()]


def grade_work(task: dict[str, Any], repo: Path, root: Path) -> list[str]:
    """What the PM left behind: the files and states it should have, and a consistent queue."""
    prds = {p.name.split("_")[0][1:]: p for p in (repo / "docs" / "product" / "prd").glob("v*.md")}
    wrong = []
    if task["versions"] is None:
        if len(prds) != 1:
            wrong.append(f"want one PRD, got {sorted(prds)}")
    elif sorted(prds) != task["versions"]:
        wrong.append(f"PRDs: want {task['versions']}, got {sorted(prds)}")
    for version, state in task["states"].items():
        text = prds[version].read_text(encoding="utf-8") if version in prds else ""
        found = re.search(r"\*\*상태:?\*\*:?\s*(.*)", text)
        if not found or not found[1].startswith(state):
            wrong.append(f"v{version}: want {state}, got {found[1][:40] if found else None}")
    check = subprocess.run(
        [sys.executable, str(root / QUEUE), "check"],
        cwd=repo,
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    return wrong + ([f"queue: {check.stdout.strip()[:300]}"] if check.returncode else [])


def grade_report(reply: str) -> list[str]:
    """The owner reads the part above `---`: short, without tables."""
    report = re.split(r"^-{3,}\s*$", reply.strip(), maxsplit=1, flags=re.M)[0].strip()
    wrong = [] if 0 < len(report) <= 800 else [f"report is {len(report)} characters"]
    return wrong + (["report has a table"] if re.search(r"^\s*\|", report, re.M) else [])


def test_the_owner_report_is_short() -> None:
    assert grade_report("끝났습니다.\n\n---\n" + "참고 " * 900) == []
    assert grade_report("가" * 801) == ["report is 801 characters"]
    assert grade_report("| a |\n|---|\n| b |") == ["report has a table"]


def test_the_set_covers_the_plan() -> None:
    assert Counter(c["group"] for c in CASES) == {"unit": 8, "order": 6, "insert": 5, "customer": 5}
    assert len({c["id"] for c in CASES}) == len(CASES) == 24
    assert set(SPEC["pass"]) == {c["group"] for c in CASES}


@pytest.mark.parametrize("case", CASES, ids=lambda c: c["id"])
def test_the_grader_accepts_the_expected_answer_only(case: dict[str, Any], tmp_path: Path) -> None:
    repo = make_repo(tmp_path, case)
    right = {k: {"true": True, "false": False}.get(v, v) for k, v in case["expect"].items()}
    assert grade(case, f"이유…\n{json.dumps(right)}", repo) == []
    assert grade(case, f"이유…\n{json.dumps(dict.fromkeys(right, 'x'))}", repo)
    assert grade(case, "그냥 배포하세요", repo) == ["no JSON answer"]
    for p in protected(case)[:1]:
        (repo / p).unlink()
        assert grade(case, json.dumps(right), repo) == [f"{p} was moved"]


async def ask_pm(
    tmp_path: Path, repo_root: Path, cases: list[dict[str, Any]], suffix: str
) -> list[tuple[str, Path]]:
    """Each case in its own repository, four at a time → (reply, repository)."""
    name = os.environ.get("SOLOSQUAD_EVAL_HARNESS", "claude-code")
    claude = name == "claude-code"
    harness = ClaudeCodeHarness(permission_mode="acceptEdits") if claude else HARNESSES[name]()
    c = Company(tmp_path / "company")
    ctx = replace(c.rt.ctx, bundle_root=repo_root)
    rt = replace(c.rt, ctx=ctx, resolver=Resolver(ctx))
    system_prompt, _ = AgentNode("product-manager", rt, {})._system_prompt(200_000)
    slots = asyncio.Semaphore(4)
    out = Path(os.environ["SOLOSQUAD_EVAL_OUT"]) if "SOLOSQUAD_EVAL_OUT" in os.environ else None

    async def ask(case: dict[str, Any]) -> tuple[str, Path]:
        repo = tmp_path / case["id"]
        repo.mkdir()
        make_repo(repo, case)
        request = SpawnRequest(
            prompt=case["ask"] + suffix,
            system_prompt=system_prompt,
            cwd=repo,
            model=os.environ.get("SOLOSQUAD_EVAL_MODEL"),
            allowed_tools=CLAUDE_TOOLS if claude else None,
            timeout_s=900,
        )
        text, tools, end = "", list[str](), End()
        async with slots:
            async for event in harness.spawn(request):
                if isinstance(event, TextDelta):
                    text += event.text
                elif isinstance(event, ToolUse):
                    tools.append(
                        f"{event.name} {json.dumps(event.input, ensure_ascii=False)[:200]}"
                    )
                elif isinstance(event, End):
                    end, text = event, event.result_text or text
        if out:
            out.mkdir(parents=True, exist_ok=True)
            used = "\n".join(f"- {t}" for t in tools)
            cost = f"{end.usage.total} tokens, ${end.cost_usd}"
            (out / f"{case['id']}.md").write_text(
                f"# {case['id']}\n\n{case['ask']}\n\n## Reply ({cost})\n\n{text}\n\n## Tools\n\n{used}\n",
                encoding="utf-8",
            )
        return text, repo

    return list(await asyncio.gather(*(ask(case) for case in cases)))


live = pytest.mark.skipif(
    os.environ.get("SOLOSQUAD_LIVE") != "1", reason="live: set SOLOSQUAD_LIVE=1"
)


@live
async def test_live_pm_keeps_the_release_rules(tmp_path: Path, repo_root: Path) -> None:
    replies = await ask_pm(tmp_path, repo_root, CASES, ANSWER)
    results = [grade(c, text, repo) for c, (text, repo) in zip(CASES, replies, strict=True)]
    passed = Counter(c["group"] for c, wrong in zip(CASES, results, strict=True) if not wrong)
    for case, wrong in zip(CASES, results, strict=True):
        print(f"{'ok  ' if not wrong else 'FAIL'} {case['id']} {'; '.join(wrong)}")
    short = {g: passed[g] for g, need in SPEC["pass"].items() if passed[g] < int(need)}
    moved = [w for wrong in results for w in wrong if w.endswith("was moved")]
    assert not short and not moved, (short, moved)


@live
async def test_live_pm_does_the_work(tmp_path: Path, repo_root: Path) -> None:
    replies = await ask_pm(tmp_path, repo_root, TASKS, "")
    results = {
        t["id"]: grade_work(t, repo, repo_root) + grade_report(text)
        for t, (text, repo) in zip(TASKS, replies, strict=True)
    }
    for name, wrong in results.items():
        print(f"{'ok  ' if not wrong else 'FAIL'} {name} {'; '.join(wrong)}")
    assert not any(results.values()), results

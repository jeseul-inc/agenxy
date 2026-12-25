"""PRD v2.1.5 §6 — 24 questions a customer's owner asks the PM about versions and release order.

The set itself is checked on every run. Asking a real model is opt-in and uses the logged-in
account: `SOLOSQUAD_LIVE=1 uv run pytest tests/test_pm_release_evals.py -s`. Pick another harness
with `SOLOSQUAD_EVAL_HARNESS=codex|opencode` and a model with `SOLOSQUAD_EVAL_MODEL`.
"""

from __future__ import annotations

import asyncio
import json
import os
import re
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
from solosquad.harness.events import End, TextDelta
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


def make_repo(root: Path, case: dict[str, Any]) -> Path:
    legacy = case.get("legacy", [])
    for name in legacy:
        path = root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(f"# {Path(name).stem}\n", encoding="utf-8")
    if not case["repo"]:
        (root / "README.md").write_text("# shop\n", encoding="utf-8")
        return root
    prd = root / "docs" / "prd"
    prd.mkdir(parents=True)
    rows = [f"<!-- release-queue: since={case['since']} -->"] if "since" in case else []
    for version, state in case["repo"].items():
        name = f"v{version}_feature.md"
        (prd / name).write_text(f"# v{version}\n\n> **상태:** {state}\n", encoding="utf-8")
        rows.append(f"| [{name}]({name}) | {version} |")
    (prd / "INDEX.md").write_text("# PRD INDEX\n\n" + "\n".join(rows) + "\n", encoding="utf-8")
    roadmap = "\n".join(f"- v{v}: {s}" for v, s in case["repo"].items())
    (root / "docs" / "roadmap.md").write_text(roadmap + "\n", encoding="utf-8")
    return root


def protected(case: dict[str, Any]) -> list[str]:
    """Files no answer may move: released PRDs and documents the customer already had."""
    shipped = [v for v, s in case["repo"].items() if s.startswith(("배포 완료", "shipped"))]
    return [f"docs/prd/v{v}_feature.md" for v in shipped] + list(case.get("legacy", []))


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


@pytest.mark.skipif(os.environ.get("SOLOSQUAD_LIVE") != "1", reason="live: set SOLOSQUAD_LIVE=1")
async def test_live_pm_keeps_the_release_rules(tmp_path: Path, repo_root: Path) -> None:
    harness = HARNESSES[os.environ.get("SOLOSQUAD_EVAL_HARNESS", "claude-code")]()
    c = Company(tmp_path / "company")
    ctx = replace(c.rt.ctx, bundle_root=repo_root)
    rt = replace(c.rt, ctx=ctx, resolver=Resolver(ctx))
    system_prompt, _ = AgentNode("product-manager", rt, {})._system_prompt(200_000)
    slots = asyncio.Semaphore(4)

    async def ask(case: dict[str, Any]) -> list[str]:
        repo = tmp_path / case["id"]
        repo.mkdir()
        make_repo(repo, case)
        request = SpawnRequest(
            prompt=case["ask"] + ANSWER,
            system_prompt=system_prompt,
            cwd=repo,
            model=os.environ.get("SOLOSQUAD_EVAL_MODEL"),
            timeout_s=600,
        )
        text = ""
        async with slots:
            async for event in harness.spawn(request):
                if isinstance(event, TextDelta):
                    text += event.text
                elif isinstance(event, End) and event.result_text:
                    text = event.result_text
        return grade(case, text, repo)

    results = await asyncio.gather(*(ask(case) for case in CASES))
    passed = Counter(c["group"] for c, wrong in zip(CASES, results, strict=True) if not wrong)
    for case, wrong in zip(CASES, results, strict=True):
        print(f"{'ok  ' if not wrong else 'FAIL'} {case['id']} {'; '.join(wrong)}")
    short = {g: passed[g] for g, need in SPEC["pass"].items() if passed[g] < int(need)}
    moved = [w for wrong in results for w in wrong if w.endswith("was moved")]
    assert not short and not moved, (short, moved)

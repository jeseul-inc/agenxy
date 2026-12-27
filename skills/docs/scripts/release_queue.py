#!/usr/bin/env python3
"""Release queue checks for a repository that keeps one PRD per version.

PRD number = product version = release order. This script reads `docs/product/prd/v<N.N.N>_<name>.md`
and answers the questions a model should not answer from memory:

    release_queue.py check                     is the queue consistent? (exit 1 when it is not)
    release_queue.py next                      what is released, what is next, who has to wait
    release_queue.py shift --at 2.2.0          free that number: what moves where (preview)
    release_queue.py shift --at 2.2.0 --apply  rename the files, titles and links

Run it from the repository root, or pass `--root`. Standard library only (Python 3.9+), so it
works in any repository, whatever language the product is written in.

The state of a version is the first word after `**상태:**` in the PRD's header block. A
repository that adopts the rules later writes `<!-- release-queue: since=3.4.2 -->` in
`docs/product/prd/INDEX.md`; versions before that are left alone.
"""

from __future__ import annotations

import argparse
import datetime
import os
import re
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path

Version = tuple[int, int, int]

PLANNED, BUILDING, WAITING, RELEASED, HELD = (
    "계획",
    "개발 중",
    "검증 대기",
    "배포 완료",
    "보류",
)
STATES = (PLANNED, BUILDING, WAITING, RELEASED, HELD)
# Words older or English PRDs use for the same five states.
ALIASES = {
    "초안": PLANNED,
    "검토": PLANNED,
    "draft": PLANNED,
    "planned": PLANNED,
    "진행": BUILDING,
    "in progress": BUILDING,
    "awaiting release": WAITING,
    "배포됨": RELEASED,
    "frozen": RELEASED,
    "released": RELEASED,
    "on hold": HELD,
}

FILE = re.compile(r"^v(\d+)\.(\d+)\.(\d+)_[^/]+\.md$")
ANY_VERSION_FILE = re.compile(r"^v\d+(\.\d+)*[_-][^/]+\.md$", re.IGNORECASE)
STATE = re.compile(r"\*\*(?:상태|status)\s*:?\*\*\s*:?\s*(.+)", re.IGNORECASE)
EXCEPTION = re.compile(r"\*\*(?:순서 예외|order exception)\s*:?\*\*\s*:?\s*(.+)", re.IGNORECASE)
SINCE = re.compile(r"release-queue:\s*since=(\d+)\.(\d+)\.(\d+)")
HEADER_LINES = 25
TEXT_SUFFIXES = {
    ".md", ".html", ".txt", ".py", ".ts", ".tsx", ".js", ".mjs", ".json", ".yml", ".yaml", ".toml",
}  # fmt: skip


@dataclass
class Prd:
    path: Path
    version: Version
    title: str
    state: str | None
    raw_state: str
    exception: str | None

    @property
    def label(self) -> str:
        return show(self.version)


def show(v: Version) -> str:
    return "v" + ".".join(map(str, v))


def parse_version(text: str) -> Version:
    m = re.fullmatch(r"v?(\d+)\.(\d+)\.(\d+)", text.strip())
    if m is None:
        raise argparse.ArgumentTypeError(f"{text!r} is not a three-part version such as 2.2.0")
    return int(m[1]), int(m[2]), int(m[3])


def read_state(raw: str) -> str | None:
    text = raw.strip().lower()
    for word in STATES:
        if text.startswith(word):
            return word
    for word, state in ALIASES.items():
        if text.startswith(word):
            return state
    return None


def load(directory: Path) -> list[Prd]:
    out = []
    for path in sorted(directory.glob("*.md")):
        m = FILE.match(path.name)
        if m is None:
            continue
        lines = path.read_text(encoding="utf-8").splitlines()
        title = next((line for line in lines if line.startswith("# ")), "")
        header = lines[:HEADER_LINES]
        state = next((s[1] for line in header if (s := STATE.search(line))), "")
        exception = next((s[1].strip() for line in header if (s := EXCEPTION.search(line))), None)
        out.append(
            Prd(
                path,
                (int(m[1]), int(m[2]), int(m[3])),
                title,
                read_state(state),
                state[:60],
                exception,
            )
        )
    return sorted(out, key=lambda p: p.version)


def since(directory: Path) -> Version:
    index = directory / "INDEX.md"
    m = SINCE.search(index.read_text(encoding="utf-8")) if index.is_file() else None
    return (int(m[1]), int(m[2]), int(m[3])) if m else (0, 0, 0)


def managed(directory: Path) -> list[Prd]:
    start = since(directory)
    return [p for p in load(directory) if p.version >= start]


# ---------------------------------------------------------------------------- check


def check(root: Path, directory: Path) -> tuple[list[str], list[str]]:
    """(problems, notes) — a problem breaks the queue, a note is worth reading."""
    problems: list[str] = []
    notes: list[str] = []
    prds = managed(directory)
    start = since(directory)

    for path in sorted(directory.glob("*.md")):
        if ANY_VERSION_FILE.match(path.name) and not FILE.match(path.name):
            digits = [int(d) for d in re.findall(r"\d+", re.split(r"[_-]", path.name)[0])]
            if tuple(digits) >= start and start != (0, 0, 0):
                problems.append(f"{path.name}: the name needs three numbers, vN.N.N_<name>.md")

    seen: dict[Version, Prd] = {}
    for p in prds:
        if p.version in seen:
            problems.append(f"{p.label}: two PRDs, {seen[p.version].path.name} and {p.path.name}")
        seen[p.version] = p
        if not re.search(rf"\bv?{re.escape(p.label[1:])}(?!\.?\d)", p.title):
            problems.append(f"{p.path.name}: the title does not name {p.label}")
        if p.state is None:
            found = f"found {p.raw_state!r}" if p.raw_state else "none found"
            problems.append(f"{p.path.name}: 상태 must start with {' · '.join(STATES)} ({found})")

    # A number may only be released once every lower number is.
    open_below: list[Prd] = []
    for p in prds:
        if p.state != RELEASED:
            open_below.append(p)
        elif open_below:
            names = ", ".join(b.label for b in open_below)
            if p.exception:
                notes.append(f"{p.label}: released before {names} by exception: {p.exception}")
            else:
                problems.append(f"{p.path.name}: {p.label} is released but {names} is not")

    index = directory / "INDEX.md"
    if prds and not index.is_file():
        problems.append(f"{directory.name}/INDEX.md is missing")
    elif prds:
        listed = set(re.findall(r"\]\(([^)#\s]+\.md)", index.read_text(encoding="utf-8")))
        problems += [f"INDEX.md: no row for {p.path.name}" for p in prds if p.path.name not in listed]
        problems += [
            f"INDEX.md: {name} does not exist"
            for name in sorted(listed)
            if FILE.match(name) and not (directory / name).is_file()
        ]

    roadmap = root / "docs" / "product" / "roadmap.md"
    if roadmap.is_file():
        text = roadmap.read_text(encoding="utf-8")
        problems += [
            f"roadmap.md: {p.label} is not mentioned"
            for p in prds
            if not re.search(rf"{re.escape(p.label)}(?!\.?\d)", text)
        ]

    tags = git_tags(root)
    if tags:  # a shallow checkout has none
        notes += [
            f"{p.label}: released, but there is no git tag {p.label}"
            for p in prds
            if p.state == RELEASED and p.version not in tags
        ]
    return problems, notes


def git(root: Path, *args: str) -> str | None:
    try:
        done = subprocess.run(
            ["git", "-C", str(root), *args], capture_output=True, text=True, encoding="utf-8"
        )
    except OSError:
        return None
    return done.stdout if done.returncode == 0 else None


def git_tags(root: Path) -> set[Version]:
    found = re.findall(r"^v(\d+)\.(\d+)\.(\d+)$", git(root, "tag") or "", re.MULTILINE)
    return {(int(a), int(b), int(c)) for a, b, c in found}


# ---------------------------------------------------------------------------- next


def queue(directory: Path) -> str:
    prds = managed(directory)
    if not prds:
        return "No versioned PRDs yet. The first one starts the queue."
    released = [p for p in prds if p.state == RELEASED]
    waiting = [p for p in prds if p.state != RELEASED]
    out = [f"Last released: {released[-1].label if released else 'none'}"]
    if not waiting:
        return "\n".join([*out, "Nothing is waiting."])
    head, rest = waiting[0], waiting[1:]
    out.append(f"Next to release: {head.label} ({head.state or 'state unknown'}) {head.path.name}")
    if head.state == HELD:
        out.append("  It is on hold and blocks the rest: ask the owner to swap its number.")
    elif head.state == WAITING:
        out.append("  Its turn: rebase on the last release, review overlaps, re-run acceptance.")
    for p in rest:
        ready = " - finished, must wait" if p.state == WAITING else ""
        out.append(f"After that: {p.label} ({p.state or 'state unknown'}){ready}")
    return "\n".join(out)


# ---------------------------------------------------------------------------- shift


class ShiftError(Exception):
    pass


def plan_shift(directory: Path, at: Version) -> list[tuple[Prd, Version]]:
    """The moves that free `at`, highest number first. A gap in the numbers absorbs the rest."""
    prds = load(directory)
    blocked = [p for p in prds if p.state == RELEASED and p.version >= at]
    tagged = [v for v in git_tags(directory) if v >= at]
    if blocked or tagged:
        last = max([p.version for p in blocked] + tagged)
        raise ShiftError(
            f"{show(at)} is not after the last release {show(last)}. Released numbers never move: "
            f"pick a number after {show(last)}."
        )
    major, minor, patch = at
    moves: list[tuple[Prd, Version]] = []
    if patch:  # 0.0.1 slot: only later patches of the same minor
        group = {p.version[2] for p in prds if p.version[:2] == (major, minor)}
        end = patch
        while end in group:
            end += 1
        for p in prds:
            if p.version[:2] == (major, minor) and patch <= p.version[2] < end:
                moves.append((p, (major, minor, p.version[2] + 1)))
    else:  # 0.1 slot: later minors, each with its patches
        group = {p.version[1] for p in prds if p.version[0] == major}
        end = minor
        while end in group:
            end += 1
        for p in prds:
            if p.version[0] == major and minor <= p.version[1] < end:
                moves.append((p, (major, p.version[1] + 1, p.version[2])))
    return sorted(moves, key=lambda m: m[0].version, reverse=True)


def text_files(root: Path) -> list[Path]:
    listed = git(root, "ls-files", "-z", "-co", "--exclude-standard")
    if listed is not None:
        paths = [root / name for name in listed.split("\0") if name]
    else:
        skip = {"node_modules", ".git", ".venv", "dist"}
        paths = []
        for base, dirs, names in os.walk(root):
            dirs[:] = [d for d in dirs if d not in skip]
            paths += [Path(base) / name for name in names]
    return [p for p in paths if p.suffix in TEXT_SUFFIXES and p.is_file()]


def read(path: Path) -> str | None:
    try:
        with path.open(encoding="utf-8", newline="") as f:
            return f.read()
    except UnicodeDecodeError:
        return None


def write(path: Path, text: str) -> None:
    with path.open("w", encoding="utf-8", newline="") as f:
        f.write(text)


def new_name(p: Prd, to: Version) -> str:
    return show(to) + p.path.name[len(p.label) :]


def shift(root: Path, directory: Path, at: Version, apply: bool) -> str:
    moves = plan_shift(directory, at)
    if not moves:
        return f"{show(at)} is free. Nothing has to move."
    out = [f"{'Moving' if apply else 'Would move'}, highest first:"]
    out += [f"  {p.path.name} -> {new_name(p, to)}" for p, to in moves]

    names = {p.path.name: new_name(p, to) for p, to in moves}
    pattern = re.compile("|".join(re.escape(n) for n in names))
    # v2.2.0 and the short v2.2, but not v2.2.1 or the file names handled above
    numbers = [p.label for p, _ in moves] + [
        p.label.rsplit(".", 1)[0] for p, _ in moves if p.version[2] == 0
    ]
    mention = re.compile(rf"(?:{'|'.join(re.escape(n) for n in numbers)})(?![\d_]|\.\d)")

    links, review = [], []
    for path in text_files(root):
        text = read(path)
        if text is None:
            continue
        rel = path.relative_to(root).as_posix()
        if n := len(pattern.findall(text)):
            links.append(f"  {rel}: {n}")
        for i, line in enumerate(text.splitlines(), 1):
            if mention.search(line):
                review.append(f"  {rel}:{i}: {line.strip()[:110]}")
        if apply and n:
            write(path, pattern.sub(lambda m: names[m[0]], text))

    if apply:
        today = datetime.date.today().isoformat()
        for p, to in moves:  # highest first, so a target is always free
            text = read(p.path) or ""
            text = text.replace(p.title, p.title.replace(p.label[1:], show(to)[1:]), 1)
            head, sep, tail = text.partition("\n")
            note = f"\n> **재번호:** 구 {p.label} ({today}, {show(at)} 자리에 새 버전이 들어옴)\n"
            write(p.path, head + sep + note + tail)
            p.path.rename(p.path.with_name(new_name(p, to)))

    out.append("Links to the renamed files" + (" (updated):" if apply else ":"))
    out += links or ["  none"]
    out.append("Lines that name a moved version, for a person to judge:")
    out += review or ["  none"]
    out.append(
        "Live documents get the new number. Past records keep theirs, with one mapping line at the "
        "top. Then update the INDEX and roadmap rows, tell open branches, and log the decision."
    )
    return "\n".join(out)


# ---------------------------------------------------------------------------- cli


def main(argv: list[str] | None = None) -> int:
    for stream in (sys.stdout, sys.stderr):  # Windows consoles default to a legacy code page
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(
        prog="release_queue.py", description="PRD number = product version = release order."
    )
    parser.add_argument("--root", type=Path, default=Path.cwd(), help="repository root")
    parser.add_argument("--prd-dir", default="docs/product/prd", help="PRD folder, relative to the root")
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("check", help="exit 1 when the queue is inconsistent")
    sub.add_parser("next", help="what is released, what is next, what waits")
    p_shift = sub.add_parser("shift", help="free a number for a new version (preview by default)")
    p_shift.add_argument("--at", type=parse_version, required=True, metavar="N.N.N")
    p_shift.add_argument("--apply", action="store_true", help="make the changes")
    args = parser.parse_args(argv)

    root = args.root.resolve()
    directory = root / args.prd_dir
    if not directory.is_dir():
        print(f"{args.prd_dir} does not exist under {root}", file=sys.stderr)
        return 2
    if args.command == "check":
        problems, notes = check(root, directory)
        for note in notes:
            print(f"note: {note}")
        for problem in problems:
            print(f"error: {problem}")
        print(f"{len(managed(directory))} versions, {len(problems)} problems")
        return 1 if problems else 0
    if args.command == "next":
        print(queue(directory))
        return 0
    try:
        print(shift(root, directory, args.at, args.apply))
    except ShiftError as e:
        print(f"error: {e}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())

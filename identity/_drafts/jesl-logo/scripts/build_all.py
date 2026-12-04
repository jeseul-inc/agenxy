"""All JESL logo rounds (1-4) on one page — board-all.html, published as one artifact.

    python3 identity/_drafts/jesl-logo/scripts/build_all.py
"""
from __future__ import annotations

import re
from pathlib import Path

D = Path(__file__).resolve().parents[1]
SV = D / "svg"

ROUNDS = [
    ("r4", "4차 · agenxy와 한 가족", "2026-12-04",
     "agenxy 로고의 규칙을 그대로 가져왔다: 고른 굵기 한 줄, 둥근 끝, 45° 획, 가운데를 비우는 규칙(D = 0.24 × B), 분홍 포인트는 한 곳. 워드마크 아니면 심볼, 나란히 쓰지 않는다.",
     [("심볼", [("S1 열린 ㅅ — agenxy x의 아래 절반", "r4/r4-s1-open-sieut.svg", "sq"),
                ("S1 단색", "r4/r4-s1-open-sieut-two.svg", "sq"),
                ("S2 열린 ㅈ — 지붕 아래 열린 ㅅ", "r4/r4-s2-open-jieut.svg", "sq"),
                ("S2 두 색 (지붕 잉크)", "r4/r4-s2-open-jieut-two.svg", "sq"),
                ("S3 지붕 아래 열린 x — 제슬이 agenxy를 품다", "r4/r4-s3-roof-x.svg", "sq"),
                ("S3 두 색", "r4/r4-s3-roof-x-two.svg", "sq")]),
      ("워드마크", [("K1 제슬 단색", "r4/r4-k1-jeseul-ink.svg", "wd"),
                  ("K2 제슬 — 슬의 ㅅ만 열고 분홍", "r4/r4-k2-jeseul-open.svg", "wd"),
                  ("L1 jeseul — j 점만 분홍", "r4/r4-l1-jeseul.svg", "wd"),
                  ("L1 단색", "r4/r4-l1-jeseul-ink.svg", "wd"),
                  ("L2 jesl", "r4/r4-l2-jesl.svg", "wd")])]),
    ("r3", "3차 · ㅈ + ㅅ, 둥근 한 줄 선", "2026-11",
     "요청: ㅈ과 ㅅ 초성을 쓰되 메타 로고처럼 끊기지 않는 둥근 선. 고른 굵기, 둥근 끝, 한 번의 겹침.",
     [("심볼", [("R3-A 돌아 오르는 ㅈ", "r3-a-symbol.svg", "sq"), ("R3-B 꼬아 오르는 ㅈ", "r3-b-symbol.svg", "sq"),
                ("R3-C ㅈㅅ 한 줄", "r3-c-symbol.svg", "sq")]),
      ("록업 · 워드마크", [("R3-A 가로 (한글)", "r3-a-horizontal-ko.svg", "wd"), ("R3-B 가로 (한글)", "r3-b-horizontal-ko.svg", "wd"),
                       ("R3-C 가로 (영문)", "r3-c-horizontal-en.svg", "wd"), ("둥근 워드마크 한글", "r3-wordmark-ko.svg", "wd"),
                       ("둥근 워드마크 jeseul", "r3-wordmark-jeseul.svg", "wd")]),
      ("색", [("A 주홍 단색", "colour/r3-a-k1.svg", "sq"), ("A 먹 + 주홍", "colour/r3-a-k2.svg", "sq"),
             ("C 주홍 단색", "colour/r3-c-k1.svg", "sq"), ("C 먹 + 주홍", "colour/r3-c-k2.svg", "sq")])]),
    ("r2", "2차 · 'but why' 감성", "2026-11",
     "무리를 떠나 먼 산맥으로 혼자 걸어가는 한 마리의 분위기만 옮겼다(펭귄 그림 없음).",
     [("심볼", [("N1 다섯 번째 획", "r2-n1-symbol.svg", "sq"), ("N2 왜 — 능선 물음표", "r2-n2-symbol.svg", "sq"),
                ("N3 작은 크기 컷", "r2-n3-symbol.svg", "sq")]),
      ("록업 · 워드마크", [("N1 가로", "r2-n1-horizontal-ko.svg", "wd"), ("N2 가로", "r2-n2-horizontal-ko.svg", "wd"),
                       ("N3 제슬 ———— 지평선", "r2-n3-wordmark.svg", "wd")]),
      ("색", [("N1 D1", "colour/r2-n1-d1.svg", "sq"), ("N2 D2", "colour/r2-n2-d2.svg", "sq"), ("N3 D1", "colour/r2-n3-d1.svg", "wd")])]),
    ("r1", "1차 · 슬기를 다하라", "2026-11-25",
     "제 + 슬기. 구조적 장벽에 홀로 도전하는 기백, 옳은 방향으로의 뒷길. 단단함 · 결기 · 조용한 자신감.",
     [("심볼", [("A1 뒷길 J", "a1-symbol.svg", "sq"), ("A2 쐐기 ㅈ", "a2-symbol.svg", "sq"),
                ("C1 슬 (작은 컷)", "c1-symbol.svg", "sq"), ("C2 S 컷", "c2-symbol.svg", "sq")]),
      ("록업 · 워드마크", [("A1 가로", "a1-horizontal-ko.svg", "wd"), ("A2 가로", "a2-horizontal-ko.svg", "wd"),
                       ("C1 제슬 — 선을 지나 길이 되는 획", "c1-wordmark.svg", "wd"), ("C2 JESL", "c2-wordmark.svg", "wd")]),
      ("색", [("A1 D1 먹 · 주홍", "colour/a1-d1.svg", "sq"), ("A1 D2 심록", "colour/a1-d2.svg", "sq"),
             ("C1 D1", "colour/c1-d1.svg", "wd")])]),
]


def inline(rel: str) -> str:
    s = (SV / rel).read_text(encoding="utf-8")
    s = re.sub(r"<\?xml[^>]*>", "", s)
    s = re.sub(r"<title>.*?</title>|<desc>.*?</desc>", "", s, flags=re.S)
    return s.replace("<svg ", '<svg role="img" aria-hidden="true" ', 1).strip()


def card(label: str, rel: str, kind: str) -> str:
    return (f'<figure class="c {kind}"><div class="art">{inline(rel)}</div>'
            f'<figcaption>{label}<span>{rel.split("/")[-1]}</span></figcaption></figure>')


def section(rid, title, date, note, groups) -> str:
    gs = "".join(f'<h3>{g}</h3><div class="grid">{"".join(card(*c) for c in cards)}</div>' for g, cards in groups)
    new = '<b class="new">최신</b>' if rid == "r4" else ""
    return (f'<section id="{rid}" class="band"><header><h2>{title}{new}</h2><time>{date}</time></header>'
            f'<p class="note">{note}</p>{gs}</section>')


CSS = """
/* VOICE: a studio's proof sheet, quiet and exact
   IDEA: the drafts wall in a design studio, every round pinned in order
   PICTURE: the marks themselves on white cards, nothing else drawn
   COLOUR and TYPE: SoloSquad DESIGN.md surface + ink, the logo pink only inside the marks; system Korean sans
   LAYOUT: sticky round tabs, newest round first, symbols in squares, wordmarks wide */
:root{color-scheme:light dark;--bg:light-dark(#EEE9DF,#15161B);--ink:light-dark(#1E1C17,#ECE8DF);--mute:light-dark(#6B665C,#A39E93);--line:light-dark(#DCD6CA,#2A2C33)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif;overflow-x:clip}
.band{padding:clamp(28px,4vw,56px) max(5vw,16px);max-width:1340px;margin:auto}
.top{padding-bottom:8px}.top h1{font-size:clamp(32px,4.4vw,48px);line-height:1.05;margin:0 0 10px;text-wrap:balance;font-weight:700}
.top p{margin:0;max-width:62ch;color:var(--mute)}
nav{position:sticky;top:0;z-index:2;background:var(--bg);border-bottom:1px solid var(--line);display:flex;gap:6px;padding:10px max(5vw,16px);overflow-x:auto}
nav a{flex:none;color:var(--ink);text-decoration:none;padding:10px 16px;border-radius:999px;border:1px solid var(--line);font-size:15px;min-height:44px;display:flex;align-items:center}
nav a:hover,nav a:focus-visible{background:var(--ink);color:var(--bg);outline:none}
header{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap}h2{font-size:28px;line-height:1.15;margin:0}
time{color:var(--mute);font-size:14px}.new{font-size:13px;font-weight:600;margin-left:10px;padding:3px 9px;border-radius:999px;background:#E01FAE;color:#fff;vertical-align:middle}
.note{max-width:70ch;margin:8px 0 4px}
h3{font-size:16px;margin:26px 0 10px;color:var(--mute);font-weight:600}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr));gap:14px}
.c{margin:0;background:#fff;border-radius:14px;overflow:hidden;border:1px solid var(--line)}
.c.wd{grid-column:span 2}@media(max-width:520px){.c.wd{grid-column:auto}}
.art{display:flex;align-items:center;justify-content:center;padding:22px;aspect-ratio:1}.wd .art{aspect-ratio:2.2}
.art svg{width:100%;height:100%;max-height:200px}
figcaption{padding:10px 14px 12px;font-size:14px;color:#1E1C17;border-top:1px solid #EEE9DF}
figcaption span{display:block;font-size:13px;color:#8A857B}
section+section{border-top:1px solid var(--line)}
"""


def main() -> None:
    nav = "".join(f'<a href="#{r[0]}">{r[1].split(" · ")[0]}</a>' for r in ROUNDS)
    body = "".join(section(*r) for r in ROUNDS)
    html = (f'<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>제슬 로고 시안</title>'
            f'<style>{CSS}</style></head><body>'
            f'<div class="band top"><h1>제슬 로고 시안 1~4차</h1><p>주식회사 제슬(JESL) 로고 탐색 기록. 4차가 최신이고 agenxy 로고와 한 가족으로 맞췄다. '
            f'모든 형태는 코드로 직접 그린 벡터이며 폰트를 쓰지 않았다. 상표 조사는 아직 하지 않았다.</p></div>'
            f'<nav aria-label="라운드">{nav}</nav>{body}</body></html>')
    (D / "board-all.html").write_text(html, encoding="utf-8")
    print("board-all.html", len(html) // 1024, "KB")


if __name__ == "__main__":
    main()

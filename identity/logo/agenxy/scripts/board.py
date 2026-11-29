"""Kit test sheet: the site header at real size (light · dark), 16/32/64 px, every colouring, the icons.

    python3 identity/logo/agenxy/scripts/board.py        # -> tests/board.html (offline, one file)
    python3 skills/logo-design/scripts/render_png.py identity/logo/agenxy/tests/board.html \
        -o identity/logo/agenxy/tests/kit-board.png --width 1400 --height 2200
"""

from __future__ import annotations

import base64
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SVG = ROOT / "svg"
WEB = ROOT / "web"
LIGHT = {"bg": "#EEE9DF", "surface": "#FBF9F4", "ink": "#1E1C17", "ink2": "#575143", "line": "#DCD5C6", "accent": "#2867D0"}
DARK = {"bg": "#15161B", "surface": "#1E1F26", "ink": "#ECE8DF", "ink2": "#B7B2A6", "line": "#34353F", "accent": "#7FA6F5"}


def svg(name: str, h: float | None = None, w: float | None = None) -> str:
    raw = (SVG / f"{name}.svg").read_text(encoding="utf-8")
    raw = re.sub(r"<desc>.*?</desc>", "", raw)
    size = (f' height="{h:g}"' if h else "") + (f' width="{w:g}"' if w else "")
    return raw.replace("<svg ", f'<svg{size} ', 1).strip()


def header_mark(h: float, body: str, point: str) -> str:
    d = json.loads((WEB / "brand-mark.json").read_text(encoding="utf-8"))
    return (f'<svg height="{h:g}" viewBox="{d["viewBox"]}" role="img"><path fill="{body}" d="{d["body"]}"/>'
            f'<path fill="{point}" d="{d["point"]}"/></svg>')


def png(name: str, size: int) -> str:
    b64 = base64.b64encode((WEB / name).read_bytes()).decode()
    return f'<img src="data:image/png;base64,{b64}" width="{size}" height="{size}" alt="">'


def header(theme: dict, point: str, label: str) -> str:
    return f"""
<div class="hdr" style="background:{theme['bg']};color:{theme['ink']}">
  <span class="brand">{header_mark(24, theme['ink'], point)}</span>
  <span class="acts"><span class="sel" style="border-color:{theme['line']};background:{theme['surface']}">한국어</span>
  <span class="btn" style="background:{theme['accent']};color:{theme['bg']}">데모 보기</span>
  <span class="sel" style="border-color:{theme['line']};background:{theme['surface']}">로그인</span></span>
  <span class="cap" style="color:{theme['ink2']}">{label}</span>
</div>"""


def row(title: str, cells: list[tuple[str, str, str]]) -> str:
    inner = "".join(f'<figure style="background:{bg}">{art}<figcaption>{cap}</figcaption></figure>' for art, bg, cap in cells)
    return f"<h2>{title}</h2><div class=row>{inner}</div>"


def main() -> None:
    lt, dk = LIGHT, DARK
    fav = []
    for s in (16, 32, 64):
        fav.append((svg("agenxy-symbol-small-pink", s, s), lt["bg"], f"{s}px 라이트 · small"))
        fav.append((svg("agenxy-symbol-small-pink-dark", s, s), dk["bg"], f"{s}px 다크 · small"))
    fav.append((png("favicon-16.png", 16) + " " + png("favicon-32.png", 32), "#FFFFFF", "favicon PNG 16 · 32 (1:1)"))
    fav.append((png("apple-touch-icon.png", 90), lt["bg"], "apple-touch 180 (½)"))

    small = [
        (svg("agenxy-wordmark-pink", 20), lt["bg"], "보통 컷 20px — x 가 흐림"),
        (svg("agenxy-wordmark-small-pink", 20), lt["bg"], "작은 컷 20px"),
        (svg("agenxy-wordmark-small-pink-dark", 20), dk["bg"], "작은 컷 20px 다크"),
        (svg("agenxy-wordmark-pink", 14), lt["bg"], "보통 컷 14px"),
        (svg("agenxy-wordmark-small-pink", 14), lt["bg"], "작은 컷 14px (최소)"),
    ]
    marks = []
    for c, bg in (("pink", lt["surface"]), ("pink-dark", dk["bg"]), ("ink", "#FFFFFF"), ("black", "#FFFFFF"), ("white", "#000000")):
        marks.append((svg(f"agenxy-wordmark-{c}", 56), bg, f"wordmark · {c}"))
    lock = []
    for c, bg in (("pink", lt["surface"]), ("pink-dark", dk["bg"]), ("ink", "#FFFFFF"), ("white", "#E01FAE")):
        lock.append((svg(f"agenxy-horizontal-{c}", 64), bg, f"horizontal · {c}"))
    syms = []
    for c, bg in (("pink", lt["surface"]), ("pink-dark", dk["bg"]), ("ink", "#FFFFFF"), ("black", "#FFFFFF"), ("white", "#E01FAE")):
        syms.append((svg(f"agenxy-symbol-{c}", 96, 96), bg, f"symbol · {c}"))

    html = f"""<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>agenxy logo kit</title>
<style>
body{{margin:0;padding:32px 40px;background:#FBF9F4;color:#1E1C17;font:14px/1.5 -apple-system,'Apple SD Gothic Neo',sans-serif}}
h1{{font-size:22px;margin:0 0 4px}} h2{{font-size:15px;margin:28px 0 10px}} p.lead{{margin:0;color:#575143}}
.hdr{{display:flex;align-items:center;justify-content:space-between;height:64px;padding:0 28px;border-radius:10px;margin:0 0 10px;position:relative}}
.brand{{display:flex;align-items:center}} .acts{{display:flex;gap:12px;align-items:center;font-size:14px}}
.sel{{border:1px solid;border-radius:8px;padding:6px 12px}} .btn{{border-radius:8px;padding:7px 14px;font-weight:600}}
.cap{{position:absolute;left:28px;bottom:-1px;font-size:11px}}
.row{{display:flex;flex-wrap:wrap;gap:10px}}
figure{{margin:0;padding:18px 20px 10px;border-radius:10px;border:1px solid #DCD5C6;display:flex;flex-direction:column;align-items:flex-start;gap:10px;min-width:120px}}
figcaption{{font-size:11px;color:#8A8371}} img{{image-rendering:pixelated}}
</style></head><body>
<h1>agenxy — 로고 키트 테스트 (A 열린 x · 2026-11-30)</h1>
<p class="lead">포인트 = x(심볼) 하나만 분홍 — DESIGN.md --cheek #E01FAE(라이트) / #F25CC8(다크). 나머지는 --ink 한 색. 헤더는 실제 크기(높이 24px, 작은 컷).</p>
<h2>랜딩 머리줄 — 실제 크기</h2>
{header(lt, "#E01FAE", "라이트 · --bg #EEE9DF · x #E01FAE")}
{header(dk, "#F25CC8", "다크 · --bg #15161B · x #F25CC8")}
{row("작은 크기 — 컷 고르기", small)}
{row("파비콘 · 앱 아이콘 — 16 / 32 / 64px", fav)}
{row("워드마크 — 색 다섯 가지", marks)}
{row("가로 록업 — 포인트는 심볼 하나", lock)}
{row("심볼", syms)}
</body></html>
"""
    out = ROOT / "tests"
    out.mkdir(exist_ok=True)
    (out / "board.html").write_text(html, encoding="utf-8")
    print("wrote", out / "board.html")


if __name__ == "__main__":
    main()

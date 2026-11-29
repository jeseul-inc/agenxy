"""Kit test sheet: the site header at real size (light · dark), 16/32/64 px, every colouring, the icons.

    python3 identity/logo/agenxy/scripts/board.py        # -> tests/board.html (offline, one file)
    python3 skills/logo-design/scripts/render_png.py identity/logo/agenxy/tests/board.html \
        -o identity/logo/agenxy/tests/kit-board.png --width 1400 --height 2200
"""

from __future__ import annotations

import base64
import sys
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(Path(__file__).resolve().parent))
import kit  # noqa: E402
SVG = ROOT / "svg"
WEB = ROOT / "web"
LIGHT = {"bg": "#EEE9DF", "surface": "#FBF9F4", "ink": "#1E1C17", "ink2": "#575143", "line": "#DCD5C6", "accent": "#2867D0"}
DARK = {"bg": "#15161B", "surface": "#1E1F26", "ink": "#ECE8DF", "ink2": "#B7B2A6", "line": "#34353F", "accent": "#7FA6F5"}


def svg(name: str, h: float | None = None, w: float | None = None) -> str:
    raw = (SVG / f"{name}.svg").read_text(encoding="utf-8")
    raw = re.sub(r"<desc>.*?</desc>", "", raw)
    size = (f' height="{h:g}"' if h else "") + (f' width="{w:g}"' if w else "")
    return raw.replace("<svg ", f'<svg{size} ', 1).strip()


def sym_inline(t: float, inner: float, px: int, fill: str) -> str:
    """A symbol drawn on the fly (for the before/after row) — same geometry as kit.symbol."""
    body = "".join(f'<path d="{d}"/>' for d in kit.symbol(t, inner, ref_t=t))
    return f'<svg width="{px}" height="{px}" viewBox="0 0 256 256"><g fill="{fill}">{body}</g></svg>'


def stroke(t: float, inner: float) -> float:
    """Drawn stroke width on the 256 canvas (twice the round cap's radius)."""
    import re as _re
    return 2 * float(_re.search(r"A([0-9.]+) ", kit.symbol(t, inner, ref_t=t)[0]).group(1))


def img(name: str, px: int, style: str = "") -> str:
    b64 = base64.b64encode((WEB / name).read_bytes()).decode()
    return f'<img src="data:image/png;base64,{b64}" width="{px}" height="{px}" style="{style}" alt="">'


def svg_raw(path: Path, px: int) -> str:
    """As an <img>: favicon.svg carries its own <style>, which would leak into the page if inlined."""
    b64 = base64.b64encode(path.read_bytes()).decode()
    return f'<img src="data:image/svg+xml;base64,{b64}" width="{px}" height="{px}" alt="">'



def zoom_png(name: str, size: int, k: int, bg: str) -> str:
    b64 = base64.b64encode(name.read_bytes() if isinstance(name, Path) else (WEB / name).read_bytes()).decode()
    return (f'<img src="data:image/png;base64,{b64}" width="{size * k}" height="{size * k}" '
            f'style="background:{bg};image-rendering:pixelated" alt="">')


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
    before = ROOT / "tests" / "before"
    for n in (16, 32, 48):
        old = before / f"favicon-{n}-2026-11-30b.png"
        fav.append((zoom_png(old, n, 1, lt["bg"]) + " " + zoom_png(old, n, 1, dk["bg"]) + "<br>" + zoom_png(old, n, 128 // n, "#FFFFFF"),
                    "#FFFFFF", f"이전 {n}px — 실제 · ×{128 // n}"))
        fav.append((zoom_png(f"favicon-{n}.png", n, 1, lt["bg"]) + " " + zoom_png(f"favicon-{n}.png", n, 1, dk["bg"]) + "<br>"
                    + zoom_png(f"favicon-{n}.png", n, 128 // n, "#FFFFFF"), "#FFFFFF", f"새 {n}px 컷 — 실제 · ×{128 // n}"))
    icons = [(img("apple-touch-icon.png", 90), lt["bg"], "apple-touch 180 (½) — --surface 바탕"),
             (img("icon-dark-512.png", 90), lt["bg"], "다크 512 — 어두운 바탕"),
             (img("maskable-512.png", 90, "border-radius:50%"), lt["bg"], "maskable — 원으로 잘림"),
             (svg_raw(WEB / "favicon.svg", 32), lt["bg"], "favicon.svg 라이트"),
             (svg_raw(WEB / "favicon.svg", 32), dk["bg"], "favicon.svg — 다크 모드면 #F25CC8")]
    ba = []
    for label, t, ts in (("전", kit.T_SYM_OLD, kit.T_SYM_SMALL_OLD), ("후", kit.T_SYM, kit.T_SYM_SMALL)):
        ba.append((sym_inline(t, 168, 96, "#E01FAE"), lt["surface"], f"{label} · 심볼 획 {stroke(t, 168):.1f}/256"))
        ba.append((" ".join(sym_inline(ts, 176, n, "#E01FAE") for n in (16, 32, 64)), lt["bg"], f"{label} · small 획 {stroke(ts, 176):.1f}/256 — 16/32/64"))
        ba.append((" ".join(sym_inline(ts, 176, n, "#F25CC8") for n in (16, 32, 64)), dk["bg"], f"{label} · small 다크"))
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
    syms = []
    for c, bg in (("pink", lt["surface"]), ("pink-dark", dk["bg"]), ("ink", "#FFFFFF"), ("black", "#FFFFFF"), ("white", "#15161B")):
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
<p class="lead">심볼과 워드마크는 나란히 쓰지 않는다 — 둘 중 하나만. 포인트 = x(심볼) 하나만 분홍 — DESIGN.md --cheek #E01FAE(라이트) / #F25CC8(다크). 나머지는 --ink 한 색. 헤더는 실제 크기(높이 24px, 작은 컷).</p>
<h2>랜딩 머리줄 — 실제 크기</h2>
{header(lt, "#E01FAE", "라이트 · --bg #EEE9DF · x #E01FAE")}
{header(dk, "#F25CC8", "다크 · --bg #15161B · x #F25CC8")}
{row("심볼 굵기 전 → 후 (2026-11-30 얇게, 획 = 256 캔버스 기준 단위)", ba)}
{row("작은 크기 — 컷 고르기", small)}
{row("파비콘 이전 → 새 컷 (16 · 32 · 48px, 크기마다 따로 그림)", fav)}
{row("앱 아이콘 — 분홍 타일 없음, 중립 바탕 위 분홍 x", icons)}
{row("워드마크 — 색 다섯 가지", marks)}
{row("심볼", syms)}
</body></html>
"""
    out = ROOT / "tests"
    out.mkdir(exist_ok=True)
    (out / "board.html").write_text(html, encoding="utf-8")
    print("wrote", out / "board.html")


if __name__ == "__main__":
    main()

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
import icons  # noqa: E402
import kit  # noqa: E402
import letters as L  # noqa: E402
import xrule  # noqa: E402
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


X_H = 88  # every x in the consistency row is drawn at this height


def kit_x(t: float, gap_k: float | None, fill: str) -> str:
    """The kit's x alone (wordmark / symbol geometry), cropped to its outer box."""
    shapes = kit.x_open(t, gap_k=gap_k)
    x0, y0, x1, y1 = L.shapes_bbox(shapes, t)
    body = "".join(f'<path d="{d}"/>' for d in L.shapes_to_paths(shapes, t))
    return (f'<svg height="{X_H}" width="{X_H}" viewBox="{x0:g} {L.F - y1:g} {x1 - x0:g} {y1 - y0:g}">'
            f'<g fill="{fill}">{body}</g></svg>')


def kit_hole(t: float, gap_k: float | None) -> float:
    g = t * gap_k if gap_k is not None else xrule.inner_from_centre(100 + t, t)
    return xrule.hole_ratio(100 + t, t, g)


def icon_x(n: float, s: float, m: float, k: float, fill: str) -> str:
    body = "".join(f'<path d="{d}"/>' for d in icons.x_paths(n, s, m, k))
    return f'<svg height="{X_H}" width="{X_H}" viewBox="{m:g} {m:g} {n - 2 * m:g} {n - 2 * m:g}"><g fill="{fill}">{body}</g></svg>'


def png_x(path: Path, n: int, m: float) -> str:
    """A favicon PNG, cropped to the x's box and blown up with hard pixels (the hinting as drawn)."""
    b64 = base64.b64encode(path.read_bytes()).decode()
    z = X_H / (n - 2 * m)
    return (f'<span style="display:inline-block;width:{X_H}px;height:{X_H}px;overflow:hidden;background:#fff">'
            f'<img src="data:image/png;base64,{b64}" width="{n * z:g}" height="{n * z:g}" '
            f'style="margin:{-m * z:g}px 0 0 {-m * z:g}px;image-rendering:pixelated" alt=""></span>')


def consistency(lt: dict, dk: dict) -> tuple[list, str]:
    """Every x before -> after at one height, plus the measured D/B."""
    cells, rows = [], []
    thin = kit.THIN_DARK
    kits = [
        ("워드마크 보통", kit.T_REG, kit.X_GAP_OLD, "#E01FAE", lt["surface"]),
        ("워드마크 작은 컷", kit.T_SMALL, kit.X_GAP_OLD, "#E01FAE", lt["surface"]),
        ("워드마크 보통 · pink-dark/white(-6 %)", kit.T_REG * thin, kit.X_GAP_OLD, "#F25CC8", dk["bg"]),
        ("워드마크 작은 컷 · -6 %", kit.T_SMALL * thin, kit.X_GAP_OLD, "#F25CC8", dk["bg"]),
        ("심볼 보통", kit.T_SYM, kit.SYM_GAP_OLD, "#E01FAE", lt["surface"]),
        ("심볼 작은 컷", kit.T_SYM_SMALL, kit.SYM_GAP_OLD, "#E01FAE", lt["surface"]),
        ("심볼 보통 · -6 %", kit.T_SYM * thin, kit.SYM_GAP_OLD, "#F25CC8", dk["bg"]),
        ("심볼 작은 컷 · -6 %", kit.T_SYM_SMALL * thin, kit.SYM_GAP_OLD, "#F25CC8", dk["bg"]),
    ]
    for name, t, g_old, fill, bg in kits:
        a, b = kit_hole(t, g_old), kit_hole(t, None)
        cells.append((kit_x(t, g_old, fill) + " → " + kit_x(t, None, fill), bg, f"{name} — D/B {a:.3f} → {b:.3f}"))
        rows.append((name, a, b))
    before = ROOT / "tests" / "before"
    for n, (s, m) in icons.CUTS.items():
        s_old, m_old, k_old = icons.CUTS_OLD[n]
        k_new = icons.k_for(n, s, m, icons.SNAP)
        a, b = icons.hole_of(n, s_old, m_old, k_old), icons.hole_of(n, s, m, k_new)
        cells.append((png_x(before / f"favicon-{n}-2026-11-30c.png", n, m_old) + " → " + png_x(WEB / f"favicon-{n}.png", n, m),
                      "#FFFFFF", f"파비콘 {n}px (PNG, 픽셀 그대로) — D/B {a:.3f} → {b:.3f}"))
        rows.append((f"파비콘 {n}px", a, b))
    for name, spec, k_old in (("앱 아이콘", icons.TILE, icons.TILE_K_OLD), ("maskable", icons.MASKABLE, icons.MASKABLE_K_OLD)):
        s, m = spec["stroke"] * 512, spec["margin"] * 512
        k_new = icons.k_for(512, s, m)
        a, b = icons.hole_of(512, s, m, k_old * 512), icons.hole_of(512, s, m, k_new)
        cells.append((icon_x(512, s, m, k_old * 512, "#E01FAE") + " → " + icon_x(512, s, m, k_new, "#E01FAE"),
                      lt["surface"], f"{name} — D/B {a:.3f} → {b:.3f}"))
        rows.append((name, a, b))
    table = "".join(f"<tr><td>{n}</td><td>{a:.3f}</td><td>{b:.3f}</td><td>{round((b / xrule.HOLE - 1) * 100, 1) + 0.0:+.1f} %</td></tr>"
                    for n, a, b in rows)
    real = (f'{img("favicon-16.png", 16)} {img("favicon-32.png", 32)} {img("favicon-48.png", 48)} '
            f'{svg("agenxy-symbol-pink", 32, 32)} {header_mark(24, lt["ink"], "#E01FAE")}')
    cells.append((real, lt["bg"], "실제 크기 — 파비콘 16 · 32 · 48 · 심볼 32 · 워드마크 24"))
    tbl = (f'<table class="t"><tr><th>변형</th><th>전 D/B</th><th>후 D/B</th><th>규칙 {xrule.HOLE} 대비</th></tr>{table}</table>')
    return cells, tbl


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
    icon_cells = [(img("apple-touch-icon.png", 90), lt["bg"], "apple-touch 180 (½) — --surface 바탕"),
             (img("icon-dark-512.png", 90), lt["bg"], "다크 512 — 어두운 바탕"),
             (img("maskable-512.png", 90, "border-radius:50%"), lt["bg"], "maskable — 원으로 잘림"),
             (svg_raw(WEB / "favicon.svg", 32), lt["bg"], "favicon.svg 라이트"),
             (svg_raw(WEB / "favicon.svg", 32), dk["bg"], "favicon.svg — 다크 모드면 #F25CC8")]
    xc, xtable = consistency(lt, dk)
    pad = []
    before = ROOT / "tests" / "before"
    for n, (s_new, m_new) in icons.CUTS.items():
        s_old, m_old = icons.CUTS_PAD_OLD[n]
        z = 128 // n
        for label, src, m in (("전", before / f"favicon-{n}-2026-11-30d.png", m_old), ("후", WEB / f"favicon-{n}.png", m_new)):
            pad.append((f'<span style="display:inline-flex;outline:1px solid #DCD5C6">{zoom_png(src, n, z, "#FFFFFF")}</span>'
                        + "<br>" + zoom_png(src, n, 1, lt["bg"]) + " " + zoom_png(src, n, 1, dk["bg"]),
                        "#FFFFFF", f"{label} {n}px — 여백 {m:g}px ({m / n * 100:.1f} %) · ×{z} · 실제"))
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
figure{{color:#8A8371}} figcaption{{font-size:11px;color:#8A8371}} img{{image-rendering:pixelated}} table.t{{border-collapse:collapse;margin:10px 0;font-size:12px}} table.t td,table.t th{{border:1px solid #DCD5C6;padding:3px 10px;text-align:right}} table.t td:first-child,table.t th:first-child{{text-align:left}}
</style></head><body>
<h1>agenxy — 로고 키트 테스트 (A 열린 x · 2026-11-30)</h1>
<p class="lead">심볼과 워드마크는 나란히 쓰지 않는다 — 둘 중 하나만. 포인트 = x(심볼) 하나만 분홍 — DESIGN.md --cheek #E01FAE(라이트) / #F25CC8(다크). 나머지는 --ink 한 색. 헤더는 실제 크기(높이 24px, 작은 컷).</p>
<h2>랜딩 머리줄 — 실제 크기</h2>
{header(lt, "#E01FAE", "라이트 · --bg #EEE9DF · x #E01FAE")}
{header(dk, "#F25CC8", "다크 · --bg #15161B · x #F25CC8")}
{row("파비콘 패딩 전 → 후 (한 변의 약 8 %)", pad)}
{row(f"x 일관성 — 가운데 빈 자리 D = {xrule.HOLE} × x 바깥 폭, 모든 변형 같은 높이 (전 → 후)", xc)}
{xtable}
{row("심볼 굵기 전 → 후 (2026-11-30 얇게, 획 = 256 캔버스 기준 단위)", ba)}
{row("작은 크기 — 컷 고르기", small)}
{row("파비콘 이전 → 새 컷 (16 · 32 · 48px, 크기마다 따로 그림)", fav)}
{row("앱 아이콘 — 분홍 타일 없음, 중립 바탕 위 분홍 x", icon_cells)}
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

"""agenxy web icons (2026-11-30, round 3): a slender open x drawn per pixel size — no pink tile.

    python3 identity/logo/agenxy/scripts/icons.py      # -> web/ (svg sources, PNGs, favicon.ico, manifest, head snippet)

User: "앱 아이콘, 파비콘에서 분홍 배경에 흰색은 없는걸로 해 … 파비콘에서 여전히 x 라인 두껍고, x가 짧고 뚱뚱해보임".
So: the x is pink (#E01FAE light, #F25CC8 dark) on nothing (favicons) or on a neutral tile (#FBF9F4,
DESIGN.md --surface) where an opaque ground is required (apple-touch, 192/512, maskable). The arms run
almost to the canvas edge, the stroke is thin, and each favicon size has its own cut so the caps and
the open centre land on the pixel grid symmetrically (16 · 32 · 48).
"""

from __future__ import annotations

import json
import math
import subprocess
import sys
import tempfile
from pathlib import Path

import xrule

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "web"
SKILL = ROOT.parents[2] / "skills" / "logo-design" / "scripts"
PINK, PINK_DARK, SURFACE = "#E01FAE", "#F25CC8", "#FBF9F4"

# size: (stroke, margin) in px — margin = canvas edge to the outer cap's edge. The centre opening
# follows xrule (D = HOLE x B, B = n - 2 margin); on the favicons the inner cap is snapped to 1/8 px.
# Padding (2026-11-30 — user: "파비콘에서 패딩 조금 있어도 될듯"): about 8 % of the side, picked from
# 3 / 8 / 9.5 % candidates at real size and zoomed — at 9.5 % the 16 px stroke falls to 1.5 px and blurs.
# The stroke keeps its share of the x's width (B) from the cut before (16: 0.117 · 32: 0.092 · 48: 0.083).
CUTS = {
    16: (1.625, 1.25),
    32: (2.5, 2.5),
    48: (3.375, 4.0),
}
CUTS_PAD_OLD = {16: (1.75, 0.5), 32: (2.75, 1.0), 48: (3.75, 1.5)}  # board only
SNAP = 0.125
# large icons on a tile, as fractions of the canvas
TILE = {"stroke": 0.062, "margin": 0.22}
MASKABLE = {"stroke": 0.055, "margin": 0.3}  # inside the 80 % safe circle
# before xrule (board only): k = centre to the inner cap's centre along each axis
CUTS_OLD = {16: (1.75, 0.5, 2.0), 32: (2.75, 1.0, 3.75), 48: (3.75, 1.5, 5.5)}
TILE_K_OLD, MASKABLE_K_OLD = 0.105, 0.09


def k_for(n: float, stroke: float, margin: float, snap: float = 0) -> float:
    k = xrule.axis_k(n - 2 * margin, stroke)
    return round(k / snap) * snap if snap else k


def hole_of(n: float, stroke: float, margin: float, k: float) -> float:
    """D / B actually drawn."""
    return xrule.hole_ratio(n - 2 * margin, stroke, k * math.sqrt(2))


def f(v: float) -> str:
    s = f"{v:.3f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


def capsule(x0: float, y0: float, x1: float, y1: float, r: float) -> str:
    a = math.atan2(y1 - y0, x1 - x0)
    nx, ny = -math.sin(a) * r, math.cos(a) * r
    return (f"M{f(x0 + nx)} {f(y0 + ny)} L{f(x1 + nx)} {f(y1 + ny)} "
            f"A{f(r)} {f(r)} 0 0 0 {f(x1 - nx)} {f(y1 - ny)} L{f(x0 - nx)} {f(y0 - ny)} "
            f"A{f(r)} {f(r)} 0 0 0 {f(x0 + nx)} {f(y0 + ny)} Z")


def x_paths(n: float, stroke: float, margin: float, k: float, ox: float = 0, oy: float = 0) -> list[str]:
    r = stroke / 2
    c = n / 2
    o = margin + r  # outer cap centre, from the edge
    out = []
    for sx, sy in ((-1, -1), (1, -1), (-1, 1), (1, 1)):
        out.append(capsule(ox + c + sx * (c - o), oy + c + sy * (c - o), ox + c + sx * k, oy + c + sy * k, r))
    return out


def arm(n: float, stroke: float, margin: float, k: float) -> float:
    """Centre-line length of one arm, as a share of the canvas side."""
    return ((n / 2 - margin - stroke / 2) - k) * math.sqrt(2) / n


def svg_doc(n: float, paths: list[str], fill: str, bg: str | None = None, adaptive: bool = False, rx: float = 0) -> str:
    style = (f"<style>path{{fill:{PINK}}}@media (prefers-color-scheme:dark){{path{{fill:{PINK_DARK}}}}}</style>"
             if adaptive else "")
    tile = f'<rect width="{f(n)}" height="{f(n)}" rx="{f(rx)}" fill="{bg}"/>' if bg else ""
    body = "".join(f'<path d="{d}"/>' for d in paths)
    g = body if adaptive else f'<g fill="{fill}">{body}</g>'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(n)} {f(n)}"><title>agenxy</title>'
            f"{style}{tile}{g}</svg>\n")


def render(svg: Path, png: Path, size: int) -> None:
    subprocess.run([sys.executable, str(SKILL / "render_png.py"), str(svg), "-o", str(png), "--size", str(size),
                    "--padding", "0"], check=True, capture_output=True)


def main() -> None:
    WEB.mkdir(exist_ok=True)
    for old in ("agenxy-app-icon.svg", "agenxy-square.svg", "agenxy-favicon.svg"):
        (WEB / old).unlink(missing_ok=True)
    src = WEB / "src"
    src.mkdir(exist_ok=True)
    # favicons: one cut per pixel size, transparent
    for n, (s, m) in CUTS.items():
        (src / f"favicon-{n}.svg").write_text(svg_doc(n, x_paths(n, s, m, k_for(n, s, m, SNAP)), PINK), encoding="utf-8")
    # favicon.svg = the 16 px cut (tabs draw it at 16, or 32 on a 2x screen), pink follows the colour scheme
    (WEB / "favicon.svg").write_text(svg_doc(16, x_paths(16, *CUTS[16], k_for(16, *CUTS[16], SNAP)), PINK, adaptive=True), encoding="utf-8")
    t = TILE
    (src / "app-icon.svg").write_text(
        svg_doc(512, x_paths(512, t["stroke"] * 512, t["margin"] * 512, k_for(512, t["stroke"] * 512, t["margin"] * 512)), PINK, bg=SURFACE), encoding="utf-8")
    (src / "app-icon-dark.svg").write_text(
        svg_doc(512, x_paths(512, t["stroke"] * 512, t["margin"] * 512, k_for(512, t["stroke"] * 512, t["margin"] * 512)), PINK_DARK, bg="#15161B"),
        encoding="utf-8")
    mk = MASKABLE
    (src / "maskable.svg").write_text(
        svg_doc(512, x_paths(512, mk["stroke"] * 512, mk["margin"] * 512, k_for(512, mk["stroke"] * 512, mk["margin"] * 512)), PINK, bg=SURFACE),
        encoding="utf-8")

    for n in CUTS:
        render(src / f"favicon-{n}.svg", WEB / f"favicon-{n}.png", n)
    for name, size in (("apple-touch-icon", 180), ("icon-192", 192), ("icon-512", 512)):
        render(src / "app-icon.svg", WEB / f"{name}.png", size)
    render(src / "app-icon-dark.svg", WEB / "icon-dark-512.png", 512)
    render(src / "maskable.svg", WEB / "maskable-512.png", 512)
    sys.path.insert(0, str(SKILL))
    import render_png  # noqa: E402

    render_png.write_ico([str(WEB / f"favicon-{n}.png") for n in CUTS], str(WEB / "favicon.ico"))

    manifest = {
        "name": "agenxy",
        "icons": [
            {"src": "/icon-192.png", "sizes": "192x192", "type": "image/png"},
            {"src": "/icon-512.png", "sizes": "512x512", "type": "image/png"},
            {"src": "/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
        ],
        "theme_color": "#EEE9DF",
        "background_color": SURFACE,
        "display": "standalone",
    }
    (WEB / "site.webmanifest").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    (WEB / "head-snippet.html").write_text(
        '<link rel="icon" href="/favicon.ico" sizes="48x48">\n'
        '<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n'
        '<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n'
        '<link rel="manifest" href="/site.webmanifest">\n'
        '<meta name="theme-color" content="#EEE9DF" media="(prefers-color-scheme: light)">\n'
        '<meta name="theme-color" content="#15161B" media="(prefers-color-scheme: dark)">\n',
        encoding="utf-8",
    )
    for n, (s, m) in CUTS.items():
        k = k_for(n, s, m, SNAP)
        print(f"{n}px: stroke {s}px, arm {arm(n, s, m, k):.2f} of the side, hole D/B {hole_of(n, s, m, k):.3f}")
    print("wrote", WEB)


if __name__ == "__main__":
    main()

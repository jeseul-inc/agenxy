"""JESL round 4 (2026-12-04) — a parent mark in the same family as agenxy (open x).

User: "agenxy와 한 가족". Shared rules taken from identity/logo/agenxy/: monoline, round caps,
straight strokes on 45-degree diagonals, the open centre D = 0.24 x B (xrule.HOLE), one point
colour (#E01FAE) on one part only, wordmark OR symbol (never side by side).

    python3 identity/_drafts/jesl-logo/scripts/draw_round4.py     # -> svg/r4/
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[2] / "logo" / "agenxy" / "scripts"))
import letters as L  # noqa: E402
import xrule  # noqa: E402
from geom import f as fmt  # noqa: E402
from geom import move  # noqa: E402
from pen import Pen  # noqa: E402

OUT = HERE.parent / "svg" / "r4"
S = L.S
INK, PINK = "#1E1C17", "#E01FAE"
T = 8.0       # agenxy regular stroke on X = 100
X = L.X
ASC = 150.0   # ascender (l)
DESC = 52.0


# ---------------------------------------------------------------- open strokes (the family's centre rule)

def open_legs(cx: float, cy: float, half: float, t: float, corners: str, half_y: float | None = None) -> list[tuple]:
    """Strokes from the corners of a square (centre cx, cy, half side `half`) towards its centre,
    stopping on the xrule circle. corners: any of 'bl br tl tr'."""
    hy = half if half_y is None else half_y
    b = 2 * half + t
    g = xrule.inner_from_centre(b, t)
    d = math.hypot(half, hy)
    pts = {"bl": (-1, -1), "br": (1, -1), "tl": (-1, 1), "tr": (1, 1)}
    out = []
    for k in corners.split():
        sx, sy = pts[k]
        x0, y0 = cx + sx * half, cy + sy * hy
        h = math.degrees(math.atan2(cy - y0, cx - x0))
        out.append(S(Pen(x0, y0, h).line(d - g)))
    return out


# ---------------------------------------------------------------- latin lowercase (round family of agenxy)

R = X / 2


def g_j(dot_point: bool = True) -> list[tuple]:
    r = 26.0
    return [S(Pen(r, X, 270).line(X + DESC - r).arc(r, -90).line(8)), ("dot", r, X + 34, T * 0.95)]


def g_s(w: float = 74.0) -> list[tuple]:
    r = X / 4
    p = Pen(w - 6, X, 180).line(w - 6 - r).arc(r, 180).line(w - 2 * r).arc(r, -180).line(w - r - 6)
    return [S(p)]


def g_u() -> list[tuple]:
    return [S(Pen(0, X, 270).line(X - R).arc(R, 180).line(X - R)), S(Pen(X, R, 270).line(R))]


def g_l() -> list[tuple]:
    return [S(Pen(0, ASC, 270).line(ASC))]


def g_x_open() -> list[tuple]:
    return open_legs(R, R, R, T, "bl br tl tr")


def g_v_open() -> list[tuple]:
    """the bottom half of the open x — an upside-down v (ㅅ)."""
    return open_legs(R, X, R, T, "bl br")


# ---------------------------------------------------------------- hangul 제슬, hand-built on a 0..140 box

H = 140.0
TK = 8.5  # hangul stroke (close to agenxy 8 on x-height 100)


def k_je(open_s: bool) -> list[tuple]:
    """제 = ㅈ (bar + ㅅ) + ㅔ."""
    w = 78.0
    sh = []
    sh.append(S(Pen(0, H - 8, 0).line(w)))                      # ㅈ bar
    apex = (w / 2, H - 8)
    half = w / 2
    drop = apex[1] - 4                                          # legs reach the baseline (steeper than 45)
    if open_s:
        sh += open_legs(apex[0], apex[1], half - 2, TK, "bl br", half_y=drop)
    else:
        for sx in (-1, 1):
            sh.append(S(Pen(*apex, math.degrees(math.atan2(-drop, sx * (half - 2)))).line(math.hypot(half - 2, drop))))
    sh.append(S(Pen(w + 8, H / 2 + 4, 0).line(22)))               # ㅔ short bar
    sh.append(S(Pen(w + 30, 20, 90).line(H - 34)))               # ㅔ inner stem
    sh.append(S(Pen(w + 58, 0, 90).line(H)))                     # ㅔ outer stem
    return sh


def k_seul(open_s: bool) -> list[tuple]:
    """슬 = ㅅ (top) + ㅡ + ㄹ."""
    w = 128.0
    sh = []
    half = 34.0
    cy_top = H                                                   # apex of ㅅ
    if open_s:
        sh += open_legs(w / 2, cy_top, half, TK, "bl br")
    else:
        for sx in (-1, 1):
            sh.append(S(Pen(w / 2, cy_top, math.degrees(math.atan2(-half, sx * half))).line(math.hypot(half, half))))
    sh.append(S(Pen(0, cy_top - half - 18, 0).line(w)))         # ㅡ
    r = 6.0
    top, bot = 66.0, 0.0
    mid = (top + bot) / 2
    p = Pen(8, top, 0).line(w - 16 - r).arc(r, -90).line(top - mid - 2 * r).arc(r, -90).line(w - 16 - 2 * r)
    p.arc(r, 90).line(mid - bot - 2 * r).arc(r, 90).line(w - 16 - r)
    sh.append(S(p))
    return sh


# ---------------------------------------------------------------- output

def svg(name: str, paths: list[str], w: float, h: float, colours: list[str], title: str) -> str:
    body = "".join(f'<path fill="{c}" d="{d}"/>' for d, c in zip(paths, colours))
    s = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {fmt(w)} {fmt(h)}"><title>{title}</title>'
         f"<desc>JESL logo round 4 (agenxy family), 2026-12-04. Hand-built, no font.</desc>{body}</svg>\n")
    (OUT / f"{name}.svg").write_text(s, encoding="utf-8")
    return s


def compose(glyphs: list[list[tuple]], point: set[int], gap: float, t: float = T, pad: float = 16):
    """glyph list -> paths + per-path colour (point = indices of glyphs drawn pink)."""
    paths, cols = [], []
    x = 0.0
    tops, bots = [], []
    for gi, g in enumerate(glyphs):
        x0, y0, x1, y1 = L.shapes_bbox(g, t)
        ps = move(L.shapes_to_paths(g, t), x - x0, 0)
        paths += ps
        cols += [PINK if gi in point else INK] * len(ps)
        tops.append(L.F - y1); bots.append(L.F - y0)  # noqa: E702
        x += (x1 - x0) + gap
    top, bot = min(tops), max(bots)
    return move(paths, pad, pad - top), cols, x - gap + 2 * pad, bot - top + 2 * pad


def symbol(shapes: list[tuple], t: float, inner: float = 168) -> list[str]:
    x0, y0, x1, y1 = L.shapes_bbox(shapes, t)
    paths = L.shapes_to_paths(shapes, t)
    w, h = x1 - x0, y1 - y0
    s = inner / max(w, h)
    return move(paths, (256 - w * s) / 2 - x0 * s, (256 - h * s) / 2 - (L.F - y1) * s, s)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob("*.svg"):
        old.unlink()
    # Latin wordmarks
    j = g_j()
    wm = compose([j[:1], [j[1]], L.r_e(), g_s(), L.r_e(), g_u(), g_l()], {1}, 22)
    # the j dot is its own "glyph" for colour; put it back over the stem
    svg("r4-l1-jeseul-dot", *wm[:1], wm[2], wm[3], wm[1], "jeseul") if False else None
    # simpler: draw j as one glyph, colour its dot by path index
    gl = [g_j(), L.r_e(), g_s(), L.r_e(), g_u(), g_l()]
    paths, cols, w, h = compose(gl, set(), 22)
    cols[1] = PINK                                           # path 1 = the j's dot
    svg("r4-l1-jeseul", paths, w, h, cols, "jeseul")
    gl = [g_j(), L.r_e(), g_s(), L.r_e(), g_u(), g_l()]
    paths, cols, w, h = compose(gl, set(), 22)
    svg("r4-l1-jeseul-ink", paths, w, h, [INK] * len(paths), "jeseul")
    # jesl with the s as an open ㅅ-pair? keep: jesl, dot pink
    gl = [g_j(), L.r_e(), g_s(), g_l()]
    paths, cols, w, h = compose(gl, set(), 22)
    cols[1] = PINK
    svg("r4-l2-jesl", paths, w, h, cols, "jesl")
    # Korean wordmarks
    # K1 one colour (both ㅅ closed) · K2 the 슬's ㅅ opened and pink (the one point), ㅈ stays closed
    for tag, op in (("ink", False), ("open", True)):
        je, seul = k_je(False), k_seul(op)
        paths, cols, w, h = compose([je, seul], set(), 30, t=TK)
        if op:
            n_je = len(L.shapes_to_paths(je, TK))
            cols[n_je] = cols[n_je + 1] = PINK
        svg(f"r4-k{1 if not op else 2}-jeseul-{tag}", paths, w, h, cols, "제슬")
    # Symbols
    t = 15.0
    syms = {
        "r4-s1-open-sieut": open_legs(0, 0, 60, t, "bl br"),
        "r4-s2-open-jieut": [S(Pen(-60, 0 + 6, 0).line(120))] + open_legs(0, 0, 60, t, "bl br"),
        "r4-s3-roof-x": [S(Pen(-60, 78, 0).line(120))] + open_legs(0, 0, 60, t, "bl br tl tr"),
    }
    for name, sh in syms.items():
        ps = symbol(sh, t)
        svg(name, ps, 256, 256, [PINK] * len(ps), "jesl")
        cols = [INK] * len(ps)
        if name in ("r4-s2-open-jieut", "r4-s3-roof-x"):
            cols = [INK] + [PINK] * (len(ps) - 1)
        svg(name + "-two", ps, 256, 256, cols, "jesl")
    print("wrote", len(list(OUT.glob('*.svg'))), "->", OUT)


if __name__ == "__main__":
    main()

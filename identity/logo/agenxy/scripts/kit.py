"""Build the agenxy logo kit (stdlib only) — direction A "열린 x", chosen 2026-11-30.

    python3 identity/logo/agenxy/scripts/kit.py          # -> svg/ and web/brand-mark.json (paths for the site)

Every mark comes in two cuts — regular (thin, 8 units on a 100-unit x-height) for 24 px and up, and
small (x1.5) for anything smaller (the site header, favicon-sized text) — and five colourings:

    ink        #1E1C17 one colour (DESIGN.md --ink) — the default
    pink       ink + the point (the x / the symbol) in #E01FAE (DESIGN.md --cheek, light)
    pink-dark  #ECE8DF (--ink, dark) + point #F25CC8 (--cheek, dark), geometry thinned 6 % for dark grounds
    black      #000000 one colour
    white      #FFFFFF one colour, thinned 6 %

The drawing (hand-built lowercase, no font) is letters.py / pen.py / geom.py, copied from the draft
(identity/_drafts/agenxy-logo/scripts/).
"""

from __future__ import annotations

import json
import math
from pathlib import Path

import letters as L
from geom import f as fmt
from geom import move
from pen import Pen

ROOT = Path(__file__).resolve().parents[1]
SVG = ROOT / "svg"
NOTE = "agenxy logo, direction A (open x), kit 2026-11-30. Hand-built letters, no font."
S = L.S

T_REG = 8.0  # stroke on the 100-unit x-height
T_SMALL = 12.0  # x1.5 — under ~24 px
T_SYM = 22.0  # symbol stroke on the 256 canvas
T_SYM_SMALL = T_SYM * 1.35
THIN_DARK = 0.94  # light marks on dark grounds look heavier (irradiation)
X_GAP = 1.6  # how far each stroke of the wordmark's x stops short of the centre, in strokes
PAD = 16.0

COLOURS = {
    # name: (body, point, thin)
    "ink": ("#1E1C17", "#1E1C17", 1.0),
    "pink": ("#1E1C17", "#E01FAE", 1.0),
    "pink-dark": ("#ECE8DF", "#F25CC8", THIN_DARK),
    "black": ("#000000", "#000000", 1.0),
    "white": ("#FFFFFF", "#FFFFFF", THIN_DARK),
}
N_BEFORE_X = 7  # a(ring + stem) g(ring + tail) e(arc + bar) n(arch)


def x_open(t: float, w: float = 100.0, gap_k: float = 1.25) -> list[tuple]:
    """x as four strokes from the corners that stop short of the centre — the centre is left open."""
    d = math.hypot(w, L.X) / 2
    g = t * gap_k
    c = (w / 2, L.X / 2)
    out = []
    for sx, sy in ((0, 0), (w, 0), (0, L.X), (w, L.X)):
        h = math.degrees(math.atan2(c[1] - sy, c[0] - sx))
        out.append(S(Pen(sx, sy, h).line(d - g)))
    return out


def wordmark(t: float, pad: float = PAD) -> tuple[list[str], float, float]:
    gl = [L.r_a(), L.r_g(), L.r_e(), L.r_n(), x_open(t, gap_k=X_GAP), L.r_y()]
    paths, w, top, bot = L.word(gl, t, 24)
    return move(paths, pad, pad - top), w + 2 * pad, bot - top + 2 * pad


def symbol(t: float, inner: float = 168, ref_t: float = T_SYM) -> list[str]:
    """The open x alone, centred on 256. The thinned cut keeps the regular cut's outer box (ref_t)."""
    shapes = x_open(t)
    x0, y0, x1, y1 = L.shapes_bbox(x_open(ref_t), ref_t)
    paths = L.shapes_to_paths(shapes, t)
    w, h = x1 - x0, y1 - y0
    s = inner / max(w, h)
    top = L.F - y1
    return move(paths, (256 - w * s) / 2 - x0 * s, (256 - h * s) / 2 - top * s, s)


def lockup(sym: list[str], wm: tuple[list[str], float, float], t_word: float) -> tuple[list[str], float, float]:
    """Symbol + wordmark on one line: the x-height band is 0.44 of the symbol, the gap is half the x-height."""
    paths, w, _h = wm
    s = 112.0 / (L.X + t_word)
    x = 256 + 4
    y = 128 - (L.X + t_word) * s / 2 - PAD * s
    return sym + move(paths, x, y, s), math.ceil(x + w * s + 24), 256


def write(name: str, paths: list[str], w: float, h: float, body: str, point: str, point_idx: set[int], title: str) -> None:
    groups: dict[str, list[str]] = {}
    for i, d in enumerate(paths):
        groups.setdefault(point if i in point_idx else body, []).append(d)
    inner = "".join(f'<g fill="{c}">' + "".join(f'<path d="{d}"/>' for d in ds) + "</g>" for c, ds in groups.items())
    (SVG / f"{name}.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {fmt(w)} {fmt(h)}">'
        f"<title>{title}</title><desc>{NOTE}</desc>{inner}</svg>\n",
        encoding="utf-8",
    )


def main() -> None:
    SVG.mkdir(parents=True, exist_ok=True)
    for old in SVG.glob("*.svg"):
        old.unlink()
    for cname, (body, point, thin) in COLOURS.items():
        for cut, tw, ts in (("", T_REG, T_SYM), ("-small", T_SMALL, T_SYM_SMALL)):
            tw2, ts2 = tw * thin, ts * thin
            wm = wordmark(tw2)
            if thin != 1.0:  # keep the regular cut's box so the colourings swap 1:1
                ref = wordmark(tw)
                wm = (move(wm[0], (ref[1] - wm[1]) / 2, (ref[2] - wm[2]) / 2), ref[1], ref[2])
            xs = set(range(N_BEFORE_X, N_BEFORE_X + 4))
            write(f"agenxy-wordmark{cut}-{cname}", *wm, body, point, xs, "agenxy")
            inner = 168 if not cut else 176
            sym = symbol(ts2, inner, ref_t=ts)
            write(f"agenxy-symbol{cut}-{cname}", sym, 256, 256, point, point, set(), "agenxy")
            # the lockup has one point: the symbol. Its wordmark stays body colour.
            lk = lockup(sym, wm, tw)
            write(f"agenxy-horizontal{cut}-{cname}", *lk, body, point, set(range(len(sym))), "agenxy")

    # the site's header mark: the small cut, tight box (no pad), paths split into body and point
    paths, w, h = wordmark(T_SMALL, pad=0)
    xs = set(range(N_BEFORE_X, N_BEFORE_X + 4))
    web = {
        "source": "identity/logo/agenxy/scripts/kit.py — agenxy-wordmark-small (tight box)",
        "viewBox": f"0 0 {fmt(w)} {fmt(h)}",
        "body": " ".join(d for i, d in enumerate(paths) if i not in xs),
        "point": " ".join(d for i, d in enumerate(paths) if i in xs),
    }
    (ROOT / "web").mkdir(exist_ok=True)
    (ROOT / "web" / "brand-mark.json").write_text(json.dumps(web, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("wrote", len(list(SVG.glob("*.svg"))), "SVGs to", SVG)


if __name__ == "__main__":
    main()

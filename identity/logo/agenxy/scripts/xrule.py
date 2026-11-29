"""The one rule for the open x's centre (2026-11-30 — user: "x 가운데 뚫린 부분 … 제각각이라서 다른 x처럼 보이는데 일정하게 해줘").

    D = HOLE * B

B = the x's outer width (cap edge to cap edge; the x is square), D = the diameter of the empty circle at
the centre (the inner round caps touch it). Every x — the wordmark's (regular · small), the symbol
(regular · small), every colouring (the 6 % thinner pink-dark / white included), the favicons
(16 · 32 · 48) and the app icons — is drawn from this, so the opening is the same share of the x
whatever the stroke. The four strokes are always straight, on the diagonals, with round caps at both
ends, and stop on that circle.

Why B and not the stroke: the cuts differ in stroke on purpose (thin wordmark, heavier small cuts);
a hole tied to the stroke would make the thin wordmark's x nearly closed and the small cut's x gape.
Tied to B, the empty centre reads as the same x at every weight. 0.24 sits between the drafts'
values (0.16-0.26) where the opening stays visible at 16 px and does not split the x into four bits
on large tiles.
"""

from __future__ import annotations

import math

HOLE = 0.24


def inner_from_centre(b: float, stroke: float, hole: float = HOLE) -> float:
    """Distance along the diagonal from the x's centre to an inner cap's centre."""
    return hole * b / 2 + stroke / 2


def axis_k(b: float, stroke: float, hole: float = HOLE) -> float:
    """The same, along each axis (what icons.py places)."""
    return inner_from_centre(b, stroke, hole) / math.sqrt(2)


def hole_ratio(b: float, stroke: float, centre_to_inner_cap_centre: float) -> float:
    """Measured D / B for an existing drawing (for the before/after table)."""
    return 2 * (centre_to_inner_cap_centre - stroke / 2) / b

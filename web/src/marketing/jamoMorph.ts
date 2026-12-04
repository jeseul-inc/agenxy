// Shape-to-shape morphing for the 제슬 logo study (2026-12-05 — user: "덩어리 되면서 폰트 바뀌는 경향이 있는데,
// 최대한 덩어리지지 말고 그 형태에서 다음 형태로 바뀌도록"). No blur: every glyph is its outline (the
// typeface's own curves, brand/jeslGlyphs.ts), cut into contours, each contour resampled to the same
// number of points; a contour of one glyph is paired with the nearest contour of the other (a stroke
// that has no partner grows out of — or shrinks into — a point where it is), the points of a pair are
// lined up (same winding, the best starting point), and the morph moves every point straight from
// where it is to where it goes. Plain numbers, no DOM — the page draws the result as one SVG path.

export type Pt = [number, number];

export interface Contour {
  pts: Pt[];
  /** Signed area (y down: > 0 clockwise) and centroid. */
  area: number;
  cx: number;
  cy: number;
}

/** Points per contour while morphing. */
export const SAMPLES = 96;

/** The contours of an SVG path (M · L · Q · Z only, as jamo_paths.py writes them), flattened to polylines. */
export function contoursOf(d: string): Pt[][] {
  const out: Pt[][] = [];
  const tokens = d.match(/[MLQZ]|-?\d+(?:\.\d+)?/g) ?? [];
  let cur: Pt[] = [];
  let i = 0;
  let at: Pt = [0, 0];
  const num = () => Number(tokens[i++]);
  while (i < tokens.length) {
    const c = tokens[i++];
    if (c === 'M') {
      if (cur.length > 2) out.push(cur);
      at = [num(), num()];
      cur = [at];
    } else if (c === 'L') {
      at = [num(), num()];
      cur.push(at);
    } else if (c === 'Q') {
      const q: Pt = [num(), num()];
      const to: Pt = [num(), num()];
      for (let k = 1; k <= 8; k++) {
        const t = k / 8;
        const a = (1 - t) * (1 - t);
        const b = 2 * (1 - t) * t;
        const e = t * t;
        cur.push([a * at[0] + b * q[0] + e * to[0], a * at[1] + b * q[1] + e * to[1]]);
      }
      at = to;
    } else if (c === 'Z') {
      if (cur.length > 2) out.push(cur);
      cur = [];
    }
  }
  if (cur.length > 2) out.push(cur);
  return out;
}

/** `pts` (a closed polyline) resampled to `n` points evenly along its length. */
export function resample(pts: Pt[], n = SAMPLES): Pt[] {
  const ring = [...pts, pts[0]];
  const seg: number[] = [];
  let total = 0;
  for (let i = 1; i < ring.length; i++) {
    const l = Math.hypot(ring[i][0] - ring[i - 1][0], ring[i][1] - ring[i - 1][1]);
    seg.push(l);
    total += l;
  }
  const out: Pt[] = [];
  let j = 0;
  let before = 0;
  for (let k = 0; k < n; k++) {
    const want = (k / n) * total;
    while (j < seg.length - 1 && before + seg[j] < want) before += seg[j++];
    const f = seg[j] > 0 ? (want - before) / seg[j] : 0;
    out.push([ring[j][0] + (ring[j + 1][0] - ring[j][0]) * f, ring[j][1] + (ring[j + 1][1] - ring[j][1]) * f]);
  }
  return out;
}

function measure(pts: Pt[]): Contour {
  let a = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % pts.length];
    const c = x0 * y1 - x1 * y0;
    a += c;
    cx += (x0 + x1) * c;
    cy += (y0 + y1) * c;
  }
  a /= 2;
  if (Math.abs(a) < 1e-9) {
    const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
    const my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    return { pts, area: 0, cx: mx, cy: my };
  }
  return { pts, area: a, cx: cx / (6 * a), cy: cy / (6 * a) };
}

/** A glyph's box (from its outline). */
export function boundsOf(contours: Pt[][]): { x: number; y: number; w: number; h: number } {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const c of contours)
    for (const [x, y] of c) {
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x);
      y1 = Math.max(y1, y);
    }
  return { x: x0, y: y0, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) };
}

/** A slot: its box, and where in it a glyph that does not fill it sits (0 = left/top, 0.5 = middle, 1 = right/bottom). */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  ax?: number;
  ay?: number;
}

/**
 * Scale and offset that put `b` in `box`, as large as fits (aspect kept); the axis with room to spare
 * is placed by the box's `ax` / `ay` — a jamo that is narrower or lower than its slot keeps close to
 * its neighbour (2026-12-05 — user: "ㅈ은 가로 폭을 우측 ㅔ와 너무 멀어지지 않게 … ㄹ은 높이가 낮아지는 폰트는
 * 상단 ㅡ과 간격이 너무 벌이지지 않도록 위로").
 */
export function fitTo(b: { x: number; y: number; w: number; h: number }, box: Box): { k: number; dx: number; dy: number } {
  const k = Math.min(box.w / b.w, box.h / b.h);
  const ax = box.ax ?? 0.5;
  const ay = box.ay ?? 0.5;
  return { k, dx: box.x + (box.w - b.w * k) * ax - b.x * k, dy: box.y + (box.h - b.h * k) * ay - b.y * k };
}

/** A glyph placed in its slot: its contours resampled and measured. */
export function shapeOf(d: string, box: Box): Contour[] {
  const raw = contoursOf(d);
  const { k, dx, dy } = fitTo(boundsOf(raw), box);
  return raw.map((c) => measure(resample(c.map(([x, y]) => [x * k + dx, y * k + dy] as Pt))));
}

const point = (x: number, y: number, n = SAMPLES): Pt[] => Array.from({ length: n }, () => [x, y] as Pt);

/** `b`'s points turned to start where they best follow `a`'s (and to wind the same way). */
function align(a: Pt[], b: Pt[], sameWinding: boolean): Pt[] {
  const src = sameWinding ? b : [...b].reverse();
  const n = a.length;
  let best = 0;
  let bestCost = Infinity;
  for (let s = 0; s < n; s += 2) {
    let cost = 0;
    for (let i = 0; i < n && cost < bestCost; i += 3) {
      const p = src[(i + s) % n];
      cost += (p[0] - a[i][0]) ** 2 + (p[1] - a[i][1]) ** 2;
    }
    if (cost < bestCost) {
      bestCost = cost;
      best = s;
    }
  }
  return src.map((_, i) => src[(i + best) % n]);
}

/**
 * Several strokes as one outline: each joined to the outline so far by a zero-width bridge between
 * their nearest points (in, round the stroke, and back out the same way) — the shape you see is
 * unchanged, and it can morph point for point into a glyph that has a different number of strokes.
 */
export function bridge(cs: Contour[], n = SAMPLES * 2): Contour {
  const byArea = [...cs].sort((p, q) => Math.abs(q.area) - Math.abs(p.area));
  const sign = Math.sign(byArea[0].area) || 1;
  let merged = byArea[0].pts.slice();
  for (const c of byArea.slice(1)) {
    const pts = (Math.sign(c.area) || 1) === sign ? c.pts : [...c.pts].reverse();
    let bi = 0;
    let bj = 0;
    let bd = Infinity;
    for (let i = 0; i < merged.length; i++)
      for (let j = 0; j < pts.length; j++) {
        const d = (merged[i][0] - pts[j][0]) ** 2 + (merged[i][1] - pts[j][1]) ** 2;
        if (d < bd) {
          bd = d;
          bi = i;
          bj = j;
        }
      }
    const loop = [...pts.slice(bj), ...pts.slice(0, bj), pts[bj]];
    merged = [...merged.slice(0, bi + 1), ...loop, ...merged.slice(bi)];
  }
  const pts = resample(merged, n);
  return measure(pts);
}

/**
 * The pairs of a morph from `a` to `b`. Outlines go with outlines and holes with holes. Where both
 * glyphs have as many strokes, each goes to its nearest unclaimed partner; where the number differs
 * (one stroke here, two there), each side's strokes are bridged into one outline and morph as one —
 * never two copies flying into the same place (2026-12-05 — user: "ㅈ이랑 ㅅ 폰트가 겹치면서 변하는 현상").
 * A hole with no partner grows from, or shrinks to, a point at its centre. Every pair winds the way
 * `a` does, so outlines stay outlines and holes stay holes.
 */
export function pairUp(a: Contour[], b: Contour[]): [Pt[], Pt[]][] {
  const sign = (cs: Contour[]) => Math.sign(cs.reduce((m, c) => (Math.abs(c.area) > Math.abs(m.area) ? c : m), cs[0] ?? { area: 1 }).area) || 1;
  const sa = sign(a);
  const sb = sign(b);
  const pairs: [Pt[], Pt[]][] = [];
  const pair = (ca: Contour, cb: Contour) => pairs.push([ca.pts, align(ca.pts, cb.pts, Math.sign(ca.area) === Math.sign(cb.area))]);
  const asB = (c: Contour) => (sa === sb ? c.pts : [...c.pts].reverse());
  for (const hole of [false, true]) {
    const A = a.filter((c) => (Math.sign(c.area) !== sa) === hole);
    const B = b.filter((c) => (Math.sign(c.area) !== sb) === hole);
    if (!A.length && !B.length) continue;
    if (!A.length || !B.length) {
      for (const c of A) pairs.push([c.pts, point(c.cx, c.cy)]);
      for (const c of B) pairs.push([point(c.cx, c.cy), asB(c)]);
      continue;
    }
    if (A.length !== B.length && !hole) {
      pair(bridge(A), bridge(B));
      continue;
    }
    // as many on both sides (or holes): nearest first, each partner once
    const free = new Set(B.map((_, i) => i));
    const order = A.map((c, i) => ({ i, d: Math.min(...B.map((o) => Math.hypot(o.cx - c.cx, o.cy - c.cy))) })).sort((p, q) => p.d - q.d);
    for (const { i } of order) {
      const c = A[i];
      let best = -1;
      let bestD = Infinity;
      for (const j of free) {
        const d = Math.hypot(B[j].cx - c.cx, B[j].cy - c.cy);
        if (d < bestD) {
          bestD = d;
          best = j;
        }
      }
      if (best < 0) pairs.push([c.pts, point(c.cx, c.cy)]);
      else {
        free.delete(best);
        pair(c, B[best]);
      }
    }
    for (const j of free) pairs.push([point(B[j].cx, B[j].cy), asB(B[j])]);
  }
  return pairs;
}

/** The morph `t` (0 → 1) of the way along, as SVG path data. */
export function morphPath(pairs: [Pt[], Pt[]][], t: number): string {
  const e = t * t * (3 - 2 * t);
  return pairs
    .map(([a, b]) => {
      let d = '';
      for (let i = 0; i < a.length; i++) {
        const x = a[i][0] + (b[i][0] - a[i][0]) * e;
        const y = a[i][1] + (b[i][1] - a[i][1]) * e;
        d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
      }
      return d + 'Z';
    })
    .join('');
}

/** A glyph's own outline placed in its slot (exact curves — for a glyph at rest). */
export function placedPath(d: string, box: Box): string {
  const { k, dx, dy } = fitTo(boundsOf(contoursOf(d)), box);
  return `translate(${dx.toFixed(2)} ${dy.toFixed(2)}) scale(${k.toFixed(5)})`;
}

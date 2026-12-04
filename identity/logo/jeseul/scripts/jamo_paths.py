"""Outlines of ㅈ ㅔ ㅅ ㅡ ㄹ from TrueType subsets → SVG path data (web/src/marketing/brand/jeslGlyphs.ts).

Usage: python3 jamo_paths.py <dir with <id>.ttf> <out.ts> [<study sheet .svg>]
A tiny glyf reader (no fontTools): cmap 4/12, loca, glyf (simple + composite). Units: 1000 per em,
y down, origin at the baseline start — the page fits each glyph's own bounds into its slot.
"""
import json, os, struct, sys

JAMO = 'ㅈㅔㅅㅡㄹ'


def tables(b):
    n = struct.unpack('>H', b[4:6])[0]
    out = {}
    for i in range(n):
        tag, _, off, ln = struct.unpack('>4sIII', b[12 + 16 * i: 28 + 16 * i])
        out[tag.decode()] = (off, ln)
    return out


def cmap(b, t):
    off = t['cmap'][0]
    n = struct.unpack('>H', b[off + 2: off + 4])[0]
    best = None
    for i in range(n):
        pid, eid, sub = struct.unpack('>HHI', b[off + 4 + 8 * i: off + 12 + 8 * i])
        fmt = struct.unpack('>H', b[off + sub: off + sub + 2])[0]
        if fmt in (4, 12) and (best is None or fmt == 12):
            best = (off + sub, fmt)
    o, fmt = best
    m = {}
    if fmt == 4:
        seg = struct.unpack('>H', b[o + 6: o + 8])[0] // 2
        ends = struct.unpack(f'>{seg}H', b[o + 14: o + 14 + 2 * seg])
        p = o + 16 + 2 * seg
        starts = struct.unpack(f'>{seg}H', b[p: p + 2 * seg]); p += 2 * seg
        deltas = struct.unpack(f'>{seg}h', b[p: p + 2 * seg]); p += 2 * seg
        ro_at = p
        ros = struct.unpack(f'>{seg}H', b[p: p + 2 * seg])
        for i in range(seg):
            for c in range(starts[i], ends[i] + 1):
                if c == 0xFFFF:
                    continue
                if ros[i] == 0:
                    g = (c + deltas[i]) & 0xFFFF
                else:
                    a = ro_at + 2 * i + ros[i] + 2 * (c - starts[i])
                    g = struct.unpack('>H', b[a: a + 2])[0]
                    if g:
                        g = (g + deltas[i]) & 0xFFFF
                m[c] = g
    else:
        n = struct.unpack('>I', b[o + 12: o + 16])[0]
        for i in range(n):
            s, e, g = struct.unpack('>III', b[o + 16 + 12 * i: o + 28 + 12 * i])
            for c in range(s, e + 1):
                m[c] = g + c - s
    return m


def glyph(b, t, loc, gid, upm):
    off = t['glyf'][0] + loc[gid]
    if loc[gid + 1] == loc[gid]:
        return []
    nc = struct.unpack('>h', b[off: off + 2])[0]
    p = off + 10
    if nc < 0:  # composite
        out = []
        while True:
            flags, g = struct.unpack('>HH', b[p: p + 4]); p += 4
            if flags & 1:
                dx, dy = struct.unpack('>hh', b[p: p + 4]); p += 4
            else:
                dx, dy = struct.unpack('>bb', b[p: p + 2]); p += 2
            if flags & 8: p += 2
            elif flags & 0x40: p += 4
            elif flags & 0x80: p += 8
            for c in glyph(b, t, loc, g, upm):
                out.append([(x + dx, y + dy, on) for x, y, on in c])
            if not flags & 0x20:
                break
        return out
    ends = struct.unpack(f'>{nc}H', b[p: p + 2 * nc]); p += 2 * nc
    il = struct.unpack('>H', b[p: p + 2])[0]; p += 2 + il
    npts = ends[-1] + 1
    flags = []
    while len(flags) < npts:
        f = b[p]; p += 1
        flags.append(f)
        if f & 8:
            r = b[p]; p += 1
            flags += [f] * r
    xs, ys = [], []
    for arr, short, same in ((xs, 2, 16), (ys, 4, 32)):
        v = 0
        for f in flags:
            if f & short:
                d = b[p]; p += 1
                v += d if f & same else -d
            elif not f & same:
                v += struct.unpack('>h', b[p: p + 2])[0]; p += 2
            arr.append(v)
    out, s = [], 0
    for e in ends:
        out.append([(xs[i], ys[i], flags[i] & 1) for i in range(s, e + 1)])
        s = e + 1
    return out


def to_path(contours, upm):
    k = 1000 / upm
    P = lambda x, y: f'{round(x * k)} {round(-y * k)}'
    d = []
    for c in contours:
        if len(c) < 2:
            continue
        # start on an on-curve point (or the midpoint of the first two off-curve ones)
        i0 = next((i for i, q in enumerate(c) if q[2]), None)
        if i0 is None:
            a, b2 = c[0], c[1]
            c = [((a[0] + b2[0]) / 2, (a[1] + b2[1]) / 2, 1)] + c
            i0 = 0
        c = c[i0:] + c[:i0]
        d.append('M' + P(c[0][0], c[0][1]))
        n = len(c)
        i = 1
        while i <= n:
            q = c[i % n]
            if q[2]:
                d.append('L' + P(q[0], q[1])); i += 1
            else:
                nx = c[(i + 1) % n]
                if nx[2]:
                    d.append('Q' + P(q[0], q[1]) + ' ' + P(nx[0], nx[1])); i += 2
                else:
                    mx, my = (q[0] + nx[0]) / 2, (q[1] + nx[1]) / 2
                    d.append('Q' + P(q[0], q[1]) + ' ' + P(mx, my))
                    c[(i + 1) % n] = nx  # unchanged; the midpoint is implied
                    # continue from the off-curve point as if the midpoint were on-curve
                    c.insert((i + 1) % n if (i + 1) % n else n, (mx, my, 1)); n += 1; i += 2
        d.append('Z')
    return ''.join(d)


# ── overlapping contours (Noto Serif KR's instances keep the variable font's overlaps; some brush faces too)
# are merged into one outline, so a glyph is the shape you see — the page morphs outline to outline, and
# five overlapping pieces would melt into a blob. No geometry library: fill with the nonzero rule on a
# grid of 1 unit, trace the edge of the ink, and simplify it. Specks (|area| < 600 units²) are dropped.

def flat(c):
    """A contour of (x, y, on) as a closed polyline (quadratic curves in 8 steps)."""
    i0 = next((i for i, q in enumerate(c) if q[2]), None)
    if i0 is None:
        c = [((c[0][0] + c[1][0]) / 2, (c[0][1] + c[1][1]) / 2, 1)] + c
        i0 = 0
    c = c[i0:] + c[:i0]
    pts = [(c[0][0], c[0][1])]
    n = len(c)
    i = 1
    prev = (c[0][0], c[0][1])
    while i <= n:
        q = c[i % n]
        if q[2]:
            prev = (q[0], q[1]); pts.append(prev); i += 1
            continue
        nx = c[(i + 1) % n] if i + 1 <= n else c[0]
        end = (nx[0], nx[1]) if nx[2] else ((q[0] + nx[0]) / 2, (q[1] + nx[1]) / 2)
        for k in range(1, 9):
            t = k / 8
            pts.append(((1 - t) ** 2 * prev[0] + 2 * (1 - t) * t * q[0] + t * t * end[0], (1 - t) ** 2 * prev[1] + 2 * (1 - t) * t * q[1] + t * t * end[1]))
        prev = end
        i += 2 if nx[2] else 1
    return pts[:-1] if pts[-1] == pts[0] else pts


def area(pts):
    return sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts))) / 2


def bbox(pts):
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    return min(xs), min(ys), max(xs), max(ys)


def overlapping(polys):
    bs = [bbox(p) for p in polys]
    for i in range(len(bs)):
        for j in range(i + 1, len(bs)):
            a, b = bs[i], bs[j]
            if a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]:
                return True
    return False


def union(polys, upm):
    k = 1000 / upm
    polys = [[(x * k, y * k) for x, y in p] for p in polys]
    x0 = int(min(bbox(p)[0] for p in polys)) - 2; y0 = int(min(bbox(p)[1] for p in polys)) - 2
    x1 = int(max(bbox(p)[2] for p in polys)) + 3; y1 = int(max(bbox(p)[3] for p in polys)) + 3
    W, H = x1 - x0, y1 - y0
    edges = []
    for p in polys:
        for i in range(len(p)):
            (ax, ay), (bx, by) = p[i], p[(i + 1) % len(p)]
            if ay != by:
                edges.append((ax, ay, bx, by, 1 if by > ay else -1))
    ink = [[False] * W for _ in range(H)]
    for r in range(H):
        y = y0 + r + 0.5
        xs = []
        for ax, ay, bx, by, w in edges:
            if (ay <= y < by) or (by <= y < ay):
                xs.append((ax + (y - ay) * (bx - ax) / (by - ay), w))
        xs.sort()
        wind = 0
        for i, (x, w) in enumerate(xs):
            before = wind
            wind += w
            if before == 0 and wind != 0:
                start = x
            elif before != 0 and wind == 0:
                for c in range(max(0, int(round(start - x0))), min(W, int(round(x - x0)))):
                    ink[r][c] = True
    # trace the boundary edges between ink and no ink (corners of the grid), ink on the right
    at = lambda r, c: 0 <= r < H and 0 <= c < W and ink[r][c]
    nxt = {}
    for r in range(H + 1):
        for c in range(W + 1):
            # horizontal edge on the line y=r between columns c and c+1
            if c < W:
                up, dn = at(r - 1, c), at(r, c)
                if dn and not up: nxt.setdefault((c + 1, r), []).append((c, r))  # going left, ink below? keep consistent winding
                if up and not dn: nxt.setdefault((c, r), []).append((c + 1, r))
            if r < H:
                lf, rt = at(r, c - 1), at(r, c)
                if rt and not lf: nxt.setdefault((c, r), []).append((c, r + 1))
                if lf and not rt: nxt.setdefault((c, r + 1), []).append((c, r))
    loops = []
    while nxt:
        startk = next(iter(nxt))
        loop = [startk]
        cur = startk
        while True:
            outs = nxt.get(cur)
            if not outs:
                break
            n = outs.pop()
            if not outs:
                del nxt[cur]
            if n == startk:
                break
            loop.append(n)
            cur = n
        if len(loop) > 3:
            loops.append([(x + x0, y + y0) for x, y in loop])
    out = []
    for lp in loops:
        sm = simplify(smooth(lp), 0.9)
        if abs(area(sm)) >= 600:
            out.append(sm)
    return out


def smooth(lp):
    """Corner-cut the grid staircase once (midpoints), so diagonals are straight, not stepped."""
    n = len(lp)
    return [((lp[i][0] + lp[(i + 1) % n][0]) / 2, (lp[i][1] + lp[(i + 1) % n][1]) / 2) for i in range(n)]


def simplify(pts, tol):
    def dp(seg):
        if len(seg) < 3:
            return seg
        (ax, ay), (bx, by) = seg[0], seg[-1]
        L = ((bx - ax) ** 2 + (by - ay) ** 2) ** 0.5 or 1
        dmax, imax = 0, 0
        for i in range(1, len(seg) - 1):
            d = abs((bx - ax) * (ay - seg[i][1]) - (ax - seg[i][0]) * (by - ay)) / L
            if d > dmax:
                dmax, imax = d, i
        if dmax <= tol:
            return [seg[0], seg[-1]]
        return dp(seg[: imax + 1])[:-1] + dp(seg[imax:])
    # split the closed loop at its farthest pair so DP has two open runs
    far = max(range(len(pts)), key=lambda i: (pts[i][0] - pts[0][0]) ** 2 + (pts[i][1] - pts[0][1]) ** 2)
    return dp(pts[: far + 1])[:-1] + dp(pts[far:] + [pts[0]])[:-1]


def poly_path(polys):
    return ''.join('M' + 'L'.join(f'{round(x)} {round(-y)}' for x, y in p) + 'Z' for p in polys)


def read(path):
    b = open(path, 'rb').read()
    t = tables(b)
    ho = t['head'][0]
    upm = struct.unpack('>H', b[ho + 18: ho + 20])[0]
    fmt = struct.unpack('>h', b[ho + 50: ho + 52])[0]
    mo = t['maxp'][0]
    ng = struct.unpack('>H', b[mo + 4: mo + 6])[0]
    lo = t['loca'][0]
    loc = [struct.unpack('>H', b[lo + 2 * i: lo + 2 * i + 2])[0] * 2 for i in range(ng + 1)] if fmt == 0 else list(struct.unpack(f'>{ng + 1}I', b[lo: lo + 4 * (ng + 1)]))
    cm = cmap(b, t)
    out = []
    for ch in JAMO:
        cs = glyph(b, t, loc, cm[ord(ch)], upm)
        polys = [flat(c) for c in cs if len(c) > 2]
        specks = [p for p in polys if abs(area(p)) * (1000 / upm) ** 2 < 600]
        if overlapping(polys) or specks:
            out.append(poly_path(union(polys, upm)))
        else:
            out.append(to_path(cs, upm))
    return out


if __name__ == '__main__':
    src, out = sys.argv[1], sys.argv[2]
    data = {f[:-4]: read(os.path.join(src, f)) for f in sorted(os.listdir(src)) if f.endswith('.ttf')}
    if len(sys.argv) > 3:
        # the study sheet: one row per typeface, the five jamo each in a 120-unit cell
        rows = []
        for r, (fid, ds) in enumerate(data.items()):
            y = r * 130 + 20
            rows.append(f'<text x="0" y="{y + 70}" font-family="monospace" font-size="14" fill="#666">{fid}</text>')
            for c, d in enumerate(ds):
                rows.append(f'<path transform="translate({200 + c * 130} {y + 100}) scale(0.1)" d="{d}"/>')
        with open(sys.argv[3], 'w') as fh:
            fh.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 {len(data) * 130 + 30}"><rect width="100%" height="100%" fill="#fff"/>' + ''.join(rows) + '</svg>\n')
    with open(out, 'w') as fh:
        fh.write('// Generated by identity/logo/jeseul/scripts/jamo_paths.py — the outlines of ㅈ ㅔ ㅅ ㅡ ㄹ in each\n')
        fh.write('// typeface of the 제슬 logo study (Google Fonts, OFL): SVG path data, 1000 units per em, y down. Do not edit.\n')
        fh.write('export const JAMO_PATHS: Record<string, readonly [string, string, string, string, string]> = ')
        fh.write(json.dumps(data, ensure_ascii=False, indent=1).replace('\n ', '\n  ').replace('"\n', '",\n') + ';\n')

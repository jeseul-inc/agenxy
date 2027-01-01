import { cl, mix, out, io, spring, rgb, el, put } from './lib.js'; import { opening, buildCloud, drawCloud, logo } from './opening.js'; import { CAPS } from './captions.js';
const $ = (i) => document.getElementById(i), J = (u) => fetch(u).then(r => r.json()); const [TL, ICONS, B] = await Promise.all([J('/out/timeline.json'), J('/assets/icons.json'), J('/src/boxes.json')]);
const icon = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]}</svg>`;
const S = (p, i) => TL.paras[p - 1].sents[i], win = $('win'), shot = $('shot'), fx = $('fx'), over = $('over'), brand = $('brand'); const b = (o) => Array.isArray(o) ? o : [o.x, o.y, o.width, o.height];
const cloud = buildCloud($('cloud')), op = opening(over, icon), BASE = 1536 / 1440, CX = 960, CY = 486;
// --- overlays ---
const caps = CAPS.flatMap((P, p) => P.flatMap((parts, i) => { const s = S(p + 1, i), n = parts.reduce((a, x) => a + x[1].length, 0); let c = s.a; return parts.map(([ic, tx]) => { const d = (s.b - s.a) * tx.length / n, o = { a: c, b: c + d, e: el($('cap'), 'chip', icon(ic) + `<span>${tx}</span>`) }; c += d; return o; }); }));
caps.forEach((c, i) => { const n = caps[i + 1]; c.last = !n || n.a - c.b > .05; c.b = c.last ? c.b + .25 : c.b; });
const spot = el(fx, 'spot'), cover = Array.from({ length: 9 }, () => el(fx, '', '', 'position:absolute;background:#FBF9F4;visibility:hidden'));
const title = (n, w, a, c) => ({ n: el(over, 'a word', n, 'font-size:44px;color:#2867D0;letter-spacing:0;font-weight:750'), w: el(over, 'a word', [...w].map(x => `<i>${x === ' ' ? '&nbsp;' : x}</i>`).join(''), 'font-size:190px'), a: el(over, 'a card', `<img src="/assets/cards/${a}.png">`, 'width:900px'), c: el(over, 'a card', `<img src="/assets/cards/${c}.png">`, 'width:760px') });
const T1 = title('첫 번째', '상품 소싱', 'compare', 'approval'), T2 = title('두 번째', '월 결산', 'pnl', 'brief');
const rule = el(over, 'a card rule', `<small class="doc">${icon('folder')}회사 폴더의 기준 문서<em>orgs/moa/knowledge/sourcing-criteria.md</em></small><h2>모아 리빙 소싱 기준</h2>` + [['예상 마진', '30% 이상'], ['최소 주문 수량', '500개 이하'], ['수입 요건 서류', '제출 가능'], ['납기', '30일 이내']].map(([x, y]) => `<div class="r"><span>${x}</span><b>${y}${icon('circle-check')}</b></div>`).join(''));
const appr = el(over, 'a card', '<img src="/assets/cards/approval.png">', `width:${884 * BASE * 1.4}px;border-radius:14px`), cut = el(over, 'a chip', icon('scissors') + '조사 약 1분 10초, 편집으로 줄임'), url = el(over, 'a chip on', icon('globe') + 'agenxy.app', 'font-size:46px;padding:18px 40px 20px 30px');
const trio = ['기준을 남기고,', '맡기고,', '승인합니다.'].map((w, i) => ({ w: el(over, 'a word', [...w].map(x => `<i>${x === ' ' ? '&nbsp;' : x}</i>`).join(''), 'font-size:170px'), c: el(over, 'a card', `<img src="/assets/cards/${['compare', 'office', 'approval'][i]}.png">`, `width:${[1040, 660, 1150][i]}px`) }));
// --- shots: what the window plays from each moment. moves: [start, duration, focus x, focus y, zoom] ---
const c = (o) => { const [x, y, w, h] = b(o); return [x + w / 2, y + h / 2]; }, r = B.rows, crit = [r[4][0], r[4][1], r[4][2], r[7][1] + r[7][3] - r[4][1]], src = r[8], g = (p, i, f = 0) => { const s = S(p, i); return s.a + (s.b - s.a) * f; };
const SHOTS = [
  { t: 9.35, clip: 'dash', in: 1, enter: 'rise', moves: [[0, 0, 720, 405, 1], [g(2, 0, .35), 2.6, 848, 330, 1.3]] },
  { t: g(2, 1, .45), clip: 'dash', in: 9, moves: [[0, 0, 848, 330, 1.3], [g(2, 1, .45), 2.4, 720, 405, 1]] },
  { t: g(2, 2) - .2, clip: 'office2', in: .8, enter: 'slide', moves: [[0, 0, 720, 405, 1], [g(2, 2, .1), 3.4, 640, 440, 1.36]] },
  { t: g(3, 0) - .3, title: T1 },
  { t: g(3, 1) - .25, rule: 1 },
  { t: g(3, 2) - .3, clip: 'run', in: 2.2, speed: 1.42, enter: 'rise', moves: [[0, 0, 720, 405, 1], [g(3, 2, .08), 1.5, 800, 480, 1.38], [g(3, 2, .86), 1.2, 720, 405, 1.05]] },
  { t: g(4, 0) - .3, clip: 'office', in: 4.6, moves: [[0, 0, 720, 405, 1.02], [g(4, 0, .12), 3.6, 628, 440, 1.42]] },
  { t: g(4, 1) - .1, clip: 'office', in: 34.4, moves: [[0, 0, 628, 440, 1.42], [g(4, 1), 1.9, 1110, 300, 1.62]] },
  { t: g(4, 2) - .1, clip: 'office', in: 74.4, max: 78.4, cut: 1, moves: [[0, 0, 1110, 300, 1.62], [g(4, 2, .1), 1.8, 720, 405, 1.02]] },
  { t: g(5, 0) - .3, clip: 'table', in: 1, max: 10.6, enter: 'rise', rows: 1, moves: [[0, 0, 848, 400, 1.12], [g(5, 0, .3), 2, 848, 470, 1.32]], spots: [[g(5, 0, .3), g(5, 0, .62), crit]] },
  { t: g(5, 0, .66), clip: 'table', in: 10.9, moves: [[0, 0, 848, 470, 1.32], [g(5, 0, .66), 1.3, 848, 620, 1.34]], spots: [[g(5, 0, .68), g(5, 0, .84), src], [g(5, 0, .86), S(5, 0).b + .2, [B.para[1][0] - 8, B.para[1][1] - 6, B.para[1][2] + 16, B.para[1][3] + 12]]] },
  { t: g(5, 1) - .25, clip: 'card', in: 1.2, max: 3.2, card: 1, moves: [[0, 0, 848, 378, 1.4]] },
  { t: g(5, 2) - .1, clip: 'card', in: 3.1, moves: [[0, 0, 848, 378, 1.4], [g(5, 2, .1), 3, 760, 400, 1.55]], spots: [[g(5, 2, .62), S(5, 2).b, [B.ok.x - 8, B.ok.y - 8, 132, B.ok.height + 16]]] },
  { t: g(6, 0) - .4, clip: 'card', in: 11, max: 13.6, moves: [[0, 0, 760, 400, 1.55], [g(6, 0, .1), 1.4, 848, 378, 1.3]] },
  { t: g(6, 0, .36), clip: 'mail', in: .8, speed: 1, enter: 'slide', moves: [[0, 0, 848, 380, 1.12], [g(6, 0, .7), 3.5, 848, 420, 1.3]] },
  { t: g(7, 0) - .3, title: T2, flash: 1 },
  { t: g(7, 1) - .3, clip: 'upload', in: 1.6, speed: 1.55, enter: 'rise', moves: [[0, 0, 720, 405, 1], [g(7, 1, .05), 1.2, 830, 500, 1.36], [g(7, 1, .74), 1.1, 720, 405, 1.05]] },
  { t: g(7, 2) - .35, clip: 'pnl', in: .3, max: 6, moves: [[0, 0, 720, 405, 1.05], [g(7, 2, -.05), 1.6, 848, 380, 1.36]], spots: [[g(7, 2, .3), S(7, 2).b, [420, 236, 856, 112]]] },
  { t: g(7, 3) - .4, clip: 'pnl', in: 8.7, moves: [[0, 0, 848, 380, 1.36], [g(7, 3, .3), 2.2, 848, 560, 1.5]], spots: [[g(7, 3, .62), S(7, 4).b, [B.review.x - 6, B.review.y - 4, B.review.width + 12, B.review.height + 8]]] },
  { t: g(8, 0) - .35, clip: 'approve2', in: 1.6, max: 3.75, speed: 1.15, moves: [[0, 0, 760, 400, 1.42]] },
  { t: g(8, 0, .36), clip: 'brief', in: .2, lines: 1, enter: 'slide', moves: [[0, 0, 848, 300, 1.42]] },
  { t: g(8, 1) - .25, clip: 'dash2', in: .4, max: 6.5, enter: 'rise', moves: [[0, 0, 720, 405, 1], [g(8, 1, .06), 1.8, 848, 380, 1.24]], spots: [[g(8, 1, .16), g(8, 1, .47), b(B.digest)]] },
  { t: g(8, 1, .47), clip: 'dash2', in: 8.8, moves: [[0, 0, 848, 380, 1.24], [g(8, 1, .5), 1.7, 848, 600, 1.36]], spots: [[g(8, 1, .66), S(8, 1).b + .1, b(B.cost)]] },
  { t: g(8, 2) - .3, clip: 'office2', in: .6, enter: 'slide', moves: [[0, 0, 628, 440, 1.5], [g(8, 2, .1), 4.4, 720, 405, 1]] },
  { t: g(9, 0) - .3, trio: 1 },
  { t: g(9, 1) - .3, cloud: 1 },
];
trio[0].c.className = 'a card rule'; trio[0].c.innerHTML = rule.innerHTML; const last = S(9, 2).a, END = TL.total; window.SHOTS = SHOTS.map((s, i) => ({ clip: s.clip, t: s.t, to: SHOTS[i + 1]?.t ?? END })); window.TOTAL = END;
const camera = (m, t) => { let v = m[0].slice(2); for (const [a, d, ...q] of m.slice(1)) { const k = io((t - a) / d); v = v.map((x, i) => mix(x, q[i], k)); } return v; };
const drawTitle = (T, t, on, o) => { [T.n, T.w, T.a, T.c].forEach(e => put(e, 0, 0, 1, 0, 0)); if (!on) return; const k = spring(t - .1, 1.2, 6), k2 = spring(t - .25, 1.2, 6); put(T.a, mix(2700, 1500, k) - t * 14, 400, 1, mix(14, 4, k), o); put(T.c, mix(2900, 1390, k2) - t * 24, 800, 1, mix(-14, -4, k2), o); put(T.n, 270, 400, 1, 0, out((t - .05) / .25) * o); T.w.style.visibility = 'visible'; T.w.style.opacity = o; T.w.style.transform = 'translate(180px,450px)'; [...T.w.children].forEach((e, i) => { const q = out((t - .15 - i * .08) / .2); e.style.opacity = q; e.style.transform = `translateY(${(1 - q) * 70}px)`; e.style.color = rgb([17, 17, 17], [40, 103, 208], (t - .6 - (T.w.children.length - i) * .06) / .2); }); };
await document.fonts.load('700 40px P', '가'); await document.fonts.ready; await Promise.all([...document.images].filter(i => i.src).map(i => i.decode().catch(() => {})));
let cur = '';
window.seek = async (t) => {
  if (t < 9.7) op.draw(t, cloud, brand); else { op.hideAll(); }
  const n = SHOTS.findLastIndex(s => t >= s.t), s = SHOTS[n], end = SHOTS[n + 1]?.t ?? END, u = s ? t - s.t : 0, fade = s ? cl((end - t) / .22) : 1;
  // window
  if (s?.clip) { const f = Math.floor(cl(s.in + u * (s.speed ?? 1), 0, s.max ?? 999) * 30) + 1, src = `/out/frames/${s.clip}/${String(Math.min(f, window.FRAMES[s.clip])).padStart(5, '0')}.jpg`; if (src !== cur) { shot.src = src; cur = src; await shot.decode(); }
    const [x, y, z] = camera(s.moves, t), q = BASE * z, w = 1440 * q, h = 810 * q; let tx = CX - x * q, ty = CY - y * q; tx = w > 1800 ? cl(tx, 1920 - w - 60, 60) : (1920 - w) / 2; ty = cl(ty, Math.min(1080 - h - 150, 54), 54); if (h < 870) ty = 54;
    const k = s.enter ? spring(u, .75, 6.5) : 1; const ex = s.enter === 'slide' ? (1 - k) * 1500 : 0, ey = s.enter === 'rise' ? (1 - k) * 900 : 0, tilt = s.enter === 'rise' ? (1 - k) * 16 : 0;
    win.style.visibility = 'visible'; win.style.opacity = s.enter ? cl(u / .15) : 1; win.style.transform = `perspective(2400px) translate(${tx + ex}px,${ty + ey}px) rotateX(${tilt}deg) scale(${q})`;
    let so = 0; for (const [a, z2, bx] of s.spots ?? []) if (t >= a - .05 && t <= z2 + .35) { const o = Math.min(out((t - a) / .4), cl((z2 + .35 - t) / .35)); if (o >= so) { so = o; const pad = mix(26, 5, out((t - a) / .5)); spot.style.cssText = `left:${bx[0] - pad}px;top:${bx[1] - pad}px;width:${bx[2] + pad * 2}px;height:${bx[3] + pad * 2}px`; } } spot.style.opacity = so; spot.style.visibility = so ? 'visible' : 'hidden';
    cover.forEach((e, i) => { e.style.visibility = 'hidden'; if (s.rows && r[i]) { const k3 = out((u - .45 - i * .17) / .4); if (k3 < 1) e.style.cssText = `position:absolute;background:#FBF9F4;left:${r[i][0] - 1 + 846 * k3}px;top:${r[i][1] + (i ? .5 : -1)}px;width:${846 * (1 - k3)}px;height:${r[i][3] + 1}px`; } if (s.lines && B.lines[i]) { const L = B.lines[i], k3 = cl((u - .5 - i * .62) / .6); if (k3 < 1) e.style.cssText = `position:absolute;background:#FBF9F4;left:${L[0] - 22 + (L[2] + 22) * k3}px;top:${L[1]}px;width:${(L[2] + 22) * (1 - k3)}px;height:${L[3]}px`; } });
  } else { win.style.visibility = spot.style.visibility = 'hidden'; cover.forEach(e => e.style.visibility = 'hidden'); }
  drawTitle(T1, u, s?.title === T1, fade); drawTitle(T2, u, s?.title === T2, fade);
  { const on = s?.rule, k = spring(u, .9, 6.5); put(rule, 960, mix(1500, 490, k), 1.18 + u * .012, (1 - k) * 5, on ? fade : 0); [...rule.querySelectorAll('.r')].forEach((e, i) => { const q = out((u - .7 - i * .5) / .35); e.style.opacity = q; e.style.transform = `translateX(${(1 - q) * 60}px)`; }); }
  { const k = spring(u, 1, 6.5); put(appr, 960, mix(1400, 486, k), mix(.9, 1, k), 0, s?.card ? 1 : 0); if (s?.card) appr.style.boxShadow = `0 0 0 3000px rgba(15,20,32,${.34 * cl(u / .3)}),0 40px 90px rgba(17,24,39,.35)`; }
  put(cut, 960, 120, spring(u, 1.6, 8), 0, s?.cut ? cl(u / .1) * fade : 0);
  trio.forEach((q, i) => { const on = s?.trio, a = g(9, 0, [0, .43, .68][i]) - .12, z = i < 2 ? g(9, 0, [.43, .68][i]) - .12 : end, v = t - a, k = spring(v, 1.2, 6.5), o = on && t >= a && t < z ? 1 : 0; put(q.w, 960, 330, 1, 0, o); put(q.c, 960, mix(1500, i ? 790 : 800, k), i ? 1 : .92, mix(8, [-2, 2, -1][i], k), o); [...q.w.children].forEach((e, j) => { const w = out((v - j * .05) / .16); e.style.opacity = w; e.style.transform = `translateY(${(1 - w) * 60}px)`; e.style.color = rgb([17, 17, 17], [40, 103, 208], (v - .35 - j * .03) / .2); }); });
  if (t >= 9.7) { if (s?.cloud) drawCloud(cloud, u, { cam: -260 + 900 * io(u / 3.6), gather: io((t - last + .55) / .85), appear: u + .2 }); else cloud.forEach(x => x.e.style.visibility = 'hidden');
    if (t > last - .1) logo(brand, op.tag, t, last - .1); else { logo(brand, op.tag, 99, 0, 9); put(op.tag, 0, 0, 1, 0, 0); brand.style.opacity = s?.trio || s?.cloud ? 0 : s?.clip ? 1 - cl((camera(s.moves, t)[2] - 1.005) / .03) : 1; } }
  put(url, 960, 790, spring(t - last - 1.6, 1.5, 7), 0, cl((t - last - 1.6) / .1));
  caps.forEach(q => { const k = out((t - q.a) / .22), o = t >= q.a - .02 && t < q.b ? Math.min(k, q.last ? cl((q.b - t) / .2) : 1) : 0; q.e.style.visibility = o ? 'visible' : 'hidden'; q.e.style.opacity = o; q.e.style.transform = `translate(-50%,${(1 - k) * 22}px) scale(${mix(.96, 1, k)})`; });
  $('flash').style.opacity = Math.max(s?.flash ? 1 - cl(u / .25) : 0, SHOTS[n + 1]?.flash ? cl(1 - (end - t) / .12) : 0, cl((t - END + .5) / .5));
  $('bg').style.transform = `translate(${-20 * Math.sin(t / 9)}px,${-14 * Math.cos(t / 7)}px)`;
};
window.READY = 1;

// Opening: three jobs typed large, each tinted by its real screen card, then a 3D cloud of screens, then the logo.
import { cl, mix, out, io, spring, rgb, rnd, el, put } from './lib.js';
const INK = [17, 17, 17], ACC = [40, 103, 208], STEP = 1.2;
export const WORDS = [['결산', 'pnl', 'calculator', 760], ['조사', 'compare', 'search', 880], ['보고', 'brief', 'clipboard-check', 960]];
const CLOUD = ['compare', 'office', 'pnl', 'approval', 'digest', 'mail', 'brief', 'workflow', 'cost', 'pnl-chart', 'office-live', 'recommend', 'run-done', 'pnl-accounts', 'pnl-tiles', 'review', 'workflow-steps', 'office-full'];
export function buildCloud(root) {
  return Array.from({ length: 30 }, (_, i) => { const e = el(root, 'a card', `<img src="/assets/cards/${CLOUD[i % CLOUD.length]}.png">`, 'visibility:hidden'); const a = i * 2.39996, R = 150 + 205 * Math.sqrt(i); const wide = /tiles|chart|review|cost|steps|approval|brief|recommend/.test(CLOUD[i % CLOUD.length]);
    e.style.width = (wide ? 860 : 700) + 'px'; return { e, x: Math.cos(a) * R * 1.5, y: Math.sin(a) * R * .82, z: -1300 * rnd(i + 3) + 260 - (i < 3 ? 200 : 0), r: (rnd(i + 40) - .5) * 9 }; });
}
// cam: distance the camera has moved back · gather: 0..1 cards pulled to the centre
export function drawCloud(cards, t, { cam, gather = 0, alpha = 1, appear }) {
  cards.forEach((c, i) => { const k = appear === undefined ? 1 : spring(appear - i * .028, .9, 5.5), z = c.z - cam, far = cl(1 + (z + 1300) / 1900, .25, 1), drift = t * (10 + 14 * (1 + c.z / 1500));
    const x = c.x * mix(1.7, 1, k) * (1 - gather) - drift * (1 - gather), y = c.y * mix(1.7, 1, k) * (1 - gather); const o = cl(k * 3) * far * alpha * (1 - cl((gather - .55) / .4));
    c.e.style.visibility = o < .01 ? 'hidden' : 'visible'; c.e.style.opacity = o; c.e.style.transform = `translate(960px,540px) translate(-50%,-50%) translate3d(${x}px,${y}px,${z}px) rotateY(${(-c.x / 95).toFixed(2)}deg) rotateX(${(c.y / 80).toFixed(2)}deg) rotate(${c.r * (1 - gather)}deg)`; });
}
export function opening(over, icon) {
  const W = WORDS.map(([w, img, ic, cw]) => ({ word: el(over, 'a word', [...w].map(c => `<i>${c}</i>`).join(''), 'font-size:380px'), card: el(over, 'a card', `<img src="/assets/cards/${img}.png">`, `width:${cw}px`), chip: el(over, 'a chip on', icon(ic) + w, 'font-size:46px;padding:18px 38px 20px 28px') }));
  const tag = el(over, 'a word', [...'작은 회사의 AI 팀'].map(c => `<i>${c === ' ' ? '&nbsp;' : c}</i>`).join(''), 'font-size:92px;font-weight:750');
  const hideAll = () => { W.forEach(w => [w.word, w.card, w.chip].forEach(e => put(e, 0, 0, 1, 0, 0))); put(tag, 0, 0, 1, 0, 0); };
  return { hideAll, tag, draw(t, cloud, brand) {
    W.forEach((w, i) => { const u = t - .15 - i * STEP, L = [...w.word.children]; const leave = io((u - .82) / .34), hit = spring(u - .36, 1.5, 8), away = io((t - 3.75) / .5);
      if (u < 0 || t > 4.4) return [w.word, w.card, w.chip].forEach(e => put(e, 0, 0, 1, 0, 0));
      L.forEach((e, j) => { const k = out((u - j * .15) / .16); e.style.opacity = k; e.style.transform = `translateY(${(1 - k) * 60}px)`; e.style.color = rgb(INK, ACC, (u - .5 - (1 - j) * .1) / .14); });
      const shift = out((u - .36) / .3) * -470, cx = 300 + i * 290, cy = 150;
      put(w.word, mix(960 + shift, cx, leave), mix(540, cy, leave), mix(1, .16, leave), 0, 1 - cl((u - 1.02) / .1));
      put(w.card, mix(2700, 1850 - WORDS[i][3] / 2, hit), 540 + (i % 2 ? 12 : -12), mix(1, .72, leave), mix(16, 3 - i * 2, hit), u < .36 ? 0 : 1 - cl((u - 1.0) / .16));
      put(w.chip, cx, cy, mix(.6, 1, spring(u - 1.0, 1.7, 8)) * (1 - away * .3), 0, cl((u - 1.0) / .08) * (1 - away)); });
    if (t > 3.55 && t < 7.4) drawCloud(cloud, t - 3.55, { cam: -260 + 900 * io((t - 3.6) / 3.1), gather: io((t - 6.0) / .95), appear: t - 3.6 }); else cloud.forEach(c => c.e.style.visibility = 'hidden');
    logo(brand, tag, t, 6.55, 9.0);
  } };
}
// logo springs in with the tagline, then shrinks to the top-left corner and stays there
export function logo(brand, tag, t, at, to) {
  const k = spring(t - at, 1.3, 6.5), m = to ? io((t - to) / .6) : 0, s = mix(mix(.55, 1, k), .19, m), w = 760 * s, h = 181 * s;
  brand.style.opacity = cl((t - at) / .15); brand.style.transform = `translate(${mix(960 - w / 2, 44, m)}px,${mix(452 - h / 2, 11, m)}px) scale(${s})`;
  put(tag, 960, 640, 1, 0, t < at + .3 ? 0 : 1 - cl(m * 3)); [...tag.children].forEach((e, i) => { const q = out((t - at - .35 - i * .045) / .22); e.style.opacity = q; e.style.transform = `translateY(${(1 - q) * 34}px)`; });
}

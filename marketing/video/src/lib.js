export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k;
export const out = (x) => 1 - Math.pow(1 - cl(x), 3), io = (x) => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const spring = (t, f = 1.5, d = 7) => t <= 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(2 * Math.PI * f * t); // slight overshoot, then settles
export const rgb = (a, b, k) => 'rgb(' + a.map((v, i) => Math.round(mix(v, b[i], cl(k)))) + ')';
export const rnd = (s) => { const x = Math.sin(s * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
export const el = (parent, cls, html = '', css = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; e.style.cssText = css; parent.appendChild(e); return e; };
// centre an element on (x, y)
export const put = (e, x, y, s = 1, r = 0, o = 1, extra = '') => { e.style.visibility = o <= .001 ? 'hidden' : 'visible'; e.style.opacity = o; e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) ${extra} rotate(${r}deg) scale(${s})`; };

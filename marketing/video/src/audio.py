"""Narration to -16 LUFS plus quiet synthesised ticks, whooshes and taps → out/audio.wav. Needs numpy + scipy."""
import json, re, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
O = Path(__file__).resolve().parent.parent / 'out'; SR = 48000; TL = json.loads((O / 'timeline.json').read_text()); mix = np.zeros(int(TL['total'] * SR) + SR); rng = np.random.default_rng(7)
def add(x, t, g): i = int(max(t, 0) * SR); n = min(len(x), len(mix) - i); mix[i:i+n] += x[:n] * g
def band(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def tick(): t = np.arange(int(.03 * SR)) / SR; return band(rng.normal(size=len(t)), 1800, 6000) * np.exp(-t * 190)
def tap(): t = np.arange(int(.16 * SR)) / SR; return np.sin(2 * np.pi * (150 + 90 * np.exp(-t * 60)) * t) * np.exp(-t * 34) + .12 * tick_pad(len(t))
def tick_pad(n): x = tick(); return np.pad(x, (0, n - len(x)))
def whoosh(d): n = int(d * SR); t = np.linspace(0, 1, n); a, b = band(rng.normal(size=n), 250, 900), band(rng.normal(size=n), 900, 3800); return (a * (1 - t) + b * t) * np.sin(np.pi * t ** .7) ** 2
def norm(f): return lambda *a: (lambda x: x / np.abs(x).max())(f(*a))
tick, tap, whoosh = norm(tick), norm(tap), norm(whoosh); G = 10 ** (-24 / 20); P = TL['paras']; g = lambda p, i, f=0: P[p-1]['sents'][i]['a'] + f * (P[p-1]['sents'][i]['b'] - P[p-1]['sents'][i]['a'])
for i in range(3):
    b = .15 + i * 1.2; add(tick(), b, G); add(tick(), b + .15, G); add(whoosh(.42), b + .3, G); add(tap(), b + .6, G * 1.6); add(tick(), b + 1.02, G * .7)
add(whoosh(1.3), 3.5, G * 1.2); add(whoosh(.9), 6.0, G); add(tap(), 6.75, G * 1.8); add(whoosh(.6), 9.1, G)
for t in [g(2,2)-.2, g(3,0)-.3, g(3,1)-.25, g(3,2)-.3, g(5,0)-.3, g(5,1)-.25, g(6,0,.36), g(7,0)-.35, g(7,1)-.3, g(8,0,.36), g(8,1)-.25, g(8,2)-.3, g(9,0)-.3, g(9,1)-.3]: add(whoosh(.45), t, G * .6)
for t in [g(3,2)+1.0, g(5,1)+.1, g(6,0)+.25, g(9,0,.43), g(9,0,.68)]: add(tap(), t, G)
for i in range(4): add(tick(), g(3,1) + .55 + i * .5, G * .8)
f = O / 'voice.wav'; e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(f), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; lufs = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1])
sr, v = wavfile.read(f); v = v.astype(np.float64) / 32768 * 10 ** ((-19 - lufs) / 20)  # two identical channels add 3 LU
v = v[:len(mix)]; lim = 10 ** (-1.5 / 20); s = mix.copy(); s[:len(v)] += v; s = np.where(np.abs(s) > .7, np.sign(s) * (.7 + (lim - .7) * np.tanh((np.abs(s) - .7) / (lim - .7))), s)
s = s[:int(TL['total'] * SR)]; wavfile.write(O / 'audio.wav', SR, (np.stack([s, s], 1) * 32767).astype(np.int16)); print('voice was', lufs, 'LUFS')

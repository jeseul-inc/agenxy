"""Trim each paragraph recording, find sentence boundaries, and write out/timeline.json + out/voice.wav.
python3 src/timing.py [voice folder]"""
import json, re, subprocess, sys
from pathlib import Path
R = Path(__file__).resolve().parent.parent; O = R / 'out'; O.mkdir(exist_ok=True); W = O / 'voice'; W.mkdir(exist_ok=True)
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else R / 'voice'
MAXGAP, PARA_GAP, P1_AT, OPEN_END = .5, .5, 6.0, 9.7
S = json.loads((R / 'script/script-v3.json').read_text(encoding='utf-8'))
def run(*a): return subprocess.run(a, capture_output=True, text=True, check=True)
def dur(f): return float(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)).stdout)
t, paras, inputs = 0, [], []
for i, text in enumerate(S):
    o = W / f'v{i+1:02d}.wav'; k = 'silenceremove=start_periods=1:start_threshold=-45dB'
    run('ffmpeg', '-y', '-loglevel', 'error', '-i', str(SRC / f'{i+1:02d}.wav'), '-af', f'{k},areverse,{k},areverse', '-ar', '48000', '-ac', '1', str(o)); D = dur(o)
    e = run('ffmpeg', '-hide_banner', '-nostats', '-i', str(o), '-af', 'silencedetect=n=-38dB:d=0.16', '-f', 'null', '-').stderr
    gaps = list(zip(map(float, re.findall(r'silence_start: ([\d.]+)', e)), map(float, re.findall(r'silence_end: ([\d.]+)', e))))
    sents = [s.strip() for s in re.findall(r'[^.?!]+[.?!]+', text)]; L = [len(re.sub(r'\s', '', s)) for s in sents]; cuts, c = [], 0
    for l in L[:-1]:
        c += l; x = D * c / sum(L); ok = [g for g in gaps if g[0] > (cuts[-1][1] if cuts else 0)]
        cuts.append(min(ok, key=lambda g: abs((g[0]+g[1])/2 - x) - 2*(g[1]-g[0])) if ok else (x, x))
    s0 = [0] + [g[1] for g in cuts]; s1 = [g[0] for g in cuts] + [D]
    drop = [(a + MAXGAP/2, b - MAXGAP/2) for a, b in gaps if b - a > MAXGAP + .05 and b < D - .05]
    if drop:
        z = W / 'z.wav'; run('ffmpeg', '-y', '-loglevel', 'error', '-i', str(o), '-af', "asetnsamples=n=240,aselect='not(" + '+'.join(f'between(t,{a:.3f},{b:.3f})' for a, b in drop) + ")',asetpts=N/SR/TB", str(z)); z.replace(o)
        m = lambda x: x - sum(max(0, min(x, b) - a) for a, b in drop); s0 = [m(x) for x in s0]; s1 = [m(x) for x in s1]; D = dur(o); s1[-1] = D
    start = P1_AT if i == 0 else max(t + PARA_GAP, OPEN_END + .2 if i == 1 else 0)
    paras.append({'start': round(start, 3), 'end': round(start + D, 3), 'sents': [{'text': x, 'a': round(start + a, 3), 'b': round(start + b, 3)} for x, a, b in zip(sents, s0, s1)]}); inputs.append((o, start)); t = start + D
total = round(t + 1.6, 2)
json.dump({'total': total, 'openEnd': OPEN_END, 'paras': paras}, open(O / 'timeline.json', 'w'), ensure_ascii=False, indent=1)
cmd = ['ffmpeg', '-y', '-loglevel', 'error']; [cmd.extend(['-i', str(f)]) for f, _ in inputs]
fc = ';'.join(f'[{n}]adelay={int(s*1000)}[a{n}]' for n, (_, s) in enumerate(inputs)) + ';' + ''.join(f'[a{n}]' for n in range(len(inputs))) + f'amix=inputs={len(inputs)}:normalize=0,apad,atrim=0:{total}[o]'
run(*cmd, '-filter_complex', fc, '-map', '[o]', str(O / 'voice.wav')); print('total', total)
for i, p in enumerate(paras):
    for s in p['sents']: print(i + 1, s['a'], s['b'], s['text'])

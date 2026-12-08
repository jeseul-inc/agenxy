"""Build wind, a sparse bowed drone, wing strokes and ice contacts on the scene clock."""
import wave
import numpy as np


def soundtrack(scenes, path):
    rate = 24000
    rng = np.random.default_rng(24)
    seconds = sum(scene['seconds'] for scene in scenes)
    t = np.arange(seconds*rate) / rate
    air = np.interp(t, np.arange(0, seconds+1, .002), rng.standard_normal((seconds+1)*500))
    mix = .023*air*(1+.4*np.sin(t*.63))
    offset = 0
    for scene in scenes:
        length = scene['seconds']
        local = np.arange(rate*length)/rate
        tone = 98 if scene['action'] in ('dawn','rope') else 73.416
        harmonics = np.sin(2*np.pi*tone*local)+.36*np.sin(2*np.pi*tone*1.5*local)
        layer = .032*harmonics*np.minimum(1,local/4)*np.minimum(1,(length-local)/4)
        for jump in scene.get('jumps', []):
            for beat in range(4):
                onset = round((jump+beat)*rate)
                x = np.arange(rate//3)/rate
                noise = np.convolve(rng.standard_normal(len(x)),np.ones(10)/10,'same')
                envelope = np.sin(np.pi*x*3)**2 if beat<3 else np.exp(-22*x)
                stroke = noise*.28 if beat<3 else .18*np.sin(2*np.pi*(125*x-95*x*x))+noise*.35
                sample = stroke*envelope
                if onset+len(x)<=len(layer):
                    layer[onset:onset+len(x)] += sample
        mix[offset:offset+len(layer)] += layer
        offset += len(layer)
    mix *= np.minimum(1,t/2)*np.minimum(1,(seconds-t)/3)
    with wave.open(str(path),'wb') as out:
        out.setparams((1,2,rate,0,'NONE','not compressed'))
        out.writeframes((np.clip(mix,-1,1)*32767).astype('<i2').tobytes())

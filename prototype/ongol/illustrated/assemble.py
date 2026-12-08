"""Build the illustrated cut from complete paintings and an editable shot clock."""
import json
import os
import subprocess
import wave
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

HERE = Path(__file__).resolve().parent
CACHE = HERE.parent/'.render'/'illustrated'
CACHE.mkdir(parents=True,exist_ok=True)
CUTS = json.loads((HERE/'cuts.json').read_text())
EDIT = json.loads((HERE/'edit.json').read_text())
FONT = ImageFont.truetype(os.getenv('ONGOL_FONT','/System/Library/Fonts/AppleSDGothicNeo.ttc'),40)
RATE = 32000


def foley(kind, rng):
    length = {'wing':.34,'snow':.46,'ice':.32,'crack':.48,'rope':1.12}[kind]
    x = np.arange(int(RATE*length))/RATE
    noise = rng.normal(size=len(x))
    if kind=='wing':
        # A broad cloth swish with one soft transient, varied separately for each take.
        brushed = np.convolve(noise,np.ones(19)/19,'same')
        return brushed*np.sin(np.pi*x/length)**2 * (.55+.45*np.exp(-((x-.08)/.03)**2))
    if kind=='rope':
        return .13*noise*np.sin(np.pi*x/length)**2*(.7+.3*np.sin(x*27))
    if kind=='snow':
        return np.convolve(noise,np.ones(13)/13,'same')*np.exp(-12*x)
    freq = 540 if kind=='ice' else 1460
    return (.19*np.sin(2*np.pi*freq*x)+.32*noise)*np.exp(-28*x)


def mix(events, seconds):
    rng = np.random.default_rng(192)
    t = np.arange(round(seconds*RATE))/RATE
    env = np.interp(t,[0,39,60,81,89,104,seconds],[.7,.4,1.1,1.3,.35,.65,.2])
    wind = np.interp(t,np.arange(len(t)//50+2)*50/RATE,rng.normal(size=len(t)//50+2))
    signal = wind*.025*env*(.75+.25*np.sin(t*.7))
    for onset,note in [(3,98),(14,130.81),(42,87.31),(58,98),(82,146.83),(90,196),(110,164.81)]:
        start = round(onset*RATE)
        if start>=len(t):
            continue
        x = np.arange(min(7*RATE,len(t)-start))/RATE
        signal[start:start+len(x)] += .035*np.sin(np.pi*x/7)**2*(np.sin(2*np.pi*note*x)+.32*np.sin(2*np.pi*note*1.5*x))
    for onset,kind,gain in events:
        s = round(onset*RATE)
        effect = foley(kind,rng)[:len(signal)-s]
        signal[s:s+len(effect)] += gain*effect
    signal *= np.minimum(1,t)*np.minimum(1,(seconds-t)/2)
    with wave.open(str(CACHE/'mix.wav'),'wb') as out:
        out.setparams((1,2,RATE,0,'NONE','not compressed'))
        out.writeframes((np.clip(signal,-1,1)*32767).astype('<i2').tobytes())


def main():
    frames,events,manifest = [],[],[]
    clock = 0
    for name,*shots in CUTS:
        info = EDIT[name]
        picture = Image.open(next((HERE/'art').glob(name+'.*'))).convert('RGB')
        w,h = picture.size
        for offset,kind,gain in info.get('foley',[]):
            events.append((clock+offset,kind,gain))
        for i,shot in enumerate(shots):
            duration = info['seconds'][i]
            x,y = i%2*w//2,i//2*h//2
            boxes = info.get('boxes')
            box = boxes[i] if boxes else (x+7,y+7,x+w//2-7,y+h//2-7)
            im = ImageOps.fit(picture.crop(box),(1280,720),method=Image.Resampling.LANCZOS)
            frames.append(im.resize((240,135)))
            if info.get('caption',[None])[0]==i:
                overlay=Image.new('RGBA',im.size)
                d=ImageDraw.Draw(overlay)
                for row in range(550,720):
                    d.line((0,row,1280,row),fill=(10,17,25,round((row-550)*.95)))
                d.text((640,661),info['caption'][1],font=FONT,anchor='ms',fill='#fff4dc',stroke_width=1,stroke_fill='#343137')
                if name==CUTS[-1][0] and i==len(shots)-1:
                    d.text((640,700),'SoloSquad',font=FONT.font_variant(size=22),anchor='ms',fill='#fff4dc')
                im=Image.alpha_composite(im.convert('RGBA'),overlay).convert('RGB')
            filename=f'{name}-{i}.jpg'
            im.save(CACHE/filename,quality=95)
            manifest.extend([f"file '{filename}'",f'duration {duration}'])
            clock+=duration
    manifest.append(f"file '{filename}'")
    sheet=Image.new('RGB',(240*4,135*len(CUTS)))
    for i,im in enumerate(frames):
        sheet.paste(im,(i%4*240,i//4*135))
    sheet.save(HERE/'storyboard.jpg',quality=92)
    (CACHE/'cut.txt').write_text('\n'.join(manifest)+'\n')
    mix(events,clock)
    target=HERE.parent/'ongol.mp4'
    temp=target.with_suffix('.partial.mp4')
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i',str(CACHE/'cut.txt'),'-i',str(CACHE/'mix.wav'),'-vf','fps=24','-t',str(clock),'-c:v','libx264','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-movflags','+faststart',str(temp)],check=True)
    temp.replace(target)


if __name__=='__main__':
    main()

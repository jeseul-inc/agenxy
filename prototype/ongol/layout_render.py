"""Render an editable ink-wash film from the scene list and original 2D character drawings."""
import hashlib
import json
import math
import os
import subprocess
from functools import lru_cache
from pathlib import Path

from sound import soundtrack
from drawing import penguin
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent
CACHE = ROOT / '.render'
CACHE.mkdir(exist_ok=True)
SCENES = json.loads((ROOT / 'scenes.json').read_text())
SHOTS = json.loads((ROOT / "development/shots.json").read_text())
W, H, FPS = 1280, 720, 24
FONT = ImageFont.truetype(os.getenv('ONGOL_FONT', '/System/Library/Fonts/AppleSDGothicNeo.ttc'), 36)
PI = math.pi


def clamp(x):
    return min(1, max(0, x))


def ease(x):
    x = clamp(x)
    return x*x*(3-2*x)


@lru_cache(maxsize=800)
def sprite(pose, frame, height, facing):
    src = penguin(pose,frame)
    src = src.crop(src.getbbox())
    src.thumbnail((height*2, height), Image.Resampling.LANCZOS)
    return ImageOps.mirror(src) if facing > 0 else src


def actor(canvas, x, y, height, pose='stand', phase=0, facing=1, angle=0, sprite_fn=sprite):
    counts = {'stand': 1, 'walk': 8, 'wave': 8, 'hop': 6}
    img = sprite_fn(pose, int(phase*counts[pose]) % counts[pose], height, facing)
    if angle:
        img = img.rotate(angle, Image.Resampling.BICUBIC, expand=True)
    canvas.paste(img, (int(x-img.width/2), int(y-img.height)), img)


def actors(im, scene_data, t, draw_actor=actor):
    scene = scene_data["action"]
    draw = ImageDraw.Draw(im)
    if scene == 'village':
        for i in range(5):
            draw_actor(im, 440-i*64-190*ease((t-4)/10), 580-i*5, 52-i*3, 'walk', t+i, -1)
        draw_actor(im, 790, 621, 99, 'stand', angle=-3*ease(t/6))
    elif scene == 'practice':
        jumps = scene_data['jumps']
        index = max(0,sum(t>=start for start in jumps)-1)
        start = jumps[index]
        u = clamp((t-start)/3)
        xpos = 340+195*(index+u)
        altitude = 96*math.sin(PI*u)
        angle = -25*math.sin(PI*clamp((t-start-2.6)/1.1))
        draw_actor(im,xpos,605-altitude,132,'hop' if 0<u<1 else 'stand',t-start,angle=angle)
        draw_actor(im, 120+48*t, 632, 102, 'walk', t*1.5)
    elif scene == 'alone':
        for i in range(5):
            draw_actor(im, 500-i*76-33*t, 567-i*3, 61, 'walk', t+i, -1)
        draw_actor(im, 560+440*ease((t-2)/12), 620, 104, 'walk' if 2<t<14 else 'stand', t*1.4)
    elif scene == 'climb':
        points = scene_data['ledges']
        index = max(0,sum(t>=start for start in scene_data['jumps'])-1)
        x,y = points[index]
        xx,yy = points[index+1]
        u = clamp((t-scene_data['jumps'][index])/3)
        draw_actor(im, x+(xx-x)*u, y+(yy-y)*u-55*math.sin(PI*u), 70,
              'hop' if 0<u<1 else 'stand', (t-scene_data['jumps'][index])%1, 1 if xx>x else -1)
    elif scene == 'rope':
        summit, foot = scene_data['rope']
        u = ease((t-3)/5)
        end = tuple(a+(b-a)*u for a,b in zip(summit,foot))
        draw.line([tuple(summit),end],fill=(158,103,69),width=5)
        draw_actor(im,*summit,74,'wave',t/3,-1)
        for i in range(4):
            v = clamp((t-8-i*1.5)/15)
            x,y = (a+(b-a)*v for a,b in zip(foot,summit))
            draw_actor(im,x-i*15,y+10,52,'walk',t+i)
    elif scene == 'dawn':
        for i in range(6):
            draw_actor(im,220+105*i+80*ease((t-i)/7),575+int(15*math.sin(i)),70+i*3,
                  'walk' if i<t<i+7 else 'stand',t+i)
        draw_actor(im, 983, 586, 101, 'wave', t/4,-1)


def render(scene_data, plate, out):
    seconds = scene_data['seconds']
    base = ImageOps.fit(Image.open(plate).convert('RGB'),(W+40,H+24),method=Image.Resampling.LANCZOS)
    cmd = ['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','21','-pix_fmt','yuv420p',str(out)]
    proc = subprocess.Popen(cmd,stdin=subprocess.PIPE)
    try:
        for frame in range(seconds*FPS):
            t = frame/FPS
            x = round(40*ease(t/seconds))
            im = base.crop((x,12,x+W,12+H))
            actors(im,scene_data,t)
            shot = next(shot for shot in reversed(SHOTS[scene_data['id']]) if shot[0]<=t)
            im = im.crop(tuple(shot[2])).resize((W,H),Image.Resampling.BILINEAR)
            draw = ImageDraw.Draw(im,'RGBA')
            for i in range(32):
                px = int((i*193.1+t*(6+i%7))%W)
                py = int((i*83.7+t*(2+i%3))%H)
                draw.ellipse((px,py,px+2,py+2),fill=(225,234,236,80))
            alpha = ease((t-2)/1.1)*ease((seconds-2-t)/1.1)
            if scene_data['action']=='dawn':
                alpha = ease((t-10)/2)
            if alpha:
                # A soft ink wash keeps the Korean line legible over bright snow.
                scrim = Image.new('RGBA',(1,135))
                scrim.putdata([(12,22,35,round(170*alpha*ease(y/91))) for y in range(135)])
                band = scrim.resize((W,135))
                im.paste(band,(0,H-135),band)
                label = Image.new('RGBA',im.size)
                d = ImageDraw.Draw(label)
                d.text((W/2,H-57),scene_data['line'],font=FONT,anchor='ms',fill=(255,249,233,round(255*alpha)),stroke_width=2,stroke_fill=(21,29,35,round(210*alpha)))
                im.paste(label,mask=label.getchannel('A'))
            if scene_data['action']=='dawn' and t>15:
                d = ImageDraw.Draw(im)
                d.text((W/2,170),'SoloSquad',font=FONT,anchor='ms',fill='#293243')
            fade = min(ease(t/.55),ease((seconds-t)/.65))
            if fade<1:
                im = Image.blend(Image.new('RGB',im.size,'#121922'),im,fade)
            proc.stdin.write(im.tobytes())
    finally:
        proc.stdin.close()
    if proc.wait():
        raise RuntimeError('Scene render failed')


if __name__ == '__main__':
    parts = []
    for scene_data in SCENES:
        plate = next((ROOT/'plates').glob(scene_data['id']+'.*'))
        digest = hashlib.sha256(json.dumps([scene_data,SHOTS[scene_data['id']]]).encode())
        for path in [Path(__file__),plate,Path(FONT.path),ROOT/'drawing.py', ROOT/'development/look.json', ROOT/'development/cel-paths.json']:
            digest.update(path.read_bytes())
        out = CACHE / (scene_data['id']+'-'+digest.hexdigest()[:12]+'.mp4')
        if not out.exists():
            temp = out.with_suffix('.partial.mp4')
            render(scene_data,plate,temp)
            temp.replace(out)
        parts.append(out)
    manifest = CACHE/'concat.txt'
    manifest.write_text(''.join(f"file '{p.name}'\n" for p in parts))
    duration = sum(s['seconds'] for s in SCENES)
    audio = CACHE/'soundtrack.wav'
    soundtrack(SCENES,audio)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i',str(manifest),'-i',str(audio),'-t',str(duration),'-c:v','copy','-c:a','aac','-movflags','+faststart',str(ROOT/'development'/'layout-study.mp4')],check=True)

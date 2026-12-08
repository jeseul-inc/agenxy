"""Build the character sheet, rough shot boards, timed story reel and look frames."""
from functools import lru_cache, partial
import subprocess
from PIL import Image, ImageDraw, ImageOps
import layout_render as film
from drawing import penguin
from sound import soundtrack

out = film.ROOT/'development'
panels = out/'panels'
panels.mkdir(exist_ok=True)
paper = '#efe9dc'
sheet = Image.new('RGB',(1200,640),paper)
draw = ImageDraw.Draw(sheet)
for row,rough in enumerate((True,False)):
    for i,(pose,frame) in enumerate([('stand',0),('walk',2),('hop',3),('wave',4)]):
        figure = penguin(pose,frame,rough)
        figure = figure.crop(figure.getbbox())
        figure.thumbnail((276,280),Image.Resampling.LANCZOS)
        sheet.paste(figure,(i*300+(300-figure.width)//2,row*320+296-figure.height),figure)
sheet.save(out/'character-sheet.png')

def layout(scene):
    im = Image.new('RGB',(1280,720),paper)
    d = ImageDraw.Draw(im)
    action = scene['action']
    if action in ('village','alone','practice'):
        for points in [[(0,0),(320,0),(250,200),(283,340),(100,560),(0,590)],[(1280,0),(970,0),(995,179),(900,366),(1040,490),(910,570),(1280,610)]]:
            d.polygon(points,fill='#bdbbb4',outline='#4c5052',width=4)
        d.line([(0,580),(272,552),(610,575),(1280,563)],fill='#656661',width=4)
        if action!='practice':
            for i in range(5):
                x=65+i*50
                d.polygon([(x,554),(x,531),(x+19,516),(x+36,533),(x+36,556)],outline='#575650',width=3)
    elif action=='climb':
        for i,(x,y) in enumerate(scene['ledges']):
            edge = 0 if i%2==0 else 1280
            d.polygon([(edge,y-35),(x,y),(x+(-24 if i%2==0 else 24),y+24),(edge,y+115)],fill='#9d9e9a',outline='#4a4a48',width=3)
    elif action=='rope':
        top,foot=scene['rope']
        d.polygon([(0,715),tuple(foot),tuple(top),(1280,136),(1280,720)],fill='#b9b8b2',outline='#565653',width=4)
    else:
        d.ellipse((765,310,945,490),outline='#a29b8e',width=4)
        d.line([(0,515),(290,495),(630,510),(960,477),(1280,507)],fill='#696964',width=5)
    return im

# Render the same staging with pencil drawings for the timed boards.
@lru_cache(maxsize=800)
def pencil_sprite(pose,frame,height,facing):
    im = penguin(pose,frame,True)
    im = im.crop(im.getbbox())
    im.thumbnail((height*2,height),Image.Resampling.LANCZOS)
    return ImageOps.mirror(im) if facing>0 else im

sheet = Image.new('RGB',(1200,((sum(map(len,film.SHOTS.values()))+2)//3)*265),paper)
look = Image.new('RGB',(1200,450))
manifest=[]
number=0
for scene_index,scene in enumerate(film.SCENES):
    stage = layout(scene)
    shots=film.SHOTS[scene['id']]
    for i,(start,beat,crop,label) in enumerate(shots):
        panel=stage.copy()
        film.actors(panel,scene,beat,partial(film.actor,sprite_fn=pencil_sprite))
        panel=panel.crop(tuple(crop)).resize((960,540))
        path=panels/f"{scene['id']}-{i+1}.png"
        panel.save(path)
        end=shots[i+1][0] if i+1<len(shots) else scene['seconds']
        manifest += [f"file '{path.relative_to(out)}'",f'duration {end-start}']
        x=number%3*400
        y=number//3*265
        sheet.paste(panel.resize((392,220)),(x,y))
        font=film.FONT.font_variant(size=19)
        ImageDraw.Draw(sheet).text((x+8,y+227),f'{number+1:02}   {label}',font=font,fill='#302e2b')
        number+=1
    plate=next((film.ROOT/'plates').glob(scene['id']+'.*'))
    im=ImageOps.fit(Image.open(plate).convert('RGB'),(1280,720))
    film.actors(im,scene,shots[0][1])
    look.paste(im.resize((400,225)),(scene_index%3*400,scene_index//3*225))
sheet.save(out/'storyboard.jpg',quality=92)
look.save(out/'color-script.jpg',quality=92)
manifest.append(f"file '{path.relative_to(out)}'")
(out/'edit.txt').write_text('\n'.join(manifest)+'\n')
audio=film.CACHE/'guide.wav'
soundtrack(film.SCENES,audio)
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i',str(out/'edit.txt'),'-i',str(audio),'-t',str(sum(s['seconds'] for s in film.SCENES)),'-r','24','-pix_fmt','yuv420p','-c:v','libx264','-c:a','aac','-movflags','+faststart',str(out/'animatic.mp4')],check=True)

# The moving layout pass uses the same cameras and action clock as the clean film.
fps = 8
cmd = ['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','640x360','-r',str(fps),'-i','-','-i',str(audio),'-c:v','libx264','-pix_fmt','yuv420p','-c:a','aac','-movflags','+faststart',str(out/'previz.mp4')]
proc = subprocess.Popen(cmd,stdin=subprocess.PIPE)
rough_actor = partial(film.actor,sprite_fn=pencil_sprite)
try:
    for scene in film.SCENES:
        base = layout(scene)
        for frame in range(fps*scene['seconds']):
            t = frame/fps
            im = base.copy()
            film.actors(im,scene,t,rough_actor)
            shot = next(s for s in reversed(film.SHOTS[scene['id']]) if s[0]<=t)
            im = im.crop(tuple(shot[2])).resize((640,360),Image.Resampling.BILINEAR)
            proc.stdin.write(im.tobytes())
finally:
    proc.stdin.close()
if proc.wait():
    raise RuntimeError('Previsualization render failed')

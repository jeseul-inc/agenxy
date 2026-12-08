"""Paint flat 2D cels from editable outline drawings registered to the product poses."""
import json
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent
LOOK = json.loads((ROOT/'development/look.json').read_text())
CELS = json.loads((ROOT/'development/cel-paths.json').read_text())


def penguin(pose, frame, rough=False):
    cel = CELS[f'{pose}-{frame}']
    ink = LOOK['ink']
    scale = 3
    im = Image.new('RGBA',tuple(n*scale for n in cel['size']))
    draw = ImageDraw.Draw(im)
    for part, color in [('body','coat'),('belly','belly'),('cheek','cheek'),('eye','ink'),('beak','belly')]:
        fill = LOOK['paper'] if rough and part!='eye' else LOOK[color]
        for path in cel[part]:
            points = [(x*scale,y*scale) for x,y in path]
            if part!='beak':
                smooth=[]
                for (x,y),(xx,yy) in zip(points,points[1:]+points[:1]):
                    smooth.extend([(.75*x+.25*xx,.75*y+.25*yy),(.25*x+.75*xx,.25*y+.75*yy)])
                points=smooth
            draw.polygon(points,fill=fill)
            draw.line(points+[points[0]],fill=ink,width=scale*2,joint='curve')
            if part=='beak':
                draw.line([points[0],points[2]],fill=LOOK['stitch'],width=scale)
    return im.resize(tuple(cel["size"]),Image.Resampling.LANCZOS)

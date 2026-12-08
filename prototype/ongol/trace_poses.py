"""Construct editable cel outlines in each Blender pose's original image coordinates."""
import json
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent


def contours(mask, minimum):
    paths, _ = cv2.findContours(mask.astype('uint8'), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    return [cv2.approxPolyDP(p, .8, True)[:,0,:].tolist()
            for p in sorted(paths,key=cv2.contourArea,reverse=True) if cv2.contourArea(p)>minimum]


def trace(path):
    pixels = np.asarray(Image.open(path).convert('RGBA')).astype(int)
    r,g,b,a = pixels.transpose(2,0,1)
    solid = a>120
    silhouette = contours(solid,12)
    pink = (r>g+45)&(b>g+24)&solid
    white = (np.minimum.reduce([r,g,b])>142)&solid
    # Bridge the cheeks to the face field before filling its outer ink contour.
    face = contours(cv2.morphologyEx((white|pink).astype('uint8'),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)),100)[0]
    inside = np.zeros_like(a,dtype='uint8')
    cv2.fillPoly(inside,[np.array(face,dtype='int32')],1)
    dark = (np.maximum.reduce([r,g,b])<125)&(inside>0)
    eyes = contours(dark,140)[:2]
    cheeks = contours(pink,40)[:2]
    def center(poly):
        m=cv2.moments(np.array(poly,dtype='int32'))
        return np.array([m['m10']/m['m00'],m['m01']/m['m00']])
    if len(eyes)!=2 or len(cheeks)!=2:
        raise ValueError(f'Check face masks in {path}')
    left,right=sorted(map(center,cheeks),key=lambda xy:xy[0])
    across=right-left
    down=np.array([-across[1],across[0]])
    middle=(left+right)/2 + down*.06
    beak=[(middle+offset).round().astype(int).tolist() for offset in
          (-across*.20,-down*.22,across*.20,down*.24)]
    # The photographed hem darkens into the feet. Draw that obscured arc as a
    # single stroke so the edge of a lighting threshold does not become a seam.
    face_array=np.array(face)
    cutoff=face_array[:,1].max()-round(np.ptp(face_array[:,1])*.073)
    top=np.roll(face_array,-face_array[:,1].argmin(),axis=0)
    bottom=np.where(top[:,1]>=cutoff)[0]
    first,last=int(bottom[0]),int(bottom[-1])
    start,end=top[first],top[last]
    arc=[]
    for t in np.linspace(0,1,19):
        pt=start*(1-t)+end*t
        pt[1]+=4*t*(1-t)*(face_array[:,1].max()-cutoff)
        arc.append(pt.round().astype(int).tolist())
    face=top[:first].tolist()+arc+top[last+1:].tolist()
    return dict(size=[pixels.shape[1],pixels.shape[0]],body=silhouette,belly=[face],cheek=cheeks,eye=eyes,beak=[beak])


if __name__=='__main__':
    frames={p.stem:trace(p) for p in sorted((ROOT/'poses').glob('*.png'))}
    (ROOT/'development/cel-paths.json').write_text(json.dumps(frames,separators=(',',':'))+'\n')

"""Turn garbled AI letters in the animated clips into a soft golden glow (real Arabic letters are drawn in Remotion)."""
import subprocess, sys, numpy as np
from PIL import Image, ImageFilter
A="public/arabic/anim"
CFG={"09":dict(roi=None,hue=(36,62),s=0.18,v=0.86,dil=11,gb=5,blur=14),
     "10":dict(roi=(0.5,0.38,0.27,0.42),hue=(30,64),s=0.15,v=0.80,dil=13,gb=6,blur=18)}
def run(n):
    c=CFG[n]; src=f"{A}/s{n}.mp4"; dst=f"{A}/s{n}c.mp4"
    W,H=1280,720
    rd=subprocess.Popen(["ffmpeg","-loglevel","error","-i",src,"-f","rawvideo","-pix_fmt","rgb24","-"],stdout=subprocess.PIPE)
    wr=subprocess.Popen(["ffmpeg","-loglevel","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r","30","-i","-","-c:v","libx264","-crf","18","-pix_fmt","yuv420p",dst],stdin=subprocess.PIPE)
    yy,xx=np.mgrid[0:H,0:W]; xn=xx/W; yn=yy/H
    roi=None
    if c["roi"]:
        cx,cy,rx,ry=c["roi"]; roi=(((xn-cx)/rx)**2+((yn-cy)/ry)**2)<1
    k=0
    while True:
        buf=rd.stdout.read(W*H*3)
        if len(buf)<W*H*3: break
        im=Image.frombuffer("RGB",(W,H),buf,"raw","RGB",0,1)
        hsv=np.array(im.convert("HSV")).astype(np.float32)
        h=hsv[...,0]*360/255; s=hsv[...,1]/255; v=hsv[...,2]/255
        m=(h>c["hue"][0])&(h<c["hue"][1])&(s>c["s"])&(v>c["v"])
        if roi is not None: m&=roi
        mi=Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(c["dil"])).filter(ImageFilter.GaussianBlur(c["gb"]))
        a=(np.array(mi).astype(np.float32)/255)[...,None]
        bl=np.array(im.filter(ImageFilter.GaussianBlur(c["blur"]))).astype(np.float32)
        out=np.array(im).astype(np.float32)*(1-a)+bl*a
        wr.stdin.write(out.clip(0,255).astype(np.uint8).tobytes()); k+=1
    wr.stdin.close(); wr.wait(); print(n,k,"frames",flush=True)
for n in (sys.argv[1:] or ["09","10"]): run(n)

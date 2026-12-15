"""Fill the glowing ribbon / halo of scenes 9 and 10 with real Arabic calligraphy (follows the curves exactly)."""
import subprocess, sys, math, numpy as np
from PIL import Image, ImageFilter
A="public/arabic/anim"
tex=Image.open("public/arabic/letters_texture.png").convert("RGBA")
tex=tex.resize((int(tex.width*0.7),int(tex.height*0.7)),Image.LANCZOS)
TEX=np.array(tex).astype(np.float32)/255
CFG={"09":dict(roi=None,hue=(36,62),s=0.18,v=0.86,d1=15,d2=15,mode="glow"),
     "10":dict(roi=(0.5,0.40,0.29,0.46),hue=(30,64),s=0.15,v=0.78,d1=13,d2=13,mode="fill")}
def run(n):
    c=CFG[n]; src=f"{A}/s{n}.mp4"; dst=f"{A}/s{n}c.mp4"; W,H=1280,720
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
        mimg=Image.fromarray((m*255).astype(np.uint8))
        m1=mimg.filter(ImageFilter.MaxFilter(c["d1"])).filter(ImageFilter.GaussianBlur(5))
        a1=np.array(m1).astype(np.float32)[...,None]/255
        src_f=np.array(im).astype(np.float32)
        if c["mode"]=="glow":
            bl=np.array(im.filter(ImageFilter.GaussianBlur(14))).astype(np.float32)
            base=src_f*(1-a1)+bl*a1
        else:
            # remove the garbled letters: fill from surrounding background (normalised convolution)
            keep=1-np.array(mimg.filter(ImageFilter.MaxFilter(17)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32)[...,None]/255
            num=np.array(Image.fromarray((src_f*keep).clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(22))).astype(np.float32)
            den=np.array(Image.fromarray((keep[...,0]*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(22))).astype(np.float32)[...,None]/255+1e-3
            fill=(num/den).clip(0,255)
            am=1-keep
            base=src_f*keep+fill*am
        m2=mimg.filter(ImageFilter.MaxFilter(c["d2"])).filter(ImageFilter.MaxFilter(c["d2"])).filter(ImageFilter.GaussianBlur(6))
        a2=np.array(m2).astype(np.float32)/255
        ox=int(200+150*math.sin(k/55)); oy=int(40+30*math.cos(k/70))
        t=TEX[oy:oy+H, ox:ox+W]
        alpha=t[...,3:4]*a2[...,None]
        out=base*(1-alpha)+t[...,:3]*255*alpha
        wr.stdin.write(out.clip(0,255).astype(np.uint8).tobytes()); k+=1
    wr.stdin.close(); wr.wait(); print(n,k,"frames",flush=True)
for n in (sys.argv[1:] or ["09","10"]): run(n)

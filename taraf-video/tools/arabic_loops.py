import subprocess, os, sys
A="public/arabic/anim"
# scene -> (clips, seconds needed)
NEED={2:(["c02"],9.1),3:(["c03"],8.1),5:(["c05"],6.9),8:(["c08"],7.2),9:(["c09","c09b"],15.4),10:(["c10","c10b"],12.5)}
ONLY=[int(x) for x in sys.argv[1:]]
for n,(clips,need) in NEED.items():
    if ONLY and n not in ONLY: continue
    if not all(os.path.exists(f"{A}/{c}.mp4") for c in clips): print("skip",n); continue
    with open("/tmp/cc.txt","w") as f:
        for c in clips: f.write(f"file '{os.path.abspath(A)}/{c}.mp4'\n")
    base=f"/tmp/base{n}.mp4"
    subprocess.run(["ffmpeg","-loglevel","error","-y","-f","concat","-safe","0","-i","/tmp/cc.txt","-c","copy",base],check=True)
    dur=5.0417*len(clips)
    k=min(2.0,max(1.0,need/dur))
    out=f"{A}/s{n:02d}.mp4"
    vf=f"setpts={k}*PTS,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1,tpad=stop_mode=clone:stop_duration={max(0,need-dur*k)+0.2:.2f}"
    subprocess.run(["ffmpeg","-loglevel","error","-y","-i",base,"-vf",vf,"-an","-c:v","libx264","-crf","18","-pix_fmt","yuv420p",out],check=True)
    d=subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",out],capture_output=True,text=True).stdout.strip()
    print(n,"k=%.2f"%k,"dur",d,"need",need)

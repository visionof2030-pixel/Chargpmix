import numpy as np, subprocess, json
SR=44100; T=98.2
tl=json.load(open("src/arabic_timeline.json"))
n=int(SR*T); t=np.arange(n)/SR
def hz(m): return 440*2**((m-69)/12)
out=np.zeros(n)
# slow pad cycling gentle chords (D minor-ish warm)
chords=[[50,57,62,65],[46,53,57,62],[43,50,55,58],[45,52,57,61]]
seg=11.0
for i in range(int(T/seg)+1):
    ch=chords[i%4]; a=i*seg; b=min(T,a+seg+1.5)
    ia,ib=int(a*SR),int(b*SR)
    tt=t[ia:ib]-a
    env=np.minimum(1,tt/2.5)*np.minimum(1,(b-a-tt)/2.5)
    for m in ch:
        f=hz(m)
        out[ia:ib]+=env*0.05*(np.sin(2*np.pi*f*tt)+0.4*np.sin(2*np.pi*2*f*tt+0.3)+0.2*np.sin(2*np.pi*f*1.003*tt))
# soft plucks (oud-like feel) on pentatonic
rng=np.random.default_rng(7)
notes=[62,65,67,69,72,74]
k=0
for beat in np.arange(1.0,T-3,1.9):
    m=notes[(k*3+int(rng.integers(0,3)))%6]; k+=1
    ia=int(beat*SR); L=int(1.6*SR); tt=np.arange(L)/SR
    f=hz(m)
    out[ia:ia+L]+=0.05*np.exp(-tt*3.2)*(np.sin(2*np.pi*f*tt)+0.3*np.sin(2*np.pi*2*f*tt))
# chime + shimmer at scene changes
for s in tl["scenes"][1:]+[tl["endAt"]]:
    ia=int((s-0.5)*SR); L=int(1.8*SR); tt=np.arange(L)/SR
    for m,g in ((86,0.05),(91,0.035)):
        f=hz(m); out[ia:ia+L]+=g*np.exp(-tt*2.6)*np.sin(2*np.pi*f*tt)
    noise=rng.standard_normal(L)*np.exp(-((tt-0.5)/0.35)**2)*0.012
    out[ia:ia+L]+=noise
out*=np.minimum(1,t/2)*np.minimum(1,(T-t)/3)
out/=max(1e-9,np.abs(out).max()); out*=0.6
import wave
w=wave.open("/tmp/ar_music.wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
subprocess.run(["ffmpeg","-y","-loglevel","error","-i","/tmp/ar_music.wav","-b:a","160k","public/arabic/music.mp3"],check=True)
print("ok")

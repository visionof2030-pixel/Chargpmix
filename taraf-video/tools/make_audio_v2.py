#!/usr/bin/env python3
"""موسيقى ومؤثرات فيديو «حكايتي مع وطني» (60 ثانية) -> public/soundtrack.mp3
الموسيقى تهدأ تمامًا أثناء فيديو العلم (34 - 50.9) ليظهر صوته الأصلي."""
import subprocess, pathlib, wave, json
import numpy as np
ROOT = pathlib.Path(__file__).resolve().parent.parent
TL = json.loads((ROOT/'src'/'timeline.json').read_text())
SR = 44100; DUR = TL['total']; N = int(SR*DUR)
EMO = TL['emoStart']; END1 = TL['emoEnd']; WARM_A = TL['warmA']; WARM_B = TL['warmB']
PROF = [x['a']+0.2 for x in TL['shots'][1:6]]
STORM_A = TL['shots'][8]['a']-1.5
rng = np.random.default_rng(11)
L = np.zeros(N); R = np.zeros(N)
def add(sig, t, pan=0.0, gain=1.0):
    i = int(t*SR)
    if i >= N: return
    sig = sig[:N-i]*gain
    L[i:i+len(sig)] += sig*(1-max(pan,0)); R[i:i+len(sig)] += sig*(1+min(pan,0))
tt = lambda d: np.arange(int(d*SR))/SR
midi = lambda n: 440.0*2**((n-69)/12)
def bell(f, d=1.8):
    t = tt(d); s = np.sin(2*np.pi*f*t)+0.45*np.sin(2*np.pi*f*2.01*t)*np.exp(-3*t)+0.25*np.sin(2*np.pi*f*3.99*t)*np.exp(-6*t)
    return s*np.minimum(t/0.004,1)*np.exp(-2.6*t)
def pluck(f, d=0.6):
    t = tt(d); s = np.sin(2*np.pi*f*t)+0.3*np.sin(4*np.pi*f*t)*np.exp(-8*t)
    return s*np.minimum(t/0.003,1)*np.exp(-6*t)
def pad(f, d, a=1.0):
    t = tt(d); s = sum(np.sin(2*np.pi*f*(1+x)*t) for x in (-0.004,0,0.004))/3+0.3*np.sin(4*np.pi*f*t)
    return s*np.minimum(t/a,1)*np.minimum((d-t)/a,1)
def noise(d, cutoff):
    n = rng.standard_normal(int(d*SR)); k = max(1,int(SR/cutoff))
    o = np.convolve(n,np.ones(k)/k,mode='same'); return o/(np.max(np.abs(o))+1e-9)
def sparkle(t, g=0.1):
    for i,n in enumerate([88,91,95,100,103]): add(bell(midi(n),0.9), t+i*0.07, pan=-0.5+i*0.25, gain=g)
def whoosh(t, d=1.0, g=0.12):
    n = noise(d,900)*np.sin(np.linspace(0,np.pi,int(d*SR)))**2; add(n,t,gain=g)
def thump(t, g=0.3):
    td = tt(0.35); add(np.sin(2*np.pi*(48+60*np.exp(-25*td))*td)*np.exp(-9*td), t, gain=g)

# جزء 1: 0 - 34 (حلم ثم مهن ثم عزيمة)
BEAT = 60/84; BAR = 4*BEAT
maj = [(60,'M'),(57,'m'),(65,'M'),(67,'M')]
emo = [(57,'m'),(62,'m'),(64,'m'),(57,'m')]
ch = lambda r,k: [r, r+(4 if k=='M' else 3), r+7]
t0 = 0.0; b = 0
while t0 < END1:
    emotional = t0 >= EMO
    r,k = (emo if emotional else maj)[b%4]
    vol = 0.5 if t0 < 8 else 0.8
    fade = 1.0 if t0 < END1-4 else max(0.0,(END1-t0)/4)
    vol *= fade
    for n in ch(r,k): add(pad(midi(n-12), BAR+0.4), t0, gain=0.07*vol)
    add(pad(midi(r-24), BAR+0.3), t0, gain=0.1*vol)
    pat = [0,1,2,1,2,1,0,1] if not emotional else [0,2,1,2]
    step = BEAT/2 if not emotional else BEAT
    for q in range(int(BAR/step)):
        tn = t0+q*step
        if tn >= END1: break
        add(pluck(midi(ch(r,k)[pat[q%len(pat)]]+12)), tn, pan=0.3 if q%2 else -0.3, gain=0.07*vol*(0.45 if t0<8 else 1))
    if t0 >= EMO:
        for q in range(4):
            if q%2==0: thump(t0+q*BEAT, 0.12*vol)
    t0 += BAR; b += 1

sparkle(0.6,0.12)
for t,n in zip(PROF,[84,86,88,91,93]):
    add(bell(midi(n),1.8),t,gain=0.2); add(bell(midi(n+12),1.2),t+0.05,gain=0.06); whoosh(t-0.35,0.6,0.07)
whoosh(EMO-0.4,1.0,0.12)
WL = END1-STORM_A
wind = noise(WL,700)*np.sin(np.linspace(0,np.pi,int(WL*SR)))**0.7; add(wind,STORM_A,gain=0.16)
k = 0
while STORM_A+1.0+k*0.9 < END1-1.5:
    thump(STORM_A+1.0+k*0.9,0.24); thump(STORM_A+1.0+k*0.9+0.26,0.16); k += 1
# جزء 2: حلّ دافئ ثم صمت لفيديو العلم
WL2 = WARM_B-WARM_A
for n in (72,76,79,84): add(pad(midi(n-12),WL2,0.8),WARM_A,gain=0.075)
whoosh(WARM_A-0.1,0.9,0.12)
# بلا أجراس/نقرات رنانة في هذا الجزء (بطلب ولي الأمر)
whoosh(WARM_B-0.4,1.0,0.1)
# ختام هادئ بعد فيديو العلم: وسادة دافئة بلا أجراس
EA = TL['endAt']; EL = TL['endLen']
for n in (60,64,67,72): add(pad(midi(n),EL+0.2,1.2),EA-0.1,gain=0.07)
fade = np.ones(N); fade[:int(0.2*SR)] = np.linspace(0,1,int(0.2*SR))
L*=fade; R*=fade
e0=int((DUR-1.2)*SR); L[e0:]*=np.linspace(1,0,N-e0); R[e0:]*=np.linspace(1,0,N-e0)
m = max(np.abs(L).max(), np.abs(R).max()); L=L/m*0.89; R=R/m*0.89
out = (np.stack([L,R],axis=1)*32767).astype(np.int16)
root = pathlib.Path(__file__).resolve().parent.parent
wav = root/'public'/'soundtrack.wav'
with wave.open(str(wav),'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes())
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(wav),'-b:a','192k',str(root/'public'/'soundtrack.mp3')],check=True)
wav.unlink(); print('ok')

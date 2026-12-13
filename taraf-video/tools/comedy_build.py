#!/usr/bin/env python3
"""فيديو «عملية الكعكة السرية»: يبني src/comedy_timeline.json ويولّد public/comedy/soundtrack.mp3
التعليق: public/comedy/voice/1..9.mp3 (مقطّع من تسجيل جسّار الواحد)
اللقطات: public/comedy/clips/c1..c9 (Seedance، كل لقطة ~5 ثوانٍ)"""
import json, subprocess, pathlib, wave
import numpy as np
root = pathlib.Path(__file__).resolve().parent.parent
pub = root/'public'/'comedy'

def dur(p):
    return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(p)]).decode().strip())

CLIPS = ['c1_group','c2_chair','c3_peek','c4_crawl','c5_distract','c6_shock','c7_saden_cake','c8_cream','c9_mother']
SHOT_LEN = [5.0, 4.3, 4.7, 5.0, 3.0, 2.4, 4.0, 4.2, 4.8]
LINES = [
  "في هذا البيت… عملية سرية لا يعرفها أحد.",
  "مهمتي: إخفاء الكعكة قبل عودة أمي.",
  "لكن هناك طرفًا ثالثًا… لا يُستهان به.",
  "سدن. العمر: سنة. الخبرة: واسعة جدًا.",
  "حاولتُ تشتيتها بلعبة.",
  "فشلتُ.",
  "وفي لحظة غفلة…",
  "سقطت الكعكة… ونجحت عملية سدن.",
  "في هذا البيت… لا أسرار مع سدن.",
]
vd = [dur(pub/'voice'/f'{i}.mp3') for i in range(1, 10)]
shots, voice, caps = [], [], []
t = 0.0
for i in range(9):
    L = SHOT_LEN[i]
    off = 0.12 if vd[i] > 4.4 else 0.3
    shots.append({"clip": f"comedy/clips/{CLIPS[i]}.mp4", "a": round(t, 2), "len": L})
    voice.append({"file": f"comedy/voice/{i+1}.mp3", "at": round(t+off, 2), "dur": round(vd[i], 2)})
    caps.append({"a": round(t+off, 2), "b": round(t+off+vd[i]+0.15, 2), "t": LINES[i]})
    t += L
TOTAL = round(t + 0.7, 2)
tl = {"total": TOTAL, "shots": shots, "voice": voice, "caps": caps}
(root/'src'/'comedy_timeline.json').write_text(json.dumps(tl, ensure_ascii=False, indent=1))
print('total', TOTAL)

# ---------------- موسيقى ومؤثرات ----------------
SR = 44100; N = int(SR*TOTAL)
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(5)
tt = lambda d: np.arange(int(d*SR))/SR
midi = lambda n: 440.0*2**((n-69)/12)
def add(sig, t0, pan=0.0, g=1.0):
    i = int(t0*SR)
    if i >= N: return
    sig = sig[:N-i]*g
    L[i:i+len(sig)] += sig*(1-max(pan, 0)); R[i:i+len(sig)] += sig*(1+min(pan, 0))
def pluck(f, d=0.35):
    x = tt(d); s = np.sin(2*np.pi*f*x)+0.4*np.sin(4*np.pi*f*x)*np.exp(-9*x)
    return s*np.minimum(x/0.004, 1)*np.exp(-9*x)
def bass(f, d=0.3):
    x = tt(d); s = np.sin(2*np.pi*f*x)+0.3*np.sin(6*np.pi*f*x)*np.exp(-12*x)
    return s*np.minimum(x/0.005, 1)*np.exp(-7*x)
def noise(d, c):
    n = rng.standard_normal(int(d*SR)); k = max(1, int(SR/c))
    o = np.convolve(n, np.ones(k)/k, mode='same'); return o/(np.abs(o).max()+1e-9)
def whoosh(t0, d=0.5, g=0.1):
    add(noise(d, 1200)*np.sin(np.linspace(0, np.pi, int(d*SR)))**2, t0, g=g)
def pop(t0, g=0.25):
    x = tt(0.12); add(np.sin(2*np.pi*(300+500*np.exp(-30*x))*x)*np.exp(-25*x), t0, g=g)
def slide(t0, f0, f1, d, g=0.2, saw=False):
    x = tt(d); f = f0*(f1/f0)**(x/d); ph = 2*np.pi*np.cumsum(f)/SR
    s = (2*((ph/(2*np.pi)) % 1)-1) if saw else np.sin(ph)
    add(s*np.minimum(x/0.02, 1)*np.minimum((d-x)/0.05, 1), t0, g=g)

# موسيقى «متسلّلة»: باص منقّط + نغمات خفيفة بإيقاع 104
BPM = 104; B = 60/BPM
walk = [57, 57, 60, 57, 64, 62, 60, 59]     # لحن تجسس مرح
bassl = [45, 45, 52, 45, 48, 45, 52, 43]
mom = next(s for s in shots if 'c9' in s['clip'])['a']
k = 0; tm = 0.0
while tm < mom+0.5:
    add(bass(midi(bassl[k % 8]), 0.28), tm, g=0.14)
    if k % 2 == 0: add(pluck(midi(walk[(k//2) % 8]+12), 0.3), tm+B/2, pan=0.2 if (k//2) % 2 else -0.2, g=0.07)
    tm += B; k += 1
# نهاية: مقطع الأم = نبض خفيف وحيد ثم صمت
for j in range(3): add(bass(midi(41), 0.5), mom+0.2+j*B*1.5, g=0.18)

starts = [s['a'] for s in shots]
for a in starts[1:]: whoosh(a-0.15, 0.4, 0.07)
# مؤثرات الحكاية
s6 = shots[5]['a']; s7 = shots[6]['a']; s8 = shots[7]['a']; s4 = shots[3]['a']
slide(s6+0.75, 330, 110, 1.1, 0.13, saw=True)             # «فشلتُ» — بوق حزين
slide(s7+2.3, 500, 1400, 0.5, 0.14)                          # غمس الإصبع
pop(s7+2.75, 0.2)
pop(s8+0.9, 0.18)
slide(s4+0.9, 900, 250, 0.35, 0.12)                          # حبو سريع
pop(mom+0.35, 0.22)
# باب الأم: صرير بسيط
slide(mom+0.1, 180, 260, 0.9, 0.05, saw=True)

fade = np.ones(N); fade[:int(0.2*SR)] = np.linspace(0, 1, int(0.2*SR))
e = int(0.9*SR); fade[-e:] = np.linspace(1, 0, e)
L *= fade; R *= fade
m = max(np.abs(L).max(), np.abs(R).max()); L = L/m*0.85; R = R/m*0.85
out = (np.stack([L, R], axis=1)*32767).astype(np.int16)
wav = pub/'soundtrack.wav'
with wave.open(str(wav), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes())
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(wav), '-b:a', '192k', str(pub/'soundtrack.mp3')], check=True)
wav.unlink(); print('audio ok')

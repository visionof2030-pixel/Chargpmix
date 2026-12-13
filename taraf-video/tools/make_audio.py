#!/usr/bin/env python3
"""يولّد موسيقى ومؤثرات فيديو ترف (soundtrack) بدون أي مكتبة خارجية سوى numpy.
python3 tools/make_audio.py  ->  public/soundtrack.mp3"""
import subprocess, pathlib, wave
import numpy as np

SR = 44100
DUR = 38.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
L = np.zeros(N)
R = np.zeros(N)

def add(sig, t, pan=0.0, gain=1.0):
    i = int(t * SR)
    if i >= N: return
    sig = sig[: N - i] * gain
    L[i:i + len(sig)] += sig * (1 - max(pan, 0) )
    R[i:i + len(sig)] += sig * (1 + min(pan, 0))

def tt(d): return np.arange(int(d * SR)) / SR
def env(d, a=0.01, r=0.3, curve=3.0):
    t = tt(d); e = np.minimum(t / a, 1.0) * np.exp(-curve * t / max(r, 1e-3) * (1 if r < d else 0.3))
    return e
def midi(n): return 440.0 * 2 ** ((n - 69) / 12)

def bell(f, d=1.6):
    t = tt(d)
    s = (np.sin(2*np.pi*f*t) + 0.45*np.sin(2*np.pi*f*2.01*t)*np.exp(-3*t) + 0.25*np.sin(2*np.pi*f*3.99*t)*np.exp(-6*t))
    return s * np.minimum(t/0.004, 1) * np.exp(-2.6*t)

def pluck(f, d=0.5):
    t = tt(d)
    s = np.sin(2*np.pi*f*t) + 0.3*np.sin(2*np.pi*2*f*t)*np.exp(-8*t)
    return s * np.minimum(t/0.003, 1) * np.exp(-7*t)

def pad(f, d, a=0.8):
    t = tt(d)
    s = sum(np.sin(2*np.pi*f*(1+dt)*t) for dt in (-0.004, 0, 0.004)) / 3
    s += 0.3*np.sin(2*np.pi*f*2*t)
    e = np.minimum(t/a, 1) * np.minimum((d - t)/a, 1)
    return s * e

def lowpass_noise(d, cutoff, order=1):
    n = rng.standard_normal(int(d*SR))
    a = np.exp(-2*np.pi*cutoff/SR)
    out = np.zeros_like(n); y = 0
    for _ in range(order):
        y = 0
        for i in range(len(n)):
            y = a*y + (1-a)*n[i]; out[i] = y
        n = out.copy()
    return out / (np.max(np.abs(out)) + 1e-9)

def fast_noise(d, cutoff):  # vectorised moving-average style filter
    n = rng.standard_normal(int(d*SR))
    k = max(1, int(SR / cutoff))
    out = np.convolve(n, np.ones(k)/k, mode='same')
    return out / (np.max(np.abs(out)) + 1e-9)

# ---------- ملحن الخلفية ----------
BPM = 96
beat = 60 / BPM
bars = int(DUR / (4*beat)) + 1
# (جذر، نوع) لكل مقياس: مبهج في الأول والأخير، أهدأ/أغمق في العاصفة
major_prog = [(60, 'M'), (57, 'm'), (65, 'M'), (67, 'M')]
storm_prog = [(57, 'm'), (62, 'm'), (64, 'm'), (57, 'm')]
def chord(root, kind): return [root, root + (4 if kind == 'M' else 3), root + 7]
for b in range(bars):
    t0 = b * 4 * beat
    if t0 >= DUR: break
    storm = 13 <= t0 < 21
    root, kind = (storm_prog if storm else major_prog)[b % 4]
    ch = chord(root, kind)
    vol = 0.5 if t0 < 4 else 0.8
    if storm: vol = 0.55
    if 21 <= t0 < 26: vol = 1.0
    if t0 >= 26: vol = 0.9
    for n in ch:
        add(pad(midi(n - 12), 4*beat + 0.3), t0, gain=0.07*vol)
    add(pad(midi(root - 24), 4*beat + 0.2), t0, gain=0.1*vol)
    # أربيجيو
    pat = [0, 1, 2, 1, 2, 1, 0, 1] if not storm else [0, 2, 1, 2]
    step = beat/2 if not storm else beat
    for k in range(int(4*beat/step)):
        tn = t0 + k*step
        if tn >= DUR: break
        n = ch[pat[k % len(pat)]] + 12
        gv = 0.07*vol * (0.4 if t0 < 4 else 1)
        add(pluck(midi(n)), tn, pan=0.3 if k % 2 else -0.3, gain=gv)
    # إيقاع خفيف: كيك/نقر
    if t0 >= 4:
        for k in range(4):
            tk = t0 + k*beat
            if storm and k % 2: continue
            td = tt(0.25)
            kick = np.sin(2*np.pi*(55+90*np.exp(-30*td))*td) * np.exp(-14*td)
            add(kick, tk, gain=0.16 if (storm or t0 >= 21) else 0.09)
            if (not storm) and t0 >= 9:
                add(fast_noise(0.06, 6000)*np.exp(-60*tt(0.06)), tk + beat/2, gain=0.035)

# ---------- مؤثرات ----------
def sparkle(t, g=0.12):
    for i, n in enumerate([88, 91, 95, 100, 103]):
        add(bell(midi(n), 0.9), t + i*0.07, pan=(-0.5 + i*0.25), gain=g)
def whoosh(t, d=1.0, g=0.15, up=True):
    n = fast_noise(d, 900)
    e = np.sin(np.linspace(0, np.pi, len(n))) ** 2
    if not up: n = n[::-1]
    add(n*e, t, gain=g)
def thump(t, g=0.35):
    td = tt(0.35)
    add(np.sin(2*np.pi*(48+60*np.exp(-25*td))*td)*np.exp(-9*td), t, gain=g)

sparkle(0.4, 0.14)                       # البذرة تلمع
thump(3.55, 0.28)                        # تسقط البذرة
sparkle(4.4, 0.10)                       # البرعم
for i, (t, n) in enumerate(zip([6.0, 7.4, 8.8, 10.3, 11.7], [84, 86, 88, 91, 93])):
    add(bell(midi(n), 1.8), t, pan=-0.3 + i*0.15, gain=0.2)   # المهن
    add(bell(midi(n+12), 1.2), t + 0.05, gain=0.06)
whoosh(9.0, 1.0, 0.1)
# العاصفة
wind = fast_noise(8.5, 700) * np.sin(np.linspace(0, np.pi, int(8.5*SR))) ** 0.7
add(wind, 13.0, gain=0.22)
add(fast_noise(8.0, 2500) * 0.4, 13.2, gain=0.05)   # مطر
th = fast_noise(2.8, 160) * np.exp(-1.6*tt(2.8)); add(th, 15.2, gain=0.55)
add(fast_noise(0.25, 3000) * np.exp(-14*tt(0.25)), 15.2, gain=0.25)
th2 = fast_noise(2.0, 200) * np.exp(-2.4*tt(2.0)); add(th2, 15.9, gain=0.3)
# صمت ثم دقات قلب (العزيمة)
_a, _b = int(16.6*SR), int(17.4*SR)
_g = np.linspace(1, 0.12, _b - _a); L[_a:_b] *= _g; R[_a:_b] *= _g
for k in range(5):
    thump(17.5 + k*0.95, 0.38); thump(17.5 + k*0.95 + 0.26, 0.26)
# الإشراق
whoosh(20.6, 1.4, 0.22)
for t in (21.0, 21.18, 21.36):
    sparkle(t, 0.12)
add(bell(midi(72), 3), 21.0, gain=0.22); add(bell(midi(76), 3), 21.0, gain=0.16); add(bell(midi(79), 3), 21.0, gain=0.16)
for k in range(8): sparkle(22.0 + k*0.45, 0.06)
# تصفيق ناعم
for k in range(60):
    tk = 24.6 + rng.random()*2.6
    add(fast_noise(0.05, 4000)*np.exp(-70*tt(0.05)), tk, pan=rng.uniform(-.8, .8), gain=0.09)
# الختام
for n in (72, 76, 79, 84):
    add(pad(midi(n-12), 5.5, 0.4), 31.0, gain=0.07)
for n in (84, 88, 91, 96):
    add(bell(midi(n), 2.5), 31.0 + (n-84)*0.02, gain=0.14)
sparkle(31.5, 0.12); sparkle(34.0, 0.10); sparkle(36.2, 0.10)

# ---------- ماستر ----------
fade = np.ones(N)
fade[-int(1.8*SR):] = np.linspace(1, 0, int(1.8*SR))
fade[:int(0.2*SR)] = np.linspace(0, 1, int(0.2*SR))
L *= fade; R *= fade
m = max(np.max(np.abs(L)), np.max(np.abs(R)))
L = L / m * 0.89; R = R / m * 0.89
out = (np.stack([L, R], axis=1) * 32767).astype(np.int16)

root = pathlib.Path(__file__).resolve().parent.parent
wav = root / 'public' / 'soundtrack.wav'
wav.parent.mkdir(exist_ok=True)
with wave.open(str(wav), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes())
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(wav), '-b:a', '192k', str(root/'public'/'soundtrack.mp3')], check=True)
wav.unlink()
print('ok', root/'public'/'soundtrack.mp3')

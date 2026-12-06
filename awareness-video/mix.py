import json, subprocess, numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
from scipy.io import wavfile
SR = 44100; rng = np.random.default_rng(7)
TL = json.load(open("timeline.json")); EV = json.load(open("events.json"))
TOTAL = TL[-1]["start"] + TL[-1]["dur"]; LEAD = 0.3
N = int((TOTAL + 0.3) * SR)
def T(d): return np.arange(int(d * SR)) / SR
def env_exp(n, tau): return np.exp(-np.arange(n) / (tau * SR))
def lp(x, cut):  # time-varying one-pole low-pass
    a = 1 - np.exp(-2 * np.pi * cut / SR); y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s += a[i] * (x[i] - s); y[i] = s
    return y
def reverb(x, tail=1.6, wet=.35):
    n = int(tail * SR); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / (0.32 * SR)); ir[:int(.02*SR)] *= np.linspace(0, 1, int(.02*SR))
    y = fftconvolve(x, ir)[:len(x) + n]; y /= (np.abs(y).max() + 1e-9); x = np.pad(x, (0, len(y) - len(x)))
    return (1 - wet) * x + wet * y * np.abs(x).max() * 1.6
def norm(x, p=1.0): return x / (np.abs(x).max() + 1e-9) * p

def whoosh(d=0.95):
    t = T(d); n = rng.standard_normal(len(t)); c = 250 + 4200 * np.sin(np.pi * t / d) ** 2
    hi = n - lp(n, np.full(len(t), 160.0)); y = lp(hi, c)
    return norm(y * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.6)
def pop():
    t = T(0.22); f = 700 + 900 * (1 - np.exp(-t * 28)); ph = 2 * np.pi * np.cumsum(f) / SR
    return norm(np.sin(ph) * env_exp(len(t), .05) + 0.35 * np.sin(2 * ph) * env_exp(len(t), .03))
def tick():
    t = T(0.08); return norm(np.sin(2 * np.pi * 2100 * t) * env_exp(len(t), .012))
def plate():
    t = T(1.2); y = np.sin(2*np.pi*(150-60*np.minimum(t, .3))*t) * env_exp(len(t), .22)
    y += .5 * np.sin(2*np.pi*1318*t) * env_exp(len(t), .35) + .3 * np.sin(2*np.pi*1975*t) * env_exp(len(t), .5)
    n = rng.standard_normal(len(t)); y += .25 * lp(n, np.full(len(t), 1800.0)) * env_exp(len(t), .05)
    return reverb(norm(y), 1.0, .3)
def boom():
    t = T(2.2); f = 40 + 70 * np.exp(-t * 5); ph = 2*np.pi*np.cumsum(f)/SR
    y = np.sin(ph) * env_exp(len(t), .8)
    n = rng.standard_normal(len(t)); y += .9 * lp(n, 900 * np.exp(-t * 4) + 60) * env_exp(len(t), .25)
    y += .35 * np.sin(2*np.pi*220*t) * env_exp(len(t), .5)
    return reverb(norm(np.tanh(1.8 * norm(y))), 1.8, .35)
def crack():
    t = T(1.1); n = rng.standard_normal(len(t)); hp = butter(4, 2500, 'hp', fs=SR, output='sos')
    y = sosfilt(hp, n) * env_exp(len(t), .09)
    for k in range(10):
        s = int(rng.uniform(.01, .55) * SR); f = rng.uniform(2800, 7500); d = T(.18)
        seg = np.sin(2*np.pi*f*d) * env_exp(len(d), .035) * rng.uniform(.3, .8); y[s:s+len(d)] += seg[:len(y)-s]
    y += 1.1 * np.sin(2*np.pi*70*t) * env_exp(len(t), .14)
    return reverb(norm(y), 1.0, .25)
def chime():
    t = T(3.2); y = 0
    for f, g, tau in [(880, 1, 1.0), (1318.5, .8, .9), (1760, .6, .8), (2637, .45, .6), (3520, .25, .4), (1108.7, .5, 1.1)]:
        y = y + g * np.sin(2*np.pi*f*t) * env_exp(len(t), tau)
    return reverb(norm(y), 2.0, .4)
def riser(d=1.4):
    t = T(d); n = rng.standard_normal(len(t)); y = lp(n - lp(n, np.full(len(t), 300.0)), 600 + 6000 * (t / d) ** 2) * (t / d) ** 2
    y += .3 * np.sin(2*np.pi*np.cumsum(200 + 900 * (t / d) ** 2)/SR) * (t / d) ** 2
    return norm(y)

LIB = {k: f() for k, f in dict(whoosh=whoosh, pop=pop, tick=tick, plate=plate, boom=boom, crack=crack, chime=chime, riser=riser).items()}
L = np.zeros(N); R = np.zeros(N)
def put(x, t, g, pan=0.0):
    i = int(t * SR); i = max(i, 0); x = x[:N - i] if i + len(x) > N else x
    if len(x) == 0: return
    L[i:i+len(x)] += x * g * np.cos((pan + 1) * np.pi / 4); R[i:i+len(x)] += x * g * np.sin((pan + 1) * np.pi / 4)
GAIN = dict(pop=.20, tick=.12, plate=.40, boom=.75, crack=.55, chime=.45)
for e in EV:
    k, t = e["type"], e["t"]
    if k in ("whoosh", "whoosh2"):
        w = LIB["whoosh"]; put(w, t - 0.45, .34 if k == "whoosh" else .50, -.6); put(w[::-1][:int(.5*SR)] * 0, t, 0)
        if k == "whoosh2": put(LIB["plate"], t + .05, .16, 0)
    elif k == "boom":
        if t > 4: put(LIB["riser"], t - 1.35, .28, 0)
        put(LIB["boom"], t, GAIN[k], 0)
    else:
        put(LIB[k], t - (0.14 if k in ('pop','tick') else 0), GAIN[k], rng.uniform(-.35, .35))

# ---- narration ----
nar = np.zeros(N)
for b in TL:
    if b["id"] == "intro": continue
    raw = subprocess.check_output(["ffmpeg", "-loglevel", "error", "-i", f"audio/{b['id']}.mp3", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"])
    x = np.frombuffer(raw, dtype=np.float32).astype(np.float64); x = x / (np.sqrt((x**2).mean()) + 1e-9) * 0.11   # equal loudness
    i = int((b["start"] + LEAD) * SR); nar[i:i+len(x)] += x[:N - i]
# ---- ambient music bed, ducked under narration ----
t = np.arange(N) / SR; pad = np.zeros(N)
chords = [[110, 164.8, 220, 261.6, 329.6], [87.3, 130.8, 174.6, 220, 261.6], [130.8, 196, 261.6, 329.6, 392], [98, 146.8, 196, 246.9, 293.7]]
for ci, ch in enumerate(chords * 20):
    s, d = ci * 8.0, 9.5
    if s > TOTAL: break
    seg = np.arange(int(d * SR)) / SR; e = np.minimum(seg / 2.5, 1) * np.clip((d - seg) / 3.0, 0, 1)
    v = sum(np.sin(2*np.pi*f*seg + .3*np.sin(2*np.pi*.2*seg + f)) + .5*np.sin(2*np.pi*f*1.004*seg) for f in ch) * e
    i = int(s * SR); v = v[:N - i]; pad[i:i+len(v)] += v
bells = [440, 523.25, 587.33, 659.25, 783.99, 880]
for k in range(int(TOTAL / 2.2)):
    f = bells[(k * 3 + int(rng.integers(0, 3))) % len(bells)]; tt = np.arange(int(2.4 * SR)) / SR
    b = np.sin(2*np.pi*f*tt) * env_exp(len(tt), .7) + .3 * np.sin(2*np.pi*f*2.01*tt) * env_exp(len(tt), .35)
    i = int(k * 2.2 * SR + rng.uniform(0, .6) * SR); b = b[:N - i]; pad[i:i+len(b)] += b * .35
pad = reverb(norm(pad, .5), 2.2, .45)[:N]
w = int(.3 * SR); e = np.convolve(np.abs(nar), np.ones(w) / w, 'same'); e = np.convolve(e, np.ones(w) / w, 'same')
duck = 1 - .82 * np.clip(e / 0.05, 0, 1)
fade_in = np.clip(t / 2.0, 0, 1); fade_out = np.clip((TOTAL - t) / 2.5, 0, 1)
bed = pad * duck * fade_in * fade_out * 0.45
L += nar + bed * .95; R += nar + bed * 1.0
# duck sfx slightly under narration, then glue + limit
sfx_duck = 1 - .35 * np.clip(e / 0.05, 0, 1); 
mx = np.stack([L, R], 1)
mx = np.tanh(mx * 1.25) / np.tanh(1.25)
mx *= np.clip((TOTAL + .25 - t) / 1.0, 0, 1)[:, None]
mx = mx / np.abs(mx).max() * 0.92
wavfile.write("mix.wav", SR, (mx * 32767).astype(np.int16)); print("mix.wav", len(mx) / SR, "s")

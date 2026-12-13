#!/usr/bin/env python3
"""من كل مقطع حركة public/anim/NN.mp4 يصنع public/anim/loop_NN.mp4 بذهاب وإياب
مكرر حتى يغطي مدة المشهد كاملة (من src/timeline.json). شغّليه قبل build_timeline.py
ثم أعيدي تشغيل build_timeline.py ليعرف أي المشاهد صارت متحركة."""
import json, subprocess, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
anim = root/'public'/'anim'
tl = json.loads((root/'src'/'timeline.json').read_text())
need = {x['img']: x['b']-x['a']+0.5 for x in tl['shots']}
need['11'] = tl['flagLen'] + 0.5
need['12'] = tl['endLen'] + 0.5
def run(*a): subprocess.run(list(a),check=True)
for f in sorted(anim.glob('[0-9][0-9].mp4')):
    n = f.stem
    dur = need.get(n, 6.0)
    base = 5.04
    k = min(2.0, max(1.0, dur/base))          # تبطيء الحركة بدل عكسها
    slow = anim/f'slow_{n}.mp4'
    if k > 1.02:
        run('ffmpeg','-loglevel','error','-y','-i',str(f),'-vf',f'setpts={k:.3f}*PTS,minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:vsbmc=1,format=yuv420p','-an','-c:v','libx264','-crf','17',str(slow))
    else:
        slow = f
    out = anim/f'loop_{n}.mp4'
    if base*k >= dur:                          # يكفي تشغيل واحد للأمام
        run('ffmpeg','-loglevel','error','-y','-i',str(slow),'-t',f'{dur:.2f}','-c:v','libx264','-crf','17','-r','24','-pix_fmt','yuv420p',str(out))
    else:                                      # مشاهد طويلة: ذهاب وإياب بطيء (بلا مشي)
        pp = anim/f'pp_{n}.mp4'
        run('ffmpeg','-loglevel','error','-y','-i',str(slow),'-filter_complex','[0:v]split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1:a=0,format=yuv420p[v]','-map','[v]','-c:v','libx264','-crf','17','-r','24',str(pp))
        run('ffmpeg','-loglevel','error','-y','-stream_loop','-1','-i',str(pp),'-t',f'{dur:.2f}','-c:v','libx264','-crf','17','-r','24','-pix_fmt','yuv420p',str(out))
    print(out.name, round(dur,1), 'x%.2f'%k)

#!/usr/bin/env python3
"""من كل مقطع حركة public/anim/NN.mp4 يصنع public/anim/loop_NN.mp4 بذهاب وإياب
مكرر حتى يغطي مدة المشهد كاملة (من src/timeline.json). شغّليه قبل build_timeline.py
ثم أعيدي تشغيل build_timeline.py ليعرف أي المشاهد صارت متحركة."""
import json, subprocess, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
anim = root/'public'/'anim'
tl = json.loads((root/'src'/'timeline.json').read_text())
need = {x['img']: x['b']-x['a']+1.0 for x in tl['shots']}
need['11'] = tl['flagLen'] + 1.0
for f in sorted(anim.glob('[0-9][0-9].mp4')):
    n = f.stem
    dur = need.get(n, 6.0)
    pp = anim/f'pp_{n}.mp4'
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(f),'-filter_complex','[0:v]split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1:a=0,format=yuv420p[v]','-map','[v]','-c:v','libx264','-crf','17','-r','24',str(pp)],check=True)
    out = anim/f'loop_{n}.mp4'
    subprocess.run(['ffmpeg','-loglevel','error','-y','-stream_loop','-1','-i',str(pp),'-t',f'{dur:.2f}','-c:v','libx264','-crf','17','-r','24','-pix_fmt','yuv420p',str(out)],check=True)
    print(out.name, round(dur,1))

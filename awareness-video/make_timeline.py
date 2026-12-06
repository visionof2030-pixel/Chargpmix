import json, subprocess
LEAD, TAIL = 0.3, 0.55
t = 0.0; tl = []
beats = json.load(open("beats.json"))
for i, b in enumerate(beats):
    d = float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"audio/{b['id']}.mp3"]))
    dur = LEAD + d + (TAIL if i < len(beats)-1 else 3.8)
    ww=json.load(open("words.json"))[b["id"]]["words"]
    tl.append({"id": b["id"], "start": round(t,3), "dur": round(dur,3), "audio": round(d,3), "w": [[w[0],w[1],w[2]] for w in ww]})
    t += dur
json.dump(tl, open("timeline.json","w"), indent=1)
open("timeline.js","w").write(f"const TL={json.dumps(tl)};const TOTAL={t:.3f};const LEAD={LEAD};")
# audio mix: each clip padded to its beat length, then concatenated
inputs, filt = [], []
for i, b in enumerate(tl):
    inputs += ["-i", f"audio/{b['id']}.mp3"]
    filt.append(f"[{i}:a]adelay={int(LEAD*1000)}:all=1,apad=whole_dur={b['dur']},aresample=44100[a{i}]")
cat = "".join(f"[a{i}]" for i in range(len(tl))) + f"concat=n={len(tl)}:v=0:a=1[out]"
subprocess.check_call(["ffmpeg","-y","-loglevel","error",*inputs,"-filter_complex",";".join(filt+[cat]),"-map","[out]","narration.wav"])
print("total", t)

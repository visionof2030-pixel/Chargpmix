import json, subprocess
LEAD, TAIL, INTRO, END_TAIL = 0.3, 0.55, 2.6, 4.2
beats = json.load(open("beats.json")); words = json.load(open("words.json"))
tl = [{"id": "intro", "start": 0.0, "dur": INTRO, "audio": 0, "w": []}]
t = INTRO
for i, b in enumerate(beats):
    d = float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"audio/{b['id']}.mp3"]))
    dur = LEAD + d + (TAIL if i < len(beats)-1 else END_TAIL)
    tl.append({"id": b["id"], "start": round(t,3), "dur": round(dur,3), "audio": round(d,3), "w": words[b["id"]]["words"]})
    t += dur
json.dump(tl, open("timeline.json","w"))
open("timeline.js","w").write(f"const TL={json.dumps(tl)};const TOTAL={t:.3f};const LEAD={LEAD};")
print("total", round(t,2))

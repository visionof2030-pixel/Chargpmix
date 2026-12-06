import json, re
LEAD, INTRO, END_TAIL = 0.3, 2.6, 4.4
strip=lambda s: re.sub(r'[ً-ٰٟ]','',s)
def norm(s): return re.sub(r'[^ء-ي]','',strip(s).replace('أ','ا').replace('إ','ا').replace('آ','ا').replace('ى','ي').replace('ة','ه'))
stt=json.load(open("user/stt.json")); W=[[w["text"],w["start"],w["end"]] for w in stt["words"] if w["type"]=="word"]
beats=json.load(open("beats.json"))
starts={"m1":"ليس","q1":"لقد","q2":"وحذر","q3":"ولم","sh":"فالفساد","q4":"وقد","f1":"ان","f2":"فلنكن","f3":"انا","f4":"فبالنزاهه"}
idx=[];pos=0
for b in beats:
    k=norm(starts[b["id"]]); 
    while norm(W[pos][0])!=k: pos+=1
    idx.append(pos); pos+=1
dur_audio=W[-1][2]
B=[max(0.0,W[i][1]-LEAD-0.15) for i in idx]
tl=[{"id":"intro","start":0.0,"dur":INTRO,"audio":0,"w":[]}]
for n,b in enumerate(beats):
    s=B[n]; e=B[n+1] if n+1<len(beats) else dur_audio+END_TAIL
    j1=idx[n+1] if n+1<len(beats) else len(W)
    ww=[[w[0],round(w[1]-s-LEAD,3),round(w[2]-s-LEAD,3)] for w in W[idx[n]:j1]]
    tl.append({"id":b["id"],"start":round(INTRO+s,3),"dur":round(e-s,3),"audio":round(e-s,3),"w":ww})
TOTAL=tl[-1]["start"]+tl[-1]["dur"]
json.dump(tl,open("timeline.json","w"))
open("timeline.js","w").write(f"const TL={json.dumps(tl,ensure_ascii=False)};const TOTAL={TOTAL:.3f};const LEAD={LEAD};")
for b in tl: print(b["id"],b["start"],b["dur"],b["w"][0][0] if b["w"] else "")
print("total",TOTAL)

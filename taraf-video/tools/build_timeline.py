#!/usr/bin/env python3
"""يبني src/timeline.json من أطوال مقاطع التعليق الفعلية (public/voice/1..9.mp3)."""
import json, subprocess, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
dur = {}
for i in range(1, 10):
    out = subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(root/'public'/'voice'/f'{i}.mp3')]).decode().strip()
    dur[i] = round(float(out), 2)
GAP = 0.35
HOOK = 2.4   # جملة افتتاحية على الشاشة قبل بدء صوت ترف
at = {1: round(0.5+HOOK,2)}
for i in range(2, 10): at[i] = round(at[i-1] + dur[i-1] + GAP, 2)
end = {i: round(at[i] + dur[i], 2) for i in at}
FLAG_LEN = 16.9
flag_a = round(end[9] + 2.0, 2)
vf = root/'public'/'voice'/'10.mp3'
v10 = None
if vf.exists():
    v10 = round(float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(vf)]).decode().strip()),2)
END_LEN = round(max(4.5, (v10 + 2.2) if v10 else 0), 2)
flag_b = round(flag_a + FLAG_LEN, 2)
total = round(flag_b + END_LEN, 2)
card_at = round(at[9] + dur[9]*0.67, 2)   # عند جملة «وبمهنتي… أحقق رؤية وطني»
S = lambda i, off=-0.2: round(at[i] + off, 2)
shots = [
  {"img":"01","a":0,"b":S(2),"ox":42,"oy":28,"pos":25,"z0":1.04,"z1":1.2},
  {"img":"02","a":S(2),"b":S(3),"ox":45,"oy":25,"z0":1.05,"z1":1.2,"label":"طبيبة"},
  {"img":"03","a":S(3),"b":S(4),"ox":45,"oy":25,"z0":1.05,"z1":1.2,"label":"معلمة"},
  {"img":"04","a":S(4),"b":S(5),"ox":45,"oy":25,"z0":1.05,"z1":1.2,"label":"مهندسة"},
  {"img":"05","a":S(5),"b":S(6),"ox":50,"oy":25,"z0":1.05,"z1":1.2,"label":"رائدة فضاء"},
  {"img":"06","a":S(6),"b":S(7),"ox":45,"oy":22,"z0":1.05,"z1":1.2,"label":"طيّارة"},
]
a7 = S(7)
shots += [
  {"img":"07","a":a7,"b":round(a7+4.2,2),"ox":45,"oy":25,"z0":1.04,"z1":1.18},
  {"img":"08","a":round(a7+4.2,2),"b":round(a7+8.6,2),"ox":55,"oy":35,"z0":1.04,"z1":1.18},
  {"img":"09","a":round(a7+8.6,2),"b":round(end[7]+0.3,2),"ox":55,"oy":25,"z0":1.04,"z1":1.22},
  {"img":"10","a":round(end[7]+0.3,2),"b":flag_a,"ox":0,"oy":0,"pos":0,"z0":1.26,"z1":1.32},
]
caps = [
  {"a":at[1],"b":at[1]+2.0,"t":"أنا ترف فهد الخالدي…"},
  {"a":at[1]+2.98,"b":at[1]+4.94,"t":"ومن صغري وأنا أسأل نفسي"},
  {"a":at[1]+5.44,"b":end[1],"t":"ماذا أريد أن أكون حين أكبر؟"},
  {"a":at[2],"b":end[2],"t":"حلمتُ أن أكون طبيبة… تُداوي الناس"},
  {"a":at[3],"b":end[3],"t":"ومعلّمة… تصنع الأجيال"},
  {"a":at[4],"b":end[4],"t":"ومهندسة… تبني المستقبل"},
  {"a":at[5],"b":end[5],"t":"ورائدة فضاء… تلمس النجوم"},
  {"a":at[6],"b":end[6],"t":"وطيّارة… تحلّق في سماء بلادي"},
  {"a":at[7],"b":at[7]+5.66,"t":"لكنّ الطريق لم يكن سهلًا… سهرٌ وتعب وتحديات"},
  {"a":at[7]+6.0,"b":end[7],"t":"ومع ذلك لم أتراجع… فالعزيمة تسكن قلبي، وكل عقبة تجعلني أقوى"},
  {"a":at[8],"b":end[8],"t":"ولماذا أكمل؟ لأن لي وطنًا…"},
  {"a":at[9],"b":card_at-0.3,"t":"وطني الذي أنتمي إليه… وأفخر بهويتي وتاريخي"},
]
for c in caps: c["a"]=round(c["a"],2); c["b"]=round(c["b"],2)
tl = {"hook":HOOK,"endAt":flag_b,"endLen":END_LEN,"total":total,"flagA":flag_a,"flagLen":FLAG_LEN,"cardAt":card_at,
      "voice":[{"file":f"voice/{i}.mp3","at":at[i],"dur":dur[i]} for i in range(1,10)]+([{"file":"voice/10.mp3","at":round(flag_b+0.8,2),"dur":v10}] if v10 else []),
      "shots":shots,"caps":caps,
      "emoStart":a7,"emoEnd":round(end[7]+0.3,2),"warmA":round(end[7]+0.4,2),"warmB":round(flag_a-0.3,2)}
anim = {x['img']: (root/'public'/'anim'/f"loop_{x["img"]}.mp4").exists() for x in shots}
for x in shots: x['anim'] = anim[x['img']]
tl['anim12'] = (root/'public'/'anim'/'loop_12.mp4').exists()
tl['anim11'] = (root/'public'/'anim'/'loop_11.mp4').exists()
(root/'src'/'timeline.json').write_text(json.dumps(tl, ensure_ascii=False, indent=1))
print(total, flag_a, card_at)

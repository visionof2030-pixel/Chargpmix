# يضيف مقررات الفصل الثاني للثانوي (math4/5/6.py) إلى src/data/math_specs_sec.js — يُشغَّل من جذر المشروع
import json,sys
sys.path.insert(0,'tools/specs'); import math4,math5,math6
F='src/data/math_specs_sec.js'; s=open(F,encoding='utf8').read(); a=s.index('{'); b=s.rindex('}')+1
d=json.loads(s[a:b])
for m in (math4,math5,math6): d.update(m.build())
open(F,'w',encoding='utf8').write(s[:a]+json.dumps(d,ensure_ascii=False)+s[b:]); print(list(d))

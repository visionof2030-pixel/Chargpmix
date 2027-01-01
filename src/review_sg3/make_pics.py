#!/usr/bin/env python3
"""يصغّر صور محك للكلمات المذكورة في pics.txt ويكتبها في pics.json (يُشغَّل عند تغيير القائمة فقط)."""
import base64, io, json, pathlib, re
from PIL import Image
X = pathlib.Path(__file__).parent; R = X.parent.parent
def lib(f): t = (R / f).read_text(encoding='utf-8'); return dict(re.findall(r'"([a-z0-9-]+)":\s*"(data:image/[^"]+)"', t))
L = [lib('pics-lib.js'), lib('pics-en2.js')]; slug = lambda w: re.sub(r'^-|-$', '', re.sub(r'[^a-z0-9]+', '-', w.lower()))
imgs, words, groups = {}, {}, []
for l in (X / 'pics.txt').read_text(encoding='utf-8').splitlines():
    if not l or l[0] == '#': continue
    if l[0] == '@': groups.append(l[1:].split(';')); continue
    q = l[0] != '-'; p = [x for x in l.lstrip('-').split('|')] + ['', '']; w = p[0]; k = p[1] or slug(w); two = '2' in p[2:]
    a = L[1].get(k) if two else L[0].get(k) or L[1].get(k); assert a, ('بلا صورة', w, k); key = k + ('2' if two else '')
    if key not in imgs:
        im = Image.open(io.BytesIO(base64.b64decode(a.split(',', 1)[1]))).convert('RGB'); im.thumbnail((190, 190)); o = io.BytesIO(); im.save(o, 'WEBP', quality=68, method=6); imgs[key] = base64.b64encode(o.getvalue()).decode()
    words[w] = [key, 1 if q else 0]
json.dump({'img': imgs, 'w': words, 'g': groups}, open(X / 'pics.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(words), 'كلمة', sum(v[1] for v in words.values()), 'تصلح سؤالًا', len(imgs), 'صورة', round((X / 'pics.json').stat().st_size / 1e3), 'KB')

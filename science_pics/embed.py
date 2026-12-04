# يبني كتلة SC_PIC في exam.html من picmap.json: الرسوم وأرقامها، وصور الاختيار (مصغّرة)، وربطها بالدروس
# الاستعمال: python3 science_pics/embed.py
import base64, io, json, os, re
from PIL import Image

H = os.path.dirname(os.path.abspath(__file__))
P = os.path.join(H, '..', 'exam.html')
pm = json.load(open(os.path.join(H, 'picmap.json'), encoding='utf-8'))
marks = json.load(open(os.path.join(H, 'marks.json'), encoding='utf-8'))
tiles = {}
for g in json.load(open(os.path.join(H, 'grid', 'tiles.json'), encoding='utf-8')).values():
    tiles.update(g['tiles'])

def b64(path, w, q):
    im = Image.open(path).convert('RGB')
    if im.width > w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    buf = io.BytesIO(); im.save(buf, 'JPEG', quality=q, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode()

img, diag, names, mp = {}, {}, {}, {}
for key, lessons in pm.items():
    if key.startswith('_'):
        continue
    mp[key] = {}
    for lk, v in lessons.items():
        mp[key][lk] = {'d': v['d'], 't': v['t']}
        for d in v['d']:
            if d not in img:
                img[d] = b64(os.path.join(H, d + '.jpg'), 760, 80)
                diag[d] = {'title': marks[d]['title'], 'marks': marks[d]['marks']}
        for t in v['t']:
            if t not in img:
                img[t] = b64(os.path.join(H, 'grid', t + '.jpg'), 200, 80)
                names[t] = tiles[t]

data = {'img': img, 'diag': diag, 'names': names, 'map': mp}
block = '/*__SCPIC_START__*/const SC_PIC = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';/*__SCPIC_END__*/'
s = open(P, encoding='utf-8').read()
if '/*__SCPIC_START__*/' in s:
    s = re.sub(r'/\*__SCPIC_START__\*/.*?/\*__SCPIC_END__\*/', lambda m: block, s, flags=re.S)
else:
    anchor = '// جداول مواصفات العلوم:'
    assert s.count(anchor) == 1
    s = s.replace(anchor, '// صور العلوم (تُبنى من science_pics/embed.py)\n' + block + '\n' + anchor)
open(P, 'w', encoding='utf-8').write(s)
print('images', len(img), 'diagrams', len(diag), 'tiles', len(names), 'block KB', len(block) // 1024)

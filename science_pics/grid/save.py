# حفظ قصاصات شبكة في المستودع مع أسمائها
import json, os, sys, shutil, glob
G = os.path.dirname(os.path.abspath(__file__))
gid, title, grades, names = sys.argv[1], sys.argv[2], sys.argv[3].split(','), sys.argv[4].split('،')
assert len(names) == 16, len(names)
out = '/home/user/Chargpmix/science_pics/grid'
os.makedirs(out, exist_ok=True)
for f in sorted(glob.glob(f'{G}/{gid}_[0-9][0-9].jpg')):
    shutil.copy(f, out)
p = out + '/tiles.json'
d = json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {}
d[gid] = {"title": title, "grades": grades, "tiles": {f"{gid}_{i+1:02d}": n.strip() for i, n in enumerate(names)}}
json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('saved', gid, len(glob.glob(f'{out}/{gid}_*.jpg')))

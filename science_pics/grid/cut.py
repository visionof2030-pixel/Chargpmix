# قصّ شبكة ٤×٤: يكتشف خطوط الإطار الرمادية ويقصّ كل خانة إلى مربع ٣٠٠×٣٠٠
import sys, numpy as np
from PIL import Image
src, gid = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB'); a = np.asarray(im).astype(int)
g = (a.max(2) < 225) & (a.max(2) - a.min(2) < 18)  # رمادي محايد
def lines(prof, n):
    idx = np.where(prof > 0.45 * n)[0]; grp = []
    for i in idx:
        if grp and i - grp[-1][-1] <= 3: grp[-1].append(i)
        else: grp.append([i])
    return [int(np.mean(x)) for x in grp]
xs = lines(g.sum(0), a.shape[0]); ys = lines(g.sum(1), a.shape[1])
print('x', xs); print('y', ys)
def bounds(ls, L):
    # الحدود الداخلية أزواج متقاربة (فجوة ٥–٢٥ بكسل) بين الخانات، والخارجية أول خط وآخره
    ls = sorted(ls); pr = [(a, b) for a, b in zip(ls, ls[1:]) if 5 <= b - a <= 25 and min(abs((a + b) / 2 - k * L / 4) for k in (1, 2, 3)) < L / 12]
    if len(pr) == 3:
        cell = pr[1][0] - pr[0][1]  # عرض خانة داخلية
        a0 = ls[0] if ls[0] < pr[0][0] - L / 8 else max(0, pr[0][0] - cell)
        a1 = ls[-1] if ls[-1] > pr[-1][1] + L / 8 else min(L - 1, pr[-1][1] + cell)
        e = [a0] + [v for p in pr for v in p] + [a1]
        return [(e[2*i], e[2*i+1]) for i in range(4)]
    s = L / 4; return [(int(i*s), int((i+1)*s)) for i in range(4)]
bx = bounds(xs, a.shape[1]); by = bounds(ys, a.shape[0]); print(bx, by)
k = 0
for r in range(4):
    for c in range(4):
        k += 1; x0, x1 = bx[c]; y0, y1 = by[r]; m = 6
        t = im.crop((x0 + m, y0 + m, x1 - m, y1 - m))
        w, h = t.size; s = max(w, h); bg = Image.new('RGB', (s, s), 'white'); bg.paste(t, ((s - w)//2, (s - h)//2))
        bg.resize((300, 300), Image.LANCZOS).save(f'{gid}_{k:02d}.jpg', quality=85)
# لوحة معاينة مرقّمة
from PIL import ImageDraw
sheet = Image.new('RGB', (4*310, 4*310), 'white'); d = ImageDraw.Draw(sheet)
for k in range(1, 17):
    t = Image.open(f'{gid}_{k:02d}.jpg'); r, c = divmod(k-1, 4); sheet.paste(t, (c*310+5, r*310+5))
    d.rectangle((c*310+5, r*310+5, c*310+45, r*310+35), fill='black'); d.text((c*310+12, r*310+10), str(k), fill='white')
sheet.save(f'{gid}_sheet.png')

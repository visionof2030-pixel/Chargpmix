#!/usr/bin/env python3
"""crop 4x3 boards (1448x1086) -> pics-<name>.js / -bw.js.  usage: crop_boards.py out_prefix idprefix colA colB colC bwA bwB bwC"""
import sys, io, base64
import numpy as np
from PIL import Image
def lines(a, exp, axis):
    out = []
    for e in exp:
        lo, hi = max(0, e-6), min(a.shape[axis]-1, e+6)
        best, bv = e, 0
        for p in range(lo, hi+1):
            line = a[:, p] if axis == 1 else a[p, :]
            f = (line < 235).mean()
            if f > bv: bv, best = f, p
        out.append(best if bv > .85 else e)
    return out
import os
R3=os.environ.get('ROW3COLS')
def crop(path, r3=False):
    im = Image.open(path).convert('RGB'); a = np.array(im.convert('L'))
    cols = lines(a, [1,362,724,1086,1447], 1); rows = lines(a, [1,362,723,1085], 0)
    res = []
    for r in range(3):
        cc = [int(x) for x in R3.split(',')] if (r3 and r == 2 and R3) else cols
        for c in range(4):
            t = im.crop((cc[c]+9, rows[r]+9, cc[c+1]-8, rows[r+1]-8)).resize((240,240), Image.LANCZOS)
            b = io.BytesIO(); t.save(b, 'JPEG', quality=84)
            res.append('data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode())
    return res
out, pre = sys.argv[1], sys.argv[2]
N=(len(sys.argv)-3)//2
for suffix, paths, head in (('', sys.argv[3:3+N], 'Object.assign(SC_PIC.img,{'), ('-bw', sys.argv[3+N:3+2*N], 'window.SC_PIC_LB=Object.assign(window.SC_PIC_LB||{},{')):
    items = []
    for bi, p in enumerate(paths):
        for i, d in enumerate(crop(p, bi == 0)):
            items.append('"%s%02d":"%s"' % (pre, bi*12+i+1, d))
    open('%s%s.js' % (out, suffix), 'w').write(head + ',\n'.join(items) + '});\n')
    print(out+suffix, len(items))

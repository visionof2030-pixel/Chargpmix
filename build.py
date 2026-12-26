#!/usr/bin/env python3
"""يبني exam-test.html (ملف واحد جاهز للرفع) من المصادر في src/.
الاستعمال:  python3 build.py            ← يكتب exam-test.html
            python3 build.py --check    ← يتحقق فقط أن الناتج يطابق الملف الحالي
ويكتب معه ملفات البنوك bank-*.js من src/packs/ (تُرفع بجانب exam-test.html، وتحمّلها الأداة حسب المادة).
النمط: أي تعليق /*@@include المسار@@*/ يُستبدل بمحتوى الملف حرفيًا (وبشكل متداخل)."""
import re, sys, json, hashlib, pathlib
ROOT = pathlib.Path(__file__).parent
SRC = ROOT / 'src'
OUT = ROOT / 'exam-test.html'
PAT = re.compile(r'/\*@@include ([\w/.\-]+)@@\*/')

def expand(text, stack=()):
    def sub(m):
        p = m.group(1)
        if p in stack: raise SystemExit('تضمين دائري: ' + p)
        return expand((SRC / p).read_text(encoding='utf-8'), stack + (p,))
    return PAT.sub(sub, text)

def main():
    packs = {p.stem: expand(p.read_text(encoding='utf-8')) for p in sorted((SRC / 'packs').glob('bank-*.js'))}
    reg = {n: {'v': hashlib.sha256(s.encode('utf-8')).hexdigest()[:10], 'k': re.findall(r"^SC_BANKS\['([a-z0-9-]+)'\]\s*=", s, re.M)} for n, s in packs.items()}
    html = expand((SRC / 'template.html').read_text(encoding='utf-8'))
    assert html.count('/*@@packs@@*/') == 1; html = html.replace('/*@@packs@@*/', json.dumps(reg, separators=(',', ':')))
    html = html.replace('{{UPDATE_NO}}', (SRC / 'UPDATE_NO').read_text().strip())  # رقم التحديث: عدّل src/UPDATE_NO فقط
    if '--check' in sys.argv:
        same = OUT.read_text(encoding='utf-8') == html and all((ROOT / (n + '.js')).exists() and (ROOT / (n + '.js')).read_text(encoding='utf-8') == s for n, s in packs.items())
        print('مطابق' if same else 'غير مطابق'); sys.exit(0 if same else 1)
    OUT.write_text(html, encoding='utf-8')
    for n, s in packs.items():
        f = ROOT / (n + '.js')
        if not f.exists() or f.read_text(encoding='utf-8') != s: f.write_text(s, encoding='utf-8'); print('بنك: %s (%.2f MB)' % (f.name, len(s.encode('utf-8')) / 1e6))
    print('تم: %s (%.2f MB)' % (OUT.name, len(html.encode('utf-8')) / 1e6))
main()

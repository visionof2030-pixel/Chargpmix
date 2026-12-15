#!/usr/bin/env python3
"""يبني exam-test.html (ملف واحد جاهز للرفع) من المصادر في src/.
الاستعمال:  python3 build.py            ← يكتب exam-test.html
            python3 build.py --check    ← يتحقق فقط أن الناتج يطابق الملف الحالي
النمط: أي تعليق /*@@include المسار@@*/ يُستبدل بمحتوى الملف حرفيًا (وبشكل متداخل)."""
import re, sys, pathlib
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
    html = expand((SRC / 'template.html').read_text(encoding='utf-8'))
    html = html.replace('{{UPDATE_NO}}', (SRC / 'UPDATE_NO').read_text().strip())  # رقم التحديث: عدّل src/UPDATE_NO فقط
    if '--check' in sys.argv:
        same = OUT.read_text(encoding='utf-8') == html
        print('مطابق' if same else 'غير مطابق'); sys.exit(0 if same else 1)
    OUT.write_text(html, encoding='utf-8')
    print('تم: %s (%.2f MB)' % (OUT.name, len(html.encode('utf-8')) / 1e6))
main()

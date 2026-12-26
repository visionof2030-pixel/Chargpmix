#!/usr/bin/env python3
"""يبني ExamDrive.html (تجريبي) = محرك exam-test.html المبني + طبقة src/examdrive. لا يغيّر محك.
منهج ثاني ثانوي المخزّن يُحذف من الناتج: لا يعمل الملف إلا بما يقرؤه من الكتاب عبر رابط Drive."""
import pathlib, re, sys
R = pathlib.Path(__file__).parent; X = R / 'src/examdrive'; rd = lambda p: p.read_text(encoding='utf-8')
h = rd(R / 'exam-test.html')
def one(a, b, first=False):
    global h
    assert h.count(a) == 1 or (first and h.count(a)), (h.count(a), a[:80]); h = h.replace(a, b, 1)
one(rd(R / 'src/data/curriculum_mg2.js'), "window.EXAM_CURRICULUM.mg2 = { name: 'Mega Goal 2', grade: 'ثاني ثانوي', gradeAr: 'الثاني الثانوي', gradeEn: 'Second Secondary Grade', secondary: true, level: 'B1', terms: { 1: [1, 6], 2: [7, 12] }, units: [] };\n")
# تخزين مستقل عن محك في المتصفح نفسه (عدا جلسة الدخول)
one('<head>', "<head>\n<script>(function(){var P=Storage.prototype,k=function(s,n){n=String(n);return s===window.localStorage&&!/^(mihak-(auth|via|signed)|sb-)/.test(n)?'xd:'+n:n};['getItem','setItem','removeItem'].forEach(function(m){var f=P[m];P[m]=function(n,v){return m==='setItem'?f.call(this,k(this,n),v):f.call(this,k(this,n))}})})();</script>", True)
one('<title>محك الاختبارات</title>', '<title>ExamDrive — تجريبي</title>')
one('</head>', '<style>' + rd(X / 'ui.css') + '</style>\n</head>', True)
m = [x for x in re.finditer(r'<script type="text/plain" class="app-src" id="exam-new-js">.*?</script>', h, re.S)]; assert len(m) == 1
h = h[:m[0].end()] + '\n<script type="text/plain" class="app-src" id="examdrive-js">' + rd(X / 'book.js') + rd(X / 'checks.js') + rd(X / 'ui.js') + '</script>' + h[m[0].end():]
no = rd(R / 'src/UPDATE_NO').strip(); h = h.replace('التحديث رقم ' + no, 'ExamDrive تجريبي 0.5 (على محرك ' + no + ')')
O = R / 'ExamDrive.html'
if '--check' in sys.argv: ok = O.exists() and rd(O) == h; print('مطابق' if ok else 'غير مطابق'); sys.exit(0 if ok else 1)
O.write_text(h, encoding='utf-8'); print('تم: ExamDrive.html (%.2f MB)' % (len(h.encode()) / 1e6))

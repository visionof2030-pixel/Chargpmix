#!/usr/bin/env python3
"""يبني exam-New.html (نسخة تجريبية بتصميم «طوبة فوق طوبة») من exam-test.html + src/new/.
الاستعمال: python3 build.py && python3 build_new.py"""
import base64, pathlib
R = pathlib.Path(__file__).parent
html = (R / 'exam-test.html').read_text(encoding='utf-8')
css = (R / 'src/new/new.css').read_text(encoding='utf-8')
logo = 'data:image/png;base64,' + base64.b64encode((R / 'src/new/logo-mihak.png').read_bytes()).decode()
js = (R / 'src/new/new.js').read_text(encoding='utf-8').replace('/*@@LOGO@@*/', logo)
assert '</head>' in html and '</body>' in html
html = html.replace('</head>', '<style id="exam-new-css">\n' + css + '\n</style>\n</head>', 1)
i = html.rindex('</body>')
html = html[:i] + '<script id="exam-new-js">\n' + js + '\n</script>\n' + html[i:]
html = html.replace('<title>', '<title>[تجريبي] ', 1)
(R / 'exam-New.html').write_text(html, encoding='utf-8')
print('تم: exam-New.html')

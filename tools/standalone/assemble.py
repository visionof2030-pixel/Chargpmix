"""يبني نسخة «بلا Gemini» من exam-test.html: التوليد والمراجعة مباشرة من المتصفح عبر Groq أو DeepSeek.
الاستخدام (من جذر المستودع):
  python3 build.py && python3 tools/standalone/build_core.py && node tools/standalone/ts2js.js tools/standalone/_core.ts tools/standalone/_core.js <typescript> && python3 tools/standalone/assemble.py
"""
import re, os
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(os.path.dirname(D))
rd = lambda p: open(os.path.join(D, p), encoding='utf-8').read()
H = open(os.path.join(R, 'exam-test.html'), encoding='utf-8').read()
core = rd('_core.js')
assert core.count('const j = await r.json();') == 1
old_f = 'return { data: { failed: true, reason: got ? "unparsable" : "no_answer" } };'
assert core.count(old_f) == 1
core = core.replace(old_f, '{ window.__lastErr = "ردّ النموذج لم يُقرأ كـ JSON صالح: " + String(window.__lastRaw || "").slice(0, 160); return { data: { failed: true, reason: got ? "unparsable" : "no_answer" } }; }', 1)
old_p = 'v = parseLoose(raw);'
assert core.count(old_p) == 1
core = core.replace(old_p, 'window.__lastRaw = raw; v = parseLoose(raw);', 1)
core = core.replace('const j = await r.json();', 'const j = await r.json(); try { window.__dsAcc && window.__dsAcc(j && j.usage); } catch (_e) {}', 1)
stub = '<script>\n' + rd('stub.js').replace('/*@@CORE@@*/', core) + '</script>'
tag = '<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>'
assert tag in H; H = H.replace(tag, stub, 1)
# لا نسخة مكرّرة (hedged) بعد ٢٠ ثانية: تضاعف الاستهلاك وتضرب حدود المعدل
old = "const tm = setTimeout(() => { if (!done) { n++; call().then(fin, (e) => fin({ error: e, data: null })); } }, 20000);"
assert old in H; H = H.replace(old, old.replace('}, 20000);', '}, 3600000);'), 1)
old2 = "      last = new Error('تعذّر الاتصال'); continue;"
assert old2 in H
H = H.replace(old2, "      if (code === 'ds_key' || code === 'ds_balance' || code === 'ds_nokey') { try { dsKeyOpen(code); } catch (e) {} throw new Error(error.message || 'تحقق من المفتاح'); }\n      if (code === 'ds_limit' || code === 'too_big') throw new Error(error.message || 'حدّ الاستخدام');\n" + old2, 1)
fail = "'لم يكتمل الإعداد هذه المرة. قد تكون"
assert H.count(fail) == 1
H = H.replace(fail, "(window.__lastErr ? 'السبب: ' + window.__lastErr + ' — ' : '') + " + fail, 1)
btn = '<button class="back" id="admOpen"'
assert btn in H
H = H.replace(btn, '<button class="back" id="dsKeyBtn" type="button" style="background:none;cursor:pointer;font:inherit"><i class="fas fa-key"></i><span>المفتاح</span></button>\n  ' + btn, 1)
H = H.replace('</style>', rd('ui.css') + '</style>', 1)
anchor = '  <div id="gate" class="card gate">'
assert anchor in H; H = H.replace(anchor, rd('dialog.html') + anchor, 1)
k = H.rfind('</body>'); assert k > 0; H = H[:k] + rd('ui.html') + H[k:]
H = re.sub(r'<title>[^<]*</title>', '<title>محك الاختبارات — بدون Gemini</title>', H, count=1)
open(os.path.join(R, 'exam-withoutGemini.html'), 'w', encoding='utf-8').write(H)
print(len(H))

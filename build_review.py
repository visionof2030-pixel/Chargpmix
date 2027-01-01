#!/usr/bin/env python3
"""يبني English-Review-SG3.html: صفحة مراجعة واختبارات الإنجليزي (سادس ابتدائي، ثالث ابتدائي، ثالث متوسط) للطالب.
محرك التوليد والمراجعة يُؤخذ من مصادر محك نفسها (دالة دالة) فلا يتباعدان. لا يغيّر محك."""
import json, pathlib, re, subprocess, sys
R = pathlib.Path(__file__).parent; X = R / 'src/review_sg3'; A = R / 'src/js/app'; rd = lambda p: p.read_text(encoding='utf-8')
# ---- المنهج: الكلمات والقواعد من محك، والمعاني والشرح من ملفي words.txt وrules.txt
JS = "global.window=global;const fs=require('fs');let s=fs.readFileSync(process.argv[1],'utf8');const i=s.indexOf('window.EXAM_CURRICULUM');let d=0,j=s.indexOf('{',i);for(let k=j,q='';k<s.length;k++){const c=s[k];if(q){if(c==='\\\\')k++;else if(c===q)q='';continue}if(c==='/'&&s[k+1]==='/'){k=s.indexOf('\\n',k);continue}if(c==='\"'||c===\"'\"||c==='`'){q=c;continue}if(c==='{')d++;if(c==='}'&&!--d){s=s.slice(j,k+1);break}}const C=eval('('+s+')');const o={};for(const g of ['sg1','sg2','sg3','tg3','wc3'])o[g]={name:C[g].name,units:C[g].units.map(u=>/3$/.test(g)?{u:u.u,title:u.title,grammar:u.grammar,vocab:u.vocab}:{u:u.u,grammar:[],vocab:u.vocab})};process.stdout.write(JSON.stringify(o))"
C = json.loads(subprocess.run(['node', '-e', JS, str(R / 'src/js/boot.js')], capture_output=True, text=True, check=True).stdout)
# الكتب: المفتاح ← ملف الكلمات وملف القواعد وبادئة مفاتيح القواعد
BOOKS = {'sg3': ('words.txt', 'rules.txt', ''), 'tg3': ('words_tg3.txt', 'rules_tg3.txt', 't'), 'wc3': ('words_wc3.txt', 'rules_wc3.txt', 'w')}
# الدرس التمهيدي للسادس وكلمات إضافية من ملف ولي الأمر الأصلي
C['tg3']['units'].insert(0, {'u': 0, 'title': 'Welcome!', 'grammar': ['Simple present for habits', 'Present progressive for now / this week', 'Simple past (regular and irregular verbs; did in questions and negatives)', 'Past progressive at a time in the past', 'Comparatives and superlatives of adjectives', 'Future forms: be going to for plans, will for decisions made now, may / might for possibility'],
    'vocab': 'cookie;gate;helmet;journalist;storyboard;taxi;tie;glass;agree;last name;at the moment;in a minute;if you want;Go away!;No problem!;Welcome back!'.split(';')})
for u, w in {1: ['scratch'], 2: ['delicious'], 3: ['jazz', 'tune'], 4: ['worried']}.items(): C['tg3']['units'][u]['vocab'] += w
W, G = {}, {}
for bk, (fw, fr, pf) in BOOKS.items():
    M = W[bk] = {}
    for l in rd(X / fw).strip().split('\n'):
        p = l.split('|'); assert len(p) in (2, 3) and p[0] not in M, l; M[p[0]] = p[1:]
    need = {w for u in C[bk]['units'] for w in u['vocab']}
    assert not need - set(M), (bk, 'بلا معنى', sorted(need - set(M))); assert not set(M) - need, (bk, 'زائد', sorted(set(M) - need))
    # الأمثلة: سطر لكل وجه من القاعدة بصيغة «الوجه ~ الجملة | ترجمتها»، والوجه الفارغ يتبع ما قبله
    E = {}
    for b in re.split(r'^#', rd(X / f'ex_{bk}.txt'), flags=re.M)[1:]:
        L = b.strip().split('\n'); E[L[0].strip()] = z = []
        for l in L[1:]:
            m = re.fullmatch(r'(.*?) ?~ (.+?) \| (.+)', l); assert m and (m[1] or z), (bk, l); z.append([m[2], m[3]] + ([m[1]] if m[1] else []))
    K = set()
    for b in re.split(r'^#', rd(X / fr), flags=re.M)[1:]:
        L = b.strip().split('\n'); k, t = L[0].split(' ', 1); t, f = t.split(' | '); g = {'u': int(k.split('.')[0]), 't': t, 'f': f, 'x': '', 'c': '', 'm': '', 'e': []}
        for l in L[1:]:
            if l[:2] == '? ': g['c'] = l[2:]
            elif l[:2] == '! ': g['m'] = l[2:]
            else: g['x'] += (' ' if g['x'] else '') + l
        g['e'] = E.pop(k); assert g['x'] and len(g['e']) >= 4, k; K.add(k); G[pf + k] = g
    want = {f"{u['u']}.{i}" for u in C[bk]['units'] for i in range(len(u['grammar']))}; assert want == K and not E, (bk, want ^ K, E)
# ---- المحرك: الدوال المطلوبة وما تعتمد عليه
src = {}; order = []
for f in ['00-core.js', '02-variety-review.js', '05-coverage-generate-edit.js', '17e-en-central.js']:
    cur = None; t = rd(A / f).replace('/*@@include data/en_central.js@@*/', rd(R / 'src/data/en_central.js'))
    for l in t.split('\n'):
        m = re.match(r'(?:async )?(?:function|const|let) ([\w$]+)', l)
        if m and not l.startswith(' '): cur = m[1]; src[cur] = [l]; order.append(cur)
        elif l[:1] in (' ', '}', ']', ')') and cur: src[cur].append(l)
        elif l.strip(): cur = None
app = rd(X / 'app.js'); mine = set(re.findall(r'^(?:async )?(?:function|const|let) ([\w$]+)', app, re.M)); got = set(); todo = ['ectGram', 'ectVocab', 'ectSpells', 'ectSpT', 'shuffle', 'pick', 'esc', 'norm', 'enSame', 'ectDup', 'ectMis', 'ectSpW', 'ECT_W', 'NAMES_M', 'NAMES_F', 'SCENES']
# أسماء تظهر كلمةً عابرة في النصوص أو لا يصلها مسار هذه الصفحة
skip = set('$ C W G libImg isPrimG NOPTS L FORMS sb regen generate generate0 generateForm renderEditor renderCoverage buildBlueprint runSections area toast inp ENG_NAV GEN_LOCK PICS_BY PICTURABLE clozeReview clozeFix genCloze patApply patCollect patOrdered patSeq PAT_ALL PAT_L UP_SVG tagOf secCard rbtn optsHTML curSubj histAll histFor histPush HIST_KEY recentWords lsGet lsSet KX kxFail genSlot tfWantSeq'.split())
while todo:
    n = todo.pop()
    if n in got or n in mine or n in skip: continue
    got.add(n); body = '\n'.join(src[n]); todo += [w for w in set(re.findall(r'[\w$]+', body)) if w in src and w not in got and w not in mine]
eng = '\n'.join('\n'.join(src[n]) for n in order if n in got)
if '-v' in sys.argv: print(len(got), sorted(got))
js = app.replace('/*@@DATA@@*/', 'const C=' + json.dumps(C, ensure_ascii=False, separators=(',', ':')) + ';\nconst PFX=' + json.dumps({k: v[2] for k, v in BOOKS.items()}) + ';\nconst WB=' + json.dumps(W, ensure_ascii=False, separators=(',', ':')) + ';\nconst G=' + json.dumps(G, ensure_ascii=False, separators=(',', ':')) + ';').replace('/*@@ENGINE@@*/', eng)
assert '</script' not in js
js = js.replace('@@ANON@@', re.search(r'SUPABASE_ANON_KEY = "([^"]+)"', rd(A / '00-core.js'))[1])
h = rd(X / 'page.html').replace('/*@@JS@@*/', js).replace('/*@@PICS@@*/', rd(X / 'pics.json').strip()); O = R / 'English-Review-SG3.html'
if '--check' in sys.argv: ok = O.exists() and rd(O) == h; print('مطابق' if ok else 'غير مطابق'); sys.exit(0 if ok else 1)
O.write_text(h, encoding='utf-8')
if '--publish' in sys.argv: # نسخة النشر: دخول مفتوح. رمزها يُقرأ من ملف خارج المستودع
    i = sys.argv.index('--publish'); code = rd(pathlib.Path(sys.argv[i + 1])).strip(); assert re.fullmatch(r'f[0-9a-f]{32}', code); pathlib.Path(sys.argv[i + 2]).write_text(h.replace('@@OPEN@@', code), encoding='utf-8')
print('تم: English-Review-SG3.html (%.0f KB)، كلمات %d، قواعد %d' % (len(h.encode()) / 1e3, sum(map(len, W.values())), len(G)))

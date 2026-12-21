// ===== جودة لغتي (٢): قواعد إضافية، حلّال مستقل، توليد برمجي احتياطي، فحص النص =====

// ---------- مفردات الكتب (للإملاء وفحص النص) ----------
let AR_VOC = null;
function arVocab() {
  if (AR_VOC) return AR_VOC; const s = new Set(); const add = (t) => arTok(t).forEach((w) => s.add(w));
  try { Object.values(AR_BOOK).forEach((a) => a.forEach((l) => { add(l.n); (l.t || []).forEach(add); (l.dict || []).forEach(add); })); } catch (e) { /* لا بيانات */ }
  Object.values(AR_HAMZA).forEach((w) => s.add(w)); AR_VOC = s; return s;
}
const AR_HSEAT = ['أ', 'إ', 'ؤ', 'ئ', 'ء'];
function arHVariants(w) {
  const out = new Set(); [...w].forEach((c, i) => { if (AR_HSEAT.includes(c)) AR_HSEAT.forEach((d) => { if (d !== c) out.add(w.slice(0, i) + d + w.slice(i + 1)); }); });
  return out;
}
const arBases = (w) => { const b = new Set([w]); [w.replace(/^(وال|فال|بال|كال|لل|ال|و|ف|ب|ل|ك)(?=.{3,})/, ''), w.replace(/(ها|هم|هما|كم|نا|ه|ك)$/, ''), w.replace(/^(وال|فال|بال|كال|لل|ال|و|ف|ب|ل|ك)(?=.{3,})/, '').replace(/(ها|هم|هما|كم|نا|ه|ك)$/, '')].forEach((x) => { if (x.length >= 3) b.add(x); }); return [...b]; };
// كلمة ليست في المفردات لكن صورة منها بمقعد همزة آخر موجودة فيها: خطأ إملائي مرجَّح
function arHamzaMisspelt(w) {
  if (!/[أإؤئء]/.test(w)) return false; const V = arVocab(); const bs = arBases(w);
  if (bs.some((b) => V.has(b))) return false;
  return bs.some((b) => [...arHVariants(b)].some((v) => V.has(v)));
}
function arChkHamzaVocab(it) {
  if (it.kind !== 'mcq' || it.comp !== 'spell' || arStemHas(it, /خاطئ|خطأ|غير صحيح|غير سليم|صوب|صحح/)) return '';
  const bad = arTok(it.options[it.ans] || '').filter(arHamzaMisspelt);
  return bad.length ? 'المفتاح فيه كلمة «' + bad[0] + '» بمقعد همزة يخالف صورتها المعروفة في كتب لغتي' : '';
}

// ---------- ٤) اتساق التعليمة والإجابة في «أجب حسب المطلوب» ----------
const AR_IRAB = /مرفوع|منصوب|مجرور|مجزوم|مبتدأ|خبر|فاعل|مفعول|نائب|نعت|مضاف|توكيد|بدل|معطوف|حال|تمييز|اسم|فعل|حرف|ضمير|علامة/;
function arChkDo(it) {
  if (it.kind !== 'do') return '';
  const ins = arTash(it.ins || ''); const a = arTash(it.answer || ''); const s = arTash(it.s || ''); const at = arTok(it.answer || ''); const st = arTok(it.s || '');
  if (!a.trim()) return 'لا إجابة نموذجية';
  if (/أعرب/.test(ins) && !AR_IRAB.test(a)) return 'التعليمة «أعرب» لكن الإجابة ليس فيها مصطلحات إعراب';
  if (/استخرج/.test(ins) && !at.some((w) => w.length >= 3 && st.includes(w))) return 'التعليمة «استخرج» لكن الإجابة ليست من الجملة المعروضة';
  if (/(انف|اجعل.*منفي|حول.*منفي)/.test(ins) && !/(^|\s)(لا|لم|لن|ما|ليس|ليست|ليسوا|ليسا)(\s|$)/.test(a)) return 'التعليمة تطلب النفي لكن الإجابة ليس فيها أداة نفي';
  const w = ins.match(/(?:ضع|وظف|استعمل|استخدم|مثل\s+ب|اكتب|ادخل|أدخل)[^()]{0,30}\(([^)]{2,20})\)/);
  if (w) { const t = arTok(w[1]); if (t.length === 1 && !at.map(arLoose).includes(arLoose(t[0])) && !arTash(it.answer || '').includes(t[0])) return 'الكلمة المطلوب توظيفها «' + w[1] + '» غير موجودة في الإجابة'; }
  if (/اضبط\s+(الجملة|الجمل)/.test(ins) && !/مع|علل|سبب|بين/.test(ins) && st.length && at.filter((x) => st.includes(x)).length / st.length < 0.5) return 'التعليمة «اضبط الجملة» لكن الإجابة لا تعيد الجملة مضبوطة';
  if (it.s && it.answer && !/اضبط|شكل/.test(ins) && String(it.s).trim() === String(it.answer).trim()) return 'الإجابة هي الجملة نفسها';
  return '';
}

// ---------- ٥) ملاءمة السؤال للدرس ----------
const AR_FIT = [
  [/الأسماء الخمسة/, /(^|\s)(أبو|أبا|أبي|أخو|أخا|أخي|حمو|حما|حمي|ذو|ذا|ذي|فوك|فاك|فيك|فوه|فاه|فيه)(ك|ه|ها|هم|هما|كم|نا)?(\s|$)/],
  [/المثنى/, /[\u0621-\u064A]{3,}(ان|ين|تان|تين)(\s|$)/],
  [/جمع المذكر السالم/, /[\u0621-\u064A]{3,}(ون|ين)(\s|$)/],
  [/جمع المؤنث السالم/, /[\u0621-\u064A]{3,}ات(\s|$)/],
  [/التوكيد/, /(نفس|عين|كل|جميع|كلا|كلتا|أجمع|أكتع)|(^|\s)(\S+)\s+\4(\s|$)/],
  [/الحروف الناسخة|إن وأخواتها/, /(^|\s)(إن|أن|كأن|لكن|ليت|لعل)(\s|$)/],
  [/الأفعال الناسخة|كان وأخواتها/, /(كان|كانت|أصبح|أضحى|أمسى|ظل|بات|صار|ليس|يكون|يصبح|مازال|ما زال)/],
  [/المنفية/, /(^|\s)(لا|لم|لن|ما|ليس|ليست|ليسوا|ليسا)(\s|$)/],
  [/النداء/, /(^|\s)(يا|أيا|هيا|أي)(\s|$)/],
  [/القسم/, /(والله|بالله|تالله|لعمرك)/],
];
function arChkFit(it) {
  if (it.kind !== 'mcq' || it.comp === 'read' || !it.lesson) return '';
  const text = arTash([it.stem, ...it.options].join(' ')).replace(/[^\u0621-\u064A\s]/g, ' ');
  for (const [lr, fr] of AR_FIT) if (lr.test(it.lesson)) return fr.test(text) ? '' : 'السؤال لا يحوي ما يقيس درس «' + String(it.lesson).replace(/\s+/g, ' ').slice(0, 40) + '»';
  return '';
}

// ---------- ٦) اكتمال التشكيل حيث يعتمد السؤال على الحركة ----------
function arChkTash(it) {
  if (it.kind !== 'mcq' || it.comp === 'read') return '';
  if (!arStemHas(it, /نائب\s*(ال)?فاعل|المبني للمجهول|للمجهول/) || arStemHas(it, /ما إعراب|موقع/)) return '';
  const key = it.options[it.ans] || ''; if (arTok(key).length < 2) return '';
  return /[\u064B-\u0652]/.test(key) ? '' : 'السؤال يعتمد على الحركة (مبني للمجهول/نائب فاعل) لكن المفتاح غير مشكول';
}

// ---------- ٩) انحياز الخيارات: المفتاح أطول من البقية بكثير ----------
function arChkBias(it) {
  if (it.kind !== 'mcq' || it.options.length < 3) return '';
  const L = it.options.map((o) => arTash(o).replace(/\s/g, '').length); const k = L[it.ans]; const others = L.filter((_, i) => i !== it.ans);
  return k >= 28 && k > 1.8 * Math.max(...others) ? 'المفتاح أطول من بقية الخيارات بكثير (يكشف الإجابة)' : '';
}

// ---------- ١٠) فاحص قواعد رسم الهمزة (للكلمات المشكَّلة) ----------
// يحسب الرسم الصحيح لكل همزة من حركتها وحركة ما قبلها: كسرة > ضمة > فتحة > سكون، مع أحكام الألف/الواو/الياء الساكنة.
function arHmzParse(w) {
  const L = []; for (const ch of String(w)) { const c = ch.charCodeAt(0); if (c === 0x640) continue; if ((c >= 0x64B && c <= 0x652) || c === 0x670) { if (L.length) L[L.length - 1].m.push(ch); } else if (c >= 0x621 && c <= 0x64A) L.push({ c: ch, m: [] }); }
  return L;
}
const arHVow = (m) => (m.some((x) => '\u064E\u064B'.includes(x)) ? 'a' : m.some((x) => '\u064F\u064C'.includes(x)) ? 'u' : m.some((x) => '\u0650\u064D'.includes(x)) ? 'i' : m.includes('\u0652') ? 's' : '');
const arHRank = { i: 3, u: 2, a: 1 };
// يعيد قائمة {w, exp, got} لكل همزة قابلة للحكم عليها (غير القابلة تُهمَل)
function arHmzVerify(word) {
  const L = arHmzParse(word); const out = [];
  for (let i = 1; i < L.length; i++) {
    const h = L[i]; if (!'أئؤء'.includes(h.c)) continue;
    if ('أإ'.includes(h.c)) { const pre = L.slice(0, i).map((x) => x.c).join(''); if (/^(?:[وفبك]?ال|[وف]?لل|[وفبكلس])$/.test(pre)) continue; } // همزة أول الكلمة بعد «ال» أو حرف زائد: همزة قطع ابتدائية
    let hv = arHVow(h.m); let last = i === L.length - 1;
    const nx = L[i + 1]; if (i === L.length - 2 && nx.c === 'ا' && (h.m.includes('\u064B') || nx.m.includes('\u064B'))) { last = true; hv = 'a'; } // ‎ءً + ألف التنوين
    if (!last && i + 1 < L.length && !hv) continue; // همزة وسطية بلا حركة معلومة
    const pr = L[i - 1]; const pv = arHVow(pr.m); let prev;
    if (pr.c === 'ا') prev = 'long'; else if ((pr.c === 'و' || pr.c === 'ي') && !pr.m.includes('\u0651') && (pv === 's' || pv === '')) prev = pr.c === 'ي' ? 'yaS' : 'waS'; else if (pv === 's') prev = 'sukun'; else if (pv) prev = pv; else continue;
    let exp = '';
    if (last) { exp = prev === 'long' || prev === 'waS' || prev === 'yaS' || prev === 'sukun' ? 'ء' : prev === 'i' ? 'ئ' : prev === 'u' ? 'ؤ' : 'أ'; }
    else if (hv === 's') { if (prev === 'i') exp = 'ئ'; else if (prev === 'u') exp = 'ؤ'; else if (prev === 'a') exp = 'أ'; else continue; }
    else if (prev === 'yaS') exp = 'ئ';
    else if (prev === 'long') exp = hv === 'a' ? 'ء' : hv === 'u' ? 'ؤ' : 'ئ';
    else if (prev === 'waS') exp = hv === 'i' ? 'ئ' : 'ء';
    else if (prev === 'sukun') exp = hv === 'a' ? 'أ' : hv === 'u' ? 'ؤ' : 'ئ';
    else { const r = Math.max(arHRank[prev] || 0, arHRank[hv] || 0); exp = r === 3 ? 'ئ' : r === 2 ? 'ؤ' : 'أ'; }
    out.push({ w: arTash(word), exp, got: h.c === 'إ' ? 'أ' : h.c });
  }
  return out;
}
function arHmzOpt(text) { let ok = 0; const bad = []; String(text || '').split(/[\s،,؛.؟!:«»()\[\]\-–—\/]+/).filter(Boolean).forEach((w) => { arHmzVerify(w).forEach((r) => { if (r.exp === r.got) ok++; else bad.push(r.w); }); }); return { ok, bad }; }
function arChkHmzRule(it) {
  if (it.kind !== 'mcq' || !Array.isArray(it.options) || it.options.length < 3) return '';
  const st = arTash(it.stem || ''); if (!/الهمز|همزة/.test(st + ' ' + arTash(it.lesson || ''))) return '';
  if (!/كتب|رسم|إملائ|خطأ|خاطئ|صحيح|سليم/.test(st) || /ضبط|تشكيل|إعراب|لماذا|سبب|قاعدة|صوب|صويب|صحح|مرادف|معنى|ضد/.test(st)) return '';
  const wrongAsk = /خاطئ|خطأ|غير صحيح|غير سليم/.test(st); const seat = /على\s*(ياء|واو|ألف|السطر)|نبرة|مفردة/.test(st);
  const R = it.options.map((o) => arHmzOpt(o)); const K = R[it.ans]; if (!K) return '';
  if (wrongAsk) {
    if (!K.bad.length && K.ok) return 'لا خطأ في رسم الهمزة في الجواب «' + arTash(it.options[it.ans]) + '» وفق القاعدة (كل همزاته صحيحة)';
    const hasH = /[أإئؤء]/.test(arTash(it.options[it.ans])); const othersOk = R.filter((r, i) => i !== it.ans && r.ok && !r.bad.length).length;
    if (!K.ok && !K.bad.length && hasH && othersOk >= 2) return 'الجواب «' + arTash(it.options[it.ans]) + '» غير مضبوط بالشكل فلا يتبيّن فيه خطأ الهمزة، بينما بقية الخيارات صحيحة؛ اجعل الخطأ ظاهراً في كلمة مشكّلة';
    const other = R.filter((r, i) => i !== it.ans && r.bad.length); if (other.length && K.bad.length) return 'أكثر من خيار فيه خطأ همزة (' + K.bad[0] + ' و' + other[0].bad[0] + ')';
    return '';
  }
  if (K.bad.length) return 'الجواب «' + arTash(it.options[it.ans]) + '» فيه همزة مرسومة خطأً (' + K.bad[0] + ')، والمطلوب كتابة صحيحة';
  return '';
}

// ---------- ١١) تسطير ما تشير إليه التعليمة برمجياً (بدل الاعتماد على وسم الذكاء الاصطناعي) ----------
const AR_UL_RE = /تحته\s*خط|تحتها\s*خط|تحتهما\s*خط|المسطَّر|المسطّر|المسطر|الذي\s*تحته|المخطوط|ما\s*تحته\s*خط/;
function arUlLocate(s, frag) { // موضع الجزء في الجملة مع تجاهل التشكيل: [بداية، نهاية) أو null إن غاب أو تكرّر
  const map = []; let plain = ''; for (let i = 0; i < s.length; i++) { if (/[\u064B-\u065F\u0670\u0640]/.test(s[i])) continue; plain += s[i]; map.push(i); }
  const f = arTash(frag).replace(/\s+/g, ' ').trim(); if (!f) return null; const a = plain.indexOf(f); if (a < 0 || plain.indexOf(f, a + 1) >= 0) return null;
  const b = a + f.length - 1; let e = map[b] + 1; while (e < s.length && /[\u064B-\u065F\u0670]/.test(s[e])) e++; return [map[a], e];
}
function arUlInfer(it) { // من الجواب: الإعراب/الاستخراج يبدأ بالمطلوب، والاستبدال يغيّر جزءاً من الجملة
  const s = String(it.s || ''); const ans = String(it.answer || '');
  const q = /[(（«“"]([^()（）«»“”"]{2,40})[)）»”"]/.exec(String(it.ins || '')); if (q) { const r0 = arUlLocate(s, q[1]); if (r0) return r0; }
  const lead = ans.split(/[:：،,\-–—(]/)[0].trim(); if (lead && lead.split(/\s+/).length <= 3) { const r = arUlLocate(s, lead); if (r) return r; }
  const one = arTash(ans).replace(/[^\u0621-\u064A\s]/g, ' ').trim().split(/\s+/);
  if (one.length === 1 && one[0].length >= 3) { const lev = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };
    const c = s.split(/\s+/).filter(Boolean).map((w) => [w, arTash(w).replace(/[^\u0621-\u064A]/g, '')]).filter(([, k]) => k && k !== one[0] && lev(k, one[0]) <= 2); if (c.length === 1) return arUlLocate(s, c[0][0].replace(/[^\u0621-\u064A\u064B-\u065F]/g, '')); }
  const T = s.split(/\s+/).filter(Boolean); const A = ans.split(/\s+/).filter(Boolean); const k = (w) => arTash(w).replace(/[^\u0621-\u064A]/g, '');
  let pre = 0; while (pre < T.length && pre < A.length && k(T[pre]) === k(A[pre])) pre++;
  let suf = 0; while (suf < T.length - pre && suf < A.length - pre && k(T[T.length - 1 - suf]) === k(A[A.length - 1 - suf])) suf++;
  const run = T.slice(pre, T.length - suf); if (run.length >= 1 && run.length <= 3 && pre + suf >= Math.ceil(T.length / 2) && A.length >= T.length - 1) return arUlLocate(s, run.join(' '));
  return null;
}
function arUlFix(it, ul) { // يضيف <u> للجملة إن أشارت التعليمة إلى مسطَّر ولم يوجد
  if (!it || it.kind !== 'do' || !AR_UL_RE.test(arTash(it.ins || '')) || /<u>/.test(it.s || '')) return it;
  const s = String(it.s || ''); let r = ul ? arUlLocate(s, arT(ul)) : null; if (!r) r = arUlInfer(it);
  if (r) it.s = s.slice(0, r[0]) + '<u>' + s.slice(r[0], r[1]) + '</u>' + s.slice(r[1]);
  return it;
}
function arChkUl(it) { return it.kind === 'do' && AR_UL_RE.test(arTash(it.ins || '')) && !/<u>/.test(it.s || '') ? 'التعليمة تشير إلى «ما تحته خط» ولا يوجد في الجملة ما تحته خط؛ ضع <u> حول الجزء المقصود أو غيّر التعليمة' : ''; }

const AR_EXTRA = [arChkHamzaVocab, arChkFit, arChkTash, arChkBias, arChkHmzRule];

// ---------- ١٠) عدم تكرار الكلمة/المفهوم نفسه في الاختبار ----------
function arExamDup(list) {
  const seen = new Map(); const out = [];
  list.forEach((x) => {
    const it = x[0].items[x[1]]; if (!it || !['mcq', 'do'].includes(it.kind)) return;
    const txt = (it.stem || it.s || '') + ' ' + (it.ins || ''); const re = /[«"(]\s*([^»")\d]{3,22}?)\s*[»")]/g; let m; const own = new Set();
    while ((m = re.exec(txt))) { const t = arTok(m[1]); if (t.length === 1 && t[0].length >= 5) own.add(arLoose(t[0]) + '|' + (it.comp === 'read' ? 'r' : 'l')); }
    own.forEach((k) => { if (seen.has(k) && seen.get(k) !== it) { out.push([x, k]); } else if (!seen.has(k)) seen.set(k, it); });
  });
  return out;
}

// ---------- ٧) كلمات مشتبه بإملائها في نص القراءة (تنبيه للمعلم) ----------
const arEd1 = (a, b) => {
  if (a === b) return false; const la = a.length; const lb = b.length; if (Math.abs(la - lb) > 1) return false;
  let i = 0; while (i < la && i < lb && a[i] === b[i]) i++;
  if (la === lb) { if (a.slice(i + 1) === b.slice(i + 1)) return true; return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2); }
  return la > lb ? a.slice(i + 1) === b.slice(i) : b.slice(i + 1) === a.slice(i);
};
function arPassageSuspects(text) {
  const V = arVocab(); const words = [...V]; const out = []; const seen = new Set();
  arTok(text).forEach((w) => {
    if (w.length < 5 || seen.has(w)) return; seen.add(w); if (arBases(w).some((b) => V.has(b))) return;
    const near = words.find((v) => v.length >= 5 && Math.abs(v.length - w.length) <= 1 && v[0] === w[0] && arEd1(v, w));
    if (near) out.push('«' + w + '» (قريبة من «' + near + '»)');
  });
  return out.slice(0, 6);
}

// ---------- ١ و٣) حلّال مستقل أعمى + تصويت ----------
const arSolveLine = (it, order) => `[اختيار من متعدد] ${it.stem} | الخيارات: ${order.map((j, k) => `${MLET[k]}) ${it.options[j]}`).join(' ، ')}`;
async function arSolveRound(pairs, passTxt, p) {
  const res = new Map();
  for (let i = 0; i < pairs.length; i += 12) {
    const part = pairs.slice(i, i + 12); const orders = part.map(([pt, j]) => shuffle(pt.items[j].options.map((_, k) => k)));
    try {
      const r = await arCall('arabic_solve', part.map(([pt, j]) => arSpecOut(pt.items[j])), { solve: part.map(([pt, j], k) => arSolveLine(pt.items[j], orders[k])), passage: part.some((x) => x[2]) ? passTxt : '' }, p);
      part.forEach((x, k) => { const v = (r.items || [])[k] || {}; const pick = arT(v.pick).replace(/^\s*(?:أ|ب|جـ|ج|د|هـ|ه)\s*[)）\-.:]\s*/, ''); const it = x[0].items[x[1]]; const idx = it.options.findIndex((o) => arT(o) === pick); res.set(x, { pick, idx, why: arT(v.why), ok: !!pick && idx === it.ans, none: !pick }); });
    } catch (e) { part.forEach((x) => res.set(x, { ok: true, skip: true })); }
  }
  return res;
}
async function arSolveFail(pairs, passTxt, p) {
  const pr = pairs.filter(([pt, j]) => { const it = pt.items[j]; return it && it.kind === 'mcq' && Array.isArray(it.options) && it.options.length >= 3; });
  if (!pr.length) return [];
  const r1 = await arSolveRound(pr, passTxt, p); const miss = pr.filter((x) => !r1.get(x).ok);
  let out = [];
  if (miss.length) {
    const r2 = await arSolveRound(miss, passTxt, p); // تصويت ثانٍ بترتيب خيارات مختلف: يُرفض السؤال إن خالف الحلّالان المفتاح معاً
    out = miss.filter((x) => !r2.get(x).ok).map((x) => { const a = r1.get(x); const b = r2.get(x); const it = x[0].items[x[1]];
      const why = a.none || b.none ? 'الحلّال المستقل لم يجد إجابة واحدة قاطعة' + ((a.why || b.why) ? ': ' + (a.why || b.why) : '') : 'الحلّال المستقل اختار «' + (a.pick || b.pick) + '» بدل مفتاحك «' + it.options[it.ans] + '»';
      return [x, why]; });
  }
  // أسئلة النص (الاستنتاج والأفضل والأنسب) قد يصلح فيها خياران: جولة ثالثة بترتيب مختلف على ما نجح في الأولى، ويُرفض السؤال إن تبدّل اختيار الحلّال بين الترتيبين (علامة غموض)
  const chk = pr.filter((x) => x[2] && r1.get(x).ok && !r1.get(x).skip);
  if (chk.length) {
    const r3 = await arSolveRound(chk, passTxt, p);
    chk.filter((x) => !r3.get(x).ok && !r3.get(x).skip).forEach((x) => { const it = x[0].items[x[1]]; out.push([x, 'اختلف اختيار الحلّال المستقل بتغيّر ترتيب الخيارات («' + (r3.get(x).pick || '—') + '» بدل مفتاحك «' + it.options[it.ans] + '») فيُحتمل أن يصلح خياران']); });
  }
  return out;
}

// ---------- ٢) توليد برمجي احتياطي (صحيح بالبناء) لأنواع الأسئلة الشكلية ----------
const arPick = (a, n) => shuffle(a.slice()).slice(0, n);
const AR_FIVE = [
  { n: 'أَبُو', a: 'أَبَا', j: 'أَبِي', s: 'كَ' }, { n: 'أَخُو', a: 'أَخَا', j: 'أَخِي', s: 'كَ' },
  { n: 'حَمُو', a: 'حَمَا', j: 'حَمِي', s: 'كَ' }, { n: 'ذُو', a: 'ذَا', j: 'ذِي', s: '' },
];
function arGenFive(it) {
  const fixed = (c, w) => { const s = w.s; const f = c === 'n' ? w.n : c === 'a' ? w.a : w.j; const tail = w.s ? '' : ' العِلْمِ'; const body = { n: `جَاءَ ${f}${s}${tail} فِي الصَّبَاحِ.`, a: `رَأَيْتُ ${f}${s}${tail} فِي السُّوقِ.`, j: `سَلَّمْتُ عَلَى ${f}${s}${tail} بِحَرَارَةٍ.` }[c]; return body; };
  const ws = arPick(AR_FIVE, 4); const cases = ['n', 'a', 'j']; const wrongAsk = arStemHas(it, /خاطئ|خطأ|غير صحيح|غير سليم/);
  const mk = (w, c, good) => { if (good) return fixed(c, w); const other = shuffle(cases.filter((x) => x !== c))[0]; const f = other === 'n' ? w.n : other === 'a' ? w.a : w.j; const sx = w.s; const tail = w.s ? '' : ' العِلْمِ'; return { n: `جَاءَ ${f}${sx}${tail} فِي الصَّبَاحِ.`, a: `رَأَيْتُ ${f}${sx}${tail} فِي السُّوقِ.`, j: `سَلَّمْتُ عَلَى ${f}${sx}${tail} بِحَرَارَةٍ.` }[c]; };
  const goodIdx = 0; const opts = ws.map((w, i) => mk(w, shuffle(cases)[0], wrongAsk ? i !== goodIdx : i === goodIdx));
  const key = opts[goodIdx]; const sh = shuffle(opts.slice());
  return { ...it, stem: wrongAsk ? 'أَيُّ الجُمَلِ الآتِيَةِ اسْتُعْمِلَ فِيهَا اسْمٌ مِنَ الأَسْمَاءِ الخَمْسَةِ اسْتِعْمَالًا غَيْرَ صَحِيحٍ؟' : 'أَيُّ الجُمَلِ الآتِيَةِ اسْتُعْمِلَ فِيهَا اسْمٌ مِنَ الأَسْمَاءِ الخَمْسَةِ اسْتِعْمَالًا صَحِيحًا؟', options: sh, ans: sh.indexOf(key), warn: false, why: '', gen: 'local' };
}
const AR_JV = [['يَكْتُبُ', 'يَكْتُبْ', 'يَكْتُبَ', 'يَكْتُبِ', 'الطَّالِبُ الدَّرْسَ'], ['يَلْعَبُ', 'يَلْعَبْ', 'يَلْعَبَ', 'يَلْعَبِ', 'الوَلَدُ فِي المَلْعَبِ'], ['يَقْرَأُ', 'يَقْرَأْ', 'يَقْرَأَ', 'يَقْرَأِ', 'سَعْدٌ القِصَّةَ'], ['يَحْضُرُ', 'يَحْضُرْ', 'يَحْضُرَ', 'يَحْضُرِ', 'المُعَلِّمُ مُبَكِّرًا'], ['يَسْمَعُ', 'يَسْمَعْ', 'يَسْمَعَ', 'يَسْمَعِ', 'فَهْدٌ النَّصِيحَةَ']];
function arGenJazm(it) {
  const v = arPick(AR_JV, 1)[0]; const lam = Math.random() < 0.6; const part = lam ? 'لَمْ' : 'لَنْ';
  const f = lam ? v[1] : v[2]; const forms = [v[0], v[1], v[2], v[3]]; const opts = shuffle(forms.map((x) => `${part} ${x} ${v[4]}.`)); const key = `${part} ${f} ${v[4]}.`;
  return { ...it, stem: `أَيُّ الجُمَلِ الآتِيَةِ اسْتُعْمِلَ فِيهَا الفِعْلُ بَعْدَ (${part}) اسْتِعْمَالًا صَحِيحًا؟`, options: opts, ans: opts.indexOf(key), warn: false, why: '', gen: 'local' };
}
const AR_TNW = [
  ['قَرَأْتُ ____ مِنَ الكِتَابِ.', 'جُزْءًا', ['جُزْأً', 'جُزْءً', 'جُزْءَن']], ['شَرِبْتُ ____ بَارِدًا بَعْدَ الجَرْيِ.', 'مَاءً', ['مَاءًا', 'مَاءَن', 'مَائًا']],
  ['سَادَ ____ فِي القَاعَةِ.', 'هُدُوءًا', ['هُدُوءً', 'هُدُوأً', 'هُدُوئً']], ['نَظَرْتُ إِلَى ____ صَافِيَةٍ.', 'سَمَاءً', ['سَمَاءًا', 'سَمَائً', 'سَمَاءَن']],
  ['خَرَجَ الطَّبِيبُ ____ مِنَ الغُرْفَةِ.', 'بَطِيئًا', ['بَطِيءً', 'بَطِيأً', 'بَطِيئً']], ['كَانَ الطَّقْسُ ____ فِي الصَّبَاحِ.', 'دَافِئًا', ['دَافِئً', 'دَافِءً', 'دَافِأً']],
  ['وَجَدَ اللَّاجِئُ ____ آمِنًا.', 'مَلْجَأً', ['مَلْجَأَن', 'مَلْجَئً', 'مَلْجَءً']], ];
function arGenTnw(it) {
  const e = arPick(AR_TNW, 1)[0]; const opts = shuffle([e[1], ...e[2]]);
  return { ...it, stem: `اخْتَرِ الكَلِمَةَ الَّتِي كُتِبَتْ بِتَنْوِينِ النَّصْبِ كِتَابَةً صَحِيحَةً فِي الجُمْلَةِ: «${e[0]}»`, options: opts, ans: opts.indexOf(e[1]), warn: false, why: '', gen: 'local' };
}
const AR_HMZ = [ // [الصحيحة، [الخاطئة]، موضع الرسم: y ياء، w واو، a ألف، l سطر، الموقع: m متوسطة، f متطرفة]
  ['تَفَاؤُل', ['تَفَائُل', 'تَفَاءُل', 'تَفَأُل'], 'w', 'm'], ['هُدُوء', ['هُدُوؤ', 'هُدُوأ', 'هُدُوئ'], 'l', 'f'], ['بُطْء', ['بُطْئ', 'بُطْؤ', 'بُطْأ'], 'l', 'f'], ['شَاطِئ', ['شَاطِء', 'شَاطِأ', 'شَاطِؤ'], 'y', 'f'],
  ['مَبْدَأ', ['مَبْدَء', 'مَبْدَئ', 'مَبْدَؤ'], 'a', 'f'], ['يَقْرَأ', ['يَقْرَئ', 'يَقْرَؤ', 'يَقْرَء'], 'a', 'f'], ['قِرَاءَة', ['قِرَائَة', 'قِرَاأَة', 'قِرَاؤَة'], 'l', 'm'], ['سُؤَال', ['سُوَال', 'سُئَال', 'سُءَال'], 'w', 'm'],
  ['مَسْؤُول', ['مَسْؤُل', 'مَسْأُول', 'مَسْوُول'], 'w', 'm'], ['جُرْأَة', ['جُرْءَة', 'جُرْئَة', 'جُرْؤَة'], 'a', 'm'], ['لُؤْلُؤ', ['لُؤْلُأ', 'لُؤْلُء', 'لُؤْلُئ'], 'w', 'f'], ['رَئِيس', ['رَأِيس', 'رَؤِيس', 'رَءِيس'], 'y', 'm'],
  ['مَلْجَأ', ['مَلْجَء', 'مَلْجَئ', 'مَلْجَؤ'], 'a', 'f'], ['جُزْء', ['جُزْئ', 'جُزْؤ', 'جُزْأ'], 'l', 'f'], ['مَاء', ['مَائ', 'مَاؤ', 'مَاأ'], 'l', 'f'], ['فَائِدَة', ['فَاأِدَة', 'فَاؤِدَة', 'فَاءِدَة'], 'y', 'm'], ['مَائِدَة', ['مَاأِدَة', 'مَاؤِدَة', 'مَاءِدَة'], 'y', 'm'],
  ['رُؤُوس', ['رُءُوس', 'رُأُوس', 'رُئُوس'], 'w', 'm'], ['مُرُوءَة', ['مُرُؤَة', 'مُرُوئَة', 'مُرُوأَة'], 'l', 'm'],
];
function arGenHmz(it) {
  const L = String(it.lesson || ''); const want = new Set(); if (/ياء|نبرة/.test(L)) want.add('y'); if (/واو/.test(L)) want.add('w'); if (/ألف|الألف/.test(L)) want.add('a'); if (/السطر|مفردة/.test(L)) want.add('l');
  const pos = /المتطرفة/.test(L) ? 'f' : /المتوسطة/.test(L) ? 'm' : ''; if (!want.size && !pos) return null; // درس غير محدّد الموضع: لا بديل برمجي آمن
  const pool = AR_HMZ.filter((e) => (!want.size || want.has(e[2])) && (!pos || e[3] === pos)); if (pool.length < 4) return null;
  const wrongAsk = arStemHas(it, /خاطئ|خطأ|غير صحيح|غير سليم/); const es = arPick(pool, 4);
  let opts; let key;
  if (wrongAsk) { key = arPick(es[0][1], 1)[0]; opts = shuffle([key, es[1][0], es[2][0], es[3][0]]); } else { key = es[0][0]; opts = shuffle([key, ...arPick(es[0][1], 3)]); }
  return { ...it, stem: wrongAsk ? 'أَيُّ الكَلِمَاتِ الآتِيَةِ كُتِبَتْ كِتَابَةً إِمْلَائِيَّةً خَاطِئَةً؟' : 'أَيُّ الكَلِمَاتِ الآتِيَةِ كُتِبَتْ كِتَابَةً إِمْلَائِيَّةً صَحِيحَةً؟', options: opts, ans: opts.indexOf(key), warn: false, why: '', gen: 'local' };
}
function arFallback(it) {
  if (!it || it.kind !== 'mcq' || !Array.isArray(it.options)) return null; const L = String(it.lesson || '');
  try {
    if (/الأسماء الخمسة/.test(L)) return arGenFive(it);
    if (it.comp === 'style' && /المنفية/.test(L) && /الفعلية/.test(L)) return arGenJazm(it);
    if (it.comp === 'spell' && /تنوين|المنونة/.test(L)) return arGenTnw(it);
    if (it.comp === 'spell' && /الهمزة/.test(L)) return arGenHmz(it);
  } catch (e) { /* لا شيء */ }
  return null;
}

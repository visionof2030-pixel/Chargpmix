// ===== تحقق جبري آلي لكثيرات الحدود والمعادلات التربيعية (الصف الثالث المتوسط وما يشبهه) =====
// لا يستعمل الذكاء الاصطناعي: يحوّل العبارات في الفقرة إلى كثيرات حدود ويقارنها بالحساب، فيصحّح مفتاح الإجابة أو يعلّم الفقرة لتُعاد كتابتها
const MA_V = 'سصعنملكبجدهأ';
const MA_ID = '٠١٢٣٤٥٦٧٨٩';
function maPoly(c) { return c; } // { مفتاح الحد: معامل } ؛ مفتاح الحد: «س٢ص١» مرتبة، وللثابت ''
function maAdd(a, b, s = 1) { const r = { ...a }; for (const k in b) { r[k] = (r[k] || 0) + s * b[k]; if (Math.abs(r[k]) < 1e-9) delete r[k]; } return r; }
function maMonoMul(k1, k2) { const m = {}; [k1, k2].forEach((k) => { (k.match(/[^\d]+\d+/g) || []).forEach((p) => { const v = p.replace(/\d+$/, ''); const e = +p.match(/\d+$/)[0]; m[v] = (m[v] || 0) + e; }); }); return Object.keys(m).sort().map((v) => v + m[v]).join(''); }
function maMul(a, b) { let r = {}; for (const k1 in a) for (const k2 in b) { const k = maMonoMul(k1, k2); r[k] = (r[k] || 0) + a[k1] * b[k2]; if (Math.abs(r[k]) < 1e-9) delete r[k]; } return r; }
function maPow(a, n) { let r = { '': 1 }; for (let i = 0; i < n; i++) r = maMul(r, a); return r; }
function maEq(a, b) { const d = maAdd(a, b, -1); return Object.keys(d).length === 0; }
function maTok(s) { // قائمة رموز أو null
  const t = []; let i = 0; s = s.replace(/²/g, '^2').replace(/³/g, '^3');
  while (i < s.length) {
    const c = s[i];
    if (c === ' ') { i++; continue; }
    if (/[0-9]/.test(c)) { let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++; t.push({ n: parseFloat(s.slice(i, j)) }); i = j; continue; }
    if (MA_V.includes(c)) { let v = c; i++; if (s[i] === 'ـ') { v += 'ـ'; i++; } t.push({ v }); continue; }
    if ('+-*/^(){}'.includes(c)) { t.push({ o: c === '{' ? '(' : c === '}' ? ')' : c }); i++; continue; }
    return null;
  }
  return t;
}
function maParse(src) { // كثيرة حدود أو null
  const toks = maTok(src); if (!toks || !toks.length) return null; let i = 0;
  const fail = () => { throw new Error('x'); };
  const peek = () => toks[i];
  const isO = (o) => peek() && peek().o === o;
  function expr() { let a = term(); while (isO('+') || isO('-')) { const o = toks[i++].o; const b = term(); a = maAdd(a, b, o === '+' ? 1 : -1); } return a; }
  function term() {
    let a = unary();
    for (;;) {
      if (isO('*')) { i++; a = maMul(a, unary()); } else if (isO('/')) { i++; const b = unary(); const ks = Object.keys(b); if (ks.length !== 1 || ks[0] !== '' || !b['']) fail(); const q = {}; for (const k in a) q[k] = a[k] / b['']; a = q; } else if (peek() && (peek().v || (peek().o === '(' ))) a = maMul(a, power()); else break;
    }
    return a;
  }
  function unary() { if (isO('-')) { i++; return maAdd({}, unary(), -1); } if (isO('+')) { i++; return unary(); } return power(); }
  function power() {
    let a = atom();
    if (isO('^')) { i++; let neg = false; let par = false; if (isO('(')) { i++; par = true; } if (isO('-')) { i++; neg = true; } const e = peek(); if (!e || e.n === undefined || neg || e.n % 1 || e.n > 8) fail(); i++; if (par) { if (!isO(')')) fail(); i++; } a = maPow(a, e.n); }
    return a;
  }
  function atom() {
    const t = toks[i++]; if (!t) fail();
    if (t.n !== undefined) return { '': t.n };
    if (t.v) return { [t.v + '1']: 1 };
    if (t.o === '(') { const e = expr(); if (!isO(')')) fail(); i++; return e; }
    return fail();
  }
  try { const r = expr(); return i === toks.length ? r : null; } catch { return null; }
}
const maNum = (s) => parseFloat(String(s).replace(/[٠-٩]/g, (d) => MA_ID.indexOf(d)).replace('٫', '.'));
function maNorm(text) { // نص موحّد: أرقام لاتينية، كسور \frac إلى (أ/ب)، سالب موحّد، = منفصلة
  let s = mfix(text);
  for (let g = 0; g < 3; g++) s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))');
  s = s.replace(/(^|\s)سم(?:\^[٠-٩0-9])?(?=\s|$|[،.؟:)])/g, ' ').replace(/([٠-٩0-9)])\s+م\^[٠-٩0-9]/g, '$1');
  return s.replace(/[٠-٩]/g, (d) => MA_ID.indexOf(d)).replace(/٫/g, '.').replace(/[−–—]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/=/g, ' = ').replace(/\s+/g, ' ').trim();
}
function maRuns(text) { // قائمة { src, p, afterEq, beforeEq }: كل مقطع رياضي فيه متغير
  const toks = maNorm(text).split(' '); const runs = []; let cur = []; let pend = false;
  const strip = (w) => w.replace(/^[«"'،.:؟?؛,!]+|[«"'،.:؟?؛,!]+$/g, '');
  const mathy = (w) => /^[0-9+\-*/^(){}.سصعنملكبجدهأـ]+$/.test(w) && (w.length === 1 || /[0-9+\-*/^(){}.]/.test(w) || /^[جه]ـ$/.test(w));
  const flush = (eq) => {
    if (!cur.length) { if (eq) pend = true; return; } const src = cur.join(' '); cur = [];
    if (new RegExp(`[${MA_V}]`).test(src) && /[0-9+\-^(]/.test(src.replace(/^\(+/, ''))) runs.push({ src, p: maParse(src), afterEq: pend, beforeEq: !!eq });
    pend = !!eq;
  };
  toks.forEach((w0) => { const w = strip(w0); if (w === '=') flush(true); else if (w && mathy(w)) cur.push(w); else flush(false); });
  flush(false); return runs;
}
function maDeg2(p) { // [أ، ب، جـ] لكثيرة حدود بمتغير واحد من الدرجة ١ أو ٢ (معاملات أعداد)، وإلا null
  const vars = new Set(); for (const k in p) (k.match(/[^\d]+(?=\d)/g) || []).forEach((v) => vars.add(v)); if (vars.size > 1) return null;
  const v = [...vars][0]; const c = [0, 0, 0]; for (const k in p) { const e = k === '' ? 0 : +k.match(/\d+$/)[0]; if (e > 2) return null; c[e] += p[k]; }
  void v; return [c[2], c[1], c[0]];
}
const maInt = (x) => Math.abs(x - Math.round(x)) < 1e-9;
const maSq = (x) => x >= 0 && maInt(Math.sqrt(x));
function maRoots(p) { // جذور حقيقية لمعادلة p = 0 من الدرجة ١ أو ٢، أو null
  const d = maDeg2(p); if (!d) return null; const [a, b, c] = d;
  if (Math.abs(a) < 1e-12) { if (Math.abs(b) < 1e-12) return null; return [-c / b]; }
  const D = b * b - 4 * a * c; if (D < -1e-9) return []; if (Math.abs(D) < 1e-9) return [-b / (2 * a)];
  return [(-b + Math.sqrt(D)) / (2 * a), (-b - Math.sqrt(D)) / (2 * a)].sort((x, y) => x - y);
}
function maFactorable(p) { const d = maDeg2(p); if (!d || Math.abs(d[0]) < 1e-12 || !d.every(maInt)) return null; const D = d[1] * d[1] - 4 * d[0] * d[2]; return D >= 0 && maSq(D); }
function maSqrtPoly(p) { // هل p مربع كامل (متغير واحد)؟ true / false / null (غير محسوب)
  const vars = new Set(); for (const k in p) (k.match(/[^\d]+(?=\d)/g) || []).forEach((v) => vars.add(v)); if (vars.size !== 1) return null;
  let n = 0; for (const k in p) n = Math.max(n, k === '' ? 0 : +k.match(/\d+$/)[0]); const a = Array(n + 1).fill(0); for (const k in p) a[n - (k === '' ? 0 : +k.match(/\d+$/)[0])] = p[k];
  if (n % 2) return false; const m = n / 2; if (a[0] <= 0) return false; const q0 = Math.sqrt(a[0]); const q = [q0];
  for (let k = 1; k <= m; k++) { let s = a[k]; for (let i = 1; i < k; i++) s -= q[i] * q[k - i]; q.push(s / (2 * q0)); }
  const v = [...vars][0]; let Q = {}; for (let i = 0; i <= m; i++) Q = maAdd(Q, { [m - i === 0 ? '' : v + (m - i)]: q[i] });
  return maEq(maMul(Q, Q), p);
}
function maPrime(p) { const d = maDeg2(p); if (!d || Math.abs(d[0]) < 1e-12 || !d.every(maInt)) return null; if (Math.abs(d[2]) < 1e-12) return false; const g = (x, y) => (y ? g(y, x % y) : Math.abs(x)); if (g(g(d[0], d[1]), d[2]) > 1) return false; return !maFactorable(p); }
function maRootSet(text) { // قيم « س = ع » في النص (مجموعة مرتبة)، أو null إن لم توجد
  const s = maNorm(text).replace(/\(\((-?[0-9.]+)\)\/\(([0-9.]+)\)\)/g, '$1/$2'); const out = []; const re = /[سصعنملك]\s*=\s*(-?\s*\(?-?[0-9.]+(?:\s*\/\s*[0-9.]+)?\)?|-?\(\(-?[0-9.]+\)\/\([0-9.]+\)\))/g; let m;
  while ((m = re.exec(s))) { const t = m[1].replace(/\s/g, ''); const neg = t.startsWith('-') || /^\(-/.test(t); const nums = t.match(/[0-9.]+/g).map(parseFloat); const v = nums.length === 2 ? nums[0] / nums[1] : nums[0]; out.push(neg ? -v : v); }
  if (!out.length) { const t = s.replace(/\s/g, ''); if (/^-?\(?-?[0-9.]+(?:\/[0-9.]+)?\)?$/.test(t)) { const neg = t.startsWith('-') || /^\(-/.test(t); const nums = t.match(/[0-9.]+/g).map(parseFloat); const v = nums.length === 2 ? nums[0] / nums[1] : nums[0]; out.push(neg ? -v : v); } }
  return out.length ? [...new Set(out.map((x) => Math.round(x * 1e6) / 1e6))].sort((a, b) => a - b) : null;
}
const maSetEq = (a, b) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) < 1e-6);
const maRoundSet = (r) => r.map((x) => Math.round(x * 1e6) / 1e6).sort((a, b) => a - b);
const maNeg = (q) => /(ليست|ليس |لا يساوي|لا تساوي|غير صحيح|لا تشكل|لا تمثل|لا يشكل|غير أولية|مختلف|يختلف|لا يعطي|لا ينتج)/.test(q);
function maBad(it, why) { it.warn = true; it.nocorrect = true; it.why = why; }
function maGood(it) { it.gok = true; it.warn = false; it.why = ''; }
function maSquareArea(it, q) { // «مربع مساحته كثيرة حدود»: يجب أن تكون مربعًا كاملًا وإلا لا يوجد ضلع
  if (!/مساحت|مساحة/.test(q) || /مستطيل/.test(q) || !/(ضلع|أضلاع|طول|بعد|أبعاد|محيط)/.test(q) || /(حلل|تحليل|الفرق بين)/.test(q)) return false;
  const q2 = q.replace(/(?:الفرق بين|فرق بين)\s*مربع\S*/g, '').replace(/(?:متر(?:اً|ًا|ا)?|سم|م|وحدة|وحدات|سنتيمتر(?:اً|ًا|ا)?|ديسيمتر|كيلومتر(?:اً|ًا|ا)?)\s*مربع\S*/g, '');
  if (!/مربع(?:ة|اً|ًا|ا)?(?!\s*(?:كامل|مجموع|الفرق|عدد|ين|ان|ات))/.test(q2)) return false;
  const deg = (p) => Math.max(...Object.keys(p).map((k) => (k.match(/\d+/g) || [0]).reduce((a, b) => a + +b, 0)));
  const rs = maRuns(q).filter((r) => r.p && Object.keys(r.p).length >= 2 && deg(r.p) >= 2 && !r.afterEq && !r.beforeEq);
  if (rs.length !== 1) return false; const sq = maSqrtPoly(rs[0].p); if (sq === false) { maBad(it, 'مساحة المربع المعطاة ليست مربعًا كاملًا فلا يوجد طول ضلع كثيرة حدود (أعطِ المساحة على صورة مربع كامل مثل (س + ٣)² = س² + ٦س + ٩، أو اجعل الشكل مستطيلًا بدل المربع، ولا تجعل المساحة فرقًا بين مربعين لشكل مربع)'); return true; } return false;
}
function maSetTF(it, v) {
  if (it.ans === v) { if (it.nocorrect) { it.nocorrect = false; it.fix = ''; } maGood(it); return; }
  if (it.want) { it.ans = v; it.fix = ''; maBad(it, 'العبارة ' + (v ? 'صحيحة' : 'خاطئة') + ' بالحساب بخلاف المطلوب'); return; } // يُعاد التوليد ليبقى نمط الإجابات
  it.ans = v; it.fix = ''; it.fixed = true; it.alg = true; maGood(it);
}
function maDiscTruth(s) { // «قيمة مميز المعادلة … = ٠ تساوي ك»: يُحسب المميز؛ null إن لم تُحسم العبارة
  if (!/مميز/.test(s) || maNeg(s)) return null; const N = maNorm(s);
  const m = N.match(/(?:تساوي|يساوي|هي|هو)\s*(-?\s*[0-9]+(?:\.[0-9]+)?|صفر(?:اً|ًا|ا)?)(?![0-9^.]*\s*[+\-*/^(سصأبج=])(.*)$/); if (!m) return null;
  const r = maRuns(s).find((x) => x.p && x.beforeEq && /=\s*0(?![0-9.])/.test(N)); if (!r || /[أبج]/.test(r.src)) return null;
  const d = maDeg2(r.p); if (!d || Math.abs(d[0]) < 1e-12) return null; const v = /صفر/.test(m[1]) ? 0 : parseFloat(m[1].replace(/\s/g, ''));
  const ok = Math.abs(d[1] * d[1] - 4 * d[0] * d[2] - v) < 1e-9; if (!ok) return false; return /^[\s.،]*$/.test(m[2]) ? true : null;
}
function maCheckTF(it) {
  const s = mfix(it.s || ''); if (/(لأن|بينما|لكن|ولكن|تام)/.test(s)) return;
  const dv = maDiscTruth(s); if (dv !== null) { maSetTF(it, dv); return; }
  // عبارات عن خواص الدالة أو خطوة إكمال المربع: ليست مساواة بين عبارتين فلا يحكم عليها الجبر (يراجعها المراجِع)
  if (/(مجال|مدى|رأس|محور|التماثل|مميز|المميز|القيمة (?:الصغرى|العظمى|التي)|تجعل|يجعل|لجعل|نضيف|إضافة|دالة|الدالة)/.test(s) || /(?:^|[^\u0621-\u064A])[دقهرعكلتحf]\s*\(\s*[سنصx]\s*\)\s*=/.test(s)) return;
  const rs = maRuns(s); const neg = maNeg(s); const N = maNorm(s); let truth = null;
  const eqRun = rs.find((r) => r.p && r.beforeEq && !r.afterEq);
  if (/مربع(?:اً|ًا|ا)?\s*كامل/.test(s) && rs.length === 1 && rs[0].p) { const sq = maSqrtPoly(rs[0].p); if (sq !== null) truth = sq; } // مربع كامل
  else if (/أولية/.test(s) && rs.length === 1 && rs[0].p) { const pr = maPrime(rs[0].p); if (pr !== null) truth = pr; } // أولية
  else if (eqRun && /=\s*0(?!\.)/.test(N) && /المعادلة/.test(s)) { // حل المعادلة: معادلة = ٠ ثم قيم المتغير
    const roots = maRoots(eqRun.p); const claim = maRootSet(N.split(/=\s*0/)[1] || ''); if (roots && claim) truth = maSetEq(maRoundSet(roots), claim);
  } else if (/القاسم المشترك الأكبر/.test(s) && rs.length === 3 && rs.every((r) => r.p)) { const g = maMonoGcd(rs[0].p, rs[1].p); if (g) truth = maEq(g, rs[2].p); } // ق.م.أ
  else if (rs.length === 2 && rs[0].p && rs[1].p && !/(مساحة|مساحتها|مساحته|ضلع|طول|عرض|محيط|حجم|قيمة)/.test(s) && (/(تحليل|يساوي|تساوي|\bهو\b|\bهي\b)/.test(s) || (rs[0].beforeEq && rs[1].afterEq))) truth = maEq(rs[0].p, rs[1].p); // تحليل A هو B / A = B
  if (truth === null) return;
  maSetTF(it, neg ? !truth : truth);
}
function maMonoGcd(a, b) { // ق.م.أ لوحيدتي حد (معاملات صحيحة)، أو null
  const ka = Object.keys(a); const kb = Object.keys(b); if (ka.length !== 1 || kb.length !== 1) return null; if (!maInt(a[ka[0]]) || !maInt(b[kb[0]])) return null;
  const g = (x, y) => (y ? g(y, x % y) : Math.abs(x)); const A = {}; const B = {};
  (ka[0].match(/[^\d]+\d+/g) || []).forEach((p) => { A[p.replace(/\d+$/, '')] = +p.match(/\d+$/)[0]; }); (kb[0].match(/[^\d]+\d+/g) || []).forEach((p) => { B[p.replace(/\d+$/, '')] = +p.match(/\d+$/)[0]; });
  const m = {}; for (const v in A) if (B[v]) m[v] = Math.min(A[v], B[v]); const key = Object.keys(m).sort().map((v) => v + m[v]).join('');
  return { [key]: g(a[ka[0]], b[kb[0]]) };
}
function maCheckMCQ(it) {
  const q = mfix(it.q || ''); if (it.og || !it.options || it.options.length < 3) return;
  if (/ليست أولية ولا يمكن تحليلها/.test(q)) { maBad(it, 'صياغة متناقضة: «ليست أولية» و«لا يمكن تحليلها»'); return; }
  if (maSquareArea(it, q)) return;
  const rs = maRuns(q);
  // أ) أسئلة التحليل / العبارة الأصلية: خيار واحد يساوي عبارة السؤال
  if (rs.length === 1 && rs[0].p && !/=/.test(maNorm(q)) && /(التحليل|تحليل|العبارة الأصلية|الأصلية|ناتج ضرب|حاصل ضرب|ما ناتج|تبسيط)/.test(q) && !/(قيمة|خطوة|الخطأ|خطأ|مساحة|محيط|الطول|العرض|لا )/.test(q)) {
    const ops = it.options.map((o) => { const r = maRuns(o); return r.length === 1 && r[0].p && r[0].src.replace(/\s/g, '').length >= maNorm(o).replace(/\s/g, '').length - 2 ? r[0].p : null; });
    if (ops.every(Boolean)) {
      const hits = ops.map((p, j) => (maEq(p, rs[0].p) ? j : -1)).filter((j) => j >= 0);
      if (hits.length === 1) { it.ans = hits[0]; maGood(it); it.alg = true; } else if (!hits.length) maBad(it, 'لا يوجد خيار يساوي العبارة المطلوبة');
      return;
    }
  }
  // ب) حل معادلة تربيعية/خطية = ٠: الخيار الصحيح هو الذي قيمه جذور المعادلة
  if (/المعادلة/.test(q) && /(حل|قيمة|قيم|الجذر|جذور)/.test(q) && !/(الخطوة|الخطأ|خطأ|لا |ليس)/.test(q) && rs.length >= 1 && rs[0].p && rs[0].beforeEq && /=\s*0(?!\.)/.test(maNorm(q))) {
    const roots = maRoots(rs[0].p); const sets = it.options.map(maRootSet);
    if (roots && sets.every(Boolean)) {
      const R = maRoundSet(roots); const single = R.length > 1 && sets.every((st) => st.length === 1);
      const hits = sets.map((st, j) => ((single ? R.some((r) => Math.abs(r - st[0]) < 1e-6) : maSetEq(st, R)) ? j : -1)).filter((j) => j >= 0);
      if (hits.length === 1) { it.ans = hits[0]; maGood(it); it.alg = true; } else maBad(it, hits.length ? 'أكثر من خيار يطابق جذور المعادلة' : 'لا يوجد خيار يطابق جذور المعادلة (' + R.join('، ') + ')');
      return;
    }
  }
  // ج) معادلة تُحَلّ بالتحليل: يجب أن تقبل التحليل بعوامل صحيحة
  maCheckFactorable(it, q, rs);
}
function maCheckFactorable(it, q, rs) {
  if (/(?:حول|عن)\s+(?:حل\s+)?(?:ال)?معادلة|ما نوع|هل يمكن/.test(q)) return; // أسئلة تسأل عن قابلية التحليل نفسها
  if (!/^(?:المعادلات التربيعية|استعمال خاصية التوزيع)/.test(it.lesson || '')) return;
  const e = (rs || maRuns(q)).find((r) => r.p && r.beforeEq); if (!e || !/=\s*0\b/.test(maNorm(q))) return;
  const f = maFactorable(e.p); if (f === false) maBad(it, 'المعادلة لا تُحلَّل إلى عوامل بمعاملات صحيحة (اختر جذورين صحيحين صغيرين أولًا، مثل (س + ٣)(س + ٥)، ثم اضرب لتحصل على المعادلة؛ لا تستعمل أعدادًا عشوائية كمعاملات)');
}
function maCheckEssay(it) {
  const q = mfix(it.q || ''); if (maSquareArea(it, q)) return;
  const ans = mfix(it.answer || ''); const rs = maRuns(q);
  if (/(حلل|تحليل)/.test(q) && !/المعادلة/.test(q) && /√/.test(ans)) { maBad(it, 'التحليل يطلب عوامل بمعاملات صحيحة لا جذورًا'); return; }
  if (/المعادلة/.test(q) && /(حل|أوجد)/.test(q) && rs.length && rs[0].p && rs[0].beforeEq && /=\s*0(?!\.)/.test(maNorm(q))) {
    const roots = maRoots(rs[0].p); const claim = maRootSet(ans); if (roots && claim) { if (!maSetEq(maRoundSet(roots), claim)) maBad(it, 'جواب المعادلة لا يطابق حلّها'); else maGood(it); }
    maCheckFactorable(it, q, rs); return;
  }
  if (/^(?:حلل|حلِّل|حلّل|أوجد ناتج|بسط)/.test(q.replace(/^[^؟.]*?،\s*/, '')) || /(^|\s)(حلل|حلِّل)\s/.test(q)) {
    const one = rs.filter((r) => r.p && !r.beforeEq); if (one.length === 1 && !/=/.test(maNorm(q))) { const ar = maRuns(ans); if (ar.length === 1 && ar[0].p) { if (!maEq(ar[0].p, one[0].p)) maBad(it, 'الإجابة لا تساوي العبارة المطلوب تحليلها'); else maGood(it); } }
  }
}
function mCheckAlg(it) {
  if (it.og || it.g) return;
  try { if (it.kind === 'tf') maCheckTF(it); else if (it.kind === 'mcq') maCheckMCQ(it); else if (it.kind === 'essay') maCheckEssay(it); } catch (e) { /* التحقق مساعد: لا يعطّل التوليد */ }
}

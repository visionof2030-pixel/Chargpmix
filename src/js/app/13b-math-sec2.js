// ===== تحقق حسابي لموضوعات الفصل الثاني الثانوي: التحويلات · المضلعات · المتجهات · المتتابعات · النهايات · المشتقة · التكامل =====
// يُحسب جواب السؤال من نصه ثم تُقارن به الخيارات كلها: يوافقه خيار واحد فقط، وإلا أعيدت الفقرة
const S2_NO = /(خطأ|أخطأ|الخطأ|لا\s+(?:يمثل|تمثل|يساوي|تساوي|يعد|تعد|يمكن|يصح|تصح|يقع|تقع)|ليس|خطوة|الصيغة|صيغة|التعبير|تعبير|القانون|لماذا|تفسير|يفسر|كيف|أي العبارات|برر|بالنسبة إلى|سبب)/;
const s2Ar = (t) => String(t).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/[−–]/g, '-').replace(/[ \u00a0]+/g, ' ');
function s2Num(o) { // خيار أو جواب ← عدد، أو NaN (وحدة القياس والمتغير قبل = يُحذفان)
  let t = mfix(o || '').replace(/≈.*$/, '').trim(); if (/=/.test(t)) { const k = t.split('='); if (!/^\s*[A-Za-zθ_{}₀-₉'’()٠-٩ ⟨|]{1,14}\s*$/.test(k[0]) || k.length > 2) return NaN; t = k[1].trim(); }
  t = t.replace(/\s*(?:cm|mm|km|m\/s|m|N|J)(?:\^?\{?[٢٣]\}?|[²³])?\s*\.?$/, '').replace(/\s*[ء-ي][ء-ي\s]*(?:\^?[٢٣])?\.?$/, '').replace(/[°%٪]\s*$/, '').trim(); if (!t || /[a-zA-Zء-يθ]/.test(t.replace(/\\frac|sin|cos|tan|log|ln/g, ''))) return NaN; return mEvalF(t, {});
}
const s2Tup = (o) => { const m = mfix(o || '').match(/[(⟨]([^()⟨⟩]*)[)⟩]\s*\.?$/); if (!m) return null; const v = m[1].split(/[،,]/).map((x) => s2Num(x)); return v.length > 1 && v.every(Number.isFinite) ? v : null; };
const s2Eq = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b)); const s2EqV = (a, b) => a.length === b.length && a.every((x, i) => s2Eq(x, b[i]));
const S2_POLY = { 'خماسي': 5, 'سداسي': 6, 'سباعي': 7, 'ثماني': 8, 'تساعي': 9, 'عشاري': 10 };
const s2N = (q) => { const m = s2Ar(q).match(/(?:عدد أضلاعه|ذي|ذو|له|من)\s*(\d+)\s*(?:ضلع|أضلاع|$|[،؟.])?/); if (m) return +m[1]; for (const k in S2_POLY) if (new RegExp(k).test(q)) return S2_POLY[k]; return 0; };
const s2F = (ex) => (x) => mEvalF(ex, { x, t: x }); const s2Ex = (o) => mfix(o || '').replace(/^\s*(?:[a-zA-Z]['’′]?\([a-z]\)|y['’′]?|[a-zA-Z]['’′])\s*=\s*/, '').replace(/\s*\.$/, '').trim(); const s2OnlyX = (e) => e && !/[ء-ي|]/.test(e) && !/[a-zA-Zθ]/.test(e.replace(/\\frac|sin|cos|tan|sec|csc|cot|log|ln/g, '').replace(/[xt]/g, ''));
const S2_XS = [0.37, 1.21, 1.93, 2.7]; const s2Same = (f, h, up) => { let n = 0; let off = null; for (const x of S2_XS) { const a = f(x); const b = h(x); if (!Number.isFinite(a) || !Number.isFinite(b)) continue; if (up) { if (off === null) off = a - b; else if (Math.abs(a - b - off) > 1e-4 * Math.max(1, Math.abs(a))) return false; } else if (Math.abs(a - b) > 1e-4 * Math.max(1, Math.abs(a))) return false; n++; } return n > 1; };
const s2D = (f) => (x) => (f(x + 1e-5) - f(x - 1e-5)) / 2e-5;
function s2Point(q) { // صورة نقطة واحدة بتحويل واحد ← [س، ص] أو null
  if (/(تركيب|ثم |متتالي|يليه|يتبعه|الأصل(?:ية)? للنقطة|النقطة الأصلية|رؤوس|مستقيمين)/.test(q)) return null; const s = s2Ar(q); const P = [...s.matchAll(/(?<![a-z0-9])\(\s*(-?\d+(?:\.\d+)?)\s*[،,]\s*(-?\d+(?:\.\d+)?)\s*\)/g)]; if (P.length !== 1 || !/صورة (?:النقطة|الرأس)/.test(s)) return null; const x = +P[0][1]; const y = +P[0][2]; const out = [];
  if (/انعكاس/.test(s)) { let m; if (/(?:محور|المحور)\s*x/.test(s)) out.push([x, -y]); else if (/(?:محور|المحور)\s*y/.test(s)) out.push([-x, y]); else if (/y\s*=\s*x(?!\s*[+\-\d])/.test(s)) out.push([y, x]); else if ((m = s.match(/x\s*=\s*(-?\d+)/))) out.push([2 * m[1] - x, y]); else if ((m = s.match(/y\s*=\s*(-?\d+)(?!\s*x)/))) out.push([x, 2 * m[1] - y]); else return null; }
  if (/دوران/.test(s)) { const m = s.match(/(90|180|270|360)\s*°/); if (!m || (/مركز|حول/.test(s) && !/(نقطة الأصل|الأصل|O)/.test(s))) return null; let d = +m[1]; if (/مع عقارب|باتجاه (?:حركة )?عقارب|في اتجاه (?:حركة )?عقارب/.test(s) && !/عكس/.test(s)) d = 360 - d; out.push({ 0: [x, y], 360: [x, y], 90: [-y, x], 180: [-x, -y], 270: [y, -x] }[d]); }
  if (/(إزاحة|انسحاب|الإزاحة)/.test(s)) { const m = s.match(/→\s*\(\s*x\s*([+-]\s*\d+)?\s*[،,]\s*y\s*([+-]\s*\d+)?\s*\)/); if (!m) return null; const n = (z) => (z ? +z.replace(/\s/g, '') : 0); out.push([x + n(m[1]), y + n(m[2])]); }
  if (/تمدد/.test(s)) { const m = s.match(/(?:معامله|معامل مقياسه|معامل(?: مقياس)?(?: التمدد)?|k)\s*(?:هو|يساوي|=|k\s*=)?\s*(\d+(?:\.\d+)?|\\frac\{\d+\}\{\d+\})/); if (!m || (/مركزه/.test(s) && !/الأصل/.test(s))) return null; const k = mEvalF(m[1], {}); out.push([k * x, k * y]); }
  return out.length === 1 ? out[0] : null;
}
function s2Vecs(q) { const V = {}; let n = 0; for (const m of q.matchAll(/(?<![A-Za-z])([a-zA-Z])\s*=\s*⟨([^⟨⟩]*)⟩/g)) { const v = m[2].split(/[،,]/).map((x) => s2Num(x)); if (!v.every(Number.isFinite)) return null; V[m[1]] = v; n++; } return n ? V : null; }
function s2Truth(q) { // جواب السؤال: { n } عدد أو { v } زوج/متجه أو { f, up } دالة أو { no } نهاية غير موجودة، وإلا null
  const s = s2Ar(q); let m; const pt = s2Point(q); if (pt) return { v: pt };
  if (/مضلع|خماسي|سداسي|سباعي|ثماني/.test(q) && /زاوي|زوايا/.test(q)) { const n = s2N(q); if (/(?:عدد أضلاع|كم ضلع)/.test(q) && (m = s.match(/(\d+(?:\.\d+)?)\s*°/))) { const a = +m[1]; const r = /خارجية/.test(q) ? 360 / a : /مجموع/.test(q) ? a / 180 + 2 : 360 / (180 - a); return Number.isFinite(r) ? { n: r } : null; } if (n > 2 && !/=|x/.test(s)) { if (/الداخلية/.test(q) && /مجموع/.test(q)) return { n: (n - 2) * 180 }; if (/منتظم/.test(q) && /الداخلية/.test(q)) return { n: ((n - 2) * 180) / n }; if (/الخارجية/.test(q) && /مجموع/.test(q)) return { n: 360 }; if (/منتظم/.test(q) && /الخارجية/.test(q)) return { n: 360 / n }; } }
  if (/متجه|الضرب الداخلي|الضرب الاتجاهي|·|⟨/.test(q)) {
    const V = s2Vecs(q); const ks = V ? Object.keys(V) : []; if (V && !/(الزاوية|متعامد|متواز|قيمة\s*[a-z]|مسقط|الشغل|زاوية|وحدة)/.test(q) && ks.length <= 2) {
      const [a, b] = ks.map((k) => V[k]); if (ks.length === 2 && a.length === b.length) { if (/الضرب الاتجاهي|×/.test(q) && a.length === 3) { const w = (m = q.match(/([a-z])\s*×\s*([a-z])/)) && V[m[1]] && V[m[2]] ? [V[m[1]], V[m[2]]] : [a, b]; const [u, v] = w; return { v: [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]] }; } if (/الضرب الداخلي|[a-z]\s*·\s*[a-z]/.test(q) && !/=\s*-?\d/.test(s.replace(/⟨[^⟩]*⟩/g, ''))) return { n: a.reduce((t, x, i) => t + x * b[i], 0) }; }
      const rest = s.replace(/[a-zA-Z]\s*=\s*⟨[^⟩]*⟩/g, '§'); const cs = [...rest.matchAll(new RegExp(`(?<![A-Za-z\\d|])(-?\\s*\\d*)\\s*([${ks.join('')}])\\s*([+-])\\s*(\\d*)\\s*([${ks.join('')}])(?![A-Za-z|])`, 'g'))]; if (ks.length === 2 && cs.length === 1 && a.length === b.length && !/(طول|مقدار|\|)/.test(rest)) { const c = cs[0]; const z = (t) => { t = t.replace(/\s/g, ''); return t === '' ? 1 : t === '-' ? -1 : +t; }; const k1 = z(c[1]); const k2 = (c[3] === '-' ? -1 : 1) * z(c[4]); return { v: V[c[2]].map((x, i) => k1 * x + k2 * V[c[5]][i]) }; }
      if (ks.length === 1 && /(ما|أوجد|احسب)\s+(?:طول|مقدار)\s+المتجه/.test(q)) return { n: Math.hypot(...a) };
    }
    const E = [...q.matchAll(/(?<![A-Za-z])([A-Z])\s*\(([^()]*)\)/g)].map((z) => [z[1], z[2].split(/[،,]/).map((x) => s2Num(x))]); if (!V && E.length === 2 && E.every((e) => e[1].length > 1 && e[1].every(Number.isFinite)) && E[0][1].length === E[1][1].length && (m = q.match(/المتجه\s+([A-Z])([A-Z])/))) { const o = Object.fromEntries(E); if (!o[m[1]] || !o[m[2]]) return null; const v = o[m[2]].map((x, i) => x - o[m[1]][i]); return /(طول|مقدار)\s+المتجه/.test(q) ? { n: Math.hypot(...v) } : /الصورة الإحداثية|الصورة الاحداثية/.test(q) ? { v } : null; }
  }
  if ((m = q.match(/lim_\{?\s*x\s*→\s*([-−]?[٠-٩]+(?:٫[٠-٩]+)?|[-−]?∞)\s*\}?([⁺⁻]|\^\{?[+−-]\}?)?\s*\}?\s*([^ء-ي؟=،]+)/))) { const ex = m[3].trim().replace(/[.:]+$/, ''); if (s2OnlyX(ex)) { const f = s2F(ex); if (/∞/.test(m[1])) { const g = /[-−]/.test(m[1]) ? -1 : 1; const a = f(g * 1e5); const b = f(g * 1e6); return Number.isFinite(a) && Math.abs(a - b) < 1e-3 ? { n: b, tol: 1e-3 } : Math.abs(b) > 1e4 ? { inf: Math.sign(b) } : null; } const c = s2Num(m[1]); const L = f(c - 1e-6); const R = f(c + 1e-6); if (Number.isFinite(L) && Number.isFinite(R) && Math.abs(L) < 1e4 && Math.abs(R) < 1e4) { if (Math.abs(L - R) < 1e-3) return { n: (L + R) / 2, tol: 1e-3 }; return m[2] ? null : { no: 1 }; } } return null; }
  if ((m = q.match(/∫\s*_\{?([-−]?[٠-٩]+)\}?\s*\^\{?([-−]?[٠-٩]+)\}?\s*([^ء-ي؟،]+?)\s*d\s*[xt]/)) && s2OnlyX(m[3].trim())) { const a = s2Num(m[1]); const b = s2Num(m[2]); const f = s2F(m[3].trim()); const N = 400; const h = (b - a) / N; let t = f(a) + f(b); for (let i = 1; i < N; i++) t += f(a + i * h) * (i % 2 ? 4 : 2); t = (t * h) / 3; return Number.isFinite(t) ? { n: t, tol: 1e-5 } : null; }
  if ((m = q.match(/∫\s*(?!_)([^ء-ي؟،]+?)\s*d\s*[xt]/)) && s2OnlyX(m[1].trim())) return { f: s2F(m[1].trim()), up: 1 };
  if (/(مشتق|f['’′]\()/.test(q) && !/(الدالة الأصلية|أصلية)/.test(q) && (m = q.match(/[fghs]\([xt]\)\s*=\s*([^ء-ي؟،=]+)/)) && s2OnlyX(m[1].trim().replace(/[.:]+$/, ''))) { const d = s2D(s2F(m[1].trim().replace(/[.:]+$/, ''))); const at = q.match(/['’′]\(\s*([-−]?[٠-٩]+)\s*\)/) || q.match(/عند(?:ما)?\s+[xt]\s*=\s*([-−]?[٠-٩]+)/); return at ? { n: d(s2Num(at[1])), tol: 1e-4 } : { f: d }; }
  if (/الدالة الأصلية/.test(q) && (m = q.match(/f\(x\)\s*=\s*([^ء-ي؟،=]+)/)) && s2OnlyX(m[1].trim().replace(/[.:]+$/, ''))) return { f: s2F(m[1].trim().replace(/[.:]+$/, '')), up: 1 };
  if (/متتابعة|متسلسلة/.test(q) && /(حسابية|هندسية)/.test(q)) return s2Seq(q, s);
  return null;
}
const S2_ORD = { 'الخامس عشر': 15, 'الثاني عشر': 12, 'الحادي عشر': 11, 'العشرين': 20, 'العشرون': 20, 'الخامس': 5, 'السادس': 6, 'السابع': 7, 'الثامن': 8, 'التاسع': 9, 'العاشر': 10, 'الرابع': 4 };
function s2Seq(q, s) { // حد معيّن أو مجموع أول n حدًّا أو الحد النوني من متتابعة معطاة
  const L = s.match(/(-?\d+(?:\.\d+)?)((?:\s*[،,+]\s*-?\d+(?:\.\d+)?){2,})/); const ar = /حسابية/.test(q); if (ar && /هندسية/.test(q)) return null; let a; let d; let m; const G = (re) => ((m = s.match(re)) ? +m[1].replace(/\s/g, '') : null);
  if (L) { const v = L[0].split(/[،,+]/).map(Number); a = v[0]; d = ar ? v[1] - v[0] : v[1] / v[0]; if (!v.every((x, i) => s2Eq(x, ar ? a + i * d : a * d ** i))) return { bad: 'الحدود المعطاة لا تكوّن متتابعة ' + (ar ? 'حسابية' : 'هندسية') }; } else { a = G(/(?:a_?\{?1\}?|a₁|حدها الأول|الحد الأول)\s*(?:هو|يساوي|=|\(a_?\{?1\}?\)\s*=)?\s*(-?\d+(?:\.\d+)?)(?!\s*[+\d*])/); d = ar ? G(/(?:(?<![a-z])d|أساسها|الأساس)\s*(?:هو|يساوي|=)?\s*(-?\d+(?:\.\d+)?)/) : (m = s.match(/(?:(?<![a-z])r|أساسها|الأساس)\s*(?:هو|يساوي|=)?\s*(-?\d+(?:\.\d+)?|\\frac\{-?\d+\}\{\d+\})/)) ? mEvalF(m[1], {}) : null; if (a === null || d === null || !Number.isFinite(d)) return null; }
  const at = (n) => (ar ? a + (n - 1) * d : a * d ** (n - 1)); if (/اللانهائية|لا نهائية/.test(q)) return !ar && Math.abs(d) < 1 && /مجموع/.test(q) ? { n: a / (1 - d) } : null;
  if (/مجموع/.test(q)) { const n = G(/(?:أول|لأول)\s*(\d+)\s*(?:حد|حدود)/) || G(/S_\{?(\d+)\}?/); return n && !/(من|إلى)\s+الحد/.test(q) ? { n: ar ? (n / 2) * (2 * a + (n - 1) * d) : d === 1 ? n * a : (a * (1 - d ** n)) / (1 - d) } : null; }
  if (/(الحد النوني|صيغة الحد)/.test(q)) return { seq: at }; let n = G(/a_\{?(\d{1,2})\}?(?!\s*=)(?=\s*(?:$|[؟.،]|[ء-ي]))/); if (!n && (!L || /الحد\s+ال/.test(q))) for (const k in S2_ORD) if (new RegExp('الحد\\s+' + k + '(?![ء-ي])').test(q)) { n = S2_ORD[k]; break; } return n && n > 1 && !/(الأوساط|قيمة\s*(?:n|d|r)|رتبة|ترتيب)/.test(q) ? { n: at(n) } : null;
}
function mCheckS2(it) {
  if (it.og || it.g || it.vis || it.nocorrect || !/^m[456]/.test(it.grade || (EXAM && EXAM.meta && EXAM.meta.mgrade) || '') && !mLat()) return;
  try {
    if (it.kind === 'tf') { const s = mfix(it.s || ''); if (/(لأن|بينما|لكن)/.test(s) || S2_NO.test(s)) return; const p = s2Ar(s).match(/^(.*صورة النقطة.*?)(?:هي|تكون)\s*(?:النقطة)?\s*[A-Z]?['’′]?(\(\s*-?\d+(?:\.\d+)?\s*[،,]\s*-?\d+(?:\.\d+)?\s*\))\s*\.?\s*$/); if (p) { const v = s2Point(p[1]); const w = s2Tup(p[2]); if (v && w) maSetTF(it, s2EqV(v, w)); } return; }
    if (it.kind !== 'mcq' && it.kind !== 'essay') return; const q = mfix(it.q || ''); if ((S2_NO.test(q) && !/صيغة الحد النوني/.test(q)) || (it.kind === 'essay' && /(ثم|،\s*و(?:أوجد|احسب|حدد))/.test(q))) return; const T = s2Truth(q); if (!T) return; if (T.bad) { maBad(it, T.bad); return; }
    const tol = T.tol || 1e-6; const near = (x) => Math.abs(x - T.n) <= Math.max(tol, 1e-6 * Math.abs(T.n)); const test = (o) => { // true / false / null (لا يُقرأ الخيار)
      const t = mfix(o || ''); const none = /غير موجود|لا توجد|لا نهاية لها/.test(t); if (T.no) return none ? true : Number.isFinite(s2Num(t)) ? false : null; if (T.inf) return none ? null : /∞/.test(t) ? (/[-−]\s*∞/.test(t) ? -1 : 1) === T.inf : Number.isFinite(s2Num(t)) ? false : null;
      if (T.v) { const w = s2Tup(t); return w ? s2EqV(T.v, w) : null; } if (T.seq) { const e = t.replace(/^\s*a_?\{?n\}?\s*=\s*/, ''); if (/[ء-ي|_]/.test(e) || /[a-zA-Z]/.test(e.replace(/\\frac/g, '').replace(/n/g, ''))) return null; return [1, 2, 3, 5].every((n) => s2Eq(mEvalF(e, { n }), T.seq(n))); }
      if (T.f) { let e = s2Ex(t); if (T.up) { if (!/\+\s*C\s*$/.test(e)) e = e.replace(/\s*\+\s*c\s*$/, ''); e = e.replace(/\s*\+\s*C\s*$/, ''); } if (!s2OnlyX(e)) return null; return T.up ? s2Same(T.f, s2D(s2F(e))) : s2Same(T.f, s2F(e)); }
      if (none || /∞|غير معرف/.test(t)) return false; const x = s2Num(t); if (Number.isFinite(x)) return near(x) || (/≈/.test(it.q || '') || /[٫]/.test(t) && Math.abs(x - T.n) < 0.006 + 1e-9); return null; };
    if (it.kind === 'essay') { const r = test(it.answer); if (r === true) maGood(it); else if (r === false && !/≈/.test(mfix(it.answer || ''))) maBad(it, 'الناتج النموذجي لا يطابق الحساب'); return; }
    const R = it.options.map(test); if (R.some((x) => x === null)) return; const h = R.map((x, j) => (x ? j : -1)).filter((j) => j >= 0);
    if (T.f && T.up && h.length === 2) { const c = h.filter((j) => /C\s*$/.test(mfix(it.options[j]))); if (c.length === 1) h.splice(0, 2, c[0]); } // بلا ثابت التكامل: مشتت مقصود
    if (h.length === 1) { it.ans = h[0]; maGood(it); } else maBad(it, h.length ? 'أكثر من خيار يساوي الناتج المحسوب' : 'لا خيار يساوي الناتج المحسوب');
  } catch (e) { /* التحقق مساعد: لا يعطّل التوليد */ }
}
// الإحداثيات القطبية المتكافئة: (r ، θ) و(−r ، θ + ١٨٠°) و(r ، θ + ٣٦٠°) نقطة واحدة، فيُحسب موضع كل خيار
function mCheckPolar(it) {
  if (it.kind !== 'mcq' || it.g || it.og || it.vis || it.nocorrect || !Array.isArray(it.options)) return; const q = mfix(it.q || ''); if (!/(قطبي|القطب)/.test(q) || !/(نفس|تمثل|يمثل|تكافئ|يكافئ)/.test(q) || /(ديكارت|مسافة|المسافة|خطأ|الخطأ)/.test(q)) return;
  const rd = (t) => { const m = s2Ar(mfix(t)).match(/\(\s*(-?\s*\d+(?:\.\d+)?)\s*[،,]\s*(-?\s*\d+(?:\.\d+)?)\s*°\s*\)/g); return m && m.length === 1 ? m[0].match(/-?\s*\d+(?:\.\d+)?/g).map((x) => +x.replace(/\s/g, '')) : null; };
  const xy = (z) => [z[0] * Math.cos((z[1] * Math.PI) / 180), z[0] * Math.sin((z[1] * Math.PI) / 180)]; const P = rd(q); const O = it.options.map(rd); if (!P || O.some((o) => !o)) return; const A = xy(P); const neg = /(?:لا|ليست|ليس)\s/.test(q);
  const h = O.map((o, j) => { const B = xy(o); return (Math.hypot(A[0] - B[0], A[1] - B[1]) < 1e-6) !== neg ? j : -1; }).filter((j) => j >= 0); if (h.length === 1) { it.ans = h[0]; maGood(it); } else maBad(it, h.length ? 'أكثر من خيار يوافق المطلوب من الإحداثيات القطبية (حُسبت المواضع)' : 'لا خيار يوافق المطلوب من الإحداثيات القطبية');
}
// مفتاح جواب التوصيل: العدد مع رموزه دون الكلمات، فـ«معامل التشابه يساوي ٢» و«نسبة التشابه تساوي ٢» جواب واحد يلتبس على الطالب
function mPairKey(b) { const t = mfix(b || ''); const n = t.match(/[٠-٩]+(?:[٫.][٠-٩]+)?/g); return n && n.length === 1 ? t.replace(/[ء-يً-ْـ\s.،:=]/g, '') : ''; }
// خيار آخر يساوي الجواب قيمةً وإن اختلفت كتابته (١ و(x + ٢)/(x + ٢)): جوابان صحيحان فتُعاد الفقرة
// عبارتان مثلثيتان متساويتان دائمًا بكتابتين مختلفتين: تُحسبان عند زوايا عدة
function mTrigVal(o, env) {
  let e = s2Ar(mfix(String(o))).replace(/−/g, '-').replace(/\s+/g, '').replace(/×|·/g, '*').replace(/÷/g, '/'); if (/[=<>≤≥ء-ي|،,∘∞]|_|log|ln/.test(e) || !/(sin|cos|tan|sec|csc|cot)/.test(e)) return NaN;
  const FN = 'sin|cos|tan|sec|csc|cot'; const sup = { '²': '2', '³': '3' }; e = e.replace(/[²³]/g, (c) => '^' + sup[c]).replace(/\^\{([^{}]*)\}/g, '^($1)').replace(/\^-1|\^\(-1\)/g, '!'); if (e.includes('!')) return NaN;
  for (let i = 0; i < 4; i++) e = e.replace(/√\{([^{}]*)\}/g, 'R($1)').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))'); e = e.replace(/√(\d+)/g, 'R($1)').replace(/°/g, '');
  if (/[\\{}]/.test(e)) return NaN; e = e.replace(new RegExp(`(${FN})(\\^\\(?(\\d)\\)?)?(\\((?:[^()]|\\([^()]*\\))*\\)|\\d*[θαβxAB]|\\d+)`, 'g'), (m, f, p, n, a) => `#(${FN.split('|').indexOf(f)},${a.replace(/^\(|\)$/g, '').replace(/(\d)(?=[θαβxAB])/g, '$1*')},${n || 1})`);
  if (/sin|cos|tan|sec|csc|cot/.test(e)) return NaN; e = e.replace(/([\dθαβxAB)])(?=[(#R])/g, '$1*').replace(/\)(?=[\dθαβxAB])/g, ')*').replace(/\^/g, '**').replace(/#\*?/g, 'T').replace(/R\*/g, 'R').replace(/θ/g, 'th').replace(/α/g, 'al').replace(/β/g, 'be'); if (!/^(?:[\d.+\-*/(),TRxAB]|th|al|be)+$/.test(e)) return NaN;
  const D = Math.PI / 180; const T = (k, a, n) => { const s = Math.sin(a * D); const c = Math.cos(a * D); return [s, c, s / c, 1 / c, 1 / s, c / s][k] ** n; }; try { return Function('T', 'R', 'th', 'al', 'be', 'x', 'A', 'B', 'return (' + e + ')')(T, Math.sqrt, ...env); } catch { return NaN; }
}
function mEqTrig(it) {
  if (it.kind !== 'mcq' || it.og || it.vis || it.nocorrect || !mLat() || !Array.isArray(it.options) || /(أبسط صورة|خطوة|الخطوة|(^|\s)(لا|ليس|ليست)\s)/.test(it.q || '')) return false;
  const E = [[23, 31, 17, 41, 52, 13], [71, 12, 44, 29, 19, 37], [37, 58, 26, 66, 47, 21]]; const V = (o) => E.map((e) => mTrigVal(o, e)); const A = V(it.options[it.ans]); if (!A.every(Number.isFinite)) return false;
  return it.options.some((o, j) => j !== it.ans && V(o).every((v, i) => Number.isFinite(v) && Math.abs(v - A[i]) < 1e-9 * Math.max(1, Math.abs(A[i]))));
}
function mCheckEqOpt(it) {
  if (it.kind === 'mcq' && !it.nocorrect && !it.vis && mLat() && /(?:لا|ليست|ليس)\s/.test(it.q || '') && /(هو الأقل|هي الأقل|هو الأكبر|هي الأكبر|هو الأصغر|هي الأصغر|هو الأعلى|هي الأعلى)/.test(it.q || '')) { maBad(it, 'نفي صيغة التفضيل يصح على أكثر من خيار: اسأل عن الأقل أو الأكبر نفسه بلا نفي'); return; }
  if (mEqTrig(it)) { maBad(it, 'خياران متساويان في القيمة (مثل cos θ + sin θ و sin θ + cos θ، أو sin(٦٠° − ٤٥°) و sin(٤٥° − ٣٠°)): خيار واحد فقط يساوي المطلوب'); return; }
  if (it.kind !== 'mcq' || it.og || it.vis || it.nocorrect || !mLat() || !Array.isArray(it.options) || /(صيغة|الصيغة|خطوة|الخطوة|تعبير|عبارة تمثل|العبارة:|القاعدة|رتبة|رتبتها)/.test(it.q || '')) return;
  if (/أبسط صورة/.test(it.q || '') || it.options.some((o) => /[a-wzA-Zθ]/.test(mfix(String(o)).replace(/\\frac/g, '')))) return; // عبارات بمتغير x أو y أو أعداد فقط، دون دوال ولا رموز هندسية
  const V = (o, k) => { const e = s2Ex(String(o).replace(/^\s*(?:يساوي|تساوي|قيمته|قيمتها|هو|هي)\s+/, '')).replace(/[°%٪]$/, ''); if (!e || /[ء-ي⟨⟩|=<>≤≥,،∫…]|\.\.|lim/.test(e)) return NaN; const v = {}; for (const c of 'abcdefghijkmnopqrstuvwxyzABCDEFGθ') if (c !== 'e') v[c] = k + (c.charCodeAt(0) % 11) / 13; return mEvalF(e, v); };
  const A = [1.37, 2.61].map((k) => V(it.options[it.ans], k)); if (!A.every(Number.isFinite)) return; if (it.options.some((o, j) => j !== it.ans && [1.37, 2.61].every((k, i) => { const b = V(o, k); return Number.isFinite(b) && Math.abs(b - A[i]) < 1e-9 * Math.max(1, Math.abs(A[i])); }))) maBad(it, 'خياران متساويان في القيمة وإن اختلفت كتابتهما');
}
// فقرة تصف حلًّا وتسأل عن موضع الخطأ: لا يصح أن يكون الحل صحيحًا أصلًا، ولا أن يكون الجواب «لا خطأ»
function mCheckErrQ(it) {
  if (it.kind !== 'mcq' || it.nocorrect || !Array.isArray(it.options)) return; const q = mfix(it.q || ''); if (!/(أين|ما|حدد|اكتشف)[^؟]{0,25}(?:الخطأ|يكمن الخطأ|أخطأ)/.test(q)) return;
  { const b = s2Ar(q).match(/الحد\s+(الأول|الثاني|الثالث|الرابع|الخامس|السادس|السابع)\s+(?:في|من)\s+مفكوك\s*\(\s*x\s*([+\-−])\s*(\d+)\s*\)\s*\^\s*\{?(\d+)/); if (b) { const k = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع'].indexOf(b[1]); const n = +b[4]; let c = 1; for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1); c = Math.round(c) * Math.pow((b[2] === '+' ? 1 : -1) * +b[3], k); const t = s2Ar(q).replace(/[\s{}]/g, '').replace(/−/g, '-');
    if (k <= n && new RegExp('(?:^|[^\\d])' + String(c).replace('-', '-') + 'x' + (n - k > 1 ? '\\^' + (n - k) : '')).test(t)) { maBad(it, 'الحل المعروض صحيح (حُسب الحد من المفكوك) فلا خطأ فيه: اعرض حلًّا فيه خطأ واحد واضح'); return; } } }
  { // الجواب «في الخطوة ك» والخطوة نفسها مساواة عددية صحيحة: لا خطأ فيها
    const o = s2Ar(it.options[it.ans] || '').match(/^\s*(?:في\s+)?الخطوة\s*(?:رقم\s*)?(\d|الأولى|الثانية|الثالثة|الرابعة)\s*\.?$/); if (o) { const k = /\d/.test(o[1]) ? +o[1] : ['الأولى', 'الثانية', 'الثالثة', 'الرابعة'].indexOf(o[1]) + 1; const Q = s2Ar(q); const at = (n) => { const m = new RegExp(`(?:الخطوة\\s*${n}\\s*[:)\\-]|(?:^|\\s)${n}\\s*\\))`).exec(Q); return m ? [m.index, m.index + m[0].length] : null; }; const a = at(k);
      if (a) { const b = at(k + 1); const seg = Q.slice(a[1], b ? b[0] : undefined).split(/[؟.](?:\s|$)/)[0].replace(/−/g, '-'); let all = 0; let good = 0;
        for (const m of seg.matchAll(/[\d\\(\-][\d\s\\frac{}()+\-×÷*/.^=]*=[\d\s\\frac{}()+\-×÷*/.^=]*/g)) { const V = m[0].split('=').map((t) => t.trim()).filter(Boolean).map((t) => { const e = t.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/×/g, '*').replace(/÷/g, '/').replace(/\^\{?(\d+)\}?/g, '**$1').replace(/\)\s*\(/g, ')*('); if (!/^[\d\s().+\-*/]+$/.test(e)) return NaN; try { return Function('return (' + e + ')')(); } catch { return NaN; } }); if (V.length < 2 || V.some((z) => !Number.isFinite(z))) continue; all++; if (V.every((z) => Math.abs(z - V[0]) < 1e-9)) good++; }
        if (all && good === all) { maBad(it, 'الخطوة المعلَّمة خطأً حسابها صحيح: اعرض حلًّا فيه خطأ واحد واضح في الخطوة التي يشير إليها الجواب'); return; } } } }
  if (/(لم يخطئ|لم يقم بأي خطأ|لا يوجد خطأ|لا خطأ|الحل صحيح)/.test(mfix(it.options[it.ans] || ''))) maBad(it, 'السؤال يسأل عن موضع الخطأ والحل المعروض صحيح: اعرض حلًّا فيه خطأ واحد واضح، واجعل خيارًا واحدًا فقط يصفه');
}
// خياران يبدآن بالحكم نفسه ويختلفان في التعليل («متطابق الساقين لأن …»): قد يصح التعليلان معًا فتُعاد الفقرة · وتعليق داخل خيار يكشف الجواب · وعبارة صح/خطأ تناقض نفسها بتعليلها
function mCheckWhy(it) {
  if (it.nocorrect || it.vis || !mLat()) return; if (it.kind === 'tf') { const s = mfix(it.s || ''); if (/لأن/.test(s) && s.length > 75) maBad(it, 'عبارة طويلة بتعليل قد يناقضها: اكتب حقيقة واحدة قصيرة دون «لأن»'); return; }
  if (/P\([^()]*[ء-ي]{3,}[^()]*\)/.test(mfix(it.q || ''))) { maBad(it, 'اكتب رمز الحادثة حرفًا لاتينيًا داخل P( )، مثل: A الزبون اشترى خبزًا، ولا تكتب كلمات عربية داخل القوسين'); return; }
  if (it.kind !== 'mcq' || !Array.isArray(it.options)) return; if (/الضرب الاتجاهي/.test(it.q || '') && /(يعني|يدل|يصف)/.test(it.q || '') && /⟨[^⟩]*⟩/.test(mfix(it.q || ''))) { maBad(it, 'أكثر من وصف قد يصح لناتج الضرب الاتجاهي: اسأل عن قيمة الناتج نفسه من متجهين معطيين'); return; } const O = it.options.map((o) => mfix(o || '')); if (O.some((o) => /(لا يوجد خيار صحيح|لا شيء مما|لا شئ مما|جميع ما سبق|كل ما سبق|جميع ما ذكر|جميع الخيارات)/.test(o))) { maBad(it, 'أحد الخيارات عبارة عامة مثل «لا يوجد خيار صحيح»: اكتب بدلها مشتتًا رياضيًا محددًا'); return; } if (O.some((o) => /\((?:خطأ|صحيح|خاطئ|الصحيح|الإجابة)[^()]*\)/.test(o))) { maBad(it, 'في أحد الخيارات تعليق يكشف الحكم عليه'); return; }
  const hd = O.map((o) => (/لأن/.test(o) ? o.split(/[،,]?\s*لأن/)[0].replace(/[\s،,]/g, '') : '')); const h = hd[it.ans]; if (h && h.length > 5 && hd.filter((x) => x === h).length > 1) maBad(it, 'خياران بالحكم نفسه وتعليلين مختلفين قد يصحان معًا: اجعل حكم كل خيار مختلفًا أو اسأل عن الحكم دون تعليل');
}
// إحالة إلى رسم لم يُرفق
function mCheckNoFig(it) {
  if (it.g || it.vis || it.og || it.nocorrect || !mLat()) return; const q = mfix(it.q || it.s || ''); if (/(?:بالنظر إلى|اعتماد(?:اً|ًا) على|من خلال|في|من|باستعمال)\s+(?:التمثيل البياني|الرسم البياني|الشكل)(?!\s*(?:الرباعي|الناتج|الأصلي|الذي|المنتظم|الخماسي|السداسي))/.test(q) && !/[=]/.test(q) || /يمثل التمثيل بال|التمثيل بالقطاعات الدائرية أدناه/.test(q)) maBad(it, 'السؤال يحيل إلى رسم غير موجود: اذكر المعطيات كلها في نص السؤال');
}

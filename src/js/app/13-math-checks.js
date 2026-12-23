// ===== فحوص برمجية لمعادلتين خطيتين بمتغيرين (س، ص): حل النظام، كون الحل منطقيًا، وعدم تكافؤ الخيارات =====
function mLinParseV(src, vars) { // دالة تحسب العبارة لقيم المتغيرات env، أو null
  const t = String(src).replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/[−–]/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/\s+/g, '');
  const toks = t.match(/\d+(?:\.\d+)?|[()+\-*/]|./g) || [];
  for (let k = 0; k < toks.length; k++) { const c = toks[k]; if (/^[\d.]+$|^[()+\-*/]$/.test(c)) continue; if (!vars.includes(c)) return null; if (/[ء-ي]/.test(toks[k + 1] || '') && !vars.includes(toks[k + 1])) return null; if (/[ء-ي]/.test(toks[k - 1] || '') && !vars.includes(toks[k - 1])) return null; }
  return (env) => {
    let i = 0; const peek = () => toks[i];
    const factor = () => { const c = toks[i++]; if (c === '-') return -factor(); if (c === '+') return factor(); if (c === '(') { const e = expr(); if (toks[i++] !== ')') throw 0; return e; } if (vars.includes(c)) return env[c]; if (/^[\d.]+$/.test(c || '')) return parseFloat(c); throw 0; };
    const term = () => { let a = factor(); for (;;) { const c = peek(); if (c === '*') { i++; a *= factor(); } else if (c === '/') { i++; a /= factor(); } else if (c === '(' || vars.includes(c) || /^[\d.]+$/.test(c || '')) a *= factor(); else return a; } };
    const expr = () => { let a = term(); for (;;) { const c = peek(); if (c === '+') { i++; a += term(); } else if (c === '-') { i++; a -= term(); } else return a; } };
    try { const r = expr(); return i === toks.length ? r : NaN; } catch { return NaN; }
  };
}
function mEqs2(text) { // كل معادلة خطية (بمتغير س و/أو ص) في النص: [{ a, b, c }] بحيث أ س + ب ص = جـ
  const ok = /[0-9٠-٩٫.\s+\-−×÷()\\{}سص]/; const src = mfix(text); const out = [];
  for (let k = 0; k < src.length; k++) {
    if (src[k] !== '=') continue;
    let a = k; while (a > 0 && ok.test(src[a - 1])) a--; let b = k + 1; while (b < src.length && ok.test(src[b])) b++;
    const AL = /[ء-ي]/; while (a < k && 'سص'.includes(src[a]) && AL.test(src[a - 1] || '')) a++; while (b > k + 1 && 'سص'.includes(src[b - 1]) && AL.test(src[b] || '')) b--;
    const L = src.slice(a, k).trim(); const R = src.slice(k + 1, b).trim(); if (!L || !R) continue;
    const fl = mLinParseV(L, 'سص'); const fr = mLinParseV(R, 'سص'); if (!fl || !fr) continue;
    const f = (x, y) => fl({ س: x, ص: y }) - fr({ س: x, ص: y }); const f0 = f(0, 0); const A = f(1, 0) - f0; const B = f(0, 1) - f0;
    if (![f0, A, B].every(Number.isFinite) || Math.abs(f(1, 1) - (f0 + A + B)) > 1e-9 || Math.abs(f(2, 3) - (f0 + 2 * A + 3 * B)) > 1e-9 || (Math.abs(A) < 1e-12 && Math.abs(B) < 1e-12)) continue;
    out.push({ a: A, b: B, c: -f0 });
  }
  return out;
}
function mSolve2(e1, e2) { const d = e1.a * e2.b - e2.a * e1.b; if (Math.abs(d) < 1e-9) return null; return { x: (e1.c * e2.b - e2.c * e1.b) / d, y: (e1.a * e2.c - e2.a * e1.c) / d }; }
function mCanonEq(e) { const m = Math.abs(e.a) > 1e-12 ? e.a : e.b; const k = m < 0 ? -1 : 1; const d = Math.abs(m); return [e.a / d * k, e.b / d * k, e.c / d * k].map((z) => Math.round(z * 1e6) / 1e6).join('|'); }
function mCheckSys(it) {
  if (!['mcq', 'essay'].includes(it.kind) || it.og || it.g || it.alg) return;
  const q = mfix(it.q || ''); const all = [it.q, ...(it.ex || [])].join(' ، ');
  // ١) أي فقرة فيها نظام معادلتين في سياق واقعي: يجب أن يكون الحل (س ، ص) موجبًا من أعداد صحيحة أو أنصاف
  const eqsAll = mEqs2([all, ...(it.sys || [])].join(' ، ')).filter((e) => Math.abs(e.a) > 1e-12 && Math.abs(e.b) > 1e-12);
  const eqs = []; const seen = new Set(); eqsAll.forEach((e) => { const kk = mCanonEq(e); if (!seen.has(kk)) { seen.add(kk); eqs.push(e); } });
  if (eqs.length === 2) {
    const sol = mSolve2(eqs[0], eqs[1]);
    const money = /(ريال|سعر|ثمن|تذكر|اشترى|اشترت|اشتر|تكلفة|ربح|كيلو)/.test(q + ' ' + (it.ex || []).join(' '));
    const half = (z) => Number.isFinite(z) && Math.abs(z * 2 - Math.round(z * 2)) < 1e-9;
    if (sol && money && !(half(sol.x) && half(sol.y) && sol.x > 0 && sol.y > 0)) { it.warn = true; it.why = 'حل النظام ليس أعدادًا منطقية للسياق (' + (+sol.x.toFixed(2)) + ' ، ' + (+sol.y.toFixed(2)) + ')'; it.nocorrect = true; return; }
    if (sol && it.kind === 'mcq' && (it.sys || []).length === 2) { // مسألة لفظية: يجب أن يطابق الحل أحد الخيارات (زوجًا أو قيمة)
      const vals = it.options.map((o) => gNums(o));
      const anyHit = vals.some((nn) => nn.length === 2 ? Math.abs(nn[0] - sol.x) < 1e-6 && Math.abs(nn[1] - sol.y) < 1e-6 : nn.length === 1 && (Math.abs(nn[0] - sol.x) < 1e-6 || Math.abs(nn[0] - sol.y) < 1e-6));
      if (vals.every((nn) => nn.length >= 1 && nn.length <= 2) && !anyHit && !/(خطأ|الخطوة|أي العبارات)/.test(q)) { it.warn = true; it.why = 'لا خيار يطابق حل النظام (' + (+sol.x.toFixed(2)) + ' ، ' + (+sol.y.toFixed(2)) + ')'; it.nocorrect = true; return; }
    }
    // ٢) خيارات أزواج مرتبة: خيار واحد فقط يطابق الحل
    if (sol && it.kind === 'mcq' && /(حل|الزوج|يحقق|تحقق)/.test(q)) {
      const prs = it.options.map((o) => { const n = gNums(o); return n.length === 2 ? n : null; });
      if (prs.every(Boolean)) {
        const neg = /(لا\s*(يحقق|تحقق|يمثل)|ليس(ت)?\s*حل)/.test(q);
        const hit = prs.map((pq) => Math.abs(pq[0] - sol.x) < 1e-6 && Math.abs(pq[1] - sol.y) < 1e-6);
        const hits = hit.map((h, j) => ((neg ? !h : h) ? j : -1)).filter((j) => j >= 0);
        if (hits.length === 1) { it.ans = hits[0]; it.gok = true; it.warn = false; it.why = ''; } else { it.warn = true; it.why = hits.length ? 'أكثر من زوج يطابق حل النظام' : 'لا زوج يطابق حل النظام'; it.nocorrect = true; return; }
      }
    }
  }
  if (it.kind === 'mcq' && !it.og && it.options.some((o, i) => it.options.some((o2, j) => j > i && mSame(o, o2)))) { it.warn = true; it.why = 'خياران متطابقان'; it.nocorrect = true; return; }
  // ٣) خيارات معادلات خطية: لا يتكافأ خياران (نفس المستقيم)، ولا يتكرر خيار
  if (it.kind === 'mcq' && it.options.length > 1) {
    const cs = it.options.map((o) => { const e = mEqs2(o); return e.length === 1 ? mCanonEq(e[0]) : null; });
    if (cs.every(Boolean) && new Set(cs).size < cs.length) { it.warn = true; it.why = 'خياران يمثلان المعادلة نفسها (متكافئان)'; it.nocorrect = true; return; }
  }
}
function mParseIneq(text) { // { v, f, op } لمتباينة خطية واحدة المتغير في النص (ف(x) > 0 أو ≥ …)، وإلا null
  const ok = new RegExp(`[0-9٠-٩٫.\\s+\\-−×÷()\\\\{}a-z${M_VAR}]`);
  const src = mfix(text); const ops = [...src.matchAll(/[<>≤≥]/g)]; if (ops.length !== 1) return null;
  const k = ops[0].index; let a = k; while (a > 0 && ok.test(src[a - 1])) a--; let b = k + 1; while (b < src.length && ok.test(src[b])) b++;
  const AL = /[ء-ي]/; while (a < k && M_VAR.includes(src[a]) && AL.test(src[a - 1] || '')) a++; while (b > k + 1 && M_VAR.includes(src[b - 1]) && AL.test(src[b] || '')) b--;
  const L = src.slice(a, k).trim(); const R = src.slice(k + 1, b).trim(); if (!L || !R) return null;
  const vs = [...new Set((L + R).match(new RegExp(`[${M_VAR}]`, 'g')) || [])]; if (vs.length !== 1) return null;
  const v = vs[0]; const fl = mLinParse(L, v); const fr = mLinParse(R, v); if (!fl || !fr) return null;
  return { v, op: src[k], f: (x) => fl(x) - fr(x) };
}
function mCheckIneq(it) { // أسئلة «أي القيم تحقق / لا تحقق المتباينة»: تُحسب كل قيمة بالتعويض ويجب أن يكون الجواب الصحيح واحدًا فقط
  if (it.kind !== 'mcq' || it.og || it.g || it.gok) return;
  const q = mfix(it.q || ''); if (!/(القيم|القيمة|العدد|الأعداد)/.test(q) || !/(تحقق|يحقق|حلًّا|حلا|تنتمي|تحققها)/.test(q)) return;
  if (/log|ln|لو_|sin|cos|tan|sec|csc|cot|\^|√|\|/.test(q)) return; // متباينات غير خطية تُفحص في مواضع أخرى (مثل mCheckLogIneq)
  const neg = /(لا\s*(تحقق|يحقق|تُحقق|تنتمي)|ليس(ت)?\s*حل)/.test(q);
  const iq = [it.q, ...(it.ex || [])].map(mParseIneq).find(Boolean); if (!iq) return;
  const vals = it.options.map((o) => { const t = mfix(o).replace(new RegExp(`^${iq.v}\\s*=`), ''); const f = mLinParse(t, iq.v); const n = f ? f(0) : NaN; return n; });
  if (!vals.every(Number.isFinite)) return;
  const sat = (x) => { const d = iq.f(x); return iq.op === '>' ? d > 1e-9 : iq.op === '<' ? d < -1e-9 : iq.op === '≥' ? d > -1e-9 : d < 1e-9; };
  const hits = vals.map((x, j) => ((neg ? !sat(x) : sat(x)) ? j : -1)).filter((j) => j >= 0);
  if (hits.length === 1) { it.ans = hits[0]; it.gok = true; it.warn = false; it.why = ''; } else { it.warn = true; it.why = hits.length ? 'أكثر من خيار يحقق صيغة السؤال' : 'لا يوجد خيار يحقق صيغة السؤال'; it.nocorrect = true; }
}
function mCheckLogIneq(it) { // متباينة لوغاريتمية «أي القيم لا تحقق / تحقق log_b(…) > k»: كل خيار يُحسب بالتعويض (مع شرط أن يكون ما داخل اللوغاريتم موجباً) ويجب أن يوافق خيار واحد فقط
  if (it.kind !== 'mcq' || it.og || it.g || it.gok) return;
  const q = mfix(it.q || ''); if (!/(القيم|القيمة|العدد|الأعداد)/.test(q) || !/(تحقق|يحقق|حلًّا|حلا|تنتمي)/.test(q)) return;
  const m = q.match(/(?:log|لو)_?\{?([٠-٩]+(?:٫[٠-٩]+)?)\}?\s*\(([^()]+)\)\s*([<>≤≥])\s*(-?[٠-٩]+(?:٫[٠-٩]+)?)/); if (!m) return;
  const num = (t) => parseFloat(String(t).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace('٫', '.'));
  const base = num(m[1]); const k = num(m[4]); const op = m[3]; if (!(base > 0) || base === 1 || !Number.isFinite(k)) return;
  const v = (m[2].match(new RegExp(`[${M_VAR}]`)) || [])[0]; if (!v) return; const f = mLinParse(m[2], v); if (!f) return;
  const neg = /(لا\s*(تحقق|يحقق|تُحقق|تنتمي)|ليس(ت)?\s*حل)/.test(q);
  const vals = it.options.map((o) => { const t = mfix(o).replace(new RegExp(`^${v}\\s*=`), ''); const g = mLinParse(t, v); return g ? g(0) : NaN; });
  if (!vals.every(Number.isFinite)) return;
  const sat = (x) => { const a = f(x); if (!(a > 1e-12)) return false; const L = Math.log(a) / Math.log(base); return op === '>' ? L > k + 1e-9 : op === '<' ? L < k - 1e-9 : op === '≥' ? L > k - 1e-9 : L < k + 1e-9; };
  const hits = vals.map((x, j) => ((neg ? !sat(x) : sat(x)) ? j : -1)).filter((j) => j >= 0);
  if (hits.length === 1) { it.ans = hits[0]; it.gok = true; it.warn = false; it.why = ''; } else { it.warn = true; it.why = hits.length ? 'أكثر من خيار يحقق صيغة السؤال' : 'لا يوجد خيار يحقق صيغة السؤال'; it.nocorrect = true; }
}
function mCheckLogEq(it) { // معادلة لوغاريتمية «log_b(…) ± log_b(…) = k»: كل خيار يُعوَّض ويُشترط أن يطابق خيار واحد فقط (وإلا يُعلَّم السؤال)
  if (it.kind !== 'mcq' || it.og || it.g || it.gok) return;
  const q = mfix(it.q || ''); if (!/(قيمة|قيم|حل|تحقق)/.test(q)) return;
  const m = q.match(/((?:[+−-]?\s*log_?\{?[٠-٩]+\}?\s*(?:\([^()]+\)|[٠-٩]+(?:٫[٠-٩]+)?|[س-ي])\s*)+)=\s*(-?[٠-٩]+(?:٫[٠-٩]+)?)/); if (!m) return;
  const num = (t) => parseFloat(String(t).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace('٫', '.'));
  const terms = [...m[1].matchAll(/([+−-]?)\s*log_?\{?([٠-٩]+)\}?\s*(?:\(([^()]+)\)|([٠-٩]+(?:٫[٠-٩]+)?|[س-ي]))/g)].map((t) => ({ sg: t[1] === '' || t[1] === '+' ? 1 : -1, b: num(t[2]), e: t[3] || t[4] }));
  if (!terms.length || terms.some((t) => !(t.b > 0) || t.b === 1)) return;
  const v = ((terms.map((t) => t.e).join('').match(new RegExp(`[${M_VAR}]`)) || [])[0]); if (!v) return;
  const fs = terms.map((t) => mLinParse(t.e, v)); if (fs.some((f) => !f)) return;
  const k = num(m[2]);
  const vals = it.options.map((o) => { const g = mLinParse(mfix(o).replace(new RegExp(`^${v}\\s*=`), ''), v); return g ? g(0) : NaN; });
  if (!vals.every(Number.isFinite)) return;
  const lhs = (x) => { let a = 0; for (let i = 0; i < terms.length; i++) { const arg = fs[i](x); if (!(arg > 1e-12)) return NaN; a += terms[i].sg * Math.log(arg) / Math.log(terms[i].b); } return a; };
  const hits = vals.map((x, j) => (Math.abs(lhs(x) - k) < 1e-6 ? j : -1)).filter((j) => j >= 0);
  if (hits.length === 1) { it.ans = hits[0]; it.gok = true; it.warn = false; it.why = ''; } else { it.warn = true; it.why = hits.length ? 'أكثر من خيار يحقق المعادلة اللوغاريتمية' : 'لا يوجد خيار يحقق المعادلة اللوغاريتمية'; it.nocorrect = true; }
}
function mCheckTrigDouble(it) { // cos θ = v ثم cos(2θ): 2v² − 1 يجب أن يكون بين الخيارات
  if (it.kind !== 'mcq' || it.og || it.g) return;
  const q = mfix(it.q || ''); const m = q.match(/(?:cos|جتا)\s*θ\s*=\s*(-?[٠-٩]+(?:٫[٠-٩]+)?(?:\s*\/\s*[٠-٩]+)?|\\frac\{(-?[٠-٩]+)\}\{([٠-٩]+)\})/); if (!m || !/(?:cos|جتا)\s*\(?\s*٢\s*θ/.test(q)) return;
  const num = (t) => parseFloat(String(t).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace('٫', '.'));
  const v = m[2] ? num(m[2]) / num(m[3]) : /\//.test(m[1]) ? num(m[1].split('/')[0]) / num(m[1].split('/')[1]) : num(m[1]); if (!Number.isFinite(v) || Math.abs(v) > 1) return;
  const want = 2 * v * v - 1;
  const val = (o) => { const s0 = mfix(o).replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/, '$1/$2').replace(/[−–]/g, '-').replace(/\s/g, ''); const p = s0.split('/'); const a = num(p[0]); return p.length === 2 ? a / num(p[1]) : a; };
  const vals = it.options.map(val); if (!vals.every(Number.isFinite)) return;
  const hits = vals.map((x, j) => (Math.abs(x - want) < 1e-6 ? j : -1)).filter((j) => j >= 0);
  if (hits.length === 1) { it.ans = hits[0]; it.gok = true; it.warn = false; it.why = ''; } else { it.warn = true; it.nocorrect = true; it.why = hits.length ? 'أكثر من خيار يساوي cos 2θ' : 'لا يوجد خيار يساوي cos 2θ = ' + (+want.toFixed(4)); }
}
function mCheckTrigStmt(it) { // عبارات تقارن قيماً مثلثية بالدرجات (sin 30° و cos 60°): تُحسب كل عبارة ويجب أن تصح واحدة فقط (أو تخطئ واحدة فقط في «لا»)
  if (it.kind !== 'mcq' || it.og || it.g) return;
  const q = mfix(it.q || ''); const N = (t) => parseFloat(String(t).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace('٫', '.'));
  const TR = /(sin|cos|tan|جا|جتا|ظا)\s*\(?\s*(?:([٠-٩]+(?:٫[٠-٩]+)?)\s*°|\\frac\{([٠-٩]*)π\}\{([٠-٩]+)\}|([٠-٩]*)π(?:\s*\/\s*([٠-٩]+))?)\s*\)?/g;
  const ev = (f, d, k1, k2, k3, k4) => { const r = d ? (N(d) * Math.PI) / 180 : k2 ? ((k1 ? N(k1) : 1) * Math.PI) / N(k2) : (k3 ? N(k3) : 1) * Math.PI / (k4 ? N(k4) : 1); const k = { sin: 'sin', جا: 'sin', cos: 'cos', جتا: 'cos', tan: 'tan', ظا: 'tan' }[f]; return Math[k](r); };
  const terms = (s) => [...s.matchAll(TR)].map((m) => ev(m[1], m[2], m[3], m[4], m[5], m[6]));
  const qt = terms(q); if (qt.length !== 2 || !/(العلاقة|قيمتي|قيمة|تقارن)/.test(q)) return;
  const eq = (a, b) => Math.abs(a - b) < 1e-9; const num = (t) => { const s = mfix(t).replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/, '$1/$2').replace(/[−–]/g, '-').replace(/\s/g, ''); const p = s.split('/'); const a = N(p[0]); return p.length === 2 ? a / N(p[1]) : a; };
  const tv = it.options.map((o0) => {
    const o = mfix(o0); const ts = terms(o);
    const rel = o.match(/(تساوي|يساوي|أكبر من|أصغر من|أقل من)/);
    if (ts.length === 2 && rel) return rel[1] === 'تساوي' || rel[1] === 'يساوي' ? eq(ts[0], ts[1]) : rel[1] === 'أكبر من' ? ts[0] > ts[1] + 1e-9 : ts[0] < ts[1] - 1e-9;
    const op = o.match(/(مجموعهما|حاصل جمعهما|حاصل ضربهما|ضربهما|الفرق بينهما)[^٠-٩\-−]*(?:يساوي|=)\s*(-?[−]?[٠-٩٫]+(?:\s*\/\s*[٠-٩]+)?|\\frac\{[^{}]*\}\{[^{}]*\})/);
    if (op) { const v = num(op[2]); const w = /جمع|مجموع/.test(op[1]) ? qt[0] + qt[1] : /ضرب/.test(op[1]) ? qt[0] * qt[1] : Math.abs(qt[0] - qt[1]); return Number.isFinite(v) ? eq(v, w) : null; }
    if (/(غير موجودة|غير معرفة)/.test(o)) return false;
    return null;
  });
  if (tv.some((x) => x === null)) return;
  const neg = /(لا\s+(?:تصف|تمثل|تعبر)|ليس|غير صحيح|خاطئة)/.test(q); const hits = tv.map((x, j) => (x !== neg ? j : -1)).filter((j) => j >= 0);
  if (hits.length === 1) { it.ans = hits[0]; it.gok = true; it.warn = false; it.why = ''; } else { it.warn = true; it.nocorrect = true; it.why = hits.length ? 'أكثر من خيار صحيح في المقارنة المثلثية (' + hits.length + ')' : 'لا يوجد خيار صحيح في المقارنة المثلثية'; }
}
function mCompute(it) {
  mCheckAlg(it);
  mCheckTrigStmt(it);
  mCheckTrigDouble(it);
  mCheckIneq(it);
  mCheckLogIneq(it);
  mCheckLogEq(it);
  mCheckSys(it);
  if (it.nocorrect) return;
  if (it.gok || !['mcq', 'essay'].includes(it.kind) || it.og || it.g) return;
  if (!/المعادلة|تجعل|حل /.test(it.q || '')) return;
  const sol = [...(it.ex || []), it.q].map(mSolveLin).find(Boolean); if (!sol) return;
  if (it.kind === 'mcq') {
    const hits = it.options.map((o, j) => (Math.abs(mNumOf(o, sol.v) - sol.x) < 1e-6 ? j : -1)).filter((j) => j >= 0);
    if (hits.length === 1) { it.ans = hits[0]; it.gok = true; it.warn = false; it.why = ''; } else if (!hits.length && it.options.every((o) => Number.isFinite(mNumOf(o, sol.v)))) { it.warn = true; it.why = 'لا يوجد خيار يساوي حل المعادلة'; it.nocorrect = true; }
    return;
  }
  const a = mNumOf(it.answer, sol.v);
  if (Number.isFinite(a)) { if (Math.abs(a - sol.x) < 1e-6) { it.gok = true; it.warn = false; it.why = ''; } else { it.warn = true; it.why = 'الناتج لا يطابق حل المعادلة'; it.nocorrect = true; } }
}
// هدف بديل من الدرس نفسه وبالمستوى نفسه (أو من درس آخر في الفصل) لفقرة تعثّر توليدها
function mAltObj(it, p) {
  const s = MATH_SPECS[mspecKey(p)]; const c = s && s.chapters.find((x) => x.n === it.ch); if (!c) return it;
  const key = { 'م': 'k', 'ت': 'a', 'س': 'r' }[it.lv]; const pool = [];
  c.lessons.forEach((L, li) => (L[key] || []).forEach((o) => { if (o !== it.obj) pool.push({ li, o }); }));
  const pk = shuffle(pool.filter((x) => x.li === it.li))[0] || shuffle(pool)[0]; if (!pk) return it;
  const L = c.lessons[pk.li] || {}; return { ...it, li: pk.li, lesson: L.name || it.lesson, page: L.p || 0, ref: L.nt || '', obj: pk.o };
}
async function mathReview(list, p) {
  list.forEach(mCompute);
  const ask = async (idx) => {
    if (!idx.length) return [];
    const parts = []; for (let i = 0; i < idx.length; i += 12) parts.push(idx.slice(i, i + 12));
    // الدفعات تُراجَع معاً (لا واحدة بعد الأخرى): النتيجة نفسها بوقت أقل
    const rs = await Promise.all(parts.map(async (part) => {
      const out = [];
      try {
        const r = await mathCall('math_review', part.map((k) => mspecOut(list[k])), { review: part.map((k) => mReviewLine(list[k])), grade: (mspecOf(p) || {}).grade }, p);
        part.forEach((k, j) => { const v = (r.items || [])[j] || { ok: true }; if (list[k].kind === 'mcq' && typeof v.n === 'number' && v.n !== 1) { v.ok = false; v.why = v.why || ('عدد الخيارات الصحيحة = ' + v.n); v.fix = ''; } out.push({ k, v }); });
      } catch { part.forEach((k) => out.push({ k, v: { ok: true, skip: true } })); }
      return out;
    }));
    return rs.flat();
  };
  const fixWith = (it, fix) => {
    if (!fix) return false;
    // لا يقلب المراجع الإجابة: موافقته تُبقي الفقرة، ومخالفته تعيد كتابتها
    if (it.kind === 'mcq') return it.og ? MLET.indexOf(fix.replace(/[)\s]/g, '')) === it.ans : mSame(it.options[it.ans], fix);
    if (it.kind === 'tf' && /^(true|false|صح|خطأ)$/i.test(fix)) return /true|صح/i.test(fix) === it.ans;
    if (it.kind === 'fill') return mSame(it.answer, fix);
    return false;
  };
  // المراجِع الثاني، ثم حَكَم ثالث مستقل لكل فقرة يرفضها: تُقبل الفقرة إن وافقها الحَكَم (اثنان من ثلاثة)،
  // وإن رفضاها معاً تُعاد كتابتها
  const verdict = async (idx) => {
    const bad = []; idx = idx.filter((k) => !list[k].gok || list[k].nocorrect);
    idx.filter((k) => list[k].nocorrect).forEach((k) => bad.push({ k, why: list[k].why }));
    const r1 = (await ask(idx.filter((k) => !list[k].gok && !list[k].nocorrect))).filter(({ v }) => !v.ok && !v.skip);
    if (!r1.length) return bad;
    const r2 = new Map((await ask(r1.map(({ k }) => k))).map(({ k, v }) => [k, v]));
    r1.forEach(({ k, v }) => {
      const w = r2.get(k) || { ok: true }; if (w.ok || w.skip) return;
      const f1 = mfix(v.fix); const f2 = mfix(w.fix); const f = f1 && f2 ? (mSame(f1, f2) ? f1 : '') : f1 || f2;
      if (fixWith(list[k], f)) return;
      bad.push({ k, why: mfix(w.why || v.why) });
    });
    return bad;
  };
  let bad = await verdict(list.map((_, i) => i));
  const t0 = Date.now();
  for (let round = 0; round < 4 && bad.length && Date.now() - t0 < 60000; round++) { // يُعاد ما رُفض فوراً، ومن الجولة الثانية بهدف بديل من الدرس نفسه
    const base = bad.map(({ k, why }) => ({ ...(round >= 1 ? mAltObj(list[k], p) : list[k]), angle: why ? (list[k].kind === 'tf' && list[k].want === 'false' ? TF_FALSE : '') + 'تنبيه: النسخة السابقة رُفضت لأن ' + why + ' — أصلح ذلك (حلول وأعداد صحيحة ومنطقية، وخيار صحيح واحد فقط)' : (list[k].angle || '') }));
    try {
      const r = await mathCall('math', base.map(mspecOut), { avoid: [...bad.map(({ k }) => mText(list[k].q || list[k].s || list[k].a)), ...list.filter((x) => x.kind === 'match').map((x) => mText(x.a + ' ← ' + x.b))] }, p);
      const keep = [];
      bad.forEach(({ k }, j) => {
        const old = base[j]; const it = mNorm((r.items || [])[j], { ...old, warn: false, gok: false, nocorrect: false });
        if (it.warn) { keep.push(bad[j]); return; }
        list[k] = { ...it, ci: old.ci, li: old.li, page: old.page }; mCompute(list[k]);
      });
      bad = [...keep, ...(await verdict(bad.filter((b) => !keep.includes(b)).map(({ k }) => k)))];
    } catch { break; }
  }
  bad.forEach(({ k, why }) => { list[k].warn = true; list[k].why = 'راجِع هذه الفقرة: ' + (why || 'لم تجتز المراجعة'); });
  list.forEach((x) => { delete x.nocorrect; });
  return list;
}
async function mathRun(ex, bp, avoid, onProg) {
  const p = ex.meta; const st = { mcq: '', mt: '', tf: '', essay: '', review: '' }; onProg && onProg(st);
  ['mcq', 'tf', 'essay'].forEach((k) => divAssign(bp[k] || [], 'math', p));
  { const tfs = bp.tf || []; if (tfAssign(tfs, p)) tfs.forEach(() => {}); else { const w = shuffle(tfs.map((_, i) => (i % 2 === 0 ? 'true' : 'false'))); tfs.forEach((x, i) => { if (!x.want) x.want = w[i]; }); } } // نصف العبارات صحيح ونصفها خاطئ بالضبط (تحدده الأداة لا النموذج)
  const av = (k) => ({ avoid: [...((avoid && avoid[k]) || []), ...mRecent(p)].slice(0, 90) });
  const gen = async (kind, specs) => {
    const out = []; const chunks = []; for (let i = 0; i < specs.length; i += 10) chunks.push(specs.slice(i, i + 10));
    const rs = await Promise.all(chunks.map(async (c) => { for (let a = 0; a < 2; a++) { try { return await mathCall('math', c.map(mspecOut), av(kind), p); } catch (e) { if (a) throw e; } } }));
    rs.forEach((r, ci) => chunks[ci].forEach((s, j) => out.push(mNorm((r.items || [])[j], s))));
    // فقرات ناقصة (بلا إجابة أو بلا رسم…) تُعاد فوراً بطلب جديد، حتى مرتين
    for (let round = 0; round < 2; round++) {
      const miss = out.map((it, i) => (it.warn && it.kind !== 'calc' ? i : -1)).filter((i) => i >= 0);
      if (!miss.length) break;
      try {
        const r = await mathCall('math', miss.map((i) => mspecOut(specs[i].kind === 'tf' && specs[i].want === 'false' ? { ...specs[i], angle: TF_FALSE } : specs[i])), av(kind), p);
        miss.forEach((i, j) => { const it = mNorm((r.items || [])[j], specs[i]); if (!it.warn) out[i] = it; });
      } catch { break; }
    }
    return out;
  };
  const errors = [];
  await Promise.all(['mcq', 'tf', 'essay', ...((bp.mt || []).length ? ['mt'] : [])].map(async (k) => {
    try {
      if (k === 'essay' && isPrimP(p)) { // «أكمل» والمسألة اللفظية بالذكاء الاصطناعي، والجمع والطرح الرأسي تولّده الأداة
        const ai = bp.essay.filter((x) => x.kind !== 'calc'); const got = ai.length ? await gen(k, ai) : [];
        ex[k] = primFillCalc(bp.essay.map((x) => (x.kind === 'calc' ? { ...x } : got.shift())), p);
      } else if (k === 'essay' && bp.essay.some((x) => x.gf)) { // «أكمل مع رسم»: تولّدها الأداة بإجاباتها، والبقية بالذكاء الاصطناعي
        const ai = bp.essay.filter((x) => !x.gf); const got = ai.length ? await gen(k, ai) : [];
        ex[k] = [...gfPlan(bp.essay), ...got];
      } else ex[k] = await gen(k, bp[k]);
      st[k] = 'ok';
    } catch (e) { st[k] = 'err'; errors.push(e.message); ex[k] = []; }
    onProg && onProg(st);
    // المراجعة تبدأ لكل قسم فور اكتمال توليده (دون انتظار بقية الأقسام)
    if (ex[k].length) { st.review = 'rev'; onProg && onProg(st); const ix = ex[k].map((x, i) => (x.kind !== 'gfill' ? i : -1)).filter((i) => i >= 0); const L = ix.map((i) => ex[k][i]); try { await mathReview(L, p); } catch (e) { console.error(e); } ix.forEach((i, n) => { ex[k][i] = L[n]; }); } // ما أُعيدت كتابته يحلّ محل الأصل
  }));
  st.review = 'rev'; onProg && onProg(st);
  const all = [...ex.mcq, ...ex.tf, ...ex.essay, ...(ex.mt || [])];
  if (all.length) {
    ex.mcq = all.filter((x) => x.kind === 'mcq'); ex.tf = all.filter((x) => x.kind === 'tf'); ex.mt = all.filter((x) => x.kind === 'match'); ex.essay = all.filter((x) => x.kind !== 'mcq' && x.kind !== 'tf' && x.kind !== 'match');
  }
  ex.mperm = null; mMatchPerm(ex);
  mBalance(ex.mcq);
  st.review = 'ok'; onProg && onProg(st);
  return errors;
}
function mathSub(p, chs) { const s = mspecOf(p); return `رياضيات · ${s ? s.grade : ''} · الفصل ${p.term === '2' ? 'الثاني' : 'الأول'} · ${ARD(chs.length)} فصول (${chs.map((c) => ARD(c.n)).join('، ')})`; }
async function mathGenerate() {
  const p = prefs(); const chs = selectedChapters();
  if (!mspecOf(p)) { toast('لا يتوفر جدول مواصفات لهذا الصف والفصل'); return; }
  if (!chs.length) { toast('اختر فصلاً واحداً على الأقل'); return; }
  if (!mcOk(p)) { toast('مجموع الدرجات ' + ARD(mcSum()) + ' وليس ' + ARD(MC_TOT[mcKey(p)]) + ': عدّل أعداد الفقرات أولاً.', 5000); return; }
  savePrefs();
  await divLoad('m:' + mspecKey(p), ((lsGet(MHIST_KEY) || {})[mspecKey(p)] || []));
  const bp = mathBlueprint(chs, p);
  const ex = { v: 1, subj: 'math', meta: { ...p, tmpl: 'math', chs: chs.map((c) => c.n), form: 'A' }, mcq: [], tf: [], essay: [], mt: [], bp };
  $('genBtn').disabled = true;
  const letters = p.forms && p.forms.length ? p.forms : ['A'];
  GV.letters = letters; gvOpen(letters.length > 1 ? letters.map((l) => FORM_LABEL[l]) : [null], mathSub(p, chs), mSecsOf(p));
  await mathRun(ex, bp, null, (st) => gvProg(0, st));
  FORMS = [ex]; CUR = 0; EXAM = ex;
  saveDraft(); renderEditor(); formsUI(); showStep(2);
  for (let i = 1; i < letters.length; i++) await mathGenerateForm(letters[i], true, i);
  FORMS.forEach(mHistPush);
  $('genBtn').disabled = false;
  gvFinish();
}
async function mathGenerateForm(letter, auto, gi = 0) {
  if (isArF(FORMS[0])) return arGenerateForm(letter, auto, gi);
  if (isScF(FORMS[0])) return scGenerateForm(letter, auto, gi);
  const A = FORMS.find((f) => fLetter(f) === 'A') || FORMS[0]; if (!A) return;
  const cur = FORMS.find((f) => fLetter(f) === letter);
  if (!auto && cur && !confirm(`سيُستبدل «${FORM_LABEL[letter]}» الحالي بأسئلة جديدة. متابعة؟`)) return;
  const others = FORMS.filter((f) => fLetter(f) !== letter);
  const p = { ...A.meta, form: letter }; const s = MATH_SPECS[mspecKey(p)];
  await divLoad('m:' + mspecKey(p));
  const chs = s.chapters.filter((c) => p.chs.includes(c.n));
  const bp = mathBlueprint(chs, p);
  const avoid = { mcq: others.flatMap((F) => F.mcq.map((x) => mText(x.q))), tf: others.flatMap((F) => F.tf.map((x) => mText(x.s))), essay: others.flatMap((F) => F.essay.map((x) => mText((x.q || '') + ' ' + (x.ex || []).join(' ')))), mt: others.flatMap((F) => (F.mt || []).map((x) => mText(x.a + ' ← ' + x.b))) };
  const ex = { v: 1, subj: 'math', meta: p, mcq: [], tf: [], essay: [], mt: [], bp };
  const btn = $('altBtn'); btn.disabled = true;
  if (!auto) { GV.letters = [letter]; gvOpen([FORM_LABEL[letter]], mathSub(p, chs), mSecsOf(p)); }
  await mathRun(ex, bp, avoid, (st) => gvProg(auto ? gi : 0, st));
  btn.disabled = false;
  FORMS = [...others, ex]; sortForms();
  setForm(auto ? 0 : FORMS.indexOf(ex));
  if (!auto) { mHistPush(ex); gvFinish(); }
}
const mathGenerateAlt = (auto) => mathGenerateForm('B', auto, 1);
// تنويع: فقرات آخر الاختبارات لنفس الصف والفصل لا تتكرر
const MHIST_KEY = 'enjaz_math_hist_v1';
function mHistPush(f) {
  if (isArF(f) || isScF(f)) return;
  if (!isMathF(f)) return; divRecord([...f.mcq, ...f.tf, ...f.essay], (x) => mText(x.q || x.s || x.a)); const k = mspecKey(f.meta); const h = lsGet(MHIST_KEY) || {};
  h[k] = [...f.mcq.map((x) => mText(x.q)), ...f.tf.map((x) => mText(x.s)), ...f.essay.map((x) => mText(x.q))].concat(h[k] || []).slice(0, 60);
  lsSet(MHIST_KEY, h);
}
const mRecent = (p) => divStems(60);
async function mathRegen(section, idx) {
  if (isArF(EXAM)) return arRegen(section, idx);
  if (isScF(EXAM)) return scRegen(section, idx);
  const p = EXAM.meta; const host = idx != null ? document.querySelector(`.it[data-sec="${section}"][data-i="${idx}"]`) : $('sec-' + section);
  rgBusy(host);
  try {
    const list = EXAM[section]; let ids = idx != null ? [idx] : list.map((_, i) => i);
    if (section === 'essay' && isPrimP(p)) { // الجمع والطرح الرأسي: أعداد جديدة من الأداة
      const used = new Set(list.filter((x, i) => x.kind === 'calc' && !ids.includes(i)).map((x) => x.a + x.op + x.b));
      ids.filter((i) => list[i].kind === 'calc').forEach((i) => { list[i] = primCalc(list[i], p, used); });
      ids = ids.filter((i) => list[i].kind !== 'calc'); if (!ids.length) { saveDraft(); renderEditor(); return; }
    }
    if (section === 'essay') { // «أكمل مع رسم»: رسم جديد من الأداة
      const used = list.filter((x, i) => x.kind === 'gfill' && !ids.includes(i)).map((x) => x.gk);
      ids.filter((i) => list[i].kind === 'gfill').forEach((i) => { list[i] = gfItem(list[i], [...used, list[i].gk]); used.push(list[i].gk); });
      ids = ids.filter((i) => list[i].kind !== 'gfill'); if (!ids.length) { saveDraft(); renderEditor(); return; }
    }
    divAssign(ids.map((i) => list[i]), 'math', p, true);
    const specs = ids.map((i) => mspecOut(list[i]));
    const r = await mathCall('math', specs, { avoid: [...ids.map((i) => mText(list[i].q || list[i].s || list[i].a)), ...(section === 'mt' ? list.filter((_, j) => !ids.includes(j)).map((x) => mText(x.a + ' ← ' + x.b)) : []), ...mRecent(p)] }, p);
    const fresh = ids.map((i, j) => ({ ...mNorm((r.items || [])[j], { ...list[i] }), ci: list[i].ci, li: list[i].li, page: list[i].page }));
    await mathReview(fresh, p);
    ids.forEach((i, j) => { list[i] = fresh[j]; });
    if (section === 'mcq' && idx == null) mBalance(list);
    if (section === 'mt' && idx == null) { EXAM.mperm = null; mMatchPerm(EXAM); }
    patApply(EXAM, true); saveDraft(); renderEditor();
  } catch (e) { toast(e.message); host?.classList.remove('busy'); }
}

function rgBusy(host) {
  if (host) host.classList.add('busy');
  if (document.getElementById('rgTop')) return;
  const d = document.createElement('div'); d.id = 'rgTop'; d.innerHTML = 'جارٍ تغيير السؤال… قد يستغرق بضع ثوانٍ<i></i>'; document.body.appendChild(d);
  const t = setInterval(() => { if (!document.querySelector('.busy')) { clearInterval(t); d.remove(); } }, 300);
}

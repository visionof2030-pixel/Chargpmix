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
function mEqs2(text, V = 'سص') { // كل معادلة خطية (بمتغير س و/أو ص) في النص: [{ a, b, c }] بحيث أ س + ب ص = جـ
  const ok = new RegExp(`[0-9٠-٩٫.\\s+\\-−×÷()\\\\{}${V}]`); const src = mfix(text); const out = [];
  for (let k = 0; k < src.length; k++) {
    if (src[k] !== '=') continue;
    let a = k; while (a > 0 && ok.test(src[a - 1])) a--; let b = k + 1; while (b < src.length && ok.test(src[b])) b++;
    const AL = /[ء-يA-Za-z]/; while (a < k && V.includes(src[a]) && AL.test(src[a - 1] || '')) a++; while (b > k + 1 && V.includes(src[b - 1]) && AL.test(src[b] || '')) b--;
    const L = src.slice(a, k).trim(); const R = src.slice(k + 1, b).trim(); if (!L || !R) continue;
    const fl = mLinParseV(L, V); const fr = mLinParseV(R, V); if (!fl || !fr) continue;
    const f = (x, y) => { const e = { [V[0]]: x, [V[1]]: y }; return fl(e) - fr(e); }; const f0 = f(0, 0); const A = f(1, 0) - f0; const B = f(0, 1) - f0;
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
  const sysT = (it.sys || []).join(' ، '); const LT = [...new Set((mfix(sysT).match(/(?<![ء-يA-Za-z\\])[ء-يa-z](?![ء-يA-Za-z])/g) || []))]; // رموز النظام أيًّا كانت: ك ، د · ق ، ل · x ، y
  const V = LT.length === 2 ? LT.join('') : /(?<![A-Za-z])[xy](?![A-Za-z])/.test(mfix(all)) ? 'xy' : 'سص'; const sys2 = mEqs2(sysT, V);
  const eqsAll = (LT.length === 2 && sys2.length === 2 ? sys2 : mEqs2([all, sysT].join(' ، '), V)).filter((e) => Math.abs(e.a) > 1e-12 && Math.abs(e.b) > 1e-12);
  const eqs = []; const seen = new Set(); eqsAll.forEach((e) => { const kk = mCanonEq(e); if (!seen.has(kk)) { seen.add(kk); eqs.push(e); } });
  if (eqs.length < 2 && !sys2.length) { // معادلتان بالكلام: «٥ أقلام و٣ دفاتر بمبلغ ٥٩ … ٣ أقلام و٤ دفاتر بمبلغ ٧٤»
    const W = [...q.matchAll(/([٠-٩]+)\s+([ء-ي\u064B-\u0652]+)\s+و\s*([٠-٩]+)\s+([ء-ي\u064B-\u0652]+)\s+ب(?:مبلغ|سعر|ثمن|قيمة|تكلفة)\s+(?:إجمالي\s+)?([٠-٩]+(?:٫[٠-٩]+)?)/g)].map((m) => ({ a: gNums(m[1])[0], b: gNums(m[3])[0], c: gNums(m[5])[0], n: [m[2], m[4]].map((x) => mfix(x).replace(/[\u064B-\u0652]/g, '').slice(0, 2)) }));
    if (W.length === 2 && W[0].n.join() === W[1].n.join()) { eqs.length = 0; eqs.push(...W); }
  }
  if (eqs.length === 2) {
    const sol = mSolve2(eqs[0], eqs[1]);
    const money = /(ريال|سعر|ثمن|تذكر|اشترى|اشترت|اشتر|تكلفة|ربح|كيلو|عدد|دفع)/.test(q + ' ' + (it.ex || []).join(' '));
    const half = (z) => Number.isFinite(z) && Math.abs(z * 2 - Math.round(z * 2)) < 1e-9;
    if (sol && money && !(half(sol.x) && half(sol.y) && sol.x > 0 && sol.y > 0)) { it.warn = true; it.why = 'حل النظام ليس أعدادًا منطقية للسياق (' + (+sol.x.toFixed(2)) + ' ، ' + (+sol.y.toFixed(2)) + ')'; it.nocorrect = true; return; }
    const pairOf = (o) => { const by = V.split('').map((c) => (mfix(o).match(new RegExp(`(?<![ء-يA-Za-z])${c}\\s*=\\s*(-?[٠-٩٫]+)`)) || [])[1]); return by.every(Boolean) ? by.map((t) => gNums(t)[0]) : gNums(o); }; // «ك = ٣ ، د = ٥» بأي ترتيب كُتبت
    const ask = q.split(/[.،]\s/).filter(Boolean).pop() || q;
    if (sol && it.kind === 'mcq' && (it.sys || []).length === 2 && !/(مجموع|الفرق|معًا|معا|إجمالي|النظام الذي|أي نظام|أي معادلة|يمثل|تمثل|يعبر|تعبر|طريقة|الخطوة)/.test(ask)) { // مسألة لفظية: يجب أن يطابق الحل أحد الخيارات (زوجًا أو قيمة)
      const vals = it.options.map(pairOf);
      const anyHit = vals.some((nn) => nn.length === 2 ? Math.abs(nn[0] - sol.x) < 1e-6 && Math.abs(nn[1] - sol.y) < 1e-6 : nn.length === 1 && (Math.abs(nn[0] - sol.x) < 1e-6 || Math.abs(nn[0] - sol.y) < 1e-6));
      if (vals.every((nn) => nn.length >= 1 && nn.length <= 2) && !anyHit && !/(خطأ|الخطوة|أي العبارات)/.test(q)) { it.warn = true; it.why = 'لا خيار يطابق حل النظام (' + (+sol.x.toFixed(2)) + ' ، ' + (+sol.y.toFixed(2)) + ')'; it.nocorrect = true; return; }
    }
    // ٢) خيارات أزواج مرتبة: خيار واحد فقط يطابق الحل
    if (sol && it.kind === 'mcq' && /(حل|الزوج|يحقق|تحقق)/.test(q)) {
      const prs = it.options.map((o) => { const n = pairOf(o); return n.length === 2 ? n : null; });
      if (prs.every(Boolean)) {
        const neg = /(لا\s*(يحقق|تحقق|يمثل|تمثل|يعد|تعد|يكون|تكون|يصلح|تصلح)|ليس(ت)?\s*حل|غير\s*حل)/.test(q);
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
// ===== متباينات القيمة المطلقة والمركبة، وخيارات بصورة متباينات: كل خيار يُجرَّب بالحساب =====
function mAbsFn(src, v) { // عبارة خطية قد تحوي |…| ← دالة، أو null
  const parts = String(src).split('|'); if (parts.length % 2 === 0) return null;
  const fs = parts.map((t, i) => (i % 2 ? mLinParse(t, v) : null)); if (fs.some((f, i) => i % 2 && !f)) return null;
  const all = (x) => { let bad = false; const t = parts.map((c, i) => { if (!(i % 2)) return c; const y = Math.abs(fs[i](x)); if (!Number.isFinite(y)) bad = true; return `(${+y.toFixed(9)})`; }).join(''); if (bad) return NaN; const f = mLinParse(t, v); return f ? f(x) : NaN; };
  return Number.isFinite(all(1.5)) ? all : null;
}
function mRel(text) { // أول علاقة ترتيب (بسيطة أو مركبة) بمتغير واحد: { v, ops, test(x) } أو null
  const src = mfix(text); const ok = /[0-9٠-٩٫.\s+\-−×÷()\\{}|<>≤≥a-zء-ي]/; const k = src.search(/[<>≤≥]/); if (k < 0) return null; let a = k; let b = k + 1;
  while (a > 0 && ok.test(src[a - 1])) a--; while (b < src.length && ok.test(src[b])) b++;
  const w = src.slice(a, b).split(/\s+/); const isW = (t) => /[ء-ي]{2,}/.test(t.replace(/\\frac/g, '')); const at = w.findIndex((t) => /[<>≤≥]/.test(t)); let lo = at; let hi = at;
  while (lo > 0 && !isW(w[lo - 1])) lo--; while (hi < w.length - 1 && !isW(w[hi + 1])) hi++; const t = w.slice(lo, hi + 1).join(' ').replace(/^و(?=[-−٠-٩|])/, '').replace(/[.\s]+$/, '');
  const vs = [...new Set(t.replace(/\\frac/g, '').match(/[a-zء-ي]/g) || [])]; if (vs.length !== 1) return null; const v = vs[0];
  const ops = t.match(/[<>≤≥]/g); const fs = t.split(/[<>≤≥]/).map((x) => mAbsFn(x.trim(), v)); if (ops.length > 2 || fs.some((f) => !f)) return null;
  const cmp = (p, o, q) => (o === '<' ? p < q - 1e-9 : o === '>' ? p > q + 1e-9 : o === '≤' ? p <= q + 1e-9 : p >= q - 1e-9);
  return { v, ops: ops.length, abs: /\|/.test(t), test: (x) => ops.every((o, i) => cmp(fs[i](x), o, fs[i + 1](x))) };
}
// قيمة دالة أو تركيب دالتين معرَّفتين في نص السؤال: يُحسب الجواب ويُقارن بكل خيار
function mCheckFn(it) {
  if (it.kind !== 'mcq' || it.og || it.g || it.gok || it.nocorrect) return; const q = mfix(it.q || '').replace(/[◦○]/g, '∘'); if (/(لا\s*(يمثل|تمثل|يساوي|تساوي)|ليس|الخطأ|خطأ|الخطوة)/.test(q)) return;
  const D = {}; const re = /(?<![A-Za-z∘^)])([fgh])\s*\(\s*x\s*\)\s*=\s*([^،؛؟:=ء-ي]+?)(?=\s*(?:[،؛؟:.]|$|و(?=[\s])|(?:فما|فإن|فأوجد|حيث|علم|على|إذا|عند|هي|هو)))/g; let m;
  while ((m = re.exec(q))) { if (D[m[1]]) return; D[m[1]] = m[2].trim(); }
  if (!Object.keys(D).length) return;
  const at = (e, v) => (/[a-wyzA-Z]/.test(e.replace(/\\frac/g, '')) ? NaN : mEval(e.replace(/\\frac/g, '\u0001').replace(/x/g, () => `(${v < 0 ? '0-' + ARD(-v) : ARD(v)})`).replace(/\u0001/g, '\\frac')));
  const val = (nm, v) => { if (nm.length === 1) return D[nm] ? at(D[nm], v) : NaN; const [a, b] = nm.split('∘'); return D[a] && D[b] && Number.isFinite(v) ? at(D[a], at(D[b], v)) : NaN; };
  const NM = String.raw`(?:\(?\s*([fgh]\s*∘\s*[fgh])\s*\)?|(?<![A-Za-z∘])([fgh]))`; const N = String.raw`([-−]?[٠-٩]+(?:٫[٠-٩]+)?)`; const nm = (a) => (a[1] || a[2]).replace(/\s/g, ''); const ops = it.options.map((o) => gNums(o)); if (ops.some((o) => o.length !== 1)) return;
  let hits = null; const inv = q.match(new RegExp(NM + String.raw`\(\s*x\s*\)\s*=\s*` + N + String.raw`(?=\s*(?:[،؟.]|$|علم|حيث|إذا))`)); const dir = [...q.matchAll(new RegExp(NM + String.raw`\(\s*` + N + String.raw`\s*\)`, 'g'))];
  if (/قيم[ةه]?\s*x\s*(?:التي|حيث|إذا|عندما)/.test(q) && inv && !dir.length) { const t = gNums(inv[3])[0]; const vs = ops.map((o) => val(nm(inv), o[0])); if (vs.some((v) => !Number.isFinite(v))) return; hits = vs.map((v, j) => (Math.abs(v - t) < 1e-6 ? j : -1)); }
  else if (dir.length === 1 && /(ما|فما|أوجد|احسب|فإن)\s*(?:هي\s*)?(?:قيمة|ناتج)?\s*\(?\s*[fgh][^ء-ي]*(?:تساوي|يساوي|هي|هو)?\s*[؟:.]?\s*$/.test(q)) { const v = val(nm(dir[0]), gNums(dir[0][3])[0]); if (!Number.isFinite(v)) return; hits = ops.map((o, j) => (Math.abs(o[0] - v) < 1e-6 ? j : -1)); }
  if (!hits) return; hits = hits.filter((j) => j >= 0);
  if (hits.length === 1) { it.ans = hits[0]; maGood(it); } else maBad(it, hits.length ? 'أكثر من خيار صحيح' : 'لا خيار يطابق القيمة المحسوبة للدالة');
}
function mCheckRad(it) { // معادلة جذرية √(أ س + ب) = ج س + د: يُحسب حلها وحلها الدخيل ويُقارنان بالخيارات
  if (it.kind !== 'mcq' || it.og || it.g || it.gok || it.nocorrect) return; const q = mfix(it.q || ''); if (/(الخطوة|خطأ|الخطأ|لماذا|سبب|تفسير|يفسر|مجموع|عدد الحلول|عدد حلول)/.test(q)) return;
  const E = [...q.matchAll(/√\s*(?:\{([^{}]*)\}|\(([^()]*)\))\s*=\s*([-−+٠-٩٫xس\s]+)/g)]; if (E.length !== 1 || /√/.test(q.replace(E[0][0], ''))) return;
  if (/[+\-−×÷٠-٩xس)]\s*$/.test(q.slice(0, E[0].index)) || /^\s*[(\\√^/]/.test(q.slice(E[0].index + E[0][0].length))) return;
  const lin = (e) => { const t = String(e).replace(/\s/g, '').replace(/−/g, '-'); if (!t || !/^(?:[+-]?(?:[٠-٩]+(?:٫[٠-٩]+)?)?[xس]?(?=[+-]|$))+$/.test(t)) return null; let a = 0; let b = 0; for (const m of t.match(/[+-]?[^+-]+/g) || []) { const sg = m[0] === '-' ? -1 : 1; const u = m.replace(/^[+-]/, ''); const c = u.replace(/[xس]/, ''); const v = c ? gNums(c)[0] : 1; if (!Number.isFinite(v)) return null; if (/[xس]/.test(u)) a += sg * v; else b += sg * v; } return [a, b]; };
  const L = lin(E[0][1] ?? E[0][2]); const R = lin(E[0][3]); if (!L || !R || !L[0]) return;
  const [a, b] = L; const [c, d] = R; let rt; if (!c) rt = [(d * d - b) / a]; else { const B = 2 * c * d - a; const D = B * B - 4 * c * c * (d * d - b); rt = D < -1e-9 ? [] : [...new Set([1, -1].map((s) => (-B + s * Math.sqrt(Math.max(0, D))) / (2 * c * c)))]; }
  const ok = (x) => c * x + d >= -1e-9; const ex = /دخيل/.test(q); if (ex && /(حقيقي|الصحيح|ليس|غير)/.test(q)) return;
  if (!ex && !/(ما|فما|أوجد)\s*(?:هو\s*|هي\s*)?(?:حل|قيمة|مجموعة)|حل المعادلة\s*(?:هو|هي|يساوي)/.test(q)) return;
  const T = rt.filter((x) => ok(x) !== ex); const op = it.options.map((o) => (/(لا يوجد|ليس لها|لا حل|∅|Ø)/.test(mfix(o)) ? [] : gNums(o))); if (op.some((n, i) => !n.length && !/(لا يوجد|ليس لها|لا حل|∅|Ø)/.test(mfix(it.options[i])))) return;
  const hits = op.map((n, j) => (n.length === T.length && n.every((x) => T.some((y) => Math.abs(x - y) < 1e-6)) ? j : -1)).filter((j) => j >= 0);
  if (hits.length === 1) { it.ans = hits[0]; maGood(it); } else maBad(it, hits.length ? 'أكثر من خيار صحيح' : (ex ? 'لا خيار يطابق الحل الدخيل المحسوب' : 'لا خيار يطابق حل المعادلة الجذرية المحسوب'));
}
function mCheckPts(it) { // أي زوج مرتب / نقطة تحقق معادلة واحدة بمتغيرين: يُعوَّض كل خيار
  if (it.kind !== 'mcq' || it.og || it.g || it.gok || it.nocorrect) return; const q = mfix(it.q || ''); if (!/(زوج|الأزواج|نقطة|النقاط|النقطة)/.test(q) || !/(تحقق|يحقق|حل|يقع|تقع|يمر|تنتمي)/.test(q) || /(الخطوة|خطأ|ميل|يوازي|يعامد|النظام|نظام)/.test(q)) return;
  const V = /(?<![A-Za-z])[xy](?![A-Za-z])/.test(q) ? 'xy' : 'سص'; const m = new Map(mEqs2(it.q, V).map((e) => [mCanonEq(e), e])); if (m.size !== 1) return; const e = [...m.values()][0];
  const pr = it.options.map((o) => gNums(o)); if (pr.some((n) => n.length !== 2)) return; const neg = /(لا\s*(تحقق|يحقق|تقع|يقع|تنتمي|يمر)|ليس)/.test(q);
  const hits = pr.map((n, j) => ((Math.abs(e.a * n[0] + e.b * n[1] - e.c) < 1e-6) !== neg ? j : -1)).filter((j) => j >= 0);
  if (hits.length === 1) { it.ans = hits[0]; maGood(it); } else maBad(it, hits.length ? 'أكثر من زوج يحقق المعادلة (' + hits.length + ')' : 'لا زوج يحقق المعادلة');
}
function mCheckRel(it) {
  if (it.kind !== 'mcq' || it.og || it.g || it.gok || it.nocorrect) return; const q = mfix(it.q || '');
  if (/(الخطوة|خطأ|الخطأ|أكبر قيمة|أصغر قيمة|أكبر عدد|أصغر عدد|عدد الحلول|عدد القيم|أو |\^|√|log|sin|cos|tan)/.test(q)) return;
  const chunks = [it.q, ...(it.ex || [])].flatMap((t) => mfix(t || '').split(/[ء-ي]{2,}|[؟،]/)).filter((t) => /[<>≤≥]/.test(t)); const rels = chunks.map(mRel); if (!rels.length || rels.some((r) => !r || r.v !== rels[0].v)) return; const R = rels[0];
  const grid = []; for (let x = -200; x <= 200; x += 0.5) grid.push(x); if (rels.some((r) => grid.some((x) => r.test(x) !== R.test(x)))) return; // «س − ٤٠ < ١٩ … س < ٥٩»: علاقتان متكافئتان تُعدّان واحدة
  const neg = /(لا\s*(تحقق|يحقق|تُحقق|تنتمي|يمكن)|ليس|ما عدا)/.test(q);
  const nums = it.options.map((o) => mNumOf(o, R.v));
  if (nums.every(Number.isFinite)) {
    if (!/(تحقق|يحقق|تنتمي|يمكن أن|حلًّا|حلا|حلول|من القيم|أي القيم|للتحقق)/.test(q)) return;
    const hits = nums.map((x, j) => (R.test(x) !== neg ? j : -1)).filter((j) => j >= 0);
    if (hits.length === 1) { it.ans = hits[0]; maGood(it); } else maBad(it, hits.length ? 'أكثر من خيار يحقق المتباينة (' + hits.length + ')' : 'لا خيار يحقق المتباينة'); return;
  }
  const os = it.options.map((o) => (/(^|\s)(أو|و)(\s|$)/.test(mfix(o)) ? null : mRel(o))); if (neg || os.some((o) => !o || o.v !== R.v) || !/(حل|صحيح|تكافئ|يكافئ|الشرط)/.test(q)) return;
  const xs = []; for (let x = -60; x <= 60; x += 0.25) xs.push(x); const hits = os.map((o, j) => (xs.every((x) => o.test(x) === R.test(x)) ? j : -1)).filter((j) => j >= 0);
  if (hits.length === 1) { it.ans = hits[0]; maGood(it); } else maBad(it, hits.length ? 'خياران متكافئان كلاهما حل المتباينة' : 'لا خيار يساوي مجموعة حل المتباينة');
}
// ===== حساب قيمة عبارة (أسس وجذور وكسور) بتعويض ثابت للمتغيرات: لكشف تساوي الخيارات =====
function mEval(src) {
  let t = mfix(src).replace(/[.\s]+$/, ''); t = t.slice(Math.max(t.lastIndexOf(':'), t.lastIndexOf('=')) + 1);
  for (let g = 0; g < 4; g++) t = t.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))');
  t = t.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/[{]/g, '(').replace(/[}]/g, ')').replace(/\s+/g, '');
  const k = t.match(/\d+(?:\.\d+)?|./g) || []; let i = 0; if (!k.length || /[ء-ي]{2}/.test(t)) return NaN;
  const isV = (c) => /^[a-zA-Zء-يθπ]$/.test(c || ''); const isN = (c) => /^\d/.test(c || ''); const val = (c) => (c === 'π' ? Math.PI : 1.31 + (c.charCodeAt(0) % 23) / 10);
  const atom = () => { const c = k[i++]; if (c === '(') { const v = ex(); if (k[i++] !== ')') throw 0; return v; } if (c === '√') return Math.sqrt(pw()); if (isN(c)) return +c; if (isV(c)) return val(c); throw 0; };
  const pw = () => { const a = atom(); if (k[i] === '^') { i++; return a ** un(); } return a; };
  const un = () => { if (k[i] === '-') { i++; return -un(); } if (k[i] === '+') { i++; return un(); } return pw(); };
  const tm = () => { let a = un(); for (;;) { const c = k[i]; if (c === '*') { i++; a *= un(); } else if (c === '/') { i++; a /= un(); } else if (c === '(' || c === '√' || isV(c) || isN(c)) a *= pw(); else return a; } };
  const ex = () => { let a = tm(); for (;;) { if (k[i] === '+') { i++; a += tm(); } else if (k[i] === '-') { i++; a -= tm(); } else return a; } };
  try { const v = ex(); return i === k.length ? v : NaN; } catch { return NaN; }
}
// ===== سلامة الصياغة: أسئلة لا يكون لها جواب واحد مهما كانت أعدادها =====
function mLint(it, p, more = 0) { // more: كلمات مسموحة زيادة بعد كل محاولة (الصف الأول)
  ['q', 's', 'fix', 'answer'].forEach((k) => { if (typeof it[k] === 'string') it[k] = mNounFix(it[k]); }); if (Array.isArray(it.options)) it.options = it.options.map(mNounFix);
  if (/^p[123]$/.test((p || {}).mgrade || '') && it.q && !/مباشر/.test(it.q)) it.q = it.q.replace(/((?:يأتي|يقع)\s+(?:بعد|قبل)\s+(?:العدد\s+)?[٠-٩]+)/, '$1 مباشرة'); // «يأتي بعد ١٥»: بلا «مباشرة» يصح أكثر من عدد
  if (it.vis || it.kind === 'calc' || it.nocorrect) return;
  if ([it.q, it.s, ...(it.options || [])].some((x) => /\{\s*["“”'][a-z]+["“”']\s*:/i.test(String(x || '')))) { maBad(it, 'نص السؤال فيه وصف برمجي للرسم'); return; }
  ['q', 's'].forEach((k) => { if (typeof it[k] === 'string') it[k] = it[k].replace(/√\s*([xس])\s*([+\-−])\s*([٠-٩]+)(?=[\s\S]*\1\s*\2\s*\3\s*≥\s*٠)/g, '√{$1 $2 $3}').replace(/√\s*([xس])\s*([-−])\s*([٠-٩]+)(?=[\s\S]*(?:(?<![٠-٩])\3\s*≤\s*\1|\1\s*≥\s*\3(?![٠-٩])))/g, '√{$1 $2 $3}'); }); // √x + ٤ والمقصود √(x + ٤) بدليل المجال المذكور
  if (it.kind === 'fill') { const nq = [...new Set(gNums(it.q))]; const na = gNums(it.answer); if (nq.length === 1 && na.length === 1 && nq[0] === na[0]) { maBad(it, 'الجواب مكتوب في السؤال نفسه'); return; } }
  const t = mfix(it.q || it.s || ''); const wc = (x) => (mfix(x).match(/[ء-ي]{2,}/g) || []).length;
  if (!it.g && !it.og && mRefFig(t)) { maBad(it, 'تحيل إلى رسم أو صورة غير موجودة'); return; }
  if ((p || {}).mgrade === 'p1') {
    if (wc(t) > (it.kind === 'tf' ? 12 : 15) + more || (it.options || []).some((o) => wc(o) > 6)) { maBad(it, 'الجملة طويلة على طفل في الصف الأول، اكتبها أقصر وبكلمات أسهل'); return; }
    if (it.kind === 'mcq' && /(مكان|موقع|موضع)/.test(t) && !it.g) { maBad(it, 'سؤال عن مكان شيء بلا صورة'); return; }
  }
  if (it.kind === 'mcq' && it.og && it.og.length > 1 && new Set(it.og.map((g) => JSON.stringify({ ...g, title: '' }))).size < it.og.length) { maBad(it, 'رسوم الخيارات متطابقة لا فرق بينها'); return; }
  if (it.kind === 'mcq' && it.options.some((o) => mText(o).length > 130)) { maBad(it, 'أحد الخيارات طويل جدًا، اجعل الخيارات قصيرة متقاربة الطول'); return; }
  if (it.kind === 'tf' && it.ans && /(صاعد|هابط|مائل|أفقي)/.test(t) && !/(رأسي|ليس|لا يكون)/.test(t) && /ميل[^،.]*غير\s*معر/.test(t)) { maBad(it, 'الميل غير المعرّف للمستقيم الرأسي فقط'); return; }
  if (it.kind === 'mcq' && it.options.some((o) => /(?:جميع|كل|كافة)\s*(?:ما|مما)\s*(?:سبق|ذكر)|(?:جميع|كل)\s*(?:الإجابات|الخيارات|العبارات)\s*(?:السابقة|صحيحة|خاطئة)|(?:لا شيء|لاشيء|ليس أي[ًا]*)\s*مما\s*(?:سبق|ذكر)|^\(?[أبجد]\)?\s*و\s*\(?[أبجد]\)?(?:\s*(?:معًا|معاً|صحيحان|صحيحتان))?$/.test(mfix(o)))) { maBad(it, 'أحد الخيارات «جميع ما سبق» أو «لا شيء مما سبق»: اكتب أربعة خيارات مستقلة واحد منها فقط صحيح'); return; }
  if (it.kind === 'mcq' && !it.og && /مصفوف/.test(t) && !/فترة/.test(t)) { // خيارات المصفوفة بصيغة واحدة: صف واحد [أ, ب] ← [[أ, ب]]، و|أ ب; ج د| في سؤال ليس عن المحددة ← [أ ب; ج د]
    if (it.options.every((o) => /^\s*\[[^\[\]]*[,،][^\[\]]*\]\s*$/.test(o))) it.options = it.options.map((o) => `[${o.trim()}]`);
    if (!/(محدد|det)/.test(t) && it.options.every((o) => /^\s*\|[^|]*[;؛][^|]*\|\s*$/.test(o))) it.options = it.options.map((o) => o.trim().replace(/^\||\|$/g, (c, i) => (i ? ']' : '[')));
  }
  if (it.kind !== 'mcq' || it.og) return; const right = mfix(it.options[it.ans] || '');
  { const nz = (x) => mfix(x).replace(/\s+/g, ''); if (/[=<>≤≥]/.test(right) && nz(right).length >= 5 && nz(t).includes(nz(right)) && !/(خطأ|الخطوة|خطوات)/.test(t)) { maBad(it, 'الجواب مكتوب حرفيًا في نص السؤال'); return; } }
  if (/(أين|ما|حدد|يصف|تصف)[^؟]*الخطأ/.test(t) && /(لا يوجد|ليس هناك|لا)\s*(أي\s*)?خطأ|الحل صحيح/.test(right)) { maBad(it, 'السؤال يطلب الخطأ والحل المعروض لا خطأ فيه'); return; }
  const vs = it.options.map(mEval); const same = vs.filter((v) => Number.isFinite(v) && Math.abs(v - vs[it.ans]) < 1e-9 * Math.max(1, Math.abs(v))).length; if (!Number.isFinite(vs[it.ans]) || same < 2) return;
  if (/الخطوة/.test(t)) maBad(it, 'أكثر من خيار خطوة صحيحة (الخيارات متساوية القيمة)');
  else if (/(ناتج|قيمة|احسب|يساوي|تساوي|كم )/.test(t) && !/(لا يمثل|لا تمثل|لا يساوي|لا تساوي|ليس|رتبة|أبعاد|صورة|أبسط|بسّط|بسط|تحليل|حلل|صيغة|عوامل|الأولية|خاصية|كتابة)/.test(t)) maBad(it, 'خياران متساويان في القيمة وكلاهما صحيح');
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
  mCheckRel(it);
  mCheckPts(it);
  mCheckFn(it);
  mCheckRad(it);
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
  const chk = (it, more) => { mCompute(it); mLint(it, p, more); };
  list.forEach((it) => chk(it, 0));
  const dupq = () => list.forEach((x, i) => { if (x.vis || x.kind !== 'mcq' || x.nocorrect) return; if (list.some((y, j) => j !== i && y.kind === 'mcq' && y.g && x.g && mSame(y.q, x.q) && (y.vis || j < i))) maBad(x, 'السؤال مكرر بنص سؤال آخر في الاختبار'); }); dupq();
  // حلّ مستقل: يُرسل السؤال بلا الإجابة المعلَّمة وبترتيب خيارات معكوس، فيُحل من الصفر ويُقارن بالمفتاح (يكشف المفتاح الخاطئ وتعدد الصحيح)
  const blind = async (idx) => {
    if (!idx.length) return []; const parts = []; for (let i = 0; i < idx.length; i += 10) parts.push(idx.slice(i, i + 10));
    return (await Promise.all(parts.map(async (part) => {
      try {
        const rv = part.map((k) => { const it = list[k]; if (it.kind === 'tf') return `[صح أو خطأ — لم يُعلَّم لها حكم. ابدأ عنصرها في JSON بـ "why" واكتب فيه حسابك أو القاعدة خطوة خطوة، ثم "fix": "true" إن كانت العبارة صحيحة رياضيًا أو "false" إن كان فيها أي خطأ، أو "none" إن كانت بلا معنى رياضي أو تربط بين أمرين لا علاقة بينهما، ثم "ok"] ${mText(it.s)} | الدرس: ${it.lesson}`; const o = it.options.slice().reverse(); return `[اختيار من متعدد — لم تُعلَّم له إجابة. ابدأ عنصره في JSON بـ "why" واكتب فيه الحساب خطوة خطوة والحكم على كل خيار باختصار، ثم "n" عدد الخيارات المطابقة لحسابك تمامًا عددًا وإشارة (قد يكون السؤال معيبًا بلا خيار صحيح: لا تختر الأقرب بل اكتب n=0)، ثم "fix" نص الخيار الصحيح حرفيًا أو فارغًا إن كان n=0، ثم "ok"${/(الخطأ|خطأ|أخطأ)/.test(it.q || '') ? '. سؤال كشف خطأ: افحص كل خطوة من حل الطالب على حدة بالحساب واكتب في "why" عن كل خطوة هل هي صحيحة بذاتها وفق ما قبلها؛ إن وجدت خطأين في خطوتين مختلفتين فاكتب n=2' : ''}] ${mText(it.q)}${it.g ? ' | الرسم في السؤال: ' + gDesc(it.g) : ''} | الخيارات: ${o.map((x, j) => `${MLET[j]}) ${mText(x)}`).join(' ، ')} | الدرس: ${it.lesson}`; });
        const r = await mathCall('math_review', part.map((k) => mspecOut(list[k])), { review: rv, grade: (mspecOf(p) || {}).grade }, p);
        return part.map((k, j) => {
          const it = list[k]; const v = (r.items || [])[j]; if (!v) return { k, v: { ok: true, skip: true } }; if (it.kind === 'tf') { const t = String(v.fix ?? '').trim(); if (/^none$/i.test(t)) return { k, v: { ok: false, why: 'العبارة بلا معنى رياضي واضح' } }; const yes = /^(true|صح|صحيحة)$/i.test(t); if (!yes && !/^(false|خطأ|خاطئة)$/i.test(t)) return { k, v: { ok: true, skip: true } }; return { k, v: yes === !!it.ans ? { ok: true } : { ok: false, why: 'الحكم المعلَّم على العبارة يخالف الحل المستقل' } }; } const n = typeof v.n === 'number' ? v.n : 1;
          const f0 = mfix(v.fix || ''); const L = MLET.indexOf(f0.replace(/[)\s]/g, '')); const f = f0.replace(/^(أ|ب|جـ|ج|د)\)\s*/, ''); const hit = L >= 0 ? 3 - L : it.options.findIndex((o) => mSame(mText(o), mText(f)));
          if (n !== 1) return { k, v: { ok: false, why: n ? 'أكثر من خيار صحيح' : 'لا خيار صحيح' } };
          return { k, v: hit >= 0 && hit !== it.ans ? { ok: false, why: 'الحل المستقل يخالف الإجابة المعلَّمة' } : { ok: true } };
        });
      } catch { return part.map((k) => ({ k, v: { ok: true, skip: true } })); }
    }))).flat();
  };
  const ask = async (idx) => {
    if (!idx.length) return [];
    const parts = []; for (let i = 0; i < idx.length; i += 12) parts.push(idx.slice(i, i + 12));
    // الدفعات تُراجَع معاً (لا واحدة بعد الأخرى): النتيجة نفسها بوقت أقل
    const rs = await Promise.all(parts.map(async (part) => {
      const out = [];
      try {
        const r = await mathCall('math_review', part.map((k) => mspecOut(list[k])), { review: part.map((k) => (list[k].kind === 'mcq' ? '' : '[ابدأ عنصره في JSON بـ "why" واكتب فيه حسابك خطوة خطوة' + (list[k].kind === 'tf' ? ' وهل العبارة صحيحة رياضيًا، ثم "fix": true أو false حسب حسابك أنت' : '') + '، ثم "ok"] ') + mReviewLine(list[k])), grade: (mspecOf(p) || {}).grade }, p);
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
    const go = idx.filter((k) => !list[k].gok && !list[k].nocorrect); const isB = (k) => (list[k].kind === 'mcq' && !list[k].og) || (list[k].kind === 'tf' && typeof list[k].ans === 'boolean');
    const [a1, b1] = await Promise.all([ask(go), blind(go.filter(isB))]);
    const f1 = new Map(a1.filter(({ k, v }) => !v.ok && !v.skip && !(isB(k) && v.fix && fixWith(list[k], mfix(v.fix)))).map(({ k, v }) => [k, v])); const f2 = new Map(b1.filter(({ v }) => !v.ok && !v.skip).map(({ k, v }) => [k, v]));
    const one = go.filter((k) => f1.has(k) !== f2.has(k)); go.filter((k) => f1.has(k) && f2.has(k)).forEach((k) => bad.push({ k, why: mfix(f2.get(k).why || f1.get(k).why) }));
    if (!one.length) return bad;
    // اختلفا: حَكَم ثالث (حل مستقل لأسئلة الاختيار، ومراجعة ثانية لغيرها)، والرفض باثنين من ثلاثة
    const [ra, rb] = await Promise.all([ask(one.filter((k) => !isB(k))), blind(one.filter(isB))]); const r2 = new Map([...ra, ...rb].map(({ k, v }) => [k, v]));
    one.forEach((k) => {
      const v = f1.get(k) || f2.get(k); const w = r2.get(k) || { ok: true }; if (w.ok || w.skip) return;
      if (!isB(k)) { const g1 = mfix(v.fix); const g2 = mfix(w.fix); const f = g1 && g2 ? (mSame(g1, g2) ? g1 : '') : g1 || g2; if (fixWith(list[k], f)) return; }
      bad.push({ k, why: mfix(w.why || v.why) });
    });
    return bad;
  };
  let bad = await verdict(list.map((_, i) => i));
  const t0 = Date.now();
  for (let round = 0; round < 4 && bad.length && Date.now() - t0 < 50000; round++) { // يُعاد ما رُفض فوراً، ومن الجولة الثانية بهدف بديل من الدرس نفسه
    const base = bad.map(({ k, why }) => ({ ...(round >= 1 ? mAltObj(list[k], p) : list[k]), ...(round >= 1 && list[k].graph && !list[k].vis ? { graph: false } : {}), angle: why ? (list[k].kind === 'tf' && list[k].want === 'false' ? TF_FALSE : '') + (/حل النظام ليس|لا خيار يطابق حل النظام/.test(why) ? 'اختر أولًا قيمتي المجهولين عددين صحيحين موجبين، ثم احسب منهما طرفي المعادلتين، واجعل الزوج الصحيح أحد الخيارات. ' : '') + 'تنبيه: النسخة السابقة رُفضت لأن ' + why + ' — أصلح ذلك (حلول وأعداد صحيحة ومنطقية، وخيار صحيح واحد فقط)' : (list[k].angle || '') }));
    try {
      const r = await mathCall('math', base.map(mspecOut), { avoid: [...bad.map(({ k }) => mText(list[k].q || list[k].s || list[k].a)), ...list.filter((x) => x.kind === 'match').map((x) => mText(x.a + ' ← ' + x.b))] }, p);
      const keep = [];
      bad.forEach(({ k }, j) => {
        const old = base[j]; const it = mNorm((r.items || [])[j], { ...old, warn: false, gok: false, nocorrect: false });
        if (it.warn) { keep.push(bad[j]); return; }
        list[k] = { ...it, ci: old.ci, li: old.li, page: old.page, angle: list[k].angle }; chk(list[k], round + 1);
      }); dupq();
      bad = [...keep, ...(await verdict(bad.filter((b) => !keep.includes(b)).map(({ k }) => k)))];
    } catch { break; }
  }
  bad.forEach(({ k, why }) => { list[k].warn = true; list[k].why = 'راجِع هذه الفقرة: ' + (why || 'لم تجتز المراجعة'); });
  list.forEach((x, i) => { if (x.kind === 'tf' && x.wm && x.warn && !x.nocorrect && !bad.some((b) => b.k === i)) { x.warn = false; x.why = ''; } delete x.nocorrect; delete x.nog; delete x.wm; }); // عبارة سليمة راجعها المدقق وإن خالفت الحكم المطلوب: لا تنبيه
  return list;
}
async function mathRun(ex, bp, avoid, onProg) {
  const p = ex.meta; (bp.mt || []).forEach((x) => { x.note = 'المصطلح من درس هذا السطر نفسه، ومصطلح واحد فقط'; }); const st = { mcq: '', mt: '', tf: '', essay: '', review: '' }; onProg && onProg(st);
  ['mcq', 'tf', 'essay'].forEach((k) => divAssign(bp[k] || [], 'math', p));
  { const tfs = bp.tf || []; if (tfAssign(tfs, p)) tfs.forEach(() => {}); else { const w = shuffle(tfs.map((_, i) => (i % 2 === 0 ? 'true' : 'false'))); tfs.forEach((x, i) => { if (!x.want) x.want = w[i]; }); } } // نصف العبارات صحيح ونصفها خاطئ بالضبط (تحدده الأداة لا النموذج)
  const av = (k) => ({ avoid: [...((avoid && avoid[k]) || []), ...mRecent(p)].slice(0, 90) });
  const gen = async (kind, specs) => {
    const out = []; const chunks = []; for (let i = 0; i < specs.length; i += 10) chunks.push(specs.slice(i, i + 10));
    const rs = await Promise.all(chunks.map(async (c) => { for (let a = 0; a < 2; a++) { try { return await mathCall('math', c.map(mspecOut), av(kind), p); } catch (e) { if (a) throw e; } } }));
    rs.forEach((r, ci) => chunks[ci].forEach((s, j) => out.push(mNorm((r.items || [])[j], s))));
    // فقرات ناقصة (بلا إجابة أو بلا رسم…) تُعاد فوراً بطلب جديد، حتى مرتين
    for (let round = 0; round < 2; round++) {
      const miss = out.map((it, i) => ((it.warn || (it.nog && !round)) && it.kind !== 'calc' ? i : -1)).filter((i) => i >= 0);
      if (!miss.length) break;
      try {
        const r = await mathCall('math', miss.map((i) => mspecOut(specs[i].kind === 'tf' && specs[i].want === 'false' ? { ...specs[i], angle: TF_FALSE } : specs[i])), av(kind), p);
        miss.forEach((i, j) => { const it = mNorm((r.items || [])[j], specs[i]); if (!it.warn && (out[i].warn || !it.nog)) out[i] = it; });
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
  // سؤالان بالنص نفسه في قسمين (تُولَّد الأقسام معًا): يُعاد المقالي/الفراغ بسؤال مختلف
  { const key = (x) => mfix(x.q || '').replace(/[^ء-ي٠-٩a-z]/g, ''); const seen = new Set(ex.mcq.map(key)); const rep = [];
    ex.essay.forEach((x, i) => { if (x.kind === 'calc' || x.kind === 'gfill') return; const k = key(x); if (seen.has(k)) rep.push(i); else seen.add(k); });
    if (rep.length) try {
      const r = await mathCall('math', rep.map((i) => mspecOut(ex.essay[i])), { avoid: [...ex.mcq, ...ex.essay].filter((x) => !x.vis && x.q).map((x) => mText(x.q)) }, p);
      const fr = rep.map((i, j) => ({ ...mNorm((r.items || [])[j], { ...ex.essay[i], gok: false, warn: false }), ci: ex.essay[i].ci, li: ex.essay[i].li, page: ex.essay[i].page })); await mathReview(fr, p);
      rep.forEach((i, j) => { if (!fr[j].warn && !seen.has(key(fr[j]))) ex.essay[i] = fr[j]; });
    } catch { /* يبقى السؤال كما هو */ } }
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

// ===================== الرسوم البيانية للرياضيات =====================
// الذكاء الاصطناعي يصف الرسم بالأرقام (مستقيمات، قطع مكافئ، قيمة مطلقة، أشعة، نقاط، خط أعداد)،
// والأداة ترسمه بدقة، وتحسب الإجابة بنفسها حيث يمكن (التقاطع، الميل، اختبار الخط الرأسي، عدد الحلول).
const gWide = (g) => g && (g.type === 'bar' || g.type === 'linechart' || g.type === 'dotplot' || g.type === 'pie' || g.type === 'tally');
const gW = (g) => (g.type === 'sec' ? s2W(g) : g.type === 'objs' ? (g.groups.length > 1 ? 330 : 220) : g.type === 'blocks' ? 150 : g.type === 'shape' ? 150 : g.type === 'pos' ? (g.mode === 'row' ? 230 : 160) : g.type === 'fcirc' || g.type === 'fgrid' ? 140 : g.type === 'fbar' ? 230 : g.type === 'angle' ? 180 : g.type === 'solid' ? 230 : g.type === 'parr' ? Math.min(250, g.c * 22 + 24) : g.type === 'pv' ? 300 : g.type === 'rline' ? 300 : g.type === 'bmodel' ? 250 : g.type === 'tri3' || g.type === 'poly' || g.type === 'rtri' ? 210 : g.type === 'apair' || g.type === 'stem' ? 200 : g.type === 'trans' ? 260 : g.type === 'venn2' ? 250 : g.type === 'box' ? 270 : g.type === 'tframe' ? (g.frames.length > 1 ? 330 : 190) : g.type === 'pnl' ? 300 : g.type === 'tally' ? 230 : gWide(g) ? 270 : g.type === 'numberline' ? 300 : 150);
const gWo = (g) => (g.type === 'numberline' ? 160 : gWide(g) ? 150 : 140);
const gL = (v) => (v < 0 ? '\u2066-' + ARD(-v) + '\u2069' : ARD(v)); // السالب يسار العدد
const GCOL = ['#1f6fd1', '#d1342b', '#1d8a4e', '#8a4fd1'];
const gNum = (v, lo = -50, hi = 50) => { const n = Number(v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : 0; };
// تنظيف وصف الرسم القادم من النموذج
function gClean(g) {
  if (!g || typeof g !== 'object') return null;
  const lab = (x, n = 24) => String(x ?? '').replace(/[<>]/g, '').trim().slice(0, n);
  if (g.type === 'bar' || g.type === 'linechart') { // تمثيل بالأعمدة / بالخطوط
    const cats = (Array.isArray(g.cats) ? g.cats : []).slice(0, 8).map((x) => lab(x)); const vals = (Array.isArray(g.vals) ? g.vals : []).slice(0, cats.length).map((v) => gNum(v, 0, 100000));
    if (cats.length < 2 || vals.length !== cats.length) return null;
    return { type: g.type, title: lab(g.title, 40), xlabel: lab(g.xlabel), ylabel: lab(g.ylabel), cats, vals };
  }
  if (g.type === 'tally') { // جدول الإشارات
    const cats = (Array.isArray(g.cats) ? g.cats : []).slice(0, 6).map((x) => lab(x, 16)); const vals = (Array.isArray(g.vals) ? g.vals : []).slice(0, cats.length).map((v) => Math.round(gNum(v, 0, 30)));
    if (cats.length < 2 || vals.length !== cats.length) return null;
    return { type: 'tally', title: lab(g.title, 40), head: lab(g.head || 'العدد', 16), cats, vals };
  }
  if (g.type === 'pie') { // التمثيل بالقطاعات الدائرية
    const cats = (Array.isArray(g.cats) ? g.cats : []).slice(0, 6).map((x) => lab(x, 16)); const vals = (Array.isArray(g.vals) ? g.vals : []).slice(0, cats.length).map((v) => gNum(v, 0, 100000));
    if (cats.length < 2 || vals.length !== cats.length || vals.some((v) => v <= 0)) return null;
    return { type: 'pie', title: lab(g.title, 40), cats, vals, show: ['frac', 'pct', 'val'].includes(g.show) ? g.show : '' };
  }
  if (g.type === 'dotplot') { // التمثيل بالنقاط
    let data = (Array.isArray(g.data) ? g.data : []).slice(0, 40).map((v) => Math.round(gNum(v, -100, 1000)));
    if (data.length < 3) return null;
    let [a, b] = Array.isArray(g.range) ? g.range.map((v) => Math.round(gNum(v, -100, 1000))) : [Math.min(...data), Math.max(...data)];
    a = Math.min(a, ...data); b = Math.max(b, ...data); if (b - a > 24) return null; if (b - a < 4) b = a + 4;
    return { type: 'dotplot', title: lab(g.title, 40), range: [a, b], data };
  }
  if (g.type === 'numberline') {
    const r = Array.isArray(g.range) ? g.range : [-6, 6]; let a = Math.round(gNum(r[0], -20, 20)); let b = Math.round(gNum(r[1], -20, 20)); if (b - a < 4) { a = -6; b = 6; }
    const sol = (Array.isArray(g.sol) ? g.sol : []).slice(0, 3).map((s) => ({ a: s.a == null ? null : gNum(s.a, a, b), b: s.b == null ? null : gNum(s.b, a, b), ca: !!s.ca, cb: !!s.cb }));
    const pts = (Array.isArray(g.pts) ? g.pts : []).slice(0, 6).map((p) => ({ x: gNum(p.x ?? p, a, b), c: p.c !== false }));
    return { type: 'numberline', range: [a, b], sol, pts };
  }
  const r = Array.isArray(g.range) ? g.range.map((x) => Math.round(gNum(x, -15, 15))) : [];
  let [x0, x1, y0, y1] = r.length === 4 ? r : [-5, 5, -5, 5];
  if (x1 - x0 < 4) { x0 = -5; x1 = 5; } if (y1 - y0 < 4) { y0 = -5; y1 = 5; }
  if (x0 > 0) x0 = 0; if (y0 > 0) y0 = 0; if (x1 < 0) x1 = 0; if (y1 < 0) y1 = 0; // المحوران ظاهران دائماً
  const clamp5 = mMax5() && (x0 < -5 || x1 > 5 || y0 < -5 || y1 > 5); if (clamp5) { x0 = -5; x1 = 5; y0 = -5; y1 = 5; }
  const K = ['line', 'vline', 'parab', 'abs', 'ray', 'seg', 'pts', 'circle', 'exp', 'log', 'sqrt', 'rat', 'poly', 'hline'];
  const items = (Array.isArray(g.items) ? g.items : []).filter((it) => it && K.includes(it.k)).slice(0, 5).map((it) => {
    const P = (p) => (Array.isArray(p) ? [gNum(p[0]), gNum(p[1])] : [0, 0]);
    switch (it.k) {
      case 'line': return { k: 'line', m: gNum(it.m), b: gNum(it.b), ...(it.dash ? { dash: true } : {}) };
      case 'vline': return { k: 'vline', x: gNum(it.x) };
      case 'parab': return { k: 'parab', a: gNum(it.a, -10, 10) || 1, b: gNum(it.b), c: gNum(it.c) };
      case 'abs': return { k: 'abs', a: gNum(it.a, -10, 10) || 1, h: gNum(it.h), v: gNum(it.v) };
      case 'ray': { const v = Array.isArray(it.v) ? [gNum(it.v[0], -10, 10), gNum(it.v[1], -10, 10)] : [1, 0]; return { k: 'ray', p: P(it.p), v: v[0] || v[1] ? v : [1, 0], open: !!it.open }; }
      case 'seg': return { k: 'seg', p: P(it.p), q: P(it.q), op: !!it.op, oq: !!it.oq };
      case 'exp': { const b = +it.base; return { k: 'exp', a: gNum(it.a, -20, 20) || 1, base: b > 0 && b !== 1 && b <= 20 ? b : 2, h: gNum(it.h), v: gNum(it.v) }; }
      case 'log': { const b = +it.base; return { k: 'log', a: gNum(it.a, -10, 10) || 1, base: b > 0 && b !== 1 && b <= 20 ? b : 2, h: gNum(it.h), v: gNum(it.v) }; }
      case 'sqrt': return { k: 'sqrt', a: gNum(it.a, -10, 10) || 1, h: gNum(it.h), v: gNum(it.v) };
      case 'rat': return { k: 'rat', a: gNum(it.a, -20, 20) || 1, h: gNum(it.h), v: gNum(it.v) };
      case 'poly': return { k: 'poly', co: (Array.isArray(it.co) ? it.co : []).slice(0, 5).map((c) => gNum(c, -50, 50)) };
      case 'hline': return { k: 'hline', y: gNum(it.y) };
      case 'pts': return { k: 'pts', p: (Array.isArray(it.p) ? it.p : []).slice(0, 12).map(P), lab: !!it.lab };
      default: return { k: 'circle', c: P(it.c), r: Math.max(0.5, gNum(it.r, 0, 10)) };
    }
  });
  if (!items.length) return null;
  if (clamp5 && items.some((it) => it.k === 'pts' && it.p.some((q) => Math.abs(q[0]) > 5 || Math.abs(q[1]) > 5))) return null;
  if (items.some((it) => it.k === 'pts' && it.p.some((q) => q[0] < x0 || q[0] > x1 || q[1] < y0 || q[1] > y1))) return null; // نقاط خارج الشبكة: لوحة فارغة أو ناقصة
  const FN = ['line', 'hline', 'parab', 'abs', 'exp', 'log', 'sqrt', 'rat', 'poly'];
  if (items.every((it) => FN.includes(it.k)) && !items.some((it) => { let n = 0; let lo = 99; let hi = -99; for (let i = 0; i <= 60; i++) { const v = it.k === 'hline' ? [it.y] : gYs(it, x0 + ((x1 - x0) * i) / 60) || []; const w = v.filter((y) => y >= y0 && y <= y1); if (w.length) { n++; lo = Math.min(lo, ...w); hi = Math.max(hi, ...w); } } return n >= 12 || hi - lo >= (y1 - y0) / 2; })) return null; // لا يظهر من الرسم إلا طرفه
  return { type: 'plane', range: [x0, x1, y0, y1], items };
}
// قيم ص لكل عنصر عند س (لاختبار الخط الرأسي): مصفوفة قيم، أو Infinity لخط رأسي
function gYs(it, x) {
  const e = 1e-9;
  switch (it.k) {
    case 'line': return [it.m * x + it.b];
    case 'vline': return Math.abs(x - it.x) < e ? [Infinity] : [];
    case 'parab': return [it.a * x * x + it.b * x + it.c];
    case 'abs': return [it.a * Math.abs(x - it.h) + it.v];
    case 'exp': return [it.a * Math.pow(it.base, x - (it.h || 0)) + (it.v || 0)];
    case 'log': return x > (it.h || 0) ? [it.a * Math.log(x - (it.h || 0)) / Math.log(it.base) + (it.v || 0)] : [];
    case 'sqrt': return x >= it.h ? [it.a * Math.sqrt(x - it.h) + it.v] : [];
    case 'rat': return Math.abs(x - it.h) < e ? [] : [it.a / (x - it.h) + (it.v || 0)];
    case 'poly': return [it.co.reduce((a, c) => a * x + c, 0)];
    case 'hline': return [it.y];
    case 'ray': {
      const [px, py] = it.p; const [vx, vy] = it.v;
      if (Math.abs(vx) < e) return Math.abs(x - px) < e ? [Infinity] : [];
      const t = (x - px) / vx; if (t < -e || (it.open && Math.abs(t) < e)) return [];
      return [py + t * vy];
    }
    case 'seg': {
      const [ax, ay] = it.p; const [bx, by] = it.q;
      if (Math.abs(ax - bx) < e) return Math.abs(x - ax) < e && Math.abs(ay - by) > e ? [Infinity] : Math.abs(x - ax) < e ? [ay] : [];
      const t = (x - ax) / (bx - ax); if (t < -e || t > 1 + e) return [];
      if ((it.op && Math.abs(t) < e) || (it.oq && Math.abs(t - 1) < e)) return [];
      return [ay + t * (by - ay)];
    }
    case 'pts': return it.p.filter((p) => Math.abs(p[0] - x) < e).map((p) => p[1]);
    case 'circle': { const d = it.r * it.r - (x - it.c[0]) ** 2; if (d < -e) return []; const s = Math.sqrt(Math.max(0, d)); return s < 1e-6 ? [it.c[1]] : [it.c[1] - s, it.c[1] + s]; }
    default: return [];
  }
}
// هل الرسم دالة؟ (اختبار الخط الرأسي على نقاط كثيفة ونقاط بداية الأشعة والقطع)
function gIsFunction(g) {
  if (!g || g.type !== 'plane') return null;
  const [x0, x1] = g.range; const xs = new Set();
  for (let x = x0; x <= x1 + 1e-9; x += 0.125) xs.add(+x.toFixed(4));
  g.items.forEach((it) => { if (it.p && !Array.isArray(it.p[0])) xs.add(it.p[0]); if (it.q) xs.add(it.q[0]); if (it.k === 'vline') xs.add(it.x); if (it.k === 'pts') it.p.forEach((p) => xs.add(p[0])); if (it.k === 'circle') xs.add(it.c[0]); });
  for (const x of xs) {
    const ys = []; g.items.forEach((it) => ys.push(...gYs(it, x)));
    if (ys.includes(Infinity)) return false;
    const u = []; ys.forEach((y) => { if (!u.some((z) => Math.abs(z - y) < 1e-6)) u.push(y); });
    if (u.length > 1) return false;
  }
  return true;
}
const gLines = (g) => (g && g.type === 'plane' ? g.items.filter((x) => x.k === 'line' || x.k === 'vline') : []);
function gIntersect(a, b) {
  if (a.k === 'vline' && b.k === 'vline') return null;
  if (a.k === 'vline') return [a.x, b.m * a.x + b.b]; if (b.k === 'vline') return [b.x, a.m * b.x + a.b];
  if (Math.abs(a.m - b.m) < 1e-9) return null; const x = (b.b - a.b) / (a.m - b.m); return [x, a.m * x + a.b];
}
// أعداد نص الخيار (أرقام عربية، سالب، كسور \frac)
function gNums(s) {
  const t = mfix(s).replace(/[٠-٩]/g, (d) => '0123456789'['٠١٢٣٤٥٦٧٨٩'.indexOf(d)]).replace(/٫/g, '.').replace(/−/g, '-');
  const out = []; const re = /(-?)\s*\\frac\{(-?\d+(?:\.\d+)?)\}\{(-?\d+(?:\.\d+)?)\}|(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)|(-?\d+(?:\.\d+)?)/g; let m;
  while ((m = re.exec(t))) { if (m[2] != null) out.push((m[1] ? -1 : 1) * (+m[2] / +m[3])); else if (m[4] != null) out.push(+m[4] / +m[5]); else out.push(+m[6]); }
  return out;
}
const near = (a, b) => Math.abs(a - b) < 1e-6;
// سؤال على جزء من البيانات («٣ أهداف أو أكثر»، «يوسف وخالد»): لا يُحكم عليه بإحصاء البيانات كلها. يعيد عدد القيم المطابقة للشرط، أو null إن لم يُفهم الشرط، أو undefined إن لم يكن في السؤال شرط
function gCondCount(it) {
  const q = mfix(it.q || ''); if (!/(أو أكثر|فأكثر|أكثر من|أقل من|أكبر من|أصغر من|تزيد|يزيد|على الأقل|على الأكثر|أو أقل|فأقل|\sبين\s|بدون|ما عدا|باستثناء|الفرق|ضعف|\sلم\s|بعد إضافة|بعد حذف|أُضيف|حُذف|نصف|نسبة)/.test(q)) return undefined;
  if (it.g.type !== 'dotplot' || /(\sبين\s|بدون|ما عدا|باستثناء|الفرق|ضعف|\sلم\s|نصف|نسبة|بعد )/.test(q)) return null;
  const N = (t) => parseFloat(t.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace('٫', '.')); const D = it.g.data; let m;
  if ((m = q.match(/([٠-٩٫]+)[^٠-٩.؟]{0,25}(?:أو أكثر|فأكثر|على الأقل)/)) || (m = q.match(/على الأقل\s+([٠-٩٫]+)/))) return D.filter((x) => x >= N(m[1])).length;
  if ((m = q.match(/([٠-٩٫]+)[^٠-٩.؟]{0,25}(?:أو أقل|فأقل|على الأكثر)/)) || (m = q.match(/على الأكثر\s+([٠-٩٫]+)/))) return D.filter((x) => x <= N(m[1])).length;
  if ((m = q.match(/(?:أكثر|أكبر) من\s+([٠-٩٫]+)|(?:تزيد|يزيد)\s+(?:على|عن)\s+([٠-٩٫]+)/))) return D.filter((x) => x > N(m[1] || m[2])).length;
  if ((m = q.match(/(?:أقل|أصغر) من\s+([٠-٩٫]+)/))) return D.filter((x) => x < N(m[1])).length;
  return null;
}
// التحقق الآلي: يعيد رقم الخيار الصحيح محسوباً، أو null إن لم ينطبق، أو -1 إن لم يوجد خيار صحيح
function gVerify(it) {
  if (it.kind !== 'mcq' || !it.verify) return null;
  const opts = it.options;
  if (it.verify === 'function' || it.verify === 'notfunction') {
    if (!it.og || it.og.length !== 4 || it.og.some((g) => !g)) return null;
    const f = it.og.map(gIsFunction); const want = it.verify === 'function';
    const hits = f.map((v, j) => (v === want ? j : -1)).filter((j) => j >= 0);
    return hits.length === 1 ? hits[0] : -1;
  }
  const S = it.g && it.g.type !== 'plane' && it.g.type !== 'numberline' ? gStats(it.g) : null;
  if (S && ['mean', 'median', 'mode', 'range', 'max', 'min', 'total', 'count', 'maxcat', 'mincat'].includes(it.verify)) {
    if (it.verify === 'maxcat' || it.verify === 'mincat') { // اسم الفئة الأكبر/الأصغر في الأعمدة
      if (!it.g.cats) return null; const target = it.verify === 'maxcat' ? S.max : S.min; const cs = it.g.cats.filter((_, i) => it.g.vals[i] === target);
      if (cs.length !== 1) return -1; const hits = opts.map((o, j) => (mfix(o).replace(/\s+/g, '') === mfix(cs[0]).replace(/\s+/g, '') ? j : -1)).filter((j) => j >= 0); return hits.length === 1 ? hits[0] : -1;
    }
    if (/(العبارات|العبارة|الجمل|الجملة)/.test(it.q || '') || opts.some((o) => (mfix(o).match(/[ء-ي]{2,}/g) || []).length > 2)) return null; // خيارات جمل لا أعداد: لا تُطابَق بعدد ورد فيها، بل يحكم عليها المراجِع
    if (/(إذا كان|إذا علمت|علمًا|علماً|بقية|الباقي|المتبقي)/.test(it.q || '')) return null; // معطى إضافي في النص: الجواب ليس إحصاء الرسم كله
    const cc = gCondCount(it); if (cc === null || (cc !== undefined && it.verify !== 'count')) return null;
    if (it.g.cats && ['total', 'mean', 'median', 'range', 'mode'].includes(it.verify)) { const qn = mfix(it.q || ''); const nm = it.g.cats.filter((c) => c && qn.includes(mfix(c))).length; if (nm && nm < it.g.cats.length) return null; }
    if (it.verify === 'count' && it.g.type !== 'dotplot' && !/(فئات|أنواع|الفئات|الأنواع)/.test(it.q || '')) return null;
    if (cc !== undefined) S.count = cc;
    const want = it.verify === 'mode' ? S.mode : [S[it.verify]]; if (!want.length) return -1;
    const hits = opts.map((o, j) => { const n = gNums(o); return n.length >= 1 && n.length === want.length && want.every((w) => n.some((x) => near(x, w))) ? j : -1; }).filter((j) => j >= 0);
    return hits.length === 1 ? hits[0] : -1;
  }
  const L = gLines(it.g);
  if (it.verify === 'intersection' && L.length >= 2) {
    const p = gIntersect(L[0], L[1]); if (!p) return -1;
    const hits = opts.map((o, j) => { const n = gNums(o); return n.length >= 2 && near(n[0], p[0]) && near(n[1], p[1]) ? j : -1; }).filter((j) => j >= 0);
    return hits.length === 1 ? hits[0] : -1;
  }
  if (it.verify === 'slope' && L.length >= 1) {
    if (L[0].k === 'vline') { const j = opts.findIndex((o) => /غير معر/.test(o)); return j; }
    const hits = opts.map((o, j) => { const n = gNums(o); return n.length === 1 && near(n[0], L[0].m) ? j : -1; }).filter((j) => j >= 0);
    return hits.length === 1 ? hits[0] : -1;
  }
  if (it.verify === 'count' && L.length >= 2) {
    const a = L[0]; const b = L[1]; const p = gIntersect(a, b);
    const same = (a.k === 'line' && b.k === 'line' && near(a.m, b.m) && near(a.b, b.b)) || (a.k === 'vline' && b.k === 'vline' && near(a.x, b.x));
    const key = same ? /لا ?نهائي/ : p ? /واحد/ : /لا يوجد|ليس له|Ø/;
    const hits = opts.map((o, j) => (key.test(o) ? j : -1)).filter((j) => j >= 0);
    return hits.length === 1 ? hits[0] : -1;
  }
  return null;
}
function gApplyVerify(it) {
  const v = gVerify(it); if (v == null) return;
  if (v < 0) { it.warn = true; it.why = 'راجِع هذه الفقرة: لا يطابق أي خيار ما يُظهره الرسم'; return; }
  if (it.ans !== v) { it.warn = true; it.why = 'راجِع هذه الفقرة: الإجابة المعلَّمة تخالف حساب الرسم'; return; } // تعارض: يُعاد توليد الفقرة ولا يُقلب المفتاح (قد يسأل السؤال عن جزء من البيانات)
  it.gok = true; if (/الرسم/.test(it.why || '')) { it.warn = false; it.why = ''; }
}

// ----- الرسم (SVG) -----
function gSVG(g, opt = {}) {
  if (!g) return '';
  if (g.type === 'numberline') return gNumberLineSVG(g, opt);
  if (g.type === 'sec') return s2SVG(g);
  if (g.type === 'shape' || g.type === 'tframe' || g.type === 'pnl' || g.type === 'pos') return gP1SVG(g);
  if (['fcirc', 'fbar', 'fgrid', 'angle', 'tri3', 'poly', 'rtri', 'apair', 'solid', 'stem', 'box', 'parr', 'pv', 'rline', 'bmodel', 'trans', 'venn2'].includes(g.type)) { const v = gGeoSVG(g); return mLat() ? v.replace(/text-anchor="(start|end|middle)"([^>]*)>([^<]+)<\/text>/g, (m, a, r, t) => { const c = t.replace(/[\u202A-\u202E]/g, ''); const l = mSubDigits(mLatTxt(mSecSym(c))).replace(/<[^>]*>/g, ''); if (l === c || /[ء-ي]/.test(l)) return m; return `text-anchor="${a}"${r}>${l}</text>`; }) : v; } // الثانوي: x و100° لا س و١٠٠°
  if (g.type === 'objs' || g.type === 'blocks') return gObjSVG(g, opt);
  if (g.type === 'bar' || g.type === 'linechart') return gChartSVG(g, opt);
  if (g.type === 'dotplot') return gDotSVG(g, opt);
  if (g.type === 'pie') return gPieSVG(g, opt);
  if (g.type === 'tally') return gTallySVG(g, opt);
  const [x0, x1, y0, y1] = g.range; const W0 = Math.round((opt.w || 170) * 1.15); const u = Math.min(W0 / (x1 - x0 + 1), (W0 * 1.45) / (y1 - y0 + 1)); const W = Math.round(u * (x1 - x0 + 1)); const H = u * (y1 - y0 + 1); // الرسم الطويل يُصغَّر فلا يأكل ثلث الصفحة
  const X = (x) => (x - x0 + 0.5) * u; const Y = (y) => (y1 - y + 0.5) * u;
  const inb = (x, y) => x >= x0 - 0.5 - 1e-9 && x <= x1 + 0.5 + 1e-9 && y >= y0 - 0.5 - 1e-9 && y <= y1 + 0.5 + 1e-9;
  let s = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`;
  for (let x = x0; x <= x1; x++) s += `<line x1="${X(x)}" y1="0" x2="${X(x)}" y2="${H}" stroke="#c3c8cf" stroke-width="0.8"/>`;
  for (let y = y0; y <= y1; y++) s += `<line x1="0" y1="${Y(y)}" x2="${W}" y2="${Y(y)}" stroke="#c3c8cf" stroke-width="0.8"/>`;
  const ah = (xa, ya, xb, yb, col, sz = 7) => { const a = Math.atan2(yb - ya, xb - xa); const p1 = [xb - sz * Math.cos(a - 0.45), yb - sz * Math.sin(a - 0.45)]; const p2 = [xb - sz * Math.cos(a + 0.45), yb - sz * Math.sin(a + 0.45)]; return `<path d="M${xb} ${yb} L${p1[0]} ${p1[1]} L${p2[0]} ${p2[1]}Z" fill="${col}"/>`; };
  s += `<line x1="0" y1="${Y(0)}" x2="${W}" y2="${Y(0)}" stroke="#222" stroke-width="1.3"/>${ah(W - 8, Y(0), W, Y(0), '#222', 6)}${ah(8, Y(0), 0, Y(0), '#222', 6)}`;
  s += `<line x1="${X(0)}" y1="${H}" x2="${X(0)}" y2="0" stroke="#222" stroke-width="1.3"/>${ah(X(0), 8, X(0), 0, '#222', 6)}${ah(X(0), H - 8, X(0), H, '#222', 6)}`;
  s += `<text x="${W - 4}" y="${Y(0) - 5}" font-size="11" text-anchor="end" font-family="Arial">${mLat() ? 'x' : 'س'}</text><text x="${X(0) - 4}" y="11" font-size="11" text-anchor="end" font-family="Arial">${mLat() ? 'y' : 'ص'}</text><text x="${X(0) - 3}" y="${Y(0) + 12}" font-size="10" text-anchor="end" font-family="Arial">${mLat() ? 'O' : 'م'}</text>`;
  { const st = Math.max(1, Math.ceil((x1 - x0 + 1) / 10)); const tk = (t, x, y, an) => `<text x="${x}" y="${y}" font-size="${Math.max(8, Math.min(10.5, u * 0.62)).toFixed(1)}" fill="#333" text-anchor="${an}" font-family="Arial" stroke="#fff" stroke-width="2.6" paint-order="stroke" style="direction:ltr;unicode-bidi:isolate">${t}</text>`;
    for (let x = x0; x <= x1; x++) if (x !== 0 && x % st === 0) s += tk(x < 0 ? '\u2212' + (-x) : x, X(x), Y(0) + 11, 'middle');
    for (let y = y0; y <= y1; y++) if (y !== 0 && y % st === 0 && Y(y) > 15) s += tk(y < 0 ? '\u2212' + (-y) : y, ...((String(Math.abs(y)).length + (y < 0 ? 1 : 0)) * Math.max(4.6, Math.min(6, u * 0.36)) + 3 > X(0) ? [X(0) + 3, Y(y) + 3.5, 'start'] : [X(0) - 3, Y(y) + 3.5, 'end'])); }
  // منحنى من دالة: نقاط داخل الإطار، يُقطع عند الخروج، وسهم في كل طرف يخرج من الإطار
  const curve = (f, col, noSt) => {
    let out = ''; let seg = []; const N = 240; const flush = () => { if (seg.length > 1) { out += `<polyline points="${seg.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="2.2"/>`; const a = seg[0]; const b = seg[1]; const c = seg[seg.length - 2]; const d = seg[seg.length - 1]; out += (noSt ? '' : ah(b[0], b[1], a[0], a[1], col)) + ah(c[0], c[1], d[0], d[1], col); } seg = []; };
    for (let i = 0; i <= N; i++) { const x = x0 - 0.5 + ((x1 - x0 + 1) * i) / N; const y = f(x); if (inb(x, y)) seg.push([X(x), Y(y)]); else flush(); }
    flush(); return out;
  };
  const dot = (x, y, col, open) => `<circle cx="${X(x)}" cy="${Y(y)}" r="4" fill="${open ? '#fff' : col}" stroke="${col}" stroke-width="1.8"/>`;
  const lbl = [];
  g.items.forEach((it, i) => {
    const col = it.col != null ? GCOL[it.col % GCOL.length] : GCOL[i % GCOL.length];
    if (it.k === 'line') s += it.dash ? `<g stroke-dasharray="8 5">${curve((x) => it.m * x + it.b, col)}</g>` : curve((x) => it.m * x + it.b, col);
    else if (it.k === 'parab') s += curve((x) => it.a * x * x + it.b * x + it.c, col);
    else if (it.k === 'abs') s += curve((x) => it.a * Math.abs(x - it.h) + it.v, col);
    else if (it.k === 'sqrt') { s += curve((x) => (x < it.h ? NaN : it.a * Math.sqrt(x - it.h) + it.v), col, true) + dot(it.h, it.v, col, false); }
    else if (it.k === 'rat') s += curve((x) => (Math.abs(x - it.h) < 1e-6 ? NaN : it.a / (x - it.h) + (it.v || 0)), col);
    else if (it.k === 'vdash') s += `<line x1="${X(it.x)}" y1="4" x2="${X(it.x)}" y2="${H - 4}" stroke="${col}" stroke-width="1.6" stroke-dasharray="6 4"/>`;
    else if (it.k === 'poly') s += curve((x) => it.co.reduce((a, c) => a * x + c, 0), col);
    else if (it.k === 'half') {
      const f = (x) => it.m * x + it.b; const ya = y0 - 0.5; const yb = y1 + 0.5; const edge = it.dir > 0 ? yb : ya; const cl = (y) => Math.max(ya, Math.min(yb, y)); const N = 60; const pts = [];
      for (let i = 0; i <= N; i++) { const x = x0 - 0.5 + ((x1 - x0 + 1) * i) / N; pts.push([X(x), Y(cl(f(x)))]); }
      pts.push([X(x1 + 0.5), Y(edge)], [X(x0 - 0.5), Y(edge)]);
      s += `<polygon points="${pts.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="${col}" fill-opacity="0.16"/>`;
      s += curve(f, col).replace(/stroke-width="2.2"/g, `stroke-width="2.2"${it.dash ? ' stroke-dasharray="6 4"' : ''}`);
    } else if (it.k === 'polyg') s += `<polygon points="${it.p.map((q) => X(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1)).join(' ')}" fill="${col}" fill-opacity="0.2" stroke="${col}" stroke-width="2.2"/>`;
    else if (it.k === 'vline') s += `<line x1="${X(it.x)}" y1="4" x2="${X(it.x)}" y2="${H - 4}" stroke="${col}" stroke-width="2.2"/>${ah(X(it.x), 12, X(it.x), 2, col)}${ah(X(it.x), H - 12, X(it.x), H - 2, col)}`;
    else if (it.k === 'ray') {
      const [px, py] = it.p; const [vx, vy] = it.v; let t = 0; while (t < 60 && inb(px + (t + 0.05) * vx, py + (t + 0.05) * vy)) t += 0.05;
      const ex = px + t * vx; const ey = py + t * vy;
      s += `<line x1="${X(px)}" y1="${Y(py)}" x2="${X(ex)}" y2="${Y(ey)}" stroke="${col}" stroke-width="2.2"/>${ah(X(px), Y(py), X(ex), Y(ey), col)}${dot(px, py, col, it.open)}`;
    } else if (it.k === 'seg') s += `<line x1="${X(it.p[0])}" y1="${Y(it.p[1])}" x2="${X(it.q[0])}" y2="${Y(it.q[1])}" stroke="${col}" stroke-width="2.2"/>${dot(it.p[0], it.p[1], col, it.op)}${dot(it.q[0], it.q[1], col, it.oq)}`;
    else if (it.k === 'pts') it.p.forEach((p) => {
      s += dot(p[0], p[1], col, false);
      if (!it.lab) return;
      const nf = (v) => (v < 0 ? '\u2212' + (-v) : v); const txt = `(${nf(p[0])} , ${nf(p[1])})`; const w = txt.length * 5.6 + 4; const px = X(p[0]); const py = Y(p[1]);
      const spots = [[1, -6], [1, 14], [-1, -6], [-1, 14]]; if (px > W * 0.62) spots.sort((a, b) => b[0] - a[0]);
      let pick = null; for (const inn of [1, 0]) for (const sp of spots) { if (pick) break; const x0b = sp[0] > 0 ? px + 6 : px - 6 - w; const box = [x0b, x0b + w, py + sp[1] - 10, py + sp[1] + 2]; if (inn && (box[0] < 1 || box[1] > W - 1 || box[2] < 0 || box[3] > H)) continue; if (!lbl.some((q) => box[0] < q[1] && box[1] > q[0] && box[2] < q[3] && box[3] > q[2])) { pick = sp; break; } }
      pick = pick || spots[0]; const x0b = pick[0] > 0 ? px + 6 : px - 6 - w; lbl.push([x0b, x0b + w, py + pick[1] - 10, py + pick[1] + 2]);
      s += `<text x="${px + pick[0] * 6}" y="${py + pick[1]}" font-size="10.5" font-weight="bold" font-family="Arial" text-anchor="${pick[0] < 0 ? 'end' : 'start'}" fill="#111" stroke="#fff" stroke-width="3" paint-order="stroke" style="direction:ltr;unicode-bidi:isolate">${txt}</text>`;
    });
    else if (it.k === 'exp') s += curve((x) => it.a * Math.pow(it.base, x - (it.h || 0)) + (it.v || 0), col);
    else if (it.k === 'log') s += curve((x) => (x <= (it.h || 0) ? NaN : (it.a || 1) * Math.log(x - (it.h || 0)) / Math.log(it.base) + (it.v || 0)), col);
    else if (it.k === 'hline') s += `<line x1="4" y1="${Y(it.y)}" x2="${W - 4}" y2="${Y(it.y)}" stroke="${col}" stroke-width="1.6" stroke-dasharray="6 4"/>`;
    else if (it.k === 'ell') s += `<ellipse cx="${X(it.c[0])}" cy="${Y(it.c[1])}" rx="${it.a * u}" ry="${it.b * u}" fill="none" stroke="${col}" stroke-width="2.2"/>`;
    else if (it.k === 'hyp') { // قطع زائد: ori='h' فرعاه يميناً ويساراً، 'v' أعلى وأسفل
      for (const sg of [1, -1]) { const pts = []; for (let i = -30; i <= 30; i++) { const t = i / 12; const dx = sg * it.a * Math.cosh(t); const dy = it.b * Math.sinh(t); const x = it.c[0] + (it.ori === 'v' ? dy : dx); const y = it.c[1] + (it.ori === 'v' ? dx * (it.b / it.a) : dy); if (inb(x, y)) pts.push(X(x).toFixed(1) + ',' + Y(y).toFixed(1)); } if (pts.length > 1) s += `<polyline points="${pts.join(' ')}" fill="none" stroke="${col}" stroke-width="2.2"/>`; }
    }
    else if (it.k === 'vec') s += `<line x1="${X(it.p[0])}" y1="${Y(it.p[1])}" x2="${X(it.q[0])}" y2="${Y(it.q[1])}" stroke="${col}" stroke-width="2.4"/>${ah(X(it.p[0]), Y(it.p[1]), X(it.q[0]), Y(it.q[1]), col, 10)}${[[it.p, it.q, it.a], [it.q, it.p, it.b]].map(([m, o, t]) => { const d = Math.hypot(m[0] - o[0], m[1] - o[1]) || 1; return `<text x="${X(m[0]) + ((m[0] - o[0]) / d) * 11}" y="${Y(m[1]) - ((m[1] - o[1]) / d) * 11 + 4}" font-size="12" font-weight="bold" font-family="Arial" text-anchor="middle" stroke="#fff" stroke-width="3" paint-order="stroke">${t}</text>`; }).join('')}`; // متجه بسهم
    else if (it.k === 'circle') s += `<circle cx="${X(it.c[0])}" cy="${Y(it.c[1])}" r="${it.r * u}" fill="none" stroke="${col}" stroke-width="2.2"/>`;
  });
  (g.tag || []).forEach(([t, P]) => { const c = P.reduce((a, q) => [a[0] + q[0] / P.length, a[1] + q[1] / P.length], [0, 0]); s += `<text x="${X(c[0])}" y="${Y(c[1]) + 4}" font-size="12" font-weight="bold" font-family="Arial" text-anchor="middle">${t}</text>`; });
  return `<svg class="mg" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H.toFixed(1)}" viewBox="0 0 ${W} ${H.toFixed(1)}" style="direction:ltr">${s}</svg>`;
}
function gNumberLineSVG(g, opt = {}) {
  const [a, b] = g.range; const W = opt.w || 420; const u = (W - 40) / (b - a); const X = (x) => 20 + (x - a) * u; const col = '#d1342b';
  let s = `<rect x="0" y="0" width="${W}" height="50" fill="#fff"/><line x1="4" y1="22" x2="${W - 4}" y2="22" stroke="#000" stroke-width="1.3"/><path d="M4 22 l8 -4 v8z M${W - 4} 22 l-8 -4 v8z"/>`;
  const lst = u < 12 ? 2 : u < 20 ? 2 : 1; const fs = u < 14 ? 9.5 : 12; for (let x = a; x <= b; x++) s += `<line x1="${X(x)}" y1="16" x2="${X(x)}" y2="28" stroke="#000"/>` + ((x - a) % lst === 0 ? `<text x="${X(x)}" y="44" font-size="${fs}" text-anchor="middle" font-family="Arial" style="direction:ltr;unicode-bidi:isolate">${x < 0 ? '−' + ARD(-x) : ARD(x)}</text>` : '');
  (g.sol || []).forEach((r) => {
    const xa = r.a == null ? 6 : X(r.a); const xb = r.b == null ? W - 6 : X(r.b);
    s += `<line x1="${xa}" y1="22" x2="${xb}" y2="22" stroke="${col}" stroke-width="5"/>`;
    if (r.a == null) s += `<path d="M2 22 l11 -6 v12z" fill="${col}"/>`; else s += `<circle cx="${xa}" cy="22" r="5.5" fill="${r.ca ? col : '#fff'}" stroke="${col}" stroke-width="2.2"/>`;
    if (r.b == null) s += `<path d="M${W - 2} 22 l-11 -6 v12z" fill="${col}"/>`; else s += `<circle cx="${xb}" cy="22" r="5.5" fill="${r.cb ? col : '#fff'}" stroke="${col}" stroke-width="2.2"/>`;
  });
  (g.pts || []).forEach((p) => { s += `<circle cx="${X(p.x)}" cy="22" r="5" fill="${p.c ? col : '#fff'}" stroke="${col}" stroke-width="2.2"/>`; });
  return `<svg class="mg" xmlns="http://www.w3.org/2000/svg" width="${W}" height="50" viewBox="0 0 ${W} 50" style="direction:ltr;max-width:100%">${s}</svg>`;
}

// تدريج مناسب للمحور الرأسي (١ ، ٢ ، ٥ ، ١٠ …)
function gStep(max) { const r = max / 6; const p = 10 ** Math.floor(Math.log10(Math.max(r, 1e-9))); for (const m of [1, 2, 5, 10]) if (m * p >= r) return m * p; return 10 * p; }
// نص الرسم: لا نستعمل direction="rtl" (يزيح المحاذاة ويقصّ الكلمات في سفاري على الجوال)؛ يُضمَّن النص العربي بعلامتي RLE/PDF فتبقى المحاذاة (start/middle/end) بصرية في كل المتصفحات
const gT = (x, y, t, o = {}) => { const s0 = String(t); const ar = /[\u0600-\u06FF]/.test(s0); return `<text x="${x}" y="${y}" font-size="${o.fs || 10}" font-family="Arial" text-anchor="${o.a || 'middle'}"${o.b ? ' font-weight="700"' : ''}${o.rot ? ` transform="rotate(-90 ${x} ${y})"` : ''}>${ar ? '\u202B' : ''}${esc(s0)}${ar ? '\u202C' : ''}</text>`; };
function gChartSVG(g, opt = {}) {
  const W = opt.w || 300; const H = Math.round(W * 0.62); const L = 40; const R = 8; const T = g.title ? 22 : 10; const B = 40;
  const max = Math.max(...g.vals, 1); const st = gStep(max); const top = Math.ceil(max / st) * st || st;
  const pw = W - L - R; const ph = H - T - B; const n = g.cats.length; const bw = pw / n; const Y = (v) => T + ph - (v / top) * ph; const X = (i) => L + bw * (i + 0.5);
  let s = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`;
  if (g.title) s += gT(W / 2, 14, g.title, { fs: 11, b: 1 });
  for (let v = 0; v <= top + 1e-9; v += st) s += `<line x1="${L}" y1="${Y(v)}" x2="${W - R}" y2="${Y(v)}" stroke="#d5d8dc" stroke-width=".7"/>${gT(L - 4, Y(v) + 3.5, ARD(+v.toFixed(2)).replace('.', '٫'), { a: 'end', fs: 9 })}`;
  s += `<line x1="${L}" y1="${T}" x2="${L}" y2="${T + ph}" stroke="#222" stroke-width="1.2"/><line x1="${L}" y1="${T + ph}" x2="${W - R}" y2="${T + ph}" stroke="#222" stroke-width="1.2"/>`;
  if (g.type === 'bar') g.vals.forEach((v, i) => { s += `<rect x="${X(i) - bw * 0.3}" y="${Y(v)}" width="${bw * 0.6}" height="${T + ph - Y(v)}" fill="${GCOL[0]}" stroke="#174f96" stroke-width=".8"/>`; });
  else { s += `<polyline points="${g.vals.map((v, i) => X(i) + ',' + Y(v)).join(' ')}" fill="none" stroke="${GCOL[1]}" stroke-width="2"/>`; g.vals.forEach((v, i) => { s += `<circle cx="${X(i)}" cy="${Y(v)}" r="3" fill="${GCOL[1]}"/>`; }); }
  g.cats.forEach((c, i) => { s += gT(X(i), T + ph + 12, c, { fs: n > 6 ? 8 : 9 }); });
  if (g.xlabel) s += gT(L + pw / 2, H - 6, g.xlabel, { fs: 9.5, b: 1 });
  if (g.ylabel) s += gT(10, T + ph / 2, g.ylabel, { fs: 9.5, b: 1, rot: 1 });
  return `<svg class="mg" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="direction:ltr">${s}</svg>`;
}
function gDotSVG(g, opt = {}) {
  const [a, b] = g.range; const cnt = {}; g.data.forEach((v) => { cnt[v] = (cnt[v] || 0) + 1; });
  const mx = Math.max(...Object.values(cnt)); const W = opt.w || 320; const u = (W - 30) / (b - a); const base = (g.title ? 22 : 8) + mx * 12 + 6; const H = base + 28; const X = (x) => 15 + (x - a) * u;
  let s = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`;
  if (g.title) s += gT(W / 2, 14, g.title, { fs: 11, b: 1 });
  s += `<line x1="4" y1="${base}" x2="${W - 4}" y2="${base}" stroke="#000" stroke-width="1.2"/>`;
  for (let x = a; x <= b; x++) s += `<line x1="${X(x)}" y1="${base - 4}" x2="${X(x)}" y2="${base + 4}" stroke="#000"/>${gT(X(x), base + 17, x < 0 ? '−' + ARD(-x) : ARD(x), { fs: 9.5 })}`;
  Object.entries(cnt).forEach(([v, c]) => { for (let k = 0; k < c; k++) s += gT(X(+v), base - 6 - k * 12, '×', { fs: 13, b: 1 }); });
  return `<svg class="mg" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="direction:ltr">${s}</svg>`;
}
// التمثيل بالقطاعات الدائرية: قطاعات ملونة يبدأ أولها من الأعلى مع اتجاه عقارب الساعة، واسم كل فئة داخل قطاعه أو بجانبه
const PIECOL = ['#7fb3e6', '#f2a96b', '#8fd19e', '#e88b8b', '#c7a8e8', '#f3d77a'];
function gFrac(v, t) { // كسر بسيط إن أمكن (½ ، ¼ ، ⅓ …)
  const g = (a, b) => (b ? g(b, a % b) : a); if (!Number.isInteger(v) || !Number.isInteger(t)) return '';
  const d = g(v, t); return t / d <= 12 ? `${ARD(v / d)}/${ARD(t / d)}` : '';
}
function gPieSVG(g, opt = {}) {
  const W = opt.w || 260; const T = g.title ? 22 : 6; const R = Math.min(W / 2 - 46, 92); const cx = W / 2; const cy = T + R + 8; const H = cy + R + 10;
  const tot = g.vals.reduce((a, b) => a + b, 0); let a0 = -Math.PI / 2;
  let s = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`; if (g.title) s += gT(W / 2, 14, g.title, { fs: 11, b: 1 });
  const labs = [];
  g.vals.forEach((v, i) => {
    const a1 = a0 + (2 * Math.PI * v) / tot; const big = a1 - a0 > Math.PI ? 1 : 0; const P = (a, r) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    const [x0, y0] = P(a0, R); const [x1, y1] = P(a1, R);
    s += g.vals.length === 1 ? `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${PIECOL[0]}" stroke="#333"/>` : `<path d="M${cx} ${cy} L${x0} ${y0} A${R} ${R} 0 ${big} 1 ${x1} ${y1} Z" fill="${PIECOL[i % 6]}" stroke="#333" stroke-width="1.1"/>`;
    const am = (a0 + a1) / 2; const small = a1 - a0 < 0.55; const [lx, ly0] = P(am, small ? R + 14 : R * 0.56); const ly = ly0 - (g.show === 'frac' && !small ? 6 : 0);
    const extra = g.show === 'pct' ? ARD(Math.round((100 * v) / tot)) + '٪' : g.show === 'frac' ? gFrac(v, tot) : g.show === 'val' ? ARD(v) : '';
    const an = small ? (Math.cos(am) >= 0 ? 'start' : 'end') : 'middle';
    let ex = '';
    if (extra && extra.includes('/')) { // كسر عمودي: البسط فوق المقام
      const [nu, de] = extra.split('/'); const fx = an === 'middle' ? lx : an === 'start' ? lx + 6 : lx - 6;
      ex = gT(fx, ly + 10, nu, { fs: 9.5 }) + `<line x1="${fx - 6}" y1="${ly + 13}" x2="${fx + 6}" y2="${ly + 13}" stroke="#000" stroke-width="1"/>` + gT(fx, ly + 23, de, { fs: 9.5 });
    } else if (extra) ex = gT(lx, ly + 11, extra, { fs: 9.5, a: an });
    labs.push(gT(lx, ly + (extra ? -1 : 3.5), g.cats[i], { fs: 9.5, b: 1, a: an }) + ex);
    a0 = a1;
  });
  return `<svg class="mg" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H.toFixed(1)}" viewBox="0 0 ${W} ${H.toFixed(1)}" style="direction:ltr">${s}${labs.join('')}</svg>`;
}
// جدول الإشارات: عمود الفئات يميناً، والإشارات يساراً في حزم من ٥ (أربعة خطوط يقطعها خط مائل)
function gTallySVG(g, opt = {}) {
  const W = opt.w || 240; const rh = 26; const T = g.title ? 20 : 0; const H = T + rh * (g.cats.length + 1) + 2; const cw = W * 0.42; const x0 = W - cw;
  let s = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`; if (g.title) s += gT(W / 2, 13, g.title, { fs: 10.5, b: 1 });
  s += `<rect x="1" y="${T + 1}" width="${W - 2}" height="${rh}" fill="#d9d9d9"/>`;
  for (let r = 0; r <= g.cats.length + 1; r++) s += `<line x1="1" y1="${T + 1 + r * rh}" x2="${W - 1}" y2="${T + 1 + r * rh}" stroke="#000" stroke-width="1"/>`;
  s += `<line x1="1" y1="${T + 1}" x2="1" y2="${H - 1}" stroke="#000"/><line x1="${W - 1}" y1="${T + 1}" x2="${W - 1}" y2="${H - 1}" stroke="#000"/><line x1="${x0}" y1="${T + 1}" x2="${x0}" y2="${H - 1}" stroke="#000"/>`;
  s += gT(x0 + cw / 2, T + rh * 0.68, g.head, { fs: 10, b: 1 }) + gT(x0 / 2, T + rh * 0.68, 'الإشارات', { fs: 10, b: 1 });
  g.cats.forEach((c, i) => {
    const y = T + 1 + rh * (i + 1); s += gT(x0 + cw / 2, y + rh * 0.66, c, { fs: 10 });
    let x = x0 - 10; let n = g.vals[i];
    while (n > 0) { const k = Math.min(5, n); const bars = Math.min(4, k); for (let j = 0; j < bars; j++) s += `<line x1="${x - j * 5}" y1="${y + 5}" x2="${x - j * 5}" y2="${y + rh - 5}" stroke="#000" stroke-width="1.4"/>`; if (k === 5) s += `<line x1="${x + 2}" y1="${y + rh - 7}" x2="${x - 17}" y2="${y + 7}" stroke="#000" stroke-width="1.4"/>`; x -= 28; n -= k; }
  });
  return `<svg class="mg" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="direction:ltr">${s}</svg>`;
}
// إحصاءات من الرسم للتحقق الآلي
function gStats(g) {
  const d = g.type === 'dotplot' ? g.data.slice() : g.vals ? g.vals.slice() : null; if (!d || !d.length) return null;
  const so = d.slice().sort((x, y) => x - y); const n = so.length; const sum = so.reduce((x, y) => x + y, 0);
  const cnt = {}; so.forEach((v) => { cnt[v] = (cnt[v] || 0) + 1; }); const mc = Math.max(...Object.values(cnt));
  return { mean: sum / n, median: n % 2 ? so[(n - 1) / 2] : (so[n / 2 - 1] + so[n / 2]) / 2, mode: mc > 1 ? Object.keys(cnt).filter((k) => cnt[k] === mc).map(Number) : [], range: so[n - 1] - so[0], max: so[n - 1], min: so[0], total: sum, count: n };
}
// للـ Word: SVG ← PNG
const GPNG = new Map();
// رسم العلوم بأرقامه ← صورة JPEG لملف Word
const SCPNG = new Map();
function scDiagPNG(svg) {
  if (!svg || SCPNG.has(svg)) return Promise.resolve(SCPNG.get(svg));
  return bwInSvg(svg).then((sv) => new Promise((res) => {
    const m = svg.match(/width="([\d.]+)" height="([\d.]+)"/); const w = +m[1]; const h = +m[2];
    const im = new Image(); im.onload = () => { const s = 2; const cv = document.createElement('canvas'); cv.width = w * s; cv.height = h * s; const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height); const r = { data: b64u8(cv.toDataURL('image/jpeg', 0.9)), w, h }; SCPNG.set(svg, r); res(r); };
    im.onerror = () => res(null);
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sv);
  }));
}
function gPNG(svg) {
  if (GPNG.has(svg)) return Promise.resolve(GPNG.get(svg));
  return new Promise((res) => {
    const m = svg.match(/width="([\d.]+)" height="([\d.]+)"/); const w = +m[1]; const h = +m[2];
    const im = new Image(); im.onload = () => { const s = 4; const cv = document.createElement('canvas'); cv.width = w * s; cv.height = h * s; const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height); const r = { data: b64u8(bwCv(cv).toDataURL('image/png')), w, h }; GPNG.set(svg, r); res(r); };
    im.onerror = () => res(null);
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(bwOn() ? bwLines(svg) : svg);
  });
}


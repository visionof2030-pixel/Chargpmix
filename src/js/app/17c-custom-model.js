// ===================== نموذج مخصص (الرياضيات والعلوم) =====================
// إضافة فوق المحركين: المعلم يحدد أنواع الأسئلة وعددها ودرجة الفقرة وترتيبها، فيُبنى المخطط من صفوفه بدل القالب.
// ينتقل مع الاختبار في meta.cu = { t: المجموع، rows: [{ k: النوع، n: العدد، w: درجة الفقرة، f: نوع المقالي }]، ch: توزيع الفصول }
// ولا أثر له إطلاقًا على القوالب الجاهزة: كل خطاف في المحركين مشروط بوجود cu.
function cuOf(m) { return m && m.cu && Array.isArray(m.cu.rows) && m.cu.rows.length ? m.cu : null; }
const CU_KEY = 'enjaz_cu_v1';
let CU_ST = null;
function cuSt() { if (!CU_ST) { const s = lsGet(CU_KEY) || {}; CU_ST = { on: s.on || {}, cur: s.cur || {}, sv: Array.isArray(s.sv) ? s.sv : [] }; } return CU_ST; }
const cuPut = () => lsSet(CU_KEY, cuSt());
const CU_K = {
  mcq: { t: 'اختيار من متعدد', w: [0.5, 1, 1.5, 2, 3], mx: 40 }, tf: { t: 'صح وخطأ', w: [0.5, 1, 1.5, 2], mx: 30 }, match: { t: 'توصيل', w: [0.5, 1, 1.5, 2], mx: 10 },
  term: { t: 'أكمل بالمصطلح', w: [0.5, 1, 1.5, 2], mx: 10 }, essay: { t: 'مقالي', w: [1, 2, 3, 4, 5, 6], mx: 10 }, fill: { t: 'أكمل الفراغ', w: [0.5, 1, 2, 3], mx: 12 },
  add: { t: 'جمع رأسي', w: [0.5, 1, 2, 3], mx: 8 }, sub: { t: 'طرح رأسي', w: [0.5, 1, 2, 3], mx: 8 }, word: { t: 'مسألة لفظية', w: [1, 2, 3, 4], mx: 3 },
  classify: { t: 'صنّف في جدول', w: [2, 4], mx: 2 }, order: { t: 'رتّب', w: [2, 4], mx: 2 }, diag: { t: 'اكتب البيانات على الرسم', w: [2, 3, 4, 5], mx: 1 },
};
const CU_F = { explain: 'علّل / فسّر', compare: 'قارن', define: 'عرّف', example: 'اذكر / أمثلة', calc: 'مسألة حسابية', experiment: 'تجربة', mix: 'منوّع' };
const CU_KL = { mm: ['mcq', 'tf', 'match', 'essay'], mp: ['mcq', 'tf', 'fill', 'add', 'sub', 'word'], sm: ['mcq', 'tf', 'match', 'term', 'essay', 'classify', 'order', 'diag'], sp: ['mcq', 'tf', 'match', 'term', 'essay', 'classify', 'order', 'diag'], sx: ['mcq', 'tf', 'match', 'term', 'essay', 'classify', 'order', 'diag'] };
// التوزيع المقترح الذي يبدأ منه المعلم: [النوع، العدد، درجة الفقرة، نوع المقالي]
const CU_B = {
  mm: { 40: [['mcq', 20, 1], ['tf', 10, 1], ['essay', 2, 3], ['essay', 2, 2]], 20: [['mcq', 10, 1], ['tf', 5, 1], ['essay', 1, 3], ['essay', 1, 2]], 10: [['mcq', 5, 1], ['tf', 2, 1], ['essay', 1, 3]] },
  mp: { 40: [['mcq', 15, 1], ['tf', 3, 1], ['fill', 2, 2], ['add', 4, 2], ['sub', 4, 2], ['word', 1, 2]], 20: [['mcq', 8, 1], ['tf', 2, 1], ['fill', 2, 2], ['add', 1, 2], ['sub', 1, 2], ['word', 1, 2]], 10: [['mcq', 4, 1], ['tf', 2, 1], ['add', 1, 2], ['word', 1, 2]] },
  sm: { 40: [['mcq', 15, 1], ['tf', 10, 1], ['match', 5, 1], ['term', 5, 1], ['essay', 1, 2, 'compare'], ['essay', 1, 2, 'explain'], ['essay', 1, 1, 'define']], 20: [['mcq', 6, 1], ['tf', 4, 1], ['match', 4, 1], ['essay', 1, 2, 'compare'], ['essay', 1, 2, 'explain'], ['essay', 1, 2, 'define']], 10: [['mcq', 4, 1], ['tf', 3, 1], ['essay', 1, 2, 'compare'], ['essay', 1, 1, 'define']] },
  sp: { 40: [['mcq', 15, 1], ['tf', 10, 1], ['match', 5, 1], ['term', 6, 1], ['classify', 1, 4]], 20: [['mcq', 7, 1], ['tf', 4, 1], ['match', 4, 1], ['term', 5, 1]], 10: [['mcq', 4, 1], ['tf', 2, 1], ['match', 2, 1], ['term', 2, 1]] },
  sx: { 40: [['mcq', 20, 1], ['tf', 16, 0.5], ['match', 10, 1], ['essay', 2, 1, 'explain']], 20: [['mcq', 10, 1], ['tf', 4, 1], ['match', 4, 1], ['essay', 1, 2, 'explain']], 10: [['mcq', 5, 1], ['tf', 3, 1], ['essay', 1, 2, 'explain']] },
};
const cuLv = (p) => (p.subject === 'math' ? (/^p\d/.test(p.mgrade || '') ? 'mp' : 'mm') : p.subject === 'sc' && !/^(so|dg|is)/.test(p.sgrade || '') ? (/^[gp]/.test(p.sgrade || '') ? 'sp' : /^[bcxe]\d/.test(p.sgrade || '') ? 'sx' : 'sm') : '');
const cuCtx = (p) => cuLv(p) + '|' + (p.period === '1' || p.period === '2' ? 'p' : 'f');
const cuGk = (p) => (p.subject === 'math' ? p.mgrade : p.sgrade) + '-' + p.term;
const cuR2 = (x) => Math.round(x * 100) / 100;
const cuSum = (rows) => cuR2(rows.reduce((a, r) => a + r.n * r.w, 0));
const cuN = (x) => ARD(String(cuR2(x)).replace('.', '٫'));
const cuIsOn = (p) => !!cuLv(p) && !!cuSt().on[p.subject];
function cuCur(p) {
  const S = cuSt(); const k = cuCtx(p); let c = S.cur[k];
  if (!c || !Array.isArray(c.rows)) { const t = /p$/.test(k) ? 20 : 40; c = S.cur[k] = { t, d: 1, rows: cuSuggest(p, t, null) }; }
  return c;
}
// ما يضاف إلى الإعدادات: لا شيء إن لم يكن النموذج المخصص مفعلًا
function cuPref(p) {
  try {
    if (!cuIsOn(p)) return {};
    const c = cuCur(p); const ch = c.ch === 'eq' ? 'eq' : c.ch === 'man' ? { ...((c.cv || {})[cuGk(p)] || {}) } : '';
    return { cu: { t: c.t, rows: c.rows.map((r) => ({ k: r.k, n: r.n, w: r.w, ...(r.k === 'essay' && r.f && { f: r.f }) })), ...(ch && { ch }) }, pform: '' };
  } catch (e) { console.error(e); return {}; }
}
// ----- الحدود العليا بحسب الدروس المختارة -----
function cuCap(p, chs) {
  const lv = cuLv(p); const out = { k: {}, f: null, tot: 60 }; const O = chs.reduce((a, c) => a + c.lessons.reduce((x, l) => x + l.k.length + l.a.length + l.r.length, 0), 0);
  CU_KL[lv].forEach((k) => { out.k[k] = CU_K[k].mx; });
  if (p.subject === 'math') { // الأعداد والمواقف تتغير في كل فقرة، فيحتمل الهدف الواحد ثلاث فقرات على الأكثر
    out.tot = Math.min(70, Math.max(10, O * 3)); out.k.match = MT_LET.length;
    if (lv === 'mp') { const A = cuOpChs(chs); if (!A['+'].length) out.k.add = 0; if (!A['-'].length) out.k.sub = 0; }
    return out;
  }
  out.k.diag = scDiagChs(p, chs).length ? 1 : 0;
  const b = scBankOf(p); const F = ['explain', 'compare', 'define', 'example', 'calc', 'experiment'];
  if (b) { // فقرات بعدد أفكار بنك الدروس المختارة، فلا تتكرر فكرة في الاختبار
    const I = isIdeas(p, chs); const c = (k) => I.filter((x) => SCB.can(x, k)).length;
    ['mcq', 'tf', 'term', 'classify', 'order'].forEach((k) => { out.k[k] = Math.min(out.k[k], c(k)); }); ['match', 'term'].forEach((k) => { out.k[k] = Math.min(CU_K[k].mx, Math.floor(c(k) * 0.7)); });
    out.f = {}; F.forEach((f) => { const n = c(f); if (n) out.f[f] = n; }); out.tot = Math.min(70, Math.floor(I.length * 0.85));
  } else {
    const cal = chs.some((c) => c.lessons.some((l) => SC_CALC_RE.test([...l.a, ...l.r, ...l.k].join(' '))));
    out.f = { explain: 10, compare: 6, define: 10, example: 6, ...(cal && { calc: 4 }) }; out.tot = Math.min(70, Math.max(8, Math.floor(O * 1.5)));
  }
  const nf = Object.keys(out.f).length; if (nf > 1) out.f.mix = Object.values(out.f).reduce((a, x) => a + x, 0); if (!nf) out.k.essay = 0;
  return out;
}
const cuOpChs = (chs) => { const ix = chs.map((_, i) => i); return { '+': ix.filter((i) => P_ADD.test(chs[i].title) && !P_SUB.test(chs[i].title)), '-': ix.filter((i) => P_SUB.test(chs[i].title)) }; };
const cuWs = (k, p) => (k === 'diag' ? CU_K.diag.w.filter((x) => x <= scDiagMin(p)) : CU_K[k].w);
// يضبط الأعداد حتى يساوي المجموع الدرجة الكلية ما أمكن
function cuFix(rows, t, cap) {
  const mx = (r) => (cap ? Math.min(cap.k[r.k] ?? 0, r.k === 'essay' && cap.f ? cap.f[r.f] ?? 0 : 99) : CU_K[r.k].mx); const PR = ['mcq', 'tf', 'match', 'term', 'fill', 'essay', 'add', 'sub', 'word'];
  const s0 = cuSum(rows); if (s0 > 0 && Math.abs(t - s0) / t > 0.25) rows.forEach((r) => { r.n = Math.max(1, Math.min(mx(r), Math.round((r.n * t) / s0))); });
  const ord = () => [...rows].sort((a, b) => PR.indexOf(a.k) - PR.indexOf(b.k)).filter((r) => PR.includes(r.k));
  for (let g = 0; g < 200; g++) {
    const d = cuR2(t - cuSum(rows)); if (!d) break;
    if (d > 0) { const r = ord().find((x) => x.w <= d && x.n < mx(x)); if (r) r.n++; else if (!rows.some((x) => x.k === 'mcq') && d >= 1 && (!cap || cap.k.mcq > 0)) rows.unshift({ k: 'mcq', n: 1, w: 1 }); else break; }
    else { const r = ord().find((x) => x.w <= -d && x.n > 1); if (r) r.n--; else { const i = rows.findIndex((x) => x.n * x.w <= -d); if (i < 0) break; rows.splice(i, 1); } }
  }
  return rows;
}
function cuSuggest(p, t, cap) {
  const B = CU_B[cuLv(p)]; const b = t >= 30 ? 40 : t >= 15 ? 20 : 10;
  let rows = B[b].map(([k, n, w, f]) => ({ k, n: Math.round((n * t) / b), w, ...(f && { f }) })).filter((r) => r.n > 0);
  if (cap) rows = rows.map((r) => { if (r.k === 'essay' && cap.f && !cap.f[r.f]) r.f = Object.keys(cap.f)[0]; return { ...r, n: Math.min(r.n, cap.k[r.k] ?? 0) }; }).filter((r) => r.n > 0);
  rows = cuFix(rows, t, cap); const cnt = () => rows.reduce((a, r) => a + r.n, 0);
  if (cap) for (const k of ['mcq', 'tf', 'match', 'term']) { const r = rows.find((x) => x.k === k); if (cnt() <= cap.tot || !r || r.n < 2) continue; r.w *= 2; r.n = Math.floor(r.n / 2); rows = cuFix(rows, t, cap); } // دروس قليلة: فقرات أقل بدرجة أعلى
  return rows;
}
// ----- التوزيع على خلايا جدول المواصفات (فصل × مستوى) -----
function cuCells(chs, cu) {
  const unit = cu.rows.some((r) => r.w % 1) ? 0.5 : 1; let L = chs;
  if (cu.ch) L = chs.map((c) => { const s = c.off || c.cnt; const z = s[0] + s[1] + s[2] || 1; const w = cu.ch === 'eq' ? 1 : +cu.ch[c.n] || 0; return { ...c, off: s.map((x) => (x / z) * w) }; });
  const C = mathCells(L, cu.t, unit); const D = C.filter((c) => c.req > 0); if (!D.length) return C;
  // تقريب يحفظ مجموع كل مستوى وكل فصل معًا، فلا يضيع مستوى كامل في المجاميع الصغيرة (١٠ و١٥)
  const df = (f) => D.filter(f).reduce((a, c) => a + c.req - c.v, 0); C.forEach((c) => { c.v = Math.floor(c.req / unit + 1e-9) * unit; });
  for (let left = Math.round((cu.t - C.reduce((a, c) => a + c.v, 0)) / unit); left > 0; left--) { const b = D.map((c) => [c, c.req - c.v + df((x) => x.lv === c.lv) + df((x) => x.ci === c.ci)]).sort((x, y) => y[1] - x[1])[0][0]; b.v += unit; }
  return C;
}
const CU_PF = { essay: ['ت', 'س'], word: ['س', 'ت'], fill: ['ت', 'م'], match: ['م', 'ت'], term: ['م', 'ت'], tf: ['م', 'ت'], add: ['ت', 'م'], sub: ['ت', 'م'], diag: ['م'], classify: ['ت', 'م'], order: ['ت', 'س'] };
const CU_OR = ['diag', 'add', 'sub', 'classify', 'order', 'word', 'essay', 'fill', 'match', 'term', 'tf', 'mcq'];
// كل فقرة تأخذ الخلية التي بقي لها أكثر الدرجات من المستويات المناسبة لنوعها؛ والمقيدة بفصول معينة أولًا ثم الأعلى درجة
function cuAlloc(slots, cells, allow) {
  const C = cells.map((c) => ({ ci: c.ci, lv: c.lv, v: c.v, req: c.req })); const tot = (ci, f) => C.reduce((a, x) => a + (x.ci === ci ? x[f] : 0), 0); const live = new Set(C.map((c) => c.ci).filter((ci) => tot(ci, 'req') > 0));
  const rk = (s) => (allow && allow(s) ? 0 : 1);
  slots.map((s, i) => ({ s, i, r: rk(s) })).sort((a, b) => a.r - b.r || b.s.mk - a.s.mk || CU_OR.indexOf(a.s.k) - CU_OR.indexOf(b.s.k) || a.i - b.i).forEach(({ s }) => {
    const only = allow && allow(s); let ok = C.filter((c) => live.has(c.ci) && (!only || only.includes(c.ci))); if (!ok.length) ok = C.filter((c) => !only || only.includes(c.ci)); if (!ok.length) ok = C;
    const P = s.pf || CU_PF[s.k]; const top = (lvs, st) => ok.filter((c) => lvs.includes(c.lv) && (!st || c.v >= s.mk - 1e-9)).sort((a, b) => (st ? 0 : tot(b.ci, 'v') - tot(a.ci, 'v')) || b.v - a.v || tot(b.ci, 'v') - tot(a.ci, 'v'))[0];
    let c = null; if (P) for (const l of P) { c = top([l], true); if (c) break; }
    c = c || top(MLV, true) || top(P || MLV, false) || top(MLV, false); c.v -= s.mk; s.ci = c.ci; s.lv = c.lv;
  });
  return slots;
}
const cuSlots = (cu) => cu.rows.flatMap((r) => Array.from({ length: r.n }, () => ({ k: r.k, mk: r.w, form: r.f || '', ...(r.k === 'essay' && r.f && SC_PREF[r.f] && { pf: SC_PREF[r.f] }) })));
const cuAllow = (p, chs) => {
  if (p.subject === 'math') { const A = cuOpChs(chs); return (s) => (s.k === 'add' && A['+'].length ? A['+'] : s.k === 'sub' && A['-'].length ? A['-'] : null); }
  const dc = scDiagChs(p, chs); const cc = chs.map((c, i) => (scBankCalc(p, c) && c.lessons.some((L) => SC_CALC_RE.test([...L.a, ...L.r, ...L.k].join(' '))) ? i : -1)).filter((i) => i >= 0);
  return (s) => (s.k === 'diag' && dc.length ? dc : s.form === 'calc' && cc.length ? cc : null);
};
// ----- الرياضيات -----
function cuMath(chs, p, cells) {
  const S = cuAlloc(cuSlots(cuOf(p)), cells, cuAllow(p, chs)); const g = (k) => S.filter((s) => s.k === k).map((s) => ({ ci: s.ci, lv: s.lv, mk: s.mk }));
  return { mcq: g('mcq'), tf: g('tf'), mt: g('match'), essay: g('essay').map((x) => ({ ...x, cu: 1 })), fill: g('fill').map((x) => ({ kind: 'fill', ...x })), calc: [...g('add').map((x) => ({ kind: 'calc', op: '+', ...x })), ...g('sub').map((x) => ({ kind: 'calc', op: '-', ...x }))], word: g('word').map((x) => ({ kind: 'word', ...x })) };
}
const CU_SEC = { match: 'mt' };
const cuOrder = (cu) => [...new Set(cu.rows.map((r) => CU_SEC[r.k] || r.k))];
const cuPart = (f, k) => (k === 'add' ? f.essay.filter((x) => x.kind === 'calc' && x.op === '+') : k === 'sub' ? f.essay.filter((x) => x.kind === 'calc' && x.op === '-') : k === 'fill' || k === 'word' ? f.essay.filter((x) => x.kind === k) : f[k] || []);
const cuSecs = (f) => { const all = isPrimF(f) ? ['mcq', 'tf', 'fill', 'add', 'sub', 'word'] : ['mcq', 'mt', 'tf', 'essay']; return [...cuOrder(cuOf(f.meta)).filter((k) => all.includes(k)), ...all].filter((k, i, a) => a.indexOf(k) === i && cuPart(f, k).length); };
// رقم أول سؤال لكل قسم في الأولية (كل مسألة لفظية سؤال مستقل)
const cuStart = (f) => { const o = {}; let n = 0; cuSecs(f).forEach((k) => { o[k] = n; n += k === 'word' ? cuPart(f, k).length : 1; }); return o; };
const cuQn1 = (f, k) => (isPrimF(f) ? 'س' + ARD((cuStart(f)[k] ?? 0) + 1) : mQNo(f, k)); // رقم السؤال في المرجعية
const cuEach = (cu, k) => { const r = cu.rows.filter((x) => (CU_SEC[x.k] || x.k) === k); return r.length === 1 && r[0].w !== 1 && r[0].n > 1 ? ` ( ${r[0].w === 0.5 ? 'نصف درجة' : r[0].w === 1.5 ? 'درجة ونصف' : mDeg(r[0].w)} لكل فقرة )` : ''; };
// إعادة ترتيب أقسام الورقة: يعلَّم أول كل قسم أثناء بنائه بالترتيب المعتاد، ثم تُرتَّب المقاطع بترتيب المعلم
const cuMark = (cu, k) => (cu ? `\u0001${k}\u0001` : '');
function cuSortH(f, h) { const a = h.split('\u0001'); if (a.length < 3) return h; const seg = {}; for (let i = 1; i < a.length; i += 2) seg[a[i]] = a[i + 1]; return a[0] + cuSecs(f).map((k) => seg[k] || '').join('') + (seg.end || ''); }
function cuSortK(f, k, mk) { if (!mk.length) return; const at0 = mk[0][1]; const seg = {}; mk.forEach(([s, a], i) => { seg[s] = k.slice(a, i + 1 < mk.length ? mk[i + 1][1] : k.length); }); k.splice(at0, k.length - at0, ...cuSecs(f).flatMap((s) => seg[s] || []), ...(seg.end || [])); }
const cuRefSort = (f, all) => { const S = cuSecs(f); const w = (x) => S.indexOf(x.kind === 'match' ? 'mt' : x.kind === 'calc' ? (x.op === '+' ? 'add' : 'sub') : x.kind); return all.map((x, i) => [x, i]).sort((a, b) => w(a[0]) - w(b[0]) || a[1] - b[1]).map((x) => x[0]); };
const cuDesc = (cu) => cu.rows.map((r) => `${CU_K[r.k].t}${r.f && r.f !== 'mix' ? ` (${CU_F[r.f] || ''})` : ''} ${ARD(r.n)} × ${cuN(r.w)}`).join(' ، ');
const cuRefTxt = (cu) => `النموذج: توزيع مخصص من المعلم، وليس توزيع جدول المواصفات: ${cuDesc(cu)}، والمجموع ${cuN(cu.t)}. ${cu.ch ? (cu.ch === 'eq' ? 'ودرجات الفصول بالتساوي بطلب المعلم. ' : 'ودرجات الفصول حددها المعلم. ') : ''}ويبيّن عمود «المطلوب» ما يقابله ${cu.ch ? 'في مستويات الأهداف' : 'في جدول المواصفات من المجموع نفسه'}، وعمود «المحقق» ما قاسه الاختبار فعلًا، للمقارنة.`;
// ----- العلوم -----
function cuScForms(p, chs) { // «منوّع»: يتناوب على الصيغ المتاحة في الدروس المختارة
  const cap = cuCap(p, chs); const used = {}; const ok = Object.keys(cap.f || {}).filter((f) => f !== 'mix');
  return () => { const f = shuffle(ok).sort((a, b) => (used[a] || 0) - (used[b] || 0))[0] || 'explain'; used[f] = (used[f] || 0) + 1; return f; };
}
function cuScLayout(p, chs, H) {
  const cu = cuOf(p); const mix = cu.rows.some((r) => r.f === 'mix') ? cuScForms(p, chs) : null; const Q = []; const ROT = [['م', 'ت', 'س'], ['ت', 'م', 'س'], ['م', 'ت', 'س'], ['س', 'م', 'ت']];
  const head = (h, k) => ({ ...h, head: h.head.replace(/:$/, cuEach(cu, k) + ':') }); const rep = (r, o) => Array.from({ length: r.n }, (_, i) => ({ kind: r.k, mk: r.w, ...(typeof o === 'function' ? o(i) : o) }));
  cu.rows.forEach((r, i) => {
    if (r.k === 'mcq') Q.push({ skill: 'اختر الإجابة الصحيحة', parts: [{ ...head(H.MCQ, 'mcq'), nopts: scPrimG(p.sgrade) ? 3 : 4, items: rep(r, (j) => ({ pref: ROT[j % 4] })) }] });
    else if (r.k === 'tf') Q.push({ skill: 'صح أم خطأ', parts: [{ ...head(H.TF, 'tf'), items: rep(r, { pref: ['م', 'ت'] }) }] });
    else if (r.k === 'match') Q.push({ skill: 'التوصيل', parts: [{ ...head(H.MT, 'mt'), items: rep(r, { pref: ['م', 'ت'] }) }] });
    else if (r.k === 'term') Q.push({ skill: 'المصطلحات', parts: [{ ...head(H.TERM, 'term'), items: rep(r, { pref: ['م', 'ت'] }) }] });
    else if (r.k === 'essay') {
      const it = rep(r, () => { const f = r.f === 'mix' ? mix() : r.f || 'explain'; return { form: f, pref: SC_PREF[f] || ['ت', 'س'] }; });
      const last = Q[Q.length - 1]; if (i && cu.rows[i - 1].k === 'essay') last.parts[0].items.push(...it); else Q.push({ skill: 'أجب عن الأسئلة', parts: [{ ...H.ES, items: it }] });
    } else { const T = { classify: ['التصنيف', 'صنّف ما يلي في الجدول:'], order: ['الترتيب', 'رتّب ما يلي ترتيبًا صحيحًا:'], diag: ['الرسم العلمي', 'اكتب البيانات المشار إليها بالأرقام على الرسم:'] }[r.k]; Q.push({ skill: T[0], parts: rep(r, { n: r.k === 'diag' ? r.w : 4, pref: CU_PF[r.k] }).map((x) => ({ kind: r.k, head: T[1], items: [x] })) }); }
  });
  return Q;
}
function cuScAssign(p, chs, slots, cells) { cuAlloc(slots.map((sl) => ({ k: sl.s.kind, mk: sl.s.mk, form: sl.s.form || '', pf: sl.s.kind === 'mcq' ? null : sl.s.pref, sl })), cells, cuAllow(p, chs)).forEach((x) => { x.sl.ci = x.ci; x.sl.lv = x.lv; }); }
// ----- الفحص قبل التوليد -----
const cuQn = (p, rows) => { let n = 0; const at = []; const seen = {}; const mp = cuLv(p) === 'mp'; rows.forEach((r, i) => { if (p.subject === 'math' && seen[r.k] != null) at.push(seen[r.k]); else if (r.k === 'essay' && i && rows[i - 1].k === 'essay') at.push(n); else { at.push(++n); seen[r.k] = n; if (mp && r.k === 'word') n += r.n - 1; } }); return { n, at }; };
function cuCheck(p, chs) {
  const cu = cuOf(p); const e = []; const w = []; if (!cu) return { e: ['أضف نوعًا واحدًا من الأسئلة على الأقل.'], w, lv: null };
  const cap = cuCap(p, chs); const s = cuSum(cu.rows); const d = cuR2(cu.t - s); const items = cu.rows.reduce((a, r) => a + r.n, 0);
  if (d) e.push(`المجموع ${cuN(s)} / ${cuN(cu.t)} — ${d > 0 ? 'أضف' : 'أنقص'} ${mDeg(Math.abs(d))}.`);
  if (!chs.length) e.push('اختر فصلًا واحدًا على الأقل.');
  else {
    const byK = {}; cu.rows.forEach((r) => { byK[r.k] = (byK[r.k] || 0) + r.n; });
    Object.keys(byK).forEach((k) => { const m = cap.k[k] ?? 0; if (!m) e.push(`«${CU_K[k].t}» غير متاح في الدروس المختارة: احذفه أو غيّر نوعه.`); else if (byK[k] > m) e.push(`«${CU_K[k].t}»: الدروس المختارة تكفي ${ARD(m)} فقرة بلا تكرار، والمطلوب ${ARD(byK[k])}.`); });
    if (cap.f) { const byF = {}; cu.rows.filter((r) => r.k === 'essay').forEach((r) => { byF[r.f] = (byF[r.f] || 0) + r.n; }); Object.keys(byF).forEach((f) => { if (!cap.f[f]) e.push(`المقالي «${CU_F[f] || f}» غير متاح في الدروس المختارة: غيّر نوعه.`); else if (byF[f] > cap.f[f]) e.push(`المقالي «${CU_F[f]}»: الدروس المختارة تكفي ${ARD(cap.f[f])} فقط.`); }); }
    if (items > cap.tot) e.push(`عدد الفقرات ${ARD(items)}، والدروس المختارة تكفي ${ARD(cap.tot)} بلا تكرار: أضف دروسًا، أو قلّل العدد وارفع درجة الفقرة.`);
    if (cu.ch && cu.ch !== 'eq') { const x = cuR2(chs.reduce((a, c) => a + (+cu.ch[c.n] || 0), 0)); if (x !== cu.t) e.push(`مجموع درجات الفصول ${cuN(x)} وليس ${cuN(cu.t)} (في «خيارات متقدمة»).`); }
  }
  if (cuQn(p, cu.rows).n > 7) e.push('أكثر عدد للأسئلة في الورقة سبعة: ادمج بعض الأنواع أو احذفها.');
  let lv = null;
  if (!e.length) {
    const cells = cuCells(chs, cu); const S = cuAlloc(cuSlots(cu), cells, cuAllow(p, chs)); const L = MLV.map((l) => [cells.filter((c) => c.lv === l).reduce((a, c) => a + c.req, 0), S.filter((x) => x.lv === l).reduce((a, x) => a + x.mk, 0)]); lv = L;
    const lim = Math.max(1.5, cu.t * 0.06); const bl = MLV.map((l, j) => (Math.abs(L[j][0] - L[j][1]) > lim ? `${MLVN[l]} ${cuN(L[j][1])} بدل ${cuN(Math.round(L[j][0]))}` : '')).filter(Boolean);
    const bc = chs.map((c, ci) => { const a = cells.filter((x) => x.ci === ci).reduce((z, x) => z + x.req, 0); const b = S.filter((x) => x.ci === ci).reduce((z, x) => z + x.mk, 0); return Math.abs(a - b) > lim ? `الفصل ${ARD(c.n)}: ${cuN(b)} بدل ${cuN(Math.round(a))}` : ''; }).filter(Boolean);
    if (bl.length || bc.length) w.push(`توزيعك يبتعد عن جدول المواصفات: ${[...bl, ...bc].join('، ')}. القرار لك، وفقرات أصغر درجة تقرّبه من الجدول.`);
    if (cuLv(p) === 'sx' && !perOf(p) && cu.t === 40) { const q = (k) => cu.rows.filter((r) => r.k === k).reduce((a, r) => a + r.n, 0); if (q('mcq') !== 20 || q('tf') !== 16 || q('match') !== 10 || q('essay') !== 2) w.push('الجدول المعتمد لهذا المقرر: اختيار ٢٠ · صح وخطأ ١٦ (بنصف درجة) · توصيل ١٠ · مقالي ٢. وتوزيعك مختلف عنه، والقرار لك.'); }
  }
  return { e, w, lv, cap, items };
}
const cuOk = (p, chs) => { if (!p.cu) return true; const c = cuCheck(p, chs); if (!c.e.length) return true; toast(c.e[0], 6500); const b = $('cuPan'); if (b) b.scrollIntoView({ block: 'center' }); return false; };
// ----- الواجهة -----
let CU_ADV = false; let CU_SAVE = false; let CU_BUSY = false;
const cuOther = (t) => ![40, 20, 10].includes(t);
let CU_OTH = false;
function cuUI() {
  const box = $('cuBox'); if (!box || CU_BUSY) return; CU_BUSY = true;
  try {
    const p = prefs(); const lv = cuLv(p); box.hidden = !lv; const on = !!lv && !!p.cu; const was = document.body.classList.contains('cuon'); document.body.classList.toggle('cuon', on);
    $('cuOn').querySelectorAll('button').forEach((b) => b.classList.toggle('on', (b.dataset.v === '1') === on)); $('cuPan').hidden = !on;
    const mh = $('mathHint'); const hh = document.querySelector('#mchsWrap .hint');
    if (!on) { if (was) { if (mh && mh.dataset.cu0) { mh.firstChild.nodeValue = mh.dataset.cu0; delete mh.dataset.cu0; } try { mtHint(); perUI(); } catch (e) {} } return; }
    const tx = 'نموذج مخصص: عدد الأسئلة وأنواعها ودرجاتها وترتيبها من اختيارك في الأعلى. كل فقرة مرتبطة بدرس وهدف ومستوى، وكل إجابة تُراجَع مرة ثانية. '; if (mh && mh.firstChild.nodeValue !== tx) { mh.dataset.cu0 = mh.firstChild.nodeValue; mh.firstChild.nodeValue = tx; }
    if (hh) hh.textContent = 'تُوزَّع درجات نموذجك على الفصول المحددة بنسبة حصصها، ثم على مستويات المعرفة والتطبيق والاستدلال — ويمكنك تغيير درجات الفصول من «خيارات متقدمة».';
    const chs = selectedChapters(); const S = cuCur(p);
    if (p.subject === 'sc' && scHasBank(p) && !scBankOf(p)) { const k = scKey(p); scPackLoad(scPackOf(k)).then((ok) => { if (ok && scKey(prefs()) === k) cuUI(); }); }
    if (S.ch === 'man' && chs.length) cuSeed(S, p);
    if (S.d && chs.length) S.rows = cuSuggest(p, S.t, cuCap(p, chs));
    cuPut(); cuDraw(prefs(), chs, S, lv);
  } catch (e) { console.error(e); } finally { CU_BUSY = false; }
}
function cuDraw(p, chs, S, lv) {
  const C = cuCheck(p, chs); const cap = C.cap || cuCap(p, chs); const avail = CU_KL[lv].filter((k) => cap.k[k] > 0); const opt = (l, v, f) => l.map((x) => `<option value="${x}"${String(x) === String(v) ? ' selected' : ''}>${f(x)}</option>`).join('');
  const wN = (x) => (x === 0.5 ? '½' : x === 1.5 ? '١½' : ARD(x)); const Q = cuQn(p, S.rows); const one = (k) => k !== 'essay'; const oth = CU_OTH || cuOther(S.t); const typed = new Set(S.rows.map((r) => r.k));
  const mx = (r) => { const m = r.k === 'essay' && cap.f ? Math.min(cap.k.essay, cap.f[r.f] || 1) : cap.k[r.k] || 1; return Math.max(1, m, r.n); };
  let h = `<div class="lbl2" style="margin-top:14px">الدرجة الكلية</div><div class="seg" id="cuT">${[40, 20, 10].map((t) => `<button type="button" data-t="${t}"${!oth && S.t === t ? ' class="on"' : ''}>${ARD(t)}</button>`).join('')}<button type="button" data-t="x"${oth ? ' class="on"' : ''}>أخرى</button>${oth ? `<input type="number" id="cuTx" inputmode="numeric" min="3" max="100" value="${S.t}" aria-label="الدرجة الكلية" style="width:92px">` : ''}</div><div class="lbl2" style="margin-top:14px">الأسئلة بالترتيب</div>`;
  h += S.rows.map((r, i) => `<div class="curow" data-i="${i}"><div class="cuh"><b class="cuq">س${ARD(Q.at[i])}</b><select data-f="k" aria-label="نوع السؤال">${opt(CU_KL[lv].filter((k) => k === r.k || (cap.k[k] > 0 && !(one(k) && typed.has(k)))), r.k, (k) => CU_K[k].t)}</select><span class="cub"><button type="button" data-a="up" aria-label="أعلى"${i ? '' : ' disabled'}>↑</button><button type="button" data-a="dn" aria-label="أسفل"${i < S.rows.length - 1 ? '' : ' disabled'}>↓</button><button type="button" data-a="rm" aria-label="حذف">✕</button></span></div>
    <div class="cul">${r.k === 'essay' && cap.f ? `<label>النوع <select data-f="f">${opt([...new Set([...Object.keys(cap.f), r.f])], r.f, (f) => CU_F[f] || f)}</select></label>` : ''}${CU_K[r.k].mx > 1 ? `<label>العدد <span class="mcst"><button type="button" data-a="-">−</button><select data-f="n">${opt(Array.from({ length: mx(r) }, (_, j) => j + 1), r.n, ARD)}</select><button type="button" data-a="+">+</button></span></label>` : ''}<label>${['diag', 'classify', 'order', 'word'].includes(r.k) ? 'درجة السؤال' : 'درجة الفقرة'} <select data-f="w">${opt(cuWs(r.k, p), r.w, wN)}</select></label><b class="cus">= ${cuN(r.n * r.w)}</b></div></div>`).join('');
  const add = avail.filter((k) => !(one(k) && typed.has(k)));
  if (add.length && S.rows.length < 9) h += `<div class="cua"><span class="muted">أضف:</span>${add.map((k) => `<button type="button" class="linkbtn" data-add="${k}">+ ${CU_K[k].t}</button>`).join('')}</div>`;
  if (p.subject === 'math' && S.rows.filter((r) => r.k === 'essay').length > 1) h += '<div class="muted" style="font-size:12.5px">صفوف «مقالي» تُجمع في سؤال واحد، ودرجة كل فقرة مكتوبة أمامها.</div>';
  const s = cuSum(S.rows); const bad = C.e.length;
  h += `<div class="mcsum ${bad ? 'no' : 'ok'}" id="cuSum">${bad ? C.e.map(esc).join('<br>') : `المجموع ${cuN(s)} / ${cuN(S.t)} ✓ · ${ARD(C.items)} فقرة`}</div>`;
  if (!bad && C.lv) h += `<div class="muted" style="font-size:12.5px;margin-top:6px">يقيس: ${MLV.map((l, j) => `${MLVN[l]} ${cuN(C.lv[j][1])}`).join(' · ')} (${p.cu.ch ? 'المستهدف' : 'جدول المواصفات'}: ${MLV.map((l, j) => cuN(Math.round(C.lv[j][0]))).join(' · ')})</div>`;
  h += C.w.map((x) => `<div class="cuw"><i class="fas fa-triangle-exclamation"></i> ${esc(x)}</div>`).join('');
  h += `<div class="cua" style="margin-top:10px">${s !== S.t ? '<button type="button" class="btn sec" data-b="fix"><i class="fas fa-wand-magic-sparkles"></i> اضبط المجموع تلقائيًا</button>' : ''}<button type="button" class="btn sec" data-b="pv"><i class="fas fa-file-lines"></i> معاينة شكل الورقة</button><button type="button" class="btn sec" data-b="rs"><i class="fas fa-rotate-left"></i> التوزيع المقترح</button><button type="button" class="btn sec" data-b="sv"><i class="fas fa-floppy-disk"></i> احفظ النموذج</button></div>`;
  if (CU_SAVE) h += '<div class="cua"><input type="text" id="cuNm" maxlength="40" placeholder="اسم النموذج، مثل: نموذجي للفترة" style="flex:1;min-width:180px"><button type="button" class="btn" data-b="svok">حفظ</button></div>';
  const mine = cuSt().sv.map((x, i) => ({ x, i })).filter(({ x }) => x.lv === lv);
  if (mine.length) h += `<div class="lbl2" style="margin-top:12px">نماذجي المحفوظة <small class="muted">(في هذا المتصفح)</small></div><div class="cua">${mine.map(({ x, i }) => `<span class="cum"><button type="button" class="linkbtn" data-ld="${i}">${esc(x.n)} (${cuN(x.t)})</button><button type="button" class="linkbtn" data-dl="${i}" aria-label="حذف النموذج">✕</button></span>`).join('')}</div>`;
  const cv = (S.cv || {})[cuGk(p)] || {};
  h += `<details id="cuAdv"${CU_ADV ? ' open' : ''}><summary>خيارات متقدمة</summary><label class="cuc">درجات الفصول <select id="cuCh">${opt(['', 'eq', 'man'], S.ch || '', (x) => ({ '': 'وفق جدول المواصفات', eq: 'بالتساوي بين الفصول', man: 'أحددها بنفسي' }[x]))}</select></label>${S.ch === 'man' ? chs.map((c) => `<label class="cuc"><span>الفصل ${ARD(c.n)}: ${esc(c.title)}</span><input type="number" inputmode="numeric" min="0" max="100" data-cv="${c.n}" value="${cv[c.n] ?? 0}" style="width:76px"></label>`).join('') : ''}</details>`;
  const ae = document.activeElement; const fid = ae && $('cuPan').contains(ae) && ae.id; $('cuPan').innerHTML = h; if (fid && $(fid) && fid !== 'cuNm') $(fid).focus();
}
// درجات الفصول التي يبدأ منها المعلم: من جدول المواصفات للفصول المختارة
function cuSeed(S, p) { const g = cuGk(p); S.cv = S.cv || {}; if (S.cv[g]) return; const chs = selectedChapters(); const c = mathCells(chs, S.t, 1); S.cv[g] = {}; chs.forEach((x, ci) => { S.cv[g][x.n] = c.filter((y) => y.ci === ci).reduce((a, y) => a + y.v, 0); }); }
function cuInit() {
  const box = $('cuBox'); if (!box) return;
  $('cuOn').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; cuSt().on[prefs().subject] = b.dataset.v === '1' ? 1 : 0; cuPut(); savePrefs(); if (b.dataset.v !== '1') { try { subjUI(); } catch (x) {} } };
  const pan = $('cuPan'); const cur = () => cuCur(prefs()); const done = (S) => { delete S.d; cuPut(); savePrefs(); };
  const setT = (S, t) => { if (t !== S.t) { S.t = t; delete S.cv; if (S.ch === 'man') cuSeed(S, prefs()); } }; // تغيّر المجموع: تُعاد درجات الفصول من الجدول
  const newRow = (k, S, p) => { const cap = cuCap(p, selectedChapters()); const ws = cuWs(k, p); const w = ['essay', 'word', 'add', 'sub', 'fill', 'classify', 'order'].includes(k) ? 2 : k === 'diag' ? ws[ws.length - 1] : 1; const used = new Set(S.rows.filter((r) => r.k === 'essay').map((r) => r.f)); const f = k === 'essay' && cap.f ? Object.keys(cap.f).find((x) => !used.has(x)) || Object.keys(cap.f)[0] : ''; const left = Math.floor((S.t - cuSum(S.rows)) / w); return { k, n: Math.max(1, Math.min(CU_K[k].mx > 3 ? 5 : 1, cap.k[k], left > 0 ? left : 1)), w, ...(f && { f }) }; };
  pan.addEventListener('click', (e) => {
    if (e.target.closest('summary')) CU_ADV = !$('cuAdv').open;
    const b = e.target.closest('button'); if (!b) return; const S = cur(); const p = prefs(); const D = b.dataset;
    if (D.t) { if (D.t === 'x') { CU_OTH = true; cuUI(); const x = $('cuTx'); if (x) { x.focus(); x.select(); } return; } CU_OTH = false; setT(S, +D.t); cuPut(); savePrefs(); return; }
    if (D.add) { const r = newRow(D.add, S, p); const j = r.k === 'essay' ? S.rows.map((x) => x.k).lastIndexOf('essay') : -1; if (j >= 0) S.rows.splice(j + 1, 0, r); else S.rows.push(r); done(S); return; }
    if (D.ld) { const x = cuSt().sv[+D.ld]; if (!x) return; setT(S, x.t); S.rows = x.rows.map((r) => ({ ...r })); CU_OTH = false; done(S); toast(`استُعمل نموذج «${x.n}».`); return; }
    if (D.dl) { const x = cuSt().sv[+D.dl]; if (x && confirm(`حذف نموذج «${x.n}» من المحفوظات؟`)) { cuSt().sv.splice(+D.dl, 1); cuPut(); cuUI(); } return; }
    if (D.b === 'fix') { S.rows = cuFix(S.rows, S.t, cuCap(p, selectedChapters())); done(S); if (cuSum(S.rows) !== S.t) toast('تعذّر الضبط التام بهذه الدرجات: غيّر درجة فقرة أو أضف نوعًا آخر.', 5000); return; }
    if (D.b === 'rs') { S.d = 1; delete S.ch; cuPut(); savePrefs(); return; }
    if (D.b === 'pv') return cuPreview();
    if (D.b === 'sv') { CU_SAVE = !CU_SAVE; cuUI(); if (CU_SAVE) $('cuNm').focus(); return; }
    if (D.b === 'svok') { const n = $('cuNm').value.trim(); if (!n) { toast('اكتب اسمًا للنموذج.'); return; } const L = cuSt().sv; const lv = cuLv(p); const o = { n, lv, t: S.t, rows: S.rows.map((r) => ({ ...r })) }; const j = L.findIndex((x) => x.lv === lv && x.n === n); if (j >= 0) L[j] = o; else L.push(o); CU_SAVE = false; cuPut(); cuUI(); toast(`حُفظ «${n}» في هذا المتصفح.`); return; }
    const i = +(b.closest('.curow') || { dataset: {} }).dataset.i; const r = S.rows[i]; if (!r) return;
    if (D.a === 'up' || D.a === 'dn') { const j = i + (D.a === 'up' ? -1 : 1); if (S.rows[j]) { [S.rows[i], S.rows[j]] = [S.rows[j], r]; done(S); } }
    else if (D.a === 'rm') { S.rows.splice(i, 1); done(S); }
    else if (D.a === '+') { const cap = cuCap(p, selectedChapters()); const m = r.k === 'essay' && cap.f ? Math.min(cap.k.essay, cap.f[r.f] || 0) : cap.k[r.k]; if (r.n < m) { r.n++; done(S); } else toast(`الدروس المختارة تكفي ${ARD(m)} فقط من هذا النوع بلا تكرار.`); }
    else if (D.a === '-') { if (r.n > 1) { r.n--; done(S); } }
  });
  pan.addEventListener('change', (e) => {
    const el = e.target; const S = cur(); const p = prefs();
    if (el.id === 'cuTx') { setT(S, Math.max(3, Math.min(100, Math.round(+el.value || 0)))); cuPut(); savePrefs(); return; }
    if (el.id === 'cuCh') { S.ch = el.value; if (!S.ch) delete S.ch; if (S.ch === 'man') cuSeed(S, p); cuPut(); savePrefs(); return; }
    if (el.dataset.cv) { S.cv[cuGk(p)][el.dataset.cv] = Math.max(0, Math.round(+el.value || 0)); cuPut(); savePrefs(); return; }
    const row = el.closest('.curow'); const r = row && S.rows[+row.dataset.i]; if (!r) return; const f = el.dataset.f;
    if (f === 'k') { const i = +row.dataset.i; const old = S.rows.splice(i, 1)[0]; const nr = newRow(el.value, S, p); if (CU_K[nr.k].mx > 3 && CU_K[old.k].mx > 3) { nr.n = Math.min(old.n, CU_K[nr.k].mx); if (cuWs(nr.k, p).includes(old.w)) nr.w = old.w; } S.rows.splice(i, 0, nr); } else if (f === 'f') r.f = el.value; else if (f) r[f] = +el.value;
    done(S);
  });
  $('mchs').addEventListener('change', () => setTimeout(cuUI, 0)); $('mchs').addEventListener('click', () => setTimeout(cuUI, 0)); $('mAll').addEventListener('click', () => setTimeout(cuUI, 0));
  for (const id of ['ptype', 'mgrade', 'sgrade', 'term', 'stageSeg', 'brickWall']) { $(id)?.addEventListener('click', () => setTimeout(cuUI, 0)); $(id)?.addEventListener('change', () => setTimeout(cuUI, 0)); }
  setTimeout(cuUI, 0);
}
// معاينة شكل الورقة بنصوص مؤقتة قبل التوليد
function cuPreview() {
  const p = prefs(); const cu = cuOf(p); if (!cu) { toast('أضف نوعًا واحدًا من الأسئلة على الأقل.'); return; } const chs = selectedChapters(); const ph = '…………………………………………'; const OP = ['الخيار الأول', 'الخيار الثاني', 'الخيار الثالث', 'الخيار الرابع'];
  const one = (k, mk, x = {}) => { const b = { kind: k, mk, ci: 0, ch: 0, lv: 'م', li: 0, lesson: '', obj: '', warn: false, ...x }; return k === 'mcq' ? { ...b, q: 'نص السؤال يظهر هنا ' + ph, stem: 'نص السؤال يظهر هنا ' + ph, options: OP.slice(0, x.nopts || 4), ans: 0 } : k === 'tf' ? { ...b, s: 'نص العبارة يظهر هنا ' + ph, ans: true } : k === 'match' ? { ...b, a: 'العمود (أ) ' + ph.slice(0, 8), b: 'العمود (ب) ' + ph.slice(0, 8) } : k === 'term' ? { ...b, s: 'جملة بها مصطلح علمي ..........', answer: 'مصطلح' } : k === 'fill' ? { ...b, q: 'أكمل ... ' + ph.slice(0, 8), answer: '' } : k === 'add' || k === 'sub' ? { ...b, kind: 'calc', op: k === 'add' ? '+' : '-', a: 48, b: 21, answer: k === 'add' ? 69 : 27 } : k === 'word' ? { ...b, q: 'مسألة لفظية تظهر هنا ' + ph, op: '+', a: 10, b: 5, answer: 15 } : { ...b, kind: 'essay', q: (k === 'essay' ? 'نص السؤال المقالي يظهر هنا ' : k === 'diag' ? 'رسم علمي يُرسم عند التوليد ' : k === 'order' ? 'عناصر للترتيب تظهر هنا ' : 'كلمات للتصنيف في جدول تظهر هنا ') + ph, ex: [], steps: [], answer: '', table: null }; };
  const sc = p.subject === 'sc'; const prim = !sc && isPrimP(p); let ex; let html = '';
  try {
    if (sc) {
      const Q = scLayout(p, chs).map((q, i) => ({ t: `السؤال ${AR_ORD[i] || ''}`, skill: q.skill, parts: q.parts.map((pt) => ({ kind: ['classify', 'order', 'diag'].includes(pt.kind) ? 'essay' : pt.kind, head: pt.head, nopts: pt.nopts, items: pt.items.map((x) => one(pt.kind, x.mk, { form: x.form || '', nopts: pt.nopts })) })) }));
      Q.forEach((q) => { q.mk = cuR2(q.parts.reduce((a, pt) => a + pt.items.reduce((b, x) => b + x.mk, 0), 0)); });
      ex = { v: 1, subj: 'sc', meta: { ...p, tmpl: 'sc', chs: [], form: 'A' }, sc: { Q }, bp: { cells: [] }, mcq: [], tf: [], essay: [] }; html = withForm(ex, () => scBody(false));
    } else {
      const L = cuSlots(cu).map((s) => ({ s: s.k, it: one(s.k, s.mk) })); const g = (...k) => L.filter((x) => k.includes(x.s)).map((x) => x.it);
      ex = { v: 1, subj: 'math', meta: { ...p, tmpl: 'math', chs: chs.map((c) => c.n), form: 'A' }, mcq: g('mcq'), tf: g('tf'), mt: g('match'), essay: g('essay', 'fill', 'add', 'sub', 'word'), bp: { custom: true } }; html = withForm(ex, () => mathBody(false));
    }
  } catch (e) { console.error(e); toast('تعذّر عرض معاينة الشكل.'); return; }
  const s = cuSum(cu.rows); return skelModal(s === cu.t ? '' : ` — المجموع ${cuN(s)} من ${cuN(cu.t)}`, html, `<div class="msheet${prim ? ' prim' : ''}">`, prim ? 'dbl' : 'one');
}
MT_CFG.cu = { ess: [], tf: 0, mt: 0 }; SC_TMPL.cu = 'نموذج مخصص من المعلم';

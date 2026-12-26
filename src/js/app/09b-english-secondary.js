// ===================== نماذج الإنجليزي للأول الثانوي (Mega Goal 1 — نموذج ١ إلى ٤) =====================
// نماذج الفصل الأول (٣٠ درجة) مستخرجة من نماذج الوزارة المرفقة. نُبقي شكل EXAM كما في القالب الوزاري
// (composition / reading / grammar / vocab) مع أنواع جديدة: reading.short، vocab.fill، vocab.opp، وتعبير حر composition.free.
// order = ترتيب الأسئلة في الورقة؛ comp = درجة التعبير؛ كل فقرة قواعد/مفردات = ½ درجة، وكل فقرة قراءة = درجة.
const MG = {
  mg1: { n: 1, order: ['reading', 'vocab', 'grammar', 'composition'], comp: 12, cg: 6, cmode: 'guided', rd: { mcq: 2, short: 2, tf: 2 }, gr: { mcq: 8, do: 4 }, vo: { fill: 4, match: 4, picture: 4 }, vOrd: ['fill', 'match', 'picture'] },
  mg2: { n: 2, order: ['composition', 'grammar', 'vocab', 'reading'], comp: 8, cg: 4, cmode: 'words', rd: { mcq: 2, short: 4, tf: 4 }, gr: { mcq: 6, do: 6 }, vo: { picture: 4, match: 4, odd: 2, opp: 2 }, vOrd: ['picture', 'match', 'odd', 'opp'] },
  mg3: { n: 3, order: ['composition', 'grammar', 'vocab', 'reading'], comp: 12, cg: 6, cmode: 'guided', rd: { tf: 6 }, gr: { mcq: 12 }, vo: { mcq: 12 }, vOrd: ['mcq'] },
  mg4: { n: 4, order: ['composition', 'vocab', 'grammar', 'reading'], comp: 12, cg: 6, cmode: 'words', rd: { short: 2, tf: 4 }, gr: { mcq: 12 }, vo: { mcq: 4, match: 4, fill: 4 }, vOrd: ['mcq', 'match', 'fill'] },
};
// الثاني الثانوي (Mega Goal 2): نموذج ١ (قراءة، مفردات، قواعد، تعبير)، نموذج ٢ (تعبير ١٢ بكلمات مساعدة، قراءة ½، قواعد، مفردات)، نموذج ٣ (على نسق Q1–Q4)
// الثالث الثانوي (Mega Goal 3): نموذج ١ (تعبير، قراءة، مفردات، قواعد بتوصيل الأزمنة)، نموذج ٢ (على نسق Q1–Q4)
// rw/gw = وزن الفقرة بالنصف درجة لكل نوع (الافتراضي: قراءة ٢ = درجة، قواعد ١ = ½)؛ wA/wB = حدّ كلمات التعبير الموجّه/الحر
Object.assign(MG, {
  mh1: { n: 1, order: ['reading', 'vocab', 'grammar', 'composition'], comp: 12, cg: 6, cmode: 'guided', rd: { short: 2, mcq: 1, tf: 3 }, gr: { mcq: 8, do: 4 }, vo: { fill: 4, match: 4, picture: 4 }, vOrd: ['fill', 'match', 'picture'] },
  mh2: { n: 2, order: ['composition', 'reading', 'grammar', 'vocab'], comp: 12, cg: 12, cmode: 'words', rd: { mcq: 8, tf: 4 }, rw: { mcq: 1, tf: 1 }, gr: { mcq: 12 }, vo: { mcq: 4, match: 8 }, vOrd: ['mcq', 'match'] },
  mh3: { n: 3, order: ['reading', 'grammar', 'vocab', 'composition'], comp: 12, cg: 6, cmode: 'words', rd: { tf: 6 }, gr: { mcq: 12 }, vo: { mcq: 12 }, vOrd: ['mcq'] },
  mi1: { n: 1, order: ['composition', 'reading', 'vocab', 'grammar'], comp: 12, cg: 6, cmode: 'words', wA: 90, wB: 70, rd: { mcq: 6 }, gr: { mcq: 4, tense: 4, do: 2 }, gw: { do: 2 }, vo: { fill: 4, match: 4, opp: 4 }, vOrd: ['fill', 'match', 'opp'], oppMatch: true },
});
MG.mi2 = { ...MG.mh3, n: 2 };
MG.mh4 = { ...MG.mg2, n: 4 }; // نموذج بصور (كنموذج ٢ الأول الثانوي) للثاني الثانوي
MG.mi3 = { ...MG.mh1, n: 3 }; MG.mi4 = { ...MG.mg2, n: 4 }; // نموذجان بصور للثالث الثانوي
// نموذج ٤٠ درجة (جدول مواصفات تعليم مكة المكرمة للثانوي، للفصلين): تعبير موجّه ٨ + حر ٨ · قراءة ٨ فقرات · قواعد ١٦ فقرة · مفردات ١٦ فقرة = ٤٢ فقرة
MG.mg5 = { n: 5, order: ['composition', 'reading', 'grammar', 'vocab'], comp: 16, cg: 8, cmode: 'guided', wA: 80, wB: 70, rd: { mcq: 4, short: 2, tf: 2 }, gr: { mcq: 10, do: 6 }, vo: { mcq: 4, fill: 4, match: 6, odd: 2 }, vOrd: ['mcq', 'fill', 'match', 'odd'] };
MG.mh5 = { ...MG.mg5 }; MG.mi5 = { ...MG.mg5, cmode: 'words', wA: 90, wB: 80 };
MG.mg5.n = MG.mh5.n = MG.mi5.n = 1;
// قالب التصحيح الآلي للمتوسط مكيَّفًا لجدول الثانوي: الشكل نفسه (autoBody/autoDocx)، والأقسام والدرجات وعدد الفقرات من الجدول، ولا إملاء
MG.mg6 = { n: 2, auto: true, order: ['grammar', 'vocab', 'reading', 'composition'], comp: 16, cg: 8, cmode: 'words', wA: 80, wB: 70, rd: { mcq: 4, tf: 4 }, gr: { mcq: 16 }, vo: { mcq: 6, match: 6, picture: 4 }, vOrd: ['mcq', 'match', 'picture'] };
MG.mh6 = { ...MG.mg6 }; MG.mi6 = { ...MG.mg6, wA: 90, wB: 80 };
const MG_GR = { mh6: 2, mi6: 3, mh5: 2, mi5: 3, mh1: 2, mh2: 2, mh3: 2, mh4: 2, mi1: 3, mi2: 3, mi3: 3, mi4: 3 }; // الصف لكل نموذج (غير المذكور = الأول الثانوي)
const mgGradeN = (m) => MG_GR[m && m.tmpl] || 1;
const MG_NAME = { composition: 'Writing', reading: 'Reading Comprehension', vocab: 'Vocabulary', grammar: 'Grammar' };
const MG_AR = { composition: 'التعبير', reading: 'القراءة', vocab: 'المفردات', grammar: 'القواعد' };
const isMgF = (f) => !!f && !isMathF(f) && isMgT(f.meta && f.meta.tmpl);
const mgSpec = (m) => { const s = MG[(m && m.tmpl)] || MG.mg1; return s.auto && m.cmode === 'wordbox' ? { ...s, cmode: 'wordbox' } : s; };
// درجات الأسئلة بترتيبها (للكليشة): من الاختبار، أو من النموذج قبل التوليد
const mgSecMk = (ex, m) => { const sp = mgSpec(m); if (ex) { const k = mgMarks(ex); return sp.order.map((x) => k[x]); } const n = (o) => Object.values(o || {}).reduce((a, b) => a + b, 0); return sp.order.map((x) => (x === 'composition' ? sp.comp : x === 'reading' ? n(sp.rd) : x === 'grammar' ? (n(sp.gr) + (sp.gw && sp.gw.do ? sp.gr.do : 0)) / 2 : n(sp.vo) / 2)); };
const mgHalf = (n) => n / 2;
// درجات الأقسام الفعلية (تتبع عدد الفقرات الموجودة فعلاً بعد الحذف والإضافة)
function mgMarks(E) {
  const sp = mgSpec(E.meta); const r = E.reading;
  const rw = sp.rw || {}; const gw = sp.gw || {};
  const mk = { composition: sp.comp, grammar: mgHalf((E.grammar || []).reduce((a, x) => a + (gw[x.kind] || 1), 0)), vocab: mgHalf((E.vocab || []).length), reading: r ? (r.mcq || []).length * (rw.mcq || 2) / 2 + (r.short || []).length + (r.tf || []).length * (rw.tf || 2) / 2 : 0 };
  mk.tot = sp.order.reduce((a, k) => a + mk[k], 0); return mk;
}
const mgRub = (sp) => (sp.comp - sp.cg === 8 ? 'ideas & organization (3) · grammar & vocabulary (3) · spelling & punctuation (1) · relevance (1).' : 'ideas & organization (2) · grammar & vocabulary (2) · spelling & punctuation (1) · relevance (1) — scaled to the section mark.');
const mgMk = (n) => (Number.isInteger(n) ? String(n) : String(n).replace('.', '٫'));

// شاشة التوليد: أقسام النموذج بترتيبها في الورقة مع درجة كل قسم
const MG_K = { composition: 'mgc', reading: 'mgr', grammar: 'mgg', vocab: 'mgv' };
function mgGvSecs(p) {
  const sp = mgSpec(p); const gw = sp.gw || {}; const rw = sp.rw || {}; const sum = (o, w) => Object.entries(o || {}).reduce((a, [k, n]) => a + n * ((w || {})[k] || 1), 0);
  const mk = { composition: sp.comp, grammar: sum(sp.gr, gw) / 2, vocab: sum(sp.vo) / 2, reading: ((sp.rd.mcq || 0) * (rw.mcq || 2) + (sp.rd.tf || 0) * (rw.tf || 2)) / 2 + (sp.rd.short || 0) };
  const meta = { composition: ['التعبير', 'Composition', 'fa-pen-nib'], reading: ['القراءة', 'Reading', 'fa-book-open'], grammar: ['القواعد', 'Grammar', 'fa-spell-check'], vocab: ['المفردات', 'Vocabulary', 'fa-language'] };
  sp.order.forEach((k) => { const n = mk[k]; SEC_META[MG_K[k]] = [meta[k][0], `${meta[k][1]} · ${mgMk(n)} ${n > 10 ? 'درجة' : 'درجات'}`, meta[k][2]]; });
  SEC_META.mgf = ['المراجعة النهائية', 'مراجع مستقل يقرأ الورقة كاملة', 'fa-clipboard-check'];
  return [...sp.order.map((k) => MG_K[k]), 'mgf'];
}
const mgGvSt = (st) => ({ mgc: st.composition, mgr: st.reading, mgg: st.grammar, mgv: st.vocab, mgf: st.final, txt: { mgf: st.ftxt } });

// ----- مخطط الأسئلة -----
function buildBlueprintMG(units, p, exclude) {
  p = p || (EXAM ? EXAM.meta : prefs()); const sp = mgSpec(p);
  const gKinds = ['mcq', 'tense', 'do'].flatMap((k) => Array(sp.gr[k] || 0).fill(k));
  const g = roundRobin(units, (u) => u.grammar, gKinds.length);
  const grammar = g.map((s, i) => ({ ...s, kind: gKinds[i] || 'mcq' }));
  const used = new Set(exclude || []); const recentW = recentWords(p.grade);
  const rr = (us, listOf, n) => { const u2 = new Set([...used, ...recentW]); const a = roundRobin(us, listOf, n, u2); a.forEach((x) => used.add(x.target.toLowerCase())); if (a.length < n) { const b = roundRobin(us, listOf, n - a.length, used); return a.concat(b); } return a; };
  let kinds = sp.vOrd.flatMap((k) => Array(sp.vo[k] || 0).fill(k));
  let nPic = kinds.filter((k) => k === 'picture').length;
  PIC_GRADE = p.grade;
  // الصور: الأولوية لكلمات لها صورة في المكتبة، ثم الكلمات المحسوسة (يرفع المعلم صورتها من الكتاب)
  let pw = nPic ? rr(units, (u) => u.vocab.filter((w) => picW(w)), nPic) : [];
  // قالب التصحيح الآلي: لا صورة ناقصة ولا من خارج الوحدات؛ ما لا صورة له يصبح توصيلًا بالمعنى
  if (sp.auto && pw.length < nPic) { if (pw.length < 3) pw = []; const d = nPic - pw.length; nPic = pw.length; kinds = sp.vOrd.flatMap((k) => Array((sp.vo[k] || 0) + (k === 'match' ? d : k === 'picture' ? -d : 0)).fill(k)); }
  if (pw.length < nPic) pw = pw.concat(roundRobin(units, (u) => u.vocab.filter((w) => PICTURABLE.has(w.toLowerCase()) && /^[a-z ]+$/i.test(w)), nPic - pw.length, used));
  if (pw.length < nPic) pw = pw.concat(roundRobin(C[p.grade].units, (u) => u.vocab.filter((w) => PICTURABLE.has(w.toLowerCase())), nPic - pw.length, used));
  const single = (u) => u.vocab.filter((w) => /^[a-z]+(?: [a-z]+)?$/i.test(w));
  const vw = rr(units, single, kinds.length - nPic);
  let pi = 0, oi = 0;
  const vocab = kinds.map((k) => ({ ...(k === 'picture' ? (pw[pi++] || vw[oi++ % Math.max(1, vw.length)]) : (vw[oi++] || vw[0])), kind: k }));
  const lastR = new Set(histFor(p.grade).slice(0, 2).map((h) => h.ru)); const lastC = new Set(histFor(p.grade).slice(0, 2).map((h) => h.cu));
  const order = shuffle(units).sort((a, b) => (lastR.has(a.u) ? 1 : 0) - (lastR.has(b.u) ? 1 : 0));
  if (order.length > 2 && lastC.has(order[1].u)) { const k = order.findIndex((u, i) => i > 1 && !lastC.has(u.u)); if (k > 1) [order[1], order[k]] = [order[k], order[1]]; }
  const ru = order[0]; const cu = order[1] || order[0];
  return {
    grammar, vocab, spelling: [],
    reading: { kind: 'reading', unit: ru.u, unitTitle: ru.title, target: ru.reading, words: shuffle(ru.vocab) },
    composition: { kind: 'composition', unit: cu.u, unitTitle: cu.title, target: cu.writing, words: shuffle(cu.vocab), topics: (cu.topics || []).slice(0, 2) },
  };
}

// ----- التوليد -----
const mgRMix = (sp) => ({ mcq: sp.rd.mcq || 0, short: sp.rd.short || 0, tf: sp.rd.tf || 0 });
const mgReadWords = (p) => Math.min(190, Math.max(140, (readingWords(p.diff) || 120) + 30));
function mgNormReading(d, spec, sp) {
  const r = mgSpec(sp.meta || sp); const rd = r.rd;
  const mcq = (d?.mcq || []).slice(0, rd.mcq || 0).map((q) => normMCQ({ ...q, stem: q.q }, {}));
  const short = (d?.short || []).slice(0, rd.short || 0).map((q) => ({ q: norm(q.q), a: norm(q.a) }));
  const tf = (d?.tf || []).slice(0, rd.tf || 0).map((t) => ({ s: norm(t.s), ans: t.answer === true || String(t.answer).toLowerCase() === 'true' }));
  let paras;
  if (Array.isArray(d?.paragraphs)) paras = d.paragraphs.map(norm).filter(Boolean);
  else paras = String(d?.passage || '').split(/\n+/).map(norm).filter(Boolean);
  return { ...spec, title: norm(d?.title), passage: paras.join('\n'), numbered: false, mcq, short, tf, warn: mcq.length < (rd.mcq || 0) || short.length < (rd.short || 0) || tf.length < (rd.tf || 0) || mcq.some((q) => q.warn) };
}
// الجزء الحر من التعبير: موضوعان من مواضيع الوحدة (يعدلهما المعلم)
function mgFree(spec) { const t = (spec && spec.topics) || []; return [t[0] || 'My favorite place', t[1] || 'My hobby']; }
function mgNormComp(d, spec, p) {
  const sp = mgSpec(p); const c = normComposition(d, spec);
  if (sp.cmode === 'words' && c.mode === 'words') c.words = (c.words || []).slice(0, 10);
  c.free = mgFree(spec); return c;
}
// الإجابة النموذجية بطول المطلوب من الطالب (٨٠/٩٠ كلمة): يُذكر الطول في الهدف، وإن قصرت أُعيد التوليد مرة
async function mgComp(spec, ctx, p) {
  const sp = mgSpec(p); const min = sp.wA || 80; const wc = (c) => String((c && c.model) || '').split(/\s+/).filter(Boolean).length; let best = null;
  const sp2 = { ...spec, target: String(spec.target || '').slice(0, 60) + `. IMPORTANT: the model answer must have ${min + 10}-${min + 25} words (7-9 sentences)` };
  for (let k = 0; k < 2; k++) { const r = await callSection('composition', [sp2], ctx, p); const c = { ...mgNormComp(r.data, spec, p), target: spec.target }; if (!best || wc(c) > wc(best)) best = c; if (wc(best) >= min) break; }
  return best;
}
// القراءة: تُراجَع مفاتيح الصح والخطأ على النص، وإن ثبت خطأ أُعيد القسم مرة، وما بقي يُعلَّم
async function mgRead(spec, ctx, p) {
  let rd = null, bad = [], nm = [];
  for (let k = 0; k < 2; k++) { const r = await callSection('reading', [spec], ctx, p); rd = mgNormReading(r.data, spec, p); nm = rdNames(rd); bad = nm.length ? [] : await tfReview(rd, p); if (!bad.length && !nm.length) return rd; }
  rd.warn = true; rd.why = nm.length ? 'في الأسئلة اسم لم يرد في النص: ' + nm.join('، ') : 'تحقّق من مفتاح عبارات الصح والخطأ: ' + bad.map((i) => i + 1).join('، '); return rd;
}
// ----- المراجع النهائي: نموذج أقوى يقرأ الورقة كاملة مرة، ويُستبدل ما يرفضه ثم يُراجَع البديل -----
// طلب واحد بلا إعادة ولا نسخة ثانية (حصة النموذج محدودة). null = المراجع غير متاح الآن
async function finAsk(lines, passage, p) {
  const body = { section: 'english_final', grade: C[p.grade].name, term: p.term, items: [], ctx: { review: lines, passage: passage || '' } };
  try {
    const r = await Promise.race([sb.functions.invoke('exam-generate', { body }), new Promise((z) => setTimeout(() => z(null), 68000))]);
    if (!r || r.error || !r.data || r.data.failed || !Array.isArray(r.data.items)) return null;
    return new Map(r.data.items.map((x) => [x.id, norm(x.why)]));
  } catch { return null; }
}
const finMC = (id, x, tag) => `${id}) [${tag}] ${x.stem} || options: ${x.options.join(' | ')} || key: ${x.options[x.ans]}`;
function finLine(id, x, box) {
  if (x.kind === 'do') return `${id}) [do as shown: ${x.instruction}] ${x.sentence} || key: ${x.answer}`;
  if (x.kind === 'odd') return `${id}) [odd one out] ${x.options.join(' | ')} || key: ${x.options[x.ans]}`;
  if (x.kind === 'fill') return `${id}) [fill from the word box] ${x.stem} || options: ${box.join(' | ')} || key: ${x.options[x.ans]}`;
  return x.kind === 'mcq' ? finMC(id, x, 'choose') : '';
}
const finRead = (rd) => (rd ? [...(rd.mcq || []).map((x, i) => finMC('m' + i, x, 'reading')), ...(rd.tf || []).map((x, i) => `t${i}) [reading true/false] ${x.s} || key: ${x.ans ? 'True' : 'False'}`), ...(rd.short || []).map((x, i) => `s${i}) [reading short answer] ${x.q} || key: ${x.a}`)] : []);
const finBad = (m) => [...m.keys()].filter((k) => /^[mts]/.test(k));
async function mgFinal(ex, p, say) {
  const T = { g: 'grammar', v: 'vocab' }; const boxOf = () => ex.vocab.filter((x) => x.kind === 'fill').map((x) => x.options[x.ans]);
  try {
    say('مراجع مستقل يحلّ الورقة كاملة ويتحقق من كل إجابة…');
    const box = boxOf();
    const L = [...ex.grammar.map((x, i) => finLine('g' + i, x, box)), ...ex.vocab.map((x, i) => finLine('v' + i, x, box)), ...finRead(ex.reading)].filter(Boolean);
    const no = await finAsk(L, ex.reading && ex.reading.passage, p); if (!no) { ex.fin = 'off'; return; }
    ex.fin = 'ok'; ex.finN = no.size; if (!no.size) return;
    say('يستبدل ما لم يجتز المراجعة، ثم يراجع البديل…');
    // بديلان لكل فقرة مرفوضة، ويُعتمد أول ما يجتاز القواعد البرمجية والمراجع معًا
    const cand = {}; let rd2 = null; const rb = finBad(no);
    const okP = (x, k) => x && !x.warn && !ambigPrep(x) && !enDoOff(x) && !(k === 'v' && vocabBad(x, p.grade).length);
    await Promise.all([...['g', 'v'].map(async (k) => {
      const ids = [...no.keys()].filter((id) => id[0] === k && ex[T[k]][+id.slice(1)]); if (!ids.length) return;
      const sp = ids.flatMap((id) => { const o = ex[T[k]][+id.slice(1)]; const s = { kind: o.kind, unit: o.unit, unitTitle: o.unitTitle, target: o.target, words: o.words }; return [s, s]; });
      const old = ids.map((id) => { const o = ex[T[k]][+id.slice(1)]; return o.stem || o.sentence; }).filter(Boolean);
      try { const r = await callSection(T[k], sp, old.length ? { avoid: old } : {}, p); ids.forEach((id, j) => { cand[id] = [0, 1].map((n) => (k === 'g' ? normGrammar : normVocab)((r.items || [])[j * 2 + n], sp[j * 2 + n])).filter((x) => okP(x, k)); }); } catch { /* يبقى الأصل ويُعلَّم */ }
    }), (async () => {
      if (!rb.length) return; const o = ex.reading; const sp = mgSpec(p);
      try { const r = await callSection('reading', [{ kind: 'reading', unit: o.unit, unitTitle: o.unitTitle, target: o.target, words: o.words }], { words: mgReadWords(p), rmix: mgRMix(sp), avoid: [o.title] }, p); const n = mgNormReading(r.data, { kind: 'reading', unit: o.unit, unitTitle: o.unitTitle, target: o.target, words: o.words }, p); if (!n.warn && !rdNames(n).length) rd2 = n; } catch { /* يبقى الأصل */ }
    })()]);
    const L2 = [...Object.entries(cand).flatMap(([id, c]) => c.map((x, n) => finLine(id + 'ab'[n], x, x.kind === 'fill' ? box.map((w) => (w === ex.vocab[+id.slice(1)].options[ex.vocab[+id.slice(1)].ans] ? x.options[x.ans] : w)) : box))), ...finRead(rd2)];
    let no2 = L2.length ? await finAsk(L2, rd2 && rd2.passage, p) : new Map();
    if (!no2) { // تعذّر المراجع في الجولة الثانية: مراجعة الأداة المعتادة للبدائل
      no2 = new Map(); const all = Object.entries(cand).flatMap(([id, c]) => c.map((x, n) => [id + 'ab'[n], x]));
      for (const k of ['g', 'v']) { const l = all.filter(([id]) => id[0] === k); if (l.length) { const ok = await grammarReview(l.map((x) => x[1]), p, k === 'v' ? 'vocab' : undefined); l.forEach(([id], j) => { if (!ok[j]) no2.set(id, ''); }); } }
      if (rd2) (await tfReview(rd2, p)).forEach((i) => no2.set('t' + i, ''));
    }
    const mark = (x, w) => { x.warn = true; x.why = 'تحقّق: ' + (w || 'لم يجتز المراجعة النهائية'); };
    for (const [id, w] of no) {
      const k = T[id[0]]; if (!k) continue; const i = +id.slice(1); if (!ex[k][i]) continue;
      const n = (cand[id] || []).findIndex((_, j) => !no2.has(id + 'ab'[j]));
      if (n >= 0) ex[k][i] = cand[id][n]; else mark(ex[k][i], w);
    }
    if (rb.length) { const b2 = finBad(no2); if (rd2 && b2.length < rb.length) ex.reading = rd2; const cur = ex.reading === rd2 ? [b2, no2] : [rb, no]; if (cur[0].length) mark(ex.reading, cur[0].map((id) => `${{ m: 'الاختيار', t: 'الصح والخطأ', s: 'الإجابة القصيرة' }[id[0]]} ${ARD(+id.slice(1) + 1)}: ${cur[1].get(id) || 'راجع المفتاح'}`).join('؛ ')); }
  } catch { if (!ex.fin) ex.fin = 'off'; } // تعذّر المراجعة النهائية لا يُسقط الاختبار
}
async function runMG(ex, bp, units, avoid, onProg) {
  const p = ex.meta; const sp = mgSpec(p); const grammarCtx = units.flatMap((u) => u.grammar).join('; ');
  GEN_META = p; const av = (k) => (avoid && avoid[k] && avoid[k].length ? { avoid: avoid[k] } : {});
  const st = { composition: '', reading: '', grammar: '', vocab: '', spelling: 'ok', final: 'wait' }; onProg && onProg(st);
  const jobs = {
    composition: () => (sp.cmode === 'wordbox') ? genCloze(bp.composition, { mode: 'wordbox', nwords: 0, nblanks: 8, ...av('composition') }, p, 8).then((c) => { ex.composition = { ...c, free: mgFree(bp.composition) }; }) : mgComp(bp.composition, { mode: sp.cmode, nwords: sp.cmode === 'words' ? 8 : 0, ...av('composition') }, p).then((c) => { ex.composition = c; }),
    reading: () => mgRead(bp.reading, { words: mgReadWords(p), grammar: grammarCtx, rmix: mgRMix(sp), ...av('reading') }, p).then((r) => { ex.reading = r; }),
    grammar: () => callSection('grammar', bp.grammar, av('grammar'), p).then((r) => checkGrammar(bp.grammar.map((s, i) => normGrammar((r.items || [])[i], s)), p, () => { st.grammar = 'rev'; onProg && onProg(st); })).then((l) => { ex.grammar = l; }),
    vocab: () => callSection('vocab', bp.vocab, av('vocab'), p).then((r) => checkVocab(bp.vocab.map((s, i) => normVocab((r.items || [])[i], s)), p)).then((l) => { ex.vocab = l; }),
  };
  const errors = [];
  await Promise.all(Object.entries(jobs).map(async ([k, fn]) => {
    for (let attempt = 0; attempt < 2; attempt++) {
      try { await fn(); st[k] = 'ok'; onProg && onProg(st); return; } catch (e) { if (attempt === 1) { st[k] = 'err'; onProg && onProg(st); errors.push(e.message); } }
    }
  }));
  st.final = ''; onProg && onProg(st); await mgFinal(ex, p, (t) => { st.ftxt = t; onProg && onProg(st); }); st.final = 'ok'; onProg && onProg(st);
  GEN_META = null; return errors;
}
// إعادة توليد قسم أو فقرة (نماذج الثانوي)
async function mgRegen(section, idx) {
  const p = EXAM.meta; const sp = mgSpec(p); const units = C[p.grade].units.filter((u) => p.units.includes(u.u));
  const host = idx != null ? document.querySelector(`.it[data-sec="${section}"][data-i="${idx}"], .pc[data-i="${idx}"]`) : $('sec-' + section);
  rgBusy(host); GEN_META = p;
  try {
    if (section === 'reading' || section === 'composition') {
      const cur = EXAM[section]; const bp = EXAM.bp || buildBlueprintMG(units, p);
      const spec = cur ? { kind: section, unit: cur.unit, unitTitle: cur.unitTitle, target: cur.target, words: cur.words, topics: cur.free } : bp[section];
      if (section === 'composition' && sp.cmode === 'wordbox') { const keep = cur && cur.free; EXAM.composition = { ...(await genCloze(spec, { mode: 'wordbox', nwords: 0, nblanks: 8 }, p, 8)), free: keep || mgFree(spec) }; patApply(EXAM, true); saveDraft(); renderEditor(); GEN_META = null; return; }
      if (section === 'reading') EXAM.reading = await mgRead(spec, { words: mgReadWords(p), grammar: units.flatMap((u) => u.grammar).join('; '), rmix: mgRMix(sp) }, p);
      else { const keep = cur && cur.free; EXAM.composition = await mgComp({ ...spec, topics: keep }, { mode: sp.cmode, nwords: sp.cmode === 'words' ? 8 : 0 }, p); if (keep) EXAM.composition.free = keep; }
    } else {
      const f = section === 'grammar' ? normGrammar : normVocab;
      const all = EXAM[section] || []; const bpl = (EXAM.bp || buildBlueprintMG(units, p))[section];
      const src = idx == null ? (all.length ? all : bpl) : [all[idx]];
      const specs = src.map(({ kind, unit, unitTitle, target, words }) => ({ kind, unit, unitTitle, target, words }));
      const r = await callSection(section, specs, {}, p);
      let fresh = specs.map((s, i) => { const n = f((r.items || [])[i], s); const o = idx == null ? all[i] : all[idx]; if (o?.img && !o.lib && s.kind === 'picture') { n.img = o.img; n.word = o.word; n.lib = false; } return n; });
      fresh = section === 'grammar' ? await checkGrammar(fresh, p) : await checkVocab(fresh, p);
      if (idx == null) EXAM[section] = fresh; else EXAM[section][idx] = fresh[0];
    }
    patApply(EXAM, true); saveDraft(); renderEditor();
  } catch (e) { toast(e.message); host?.classList.remove('busy'); }
  GEN_META = null;
}

// ----- المحرر -----
function mgEditor() {
  const E = EXAM; const sp = mgSpec(E.meta); const mk = mgMarks(E); const none = '<div class="muted">لم يُولَّد — اضغط «↻ القسم».</div>';
  const cards = {};
  // التعبير
  const c = E.composition; let ci = none;
  if (c) {
    ci = `<div class="row" style="margin-bottom:6px">${tagOf(c)}</div>${sp.comp > sp.cg ? `<div class="sub">أ) التعبير الموجّه (${mgMk(sp.cg)} درجات)</div>` : ''}`;
    if (c.mode === 'words') ci += `<label class="f">الموضوع: Write a paragraph about (...)${inp('composition.title', c.title)}</label>
      <label class="f" style="margin-top:6px">الكلمات المساعدة (افصل بينها بفاصلة)<input type="text" class="en" data-words="1" value="${esc((c.words || []).join(', '))}"></label>`;
    else if (c.mode === 'wordbox') ci += `<label class="f">العنوان${inp('composition.title', c.title)}</label><label class="f" style="margin-top:8px">الفقرة (الفراغ = ____)${area('composition.paragraph', c.paragraph, 4)}</label><div class="sub">كلمات الصندوق (بالترتيب الصحيح)</div><div class="opts">${(c.answers || []).map((a, i) => `<div class="opt">${inp(`composition.answers.${i}`, a)}</div>`).join('')}</div>${c.warn ? `<div class="muted" style="color:var(--warn);margin-top:6px">⚠ ${esc(c.why || 'راجع الفقرة')}</div>` : ''}`;
    else ci += `<div class="two" style="direction:rtl"><label class="f">العنوان${inp('composition.title', c.title)}</label><label class="f">التعليمات${inp('composition.instructions', c.instructions)}</label></div><div class="sub">الأسئلة الموجّهة</div>${(c.questions || []).map((q, i) => `<div style="margin-bottom:6px">${inp(`composition.questions.${i}`, q)}</div>`).join('')}`;
    ci += `${c.mode === 'wordbox' ? '' : `<label class="f" style="margin-top:6px">نموذج إجابة (يظهر في نموذج الإجابة فقط)${area('composition.model', c.model, 3)}</label>`}
      ${sp.comp > sp.cg ? `<div class="sub">ب) التعبير الحر (${mgMk(sp.comp - sp.cg)} درجات) — موضوعان يختار الطالب أحدهما</div>${(c.free || []).map((t, i) => `<div style="margin-bottom:6px">${inp(`composition.free.${i}`, t)}</div>`).join('')}` : ''}`;
  }
  cards.composition = secCard('composition', 'التعبير — Writing', mk.composition, ci);
  // القراءة
  const r = E.reading; let ri = none;
  if (r) {
    ri = `<div class="row" style="margin-bottom:6px">${tagOf(r)}</div><label class="f">العنوان${inp('reading.title', r.title)}</label><label class="f" style="margin-top:6px">النص (كل سطر هنا = فقرة)${area('reading.passage', r.passage, 8)}</label>`;
    if ((r.mcq || []).length) ri += `<div class="sub">اختيار من متعدد — اختر الدائرة عند الإجابة الصحيحة</div>${r.mcq.map((q, i) => `<div class="it${q.warn ? ' warn' : ''}">${inp(`reading.mcq.${i}.stem`, q.stem)}${optsHTML(`reading.mcq.${i}`, q, 'rq' + i)}</div>`).join('')}`;
    if ((r.short || []).length) ri += `<div class="sub">أسئلة بإجابة قصيرة (السؤال ثم الإجابة النموذجية)</div>${r.short.map((q, i) => `<div class="it"><div class="two"><div>${inp(`reading.short.${i}.q`, q.q, 'Question')}</div><div>${inp(`reading.short.${i}.a`, q.a, 'Answer')}</div></div></div>`).join('')}`;
    if ((r.tf || []).length) ri += `<div class="sub">صح أو خطأ</div>${r.tf.map((t, i) => `<div class="it tf">${inp(`reading.tf.${i}.s`, t.s)}<div class="seg" data-tf="${i}"><button class="${t.ans ? 'on' : ''}" data-v="1">T</button><button class="${t.ans ? '' : 'on'}" data-v="0">F</button></div></div>`).join('')}`;
    if (r.warn && !r.why) ri += '<div class="muted" style="color:var(--warn);margin-top:6px">⚠ عدد الأسئلة أقل من المطلوب — اضغط «↻ القسم» أو أضف الأسئلة يدوياً.</div>';
  }
  cards.reading = secCard('reading', 'القراءة — Reading Comprehension', mk.reading, ri);
  // القواعد
  let gi = '';
  if (!E.grammar.length) gi = none;
  else {
    if (E.grammar.some((x) => x.kind === 'mcq')) gi += '<div class="sub">اختيار من متعدد (½ لكل فقرة)</div>';
    E.grammar.forEach((it, i) => { if (it.kind === 'mcq') gi += `<div class="it${it.warn ? ' warn' : ''}" data-sec="grammar" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('grammar', i)}</div>${inp(`grammar.${i}.stem`, it.stem)}${optsHTML(`grammar.${i}`, it, 'g' + i)}</div>`; });
    if (E.grammar.some((x) => x.kind === 'tense')) gi += '<div class="sub">توصيل الزمن بمثاله (½ لكل فقرة) — الزمن ثم جملة مثال عليه (تُخلط الأمثلة تلقائياً)</div>';
    E.grammar.forEach((it, i) => { if (it.kind === 'tense') gi += `<div class="it${it.warn ? ' warn' : ''}" data-sec="grammar" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('grammar', i)}</div><div class="two"><div>${inp(`grammar.${i}.tense`, it.tense, 'Tense')}</div><div>${inp(`grammar.${i}.example`, it.example, 'Example')}</div></div></div>`; });
    if (E.grammar.some((x) => x.kind === 'do')) gi += `<div class="sub">افعل كما هو مطلوب (${(sp.gw && sp.gw.do) > 1 ? 'درجة' : '½'} لكل فقرة)</div>`;
    E.grammar.forEach((it, i) => { if (it.kind === 'do') gi += `<div class="it${it.warn ? ' warn' : ''}" data-sec="grammar" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('grammar', i)}</div><div class="two"><div>${inp(`grammar.${i}.sentence`, it.sentence, 'Sentence')}</div><div>${inp(`grammar.${i}.instruction`, it.instruction, 'Instruction')}</div></div><div style="margin-top:6px"><span class="muted">الإجابة:</span> ${inp(`grammar.${i}.answer`, it.answer)}</div></div>`; });
  }
  cards.grammar = secCard('grammar', 'القواعد — Grammar', mk.grammar, gi);
  // المفردات
  const V = E.vocab; let vi = '';
  if (!V.length) vi = none;
  else {
    const head = { mcq: 'اختيار من متعدد', fill: 'إكمال الفراغ من الصندوق (الفراغ = ____ والإجابة هي الخيار الصحيح)', match: 'توصيل الكلمة بمعناها (تُخلط المعاني تلقائياً)', odd: 'الكلمة المختلفة', opp: 'الأضداد (الكلمة وضدها)' };
    for (const k of ['mcq', 'fill']) {
      if (V.some((x) => x.kind === k)) vi += `<div class="sub">${head[k]}</div>`;
      V.forEach((it, i) => { if (it.kind === k) vi += `<div class="it${it.warn ? ' warn' : ''}" data-sec="vocab" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('vocab', i)}</div>${inp(`vocab.${i}.stem`, it.stem)}${optsHTML(`vocab.${i}`, it, 'v' + i)}</div>`; });
    }
    if (V.some((x) => x.kind === 'match')) vi += `<div class="sub">${head.match}</div>`;
    V.forEach((it, i) => { if (it.kind === 'match') vi += `<div class="it${it.warn ? ' warn' : ''}" data-sec="vocab" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('vocab', i)}</div><div class="two"><div>${inp(`vocab.${i}.word`, it.word, 'word')}</div><div>${inp(`vocab.${i}.meaning`, it.meaning, 'meaning')}</div></div></div>`; });
    if (V.some((x) => x.kind === 'opp')) vi += `<div class="sub">${sp.oppMatch ? 'توصيل الكلمة بضدها (تُخلط الأضداد تلقائياً)' : head.opp}</div>`;
    V.forEach((it, i) => { if (it.kind === 'opp') vi += `<div class="it${it.warn ? ' warn' : ''}" data-sec="vocab" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('vocab', i)}</div><div class="two"><div>${inp(`vocab.${i}.word`, it.word, 'word')}</div><div>${inp(`vocab.${i}.opposite`, it.opposite, 'opposite')}</div></div></div>`; });
    const pics = V.map((x, i) => [x, i]).filter(([x]) => x.kind === 'picture'); const done = pics.filter(([x]) => x.img).length;
    if (pics.length) {
      vi += `<div class="sub">الصور — ارفع صورة لكل كلمة (من صور الكتاب) (${done} من ${pics.length})</div><div class="pics">`;
      pics.forEach(([it, i]) => {
        vi += `<div class="pc" data-i="${i}">
        <div class="drop" data-pic="${i}" title="اضغط لاختيار صورة">${it.img ? `<span class="done">${it.lib ? 'من المكتبة' : '✓'}</span><img src="${it.img}" alt="">` : `${UP_SVG}<span class="w">${esc(it.word)}</span><span class="lbl">اضغط لاختيار صورة</span>`}</div>
        <div class="meta"><span class="lbl">الكلمة المطلوبة</span>${inp(`vocab.${i}.word`, it.word, 'word')}
          <div class="row">${it.img ? `<button class="btn sec sm" data-pic="${i}">تغيير</button><button class="btn sec sm" data-delpic="${i}">حذف</button>` : `<button class="btn sm" data-pic="${i}">رفع صورة</button>`}${rbtn('vocab', i)}</div></div></div>`;
      });
      vi += '</div>';
    }
    if (V.some((x) => x.kind === 'odd')) vi += `<div class="sub">${head.odd} — اختر الدائرة عند الكلمة المختلفة</div>`;
    V.forEach((it, i) => { if (it.kind === 'odd') vi += `<div class="it${it.warn ? ' warn' : ''}" data-sec="vocab" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('vocab', i)}</div>${optsHTML(`vocab.${i}`, it, 'o' + i)}</div>`; });
  }
  cards.vocab = secCard('vocab', 'المفردات — Vocabulary', mk.vocab, vi);
  const nav = `<span class="muted" style="align-self:center">نموذج ${sp.n} — ${mgMk(mk.tot)} درجة</span>` + sp.order.map((k) => `<button data-go="${k}">${MG_AR[k]}</button>`).join('') + '<button data-go="coverage">تقرير الشمول</button>';
  if ($('secNav').innerHTML !== nav) $('secNav').innerHTML = nav;
  $('edBody').innerHTML = sp.order.map((k) => cards[k]).join('');
  renderCoverage(); qTotBanner();
}

// ----- الورقة -----
function mgOrders() {
  ensureOrders(); const E = EXAM; const fl = E.vocab.filter((x) => x.kind === 'fill');
  if (!E.fillBox || E.fillBox.length !== fl.length) E.fillBox = shuffle(fl.map((_, k) => k));
  const sp = mgSpec(E.meta); const op = E.vocab.filter((x) => x.kind === 'opp'); const tn = (E.grammar || []).filter((x) => x.kind === 'tense');
  if (sp.oppMatch && (!E.oppOrder || E.oppOrder.length !== op.length)) E.oppOrder = shuffle(op.map((_, k) => k));
  if (!E.tenseOrder || E.tenseOrder.length !== tn.length) E.tenseOrder = shuffle(tn.map((_, k) => k));
}
const ROM = ['I', 'II', 'III', 'IV', 'V'];
const MG_MK_TXT = { reading: '(1 mark each)', vocab: '(½ mark each)', grammar: '(½ mark each)', composition: '' };
const mgNote = (k, sp) => (k === 'reading' && sp.rw ? '(½ mark each)' : MG_MK_TXT[k]);
// ورقة نماذج الأول الثانوي: على هيئة نماذج المعلمين المرفقة (أرقام رومانية، الدرجة في مربع، خيارات a–d في صف، توصيل بجدول)
function mgOptTable(it, ka, st) {
  return `<table class="mgo"><tr>${it.options.map((o, j) => `<td>${'abcd'[j]}- ${it.ans === j && ka ? `<span class="ka">${esc(o)}</span>` : esc(o)}</td>`).join('')}</tr></table>`;
}
function mgBody(ka) {
  mgOrders(); const E = EXAM; const m = E.meta; const book = C[m.grade]; const sp = mgSpec(m); const mk = mgMarks(E); if (sp.auto) return autoBody(ka);
  const A = (t) => (ka ? `<span class="ka">${t}</span>` : t);
  let h = ka ? keyBanner() : '';
  const Q = sp.order.map((k, i) => `<td>Q${i + 1}</td>`).join('');
  h += `<div class="ph">
    <div>Kingdom of Saudi Arabia<br>Ministry of Education${m.directorate ? '<br>' + esc(m.directorate) : ''}<br>${esc(m.school || 'Secondary School')}</div>
    <div><img class="logo" src="${LOGO}" alt="" style="height:44px;margin-bottom:3px"><table class="marks"><tr><td>Q.</td>${Q}<td>Total</td></tr><tr><td>Mark</td>${sp.order.map((k) => `<td>${mgMk(mk[k])}</td>`).join('')}<td><b>${mgMk(mk.tot)}</b></td></tr><tr><td>Student</td>${sp.order.map(() => '<td></td>').join('')}<td></td></tr></table></div>
    <div class="r">English Language Final Exam<br>Term: ${m.term === '2' ? '2' : '1'} – ${esc(m.year || '')}${formLine(m)}<br>Time: ${esc(m.time || '')}<br>Grade: ${mgGradeN(m)} – ${esc(book.name)}.${m.term === '2' ? 2 : 1} &nbsp;(Model ${sp.n})</div>
  </div>
  <div class="mgt" dir="rtl">اختبار مادة (اللغة الإنجليزية) ${esc(book.name)} — ${m.term === '2' ? 'الفصل الدراسي الثاني' : 'الفصل الدراسي الأول'} — للصف ${['', 'الأول', 'الثاني', 'الثالث'][mgGradeN(m)]} الثانوي — العام الدراسي ${esc(m.year || '')}هـ</div>
  <div class="sname" dir="rtl"><span class="af" style="flex:1">${art(AR_INFO.name + ':')} <span class="dl">……………………………………………</span></span><span class="af">${art(AR_INFO.cls + ':')} <span class="dl">………………</span></span><span class="af">${art(AR_INFO.seat + ':')} <span class="dl">………………</span></span></div>`;
  if (coverAny()) h = ka ? keyBanner() : coverHTML();
  const qh = (k, i, name, mark, note) => `<div class="mgq"><span class="t"><b>${ROM[i]}.</b><u>${name}</u><i>${note || mgNote(k, sp)}</i></span>${frac(mark)}</div>`;
  const lines = (n) => '<div class="dots"></div>'.repeat(n);
  const sub = (n, t) => `<div class="s-sub">${n}. ${t}</div>`;
  const secs = {
    composition(i) {
      const c = E.composition; let x = `<div class="q"><div class="keep">${qh('composition', i, 'Composition', mk.composition)}`;
      if (!c) return x + '</div></div>';
      const A1 = sp.comp <= sp.cg ? '' : `<div class="mgc"><b>A)</b> <b>GUIDED COMPOSITION</b> <i>(${mgMk(sp.cg)} Marks)</i></div>`;
      if (c.mode === 'words') x += A1 + `<ul class="mgb"><li>Of no less than (${sp.wA || 70}) words, write about: <b>${esc(c.title)}</b></li><li>The following words may help you.</li></ul><div class="mgw">${(c.words || []).map(esc).join(' – ')}</div></div>${ka ? `<div class="kmodel">${A(esc(c.model || ''))}</div>` : lines(7)}`;
      else x += A1 + `<ul class="mgb"><li><b>${esc(c.title)}</b> — ${esc(c.instructions || 'Write a paragraph answering the following questions:')}</li></ul><ol style="margin:2px 0 6px 28px;padding:0">${(c.questions || []).map((q) => `<li>${esc(q)}</li>`).join('')}</ol></div>${ka ? `<div class="kmodel">${A(esc(c.model || ''))}</div>` : lines(7)}`;
      if (sp.comp <= sp.cg) return x + '</div>';
      x += `<div class="keep"><div class="mgc"><b>B)</b> <b>FREE COMPOSITION</b> <i>(${mgMk(sp.comp - sp.cg)} Marks)</i></div><ul class="mgb"><li>Choose ONE topic and write a paragraph about it of no less than (${sp.wB || 50}) words.</li></ul><ol style="margin:2px 0 6px 28px;padding:0;list-style:none">${(c.free || []).map((t, n) => `<li>${n + 1}- ${esc(t)}</li>`).join('')}</ol></div>${ka ? `<div class="k">${A('Marking: ' + mgRub(sp).replace(/&/g, '&amp;'))}</div>` : lines(8)}`;
      return x + '</div>';
    },
    reading(i) {
      const r = E.reading; let x = `<div class="q"><div class="keep">${qh('reading', i, 'Reading Comprehension', mk.reading)}`;
      if (!r) return x + '</div></div>';
      x += `<div class="s-sub" style="font-weight:600">Read the following text, and then answer the questions below:</div><div class="qtitle">${esc(r.title)}</div>${passageHTML(r)}</div>`; let n = 0;
      (r.mcq || []).forEach((q) => { n++; x += `<div class="pi">${n}) ${esc(q.stem)}${mgOptTable(q, ka)}</div>`; });
      (r.short || []).forEach((q) => { n++; x += `<div class="pi">${n}) ${esc(q.q)}${ka ? `<div class="kline">${A(esc(q.a))}</div>` : '<div class="dots"></div>'}</div>`; });
      if ((r.tf || []).length) x += `<div class="keep"><div class="s-sub">${++n}) Put ( T ) for true or ( F ) for false sentences:</div>${r.tf.map((t, k) => `<div class="pi mgtf"><span>${k + 1}. ${esc(t.s)}</span><span class="br">[${ka ? A(t.ans ? 'T' : 'F') : '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;'}]</span></div>`).join('')}</div>`;
      return x + '</div>';
    },
    grammar(i) {
      let x = `<div class="q"><div class="keep">${qh('grammar', i, 'Grammar', mk.grammar)}`; const gm = E.grammar.filter((y) => y.kind === 'mcq'); const gd = E.grammar.filter((y) => y.kind === 'do'); const gt = E.grammar.filter((y) => y.kind === 'tense'); let sn = 0; const gwd = (sp.gw && sp.gw.do) || 1;
      const gi = (it, n) => `<div class="pi">${n + 1}) ${esc(it.stem)}${mgOptTable(it, ka)}</div>`;
      const di = (it, n) => `<div class="pi">${n + 1}) ${enU(it.sentence)} &nbsp; <b>[${esc(it.instruction)}]</b>${ka ? `<div class="kline">${A(esc(it.answer))}</div>` : '<div class="dots"></div>'}</div>`;
      if (gm.length) { x += sub(++sn, 'Circle the correct answers') + gi(gm[0], 0) + '</div>'; gm.slice(1).forEach((it, n) => { x += gi(it, n + 1); }); } else x += '</div>';
      if (gt.length) { const L5 = 'abcde'; x += `<div class="keep">${sub(++sn, 'Match each tense with its correct example')}<table class="at mgm"><tr><td class="mh">Tense</td><td class="mh">Example</td></tr>${gt.map((it, n) => { const j = E.tenseOrder.indexOf(n); return `<tr><td>${n + 1}) ${esc(it.tense)} &nbsp; (&nbsp;${ka ? A(L5[j]) : '&nbsp;&nbsp;&nbsp;'}&nbsp;)</td><td>${L5[n]}) ${esc(gt[E.tenseOrder[n]].example)}</td></tr>`; }).join('')}</table></div>`; }
      if (gd.length) { x += `<div class="keep">${sub(++sn, 'Do as shown between brackets' + (gwd > 1 ? ' (1 mark each)' : ''))}${di(gd[0], 0)}</div>`; gd.slice(1).forEach((it, n) => { x += di(it, n + 1); }); }
      return x + '</div>';
    },
    vocab(i) {
      let x = `<div class="q"><div class="keep">${qh('vocab', i, 'Vocabulary', mk.vocab)}`; const V = E.vocab; let sn = 0; let started = false;
      const blk = (t, body) => { const sh = sub(++sn, t); if (!started) { started = true; x += sh + body + '</div>'; } else x += `<div class="keep">${sh}${body}</div>`; };
      for (const k of sp.vOrd) {
        const L2 = V.filter((y) => y.kind === k); if (!L2.length) continue;
        if (k === 'mcq') blk('Circle the correct answers', L2.map((it, n) => `<div class="pi">${n + 1}) ${esc(it.stem)}${mgOptTable(it, ka)}</div>`).join(''));
        else if (k === 'fill') blk('Fill the blanks with the correct words', `<div class="box mgbox">${E.fillBox.map((q) => esc(L2[q].options[L2[q].ans])).join(' &nbsp;–&nbsp; ')}</div>` + L2.map((it, n) => `<div class="pi">${n + 1}) ${esc(it.stem).replace(/_{2,}/, ka ? `<u>${A(esc(it.options[it.ans] || ''))}</u>` : '____________________')}</div>`).join(''));
        else if (k === 'match') blk('Match word with its meaning', `<table class="at mgm"><tr><td class="mh">Word</td><td class="mh">Meaning</td></tr>${L2.map((it, n) => { const j = E.matchOrder.indexOf(n); return `<tr><td>${n + 1}. ${esc(it.word)} &nbsp; (&nbsp;${ka ? A('abcdefgh'[j]) : '&nbsp;&nbsp;&nbsp;'}&nbsp;)</td><td>${'abcdefgh'[n]}) ${esc(L2[E.matchOrder[n]].meaning)}</td></tr>`; }).join('')}</table>`);
        else if (k === 'picture') blk('Write the correct word under each picture', `<div class="box mgbox">${E.picBox.map((q) => esc(L2[q].word)).join(' &nbsp;-&nbsp; ')}</div><div class="ppics">${L2.map((it) => `<div class="ppic"><div class="frame">${it.img ? `<img src="${it.img}" alt="">` : ''}</div>${ka ? `<div class="kline" style="text-align:center">${A(esc(it.word))}</div>` : '<div class="dots"></div>'}</div>`).join('')}</div>`);
        else if (k === 'odd') blk('Circle the odd words', L2.map((it, n) => `<div class="pi">${'ab'[n] || n + 1}- ${it.options.map((o, j) => (it.ans === j ? A(esc(o)) : esc(o))).join(' – ')}</div>`).join(''));
        else if (k === 'opp' && sp.oppMatch) blk('Match each word with its opposite', `<table class="at mgm"><tr><td class="mh">Word</td><td class="mh">Opposite</td></tr>${L2.map((it, n) => { const j = E.oppOrder.indexOf(n); return `<tr><td>${n + 1}. ${esc(it.word)} &nbsp; (&nbsp;${ka ? A('abcdefgh'[j]) : '&nbsp;&nbsp;&nbsp;'}&nbsp;)</td><td>${'abcd'[n]}) ${esc(L2[E.oppOrder[n]].opposite)}</td></tr>`; }).join('')}</table>`);
        else if (k === 'opp') blk('Give the antonyms for the words', L2.map((it, n) => `<div class="pi">${'ab'[n] || n + 1}- <b>${esc(it.word)}</b> # ${ka ? A(esc(it.opposite)) : '……………………………………'}</div>`).join(''));
      }
      if (!started) x += '</div>';
      return x + '</div>';
    },
  };
  sp.order.forEach((k, i) => { h += secs[k](i); });
  if (!ka) h += `<div class="mgend"><span>Finished &amp; Good Luck</span></div>` + endSig(m);
  return h;
}

// ----- Word -----
function mgDocx(D, ka) {
  mgOrders(); if (mgSpec(EXAM.meta).auto) return autoDocx(D, ka); const K = docxKit(D, 24); const { T, P, TC, Rows, fixedW, FULLW, noB, fracCell } = K;
  const E = EXAM; const m = E.meta; const book = C[m.grade]; const sp = mgSpec(m); const mk = mgMarks(E); const R = D.AlignmentType.RIGHT; const CTR = D.AlignmentType.CENTER;
  const kids = []; const red = (t) => T(t, { red: true });
  const optRuns = (it, sep, pre = () => '') => it.options.flatMap((o, j) => [...(j ? [T(sep)] : []), ...(pre(j) ? [T(pre(j))] : []), ka && it.ans === j ? red(o) : T(o)]);
  const qh = (n, name, mark) => new D.Table({ ...fixedW([FULLW - 760, 760]), borders: noB, rows: [new D.TableRow({ cantSplit: true, children: [
    TC([P([T(`${ROM[n - 1]}.  ${name}  `, { bold: true, size: 26 }), T(mgNote({ 'Reading Comprehension': 'reading', Vocabulary: 'vocab', Grammar: 'grammar', Composition: 'composition' }[name], sp) || '', { red: true, size: 22 })], { keep: true, after: 0, border: { bottom: K.sb } })], { borders: { top: K.nb, left: K.nb, right: K.nb, bottom: K.nb } }), fracCell(mark)] })] });
  const sub = (t) => P(t, { bold: true, before: 80, keep: true });
  const boxed = (children) => new D.Table({ ...fixedW([FULLW]), rows: [new D.TableRow({ cantSplit: true, children: [new D.TableCell({ children, width: { size: FULLW, type: D.WidthType.DXA } })] })] });
  const dots = (keep) => P('……………………………………………………………………………………………………', { after: 100, keep });
  const termTxt = m.term === '2' ? 'Second' : 'First';
  if (ka) kids.push(P([T(`Answer Key${showForm(m) ? ' — ' + FORM_EN[m.form || 'A'] : ''} — نموذج الإجابة`, { red: true, size: 28 })], { align: CTR, after: 120 }));
  kids.push(new D.Table({ ...fixedW([3900, 2500, 3900]), borders: noB, rows: [new D.TableRow({ children: [
    new D.TableCell({ children: [P('Kingdom of Saudi Arabia', { size: 20, after: 0 }), P('Ministry of Education', { size: 20, after: 0 }), ...(m.directorate ? [P(m.directorate, { size: 20, after: 0 })] : []), P(m.school || 'Secondary School', { size: 20, after: 0 })] }),
    new D.TableCell({ children: [docxImg(D, LOGO, 96, 51)] }),
    new D.TableCell({ children: [P(`${book.name} – English Language`, { size: 20, after: 0, align: R }), P(GRADE_EN[m.grade], { size: 20, after: 0, align: R }), P(`${termTxt} Term Final Exam ${m.year || ''}`, { size: 20, after: 0, align: R }), P(`Time: ${m.time || ''}`, { size: 20, after: 0, align: R }), P(`Grade ${mgGradeN(m)} — Model ${sp.n}`, { size: 20, after: 0, align: R, bold: true }), ...(showForm(m) ? [P(FORM_EN[m.form || 'A'], { size: 20, after: 0, align: R, bold: true })] : [])] }),
  ] })] }));
  kids.push(P('', { after: 60 }));
  const cell = (text, o = {}) => TC(text, { align: CTR, size: 20, bold: o.bold, w: o.w });
  const nq = sp.order.length; const cw = Math.floor(5200 / nq);
  kids.push(new D.Table({ alignment: CTR, ...fixedW([1900, ...sp.order.map(() => cw), 1200]), rows: [
    new D.TableRow({ children: ['Question', ...sp.order.map((_, i) => 'Q' + (i + 1)), 'Total'].map((x) => cell(x)) }),
    new D.TableRow({ children: ['Mark', ...sp.order.map((k) => mgMk(mk[k])), mgMk(mk.tot)].map((x, i, a) => cell(x, { bold: i === a.length - 1 })) }),
    new D.TableRow({ children: ["Student's mark", ...sp.order.map(() => ''), ''].map((x) => cell(x)) }),
  ] }));
  const arRuns = [[AR_INFO.name, '……………………………………'], [AR_INFO.cls, '……………'], [AR_INFO.seat, '……………']].flatMap(([lbl, dd], i) => [T((i ? '     ' : '') + lbl + ': ', { rtl: true, bold: true }), T(dd, { rtl: true })]);
  kids.push(P(arRuns, { rtl: true, align: R, before: 120, after: 60, border: { bottom: { style: D.BorderStyle.SINGLE, size: 8, color: '000000' } } }));
  if (coverAny() && !ka) { kids.length = 0; coverDocx(D, kids); }
  const secs = {
    composition(n) {
      kids.push(qh(n, 'Composition', mk.composition)); const c = E.composition; if (!c) return;
      if (sp.comp > sp.cg) kids.push(sub(`A) GUIDED COMPOSITION (${mgMk(sp.cg)} Marks)`)); kids.push(P(c.title, { bold: true, align: CTR, keep: true }));
      if (c.mode === 'words') { kids.push(sub('Write a paragraph of 5–7 sentences using the following words:')); kids.push(boxed([P((c.words || []).join('  –  '), { align: CTR, after: 40, keep: true })])); }
      else { kids.push(sub(c.instructions || 'Write a paragraph answering the following questions:')); (c.questions || []).forEach((q, i) => kids.push(P(`${i + 1}. ${q}`, { indent: 300, keep: true }))); }
      if (ka) kids.push(P([red(c.model || '')], { keep: true })); else for (let i = 0; i < 6; i++) kids.push(dots(i < 5));
      if (sp.comp <= sp.cg) { if (!ka) for (let i = 0; i < 6; i++) kids.push(dots(i < 5)); return; }
      kids.push(sub(`B) FREE COMPOSITION (${mgMk(sp.comp - sp.cg)} Marks): Choose ONE topic and write a paragraph about it of no less than (${sp.wB || 50}) words.`));
      (c.free || []).forEach((t, i) => kids.push(P(`${i + 1}. ${t}`, { indent: 300, keep: true })));
      if (ka) kids.push(P([T('Marking: ' + mgRub(sp), { red: true, size: 20 })])); else for (let i = 0; i < 8; i++) kids.push(dots(i < 7));
    },
    reading(n) {
      kids.push(qh(n, 'Reading Comprehension', mk.reading)); const r = E.reading; if (!r) return; let sl = 0; const sb = (t) => kids.push(sub(`${'ABCD'[sl++]}- ${t}`));
      kids.push(P(r.title, { bold: true, align: CTR, keep: true })); kids.push(boxed(docxPassageParas(D, K, r)));
      if ((r.mcq || []).length) { sb('Choose the correct answer:'); r.mcq.forEach((q, i) => { kids.push(P(`${i + 1}. ${q.stem}`, { keep: true })); kids.push(P(optRuns(q, '      ', (j) => `${L[j]}) `), { indent: 300 })); }); }
      if ((r.short || []).length) { sb('Answer the following questions:'); r.short.forEach((q, i) => { kids.push(P(`${i + 1}. ${q.q}`, { keep: true })); kids.push(ka ? P([red(q.a)], { after: 100, indent: 300 }) : dots(false)); }); }
      if ((r.tf || []).length) { sb('Write (T) for true or (F) for false:'); r.tf.forEach((t, i) => kids.push(P([T(`${i + 1}. ${t.s}   ( `), ka ? red(t.ans ? 'T' : 'F') : T('    '), T(' )')], { keep: i < r.tf.length - 1 }))); }
    },
    grammar(n) {
      kids.push(qh(n, 'Grammar', mk.grammar)); let sl = 0; const sb = (t) => kids.push(sub(`${'ABCD'[sl++]}- ${t}`));
      const gm = E.grammar.filter((x) => x.kind === 'mcq'); const gd = E.grammar.filter((x) => x.kind === 'do'); const gt = E.grammar.filter((x) => x.kind === 'tense');
      if (gm.length) { sb('Choose the correct answer:'); gm.forEach((it, i) => kids.push(P([T(`${i + 1}. ${it.stem}  (`), ...optRuns(it, ' – '), T(')')]))); }
      if (gt.length) { sb('Match each tense with its correct example:'); kids.push(new D.Table({ ...fixedW([FULLW / 2, FULLW / 2]), borders: noB, rows: Rows(gt.map((it, i) => (keep) => { const j = E.tenseOrder.indexOf(i); return [TC([T(`${i + 1}. ${it.tense}   ( `), ka ? red('abcde'[j]) : T('   '), T(' )')], { keep }), TC(`${'abcde'[i]}) ${gt[E.tenseOrder[i]].example}`, { keep })]; })) })); }
      if (gd.length) { sb('Do as shown between brackets:'); gd.forEach((it, i) => { kids.push(P(enUruns(T, `${i + 1}. ${it.sentence}     (${it.instruction})`), { keep: true })); kids.push(ka ? P([red(it.answer)], { after: 100 }) : dots(false)); }); }
    },
    vocab(n) {
      kids.push(qh(n, 'Vocabulary', mk.vocab)); const V = E.vocab; let sl = 0; const sb = (t) => kids.push(sub(`${'ABCD'[sl++]}- ${t}`));
      for (const k of sp.vOrd) {
        const L2 = V.filter((y) => y.kind === k); if (!L2.length) continue;
        if (k === 'mcq') { sb('Choose the correct answer:'); L2.forEach((it, i) => kids.push(P([T(`${i + 1}. ${it.stem}   (`), ...optRuns(it, ' – '), T(')')]))); }
        else if (k === 'fill') {
          sb('Fill in the blanks with a suitable word from the box:'); kids.push(boxed([P(E.fillBox.map((q) => L2[q].options[L2[q].ans]).join('  –  '), { align: CTR, after: 40, keep: true })]));
          L2.forEach((it, i) => { const parts = String(it.stem).split(/_{2,}/); const runs = [T(`${i + 1}. `)]; parts.forEach((pt, j) => { runs.push(T(pt)); if (j < parts.length - 1) runs.push(ka ? red(it.options[it.ans] || '') : T('__________')); }); kids.push(P(runs)); });
        } else if (k === 'match') {
          sb('Match the word with its meaning:');
          kids.push(new D.Table({ ...fixedW([FULLW / 2, FULLW / 2]), borders: noB, rows: Rows(L2.map((it, i) => (keep) => { const j = E.matchOrder.indexOf(i); return [TC([T(`${i + 1}. ${it.word}   ( `), ka ? red('abcdefgh'[j]) : T('   '), T(' )')], { keep }), TC(`${'abcdefgh'[i]}) ${L2[E.matchOrder[i]].meaning}`, { keep })]; })) }));
        } else if (k === 'picture') {
          sb('Write the correct word under each picture:'); kids.push(boxed([P(E.picBox.map((q) => L2[q].word).join('  –  '), { align: CTR, after: 40, keep: true })]));
          const third = Math.floor(FULLW / 3);
          const picCell = (it, keep) => new D.TableCell({ width: { size: third, type: D.WidthType.DXA }, children: [it?.img ? docxImg(D, it.img, 130, 100) : P(' ', { after: 1300, keep: true }), it ? (ka ? P([red(it.word)], { align: CTR, after: 40, keep }) : P('……………………', { align: CTR, after: 40, keep })) : P(' ', { keep })] });
          const groups = []; for (let i = 0; i < L2.length; i += 3) groups.push(L2.slice(i, i + 3));
          kids.push(new D.Table({ ...fixedW([third, third, third]), rows: Rows(groups.map((g) => (keep) => [0, 1, 2].map((q) => picCell(g[q], keep)))) }));
        } else if (k === 'odd') { sb('Circle the odd word:'); L2.forEach((it, i) => kids.push(P([T(`${i + 1}. `), ...optRuns(it, ' – ')]))); }
        else if (k === 'opp' && sp.oppMatch) { sb('Match each word with its opposite:'); kids.push(new D.Table({ ...fixedW([FULLW / 2, FULLW / 2]), borders: noB, rows: Rows(L2.map((it, i) => (keep) => { const j = E.oppOrder.indexOf(i); return [TC([T(`${i + 1}. ${it.word}   ( `), ka ? red('abcd'[j]) : T('   '), T(' )')], { keep }), TC(`${'abcd'[i]}) ${L2[E.oppOrder[i]].opposite}`, { keep })]; })) })); }
        else if (k === 'opp') { sb('Write the opposite of each word:'); L2.forEach((it, i) => kids.push(P([T(`${i + 1}. ${it.word}  →  `), ka ? red(it.opposite) : T('……………………………')]))); }
      }
    },
  };
  sp.order.forEach((k, i) => secs[k](i + 1));
  if (!ka) kids.push(docxSig(D, m, 24));
  return kids;
}

// معاينة شكل ورقة النموذج قبل التوليد (بنود نموذجية)
function mgPreviewModal() {
  const p = prefs(); const sp = mgSpec(p); const ph = '…………………………';
  const mcq = (n, k = 'mcq') => Array.from({ length: n }, (_, i) => ({ kind: k, stem: 'Question text appears here ' + ph.slice(0, 5) + (k === 'fill' ? ' ____' : ''), options: ['option one', 'option two', 'option three', 'option four'], ans: 0 }));
  const mk = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const V = [];
  for (const k of sp.vOrd) { const n = sp.vo[k] || 0; if (k === 'mcq' || k === 'fill') V.push(...mcq(n, k)); else if (k === 'match') V.push(...mk(n, (i) => ({ kind: 'match', word: 'word ' + (i + 1), meaning: 'meaning ' + (i + 1) }))); else if (k === 'picture') V.push(...mk(n, (i) => ({ kind: 'picture', word: 'picture ' + (i + 1), img: '' }))); else if (k === 'odd') V.push(...mk(n, () => ({ kind: 'odd', options: ['word', 'word', 'word', 'word'], ans: 0 }))); else if (k === 'opp') V.push(...mk(n, (i) => ({ kind: 'opp', word: 'word ' + (i + 1), opposite: 'opposite' }))); }
  const ex = { v: 1, meta: { ...p, form: 'A', units: [] }, grammar: [...mcq(sp.gr.mcq || 0), ...mk(sp.gr.tense || 0, (i) => ({ kind: 'tense', tense: 'Tense ' + (i + 1), example: 'Example sentence ' + (i + 1) })), ...mk(sp.gr.do || 0, () => ({ kind: 'do', sentence: 'Sentence appears here ' + ph.slice(0, 5), instruction: 'instruction', answer: '' }))], vocab: V, spelling: [],
    reading: { title: 'Reading passage', passage: 'The passage appears here after generation. ' + ph + '\n' + ph, mcq: mcq(sp.rd.mcq || 0).map((q) => ({ ...q, stem: q.stem })), short: mk(sp.rd.short || 0, () => ({ q: 'Question appears here ' + ph.slice(0, 5), a: '' })), tf: mk(sp.rd.tf || 0, () => ({ s: 'Statement text appears here ' + ph.slice(0, 5), ans: true })) },
    composition: sp.cmode === 'wordbox' ? { mode: 'wordbox', title: 'Topic title', paragraph: Array(8).fill('Text appears here ____').join(' ') + '.', answers: Array.from({ length: 8 }, (_, i) => 'word' + (i + 1)), free: ['Topic 1', 'Topic 2'] } : sp.cmode === 'words' ? { mode: 'words', title: 'Topic title', words: ['word1', 'word2', 'word3', 'word4', 'word5', 'word6'], model: '', free: ['Topic 1', 'Topic 2'] } : { mode: 'guided', title: 'Topic title', instructions: 'Write a paragraph answering the following questions:', questions: ['Question 1?', 'Question 2?', 'Question 3?', 'Question 4?', 'Question 5?'], model: '', free: ['Topic 1', 'Topic 2'] }, bp: {}, matchOrder: [], picBox: [], oppOrder: [], tenseOrder: [] };
  let html = ''; try { html = withForm(ex, () => mgBody(false)); } catch (e) { console.error(e); toast('تعذّر عرض معاينة الشكل.'); return; }
  return skelModal(' — نموذج ' + ARD(sp.n), html, `<div class="sheet exp${sp.auto ? ' auto' : ''}" dir="ltr">`, '');
}

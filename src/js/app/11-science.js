// ===================== العلوم: اختبار وفق جدول المواصفات =====================
// كل فقرة مرتبطة بفصل ودرس وهدف ومستوى من جدول المواصفات، والأسئلة مبنية على ملخص الدرس ومفرداته من كتاب الطالب.
// ثلاثة قوالب: الابتدائي (٣ أسئلة)، المتوسط للتصحيح الآلي (٤ أسئلة)، ودليل الوزارة (٤ أسئلة × ١٠).
const isScF = (f) => !!f && f.subj === 'sc';
const isSc = () => (EXAM ? isScF(EXAM) : prefs().subject === 'sc');
const SGRADES = [['p1', 'الأول الابتدائي'], ['p2', 'الثاني الابتدائي'], ['p3', 'الثالث الابتدائي'], ['g4', 'الرابع الابتدائي'], ['g5', 'الخامس الابتدائي'], ['g6', 'السادس الابتدائي'], ['m1', 'الأول المتوسط'], ['m2', 'الثاني المتوسط'], ['m3', 'الثالث المتوسط']];
// اسم المادة بحسب الصف: الثانوي (نظام المسارات) أحياء/كيمياء/فيزياء/علوم الأرض والفضاء، وغيره «العلوم»
const SC_SUBJ = { b: 'الأحياء', c: 'الكيمياء', x: 'الفيزياء', e: 'علوم الأرض والفضاء', so: 'الدراسات الاجتماعية', dg: 'المهارات الرقمية', is: 'الدراسات الإسلامية' };
const scSubjName = (p) => { const g = (p && (p.sgrade || p)) || ''; return /^[bcxe]\d$/.test(g) ? SC_SUBJ[g[0]] : /^(so|dg|is)\d$/.test(g) ? SC_SUBJ[g.slice(0, 2)] : 'العلوم'; };
// الدراسات الإسلامية: الفصل وحدة في قسم (توحيد، تفسير، حديث، فقه)، ويُذكر باسم قسمه ورقمه فيه
const isIs = (p) => /^is\d$/.test((p && p.sgrade) || '');
const scChNo = (p, n) => { const c = isIs(p) && ((scSpecOf(p) || {}).chapters || []).find((x) => x.n === n); return c ? `${c.sec} ${ARD(c.un)}` : ARD(n); };
const scUn = (p) => (scNonSci(p) ? 'الوحدة' : 'الفصل');
const scKey = (p) => `${p.sgrade}-${p.term}`;
const scSpecOf = (p) => SC_SPECS[scKey(p)] || null;
const scPrimG = (g) => /^[gp]/.test(g || '');
const scTmplOf = (p) => (cuOf(p) ? 'cu' : szOf(p) ? 'ct' : SC_X[p.stmpl] && !scPrimG(p.sgrade) && /^[bcxe]\d/.test(p.sgrade || '') ? p.stmpl : perOf(p) ? 'per' : scPrimG(p.sgrade) ? 'prim' : p.stmpl === 'guide' ? 'guide' : p.stmpl === 'ac' ? 'ac' : 'auto');
// صور العلوم: الأصلية داخل الملف + نمط مائي ثانٍ في pics-sc2.js (يُحمَّل بعد الصفحة)؛ يُثبَّت اختيار كل سؤال عند أول عرض
/* صور أصلية شريطية منخفضة الدقة (ارتفاعها أقل من 120px) — يُستعمل بدلها النمط المربع الأوضح متى توفّر */
const SC_STRIP = new Set(["P5_09", "P5_10", "P5_11", "P5_35", "P5_36", "P5_39", "P5_46", "P5_53", "P3_11", "P3_12", "P3_13", "P3_14", "P3_15", "P3_16", "P3_17", "P3_18", "P3_19", "P3_20", "P3_21", "P3_22", "P3_23", "P3_24", "P3_25", "P3_26", "P3_27", "P3_28", "P3_29", "P3_30", "P3_31", "P3_32", "P3_33", "P3_34", "P3_35", "P3_36", "P3_37", "P3_38", "P3_39", "P3_40", "P3_41", "G6_01", "G6_02", "G6_03", "G6_04", "G6_05", "G6_06", "G6_07", "G6_08", "G6_09", "G6_10", "G6_11", "G6_12", "G6_13", "G6_14", "G6_15", "G6_16", "G6_17", "G6_18", "G6_19", "G6_20", "G6_21", "G6_22", "G6_23", "G6_24", "G6_25", "G6_26", "G6_27", "G6_28", "G6_29", "G6_30", "G6_31", "G6_32", "G6_33", "G6_34", "G6_35", "G6_36", "G6_37", "G6_38", "G6_39", "G6_40", "G6_41", "G6_42", "G6_43", "G6_44", "G6_45", "G6_46", "G6_47", "G6_48", "G6_49", "G6_50", "G6_51", "G6_52", "G6_53", "G6_54", "G6_55", "G6_56", "G6_57"]);
const scImg = (it) => { if (lnOn()) { const l = (window.SC_PIC_L || {})[it.pic]; if (l) return l; } if (bwOn()) { const l = (window.SC_PIC_LB || {})[it.pic]; if (l) return l; } const o = SC_PIC.img[it.pic]; const w = (window.SC_PIC2 || {})[it.pic]; if (!w) return o; if (SC_STRIP.has(it.pic)) return w; if (it.pv == null) it.pv = Math.random() < 0.5 ? 'w' : 'o'; return it.pv === 'w' ? w : o; };
// نماذج الثانوي ٤٠ درجة (جداول المواصفات المعتمدة): تتبدل ترتيب الأسئلة فقط؛ الأنواع والأعداد ثابتة
function SC40(g, kA, kB, kC, esf, kD) {
  const mcq = (R, F, n) => ({ ...F.MCQ, nopts: 4, items: R(n, 'mcq', 1, ['م', 'ت', 'س']) });
  const mt = (R, F) => ({ ...F.MT, items: R(10, 'match', 1, ['م', 'ت']) });
  const tf = (R, F) => ({ ...F.TF, items: R(16, 'tf', 0.5, ['م', 'ت', 'س']) });
  const es = (F) => ({ ...F.ES, head: 'أجب حسب المطلوب:', items: esf.map((f) => ({ kind: 'essay', form: f, mk: 1, pref: f === 'calc' ? ['ت', 'س'] : ['م', 'ت'] })) });
  const q = (skill, ...parts) => ({ skill, parts });
  const o = {};
  o[kA] = { g, name: 'نموذج ١ — خمسة أسئلة (١٠ · ١٠ · ١٠ · ٨ · ٢)', sub: 'اختيار ١٠ · اختيار ١٠ · توصيل ١٠ · صح وخطأ ١٦ (نصف درجة) · مقالي ٢', L: (R, F) => [q('اختر الإجابة الصحيحة', mcq(R, F, 10)), q('اختر الإجابة الصحيحة', mcq(R, F, 10)), q('التوصيل', mt(R, F)), q('صح أم خطأ', tf(R, F)), q('أجب حسب المطلوب', es(F))] };
  o[kB] = { g, name: 'نموذج ٢ — أربعة أسئلة (١٠ · ١٠ · ١٠ · ١٠)', sub: 'اختيار ١٠ · اختيار ١٠ · توصيل ١٠ · صح وخطأ ١٦ (نصف درجة) ومقالي ٢', L: (R, F) => [q('اختر الإجابة الصحيحة', mcq(R, F, 10)), q('اختر الإجابة الصحيحة', mcq(R, F, 10)), q('التوصيل', mt(R, F)), q('صح أم خطأ · مقالي', tf(R, F), es(F))] };
  o[kC] = { g, name: 'نموذج ٣ — ثلاثة أسئلة (١٠ · ١٠ · ٢٠)', sub: 'توصيل ١٠ · صح وخطأ ١٦ (نصف درجة) ومقالي ٢ · اختيار ٢٠', L: (R, F) => [q('التوصيل', mt(R, F)), q('صح أم خطأ · مقالي', tf(R, F), es(F)), q('اختر الإجابة الصحيحة', mcq(R, F, 20))] };
  if (kD) o[kD] = { g, name: 'نموذج ٤ — سؤال واحد (٤٠)', sub: 'اختيار ٢٠ · توصيل ١٠ · صح وخطأ ١٦ (نصف درجة) · مقالي ٢', L: (R, F) => [q('الاختبار النهائي', mcq(R, F, 20), mt(R, F), tf(R, F), es(F))] };
  return o;
}
// نماذج المرحلة الثانوية: هيكل النموذج وتوزيع أسئلته ودرجاتها فقط (الأسئلة تُولَّد من المقرر)
const SC_X = {
  // ===== الثانوي ٤٠ درجة وفق جداول المواصفات (٤٨ فقرة): اختيار ٢٠ (درجة) · صح وخطأ ١٦ (نصف درجة) · مزاوجة ١٠ (درجة) · مقالي ٢ (درجة) =====
  ...SC40('b1', 'xb1', 'xb2', 'xb3', ['example', 'example']),
  ...SC40('b2', 'xb4', 'xb5', 'xb6', ['example', 'example']),
  ...SC40('e3', 'xe1', 'xe2', 'xe3', ['explain', 'explain'], 'xe4'),
  ...SC40('c1', 'xc1', 'xc2', 'xc3', ['calc', 'explain']),
  ...SC40('c2', 'xc4', 'xc5', 'xc6', ['calc', 'explain'], 'xc7'),
  ...SC40('c3', 'xc8', 'xc9', 'xca', ['calc', 'explain']),
  ...SC40('x2', 'xp1', 'xp2', 'xp3', ['calc', 'explain'], 'xp4'),
  ...SC40('x3', 'xq1', 'xq2', 'xq3', ['calc', 'explain'], 'xq4'),
};
const SC_TMPL = { prim: 'القالب الابتدائي (٣ أسئلة)', auto: 'المتوسط — التصحيح الآلي (٤ أسئلة)', ac: 'نموذج التصحيح الآلي', guide: 'وفق دليل الوزارة (٤ × ١٠)', per: 'اختبار فتري (٢٠ درجة)', ct: 'نموذج اختبار مركزي (٤ × ١٠)' 
};
Object.keys(SC_X).forEach((k) => { SC_TMPL[k] = SC_X[k].name; });
const SSECS = ['sobj', 'sess', 'sreview'];
const SGSECS = ['gpick', 'ggen', 'grev']; // مراحل التوليد من بنك الحقائق
Object.assign(SEC_META, {
  gpick: ['اختيار موضوعات الأسئلة', 'من الفصول والدروس التي حددتها', 'fa-lightbulb'],
  ggen: ['كتابة الأسئلة', 'أسئلة جديدة لكل اختبار', 'fa-pen-to-square'],
  grev: ['مراجعة الأسئلة', 'التأكد من صحة الإجابات والخيارات', 'fa-magnifying-glass'],
  sobj: ['الأسئلة الموضوعية', 'اختيار · صح وخطأ · توصيل · مصطلحات', 'fa-list-check'],
  sess: ['الأسئلة المقالية والتطبيقية', 'فسّر · قارن · مسائل · صنّف · رتّب', 'fa-pen-to-square'],
  sreview: ['مراجعة الإجابات', 'حلّ كل فقرة مرة ثانية والتحقق منها', 'fa-magnifying-glass'],
});
const SC_FORMN = { explain: 'علّل', compare: 'قارن', calc: 'مسألة', define: 'عرّف', example: 'أمثلة', experiment: 'تجربة', analyze: 'حلّل', discuss: 'ناقش' };
// صيغتا «حلّل» و«ناقش»: تُرسَلان للموجّه في حقل «الزاوية المطلوبة» (يدعمه الموجّه الحالي) فلا يلزم تعديل الدالة
const SC_FORM_HINT = { compare: 'اكتب السؤال بصيغة «قارن بين ... و... من حيث ...»، واكتب في cols اسمي المفهومين نفسيهما كما في السؤال (لا عبارة «المفهوم الأول»)، واملأ خلايا الجدول كلها', analyze: '«حلّل»: موقف أو نتائج أو جدول قصير من الدرس، يُحلَّل بتحديد العناصر والعلاقة بينها ثم الاستنتاج', discuss: '«ناقش»: فكرة أو قضية علمية من الدرس بذكر وجهين أو سببين (فوائد ومخاطر أو سبب وأثر) مع تعليل' };
const SC_LET = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح', 'ط', 'ي', 'ك', 'ل'];

// ----- المخطط: الأسئلة وأجزاؤها حسب القالب -----
// كل جزء: { kind, head, items:[{ mk, form?, n?, pref:[مستويات مفضلة] }] }
// صور العلوم: رسوم «اكتب البيانات» وصور أسئلة الاختيار المرتبطة بكل درس (SC_PIC من science_pics/embed.py)
const scPicMap = (p) => (typeof SC_PIC !== 'undefined' && SC_PIC.map[scKey(p)]) || {};
const scLessonPics = (p, ch, li) => scPicMap(p)[`${ch}-${li}`] || { d: [], t: [] };
// الرسم المناسب: عدد أجزائه المرقَّمة لا يقل عن المطلوب (٥ في الاختبار الكامل و٤ في الفتري) حتى لا ينقص مجموع الدرجات
const scDiagMin = (p) => (perOf(p) ? 4 : 5);
const scDiagsOf = (p, ch, li) => scLessonPics(p, ch, li).d.filter((d) => SC_PIC.diag[d] && SC_PIC.diag[d].marks.length >= scDiagMin(p));
const scDiagChs = (p, chs) => (chs || []).map((c, ci) => (c.lessons.some((_, li) => scDiagsOf(p, c.n, li).length) ? ci : -1)).filter((ci) => ci >= 0);
const scFlags = (x) => ({ ...(x.flow && { flow: 1 }), ...(x.map && { map: x.map }), ...(x.pm && { pm: 1 }), ...(x.pc && { pc: 1 }) }); // علامات فقرات النماذج الإضافية
function scLayout0(p, chs) {
  if (nfOf(p)) return nfLayout(p, chs);
  const t = scTmplOf(p); const prim = t === 'prim'; const SX10 = perTot(p) === 10; const FS = p.sfix || 'all'; const noM = FS === 'none' || FS === 't'; const noT = FS === 'none' || FS === 'm';
  const CM = isScCnt(p) ? { wmc: scWof(p).mc, wtf: scWof(p).tf, mc: +p.smc, tf: +p.stf2, es: ((SC_ES[scModeOf(p.subject, p.sgrade, perK(p), p.stmpl)] || {})[+p.ses] || []).map(([f, mk], i) => { const f2 = (scEtOf(p) || [])[i]; const ff = SC_PREF[f2] ? f2 : f; return { kind: 'essay', form: ff, mk, pref: SC_PREF[ff] }; }) } : null;
  const DIAG = p.sdiag !== false && scDiagChs(p, chs).length ? { kind: 'diag', head: 'اكتب البيانات المشار إليها بالأرقام على الرسم:', items: [{ kind: 'diag', mk: 5, n: 5, pref: ['م'] }] } : null;
  const R = (n, kind, mk, pref, extra = {}) => Array.from({ length: n }, () => ({ kind, mk, pref, ...extra }));
  const shade = t === 'auto' || t === 'ac' ? ' ثم ظلّل الإجابة في ورقة الإجابة' : '';
  const TF = { kind: 'tf', head: `ضع علامة ( ✓ ) أمام العبارة الصحيحة وعلامة ( ✗ ) أمام العبارة الخاطئة${shade}:` };
  const MCQ = { kind: 'mcq', head: `اختر الإجابة الصحيحة فيما يلي${shade}:` };
  const MT = { kind: 'match', head: 'اختر من العمود ( ب ) ما يناسبه من العمود ( أ ):' };
  const TERM = { kind: 'term', head: 'أكمل الفراغات الآتية بالمصطلح العلمي المناسب من الصندوق:' };
  const ES = { kind: 'essay', head: 'أجب عن الأسئلة الآتية:' };
  if (t === 'cu') return cuScLayout(p, chs, { MCQ, TF, MT, TERM, ES });
  if (SC_X[t]) return SC_X[t].L(R, { MCQ, TF, MT, TERM, ES });
  if (t === 'per' && scPrimG(p.sgrade)) return [ // الفتري الابتدائي: اختيار ٧ · صح وخطأ ٤ · توصيل ٤ · مصطلحات ٥ = ٢٠
    { skill: 'اختر الإجابة الصحيحة', parts: [{ ...MCQ, nopts: 3, items: R(CM ? CM.mc : SX10 ? 4 : 7, 'mcq', CM ? CM.wmc : 1, ['م', 'ت', 'س']) }] },
    { skill: 'صح أم خطأ', parts: [{ ...TF, items: R(CM ? CM.tf : SX10 ? 2 : 4, 'tf', CM ? CM.wtf : 1, ['م', 'ت']) }] },
    ...(noM ? [] : [{ skill: 'التوصيل', parts: [{ ...MT, items: R(SX10 ? 2 : 4, 'match', 1, ['م', 'ت']) }] }]),
    ...(noT ? [] : [{ skill: 'المصطلحات', parts: [{ ...TERM, items: R(SX10 ? 2 : 5, 'term', 1, ['م', 'ت']) }] }]),
  ];
  if (t === 'per' && scNonSci(p)) { // الاجتماعيات: اختيار · صح وخطأ · توصيل · مقالي — والمهارات الرقمية: اختيار · صح وخطأ · إكمال · مقالي
    const dg = /^dg/.test(p.sgrade); const isF = (isIs(p) || /^(so|dg|is)[4-9]$/.test(p.sgrade)) && isForms(p, chs); const nf = SC_FIX[scModeOf(p.subject, p.sgrade, perK(p), p.stmpl)]; const C2 = CM || { ...SCS[scModeOf(p.subject, p.sgrade, perK(p), p.stmpl)], wmc: 1, wtf: 1 }; const es = CM ? CM.es : SC_ES[scModeOf(p.subject, p.sgrade, perK(p), p.stmpl)][C2.es].map(([form, mk]) => ({ kind: 'essay', form, mk, pref: SC_PREF[form] }));
    return [
      { skill: 'اختر الإجابة الصحيحة', parts: [{ ...MCQ, nopts: 4, items: R(C2.mc, 'mcq', C2.wmc, []).map((x, i) => ({ ...x, pref: [['م', 'ت', 'س'], ['ت', 'م', 'س'], ['م', 'ت', 'س'], ['س', 'م', 'ت']][i % 4] })) }] }, // الاختيار يقيس المستويات الثلاثة
      { skill: 'صح أم خطأ', parts: [{ ...TF, items: R(C2.tf, 'tf', C2.wtf, []).map((x, i) => ({ ...x, pref: i % 4 === 3 ? ['ت', 'م'] : ['م', 'ت'] })) }] },
      ...(FS === 'none' ? [] : [dg ? { skill: 'أكمل الفراغات', parts: [{ ...TERM, head: 'أكمل الفراغات الآتية بالمصطلح المناسب من الصندوق:', items: R(nf, 'term', 1, ['م', 'ت']) }] } : { skill: 'التوصيل', parts: [{ ...MT, items: R(nf, 'match', 1, ['م', 'ت']) }] }]),
      ...(es.length ? [{ skill: 'أجب عن الأسئلة', parts: ((L2) => [...(L2.some((x) => x.kind === 'essay') ? [{ ...ES, items: L2.filter((x) => x.kind === 'essay') }] : []), ...[['classify', 'صنّف ما يأتي في الجدول:'], ['order', 'رتّب ما يأتي ترتيبًا صحيحًا:']].filter(([k]) => L2.some((x) => x.kind === k)).map(([k, head]) => ({ kind: k, head, items: L2.filter((x) => x.kind === k) }))])(es.map((x) => { const f = isF ? isF(x.form) : x.form === 'mix' ? ['compare', 'classify', 'order'][Math.floor(Math.random() * 3)] : x.form; return ['classify', 'order'].includes(f) ? { kind: f, mk: x.mk, n: 4, pref: SC_PREF[f] } : { ...x, form: f }; })) }] : []),
    ];
  }
  if (t === 'per') { // الفتري: اختيار ٦ · صح وخطأ ٤ · رسم أو توصيل ٤ · مقالي ٦ = ٢٠
    const DG = DIAG ? { ...DIAG, items: [{ kind: 'diag', mk: SX10 ? 2 : 4, n: SX10 ? 2 : 4, pref: ['م'] }] } : null;
    return [
      { skill: 'اختر الإجابة الصحيحة', parts: [{ ...MCQ, nopts: 4, items: R(CM ? CM.mc : 6, 'mcq', CM ? CM.wmc : 1, ['م', 'ت', 'س']) }] },
      { skill: 'صح أم خطأ', parts: [{ ...TF, items: R(CM ? CM.tf : 4, 'tf', CM ? CM.wtf : 1, ['م', 'ت']) }] },
      ...(FS === 'none' ? [] : [{ skill: DG ? 'الرسم العلمي' : 'التوصيل', parts: [DG || { ...MT, items: R(SX10 ? 2 : 4, 'match', 1, ['م', 'ت']) }] }]),
      { skill: 'أجب عن الأسئلة', parts: [{ ...ES, items: CM ? CM.es : [{ kind: 'essay', form: 'compare', mk: 2, pref: ['ت', 'س'] }, { kind: 'essay', form: 'explain', mk: 2, pref: ['س', 'ت'] }, { kind: 'essay', form: 'define', mk: 1, pref: ['م', 'ت'] }, { kind: 'essay', form: 'calc', mk: 1, pref: ['ت', 'س'] }] }] },
    ];
  }
  if (prim) return [
    { skill: 'اختر الإجابة الصحيحة', parts: [{ ...MCQ, nopts: 3, items: R(15, 'mcq', 1, ['م', 'ت', 'س']) }] },
    { skill: 'صح أم خطأ · التوصيل', parts: [{ ...TF, items: R(10, 'tf', 1, ['م', 'ت']) }, { ...MT, items: R(5, 'match', 1, ['م', 'ت']) }] },
    { skill: 'المصطلحات · التصنيف', parts: [{ ...TERM, items: R(6, 'term', 1, ['م', 'ت']) }, { kind: 'classify', head: 'صنّف الكلمات الآتية في الجدول:', items: [{ kind: 'classify', mk: 4, n: 4, pref: ['ت', 'س'] }] }] },
  ];
  if (t === 'ac') return [ // نموذج التصحيح الآلي: اختيار ٢٠ · صح وخطأ ١٠ · مزاوجة ٦ · مقالي ٤
    { skill: 'اختر الإجابة الصحيحة', parts: [{ ...MCQ, nopts: 4, items: R(20, 'mcq', 1, ['م', 'ت', 'س']) }] },
    { skill: 'صح أم خطأ', parts: [{ ...TF, head: 'ظلّل في ورقة الإجابة على الحرف ( ص ) أمام العبارة الصحيحة وعلى الحرف ( خ ) أمام العبارة الخاطئة فيما يلي:', items: R(10, 'tf', 1, ['م', 'ت']) }] },
    { skill: 'المزاوجة', parts: [{ ...MT, head: 'اختر من العمود ( ب ) ما يناسب العمود ( أ ) ثم ظلّل في ورقة الإجابة:', items: R(6, 'match', 1, ['م', 'ت']) }] },
    { skill: 'السؤال المقالي', parts: [{ ...ES, items: [{ kind: 'essay', form: 'example', mk: 2, pref: ['م', 'ت'] }, { kind: 'essay', form: 'explain', mk: 2, pref: ['ت', 'س'] }] }] },
  ];
  if (t === 'guide') {
    const q2 = p.stf ? [{ ...MT, items: R(5, 'match', 1, ['م', 'ت']) }, { ...TF, items: R(5, 'tf', 1, ['م', 'ت']) }] : [{ ...MT, items: R(5, 'match', 1, ['م', 'ت']) }, DIAG || { ...TERM, items: R(5, 'term', 1, ['م', 'ت']) }];
    return [
      { skill: 'اختر الإجابة الصحيحة', parts: [{ ...MCQ, nopts: 4, items: R(10, 'mcq', 1, ['م', 'ت', 'س']) }] },
      { skill: p.stf ? 'التوصيل · صح أم خطأ' : DIAG ? 'التوصيل · الرسم العلمي' : 'التوصيل · المصطلحات العلمية', parts: q2 },
      { skill: 'فسّر · قارن · عرّف', parts: [{ ...ES, items: [{ kind: 'essay', form: 'explain', mk: 2, pref: ['س', 'ت'] }, { kind: 'essay', form: 'compare', mk: 2, pref: ['ت', 'س'] }, { kind: 'essay', form: 'define', mk: 2, pref: ['م', 'ت'] }, { kind: 'essay', form: 'explain', mk: 2, pref: ['ت', 'س'] }, { kind: 'essay', form: 'example', mk: 2, pref: ['م', 'ت'] }] }] },
      { skill: 'التطبيق والاستدلال', parts: [{ ...ES, items: [{ kind: 'essay', form: 'calc', mk: 2, pref: ['ت', 'س'] }, { kind: 'essay', form: 'experiment', mk: 2, pref: ['س', 'ت'] }, { kind: 'essay', form: 'compare', mk: 2, pref: ['س', 'ت'] }] }, { kind: 'classify', head: 'صنّف ما يلي في الجدول:', items: [{ kind: 'classify', mk: 2, n: 4, pref: ['ت', 'م'] }] }, { kind: 'order', head: 'رتّب ما يلي ترتيبًا صحيحًا:', items: [{ kind: 'order', mk: 2, n: 4, pref: ['ت', 'س'] }] }] },
    ];
  }
  return [ // المتوسط — التصحيح الآلي
    { skill: 'اختر الإجابة الصحيحة', parts: [{ ...MCQ, nopts: 4, items: R(CM ? CM.mc : 15, 'mcq', CM ? CM.wmc : 1, ['م', 'ت', 'س']) }] },
    { skill: 'صح أم خطأ', parts: [{ ...TF, items: R(CM ? CM.tf : 10, 'tf', CM ? CM.wtf : 1, ['م', 'ت']) }] },
    { skill: DIAG ? 'التوصيل · الرسم العلمي' : 'التوصيل · المصطلحات العلمية', parts: [{ ...MT, items: R(5, 'match', 1, ['م', 'ت']) }, DIAG || { ...TERM, items: R(5, 'term', 1, ['م', 'ت']) }] },
    { skill: 'أجب عن الأسئلة', parts: [{ ...ES, items: CM ? CM.es : [{ kind: 'essay', form: 'compare', mk: 2, pref: ['ت', 'س'] }, { kind: 'essay', form: 'calc', mk: 1, pref: ['ت', 'س'] }, { kind: 'essay', form: 'explain', mk: 1, pref: ['س', 'ت'] }, { kind: 'essay', form: 'define', mk: 1, pref: ['م', 'ت'] }] }] },
  ];
}
function scLayout(p, chs) {
  let L = scLayout0(p, chs); if (nfOf(p) || cuOf(p)) return L;
  if (p.snocmp || p.snoblank || p.snoess) {
    let Rc = 0; let Rb = 0; let Rm = 0; let Re = 0; const ess = []; let mcqPart = null; let tfPart = null; const sm = (a) => a.reduce((x, it) => x + it.mk, 0);
    L = L.map((q) => ({ ...q, skill: p.snoblank ? q.skill.replace(/\s*·\s*المصطلحات( العلمية)?|المصطلحات( العلمية)?\s*·\s*/g, '') : q.skill, parts: q.parts.map((pt) => {
      if (p.snoblank && pt.kind === 'term') { Rb += sm(pt.items); return null; }
      if (p.snocmp && pt.kind === 'match') { Rm += sm(pt.items); return null; }
      if (p.snoess && pt.kind === 'essay') { Re += sm(pt.items); return null; }
      if (p.snocmp && pt.kind === 'essay') { const keep = pt.items.filter((it) => it.form !== 'compare'); Rc += sm(pt.items) - sm(keep); return { ...pt, items: keep.map((it) => ({ ...it })) }; }
      return pt;
    }).filter((pt) => pt && pt.items.length) })).filter((q) => q.parts.length);
    L.forEach((q) => q.parts.forEach((pt) => { if (pt.kind === 'essay') pt.items.forEach((it) => ess.push(it)); if (pt.kind === 'mcq' && !mcqPart) mcqPart = pt; if (pt.kind === 'tf' && !tfPart) tfPart = pt; }));
    const addTo = (part, R) => { if (R <= 0 || !part) return false; const u = part.items[0] ? part.items[0].mk : 1; for (let k = 0; k < Math.ceil(R / u - 1e-9); k++) part.items.push({ ...part.items[0], mk: u }); return true; };
    if (Rc > 0) { if (ess.length) { let i = 0; while (Rc > 1e-9) { const d = Math.min(1, Rc); ess[i % ess.length].mk += d; Rc -= d; i++; } } else Rb += Rc; }
    if (Re > 0) { const tfR = tfPart ? Math.floor(Re / 2) : 0; if (tfR) addTo(tfPart, tfR); Rb += Re - (tfR || 0); }
    addTo(mcqPart, Rb + Rm);
  }
  return isScCnt(p) ? L.filter((q) => q.parts.some((pt) => pt.items.length)).map((q) => ({ ...q, parts: q.parts.filter((pt) => pt.items.length) })) : L; }
const SC_CALC_RE = /حساب|احسب|رياضي|قانون|الكثافة|الضغط|السرعة|التسارع|القوة|الشغل|القدرة|الطاقة الحركية|الزخم|الجهد|التيار|المقاومة/;
// مقررات الثانوي: لا تُطلب مسألة من فصل ليس في بنكه مسائل، فلا تُؤلَّف مسألة بلا مرجع
const scBankCalc = (p, c) => { const b = /^[bcex]/.test(p.sgrade) && scBankOf(p); return !b || b.ideas.some((x) => x.calc && x.ch === c.n); };
// ----- الدراسات الإسلامية: الدرجات بالتساوي بين الأقسام المختارة، ثم داخل كل قسم بعدد دروس وحداته -----
const isIdeas = (p, chs) => { const b = scBankOf(p); return b ? b.ideas.filter((x) => { const c = chs.find((z) => z.n === x.ch); const L = c && c.lessons[x.li]; return L && L.k.length + L.a.length + L.r.length; }) : []; };
// صيغة الفقرة المقالية من الصيغ المتاحة في الوحدات المختارة
function isForms(p, chs) {
  const I = isIdeas(p, chs); const ok = (f) => I.some((x) => SCB.can(x, f)); const used = {};
  return (f) => { const l = f === 'mix' ? ['compare', 'classify', 'order', 'example'].filter(ok) : ok(f) ? [f] : ['explain', 'example', 'compare', 'classify'].filter(ok); const r = shuffle(l).sort((a, b) => (used[a] || 0) - (used[b] || 0))[0] || 'explain'; used[r] = (used[r] || 0) + 1; return r; };
}
// أقسام فيها ما يكفي لسؤال توصيل متجانس من n عناصر
const isMatchSecs = (p, chs, n) => { const I = isIdeas(p, chs); const b = scBankOf(p); return [...new Set(chs.map((c) => c.sec))].filter((sec) => { const l = I.filter((x) => (chs.find((c) => c.n === x.ch) || {}).sec === sec); return ['v', 'p', 'w', 't', 'waqt', 'qawl'].some((k) => SCB.mset(l.filter((x) => x.T && SCB.cls(x) === k), n, b)); }); };
function isShare(chs, tot) {
  const secs = []; chs.forEach((c, ci) => { let s = secs.find((x) => x.sec === c.sec); if (!s) secs.push(s = { sec: c.sec, ci: [] }); s.ci.push(ci); });
  const base = Math.floor(tot / secs.length); shuffle(secs).forEach((s, i) => { s.v = base + (i < tot - base * secs.length ? 1 : 0); });
  const cells = []; secs.forEach((s) => { const part = mathCells(s.ci.map((ci) => chs[ci]), s.v); s.q = s.ci.map((ci, k) => ({ ci, v: part.filter((x) => x.ci === k).reduce((a, x) => a + x.v, 0) })); part.forEach((x) => cells.push({ ...x, ci: s.ci[x.ci], v: 0, act: 0 })); });
  return { secs, cells };
}
function isAssign(p, chs, order, IS) {
  const I = isIdeas(p, chs); const kd = (s) => (s.flow ? 'flow' : s.map ? 'map' : s.pm ? 'pmatch' : s.kind === 'essay' ? s.form : s.kind); const LV = { k: 'م', a: 'ت', r: 'س' };
  const has = (ci, k) => I.filter((x) => x.ch === chs[ci].n && SCB.can(x, k)); const secHas = (s, k) => s.ci.reduce((a, ci) => a + has(ci, k).length, 0);
  const put = (sl, S) => {
    const k = kd(sl.s); const q = shuffle(S.q.filter((x) => has(x.ci, k).length)).sort((a, b) => b.v - a.v)[0] || shuffle(S.q)[0]; const L = new Set(has(q.ci, k).flatMap((x) => x.ob.map((o) => LV[o[0]])));
    sl.ci = q.ci; sl.lv = sl.s.pref.find((l) => L.has(l)) || [...L][0] || sl.s.pref[0]; q.v -= sl.s.mk; S.v -= sl.s.mk; const c = IS.cells.find((x) => x.ci === sl.ci && x.lv === sl.lv); if (c) c.act += sl.s.mk;
  };
  // التوصيل كله من قسم واحد حتى تتجانس قائمته
  const mt = order.filter((sl) => sl.s.kind === 'match'); if (mt.length) { const ms = isMatchSecs(p, chs, mt.length); const ok = IS.secs.filter((s) => ms.includes(s.sec)); const S = shuffle(ok.length ? ok : IS.secs)[0]; mt.forEach((sl) => put(sl, S)); }
  order.filter((sl) => sl.s.kind !== 'match').forEach((sl) => { const k = kd(sl.s); const c = IS.secs.filter((s) => (!sl.s.sec || s.sec === sl.s.sec) && secHas(s, k)); put(sl, shuffle(c.length ? c : IS.secs).sort((a, b) => b.v - a.v)[0]); });
}
function scPlan(p, chs) {
  if (szOf(p)) return szPlan(p, chs);
  const L = scLayout(p, chs);
  // لا توصيل في الدروس المختارة: تنتقل درجاته إلى الاختيار وصح وخطأ
  if (isIs(p)) { const mi = L.findIndex((q) => q.parts.some((x) => x.kind === 'match')); if (mi >= 0 && !isMatchSecs(p, chs, L[mi].parts[0].items.length).length) { let m = L[mi].parts[0].items.length; L.splice(mi, 1); const T = ['mcq', 'tf'].map((k) => L.flatMap((q) => q.parts).find((x) => x.kind === k && x.items.length)).filter(Boolean); for (let j = 0; m > 1e-9 && T.length; j++) { const x = T[j % T.length]; const u = Math.min(m, x.items[0].mk); x.items.push({ ...x.items[0], mk: u }); m -= u; } } }
  const IS = isIs(p) ? isShare(chs, perTot(p)) : null; const cu = cuOf(p); const cells = IS ? IS.cells : (cu ? cuCells(chs, cu) : mathCells(chs, perTot(p), SC_X[scTmplOf(p)] ? 0.5 : 1)).map((x) => ({ ...x })); const dch = scDiagChs(p, chs);
  // كل فقرة تأخذ خلية (فصل × مستوى) فيها درجات كافية، بالمستوى المفضل لنوعها، والفصل الأكثر رصيدًا (فتتوزع على الفصول)
  const slots = []; L.forEach((q, qi) => q.parts.forEach((pt, pi) => pt.items.forEach((s, ii) => slots.push({ s, qi, pi, ii }))));
  const order = [...slots].sort((a, b) => b.s.mk - a.s.mk);
  // جدول المواصفات المعتمد يحدد عدد كل نوع فقرة في كل فصل ومستواه (c.mix): يُفرض متى طابق مجموعه هيكل النموذج
  const mixKinds = ['tf', 'mcq', 'match', 'essay'];
  const mixOK = !cu && chs.length > 0 && chs.every((c) => c.mix) && mixKinds.every((k) => chs.reduce((a, c) => a + c.mix[k].reduce((x, y) => x + y, 0), 0) === slots.filter((sl) => sl.s.kind === k).length);
  if (mixOK) {
    const calcOk = (ci) => scBankCalc(p, chs[ci]) && chs[ci].lessons.some((Lx) => SC_CALC_RE.test([...Lx.a, ...Lx.r, ...Lx.k].join(' ')));
    mixKinds.forEach((k) => {
      const tok = shuffle(chs.flatMap((c, ci) => c.mix[k].flatMap((n, j) => Array.from({ length: n }, () => ({ ci, lv: MLV[j] })))));
      const sk = slots.filter((sl) => sl.s.kind === k).sort((a, b) => (b.s.form === 'calc') - (a.s.form === 'calc'));
      sk.forEach((sl) => {
        let j = sl.s.form === 'calc' ? tok.findIndex((t) => calcOk(t.ci)) : 0;
        if (j < 0) { j = 0; sl.s.form = 'explain'; }
        const t = tok.splice(j, 1)[0]; const cell = cells.find((x) => x.ci === t.ci && x.lv === t.lv); if (cell) cell.v -= sl.s.mk; sl.ci = t.ci; sl.lv = t.lv;
      });
    });
  }
  if (IS) isAssign(p, chs, order, IS);
  if (cu) cuScAssign(p, chs, slots, cells);
  for (const sl of mixOK || IS || cu ? [] : order) {
    const calcOk = (ci) => scBankCalc(p, chs[ci]) && chs[ci].lessons.some((Lx) => SC_CALC_RE.test([...Lx.a, ...Lx.r, ...Lx.k].join(' ')));
    // الرسم: في فصل له رسم، والأكثر رصيدًا (مجموع مستوياته)
    const chV = (ci) => cells.filter((x) => x.ci === ci).reduce((a, x) => a + x.v, 0);
    const pickCell = (lvs, strict) => cells.filter((x) => lvs.includes(x.lv) && (!strict || x.v >= sl.s.mk) && (sl.s.form !== 'calc' || calcOk(x.ci)) && (sl.s.kind !== 'diag' || dch.includes(x.ci))).sort((a, b) => (sl.s.kind === 'diag' ? chV(b.ci) - chV(a.ci) : 0) || b.v - a.v || lvs.indexOf(a.lv) - lvs.indexOf(b.lv))[0];
    let c = null;
    if (sl.s.kind === 'diag') { // الرسم الأقل استعمالًا عند هذا المعلم إن كان في فصله متسع
      const bw = divCur().bw || {}; const nd = (ci) => Math.min(...chs[ci].lessons.flatMap((_, li) => scDiagsOf(p, chs[ci].n, li)).map((d) => bw['dg' + d] || 0));
      const ok = dch.filter((ci) => chV(ci) >= sl.s.mk); const lo = Math.min(...ok.map(nd)); const go = ok.filter((ci) => nd(ci) === lo).sort((a, b) => chV(b) - chV(a)); if (go.length && go.length < ok.length) c = cells.filter((x) => x.ci === go[0] && sl.s.pref.includes(x.lv)).sort((a, b) => b.v - a.v)[0] || null;
    }
    for (const lv of c ? [] : sl.s.pref) { c = pickCell([lv], true); if (c) break; }
    if (!c && sl.s.kind === 'diag') c = pickCell(sl.s.pref, false) || pickCell(MLV, false);
    if (!c) c = pickCell(MLV, true) || pickCell(sl.s.pref, false) || pickCell(MLV, false);
    if (!c && sl.s.form === 'calc') { sl.s.form = 'explain'; c = cells.filter((x) => x.v >= sl.s.mk).sort((a, b) => b.v - a.v)[0] || cells.sort((a, b) => b.v - a.v)[0]; }
    c.v -= sl.s.mk; sl.ci = c.ci; sl.lv = c.lv;
  }
  // الأهداف: لكل فصل ومستوى قائمة بالتناوب على الدروس
  const queues = {};
  const objFor = (ci, lv, calc) => {
    for (const l2 of [lv, 'ت', 'م', 'س']) {
      const k = ci + l2; const key = { 'م': 'k', 'ت': 'a', 'س': 'r' }[l2];
      if (!queues[k] || !queues[k].length) { const ls = chs[ci].lessons.map((Lx, li) => divSort(shuffle(Lx[key].map((o) => ({ li, obj: o }))), chs[ci].n)); const out = []; let more = true; while (more) { more = false; for (const X of shuffle(ls)) { const x = X.shift(); if (x) { out.push(x); more = true; } } } queues[k] = out; }
      const q = queues[k]; if (!q.length) continue;
      const j = calc ? Math.max(0, q.findIndex((x) => SC_CALC_RE.test(x.obj + ' ' + chs[ci].lessons[x.li].name))) : 0;
      const x = q.splice(j, 1)[0]; q.push(x); return x;
    }
    return { li: 0, obj: chs[ci].title };
  };
  const Q = L.map((q, qi) => ({ t: `السؤال ${AR_ORD[qi]}`, skill: q.skill, parts: q.parts.map((pt) => ({ kind: pt.kind, head: pt.head, nopts: pt.nopts, ...(pt.nocd && { nocd: 1 }), ...(pt.ck && { ck: 1 }), ...(pt.nm && { nm: 1 }), ...(pt.pq && { pq: 1 }), items: [] })) }));
  slots.forEach((sl) => {
    const c = chs[sl.ci]; const o = objFor(sl.ci, sl.lv, sl.s.form === 'calc'); const Lx = c.lessons[o.li] || {};
    Q[sl.qi].parts[sl.pi].items[sl.ii] = { kind: sl.s.kind, form: sl.s.form || '', n: sl.s.n || 0, mk: sl.s.mk, ...scFlags(sl.s), ci: sl.ci, ch: c.n, chTitle: c.title, lesson: Lx.name || '', li: o.li, page: Lx.p || 0, ref: Lx.nt || '', lv: sl.lv, obj: o.obj, nopts: Q[sl.qi].parts[sl.pi].nopts || 0 };
  });
  Q.forEach((q) => { q.mk = q.parts.reduce((a, pt) => a + pt.items.reduce((b, x) => b + x.mk, 0), 0); });
  scPlacePics(Q, p, chs);
  return { Q, cells: cells.map((x) => ({ ch: chs[x.ci].n, lv: x.lv, req: x.req, act: x.act })) };
}
// الرسم: درس له رسم في الفصل المختار، ورسم منه، و٥ أجزاء عشوائية تُرقَّم بترتيبها (يسار ثم يمين)
function scDiagPick(it, p, chs, avoid) {
  const c = chs[it.ci] || chs.find((x) => x.n === it.ch); if (!c) return it;
  // الرسم الأقل استعمالًا في الفصل كله (لا في درس يُختار عشوائيًا)، وعند التساوي قد يُفضَّل درس الفقرة
  const cd = c.lessons.flatMap((_, li) => scDiagsOf(p, c.n, li).map((d) => [li, d])); if (!cd.length) return it;
  const nb = ([, d]) => (divCur().bw || {})['dg' + d] || 0; const av = cd.filter(([, d]) => d !== avoid); const pool = av.length ? av : cd;
  const lo = Math.min(...pool.map(nb)); const best = pool.filter((x) => nb(x) === lo); const own = best.filter(([li]) => li === it.li);
  const [li, pic] = shuffle(own.length && Math.random() < 0.5 ? own : best)[0];
  const mk = SC_PIC.diag[pic].marks; const n = Math.min(it.n || 5, mk.length);
  const sel = shuffle(mk.map((_, i) => i)).slice(0, n).sort((a, b) => a - b);
  const L = c.lessons[li]; const obj = (L.k || []).find((o) => /أجزاء|تركيب|مكونات|أعضاء|عضو|يسمي|تسمية|يحدد|تحديد/.test(o)) || (L.k || [])[0] || L.name;
  return Object.assign(it, { li, lesson: L.name, page: L.p || 0, ref: L.nt || '', obj, pic, sel, names: sel.map((i) => mk[i].name), mk: n, gok: true, warn: false, why: '' });
}
// صور الاختيار من متعدد: فقرات (معرفة/تطبيق) لدروسها صور، بحد ٣ (٢ في قالب الدليل)، كل صورة مرة واحدة
const SC_PICW = new Set(['صور', 'مجاور', 'ثلاث', 'نموذج', 'مستوي', 'تظهر', 'توضح']);
const scPicRel = (name, text) => { // كم كلمة من وصف الصورة لها صلة بالنص
  const cut = (t) => scTok(t).map((w) => w.replace(/ي$/, '')).filter((w) => w.length > 2 && !SC_PICW.has(w)); const Q = cut(text);
  const rel = (x, y) => x === y || (Math.min(x.length, y.length) >= 4 && (x.includes(y) || y.includes(x))) || (x.slice(0, 3) === y.slice(0, 3) && Math.min(x.length, y.length) <= 5);
  return cut(name).filter((w) => Q.some((q) => rel(w, q))).length;
};
// سؤال لا صلة له بالصورة (ذُكرت الصورة في أوله فقط): تُحذف الصورة وعبارتها ويبقى السؤال سليمًا
function scPicFit(it) {
  if (it.kind !== 'mcq' || !it.picName || it.warn) return it;
  const m = it.stem.match(/^\s*(?:في الصور[ةه] المجاورة(?:\s+ل[^،؛]*)?|الصور[ةه] المجاورة (?:توضح|تظهر|تُظهر|تبين|تبيّن)[^،؛]*)\s*[،؛]\s*/); if (!m) return it;
  const q = it.stem.slice(m[0].length); if (q.length < 12) return it;
  if (/(?:^|\s)(?:[وفبكل]*(?:هذ[اهي]\S*|تلك|ذلك|الصور\S*|الظاهر\S*|الموضح\S*|المبين\S*|المشار|الأداة|الجهاز|الشكل)|لل(?:أداة|جهاز|شكل)|(?:من|في|ب|ل|علي|إلي|داخل|بين|عن)(?:ها|ه|هم|هما))(?=\s|$|[،؟])/.test(q)) return it;
  if (!/^\s*في الصور[ةه] المجاورة\s*[،؛]/.test(m[0]) && /[\u0621-\u064A]{2,}(?:ها|هم|هما)(?=\s|$|[،؟.])/.test(q)) return it; // ضمير يعود على وصف الصورة المحذوف
  if (scPicRel(it.picName, q + ' ' + it.options.join(' '))) return it;
  const o = { ...it, stem: q }; delete o.pic; delete o.picName; delete o.pv; return o;
}
function scPlacePics(Q, p, chs) {
  Q.forEach((q) => q.parts.forEach((pt) => pt.items.forEach((it) => { if (it.kind === 'diag') scDiagPick(it, p, chs); })));
  if (p.spic === false || typeof SC_PIC === 'undefined') return;
  const used = new Set(); const max = SC_X[scTmplOf(p)] ? 5 : ['guide', 'ct'].includes(scTmplOf(p)) ? 2 : /^p[12]$/.test(p.sgrade) ? (perTot(p) === 10 ? 2 : perOf(p) ? 4 : 6) : 3; let k = 0; /* الثاني الابتدائي: صور الكتاب أكثر */ const PQ = new Set(Q.flatMap((q) => q.parts.filter((pt) => pt.pq).flatMap((pt) => pt.items)));
  const mcq = shuffle(Q.flatMap((q) => q.parts.filter((pt) => pt.kind === 'mcq').flatMap((pt) => pt.items)).filter((it) => it.lv !== 'س'));
  // الهدف المتصل بالصورة أولًا، فيأتي السؤال عنها فعلًا
  const cand = mcq.map((it) => { const L = shuffle(scLessonPics(p, it.ch, it.li).t.filter((x) => SC_PIC.img[x])).map((x) => [scPicRel(SC_PIC.names[x] || '', it.obj), x]).sort((a, b) => b[0] - a[0]); return [it, L]; }).filter((x) => x[1].length).sort((a, b) => PQ.has(b[0]) - PQ.has(a[0]) || b[1][0][0] - a[1][0][0]);
  for (const [it, L] of cand) {
    if (k >= max) break;
    const t = (L.find((x) => !used.has(x[1])) || [])[1]; if (!t) continue;
    used.add(t); it.pic = t; it.picName = SC_PIC.names[t]; k++;
  }
}
const scItems = (f) => (f.sc ? f.sc.Q.flatMap((q) => q.parts.flatMap((pt) => pt.items)) : []);
const scSpecOut = (it) => ({ kind: it.kind, form: it.form || '', n: it.n || 0, ch: it.ch, chTitle: it.chTitle, lesson: it.lesson, obj: it.obj, lv: it.lv, mk: it.mk, ref: it.ref || '', pic: it.picName || '', want: it.want || '', angle: (it.kind === 'essay' && SC_FORM_HINT[it.form]) || (it.kind === 'tf' && it.want === 'false' && it.why ? TF_FALSE : '') || it.angle || '' });

// ----- التوليد -----
async function scCall(section, items, ctx, p) {
  const s = scSpecOf(p);
  const body = { section, grade: s ? s.grade : '', term: p.term === '2' ? 'الثاني' : 'الأول', difficulty: p.diff, items, ctx: { simple: !!p.simple && p.diff === 'veasy', names: pick(['محمد', 'خالد', 'فهد', 'سعد', 'عبدالله', 'فيصل', 'تركي', 'ناصر', 'نورة', 'سارة', 'هند', 'ريم'], 4), scenes: divScenes('sc', 3), diff: p.diff, ...(ctx || {}) } };
  return genInvoke(body);
}
// اسما المفهومين من نص السؤال «قارن بين س و ص من حيث…» حين يعيد الذكاء الاصطناعي عنوانين عامين
const SC_CPH = /^(ال)?(مفهوم|عنصر|طرف|شيء)\s*(ال)?(أول|ثاني|[12١٢أب])$/;
function scCmpNames(q) {
  const t = String(q || ''); const end = '(?=\\s+(?:من\\s+حيث|من\\s+ناحية|في|كما|بناء|وفق)|\\s*[؟?.:،]|\\s*$)'; const W = '[^\\s؟?.:،]+';
  const m = new RegExp(`بين\\s+(?:كل\\s+من\\s+)?(ال${W}(?:\\s+${W}){0,4}?)\\s+و(?:بين\\s+)?(ال${W}(?:\\s+${W}){0,3}?)${end}`).exec(t) || new RegExp(`بين\\s+(${W}(?:\\s+${W}){0,2}?)\\s+و(${W}(?:\\s+${W}){0,2}?)${end}`).exec(t);
  if (!m || m[1] === m[2] || m[1].split(/\s+/).length !== m[2].split(/\s+/).length || / (و|اللذ|اللت|الذي|التي)/.test(` ${m[1].replace(/^\S+/, '')} ${m[2].replace(/^\S+/, '')}`)) return null;
  return [m[1], m[2]];
}
// قانون من الذكاء الاصطناعي (حروف لاتينية) يُحسب هنا: لا يُقبل إلا أرقام ومتغيرات وعمليات
function scEvalFormula(f, vars) {
  const m = /^\s*([A-Za-z]\w*)\s*=\s*(.+)$/.exec(String(f || '')); if (!m) return NaN;
  let e = m[2]; const keys = Object.keys(vars || {}).sort((a, b) => b.length - a.length);
  for (const k of keys) { const v = +vars[k]; if (!Number.isFinite(v)) return NaN; e = e.replace(new RegExp(`\\b${k}\\b`, 'g'), `(${v})`); }
  e = e.replace(/\^/g, '**').replace(/×/g, '*').replace(/÷/g, '/');
  if (!/^[\d\s.+\-*/()]+$/.test(e)) return NaN;
  try { const r = Function(`"use strict";return (${e});`)(); return Number.isFinite(r) ? r : NaN; } catch { return NaN; }
}
const scNum = (x) => { const v = typeof x === 'number' ? x : parseFloat(String(x ?? '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.')); return Number.isFinite(v) ? v : NaN; };
const scFmt = (v) => ARD(String(Math.round(v * 1000) / 1000)).replace('.', '٫');
// فحص المصطلح: الإجابة ظاهرة في نص الفقرة، أو تخص درسًا آخر لا درس الفقرة
const scStem = (w) => arNorm0(w).replace(/^(?:[وفبكل]?ال|لل)/, '');
const arNorm0 = (t) => String(t || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^\u0621-\u064Aa-zA-Z\s]/g, ' ').replace(/\s+/g, ' ').trim();
const SC_GENW = new Set(['قوه', 'قانون', 'طاقه', 'جهاز', 'عمليه', 'ماده', 'مواد', 'مقياس', 'مبدا', 'نظريه', 'ظاهره', 'حاله', 'مرحله', 'نوع']);
function scTermBad(s, answer, spec) {
  const aw = arNorm0(answer).split(' ').map(scStem).filter((w) => w.length > 2); if (!aw.length) return '';
  const core = aw.filter((w) => !SC_GENW.has(w)); const sw = new Set(arNorm0(s).split(' ').map(scStem));
  if ((core.length ? core : aw).every((w) => sw.has(w))) return 'الإجابة ظاهرة في نص الفقرة';
  const a = aw.join(' '); const has = (t) => ` ${arNorm0(t).split(' ').map(scStem).join(' ')} `.includes(` ${a} `);
  if (!spec.ref || has(spec.ref) || has(spec.lesson) || has(spec.obj)) return '';
  const book = Object.values(SC_SPECS).find((b) => b.chapters.some((c) => c.lessons.some((l) => l.nt === spec.ref)));
  return book && book.chapters.some((c) => c.n !== spec.ch && c.lessons.some((l) => l.nt && has(l.nt))) ? 'المصطلح من درس آخر' : '';
}
// انتماء الفقرة إلى فصلها: تُقارن كلماتها بملخصات دروس الكتاب، ويُرفض ما هو ألصق بفصل آخر بفارق واضح
const scTok = (t) => [...new Set(arNorm0(t).split(' ').map((w) => scStem(w).replace(/(?:ات|ين|ون|ها|هم|ه|ا)$/, '')).filter((w) => w.length > 2))];
const SC_LEX = new Map();
function scLexOf(spec) {
  if (!spec.ref) return null; if (SC_LEX.has(spec.ref)) return SC_LEX.get(spec.ref);
  const book = Object.values(SC_SPECS).find((b) => b.chapters.some((c) => c.n === spec.ch && c.lessons.some((l) => l.nt === spec.ref))); let lex = null;
  if (book && book.chapters.length > 1 && book.chapters.every((c) => c.lessons.every((l) => l.nt))) {
    const chs = book.chapters.map((c) => ({ n: c.n, w: new Set(scTok(c.title + ' ' + c.lessons.map((l) => [l.name, l.nt, ...l.k, ...l.a, ...l.r].join(' ')).join(' '))) }));
    const df = {}; chs.forEach((c) => c.w.forEach((w) => { df[w] = (df[w] || 0) + 1; })); lex = { chs, df, N: chs.length };
  }
  SC_LEX.set(spec.ref, lex); return lex;
}
function scOff(text, spec) {
  const L = scLexOf(spec); if (!L) return ''; const tk = scTok(text);
  const sc = L.chs.map((c) => ({ n: c.n, v: tk.reduce((a, w) => a + (c.w.has(w) ? Math.log(L.N / L.df[w]) : 0), 0) }));
  const own = (sc.find((x) => x.n === spec.ch) || { v: 0 }).v; const o = Math.max(...sc.filter((x) => x.n !== spec.ch).map((x) => x.v));
  return o >= SC_OFF[0] && o > own * SC_OFF[1] ? 'الفقرة من فصل آخر' : '';
}
const SC_OFF = [3.2, 2.2];
// الابتدائي والمتوسط: أرقام عربية في نص الفقرة، وتبقى أرقام الصيغ الكيميائية (2H₂O) كما هي
function scDig(it, spec) {
  if (!spec.ref || !Object.entries(SC_SPECS).some(([k, b]) => /^(?:p|g|m[1-3])/.test(k) && b.chapters.some((c) => c.n === spec.ch && c.lessons.some((l) => l.nt === spec.ref)))) return it;
  const f = (t) => (typeof t === 'string' ? t.replace(/(?<![A-Za-z0-9₀-₉.])(\d+)(?:\.(\d+))?(?![A-Za-z0-9])/g, (_, a, b) => ARD(a) + (b ? '٫' + ARD(b) : '')) : t);
  ['stem', 's', 'fix', 'a', 'b', 'q', 'answer', 'head2'].forEach((k) => { if (it[k]) it[k] = f(it[k]); });
  ['options', 'items', 'cats'].forEach((k) => { if (Array.isArray(it[k])) it[k] = it[k].map(f); });
  if (it.words) it.words.forEach((w) => { w.w = f(w.w); w.cat = f(w.cat); }); if (it.steps) it.steps.forEach((x) => { x.t = f(x.t); });
  if (it.table) { it.table.cols = it.table.cols.map(f); it.table.rows.forEach((x) => { x.aspect = f(x.aspect); x.a = f(x.a); x.b = f(x.b); }); }
  return it;
}
function scNorm(raw, spec) {
  const it = scPicFit(scDig(scNormBase(raw, spec), spec));
  // ذُكرت صورة أو رسم ولا شيء مطبوع مع الفقرة
  if (!it.warn && !it.pic && !['diag', 'order', 'classify'].includes(it.kind) && /(?:الصور[ةه]|الشكل|الرسم(?: البياني)?) (?:المجاور|أعلاه|أدناه|التالي|الآتي|المرفق|الموضح)|^\s*في (?:الصور[ةه]|الشكل|الرسم)\s*[،؛]/.test(`${it.stem || ''} ${it.s || ''} ${it.q || ''}`)) return { ...it, warn: true, why: 'السؤال يذكر صورة غير موجودة' };
  if (it.warn || !['mcq', 'tf', 'match', 'term', 'essay'].includes(it.kind)) return it;
  const why = scOff([it.stem, it.s, it.q, it.a, it.b, it.kind === 'tf' ? it.fix : it.answer, it.kind === 'mcq' ? it.options[it.ans] : ''].filter(Boolean).join(' '), spec);
  return why ? { ...it, warn: true, why } : it;
}
function scNormBase(raw, spec) {
  const r = raw || {}; const base = { ...spec, warn: false, why: '', gok: false };
  if (spec.kind === 'mcq') {
    const n = spec.nopts || 4; let options = (Array.isArray(r.options) ? r.options : []).map(arT).filter(Boolean).slice(0, n);
    const ans0 = options.findIndex((o) => o === arT(r.answer)); const dup = new Set(options).size !== options.length;
    let ans = ans0; if (ans0 >= 0) { const c = options[ans0]; options = shuffle(options); ans = options.indexOf(c); }
    while (options.length < n) options.push('');
    const stem = arT(r.q || r.stem); const allp = options.some((o) => /(?:ما سبق|ما ذكر|مما سبق|مما ذكر|الخيارات (?:السابقة|صحيحة))/.test(o)); const nopic = !!spec.pic && !/الصور[ةه]/.test(stem);
    return { ...base, stem, options, ans: Math.max(0, ans), warn: ans0 < 0 || dup || !r.q || nopic || allp, why: allp ? 'خيار «جميع ما سبق» لا يصلح مع خلط الخيارات' : ans0 < 0 ? 'لم تُحدَّد الإجابة الصحيحة' : dup ? 'خياران متطابقان' : nopic ? 'السؤال لا يشير إلى الصورة' : '' };
  }
  if (spec.kind === 'tf') { const a = r.answer === true || String(r.answer).toLowerCase() === 'true' || r.answer === 'صح'; const cl = tfClash(r.s, a, r.fix); return { ...base, s: arT(r.s), ans: a, fix: arT(r.fix), warn: !r.s || !!cl || (!!spec.want && a !== (spec.want === 'true')), ...(cl ? { why: cl } : {}) }; }
  if (spec.kind === 'match') return { ...base, a: arT(r.a), b: arT(r.b), warn: !r.a || !r.b };
  if (spec.kind === 'term') { const s = arT(r.s).replace(/_{2,}|\.{4,}|…+/, '..........'); const why = scTermBad(s, arT(r.answer), spec); return { ...base, s, answer: arT(r.answer), why, warn: !!why || !r.s || !r.answer || !/\.{10}/.test(s) || (arT(r.s).match(/_{2,}|\.{4,}|…+/g) || []).length !== 1 }; }
  if (spec.kind === 'classify') {
    const cats = (Array.isArray(r.cats) ? r.cats : []).map(arT).filter(Boolean).slice(0, 3);
    const items = (Array.isArray(r.items) ? r.items : []).map((x) => ({ w: arT(x && x.w), cat: arT(x && x.cat) })).filter((x) => x.w && cats.includes(x.cat)).slice(0, spec.n || 4);
    return { ...base, cats, words: items, warn: cats.length < 2 || items.length < Math.min(4, spec.n || 4) };
  }
  if (spec.kind === 'order') {
    const items = (Array.isArray(r.items) ? r.items : []).map(arT).filter(Boolean).slice(0, spec.n || 4);
    let perm = shuffle(items.map((_, i) => i)); if (perm.every((x, i) => x === i) && perm.length > 1) perm = [...perm.slice(1), perm[0]];
    const h = arNorm0(r.head); // الترتيب لتسلسل حقيقي (خطوات، مراحل، من الأكبر إلى الأصغر)، لا لخصائص أو أمثلة
    const noSeq = /خصائص|صفات|امثله|انواع|مميزات/.test(h) && !/خطوات|مراحل|اطوار|تسلسل|تصاعدي|تنازلي|من ال\S+ الي/.test(h);
    return { ...base, head2: arT(r.head), items, perm, warn: items.length < 3 || noSeq, why: noSeq ? 'لا يوجد تسلسل حقيقي للترتيب' : '' };
  }
  // مقالي
  const steps0 = (Array.isArray(r.steps) ? r.steps : []).map((x) => ({ t: arT(x && (x.t || x)), mk: Math.max(0, +(x && x.mk) || 0) })).filter((x) => x.t).slice(0, 6);
  const it = { ...base, form: spec.form || 'explain', q: arT(r.q), answer: arT(r.answer), steps: steps0, table: null, calc: null };
  if (spec.form === 'compare' && r.table && Array.isArray(r.table.rows)) {
    const cols = (Array.isArray(r.table.cols) ? r.table.cols : []).map(arT).slice(0, 2);
    const rows = r.table.rows.map((x) => ({ aspect: arT(x && x.aspect), a: arT(x && x.a), b: arT(x && x.b) })).filter((x) => x.aspect).slice(0, Math.max(2, spec.mk));
    const nm = cols.some((c) => SC_CPH.test(c)) ? scCmpNames(it.q) : null; if (nm) { cols[0] = nm[0]; cols[1] = nm[1]; }
    if (cols.length === 2 && rows.length) it.table = { cols, rows };
  }
  if (spec.form === 'calc' && r.calc && r.calc.formula) {
    const vars = {}; Object.entries(r.calc.vars || {}).forEach(([k, v]) => { vars[k] = scNum(v); });
    const got = scEvalFormula(r.calc.formula, vars); const said = scNum(r.calc.result);
    it.calc = { formula: String(r.calc.formula).slice(0, 40), vars, result: Number.isFinite(got) ? got : said, unit: arT(r.calc.unit) };
    if (Number.isFinite(got)) { it.gok = true; if (!Number.isFinite(said) || Math.abs(got - said) > 1e-6 * Math.max(1, Math.abs(got))) it.answer = `${scFmt(got)} ${it.calc.unit}`.trim(); }
  }
  if (!it.steps.length && it.table) it.steps = it.table.rows.map((x) => ({ t: 'المقارنة من حيث: ' + x.aspect, mk: spec.mk / it.table.rows.length }));
  const sum = it.steps.reduce((a, x) => a + x.mk, 0);
  if (it.steps.length && Math.abs(sum - spec.mk) > 0.01) { const each = Math.floor((spec.mk / it.steps.length) * 2) / 2; it.steps.forEach((x) => { x.mk = each; }); it.steps[it.steps.length - 1].mk = spec.mk - each * (it.steps.length - 1); }
  it.warn = !it.q || (!it.answer && !it.table);
  // «قارن»: جدول كامل باسمي المفهومين، وإلا تُعاد كتابته
  if (it.form === 'compare' && !it.warn) { const t = it.table; if (!t || t.cols.some((c) => !c || SC_CPH.test(c)) || t.rows.some((x) => !x.a || !x.b)) { it.warn = true; it.why = 'جدول المقارنة غير مكتمل'; } }
  return it;
}
// المقطع البرمجي المرافق للسؤال (المهارات الرقمية): يبقى حرفيًا ومن اليسار إلى اليمين
const scCodeAr = (it) => /[ء-ي]/.test(it.code.replace(/#.*|"[^"]*"|'[^']*'/g, '')); // لبنات سكراتش وكودو عربية فتُعرض من اليمين
const scCodeH = (it) => (it && it.code ? `<pre class="pyc" dir="${scCodeAr(it) ? 'rtl' : 'ltr'}"${scCodeAr(it) ? ' style="direction:rtl;text-align:right"' : ''}>${esc(it.code)}</pre>` : '');
const scCodeD = (D, it, keep = true) => (it && it.code ? it.code.split('\n').map((t) => new D.Paragraph({ bidirectional: scCodeAr(it), alignment: scCodeAr(it) ? D.AlignmentType.RIGHT : D.AlignmentType.LEFT, keepNext: keep, keepLines: true, spacing: { before: 0, after: 0 }, indent: { left: 200 }, children: [new D.TextRun({ ...(scCodeAr(it) && { rightToLeft: true }), text: t, font: 'Courier New', size: 22, sizeComplexScript: 22 })] })) : []);
const scText = (it) => (it.code ? `${it.stem || it.q} | المقطع: ${it.code.replace(/\n/g, ' ⏎ ')}` : '') || it.stem || it.s || it.q || (it.a ? it.a + ' ← ' + it.b : '') || (it.items || []).join('، ') || (it.words || []).map((x) => x.w).join('، ');
// البنك أولًا (للمقررات التي لها بنك)، وما لا يغطيه يُكمله المسار المعتاد
async function scRun(ex, avoid, onProg) {
  if (!scBankOf(ex.meta)) return scRunAI(ex, avoid, onProg);
  const parts = ex.sc.Q.flatMap((q) => q.parts); const its = parts.flatMap((pt) => pt.items);
  const gen = scGenOn(ex.meta); onProg && onProg(gen ? { gpick: '', ggen: 'wait', grev: 'wait' } : { sobj: '', sess: '', sreview: '' }); tfAssign(its, ex.meta); const pat = its.some((x) => x.want);
  const zp = szOf(ex.meta) ? szAI(ex).catch((e) => console.warn('sz', e)) : null; let left = await scBankFill(ex, parts.flatMap((pt) => pt.items.map((_, i) => [pt, i])).filter(([pt, i]) => !szFx(pt.items[i]))); let errors = [];
  if (isIs(ex.meta) && left.length) { left.forEach(([pt, i]) => { if (pt.kind === 'essay') pt.items[i].form = 'explain'; }); await scBankFill(ex, left, null, true); left = []; } // لا يُكتب سؤال شرعي من غير البنك أبدًا
  if (gen) onProg && onProg({ gpick: 'ok', ggen: '', grev: 'wait' });
  if (left.length) {
    const ps = [...new Set(left.map((x) => x[0]))]; const tmp = ps.map((pt) => { const ix = left.filter((x) => x[0] === pt).map((x) => x[1]); return { pt, ix, np: { ...pt, items: ix.map((i) => pt.items[i]) } }; });
    errors = await scRunAI({ ...ex, sc: { Q: [{ parts: tmp.map((x) => x.np) }] } }, avoid, gen ? null : onProg); tmp.forEach(({ pt, ix, np }) => ix.forEach((i, j) => { pt.items[i] = np.items[j]; }));
  }
  if (gen) { const lf = new Set(left.map(([pt, i]) => pt.items[i])); try { await SCG.run(ex, parts.flatMap((pt) => pt.items.map((x, i) => [pt, i])).filter(([pt, i]) => !lf.has(pt.items[i]) && !szFx(pt.items[i])), onProg && ((s) => onProg({ gpick: 'ok', ...s }))); } catch (e) { console.warn('scgen', e); onProg && onProg({ gpick: 'ok', ggen: 'ok', grev: 'ok', txt: { grev: 'اكتملت أسئلة الاختبار' } }); } }
  parts.forEach((pt) => { if (pt.kind === 'mcq' || pt.kind === 'match' || (pt.kind === 'tf' && !pat)) pt.items = shuffle(pt.items); if (pt.kind === 'match') pt.perm = scPerm(pt.items.length); if (pt.kind === 'term') pt.bank = shuffle(pt.items.map((x) => x.answer).filter(Boolean)); });
  if (zp) { await zp; szDone(ex); divSave(); }
  if (!left.length && !gen) onProg && onProg({ sobj: 'ok', sess: 'ok', sreview: 'ok' });
  return errors;
}
async function scRunAI(ex, avoid, onProg) {
  const p = ex.meta; const st = { sobj: '', sess: '', sreview: '' }; onProg && onProg(st);
  const errors = []; const Q = ex.sc.Q;
  divAssign(Q.flatMap((q) => q.parts.flatMap((pt) => pt.items)), 'sc', p); tfAssign(Q.flatMap((q) => q.parts.flatMap((pt) => pt.items)), p);
  const parts = Q.flatMap((q) => q.parts);
  const obj = parts.filter((pt) => ['mcq', 'tf', 'match', 'term'].includes(pt.kind)); const es = parts.filter((pt) => !['mcq', 'tf', 'match', 'term', 'diag'].includes(pt.kind));
  const gen = async (pt) => {
    for (let i = 0; i < pt.items.length; i += 10) {
      const part = pt.items.slice(i, i + 10);
      let r = null; for (let a = 0; a < 2 && !r; a++) { try { r = await scCall('science', part.map(scSpecOut), { nopts: pt.nopts || 4, avoid: [...((avoid && avoid[pt.kind]) || []), ...scRecent(p)].slice(0, 90) }, p); } catch (e) { if (a) throw e; } }
      part.forEach((s, j) => { pt.items[i + j] = scNorm((r.items || [])[j], s); });
    }
    for (let round = 0; round < 2; round++) { // ناقص؟ يُعاد فوراً
      const miss = pt.items.map((x, i) => (x.warn ? i : -1)).filter((i) => i >= 0); if (!miss.length) break;
      try { const r = await scCall('science', miss.map((i) => scSpecOut(pt.items[i])), { nopts: pt.nopts || 4, avoid: pt.items.map(scText).filter(Boolean) }, p); miss.forEach((i, j) => { const n = scNorm((r.items || [])[j], pt.items[i]); if (!n.warn) pt.items[i] = n; }); } catch { break; }
    }
    if (pt.kind === 'match') pt.perm = scPerm(pt.items.length);
    if (pt.kind === 'term') pt.bank = shuffle(pt.items.map((x) => x.answer).filter(Boolean));
  };
  const job = async (k, list) => { try { await Promise.all(list.map(gen)); st[k] = 'ok'; } catch (e) { st[k] = 'err'; errors.push(e.message); } onProg && onProg(st); };
  await Promise.all([job('sobj', obj), job('sess', es)]);
  st.sreview = 'rev'; onProg && onProg(st);
  await scDedup(parts, p);
  await scReview(ex, p);
  parts.forEach((pt) => { if (pt.kind === 'match') pt.perm = scPerm(pt.items.length); if (pt.kind === 'term') pt.bank = shuffle(pt.items.map((x) => x.answer).filter(Boolean)); });
  st.sreview = 'ok'; onProg && onProg(st);
  return errors;
}
// المفهوم نفسه في التوصيل والمصطلحات معًا (أو مرتين): تُستبدل الفقرة المتأخرة
async function scDedup(parts, p) {
  for (let round = 0; round < 2; round++) {
    const seen = new Set(); const dup = []; const key = (it) => scTok(it.kind === 'term' ? it.answer : it.a).sort().join(' ');
    ['match', 'term'].forEach((k) => parts.filter((pt) => pt.kind === k).forEach((pt) => pt.items.forEach((it, j) => { const x = key(it); if (!x) return; if (seen.has(x)) dup.push([pt, j]); else seen.add(x); })));
    if (!dup.length) return;
    try {
      const base = dup.map(([pt, j]) => (round ? scAltObj(pt.items[j], p) : pt.items[j]));
      const all = parts.filter((pt) => ['match', 'term'].includes(pt.kind)).flatMap((pt) => pt.items); const avoid = [...all.map((x) => (x.kind === 'term' ? x.answer : x.a)), ...dup.map(([pt, j]) => scText(pt.items[j]))].filter(Boolean);
      const r = await scCall('science', base.map(scSpecOut), { avoid }, p);
      dup.forEach(([pt, j], k) => { const n = scNorm((r.items || [])[k], { ...base[k] }); if (!n.warn && !seen.has(key(n))) { pt.items[j] = n; seen.add(key(n)); } });
    } catch { return; }
  }
}
function scPerm(n) { let p; for (let t = 0; t < 20; t++) { p = shuffle(Array.from({ length: n }, (_, i) => i)); if (n < 2 || p.every((x, i) => x !== i)) break; } return p; }
const scReviewLine = (it) => (it.kind === 'mcq' ? `[اختيار من متعدد]${it.picName ? ` [مع الفقرة صورة تُظهر: ${it.picName}]` : ''} ${it.stem}${it.code ? ' | المقطع البرمجي: ' + it.code.replace(/\n/g, ' ⏎ ') : ''} | الخيارات: ${it.options.map((o, j) => `${MLET[j]}) ${o}`).join(' ، ')} | الإجابة المعلَّمة: ${it.options[it.ans]}`
  : it.kind === 'tf' ? `[صح أم خطأ] ${it.s} | الحكم المعلَّم: ${it.ans ? 'صح (true)' : 'خطأ (false)'}`
    : it.kind === 'match' ? `[توصيل] العمود (أ): ${it.a} | ما يناسبه في العمود (ب): ${it.b}`
      : it.kind === 'term' ? `[المصطلح العلمي] ${it.s} | المصطلح المعلَّم: ${it.answer}`
        : it.kind === 'classify' ? `[تصنيف] الفئات: ${it.cats.join(' | ')} | ${it.words.map((x) => `${x.w} ← ${x.cat}`).join(' ، ')}`
          : it.kind === 'order' ? `[ترتيب] ${it.head2 || ''} | الترتيب المعلَّم: ${it.items.join(' ← ')}`
            : `[مقالي: ${SC_FORMN[it.form] || ''}] ${it.q} | الإجابة المعلَّمة: ${it.table ? it.table.rows.map((x) => `${x.aspect}: ${it.table.cols[0]} = ${x.a} ؛ ${it.table.cols[1]} = ${x.b}`).join(' ؛ ') : it.answer}`) + ` | الدرس: ${it.lesson} | الهدف: ${it.obj}`;
async function scReview(ex, p) {
  const list = []; ex.sc.Q.forEach((q) => q.parts.forEach((pt) => pt.items.forEach((it, j) => list.push([pt, j]))));
  const ask = async (pairs) => {
    const out = [];
    for (let i = 0; i < pairs.length; i += 12) {
      const part = pairs.slice(i, i + 12);
      try { const r = await scCall('science_review', part.map(([pt, j]) => scSpecOut(pt.items[j])), { review: part.map(([pt, j]) => scReviewLine(pt.items[j])) }, p); part.forEach((x, k) => out.push([x, (r.items || [])[k] || { ok: true }])); } catch { part.forEach((x) => out.push([x, { ok: true, skip: true }])); }
    }
    return out;
  };
  const fixWith = (it, fix) => {
    if (!fix) return false;
    // لا يقلب المراجع الإجابة (كان يفسد فقرات سليمة): موافقته تُبقي الفقرة، ومخالفته تعيد كتابتها
    if (it.kind === 'mcq') return it.options[it.ans] === fix;
    if (it.kind === 'tf' && /^(true|false|صح|خطأ)$/i.test(fix)) return /true|صح/i.test(fix) === it.ans;
    return false;
  };
  // المراجِع الثاني ثم حَكَم ثالث مستقل لما يرفضه (اثنان من ثلاثة)، وإن رفضاها يُعتمد التصويب المتفق عليه أو تُعاد كتابتها
  const verdict = async (pairs) => {
    const todo = pairs.filter(([pt, j]) => !pt.items[j].gok);
    const r1 = (await ask(todo)).filter(([, v]) => !v.ok && !v.skip); if (!r1.length) return [];
    const m = new Map((await ask(r1.map(([x]) => x))).map(([x, v]) => [x, v])); const bad = [];
    r1.forEach(([x, v]) => { const w = m.get(x) || { ok: true }; if (w.ok || w.skip) return; const f1 = arT(v.fix); const f2 = arT(w.fix); const f = f1 && f2 ? (f1 === f2 ? f1 : '') : f1 || f2; const it = x[0].items[x[1]]; if (fixWith(it, f)) return; it.why = arT(w.why || v.why); bad.push(x); });
    return bad;
  };
  let bad = await verdict(list); const t0 = Date.now();
  for (let round = 0; round < 3 && bad.length && Date.now() - t0 < 60000; round++) {
    const base = bad.map(([pt, j]) => (round >= 1 ? scAltObj(pt.items[j], p) : pt.items[j]));
    try {
      const r = await scCall('science', base.map(scSpecOut), { avoid: bad.map(([pt, j]) => scText(pt.items[j])) }, p);
      const keep = [];
      bad.forEach(([pt, j], k) => { const n = scNorm((r.items || [])[k], { ...base[k] }); if (n.warn) keep.push(bad[k]); else pt.items[j] = n; });
      bad = [...keep, ...(await verdict(bad.filter((b) => !keep.includes(b))))];
    } catch { break; }
  }
  bad.forEach(([pt, j]) => { const it = pt.items[j]; it.warn = true; it.why = 'راجِع هذه الفقرة: ' + (it.why || 'لم تجتز المراجعة'); });
}
function scAltObj(it, p) {
  const s = scSpecOf(p); const c = s && s.chapters.find((x) => x.n === it.ch); if (!c) return it;
  const key = { 'م': 'k', 'ت': 'a', 'س': 'r' }[it.lv]; const pool = [];
  c.lessons.forEach((L, li) => (L[key] || []).forEach((o) => { if (o !== it.obj) pool.push({ li, o }); }));
  const pk = shuffle(pool.filter((x) => x.li === it.li))[0] || shuffle(pool)[0]; if (!pk) return it;
  const L = c.lessons[pk.li] || {}; return { ...it, li: pk.li, lesson: L.name || it.lesson, page: L.p || 0, ref: L.nt || '', obj: pk.o };
}
const SHIST_KEY = 'enjaz_sci_hist_v1';
const scRecent = (p) => divStems(60);
function scHistPush(f) { if (!isScF(f)) return; divRecord(scItems(f), scText); const h = lsGet(SHIST_KEY) || {}; h[scKey(f.meta)] = [...scItems(f).map(scText).filter(Boolean), ...(h[scKey(f.meta)] || [])].slice(0, 60); lsSet(SHIST_KEY, h); }
function scSub(p, chs) { const s = scSpecOf(p); return `${scSubjName(p)} · ${s ? s.grade : ''} · الفصل ${p.term === '2' ? 'الثاني' : 'الأول'} · ${ARD(chs.length)} ${scNonSci(p) ? 'وحدات' : 'فصول'} · ${scNonSci(p) ? `اختبار ${perName(p)} (${ARD(perTot(p))} درجة)` : SC_TMPL[scTmplOf(p)]}`; }
function scNewExam(p, chs, letter) { const pl = scPlan(p, chs); const lsx = {}; chs.forEach((c) => { const o = c.lessons.map((L, li) => (L.k.length + L.a.length + L.r.length ? -1 : li)).filter((li) => li >= 0); if (o.length) lsx[c.n] = o; }); return { v: 1, subj: 'sc', meta: { ...p, tmpl: 'sc', chs: chs.map((c) => c.n), lsx, form: letter }, sc: { Q: pl.Q }, bp: { cells: pl.cells }, mcq: [], tf: [], essay: [] }; }
const scAvoid = (forms) => { const o = {}; forms.forEach((F) => F.sc && F.sc.Q.forEach((q) => q.parts.forEach((pt) => { (o[pt.kind] = o[pt.kind] || []).push(...pt.items.map(scText).filter(Boolean)); }))); return o; };
async function scGenerate() {
  const p = prefs(); const chs = selectedChapters();
  if (!scSpecOf(p)) { toast('لا يتوفر جدول مواصفات لهذا الصف والفصل بعد'); return; }
  if (!chs.length) { toast('اختر فصلاً واحداً على الأقل'); return; }
  if (!await scBankNeed(p)) return;
  if (isIs(p)) { if (!scBankOf(p)) { toast('أسئلة هذا الفصل قيد الإعداد'); return; } if (isIdeas(p, chs).length < 20) { toast('الدروس المختارة قليلة ولا تكفي لاختبار من ٢٠ درجة بلا تكرار: أضف دروسًا أو وحدة أخرى.', 5000); return; } }
  if (nfOf(p) && scBankOf(p) && isIdeas(p, chs).length < nfNeed[nfOf(p)]) { toast(`الدروس المختارة قليلة ولا تكفي لأسئلة «${NF[nfOf(p)].t}» بلا تكرار: أضف دروسًا أو وحدة أخرى، أو اختر النموذج الأساسي.`, 6000); return; }
  if (!cuOk(p, chs)) return;
  if (szOf(p) && !szEnough(p, chs)) { toast('الدروس المختارة لا تكفي لكل أنواع أسئلة «نموذج اختبار مركزي»: أضف فصولًا أو دروسًا، أو اختر قالبًا آخر.', 6000); return; }
  if (!scOk(p)) { toast('مجموع الدرجات لا يساوي ' + ARD(SC_TOT[scModeOf(p.subject, p.sgrade, perK(p), p.stmpl)]) + ': عدّل أعداد الفقرات أولاً.', 5000); return; }
  savePrefs();
  await divLoad('s:' + scKey(p), ((lsGet(SHIST_KEY) || {})[scKey(p)] || []));
  const ex = scNewExam(p, chs, 'A');
  $('genBtn').disabled = true;
  const letters = p.forms && p.forms.length ? p.forms : ['A'];
  GV.letters = letters; gvOpen(letters.length > 1 ? letters.map((l) => FORM_LABEL[l]) : [null], scSub(p, chs), scGenOn(p) ? SGSECS : SSECS);
  await scRun(ex, null, (st) => gvProg(0, st));
  FORMS = [ex]; CUR = 0; EXAM = ex;
  saveDraft(); renderEditor(); formsUI(); showStep(2);
  for (let i = 1; i < letters.length; i++) await scGenerateForm(letters[i], true, i);
  FORMS.forEach(scHistPush);
  $('genBtn').disabled = false;
  gvFinish();
}
async function scGenerateForm(letter, auto, gi = 0) {
  const A = FORMS.find((f) => fLetter(f) === 'A') || FORMS[0]; if (!A) return;
  const cur = FORMS.find((f) => fLetter(f) === letter);
  if (!auto && cur && !confirm(`سيُستبدل «${FORM_LABEL[letter]}» الحالي بأسئلة جديدة. متابعة؟`)) return;
  const others = FORMS.filter((f) => fLetter(f) !== letter);
  const p = { ...A.meta, form: letter }; const chs = scChsOf(p); // الدروس المستبعدة تبقى مستبعدة في النموذج الآخر
  if (!await scBankNeed(p)) return;
  await divLoad('s:' + scKey(p));
  const ex = scNewExam(p, chs, letter);
  const btn = $('altBtn'); btn.disabled = true;
  if (!auto) { GV.letters = [letter]; gvOpen([FORM_LABEL[letter]], scSub(p, chs), scGenOn(p) ? SGSECS : SSECS); }
  await scRun(ex, scAvoid(others), (st) => gvProg(auto ? gi : 0, st));
  btn.disabled = false;
  FORMS = [...others, ex]; sortForms();
  setForm(auto ? 0 : FORMS.indexOf(ex));
  if (!auto) { scHistPush(ex); gvFinish(); }
}
async function scRegen(section, idx) {
  const m = /^q(\d+)p(\d+)$/.exec(section); if (!m) return;
  const pt = EXAM.sc.Q[+m[1]].parts[+m[2]]; const p = EXAM.meta;
  if (pt.kind === 'diag') { const s = scSpecOf(p); const chs = s.chapters.filter((c) => p.chs.includes(c.n)); pt.items.forEach((it) => { it.ci = chs.findIndex((c) => c.n === it.ch); scDiagPick(it, p, chs, it.pic); }); saveDraft(); renderEditor(); return; }
  const host = idx != null ? document.querySelector(`.it[data-sec="${section}"][data-i="${idx}"]`) : $('sec-' + section); rgBusy(host);
  try {
    if (!await scBankNeed(p)) { host?.classList.remove('busy'); return; }
    let which = idx == null ? pt.items.map((_, i) => i) : [idx];
    if (szOf(p)) { await divLoad('s:' + scKey(p)); which = await szRegen(pt, idx); }
    if (scBankOf(p) && which.length) { await divLoad('s:' + scKey(p)); which.forEach((i) => { const x = pt.items[i]; if (x.kind === 'tf' && !x.want) x.want = x.ans ? 'true' : 'false'; }); const w0 = which; which = (await scBankFill(EXAM, which.map((i) => [pt, i]), new Set(which.map((i) => pt.items[i].bk)))).map((x) => x[1]); if (scGenOn(p)) { try { await SCG.run(EXAM, w0.filter((i) => !which.includes(i)).map((i) => [pt, i])); } catch (e) { console.warn('scgen', e); } } }
    if (isIs(p) && which.length) { toast('لا يوجد سؤال بديل كافٍ في الدروس المختارة'); which = []; }
    if (nfOf(p) && which.some((i) => Object.keys(scFlags(pt.items[i])).length || pt.kind === 'order')) { toast('لا يوجد سؤال بديل من هذا النوع في الدروس المختارة'); which = []; }
    if (which.length) { divAssign(which.map((i) => pt.items[i]), 'sc', p, true);
    const r = await scCall('science', which.map((i) => scSpecOut(pt.items[i])), { nopts: pt.nopts || 4, avoid: [...which.map((i) => scText(pt.items[i])), ...pt.items.filter((_, i) => !which.includes(i)).map(scText)].filter(Boolean) }, p);
    const fresh = which.map((i, j) => scNorm((r.items || [])[j], pt.items[i]));
    const tmp = { sc: { Q: [{ parts: [{ ...pt, items: fresh }] }] } }; await scReview(tmp, p);
    which.forEach((i, j) => { pt.items[i] = tmp.sc.Q[0].parts[0].items[j]; }); }
    if (pt.kind === 'match') pt.perm = scPerm(pt.items.length);
    if (pt.kind === 'term') pt.bank = shuffle(pt.items.map((x) => x.answer).filter(Boolean));
    if (szOf(p)) szDone(EXAM); patApply(EXAM, true); saveDraft(); renderEditor();
  } catch (e) { toast(e.message); host?.classList.remove('busy'); }
}

// ----- التحرير -----
function scEditor() {
  const tg = (it) => `<span class="tag" title="${esc(it.obj)}"><b>${isIs(EXAM.meta) ? scChNo(EXAM.meta, it.ch) : 'ف' + ARD(it.ch)}</b> · ${esc(it.lesson)} · ${MLVN[it.lv] || ''}${it.form ? ' · ' + SC_FORMN[it.form] : ''}${it.mk !== 1 ? ` · ${ARD(it.mk)} درجة` : ''}${it.gen ? ' · ✦ مولَّدة' : ''}${it.gok ? ' · <span style="color:var(--acc)">✓ محسوبة</span>' : ''}${it.why ? `<em class="why">${esc(it.why)}</em>` : ''}</span>`;
  const ar = (path, val, ph = '') => `<input type="text" dir="rtl" data-p="${path}" value="${esc(val)}" placeholder="${esc(ph)}">`;
  const opts = (path, it, uid) => `<div class="opts">${it.options.map((o, j) => `<label class="opt${it.ans === j ? ' ok' : ''}"><input type="radio" name="${uid}" data-ans="${path}" value="${j}"${it.ans === j ? ' checked' : ''} title="الإجابة الصحيحة"><span class="muted">${MLET[j]})</span><input type="text" dir="rtl" data-p="${path}.options.${j}" value="${esc(o)}"></label>`).join('')}</div>`;
  let h = ''; const nav = [];
  EXAM.sc.Q.forEach((q, qi) => q.parts.forEach((pt, pi) => {
    const sec = `q${qi}p${pi}`; const base = `sc.Q.${qi}.parts.${pi}`; let s = '';
    pt.items.forEach((it, i) => {
      const P = `${base}.items.${i}`; let b = '';
      if (it.kind === 'mcq') b = `${it.fg ? `<div class="msheet" style="border:0;padding:0;float:left">${szFig(it.fg, true)}</div>` : ''}${it.pic && SC_PIC.img[it.pic] ? `<img src="${scImg(it)}" alt="" title="${esc(it.picName || '')}" style="float:left;max-height:130px;max-width:42%;margin:0 8px 0 0;border:1px solid var(--line);border-radius:6px">` : ''}${ar(P + '.stem', it.stem)}${scCodeH(it)}${opts(P, it, sec + 'm' + i)}`;
      else if (it.kind === 'tf') b = `${ar(P + '.s', it.s)}<div class="seg tfseg" data-stf="${P}"><button data-v="1"${it.ans ? ' class="on"' : ''}>✓ صح</button><button data-v="0"${!it.ans ? ' class="on"' : ''}>✗ خطأ</button></div>${it.ans ? '' : `<label class="f" style="margin-top:6px">التصويب (في نموذج الإجابة)${ar(P + '.fix', it.fix)}</label>`}`;
      else if (it.kind === 'match') b = `<div class="row" style="gap:8px"><label class="f" style="flex:1">العمود (أ)${ar(P + '.a', it.a)}</label><label class="f" style="flex:1">ما يناسبه في العمود (ب)${ar(P + '.b', it.b)}</label></div>`;
      else if (it.kind === 'term') b = `<label class="f">الجملة (الفراغ = ..........)${ar(P + '.s', it.s)}</label><label class="f" style="margin-top:4px">المصطلح${ar(P + '.answer', it.answer)}</label>`;
      else if (it.kind === 'essay') b = `<label class="f">السؤال${ar(P + '.q', it.q)}</label>${scCodeH(it)}${it.table ? `<div class="msheet" style="border:0;padding:4px">${scCompareHTML(it, true)}</div>` : it.map ? `<label class="f" style="margin-top:4px">عنوان الخريطة${ar(P + '.mt', it.mt)}</label><label class="f" style="margin-top:4px">الفروع بالترتيب، وبينها فاصلة «،» (يُطبع أول ${ARD(it.map)} في نموذج الإجابة)${ar(P + '.answer', it.answer)}</label>` : `<label class="f" style="margin-top:4px">الإجابة النموذجية${ar(P + '.answer', it.answer)}</label>`}`;
      else if (szEdit(it)) b = szEd(it, P);
      else b = `<div class="msheet" style="border:0;padding:4px">${scPartHTML({ ...pt, items: [it] }, true)}</div>`;
      s += `<div class="it${it.warn ? ' warn' : ''}" data-sec="${sec}" data-i="${i}"><div class="it-h">${tg(it)}${rbtn(sec, i)}</div>${b}</div>`;
    });
    const mk = pt.items.reduce((a, x) => a + x.mk, 0);
    h += secCard(sec, `${q.t} — ${q.skill}${q.parts.length > 1 ? ` (${SC_LET[pi]})` : ''}`, ARD(mk), s || '<div class="muted">لم يُولَّد — اضغط «↻ القسم».</div>');
    if (!pi) nav.push(`<button data-go="${sec}">${AR_ORD[qi]}</button>`);
  }));
  $('secNav').innerHTML = nav.join('') + '<button data-go="coverage">جدول المواصفات</button>';
  $('edBody').innerHTML = h;
  scCoverage();
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-stf] button'); if (!b || !EXAM || !isScF(EXAM)) return;
  setPath(b.closest('[data-stf]').dataset.stf + '.ans', b.dataset.v === '1'); saveDraft(); renderEditor();
});
function scCoverage() {
  const f = EXAM; const s = scSpecOf(f.meta); const chs = s ? s.chapters.filter((c) => f.meta.chs.includes(c.n)) : [];
  const all = scItems(f); const act = {}; all.forEach((it) => { const k = it.ch + it.lv; act[k] = (act[k] || 0) + it.mk; });
  const req = {}; ((f.bp && f.bp.cells) || []).forEach((x) => { req[x.ch + x.lv] = x.req; });
  const warn = all.filter((x) => x.warn).length;
  let h = `<h2>جدول المواصفات <span class="muted" style="font-size:12px">المطلوب ← المحقق</span></h2><table class="cov"><tr><th>${scUn(EXAM.meta)}</th>${MLV.map((l) => `<th>${MLVN[l]}</th>`).join('')}<th>المجموع</th></tr>`;
  chs.forEach((c) => {
    const tr = MLV.reduce((a, l) => a + (req[c.n + l] || 0), 0); const ta = MLV.reduce((a, l) => a + (act[c.n + l] || 0), 0);
    h += `<tr><td title="${esc(c.title)}">ف${ARD(c.n)}</td>${MLV.map((l) => `<td>${ARD((req[c.n + l] || 0).toFixed(1)).replace('.', '٫')} ← <b>${ARD(act[c.n + l] || 0)}</b></td>`).join('')}<td>${ARD(tr.toFixed(1)).replace('.', '٫')} ← <b>${ARD(ta)}</b></td></tr>`;
  });
  h += `</table><div class="muted" style="margin-top:8px">المجموع: <b>${ARD(all.reduce((a, x) => a + x.mk, 0))}</b> درجة · ${ARD(all.length)} فقرة · ${esc(nfOf(f.meta) ? NF[nfOf(f.meta)].t : SC_TMPL[scTmplOf(f.meta)])}${warn ? ` · <span style="color:var(--pen)">${ARD(warn)} للمراجعة</span>` : ''}</div>`;
  $('coverage').innerHTML = h;
}

// ----- الورقة -----
function scHeaderHTML(m, ka) {
  if (coverAny()) return ka ? '<div class="mkey">نموذج الإجابة</div>' : coverHTML();
  const s = scSpecOf(m) || {}; const yr = ARD(String(m.year || '').trim()); const tm = perOf(m) ? perTimeAr(m) : hasAr(m.time) ? m.time : 'ساعتان';
  const Q = (EXAM.sc && EXAM.sc.Q) || []; const TOT = Q.reduce((a, q) => a + q.mk, 0);
  return `${ka ? '<div class="mkey">نموذج الإجابة</div>' : ''}<table class="mh"><tr>
  <td style="width:36%">المملكة العربية السعودية<br>وزارة التعليم<br>${esc(mDir(m))}<br>${hasAr(m.school) ? esc(m.school) : 'مدرسة ..................'}</td>
  <td class="c" style="width:28%"><img src="${LOGO}" alt="" style="height:58px"></td>
  <td style="width:36%">المادة : ${scSubjName(m)}<br>الصف : ${esc(s.grade || '')}<br>الزمن : ${esc(tm)}<br>التاريخ : &nbsp;&nbsp; / &nbsp;&nbsp; / ${yr}هـ</td></tr>
  <tr><td colspan="3" class="c">${perOf(m) ? `اختبار ${perName(m)} – الفصل الدراسي ${m.term === '2' ? 'الثاني' : 'الأول'} للعام الدراسي ${yr}هـ` : `اختبار نهاية الفصل الدراسي ${m.term === '2' ? 'الثاني' : 'الأول'} ( ${roundAr(m)} ) للعام الدراسي ${yr}هـ${isAltM(m) ? ' — الاختبار البديل' : ''}`}</td></tr></table>
    ${perOf(m) ? perStuHTML(m) : `<table class="mh mn"><tr><td style="width:14%">اسم الطالب :</td><td style="width:50%"></td><td style="width:14%">رقم الجلوس :</td><td></td></tr></table>
  <table class="mh ag"><tr><th style="width:8%">السؤال</th><th style="width:9%">الدرجة</th><th style="width:12%">الدرجة بالأرقام</th><th style="width:19%">الدرجة بالأحرف</th><th>المصحح</th><th>المراجع</th><th>المدقق</th></tr>
  ${Q.map((q, i) => `<tr><td class="c">${AR_ORD[i]}</td><td class="c">${ARD(q.mk)}</td><td></td><td></td><td></td><td></td><td></td></tr>`).join('')}
  <tr><td class="c"><b>المجموع</b></td><td class="c"><b>${ARD(TOT)}</b></td><td></td><td></td><td></td><td></td><td></td></tr></table>`}`;
}
const scAcOf = (m) => scTmplOf(m) === 'ac';
const scLines = (n) => '<div class="aln"></div>'.repeat(n);
// الرسم بأرقامه: دوائر مرقمة على الهامشين بخطوط إلى الأجزاء (أو على الرسم نفسه في الدورات)
function scDiagSVG(it) {
  const D = SC_PIC.diag[it.pic]; const src = SC_PIC.img[it.pic]; if (!D || !src) return '';
  const W = 760; const H = 570; const mg = 64; const TW = W + 2 * mg; let g = `<image href="${src}" x="${mg}" y="0" width="${W}" height="${H}"/>`;
  it.sel.forEach((mi, i) => {
    const m = D.marks[mi]; const px = mg + m.x * W; const py = m.y * H; const n = ARD(i + 1);
    if (m.side === 'N') { g += `<circle cx="${px}" cy="${py}" r="17" fill="#fff" stroke="#000" stroke-width="2.4"/><text x="${px}" y="${py + 7}" font-size="20" font-weight="700" text-anchor="middle" font-family="Arial">${n}</text>`; return; }
    const lx = m.side === 'L' ? 26 : TW - 26; const ex = lx + (m.side === 'L' ? 17 : -17);
    g += `<line x1="${px}" y1="${py}" x2="${ex}" y2="${py}" stroke="#000" stroke-width="2"/><circle cx="${px}" cy="${py}" r="4" fill="#000"/><circle cx="${lx}" cy="${py}" r="16" fill="#fff" stroke="#000" stroke-width="2.2"/><text x="${lx}" y="${py + 7}" font-size="20" font-weight="700" text-anchor="middle" font-family="Arial">${n}</text>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${TW}" height="${H}" viewBox="0 0 ${TW} ${H}">${g}</svg>`;
}
const scDiagRows = (it) => { const r = []; for (let i = 0; i < it.names.length; i += 2) r.push([i, i + 1].filter((j) => j < it.names.length)); return r; };
function scCompareHTML(it, ka) {
  const K = (t) => `<span class="mka">${esc(t)}</span>`;
  const rows = it.table ? it.table.rows : [{ aspect: '' }, { aspect: '' }];
  const cols = it.table ? it.table.cols : ['', ''];
  return `<table class="atb"><tr><th style="width:26%">وجه المقارنة</th><th>${esc(cols[0])}</th><th>${esc(cols[1])}</th></tr>${rows.map((r) => `<tr><td><b>${esc(r.aspect)}</b></td><td>${ka ? K(r.a) : ''}</td><td>${ka ? K(r.b) : ''}</td></tr>`).join('')}</table>`;
}
function scPartHTML(pt, ka) {
  const K = (t) => `<span class="mka">${t}</span>`;
  switch (pt.kind) {
    case 'mcq': return arMcqTable(pt.items, 0, ka);
    case 'tf': if (scAcOf(EXAM.meta)) return `<table class="mtf sact"><tr><th class="n">الرقم</th><th>العبارة</th><th class="a">ص / خ</th></tr>${pt.items.map((t, i) => `<tr><td class="n">${ARD(i + 1)}</td><td>${esc(t.s)}${ka && !t.ans && t.fix ? ` <span class="mka">( الصواب: ${esc(t.fix)} )</span>` : ''}</td><td class="a${ka ? ' mka' : ''}">${ka ? (t.ans ? 'ص' : 'خ') : ''}</td></tr>`).join('')}</table>`;
      return `<table class="mtf">${pt.items.map((t, i) => `<tr><td class="n">${ARD((pt._o || 0) + i + 1)}-</td><td>${esc(t.s)}${ka && !t.ans && t.fix ? ` <span class="mka">( الصواب: ${esc(t.fix)} )</span>` : ''}</td><td class="a${ka ? ' mka' : ''}">${ka ? (t.ans ? '✓' : '✗') : '(&nbsp;&nbsp;&nbsp;&nbsp;)'}</td></tr>`).join('')}</table>`;
    case 'match': { const pm = pt.perm && pt.perm.length === pt.items.length ? pt.perm : pt.items.map((_, i) => i); const letOf = (i) => SC_LET[pm.indexOf(i)];
      if (scAcOf(EXAM.meta)) return `<table class="mmt sact"><tr><th class="n">الرقم</th><th>عمود ( أ )</th><th class="n">الحرف</th><th>عمود ( ب )</th><th class="a">الإجابة</th></tr>${pt.items.map((x, i) => `<tr><td class="n">${ARD(i + 1)}</td><td>${esc(x.a)}</td><td class="n">${SC_LET[i]}</td><td>${esc((pt.items[pm[i]] || {}).b || '')}</td><td class="a">${ka ? K(letOf(i)) : ''}</td></tr>`).join('')}</table>`;
      return `<table class="mmt"><tr><th class="n">م</th><th>العمود ( أ )</th><th class="a">الإجابة</th><th class="n">الحرف</th><th>العمود ( ب )</th></tr>${pt.items.map((x, i) => `<tr><td class="n">${ARD(i + 1)}</td><td>${esc(x.a)}</td><td class="a">${ka ? K(letOf(i)) : ''}</td><td class="n">${SC_LET[i]}</td><td>${esc((pt.items[pm[i]] || {}).b || '')}</td></tr>`).join('')}</table>`; }
    case 'term': return `<div class="abox">${(pt.bank && pt.bank.length ? pt.bank : pt.items.map((x) => x.answer)).map(esc).join(' &nbsp;–&nbsp; ')}</div>${pt.items.map((x, i) => `<div class="ado">${ARD(i + 1)}- ${ka ? esc(x.s).replace('..........', K(esc(x.answer))) : esc(x.s).replace('..........', '....................')}</div>`).join('')}`;
    case 'essay': return pt.items.map((it, i) => {
      let b = `<div class="ado"><div>${ARD(i + 1)}- ${esc(it.q)} <small>( ${mDeg(it.mk)} )</small></div>${scCodeH(it)}`;
      if (it.form === 'compare') b += scCompareHTML(it, ka);
      else if (ka) b += `<div class="mka">${esc(it.answer)}${it.steps && it.steps.length > 1 ? `<br><small>${it.steps.map((x) => `${esc(x.t)} ← ${ARD(x.mk).replace('.', '٫')}`).join(' ؛ ')}</small>` : ''}</div>`;
      else b += scLines(['calc', 'experiment', 'analyze', 'discuss'].includes(it.form) ? 3 : it.mk >= 2 ? 2 : 1);
      return b + '</div>';
    }).join('');
    case 'classify': { const it = pt.items[0]; if (!it || !it.cats) return '';
      return `<div class="abox">${shuffle(it.words.map((x) => x.w)).map(esc).join(' &nbsp;–&nbsp; ')}</div><table class="atb"><tr>${it.cats.map((c) => `<th>${esc(c)}</th>`).join('')}</tr><tr>${it.cats.map((c) => `<td style="height:60px">${ka ? K(it.words.filter((x) => x.cat === c).map((x) => esc(x.w)).join('، ')) : ''}</td>`).join('')}</tr></table>`; }
    case 'diag': { const it = pt.items[0]; if (!it || !it.pic) return '';
      return `<div class="sdg">${scDiagSVG(it)}</div><table class="dlb">${scDiagRows(it).map((r) => `<tr>${r.map((j) => `<td>${ARD(j + 1)}- ${ka ? K(esc(it.names[j])) : '<span class="dl"></span>'}</td>`).join('')}</tr>`).join('')}</table>`; }
    case 'order': { const it = pt.items[0]; if (!it || !it.items) return '';
      return `${it.head2 ? `<div class="ado"><b>${esc(it.head2)}</b></div>` : ''}<table class="atb">${it.perm.map((k) => `<tr><td style="width:14%">${ka ? K(ARD(k + 1)) : '(&nbsp;&nbsp;&nbsp;&nbsp;)'}</td><td>${esc(it.items[k])}</td></tr>`).join('')}</table>`; }
  }
  return '';
}
function scBody(ka) { const X = EXAM; EXAM = scIsoExam(X); try { return scBody0(ka).replace(/\u2066([^\u2069]*)\u2069/g, '<bdi dir="ltr">$1</bdi>'); } finally { EXAM = X; } }
function scBody0(ka) {
  if (nfOf(EXAM.meta)) return nfBody(ka);
  if (szOf(EXAM.meta)) return szHTML(ka);
  const m = EXAM.meta; let h = scHeaderHTML(m, ka); const AC = scAcOf(m); if (AC) h += '<div class="sacw">';
  EXAM.sc.Q.forEach((q) => {
    const one = q.parts.length === 1;
    h += mQH(one ? `${q.t} : ${q.parts[0].head}` : `${q.t} : ${q.skill}`, mDeg(q.mk));
    q.parts.forEach((pt, pi) => {
      const mk = pt.items.reduce((a, x) => a + x.mk, 0);
      const hd = one ? '' : `<div class="ahd">${SC_LET[pi]}) ${pt.head} <small>( ${mDeg(mk)} )</small></div>`;
      // كل فقرة كتلة مستقلة، والعنوان مع أول فقرة حتى لا ينفصل عنها في آخر الصفحة
      const tfCh = pt.kind === 'tf' && !AC ? pt.items.reduce((a, _, i) => { if (i % 2 === 0) a.push(scPartHTML({ ...pt, items: pt.items.slice(i, i + 2), _o: i }, ka)); return a; }, []) : null; // صح/خطأ: كل صفّين كتلة، فتنساب الفقرة بين الصفحات بدل أن تُنقل كاملةً وتترك نصف صفحة فارغاً
      const blocks = tfCh || (pt.kind === 'mcq' ? pt.items.map((_, i) => arMcqTable([pt.items[i]], i, ka)) : pt.kind === 'essay' ? pt.items.map((_, i) => scPartHTML({ ...pt, items: [pt.items[i]] }, ka).replace(/^<div class="ado"><div>١-/, `<div class="ado"><div>${ARD(i + 1)}-`)) : [scPartHTML(pt, ka)]);
      blocks.forEach((b, i) => { h += i ? (pt.kind === 'mcq' ? b : `<div class="keep">${b}</div>`) : `<div class="keep">${hd}${b}</div>`; });
    });
  });
  if (AC) h += '</div>';
  h += '<div class="mend">انتهت الأسئلة &nbsp;&nbsp; مع تمنياتي لكم بالتوفيق والنجاح' + (m.teacher && hasAr(m.teacher) ? `<br>المعلم: ${esc(m.teacher)}` : '') + '</div>';
  if (ka) h += scReference();
  return h;
}
function scReference() {
  const f = EXAM; const s = scSpecOf(f.meta) || {}; const chs = (s.chapters || []).filter((c) => f.meta.chs.includes(c.n));
  const all = []; if (nfOf(f.meta) === 'd3') nfFlat(f.sc.Q).forEach((it, i) => all.push({ ...it, no: ARD(i + 1) })); else f.sc.Q.forEach((q, qi) => q.parts.forEach((pt, pi) => pt.items.forEach((it, i) => all.push({ ...it, no: `س${ARD(qi + 1)}${q.parts.length > 1 ? SC_LET[pi] : ''} - ${ARD(i + 1)}` }))));
  const act = {}; all.forEach((it) => { act[it.ch + it.lv] = (act[it.ch + it.lv] || 0) + it.mk; });
  const req = {}; ((f.bp && f.bp.cells) || []).forEach((x) => { req[x.ch + x.lv] = x.req; });
  const fx = (x) => ARD((x || 0).toFixed(1)).replace('.', '٫'); const per = chs.reduce((a, c) => a + c.periods, 0);
  let h = `<div class="mref keypage"><h3>المرجعية : جدول الوزن النسبي ومصدر كل فقرة</h3>
  <p>المرجع: ${s.book ? esc(s.book) + '، و' : ''}${/^is[1237]$/.test(f.meta.sgrade || '') && f.meta.term !== '2' ? 'الدليل الإرشادي لنواتج التعلم، وأهداف مستخرجة من دروس' : scNonSci(f.meta) || /^p[12]$/.test(f.meta.sgrade) ? 'أهداف مستخرجة من دروسه في' : 'جدول مواصفات'} ${scSubjName(f.meta)} ${esc(s.grade || '')} للفصل الدراسي ${f.meta.term === '2' ? 'الثاني' : 'الأول'} (${ARD(per)} ${isIs(f.meta) ? 'درسًا' : 'حصة'}). ${cuOf(f.meta) ? cuRefTxt(f.meta.cu) : `وُزّعت الدرجات ${isIs(f.meta) ? 'بالتساوي على الأقسام المختارة، ثم على وحدات كل قسم بنسبة دروسها' : `على ${scNonSci(f.meta) ? 'الوحدات' : 'الفصول'} بنسبة حصصها`}، ثم على مستويات الأهداف بنسبة عددها في كل ${scNonSci(f.meta) ? 'وحدة' : 'فصل'}.`}</p>
  <table><tr><th rowspan="2">${scUn(f.meta)}</th><th rowspan="2">${isIs(f.meta) ? 'الدروس' : 'الحصص'}</th>${MLV.map((l) => `<th colspan="2">${MLVN[l]}</th>`).join('')}<th colspan="2">المجموع</th></tr><tr>${'<th>المطلوب</th><th>المحقق</th>'.repeat(4)}</tr>`;
  chs.forEach((c) => { const r = MLV.map((l) => req[c.n + l] || 0); const a = MLV.map((l) => act[c.n + l] || 0); h += `<tr><td class="r">${isIs(f.meta) ? scChNo(f.meta, c.n) : `${scUn(f.meta)} ${ARD(c.n)}`}: ${esc(c.title)}</td><td>${ARD(c.periods)}</td>${r.map((v, j) => `<td>${fx(v)}</td><td><b>${ARD(a[j])}</b></td>`).join('')}<td>${fx(r[0] + r[1] + r[2])}</td><td><b>${ARD(a[0] + a[1] + a[2])}</b></td></tr>`; });
  h += `</table><h3>المخطط التفصيلي: مصدر كل فقرة</h3><table><tr><th>الفقرة</th><th>الإجابة</th><th>الدرجة</th><th>المستوى</th><th>${scUn(f.meta)} والدرس</th>${s.book ? '<th>الصفحة</th>' : ''}<th>الهدف (من ${scNonSci(f.meta) || /^p[12]$/.test(f.meta.sgrade) ? 'الكتاب' : 'جدول المواصفات'})</th></tr>`;
  const ansOf = (it) => (it.kind === 'mcq' ? `${MLET[it.ans]}) ${esc(it.options[it.ans] || '')}` : it.kind === 'tf' ? (it.ans ? '✓' : '✗') : it.kind === 'match' ? esc(it.b) : it.kind === 'term' ? esc(it.answer) : it.kind === 'classify' ? 'تصنيف' : it.kind === 'order' ? 'ترتيب' : it.kind === 'diag' ? esc((it.names || []).join('، ')) : esc(it.answer || SC_FORMN[it.form] || ''));
  all.forEach((it) => { h += `<tr><td style="white-space:nowrap">${it.no}</td><td>${ansOf(it)}</td><td>${ARD(it.mk)}</td><td>${MLVN[it.lv]}</td><td class="r">${isIs(f.meta) ? scChNo(f.meta, it.ch) + ': ' : `${ARD(it.ch)}-${ARD(it.li + 1)} `}${esc(it.lesson)}</td>${s.book ? `<td>${it.page ? ARD(it.page) : ''}</td>` : ''}<td class="r">${esc(it.obj)}</td></tr>`; });
  return h + '</table></div>';
}

// ----- Word -----
function scDocx(D, ka) {
  const sb = { style: D.BorderStyle.SINGLE, size: 8, color: '000000' }; const nb = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const ALL = { top: sb, bottom: sb, left: sb, right: sb }; const NONE = { top: nb, bottom: nb, left: nb, right: nb };
  const LT = scIsoOn(EXAM); const T = (t, o = {}) => (LT && !o.ltr && /[A-Za-z0-9]/.test(t) ? scLtrSplit(t).map(([x, l]) => T(l ? '\u202a' + scNb(x) + '\u202c' : x, { ...o, ltr: l ? 1 : 2 })) : T1(t, o));
  const T1 = (t, o) => new D.TextRun({ text: String(t ?? ''), font: 'Sakkal Majalla', size: o.size || 28, sizeComplexScript: o.size || 28, bold: o.b, boldComplexScript: o.b, color: o.white ? 'FFFFFF' : o.red ? 'C00000' : undefined, border: o.red && (o.size || 28) < 28 ? { style: D.BorderStyle.SINGLE, size: 6, color: 'C00000', space: 1 } : undefined, rightToLeft: o.ltr !== 1 });
  const P = (runs, o = {}) => new D.Paragraph({ bidirectional: true, alignment: o.align || D.AlignmentType.RIGHT, keepNext: !!o.keep, keepLines: true, spacing: { before: o.before || 0, after: o.after ?? 40, ...(o.tiny && { line: 20, lineRule: 'exact' }) }, children: (Array.isArray(runs) ? runs : [T(runs, o)]).flat() });
  const C = (ch, o = {}) => new D.TableCell({ children: Array.isArray(ch) ? ch : [ch], columnSpan: o.span, verticalAlign: D.VerticalAlign.CENTER, borders: o.borders || (/^FDE/.test(o.fill || '') ? { ...ALL, bottom: { style: D.BorderStyle.SINGLE, size: 18, color: 'C00000' } } : ALL), shading: o.fill ? { type: D.ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined, margins: { top: 30, bottom: 30, left: 80, right: 80 } });
  const Tb = (cols, rows) => new D.Table({ visuallyRightToLeft: true, layout: D.TableLayoutType.FIXED, width: { size: cols.reduce((a, b) => a + b, 0), type: D.WidthType.DXA }, columnWidths: cols, rows });
  const R = (cells, o = {}) => new D.TableRow({ children: cells, cantSplit: true, height: o.h ? { value: o.h, rule: D.HeightRule.ATLEAST } : undefined });
  const CEN = D.AlignmentType.CENTER; const m = EXAM.meta; const s = scSpecOf(m) || {}; const yr = ARD(String(m.year || '').trim()); const W = 10700;
  const k = []; const gap = (n = 80) => k.push(P('', { after: n }));
  const B = (t, o = {}) => C(P([T(t, { b: true, size: o.size || 24 })], { align: CEN, after: 0 }), o); const E = () => C(P('', { after: 0 }));
  const dots = () => P(''.padEnd(110, '.'), { after: 120 });
  if (ka) k.push(P([T('نموذج الإجابة', { b: true, red: true, size: 32 })], { align: CEN, after: 80 }));
  const refD = (k) => {
    const Q = EXAM.sc.Q;
  if (ka) {
    k.push(new D.Paragraph({ children: [new D.PageBreak()] }));
    k.push(P([T('المخطط التفصيلي : مصدر كل فقرة', { b: true, size: 30 })], { align: CEN, after: 100 }));
    if (cuOf(m)) k.push(P([T(cuRefTxt(m.cu).replace(/ ويبيّن عمود.*$/, ''), { size: 20 })], { after: 100 }));
    const S = (t, o = {}) => C(P([T(String(t), { size: 20, b: o.b })], { align: o.al || CEN, after: 0 }), { fill: o.fill });
    const rows = [R(['الفقرة', 'الفصل والدرس', 'المستوى', 'الدرجة', 'الهدف'].map((x) => S(x, { b: true, fill: 'EEEEEE' })))];
    Q.forEach((q, qi) => q.parts.forEach((pt, pi) => pt.items.forEach((it, i) => rows.push(R([S(nfOf(m) === 'd3' ? ARD(nfFlat(Q).indexOf(it) + 1) : `س${ARD(qi + 1)}${q.parts.length > 1 ? SC_LET[pi] : ''} - ${ARD(i + 1)}`), S(isIs(m) ? `${scChNo(m, it.ch)}: ${it.lesson}` : `${ARD(it.ch)}-${ARD(it.li + 1)} ${it.lesson}`, { al: D.AlignmentType.RIGHT }), S(MLVN[it.lv] || ''), S(ARD(it.mk)), S(it.obj, { al: D.AlignmentType.RIGHT })])))));
    if (nfOf(m) === 'd3') { const fl = nfFlat(Q); const src = Q.flatMap((q) => q.parts.flatMap((x) => x.items)); const b = rows.slice(1); fl.forEach((it, i) => { rows[i + 1] = b[src.indexOf(it)]; }); }
    k.push(Tb([1200, 3000, 1000, 800, 4700], rows));
  }
  };
  if (szOf(m)) { szDocx(D, ka, k, { ALL }); refD(k); return k; }
  if (nfOf(m)) { const o = nfDocx(D, ka, { T, P, C, Tb, R, NONE, CEN, W }); refD(o); return o; }
  const lines = (arr) => arr.map((l) => P([T(l, { b: true })], { after: 0 }));
  k.push(Tb([3850, 3000, 3850], [
    R([C(lines(['المملكة العربية السعودية', 'وزارة التعليم', mDir(m), hasAr(m.school) ? m.school : 'مدرسة ..................'])), C([new D.Paragraph({ alignment: CEN, children: [docxImgRun(D, LOGO, 116, 62)] })]), C(lines([`المادة : ${scSubjName(m)}`, `الصف : ${s.grade || ''}`, `الزمن : ${perOf(m) ? perTimeAr(m) : hasAr(m.time) ? m.time : 'ساعتان'}`, `التاريخ :      /      / ${yr}هـ`]))]),
    R([C(P([T(perOf(m) ? `اختبار ${perName(m)} – الفصل الدراسي ${m.term === '2' ? 'الثاني' : 'الأول'} للعام الدراسي ${yr}هـ` : `اختبار نهاية الفصل الدراسي ${m.term === '2' ? 'الثاني' : 'الأول'} ( ${roundAr(m)} ) للعام الدراسي ${yr}هـ${isAltM(m) ? ' — الاختبار البديل' : ''}`, { b: true })], { align: CEN, after: 0 }), { span: 3 })]),
  ]));
  const Q = EXAM.sc.Q;
  if (perOf(m)) { gap(100); k.push(Tb([1500, 5200, 1500, 1400], [R([B('اسم الطالب :'), E(), B('الدرجة'), B(`/ ${ARD(perTot(m))}`)], { h: 520 })])); } else {
  gap(60);
  k.push(Tb([1500, 5400, 1500, 2300], [R([B('اسم الطالب :'), E(), B('رقم الجلوس :'), E()], { h: 420 })]));
  gap(60);
  k.push(Tb([1100, 900, 1300, 2000, 1800, 1800, 1800], [R(['السؤال', 'الدرجة', 'بالأرقام', 'بالأحرف', 'المصحح', 'المراجع', 'المدقق'].map((x) => B(x, { fill: 'EEEEEE', size: 22 }))), ...Q.map((q, i) => R([B(AR_ORD[i], { size: 22 }), B(ARD(q.mk), { size: 22 }), E(), E(), E(), E(), E()], { h: 360 })), R([B('المجموع', { size: 22 }), B(ARD(Q.reduce((a, q) => a + q.mk, 0)), { size: 22 }), E(), E(), E(), E(), E()], { h: 360 })]));
  }
  if (coverAny() && !ka) { k.length = 0; coverDocx(D, k); }
  const qhead = (t, mk) => { gap(140); k.push(Tb([8500, 1100, 1100], [R([C(P([T(t, { b: true })], { after: 0, keep: true }), { borders: NONE }), C(P('', { after: 0 })), C(P([T(mk, { b: true })], { align: CEN, after: 0 }))])])); gap(40); };
  const cell = (t, o = {}) => C(P([T(String(t ?? ''), { red: o.red, b: o.b, size: o.size })], { align: o.al || CEN, after: 0 }), { fill: o.fill });
  Q.forEach((q) => {
    const one = q.parts.length === 1;
    qhead(one ? `${q.t} : ${q.parts[0].head}` : `${q.t} : ${q.skill}`, mDeg(q.mk));
    q.parts.forEach((pt, pi) => {
      const mk = pt.items.reduce((a, x) => a + x.mk, 0);
      if (!one) k.push(P([T(`${SC_LET[pi]}) ${pt.head}`, { b: true }), T(`  ( ${mDeg(mk)} )`, { size: 22 })], { keep: true, after: 60 }));
      if (pt.kind === 'mcq') pt.items.forEach((it, i) => { const n = it.options.length; const cw = Math.floor(W / n); const pim = it.pic && SC_PIC.img[it.pic] && scImg(it); k.push(Tb(Array(n).fill(cw), [R([C([P([T(`${ARD(i + 1)}- ${it.stem}`, { b: true })], { after: 0, keep: true }), ...scCodeD(D, it)], { span: pim ? n - (/^(SO|DG)_/.test(it.pic) && n > 3 ? 2 : 1) : n }), ...(pim ? [C(new D.Paragraph({ alignment: CEN, keepNext: true, children: [docxImgRun(D, pim, ...(/^(SO|DG)_/.test(it.pic) ? imgFit(pim, 250, 165) : imgFit(pim, ...(/^(M3|S[BCXE]\d_)/.test(it.pic) ? [150, 150] : [110, 110]))))] }), { span: /^(SO|DG)_/.test(it.pic) && n > 3 ? 2 : 1 })] : [])]), R(it.options.map((o, j) => C(P([T(`${MLET[j]}) `, { b: true }), T(o, { red: ka && it.ans === j, b: ka && it.ans === j })], { after: 0 }), { fill: ka && it.ans === j ? 'FDE8E8' : undefined })))])); });
      else if (pt.kind === 'tf' && scAcOf(m)) k.push(Tb([800, 8400, 1500], [R(['الرقم', 'العبارة', 'ص / خ'].map((x) => B(x, { fill: 'E7E6E6', size: 22 }))), ...pt.items.map((t, i) => R([B(ARD(i + 1)), C(P([T(t.s), ...(ka && !t.ans && t.fix ? [T(`  ( الصواب: ${t.fix} )`, { red: true })] : [])], { after: 0 })), cell(ka ? (t.ans ? 'ص' : 'خ') : '', { red: true, b: true })], { h: 420 }))]));
      else if (pt.kind === 'tf') k.push(Tb([700, 8600, 1400], pt.items.map((t, i) => R([B(`${ARD(i + 1)}-`), C(P([T(t.s), ...(ka && !t.ans && t.fix ? [T(`  ( الصواب: ${t.fix} )`, { red: true, size: 24 })] : [])], { after: 0 })), C(P([T(ka ? (t.ans ? '✓' : '✗') : '(        )', { red: ka, b: true })], { align: CEN, after: 0 }))], { h: 400 }))));
      else if (pt.kind === 'match' && scAcOf(m)) { const pm = pt.perm && pt.perm.length === pt.items.length ? pt.perm : pt.items.map((_, i) => i); k.push(Tb([800, 4200, 900, 3200, 1600], [R(['الرقم', 'عمود ( أ )', 'الحرف', 'عمود ( ب )', 'الإجابة'].map((x) => B(x, { fill: 'E7E6E6', size: 22 }))), ...pt.items.map((x, i) => R([B(ARD(i + 1)), C(P([T(x.a)], { after: 0 })), B(SC_LET[i]), C(P([T((pt.items[pm[i]] || {}).b || '')], { after: 0 })), cell(ka ? SC_LET[pm.indexOf(i)] : '', { red: true, b: true })], { h: 420 }))])); }
      else if (pt.kind === 'match') { const pm = pt.perm && pt.perm.length === pt.items.length ? pt.perm : pt.items.map((_, i) => i); k.push(Tb([600, 3800, 1000, 900, 4400], [R(['م', 'العمود ( أ )', 'الإجابة', 'الحرف', 'العمود ( ب )'].map((x) => B(x, { fill: 'EEEEEE', size: 22 }))), ...pt.items.map((x, i) => R([B(ARD(i + 1)), C(P([T(x.a)], { after: 0 })), cell(ka ? SC_LET[pm.indexOf(i)] : '', { red: true, b: true }), B(SC_LET[i]), C(P([T((pt.items[pm[i]] || {}).b || '')], { after: 0 }))], { h: 420 }))])); }
      else if (pt.kind === 'term') { k.push(Tb([W], [R([C(P([T((pt.bank && pt.bank.length ? pt.bank : pt.items.map((x) => x.answer)).join('   –   '), { b: true })], { align: CEN, after: 0 }))])])); gap(40); pt.items.forEach((x, i) => { const [a, b] = String(x.s).split('..........'); k.push(P([T(`${ARD(i + 1)}- ${a || ''}`), T(ka ? x.answer : '....................', { red: ka, b: ka }), T(b || '')], { after: 80 })); }); }
      else if (pt.kind === 'essay') pt.items.forEach((it, i) => {
        k.push(P([T(`${ARD(i + 1)}- ${it.q}`), T(`  ( ${mDeg(it.mk)} )`, { size: 22 })], { keep: true, after: 40 })); k.push(...scCodeD(D, it));
        if (it.form === 'compare') { const cols = it.table ? it.table.cols : ['', '']; const rows = it.table ? it.table.rows : [{ aspect: '' }, { aspect: '' }]; k.push(Tb([2700, 4000, 4000], [R(['وجه المقارنة', cols[0], cols[1]].map((x) => B(x, { fill: 'EEEEEE', size: 22 }))), ...rows.map((r) => R([B(r.aspect, { size: 22 }), cell(ka ? r.a : '', { red: true }), cell(ka ? r.b : '', { red: true })], { h: 520 }))])); gap(60); }
        else if (ka) k.push(P([T(it.answer, { red: true, b: true })], { after: 100 }));
        else for (let j = 0; j < (['calc', 'experiment', 'analyze', 'discuss'].includes(it.form) ? 3 : it.mk >= 2 ? 2 : 1); j++) k.push(dots());
      });
      else if (pt.kind === 'classify') { const it = pt.items[0]; if (it && it.cats) { k.push(P([T(shuffle(it.words.map((x) => x.w)).join('   –   '), { b: true })], { align: CEN, after: 60 })); const cw = Math.floor(W / it.cats.length); k.push(Tb(Array(it.cats.length).fill(cw), [R(it.cats.map((c) => B(c, { fill: 'EEEEEE', size: 22 }))), R(it.cats.map((c) => cell(ka ? it.words.filter((x) => x.cat === c).map((x) => x.w).join('، ') : '', { red: true })), { h: 800 })])); } }
      else if (pt.kind === 'diag') { const it = pt.items[0]; const im = it && SCPNG.get(scDiagSVG(it)); if (im) { k.push(new D.Paragraph({ alignment: CEN, keepNext: true, keepLines: true, children: [new D.ImageRun({ data: im.data, transformation: { width: 560, height: Math.round(560 * im.h / im.w) } })] })); k.push(Tb([W / 2, W / 2], scDiagRows(it).map((r) => R([0, 1].map((x) => { const j = r[x]; return C(P(j == null ? '' : [T(`${ARD(j + 1)}- `, { b: true }), T(ka ? it.names[j] : '..............................', { red: ka, b: ka })], { after: 0 }), { borders: NONE }); }), { h: 460 })))); } }
      else if (pt.kind === 'order') { const it = pt.items[0]; if (it && it.items) { if (it.head2) k.push(P([T(it.head2, { b: true })], { after: 40 })); k.push(Tb([1400, W - 1400], it.perm.map((j) => R([cell(ka ? ARD(j + 1) : '(      )', { red: ka, b: true }), C(P([T(it.items[j])], { after: 0 }))], { h: 420 })))); } }
      gap(40);
    });
  });
  { const tch = m.teacher && hasAr(m.teacher) ? m.teacher : '';
    k.push(new D.Paragraph({ alignment: CEN, bidirectional: true, children: [T('انتهت الأسئلة      مع تمنياتي لكم بالتوفيق والنجاح', { b: true }), ...(tch ? [new D.TextRun({ text: 'المعلم: ' + tch, bold: true, rightToLeft: true, break: 1, font: 'Sakkal Majalla', size: 28 })] : [])],
      frame: { type: 'alignment', width: 9000, height: tch ? 750 : 420, anchor: { horizontal: D.FrameAnchorType.MARGIN, vertical: D.FrameAnchorType.MARGIN }, alignment: { x: D.HorizontalPositionAlign.CENTER, y: D.VerticalPositionAlign.BOTTOM } } })); }
  refD(k);
  return k;
}

// صور العلوم (تُبنى من science_pics/embed.py)
/*@@include data/sc_pic.js@@*/
// جداول مواصفات العلوم: الفصول وحصصها، ودروسها وأهدافها بالمستويات، وملخص كل درس من كتاب الطالب
/*@@include data/sc_specs.js@@*/
/*@@include data/sc_specs_sec.js@@*/
/*@@include data/so_specs.js@@*/
/*@@include data/dg_specs.js@@*/
/*@@include data/is_specs.js@@*/
/*@@include data/p2_specs.js@@*/
/*@@include data/p1_specs.js@@*/
/*@@include data/sc_pic_bio.js@@*/
/*@@include data/sc_pic_chem.js@@*/
/*@@include data/sc_pic_sec2.js@@*/
/*@@include data/sc_pic_sec3.js@@*/
/*@@include data/sc_pic_ess3.js@@*/


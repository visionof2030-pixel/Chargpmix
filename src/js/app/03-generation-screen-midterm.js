// ===================== شاشة التوليد التفاعلية =====================
const SECS = ['composition', 'reading', 'grammar', 'vocab', 'spelling'];
const SEC_META = {
  composition: ['التعبير', 'Composition · 8 درجات', 'fa-pen-nib'],
  reading: ['القراءة', 'Reading · 9 درجات', 'fa-book-open'],
  grammar: ['القواعد', 'Grammar · 9 درجات', 'fa-spell-check'],
  vocab: ['المفردات', 'Vocabulary · 9 درجات', 'fa-language'],
  spelling: ['الإملاء', 'Spelling · 5 درجات', 'fa-keyboard'],
  pread: ['الأسئلة العامة والقراءة', 'General Questions + Reading · 14 درجة', 'fa-book-open'],
  pcomp: ['التعبير الموجّه', 'Guided Composition · 7 درجات', 'fa-pen-nib'],
  pgram: ['القواعد', 'Grammar · 7 درجات', 'fa-spell-check'],
  pvoc: ['المفردات', 'Vocabulary · 7 درجات', 'fa-language'],
  pspell: ['الإملاء', 'Orthography · 5 درجات', 'fa-keyboard'],
  wsq: ['أسئلة المهارات', 'Worksheet · تُولَّد بالذكاء الاصطناعي', 'fa-wand-magic-sparkles'],
  wsb: ['ترتيب ورقة العمل', 'الصور وجدول التقييم لكل مهارة', 'fa-table-list'],
};
// الاختبارات: A الدور الأول (أساسي) · B البديل للدور الأول · C الدور الثاني · D البديل للدور الثاني
const FORM_LABEL = { A: 'اختبار الدور الأول', B: 'الاختبار البديل للدور الأول', C: 'اختبار الدور الثاني', D: 'الاختبار البديل للدور الثاني' };
const FORM_SHORT = { A: 'الدور الأول', B: 'بديل الدور الأول', C: 'الدور الثاني', D: 'بديل الدور الثاني' };
const FORM_EN = { A: 'First Round', B: 'First Round – Alternative', C: 'Second Round', D: 'Second Round – Alternative' };
const FORM_FILE = { A: 'Round1', B: 'Round1_Alt', C: 'Round2', D: 'Round2_Alt' };
const fLetter = (f) => (f && f.meta && f.meta.form) || 'A';
const roundAr = (m) => (/[CD]/.test((m && m.form) || 'A') ? 'الدور الثاني' : 'الدور الأول');
// ----- الاختبار الفتري: ٢٠ درجة، يُحدّد المعلم وحداته (الافتراضي: نصف الوحدات الأول للفتري الأول والثاني للفتري الثاني) -----
const isWSG = (g) => g === 'wc1' || g === 'wc2';
// أول وثاني ابتدائي (إنجليزي): «اختبار قصير» له خياران: اختبار أو ورقة عمل
const wsgOf = (m) => !!m && m.subject === 'en' && isWSG(m.grade);
// ورقة عمل لدرس/وحدة (الإنجليزي للمتوسط): منفصلة تماماً عن مسار الاختبارات؛ تُبنى عند التوليد فقط على قالب الاختبار الفتري بلا قراءة ولا تعبير
const lwOf = (m) => !!m && m.subject === 'en' && /^sg/.test(m.grade || '') && m.lw === 'w';
const wkOf = (m) => wsgOf(m) && (m.period === '1' || m.period === '2') && m.wk === 'w';
// علوم + فتري: مفتاح «إضافة صور» الواحد يتحكم برسم «اكتب البيانات» وصور أسئلة الاختيار معاً
const scPerOn = () => document.querySelector('#subj .on')?.dataset.v === 'sc' && !!(document.querySelector('#ptype .on')?.dataset.v || '') && !!document.getElementById('perPics');
const perOf = (m) => (m && (m.period === '1' || m.period === '2') ? m.period : '');
const arPrimNo10 = (m) => !!m && m.subject === 'ar' && /^p/.test(m.agrade || ''); // العربي للصفوف الأولية: قوالب ثابتة، فالفتري ٢٠ فقط
const isSoc = (m) => !!m && m.subject === 'sc' && /^so\d/.test(m.sgrade || ''); const isDgt = (m) => !!m && m.subject === 'sc' && /^dg\d/.test(m.sgrade || ''); const isIsl = (m) => !!m && m.subject === 'sc' && /^is\d/.test(m.sgrade || ''); // الدراسات الاجتماعية ٣٠ أو ٢٠ · المهارات الرقمية ٢٠
// نماذج ورقة إضافية (التفاصيل في 11c-sc-forms.js): g = بادئة الصف، t = الاسم، s = الوصف
const NF = {
  d1: { g: 'dg', t: 'النموذج البسيط', s: 'اختيار ٨ (ثلاثة خيارات) · صح وخطأ ٨ · رسم مخطط انسيابي ٤' }, d2: { g: 'dg', t: 'النموذج الأخضر', s: 'اختيار ٨ · صح وخطأ ٨ · رسم مخطط انسيابي ٤، بترويسة ملونة' },
  d3: { g: 'dg', t: 'نموذج ورقة التظليل', s: 'عشرون فقرة: اختيار ١٢ وصح وخطأ ٨، تُظلَّل في الورقة نفسها' }, d4: { g: 'dg', t: 'النموذج الكحلي', s: 'اختيار ٨ · صح وخطأ ٨ · توصيل الصورة بوظيفتها ٤' },
  i1: { g: 'is', t: 'نموذج الأربعين فقرة', s: 'كلمات ومعانٍ ٥ · إكمال ٥ · صح وخطأ ١٠ · اختيار ٢٠ (نصف درجة لكل فقرة)' },
  s1: { g: 'so', t: 'نموذج خريطة المفاهيم', s: 'اختيار ١٠ · خريطة مفاهيم ٥ · صح وخطأ ١٠ · أكمل وعلّل ٥ (٣٠ درجة)' }, s2: { g: 'so', t: 'نموذج الترتيب والمفاهيم', s: 'اختيار ١٠ · صح وخطأ ١٠ · رتّب ٥ · اكتب المفهوم ٥ (٣٠ درجة)' },
  // السادس الابتدائي (y = شكل الرسم، tot = المجموع إن لم يكن الافتراضي؛ التفاصيل في 11d-sc-forms6.js)
  y1: { g: 'dg6', y: 'ylw', t: 'النموذج الأصفر', s: 'اختيار ٧ · صح وخطأ ٦ · أكمل ٥ · سؤالان مقاليان ٢' }, o1: { g: 'dg6', y: 'one', t: 'نموذج الصفحة الواحدة', s: 'اختيار ١٠ · صح وخطأ ١٠ في جدولين متتابعين' }, r1: { g: 'dg6', y: 'stp', t: 'نموذج ترتيب الخطوات', s: 'صح وخطأ ١٠ · رتّب الخطوات ٤ · اختر لكل فراغ ما يناسبه ٦' },
  y2: { g: 'is6', a: 'is7 is8', y: 'ylw', t: 'النموذج الأصفر', s: 'اختيار ٧ · صح وخطأ ٦ · أكمل ٥ · سؤالان مقاليان ٢' }, y4: { g: 'is6', a: 'is7', y: 'ylw', t: 'النموذج الأصفر المطوّل', s: 'ثلاثون فقرة: اختيار ١٠ وصح وخطأ ١٠ (نصف درجة لكل فقرة) · توصيل ٥ · أكمل ٥' }, g2: { g: 'is6', a: 'is7', y: 'gry', t: 'النموذج المرقَّم', s: 'اختيار ١٢ · توصيل ٥ · أسئلة قصيرة ٣' }, m2: { g: 'is6', a: 'is7', y: 'map', t: 'نموذج خرائط المفاهيم', s: 'اختيار ١٢ (ثلاثة خيارات) · المصطلح المناسب ٤ · خريطتا مفاهيم ٤' }, b2: { g: 'is6', a: 'is7 is8', y: 'smp', t: 'النموذج البسيط', s: 'اختيار ١٥ (ثلاثة خيارات) · أسئلة قصيرة ٥' }, k2: { g: 'is6', a: 'is7', y: 'fil', t: 'نموذج أكمل ثم اختر', s: 'أكمل ١٠ · اختيار ٥ (ثلاثة خيارات) · الكلمة المناسبة ٥' },
  y3: { g: 'so6', y: 'ylw', tot: 20, t: 'النموذج الأصفر', s: 'اختيار ١٠ · صح وخطأ ١٠ (٢٠ درجة)' }, g3: { g: 'so6', y: 'gry', t: 'النموذج المرقَّم', s: 'اختيار ٢٠ · صح وخطأ ١٠ (٣٠ درجة)' }, b3: { g: 'so6', y: 'bub', t: 'نموذج ورقة التظليل', s: 'اختيار ١٢ · صح وخطأ ١٨ مع ورقة تظليل (٣٠ درجة)' }, f3: { g: 'so6', y: 'frm', t: 'النموذج المؤطر', s: 'اختيار ١٥ · صح وخطأ ١٥ (٣٠ درجة)' },
  // الأول الابتدائي: العلوم (v) والدراسات الإسلامية (u)، من نموذجي الصف نفسه
  v1: { g: 'p1', y: 'gld', t: 'نموذج تقويم المهارات', s: 'صل الصورة بما يناسبها ٦ · أكمل من الصندوق ٤ · الكلمة تحت صورتها ٤ · اختيار ٦' }, v2: { g: 'p1', y: 'pnk', tot: 10, t: 'الاختبار القصير', s: 'اختيار ٥ · توصيل ٥ (١٠ درجات)' },
  u1: { g: 'is9', y: 'dsh', t: 'نموذج الاختيار القصير', s: 'اختيار ١٠ بخيارات في سطر واحد (درجتان لكل فقرة)' }, u2: { g: 'is9', y: 'sec', t: 'نموذج القسمين', s: 'أولًا: التوحيد ١٠ · ثانيًا: الفقه والسلوك ١٠ (اختيار من متعدد)' },
  // الثاني الابتدائي: العلوم (w) والدراسات الإسلامية (t، وللثالث الابتدائي أيضًا)
  w1: { g: 'p2', a: 'p1', y: 'ylw', t: 'النموذج الأصفر', s: 'اختيار ٧ (ثلاثة خيارات) · صح وخطأ ٥ · توصيل ٥ · أكمل ٣' }, w3: { g: 'p2', a: 'p1', y: 'orn', t: 'نموذج الصور', s: 'أكمل من الصندوق ٦ · صل الصورة بما يناسبها ٤ · اختيار ٦ · صنّف الصور ٤' }, w5: { g: 'p2', a: 'p1', y: 'tea', t: 'النموذج المنوّع', s: 'اختيار ٥ وصح وخطأ ٥ · أسئلة على الصور ٢ · سمِّ ما في الصورة ٢ · خريطة مفاهيم ٣ · أكمل ٣' },
  w6: { g: 'p2', a: 'p1', y: 'skl', t: 'نموذج المهارات', s: 'صنّف بوضع علامة ٤ · صح وخطأ ٤ · أكمل ٤ · صل الصورة ٤ · صنّف الصور ٤' }, w2: { g: 'p2', a: 'p1', y: 'ylw', t: 'النموذج الأصفر المختصر', s: 'اختيار ١٠ · صح وخطأ ٧ · أكمل ٣' }, w7: { g: 'p2', a: 'p1', y: 'skl', t: 'نموذج أكمل وصح وخطأ', s: 'أكمل من الصندوق ١٠ · صح وخطأ ١٠' }, w4: { g: 'p2', y: 'blu', tot: 10, t: 'الاختبار القصير', s: 'اختيار ٥ · توصيل ٥ (١٠ درجات)' },
  t1: { g: 'is8', a: 'is7 is9', y: 'one', t: 'نموذج الاختيار الكامل', s: 'اختيار ٢٠ (ثلاثة خيارات)' }, t2: { g: 'is8', a: 'is7 is9', y: 'ylw', t: 'نموذج اختيار وصح وخطأ', s: 'اختيار ١٣ · صح وخطأ ٧' }, t3: { g: 'is8', a: 'is7 is9', y: 'tea', t: 'النموذج المنوّع', s: 'اختيار ٥ وأكمل ٣ وتوصيل ٣ · صح وخطأ ٥ وتصنيف ٤' },
  t4: { g: 'is8', a: 'is7 is9', y: 'blu', t: 'نموذج الصفحة الواحدة', s: 'صح وخطأ ٥ · اختيار ٥ (درجتان لكل فقرة)' }, t5: { g: 'is8', a: 'is7 is9', y: 'skl', t: 'نموذج أكمل وصح وخطأ', s: 'اختيار ٤ · أكمل من الصندوق ٦ · صح وخطأ ١٠' }, t6: { g: 'is8', a: 'is7 is9', y: 'orn', t: 'نموذج المراجعة', s: 'توصيل ٤ · اختيار ٦ · صح وخطأ ٦ · أكمل ٤' },
};
const nfG = (g) => (/^is[789]$/.test(g || '') ? g : /^(so|dg|is)[4-7]$/.test(g || '') ? g.slice(0, 2) + '6' : String(g || '').slice(0, 2)); // مجموعة نماذج الصف: للرابع والخامس والسادس الابتدائي نماذجهما المشتركة
const NFSEL = { dg: '', is: '', so: '', dg6: 'y1', is6: 'y2', so6: 'y3', is7: 'y2', is8: 'y2', p2: 'w1', is9: 'u1', p1: 'v1' }; // اختيار المعلم لكل مادة
const nfIn = (id, g) => !!NF[id] && (NF[id].g === g || (NF[id].a || '').split(' ').includes(g)); // a = صفوف أخرى تستعمل النموذج نفسه
const nfOf = (p) => { const f = p && p.pform && NF[p.pform]; return f && p.subject === 'sc' && (p.period === '1' || p.period === '2') && nfIn(p.pform, nfG(p.sgrade)) ? p.pform : ''; };
const perTot = (m) => (cuOf(m) ? m.cu.t : perOf(m) ? (lwOf(m) && m.ep ? Math.max(1, (+m.ep.g || 0) + (+m.ep.v || 0) + (+m.ep.s || 0)) : isSoc(m) ? (nfOf(m) ? NF[nfOf(m)].tot || 30 : +m.ptot === 20 ? 20 : 30) : nfOf(m) && /^p[12]$/.test(nfG(m.sgrade)) ? NF[nfOf(m)].tot || 20 : m && +m.ptot === 10 && !arPrimNo10(m) && !isDgt(m) && !isIsl(m) ? 10 : 20) : 40);
const perHalf = (m) => (perOf(m) && m && !m.cu && !lwOf(m) && perTot(m) === 10 ? (m.phalf === 'm' ? 'm' : 'q') : ''); // فتري ١٠ درجات: q = أسئلة أقل · m = نصف درجة لكل فقرة
const perK = (m) => (perOf(m) ? perOf(m) + (perHalf(m) === 'q' ? 'q' : perHalf(m) === 'm' ? 'm' : isSoc(m) && perTot(m) === 30 ? 't' : '') : ''); // t = ٣٠ درجة // فتري + لاحقة ١٠ درجات
const perKUI = () => { const v = document.querySelector('#ptype .on')?.dataset.v || ''; if (!v) return ''; const t = document.querySelector('#ptot .on')?.dataset.v === '10'; if (isSoc({ subject: document.querySelector('#subj .on')?.dataset.v, sgrade: $('sgrade')?.value })) return v + (document.querySelector('#ptot .on')?.dataset.v === '20' ? '' : 't'); { const m = { subject: document.querySelector('#subj .on')?.dataset.v, sgrade: $('sgrade')?.value }; if (isDgt(m) || isIsl(m)) return v; } return v + (t ? (document.querySelector('#phalf .on')?.dataset.v === 'm' ? 'm' : 'q') : ''); };
const perSfx = (per) => (/q$/.test(per) ? '10' : /m$/.test(per) ? '10m' : '');
const fmtMk = (n) => (Number.isInteger(n) ? String(n) : String(n).replace('.', '٫'));
// الإنجليزي الفتري: درجات الأقسام الأربعة (قراءة · قواعد · مفردات · إملاء) وعدد فقرات كل قسم
const EPD = (h, g) => (g === 'wc1' || g === 'wc2' ? (h === 'q' ? { rm: 0, rt: 0, g: 3, v: 4, s: 3, wr: 1, wg: 1, wv: 1, ws: 1 } : h === 'm' ? { rm: 0, rt: 0, g: 6, v: 8, s: 6, wr: 0.5, wg: 0.5, wv: 0.5, ws: 0.5 } : { rm: 0, rt: 0, g: 6, v: 8, s: 6, wr: 1, wg: 1, wv: 1, ws: 1 }) : h === 'q' ? { rm: 2, rt: 1, g: 2, v: 3, s: 2, wr: 1, wg: 1, wv: 1, ws: 1 } : h === 'm' ? { rm: 3, rt: 2, g: 5, v: 5, s: 5, wr: 0.5, wg: 0.5, wv: 0.5, ws: 0.5 } : { rm: 3, rt: 2, g: 5, v: 5, s: 5, wr: 1, wg: 1, wv: 1, ws: 1 });
// الإنجليزي الفتري: عدد فقرات كل قسم ودرجة الفقرة (يعدّلها المعلم) → درجات الأقسام الأربعة (قراءة · قواعد · مفردات · إملاء)؛ القسم الذي عدده صفر يُحذف
const enPer = (m) => { const e = { ...EPD(perHalf(m), m && m.grade), ...((m && m.ep) || {}) }; const rm = Math.max(0, +e.rm || 0); const rt = rm ? Math.max(0, +e.rt || 0) : 0; const g = Math.max(0, +e.g || 0); const v = Math.max(0, +e.v || 0); const s0 = Math.max(0, +e.s || 0);
  const w = (x) => ([0.5, 1, 2].includes(+x) ? +x : 1); const mk = [(rm + rt) * w(e.wr), g * w(e.wg), v * w(e.wv), s0 * w(e.ws)];
  return { mk, mcq: rm, tf: rt, g, v, s: s0, pres: [rm > 0, g > 0, v > 0, s0 > 0], e: { rm, rt, g, v, s: s0, wr: w(e.wr), wg: w(e.wg), wv: w(e.wv), ws: w(e.ws) } }; };
const enPerSum = (m) => enPer(m).mk.reduce((a, x) => a + x, 0);
const EN_PK = (m) => enPer(m).mk.filter((x, i) => enPer(m).pres[i]).map(String);
const EPS = {}; const epGr = () => { const e = document.getElementById('grade'); return e ? e.value : ''; }; const epK = () => perKUI() + (epGr() === 'wc1' || epGr() === 'wc2' ? 'w' : '');
const EPcur = () => { const k = epK(); const h = k.replace(/^\d/, '').replace('w', ''); return (EPS[k] = EPS[k] || { ...EPD(h === 'q' ? 'q' : h === 'm' ? 'm' : '', epGr()) }); };
const perName = (m) => (perOf(m) === '2' ? 'الفترة الثانية' : 'الفترة الأولى');
const lwUnits = (m) => { const us = (m.units || []).slice().sort((a, b) => a - b); return us.length ? ' – Unit' + (us.length > 1 ? 's ' : ' ') + us.join(', ') : ''; };
const perEn = (m) => (lwOf(m) ? 'Worksheet' + lwUnits(m) : perOf(m) === '2' ? 'Second Period Exam' : 'First Period Exam');
const perTimeAr = (m) => (hasAr(m.time) && !/^\s*(ساعتان|ساعة ونصف)/.test(m.time) ? m.time : 'ساعة واحدة');
// يحدد نصف الوحدات (حسب الحصص إن وُجدت) في قائمة مربعات الاختيار
function perApply(boxId, w) {
  const per = perOf(prefs()); const all = [...document.querySelectorAll(`#${boxId} input`)]; if (!per || all.length < 2) return;
  const ws = all.map((_, i) => Math.max(0.0001, +(w && w[i]) || 1)); const tot = ws.reduce((a, x) => a + x, 0); let acc = 0; const half = [];
  ws.forEach((x) => { half.push(acc + x / 2 <= tot / 2); acc += x; });
  if (!half.some(Boolean)) half[0] = true; if (half.every(Boolean)) half[half.length - 1] = false;
  all.forEach((x, i) => { x.checked = per === '1' ? half[i] : !half[i]; });
}
function perStuHTML(m) {
  const prim = /^[pg]|^(so|dg|is)[4-9]/.test(String(m.sgrade || m.mgrade || m.agrade || m.grade || ''));
  return `<table class="mh mn pn"><tr><td style="width:15%;white-space:nowrap">اسم الطالب :</td><td style="width:33%"></td>${prim ? '<td style="width:9%;white-space:nowrap">الفصل :</td><td style="width:9%"></td>' : '<td style="width:15%;white-space:nowrap">رقم الجلوس :</td><td style="width:9%"></td>'}<td class="pgc" style="width:19%;white-space:nowrap">الدرجة &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; من ${ARD(perTot(m))}</td></tr></table>`;
}
// المواد التي لها اختبارات فترية فقط (الدراسات الاجتماعية والمهارات الرقمية): يُخفى النهائي، ودرجة الاجتماعيات ٣٠ أو ٢٠
// «إضافة صور»: خيار مستقل لهاتين المادتين، وهو غير محدد ما لم يختره المعلم، ولا يغيّر خيار بقية المواد
const picPref = () => { const c = $('perPics'); if (!c) return {}; const s = c.dataset.so === '1'; return { picsG: s ? c.dataset.g === '1' : c.checked, picsN: s ? c.checked : c.dataset.n === '1' }; };
function picSwap(only) {
  const c = $('perPics'); if (!c || (c.dataset.so === '1') === only) return;
  const s = picPref(); c.dataset.g = s.picsG ? '1' : ''; c.dataset.n = s.picsN ? '1' : ''; c.dataset.so = only ? '1' : ''; c.checked = only ? s.picsN : s.picsG; savePrefs();
}
function perOnlyUI() {
  const pf = prefs(); const so = isSoc(pf); const only = so || isDgt(pf) || isIsl(pf); picSwap(only && prefs().sgrade !== 'is9'); const on = (id, v) => document.querySelectorAll('#' + id + ' button').forEach((x) => x.classList.toggle('on', x.dataset.v === v)); let ch = false;
  document.querySelector('#ptype [data-v=""]').hidden = only; if (only && !pf.period) { on('ptype', '1'); ch = true; $('ptype').dataset.fin = '1'; } else if (!only && $('ptype').dataset.fin) { delete $('ptype').dataset.fin; on('ptype', ''); ch = true; } // عند مغادرتها يعود النهائي كما كان
  const b = (v) => document.querySelector('#ptot [data-v="' + v + '"]'); b('30').hidden = !so; b('10').hidden = only; const now = document.querySelector('#ptot .on')?.dataset.v; const was = $('ptot').dataset.so === '1'; $('ptot').dataset.so = so ? '1' : '';
  if (so ? now === '10' || (!was && now !== '30' && !$('ptot').dataset.init) : now === '30' || (only && now === '10')) { on('ptot', so ? '30' : '20'); ch = true; } $('ptot').dataset.init = so ? '1' : '';
  if (ch) { savePrefs(); try { renderChapters(); scntUI(); } catch (e) {} }
}
function perUI() {
  perOnlyUI();
  { // أول وثاني ابتدائي: الفتري يصير «اختبار قصير» (بلا فتري ثاني) وله خيار اختبار/ورقة عمل
    const pf0 = prefs(); const wsg = wsgOf(pf0); const b1 = document.querySelector('#ptype [data-v="1"]'); const b2 = document.querySelector('#ptype [data-v="2"]');
    if (b1) b1.textContent = wsg ? 'اختبار قصير' : 'فتري أول'; if (b2) b2.hidden = wsg;
    if (wsg && pf0.period === '2') { document.querySelectorAll('#ptype button').forEach((x) => x.classList.toggle('on', x.dataset.v === '1')); savePrefs(); }
    $('pkindBox').hidden = !(wsg && perOf(prefs()));
    { const pr = perOf(prefs()); const sc = pf0.subject === 'sc'; $('perPicsBox').hidden = !(pr && ((pf0.subject === 'en' && !wsg) || (sc && (!isIsl(pf0) || pf0.sgrade === 'is9'))));
      ['sdiag', 'spic'].forEach((id) => { const l = $(id) && $(id).closest('label'); if (l) l.style.display = sc && pr ? 'none' : ''; }); }
  }
  { const pl = prefs(); const can = pl.subject === 'en' && /^sg/.test(pl.grade || ''); const on = can && pl.lw === 'w'; $('lwBox').hidden = !can; $('lwOpts').hidden = !on; $('ptypeWrap').hidden = on;
    if (on) { const t = (+pl.lwg || 0) + (+pl.lwv || 0) + (+pl.lws || 0); $('lwTot').textContent = `المجموع: ${ARD(t)} درجة (درجة لكل سؤال).`; }
    if (on) { $('tmplWrap').hidden = true; $('gcountBox').hidden = true; $('cmodeBox').hidden = true; } }
  const per = perOf(prefs()); const h = $('ptypeHint'); if (!h) return;
  { const pf = prefs(); const no10 = arPrimNo10(pf); const wkp = wkOf(pf); $('ptotBox').hidden = !per || no10 || wkp || isDgt(pf) || isIsl(pf) || !!nfOf(pf); nfUI(); $('phalfBox').hidden = !(per && perTot(pf) === 10) || wkp; const sj = pf.subject;
    const ex = { en: 'القراءة ٣ · القواعد ٢ · المفردات ٣ · الإملاء ٢', math: 'عدد الفقرات يُقسَّم على النصف وتبقى الدرجات صحيحة', sc: 'عدد الفقرات يُقسَّم على النصف وتبقى الدرجات صحيحة', ar: 'تبقى المهارات وتقل الفقرات' }[sj] || '';
    $('phalfHint').textContent = perHalf(pf) === 'm' ? 'الأسئلة نفسها كاملة، ودرجة كل فقرة نصف درجة (٠٫٥) فيصير المجموع ١٠.' : 'نصف عدد الأسئلة: ' + ex + '.'; }
  { const t = $('time'); const sj = prefs().subject; if (t && sj === 'en') { const v = t.value.trim(); if (per && /^1\.5 hours/i.test(v)) t.value = '45 minutes'; else if (!per && v === '45 minutes') t.value = '1.5 hours'; savePrefs(); const w = $('tmplWrap'); if (w) w.hidden = !!per; if (per) { $('gcountBox').hidden = true; $('cmodeBox').hidden = true; } else tmplUI(); } }
  { const t = $('time'); const sj = prefs().subject; if (t && sj !== 'en') { const v = t.value.trim(); if (per && /^(ساعتان|1\.5 hours)/.test(v)) t.value = 'ساعة واحدة'; else if (!per && v === 'ساعة واحدة') t.value = sj === 'math' ? 'ساعتان ونصف' : 'ساعتان'; savePrefs(); } }
  h.hidden = !per; h.textContent = per && wkOf(prefs()) ? 'ورقة عمل تركّز على المهارة فقط: أسئلة بسيطة جداً تُولَّد بالذكاء الاصطناعي لكل وحدة مختارة، بلا جدول مواصفات ولا توزيع للمنهج، ولكل مهارة جدول تقييم.' : per ? `الاختبار القصير من ${ARD(perTot(prefs()))} درجة، وحدّدنا لك ${per === '1' ? 'النصف الأول' : 'النصف الثاني'} من الوحدات اقتراحاً فقط — عدّلها حسب ما درّسته فعلاً.` : '';
  const mh = document.querySelector('#mchsWrap .hint'); if (mh) { if (!mh.dataset.o) mh.dataset.o = mh.textContent; mh.textContent = isIsl(prefs()) ? 'تُوزَّع الدرجات العشرون بالتساوي على الأقسام المختارة، ثم على وحدات كل قسم بنسبة دروسها. ويمكنك قصر الاختبار على قسم واحد (الفقه مثلًا) بإلغاء بقية الأقسام.' : per ? mh.dataset.o.replace('الأربعون', perTot(prefs()) === 10 ? 'العشرة' : 'العشرون') : mh.dataset.o; }
  { const am = $('amodel'); if (am) { am.style.display = per ? 'none' : ''; const l = am.previousElementSibling; if (l && l.classList.contains('lbl2')) l.style.display = per ? 'none' : ''; } }
  { const fc = $('formsCard'); if (fc) { fc.style.display = per ? 'none' : ''; if (per) ['fB', 'fC', 'fD'].forEach((id) => { if ($(id)) $(id).checked = false; }); } }
  const hide = !!per; ['stmpl', 'stfBox'].forEach((id) => { const e = $(id); if (e) { e.style.display = hide ? 'none' : ''; const l = e.previousElementSibling; if (id === 'stmpl' && l && l.classList.contains('lbl2')) l.style.display = hide ? 'none' : ''; } });
  if (typeof cuUI === 'function') cuUI();
}
const isAltM = (m) => /[BD]/.test((m && m.form) || 'A');
const showForm = (m) => FORMS.length > 1 || ((m && m.form) || 'A') !== 'A';
const sortForms = () => FORMS.sort((a, b) => 'ABCD'.indexOf(fLetter(a)) - 'ABCD'.indexOf(fLetter(b)));
const FORM_NAME = ['A', 'B', 'C', 'D'].map((l) => FORM_LABEL[l]);
const SM = (k) => SEC_META[k] || MSEC_META[k];
const GV_TIPS = [
  'تُوزَّع الأسئلة على كل الوحدات المختارة حتى يشمل الاختبار المنهج كاملاً.',
  'بعد الانتهاء يمكنك تعديل أي سؤال بالكتابة عليه مباشرة، أو إعادة توليده وحده.',
  'نموذج الإجابة يُنشأ تلقائياً: الورقة كاملة والإجابات بالأحمر.',
  'صور أسئلة المفردات تُختار تلقائياً من مكتبة الصور المدمجة.',
  'الاختبار البديل يستخدم كلمات ونصوصاً وأسئلة مختلفة تماماً عن الأساسي.',
  'لا ينقسم أي سؤال بين صفحتين في PDF وWord، ويُنقل كاملاً للصفحة التالية.',
];
const WS_TIPS = ['ورقة العمل تركّز على مهارة واحدة أو أكثر في كل وحدة، بأسئلة بسيطة جداً تناسب الصف الأول.', 'لكل مهارة جدول تقييم (غير مجتاز · متمكن · متقدم · متفوق) يعبّئه المعلم.', 'بعد الانتهاء يمكنك حذف مهارة أو إضافتها أو إعادة توليدها.', 'ورقة العمل لا تتقيّد بجدول المواصفات ولا بتوزيع المنهج.'];
const GV = { groups: [], st: [], t0: [], start: 0, timer: null, tick: 0, tipI: 0 };
function genSub(p, units) {
  const us = units.map((u) => u.u);
  return `${C[p.grade].name} · الفصل ${p.term === '2' ? 'الثاني' : 'الأول'} · ${units.length} وحدات (${us[0]}–${us[us.length - 1]}) · ${p.tmpl === 'per' ? (lwOf(p) ? 'ورقة عمل (' + ARD(perTot(p)) + ' درجة)' : 'اختبار ' + perName(p) + ' (٢٠ درجة)') : p.tmpl === 'auto' ? 'قالب التصحيح الآلي' : p.tmpl === 'pA' ? 'نموذج ١ الابتدائي' : p.tmpl === 'pB' ? 'نموذج ٢ الابتدائي' : p.tmpl === 'pC' ? 'نموذج الثالث والرابع' : p.tmpl === 'pW' ? 'ورقة عمل' : isEct(p) ? 'نموذج اختبار مركزي' : isMgT(p.tmpl) ? 'نموذج ' + ARD(mgSpec(p).n) + ' (ثانوي)' : 'قالب الوزارة'}`;
}
function gvOpen(labels, sub, secs) {
  GV.secs = secs || SECS; GV.groups = labels; GV.st = labels.map(() => null); GV.t0 = labels.map(() => 0); GV.start = Date.now(); GV.tick = 0;
  $('gvRun').hidden = false; $('gvDone').hidden = true;
  $('gvTitle').textContent = labels.length > 1 ? 'نُعدّ الاختبارين' : 'نُعدّ ' + (labels[0] ? labels[0] : 'اختبارك');
  $('gvSub').textContent = sub || '';
  $('gvSteps').innerHTML = labels.map((lb, gi) => `<div class="gv-grp">${lb ? `<div class="gv-gt">${lb}</div>` : ''}<div class="gv-list">${GV.secs.map((k, n) => `<div class="gv-r wait" id="gvr-${gi}-${k}"><span class="si">${'١٢٣٤٥'[n]}</span><span class="nm"><b>${SM(k)[0]}</b><small>${SM(k)[1]}</small></span><span class="stt"><svg viewBox="0 0 28 24"><path d="M4 13 C 7 15, 9 17, 11 21 C 15 13, 20 7, 25 3"/></svg></span></div>`).join('')}</div></div>`).join('');
  GV.ws = GV.ws && labels.length === 1 && (secs || []).includes('wsq'); GV.tipI = Math.floor(Math.random() * (GV.ws ? WS_TIPS : GV_TIPS).length); gvTip();
  $('gv').hidden = false; document.body.style.overflow = 'hidden'; navSync();
  clearInterval(GV.timer); GV.timer = setInterval(gvTick, 250); gvTick();
}
function gvProg(gi, st) {
  if (!GV.st[gi]) GV.t0[gi] = Date.now();
  GV.st[gi] = { ...st };
  for (const k of GV.secs) {
    const r = $(`gvr-${gi}-${k}`); if (!r) continue;
    const s = st[k]; const cls = s === 'ok' ? 'ok' : s === 'err' ? 'err' : s === 'wait' ? 'wait' : 'run';
    if (!r.classList.contains(cls)) {
      r.className = 'gv-r ' + cls;
      if (cls === 'err') r.querySelector('small').textContent = 'تعذّر — أعد توليده من التحرير';
    }
    if (st.txt && st.txt[k]) r.querySelector('small').textContent = st.txt[k]; // نص حيّ يصف ما يجري فعلًا
    else if (s === 'rev') r.querySelector('small').textContent = k === 'review' ? 'يحلّ كل فقرة من جديد ويتحقق من إجابتها…' : 'مراجعة ثانية: مطابقة القواعد للمنهج…';
  }
  gvTick();
}
function gvFrac() {
  let s = 0; let n = 0;
  GV.groups.forEach((_, gi) => {
    const st = GV.st[gi];
    for (const k of GV.secs) {
      n++; if (!st) continue;
      if (st[k] === 'ok' || st[k] === 'err') s += 1; else if (st[k] === 'wait') s += 0; else if (st.f && st.f[k] != null) s += 0.95 * st.f[k]; else if (st[k] === 'rev') s += 0.9; else s += 0.9 * (1 - Math.exp(-(Date.now() - GV.t0[gi]) / 13000));
    }
  });
  return n ? Math.min(s / n, 0.99) : 0;
}
function gvTip() { const t = $('gvTip'); t.style.opacity = 0; setTimeout(() => { t.innerHTML = `<i class="fas fa-lightbulb"></i><span>${(GV.ws ? WS_TIPS : GV_TIPS)[GV.tipI % (GV.ws ? WS_TIPS : GV_TIPS).length]}</span>`; t.style.opacity = 1; }, 250); GV.tipI++; }
function gvSetPct(f) {
  const pct = Math.round(f * 100);
  $('gvFill').style.width = pct + '%'; $('gvPct').textContent = pct + '%';
  for (let i = 0; i < 7; i++) { const l = $('wl' + i); if (l) l.style.width = Math.round(Math.max(0, Math.min(1, f * 7 - i)) * 100) + '%'; }
}
function gvTick() {
  gvSetPct(gvFrac());
  const sec = Math.floor((Date.now() - GV.start) / 1000);
  $('gvTime').textContent = sec < 60 ? `${sec} ث` : `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')} د`;
  let done = 0; let tot = 0; GV.st.forEach((st) => { for (const k of GV.secs) { tot++; if (st && (st[k] === 'ok' || st[k] === 'err')) done++; } });
  if (!GV.st.some(Boolean)) tot = GV.groups.length * GV.secs.length;
  $('gvState').textContent = `اكتمل ${done} من ${tot} أقسام`;
  if (++GV.tick % 22 === 0) gvTip();
}
function examItems(f) {
  if (isArF(f)) return arItems(f).length;
  if (isScF(f)) return scItems(f).length;
  if (isMathF(f)) return f.mcq.length + f.tf.length + f.essay.length + (f.mt || []).length;
  return (f.grammar || []).length + (f.vocab || []).length + (f.spelling || []).length + (f.reading ? f.reading.mcq.length + f.reading.tf.length + (f.reading.short || []).length : 0) + (f.composition ? 1 : 0) + (f.prim ? f.prim.qa.length + f.prim.ps.length + f.prim.pf.length + f.prim.opp.length + (f.prim.text ? f.prim.text.mcq.length : 0) : 0);
}
function gvFinish() {
  const fails = []; GV.st.forEach((st, gi) => { for (const k of GV.secs) if (st && st[k] === 'err') fails.push(SM(k)[0] + (GV.groups.length > 1 ? ` (${GV.groups[gi]})` : '')); });
  clearInterval(GV.timer); gvSetPct(1);
  $('gvState').textContent = 'اكتمل';
  const empty = (f) => !f || (isWSF(f) ? !(f.ws && f.ws.units.some((u) => u.blocks.length)) : isScF(f) ? !scItems(f).some((x) => scText(x)) : isArF(f) ? !arItems(f).some((x) => x.stem || x.s || x.text) : isMathF(f) ? !f.mcq.length && !f.tf.length && !f.essay.length : !f.grammar.length && !f.vocab.length && !f.spelling.length && !f.reading && !f.composition);
  const groupsForms = (GV.letters && GV.letters.length ? GV.letters : [fLetter(EXAM)]).map((l) => FORMS.find((f) => fLetter(f) === l)).filter(Boolean);
  const bad = groupsForms.every(empty);
  setTimeout(() => {
    $('gvRun').hidden = true; const d = $('gvDone'); d.hidden = false; d.classList.toggle('bad', bad);
    logGen(groupsForms[0] || EXAM, groupsForms.length, bad);
    if (!bad && typeof archGen === 'function') setTimeout(() => { try { archGen(groupsForms); } catch (e) {} }, 1500);
    const m = (groupsForms[0] || EXAM).meta;
    if (bad) {
      $('gvDoneT').textContent = GV.ws ? 'تعذّر إعداد ورقة العمل' : 'تعذّر إعداد الاختبار';
      $('gvDoneSub').textContent = 'لم يكتمل الإعداد هذه المرة. قد تكون خدمة الذكاء الاصطناعي مزدحمة أو بلغت حدّ الاستخدام، أو الاتصال ضعيف. انتظر قليلاً ثم حاول مرة أخرى.';
      $('gvWarn').hidden = true;
      $('gvEdit').innerHTML = '<i class="fas fa-arrow-right"></i> العودة للإعداد';
    } else {
      $('gvEdit').innerHTML = '<i class="fas fa-pen-to-square"></i> مراجعة وتحرير';
      $('gvDoneT').textContent = isWSF(groupsForms[0]) ? 'ورقة العمل جاهزة' : groupsForms.length > 2 ? `الاختبارات جاهزة (${groupsForms.length})` : groupsForms.length > 1 ? 'الاختباران جاهزان' : GV.groups[0] ? GV.groups[0] + ' جاهز' : 'اختبارك جاهز';
      const f0 = groupsForms[0]; const mth = isMathF(f0); const arf = isArF(f0); const scf = isScF(f0);
      const units = scf ? scSpecOf(m).chapters.filter((c) => m.chs.includes(c.n)) : arf ? Object.keys((aspecOf(m) || { comps: {} }).comps) : mth ? MATH_SPECS[mspecKey(m)].chapters.filter((c) => m.chs.includes(c.n)) : C[m.grade].units.filter((u) => m.units.includes(u.u));
      $('gvDoneSub').textContent = (groupsForms.length > 1 ? groupsForms.map((f) => FORM_SHORT[fLetter(f)]).join(' + ') + ' · ' : '') + (scf ? scSub(m, units) : arf ? arSub(m) : mth ? mathSub(m, units) : genSub(m, units));
      const nWarn = mth ? groupsForms.reduce((a, f) => a + (isScF(f) ? scItems(f) : isArF(f) ? arItems(f) : [...f.mcq, ...f.tf, ...f.essay, ...(f.mt || [])]).filter((x) => x.warn).length, 0) : 0;
      void nWarn; // الفقرات النادرة التي لم تُحسم تبقى عليها علامة في صفحة التحرير فقط
      const wsf = isWSF(f0);
      $('gvStats').innerHTML = (wsf ? [[f0.ws.units.length, 'ورقة'], [f0.ws.units.reduce((a, u) => a + u.blocks.length, 0), 'مهارة'], ['✓', 'نموذج الإجابة']] : [[isMgF(f0) ? mgMk(mgMarks(f0).tot) : (typeof isScF === 'function' && isScF(f0) && f0.sc && SC_X[f0.meta && f0.meta.stmpl] ? f0.sc.Q.reduce((t, q) => t + q.mk, 0) : perTot(m)), 'درجة'], [examItems(f0), 'فقرة'], [units.length, arf ? 'مكوّنات' : mth ? 'فصول' : 'وحدات'], ['✓', mth ? 'الإجابة والمرجعية' : 'نموذج الإجابة']])
        .map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join('');
      $('gvWarn').hidden = !fails.length;
      if (fails.length) $('gvWarn').innerHTML = `<i class="fas fa-triangle-exclamation"></i> ${mth && !GV.st.some((st) => st && GV.secs.some((k) => st[k] === 'err')) ? '' : 'لم يُولَّد: '}${fails.map(esc).join('، ')}. ${mth ? 'راجعها أو أعد توليدها من زر «↻» في صفحة التحرير.' : 'أعد إعداده من زر «↻ القسم» في صفحة التحرير.'}`;
    }
    $('gvKey').checked = $('withKey').checked;
  }, 450);
}
// سجل استخدام لصاحب المنصة (يُقرأ من صفحة المدير فقط): إعدادات التوليد دون نصوص الأسئلة
function logGen(f0, nForms, bad) {
  try {
    const m = (f0 && f0.meta) || {}; const sj = m.subject || 'en';
    const grade = sj === 'math' ? m.mgrade : sj === 'ar' ? m.agrade : sj === 'sc' ? m.sgrade : m.grade;
    const type = isWSF(f0) ? 'worksheet' : lwOf(m) ? 'lesson_worksheet' : perOf(m) ? 'short' : 'final';
    const units = m.units || m.chs || null;
    const row = { subject: sj, grade: grade || null, term: String(m.term || ''), doc_type: type, template: String(m.tmpl || m.mtmpl || m.stmpl || m.amodel || ''), units: units && units.length ? units : null, forms: nForms || 1, items: bad ? 0 : examItems(f0), ok: !bad, ms: Math.max(0, Date.now() - GV.start), detail: { period: m.period || '', pages: PGN || 0, ...(m.cu && { cu: 1 }) } };
    sb.from('exam_gen_log').insert(row).then(() => {}, () => {});
  } catch (e) {}
}
function gvClose() { $('gv').hidden = true; document.body.style.overflow = ''; navSync(); }
function gvInit() {
  $('gvX').onclick = $('gvEdit').onclick = () => { gvClose(); if ($('gvDone').classList.contains('bad')) showStep(1); };
  $('gvPreview').onclick = () => { gvClose(); openPreview(); };
  $('gvPdf').onclick = () => { gvClose(); exportPDF(); };
  $('gvDoc').onclick = () => { gvClose(); exportDOCX(); };
  $('gvCopy').onclick = () => { gvClose(); copyExam(); };
  $('gvRetry').onclick = () => { gvClose(); showStep(1); generate(); };
  $('gvKey').onchange = () => { $('withKey').checked = $('pvKey').checked = $('gvKey').checked; };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('gv').hidden && !$('gvDone').hidden) gvClose(); });
}
function setSteps(n) {
  [1, 2, 3].forEach((i) => { $('st' + i).classList.toggle('on', i === n); $('st' + i).classList.toggle('done', i < n); });
  $('ln1').classList.toggle('done', n > 1); $('ln2').classList.toggle('done', n > 2);
}

// ===================== المراحل =====================
// زر «رجوع» في المتصفح (سفاري وغيره): يرجع خطوة داخل محك (معاينة ← تحرير ← إعدادات) ولا يقفز إلى إنجاز إلا من الشاشة الأولى
let NAVLAST = 0; let NAVON = false; let NAVPOP = false; let NAVBUSY = false; let NAVT = 0;
const navDepth = () => (($('editor') && !$('editor').hidden) ? 1 : 0) + (($('gv') && !$('gv').hidden) ? 1 : 0) + ($('pv') && $('pv').classList.contains('open') ? 1 : 0);
const navCur = () => (history.state && history.state.d) || 0;
function navSync() {
  if (!NAVON || NAVPOP) return; clearTimeout(NAVT);
  NAVT = setTimeout(() => { // يُجمَّع في دورة واحدة فلا يتعارض إغلاق شاشة مع فتح أخرى
    if (!NAVON || NAVPOP || NAVBUSY) return; const d = navDepth(); let c = navCur();
    try { if (d > c) { while (c < d) { c += 1; history.pushState({ d: c }, ''); } } else if (d < c) { NAVBUSY = true; history.go(d - c); setTimeout(() => { NAVBUSY = false; }, 600); } } catch (e) { NAVON = false; }
  }, 0);
}
function navInit() {
  try {
    history.replaceState({ r: 1 }, ''); history.pushState({ d: 0 }, ''); NAVON = true;
    window.addEventListener('popstate', (e) => {
      if (!NAVON) return; if (NAVBUSY) { NAVBUSY = false; return; }
      const st = e.state;
      if (st && st.r) { // وصلنا إلى بداية محك: الخروج إلى إنجاز
        // رجوعان متتاليان خلال ٣ ثوانٍ يخرجان إلى إنجاز؛ الرجوع الواحد لا يُخرج المستخدم بالخطأ
        if (Date.now() - NAVLAST < 3000) { NAVON = false; history.back(); } else { NAVLAST = Date.now(); history.pushState({ d: 0 }, ''); toast('اضغط «رجوع» مرة أخرى للخروج' + (EXAM ? ' (مسوّدتك محفوظة)' : ''), 3000); }
        return;
      }
      const t = (st && st.d) || 0; NAVPOP = true;
      try {
        while (navDepth() > t) {
          if ($('pv').classList.contains('open')) closePreview();
          else if (!$('gv').hidden) { if ($('gvDone').hidden) break; gvClose(); }
          else if (!$('editor').hidden) showStep(1);
          else break;
        }
      } finally { NAVPOP = false; }
      for (let c = t + 1; c <= navDepth(); c++) history.pushState({ d: c }, ''); // شاشة لا تُغلق (التوليد جارٍ): نعيد الرجوع لها
    });
  } catch (e) { NAVON = false; }
}
function showStep(n) {
  $('setup').hidden = n !== 1; $('editor').hidden = n !== 2;
  setSteps(n);
  $('backEdit').hidden = !(n === 1 && EXAM);
  window.scrollTo(0, 0); navSync();
}


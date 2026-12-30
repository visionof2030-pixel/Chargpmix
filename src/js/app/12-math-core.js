// ===================== الرياضيات: اختبار وفق جدول المواصفات =====================
// جدول المواصفات لكل صف وفصل (من ملفات المواصفات الرسمية): الفصول وحصصها، ودروسها وأهدافها بمستويات
// المعرفة والتطبيق والاستدلال. توزَّع الدرجات الأربعون على الفصول بنسبة الحصص، ثم على المستويات بنسبة الأهداف،
// وكل فقرة مرتبطة بدرس وهدف محددين — فالذكاء الاصطناعي لا يختار ما يُغطّى.
/*@@include data/math_specs.js@@*/
/*@@include data/math_specs_sec.js@@*/
const MGRADES = [['p1', 'الأول الابتدائي'], ['p2', 'الثاني الابتدائي'], ['p3', 'الثالث الابتدائي'], ['g4', 'الرابع الابتدائي'], ['g5', 'الخامس الابتدائي'], ['g6', 'السادس الابتدائي'], ['m1', 'الأول المتوسط'], ['m2', 'الثاني المتوسط'], ['m3', 'الثالث المتوسط'], ['m4', 'الأول الثانوي'], ['m5', 'الثاني الثانوي'], ['m6', 'الثالث الثانوي']];
const MLV = ['م', 'ت', 'س']; const MLVN = { 'م': 'معرفة', 'ت': 'تطبيق', 'س': 'استدلال' };
const MLET = ['أ', 'ب', 'جـ', 'د'];
const ARD = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
const isMathF = (f) => !!f && (f.subj === 'math' || f.subj === 'ar' || f.subj === 'sc'); // ورقة عربية (الرياضيات ولغتي والعلوم)
const isMath = () => (EXAM ? isMathF(EXAM) : prefs().subject === 'math');
const mspecKey = (p) => `${p.mgrade}-${p.term}`;
const mspecOf = (p) => MATH_SPECS[mspecKey(p)] || null;
const MSECS = ['mcq', 'tf', 'essay', 'review'];
// قوالب المرحلة المتوسطة: الأساسي، والتصحيح الآلي (١) و(٢) وفق نماذج المعلمين
const MT_CFG = { per10: { ess: [3], tf: 2, mt: 0 }, per10m: { ess: [3], tf: 2, mt: 0 }, per: { ess: [3, 2], tf: 5, mt: 0 }, std: { ess: [3, 3, 2, 2], tf: 10, mt: 0 }, a1: { ess: [2], tf: 13, mt: 0, auto: 1 }, a2: { ess: [2], tf: 8, mt: 5, auto: 1 }, c3: { ess: [3, 3, 2, 2], tf: 10, mt: 0 }, c2: { ess: [4, 4, 4, 3, 4, 4], tf: 7, mt: 0 }, xm1: { ess: [3, 3], tf: 14, mt: 6 }, xm2: { ess: [3, 3, 3, 3, 3], tf: 10, mt: 5 }, xm3: { ess: [3, 3, 2, 2, 2], tf: 8, mt: 0 }, xm4: { ess: [], tf: 13, mt: 5 }, xm5: { ess: [5], tf: 10, mt: 5 }, xm6: { ess: [5, 5], tf: 0, mt: 0 }, xm7: { ess: [3], tf: 5, mt: 0 }, xm8: { ess: [2, 2, 2, 2, 2], tf: 0, mt: 0 }, xm9: { ess: [5, 5], tf: 5, mt: 5 }, xm10: { ess: [5], tf: 10, mt: 0 }, xm11: { ess: [5], tf: 5, mt: 0 }, xm12: { ess: [2, 2, 2], gf: [2, 2, 2, 2], tf: 0, mt: 0 }, ct: { ess: [2, 2, 2, 2], gf: [2, 2], tf: 8, mt: 0, ct: 1 } };
const isC23 = (m) => ['c2', 'c3'].includes(mtOf(m));
const mtOf = (m) => (cuOf(m) ? 'cu' : m && perOf(m) && !/^p\d/.test(m.mgrade || '') ? 'per' + perSfx(perK(m)) : m && MT_CFG[m.mtmpl] && /^m\d/.test(m.mgrade || '') ? m.mtmpl : 'std');
const isAutoM = (m) => !!MT_CFG[mtOf(m)].auto;
const mSecsOf = (p) => (cuOf(p) ? [...new Set(cuOrder(p.cu).map((k) => (['mcq', 'mt', 'tf'].includes(k) ? k : 'essay'))), 'review'] : MT_CFG[mtOf(p)].mt ? ['mcq', 'mt', 'tf', 'essay', 'review'] : MSECS);
const MT_LET = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح'];
const AR_ORDS = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس'];
const mGfN = (f) => (f.essay || []).filter((x) => x.kind === 'gfill').length;
const mSecOrder = (f) => { if (cuOf(f.meta) && !isPrimF(f)) return cuSecs(f); const gf = mGfN(f); if (f.meta && isCt(f.meta)) return [...((f.mcq || []).length ? ['mcq'] : []), ...(gf ? ['gf'] : []), ...((f.tf || []).length ? ['tf'] : []), ...((f.essay || []).length > gf ? ['essay'] : [])]; const pl = (f.essay || []).length - gf; return [...((f.mcq || []).length || !(f.tf || []).length && !(f.essay || []).length ? ['mcq'] : []), ...((f.mt || []).length ? ['mt'] : []), ...((f.tf || []).length || !(f.essay || []).length ? ['tf'] : []), ...(gf ? ['gf'] : []), ...(pl || (!gf && !(f.tf || []).length) ? ['essay'] : [])]; };
const mQName = (f, sec) => 'السؤال ' + AR_ORDS[mSecOrder(f).indexOf(sec)];
const mQNo = (f, sec) => 'س' + ARD(mSecOrder(f).indexOf(sec) + 1);
// ترتيب العمود (ب) في التوصيل: ثابت للاختبار (المعاينة وWord ونموذج الإجابة)
function mMatchPerm(f) {
  const n = (f.mt || []).length; if (!n) return [];
  if (!Array.isArray(f.mperm) || f.mperm.length !== n) { let p; for (let t = 0; t < 20; t++) { p = shuffle(Array.from({ length: n }, (_, i) => i)); if (p.every((x, i) => x !== i)) break; } f.mperm = p; }
  return f.mperm;
}
const mMatchLet = (f, i) => MT_LET[mMatchPerm(f).indexOf(i)];
const MT_HINT = { ct: 'نموذج اختبار مركزي (٤ صفحات): الأول اختيار من متعدد (٢٠) · الثاني تمثيلات ترسمها الأداة وتحسب إجاباتها (٤) · الثالث صح وخطأ (٨) · الرابع مقالي بخطوات الحل (٨). بكليشة النموذج المركزي، والتوزيع وفق جدول المواصفات.', per10: 'الاختبار الفتري (١٠ درجات): اختيار من متعدد (٥) · صح وخطأ (٢) · مقالي (٣). كل فقرة مرتبطة بدرس وهدف وتُولَّد من الأهداف.', per10m: 'الاختبار الفتري (١٠ درجات، نصف درجة للفقرة): اختيار من متعدد (٥) · صح وخطأ (٢) · مقالي (٣).', per: 'الاختبار الفتري (٢٠ درجة): السؤال الأول اختيار من متعدد (١٠) · الثاني صح وخطأ (٥) · الثالث مقالي (٥: ٣ + ٢). كل فقرة مرتبطة بدرس وهدف ومستوى من جدول المواصفات.', c3: 'نموذج ٣ صفحات (A3): الصفحة الأولى والثانية اختيار من متعدد (٢٠ درجة)، والثالثة صح وخطأ (١٠) ثم مقالي (١٠) في أربعة مربعات. التوزيع وفق جدول المواصفات.', c2: 'نموذج صفحتين: الصفحة الأولى اختيار من متعدد (١٠) وصح وخطأ (٧)، والثانية ثلاثة أسئلة مقالية (٢٣ درجة: ٤+٤ · ٤+٣ · ٤+٤) بمساحات إجابة منقّطة. التوزيع وفق جدول المواصفات.', a1: 'قالب التصحيح الآلي (١): السؤال الأول اختيار من متعدد (٢٥ درجة) · الثاني صح وخطأ (١٣ درجة) · الثالث مسألة (درجتان). الطالب يظلّل إجاباته في ورقة الإجابة، والتوزيع وفق جدول المواصفات.', a2: 'قالب التصحيح الآلي (٢): السؤال الأول اختيار من متعدد (٢٥ درجة) · الثاني توصيل (٥ درجات) · الثالث صح وخطأ (٨ درجات) · الرابع مسألة (درجتان). الطالب يظلّل إجاباته في ورقة الإجابة، والتوزيع وفق جدول المواصفات.' };
function mtHint() {
  const p = prefs(); const mid = /^m\d/.test(p.mgrade || ''); const w = $('mtmplWrap'); if (w) w.hidden = !mid || !!perOf(p); { const sec = /^m[456]$/.test(p.mgrade || ''); const tb = $('mtmpl'); if (tb) { tb.querySelectorAll('button').forEach((b) => { b.hidden = b.dataset.x ? !b.dataset.x.split(',').includes(p.mgrade) : sec; }); if (!tb.querySelector('button.on:not([hidden])')) { const f = tb.querySelector('button:not([hidden])'); tb.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === f)); } } }
  const mh = $('mathHint'); if (!mh || !(mid || (perOf(p) && !isPrimP(p)))) return; if (!mh.dataset.orig) mh.dataset.orig = mh.innerHTML;
  const t = MT_HINT[mtOf(p)] || mh.dataset.orig.split('<div')[0]; if (mh.firstChild.nodeValue !== t) mh.firstChild.nodeValue = t;
}
const MSEC_META = {
  mcq: ['اختيار من متعدد', 'السؤال الأول', 'fa-list-check'],
  tf: ['صح وخطأ', 'السؤال الثاني', 'fa-check-double'],
  essay: ['الأسئلة المقالية', 'السؤال الثالث', 'fa-pen-to-square'],
  mt: ['التوصيل', 'اختر من العمود (أ) ما يناسبه من العمود (ب)', 'fa-right-left'],
  review: ['مراجعة الإجابات', 'حلّ كل فقرة مرة ثانية والتحقق منها', 'fa-magnifying-glass'],
};

// ----- الإعداد -----
function subjUI() {
  const sj = prefs().subject; const m = sj === 'math'; const a = sj === 'ar'; const sc = sj === 'sc'; const rtl = m || a || sc;
  try { fixTerm(); } catch (e) {}
  $('gradeF').hidden = rtl; $('mgradeF').hidden = !m; $('agradeF').hidden = !a; $('sgradeF').hidden = !sc;
  $('unitsWrap').hidden = rtl; $('mchsWrap').hidden = !(m || sc); $('scWrap').hidden = !sc;
  if (sc) { const pg = scPrimG($('sgrade').value); const tb = $('stmpl'); tb.querySelector('[data-v=prim]').hidden = !pg; tb.querySelector('[data-v=auto]').hidden = pg; tb.querySelector('[data-v=ac]').hidden = pg; tb.querySelector('[data-v=guide]').hidden = pg; szUI(tb); const sx = /^[bcxe]\d/.test($('sgrade').value) && [...tb.querySelectorAll('[data-x]')].some((b) => b.dataset.x.split(' ').includes($('sgrade').value)); tb.querySelectorAll('[data-x]').forEach((b) => { b.hidden = !(sx && b.dataset.x.split(' ').includes($('sgrade').value)); }); if (sx) ['auto', 'ac', 'guide'].forEach((v) => { tb.querySelector('[data-v=' + v + ']').hidden = true; }); let want = pg ? 'prim' : (tb.querySelector('.on:not([hidden])') || {}).dataset?.v || (sx ? 'xb1' : 'auto'); if (sx && !tb.querySelector('[data-v=' + want + ']:not([hidden])')) want = tb.querySelector('[data-x]:not([hidden])').dataset.v; tb.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.v === want)); $('stfBox').hidden = want !== 'guide'; renderChapters(); }
  $('tmplWrap').hidden = rtl; $('gcountBox').hidden = rtl || prefs().tmpl !== 'auto'; $('cmodeBox').hidden = rtl;
  $('mathHint').hidden = !m; $('arWrap').hidden = !a; $('alsWrap').hidden = !a; if (a) renderArLessons();
  if (m) renderChapters(); else if (!a && !sc) tmplUI();
  if (a) { const pg = arPrimG($('agrade').value); const mb = $('amodel'); { const x = mb.querySelector('[data-v=X]'); if (x) x.hidden = !arXok(prefs()); } mb.querySelector('[data-v=B]').hidden = pg; mb.querySelector('[data-v=C]').hidden = pg; mb.querySelector('[data-v=T]').hidden = !pg; const tb2 = mb.querySelector('[data-v=T]'); tb2.querySelector('b').textContent = /^p/.test($('agrade').value) ? 'النموذج الثاني' : 'النموذج الثاني — ثلاثة أسئلة'; tb2.querySelector('small').textContent = { p1: 'سؤالان (٢٠ + ٢٠): حروف وصور ومقاطع، ثم الضمائر وأسماء الإشارة والنسخ والإملاء', p2: 'سؤالان (٢٠ + ٢٠): النص والاستخراج والمقاطع، ثم الخط والأساليب والتصنيف والترتيب والإملاء', p3: 'خمسة أسئلة: الفهم ١١ · التراكيب ١٢ · التعبير الكتابي ٥ · الإملاء ٧ · الخط ٥' }[$('agrade').value] || 'فهم المقروء والأسلوب · الظاهرة الإملائية والصنف · الوظيفة النحوية والرسم الكتابي (كنماذج الرابع–السادس)'; const kg = arKG($('agrade').value); mb.querySelectorAll('button').forEach((x) => { const isK = /^K/.test(x.dataset.v); if (kg) x.hidden = !isK || (x.dataset.g ? x.dataset.g !== $('agrade').value : $('agrade').value !== 'k1'); else if (isK) x.hidden = true; }); const on = mb.querySelector('.on'); if (!on || on.hidden) mb.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.v === (kg ? ($('agrade').value === 'k2' ? 'K4' : 'K1') : 'A'))); }
  kfdUI(); arxUI();
  if (a) { const s2 = aspecOf(prefs()); $('arHint').dataset.na = s2 ? '' : '1'; if (!s2) toast('لا يتوفر جدول مواصفات لهذا الصف والفصل بعد'); }
  document.querySelectorAll('#directorate,#school,#teacher,#time').forEach((x) => { x.dir = 'auto'; x.classList.toggle('en', !rtl); });
  $('directorate').placeholder = rtl ? 'مكة / Makkah' : 'Makkah / مكة';
  { const c = dirCity($('directorate').value); if (c && document.activeElement !== $('directorate')) $('directorate').value = dirPhrase(c, rtl ? sj : 'en'); dirUI(); }
  if ($('subjSel')) $('subjSel').value = sj;
  { const t = $('time'); if (rtl && /^1\.5 hours$/i.test(t.value.trim())) t.value = a || sc ? 'ساعتان' : 'ساعتان ونصف'; else if (!rtl && /^ساعتان/.test(t.value.trim())) t.value = '1.5 hours'; }
  $('school').placeholder = rtl ? 'مدرسة …' : (C[$('grade').value] && C[$('grade').value].primary ? '... Primary School' : '... Intermediate School');
  $('teacher').placeholder = rtl ? 'اسم المعلم' : "Teacher's name";
}
// ----- دروس لغتي: مهارات الأول–الثالث المتوسط (حسب المكوّن) ونصوص الكتاب للابتدائي -----
function renderArLessons() {
  const box = $('alBox'); if (!box) return; const p = prefs(); const key = aspecKey(p); const raw = aspecRaw(p);
  const spec = AR_SPECS[key]; const book = AR_BOOK[raw]; const sk = lsSkip(arLsKey()); const units = AR_UNITS[raw];
  const chip = (g, i, n, pre) => `<button type="button" class="lsx${(sk[g] || []).includes(i) ? '' : ' on'}" data-g="${g}" data-li="${i}">${pre && !n.replace(/\s/g, '').startsWith(pre.replace(/\s/g, '').slice(0, 5)) ? `<small>${esc(pre)}</small> ` : ''}<bdi>${esc(n)}</bdi></button>`;
  const comps = spec ? Object.keys(spec.comps).filter((c) => spec.comps[c].lessons.length > 1 && c !== 'hand') : [];
  if (spec && spec.comps.hand && spec.comps.hand.lessons.length > 1) comps.push('hand');
  let html = '';
  if (units && (spec || book)) {
    const used = {}; const usedB = new Set();
    units.forEach((u, ui) => {
      let ch = ''; (u.book || []).forEach((i) => { if (book && book[i]) { usedB.add(i); ch += chip('book', i, book[i].n, 'نص'); } });
      for (const c of Object.keys(u.les || {})) (u.les[c] || []).forEach((i) => { const L = spec && spec.comps[c] && spec.comps[c].lessons[i]; if (L) { (used[c] = used[c] || new Set()).add(i); ch += chip(c, i, L.n, arKG(raw) ? '' : AR_COMP[c]); } });
      if (ch) html += `<div class="alu"><div class="aluh"><b>${esc(u.t)}</b><button type="button" class="alub" data-u="${ui}">تحديد الوحدة / إلغاؤها</button></div><div class="lsp" data-u="${ui}">${ch}</div></div>`;
    });
    let gen = '';
    comps.forEach((c) => spec.comps[c].lessons.forEach((L, i) => { if (!(used[c] && used[c].has(i))) gen += chip(c, i, L.n, AR_COMP[c]); }));
    if (book) book.forEach((L, i) => { if (!usedB.has(i)) gen += chip('book', i, L.n, 'نص'); });
    if (gen) html += `<div class="alu"><div class="aluh"><b>دروس عامة (غير مرتبطة بوحدة)</b></div><div class="lsp">${gen}</div></div>`;
  } else {
    const groups = []; comps.filter((c) => c !== 'hand').forEach((c) => groups.push([c, AR_COMP[c], spec.comps[c].lessons.map((L) => L.n)]));
    if (book) groups.push(['book', 'نصوص الكتاب', book.map((L) => L.n)]);
    html = groups.map(([g, t, names]) => `<div class="algt">${esc(t)}</div><div class="lsp" data-g="${g}">${names.map((n, i) => chip(g, i, n)).join('')}</div>`).join('');
  }
  $('alsWrap').hidden = !html; box.innerHTML = html;
  arLsCount();
}
function arLsCount() { const all = document.querySelectorAll('#alBox .lsx'); const on = document.querySelectorAll('#alBox .lsx.on'); const c = $('alCount'); if (c) c.textContent = all.length ? `(${ARD(on.length)} من ${ARD(all.length)})` : ''; const a = $('alAll'); if (a) a.textContent = on.length === all.length ? 'إلغاء الكل' : 'تحديد الكل'; }
function arLsSaveAll() { const gs = new Set([...document.querySelectorAll('#alBox .lsx')].map((x) => x.dataset.g)); gs.forEach((g) => lsSave(g, [...document.querySelectorAll(`#alBox .lsx[data-g="${g}"]:not(.on)`)].map((x) => +x.dataset.li), arLsKey())); arLsCount(); savePrefs(); }
// الكفايات: يجوز إلغاء وحدة كاملة (الاختبار الفتري) فيُشترط درس واحد في المقرر كله؛ ولغتي: درس في كل مجموعة
const arLsLeft = (x) => document.querySelectorAll('#alBox .lsx.on' + (arKG($('agrade').value) ? '' : `[data-g="${x.dataset.g}"]`)).length;
function arLsInit() {
  $('alBox').addEventListener('click', (e) => {
    const ub = e.target.closest('.alub');
    if (ub) {
      const items = [...ub.closest('.alu').querySelectorAll('.lsx')]; const allOn = items.every((x) => x.classList.contains('on'));
      items.forEach((x) => { if (!allOn) x.classList.add('on'); else if (arLsLeft(x) > 1) x.classList.remove('on'); });
      if (arKG($('agrade').value) && !document.querySelector('#alBox .alu .lsx.on')) toast('اترك درساً واحداً على الأقل.');
      arLsSaveAll(); return;
    }
    const b = e.target.closest('.lsx'); if (!b) return;
    if (b.classList.contains('on') && arLsLeft(b) <= 1) { toast(arKG($('agrade').value) ? 'اترك درساً واحداً على الأقل.' : 'اترك درساً واحداً على الأقل في كل مجموعة.'); return; }
    b.classList.toggle('on'); arLsSaveAll();
  });
  $('alAll').onclick = () => { const all = [...document.querySelectorAll('#alBox .lsx')]; const allOn = all.every((x) => x.classList.contains('on')); const seen = new Set(); all.forEach((x) => { const g = arKG($('agrade').value) ? 'k' : x.dataset.g; const first = !seen.has(g); seen.add(g); x.classList.toggle('on', allOn ? first : true); }); arLsSaveAll(); };
  for (const id of ['agrade', 'term']) $(id)?.addEventListener('change', () => setTimeout(() => { if (prefs().subject === 'ar') renderArLessons(); }, 0));
}
function renderChapters() {
  const p = prefs(); const s = p.subject === 'sc' ? scSpecOf(p) : mspecOf(p); const box = $('mchs');
  const mh = $('mathHint'); if (!mh.dataset.orig) mh.dataset.orig = mh.innerHTML;
  if (isPrimP(p)) { mh.firstChild.nodeValue = perOf(p) ? 'الاختبار الفتري للصفوف الأولية (٢٠ درجة): ٨ اختيار (ضع دائرة حول الإجابة) · ٢ صح وخطأ · أكمل · جمع وطرح رأسي تحسبهما الأداة · مسألة لفظية. المجموع ٢٠،' : 'قالب الصفوف الأولية: السؤال الأول ١٥ اختيار (ضع دائرة حول الإجابة) · الثاني ٣ صح وخطأ · الثالث أكمل · الرابع والخامس جمع وطرح رأسي تحسبهما الأداة · السادس مسألة لفظية. المجموع ٤٠، والتوزيع وفق جدول المواصفات.'; }
  else if (mh.dataset.orig && mh.firstChild.nodeValue !== mh.dataset.orig.split('<div')[0]) mh.firstChild.nodeValue = mh.dataset.orig.split('<div')[0];
  mtHint();
  if (!s) { box.innerHTML = '<div class="muted">لا يتوفر جدول مواصفات لهذا الصف والفصل بعد.</div>'; $('mCount').textContent = ''; return; }
  LSK_KEY = `${s.grade}|${p.term}${p.subject === 'sc' && scNonSci(p) ? '|' + p.sgrade : ''}`; const sk = lsSkip();
  box.innerHTML = s.chapters.map((c, i) => `${c.sec && (!i || s.chapters[i - 1].sec !== c.sec) ? `<div class="msec"><b>${esc(c.sec)}</b><button type="button" class="msec-b" data-sec="${esc(c.sec)}"></button></div>` : ''}<label title="${esc(c.title)}"><input type="checkbox" checked value="${c.n}"><span class="un">${scNonSci(p) && p.subject === 'sc' ? 'الوحدة' : 'الفصل'} ${ARD(c.un || c.n)}</span><bdi>${esc(c.title)}</bdi><small class="muted">${c.sec ? (c.lessons.length === 1 ? 'درس واحد' : c.lessons.length === 2 ? 'درسان' : ARD(c.lessons.length) + ' دروس') : `${ARD(c.periods)} حصة · ${ARD(c.lessons.length)} دروس`}</small><button type="button" class="lsb-t" data-ch="${c.n}">الدروس <span class="lsn"></span> ▾</button></label><div class="lsp" data-ch="${c.n}" hidden><button type="button" class="lsx all" data-ch="${c.n}">كل الدروس</button>${c.lessons.map((L, li) => `<button type="button" class="lsx${(sk[c.n] || []).includes(li) ? '' : ' on'}" data-ch="${c.n}" data-li="${li}"><bdi>${esc(L.name)}</bdi></button>`).join('')}</div>`).join('');
  lsCount();
  perApply('mchs', s.chapters.map((c) => c.periods));
  if (perOf(prefs())) s.chapters.forEach((c, i) => { const x = document.querySelectorAll('#mchs input'); if (c.opt && x.length === s.chapters.length) x[i].checked = false; }); // قسم إثرائي: يختاره المعلم إن أراد
  // الفترة الثانية في نماذج المعلمين: الثاني المتوسط (التناسب والتشابه + النسبة المئوية)، الثالث المتوسط (الدوال الخطية + المتباينات) — الفصل الأول
  { const per = perOf(p); const fix = { 'm2-1': [3, 4], 'm3-1': [3, 4] }[mspecKey(p)];
    if (per && fix && p.subject === 'math') document.querySelectorAll('#mchs input').forEach((x) => { const on = fix.includes(+x.value); x.checked = per === '2' ? on : !on && +x.value <= 2; }); }
  if (perOf(p)) s.chapters.forEach((c, i) => { const x = document.querySelectorAll('#mchs input'); if (c.pr && x.length === s.chapters.length) x[i].checked = c.pr === +perOf(p); }); // الدراسات الإسلامية: نصف كل قسم لكل فترة
  mchsUI();
}
// الدراسات الإسلامية: خانات قسم واحد، وزر يختارها أو يلغيها كلها
const secInputs = (sec) => { const s = scSpecOf(prefs()); const ns = ((s && s.chapters) || []).filter((c) => c.sec === sec).map((c) => c.n); return [...document.querySelectorAll('#mchs input')].filter((x) => ns.includes(+x.value)); };
function mchsUI() {
  document.querySelectorAll('#mchs .msec-b').forEach((b) => { b.textContent = secInputs(b.dataset.sec).some((x) => x.checked) ? 'إلغاء القسم' : 'اختيار القسم'; });
  const all = [...document.querySelectorAll('#mchs input')]; const on = all.filter((x) => x.checked).length;
  $('mCount').textContent = all.length ? `(${ARD(on)} من ${ARD(all.length)})` : '';
  $('mAll').textContent = on === all.length ? 'إلغاء الكل' : 'تحديد الكل';
}
// ----- اختيار دروس محددة داخل الفصل: الدرس غير المختار يُفرَّغ من الأهداف فلا تُسحب منه أسئلة (ترقيم الدروس يبقى كما هو) -----
let LSK_KEY = '';
const lsSkip = (key) => ((lsGet('enjaz_lsk') || {})[key || LSK_KEY]) || {};
function lsSave(ch, list, key) { key = key || LSK_KEY; const all = lsGet('enjaz_lsk') || {}; const cur = all[key] || {}; if (list.length) cur[ch] = list; else delete cur[ch]; all[key] = cur; lsSet('enjaz_lsk', all); }
const arLsKey = () => `ar|${$('agrade') ? $('agrade').value : ''}-${$('term') ? $('term').value : ''}`;
function arSkipNow() { try { return lsSkip(arLsKey()); } catch { return {}; } }
function lsCount() {
  document.querySelectorAll('#mchs .lsp').forEach((pn) => { const all = pn.querySelectorAll('.lsx[data-li]'); const on = pn.querySelectorAll('.lsx.on[data-li]'); const t = document.querySelector(`#mchs .lsb-t[data-ch="${pn.dataset.ch}"] .lsn`); if (t) t.textContent = on.length === all.length ? '(الكل)' : `(${ARD(on.length)} من ${ARD(all.length)})`; });
}
function selectedChapters() {
  const s = prefs().subject === 'sc' ? scSpecOf(prefs()) : mspecOf(prefs()); if (!s) return [];
  const ids = [...document.querySelectorAll('#mchs input:checked')].map((i) => +i.value); const sk = lsSkip();
  return s.chapters.filter((c) => ids.includes(c.n)).map((c) => { const off = sk[c.n] || []; if (!off.length) return c; if (off.length >= c.lessons.length) return null; return { ...c, lessons: c.lessons.map((L, li) => (off.includes(li) ? { ...L, k: [], a: [], r: [] } : L)) }; }).filter(Boolean);
}

// ----- المخطط: توزيع الدرجات على الفصول والمستويات ثم على الدروس والأهداف -----
function mathCells(chs, total = 40, unit = 1) { // unit = ٠٫٥ يسمح بخلايا بنصف درجة (جداول المواصفات الثانوية)
  total = total / unit;
  // أوزان رسمية (جداول مواصفات العلوم ١٤٤٨هـ): c.off = درجات [معرفة، تطبيق، استدلال] لكل فصل من ٤٠؛ وإلا فبنسبة الحصص والأهداف
  const wt = (c) => (c.off ? c.off[0] + c.off[1] + c.off[2] : c.periods); const cn = (c) => c.off || c.cnt;
  const per = chs.reduce((a, c) => a + wt(c), 0) || 1; const cells = [];
  // أكبر باقٍ على مرحلتين: درجات كل فصل أولاً (المجموع ٤٠)، ثم مستوياته داخله (المجموع درجة الفصل)
  const lr = (arr, tot) => { arr.forEach((x) => { x.v = Math.floor(x.q + 1e-9); }); const rest = tot - arr.reduce((a, x) => a + x.v, 0); [...arr].sort((a, b) => b.q - b.v - (a.q - a.v)).slice(0, Math.max(0, rest)).forEach((x) => { x.v++; }); };
  const chT = chs.map((c) => ({ q: (total * wt(c)) / per })); lr(chT, total);
  chs.forEach((c, ci) => {
    const cc = cn(c); const s = cc[0] + cc[1] + cc[2] || 1;
    const row = MLV.map((lv, j) => ({ ci, lv, req: (chT[ci].q * cc[j]) / s, q: (chT[ci].v * cc[j]) / s }));
    lr(row, chT[ci].v); cells.push(...row);
  });
  if (unit !== 1) cells.forEach((x) => { x.v *= unit; x.req *= unit; });
  cells.forEach((x) => { x.act = x.v; });
  return cells;
}
function mathBlueprint(chs, p) {
  if (isPrimP(p)) return mathBlueprintP(chs, p);
  const cu = cuOf(p); const cells = cu ? cuCells(chs, cu) : mathCells(chs, perTot(p)); let cfg = MT_CFG[mtOf(p)]; const custom = isMcnt(p); const W = custom ? mcWof(p) : { mc: 1, tf: 1 }; if (custom) cfg = { ...cfg, tf: Math.round(+p.mtf * W.tf), ess: (MC_ES[mtOf(p)] || {})[+p.mess] || cfg.ess };
  // الأسئلة المقالية (الأساسي ١٠ درجات: ٣ + ٣ + ٢ + ٢ · التصحيح الآلي: مسألة بدرجتين) من خلايا التطبيق ثم الاستدلال، كل فقرة من فصل مختلف ما أمكن
  const ess = []; const usedCh = new Set();
  for (const m0 of [...(cfg.gf || []).map((v) => ({ v, gf: 1 })), ...cfg.ess.map((v) => ({ v }))]) {
    let m = m0.v;
    const okG = (x) => !(cfg.ct && m0.gf) || ctPool(chs[x.ci]).length > 0; const pick = (lvs, uniq) => (cfg.ct && m0.gf ? shuffle : (z) => z)(cells.filter((x) => okG(x) && lvs.includes(x.lv) && x.v >= m && (!uniq || !usedCh.has(x.ci))).sort((a, b) => b.v - a.v))[0];
    let c = pick(['ت'], true) || pick(['س'], true) || pick(['ت', 'س'], false) || pick(MLV, false);
    if (!c) { c = [...cells].sort((a, b) => b.v - a.v)[0]; if (!c || !c.v) break; m = c.v; }
    c.v -= m; usedCh.add(c.ci); ess.push({ ci: c.ci, lv: c.lv, mk: m, gf: m0.gf });
  }
  const toks = []; cells.forEach((x) => { for (let i = 0; i < x.v; i++) toks.push({ ci: x.ci, lv: x.lv }); });
  // صح وخطأ (١٠): المعرفة أولاً موزعة على الفصول، ثم التطبيق
  const tf = [];
  for (const lv of MLV) {
    let added = true;
    while (tf.length < cfg.tf && added) {
      added = false;
      for (let ci = 0; ci < chs.length && tf.length < cfg.tf; ci++) { const t = toks.find((x) => !x.used && x.ci === ci && x.lv === lv); if (t) { t.used = true; tf.push(t); added = true; } }
    }
  }
  // التوصيل (قالب التصحيح الآلي ٢): مفاهيم وتعريفات، موزعة على الفصول
  const mt = [];
  for (const lv of MLV) {
    let added = true;
    while (mt.length < cfg.mt && added) {
      added = false;
      for (let ci = 0; ci < chs.length && mt.length < cfg.mt; ci++) { const t = toks.find((x) => !x.used && x.ci === ci && x.lv === lv); if (t) { t.used = true; mt.push(t); added = true; } }
    }
  }
  let mcq = wfy(toks.filter((t) => !t.used), W.mc);
  if (cu) { const A = cuMath(chs, p, cells); mcq = A.mcq; tf.push(...A.tf); mt.push(...A.mt); ess.push(...A.essay); }
  // الأهداف: لكل فصل ومستوى قائمة بالتناوب على الدروس (شمول الدروس قبل التكرار)
  const queues = {};
  const queue = (ci, lv) => {
    const k = ci + lv; if (queues[k] && queues[k].length) return queues[k];
    const key = { 'م': 'k', 'ت': 'a', 'س': 'r' }[lv]; const ls = chs[ci].lessons.map((l, li) => divSort(shuffle(l[key].map((o) => ({ li, obj: o }))), chs[ci].n));
    const out = []; let more = true; while (more) { more = false; for (const L of shuffle(ls)) { const x = L.shift(); if (x) { out.push(x); more = true; } } }
    queues[k] = out; return out;
  };
  const objFor = (ci, lv) => {
    for (const l2 of [lv, 'ت', 'م', 'س']) { const q = queue(ci, l2); if (q.length) return { ...q.shift(), lv2: l2 }; }
    return { li: 0, obj: chs[ci].title, lv2: lv };
  };
  const mk = (kind) => (t) => {
    const c = chs[t.ci]; const o = objFor(t.ci, t.lv); const L = c.lessons[o.li] || {};
    return { kind, ci: t.ci, ch: c.n, chTitle: c.title, lesson: L.name || '', li: o.li, page: L.p || 0, ref: L.nt || '', lv: t.lv, obj: o.obj, mk: t.mk || 1, ...(t.cu && { cu: 1 }) };
  };
  const byPos = (a, b) => a.ch - b.ch || a.li - b.li;
  const M = mcq.map(mk('mcq')).sort(byPos);
  // الأسئلة البيانية: من فقرات أهدافها تمثيل بياني أو مستوى إحداثي أو ميل أو خط أعداد، موزعة على الفصول
  const S2T = p.term === '2' && /^m[456]$/.test(p.mgrade); if (S2T) M.forEach((z) => { z.nofig = 1; }); // رسوم الفصل الثاني الثانوي تولّدها الأداة وحدها
  const want = S2T ? 0 : p.mgraphs == null ? 3 : +p.mgraphs; const G_RE = /بياني|التمثيل|الأعمدة|القطاعات|الدائرية|بالنقاط|بالخطوط|البيانات|الوسيط|المنوال|المتوسط الحسابي|الإحصاء|تمثيل (العلاقات|المعادلات|الدوال|موقف)|الخط الرأسي|المستوى الإحداثي|النظام الإحداثي|الإحداثي|المقطع|الميل|خط الأعداد|المستقيم/;
  const cand = shuffle(M.filter((it) => G_RE.test(it.obj + ' ' + it.lesson))); const usedC = new Set();
  for (const pass of [0, 1]) for (const it of cand) { if (M.filter((x) => x.graph).length >= want) break; if (it.graph || (pass === 0 && usedC.has(it.ch))) continue; it.graph = true; usedC.add(it.ch); }
  // رسوم تولّدها الأداة للرابع–السادس: كسور مظللة · محيط ومساحة بالأبعاد · زوايا
  if (/^m[123]/.test(p.mgrade)) {
    const nv = perOf(p) || cfg.ct ? 1 : 3; let have = 0; const used = new Set();
    const plan = [['mpyth', /فيثاغورس|المسافة بين نقطتين|الأبعاد في المستوى/], ['marea', /مساحة المثلث|شبة المنحرف|مساحة الدائرة|محيط الدائرة/], ['mapair', /الزوايا المتتامة|العلاقات بين الزوايا|علاقات الزوايا/], ['gtri', /المثلثات$|^المثلثات/], ['msolid', /حجم المنشور|حجم الاسطوانة|حجم الأسطوانة/], ['mstat', /الساق|الصندوق|المدرجات|مقاييس النزعة|مقاييس التشتت/], ['mslope', /الميل|ميل المستقيم|معدل التغير|المعدل الثابت/], ['msys', /نظام من معادلتين خطيتين بيانيًا/], ['mpar', /الدوال التربيعية بيانيًّا|الدوال التربيعية|المعادلات التربيعية بيانيًّا/], ['mpt', /المستوى الاحداثي|الأزواج المرتبة/]];
    for (const [k, re] of shuffle(plan)) { if (have >= nv) break; const c = shuffle(M.filter((x) => !x.graph && !x.vis && !used.has(x.ch) && re.test(x.lesson))); if (!c.length) continue; c[0].vis = k; c[0].grade = p.mgrade; used.add(c[0].ch); have++; }
    // إن لم يكفِ: ما يوافق عنوان الفصل (دون الدرس)
    const CH = { mpyth: /فيثاغورس|الجذرية/, marea: /الأشكال الثنائية|المساحة والحجم/, mapair: /المضلعات|الاستدلال المكاني/, msolid: /الأشكال الثنائية|المساحة والحجم/, mstat: /الإحصاء/, mslope: /الدوال الخطية|العلاقات والدوال/, msys: /أنظمة/, mpar: /الدوال التربيعية/, mpt: /الأعداد الصحيحة/ };
    for (const k of shuffle(Object.keys(CH))) { if (have >= nv) break; if (M.some((x) => x.vis === k)) continue; const c = shuffle(M.filter((x) => !x.graph && !x.vis && !used.has(x.ch) && CH[k].test(x.chTitle))); if (!c.length) continue; c[0].vis = k; c[0].grade = p.mgrade; used.add(c[0].ch); have++; }
  }
  if (p.mgrade === 'm4' && p.term !== '2') { // رسوم الأول الثانوي: مستقيمان متوازيان وقاطع · مخطط فن
    const want4 = perOf(p) ? 1 : 4; let have4 = 0; const usedL = new Set();
    const tr = M.filter((z) => !z.graph && !z.vis && /الزوايا والمستقيمات المتوازية|المستقيمان والقاطع|إثبات توازي/.test(z.lesson)); const vn = M.filter((z) => !z.graph && !z.vis && /المنطق|العبارات الشرطية|التبرير الاستقرائي/.test(z.lesson));
    const jobs = shuffle(['mtrans1', 'mtrans2', 'mtrans3', 'mvenn', 'mtrans2']); const inCh = (re) => { for (const z of shuffle(M.filter((y) => !y.graph && !y.vis))) { const L = chs[z.ci].lessons.map((l, li) => ({ l, li })).filter(({ l }) => re.test(l.name)); if (!L.length) continue; const { l, li } = L[Math.floor(Math.random() * L.length)]; return Object.assign(z, { li, lesson: l.name, page: l.p || 0, ref: l.nt || '', obj: (l.a || [])[0] || (l.k || [])[0] || l.name }); } return null; }; // لا يُوضع رسم المتوازيين أو فن تحت درس آخر
    for (const k of jobs) { if (have4 >= want4) break; const pool = k === 'mvenn' ? vn : tr; const c = shuffle(pool.filter((z) => !z.vis))[0] || inCh(k === 'mvenn' ? /المنطق|العبارات الشرطية|التبرير الاستقرائي/ : /الزوايا والمستقيمات المتوازية|المستقيمان والقاطع|إثبات توازي/); if (!c) continue; c.vis = k; c.grade = p.mgrade; have4++; }
  }
  // رسم احتياطي: يُنقل إلى فقرة من فصل فيه درس الرسم نفسه، ويصير درسها ذلك الدرس (فلا يظهر رسم دالة تحت درس المصفوفات)
  const visBack = (k, re) => {
    const find = (ci) => { const ls = chs[ci].lessons.map((l, li) => ({ l, li })).filter(({ l }) => re.test(l.name)); return ls[Math.floor(Math.random() * ls.length)]; };
    const it = shuffle(M.filter((z) => !z.graph && !z.vis && find(z.ci)))[0]; if (!it) return false; const { l, li } = find(it.ci);
    Object.assign(it, { vis: k, grade: p.mgrade, li, lesson: l.name, page: l.p || 0, ref: l.nt || '', obj: (l.a || [])[0] || (l.k || [])[0] || l.name }); return true;
  };
  if (p.term === '2') s2PlanFigs(M, p, visBack); // رسوم الفصل الثاني الثانوي
  if (p.mgrade === 'm5' && p.term !== '2') { // رسوم الثاني الثانوي: الدوال والمتباينات والبرمجة الخطية
    const want5 = perOf(p) ? 1 : 4; let have5 = 0; const usedK = new Set();
    const plan5 = [['m5lp', /البرمجة الخطية|أنظمة المتباينات/], ['m5ineq', /تمثيل المتباينات|المتباينات الخطية/], ['m5abs', /دوال خاصة/], ['m5func', /العلاقات والدوال|دوال خاصة/], ['m5poly', /دوال كثيرات الحدود|الجذور والأصفار|حل معادلات كثيرات/], ['m5sqrt', /الجذر التربيعي/]];
    for (const [k, re] of shuffle(plan5)) { if (have5 >= want5) break; const c = shuffle(M.filter((z) => !z.graph && !z.vis && !usedK.has(z.ch) && re.test(z.lesson))); if (!c.length) continue; c[0].vis = k; c[0].grade = p.mgrade; usedK.add(c[0].ch); have5++; }
    for (const [k, re] of shuffle(plan5)) { if (have5 >= want5) break; if (M.some((z) => z.vis === k)) continue; if (visBack(k, re)) have5++; }
  }
  if (p.mgrade === 'm6' && p.term !== '2') { // رسوم الثالث الثانوي: الدوال الأسية واللوغاريتمية والتحويلات والقطوع المخروطية
    const want6 = perOf(p) ? 1 : 4; let have6 = 0; const usedK6 = new Set();
    const plan6 = [['m6conic', /القطوع|مخروطي|الزائدة|الناقصة|المكافئة/], ['m6exp', /الأسية|أسية/], ['m6log', /اللوغاريتم/], ['m6trans', /التحويلات|الدوال الرئيسة|الدوال الأم/]];
    for (const [k, re] of shuffle(plan6)) { if (have6 >= want6) break; const c = shuffle(M.filter((z) => !z.graph && !z.vis && !usedK6.has(z.ch) && re.test(z.lesson + ' ' + z.chTitle))); if (!c.length) continue; c[0].vis = k; c[0].grade = p.mgrade; usedK6.add(c[0].ch); have6++; }
    for (const [k, re] of shuffle(plan6)) { if (have6 >= want6) break; if (M.some((z) => z.vis === k)) continue; if (visBack(k, re)) have6++; }
  }
  if (/^g[456]/.test(p.mgrade)) {
    const nv = perOf(p) ? 1 : 3; let have = 0; const used = new Set();
    const plan = [['gfrac', /الكسور|الكسر|الأعشار|الاجزاء|الأجزاء|النسب المئوية|العشرية/], ['gcirc', /محيط الدائرة/], ['gperim', /محيط|المحيط/], ['garea', /مساحة|المساحة/], ['gangle', /الزوايا|زاوية|مفردات هندسية/], ['gtri', /المثلثات|المثلث/]];
    for (const [k, re] of shuffle(plan)) { if (have >= nv) break; const c = shuffle(M.filter((x) => !x.graph && !x.vis && !used.has(x.ch) && !(k === 'gperim' && /الدائرة/.test(x.lesson)) && (re.test(x.lesson) || (k === 'gfrac' && re.test(x.chTitle) && !/(مضاعف|القاسم|خطة|مهارة|التحويل)/.test(x.lesson))))); if (!c.length) continue; c[0].vis = k; c[0].grade = p.mgrade; used.add(c[0].ch); have++; }
  }
  return {
    cells: cells.map((x) => ({ ch: chs[x.ci].n, lv: x.lv, req: x.req, act: x.act })),
    mcq: M, tf: wfy(tf, W.tf).map(mk('tf')).sort(byPos), essay: ess.map((t) => ({ ...mk('essay')(t), gf: !!t.gf, ...(cfg.ct && t.gf ? { ct: 1, ctp: ctPool(chs[t.ci]) } : {}) })).sort(byPos).sort((a, b) => (b.gf ? 1 : 0) - (a.gf ? 1 : 0)), mt: mt.map(mk('match')).sort(byPos), custom: custom || !!cu,
  };
}

// السالب يسار العدد (-٧ لا ٧-): يُغلَّف في كتلة تُكتب من اليسار — للعلوم ولغتي (الرياضيات تفعلها mHTML)
function negFix(root) {
  const re = /(^|[\s(=،{[|×÷+;:<>≤≥])-([٠-٩٫]+(?:\/[٠-٩٫]+)?)/g; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const list = []; let n;
  while ((n = w.nextNode())) { if (!/-[٠-٩]/.test(n.data) || n.parentElement.closest('.ng,svg,style,script')) continue; list.push(n); }
  list.forEach((t) => {
    const txt = t.data; re.lastIndex = 0; let last = 0; let m; const f = document.createDocumentFragment();
    while ((m = re.exec(txt))) { f.append(txt.slice(last, m.index) + m[1]); const sp = document.createElement('span'); sp.className = 'ng'; sp.innerHTML = '<span class="nb"></span><i class="sg">-</i>'; sp.firstChild.textContent = m[2]; f.append(sp); last = re.lastIndex; }
    if (last) { f.append(txt.slice(last)); t.replaceWith(f); }
  });
}
// ----- النصوص الرياضية -----
// تطبيع: أرقام هندية، فاصلة عشرية «٫»، ×، ومسافات
const mMax5 = () => { const e = document.getElementById('mMax5'); return !!(e && e.checked); };
const mNoMul = () => { const e = document.getElementById('mNoMul'); return !!(e && e.checked); };
// المرحلة الثانوية (الأول والثاني والثالث): المتغيرات والدوال بحروف لاتينية (x و y و f(x)) والأرقام غربية داخل المعادلات كما في الكتاب؛ المتوسطة والابتدائية لا تتأثران
const mLat = () => { try { const m = (typeof EXAM !== 'undefined' && EXAM && EXAM.meta) || prefs(); return /^m[456]$/.test(m.mgrade || ''); } catch { return false; } };
const M_LATRE = /<[^>]*>|[٠-٩]|٫|(?<![ء-ي\u064B-\u0652])[سص](?![ء-ي\u064B-\u0652])|(?<![ء-ي])د(?=\(|<sup)|(?<![ء-ي])هـ(?=\()|(?<![ء-ي])[قر](?=\()/g;
const mLatTxt = (t) => String(t).replace(M_LATRE, (m) => (m[0] === '<' ? m : m === '٫' ? '.' : /[٠-٩]/.test(m) ? '٠١٢٣٤٥٦٧٨٩'.indexOf(m) : m === 'س' ? 'x' : m === 'ص' ? 'y' : m === 'د' ? 'f' : m === 'هـ' ? 'h' : m === 'ق' ? 'q' : m === 'ر' ? 'r' : m));
const mSubU = (t) => String(t).replace(/[٠-٩nrk]/g, (d) => '₀₁₂₃₄₅₆₇₈₉ₙᵣₖ'['٠١٢٣٤٥٦٧٨٩nrk'.indexOf(d)]);
function mfix(s) {
  s = String(s ?? '').replace(/((?<![A-Za-zء-ي])[a-df-zA-Zس-ي]|\))\^([٠-٩0-9]+)(?=[a-mo-zA-Zس-ي](?![A-Za-zء-ي]))/g, '$1^{$2}'); // x^٤y^٢: الأس العدد وحده لا الحرف الذي بعده
  s = mfix0(s).replace(/\\frac\{\s*√\{([^{}]*)\}\{([^{}]*)\}\s*\}/g, '√{\\frac{$1}{$2}}'); /* \frac{√{١٦}{٢٥}} */ if (/\^\(/.test(s) && mLat()) s = s.replace(/\^\(([^()]{1,24})\)/g, '^{$1}'); /* ٣^(x+٢): الأس كله مرفوع */ s = s.replace(/(^|[^ء-ي])لو(?=[_₀-₉٠-٩])/g, '$1log').replace(/\b(log|ln)([₀-₉]+)/g, (m, f, d) => f + '_' + d.replace(/[₀-₉]/g, (c) => '٠١٢٣٤٥٦٧٨٩'[c.charCodeAt(0) - 0x2080])).replace(/⁻¹/g, '^-١'); try { if (document.getElementById('mgrade')?.value === 'm4') s = s.replace(/([A-Za-zℓ])\s*(?:\|\||[∥‖])\s*([A-Za-zℓ])/g, '$1 ∥ $2').replace(/\s*[∥‖]\s*/g, ' ∥ ').replace(/\bl(?=\s∥)|(?<=∥\s)l\b/g, 'ℓ'); } catch {} /* الأول الثانوي: رمز التوازي ∥ حصرًا (U+2225) وℓ لا l */ try { if (document.getElementById('mgrade')?.value === 'm6') s = s.replace(/(?<![ء-ي])ظتا(?=\(|\^|[ \u00a0]?[θαβ°]|[ \u00a0]?[٠-٩]+[θαβ])/g, 'cot').replace(/(?<![ء-ي])قتا(?=\(|\^|[ \u00a0]?[θαβ°]|[ \u00a0]?[٠-٩]+[θαβ])/g, 'csc').replace(/(?<![ء-ي])جتا(?=\(|\^|[ \u00a0]?[θαβ°]|[ \u00a0]?[٠-٩]+[θαβ])/g, 'cos').replace(/(?<![ء-ي])ظا(?=\(|\^|[ \u00a0]?[θαβ°]|[ \u00a0]?[٠-٩]+[θαβ])/g, 'tan').replace(/(?<![ء-ي])قا(?=\(|\^|[ \u00a0]?[θαβ°]|[ \u00a0]?[٠-٩]+[θαβ])/g, 'sec').replace(/(?<![ء-ي])جا(?=\(|\^|[ \u00a0]?[θαβ°]|[ \u00a0]?[٠-٩]+[θαβ])/g, 'sin').replace(/(?<![ء-ي])لو(?=_)/g, 'log'); } catch {} /* الثالث الثانوي: رموز لاتينية موحّدة (sin cos tan sec csc cot log ln) بدل خلطها بجا وجتا ولو */ return mNoMul() ? s.replace(/([٠-٩])[ \u00a0]*×[ \u00a0]*(?=(?<![A-Za-zء-ي])[س-يa-zA-Z](?![A-Za-zء-ي]))/g, '$1') : s;
}
// كسر مكتوب بشرطة مائلة: حدّه عدد أو متغير أو قوة (س^٢ و(س − ٣)^٢) أو مجموعة بين قوسين أو π وθ أو دالة مثلثية — فيصير كسراً عمودياً بدل أن يُفصل الأس عن قاعدته
const MS_T = String.raw`(?:[a-zA-Z]\([^()]*\)|√\{?[٠-٩]+\}?|\([^()]*\)(?:\^(?:\{[٠-٩a-zA-Zر-ي]+\}|[٠-٩a-zA-Zر-ي]+))?|(?:sin|cos|tan|sec|csc|cot|ln|log)(?:_\{?[٠-٩a-zA-Z]+\}?)?(?:\^(?:\{[٠-٩]+\}|[٠-٩]+))?[ \u00a0]?(?:[θαβ]|\([^()]*\)|[٠-٩]+(?:٫[٠-٩]+)?°?)?|[٠-٩]+(?:٫[٠-٩]+)?[πθ]?(?:\^(?:\{[٠-٩]+\}|[٠-٩]+))?|[πθ]|[ر-يa-zA-Z](?:\^(?:\{[٠-٩a-zA-Zر-ي]+\}|[٠-٩a-zA-Zر-ي]+))?)`;
const MSLASH_RE = new RegExp(String.raw`(?<![ء-يA-Za-z٠-٩٫\\}{/.^])(${MS_T})\s*/\s*(${MS_T})(?![ء-يA-Za-z٠-٩٫/^(])`, 'g');
const MDIV_RE = new RegExp(String.raw`(?<![ء-يA-Za-z٠-٩٫\\}{/.^])(${MS_T})[ \u00a0]*÷[ \u00a0]*(${MS_T})(?![ء-يA-Za-z٠-٩٫/^(])`, 'g');
function mfix0(s) {
  s = String(s ?? '').replace(/(?<![<-])[-−]>(?=\s*[-−+±∞٠-٩\da-zA-Z])/g, '→').replace(/(lim_?\s*\{?\s*[a-zA-Zθس])(?:\s*\\to(?![a-z])|\s+t?o(?![a-z]))\s*/g, '$1→'); // سهم النهاية \to ضاع أوله في JSON فصار «x o ٣»
  // ‎\f و‎\t داخل JSON رمزا تحكم: «\frac» تصل «rac{» و«\times» تصل «imes» — نعيدهما
  return String(s ?? '').replace(/\\?f?rac\s*\{/g, '\\frac{').replace(/(^|[\s\t])\\?t?imes(?=[\s\d٠-٩(]|$)/g, '$1×').replace(/[۰-۹]/g, (d) => '٠١٢٣٤٥٦٧٨٩'['۰۱۲۳۴۵۶۷۸۹'.indexOf(d)]).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d])
    .replace(/([٠-٩])\.([٠-٩])/g, '$1٫$2').replace(/\*/g, '×').replace(/\\times/g, '×').replace(/\\div/g, '÷').replace(/\\le(q)?/g, '≤').replace(/\\ge(q)?/g, '≥').replace(/\\neq/g, '≠').replace(/[\u0007\\]?(?:a)?pprox(?![A-Za-z])/g, '≈').replace(/\\(?:cdot|bullet)(?![A-Za-z])/g, '·').replace(/\\pm(?![A-Za-z])/g, '±').replace(/\\circ(?![A-Za-z])/g, '°').replace(/\\%/g, '٪').replace(/\\(?:text|mathrm|textbf)\{([^{}]*)\}/g, '$1').replace(/\\(?:left|right)(?![A-Za-z])/g, '').replace(/\\sqrt/g, '√').replace(/\\pi/g, 'π')
    .replace(/\\\(|\\\)|\$/g, '').replace(/[\u200e\u200f\u061c\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ')
    .replace(/(^|\s)(هو|هي|تساوي|يساوي|وهو|وهي)[-−](?=[٠-٩])/g, '$1$2 -')
    .replace(/(^|[\s(=،{[|;:])([٠-٩]+(?:٫[٠-٩]+)?)[-−](?=$|[\s)،}\]|.؟:؛])/g, '$1-$2')
    .replace(/(^|[\s(=<>≤≥،{[|×÷+;:])[−–—‐](?=[٠-٩\\√(]|[س-ي]|[a-zA-Z])/g, '$1-')
    // كسر مكتوب بشرطة مائلة (٧٥/٥ أو س/٨) يصير كسراً عمودياً: البسط فوق والمقام تحت (لا يُعاد ترتيبه في الصفحة العربية)
    // أس كسري x^{١/٢} يبقى أسًّا، ويُصلَح ما كُتب خطأً \frac{x^{١}{٢}}
    .replace(/\\frac\{([^{}^]{1,8})\^\{([^{}]+)\}\{([^{}]+)\}\}/g, '$1^{\\frac{$2}{$3}}').replace(/\^\s*[{(]\s*([-−]?)\s*([٠-٩a-zA-Zء-ي]+)\s*[/÷]\s*([٠-٩a-zA-Zء-ي]+)\s*[})]/g, '^{$1\\frac{$2}{$3}}')
    .replace(/√\(\(([^()]*)\)\s*÷\s*([٠-٩]+)\)/g, '√(\\frac{$1}{$2})').replace(/(?<![ء-يA-Za-z٠-٩\\}{])([٠-٩]*π)\s*÷\s*([٠-٩]+)(?![٠-٩٫])/g, '\\frac{$1}{$2}')
    .replace(/(^|[^A-Za-z٠-٩٫}₀-₉])[_^]?\{?([٠-٩]{1,2}|n)\}?([CP])_?\{?([٠-٩]{1,2}|[rk])\}?(?![٠-٩A-Za-z(])/g, (m, a, n, c, r) => a + mSubU(n) + c + mSubU(r)).replace(/±\s+(?=[٠-٩\\√])/g, '±').replace(/(?<![A-Za-z])([xy])([١٢])(?![٠-٩٫^])/g, '$1_{$2}') // ₈C₃ · ±
    .replace(/\(\s*(?!m\s*\/\s*s)([a-z])\s*\/\s*([a-z])\s*\)/g, '(\\frac{$1}{$2})').replace(/√([٠-٩]+)(?=i(?![a-zA-Z]))/g, '√($1)').replace(/(^|[=+−×(:،]|[ء-ي])(\s*)<\s*([-−]?[٠-٩a-z√(][^<>=≤≥ء-ي]{0,24}(?:[،,][^<>=≤≥ء-ي،,]{1,24}){1,2})>(?!\s*[٠-٩a-zA-Z])/g, '$1$2⟨$3⟩') // i خارج الجذر · المتجه <٣ ، ٤> يكتب ⟨٣ ، ٤⟩
    .replace(MSLASH_RE, (m0, a, b) => (/[٠-٩πθ()√]|sin|cos|tan|sec|csc|cot|log|ln/.test(a + b) ? `\\frac{${a.replace(/^\((.*)\)$/, '$1')}}{${b.replace(/^\((.*)\)$/, '$1')}}` : m0)).trim();
}
// إلى HTML: الكسر \frac{a}{b} عمودي، الأس ^، والسالب يُكتب يسار العدد كما في الكتاب، والطرح «−»
// المعادلات والعمليات (٥٦ ÷ ٤ = ١٤ ، ص = ٢س + ٤) تُكتب من اليسار إلى اليمين كما في الكتاب، فلا تنقلب في الصفحة العربية
const FR_P = String.raw`(?:<span class="rt">.*?<i class="rk">√</i></span>|<em class="pw">.*?</sup></em>|<sup>.*?</sup>|<sub[^>]*>.*?</sub>|<(?:i|b|bdi)[^>]*>|</(?:i|b|bdi)>|[^<])*?`;
const MQ_T = String.raw`(?:<span class="mixn">.*?</span></span></span>|<em class="pw">.*?</sup></em>|<span class="fr"><span>${FR_P}</span><span>${FR_P}</span></span>|<span class="ng">.*?<i class="sg">-</i></span>|<span class="rt">.*?<i class="rk">√</i></span>|<sup>(?:[^<]|<bdi[^>]*>[^<]*</bdi>)*</sup>|(?:sin|cos|tan|sec|csc|cot|ln|log)(?:<sub[^>]*>[^<]*</sub>)?|[θπαβφΔ°∞]|[²³¹⁰⁴-⁹₀-₉]|[٠-٩]+(?:٫[٠-٩]+)?|(?<![A-Za-zء-ي])[ر-يa-zA-Z](?![A-Za-zء-ي])|[=≤≥≠≈÷×+±−\-٪%()|:,\[\]∘⌊⌋⌈⌉]|&lt;|&gt;)`;
const MQ_RE = new RegExp(`${MQ_T}(?:[ \u00a0]*${MQ_T})*`, 'g');
function mWrapLTR(h) {
  // الأقواس غير المتوازنة على طرفي المعادلة (مثل «٣٨ = ٤٩ − ١١ (السباحة فقط)») تبقى خارج الفقاعة اليسارية حتى لا ينفصل القوس عن قرينه
  const bal = (x) => { let d = 0; for (const c of x.replace(/<[^>]*>/g, '')) { if (c === '(') d++; else if (c === ')') d--; } return d; };
  return h.replace(MQ_RE, (m0, off, all) => {
    let m = m0; let sn = ''; { const k = m.match(/^[ \u00a0]*[٠-٩]+[ \u00a0]*:[ \u00a0]*/); if (k && k[0].length < m.length && /خطوة[ \u00a0]*$/.test(all.slice(Math.max(0, off - 12), off))) { sn = k[0]; m = m.slice(sn.length); } } // «الخطوة ١: المعادلة»: رقم الخطوة يبقى خارج كتلة المعادلة
    if (!(/[=≤≥≠≈÷×+±]|&lt;|&gt;|class="fr"|class="rt"|sin|cos|tan|sec|csc|cot|log|ln|[θπ]/.test(m) && m.length > 2)) return m0;
    let t = m; let pre = ''; let post = ''; if (mLat()) { const w = t.match(/^[ \u00a0]*و[ \u00a0]*(?=\S)/); if (w) { pre = w[0]; t = t.slice(pre.length); } const w2 = t.match(/[ \u00a0]+و[ \u00a0]*$/); if (w2) { post = w2[0]; t = t.slice(0, -w2[0].length); } } // واو العطف ليست من المعادلة، قبلها ولا بعدها («AM = ٢x + ٦ و MB = …»)
    for (let g = 0; g < 4 && bal(t) < 0 && /^[ \u00a0]*\)/.test(t); g++) { const k = t.match(/^[ \u00a0]*\)/)[0]; pre += k; t = t.slice(k.length); }
    for (let g = 0; g < 4 && bal(t) > 0 && /\([ \u00a0]*$/.test(t); g++) { const k = t.match(/\([ \u00a0]*$/)[0]; post = k + post; t = t.slice(0, -k.length); }
    for (let g = 0; g < 4 && bal(t) < 0 && /\)[ \u00a0]*$/.test(t); g++) { const k = t.match(/\)[ \u00a0]*$/)[0]; post = k + post; t = t.slice(0, -k.length); }
    for (let g = 0; g < 4 && bal(t) > 0 && /^[ \u00a0]*\(/.test(t); g++) { const k = t.match(/^[ \u00a0]*\(/)[0]; pre += k; t = t.slice(k.length); }
    { const ld = t.match(/^[ \u00a0]*[:؛،,.؟]+[ \u00a0]*/); if (ld) { pre += ld[0]; t = t.slice(ld[0].length); } const tl = t.match(/[ \u00a0]*[:؛،,.؟]+[ \u00a0]*$/); if (tl && !/\.$/.test(tl[0].trim()) ) { post = tl[0] + post; t = t.slice(0, -tl[0].length); } } // علامات الترقيم على طرفي المعادلة تبقى خارج الفقاعة (الشرطتان بعد «الباقي» لا تنتقل إلى يسارها)
    const js = mLat() ? t.split(/([ \u00a0]+(?:و|أو)[ \u00a0]+)(?![^<]*>)/) : [t]; // في اللاتيني: «معادلة و معادلة» كتلتان، وإلا قفز أول عدد بعد الواو إلى المعادلة التي قبله
    if (js.length > 1 && js.every((x, i) => i % 2 || (x.match(/<[a-z]/g) || []).length === (x.match(/<\//g) || []).length)) return sn + pre + js.map((x, i) => (i % 2 || !x ? x : `<span class="mqx mql${x.replace(/<[^>]*>/g, '').length <= 26 ? ' nw' : ''}">${x}</span>`)).join('') + post;
    return sn + pre + (t.length > 2 ? `<span class="mqx${mLat() || /(?:sin|cos|tan|sec|csc|cot|log|ln|θ)/.test(t.replace(/<[^>]*>/g, '')) ? ' mql' + (mLat() && t.replace(/<[^>]*>/g, '').length <= 26 ? ' nw' : '') : ''}">${t}</span>` : t) + post;
  }).replace(/(<span class="mqx mql[^>]*>(?:(?!<\/?span).)*=[ \u00a0]*)<\/span>([ \u00a0]*\.{3,})/g, (m, a, b) => (mLat() ? `${a}${b}</span>` : m)); // «f(x) + 2 = ....»: الفراغ يمين علامة المساواة داخل الكتلة نفسها
}
const MP_I = String.raw`[-−]?(?:[٠-٩]+(?:٫[٠-٩]+)?[πθ]?|[π∞]|[س-يa-zA-Z][₀-₉]*(?![A-Za-zء-ي]))(?:\^\{?[-−]?[٠-٩]+\}?)?|\\frac\{[^{}]*\}\{[^{}]*\}|√\(?[٠-٩]+\)?`;
const MP_RE = new RegExp(String.raw`([(\[⟨])[ \u00a0]*((?:${MP_I})(?:[ \u00a0]*[،,][ \u00a0]*(?:${MP_I}))+)[ \u00a0]*([)\]⟩])`, 'g');
// الزوج المرتب والفترة ((٤ ، -٧) و[٠ ، ٢π)): كتلة واحدة من اليسار إلى اليمين كما في الكتاب فلا ينقلب ترتيب الإحداثيين
// أحرف الكتاب اللاتينية: تركيب الدوال (د ∘ هـ) ← f ∘ h، وأ ب ج ثوابت معادلة (y = أ × ب^x) ← a b c، وذلك في سياق رياضي فقط (بجوار رمز أو قوس أو فاصلة)
function mLatPre(s0) {
  const s = mLatPre0(s0); const fr = (m0, a, b) => `\\frac{${a.replace(/^\((.*)\)$/, '$1')}}{${b.replace(/^\((.*)\)$/, '$1')}}`; // القسمة بسط ومقام لا ÷
  let r = s; for (let k = 0; k < 2; k++) r = r.replace(MDIV_RE, fr);
  if (/sin|cos|tan|θ|جا|جتا/.test(r)) r = r.replace(/(?<![٠-٩٫])٠٫٥(?![٠-٩])/g, '\\frac{١}{٢}').replace(/(?<![٠-٩٫])٠٫٢٥(?![٠-٩])/g, '\\frac{١}{٤}').replace(/(?<![٠-٩٫])٠٫٧٥(?![٠-٩])/g, '\\frac{٣}{٤}');
  return r;
}
// ===== منع الرموز العربية في مسائل الثانوي (الأول والثاني والثالث) =====
// كل رمز عربي مفرد في سياق رياضي (متغير أو اسم دالة أو معامل) يصير لاتينياً: س x ، ص y ، ع z ، ل l ، م m ، ن n ، ك k ، ر r ، ق q ، د f ، هـ h ، أ a ، ب b ، ج c ، نق r
const M_SYM = { 'س': 'x', 'ص': 'y', 'ع': 'z', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ك': 'k', 'ر': 'r', 'ق': 'q', 'د': 'f', 'هـ': 'h', 'أ': 'a', 'ب': 'b', 'ج': 'c', 'نق': 'r' };
function mSecSym(s) {
  s = String(s ?? '').replace(/(?<![ء-ي\u064B-\u065F])ه(?=\s?\()/g, 'هـ'); // ه(س ، ص) دالة الهدف
  // عمليات الدوال وتركيبها: (د ÷ ر)(س) و(د ∘ هـ)(س) ← (f ÷ g)(x): الدالة الأولى f والثانية g أو h
  s = s.replace(/\(\s*(?<![ء-ي])(هـ|[ء-ي]|[a-zA-Z])\s*([÷×+\-−∘◦○])\s*(هـ|[ء-ي]|[a-zA-Z])\s*\)(?=\s*\()/g, (m, a, op, b) => { const L = (x, i) => (x === 'د' ? 'f' : x === 'هـ' ? 'h' : /[a-zA-Z]/.test(x) ? x : i ? 'g' : 'f'); return `(${L(a, 0)} ${/[◦○]/.test(op) ? '∘' : op} ${L(b, 1)})`; });
  // اسم دالة قبل القوس: د(س) f ، هـ(س) h ، ق(س) q ، ر(س) r (إن وُجد q) وإلا g ، ع(س) g
  const hasQ = /(?<![ء-ي])ق(?=\()|\bq\(/.test(s);
  s = s.replace(/(?<![ء-ي\u064B-\u065F])(هـ|[دقرعمنكلأبج])(?=\()/g, (m, c) => (c === 'ر' ? (hasQ ? 'r' : 'g') : c === 'ع' ? 'g' : M_SYM[c]));
  // متغيرات ومعاملات: حرف عربي مفرد بجوار رمز أو عدد أو قوس أو علامة
  return s.replace(/(?<![ء-ي\u064B-\u065F])(نق|هـ|[سصعلمنكرقدأبج])ـ?(?![ء-ي\u064B-\u065F])/g, (m, c, off, str) => {
    const e = off + m.length; const pv = str.slice(0, off).replace(/\s+$/, '').slice(-1); const nx = str.slice(e).replace(/^\s+/, '')[0] || '';
    const adj = off > 0 && /[٠-٩]/.test(str[off - 1]); const alone = /^\s*(?:(?:نق|هـ|[سصعلمنكرقدأبج])ـ?)+\s*$/.test(str); const aft = /(?:^|\s)(?:عند|حيث|بدلالة)\s*$/.test(str.slice(0, off)) && !/[ء-ي]/.test(str[e] || '');
    if (/^[لبك]$/.test(c) && m.endsWith('ـ')) return m; // «لـ −٨»: حرف جر لا رمز
    if (c === 'هـ' && /[٠-٩]{4}\s*$/.test(str.slice(0, off))) return m; // «١٤٤٠هـ»: سنة هجرية لا رمز
    if (c === 'م' && /[٠-٩]/.test(pv)) return m; // «٥ م»: وحدة المتر لا رمزاً
    return alone || aft || adj || /[([{،,^×·*+−\-=\/<>≠≤≥∘÷]/.test(pv) || /[)\]}،,^×·*+−\-=\/<>≠≤≥²÷(]/.test(nx) ? M_SYM[c] : m;
  });
}
const mSubDigits = (t) => String(t).replace(/(<[^>]*>)|(?<![A-Za-z])([A-Za-z])([0-9])(?![0-9A-Za-z])/g, (m, tag, l, d) => tag || `${l}<sub class="sb">${d}</sub>`); // x1 ← x₁ (الرقم أسفل الرمز لا بجانبه)
function mLatPre0(s) {
  s = mSecSym(s);
  s = s.replace(/(?<![ء-ي])د(?=[(^])/g, 'f').replace(/(?<![ء-ي])هـ(?=[(^])/g, 'h'); // د(س) ← f(س) قبل تحويل القسمة إلى كسر: f(x) ÷ h(x)
  // عمليات الدوال: (د ÷ هـ)(س) و(د + هـ)(س) و(د × هـ)(س) و(د − هـ)(س) ← (f ÷ h)(x) بحروف لاتينية كلها
  s = s.replace(/\(\s*(?<![ء-ي])(د|هـ|[fgh])\s*([÷×+\-−])\s*(د|هـ|[fgh])\s*\)(?=\s*\()/g, (m, a, op, b) => { const L = (x) => (x === 'د' ? 'f' : x === 'هـ' ? 'h' : x); return `(${L(a)} ${op} ${L(b)})`; });
  return s.replace(/(?<![ء-ي])د(?=\s*[∘◦○°]\s*(?:هـ|[fgh]))/g, 'f').replace(/([fgh])\s*[◦○°]\s*(?=[fgh]|هـ)/g, '$1 ∘ ').replace(/(∘\s*)هـ/g, '$1h')
    .replace(/(?<![ء-ي\u064B-\u065F])((?:[أبجنك]|هـ)ـ?(?:(?:[أبجنك]|هـ)ـ?)*)(?![ء-ي\u064B-\u065F])/g, (m, c, off, str) => { if (/^هـ/.test(m) && /[٠-٩]{4}\s*$/.test(str.slice(0, off))) return m; const e = off + m.length; const pv = str.slice(0, off).replace(/\s+$/, '').slice(-1); const nx = str.slice(e).replace(/^\s+/, '')[0] || ''; const adj = off > 0 && /[٠-٩]/.test(str[off - 1]); const alone = /^\s*(?:(?:[أبجنك]|هـ)ـ?)+\s*$/.test(str); const aft = /(?:^|\s)(?:عند|حيث)\s*$/.test(str.slice(0, off)) && !/[ء-ي]/.test(str[e] || ''); return alone || aft || adj || /[([{،,^×·*+−\-=\/<>≠≤≥∘]/.test(pv) || /[)\]}،,^×·*+−\-=\/<>≠≤≥²]/.test(nx) ? c.replace(/(هـ|[أبجنك])ـ?/g, (x, l) => ({ 'أ': 'a', 'ب': 'b', 'ج': 'c', 'ن': 'n', 'ك': 'k', 'هـ': 'h' })[l]) : m; });
}
// كل مقطع رياضي لاتيني (f(x) = 3x + 2، (1, 2)، lim…، −7/25) يُعزل في كتلة LTR واحدة داخل السطر العربي: لا تنقلب أقواسه ولا إشاراته ولا ترتيب أجزائه
function mLatWrap(h) {
  const TAG = /<(\/?)([a-zA-Z0-9]+)[^>]*?(\/?)>/y; const VOID = /^(br|img|hr|wbr|input)$/i; const U = []; let i = 0; const n = h.length;
  while (i < n) {
    const c = h[i];
    if (c === '<') {
      TAG.lastIndex = i; const m = TAG.exec(h);
      if (!m) { U.push({ k: 'o', s: c }); i++; continue; }
      if (m[1] || VOID.test(m[2]) || m[3]) { U.push({ k: m[1] ? 'o' : VOID.test(m[2]) ? 'o' : 'e', s: m[0], ar: false }); i = TAG.lastIndex; continue; }
      let d = 1; let j = TAG.lastIndex; const re = /<(\/?)([a-zA-Z0-9]+)[^>]*?(\/?)>/g; re.lastIndex = j; let mm;
      while (d > 0 && (mm = re.exec(h))) { if (mm[1]) d--; else if (!VOID.test(mm[2]) && !mm[3]) d++; j = re.lastIndex; }
      if (d > 0) { U.push({ k: 'o', s: h.slice(i) }); i = n; break; }
      const el = h.slice(i, j); U.push({ k: /[ء-ي]/.test(el.replace(/<[^>]*>/g, '')) ? 'o' : 'e', s: el }); i = j; continue;
    }
    if (c === '&') { const e = /^&(?:lt|gt|amp|quot|#\d+);/.exec(h.slice(i, i + 8)); if (e) { U.push({ k: 'c', s: e[0] }); i += e[0].length; continue; } }
    if (c === '،' && /^،[ \u00a0]*\(\d+\)[ \u00a0]*[ء-ي]/.test(h.slice(i, i + 24))) { U.push({ k: 'o', s: c }); i++; continue; } // ترقيم الخطوات (٢) بداية جملة جديدة لا تتمة للمعادلة
    U.push({ k: /[A-Za-z0-9₀-₉ₙᵣₖα-ωΑ-Ω∞°ℝℤℕℚ∅ℓ△∠¬~∼∫Σ∑′]/.test(c) ? 'm' : /[ \u00a0\u2009=+\-−×÷·.,:;()⟨⟩\[\]{}|≤≥≠±≈→⟹⇒↔∘≅∥⊥∨∧∪∩∈∉⊂⊆⌊⌋⌈⌉^_\/'’%!،…]/.test(c) ? 'c' : 'o', s: c }); i++;
  }
  let out = ''; let a = 0;
  const isCore = (u) => u.k === 'm' || u.k === 'e';
  while (a < U.length) {
    if (U[a].k === 'o') { out += U[a].s; a++; continue; }
    if (/خطوة$/.test(out)) { const k = U.slice(a, a + 8).map((u) => (u.s.length === 1 ? u.s : '#')).join('').match(/^[ \u00a0]*\d{1,2}[ \u00a0]*:[ \u00a0]*/); if (k) { out += k[0]; a += k[0].length; continue; } } // «الخطوة 1:» خارج كتلة المعادلة
    let b = a; while (b < U.length && U[b].k !== 'o') b++;
    let lo = a; let hi = b;
    const sign = (x) => /^[-−+±]$/.test(U[x].s) && x + 1 < hi && isCore(U[x + 1]);
    const trim = () => { while (lo < hi && U[lo].k === 'c' && !/^[(\[{|⌊⌈⟨∫]$/.test(U[lo].s) && !sign(lo)) lo++; while (hi > lo && U[hi - 1].k === 'c' && !/^[)\]}|%'’!⌋⌉⟩]$/.test(U[hi - 1].s)) hi--; };
    trim();
    for (let g = 0; g < 6; g++) { let o = 0; let cl = 0; for (let x = lo; x < hi; x++) { if (U[x].s === '(') o++; else if (U[x].s === ')') cl++; else if (U[x].k === 'e') { const t = U[x].s.replace(/<[^>]*>/g, ''); o += t.split('(').length - 1; cl += t.split(')').length - 1; } } if (cl > o && U[hi - 1].s === ')') hi--; else if (o > cl && U[lo].s === '(') lo++; else break; trim(); }
    const run = U.slice(lo, hi); const mxr = run.some((u) => /class="mx[ "]/.test(u.s)) && run.map((u) => u.s).join('').replace(/<[^>]*>/g, '').length <= 48; const worth = run.some((u) => isCore(u)) && !(run.every((u) => u.k === 'm' && /[0-9]/.test(u.s)) ) && !(run.length === 1 && run[0].k === 'e' && /class="[^"]*\bmql\b/.test(run[0].s));
    out += U.slice(a, lo).map((u) => u.s).join('') + (worth ? `<bdi dir="ltr" class="mql${mxr || run.reduce((a, u) => a + u.s.length, 0) <= 70 || run.map((u) => u.s).join('').replace(/<[^>]*>/g, '').length <= 24 ? ' nw' : ''}">${run.map((u) => (u.s === '،' ? ',' : u.s)).join('')}</bdi>` : run.map((u) => u.s).join('')) + U.slice(hi, b).map((u) => u.s).join('');
    a = b;
  }
  return out;
}
// ----- المصفوفات والمحددات: تُقرأ من كتابة السطر الواحد ([[٢, ٣], [٤, ٥]] أو [٢ ٣; ٤ ٥] أو |٢ ٣; ٤ ٥| أو LaTeX) وتُرسم صفوفًا وأعمدة -----
function mMatRows(rows) { // نصوص الصفوف ← خلايا، أو null إن لم تكن مصفوفة منتظمة
  const R = rows.map((r) => { const t = r.trim(); if (!t) return null; if (/&/.test(t)) return t.split('&').map((c) => c.trim()); if (/[,،]/.test(t)) return t.split(/[,،]/).map((c) => c.trim()); return /(^|\s)[+\-−×÷=·](\s|$)/.test(t) || /\\frac\{[^{}]*\s/.test(t) ? [t] : t.split(/\s+/); });
  if (R.some((r) => !r || r.some((c) => !c || c.length > 40 || /[ء-ي]{2,}|[\[\]|]/.test(c))) || R.some((r) => r.length !== R[0].length) || R.length > 5 || R[0].length > 5) return null;
  return R.length * R[0].length > 1 ? R : null;
}
const MAT_RE = /(?:\\|\u0008)b?egin\s*\{([bpv]?)(?:matrix|array)\}([\s\S]*?)\\end\s*\{[bpv]?(?:matrix|array)\}|(\|?)\s*\[\s*(\[[^\[\]]*\](?:\s*[,،;؛]?\s*\[[^\[\]]*\])*)\s*\]\s*(\|?)|\[([^\[\]|]*[;؛][^\[\]|]*)\]|\|([^|\[\]ء-ي]*[;؛][^|\[\]]*)\|/g;
function mMatSplit(s) { // [نص، {rows, det}، نص، …] أو null إن خلا النص من المصفوفات
  s = String(s ?? ''); if (!/[\[|\u0008]|egin/.test(s)) return null; const out = []; let last = 0; let n = 0; const add = (i, j, rows, det) => { out.push(s.slice(last, i), { rows, det }); last = j; n++; };
  const re = new RegExp(MAT_RE.source + (/مصفوف/.test(s) && !/(فترة|الفترات)/.test(s) ? '|(?<=(?:مصفوفة|هي|هو|[=×+−])\\s*)\\[([^\\[\\]|]*[,،][^\\[\\]|]*)\\]' : ''), 'g'); let m;
  while ((m = re.exec(s))) {
    let rows = null; let det = false; let i = m.index; let j = re.lastIndex;
    if (m[2] != null) { rows = mMatRows(m[2].split(/\\+(?![a-zA-Z])/).filter((x) => x.trim())); det = m[1] === 'v'; }
    else if (m[4] != null) { rows = mMatRows([...m[4].matchAll(/\[([^\[\]]*)\]/g)].map((x) => x[1])); det = !!m[3] && !!m[5]; if (!det) { if (m[3]) i += 1; if (m[5]) j -= 1; } i += s.slice(i).match(/^\s*/)[0].length; j -= s.slice(i, j).match(/\s*$/)[0].length; }
    else if (m[6] != null) rows = mMatRows(m[6].split(/[;؛]/)); else if (m[7] != null) { rows = mMatRows(m[7].split(/[;؛]/)); det = true; } else if (m[8] != null) rows = mMatRows([m[8]]);
    if (det && rows && rows.length !== rows[0].length) rows = null; if (rows) add(i, j, rows, det);
  }
  if (!n) return null; out.push(s.slice(last)); return out;
}
const mMatHTML = (x) => `<span class="mx${x.det ? ' mxd' : ''}"><span class="mxg" style="grid-template-columns:repeat(${x.rows[0].length},auto)">${x.rows.flat().map((c) => `<span>${mHTML(c)}</span>`).join('')}</span></span>`;
function mHTML(s) {
  const pairs = []; { const mt = mLat() && mMatSplit(mfix(s)); if (mt) s = mt.map((x) => { if (typeof x === 'string') return x; pairs.push(mMatHTML(x)); return `\uE000${String.fromCharCode(0xE100 + pairs.length - 1)}\uE001`; }).join(''); }
  s = (mLat() ? mLatPre(mfix(s)).replace(/(?<![ء-ي])د(?=[(^])/g, 'f').replace(/(?<![ء-ي])هـ(?=[(^])/g, 'h') : mfix(s)).replace(MP_RE, (m, a, b, c) => { pairs.push(`<span class="mqx mql">${a}${mHTML(b).replace(/[ \u00a0]*،[ \u00a0]*/g, mLat() ? ', ' : ' ، ').replace(/(<[^>]*>)|([٠-٩]+(?:٫[٠-٩]+)?)/g, (m0, t, n) => (t || `<bdi dir="ltr">${n}</bdi>`))}${c}</span>`); return `\uE000${String.fromCharCode(0xE100 + pairs.length - 1)}\uE001`; });
  const out = mHTML0(s); const r = pairs.length ? out.replace(/\uE000(.)\uE001/g, (_, c) => pairs[c.charCodeAt(0) - 0xE100]) : out; return mLat() ? mLatWrap(mSubDigits(mLatTxt(r.replace(/<span class="ng[^"]*"><span class="nb">(.*?)<\/span><i class="sg">-<\/i><\/span>/g, '\u2212$1').replace(/<b class="ngi">(.*?)<i class="sg">-<\/i><\/b>/g, '\u2212$1')).replace(/(>|^|[\s(=,:])-(?=[\dA-Za-z(√θπ])/g, '$1\u2212'))) : r;
}
function mHTML0(s) {
  let h = esc(mfix(s)).replace(/[ \u00a0]*؟/g, '\u00a0\u2009؟'); // مسافة قبل علامة الاستفهام فلا تلتصق بالكلمة أو العدد أو الجذر
  h = h.replace(/([٠-٩a-zA-Zس-ي])(?:\^([+−-])|([⁺⁻]))(?![٠-٩a-zA-Z({])/g, (m, a, b, c) => `${a}<sup>${b || (c === '⁺' ? '+' : '−')}</sup>`); // x→2⁻ و٢^+: إشارة جهة النهاية أسّاً
  h = h.replace(/([∫Σ∑])[ \u00a0]*_(?:\{([^{}]*)\}|([-−]?[٠-٩a-zA-Z]+))[ \u00a0]*\^(?:\{([^{}]*)\}|([-−]?[٠-٩a-zA-Z]+|∞))/g, (m, k, a, a1, b, b1) => `<em class="intg"><i>${k === '∑' ? 'Σ' : k}</i><b><s>${(b ?? b1).replace(/^-/, '−')}</s><s>${(a ?? a1).replace(/^-/, '−')}</s></b></em>`); // حدّا التكامل والمجموع فوق وتحت
  h = h.replace(/\\?lim_\{([^{}]*)\}/g, (m, a) => `<em class="lim"><i>lim</i><u>${a.trim()}</u></em>`).replace(/\\?lim_([^\s{}()،]+→[^\s{}()،]+)/g, (m, a) => `<em class="lim"><i>lim</i><u>${a}</u></em>`);
  // الأس السالب ^-٢ و^(-٢) و^{-٢}: يصير أساً مرفوعاً وسالبه في فقاعة LTR (لا تتسرّب علامة ^ ولا ينقلب السالب)
  h = h.replace(/\^(?:\{|\()?[-−]([٠-٩]+(?:٫[٠-٩]+)?|[س-يa-zA-Z])(?:\}|\))?/g, '<sup>-$1</sup>');
  h = h.replace(/\b(log|ln)_\{?([٠-٩a-zA-Zر-ي]+)\}?/g, '$1<sub class="sb">$2</sub>'); // لوغاريتم بأساس: log₅ لا log_٥
  h = h.replace(/(?<![A-Za-z])([A-Za-z])_(?:\{([^{}]+)\}|([٠-٩]+|[a-z](?![a-zA-Z])))/g, (m, l, a, b) => `${l}<sub class="sb">${a ?? b}</sub>`); // عنصر المصفوفة a_{٢٣}
  const ngIn = (x) => x.replace(/^-([٠-٩٫]+|[س-يa-zA-Z])$/, '<b class="ngi">$1<i class="sg">-</i></b>');
  h = h.replace(/[∛∜]/g, (c) => (c === '∛' ? '√[٣]' : '√[٤]')); // ∛ و∜: جذر نوني يُرسم
  h = h.replace(/√(\s*\[[^\[\]]*\])?\s*[-−]\s*([٠-٩٫]+|[a-zA-Zس-ي](?![a-zA-Zء-ي]))/g, (m, n, a) => `√${n || ''}{-${a}}`); // √-٩: السالب تحت الجذر
  h = h.replace(/√\s*\[\s*([٠-٩a-zA-Zن]+)\s*\]\s*(\{(?:[^{}]|\{[^{}]*\})*\}|\([^()]*\)|[٠-٩٫a-zA-Zء-ي]+)/g, (m, n, r) => (mLat() ? `<span class="rt"><sup class="ri">${n}</sup><span>${r.replace(/^[{(](.*)[})]$/, '$1')}</span><i class="rk">√</i></span>` : `<sup>${n}</sup>√${r}`)); // الجذر النوني √[٣]{x}
  h = h.replace(/√\s*(?:\{((?:[^{}]|\{[^{}]*\})*)\}|\(((?:[^()]|\((?:[^()]|\([^()]*\))*\))*)\)|([٠-٩٫a-zA-Zء-ي]+))/g, (_, a, b, c) => `<span class="rt"><span>${a ?? b ?? c}</span><i class="rk">√</i></span>`);
  for (let i = 0; i < 3; i++) h = h.replace(/\\frac\{((?:[^{}]|\{[^{}]*\})*)\}\{((?:[^{}]|\{[^{}]*\})*)\}/g, (_, a, b) => `<span class="fr"><span>${ngIn(a)}</span><span>${ngIn(b)}</span></span>`);
  // العدد الكسري (٣ ٥/٦): العدد الصحيح على يسار الكسر كما في الكتاب، ويُعزل في فقاعة LTR حتى لا تقلبه خوارزمية الاتجاه في الصفحة العربية
  h = h.replace(/(^|[\s(=،{[|×÷+;:]|&lt;|&gt;|≤|≥)(-?)([٠-٩]+)[ \u00a0]*(<span class="fr"><span>[٠-٩]+<\/span><span>[٠-٩]+<\/span><\/span>)/g, (_, pre, sg, w, fr) => { const m = `<span class="mixn"><span class="mw">${w}</span>${fr}</span>`; return pre + (sg ? `<span class="ng ngf"><span class="nb">${m}</span><i class="sg">-</i></span>` : m); });
  h = h.replace(/(^|[\s(=،{[|×÷+;:]|&lt;|&gt;|≤|≥)[-−](<span class="rt">.*?<i class="rk">√<\/i><\/span>)/g, '$1<span class="ng"><span class="nb">$2</span><i class="sg">-</i></span>');
  h = h.replace(/([٠-٩a-zA-Zر-ي])²/g, '$1^٢').replace(/([٠-٩a-zA-Zر-ي])³/g, '$1^٣');
  h = h.replace(/\^\{([^{}]*)\}/g, '<sup>$1</sup>').replace(/\^([٠-٩]+٫[٠-٩]+|[٠-٩a-zA-Zس-ي]+)/g, '<sup>$1</sup>');
  h = h.replace(/(^|[\s(=<>≤≥،{[|×÷+;:]|&lt;|&gt;)-(<span class="fr">.*?<\/span><\/span>)/g, '$1<span class="ng ngf"><span class="nb">$2</span><i class="sg">-</i></span>');
  h = h.replace(/(^|[\s(=،{[|×÷+;:]|&lt;|&gt;|≤|≥)-([٠-٩٫]+(?:\/[٠-٩٫]+)?)/g, '$1<span class="ng"><span class="nb">$2</span><i class="sg">-</i></span>');
  h = h.replace(/(^|[\s(=،{[|×÷+;:]|&lt;|&gt;|≤|≥)-(∞|[س-يa-zA-Z](?![س-يa-zA-Z])(?:<sup>[^<]*<\/sup>)?)/g, '$1<span class="ng"><span class="nb">$2</span><i class="sg">-</i></span>');
  h = h.replace(/([٠-٩]+(?:٫[٠-٩]+)?|(?<![A-Za-zء-ي])[س-يa-zA-Z](?![A-Za-zء-ي]))<sup>([^<]*)<\/sup>/g, '<em class="pw"><bdi class="pb">$1</bdi><sup>$2</sup></em>');
  h = h.replace(/(^|[\s(=،{[|×÷+;:]|&lt;|&gt;|≤|≥)-(<span class="rt">.*?<\/i><\/span>)/g, '$1<span class="ng"><span class="nb">$2</span><i class="sg">-</i></span>');
  h = h.replace(/<sup>([-−][^<]*)<\/sup>/g, '<sup><bdi class="pb">$1</bdi></sup>'); // سالب الأس في فقاعة LTR
  return mWrapLTR(h.replace(/ - /g, ' − ').replace(/\^/g, ''));
}
const mText = (s) => mfix(s).replace(/\b(log|ln)_\{?([٠-٩a-zA-Z]+)\}?/g, (_, f, b) => f + b.replace(/[٠-٩]/g, (d) => '₀₁₂₃₄₅₆₇₈₉'['٠١٢٣٤٥٦٧٨٩'.indexOf(d)])).replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1/$2').replace(/\^\{?([^{}\s]+)\}?/g, '^$1');

// ----- التوليد -----
async function mathCall(section, items, ctx, p) {
  const s = MATH_SPECS[mspecKey(p)];
  const body = { section, grade: s ? s.grade : '', term: p.term === '2' ? 'الثاني' : 'الأول', difficulty: p.diff, items, ctx: { simple: !!p.simple && p.diff === 'veasy', names: [...pick(['محمد', 'خالد', 'فهد', 'سعد', 'عبدالله', 'فيصل', 'تركي', 'ناصر', 'سلمان', 'يوسف'], 3), ...pick(['سارة', 'نورة', 'ريم', 'هند', 'لمى', 'جود', 'مها', 'أمل'], 3)], nums: divNums(p), scenes: items.some((x) => /(واقع الحياة|تطبيقي|لفظية)/.test(x.angle || '') || x.kind === 'word') ? divScenes('math', 4) : [], diff: p.diff, ...(ctx || {}) } };
  return genInvoke(body);
}
// هل يحيل النص إلى رسم أو صورة لا تُفهم الفقرة دونها؟
const mRefFig = (t) => /(الشكل|الرسم|التمثيل|المخطط|الصورة)\s+(?:البياني\s+|بالأعمدة\s+|بالنقاط\s+|بالخطوط\s+)?(?:المجاور|أدناه|أعلاه|المقابل|المرفق|المعطى)|في (?:الشكل|الرسم|الصورة)\s*(?:[؟.،:]|$)|(?:الممثل|الممثلة|المبيَّن|المبين) في (?:الشكل|الرسم)/.test(mfix(t || ''));
// ٣–١٠ يليها جمع مجرور: «٤ أقلامًا» ← «٤ أقلام»
const mNounFix = (s) => String(s ?? '').replace(/(^|[^٠-٩٫])([٣-٩]|١٠)\s+(أ[ء-ي]{2}ا[ء-ي])(?:ًا|اً)(?![ء-ي])/g, '$1$2 $3').replace(/متطابت(?=ان|ين)/g, 'متطابقت').replace(/لح(?:لق|مل|لل)(?=\s+(?:ال)?(?:متباينة|معادلة|نظام))/g, 'لحل');
const mspecOut = (it) => ({ kind: it.kind, ch: it.ch, chTitle: it.chTitle, lesson: it.lesson, obj: it.obj, lv: it.lv, mk: it.mk, graph: !!it.graph, ref: it.ref || '', angle: [it.note, it.angle].filter(Boolean).join('؛ ').slice(0, 160), want: it.want || '' });
const mSame = (a, b) => mfix(a).replace(/\s+/g, '') === mfix(b).replace(/\s+/g, '');
function mNorm(raw, spec) {
  if (spec.vis && spec.kind === 'mcq') return primVisItem(spec);
  const base = { ...spec, warn: false, why: '', gok: false, fixed: false };
  if (spec.kind === 'mcq') {
    const g = spec.nofig ? null : gClean(raw?.graph); const og0 = !spec.nofig && Array.isArray(raw?.optionGraphs) ? raw.optionGraphs.slice(0, 4).map(gClean) : null;
    const og = og0 && og0.length === 4 && og0.every(Boolean) ? og0 : null;
    if (og) { // رسم في كل خيار: نص الخيار اختياري، والإجابة رقم الخيار
      const options = (Array.isArray(raw?.options) ? raw.options : []).slice(0, 4).map(mfix); while (options.length < 4) options.push('');
      let ans = Number.isInteger(+raw?.answer_index) ? +raw.answer_index : -1; if (ans < 0 || ans > 3) ans = options.findIndex((o) => o && mSame(o, raw?.answer));
      const it = { ...base, q: mfix(raw?.q || raw?.stem), options: options.map((o) => (/^(الخيار|الرسم|الشكل|التمثيل)(\s|$)|^(?:رسم|شكل|خيار|تمثيل)\s*\(?(?:أ|ب|جـ?|د|[١-٤])\)?$|^\(?(?:أ|ب|جـ?|د)\)?$/.test(o) ? '' : o)), og, g: null, verify: raw?.verify || '', ans: Math.max(0, ans), warn: ans < 0 || !raw?.q, why: ans < 0 ? 'لم تُحدَّد الإجابة الصحيحة' : '' };
      gApplyVerify(it); return it;
    }
    const options = (Array.isArray(raw?.options) ? raw.options : []).map(mfix).filter(Boolean).slice(0, 4);
    const ans = options.findIndex((o) => mSame(o, raw?.answer));
    const dup = new Set(options.map((o) => o.replace(/\s+/g, ''))).size !== options.length;
    while (options.length < 4) options.push('');
    const it = { ...base, sys: (Array.isArray(raw?.sys) ? raw.sys : []).slice(0, 2).map(mfix).filter(Boolean), q: mfix(raw?.q || raw?.stem), options, g, og: null, verify: raw?.verify || '', ans: Math.max(0, ans), warn: ans < 0 || dup || !raw?.q, why: ans < 0 ? 'لم تُحدَّد الإجابة الصحيحة' : dup ? 'خياران متطابقان' : '' };
    if (g && g.type === 'plane') {
      { const L = gLines(g); const pt = it.verify === 'intersection' && L.length >= 2 ? gIntersect(L[0], L[1]) : null; const [x0, x1, y0, y1] = g.range; if (pt && (pt[0] < x0 || pt[0] > x1 || pt[1] < y0 || pt[1] > y1)) { if (mRefFig(it.q)) { it.warn = true; it.why = 'نقطة التقاطع خارج الرسم'; } else { gApplyVerify(it); it.g = null; } } }
      if (options.some((o) => /(متقطع|متصل)/.test(o)) && !mRefFig(it.q)) it.g = null; // السؤال عن نوع الخط نفسه: لا يُرسم جوابه
      else if (/متباين/.test(it.q) && /[<>]/.test(it.q) && !/[≤≥]/.test(it.q)) { const L = g.items.filter((x) => x.k === 'line'); if (L.length === 1) L[0].dash = true; }
    }
    if (spec.graph && !g) { if (mRefFig(it.q)) { it.warn = true; it.why = 'لم يُرسل وصف الرسم — أعد توليد الفقرة'; } else it.nog = true; } // سؤال مفهوم بلا رسم لا يحتاج تنبيهًا
    gApplyVerify(it); return it;
  }
  if (spec.kind === 'tf') {
    const a = raw?.answer === true || String(raw?.answer).toLowerCase() === 'true' || raw?.answer === 'صح'; const cl = tfClash(raw?.s, a, raw?.fix);
    return { ...base, s: mfix(raw?.s), ans: a, fix: mfix(raw?.fix), warn: !raw?.s || !!cl || (!!spec.want && a !== (spec.want === 'true')), wm: !!raw?.s && !cl, ...(cl ? { why: cl, nocorrect: true } : {}) };
  }
  if (spec.kind === 'fill') return { ...base, q: mfix(raw?.q), answer: mfix(raw?.answer), warn: !raw?.q || !raw?.answer };
  if (spec.kind === 'match' && Array.isArray(raw?.a) && Array.isArray(raw?.b)) { const n = Math.min(raw.a.length, raw.b.length); const j = Math.floor(Math.random() * n); raw = { ...raw, a: raw.a[j], b: raw.b[j] }; } // أرسل عدة أزواج في فقرة واحدة: يُؤخذ زوج واحد
  if (spec.kind === 'match') return { ...base, a: mfix(raw?.a), b: mfix(raw?.b), warn: !raw?.a || !raw?.b };
  if (spec.kind === 'word') { const n = (v) => { const x = gNums(String(v ?? '')); return x.length ? x[0] : NaN; }; return primWordFix({ ...base, q: mfix(raw?.q), a: n(raw?.a), b: n(raw?.b), op: raw?.op === '-' || raw?.op === '−' ? '-' : raw?.op === '+' ? '+' : '', unit: mfix(raw?.unit).slice(0, 20), answer: n(raw?.answer), warn: !raw?.q }); }
  if (spec.kind === 'calc') return { ...spec };
  const qn = mfix(raw?.q).replace(/\s+/g, '');
  let steps = (Array.isArray(raw?.steps) ? raw.steps : []).map((x) => ({ t: mfix(x?.t || x), mk: Math.max(0, +x?.mk || 0) })).filter((x) => x.t).slice(0, 6);
  // «ex» معطيات للطالب فقط: يُحذف منه ما يكشف الحل (سؤال يطلب كتابة معادلة/متباينة، أو سطر يطابق خطوة من الحل، أو بداية حساب معدل التغير/الميل)
  const nzs = (t) => String(t).replace(/[\s\u200e\u200f\u2066-\u2069]/g, '').replace(/[−–—]/g, '-');
  const formulate = /(اكتب|اكتبي|كوّن|كوِّن|صِغ|اشتق|عبّر)/.test(mfix(raw?.q)) && /(معادل|متباين|نظام|عبار)/.test(mfix(raw?.q));
  const solveQ = /(^|\s)(حل|حلّ|أوجد|جد|احسب|بسّط|اختصر)/.test(mfix(raw?.q));
  const wds = (t) => (String(t || '').match(/[ء-ي]{5,}/g) || []).map((w) => w.replace(/^ال/, '')); const newW = wds(mfix(raw?.answer)).filter((w) => !mfix(raw?.q).includes(w)); // كلمة من الجواب ليست في السؤال وتظهر في المعطيات: كشف للحل («المجموعات: تجريبية وضابطة»)
  const leaks = (x) => (/^\s*[A-Za-zθαβسص]\s*=\s*[^A-Za-zء-ي=]*$/.test(mfix(x).replace(/\\frac/g, '')) && (mfix(x).match(/[٠-٩]+/g) || []).length > 1 && /[+\-−×÷/(]|frac/.test(mfix(x).split('=')[1])) /* θ = نصف الفرق: تعويض جاهز هو الحل نفسه */ || wds(x).some((w) => newW.includes(w)) || formulate || /^(معدلالتغير|الميل|م=|ن=|المقطع|ص-ص)/.test(nzs(x)) || (!solveQ && !!steps.length && nzs(steps[steps.length - 1].t).includes(nzs(x))) || steps.some((st) => /(نكتب|كتابة|نكوّن|نكون|تكوين|نساوي|المساواة|نضع)/.test(mfix(st.t)) && nzs(st.t).includes(nzs(x)));
  const qn0 = gNums(raw?.q || ''); const setup = (x) => { const n = gNums(x); if (/^[^ء-ي٠-٩]*=[^ء-ي٠-٩]*$/.test(x) && /[A-Za-z]{2}/.test(x) && gNums(raw?.q || '').length > 1 && !/(العلاقة|الصيغة|القانون|الآتي|التالي)/.test(raw?.q || '')) return true; return /=/.test(x) && n.length > 1 && n.every((v) => qn0.some((w) => Math.abs(w - v) < 1e-9 || Math.abs(w + v) < 1e-9)); }; // معادلة كل أعدادها من المسألة اللفظية: هي خطوة الحل الأولى لا معطى
  const ex0 = (Array.isArray(raw?.ex) ? raw.ex : raw?.ex ? [raw.ex] : []).map(mfix).filter((x) => x && !qn.includes(x.replace(/\s+/g, '')) && !leaks(x) && !(!/[=<>≤≥]/.test(x) && gNums(x).length > 1 && /^[^ء-ي]*$/.test(x.replace(/ و /g, '')) && gNums(x).every((v) => qn0.includes(v)) && /\(/.test(x))); const ex = ex0.filter((x) => !setup(x)).slice(0, 3); const exh = ex0.filter(setup);
  if (spec.cu && spec.mk < 2) while (steps.length > 1 && steps.length * 0.5 > spec.mk) { const [a, b] = steps.splice(0, 2); steps.unshift({ t: a.t + ' ؛ ' + b.t, mk: a.mk + b.mk }); } // مسألة بدرجة واحدة: لا خطوة بصفر
  const sum = steps.reduce((a, x) => a + x.mk, 0);
  if (steps.length && Math.abs(sum - spec.mk) > 0.01) { // نضبط الدرجات لتساوي درجة الفقرة
    const each = Math.floor((spec.mk / steps.length) * 2) / 2; steps.forEach((x) => { x.mk = each; }); steps[steps.length - 1].mk = spec.mk - each * (steps.length - 1);
  }
  return { ...base, sys: (Array.isArray(raw?.sys) ? raw.sys : []).slice(0, 2).map(mfix).filter(Boolean), q: mfix(raw?.q), ex, exh, steps, answer: mfix(raw?.answer), nl: !!raw?.numberline, warn: !raw?.q || !steps.length };
}
// موضع الإجابة الصحيحة متوازن بين أ ب جـ د
function mBalance(list) {
  const pos = shuffle(Array.from({ length: list.length }, (_, i) => i % 4));
  list.forEach((q, i) => { if (q.warn || (!q.options[q.ans] && !q.og)) return; const t = pos[i]; [q.options[q.ans], q.options[t]] = [q.options[t], q.options[q.ans]]; if (q.og) [q.og[q.ans], q.og[t]] = [q.og[t], q.og[q.ans]]; q.ans = t; });
}
const gDesc = (g) => (g ? JSON.stringify(g) : '');
const mReviewLine = (it) => (it.kind === 'mcq' ? `[اختيار من متعدد] ${mText(it.q)}${it.g ? ' | الرسم في السؤال: ' + gDesc(it.g) : ''} | الخيارات: ${it.options.map((o, j) => `${MLET[j]}) ${mText(o)}${it.og ? ' [رسم: ' + gDesc(it.og[j]) + ']' : ''}`).join(' ، ')} | الإجابة المعلَّمة: ${MLET[it.ans]}) ${mText(it.options[it.ans])}`
  : it.kind === 'tf' ? `[صح أم خطأ] ${mText(it.s)} | الحكم المعلَّم: ${it.ans ? 'صح (true)' : 'خطأ (false)'}`
    : it.kind === 'fill' ? `[أكمل الفراغ] ${mText(it.q)} | الإجابة المعلَّمة: ${mText(it.answer)}`
    : it.kind === 'match' ? `[توصيل] العمود (أ): ${mText(it.a)} | ما يناسبه في العمود (ب): ${mText(it.b)} (يجب أن يكون صحيحاً ومنطبقاً عليه وحده)`
    : `[مقالي] ${mText(it.q)} ${it.ex.map(mText).join(' ؛ ')} | الناتج المعلَّم: ${mText(it.answer)}`) + ` | الدرس: ${it.lesson} | الهدف: ${it.obj}`;
// المراجعة الثانية: كل فقرة تُحل من جديد؛ الخاطئ يُصحَّح إن أمكن أو يُعاد توليده مرة ثم يُراجع، وما بقي يُعلَّم للمعلم
// ----- تحقق حسابي من الأداة نفسها: معادلة خطية بمتغير واحد (حل المعادلة / القيمة التي تجعلها صحيحة) -----
const M_VAR = 'سصعنملك';
function mLinParse(src, v) { // يعيد دالة تحسب العبارة عند س = x، أو null إن لم تكن عبارة بسيطة
  const t = String(src).replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/[−–]/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/\s+/g, '');
  const toks = t.match(/\d+(?:\.\d+)?|[()+\-*/]|./g) || [];
  for (let k = 0; k < toks.length; k++) { const c = toks[k]; if (/^[\d.]+$|^[()+\-*/]$/.test(c)) continue; if (c !== v) return null; if (/[ء-ي]/.test(toks[k + 1] || '') || /[ء-ي]/.test(toks[k - 1] || '')) return null; }
  return (x) => {
    let i = 0; const peek = () => toks[i];
    const factor = () => { const c = toks[i++]; if (c === '-') return -factor(); if (c === '+') return factor(); if (c === '(') { const e = expr(); if (toks[i++] !== ')') throw 0; return e; } if (c === v) return x; if (/^[\d.]+$/.test(c || '')) return parseFloat(c); throw 0; };
    const term = () => { let a = factor(); for (;;) { const c = peek(); if (c === '*') { i++; a *= factor(); } else if (c === '/') { i++; a /= factor(); } else if (c === '(' || c === v || /^[\d.]+$/.test(c || '')) a *= factor(); else return a; } };
    const expr = () => { let a = term(); for (;;) { const c = peek(); if (c === '+') { i++; a += term(); } else if (c === '-') { i++; a -= term(); } else return a; } };
    try { const r = expr(); return i === toks.length ? r : NaN; } catch { return NaN; }
  };
}
function mSolveLin(text) { // { v, x } أو null
  const ok = new RegExp(`[0-9٠-٩٫.\\s+\\-−×÷()\\\\{}a-z${M_VAR}]`);
  const src = mfix(text); const eq = src.indexOf('='); if (eq < 0 || src.indexOf('=', eq + 1) >= 0 || /[<>≤≥|^√]/.test(src)) return null;
  let a = eq; while (a > 0 && ok.test(src[a - 1])) a--; let b = eq + 1; while (b < src.length && ok.test(src[b])) b++;
  const AL = /[ء-ي]/; while (a < eq && M_VAR.includes(src[a]) && AL.test(src[a - 1] || '')) a++; while (b > eq + 1 && M_VAR.includes(src[b - 1]) && AL.test(src[b] || '')) b--; // حرف من كلمة ملاصقة ليس متغيراً
  const L = src.slice(a, eq).trim(); const R = src.slice(eq + 1, b).trim(); if (!L || !R) return null;
  const vs = [...new Set((L + R).match(new RegExp(`[${M_VAR}]`, 'g')) || [])]; if (vs.length !== 1) return null;
  const v = vs[0]; const fl = mLinParse(L, v); const fr = mLinParse(R, v); if (!fl || !fr) return null;
  const f = (x) => fl(x) - fr(x); const f0 = f(0); const f1 = f(1); const f2 = f(2);
  if (![f0, f1, f2].every(Number.isFinite) || Math.abs(f2 - 2 * f1 + f0) > 1e-9 || Math.abs(f1 - f0) < 1e-12) return null;
  return { v, x: -f0 / (f1 - f0) };
}
function mNumOf(s, v) { // قيمة عددية من خيار أو ناتج مثل «س = -٥» أو «\frac{٣}{٢}»
  let t = mfix(s).replace(/\s+/g, ''); if (v) t = t.replace(new RegExp(`^${v}=`), ''); if (!t || /[ء-ي]/.test(t.replace(/\\frac/g, ''))) return NaN;
  const f = mLinParse(t, v || 'س'); return f ? f(0) : NaN;
}

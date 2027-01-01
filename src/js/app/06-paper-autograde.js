// ===================== الورقة (للمعاينة والتصدير) =====================
function ensureOrders() {
  if (isMathF(EXAM)) return;
  const c = EXAM.composition;
  if (c && c.mode === 'wordbox' && (!c.boxOrder || c.boxOrder.length !== c.answers.length)) c.boxOrder = shuffle(c.answers.map((_, i) => i));
  const mt = EXAM.vocab.filter((x) => x.kind === 'match');
  if (!EXAM.matchOrder || EXAM.matchOrder.length !== mt.length) EXAM.matchOrder = shuffle(mt.map((_, k) => k));
  const pics = EXAM.vocab.filter((x) => x.kind === 'picture');
  // ترتيب مطابقة الصور: عشوائي، أو تصاعدي (١=A…)، أو تنازلي (١ تقابل آخر حرف … والأخيرة A) — ضمن وضع التبسيط
  const pm = EXAM.meta && EXAM.meta.simple && EXAM.meta.pat ? EXAM.meta.pat.p || '' : '';
  const ordd = pics.map((_, k) => k);
  if (pm === 'asc' || pm === 'desc') { if (EXAM._picPm !== pm || !EXAM.picBox || EXAM.picBox.length !== pics.length) EXAM.picBox = pm === 'asc' ? ordd : ordd.reverse(); }
  else if (EXAM._picPm === 'asc' || EXAM._picPm === 'desc' || !EXAM.picBox || EXAM.picBox.length !== pics.length) EXAM.picBox = shuffle(ordd);
  EXAM._picPm = pm;
}
// ===================== الورقة =====================
// paperBody(ka): ورقة الأسئلة؛ ka=true تعني نسخة نموذج الإجابة: الأسئلة كاملة والإجابات بالأحمر.
// قواعد الصفحات: كل فقرة (السؤال مع خياراته) وحدة واحدة .pi / table.at، وكل عنوان يُربط بأول فقرة بعده داخل .keep،
// وأسئلة التوصيل والصور والصح/الخطأ كتلة واحدة لا تنقسم.
const LT = 'ABCD';
const RED = 'C00000';
const AR_INFO = { name: 'اسم الطالب', cls: 'الفصل', seat: 'رقم الجلوس' };
const art = (t) => `<span class="art">${t}</span>`; // نص عربي يُرسم صورةً في PDF (مكتبة PDF تخلط ترتيب الكلمات العربية)
function passageParas(r) {
  const s = String(r.passage || '');
  if (r.numbered) return [s.split(/\n+/).map((x) => x.trim()).filter(Boolean).join(' ')]; // اختبارات قديمة بأسطر مرقّمة
  return s.split(/\n+/).map((x) => x.trim()).filter(Boolean);
}
function passageHTML(r) { return `<div class="passage">${passageParas(r).map((p) => `<p>${esc(p)}</p>`).join('')}</div>`; }
const frac = (mark) => `<span class="frac"><span class="fn"></span><span class="fd">${mark}</span></span>`;
const keyBanner = () => `<div class="keyban">Answer Key${showForm(EXAM.meta) ? ' — ' + FORM_EN[fLetter(EXAM)] : ''} — <span class="art red">نموذج الإجابة</span></div>`;
// «Best wishes» واسم المعلم: أسفل آخر صفحة من ورقة الأسئلة، في المنتصف تماماً
const endSig = (m) => `<div class="endsig">Best wishes${m.teacher ? '<br>' + esc(m.teacher) : ''}</div>`; // يأتي أول عنصر في صفحة نموذج الإجابة
function formLine(m) { return showForm(m) ? `<br><b>${FORM_EN[m.form || 'A']}</b>` : ''; }

function withForm(f, fn) { const prev = EXAM; EXAM = f; try { ensureOrders(); return fn(); } finally { EXAM = prev; } }
const bodyOf = (ka) => gz(isMathF(EXAM) ? mathBody(ka) : isPEnF(EXAM) ? primEnBody(ka) : isMgF(EXAM) ? mgBody(ka) : isEctF(EXAM) ? ectBody(ka) : isAuto() ? autoBody(ka) : ministryBody(ka));
// النموذج المعروض (المعاينة والنسخ)
function paperHTML(withKey) {
  ensureOrders();
  return bodyOf(false) + (withKey ? `<div class="pbreak keypage">${bodyOf(true)}</div>` : '');
}
// ما سيُنزَّل: كل نموذج يتبعه نموذج إجابته — كل جزء يبدأ بصفحة جديدة ولا يتداخل مع غيره
function exportForms() {
  patAll();
  if (FORMS.length < 2) return [EXAM];
  const out = FORMS.filter((f) => PICK[fLetter(f)] !== false);
  return out.length ? out : [EXAM];
}
function exportParts() {
  const forms = exportForms(); const parts = [];
  const wk = $('withKey').checked; // الترتيب: الأساسي ثم إجابته، ثم البديل ثم إجابته
  forms.forEach((f) => { parts.push({ f, ka: false }); if (wk) parts.push({ f, ka: true }); });
  return parts;
}
function exportHTML() {
  return exportParts().map((pt, i) => { const b = withForm(pt.f, () => bodyOf(pt.ka)); return i ? `<div class="pbreak keypage">${b}</div>` : b; }).join('');
}

function ministryBody(ka) {
  const m = EXAM.meta; const book = C[m.grade];
  const termTxt = m.term === '2' ? 'Second' : 'First'; const PER = perOf(m);
  const A = (t) => (ka ? `<span class="ka">${t}</span>` : t);
  let h = ka ? keyBanner() : '';
  h += `<div class="ph">
    <div>Kingdom of Saudi Arabia<br>Ministry of Education${m.directorate ? '<br>' + esc(m.directorate) : ''}<br>${esc(m.school || schoolDef(m))}</div>
    <div><img class="logo" src="${LOGO}" alt="" style="height:44px;margin-bottom:3px"><table class="marks"><tr><td>Q.</td>${PER ? EN_PK(m).map((x, i) => `<td>Q${i + 1}</td>`).join('') : '<td>Q1</td><td>Q2</td><td>Q3</td><td>Q4</td><td>Q5</td>'}<td>Total</td></tr><tr><td>Mark</td>${PER ? EN_PK(m).map((x) => `<td>${x}</td>`).join('') + `<td><b>${perTot(m)}</b></td></tr>` + '<tr><td>Student</td>' + EN_PK(m).map(() => '<td></td>').join('') + '<td></td></tr>' : '<td>8</td><td>9</td><td>9</td><td>9</td><td>5</td><td><b>40</b></td></tr><tr><td>Student</td><td></td><td></td><td></td><td></td><td></td><td></td></tr>'}</table></div>
    <div class="r">${esc(book.name)} – English Language<br>${GRADE_EN[m.grade]}<br>${termTxt} Term ${PER ? perEn(m) : 'Final Exam'} ${esc(m.year || '')}<br>Time: ${esc(m.time || '')}${formLine(m)}</div>
  </div>
  <div class="sname" dir="rtl"><span class="af" style="flex:1">${art(AR_INFO.name + ':')} <span class="dl">……………………………………………</span></span><span class="af">${art(AR_INFO.cls + ':')} <span class="dl">………………</span></span><span class="af">${art(AR_INFO.seat + ':')} <span class="dl">………………</span></span></div>`;
  if (coverAny()) h = ka ? keyBanner() : coverHTML();
  const qh = (n, name, mark) => `<div class="qhead"><b>Q${n} / ${name}</b>${frac(mark)}</div>`;
  const EP = PER ? enPer(m) : null; const QI = (i) => (PER ? EP.pres.slice(0, i).filter(Boolean).length + 1 : i + 2); const EPK = (i) => (PER ? String(EP.mk[i]) : 9);
  const opt = (it, j, o) => (it.ans === j ? A(o) : o);

  // Q1
  const c = EXAM.composition;
  if (!PER) {
  h += `<div class="q"><div class="keep">${qh(1, 'Composition', 8)}`;
  if (c) {
    if (c.mode === 'wordbox') {
      let k = 0; const para = esc(c.paragraph).replace(/_{2,}/g, () => (ka ? `<u>${A(esc(c.answers[k++] || ''))}</u>` : '__________'));
      h += `<div class="qtitle">${esc(c.title)}</div><div class="s-sub">${esc(c.instructions)}</div><div class="box">${c.boxOrder.map((i) => esc(c.answers[i])).join(' &nbsp;–&nbsp; ')}</div><div style="line-height:2">${para}</div>`;
    } else {
      h += `<div class="qtitle">${esc(c.title)}</div><div class="s-sub">${esc(c.instructions || 'Write a paragraph answering the following questions:')}</div><ol style="margin:2px 0 6px 22px;padding:0">${c.questions.map((q) => `<li>${esc(q)}</li>`).join('')}</ol>`;
      h += ka ? `<div class="kmodel">${A(esc(c.model || ''))}</div><div class="k">${A('Marking: vocabulary &amp; language accuracy (3) · punctuation (1) · coherence &amp; sequence of ideas (2) · relevance to the topic (2).')}</div>` : '<div class="dots"></div>'.repeat(8);
    }
  }
  h += '</div></div>';
  }

  // Q2
  const r = EXAM.reading; const _h1 = h;
  h += `<div class="q"><div class="keep">${qh(QI(0), 'Reading Comprehension', EPK(0))}`;
  if (r) {
    h += `<div class="qtitle">${esc(r.title)}</div>${passageHTML(r)}</div>`;
    const mi = (q, i) => `<div class="pi">${i + 1}. ${esc(q.stem)}<div class="popts">${q.options.map((o, j) => `${L[j]}) ${opt(q, j, esc(o))}`).join(' &nbsp;&nbsp; ')}</div></div>`;
    h += `<div class="keep"><div class="s-sub">A- Choose the correct answer:</div>${r.mcq[0] ? mi(r.mcq[0], 0) : ''}</div>`;
    r.mcq.slice(1).forEach((q, i) => { h += mi(q, i + 1); });
    h += !r.tf.length ? '' : `<div class="keep"><div class="s-sub">B- Write (T) for true or (F) for false:</div>${r.tf.map((t, i) => `<div class="pi">${i + 1}. ${esc(t.s)} &nbsp; (&nbsp;${ka ? A(t.ans ? 'T' : 'F') : '&nbsp;&nbsp;&nbsp;'}&nbsp;)</div>`).join('')}</div>`;
  } else h += '</div>';
  h += '</div>';
  if (PER && !EP.pres[0]) h = _h1;

  // Q3
  const gm = EXAM.grammar.filter((x) => x.kind === 'mcq'); const gd = EXAM.grammar.filter((x) => x.kind === 'do');
  const gi = (it, n) => `<div class="pi">${n + 1}. ${esc(it.stem)} (${it.options.map((o, j) => opt(it, j, esc(o))).join(' – ')})</div>`;
  const di = (it, n) => `<div class="pi">${n + 1}. ${enU(it.sentence)} &nbsp; (${esc(it.instruction)})${ka ? `<div class="kline">${A(esc(it.answer))}</div>` : '<div class="dots"></div>'}</div>`;
  const _h2 = h;
  h += `<div class="q"><div class="keep">${qh(QI(1), 'Grammar', EPK(1))}`;
  if (EXAM.grammar.length) {
    h += `<div class="s-sub">A- Choose the correct answer:</div>${gm[0] ? gi(gm[0], 0) : ''}</div>`;
    gm.slice(1).forEach((it, n) => { h += gi(it, n + 1); });
    if (gd.length) { h += `<div class="keep"><div class="s-sub">B- Do as shown between brackets:</div>${di(gd[0], 0)}</div>`; gd.slice(1).forEach((it, n) => { h += di(it, n + 1); }); }
  } else h += '</div>';
  h += '</div>';
  if (PER && !EP.pres[1]) h = _h2;

  // Q4
  const V = EXAM.vocab;
  const _h3 = h;
  h += `<div class="q"><div class="keep">${qh(QI(2), 'Vocabulary', EPK(2))}`;
  if (V.length) {
    const vm = V.filter((x) => x.kind === 'mcq'); const vi = (it, n) => `<div class="pi">${n + 1}. ${esc(it.stem)} &nbsp; (${it.options.map((o, j) => opt(it, j, esc(o))).join(' – ')})</div>`;
    const nm = !V.some((x) => x.kind === 'mcq'); // فتري الصفين الأول والثاني: صور فقط، فتصير الأحرف متسلسلة من A
    h += vm[0] || !nm ? `<div class="s-sub">A- Choose the correct answer:</div>${vm[0] ? vi(vm[0], 0) : ''}</div>` : '</div>';
    vm.slice(1).forEach((it, n) => { h += vi(it, n + 1); });
    const mt = V.filter((x) => x.kind === 'match');
    if (mt.length) {
      h += '<div class="keep"><div class="s-sub">B- Match the word with its meaning:</div><div class="match">';
      mt.forEach((it, n) => { const src = EXAM.matchOrder[n]; h += `<div>${n + 1}. ${esc(it.word)}</div><div>(&nbsp;${ka ? A(String(src + 1)) : '&nbsp;&nbsp;&nbsp;'}&nbsp;) ${esc(mt[src].meaning)}</div>`; });
      h += '</div></div>';
    }
    const pics = V.filter((x) => x.kind === 'picture');
    if (pics.length) {
      h += `<div class="keep"><div class="s-sub">${nm ? 'A' : mt.length ? 'C' : 'B'}- Write the correct word under each picture:</div><div class="box">${EXAM.picBox.map((k) => esc(pics[k].word)).join(' &nbsp;–&nbsp; ')}</div><div class="ppics">`;
      pics.forEach((it) => { h += `<div class="ppic"><div class="frame">${it.img ? `<img src="${it.img}" alt="">` : ''}</div>${ka ? `<div class="kline" style="text-align:center">${A(esc(it.word))}</div>` : '<div class="dots"></div>'}</div>`; });
      h += '</div></div>';
    }
    const od = V.filter((x) => x.kind === 'odd');
    if (od.length) {
      const oi = (it, n) => `<div class="pi">${n + 1}. ${it.options.map((o, j) => opt(it, j, esc(o))).join(' – ')}</div>`;
      h += `<div class="keep"><div class="s-sub">D- Circle the odd word:</div>${oi(od[0], 0)}</div>`; od.slice(1).forEach((it, n) => { h += oi(it, n + 1); });
    }
  } else h += '</div>';
  h += '</div>';
  if (PER && !EP.pres[2]) h = _h3;

  // Q5
  const spPic = PER && (m.grade === 'wc1' || m.grade === 'wc2'); // الأول والثاني: صورة الكلمة بجانب السؤال: صورة الكلمة بجانب السؤال
  const si = (it, i) => { const t = `${i + 1}. ${esc(it.sentence)} &nbsp; (${it.choices.map((x, j) => opt(it, j, esc(x))).join(' – ')})`; const im = spPic ? libImg(it.word) : ''; return im ? `<div class="pi" style="display:flex;align-items:center;gap:12px;margin:5px 0"><span style="flex:1">${t}</span><span style="width:78px;height:62px;border:1px solid #333;display:flex;align-items:center;justify-content:center;flex:none"><img src="${im}" alt="" style="max-width:72px;max-height:56px"></span></div>` : `<div class="pi">${t}</div>`; };
  const _h4 = h;
  h += `<div class="q"><div class="keep">${qh(PER ? QI(3) : 5, 'Orthography', PER ? EP.mk[3] : 5)}`;
  if (EXAM.spelling.length) { h += `<div class="s-sub">Choose the missing letter:</div>${si(EXAM.spelling[0], 0)}</div>`; EXAM.spelling.slice(1).forEach((it, i) => { h += si(it, i + 1); }); }
  else h += '</div>';
  h += '</div>';
  if (PER && !EP.pres[3]) h = _h4;
  if (!ka) h += endSig(m);
  return h;
}

// ===================== قالب التصحيح الآلي =====================
// ===================== قالب التصحيح الآلي (وفق نموذج المعلم) =====================
// الترتيب: Grammar (9) · Orthography (5) · Vocabulary صور (9) · Reading صح/خطأ (9) · Writing (8) = 40
const LA = 'ABCD';
const L9 = 'ABCDEFGHIJKL';
const ORD = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
const GRADE_N = { sg1: 1, sg2: 2, sg3: 3, mg1: 1, mg2: 2, mg3: 3 };
const schoolDef = (m) => (C[m.grade] && C[m.grade].primary ? 'Primary School' : isSecG(m.grade) ? 'Secondary School' : 'Intermediate School');
const SEC_COL = { Grammar: '#0e7c7b', Orthography: '#1f1fd1', Vocabulary: '#0a6a0a', Reading: '#e10000', Writing: '#7d8f1b' };
function autoYear(m) { const y = String(m.year || '').trim(); return /^14\d\d$/.test(y) ? `${y}-${+y + 579}` : y; }
function autoHeadLines(m) {
  const book = C[m.grade];
  return [`${book.name} - English Language`, `${C[m.grade].primary || C[m.grade].secondary ? GRADE_EN[m.grade] : ORD(GRADE_N[m.grade] || 1) + ' Intermediate Grade'} ${ORD(+m.term || 1)} term`, `${{ A: 'Final Exam', B: 'Alternative questions', C: 'Second Round Exam', D: 'Second Round – Alt.' }[m.form || 'A']} ${autoYear(m)}`, `Time: ${m.time || ''}`];
}
// فراغ كلمة الإملاء: من الكلمة المحفوظة، أو من الجملة (اختبارات قديمة)
function spellGap(q) {
  if (q.gw) return q.gw;
  const t = String(q.sentence || '').split(/\s+/).find((x) => /_/.test(x));
  return t ? t.replace(/[^A-Za-z_'-]/g, '') : '';
}
function autoParts() {
  const V = EXAM.vocab; const pics = V.filter((x) => x.kind === 'picture');
  return { mt: isMgF(EXAM) ? V.filter((x) => x.kind === 'match') : [], gm: EXAM.grammar.filter((x) => x.kind === 'mcq'), vm: V.filter((x) => x.kind === 'mcq'), pics, r: EXAM.reading, c: EXAM.composition, sp: EXAM.spelling };
}
const autoMk = () => { if (isMgF(EXAM)) { const k = mgMarks(EXAM); return { g: k.grammar, s: 0, v: k.vocab, r: k.reading, w: k.composition, tot: k.tot }; } const { gm, vm, pics, r } = autoParts(); const cu = EXAM.bp && EXAM.bp.custom; const wt = (EXAM.bp && EXAM.bp.wt) || { g: 1, s: 1, v: 1, r: 1 }; return cu ? { g: gm.length * wt.g, s: EXAM.spelling.length * wt.s, v: (vm.length + pics.length) * wt.v, r: (r ? r.tf.length + r.mcq.length : 0) * wt.r, w: 8 } : { g: 9, s: 5, v: 9, r: 9, w: 8 }; };
function autoMarks() { const g = EXAM.grammar.length; return { gEach: g > 9 ? '½' : '1' }; }
function autoKeyRows() {
  const { gm, vm, pics, r, sp, mt } = autoParts(); const rows = []; const MGA = isMgF(EXAM);
  if (gm.length) rows.push(['Grammar', gm.map((q) => LA[q.ans] || '')]);
  if (sp.length) rows.push(['Orthography', sp.map((q) => LA[q.ans] || ''), gm.length]);
  if (vm.length) rows.push(['Vocabulary (choose)', vm.map((q) => LA[q.ans] || '')]);
  if (mt.length) rows.push(['Vocabulary (match)', mt.map((_, k) => L9[EXAM.matchOrder.indexOf(k)]), vm.length]);
  if (pics.length) rows.push(['Vocabulary (pictures)', pics.map((_, k) => L9[EXAM.picBox.indexOf(k)]), MGA ? vm.length + mt.length : 0]);
  if (r && r.mcq.length) rows.push(['Reading (choose)', r.mcq.map((q) => LA[q.ans] || '')]);
  if (r && r.tf.length) rows.push(['Reading (T/F)', r.tf.map((t) => (t.ans ? 'T' : 'F')), MGA ? r.mcq.length : 0]);
  return rows;
}
const AUTO_TXT = {
  g: 'Choose the correct answer.',
  v: 'Look at the pictures and match each one with the correct word.',
  r: 'Read the passage, then choose T for True and F for False.',
  w: 'Write a coherent paragraph of 3-5 sentences using 8 words from the following list:',
  wb: 'Complete the paragraph with a suitable word from the box below.',
};
// الكليشة الكبيرة: رأس عربي (الوزارة والإدارة والمدرسة · الشعار · بيانات الاختبار) وجدول درجات لكل سؤال وتعليمات
const AR_GRADE_EN = { sg1: 'الأول المتوسط', sg2: 'الثاني المتوسط', sg3: 'الثالث المتوسط', mg1: 'الأول الثانوي', mg2: 'الثاني الثانوي', mg3: 'الثالث الثانوي' };
const BIG_TIPS = ['استفتح بالبسملة والدعاء بالتيسير والتوفيق من الله.', 'ثق بنفسك وعقلك وأنك قادر على الحل.', 'الكتابة بالقلم الأزرق في ورقة الإجابة.'];
function bigInfo(m) {
  const y = String(m.year || '').trim(); const t = String(m.time || '').trim();
  const time = /[؀-ۿ]/.test(t) ? t : /^2(\.0)?\s*h/i.test(t) ? 'ساعتان' : /^1\.5\s*h/i.test(t) ? 'ساعة ونصف' : /^1(\.0)?\s*h/i.test(t) ? 'ساعة' : /^2\.5\s*h/i.test(t) ? 'ساعتان ونصف' : t;
  return {
    dir: dirPhrase(dirCity(m.directorate), 'math') || 'إدارة التعليم في ....................', school: m.school || 'مدرسة ....................',
    grade: AR_GRADE_EN[m.grade] || '', time, date: `/ / ${ARD(y)}هـ`,
    title: `أسئلة اختبار الفصل الدراسي ${+m.term === 2 ? 'الثاني' : 'الأول'} (${roundAr(m)}${isAltM(m) ? ' — البديل' : ''}) لعام ${/^14\d\d$/.test(y) ? ARD(`${+y - 1}/${y}`) : ARD(y)}هـ`,
    qs: ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس'].slice(0, (EXAM && EXAM.bp && EXAM.bp.custom ? [EXAM.grammar.length, EXAM.spelling.length, EXAM.vocab.length, EXAM.reading, EXAM.composition].filter(Boolean).length : 0) || 5), np: ((n) => (n ? ARD(n) : ''))(bigPages()),
  };
}
// عدد صفحات الأسئلة (بلا نموذج الإجابة): تُرتَّب الورقة في عنصر مخفي بمقاس الصفحة نفسه ثم تُعدّ صفحاتها
let BIG_BUSY = false; const BIG_NP = new Map();
function bigPages() {
  if (BIG_BUSY || !EXAM || typeof document === 'undefined') return 0;
  const sig = JSON.stringify([EXAM.grammar, EXAM.vocab, EXAM.spelling, EXAM.reading, EXAM.composition, EXAM.picBox, EXAM.meta], (k, v) => (k === 'img' ? (v ? String(v).length : 0) : v));
  let h = 0; for (let i = 0; i < sig.length; i++) h = (h * 31 + sig.charCodeAt(i)) | 0;
  if (BIG_NP.has(h)) return BIG_NP.get(h);
  BIG_BUSY = true; let n = 0;
  try {
    const g = pvGeom(); const meas = document.createElement('div'); meas.className = 'pvmeasure'; meas.style.width = g.iw + 'px';
    meas.innerHTML = `<div class="sheet exp auto" dir="ltr">${paperHTML(false)}</div>`; document.body.appendChild(meas);
    paginate(meas, g.pageH); n = Math.max(1, Math.ceil((meas.scrollHeight - 24) / g.pageH)); meas.remove();
  } catch (e) { console.error(e); } finally { BIG_BUSY = false; }
  if (n) BIG_NP.set(h, n); return n;
}
function autoBigHeadHTML(m) {
  const I = bigInfo(m); const A = (t) => art(esc(t));
  return `<div class="bh" dir="rtl"><table class="bht"><tr>
    <td class="bh1">${A('المملكة العربية السعودية')}<br>${A('وزارة التعليم')}<br>${A(I.dir)}<br>${A(I.school)}</td>
    <td class="bh2"><img src="${LOGO}" alt=""><div class="bhf"><span></span><span>40</span></div></td>
    <td class="bh3"><table class="bhi">${[['الصف الدراسي', I.grade], ['المادة', 'اللغة الإنجليزية'], ['عدد صفحات الأسئلة', I.np], ['زمن الاختبار', I.time], ['التاريخ', I.date]].map(([a, b]) => `<tr><th>${A(a)}</th><td>${b ? A(b) : ''}</td></tr>`).join('')}</table></td></tr></table>
    <div class="bh4"><div class="bht2">${A(I.title)}</div></div>
    <table class="bhg"><tr><th colspan="2">${A('اسم الطالب')}</th><td colspan="5"></td></tr>
    <tr><th rowspan="2" style="width:13%">${A('الأسئلة')}</th><th colspan="2">${A('الدرجة')}</th><th rowspan="2" style="width:19%">${A('المعلم المصحح وتوقيعه')}</th><th rowspan="2" style="width:16%">${A('المراجع وتوقيعه')}</th><td rowspan="8" class="tips">${BIG_TIPS.map((t) => `<div class="tip"><span>•</span>${A(t)}</div>`).join('')}</td></tr>
    <tr><th style="width:9%">${A('رقمًا')}</th><th style="width:11%">${A('كتابة')}</th></tr>
    ${[...I.qs, 'المجموع'].map((q) => `<tr><th>${A(q)}</th><td></td><td></td><td></td><td></td></tr>`).join('')}</table></div>`;
}
// الثانوي: أقسام المفردات والقراءة والتعبير داخل قالب التصحيح الآلي (الترقيم متصل داخل كل قسم ليطابق مفتاح التصحيح)
const AS_TXT = {
  v: ['Choose the correct answer.', 'Match each word with its meaning. Write the letter.', 'Look at the pictures and match each one with the correct word.'],
  r: ['Read the passage, then choose the correct answer.', 'Choose T for True and F for False.'],
  w: (sp, c) => `Write a coherent paragraph of no less than (${sp.wA || 80}) words about "${c.title || ''}". Use the following words:`,
  f: (sp) => `Choose ONE topic and write a paragraph about it of no less than (${sp.wB || 70}) words.`,
  rub: 'Marking: vocabulary & language accuracy (3) · punctuation (1) · coherence & sequence of ideas (2) · relevance to the topic (2).',
};
function autoSecHTML({ ka, MK, A, cell, mcq, head, QN, vm, mt, pics, r, c }) {
  const E = EXAM; const spc = mgSpec(E.meta); let h = ''; let n = 0;
  const cols = (w) => `<colgroup>${w.map((x) => `<col${x ? ` style="width:${x}%"` : ''}>`).join('')}</colgroup>`;
  const ans = (l) => `<td class="a">Answer:</td><td class="bl"><span>${ka ? A(l) : ''}</span></td><td class="g"></td>`;
  const V = [];
  if (vm.length) V.push([AS_TXT.v[0], vm.map((q) => mcq(++n, esc(q.stem), q))]);
  if (mt.length) V.push([AS_TXT.v[1], [`<table class="xv xw">${cols([6, 20, 10, 10, 3, 6, 0])}<tr><th colspan="4">Words</th><th class="g"></th><th colspan="2">Meanings</th></tr>${mt.map((it, k) => `<tr><td class="n">${++n}.</td><td>${esc(it.word)}</td>${ans(L9[E.matchOrder.indexOf(k)])}<td class="L">(${L9[k]})</td><td>${esc(mt[E.matchOrder[k]].meaning)}</td></tr>`).join('')}</table>`]]);
  if (pics.length) V.push([AS_TXT.v[2], [`<table class="xv">${cols([6, 17, 10, 16, 6, 8, 0])}<tr><th colspan="4">Pictures</th><th class="g"></th><th colspan="2">Words</th></tr>${pics.map((it, k) => `<tr><td class="n">${++n}.</td><td class="vi">${it.img ? `<img src="${it.img}" alt="">` : ''}</td>${ans(L9[E.picBox.indexOf(k)])}<td class="L">(${L9[k]})</td><td>${esc(pics[E.picBox[k]].word)}</td></tr>`).join('')}</table>`]]);
  V.forEach(([t, bl], i) => { const tt = `${V.length > 1 ? LA[i] + ') ' : ''}${t}`; h += `<div class="keep">${i ? `<div class="xqt xsub">${tt}</div>` : head('Vocabulary', QN(), tt + ' (½ mark each)', MK.v)}${bl[0]}</div>${bl.slice(1).join('')}`; });
  if (r) {
    const two = r.mcq.length && r.tf.length; let k = 0;
    h += `<div class="keep">${head('Reading', QN(), (two ? 'A) ' : '') + (r.mcq.length ? AS_TXT.r[0] : AUTO_TXT.r) + ' (1 mark each)', MK.r)}<div class="xp">${r.title ? `<p style="text-align:center;font-weight:700">${esc(r.title)}</p>` : ''}${passageParas(r).map((p) => `<p>${esc(p)}</p>`).join('')}</div></div>`;
    r.mcq.forEach((q) => { h += mcq(++k, esc(q.stem), q); });
    const bx = (ok, t) => cell(ok, `<i>${ok && ka ? '✓' : ''}</i>${t}`, 'c');
    if (r.tf.length) h += `<div class="keep">${two ? `<div class="xqt xsub">B) ${AS_TXT.r[1]}</div>` : ''}<table class="xr"><colgroup><col><col style="width:13%"><col style="width:13%"></colgroup>${r.tf.map((t) => `<tr><td>${++k}. ${esc(t.s)}</td>${bx(t.ans, 'True')}${bx(!t.ans, 'False')}</tr>`).join('')}</table></div>`;
  }
  if (c) {
    const ln = (x) => '<div class="xdl"></div>'.repeat(x); const rub = `<div class="k">${A(esc(AS_TXT.rub))}</div>`; const g = mgMk(spc.cg); const fr = mgMk(spc.comp - spc.cg); let g1;
    if (c.mode === 'wordbox') {
      const an = c.answers || []; const bo = c.boxOrder && c.boxOrder.length === an.length ? c.boxOrder : an.map((_, i) => i); let k = 0;
      g1 = `<div class="xwt">${esc(c.title || '')}</div><div class="box">${bo.map((i) => esc(an[i])).join(' &nbsp;–&nbsp; ')}</div><div class="xwp">${esc(c.paragraph || '').replace(/_{2,}/g, () => (ka ? `<u>${A(esc(an[k++] || ''))}</u>` : '__________'))}</div>`;
    } else g1 = `<div class="xwl">(${(c.words || []).slice(0, 10).map(esc).join(' – ')})</div>${ka ? `<div class="kmodel">${A(esc(c.model || ''))}</div>${rub}` : ln(7)}`;
    h += `<div class="keep"><hr class="xhr">${head('Writing', QN(), `A) Guided composition (${g} marks): ${esc(c.mode === 'wordbox' ? AUTO_TXT.wb : AS_TXT.w(spc, c))}`, MK.w)}${g1}</div>`;
    h += `<div class="keep"><div class="xqt xsub">B) Free composition (${fr} marks): ${AS_TXT.f(spc)}</div><ol class="xfree">${(c.free || []).map((t) => `<li>${esc(t)}</li>`).join('')}</ol>${ka ? rub : ln(7)}</div>`;
  }
  return h;
}
function autoBody(ka) {
  const m = EXAM.meta; const MK = autoMk(); let qn = 0; const QN = (x = '.') => (++qn) + x;
  const { gm, vm, pics, r, c, sp, mt } = autoParts(); const MGA = isMgF(EXAM);
  const A = (t) => (ka ? `<span class="ka">${t}</span>` : t);
  const cell = (ok, html, cls = '') => `<td class="${cls}${ok && ka ? ' kc' : ''}">${ok && ka ? A(html) : html}</td>`;
  const mcq = (n, stem, q) => `<table class="xq"><tr><td class="st" colspan="${q.options.length}">${n}. ${stem}</td></tr><tr class="o">${q.options.map((x, j) => cell(q.ans === j, `<b>${LA[j]})</b>${esc(x)}`)).join('')}</tr></table>`;
  const head = (name, n, title, mark) => `<div class="ash xash"><span class="xsec" style="background:${SEC_COL[name]}">${name}</span>${frac(mark)}</div><div class="xqt">${n} ${title}</div>`;
  let h = ka ? keyBanner() : '';
  const hl = autoHeadLines(m);
  if (m.bigHead) h += autoBigHeadHTML(m); else h += `<div class="xh">
    <div class="xb1">Kingdom of Saudi Arabia Ministry of Education${m.directorate ? ', ' + esc(m.directorate) : ''}<br>${esc(m.school || schoolDef(m))}</div>
    <img class="logo" src="${LOGO}" alt="">
    <div class="xb2">${hl.map(esc).join('<br>')}</div>
  </div>
  <div class="xm"><div class="xl">Written Exam<br>${MGA ? mgMk(MK.tot) : 40}</div><div class="xl">Written</div><div class="xl">${art('المصحح')}</div><div class="xl">${art('المراجع')}</div><div class="xe"></div><div class="xe"></div><div class="xe"></div><div class="xe"></div></div>
  <div class="xn"><div class="xf"></div><div class="xnl">${art('رقم الجلوس')}</div><div class="xf"></div><div class="xnl">${art('اسم الطالب')}</div></div>`;
  if (coverAny()) h = ka ? keyBanner() : coverHTML();
  let n = 0;
  if (gm.length) {
    h += `<div class="keep">${head('Grammar', QN(), AUTO_TXT.g + (MGA ? ' (½ mark each)' : ''), MK.g)}${mcq(++n, esc(gm[0].stem), gm[0])}</div>`;
    gm.slice(1).forEach((q) => { h += mcq(++n, esc(q.stem), q); });
  }
  if (sp.length) {
    const sq = (q) => mcq(++n, esc(orthoStem(q)), { options: q.choices, ans: q.ans });
    h += `<div class="keep">${head('Orthography', QN(), AUTO_TXT.g, MK.s)}${sq(sp[0])}</div>`;
    sp.slice(1).forEach((q) => { h += sq(q); });
  }
  if (MGA) h += autoSecHTML({ ka, MK, A, cell, mcq, head, QN, vm, mt, pics, r, c });
  else if (vm.length || pics.length) {
    h += `<div class="keep">${head('Vocabulary', QN(), AUTO_TXT.v, MK.v)}`;
    if (vm.length) { h += mcq(1, esc(vm[0].stem), vm[0]); h += '</div>'; vm.slice(1).forEach((q, i) => { h += mcq(i + 2, esc(q.stem), q); }); h += '<div class="keep">'; }
    if (pics.length) {
      h += `<table class="xv"><colgroup><col style="width:6%"><col style="width:17%"><col style="width:10%"><col style="width:16%"><col style="width:6%"><col style="width:8%"><col></colgroup><tr><th colspan="4">Pictures</th><th class="g"></th><th colspan="2">Words</th></tr>`;
      pics.forEach((it, k) => {
        h += `<tr><td class="n">${k + 1}.</td><td class="vi">${it.img ? `<img src="${it.img}" alt="">` : ''}</td><td class="a">Answer:</td><td class="bl"><span>${ka ? A(L9[EXAM.picBox.indexOf(k)]) : ''}</span></td><td class="g"></td><td class="L">(${L9[k]})</td><td>${esc(pics[EXAM.picBox[k]].word)}</td></tr>`;
      });
      h += '</table>';
    }
    h += '</div>';
  }
  if (r && !MGA) {
    h += `<div class="keep">${head('Reading', QN(), AUTO_TXT.r, MK.r)}<div class="xp">${passageParas(r).map((p) => `<p>${esc(p)}</p>`).join('')}</div>`;
    if (r.mcq.length) { h += '</div>'; r.mcq.forEach((q, i) => { h += mcq(i + 1, esc(q.stem), q); }); h += '<div class="keep">'; }
    const bx = (ok, t) => cell(ok, `<i>${ok && ka ? '✓' : ''}</i>${t}`, 'c');
    if (r.tf.length) h += `<table class="xr"><colgroup><col><col style="width:13%"><col style="width:13%"></colgroup>${r.tf.map((t, i) => `<tr><td>${i + 1}. ${esc(t.s)}</td>${bx(t.ans, 'True')}${bx(!t.ans, 'False')}</tr>`).join('')}</table>`;
    h += '</div>';
  }
  if (MGA) { /* رُسم التعبير في autoSecHTML */ } else if (c && c.mode === 'wordbox') {
    const bo = c.boxOrder && c.boxOrder.length === c.answers.length ? c.boxOrder : c.answers.map((_, i) => i); let k = 0;
    const para = esc(c.paragraph || '').replace(/_{2,}/g, () => (ka ? `<u>${A(esc(c.answers[k++] || ''))}</u>` : '__________'));
    h += `<div class="keep"><hr class="xhr">${head('Writing', QN('-'), AUTO_TXT.wb, MK.w)}<div class="xwt">${esc(c.title || '')}</div><div class="box">${bo.map((i) => esc(c.answers[i])).join(' &nbsp;–&nbsp; ')}</div><div class="xwp">${para}</div></div>`;
  } else if (c) {
    h += `<div class="keep"><hr class="xhr">${head('Writing', QN('-'), AUTO_TXT.w, MK.w)}<div class="xwl">(${(c.words || []).slice(0, 10).map(esc).join(' – ')})</div>`;
    h += ka ? `<div class="kmodel">${A(esc(c.model || ''))}</div><div class="k">${A('Marking: vocabulary &amp; language accuracy (3) · punctuation (1) · coherence &amp; sequence of ideas (2) · relevance to the topic (2).')}</div>` : '<div class="xdl"></div>'.repeat(5);
    h += '</div>';
  }
  if (!ka) h += `<div class="endsig xsig">My best wishes${m.teacher ? `<br>Teacher ${esc(m.teacher)}` : ''}</div>`;
  if (ka) {
    h += '<div style="margin-top:10px">';
    autoKeyRows().forEach(([title, letters, off], qi) => { h += `<div class="keep">${qi ? '' : '<div class="s-sub">Quick key (for the auto-correction system):</div>'}<div class="k"><b>${esc(title)}</b></div><table class="ak"><tr>${letters.map((_, i) => `<td>${i + 1 + (off || 0)}</td>`).join('')}</tr><tr>${letters.map((l) => `<td>${A(l)}</td>`).join('')}</tr></table></div>`; });
    h += '</div>';
  }
  return h;
}



// ===== حذف سؤال / إضافة سؤال + تنبيه المجموع (الرياضيات والعلوم ولغتي) =====
function qListOf(sec) {
  if (EXAM && !isMathF(EXAM) && !isPEnF(EXAM) && ['grammar', 'vocab', 'spelling'].includes(sec) && Array.isArray(EXAM[sec])) return { arr: EXAM[sec], pt: null, eng: true };
  if (!EXAM || !isMathF(EXAM)) return null;
  if (isArF(EXAM) || isScF(EXAM)) { const m = /^q(\d+)p(\d+)$/.exec(sec); if (!m) return null; const pt = (isArF(EXAM) ? EXAM.ar : EXAM.sc).Q[+m[1]]?.parts[+m[2]]; return pt && pt.kind !== 'diag' ? { arr: pt.items, pt } : null; }
  return Array.isArray(EXAM[sec]) ? { arr: EXAM[sec], pt: null } : null;
}
const qCanEdit = (sec) => { try { return !!qListOf(sec); } catch { return false; } };
const qAllItems = (f) => (isArF(f) || isScF(f)) ? (isArF(f) ? f.ar : f.sc).Q.flatMap((q) => q.parts.flatMap((pt) => pt.items)) : [...f.mcq, ...(f.mt || []), ...f.tf, ...f.essay];
const qSum = (f) => Math.round(qAllItems(f).reduce((a, x) => a + (+x.mk || 0), 0) * 100) / 100;
const qFmt = (n) => ARD(String(n).replace('.', '٫'));
const Q_KN = { mcq: 'اختيار من متعدد', do: 'افعل كما هو مطلوب', match: 'توصيل', picture: 'صورة وكلمة', odd: 'الكلمة المختلفة' };
const Q_EN = { grammar: 'القواعد', vocab: 'المفردات', spelling: 'الإملاء' };
function qKindPick(sec, kinds) {
  return new Promise((res) => {
    const o = document.getElementById('qKind'); if (o) o.remove();
    const d = document.createElement('div'); d.id = 'qKind'; d.className = 'row'; d.style.cssText = 'gap:6px;margin:8px 0;flex-wrap:wrap;align-items:center';
    d.innerHTML = '<span class="muted">نوع السؤال المُضاف:</span>' + kinds.map((k) => `<button class="btn sec sm" type="button" data-k="${k}">${Q_KN[k] || k}</button>`).join('') + '<button class="btn sec sm" type="button" data-k="">إلغاء</button>';
    const h = document.querySelector('#sec-' + sec + ' h2'); if (!h) return res(null); h.after(d);
    d.onclick = (e) => { const b = e.target.closest('[data-k]'); if (!b) return; d.remove(); res(b.dataset.k || null); };
  });
}
function qTotBannerEn() {
  const cnt = { grammar: EXAM.grammar.length, vocab: EXAM.vocab.length, spelling: EXAM.spelling.length };
  if (!EXAM.cnt0) EXAM.cnt0 = cnt;
  const old = document.getElementById('qTot'); if (old) old.remove();
  const ch = Object.keys(Q_EN).filter((k) => cnt[k] !== EXAM.cnt0[k]); if (!ch.length) return;
  const d = document.createElement('div'); d.id = 'qTot'; d.className = 'mcsum no'; d.style.cssText = 'margin-bottom:10px;display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap';
  d.innerHTML = `<span><i class="fas fa-triangle-exclamation"></i> تغيّر عدد الأسئلة: ${ch.map((k) => `${Q_EN[k]} ${qFmt(cnt[k])} بدل ${qFmt(EXAM.cnt0[k])}`).join('، ')}. درجات الأقسام المطبوعة ثابتة، فقد لا يطابق مجموع الدرجات ما هو مطلوب. تأكد أن ذلك مقصود.</span><button class="btn sec sm" id="qTotOk" type="button">اعتبر هذا العدد صحيحًا</button>`;
  $('edBody').prepend(d); $('qTotOk').onclick = () => { EXAM.cnt0 = cnt; saveDraft(); renderEditor(); };
}
function qTotBanner() {
  if (EXAM && !isMathF(EXAM) && !isPEnF(EXAM) && EXAM.grammar) return qTotBannerEn();
  if (!EXAM || !isMathF(EXAM)) return;
  const cur = qSum(EXAM); if (EXAM.tot0 == null) EXAM.tot0 = cur;
  const old = document.getElementById('qTot'); if (old) old.remove();
  const d0 = Math.round((cur - EXAM.tot0) * 100) / 100; if (!d0) return;
  const d = document.createElement('div'); d.id = 'qTot'; d.className = 'mcsum no'; d.style.cssText = 'margin-bottom:10px;display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap';
  d.innerHTML = `<span><i class="fas fa-triangle-exclamation"></i> مجموع الدرجات الآن ${qFmt(cur)} بدل ${qFmt(EXAM.tot0)} (${d0 > 0 ? 'زاد' : 'نقص'} ${qFmt(Math.abs(d0))}). يمكنك توزيع ${d0 < 0 ? 'الدرجات الناقصة' : 'الدرجات الزائدة'} على أسئلة أخرى لإبقاء المجموع كما هو.</span><span style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn sm" id="qTotDist" type="button">وزّع الدرجات</button><button class="btn sec sm" id="qTotOk" type="button">اعتبر هذا المجموع صحيحًا</button></span>`;
  $('edBody').prepend(d); $('qTotOk').onclick = () => { EXAM.tot0 = cur; QD_OPEN = false; saveDraft(); renderEditor(); };
  $('qTotDist').onclick = () => { QD_OPEN = !QD_OPEN; renderEditor(); };
  if (QD_OPEN) qDistPanel(d);
}
// ===== توزيع الدرجات بعد حذف سؤال أو إضافته =====
let QD_OPEN = false;
const qIsEss = (it) => it.kind === 'essay' || (Array.isArray(it.steps) && it.steps.length > 0);
function qMarkTargets() {
  const strip = (x) => String(x == null ? '' : x).replace(/<[^>]*>/g, '').replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '$1/$2').replace(/\s+/g, ' ').trim();
  const lab = (it) => { const t = strip(it.stem || it.s || it.q || (it.a ? it.a + ' ← ' + (it.b || '') : '') || it.title || (Array.isArray(it.items) ? it.items[0] : '') || it.lesson || it.kind); return t.length > 46 ? t.slice(0, 46) + '…' : t; };
  const out = [];
  if (isArF(EXAM) || isScF(EXAM)) { (isArF(EXAM) ? EXAM.ar : EXAM.sc).Q.forEach((q, qi) => q.parts.forEach((pt) => pt.items.forEach((it, i) => out.push({ g: `${q.t || 'السؤال ' + ARD(qi + 1)}${q.skill ? ' : ' + q.skill : ''}`, n: i + 1, it, t: lab(it) })))); }
  else [['mcq', 'اختيار من متعدد'], ['mt', 'التوصيل'], ['tf', 'صح وخطأ'], ['essay', 'المقالي']].forEach(([k, nm]) => (EXAM[k] || []).forEach((it, i) => out.push({ g: nm, n: i + 1, it, t: lab(it) })));
  return out;
}
function qSetMk(it, v) {
  v = Math.max(0.5, Math.round(v * 2) / 2); it.mk = v;
  if (Array.isArray(it.steps) && it.steps.length) { const n = it.steps.length; const each = Math.floor((v / n) * 2) / 2; it.steps.forEach((x) => { x.mk = each; }); it.steps[n - 1].mk = Math.round((v - each * (n - 1)) * 2) / 2; }
}
function qResyncQ() { if (isArF(EXAM) || isScF(EXAM)) (isArF(EXAM) ? EXAM.ar : EXAM.sc).Q.forEach((q) => { q.mk = Math.round(q.parts.reduce((a, pt) => a + pt.items.reduce((b, x) => b + (+x.mk || 0), 0), 0) * 100) / 100; }); }
function qAutoDist(only) {
  let T = qMarkTargets(); if (only === 'ess') T = T.filter((x) => qIsEss(x.it)); if (!T.length) { toast('لا توجد أسئلة مناسبة لهذا التوزيع.', 3500); return; }
  let rem = Math.round((EXAM.tot0 - qSum(EXAM)) * 2) / 2; const sg = rem > 0 ? 1 : -1; let guard = 0, k = 0, stuck = 0;
  while (Math.abs(rem) >= 0.5 && guard++ < 600 && stuck < T.length) { const t = T[k % T.length]; k++; if (sg < 0 && t.it.mk <= 0.5) { stuck++; continue; } stuck = 0; qSetMk(t.it, t.it.mk + 0.5 * sg); rem -= 0.5 * sg; }
  qResyncQ(); saveDraft(); renderEditor();
}
function qDistPanel(banner) {
  const old = document.getElementById('qDist'); if (old) old.remove();
  const rem = Math.round((EXAM.tot0 - qSum(EXAM)) * 100) / 100; const T = qMarkTargets(); const hasEss = T.some((x) => qIsEss(x.it));
  let last = ''; const rows = T.map((x, i) => { const g = x.g !== last ? `<div class="muted" style="margin:8px 0 2px;font-weight:700">${esc(x.g)}</div>` : ''; last = x.g; return `${g}<div style="display:flex;align-items:center;gap:8px;padding:3px 0;border-bottom:1px dashed var(--line2,#ddd)"><span style="flex:1;font-size:13px">${ARD(x.n)}) ${esc(x.t)}</span><button class="btn sec sm" type="button" data-qd="${i}" data-d="-0.5" aria-label="نقص نصف درجة">−</button><b style="min-width:44px;text-align:center">${qFmt(x.it.mk)}</b><button class="btn sec sm" type="button" data-qd="${i}" data-d="0.5" aria-label="زيادة نصف درجة">+</button></div>`; }).join('');
  const d = document.createElement('div'); d.id = 'qDist'; d.className = 'card'; d.style.cssText = 'margin-bottom:10px;padding:12px';
  d.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><b>توزيع الدرجات</b><span id="qDrem" class="tag" style="font-weight:700">${rem === 0 ? 'تم التوزيع كاملًا ✓' : (rem > 0 ? 'المتبقي للتوزيع: ' : 'الزائد عن المجموع: ') + mDeg(Math.abs(rem))}</span></div>
    <div class="muted" style="margin:6px 0">اختر توزيعًا تلقائيًا، أو غيّر درجة كل سؤال بنصف درجة (٠٫٥) من الأزرار.</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px"><button class="btn sm" type="button" id="qdAll">وزّع بالتساوي على كل الأسئلة</button>${hasEss ? '<button class="btn sm" type="button" id="qdEss">ضعها على الأسئلة المقالية</button>' : ''}<button class="btn sec sm" type="button" id="qdClose">إغلاق</button></div>
    <div style="max-height:320px;overflow:auto">${rows}</div>`;
  banner.after(d);
  d.querySelector('#qdAll').onclick = () => qAutoDist('all'); const e = d.querySelector('#qdEss'); if (e) e.onclick = () => qAutoDist('ess');
  d.querySelector('#qdClose').onclick = () => { QD_OPEN = false; renderEditor(); };
  d.onclick = (ev) => { const b = ev.target.closest('[data-qd]'); if (!b) return; const x = T[+b.dataset.qd]; if (!x) return; const nv = x.it.mk + +b.dataset.d; if (nv < 0.5) return; qSetMk(x.it, nv); qResyncQ(); saveDraft(); const sc = d.querySelector('div[style*="max-height"]').scrollTop; const bn = document.getElementById('qTot'); if (qSum(EXAM) === EXAM.tot0) { QD_OPEN = false; renderEditor(); return; } qDistPanel(bn); const l = document.querySelector('#qDist div[style*="max-height"]'); if (l) l.scrollTop = sc; };
}
function qFix(sec, L) {
  if (L.pt) { if (L.pt.kind === 'match') L.pt.perm = scPerm(L.arr.length); if (L.pt.kind === 'term') L.pt.bank = shuffle(L.arr.map((x) => x.answer).filter(Boolean)); }
  else if (sec === 'mt') { EXAM.mperm = null; mMatchPerm(EXAM); }
}
function qDel(sec, i) {
  const L = qListOf(sec); if (!L || !L.arr[i]) return;
  if (L.arr.length < 2) { toast('لا يمكن حذف آخر سؤال في القسم — استبدله بزر ↻ أو أضف سؤالًا أولًا.', 4500); return; }
  if (!confirm('حذف هذا السؤال؟ سيتغيّر مجموع الدرجات.')) return;
  L.arr.splice(i, 1); qFix(sec, L); qResyncQ(); patApply(EXAM, true); saveDraft(); renderEditor();
}
async function qAdd(sec) {
  const L = qListOf(sec); if (!L || !L.arr.length) return;
  let src = L.arr.length - 1;
  if (L.eng && sec !== 'spelling') { const kinds = [...new Set(L.arr.map((x) => x.kind))]; if (kinds.length > 1) { const k = await qKindPick(sec, kinds); if (!k) return; src = L.arr.map((x) => x.kind).lastIndexOf(k); } }
  const c = JSON.parse(JSON.stringify(L.arr[src])); c.warn = false; c.why = ''; delete c.pic; delete c.picName; delete c.gok;
  if (c.kind === 'picture') { c.img = ''; c.lib = false; }
  const before = JSON.stringify(c); const at = L.eng ? src + 1 : L.arr.length; L.arr.splice(at, 0, c); qFix(sec, L);
  renderEditor(); // يظهر السؤال الجديد فوراً مع شريط التقدّم
  await regen(sec, at);
  const L2 = qListOf(sec);
  if (L2 && L2.arr[at] && JSON.stringify(L2.arr[at]) === before) { L2.arr.splice(at, 1); qFix(sec, L2); saveDraft(); renderEditor(); toast('تعذّر توليد السؤال الجديد، لم يُضَف.', 4500); }
}

// ----- التحرير -----
function mathEditor() {
  const tg = (it) => `<span class="tag" title="${esc(it.obj)}"><b>ف${ARD(it.ch)}</b> · ${esc(it.lesson)} · ${MLVN[it.lv]}${it.mk > 1 ? ` · ${ARD(it.mk)} درجات` : ''}${it.why ? `<em class="why">${esc(it.why)}</em>` : ''}</span>`;
  const ar = (path, val, ph = '') => `<input type="text" dir="rtl" data-p="${path}" value="${esc(val)}" placeholder="${esc(ph)}">`;
  const pvw = (s) => `<div class="mpv">${mHTML(s)}</div>`;
  let h = `<div class="hint" style="margin-bottom:10px">اكتب الكسر هكذا: <bdi dir="ltr">\\frac{١}{٢}</bdi> ، والأس: <bdi dir="ltr">س^٢</bdi> ، والعدد السالب: <bdi dir="ltr">-٥</bdi> — وتظهر المعاينة تحت كل حقل.</div>`;
  const cu = cuOf(EXAM.meta); h += cuMark(cu, 'mcq'); let s1 = '';
  EXAM.mcq.forEach((it, i) => {
    const gj = (path, g, lab) => `<div><div class="gpv">${gSVG(g, { w: gWide(g) ? 240 : 150 })}</div>${lab ? `<b>${lab}</b>` : ''}<details><summary class="muted">تعديل الرسم</summary><textarea dir="ltr" rows="4" data-gjson="${path}" style="width:220px;font:11px monospace">${esc(JSON.stringify(g))}</textarea></details></div>`;
    s1 += `<div class="it${it.warn ? ' warn' : ''}" data-sec="mcq" data-i="${i}"><div class="it-h">${tg(it)}${it.gok ? '<span class="tag" style="color:var(--acc)">✓ الإجابة محسوبة من الرسم</span>' : ''}${rbtn('mcq', i)}</div><div class="row" style="gap:6px;align-items:flex-start"><b>${ARD(i + 1)}/</b><div style="flex:1">${ar(`mcq.${i}.q`, it.q)}${pvw(it.q)}</div></div>
      ${it.g ? `<div class="mgp">${gj(`mcq.${i}.g`, it.g)}</div>` : ''}${it.og ? `<div class="mgp">${it.og.map((g, j) => gj(`mcq.${i}.og.${j}`, g, MLET[j] + ')')).join('')}</div>` : ''}
      <div class="opts">${it.options.map((o, j) => `<label class="opt${it.ans === j ? ' ok' : ''}"><input type="radio" name="mq${i}" data-ans="mcq.${i}" value="${j}"${it.ans === j ? ' checked' : ''} title="الإجابة الصحيحة"><span class="muted">${MLET[j]})</span><input type="text" dir="rtl" data-p="mcq.${i}.options.${j}" value="${esc(o)}"></label>`).join('')}</div></div>`;
  });
  h += secCard('mcq', (cu && !isPrimF(EXAM) && EXAM.mcq.length ? mQName(EXAM, 'mcq') : 'السؤال الأول') + ' — اختر الإجابة الصحيحة', ARD(EXAM.mcq.length), s1 || '<div class="muted">لم يُولَّد — اضغط «↻ القسم».</div>');
  h += cuMark(cu, 'mt');
  if ((EXAM.mt || []).length) {
    let sm = '';
    EXAM.mt.forEach((it, i) => {
      sm += `<div class="it${it.warn ? ' warn' : ''}" data-sec="mt" data-i="${i}"><div class="it-h">${tg(it)}<span class="tag">الإجابة: ${mMatchLet(EXAM, i)}</span>${rbtn('mt', i)}</div><div class="row" style="gap:8px;align-items:flex-start"><b>${ARD(i + 1)}-</b><label class="f" style="flex:1">العمود (أ)${ar(`mt.${i}.a`, it.a)}${pvw(it.a)}</label><label class="f" style="flex:1">ما يناسبه في العمود (ب)${ar(`mt.${i}.b`, it.b)}${pvw(it.b)}</label></div></div>`;
    });
    h += secCard('mt', mQName(EXAM, 'mt') + ' — التوصيل', ARD(EXAM.mt.length), sm);
  }
  h += cuMark(cu, 'tf'); let s2 = '';
  EXAM.tf.forEach((it, i) => {
    s2 += `<div class="it${it.warn ? ' warn' : ''}" data-sec="tf" data-i="${i}"><div class="it-h">${tg(it)}${rbtn('tf', i)}</div><div class="row" style="gap:6px;align-items:flex-start"><b>${ARD(i + 1)}-</b><div style="flex:1">${ar(`tf.${i}.s`, it.s)}${pvw(it.s)}</div>
      <div class="seg tfseg" data-mtf="${i}"><button data-v="1"${it.ans ? ' class="on"' : ''}>✓ صح</button><button data-v="0"${!it.ans ? ' class="on"' : ''}>✗ خطأ</button></div></div>
      ${it.ans ? '' : `<label class="f" style="margin-top:6px">التصويب (يظهر في نموذج الإجابة)${ar(`tf.${i}.fix`, it.fix)}</label>`}</div>`;
  });
  if (EXAM.tf.length || !EXAM.bp || !EXAM.bp.custom) h += secCard('tf', mQName(EXAM, 'tf') + ' — صح أم خطأ', ARD(EXAM.tf.length), s2 || '<div class="muted">لم يُولَّد — اضغط «↻ القسم».</div>');
  h += cuMark(cu, 'essay'); let s3 = '';
  EXAM.essay.forEach((it, i) => {
    if (it.ct) { s3 += `<div class="it" data-sec="essay" data-i="${i}"><div class="it-h">${tg(it)}<span class="tag" style="color:var(--acc)">✓ الأداة رسمت الشكل وحسبت جوابه</span>${rbtn('essay', i)}</div><div class="row" style="gap:10px;align-items:flex-start"><div style="flex:0 0 150px">${gSVG(it.g, { w: 130 })}</div><div style="flex:1"><label class="f">نص السؤال${ar(`essay.${i}.q`, it.q)}</label>${pvw(it.q)}${it.steps.map((x, j) => `<div style="margin-top:4px">${ar(`essay.${i}.steps.${j}.t`, x.t)}${pvw(x.t)}</div>`).join('')}</div></div></div>`; return; }
    if (it.kind === 'gfill') { s3 += `<div class="it" data-sec="essay" data-i="${i}"><div class="it-h">${tg(it)}<span class="tag" style="color:var(--acc)">✓ رسم وإجابات محسوبة</span>${rbtn('essay', i)}</div><div class="row" style="gap:10px;align-items:flex-start"><div style="flex:0 0 150px">${gSVG(it.g, { w: 130 })}</div><div style="flex:1">${it.fl.map((x, j) => `<div class="row" style="gap:6px;margin-top:4px"><div style="flex:1">${ar(`essay.${i}.fl.${j}.t`, x.t)}</div><div style="width:120px">${ar(`essay.${i}.fl.${j}.a`, x.a)}</div></div>`).join('')}</div></div></div>`; return; }
    if (it.kind === 'fill') { s3 += `<div class="it${it.warn ? ' warn' : ''}" data-sec="essay" data-i="${i}"><div class="it-h">${tg(it)}${rbtn('essay', i)}</div><label class="f">أكمل (الفراغ = ..........)${ar(`essay.${i}.q`, it.q)}${pvw(it.q)}</label><label class="f" style="margin-top:6px">الإجابة${ar(`essay.${i}.answer`, it.answer)}</label></div>`; return; }
    if (it.kind === 'calc') { s3 += `<div class="it" data-sec="essay" data-i="${i}"><div class="it-h">${tg(it)}<span class="tag" style="color:var(--acc)">✓ الإجابة محسوبة</span>${rbtn('essay', i)}</div><div class="row" style="gap:8px;align-items:center;direction:ltr;justify-content:flex-end"><input type="number" min="0" style="width:80px" data-calc="${i}.a" value="${it.a}"> <b>${it.op === '+' ? '+' : '−'}</b> <input type="number" min="0" style="width:80px" data-calc="${i}.b" value="${it.b}"> <b>= ${ARD(it.answer)}</b></div></div>`; return; }
    if (it.kind === 'word') { s3 += `<div class="it${it.warn ? ' warn' : ''}" data-sec="essay" data-i="${i}"><div class="it-h">${tg(it)}${it.gok ? '<span class="tag" style="color:var(--acc)">✓ الإجابة محسوبة</span>' : ''}${rbtn('essay', i)}</div><label class="f">نص المسألة${ar(`essay.${i}.q`, it.q)}</label><div class="row" style="gap:8px;align-items:center;margin-top:6px;direction:ltr;justify-content:flex-end"><input type="number" min="0" style="width:80px" data-calc="${i}.a" value="${it.a}"> <select data-calc="${i}.op"><option value="+"${it.op === '+' ? ' selected' : ''}>+</option><option value="-"${it.op === '-' ? ' selected' : ''}>−</option></select> <input type="number" min="0" style="width:80px" data-calc="${i}.b" value="${it.b}"> <b>= ${ARD(it.answer ?? '')}</b></div></div>`; return; }
    s3 += `<div class="it${it.warn ? ' warn' : ''}" data-sec="essay" data-i="${i}"><div class="it-h">${tg(it)}${rbtn('essay', i)}</div>
      <label class="f">( ${MLET[i] || ARD(i + 1)} ) نص السؤال${ar(`essay.${i}.q`, it.q)}</label>
      ${it.ex.map((x, j) => `<label class="f" style="margin-top:6px">السطر الرياضي ${ARD(j + 1)}${ar(`essay.${i}.ex.${j}`, x)}${pvw(x)}</label>`).join('')}
      <div class="sub" style="margin-top:8px">خطوات الحل (نموذج الإجابة)</div>
      ${it.steps.map((x, j) => `<div class="row" style="gap:6px;margin-top:4px"><div style="flex:1">${ar(`essay.${i}.steps.${j}.t`, x.t)}</div><input type="number" step="0.5" min="0" style="width:74px" data-num="essay.${i}.steps.${j}.mk" value="${x.mk}"></div>`).join('')}
      <label class="switch" style="margin-top:8px"><input type="checkbox" data-nl="${i}"${it.nl ? ' checked' : ''}><span class="tg"></span><span>إضافة خط أعداد للتمثيل</span></label></div>`;
  });
  if (EXAM.essay.length || !EXAM.bp || !EXAM.bp.custom) h += secCard('essay', isPrimF(EXAM) ? 'أكمل · الجمع والطرح · المسألة اللفظية' : ctOn() ? 'السؤال الثاني (التمثيلات) والسؤال الرابع (المقالي)' : (mSecOrder(EXAM).includes('essay') ? mQName(EXAM, 'essay') + ' — أسئلة مقالية' : mQName(EXAM, 'gf') + ' — أكمل مع رسم'), ARD(EXAM.essay.reduce((a, x) => a + x.mk, 0)), s3 || '<div class="muted">لم يُولَّد — اضغط «↻ القسم».</div>');
  if (cu) h = isPrimF(EXAM) ? h.replace(/\u0001\w+\u0001/g, '') : cuSortH(EXAM, h);
  $('edBody').innerHTML = h;
  mathCoverage();
}
function mathCoverage() {
  if (isArF(EXAM)) return arCoverage();
  if (isScF(EXAM)) return scCoverage();
  const f = EXAM; const s = MATH_SPECS[mspecKey(f.meta)]; const chs = s ? s.chapters.filter((c) => f.meta.chs.includes(c.n)) : [];
  const all = [...f.mcq, ...f.tf, ...f.essay, ...(f.mt || [])]; const act = {};
  all.forEach((it) => { const k = it.ch + it.lv; act[k] = (act[k] || 0) + it.mk; });
  const req = {}; (f.bp && f.bp.cells || []).forEach((x) => { req[x.ch + x.lv] = x.req; });
  const warn = all.filter((x) => x.warn).length;
  let h = `<h2>جدول المواصفات <span class="muted" style="font-size:12px">المطلوب ← المحقق</span></h2><table class="cov"><tr><th>الفصل</th>${MLV.map((l) => `<th>${MLVN[l]}</th>`).join('')}<th>المجموع</th></tr>`;
  chs.forEach((c) => {
    const tr = MLV.reduce((a, l) => a + (req[c.n + l] || 0), 0); const ta = MLV.reduce((a, l) => a + (act[c.n + l] || 0), 0);
    h += `<tr><td title="${esc(c.title)}">ف${ARD(c.n)}</td>${MLV.map((l) => `<td>${ARD((req[c.n + l] || 0).toFixed(1)).replace('.', '٫')} ← <b>${ARD(act[c.n + l] || 0)}</b></td>`).join('')}<td>${ARD(tr.toFixed(1)).replace('.', '٫')} ← <b>${ARD(ta)}</b></td></tr>`;
  });
  h += `</table><div class="muted" style="margin-top:8px">المجموع: <b>${ARD(all.reduce((a, x) => a + x.mk, 0))}</b> درجة · ${ARD(all.length)} فقرة${warn ? ` · <span style="color:var(--pen)">${ARD(warn)} للمراجعة</span>` : ''}</div>`;
  $('coverage').innerHTML = h;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-mtf] button'); if (!b || !EXAM || !isMathF(EXAM)) return;
  const i = +b.parentElement.dataset.mtf; EXAM.tf[i].ans = b.dataset.v === '1'; EXAM.tf[i].warn = false; saveDraft(); renderEditor();
});
document.addEventListener('change', (e) => {
  const el = e.target; if (!EXAM || !isMathF(EXAM)) return;
  if (el.dataset.calc) { // تعديل أعداد الجمع والطرح أو المسألة: يُعاد حساب الناتج
    const [i, f] = el.dataset.calc.split('.'); const it = EXAM.essay[+i]; it[f] = f === 'op' ? el.value : Math.max(0, Math.round(+el.value || 0));
    if (it.kind === 'calc') { if (it.op === '-' && it.b > it.a) [it.a, it.b] = [it.b, it.a]; it.answer = it.op === '+' ? it.a + it.b : it.a - it.b; } else EXAM.essay[+i] = primWordFix(it);
    saveDraft(); renderEditor(); return;
  }
  if (el.dataset.num) { setPath(el.dataset.num, Math.max(0, +el.value || 0)); saveDraft(); }
  if (el.dataset.nl != null) { EXAM.essay[+el.dataset.nl].nl = el.checked; saveDraft(); }
});
document.addEventListener('input', (e) => { // تعديل وصف الرسم يدوياً: يُرسم فوراً ويُعاد التحقق من الإجابة
  const el = e.target; if (!EXAM || !isMathF(EXAM) || !el.dataset.gjson) return;
  let g = null; try { g = gClean(JSON.parse(el.value)); } catch {}
  el.style.borderColor = g ? '' : '#d1342b'; if (!g) return;
  setPath(el.dataset.gjson, g); const box = el.closest('details').parentElement.querySelector('.gpv'); if (box) box.innerHTML = gSVG(g, { w: gWide(g) ? 240 : 150 });
  const it = EXAM.mcq[+el.dataset.gjson.split('.')[1]]; if (it) { gApplyVerify(it); }
  clearTimeout(document._sv); document._sv = setTimeout(() => { saveDraft(); mathCoverage(); }, 500);
});
document.addEventListener('input', (e) => { // معاينة فورية للنص الرياضي تحت الحقل
  const el = e.target; if (!EXAM || !isMathF(EXAM) || !el.dataset.p) return;
  const pv = el.nextElementSibling; if (pv && pv.classList.contains('mpv')) pv.innerHTML = mHTML(el.value);
});

// ----- الورقة -----
const hasAr = (s) => /[؀-ۿ]/.test(s || '') && !/[A-Za-z]/.test(s || ''); // عربي خالص (لا كلمة إنجليزية في ورقة عربية)
const mDir = (m) => dirPhrase(dirCity(m.directorate), 'math') || 'إدارة التعليم في ..................';
function mathHeaderHTML(m, ka) {
  if (coverAny()) return ka ? '<div class="mkey">نموذج الإجابة</div>' : coverHTML();
  const s = MATH_SPECS[mspecKey(m)] || {}; const yr = ARD(String(m.year || '').trim());
  const tm = perOf(m) ? perTimeAr(m) : hasAr(m.time) ? m.time : 'ساعتان ونصف';
  return `${ka ? '<div class="mkey">نموذج الإجابة</div>' : ''}<table class="mh"><tr>
  <td style="width:36%">المملكة العربية السعودية<br>وزارة التعليم<br>${esc(mDir(m))}<br>${hasAr(m.school) ? esc(m.school) : 'مدرسة ..................'}</td>
  <td class="c" style="width:28%"><img src="${LOGO}" alt="" style="height:58px"></td>
  <td style="width:36%">الصف : ${esc(s.grade || '')}<br>المادة : رياضيات<br>الزمن : ${esc(tm)}<br>التاريخ : &nbsp;&nbsp; / &nbsp;&nbsp; / ${yr}هـ</td></tr>
  <tr><td colspan="3" class="c">${perOf(m) ? `اختبار ${perName(m)} – الفصل الدراسي ${m.term === '2' ? 'الثاني' : 'الأول'} للعام الدراسي ${yr}هـ` : `اختبار نهائي الفصل الدراسي ${m.term === '2' ? 'الثاني' : 'الأول'} ( ${roundAr(m)} ) للعام الدراسي ${yr}هـ${isAltM(m) ? ' — الاختبار البديل' : ''}`}</td></tr></table>
  ${perOf(m) ? perStuHTML(m) : `<table class="mh mg"><tr><td class="c">الدرجة رقمًا</td><td class="c">${ARD(perTot(m))}</td><td class="c">الدرجة كتابة</td><td></td><td class="c">المصحح</td><td></td><td class="c">المراجع</td><td></td></tr>
  <tr><td colspan="4"></td><td class="c">التوقيع</td><td></td><td class="c">التوقيع</td><td></td></tr></table>
  <table class="mh mn"><tr><td style="width:12%">الاسم :</td><td style="width:50%"></td><td style="width:14%">رقم الجلوس :</td><td></td></tr></table>`}`;
}
const mQH = (t, mk) => `<div class="mqh"><span>${t}</span><span class="mmk"><span></span><span>${mk}</span></span></div>`;
const mDeg = (n) => `${ARD(n).replace('.', '٫')} ${n === 1 ? 'درجة' : n === 2 ? 'درجتان' : n <= 10 ? 'درجات' : 'درجة'}`;
function numberLineSVG(sol, txt) { // خط أعداد يناسب أعداد السؤال: −٦…٦ افتراضيًا، ومقياس أوسع (بخطوة ٥ أو ١٠ …) إن كانت الأعداد كبيرة
  const nums = (typeof gNums === 'function' && txt ? gNums(String(txt)) : []).filter((x) => Number.isFinite(x) && Math.abs(x) < 1e5);
  let a = -6; let b = 6; let st = 1;
  if (nums.length && Math.max(...nums.map(Math.abs)) > 12) {
    let lo = Math.min(...nums); let hi = Math.max(...nums); if (lo < 0) { hi = Math.max(hi, -lo); lo = Math.min(lo, -hi); } else if (lo < hi * 0.6) lo = 0; const span = Math.max(hi - lo, 1);
    st = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000].find((x) => span / x <= 10) || 1000;
    a = lo === 0 ? 0 : Math.floor((lo - span * 0.12) / st) * st; b = hi === 0 ? 0 : Math.ceil((hi + span * 0.12) / st) * st;
  }
  const n = Math.round((b - a) / st); const u = Math.max(26, Math.min(54, 520 / n)); const W = n * u + 40; const X = (x) => 20 + ((x - a) / st) * u;
  let g = `<line x1="4" y1="22" x2="${W - 4}" y2="22" stroke="#000" stroke-width="1.3"/><path d="M4 22 l8 -4 v8z M${W - 4} 22 l-8 -4 v8z"/>`;
  for (let k = 0; k <= n; k++) { const x = a + k * st; g += `<line x1="${X(x)}" y1="16" x2="${X(x)}" y2="28" stroke="#000"/><text x="${X(x)}" y="44" font-size="12" text-anchor="middle" font-family="Arial" style="direction:ltr;unicode-bidi:isolate">${x < 0 ? '−' + ARD(-x) : ARD(x)}</text>`; }
  return `<svg width="${W}" height="50" viewBox="0 0 ${W} 50" style="direction:ltr;max-width:100%">${g}</svg>`;
}
function mathBody(ka) {
  if (isEctF(EXAM)) return ectBody(ka);
  if (isArF(EXAM)) return arBody(ka);
  if (isScF(EXAM)) return scBody(ka);
  if (isPrimF(EXAM)) return mathBodyP(ka);
  if (ctOn()) return ctBody(ka);
  const m = EXAM.meta; let h = (isC23(m) ? `<div class="c23w ${mtOf(m)}">` : '') + mathHeaderHTML(m, ka); const cl = isC23(m) ? '</div>' : '';
  const sumMk = (l) => l.reduce((a, x) => a + x.mk, 0);
  const gs = mtOf(m) === 'c3' ? 0.62 : 1;
  const AUTO = isAutoM(m); const shade = AUTO ? ' ثم ظلّل في ورقة الإجابة' : ''; const cu = cuOf(m); const shq = (k) => (cu ? cuEach(cu, k) : shade);
  h += cuMark(cu, 'mcq') + mQH(`${cu && EXAM.mcq.length ? mQName(EXAM, 'mcq') : 'السؤال الأول'} / اختر الإجابة الصحيحة لكل مما يلي${shq('mcq')} :`, mDeg(sumMk(EXAM.mcq)));
  EXAM.mcq.forEach((q, i) => {
    const long = !q.og && q.options.some((o) => mText(o).length > 22);
    h += q.g ? (gWide(q.g) ? `<table class="mq"><tr><td class="st" colspan="4">${ARD(i + 1)}/ ${mHTML(q.q)}<div class="og">${gSVG(q.g, { w: Math.round(gW(q.g) * gs) })}</div></td></tr>` : `<table class="mq"><tr><td class="st" colspan="${long ? 1 : q.g.type === 'sec' ? 2 : 3}">${ARD(i + 1)}/ ${mHTML(q.q)}</td><td class="gc"${!long && q.g.type === 'sec' ? ' colspan="2"' : ''}>${gSVG(q.g, { w: Math.round(gW(q.g) * gs) })}</td></tr>`) : `<table class="mq"><tr><td class="st" colspan="${long ? 2 : 4}">${ARD(i + 1)}/ ${mHTML(q.q)}</td></tr>`;
    const cell = (j) => `<td class="o${ka && q.ans === j ? ' ok' : ''}"><b class="ol" style="unicode-bidi:isolate;direction:rtl">${MLET[j]})</b> <span class="oc" style="unicode-bidi:isolate">${mHTML(q.options[j])}</span>${q.og ? `<div class="og">${gSVG(q.og[j], { w: Math.round(gWo(q.og[j]) * gs) })}</div>` : ''}</td>`;
    h += long ? `<tr>${cell(0)}${cell(1)}</tr><tr>${cell(2)}${cell(3)}</tr>` : `<tr>${[0, 1, 2, 3].map(cell).join('')}</tr>`;
    h += '</table>';
  });
  h += cuMark(cu, 'mt');
  if ((EXAM.mt || []).length) {
    const pm = mMatchPerm(EXAM);
    h += mQH(`${mQName(EXAM, 'mt')} / اختر من العمود ( أ ) ما يناسبه من العمود ( ب )${shq('mt')} :`, mDeg(sumMk(EXAM.mt)));
    h += `<table class="mmt"><tr><th class="n">م</th><th>العمود ( أ )</th><th class="a">الإجابة</th><th class="n">الحرف</th><th>العمود ( ب )</th></tr>${EXAM.mt.map((x, i) => `<tr><td class="n">${ARD(i + 1)}</td><td>${mHTML(x.a)}</td><td class="a${ka ? ' mka' : ''}">${ka ? mMatchLet(EXAM, i) : ''}</td><td class="n">${MT_LET[i]}</td><td>${mHTML(EXAM.mt[pm[i]].b)}</td></tr>`).join('')}</table>`;
  }
  const tfW = mtOf(m) === 'a2'; const tfP = tfW || isC23(m);
  if (mtOf(m) === 'c3') h += '<div class="keypage pgb"></div>'; h += cuMark(cu, 'tf');
  if (EXAM.tf.length) {
  h += mQH(tfW ? `${mQName(EXAM, 'tf')} / ضع كلمة ( صح ) أو ( خطأ ) أمام كل عبارة مما يلي${shade} :` : `${mQName(EXAM, 'tf')} / ضع علامة ( ✓ ) أمام العبارة الصحيحة وعلامة ( ✗ ) أمام العبارة الخاطئة${shq('tf')} :`, mDeg(sumMk(EXAM.tf)));
  h += `<table class="mtf">${EXAM.tf.map((t, i) => `<tr><td class="n">${ARD(i + 1)}-</td><td>${mHTML(t.s)}${ka && !t.ans && t.fix ? ` <span class="mka">( الصواب: ${mHTML(t.fix)} )</span>` : ''}</td><td class="a${ka ? ' mka' : ''}"${tfW ? ' style="width:86px;font-size:12pt"' : ''}>${ka ? (tfW ? (t.ans ? 'صح' : 'خطأ') : (t.ans ? '✓' : '✗')) : tfP ? '(&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;)' : ''}</td></tr>`).join('')}</table>`;
  }
  if (mtOf(m) === 'c2') {
    h += '<div class="keypage pgb"></div>';
    const base = mSecOrder(EXAM).indexOf('essay');
    for (let g = 0; g * 2 < EXAM.essay.length; g++) {
      const part = EXAM.essay.slice(g * 2, g * 2 + 2);
      h += mQH(`السؤال ${AR_ORDS[base + g] || ''} / أجب عن الأسئلة التالية :`, mDeg(sumMk(part)));
      part.forEach((e, k) => {
        h += `<div class="mes c2"><div class="t"><span class="nb2">${ARD(g * 2 + k + 1)}</span> ${mHTML(e.q)} <small>( ${mDeg(e.mk)} )</small></div>${e.ex.length ? `<div class="ex">${e.ex.map(mHTML).join('<br>')}</div>` : ''}`;
        h += ka ? `<div class="mka st">${e.steps.map((x) => `${mHTML(x.t)} ← ${ARD(x.mk).replace('.', '٫')} ${x.mk === 1 ? 'درجة' : ''}`).join('<br>')}</div>` : `<div class="dl"><i></i><i></i><i></i></div>`;
        if (e.nl) h += `<div class="c">${numberLineSVG(null, e.q + ' ' + (e.ex || []).join(' '))}</div>`;
        h += '</div>';
      });
    }
    h += '<div class="mend">انتهت الأسئلة &nbsp;&nbsp; مع تمنياتي لكم بالتوفيق والنجاح' + (m.teacher && hasAr(m.teacher) ? `<br>المعلم: ${esc(m.teacher)}` : '') + '</div>';
    if (ka) h += mathReference();
    return h + cl;
  }
  const ESG = EXAM.essay.filter((x) => x.kind === 'gfill'); const ESP = EXAM.essay.filter((x) => x.kind !== 'gfill');
  if (ESG.length) {
    h += mQH(`${mQName(EXAM, 'gf')} / من الرسم أكمل الفراغات${shade} :`, mDeg(sumMk(ESG)));
    ESG.forEach((e, i) => {
      h += `<div class="mes gfq"><div class="t">( ${MLET[i] || ARD(i + 1)} ) ${mHTML(e.q)} <small>( ${mDeg(e.mk)} )</small></div><div class="gfx"><div class="gr">${gSVG(e.g, { w: 190 })}</div><div class="bl">${e.fl.map((x, j) => `<div><b>${ARD(j + 1)}-</b> ${gfLine(x, ka)}</div>`).join('')}</div></div></div>`;
    });
  }
  h += cuMark(cu, 'essay');
  if (ESP.length) {
  h += mQH(`${mQName(EXAM, 'essay')} / أجب عمّا يلي :`, mDeg(sumMk(ESP)));
  if (mtOf(m) === 'c3') h += '<div class="mgrid">';
  ESP.forEach((e, i) => {
    h += `<div class="mes"><div class="t">${ESP.length > 1 ? `( ${MLET[i] || ARD(i + 1)} ) ` : ''}${mHTML(e.q)} <small>( ${mDeg(e.mk)} )</small></div>${e.ex.length ? `<div class="ex">${e.ex.map(mHTML).join('<br>')}</div>` : ''}`;
    if (ka) h += `<div class="mka st">${e.steps.map((s) => `${mHTML(s.t)} ← ${ARD(s.mk).replace('.', '٫')} ${s.mk === 1 ? 'درجة' : ''}`).join('<br>')}</div>`;
    else h += `<div class="sp${e.nl ? ' s' : ''}"></div>`;
    if (e.nl) h += `<div class="c">${numberLineSVG(null, e.q + ' ' + (e.ex || []).join(' '))}</div>`;
    h += '</div>';
  });
  if (mtOf(m) === 'c3') h += '</div>';
  }
  h += cuMark(cu, 'end');
  h += '<div class="mend">انتهت الأسئلة &nbsp;&nbsp; مع تمنياتي لكم بالتوفيق والنجاح' + (m.teacher && hasAr(m.teacher) ? `<br>المعلم: ${esc(m.teacher)}` : '') + '</div>';
  if (cu) h = cuSortH(EXAM, h);
  if (ka) h += mathReference();
  return h + cl;
}
// المرجعية: جدول المواصفات (المطلوب والمحقق) ومصدر كل فقرة (الدرس والصفحة والهدف والمستوى)
function mathReference() {
  const f = EXAM; const s = MATH_SPECS[mspecKey(f.meta)]; const chs = s.chapters.filter((c) => f.meta.chs.includes(c.n));
  const all0 = [...f.mcq.map((x, i) => ({ ...x, no: `${cuOf(f.meta) ? cuQn1(f, 'mcq') : 'س١'} - ${ARD(i + 1)}`, a: `<span style="unicode-bidi:isolate;direction:rtl">${MLET[x.ans]})</span> <span style="unicode-bidi:isolate">${mHTML(x.options[x.ans])}</span>` })), ...(f.mt || []).map((x, i) => ({ ...x, no: `${mQNo(f, 'mt')} - ${ARD(i + 1)}`, a: `${mMatchLet(f, i)}) ${mHTML(x.b)}` })), ...f.tf.map((x, i) => ({ ...x, no: `${isPrimF(f) ? (cuOf(f.meta) ? cuQn1(f, 'tf') : 'س٢') : mQNo(f, 'tf')} - ${ARD(i + 1)}`, a: x.ans ? '✓' : '✗' })), ...f.essay.map((x, i) => ({ ...x, no: isPrimF(f) ? ({ fill: 'أكمل', calc: x.op === '+' ? 'جمع رأسي' : 'طرح رأسي', word: 'مسألة' }[x.kind] || '') + ' ' + ARD(i + 1) : `${mQNo(f, x.kind === 'gfill' ? 'gf' : 'essay')} - ${MLET[x.kind === 'gfill' ? i : i - mGfN(f)] || ARD(i + 1)}`, a: x.kind === 'calc' || x.kind === 'word' ? ARD(`${x.a} ${x.op === '+' ? '+' : '−'} ${x.b} = ${x.answer}`) : mHTML(x.answer ?? '—') }))];
  const all = cuOf(f.meta) ? cuRefSort(f, all0) : all0;
  const act = {}; all.forEach((it) => { act[it.ch + it.lv] = (act[it.ch + it.lv] || 0) + it.mk; });
  const req = {}; (f.bp && f.bp.cells || []).forEach((x) => { req[x.ch + x.lv] = x.req; });
  const fx = (x) => ARD((x || 0).toFixed(2)).replace('.', '٫');
  const per = chs.reduce((a, c) => a + c.periods, 0);
  let h = `<div class="mref keypage"><h3>المرجعية : جدول المواصفات ومصدر كل فقرة</h3>
  <p>المرجع: ${s.book ? esc(s.book) + '، و' : ''}جدول مواصفات رياضيات ${esc(s.grade)} للفصل الدراسي ${f.meta.term === '2' ? 'الثاني' : 'الأول'} (${ARD(per)} حصة). ${cuOf(f.meta) ? cuRefTxt(f.meta.cu) : 'وُزّعت الدرجات الأربعون على الفصول بنسبة حصصها، ثم على مستويات الأهداف بنسبة عددها في كل فصل، مع التقريب إلى أقرب درجة بحيث يبقى المجموع ٤٠.'}</p>
  <table><tr><th rowspan="2">الفصل</th><th rowspan="2">الحصص</th>${MLV.map((l) => `<th colspan="2">${MLVN[l]}</th>`).join('')}<th colspan="2">المجموع</th></tr><tr>${'<th>المطلوب</th><th>المحقق</th>'.repeat(4)}</tr>`;
  const tot = [0, 0, 0, 0, 0, 0, 0, 0];
  chs.forEach((c) => {
    const r = MLV.map((l) => req[c.n + l] || 0); const a = MLV.map((l) => act[c.n + l] || 0);
    r.forEach((v, j) => { tot[j * 2] += v; tot[j * 2 + 1] += a[j]; }); tot[6] += r[0] + r[1] + r[2]; tot[7] += a[0] + a[1] + a[2];
    h += `<tr><td class="r">الفصل ${ARD(c.n)}: ${esc(c.title)}</td><td>${ARD(c.periods)}</td>${r.map((v, j) => `<td>${fx(v)}</td><td><b>${ARD(a[j])}</b></td>`).join('')}<td>${fx(r[0] + r[1] + r[2])}</td><td><b>${ARD(a[0] + a[1] + a[2])}</b></td></tr>`;
  });
  h += `<tr><th>المجموع</th><th>${ARD(per)}</th>${[0, 1, 2, 3].map((j) => `<th>${fx(tot[j * 2])}</th><th>${ARD(tot[j * 2 + 1])}</th>`).join('')}</tr></table>
  <h3>مصدر كل فقرة</h3><table><tr><th>الفقرة</th><th>الإجابة</th><th>الدرجة</th><th>المستوى</th><th>الفصل والدرس</th>${s.book ? '<th>الصفحة</th>' : ''}<th>الهدف (من جدول المواصفات)</th></tr>`;
  all.forEach((it) => { h += `<tr><td style="white-space:nowrap">${it.no}</td><td>${it.a}</td><td>${ARD(it.mk)}</td><td>${MLVN[it.lv]}</td><td class="r">${ARD(it.ch)}-${ARD(it.li + 1)} ${esc(it.lesson)}</td>${s.book ? `<td>${it.page ? ARD(it.page) : ''}</td>` : ''}<td class="r">${esc(it.obj)}</td></tr>`; });
  return h + '</table></div>';
}

// ----- PDF: عبر نافذة الطباعة (تحفظ الخط العربي وترتيبه كما هو) -----
async function mathPrint() {
  // ملف PDF يُبنى مباشرةً بنفس تقسيم المعاينة (صورة لكل صفحة A4 بإطارها): لا نافذة طباعة ولا ترويسة أو تذييل من المتصفح، ويعمل على الجوال
  if (!EXAM) return;
  busyBtns(true); toast('جارٍ تجهيز ملف PDF…', 8000); await scPicNeed(EXAM);
  const wrap = document.createElement('div'); wrap.style.cssText = 'position:fixed;left:0;top:0;z-index:-1;background:#fff';
  try {
    if (!window.html2pdf) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js');
    if (!window.html2canvas) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
    const parts = exportParts(); const g = pvGeom(); const SC = 2; const mm = 96 / 25.4;
    document.body.appendChild(wrap);
    const wait = async () => { await Promise.race([Promise.all([...wrap.querySelectorAll('img')].map((im) => (im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; })))), new Promise((r) => setTimeout(r, 4000))]); await Promise.all([...wrap.querySelectorAll('img')].map((im) => (im.decode ? im.decode().catch(() => 0) : 0))); await new Promise((r) => setTimeout(r, 250)); };
    let pdf = null; let pgNo = 0; const PW = Math.round(210 * mm * SC); const PH = Math.round(297 * mm * SC);
    for (let pi = 0; pi < parts.length; pi++) {
      const pt = parts[pi];
      pgNo = 0; // نموذج الإجابة يبدأ ترقيمه من ١ كالأسئلة
      wrap.innerHTML = await bwS(`<div class="pmeas" style="width:${g.iw}px;background:#fff"><div class="msheet${isPrimF(pt.f) ? ' prim' : ''}">${withForm(pt.f, () => gz(mathBody(pt.ka))).replace(/class="pbreak keypage"/g, 'class="keypage"')}</div></div>`);
      await wait(); if (ctOn()) await document.fonts.load('700 20px CtAmiri', 'المملكة'); const m = wrap.firstElementChild; const gq = await pgPick(m.innerHTML, PGN, !!pt.ka); pgCmp(m, gq); m.style.width = gq.iw + 'px'; await pgImgs(m); negFix(m); paginate(m, gq.pageH);
      const n = Math.max(1, Math.ceil((m.scrollHeight - 24) / gq.pageH));
      if (coverOn()) covFixPages(m, n, gq.pageH);
      let big = null; let bigBase = 0; const CH = 1; // لقطة لكل صفحة (رفعها إلى ٢ يسرّع أكثر لكن لقطة أطول قد لا تناسب ذاكرة بعض الأجهزة)
      for (let i = 0; i < n; i++) {
        toast(`جارٍ تجهيز ملف PDF… (${parts.length > 1 ? 'الجزء ' + ARD(pi + 1) + ' · ' : ''}صفحة ${ARD(i + 1)} من ${ARD(n)})`, 20000);
        // تسريع بلا أي فقد للدقة: (١) html2canvas ينسخ الصفحة كلها لكل لقطة، فنستثني كل ما ليس ضمن الاختبار؛ (٢) لقطة واحدة لكل صفحتين ثم تُقصّ كل صفحة منها بنفس مقياس الجودة
        if (!big || i >= bigBase + CH) {
          if (big) big.width = big.height = 0;
          bigBase = i; const kk = Math.min(CH, n - i);
          const hop = { scale: SC, useCORS: true, backgroundColor: '#ffffff', scrollX: 0, scrollY: 0, x: 0, y: i * gq.pageH, width: gq.iw, height: kk * gq.pageH, windowWidth: Math.max(window.innerWidth, gq.iw + 40), windowHeight: Math.ceil(gq.pageH * (n + 2)) };
          try { big = await window.html2canvas(m, { ...hop, ignoreElements: (el) => !(el.tagName === 'HEAD' || el.tagName === 'STYLE' || el.tagName === 'LINK' || el.closest('head') || el.contains(m) || m.contains(el)) }); }
          catch (e1) { console.warn('html2canvas مع الاستثناء فشل، نعيد بلا استثناء', e1); big = await window.html2canvas(m, hop); } // احتياط: متصفح لا يقبل الاستثناء
        }
        const pg = document.createElement('canvas'); pg.width = PW; pg.height = PH; const cx = pg.getContext('2d');
        cx.fillStyle = '#fff'; cx.fillRect(0, 0, PW, PH);
        const ox = Math.round(g.m[3] * mm * SC); const oy = Math.round(g.m[0] * mm * SC); const w = Math.round(g.iw * SC); const h = Math.round(g.pageH * SC);
        { const ph = gq.pageH * SC; const sy = Math.round((i - bigBase) * ph); const sh = Math.min(Math.round(ph), big.height - sy); cx.drawImage(big, 0, sy, big.width, sh, ox, oy, w, Math.round(h * sh / ph)); } // بمقاس الصفحة المضغوطة (gq) لا الأصلية، وإلا قُصّ أسفلها
        cx.save(); cx.direction = 'rtl'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#8a8a8a'; cx.font = `${3.1 * mm * SC}px Arial, sans-serif`; cx.fillText(FOOT_TXT, PW / 2, PH - 4.6 * mm * SC); cx.restore();
        { const isCov = i === 0 && !pt.ka && coverOn(); if (!isCov) pgNo++; if (!isCov && !ctOn()) { cx.save(); cx.direction = 'ltr'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#444'; cx.font = `bold ${4.6 * mm * SC}px Arial, sans-serif`; cx.fillText(pgNumTxt(pgNo), PW / 2, PH - 5.4 * mm * SC); cx.restore(); } }
        cx.strokeStyle = '#000';
        if (ctOn()) { if (!(i === 0 && !pt.ka && coverOn())) ctFrameCanvas(cx, mm * SC, pgNo, i === n - 1, PW, PH, pgNo + n - 1 - i); }
        else if (i === 0 && !pt.ka && coverOn()) { /* الكليشة بلا إطار */ }
        else if (isPrimF(pt.f)) { cx.lineWidth = 1 * SC; cx.strokeRect(ox + 0.5 * SC, oy + 0.5 * SC, w - SC, h - SC); cx.strokeRect(ox + 2.5 * SC, oy + 2.5 * SC, w - 5 * SC, h - 5 * SC); }
        else { cx.lineWidth = 1.6 * SC; cx.strokeRect(ox + 0.8 * SC, oy + 0.8 * SC, w - 1.6 * SC, h - 1.6 * SC); }
        const img = pg.toDataURL('image/jpeg', 0.95); pg.width = pg.height = 0; // تحرير الذاكرة (آيفون)
        if (!pdf) { pdf = await window.html2pdf().set({ margin: 0, jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' } }).from('<div style="width:10px;height:10px"></div>', 'string').toPdf().get('pdf'); while (pdf.internal.getNumberOfPages() > 1) pdf.deletePage(pdf.internal.getNumberOfPages()); }
        else pdf.addPage('a4', 'portrait');
        pdf.addImage(img, 'JPEG', 0, 0, 210, 297);
      }
      if (big) { big.width = big.height = 0; big = null; }
    }
    { const lb = pdfLabel(isEctF(EXAM) ? fileBase() : mathFileBase()); pdfMeta(pdf, lb); pdf.save(lb + '.pdf'); }
    toast('تم تنزيل ملف PDF.');
  } catch (e) { console.error(e); toast('تعذّر إنشاء ملف PDF' + (e && e.message ? ' — ' + String(e.message).slice(0, 90) : '') + '.', 7000); }
  finally { wrap.remove(); busyBtns(false); }
}
function mathFileBase() { // اسم الملف باسم المادة والصف والفصل
  const m = EXAM.meta; const fs = FORMS.length > 1 || fLetter(EXAM) !== 'A' ? exportForms().map((f) => FORM_FILE[fLetter(f)]).join('_') : '';
  return safeName(mathTitle().replace(/^اختبار\s+/, '') + (fs ? ' ' + fs : '')) || 'اختبار';
}
const mathTitle = () => { const m = EXAM.meta; return `اختبار ${isScF(EXAM) ? scSubjName(m) + ' ' + ((scSpecOf(m) || {}).grade || '') : isArF(EXAM) ? arSubjName(m.agrade) + ' ' + ((aspecOf(m) || {}).grade || '') : 'رياضيات ' + ((MATH_SPECS[mspecKey(m)] || {}).grade || '')} الفصل ${m.term === '2' ? 'الثاني' : 'الأول'}${$('withKey').checked ? ' مع نموذج الإجابة' : ''}`; };

// ----- Word -----
// الكسر وخط الأعداد صورٌ صغيرة (تظهر صحيحة في أي برنامج)، وبقية النص قابل للتعديل
const MIMG = new Map();
function mCanvasPNG(w, h, draw) {
  const s = 4; const cv = document.createElement('canvas'); cv.width = w * s; cv.height = h * s; const cx = cv.getContext('2d'); cx.scale(s, s); draw(cx);
  return { data: b64u8(cv.toDataURL('image/png')), w, h };
}
function mFracImg(a, b, red) {
  const k = a + '|' + b + (red ? '|r' : ''); if (MIMG.has(k)) return MIMG.get(k);
  const font = 'bold 15px Arial, Tahoma, sans-serif'; const c0 = document.createElement('canvas').getContext('2d'); c0.font = font;
  const w = Math.ceil(Math.max(c0.measureText(a).width, c0.measureText(b).width)) + 8; const h = 36;
  const r = mCanvasPNG(w, h, (cx) => { cx.font = font; cx.fillStyle = cx.strokeStyle = red ? '#c00000' : '#000'; cx.textAlign = 'center'; cx.direction = 'rtl'; cx.textBaseline = 'middle'; cx.fillText(a, w / 2, 9); cx.fillText(b, w / 2, 28); cx.lineWidth = 1.3; cx.beginPath(); cx.moveTo(2, 18); cx.lineTo(w - 2, 18); cx.stroke(); });
  MIMG.set(k, r); return r;
}
function mRootImg(x, red) { // الجذر في Word: صورة صغيرة (الرمز يمين العدد والخط فوقه ممتداً لليسار)
  const k = 'rt|' + x + (red ? '|r' : ''); if (MIMG.has(k)) return MIMG.get(k);
  const font = 'bold 15px Arial, Tahoma, sans-serif'; const c0 = document.createElement('canvas').getContext('2d'); c0.font = font;
  const w = Math.ceil(c0.measureText(x).width) + 18; const h = 26;
  const r = mCanvasPNG(w, h, (cx) => { cx.font = font; cx.direction = 'rtl'; cx.fillStyle = cx.strokeStyle = red ? '#c00000' : '#000'; cx.textAlign = 'left'; cx.textBaseline = 'middle'; cx.fillText(x, 3, 15.5); cx.lineWidth = 1.4; cx.lineJoin = 'round'; cx.beginPath(); cx.moveTo(w - 1, 15); cx.lineTo(w - 4, 13); cx.lineTo(w - 8, 23); cx.lineTo(w - 12, 3); cx.lineTo(1, 3); cx.stroke(); });
  MIMG.set(k, r); return r;
}
function mNumberLineImg() {
  if (MIMG.has('nl')) return MIMG.get('nl');
  const a = -6; const b = 6; const u = 36; const W = (b - a) * u + 40; const X = (x) => 20 + (x - a) * u;
  const r = mCanvasPNG(W, 50, (cx) => {
    cx.strokeStyle = cx.fillStyle = '#000'; cx.lineWidth = 1.3; cx.beginPath(); cx.moveTo(4, 22); cx.lineTo(W - 4, 22); cx.stroke();
    cx.beginPath(); cx.moveTo(4, 22); cx.lineTo(12, 18); cx.lineTo(12, 26); cx.fill(); cx.beginPath(); cx.moveTo(W - 4, 22); cx.lineTo(W - 12, 18); cx.lineTo(W - 12, 26); cx.fill();
    cx.font = '12px Arial'; cx.textAlign = 'center'; cx.lineWidth = 1;
    for (let x = a; x <= b; x++) { cx.beginPath(); cx.moveTo(X(x), 16); cx.lineTo(X(x), 28); cx.stroke(); cx.fillText(x < 0 ? '−' + ARD(-x) : ARD(x), X(x), 44); }
  });
  MIMG.set('nl', r); return r;
}
function mathDocx(D, ka) {
  if (isArF(EXAM)) return arDocx(D, ka);
  if (isScF(EXAM)) return scDocx(D, ka);
  const RED = 'C00000'; const W = 10700; const SZ = 24;
  const T = (t, o = {}) => new D.TextRun({ text: typeof t === 'string' ? (o.m && mLat() ? (x) => mLatTxt(mSecSym(x)).replace(/(?<![A-Za-z])([A-Za-z])([0-9])(?![0-9A-Za-z])/g, (m0, l, d) => l + '₀₁₂₃₄₅₆₇₈₉'[d]) : (x) => x)(t).replace(/(^|[\s(=،{[|×÷+;:<>≤≥])-([٠-٩٫]+)/g, '$1\u202A-$2\u202C') : t, font: 'Arial', size: o.size || SZ, sizeComplexScript: o.size || SZ, bold: o.b, boldComplexScript: o.b, color: o.red ? RED : undefined, border: o.red && (o.size || SZ) < 28 ? { style: D.BorderStyle.SINGLE, size: 6, color: 'C00000', space: 1 } : undefined, rightToLeft: true, superScript: o.sup });
  // نص رياضي ← أجزاء: الكسر صورة، الأس مرتفع، والسالب يسار العدد (LRE…PDF)
  // المصفوفة في Word معادلة حقيقية (OMML) يعدّلها المعلم، وما يلاصقها من رموز (A = ، ٣ ×) داخل المعادلة نفسها فيبقى الترتيب من اليسار
  const omX = (name, attrs, ...ch) => { const x = new D.ImportedXmlComponent(name, attrs || undefined); ch.flat(9).filter((c) => c != null).forEach((c) => x.push(c)); return x; };
  // محلل صغير: كسر، جذر (نوني)، أس، دليل، أقواس متداخلة ← عناصر معادلة Word
  const omml = (parts, o) => {
    const L = (t) => t.split('<').map(mLatTxt).join('<').replace(/-/g, '−').replace(/~/g, '∼').replace(/،/g, ',').replace(/[ \u00a0]*([=+−×÷·<>≤≥≠±→∘])[ \u00a0]*/g, '$1');
    const run = (t) => (t ? omX('m:r', null, omX('m:rPr', null, omX('m:sty', { 'm:val': o.b ? 'b' : 'p' })), omX('w:rPr', null, omX('w:rFonts', { 'w:ascii': 'Cambria Math', 'w:hAnsi': 'Cambria Math' }), o.b ? omX('w:b') : null, o.red ? omX('w:color', { 'w:val': RED }) : null, omX('w:sz', { 'w:val': String(o.size || SZ) })), omX('m:t', { 'xml:space': 'preserve' }, t)) : null);
    const X = (l) => { const out = []; let t = ''; l.flat(9).forEach((a) => { if (typeof a === 'string') t += a; else { out.push(run(L(t))); t = ''; out.push(a); } }); out.push(run(L(t))); return out; };
    const mat = (x) => omX('m:d', null, omX('m:dPr', null, omX('m:begChr', { 'm:val': x.det ? '|' : '[' }), omX('m:endChr', { 'm:val': x.det ? '|' : ']' })), omX('m:e', null, omX('m:m', null, omX('m:mPr', null, omX('m:mcs', null, omX('m:mc', null, omX('m:mcPr', null, omX('m:count', { 'm:val': String(x.rows[0].length) }), omX('m:mcJc', { 'm:val': 'center' }))))), x.rows.map((r) => omX('m:mr', null, r.map((c) => omX('m:e', null, X(atoms(mSecSym(c))))))))));
    const grp = (t, i, a, b) => { let d = 0; for (let k = i; k < t.length; k++) { if (t[k] === a) d++; else if (t[k] === b && !--d) return k; } return -1; };
    const close = (t, i) => { const st = []; for (let k = i; k < t.length; k++) { if (/[(\[{⌊⌈⟨]/.test(t[k])) st.push(t[k]); else if (/[)\]}⌋⌉⟩]/.test(t[k])) { st.pop(); if (!st.length) return k; } } return -1; }; // يقبل الفترة نصف المفتوحة [٠ ، ∞)
    const arg = (t, i) => { while (t[i] === ' ') i++; const c = t[i]; if (c === '{' || c === '(') { const e = grp(t, i, c, c === '{' ? '}' : ')'); if (e > 0) return [t.slice(i + 1, e), e + 1]; } const m = t.slice(i).match(/^[-−+]?(?:[٠-٩]+(?:٫[٠-٩]+)?|[A-Za-zء-يθπ∞])|^[+−⁺⁻-]/); return m ? [m[0], i + m[0].length] : ['', i]; };
    function atoms(t, l = []) {
      let i = 0; const T0 = /^(?:[٠-٩]+(?:٫[٠-٩]+)?|\\?(?:sin|cos|tan|sec|csc|cot|log|ln|lim|det))/;
      while (i < t.length) {
        const r = t.slice(i); let m;
        if (/^\\frac\s*\{/.test(r)) { const a = arg(t, i + r.indexOf('{')); const b = arg(t, a[1]); l.push(omX('m:f', null, omX('m:num', null, X(atoms(a[0]))), omX('m:den', null, X(atoms(b[0]))))); i = b[1]; }
        else if (r[0] === '√') { const n = r.match(/^√\s*\[([^\[\]]*)\]/); const a = arg(t, i + (n ? n[0].length : 1)); l.push(omX('m:rad', null, n ? null : omX('m:radPr', null, omX('m:degHide', { 'm:val': '1' })), omX('m:deg', null, n ? X(atoms(n[1])) : null), omX('m:e', null, X(atoms(a[0]))))); i = Math.max(a[1], i + 1); }
        else if ((r[0] === '^' || r[0] === '_') && l.length) { const a = arg(t, i + 1); if (!a[0]) { i++; continue; } const bs = l.pop(); const up = r[0] === '^'; if (!up && bs === 'lim') { l.push(omX('m:limLow', null, omX('m:e', null, X([bs])), omX('m:lim', null, X(atoms(a[0]))))); i = a[1]; continue; } { const z = !up && /^[∫Σ∑]$/.test(bs) && t.slice(a[1]).match(/^\s*\^/); if (z) { const u = arg(t, a[1] + z[0].length); l.push(omX('m:sSubSup', null, omX('m:e', null, X([bs])), omX('m:sub', null, X(atoms(a[0]))), omX('m:sup', null, X(atoms(u[0]))))); i = u[1]; continue; } } l.push(omX(up ? 'm:sSup' : 'm:sSub', null, omX('m:e', null, X([bs])), omX(up ? 'm:sup' : 'm:sub', null, /^[+−⁺⁻-]$/.test(a[0]) ? omX('m:r', null, omX('m:rPr', null, omX('m:nor')), omX('m:t', null, /[+⁺]/.test(a[0]) ? '+' : '−')) : X(atoms(a[0]))))); i = a[1]; }
        else if ((m = r.match(/^<([^<>=≤≥]*[,،][^<>=≤≥]*)>/))) { l.push(omX('m:d', null, omX('m:dPr', null, omX('m:begChr', { 'm:val': '⟨' }), omX('m:endChr', { 'm:val': '⟩' })), omX('m:e', null, X(atoms(m[1]))))); i += m[0].length; } // متجه
        else if (/[(\[{⌊⌈⟨|]/.test(r[0])) { const e = r[0] === '|' ? t.indexOf('|', i + 1) : close(t, i); if (e < 0 || e === i + 1) { l.push(r[0]); i++; } else { l.push(omX('m:d', null, omX('m:dPr', null, omX('m:begChr', { 'm:val': r[0] }), omX('m:endChr', { 'm:val': t[e] })), omX('m:e', null, X(atoms(t.slice(i + 1, e)))))); i = e + 1; } }
        else if ((m = r.match(T0))) { l.push(m[0].replace('\\', '')); i += m[0].length; } else { l.push(r[0]); i++; }
      }
      return l;
    }
    let l = []; parts.forEach((x) => { l = typeof x === 'string' ? atoms(x, l) : [...l, mat(x)]; });
    return omX('m:oMath', null, X(l));
  };
  // نص الثانوي: الكلمات العربية نص عادي، وكل عبارة رياضية بينها معادلة من اليسار إلى اليمين
  const runsLat = (s, o) => {
    const src = mfix(s).replace(/∛/g, '√[٣]').replace(/∜/g, '√[٤]'); if (/(?:\\frac|√)\s*\{[^{}]*[ء-ي]{2}|\}\s*\{[^{}]*[ء-ي]{2}/.test(src)) return null;
    const res = []; let eq = []; let buf = ''; const out = () => { if (buf) res.push(T(buf, o)); buf = ''; }; const tx = (t) => { buf += t || ''; }; const bal = (t) => /\[[^\[\]()]*\)|\([^\[\]()]*\]/.test(t) ? 0 : (t.match(/\(/g) || []).length - (t.match(/\)/g) || []).length;
    const fl = () => { if (eq.length) { out(); res.push(omml(eq, o)); tx(eq.sp); } eq = []; }; // sp: المسافة بين المعادلة والكلمة التي بعدها
    (mMatSplit(src) || [src]).forEach((x) => {
      if (typeof x !== 'string') { eq.push(x); eq.sp = ''; return; } let prev = '';
      mSecSym(x).replace(/(?<![ء-ي\u064B-\u0652])لو(?=\s*[_₀-₉(])/g, 'log').replace(/(?<![ء-ي\u064B-\u0652])[سص](?![ء-ي\u064B-\u0652])/g, (c) => (c === 'س' ? 'x' : 'y')).split(/([^ء-ي\u064B-\u0652ـ«»؟؛]+)/).forEach((c, k) => {
        if (!c) return; if (!(k % 2)) { fl(); tx(c); prev = c; return; }
        if (/^\^/.test(c) && !eq.length) { const m = c.match(/^\^\{?([-−]?[٠-٩]+)\}?/); if (m) { out(); res.push(T(m[1], { ...o, sup: true })); c = c.slice(m[0].length); } }
        const sn = /خطوة\s*$/.test(prev) && c.match(/^\s*[٠-٩]+\s*:\s*/); if (sn) { tx(sn[0]); c = c.slice(sn[0].length); }
        let a = c.match(/^[\s،,.:;]*/)[0]; let t = c.slice(a.length); let b = /\.{3,}\s*$/.test(t) ? t.match(/\s*$/)[0] : t.match(/[\s،,.:;]*$/)[0]; t = b ? t.slice(0, -b.length) : t; { const st = t.match(/[،,.]\s*\(\s*[٠-٩]+\s*\)$/); if (st && st.index) { b = st[0] + b; t = t.slice(0, st.index); } } // «…، (٣) استنتج»: رقم خطوة
        { let d = 0; for (let k = 0; k < t.length; k++) { if (t[k] === '(') d++; else if (t[k] === ')' && --d < 0) { if (bal(t) === 0 && /^[)][\s،,.]*\($/.test(t.slice(k))) { b = t.slice(k) + b; t = t.slice(0, k); } break; } } } // «س < ٢٥)، (الخطوة»: القوسان من الجملة لا من المعادلة
        for (let g = 0; g < 4 && bal(t); g++) { if (bal(t) > 0 && /^\(/.test(t)) { const p = t.match(/^\(\s*/)[0]; a += p; t = t.slice(p.length); } else if (bal(t) > 0 && /\($/.test(t)) { const p = t.match(/\s*\($/)[0]; b = p + b; t = t.slice(0, -p.length); } else if (bal(t) < 0 && /\)$/.test(t)) { b = ')' + b; t = t.slice(0, -1); } else if (bal(t) < 0 && /^\)/.test(t)) { a += ')'; t = t.slice(1); } }
        const math = t && !/^[\s.\-−–—•]*$/.test(t) && !/^\(?[٠-٩٫]+[٪%]?\)?$/.test(t) && (/[=<>≤≥≠×÷+\-−±√^_\\|∞πθ∘→°∠△≅∥⊥∼~∧∨¬∈∪∩⊂≡↔·]/.test(t) || /^[A-Za-z]{1,3}$/.test(t) || /[₀-₉ₙ][CP][₀-₉ᵣₖ]/.test(t) || /[٠-٩A-Za-z)\]]\s*[,،(]/.test(t)) && !(/^[A-Za-z]{4,}(\s+[A-Za-z]+)*$/.test(t));
        if (/\S/.test(a)) fl(); if (!t) { fl(); tx(a + b); return; }
        if (t && !eq.length && !/[٠-٩A-Za-z∞θπ]/.test(t)) { tx(a + (/[<>≤≥+−-]/.test(t) ? `\u202A${t}\u202C` : t) + b); return; }
        if (!math && !eq.length) { tx(a + t + b); return; }
        if (!eq.length) tx(a); eq.push(t); eq.sp = ''; if (b) { if (/\S/.test(b)) { fl(); tx(b); } else eq.sp = b; }
      });
    });
    fl(); out(); return res;
  };
  const runs = (s, o0 = {}) => {
    const o = { ...o0, m: true }; // m: نص رياضي تُحوَّل رموزه في الثانوي، أما حروف الخيارات والعناوين فتبقى عربية
    if (mLat()) { const l = runsLat(s, o); if (l) return l; }
    const out = []; const src = mfix(s).replace(/\^\{([-−]?)\\frac\{([^{}]*)\}\{([^{}]*)\}\}/g, '^{$1$2/$3}').replace(/√\s*\[\s*([٠-٩a-zA-Zن]+)\s*\]\s*(?=[{(٠-٩a-zA-Zء-ي])/g, '^{$1}√'); const re = /(-?)\\frac\{([^{}]*)\}\{([^{}]*)\}|\^\{([^{}]*)\}|\^([٠-٩a-zA-Zس-ي]+)|√\s*(?:\{([^{}]*)\}|\(([^()]*)\)|([٠-٩٫a-zA-Zء-ي]+))|(?<![٠-٩٫])(-?)([٠-٩]+)[ \u00a0]*\\frac\{([٠-٩]+)\}\{([٠-٩]+)\}/g; let last = 0; let mm;
    const txt = (x) => x.replace(/(^|[\s(=،{[|×÷+;:<>≤≥])-([٠-٩٫]+)/g, '$1‪-$2‬').replace(/ - /g, ' − ');
    while ((mm = re.exec(src))) {
      const pre = src.slice(last, mm.index); if (pre) out.push(T(txt(pre), o));
      if (mm[10] != null) {
        // عدد كسري: الصورة أولاً ثم العدد الصحيح فيظهر العدد على يسار الكسر في الفقرة العربية كما في الكتاب
        const im = mFracImg(mLat() ? mLatTxt(mm[11]) : mm[11], mLat() ? mLatTxt(mm[12]) : mm[12], o.red); out.push(new D.ImageRun({ data: im.data, transformation: { width: Math.round(im.w * 0.85), height: Math.round(im.h * 0.85) } }));
        out.push(T((mm[9] ? '\u202A-' : '') + mm[10] + (mm[9] ? '\u202C' : ''), o));
      } else if (mm[2] != null || mm[3] != null) {
        if (mm[1]) out.push(T('‪-', o));
        const im = mFracImg(mLat() ? mLatTxt(mm[2]) : mm[2], mLat() ? mLatTxt(mm[3]) : mm[3], o.red); out.push(new D.ImageRun({ data: im.data, transformation: { width: Math.round(im.w * 0.85), height: Math.round(im.h * 0.85) } }));
        if (mm[1]) out.push(T('‬', o));
      } else if (mm[6] != null || mm[7] != null || mm[8] != null) {
        const im = mRootImg(mLat() ? mLatTxt(mm[6] ?? mm[7] ?? mm[8]) : (mm[6] ?? mm[7] ?? mm[8]), o.red); out.push(new D.ImageRun({ data: im.data, transformation: { width: Math.round(im.w * 0.85), height: Math.round(im.h * 0.85) } }));
      } else out.push(T(mm[4] || mm[5], { ...o, sup: true }));
      last = re.lastIndex;
    }
    const rest = src.slice(last); if (rest) out.push(T(txt(rest), o));
    return out;
  };
  const P = (ch, o = {}) => new D.Paragraph({ bidirectional: true, alignment: o.align || D.AlignmentType.RIGHT, spacing: { before: o.before || 0, after: o.after ?? 40 }, keepNext: o.keep, keepLines: true, children: Array.isArray(ch) ? ch : [T(ch, o)], border: o.border, indent: o.indent });
  const sb = { style: D.BorderStyle.SINGLE, size: 8, color: '000000' }; const nb = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const ALL = { top: sb, bottom: sb, left: sb, right: sb }; const NONE = { top: nb, bottom: nb, left: nb, right: nb };
  const Cc = (ch, o = {}) => new D.TableCell({ children: Array.isArray(ch) ? ch : [ch], columnSpan: o.span, rowSpan: o.rows, width: o.w ? { size: o.w, type: D.WidthType.DXA } : undefined, verticalAlign: D.VerticalAlign.CENTER, borders: o.borders || (/^FDE/.test(o.fill || '') ? { ...ALL, bottom: { style: D.BorderStyle.SINGLE, size: 18, color: 'C00000' } } : ALL), shading: o.fill ? { type: D.ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined, margins: { top: o.pd ?? 50, bottom: o.pd ?? 50, left: 90, right: 90 } });
  const Tb = (cols, rows) => new D.Table({ visuallyRightToLeft: true, layout: D.TableLayoutType.FIXED, width: { size: cols.reduce((a, b) => a + b, 0), type: D.WidthType.DXA }, columnWidths: cols, rows });
  const R = (cells, o = {}) => new D.TableRow({ children: cells, cantSplit: true, height: o.h ? { value: o.h, rule: D.HeightRule.ATLEAST } : undefined });
  const gap = (h = 120) => new D.Paragraph({ spacing: { before: 0, after: 0, line: h, lineRule: D.LineRuleType.EXACT }, children: [new D.TextRun({ text: '', size: 2 })] });
  const CEN = D.AlignmentType.CENTER; const m = EXAM.meta; const s = MATH_SPECS[mspecKey(m)] || {}; const yr = ARD(String(m.year || '').trim());
  const k = [];
  if (ka) k.push(P([T('نموذج الإجابة', { b: true, red: true, size: 30 })], { align: CEN, after: 80 }));
  const lines = (arr) => arr.map((l) => P([T(l, { b: true })], { after: 30 }));
  k.push(Tb([3850, 3000, 3850], [
    R([Cc(lines(['المملكة العربية السعودية', 'وزارة التعليم', mDir(m), hasAr(m.school) ? m.school : 'مدرسة ..................'])),
      Cc([new D.Paragraph({ alignment: CEN, children: [docxImgRun(D, LOGO, 116, 62)] })]),
      Cc(lines([`الصف : ${s.grade || ''}`, 'المادة : رياضيات', `الزمن : ${perOf(m) ? perTimeAr(m) : hasAr(m.time) ? m.time : 'ساعتان ونصف'}`, `التاريخ :      /      / ${yr}هـ`]))]),
    R([Cc(P([T(perOf(m) ? `اختبار ${perName(m)} – الفصل الدراسي ${m.term === '2' ? 'الثاني' : 'الأول'} للعام الدراسي ${yr}هـ` : `اختبار نهائي الفصل الدراسي ${m.term === '2' ? 'الثاني' : 'الأول'} ( ${roundAr(m)} ) للعام الدراسي ${yr}هـ${isAltM(m) ? ' — الاختبار البديل' : ''}`, { b: true })], { align: CEN, after: 0 }), { span: 3 })]),
  ]));
  const B = (t) => Cc(P([T(t, { b: true })], { align: CEN, after: 0 })); const E = (o = {}) => Cc(P('', { after: 0 }), o);
  if (perOf(m)) { k.push(gap(120)); k.push(Tb([1500, 5200, 1500, 1400], [R([B('اسم الطالب :'), E(), B('الدرجة'), B(`/ ${ARD(perTot(m))}`)], { h: 520 })])); } else {
  k.push(Tb([1300, 850, 1300, 1700, 1100, 1700, 1050, 1700], [R([B('الدرجة رقمًا'), B(ARD(perTot(m))), B('الدرجة كتابة'), E(), B('المصحح'), E(), B('المراجع'), E()], { h: 420 }), R([E({ span: 4 }), B('التوقيع'), E(), B('التوقيع'), E()], { h: 420 })]));
  k.push(gap(160)); k.push(Tb([1300, 5300, 1700, 2400], [R([B('الاسم :'), E(), B('رقم الجلوس :'), E()], { h: 420 })]));
  }
  if (coverAny() && !ka) { k.length = 0; coverDocx(D, k); }
  if (ctOn()) { ctDocx(D, ka, k, { T, runs, P, Cc, Tb, R, gap, CEN, ALL, sb }); if (ka) k.push(...mathRefDocx(D, T, runs, P, Cc, Tb, R)); return k; }
  if (isPrimF(EXAM)) { mathDocxPrim(D, ka, k, { T, runs, P, Cc, Tb, R, gap, CEN, W, NONE }); if (ka) k.push(...mathRefDocx(D, T, runs, P, Cc, Tb, R)); return k; }
  const qhead = (t, mk) => { k.push(gap(220)); k.push(Tb([8500, 1100, 1100], [R([Cc(P([T(t, { b: true })], { after: 0, keep: true }), { borders: NONE }), Cc(P('', { after: 0 })), Cc(P([T(mk, { b: true })], { align: CEN, after: 0 }))])])); k.push(gap(80)); };
  const sum = (l) => l.reduce((a, x) => a + x.mk, 0);
  const AUTO = isAutoM(m); const shade = AUTO ? ' ثم ظلّل في ورقة الإجابة' : ''; const tfW = mtOf(m) === 'a2'; const cu = cuOf(m); const shq = (k) => (cu ? cuEach(cu, k) : shade); const cuM = []; const cuAt = (s) => { if (cu) cuM.push([s, k.length]); };
  cuAt('mcq'); if (!cu || EXAM.mcq.length) qhead(`${cu ? mQName(EXAM, 'mcq') : 'السؤال الأول'} / اختر الإجابة الصحيحة لكل مما يلي${shq('mcq')} :`, mDeg(sum(EXAM.mcq)));
  const ow = Math.floor(W / 4);
  EXAM.mcq.forEach((q, i) => {
    const long = q.options.some((o) => mText(o).length > 22); const w = long ? ow * 2 : ow;
 const gImg = (g, w0, mx) => { const im = GPNG.get(gSVG(g, { w: w0 })); if (!im) return T(''); const z = Math.min(0.9, (mx || 1e4) / im.w); return new D.ImageRun({ data: im.data, transformation: { width: Math.round(im.w * z), height: Math.round(im.h * z) } }); }; // mx: عرض الخلية، فلا يُقص الرسم
    const opt = (j) => { const ok = ka && q.ans === j; return Cc([P([T(`${MLET[j]})  `, { b: true, red: ok }), ...runs(q.options[j], { red: ok, b: ok })], { after: 0 }), ...(q.og ? [new D.Paragraph({ alignment: CEN, children: [gImg(q.og[j], gWo(q.og[j]), Math.floor((w - 180) / 15) - 2)] })] : [])], { w, fill: ok ? 'FDE2E2' : undefined }); };
    const stem = P([T(`${ARD(i + 1)}/ `, { b: true }), ...runs(q.q, { b: true })], { after: 0, keep: true });
    if (q.g && gWide(q.g)) { k.push(Tb([ow, ow, ow, ow], [R([Cc([stem, new D.Paragraph({ alignment: CEN, children: [gImg(q.g, gW(q.g))] })], { span: 4 })]), R([0, 1, 2, 3].map(opt), { h: 480 })])); return; }
    if (q.g) { const c2 = q.g.type === 'sec' ? 2 : 1; k.push(Tb([ow, ow, ow, ow], [R([Cc(stem, { span: 4 - c2 }), Cc(new D.Paragraph({ alignment: CEN, children: [gImg(q.g, gW(q.g), Math.floor((ow * c2 - 180) / 15) - 2)] }), c2 > 1 ? { span: 2 } : undefined)]), R([0, 1, 2, 3].map(opt), { h: 480 })])); return; }
    k.push(long ? Tb([w, w], [R([Cc(stem, { span: 2 })], { h: 480 }), R([opt(0), opt(1)], { h: 440 }), R([opt(2), opt(3)], { h: 440 })]) : Tb([ow, ow, ow, ow], [R([Cc(stem, { span: 4 })], { h: 480 }), R([0, 1, 2, 3].map(opt), { h: 480 })]));
  });
  cuAt('mt');
  if ((EXAM.mt || []).length) {
    const pm = mMatchPerm(EXAM); const HB = (t) => Cc(P([T(t, { b: true })], { align: CEN, after: 0 }), { fill: 'EEF2F7' });
    qhead(`${mQName(EXAM, 'mt')} / اختر من العمود ( أ ) ما يناسبه من العمود ( ب )${shq('mt')} :`, mDeg(sum(EXAM.mt)));
    k.push(Tb([600, 3800, 1000, 900, 4400], [R([HB('م'), HB('العمود ( أ )'), HB('الإجابة'), HB('الحرف'), HB('العمود ( ب )')], { h: 420 }), ...EXAM.mt.map((x, i) => R([
      Cc(P([T(ARD(i + 1), { b: true })], { align: CEN, after: 0 })), Cc(P(runs(x.a), { after: 0 })),
      Cc(P([T(ka ? mMatchLet(EXAM, i) : '', { b: true, red: true, size: 26 })], { align: CEN, after: 0 })),
      Cc(P([T(MT_LET[i], { b: true })], { align: CEN, after: 0 })), Cc(P(runs(EXAM.mt[pm[i]].b), { after: 0 })),
    ], { h: 500 }))]));
  }
  cuAt('tf');
  if (EXAM.tf.length) {
  qhead(tfW ? `${mQName(EXAM, 'tf')} / ضع كلمة ( صح ) أو ( خطأ ) أمام كل عبارة مما يلي${shade} :` : `${mQName(EXAM, 'tf')} / ضع علامة ( ✓ ) أمام العبارة الصحيحة وعلامة ( ✗ ) أمام العبارة الخاطئة${shq('tf')} :`, mDeg(sum(EXAM.tf)));
  k.push(Tb([700, 8800, 1200], EXAM.tf.map((t, i) => R([
    Cc(P([T(`${ARD(i + 1)}-`, { b: true })], { align: CEN, after: 0 })),
    Cc(P([...runs(t.s), ...(ka && !t.ans && t.fix ? [T('  ( الصواب: ', { red: true, size: 20 }), ...runs(t.fix, { red: true, size: 20 }), T(' )', { red: true, size: 20 })] : [])], { after: 0 })),
    Cc(P([T(ka ? (tfW ? (t.ans ? 'صح' : 'خطأ') : (t.ans ? '✓' : '✗')) : tfW ? '(            )' : '', { b: true, red: ka, size: tfW ? 22 : 28 })], { align: CEN, after: 0 })),
  ], { h: 540 }))));
  }
  const ESG = EXAM.essay.filter((x) => x.kind === 'gfill'); const ESP = EXAM.essay.filter((x) => x.kind !== 'gfill');
  if (ESG.length) {
    qhead(`${mQName(EXAM, 'gf')} / من الرسم أكمل الفراغات${shade} :`, mDeg(sum(ESG)));
    ESG.forEach((e, n) => {
      k.push(P([T(`( ${MLET[n] || ARD(n + 1)} ) `, { b: true }), ...runs(e.q, { b: true }), T(`  ( ${mDeg(e.mk)} )`, { size: 20 })], { before: 160, after: 60, keep: true }));
      k.push(new D.Paragraph({ alignment: CEN, spacing: { before: 40, after: 60 }, keepNext: true, children: [gImg(e.g, 190)] }));
      e.fl.forEach((x, j) => k.push(P([T(`${ARD(j + 1)}- `, { b: true }), ...runs(x.t, { size: 26 }), new D.TextRun({ text: '  ' + (x.e ? x.e + ' ' : '') + (ka ? x.a : '................'), rightToLeft: false, bold: ka, color: ka ? 'C00000' : undefined, size: 26, font: 'Arial' })], { indent: { right: 400 }, after: 50, keep: true })));
    });
  }
  cuAt('essay');
  if (ESP.length) {
  qhead(`${mQName(EXAM, 'essay')} / أجب عمّا يلي :`, mDeg(sum(ESP)));
  const line = { bottom: { style: D.BorderStyle.SINGLE, size: 6, color: '000000', space: 1 } };
  ESP.forEach((e, n) => {
    k.push(P([...(ESP.length > 1 ? [T(`( ${MLET[n] || ARD(n + 1)} ) `, { b: true })] : []), ...runs(e.q, { b: true }), T(`  ( ${mDeg(e.mk)} )`, { size: 20 })], { before: 160, after: 80, keep: true }));
    e.ex.forEach((x) => k.push(P(runs(x, { size: 28 }), { indent: { right: 600 }, after: 60, keep: true })));
    if (ka) e.steps.forEach((st) => k.push(P([...runs(st.t, { red: true, b: true }), T(`  ← ${ARD(st.mk).replace('.', '٫')}`, { red: true, b: true })], { indent: { right: 400 }, after: 40 })));
    else for (let i = 0; i < (e.nl ? 2 : 5); i++) k.push(P('', { after: 160 }));
    if (e.nl) { const im = mNumberLineImg(); k.push(new D.Paragraph({ alignment: CEN, spacing: { before: 80, after: 80 }, children: [new D.ImageRun({ data: im.data, transformation: { width: 470, height: 52 } })] })); }
    if (n < ESP.length - 1) k.push(P('', { after: 60, border: line }));
  });
  }
  cuAt('end'); if (cu) cuSortK(EXAM, k, cuM);
  { const tch = m.teacher && hasAr(m.teacher) ? m.teacher : '';
    k.push(new D.Paragraph({ alignment: CEN, bidirectional: true, children: [T('انتهت الأسئلة      مع تمنياتي لكم بالتوفيق والنجاح', { b: true }), ...(tch ? [new D.TextRun({ text: 'المعلم: ' + tch, bold: true, rightToLeft: true, break: 1 })] : [])],
      frame: { type: 'alignment', width: 9000, height: tch ? 700 : 400, anchor: { horizontal: D.FrameAnchorType.MARGIN, vertical: D.FrameAnchorType.MARGIN }, alignment: { x: D.HorizontalPositionAlign.CENTER, y: D.VerticalPositionAlign.BOTTOM } } })); }
  if (ka) k.push(...mathRefDocx(D, T, runs, P, Cc, Tb, R));
  return k;
}
// أبعاد الصورة من ترويستها (JPEG أو PNG) لتوضع في Word بنسبتها الأصلية داخل إطار أقصى
function imgFit(dataUrl, mw, mh) {
  try {
    const b = b64u8(dataUrl); let w = 0, h = 0;
    if (b[0] === 0x89) { w = (b[18] << 8) | b[19]; h = (b[22] << 8) | b[23]; }
    else for (let i = 2; i < b.length - 9;) { if (b[i] !== 0xFF) { i++; continue; } const m = b[i + 1]; if (m >= 0xC0 && m <= 0xCF && ![0xC4, 0xC8, 0xCC].includes(m)) { h = (b[i + 5] << 8) | b[i + 6]; w = (b[i + 7] << 8) | b[i + 8]; break; } i += m === 0xFF ? 1 : 2 + ((b[i + 2] << 8) | b[i + 3]); }
    if (w && h) { const k = Math.min(mw / w, mh / h); return [Math.round(w * k), Math.round(h * k)]; }
  } catch (e) {}
  return [Math.min(mw, mh), Math.min(mw, mh)];
}
function docxImgRun(D, dataUrl, w, h) { return new D.ImageRun({ data: b64u8(dataUrl), transformation: { width: w, height: h } }); }
function mathRefDocx(D, T, runs, P, Cc, Tb, R) {
  const f = EXAM; const s = MATH_SPECS[mspecKey(f.meta)]; const chs = s.chapters.filter((c) => f.meta.chs.includes(c.n)); const CEN = D.AlignmentType.CENTER;
  const all0 = [...f.mcq.map((x, i) => ({ ...x, no: `${cuOf(f.meta) ? cuQn1(f, 'mcq') : 'س١'} - ${ARD(i + 1)}`, a: [T(`${MLET[x.ans]}) `, { size: 18 }), ...runs(x.options[x.ans], { size: 18 })] })), ...(f.mt || []).map((x, i) => ({ ...x, no: `${mQNo(f, 'mt')} - ${ARD(i + 1)}`, a: [T(`${mMatchLet(f, i)}) `, { size: 18 }), ...runs(x.b, { size: 18 })] })), ...f.tf.map((x, i) => ({ ...x, no: `${isPrimF(f) ? (cuOf(f.meta) ? cuQn1(f, 'tf') : 'س٢') : mQNo(f, 'tf')} - ${ARD(i + 1)}`, a: [T(x.ans ? '✓' : '✗', { size: 18 })] })), ...f.essay.map((x, i) => ({ ...x, no: isPrimF(f) ? ({ fill: 'أكمل', calc: x.op === '+' ? 'جمع رأسي' : 'طرح رأسي', word: 'مسألة' }[x.kind] || '') + ' ' + ARD(i + 1) : `${mQNo(f, x.kind === 'gfill' ? 'gf' : 'essay')} - ${MLET[x.kind === 'gfill' ? i : i - mGfN(f)] || ARD(i + 1)}`, a: x.kind === 'calc' || x.kind === 'word' ? [T(ARD(`${x.a} ${x.op === '+' ? '+' : '−'} ${x.b} = ${x.answer}`), { size: 18 })] : runs(String(x.answer ?? '—'), { size: 18 }) }))];
  const all = cuOf(f.meta) ? cuRefSort(f, all0) : all0;
  const act = {}; all.forEach((it) => { act[it.ch + it.lv] = (act[it.ch + it.lv] || 0) + it.mk; });
  const req = {}; (f.bp && f.bp.cells || []).forEach((x) => { req[x.ch + x.lv] = x.req; });
  const fx = (x) => ARD((x || 0).toFixed(2)).replace('.', '٫'); const per = chs.reduce((a, c) => a + c.periods, 0);
  const S = (t, o = {}) => Cc(P([T(String(t), { size: 18, b: o.b })], { align: o.al || CEN, after: 0 }), { fill: o.fill, span: o.span, rows: o.rows });
  const H = (t, o = {}) => S(t, { ...o, b: true, fill: 'E9EEF6' });
  const k = [new D.Paragraph({ children: [new D.PageBreak()] }), P([T('المرجعية : جدول المواصفات ومصدر كل فقرة', { b: true, size: 30 })], { align: CEN, after: 120 }),
    P([T(`المرجع: ${s.book ? s.book + '، و' : ''}جدول مواصفات رياضيات ${s.grade} للفصل الدراسي ${f.meta.term === '2' ? 'الثاني' : 'الأول'} (${ARD(per)} حصة). ${cuOf(f.meta) ? cuRefTxt(f.meta.cu) : 'وُزّعت الدرجات الأربعون على الفصول بنسبة حصصها، ثم على مستويات الأهداف بنسبة عددها في كل فصل، مع التقريب إلى أقرب درجة بحيث يبقى المجموع ٤٠.'}`, { size: 20 })], { after: 120 })];
  const rows = [R([H('الفصل', { rows: 2 }), H('الحصص', { rows: 2 }), H('معرفة', { span: 2 }), H('تطبيق', { span: 2 }), H('استدلال', { span: 2 }), H('المجموع', { span: 2 })]), R(Array(4).fill(['المطلوب', 'المحقق']).flat().map((x) => H(x)))];
  const tot = [0, 0, 0, 0, 0, 0, 0, 0];
  chs.forEach((c) => {
    const r = MLV.map((l) => req[c.n + l] || 0); const a = MLV.map((l) => act[c.n + l] || 0);
    r.forEach((v, j) => { tot[j * 2] += v; tot[j * 2 + 1] += a[j]; }); tot[6] += r[0] + r[1] + r[2]; tot[7] += a[0] + a[1] + a[2];
    rows.push(R([S(`الفصل ${ARD(c.n)}: ${c.title}`, { al: D.AlignmentType.RIGHT }), S(ARD(c.periods)), ...r.flatMap((v, j) => [S(fx(v)), S(ARD(a[j]), { b: true })]), S(fx(r[0] + r[1] + r[2])), S(ARD(a[0] + a[1] + a[2]), { b: true })]));
  });
  rows.push(R([H('المجموع'), H(ARD(per)), ...[0, 1, 2, 3].flatMap((j) => [H(fx(tot[j * 2])), H(ARD(tot[j * 2 + 1]))])]));
  k.push(Tb([2900, 700, 890, 890, 890, 890, 890, 890, 880, 880], rows));
  k.push(P([T('مصدر كل فقرة', { b: true, size: 28 })], { align: CEN, before: 240, after: 100 }));
  const hasP = !!s.book; const cw = hasP ? [950, 1900, 650, 950, 2700, 650, 2900] : [950, 2100, 650, 950, 2950, 3100];
  const r2 = [R(['الفقرة', 'الإجابة', 'الدرجة', 'المستوى', 'الفصل والدرس', ...(hasP ? ['الصفحة'] : []), 'الهدف (من جدول المواصفات)'].map((x) => H(x)))];
  all.forEach((it) => r2.push(R([S(it.no), Cc(P(it.a, { align: CEN, after: 0 })), S(ARD(it.mk)), S(MLVN[it.lv]), S(`${ARD(it.ch)}-${ARD(it.li + 1)} ${it.lesson}`, { al: D.AlignmentType.RIGHT }), ...(hasP ? [S(it.page ? ARD(it.page) : '')] : []), S(it.obj, { al: D.AlignmentType.RIGHT })])));
  k.push(Tb(cw, r2));
  return k;
}
async function mathExportDOCX() {
  busyBtns(true);
  try {
    await scPicNeed(EXAM);
    if (!window.docx) await loadScript('https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js');
    let gz0 = await dxLevel(); if (ctOn() && gz0 && gz0.z < 0.92) gz0 = { ...gz0, z: 0.92 }; const D = gzDocx(gz0); await bwPrep();
    // الرسوم صورٌ في Word: نجهزها أولاً (بنفس مقاسات الورقة)
    const svgs = []; exportForms().forEach((f) => f.mcq.forEach((q) => { if (q.g) svgs.push(gSVG(q.g, { w: gW(q.g) })); (q.og || []).forEach((g) => svgs.push(gSVG(g, { w: gWo(g) }))); }));
    exportForms().filter((f) => f.subj === 'math').forEach((f) => { f.essay.forEach((e) => { if (e.kind === 'gfill' && !e.ct) svgs.push(gSVG(e.g, { w: 190 })); }); svgs.push(...withForm(f, () => ctSvgs(f))); }); if (ctOn()) await document.fonts.load('700 20px CtAmiri', 'المملكة');
    await Promise.all(exportForms().filter(isScF).flatMap((f) => scItems(f).filter((x) => x.kind === 'diag' && x.pic)).map((x) => scDiagPNG(scDiagSVG(x))));
    svgs.push(...exportForms().flatMap(szSvgs)); await Promise.all(svgs.map(gPNG));
    const kids = exportParts().map((pt) => ({ kids: withForm(pt.f, () => mathDocx(D, pt.ka)), cv: coverOn() && !pt.ka }));
    const bd = { style: D.BorderStyle.SINGLE, size: 12, color: '000000', space: 18 };
    const doc = new D.Document({ styles: { default: { document: { run: { font: 'Arial', rightToLeft: true } } } }, sections: ctOn() ? kids.flatMap((x) => ctSections(D, x)) : kids.map((x) => ({ properties: { titlePage: x.cv, page: docxPg(D, { size: { width: 11906, height: 16838 }, margin: { top: 560, bottom: 560, left: 600, right: 600, footer: 180 }, borders: { pageBorders: { display: 'allPages', offsetFrom: 'page' }, pageBorderTop: bd, pageBorderBottom: bd, pageBorderLeft: bd, pageBorderRight: bd } }, x.cv) }, footers: docxFoot(D, x.cv), children: x.kids })) });
    const blob = await D.Packer.toBlob(doc);
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = pdfLabel(mathFileBase()) + '.docx'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('تم تنزيل ملف Word.');
  } catch (e) { console.error(e); toast('تعذّر إنشاء ملف Word.'); }
  finally { busyBtns(false); }
}


// ===================== الإنجليزي الابتدائي (Top Goal): نموذجا الأسئلة الأولية =====================
// نموذج ١ (pA): أسئلة عامة (توصيل) · تعبير موجّه بكلمات مساعدة + ترتيب كلمات + أضداد · قراءة جمل وصور + إكمال من صندوق ·
//               قواعد (اختيار من ثلاثة) · مفردات (كلمات تحت الصور) · إملاء (حروف ناقصة من صندوق)
// نموذج ٢ (pB): أسئلة عامة · إكمال فقرة من صندوق · قراءة جمل وصور + نص قصير وسؤالان · قواعد · مفردات (صور + تعريفات) ·
//               إملاء (اختيار الحرف الناقص من حرفين، ½ لكل فقرة)
const isMgT = (t) => t === 'mg1' || t === 'mg2' || t === 'mg3' || t === 'mg4' || t === 'mg5' || t === 'mg6' || /^m[hi]\d$/.test(t); // نماذج الأول الثانوي (Mega Goal)
const isSecG = (g) => !!(C[g] && C[g].secondary);
const isPEnT = (t) => t === 'pA' || t === 'pB' || t === 'pC' || t === 'pW';
const isG34 = (g) => g === 'wc1' || g === 'wc2' || g === 'wc3' || g === 'tg1' || g === 'tg2' || g === 'tg3'; // الأول والثاني والثالث (We Can!) والرابع والخامس والسادس (Top Goal) الابتدائي
const isPEnF = (f) => !!f && !isMathF(f) && isPEnT(f.meta && f.meta.tmpl);
const isPEn = () => (EXAM ? isPEnF(EXAM) : prefs().subject !== 'math' && isPEnT(prefs().tmpl));
const opts3 = (t) => t === 'auto' || t === 'per' || isPEnT(t);
const isPrimG = (g) => !!(C[g] && C[g].primary);
const PE_GENRES = ['a recipe', 'an e-mail', 'an invitation card', 'an advertisement', 'a school notice', 'a restaurant menu'];
const PE_SECS = ['pread', 'pcomp', 'pgram', 'pvoc', 'pspell'];
const PE_ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const PE_QS = ['General Questions', 'Guided Composition', 'Reading Short Sentences', 'Grammar', 'Vocabulary', 'Orthography'];
const PE_MK = [7, 7, 7, 7, 7, 5];
const peItems = (f) => [...wsImgsOf(f), ...(f.vocab || []), ...(f.spelling || []), ...((f.prim && f.prim.ps) || []), ...((f.prim && f.prim.pf) || [])];

// كلمات الصور: الأولوية لما له صورة في المكتبة، ثم المحسوس، ثم بقية الكلمات
// صفات مجرّدة (small/big/tall…): صورتها رمزية (فأر للصغير مثلاً) فلا تصلح لسؤال «اكتب الكلمة تحت الصورة» عدا كتب We Can
const PIC_ABS = new Set(['small', 'big', 'tall', 'short', 'long', 'sad', 'happy', 'hot', 'cold', 'quiet', 'noisy', 'strong', 'weak', 'new', 'old', 'fast', 'slow', 'heavy', 'light', 'clean', 'dirty', 'large', 'little', 'young', 'full', 'empty']);
let PIC_GRADE = '';
const picW = (w) => !!libImg(w) && (/^wc/.test(PIC_GRADE) || !PIC_ABS.has(String(w).toLowerCase()));
function pePickWords(units, n, used, filt) {
  const ok = (w) => !used.has(w.toLowerCase()) && (!filt || filt(w));
  const tiers = [picW, (w) => PICTURABLE.has(w.toLowerCase()), () => true];
  let out = [];
  for (const t of tiers) { if (out.length >= n) break; out = out.concat(roundRobin(units, (u) => u.vocab.filter((w) => ok(w) && t(w)), n - out.length, used)); }
  return out;
}
function buildBlueprintPE(units, p, exclude) {
  PIC_GRADE = p.grade;
  const PC = p.tmpl === 'pC'; const A = p.tmpl === 'pA' || PC;
  const used = new Set((exclude || []).map((x) => String(x).toLowerCase()));
  const recent = recentWords(p.grade);
  const pick = (n, filt) => {
    const soft = new Set([...used, ...recent]);
    let a = pePickWords(units, n, soft, filt); a.forEach((x) => used.add(x.target.toLowerCase()));
    if (a.length < n) a = a.concat(pePickWords(units, n - a.length, used, filt));
    if (a.length < n) a = a.concat(pePickWords(C[p.grade].units, n - a.length, used, filt));
    return a;
  };
  const grammar = [...roundRobin(units, (u) => u.grammar, 7).map((s) => ({ ...s, kind: 'mcq' })), ...(A ? roundRobin(units, (u) => u.grammar, 2).map((s) => ({ ...s, kind: 'do' })) : [])];
  const nQA = 7; // رسمي: ٧
  const vocab = [...pick(A ? 7 : 5).map((s) => ({ ...s, kind: 'picture' })), ...(A ? [] : pick(2).map((s) => ({ ...s, kind: 'match' })))];
  const spelling = pick(A ? 5 : 10, (w) => /^[a-z]{3,10}$/i.test(w)).map((s) => ({ ...s, kind: 'spell' }));
  const qa = roundRobin(units, (u) => [`a simple question about the theme of Unit ${u.u} "${u.title}" (e.g. favourite things, jobs, family, food, hobbies)`], nQA).map((s) => ({ ...s, kind: 'qa' }));
  const ps = pick(PC ? 3 : A ? 4 : 5).map((s) => ({ ...s, kind: 'picsent' }));
  const pf = A ? pick(PC ? 4 : 3).map((s) => ({ ...s, kind: 'picfill' })) : [];
  const u0 = units[0];
  const opp = A && !PC ? [1, 2].map((k) => ({ kind: 'opp', unit: u0.u, unitTitle: u0.title, target: k === 1 ? 'a common everyday adjective (feelings or size) and its opposite' : 'a different common adjective (from the units if possible) and its opposite', words: shuffle(u0.vocab) })) : [];
  const tu = shuffle(units)[0];
  const text = A ? [] : [{ kind: 'text', unit: tu.u, unitTitle: tu.title, target: `${shuffle(PE_GENRES)[0]} related to the theme "${tu.title}"`, words: shuffle(tu.vocab) }];
  const lastC = new Set(histFor(p.grade).slice(0, 2).map((h) => h.cu));
  const cu = shuffle(units).sort((a, b) => (lastC.has(a.u) ? 1 : 0) - (lastC.has(b.u) ? 1 : 0))[0];
  const composition = { kind: 'composition', unit: cu.u, unitTitle: cu.title, target: PC ? `a short paragraph on a simple topic from the theme "${cu.title}" (a title like "My Favourite Sports" or "My Family")` : A ? `a short paragraph about yourself and your life (linked to the theme "${cu.title}")` : cu.writing, words: shuffle(cu.vocab) };
  return { grammar, vocab, spelling, composition, reading: null, prim: [...qa, ...ps, ...pf, ...opp, ...text] };
}
// حرف ناقص تختاره الأداة (لا الذكاء الاصطناعي)، وبديل متشابه لنموذج ٢
function peSpell(spec) {
  const w = String(spec.word || spec.target || '');
  let g = gapWord(w);
  if (!g) { const pos = Math.min(1, w.length - 1); g = { gapped: w.slice(0, pos) + '_' + w.slice(pos + 1), choices: [w[pos], 'e'], ans: 0 }; }
  const letter = g.choices[g.ans]; const alt = g.choices.find((c, j) => j !== g.ans) || 'e';
  const img = spec.img && !spec.lib ? spec.img : libImg(w);
  return { ...spec, word: w, gapped: g.gapped, letter: letter.toLowerCase(), alt: alt.toLowerCase(), altFirst: Math.random() < 0.5, img, lib: !!img && !(spec.img && !spec.lib), warn: false };
}
function peRearr(it) {
  if (!it || it.kind !== 'do') return it;
  const ans = norm(it.answer); const w = ans.replace(/[.?!]+$/, '').split(' ').filter(Boolean);
  if (w.length < 3) return { ...it, chunks: w, instruction: 'Rearrange' };
  const k = Math.min(5, Math.max(3, Math.ceil(w.length / 2))); const per = Math.ceil(w.length / k);
  const ch = []; for (let i = 0; i < w.length; i += per) ch.push(w.slice(i, i + per).join(' '));
  let sh = shuffle(ch); for (let t = 0; t < 6 && sh.join('|') === ch.join('|'); t++) sh = shuffle(ch);
  return { ...it, chunks: sh, instruction: 'Rearrange', answer: ans };
}
function normPE(raw, spec) {
  const r = raw || {};
  if (spec.kind === 'qa') return { ...spec, q: norm(r.q), a: norm(r.a), warn: !r.q || !r.a };
  if (spec.kind === 'picsent') {
    const right = norm(r.right); const wrong = norm(r.wrong); const ans = Math.random() < 0.5 ? 0 : 1; const img = libImg(spec.target);
    return { ...spec, word: spec.target, sents: ans === 0 ? [right, wrong] : [wrong, right], ans, img, lib: !!img, warn: !right || !wrong };
  }
  if (spec.kind === 'picfill') {
    let s = norm(r.s).replace(/_{2,}|\.{4,}|…+/g, '____'); const img = libImg(spec.target);
    if (!/____/.test(s)) { const re = new RegExp('\\b' + spec.target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i'); if (re.test(s)) s = s.replace(re, '____'); }
    return { ...spec, word: spec.target, s, img, lib: !!img, warn: (s.match(/____/g) || []).length !== 1 };
  }
  if (spec.kind === 'opp') return { ...spec, word: norm(r.word), opposite: norm(r.opposite), warn: !r.word || !r.opposite };
  if (spec.kind === 'text') {
    const mcq = (Array.isArray(r.mcq) ? r.mcq : []).slice(0, 2).map((q) => normMCQ({ q: q && q.q, options: q && q.options, answer: q && q.answer }, {}, 3));
    return { ...spec, title: norm(r.title), lines: (Array.isArray(r.lines) ? r.lines : []).map(norm).filter(Boolean).slice(0, 12), mcq, warn: mcq.length < 2 || mcq.some((x) => x.warn) };
  }
  return { ...spec };
}
function peSplit(list) {
  const by = (k) => list.filter((x) => x.kind === k);
  return { qa: by('qa'), ps: by('picsent'), pf: by('picfill'), opp: by('opp'), text: by('text')[0] || null };
}
// ترتيب الصناديق والتوصيل يُثبَّت مرة واحدة (حتى لا يتغير بين المعاينة والتنزيل)
function peOrders(f, force) {
  if (!f.prim) f.prim = { qa: [], ps: [], pf: [], opp: [], text: null };
  const o = f.pe = force ? {} : (f.pe || {}); const P = f.prim;
  const perm = (n) => { let a = shuffle([...Array(n).keys()]); for (let t = 0; t < 5 && n > 2 && a.some((x, i) => x === i); t++) a = shuffle([...Array(n).keys()]); return a; };
  if (!o.qa || o.qa.length !== P.qa.length) o.qa = perm(P.qa.length);
  const pics = (f.vocab || []).filter((x) => x.kind === 'picture');
  if (!o.vb || o.vb.length !== pics.length) o.vb = perm(pics.length);
  const pool = (f.meta && C[f.meta.grade] ? C[f.meta.grade].units.filter((u) => (f.meta.units || []).includes(u.u)).flatMap((u) => u.vocab) : []).filter((w) => /^[a-z]{3,}$/i.test(w));
  const usedW = new Set([...peItems(f).map((x) => String(x.word || x.target || '').toLowerCase())]);
  const extra = () => shuffle(pool).find((w) => !usedW.has(w.toLowerCase())) || 'water';
  if (P.pf.length && (!o.pfBox || o.pfBox.length !== P.pf.length + 1)) { o.pfX = extra(); o.pfBox = perm(P.pf.length + 1); }
  const defs = (f.vocab || []).filter((x) => x.kind === 'match');
  if (defs.length && (!o.dBox || o.dBox.length !== defs.length + 1)) { o.dX = extra(); o.dBox = perm(defs.length + 1); }
  if (!o.sp || o.sp.length !== (f.spelling || []).length) o.sp = perm((f.spelling || []).length);
  const c = f.composition;
  if (c && c.mode === 'wordbox' && (!o.cb || o.cb.length !== (c.answers || []).length)) o.cb = perm((c.answers || []).length);
  return o;
}

async function runPE(ex, bp, units, avoid, onProg) {
  const p = ex.meta; const A = p.tmpl === 'pA' || p.tmpl === 'pC';
  GEN_META = p;
  const av = (k) => (avoid && avoid[k] && avoid[k].length ? { avoid: avoid[k] } : {});
  const st = { pread: '', pcomp: '', pgram: '', pvoc: '', pspell: '' }; onProg && onProg(st);
  const jobs = {
    pread: () => callSection('prim', bp.prim, av('prim'), p).then((r) => { ex.prim = peSplit(bp.prim.map((s, i) => normPE((r.items || [])[i], s))); }),
    pcomp: () => (A ? callSection('composition', [bp.composition], { mode: 'words', nwords: 5, nblanks: 7, ...av('composition') }, p).then((r) => normComposition(r.data, bp.composition, 7)) : genCloze(bp.composition, { mode: 'wordbox', nwords: 0, nblanks: 7, ...av('composition') }, p, 7)).then((c) => { ex.composition = c; if (p.tmpl === 'pC' && ex.composition && ex.composition.words) ex.composition.words = ex.composition.words.slice(0, 5); }),
    pgram: () => callSection('grammar', bp.grammar, av('grammar'), p).then((r) => checkGrammar(bp.grammar.map((s, i) => normGrammar((r.items || [])[i], s)), p, () => { st.pgram = 'rev'; onProg && onProg(st); })).then((l) => { ex.grammar = l.map(peRearr); }),
    pvoc: async () => {
      const m = bp.vocab.filter((x) => x.kind === 'match'); let got = [];
      if (m.length) { const r = await callSection('vocab', m, av('vocab'), p); got = m.map((s, i) => normVocab((r.items || [])[i], s)); }
      ex.vocab = bp.vocab.map((s) => (s.kind === 'match' ? got.shift() : normVocab(null, s)));
    },
    pspell: async () => { ex.spelling = bp.spelling.map(peSpell); },
  };
  const errors = [];
  await Promise.all(Object.entries(jobs).map(async ([k, fn]) => {
    for (let attempt = 0; attempt < 2; attempt++) {
      try { await fn(); st[k] = 'ok'; onProg && onProg(st); return; } catch (e) { if (attempt === 1) { st[k] = 'err'; onProg && onProg(st); errors.push(e.message); } }
    }
  }));
  peOrders(ex, true);
  GEN_META = null;
  return errors;
}
async function peRegen(section, idx) {
  const p = EXAM.meta; const A = p.tmpl === 'pA' || p.tmpl === 'pC'; const units = C[p.grade].units.filter((u) => p.units.includes(u.u));
  const host = idx != null ? document.querySelector(`.it[data-sec="${section}"][data-i="${idx}"], .pc[data-sec="${section}"][data-i="${idx}"]`) : $('sec-' + section);
  rgBusy(host);
  const spec = ({ kind, unit, unitTitle, target, words }) => ({ kind, unit, unitTitle, target, words });
  const keepImg = (n, o) => (o && o.img && !o.lib ? { ...n, img: o.img, lib: false } : n);
  try {
    GEN_META = p;
    if (section === 'composition') {
      const cur = EXAM.composition; const s = cur ? spec(cur) : buildBlueprintPE(units, p).composition;
      if (A) { const r = await callSection('composition', [s], { mode: 'words', nwords: 5, nblanks: 7 }, p); EXAM.composition = normComposition(r.data, s, 7); }
      else EXAM.composition = await genCloze(s, { mode: 'wordbox', nwords: 0, nblanks: 7 }, p, 7);
      if (p.tmpl === 'pC' && EXAM.composition && EXAM.composition.words) EXAM.composition.words = EXAM.composition.words.slice(0, 5);
    } else if (section === 'prim') {
      const P = EXAM.prim; const flat = [...P.qa, ...P.ps, ...P.pf, ...P.opp, ...(P.text ? [P.text] : [])];
      const list = flat.length ? flat : buildBlueprintPE(units, p).prim;
      const which = idx == null ? list.map((_, i) => i) : [idx];
      const r = await callSection('prim', which.map((i) => spec(list[i])), {}, p);
      which.forEach((i, j) => { list[i] = keepImg(normPE((r.items || [])[j], spec(list[i])), list[i]); });
      EXAM.prim = peSplit(list);
    } else if (section === 'spelling') {
      if (idx == null) EXAM.spelling = EXAM.spelling.map((x) => peSpell(x)); else EXAM.spelling[idx] = peSpell(EXAM.spelling[idx]);
    } else if (section === 'grammar') {
      const which = idx == null ? EXAM.grammar.map((_, i) => i) : [idx];
      const specs = which.map((i) => spec(EXAM.grammar[i]));
      const r = await callSection('grammar', specs, {}, p);
      const fresh = (await checkGrammar(specs.map((s, j) => normGrammar((r.items || [])[j], s)), p)).map(peRearr);
      which.forEach((i, j) => { EXAM.grammar[i] = fresh[j]; });
    } else if (section === 'vocab') {
      const which = idx == null ? EXAM.vocab.map((_, i) => i) : [idx];
      const m = which.filter((i) => EXAM.vocab[i].kind === 'match');
      if (m.length) { const r = await callSection('vocab', m.map((i) => spec(EXAM.vocab[i])), {}, p); m.forEach((i, j) => { EXAM.vocab[i] = normVocab((r.items || [])[j], spec(EXAM.vocab[i])); }); }
      if (idx == null) { // صور جديدة: كلمات أخرى
        const bp = buildBlueprintPE(units, p, EXAM.vocab.map((x) => x.word));
        let k = 0; EXAM.vocab = EXAM.vocab.map((x) => (x.kind === 'picture' ? normVocab(null, bp.vocab[k++] || x) : x));
      }
    }
    GEN_META = null;
    peOrders(EXAM, true); saveDraft(); renderEditor();
  } catch (e) { GEN_META = null; toast(e.message); host?.classList.remove('busy'); }
}

// ---------- التحرير ----------
function pePicTile(sec, i, path, it, extra) {
  return `<div class="pc" data-sec="${sec}" data-i="${i}" data-path="${path}">
    <div class="drop" data-pic="${path}" title="اضغط لاختيار صورة">${it.img ? `<span class="done">${it.lib ? 'من المكتبة' : '✓'}</span><img src="${it.img}" alt="">` : `${UP_SVG}<span class="w">${esc(it.word)}</span><span class="lbl">اضغط لاختيار صورة</span>`}</div>
    <div class="meta"><span class="lbl">الكلمة / الصورة</span>${inp(`${path}.word`, it.word, 'word')}${extra || ''}
      <div class="row">${it.img ? `<button class="btn sec sm" data-pic="${path}">تغيير</button><button class="btn sec sm" data-delpic="${path}">حذف</button>` : `<button class="btn sm" data-pic="${path}">رفع صورة</button>`}${rbtn(sec, i)}</div></div></div>`;
}
function peEditor() {
  if (EXAM.meta.tmpl === 'pW') return wsEditor();
  const E = EXAM; const PC = E.meta.tmpl === 'pC'; const A = E.meta.tmpl === 'pA' || PC; const MK = PC ? PC_MK : PE_MK; const P = E.prim || { qa: [], ps: [], pf: [], opp: [], text: null };
  peOrders(E);
  const none = '<div class="muted">لم يُولَّد — اضغط «↻ القسم».</div>';
  let h = '';
  // ١ الأسئلة العامة
  let q1 = P.qa.length ? `<div class="sub">توصيل السؤال بإجابته (تُخلط الإجابات تلقائياً في الورقة${PC ? '، وتُرقَّم A–G' : ''})</div>` : none;
  P.qa.forEach((it, i) => { q1 += `<div class="it${it.warn ? ' warn' : ''}" data-sec="prim" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('prim', i)}</div><div class="two"><div>${inp(`prim.qa.${i}.q`, it.q, 'Question')}</div><div>${inp(`prim.qa.${i}.a`, it.a, 'Answer')}</div></div></div>`; });
  h += secCard('prim', 'السؤال الأول — General Questions', MK[0], q1);
  // ٢ التعبير الموجّه
  const c = E.composition; let q2 = '';
  if (!c) q2 = none;
  else if (c.mode === 'words') q2 = `<div class="row" style="margin-bottom:6px">${tagOf(c)}</div><label class="f">أ) Write a short paragraph about (…)${inp('composition.title', c.title)}</label>
      <label class="f" style="margin-top:6px">الكلمات المساعدة (افصل بينها بفاصلة)<input type="text" class="en" data-words="1" value="${esc((c.words || []).join(', '))}"></label>
      <label class="f" style="margin-top:6px">نموذج إجابة (في نموذج الإجابة فقط)${area('composition.model', c.model, 3)}</label>`;
  else q2 = `<div class="row" style="margin-bottom:6px">${tagOf(c)}</div><label class="f">عنوان الفقرة${inp('composition.title', c.title)}</label><label class="f" style="margin-top:8px">الفقرة (الفراغ = ____)${area('composition.paragraph', c.paragraph, 4)}</label><div class="sub">كلمات الصندوق (بترتيب الفراغات)</div><div class="opts">${(c.answers || []).map((a, i) => `<label class="opt"><span class="muted">${i + 1}</span>${inp(`composition.answers.${i}`, a)}</label>`).join('')}</div>`;
  if (A) {
    q2 += '<div class="sub">ب) رتّب الكلمات (تُقسَّم الجملة الصحيحة وتُخلط تلقائياً)</div>';
    E.grammar.forEach((it, i) => { if (it.kind === 'do') q2 += `<div class="it${it.warn ? ' warn' : ''}" data-sec="grammar" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('grammar', i)}</div><div class="en" dir="ltr" style="padding:4px 2px;font-weight:600">${esc((it.chunks || []).join(' – '))}</div><div><span class="muted">الجملة الصحيحة:</span> ${inp(`grammar.${i}.answer`, it.answer, 'Answer')}</div></div>`; });
    q2 += '<div class="sub">ج) اكتب الضد</div>';
    P.opp.forEach((it, i) => { const gi = P.qa.length + P.ps.length + P.pf.length + i; q2 += `<div class="it${it.warn ? ' warn' : ''}" data-sec="prim" data-i="${gi}"><div class="it-h"><span></span>${rbtn('prim', gi)}</div><div class="two"><div>${inp(`prim.opp.${i}.word`, it.word, 'word')}</div><div>${inp(`prim.opp.${i}.opposite`, it.opposite, 'opposite')}</div></div></div>`; });
  }
  h += secCard('composition', 'السؤال الثاني — ' + (PC ? 'Controlled Writing' : 'Guided Composition') + '', MK[1], q2);
  // ٣ القراءة
  let q3 = P.ps.length ? `<div class="sub">أ) طابق الجملة بالصورة — اختر الجملة الصحيحة وارفع الصور (${P.ps.filter((x) => x.img).length} من ${P.ps.length})</div><div class="pics">` : none;
  P.ps.forEach((it, i) => {
    const gi = P.qa.length + i;
    const ex = (it.sents || []).map((s, j) => `<label class="opt${it.ans === j ? ' ok' : ''}" style="margin-top:4px"><input type="radio" name="ps${i}" data-ans="prim.ps.${i}" value="${j}"${it.ans === j ? ' checked' : ''}><span class="muted">${'ab'[j]}-</span><input type="text" data-p="prim.ps.${i}.sents.${j}" value="${esc(s)}"></label>`).join('');
    q3 += pePicTile('prim', gi, `prim.ps.${i}`, it, `<div class="opts" style="display:block">${ex}</div>`);
  });
  if (P.ps.length) q3 += '</div>';
  if (P.pf.length) {
    q3 += `<div class="sub">ب) أكمل الجملة من الصندوق تحت الصورة — الكلمة الزائدة في الصندوق: <b class="en">${esc((E.pe || {}).pfX || '')}</b></div><div class="pics">`;
    P.pf.forEach((it, i) => { const gi = P.qa.length + P.ps.length + i; q3 += pePicTile('prim', gi, `prim.pf.${i}`, it, `<span class="lbl">الجملة (الفراغ = ____)</span>${inp(`prim.pf.${i}.s`, it.s, 'sentence')}`); });
    q3 += '</div>';
  }
  if (P.text) {
    const t = P.text; const gi = P.qa.length + P.ps.length + P.pf.length + P.opp.length;
    q3 += `<div class="sub">ب) نص قصير وسؤالان</div><div class="it${t.warn ? ' warn' : ''}" data-sec="prim" data-i="${gi}"><div class="it-h">${tagOf(t)}${rbtn('prim', gi)}</div><label class="f">العنوان${inp('prim.text.title', t.title)}</label><label class="f" style="margin-top:6px">أسطر النص (كل سطر وحده)<textarea class="en" rows="6" data-lines="1">${esc((t.lines || []).join('\n'))}</textarea></label>
      ${t.mcq.map((q, i) => `<div style="margin-top:6px">${inp(`prim.text.mcq.${i}.stem`, q.stem)}${optsHTML(`prim.text.mcq.${i}`, q, 'tx' + i)}</div>`).join('')}</div>`;
  }
  h += secCard('reading', 'السؤال الثالث — Reading Short Sentences', MK[2], q3);
  // ٤ القواعد
  let q4 = E.grammar.some((x) => x.kind === 'mcq') ? '<div class="sub">اختيار من ثلاثة (درجة لكل فقرة) — الفراغ ____ يُستبدل بالخيارات بين قوسين في الورقة</div>' : none;
  E.grammar.forEach((it, i) => { if (it.kind === 'mcq') q4 += `<div class="it${it.warn ? ' warn' : ''}" data-sec="grammar" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('grammar', i)}</div>${inp(`grammar.${i}.stem`, it.stem)}${optsHTML(`grammar.${i}`, it, 'g' + i)}</div>`; });
  h += secCard('grammar', 'السؤال الرابع — Grammar', MK[3], q4);
  // ٥ المفردات
  const V = E.vocab; let q5 = V.length ? '' : none;
  const pics = V.map((x, i) => [x, i]).filter(([x]) => x.kind === 'picture');
  if (pics.length) { q5 += `<div class="sub">أ) اكتب الكلمة تحت الصورة — ارفع صورة لكل كلمة (${pics.filter(([x]) => x.img).length} من ${pics.length})</div><div class="pics">`; pics.forEach(([it, i]) => { q5 += pePicTile('vocab', i, `vocab.${i}`, it); }); q5 += '</div>'; }
  if (V.some((x) => x.kind === 'match')) {
    q5 += `<div class="sub">ب) أكمل بالكلمة المناسبة من الصندوق (تعريفات) — الكلمة الزائدة: <b class="en">${esc((E.pe || {}).dX || '')}</b></div>`;
    V.forEach((it, i) => { if (it.kind === 'match') q5 += `<div class="it${it.warn ? ' warn' : ''}" data-sec="vocab" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('vocab', i)}</div><div class="two"><div>${inp(`vocab.${i}.word`, it.word, 'word')}</div><div>${inp(`vocab.${i}.meaning`, it.meaning, 'meaning')}</div></div></div>`; });
  }
  h += secCard('vocab', 'السؤال الخامس — Vocabulary', MK[4], q5);
  // ٦ الإملاء
  let q6 = E.spelling.length ? `<div class="sub">${A ? 'أكمل الحرف الناقص من صندوق الحروف' : 'اختر الحرف الناقص من حرفين (½ لكل فقرة)'} — ارفع صورة لكل كلمة (${E.spelling.filter((x) => x.img).length} من ${E.spelling.length})</div><div class="pics">` : none;
  E.spelling.forEach((it, i) => { q6 += pePicTile('spelling', i, `spelling.${i}`, it, `<div class="en" dir="ltr" style="font-weight:700;padding:4px 0">${esc(String(it.gapped || '').replace('_', '__'))} <span class="muted">(${esc(it.letter)}${A ? '' : ' / ' + esc(it.alt)})</span></div>`); });
  if (E.spelling.length) q6 += '</div>';
  h += secCard('spelling', 'السؤال السادس — Orthography', MK[5], q6);
  $('secNav').innerHTML = '<button data-go="prim">العامة</button><button data-go="composition">التعبير</button><button data-go="reading">القراءة</button><button data-go="grammar">القواعد</button><button data-go="vocab">المفردات</button><button data-go="spelling">الإملاء</button><button data-go="coverage">الشمول</button>';
  $('edBody').innerHTML = h;
  renderCoverage();
}

// ---------- الورقة ----------
function peGrade(m) { const b = C[m.grade] || {}; return { ar: b.gradeAr || 'السادس الابتدائي', en: b.gradeEn || '6th Elementary Grade' }; }
function peTerm(m) { return m.term === '2' ? { ar: 'الثاني', en: 'Second' } : { ar: 'الأول', en: 'First' }; }
const peYear = (m) => String(m.year || '').trim();
const peGap = () => '<span class="pe-dots">…………………</span>';
function peStem(q, ka) { // ____ ← (أ – ب – جـ)
  const o = `<b>(${q.options.map((x, j) => (ka && j === q.ans ? `<span class="ka"><u>${esc(x)}</u></span>` : esc(x))).join(' – ')})</b>`;
  const s = esc(q.stem || '');
  return /_{2,}/.test(s) ? s.replace(/_{2,}/, o) : `${s} ${o}`;
}
function peSent(s, ans, ka) { const t = esc(s || ''); const fill = ka ? `<span class="ka">${esc(ans)}</span>` : peGap(); return /_{2,}/.test(t) ? t.replace(/_{2,}/, fill) : `${t} ${fill}`; }
function peCover(m) {
  const A = m.tmpl === 'pA'; const g = peGrade(m); const t = peTerm(m); const y = peYear(m) || '144…';
  const info = `<div class="pe-ar">${[`التاريخ: &nbsp; / &nbsp; / ${y}هـ`, `الصف: ${g.ar}`, `الزمن: ${m.time || 'ساعة ونصف'}`, 'المادة: اللغة الإنجليزية'].map((x) => `<div>${art(x.replace(/&nbsp;/g, ' '))}</div>`).join('')}</div>`;
  let h = `<div class="pe-top">${info}<img class="logo" src="${LOGO}" alt=""><div class="pe-book">${esc(C[m.grade].name)}<small>${esc(m.school || schoolDef(m))}</small></div></div><hr class="pe-hr">`;
  if (A) {
    h += `<div class="pe-cbox">${[`أسئلة اختبار مادة اللغة الإنجليزية للصف ${g.ar}`, `للعام الدراسي ${y} هـ`, `الفصل الدراسي ${t.ar}`, 'عدد الأوراق: ......'].map((x) => `<div>${art(x)}</div>`).join('')}</div>
    <div class="pe-ibox">${['اسم الطالب: ..........................................................................', 'رقم الجلوس: ......................................................................', 'اليوم: ..........................................', `التاريخ: ......... / ......... / ${y} هـ`, 'الزمن: ..............................'].map((x) => `<div>${art(x)}</div>`).join('')}</div>
    <table class="pe-mt"><tr><th style="width:12%"></th><th>Questions</th><th style="width:14%">Mark</th><th style="width:24%">Student's mark</th></tr>${PE_QS.map((q, i) => `<tr><td>Q${i + 1}</td><td>${q}</td><td><b>${PE_MK[i]}</b></td><td></td></tr>`).join('')}<tr><td colspan="2"><b>Total :</b></td><td><b>40</b></td><td></td></tr></table>
    <div class="pe-sig"><div>${art('المصحح: ..................................................... التوقيع: ...........................')}</div><div>${art('المراجع: ..................................................... التوقيع: ...........................')}</div><div class="pe-tch">${art('معلم المادة: ' + (m.teacher ? esc(m.teacher) : '............................'))}</div></div>`;
  } else {
    h += `<div class="pe-title">${art(`الاختبار النهائي لمادة اللغة الإنجليزية – الصف ${g.ar} – الفصل الدراسي ${t.ar} (${roundAr(m)}${isAltM(m) ? ' – الاختبار البديل' : ''}) لعام ${y} هـ`)}</div>
    <div class="pe-inst">${['عزيزي الطالب:', '- استعن بالله ثم أجب عن الأسئلة', '- فضلاً تأكد من كتابة اسمك الرباعي ورقم الجلوس', '- الإجابة باللون الأزرق فقط'].map((x, i) => `<div${i ? '' : ' class="b"'}>${art(x)}</div>`).join('')}</div>
    <table class="pe-st2" dir="rtl"><tr><td class="l">${art('اسم الطالب رباعياً')}</td><td colspan="3"></td></tr><tr><td class="l">${art('رقم الجلوس:')}</td><td></td><td>${art('الصف: ' + g.ar)}</td><td>${art('المادة: اللغة الإنجليزية')}</td></tr><tr><td class="l">${art('اليوم:')}</td><td colspan="3">${art(`التاريخ: ...... / ...... / ${y} هـ`)}</td></tr></table>
    <table class="pe-mt2" dir="rtl"><tr><th>${art('السؤال')}</th><th style="width:11%">${art('الدرجة رقماً')}</th><th style="width:27%">${art('الدرجة كتابة')}</th><th style="width:12%">${art('المصحح وتوقيعه')}</th><th style="width:12%">${art('المراجع وتوقيعه')}</th><th style="width:12%">${art('المدقق وتوقيعه')}</th></tr>
      ${PE_QS.map((q) => `<tr><td class="q">${q}</td><td></td><td class="w">${art('فقط')}</td><td></td><td></td><td></td></tr>`).join('')}<tr class="tot"><td>${art('المجموع')}</td><td><b>40</b></td><td class="w">${art('فقط')}</td><td></td><td></td><td></td></tr></table>`;
  }
  return h;
}
function peHead2(m) {
  const A = m.tmpl === 'pA'; const g = peGrade(m); const t = peTerm(m); const y = peYear(m) || '144…';
  if (!A) return `<div class="pe-eh"><div></div><div class="r">${g.en}<br>Time: ${esc(/ساعة ونصف/.test(m.time || 'ساعة ونصف') ? 'An hour and a half' : (m.time || ''))}<br>Number of papers: ......</div></div><div class="pe-ec">Final Exam – ${t.en} Term – ${esc(y)} AH${formLine(m)}</div><hr class="pe-hr">`;
  return `<table class="pe-gt" dir="rtl"><tr><td class="l">${art('الدرجة رقماً')}</td><td><b>40</b></td><td class="l">${art('الدرجة كتابة')}</td><td>${art('درجة فقط')}</td><td class="l">${art('اسم المصحح')}</td><td class="l">${art('توقيعه')}</td><td class="l">${art('اسم المراجع')}</td><td class="l">${art('توقيعه')}</td></tr><tr class="e"><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr></table>
    <div class="pe-l1">${art(`اختبار اللغة الإنجليزية نهائي – ${roundAr(m)}${isAltM(m) ? ' (البديل)' : ''} – للصف ${g.ar} – الفصل الدراسي ${t.ar} ${y}هـ`)}${formLine(m)}</div>
    <div class="pe-l2">${art('اسم الطالب: ........................................................   الفصل: ..................')}</div>`;
}
const peSH = (i, mark) => `<div class="pe-sh"><span>${PE_ROMAN[i]}. <u>${PE_QS[i]}:</u></span>${frac(mark)}</div>`;
const peST = (t) => `<div class="pe-st">${t}</div>`;
const peImg = (it) => (it && it.img ? `<img src="${it.img}" alt="">` : '<span class="pe-noimg"></span>');
function primEnBody(ka) {
  if (EXAM.meta.tmpl === 'pW') return wsBody(ka);
  if (EXAM.meta.tmpl === 'pC') return primEnBodyC(ka);
  const E = EXAM; const m = E.meta; const A = m.tmpl === 'pA'; const P = E.prim || { qa: [], ps: [], pf: [], opp: [], text: null }; const O = peOrders(E);
  const K = (t) => (ka ? `<span class="ka">${t}</span>` : '');
  let h = '';
  if (ka) h += keyBanner();
  else h += `${peCover(m)}<div class="pbreak keypage">`;
  h += ka ? '' : peHead2(m);
  if (coverAny() && !ka) h = coverHTML() + '<div class="keypage">';
  // I
  if (P.qa.length) {
    h += `<div class="keep">${peSH(0, 7)}${peST('A- <u>Match the questions with the correct answers:</u>')}<table class="pe-match"><colgroup><col style="width:50%"><col style="width:7%"><col></colgroup>${A ? '' : '<tr><th>A</th><th></th><th>B</th></tr>'}`;
    P.qa.forEach((q, i) => { const j = O.qa[i]; const a = P.qa[j]; h += `<tr><td>${i + 1}. ${esc(q.q)}</td><td class="c">${K(j + 1)}</td><td>${esc(a.a)}</td></tr>`; });
    h += '</table></div>';
  }
  // II
  const c = E.composition;
  if (c || (A && (E.grammar.some((x) => x.kind === 'do') || P.opp.length))) {
    h += `<div class="keep">${peSH(1, 7)}`;
    if (c && c.mode === 'words') {
      h += `<div class="pe-ct"><u>A. Write a short paragraph about ${esc(c.title || 'yourself')}.</u></div><div class="pe-ct2"><u>Use the helping words to help you :</u></div><div class="pe-hw">${(c.words || []).map(esc).join(' – ')}</div>`;
      h += ka ? `<div class="kmodel">${K(esc(c.model || ''))}</div></div>` : `${'<div class="pe-line"></div>'.repeat(6)}</div>`;
    } else if (c) {
      const box = O.cb.map((k) => esc(c.answers[k])).join(' – ');
      let n = 0; const para = esc(c.paragraph || '').replace(/_{2,}/g, () => { const a = c.answers[n++] || ''; return ka ? `<span class="ka">${esc(a)}</span>` : peGap(); });
      h += `${peST(`A- <u>Complete the paragraph about <i>${esc(c.title)}</i>. Use the words from the box.</u>`)}<div class="pe-box">${box}</div><div class="pe-para"><div class="t"><u>${esc(c.title)}</u></div><p>${para}</p></div></div>`;
    }
    if (A) {
      const dos = E.grammar.filter((x) => x.kind === 'do');
      if (dos.length) { h += `<div class="keep">${peST('B. <u>Rearrange the words to form sentences:</u>')}`; dos.forEach((it, i) => { h += `<div class="pe-rr">${i + 1}- ${(it.chunks || []).map(esc).join(' – ')}</div>${ka ? `<div class="pe-rra">${K(esc(it.answer))}</div>` : '<div class="pe-line"></div>'}`; }); h += '</div>'; }
      if (P.opp.length) h += `<div class="keep">${peST('C. <u>Write the opposite :</u>')}<table class="pe-opp"><tr>${P.opp.map((o, i) => `<td>${i + 1}- ${esc(o.word)} # ${ka ? K(esc(o.opposite)) : peGap()}</td>`).join('')}</tr></table></div>`;
    }
  }
  // III
  if (P.ps.length || P.pf.length || P.text) {
    h += `<div class="keep">${peSH(2, 7)}`;
    if (P.ps.length) h += `${peST('A- <u>Read the sentences then match them with the correct pictures:</u>')}<table class="pe-ps"><tr>${P.ps.map((it) => `<td class="im">${peImg(it)}</td>`).join('')}</tr><tr>${P.ps.map((it) => `<td>${(it.sents || []).map((s, j) => `<div>${ka && j === it.ans ? K(`${'ab'[j]}- ${esc(s)}`) : `${'ab'[j]}- ${esc(s)}`}</div>`).join('')}</td>`).join('')}</tr></table>`;
    h += '</div>';
    if (P.pf.length) {
      const words = [...P.pf.map((x) => x.word), O.pfX]; const box = O.pfBox.map((k) => esc(words[k])).join(' – ');
      h += `<div class="keep">${peST('B- <u>Read and complete. Use the words in the box:</u>')}<div class="pe-box">${box}</div><table class="pe-pf"><tr>${P.pf.map((it) => `<td><div class="im">${peImg(it)}</div><div>${peSent(it.s, it.word, ka)}</div></td>`).join('')}</tr></table></div>`;
    }
    if (P.text) {
      const t = P.text;
      h += `<div class="keep">${peST('B- <u>Look at the text and choose the best option.</u>')}<table class="pe-tx"><tr><td class="q">${t.mcq.map((q, i) => `<div class="qq">${i + 1}- <u>${esc(q.stem)}</u></div>${q.options.map((o, j) => `<div class="oo">${ka && j === q.ans ? K(`${'abc'[j]}- ${esc(o)}`) : `${'abc'[j]}- ${esc(o)}`}</div>`).join('')}`).join('')}</td><td><div class="pe-txt"><div class="tt">${esc(t.title)}</div>${(t.lines || []).map((l) => `<div>${esc(l)}</div>`).join('')}</div></td></tr></table></div>`;
    }
  }
  // IV
  const gm = E.grammar.filter((x) => x.kind === 'mcq');
  if (gm.length) h += `<div class="keep">${peSH(3, 7)}${peST('A- <u>Choose the correct answer:</u>')}${gm.map((q, i) => `<div class="pe-g">${i + 1}. ${peStem(q, ka)}</div>`).join('')}</div>`;
  // V
  const pics = E.vocab.filter((x) => x.kind === 'picture'); const defs = E.vocab.filter((x) => x.kind === 'match');
  if (pics.length) {
    const per = pics.length > 5 ? 4 : pics.length; const rows = []; for (let i = 0; i < pics.length; i += per) rows.push(pics.slice(i, i + per));
    h += `<div class="keep">${peSH(4, 7)}${peST('A- <u>Write the words under the correct pictures:</u>')}<div class="pe-box">${O.vb.map((k) => esc(pics[k].word)).join(' – ')}</div><table class="pe-vp">${rows.map((r) => `<tr>${r.map((it) => `<td class="im">${peImg(it)}</td>`).join('')}${'<td class="x"></td>'.repeat(per - r.length)}</tr><tr class="a">${r.map((it) => `<td>${K(esc(it.word))}</td>`).join('')}${'<td class="x"></td>'.repeat(per - r.length)}</tr>`).join('')}</table></div>`;
  }
  if (defs.length) {
    const words = [...defs.map((x) => x.word), O.dX];
    h += `<div class="keep">${peST('B- <u>Fill in the blanks with the words from the box.</u>')}<table class="pe-df"><tr><th>${O.dBox.map((k) => esc(words[k])).join(' – ')}</th></tr>${defs.map((d, i) => `<tr><td>${i + 1}- ${ka ? K(esc(d.word)) : peGap()} : ${esc(d.meaning)}</td></tr>`).join('')}</table></div>`;
  }
  // VI
  const sp = E.spelling;
  if (sp.length) {
    const gw = (it) => esc(String(it.gapped || '')).replace('_', ka ? `<span class="ka">${esc(it.letter)}</span>` : '__');
    if (A) {
      h += `<div class="keep">${peSH(5, 5)}<div class="pe-st pe-spl">A- <u>Fill in the missing letters:</u><span class="pe-lb">${O.sp.map((k) => esc(sp[k].letter)).join(' – ')}</span></div><table class="pe-sp"><tr>${sp.map((it) => `<td class="im">${peImg(it)}</td>`).join('')}</tr><tr class="w">${sp.map((it) => `<td>${gw(it)}</td>`).join('')}</tr></table></div>`;
    } else {
      const rows = []; for (let i = 0; i < sp.length; i += 5) rows.push(sp.slice(i, i + 5));
      h += `<div class="keep">${peSH(5, 5)}${peST('A- <u>Choose the correct missing letters:</u>')}<table class="pe-sp2">${rows.map((r) => `<tr>${r.map((it) => `<td colspan="2" class="im">${peImg(it)}<div class="w">${gw(it)}</div></td>`).join('')}</tr><tr class="l">${r.map((it) => { const ls = it.altFirst ? [it.alt, it.letter] : [it.letter, it.alt]; return ls.map((l) => `<td${ka && l === it.letter ? ' class="kc"' : ''}>${ka && l === it.letter ? K(esc(l)) : esc(l)}</td>`).join(''); }).join('')}</tr>`).join('')}</table></div>`;
    }
  }
  if (!ka) h += `<div class="pe-end"><b>END OF QUESTIONS</b><br><b>BEST OF LUCK</b>${m.teacher ? `<br><b>${esc(m.teacher)}</b>` : ''}</div></div>`;
  return h;
}
// ---------- نموذج الصفوف الثالث إلى السادس الابتدائي (pC): ورقة واحدة بلا غلاف ----------
// I أسئلة عامة ٧ · II كتابة موجّهة ٧ (فقرة ٥ + ترتيب ٢) · III قراءة جمل قصيرة ٧ (صور ٣ + إكمال ٤) · IV قواعد ٧ · V مفردات ٧ · VI إملاء ٥
const PC_QS = ['General Questions', 'Controlled Writing', 'Reading Short Sentences', 'Grammar', 'Vocabulary', 'Orthography (Spelling)'];
const PC_MK = [7, 7, 7, 7, 7, 5]; // مطابق لجدول توزيع الدرجات الرسمي (المرحلة الابتدائية)
const PC_L = 'ABCDEFGHIJ';
const pcTime = (m) => { const t = String(m.time || '').trim(); return !t || /ساعة ونصف/.test(t) ? '1.5 hours' : t; };
const pcYear = (m) => { const y = peYear(m); return /^14\d\d$/.test(y) ? `${y} AH` : y || '……'; };
function pcTitle(m) { const g = peGrade(m); return { t: `${C[m.grade].name} — English Language Test`, s: `${g.en} | ${peTerm(m).en} Semester${showForm(m) ? ' | ' + FORM_EN[m.form || 'A'] : ''} | Total: 40 Marks` }; }
function primEnBodyC(ka) {
  const E = EXAM; const m = E.meta; const P = E.prim || { qa: [], ps: [], pf: [], opp: [], text: null }; const O = peOrders(E);
  const K = (t) => `<span class="ka">${t}</span>`; const BL = '<span class="pc-bl"></span>';
  const SH = (i, sub) => `<div class="pc-sh">${PE_ROMAN[i]}. ${PC_QS[i]} (${PC_MK[i]} Marks)</div>${sub ? `<div class="pc-st">${sub}</div>` : ''}`;
  const T = pcTitle(m);
  let h = ka ? keyBanner() : '';
  // الكليشة: شعار الوزارة · إدارة التعليم · المدرسة · الزمن · العام الدراسي
  h += `<table class="pc-hd"><tr><td class="l">${esc(m.directorate || 'Education Directorate')}<br>${esc(m.school || schoolDef(m))}</td><td class="c"><img src="${LOGO}" alt=""></td><td class="r">Time: ${esc(pcTime(m))}<br>Academic Year: ${esc(pcYear(m))}</td></tr></table>`;
  h += `<div class="pc-s">${esc(T.s)}</div><div class="pc-name">Student Name: <span class="pc-u" style="width:42%"></span> Class: <span class="pc-u" style="width:14%"></span> Date: <span class="pc-u" style="width:16%"></span></div>`;
  if (coverAny()) h = ka ? keyBanner() : coverHTML();
  // I
  if (P.qa.length) {
    const n = P.qa.length; const pos = []; O.qa.forEach((j, i) => { pos[j] = i; });
    h += `<div class="keep">${SH(0, `A. Match each question with the correct answer. Write the answer letter in the blank. (${n} × 1 = ${n})`)}<table class="pc-tb"><tr><th>Question</th><th>Answer</th></tr>`;
    P.qa.forEach((q, i) => { const a = P.qa[O.qa[i]]; h += `<tr><td>${i + 1}. ${esc(q.q)} ${ka ? K(PC_L[pos[i]]) : BL}</td><td>${PC_L[i]}. ${esc(a.a)}</td></tr>`; });
    h += '</table></div>';
  }
  // II
  const c = E.composition; const dos = E.grammar.filter((x) => x.kind === 'do');
  if (c || dos.length) {
    h += `<div class="keep">${SH(1)}`;
    if (c) {
      h += `<div class="pc-st">A. Write a short paragraph about “${esc(c.title || 'My Day')}”. Use the helping words. (5 marks)</div><div class="pc-hw">${(c.words || []).map(esc).join(' – ')}</div>`;
      h += ka ? `<div class="kmodel">${K(esc(c.model || ''))}</div>` : '<div class="pc-ln"></div>'.repeat(5);
    }
    h += '</div>';
    if (dos.length) h += `<div class="keep"><div class="pc-st">B. Rearrange the words to make correct sentences. (${dos.length} × 1 = ${dos.length})</div>${dos.map((it, i) => `<div class="pc-rr">${i + 1}. ${(it.chunks || []).map(esc).join(' · ')} → ${ka ? K(esc(it.answer)) : '<span class="pc-u" style="width:52%"></span>'}</div>`).join('')}</div>`;
  }
  // III
  if (P.ps.length || P.pf.length) {
    if (P.ps.length) h += `<div class="keep">${SH(2, `A. Read and choose the correct sentence for each picture. Write (a) or (b). (${P.ps.length} × 1 = ${P.ps.length})`)}<table class="pc-ps"><tr>${P.ps.map((it) => `<td><div class="im">${peImg(it)}</div>${(it.sents || []).map((s, j) => `<div>${ka && j === it.ans ? K(`${'ab'[j]}. ${esc(s)}`) : `${'ab'[j]}. ${esc(s)}`}</div>`).join('')}${ka ? '' : '<div class="pc-ans">Answer: ( &nbsp;&nbsp;&nbsp; )</div>'}</td>`).join('')}</tr></table></div>`;
    else h += SH(2);
    if (P.pf.length) {
      const box = O.pfBox.filter((k) => k < P.pf.length).map((k) => esc(P.pf[k].word)).join(' – ');
      h += `<div class="keep"><div class="pc-st">B. Read and complete. Use the words in the box. (${P.pf.length} × 1 = ${P.pf.length})</div><div class="pc-box">${box}</div>${P.pf.map((it, i) => `<div class="pc-rr">${i + 1}. ${peSent(it.s, it.word, ka).replace('class="pe-dots">…………………', 'class="pe-dots">________________')}</div>`).join('')}</div>`;
    }
  }
  // IV
  const gm = E.grammar.filter((x) => x.kind === 'mcq');
  if (gm.length) h += `<div class="keep">${SH(3, `Choose the correct answer. (${gm.length} × 1 = ${gm.length})`)}${gm.map((q, i) => `<div class="pc-rr">${i + 1}. ${peStem(q, ka).replace(/<\/?b>/g, '')}</div>`).join('')}</div>`;
  // V
  const pics = E.vocab.filter((x) => x.kind === 'picture');
  if (pics.length) {
    const rows = []; for (let i = 0; i < pics.length; i += 4) rows.push(pics.slice(i, i + 4));
    h += `<div class="keep">${SH(4, `A. Write the correct word under each picture. Use the word box. (${pics.length} × 1 = ${pics.length})`)}<div class="pc-wb">${O.vb.map((k) => esc(pics[k].word)).join(' – ')}</div><table class="pc-vp">${rows.map((r, ri) => `<tr>${r.map((it, j) => `<td><div class="im">${peImg(it)}</div><div class="n">${ri * 4 + j + 1}. ${ka ? K(esc(it.word)) : '<span class="pc-u" style="width:60%"></span>'}</div></td>`).join('')}${'<td class="x"></td>'.repeat(4 - r.length)}</tr>`).join('')}</table></div>`;
  }
  // VI
  const sp = E.spelling;
  if (sp.length) {
    const gw = (it) => esc(String(it.gapped || '')).replace('_', ka ? K(esc(it.letter)) : '__');
    h += `<div class="keep">${SH(5, `Fill in the missing letters. Use the letters in the box. (${sp.length} × 1 = ${sp.length})`)}<div class="pc-hw" style="text-align:left">${O.sp.map((k) => esc(sp[k].letter)).join(' – ')}</div><table class="pc-sp"><tr>${sp.map((it) => `<td><div class="im">${peImg(it)}</div><div class="w">${gw(it)}</div></td>`).join('')}</tr></table></div>`;
  }
  if (!ka) h += `<div class="keep pc-end"><div>END OF QUESTIONS</div><div>BEST OF LUCK</div>${m.teacher ? `<div>Teacher: ${esc(m.teacher)}</div>` : ''}</div>`;
  return h;
}
const PC_CSS = `
.sheet table.pc-hd{width:100%;border-collapse:collapse;border:1.5px solid #000;margin-bottom:8px}.sheet table.pc-hd td{padding:6px 10px;font-size:11pt;line-height:1.55;vertical-align:middle;width:38%}
.sheet table.pc-hd td.c{text-align:center;width:24%;border-left:1.5px solid #000;border-right:1.5px solid #000}.sheet table.pc-hd td.c img{height:56px}.sheet table.pc-hd td.r{text-align:right}
.sheet .pc-t{text-align:center;font-weight:800;font-size:19pt;margin-top:4px}.sheet .pc-s{text-align:center;font-size:11.5pt;margin:2px 0 6px}
.sheet .pc-name{font-size:11.5pt;margin:4px 0 2px}.sheet .pc-u{display:inline-block;border-bottom:1px solid #000;height:1.05em;vertical-align:baseline}
.sheet .pc-bl{display:inline-block;width:52px;border-bottom:1px solid #000;height:1em;vertical-align:baseline}
.sheet .pc-sh{color:#1f3864;font-weight:800;font-size:15pt;margin:12px 0 4px}
.sheet .pc-st{font-size:11.5pt;margin:4px 0 6px}
.sheet table.pc-tb{width:100%;border-collapse:collapse}.sheet table.pc-tb th,.sheet table.pc-tb td{border:1px solid #000;padding:6px 8px;font-size:11pt;text-align:left;width:50%}.sheet table.pc-tb th{background:#d9e8f5;font-weight:400}
.sheet .pc-hw{font-size:12pt;margin:2px 0 6px}.sheet .pc-ln{border-bottom:1px solid #000;height:26px;width:76%}
.sheet .pc-rr{font-size:11.5pt;margin:5px 0}
.sheet table.pc-ps,.sheet table.pc-vp,.sheet table.pc-sp{width:100%;border-collapse:collapse;table-layout:fixed}
.sheet table.pc-ps td,.sheet table.pc-vp td,.sheet table.pc-sp td{border:1px solid #000;padding:6px;vertical-align:bottom;font-size:11pt}
.sheet table.pc-ps .im,.sheet table.pc-vp .im,.sheet table.pc-sp .im{height:96px;display:flex;align-items:center;justify-content:center;margin-bottom:4px}
.sheet table.pc-ps .im img,.sheet table.pc-vp .im img,.sheet table.pc-sp .im img{max-height:96px;max-width:100%;object-fit:contain}
.sheet table.pc-vp td{text-align:center}.sheet table.pc-vp td.x{border:0}.sheet table.pc-vp .n{font-size:11pt}
.sheet table.pc-sp td{text-align:center}.sheet table.pc-sp .w{font-size:12pt;letter-spacing:1px}
.sheet .pc-ans{margin-top:4px;color:#444}
.sheet .pc-box,.sheet .pc-wb{font-size:11.5pt;margin:2px 0 6px}.sheet .pc-wb{font-size:11pt}
.sheet .pc-end{text-align:center;margin-top:16px;font-size:12pt;line-height:1.5}
`;
function peDocxC(D, ka) {
  const K0 = docxKit(D, 22); const { T, P, fixedW, noB } = K0;
  const E = EXAM; const m = E.meta; const Pr = E.prim || { qa: [], ps: [], pf: [], opp: [], text: null }; const O = peOrders(E);
  const CTR = D.AlignmentType.CENTER; const RIGHT = D.AlignmentType.RIGHT; const W = 10300;
  const sb = K0.sb; const nb = K0.nb; const allB = { top: sb, bottom: sb, left: sb, right: sb }; const NB = { top: nb, bottom: nb, left: nb, right: nb };
  const red = (t, o = {}) => T(t, { ...o, red: true });
  const cell = (children, o = {}) => new D.TableCell({ children: Array.isArray(children) ? children : [children], columnSpan: o.span, shading: o.fill ? { type: D.ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined, verticalAlign: o.va || D.VerticalAlign.CENTER, borders: o.borders || allB });
  const row = (cells, o = {}) => new D.TableRow({ cantSplit: true, height: o.h ? { value: o.h, rule: D.HeightRule.ATLEAST } : undefined, children: cells });
  const tbl = (cols, rows, o = {}) => new D.Table({ ...fixedW(cols), borders: o.borders, rows });
  const img = (it, w, h) => (it && it.img ? docxImg(D, it.img, w, h) : P(' ', { after: 0 }));
  const kids = [];
  const SH = (i) => kids.push(new D.Paragraph({ keepNext: true, spacing: { before: 200, after: 60 }, children: [new D.TextRun({ text: `${PE_ROMAN[i]}. ${PC_QS[i]} (${PC_MK[i]} Marks)`, font: 'Arial', size: 30, bold: true, color: '1F3864' })] }));
  const ST = (t) => kids.push(P(t, { keep: true, after: 60 }));
  const BL = '________';
  if (ka) kids.push(P([red(`Answer Key${showForm(m) ? ' — ' + FORM_EN[m.form || 'A'] : ''} — نموذج الإجابة`, { size: 26 })], { align: CTR, after: 100 }));
  // الكليشة
  kids.push(tbl([3900, 2500, 3900], [row([
    cell([P(m.directorate || 'Education Directorate', { after: 0 }), P(m.school || schoolDef(m), { after: 0 })]),
    cell([docxImg(D, LOGO, 104, 56)]),
    cell([P(`Time: ${pcTime(m)}`, { after: 0, align: RIGHT }), P(`Academic Year: ${pcYear(m)}`, { after: 0, align: RIGHT })]),
  ], { h: 900 })]));
  const TT = pcTitle(m);
  kids.push(P(TT.s, { align: CTR, after: 80 }));
  kids.push(P('Student Name: ________________________________  Class: __________  Date: ______________', { after: 60 }));
  if (coverAny() && !ka) { kids.length = 0; coverDocx(D, kids); }
  // I
  if (Pr.qa.length) {
    const n = Pr.qa.length; const pos = []; O.qa.forEach((j, i) => { pos[j] = i; });
    SH(0); ST(`A. Match each question with the correct answer. Write the answer letter in the blank. (${n} × 1 = ${n})`);
    kids.push(tbl([5150, 5150], [row(['Question', 'Answer'].map((x) => cell(P(x, { after: 0 }), { fill: 'D9E8F5' }))), ...Pr.qa.map((q, i) => row([cell(P([T(`${i + 1}. ${q.q} `), ka ? red(PC_L[pos[i]]) : T('______')], { after: 0 })), cell(P(`${PC_L[i]}. ${Pr.qa[O.qa[i]].a}`, { after: 0 }))], { h: 400 }))]));
  }
  // II
  const c = E.composition; const dos = E.grammar.filter((x) => x.kind === 'do');
  if (c || dos.length) {
    SH(1);
    if (c) {
      ST(`A. Write a short paragraph about “${c.title || 'My Day'}”. Use the helping words. (5 marks)`);
      kids.push(P((c.words || []).join(' – '), { after: 80, keep: true }));
      if (ka) kids.push(P([red(c.model || '')], { after: 80 })); else for (let i = 0; i < 5; i++) kids.push(P(''.padEnd(75, '_'), { after: 60, keep: i < 4 }));
    }
    if (dos.length) { ST(`B. Rearrange the words to make correct sentences. (${dos.length} × 1 = ${dos.length})`); dos.forEach((it, i) => kids.push(P([T(`${i + 1}. ${(it.chunks || []).join(' · ')} → `), ka ? red(it.answer) : T(''.padEnd(45, '_'))], { after: 60, keep: i < dos.length - 1 }))); }
  }
  // III
  if (Pr.ps.length || Pr.pf.length) {
    SH(2);
    if (Pr.ps.length) {
      ST(`A. Read and choose the correct sentence for each picture. Write (a) or (b). (${Pr.ps.length} × 1 = ${Pr.ps.length})`);
      const cw = Math.floor(W / Pr.ps.length);
      kids.push(tbl(Array(Pr.ps.length).fill(cw), [row(Pr.ps.map((it) => cell([img(it, 120, 90), ...(it.sents || []).map((s, j) => P([ka && j === it.ans ? red(`${'ab'[j]}. ${s}`) : T(`${'ab'[j]}. ${s}`)], { after: 0 }))], { va: D.VerticalAlign.BOTTOM })), { h: 1900 })]));
    }
    if (Pr.pf.length) {
      kids.push(P('', { after: 40 })); ST(`B. Read and complete. Use the words in the box. (${Pr.pf.length} × 1 = ${Pr.pf.length})`);
      kids.push(P(O.pfBox.filter((k) => k < Pr.pf.length).map((k) => Pr.pf[k].word).join(' – '), { after: 60, keep: true }));
      Pr.pf.forEach((it, i) => { const ps = String(it.s || '').split(/_{2,}/); const runs = [T(`${i + 1}. `)]; ps.forEach((s, k) => { runs.push(T(s)); if (k < ps.length - 1) runs.push(ka ? red(it.word) : T('________________')); }); kids.push(P(runs, { after: 60 })); });
    }
  }
  // IV
  const gm = E.grammar.filter((x) => x.kind === 'mcq');
  if (gm.length) {
    SH(3); ST(`Choose the correct answer. (${gm.length} × 1 = ${gm.length})`);
    gm.forEach((q, i) => {
      const parts = String(q.stem || '').split(/_{2,}/); const opt = [T('(')]; q.options.forEach((o, j) => { if (j) opt.push(T(' – ')); opt.push(ka && j === q.ans ? red(o) : T(o)); }); opt.push(T(')'));
      const runs = [T(`${i + 1}. `)]; if (parts.length > 1) { runs.push(T(parts[0])); runs.push(...opt); runs.push(T(parts.slice(1).join(' '))); } else { runs.push(T(parts[0] + ' ')); runs.push(...opt); }
      kids.push(P(runs, { after: 50 }));
    });
  }
  // V
  const pics = E.vocab.filter((x) => x.kind === 'picture');
  if (pics.length) {
    SH(4); ST(`A. Write the correct word under each picture. Use the word box. (${pics.length} × 1 = ${pics.length})`);
    kids.push(P(O.vb.map((k) => pics[k].word).join(' – '), { after: 60, keep: true, size: 20 }));
    const rows = []; for (let i = 0; i < pics.length; i += 4) { const r = pics.slice(i, i + 4); rows.push(row([...r.map((it, j) => cell([img(it, 110, 85), P([T(`${i + j + 1}. `), ka ? red(it.word) : T(BL)], { align: CTR, after: 0 })], { va: D.VerticalAlign.BOTTOM })), ...Array(4 - r.length).fill(0).map(() => cell(P(''), { borders: NB }))], { h: 1750 })); }
    kids.push(tbl(Array(4).fill(Math.floor(W / 4)), rows));
  }
  // VI
  const sp = E.spelling;
  if (sp.length) {
    SH(5); ST(`Fill in the missing letters. Use the letters in the box. (${sp.length} × 1 = ${sp.length})`);
    kids.push(P(O.sp.map((k) => sp[k].letter).join(' – '), { after: 60, keep: true }));
    const gw = (it) => { const s0 = String(it.gapped || ''); const k = s0.indexOf('_'); return k < 0 ? [T(s0)] : [T(s0.slice(0, k)), ka ? red(it.letter) : T('__'), T(s0.slice(k + 1))]; };
    kids.push(tbl(Array(sp.length).fill(Math.floor(W / sp.length)), [row(sp.map((it) => cell([img(it, 100, 80), P(gw(it), { align: CTR, after: 0 })], { va: D.VerticalAlign.BOTTOM })), { h: 1700 })]));
  }
  if (!ka) {
    kids.push(P('', { after: 120 }));
    ['END OF QUESTIONS', 'BEST OF LUCK', ...(m.teacher ? [`Teacher: ${m.teacher}`] : [])].forEach((x) => kids.push(P(x, { align: CTR, after: 0, keep: true })));
  }
  return kids;
}

// ===================== أوراق العمل — أول وثاني ابتدائي (We Can! 1 و 2) =====================
// لا يوجد اختبار في الإنجليزي للصفين الأول والثاني: أوراق عمل تركّز على مهارة (أو أكثر) في كل وحدة، ولكل مهارة جدول تقييم
// (متفوق / متقدم / متمكن / غير مجتاز). تُبنى من بيانات الوحدة والصور المحفوظة بلا ذكاء اصطناعي، فهي فورية وتتنوّع عند إعادة التوليد.
const isWSF = (f) => !!f && !isMathF(f) && f.meta && f.meta.tmpl === 'pW';
const WS_SK = {
  qa: ['Ask and respond to basic questions', 'الإجابة على أسئلة أساسية ومحادثات قصيرة'],
  tick: ['Read and comprehend simple sentences', 'قراءة وفهم الجمل البسيطة'],
  picnum: ['Recognise words and match them with pictures', 'التعرف على الكلمات ومطابقتها بالصور'],
  letters: ['Write upper/lower case letters', 'كتابة الحروف الكبيرة والصغيرة'],
  copy: ['Copy words, numbers and simple short sentences', 'نسخ كلمات وأرقام وجمل قصيرة بسيطة'],
  trace: ['Trace words and sentences from left to right', 'تتبّع الكلمات والجمل والكتابة من اليسار إلى اليمين'],
  colors: ['Identify main colors', 'تحديد الألوان الرئيسية'],
  sounds: ['Recognise and match sounds to letters', 'التعرف على الأصوات ومطابقتها مع الحروف'],
  listen: ['Listen and follow simple commands', 'الاستماع وتنفيذ أوامر بسيطة'],
  numwords: ['Recognise numbers and number words', 'التعرف على الأرقام وكلماتها'],
  ordinal: ['Recognise ordinal numbers', 'التعرف على الأعداد الترتيبية'],
  shapes: ['Identify basic shapes', 'تحديد الأشكال الأساسية'],
  fill: ['Complete sentences with the correct word', 'إكمال الجمل بالكلمة المناسبة'],
  opp: ['Match opposite words', 'مطابقة الكلمات المتضادة'],
};
const WS_COLORS = { red: '#e53935', orange: '#fb8c00', yellow: '#fdd835', green: '#43a047', blue: '#1e88e5', purple: '#8e24aa', pink: '#f48fb1', white: '#ffffff', black: '#111111', brown: '#795548' };
const WS_NUMW = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const WS_ORD = [['1st', 'first'], ['2nd', 'second'], ['3rd', 'third'], ['4th', 'fourth'], ['5th', 'fifth']];
const WS_SHAPES = ['square', 'triangle', 'rectangle', 'circle', 'diamond', 'star'];
const WS_SHAPE_SVG = {
  square: '<rect x="10" y="10" width="40" height="40"/>', triangle: '<polygon points="30,8 54,52 6,52"/>', rectangle: '<rect x="4" y="16" width="52" height="28"/>',
  circle: '<circle cx="30" cy="30" r="22"/>', diamond: '<polygon points="30,5 55,30 30,55 5,30"/>', star: '<polygon points="30,5 37,22 55,23 41,35 46,53 30,43 14,53 19,35 5,23 23,22"/>',
};
// إعداد كل وحدة: المهارات المطلوبة ومحتواها. الكلمات المصوّرة تُرشَّح تلقائياً بحسب وجود صورة في المكتبة.
const WS_CFG = {
  wc1: {
    1: [
      { k: 'qa', pairs: [["What's your name?", 'My name is Ali.', 'I am 13.'], ['Hello!', 'Hi.', 'I am 13.'], ['How are you?', "I'm fine, thank you.", 'I am 13.'], ['Good-bye!', 'See you again.', 'My name is Ali.']] },
      { k: 'letters', pool: 'ABCDEFGHIJ' },
      { k: 'copy', items: ['Hello', 'Good-bye', 'Thank you'] },
      { k: 'colors', words: ['red', 'yellow', 'green', 'blue', 'black', 'white', 'orange', 'pink'] },
      { k: 'trace', lines: ["What's your name?", 'My name is Ali.', 'How are you?', "I'm fine, thank you."] },
    ],
    2: [
      { k: 'listen', lines: ['Close your eyes!', 'Raise your hands!', 'Clap your hands!', 'Open your eyes!'] },
      { k: 'tick', tpl: 'Touch your {w}.', words: ['head', 'eyes', 'ears', 'mouth', 'nose'] },
      { k: 'picnum', words: ['head', 'eyes', 'ears', 'mouth', 'nose'] },
      { k: 'letters', pool: 'abcdefghijklmnop' },
      { k: 'trace', lines: ['Touch your nose.', 'Clap your hands.', 'Stand up, please.'] },
    ],
    3: [
      { k: 'picnum', words: ['Grandpa', 'Grandma', 'Dad', 'Mom', 'brother', 'sister'] },
      { k: 'qa', pairs: [['This is my brother.', 'Nice to meet you.', 'I am fine.'], ['Nice to meet you.', 'Nice to meet you, too.', 'Good-bye.'], ['This is my sister.', 'Nice to meet you.', 'It is red.']] },
      { k: 'sounds', words: ['apple', 'bear', 'cow', 'duck', 'egg'], pool: 'ABCDE' },
      { k: 'letters', pool: 'ABCDE' },
      { k: 'trace', lines: ['This is my mom.', 'Nice to meet you.'] },
    ],
    4: [
      { k: 'numwords' },
      { k: 'qa', pairs: [['How old are you?', "I'm nine years old.", "I'm fine."], ['How old are you?', "I'm seven years old.", 'It is a star.'], ["What's this shape?", "It's a circle.", "I'm ten."]] },
      { k: 'shapes' },
      { k: 'sounds', words: ['fish', 'goat', 'hat', 'ink', 'jet'], pool: 'FGHIJ' },
      { k: 'trace', lines: ["I'm nine years old.", "It's a star."] },
    ],
    5: [
      { k: 'tick', tpl: "It's a {w}.", words: ['pencil', 'notebook', 'eraser', 'apple'] },
      { k: 'qa', pairs: [["What's this?", "It's a pencil.", "I'm fine."], ["What's that?", "It's a notebook.", 'Nice to meet you.'], ['What color is it?', "It's red.", "I'm nine."]] },
      { k: 'colors', words: ['purple', 'green', 'blue', 'orange', 'brown', 'pink'] },
      { k: 'picnum', words: ['pencil', 'notebook', 'eraser', 'apple', 'bear', 'fish'] },
      { k: 'sounds', words: ['apple', 'bear', 'duck', 'fish', 'goat', 'hat', 'ink', 'jet'], pool: 'ABCDEFGHIJ' },
    ],
  },
  wc2: {
    1: [
      { k: 'tick', tpl: "I'm {w}.", words: ['hungry', 'thirsty', 'hot', 'cold', 'sleepy', 'scared'] },
      { k: 'qa', pairs: [["What's the matter?", "I'm hungry.", "It's a clock."], ['How are you?', "I'm great, thanks.", "It's a cap."], ['Nice to meet you.', 'Nice to meet you, too.', "I'm hot."]] },
      { k: 'ordinal' },
      { k: 'sounds', words: ['cap', 'clap', 'lock', 'tape', 'iron', 'ink'], pool: 'CLTIP' },
      { k: 'trace', lines: ["I'm hungry.", "I'm sleepy.", 'How are you?'] },
    ],
    2: [
      { k: 'picnum', words: [['T-shirt', 'T-shirt'], 'cap', 'jeans', 'skirt', 'hat', 'shoes'] },
      { k: 'tick', tpl: "I'm wearing {w}.", words: [['cap', 'a cap'], ['jeans', 'jeans'], ['skirt', 'a skirt'], ['hat', 'a hat'], ['shoes', 'shoes'], ['dress', 'a dress']] },
      { k: 'qa', pairs: [['Whose hat is this?', "It's mine.", "I'm hungry."], ['Who is wearing green today?', 'I am.', "It's a hat."], ['Whose cap is that?', "Maybe it's Noura's.", 'I am nine.']] },
      { k: 'colors', words: ['green', 'blue', 'black', 'white', 'red', 'yellow'] },
      { k: 'sounds', words: ['parrot', 'panda', 'bear', 'bed', 'plane', 'plate'], pool: 'PBGLC' },
      { k: 'trace', lines: ["I'm wearing a cap.", 'Who is wearing green?'] },
    ],
    3: [
      { k: 'picnum', words: ['watching TV', 'eating snacks', 'doing my homework', 'playing football', 'playing computer games', 'doing karate'] },
      { k: 'tick', tpl: "I'm {w}.", words: ['watching TV', 'eating snacks', 'doing my homework', 'playing football', 'playing computer games', 'doing karate'] },
      { k: 'qa', pairs: [['What are you doing?', "I'm watching TV.", "I'm hot."], ['Can I speak to Joe?', 'Speaking.', "It's a phone."], ['Hello.', 'Hi! What are you doing?', 'Good-bye.']] },
      { k: 'sounds', words: ['tiger', 'door', 'duck', 'phone', 'elephant', 'ring', 'wing'], pool: 'TDPEN' },
      { k: 'copy', items: ['Speaking', 'Hello', 'watching TV'] },
    ],
    4: [
      { k: 'opp', pairs: [['big', 'small'], ['short', 'long'], ['quiet', 'noisy'], ['weak', 'strong']] },
      { k: 'picnum', words: ['spring', 'summer', 'fall', 'winter', 'snow', 'mountains'] },
      { k: 'tick', tpl: "It's {w}.", words: [['snake', 'a snake'], ['campfire', 'a campfire'], ['gorilla', 'a gorilla'], ['crab', 'a crab'], ['goat', 'a goat']] },
      { k: 'sounds', words: ['goat', 'gorilla', 'crab', 'grass', 'snake', 'snow'], pool: 'CGSNK' },
      { k: 'trace', lines: ["It's beautiful.", "It's big."] },
    ],
    5: [
      { k: 'fill', box: ['playing', 'cycling', 'helping', 'walking'], sents: [["We're ____ football.", 'playing'], ["They're ____ to school.", 'walking'], ["He's ____ his brother.", 'helping'], ["I'm ____ a bike.", 'cycling']] },
      { k: 'opp', pairs: [['hot', 'cold'], ['sweet', 'sour'], ['big', 'small'], ['noisy', 'quiet']] },
      { k: 'qa', pairs: [['Good morning!', 'Good morning.', 'Goodnight.'], ['Are you walking?', "No, we're cycling.", "It's mine."], ['Do you want one?', 'Yes, please.', "I'm sleepy."]] },
      { k: 'tick', tpl: "It's {w}.", words: ['hot', 'cold'] },
      { k: 'copy', items: ['Good morning', 'Good evening', 'Goodnight'] },
    ],
  },
};
const wsWordOf = (x) => (Array.isArray(x) ? x[0] : x); const wsPhrase = (x) => (Array.isArray(x) ? x[1] : x);
const wsPicOk = (x) => !!libImg(wsWordOf(x));
const wsPick = (list, n) => shuffle(list).slice(0, n);
function wsMake(cfg) {
  const k = cfg.k; const o = { k };
  if (k === 'qa') {
    o.items = wsPick(cfg.pairs, 3).map(([q, ok, bad]) => ({ q, ok, bad, first: Math.random() < 0.5 }));
    if (!o.items.some((x) => x.first)) o.items[0].first = true; if (o.items.every((x) => x.first) && o.items.length > 1) o.items[o.items.length - 1].first = false;
  } else if (k === 'tick') {
    const ws = wsPick(cfg.words.filter(wsPicOk), Math.min(4, cfg.words.filter(wsPicOk).length)); const n = ws.length;
    const flags = shuffle(Array.from({ length: n }, (_, i) => i % 2 === 0)); // نصفها مطابق للصورة
    o.items = ws.map((w, i) => {
      const other = ws[(i + 1) % n]; const same = flags[i] || n < 2;
      return { sent: cfg.tpl.replace('{w}', wsPhrase(w)), img: libImg(wsWordOf(same ? w : other)), ok: same };
    });
  } else if (k === 'picnum') {
    const ws = wsPick(cfg.words.filter(wsPicOk), 4); const n = ws.length; let perm;
    for (let t = 0; t < 30; t++) { perm = shuffle(Array.from({ length: n }, (_, i) => i)); if (perm.every((x, i) => x !== i)) break; }
    o.items = ws.map((w, i) => ({ word: wsPhrase(w), img: libImg(wsWordOf(ws[perm[i]])), num: perm[i] + 1 }));
  } else if (k === 'letters') {
    const pool = wsPick([...new Set(cfg.pool.split('').map((c) => c.toLowerCase()))], 4).sort();
    o.items = pool.map((c, i) => { const up = i % 2 === 0; return { shown: up ? c.toUpperCase() : c, ans: up ? c : c.toUpperCase(), left: i % 2 === 1 }; });
  } else if (k === 'copy') o.items = cfg.items.slice(0, 3);
  else if (k === 'trace') o.lines = cfg.lines.slice(0, 4);
  else if (k === 'listen') o.lines = cfg.lines.slice();
  else if (k === 'colors') {
    const ws = wsPick(cfg.words.filter((w) => WS_COLORS[w]), 5); o.items = ws.map((w) => { const bad = wsPick(Object.keys(WS_COLORS).filter((x) => x !== w), 1)[0]; return { c: w, first: Math.random() < 0.5, bad }; });
  } else if (k === 'sounds') {
    const ws = wsPick(cfg.words.filter(wsPicOk), 3); const letters = cfg.pool.toUpperCase().split('');
    o.items = ws.map((w) => { const L = w[0].toUpperCase(); const opts = shuffle([L, ...wsPick(letters.filter((x) => x !== L), 2)]); return { img: libImg(w), word: w, opts, ans: opts.indexOf(L) }; });
  } else if (k === 'numwords') {
    const ns = wsPick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5); o.items = ns.map((n) => { const bad = wsPick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((x) => x !== n), 1)[0]; return { n, bad, first: Math.random() < 0.5 }; });
  } else if (k === 'ordinal') {
    const ns = wsPick([0, 1, 2, 3, 4], 4); o.items = ns.map((i) => { const bad = wsPick([0, 1, 2, 3, 4].filter((x) => x !== i), 1)[0]; return { i, bad, first: Math.random() < 0.5 }; });
  } else if (k === 'shapes') {
    const ws = wsPick(WS_SHAPES, 4); o.items = ws.map((s) => { const bad = wsPick(WS_SHAPES.filter((x) => x !== s), 1)[0]; return { s, bad, first: Math.random() < 0.5 }; });
  } else if (k === 'fill') {
    const ss = wsPick(cfg.sents, 4); o.box = shuffle(ss.map((x) => x[1])); o.items = ss.map(([s, a]) => ({ s, a }));
  } else if (k === 'opp') {
    const ps = wsPick(cfg.pairs, 4); let perm;
    for (let t = 0; t < 30; t++) { perm = shuffle(Array.from({ length: ps.length }, (_, i) => i)); if (perm.every((x, i) => x !== i) || ps.length < 2) break; }
    o.right = perm.map((pi, j) => ({ t: ps[pi][1], letter: 'abcd'[j] })); // العمود الأيمن: الأضداد مخلوطة بأحرف a–d
    o.items = ps.map((p, i) => ({ w: p[0], ans: 'abcd'[perm.indexOf(i)] }));
  }
  return o;
}
function wsUnit(book, u) {
  const cfgs = (WS_CFG[book] || {})[u.u] || [];
  return { u: u.u, title: u.title, blocks: cfgs.map((c, i) => ({ ...wsMake(c), ci: i })) };
}
function wsNew(p, units) {
  return { v: 1, meta: { ...p, tmpl: 'pW', units: units.map((u) => u.u), form: p.form || 'A' }, grammar: [], vocab: [], spelling: [], reading: null, composition: null, ws: { units: units.map((u) => wsUnit(p.grade, u)) } };
}
// توليد محتوى الأسئلة النصية بالذكاء الاصطناعي (توصيل سؤال بإجابة، أضداد، إكمال جمل)؛ وبقية المهارات المصورة تبقى من القوالب. عند أي فشل نبقي المحتوى الجاهز.
const WS_AI_K = new Set(['qa', 'opp', 'fill']);
async function wsAiCfg(c, un, p) {
  if (!WS_AI_K.has(c.k)) return null;
  const base = { unit: un.u, unitTitle: un.title };
  const uw = () => shuffle(un.vocab || []).slice(0, 12);
  let specs;
  if (c.k === 'qa') { const ex = c.pairs.slice(0, 3).map((x) => '"' + x[0] + '"').join(', '); specs = [1, 2, 3, 4].map((i) => ({ ...base, kind: 'qa', target: 'a very simple question a young child can answer, in the style of ' + ex + ' (different question each time; answers clearly different)', words: uw() })); }
  else if (c.k === 'opp') specs = [1, 2, 3, 4, 5].map((i) => ({ ...base, kind: 'opp', target: 'a very common adjective ' + (i === 1 ? 'from this list if possible: ' + c.pairs.map((x) => x[0]).join(', ') : '(different from the others)') + ' and its clear opposite', words: uw() }));
  else specs = c.sents.map(([s0, a]) => ({ ...base, kind: 'picfill', target: a, words: uw() }));
  GEN_META = p;
  try {
    const r = await callSection('prim', specs, {}, p); const it = r.items || [];
    if (c.k === 'qa') {
      const L = it.map((x) => ({ q: norm(x && x.q), a: norm(x && x.a) })).filter((x) => x.q && x.a); const seen = new Set(); const U = L.filter((x) => (seen.has(x.a.toLowerCase()) ? false : (seen.add(x.a.toLowerCase()), true)));
      if (U.length < 3) return null; const pairs = U.slice(0, 4).map((x, i, arr) => [x.q, x.a, arr[(i + 1) % arr.length].a]); return { ...c, pairs };
    }
    if (c.k === 'opp') {
      const seen = new Set(); const pairs = it.map((x) => [norm(x && x.word).toLowerCase(), norm(x && x.opposite).toLowerCase()]).filter((x) => x[0] && x[1] && x[0] !== x[1] && !seen.has(x[0]) && !seen.has(x[1]) && (seen.add(x[0]), seen.add(x[1]), true));
      return pairs.length >= 4 ? { ...c, pairs } : null;
    }
    const sents = it.map((x, i) => { const t = String(c.sents[i][1]); let t0 = norm(x && x.s).replace(/_{2,}|\.{4,}|…+/g, '____'); if (!/____/.test(t0) || new RegExp('\\b' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(t0)) return null; return [t0, t]; }).filter(Boolean);
    return sents.length >= 4 ? { ...c, sents, box: sents.map((x) => x[1]) } : null;
  } catch (e) { return null; } finally { GEN_META = null; }
}
async function wsFillAI(ex, p, onNote) {
  const jobs = []; let fail = 0;
  ex.ws.units.forEach((un, ui) => { const u = C[p.grade].units.find((q) => q.u === un.u); if (!u) return; un.blocks.forEach((b, bi) => { const c = wsBlkCfg(p.grade, un.u, b); if (!c || !WS_AI_K.has(c.k)) return;
    jobs.push((async () => { let cfg = null; for (let t = 0; t < 2 && !cfg; t++) cfg = await wsAiCfg(c, u, p); if (cfg) un.blocks[bi] = { ...wsMake(cfg), ci: b.ci, ai: 1 }; else fail++; })()); }); });
  await Promise.all(jobs); return { n: jobs.length, fail };
}
const wsImgsOf = (f) => (f && f.ws ? f.ws.units.flatMap((u) => u.blocks.flatMap((b) => [...(b.items || []).map((x) => ({ img: x.img }))])) : []);
const wsBlkCfg = (book, u, b) => ((WS_CFG[book] || {})[u] || [])[b.ci];

// ---------- العرض (HTML) ----------
const WS_RUB = [['غير مجتاز', '#e53935', '#fff'], ['متمكن', '#ffe0a3', '#000'], ['متقدم', '#bcd9f5', '#000'], ['متفوق', '#66bb6a', '#000']];
function wsRubric() {
  return `<div class="ws-rub"><div class="ws-rl">التقييم</div><table><tr>${WS_RUB.map((r) => `<th style="background:${r[1]};color:${r[2]}">${r[0]}</th>`).join('')}</tr><tr>${WS_RUB.map(() => '<td></td>').join('')}</tr></table></div>`;
}
function wsSkillHead(k) { return `<div class="ws-sh"><div class="ws-skl"><span class="ws-sb">المهارة</span><div class="ws-sx">${WS_SK[k][0]}.</div></div>${wsRubric()}</div>`; }
const WS_K = (t) => `<span class="ka">${t}</span>`;
function wsBlockHTML(b, ka) {
  const K = (t) => (ka ? WS_K(t) : '');
  let h = '<div class="ws-blk keep">' + wsSkillHead(b.k);
  if (b.k === 'qa') {
    h += '<table class="ws-tb">' + b.items.map((it, i) => { const A = it.first ? it.ok : it.bad; const B = it.first ? it.bad : it.ok; const ca = it.first; return `<tr><td colspan="2" class="ws-q">${i + 1} – ${esc(it.q)}</td></tr><tr><td class="ws-o${ka && ca ? ' ws-ring' : ''}">A. ${esc(A)}</td><td class="ws-o${ka && !ca ? ' ws-ring' : ''}">B. ${esc(B)}</td></tr>`; }).join('') + '</table><div class="ws-n">Circle the correct answer.</div>';
  } else if (b.k === 'tick') {
    h += '<table class="ws-tb ws-tk">' + b.items.map((it, i) => `<tr><td class="ws-s">${i + 1}. ${esc(it.sent)}</td><td class="ws-im">${it.img ? `<img src="${it.img}" alt="">` : ''}</td><td class="ws-ck">${ka && it.ok ? WS_K('✓') : '✓'}</td><td class="ws-ck">${ka && !it.ok ? WS_K('✗') : '✗'}</td></tr>`).join('') + '</table><div class="ws-n">Read the sentence and look at the picture. Circle ✓ if it matches, ✗ if it does not.</div>';
  } else if (b.k === 'picnum') {
    h += `<table class="ws-tb ws-pn"><tr><th>Word (الكلمة)</th><th>Number (الرقم)</th><th>Picture (الصورة)</th></tr>${b.items.map((it, i) => `<tr><td class="ws-s">${i + 1}- ${esc(it.word)}</td><td class="ws-nm2">${K(it.num)}</td><td class="ws-im">${it.img ? `<img src="${it.img}" alt="">` : ''}</td></tr>`).join('')}</table><div class="ws-n">Write the correct number in front of the suitable picture.</div>`;
  } else if (b.k === 'letters') {
    h += '<div class="ws-lt">' + b.items.map((it) => { const bx = `<span class="ws-lb">${K(esc(it.ans))}</span>`; const sh = `<span class="ws-ls">${esc(it.shown)}</span>`; return `<div class="ws-lp">${it.left ? bx + sh : sh + bx}</div>`; }).join('') + '</div><div class="ws-n">Write the missing upper/lower case letter.</div><div class="ws-rw">Rewrite the letters</div><div class="ws-ln"></div><div class="ws-ln"></div>';
  } else if (b.k === 'copy') {
    h += b.items.map((t) => `<div class="ws-cp"><div class="ws-cw">${esc(t)}</div><div class="ws-ln"></div><div class="ws-ln"></div></div>`).join('') + '<div class="ws-n">Copy.</div>';
  } else if (b.k === 'trace') {
    h += b.lines.map((t) => `<div class="ws-tr"><span>${esc(t)}</span></div>`).join('') + '<div class="ws-n">Trace the sentences, then write them on the lines.</div><div class="ws-ln"></div>';
  } else if (b.k === 'listen') {
    h += `<div class="ws-lis">Listen to the teacher and do the actions:</div><ol class="ws-li">${b.lines.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`;
  } else if (b.k === 'colors') {
    h += '<table class="ws-tb ws-cl"><tr>' + b.items.map((it) => `<td><div class="ws-sw" style="background:${WS_COLORS[it.c]}"></div></td>`).join('') + '</tr><tr>' + b.items.map((it) => { const a = it.first ? it.c : it.bad; const bb = it.first ? it.bad : it.c; return `<td class="ws-cw2"><span class="${ka && it.first ? 'ws-ring' : ''}">${esc(a)}</span><br><span class="${ka && !it.first ? 'ws-ring' : ''}">${esc(bb)}</span></td>`; }).join('') + '</tr></table><div class="ws-n">Circle the correct color word.</div>';
  } else if (b.k === 'sounds') {
    h += '<div class="ws-n" style="margin-top:6px">Listen to the word and match with letters:</div><table class="ws-tb ws-sn">' + b.items.map((it, i) => `<tr><td class="ws-no">${i + 1} –</td><td class="ws-im">${it.img ? `<img src="${it.img}" alt="">` : ''}</td>${it.opts.map((L, j) => `<td class="ws-lt2${ka && j === it.ans ? ' ws-ring' : ''}">${esc(L)}</td>`).join('')}</tr>`).join('') + '</table>';
  } else if (b.k === 'numwords') {
    h += '<table class="ws-tb ws-cl"><tr>' + b.items.map((it) => `<td class="ws-big">${it.n}</td>`).join('') + '</tr><tr>' + b.items.map((it) => { const a = it.first ? WS_NUMW[it.n] : WS_NUMW[it.bad]; const bb = it.first ? WS_NUMW[it.bad] : WS_NUMW[it.n]; return `<td class="ws-cw2"><span class="${ka && it.first ? 'ws-ring' : ''}">${a}</span><br><span class="${ka && !it.first ? 'ws-ring' : ''}">${bb}</span></td>`; }).join('') + '</tr></table><div class="ws-n">Circle the correct number word.</div>';
  } else if (b.k === 'ordinal') {
    h += '<table class="ws-tb ws-cl"><tr>' + b.items.map((it) => `<td class="ws-big">${WS_ORD[it.i][0]}</td>`).join('') + '</tr><tr>' + b.items.map((it) => { const a = it.first ? WS_ORD[it.i][1] : WS_ORD[it.bad][1]; const bb = it.first ? WS_ORD[it.bad][1] : WS_ORD[it.i][1]; return `<td class="ws-cw2"><span class="${ka && it.first ? 'ws-ring' : ''}">${a}</span><br><span class="${ka && !it.first ? 'ws-ring' : ''}">${bb}</span></td>`; }).join('') + '</tr></table><div class="ws-n">Circle the correct word.</div>';
  } else if (b.k === 'shapes') {
    h += '<table class="ws-tb ws-cl"><tr>' + b.items.map((it) => `<td><svg viewBox="0 0 60 60" width="60" height="60" fill="#cfe3f7" stroke="#222" stroke-width="2.5">${WS_SHAPE_SVG[it.s]}</svg></td>`).join('') + '</tr><tr>' + b.items.map((it) => { const a = it.first ? it.s : it.bad; const bb = it.first ? it.bad : it.s; return `<td class="ws-cw2"><span class="${ka && it.first ? 'ws-ring' : ''}">${a}</span><br><span class="${ka && !it.first ? 'ws-ring' : ''}">${bb}</span></td>`; }).join('') + '</tr></table><div class="ws-n">Circle the name of the shape.</div>';
  } else if (b.k === 'fill') {
    h += `<div class="ws-box">${b.box.map(esc).join(' &nbsp;·&nbsp; ')}</div>` + b.items.map((it, i) => `<div class="ws-fs">${i + 1}. ${esc(it.s).replace('____', ka ? WS_K(esc(it.a)) : '<span class="ws-bl"></span>')}</div>`).join('') + '<div class="ws-n">Complete each sentence with a word from the box.</div>';
  } else if (b.k === 'opp') {
    h += '<table class="ws-tb ws-op"><tr><th>Word</th><th>Write the letter</th><th></th><th>Opposite</th></tr>' + b.items.map((it, i) => `<tr><td class="ws-s">${i + 1}. ${esc(it.w)}</td><td class="ws-nm2">${K(it.ans)}</td><td class="ws-no"></td><td class="ws-s">${b.right[i].letter}. ${esc(b.right[i].t)}</td></tr>`).join('') + '</table><div class="ws-n">Match each word with its opposite. Write the letter.</div>';
  }
  return h + '</div>';
}
function wsBody(ka) {
  const E = EXAM; const m = E.meta; const g = peGrade(m); const gl = m.grade === 'wc2' ? '2<sup>nd</sup>' : '1<sup>st</sup>';
  let h = ka ? keyBanner() : '';
  (E.ws.units || []).forEach((un, ui) => {
    h += `<div class="ws-page${ui || ka ? ' pbreak' : ''}">`;
    h += `<div class="ws-top"><div class="ws-pen">✎</div><div class="ws-tt"><div class="ws-w">Worksheet</div><div class="ws-g">for ${gl} grade</div></div><div class="ws-pen">✎</div></div>`;
    h += `<div class="ws-un"><b>Unit ${un.u}</b><span>${esc(un.title)}</span></div>`;
    h += `<div class="ws-nmrow">Name <span class="ws-u" style="width:46%"></span> Class <span class="ws-u" style="width:22%"></span></div>`;
    if (un.blocks.length) {
      h += `<table class="ws-skt"><tr><th>Skill (المهارة)</th><th>ترجمتها</th></tr>${un.blocks.map((b) => `<tr><td class="en">${WS_SK[b.k][0]}</td><td dir="rtl">${WS_SK[b.k][1]}</td></tr>`).join('')}</table>`;
    }
    h += un.blocks.map((b) => wsBlockHTML(b, ka)).join('');
    h += `<div class="ws-gl">Good luck${m.teacher ? ` &nbsp;&nbsp;&nbsp; T. ${esc(m.teacher)}` : ''}</div></div>`;
  });
  return h;
}
const WS_CSS = `
.ws-page{font-family:'Comic Sans MS','Segoe UI',Arial,sans-serif;color:#000}
.ws-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:2px}.ws-pen{font-size:34px;color:#4a6fb5;width:60px;text-align:center}
.ws-tt{text-align:center;line-height:1.15}.ws-w{font-size:30px;font-weight:700;color:#1e66c0}.ws-g{font-size:24px;font-weight:700;color:#d62828}.ws-g sup{font-size:14px;color:#2e8b2e}
.ws-un{display:flex;gap:26px;align-items:baseline;font-size:24px;font-weight:700;color:#1e66c0;margin:2px 0 6px}.ws-un b{color:#000}
.ws-nmrow{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;font-weight:700;font-size:15px;margin-bottom:8px}.ws-u{display:inline-block;border-bottom:1.5px dotted #000;height:14px;margin-left:6px}
.ws-skt{width:100%;border-collapse:collapse;margin:4px 0 8px;font-size:12.5px}.ws-skt th{background:#4a86c8;color:#fff;padding:4px 8px}.ws-skt td{border:1px solid #fff;padding:4px 8px;background:#eaf1fb}
.ws-blk{margin:10px 0 0;padding-top:8px;border-top:1.5px dashed #999;break-inside:avoid;page-break-inside:avoid}
.ws-sh{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:6px}
.ws-skl{flex:1}.ws-sb{display:inline-block;background:#3e8e41;color:#fff;font-weight:700;font-size:12px;padding:3px 12px;border-radius:5px;direction:rtl}
.ws-sx{border:1.5px solid #3e8e41;background:#f3faf3;font-size:12px;padding:5px 8px;margin-top:3px;font-family:Arial,sans-serif}
.ws-rub{width:230px;flex:none}.ws-rl{display:inline-block;background:#ffe74a;font-weight:700;font-size:12px;padding:1px 12px;border:1px solid #cdb800;direction:rtl}
.ws-rub table{width:100%;border-collapse:collapse;margin-top:2px;table-layout:fixed}.ws-rub th{font-size:9.5px;border:1px solid #888;padding:2px 1px;direction:rtl}.ws-rub td{border:1px solid #888;height:15px}
.ws-tb{width:100%;border-collapse:collapse;margin-top:6px}.ws-tb td,.ws-tb th{border:1.5px solid #222;padding:5px 8px;vertical-align:middle}
.ws-q{font-weight:700;font-size:16px}.ws-o{font-size:15px;width:50%}.ws-ring,.ws-ring.ka{outline:2px solid #d62828;outline-offset:1px;border-radius:12px}
.ws-n{font-size:11.5px;color:#444;margin:3px 0 0;font-family:Arial,sans-serif;font-style:italic}
.ws-s{font-size:17px;font-weight:700}.ws-im{width:92px;text-align:center}.ws-im img{max-height:64px;max-width:84px;object-fit:contain;display:block;margin:0 auto}
.ws-ck{width:40px;text-align:center;font-size:20px}.ws-pn th{background:#eef2f7;font-size:12px}.ws-nm2{width:90px;text-align:center;font-size:18px;font-weight:700}
.ws-lt{display:flex;gap:16px;flex-wrap:wrap;margin:8px 0 2px}.ws-lp{display:flex}.ws-ls,.ws-lb{display:inline-flex;align-items:center;justify-content:center;width:62px;height:46px;border:1.5px solid #222;font-size:26px;font-weight:700}
.ws-rw{color:#d62828;font-weight:700;font-size:12px;margin-top:6px;text-align:center}.ws-ln{border-bottom:1.5px dotted #666;height:22px;margin-top:4px}
.ws-cw{font-size:22px;font-weight:700;margin-top:6px}.ws-tr{font-size:30px;font-weight:700;line-height:44px;margin-top:2px;border-bottom:1.5px dashed #999;white-space:nowrap;overflow:hidden}
.ws-tr span{color:#fff;-webkit-text-stroke:1.4px #222;text-stroke:1.4px #222;letter-spacing:1px;font-family:Arial Rounded MT Bold,Arial,sans-serif}
.ws-lis{font-weight:700;font-size:15px;color:#d62828;margin:6px 0 2px}.ws-li{font-size:17px;font-weight:700;margin:2px 0 0 22px;padding:0;line-height:1.5}
.ws-cl td{text-align:center;padding:4px}.ws-sw{height:42px;border:1px solid #333}.ws-cw2{font-size:15px;font-weight:700;line-height:1.7}.ws-cw2 span{display:inline-block;padding:0 7px}
.ws-big{font-size:34px;font-weight:700;padding:4px}.ws-sn .ws-no{width:36px;border-right:none;font-weight:700}.ws-lt2{width:70px;text-align:center;font-size:20px;font-weight:700}
.ws-box{display:inline-block;border:1.5px solid #222;border-radius:6px;padding:5px 12px;font-size:16px;font-weight:700;margin:6px 0 4px;background:#fffbe6}.ws-fs{font-size:17px;font-weight:700;line-height:1.9}
.ws-bl{display:inline-block;width:110px;border-bottom:1.5px solid #222}.ws-op .ws-no{width:20px}
.ws-gl{margin-top:16px;font-weight:700;font-size:15px}
.ws-page .ka{color:#d62828;font-weight:700}
`;
document.head.insertAdjacentHTML('beforeend', '<style>' + WS_CSS + '</style>');

// ---------- المحرّر ----------
function wsEditor() {
  const E = EXAM; const m = E.meta;
  $('secNav').innerHTML = (E.ws.units || []).map((u) => `<button data-go="ws${u.u}">الوحدة ${ARD(u.u)}</button>`).join('');
  let h = `<div class="card"><h2><span>أوراق العمل — ${esc(peGrade(m).ar)}</span></h2><div class="hint">تُنشأ ورقة عمل لكل وحدة تركّز على المهارة بأسئلة بسيطة جداً وجدول تقييم لكل مهارة وجدول تقييم لكل مهارة (متفوق · متقدم · متمكن · غير مجتاز). احذف المهارات التي لم تُدرَّس، أو أعد توليد مهارة بمحتوى جديد من نفس الوحدة، أو أضف مهارة.</div></div>`;
  (E.ws.units || []).forEach((un, ui) => {
    const book = m.grade; const have = new Set(un.blocks.map((b) => b.ci));
    const avail = ((WS_CFG[book] || {})[un.u] || []).map((c, i) => [c, i]).filter(([, i]) => !have.has(i));
    h += `<div class="card" id="sec-ws${un.u}"><h2><span>الوحدة ${ARD(un.u)} — <span class="en" dir="ltr">${esc(un.title)}</span></span><span class="row" style="gap:6px"><button class="btn sec sm" data-wsu="${ui}">↻ كل المهارات</button></span></h2>`;
    un.blocks.forEach((b, bi) => {
      h += `<div class="it"><div class="it-h" style="justify-content:space-between"><span><b class="en" dir="ltr">${esc(WS_SK[b.k][0])}</b><br><small class="muted">${esc(WS_SK[b.k][1])}</small></span><span class="row" style="gap:6px"><button class="btn sec sm" data-wsr="${ui}.${bi}">↻</button><button class="btn sec sm" data-wsd="${ui}.${bi}">حذف</button></span></div></div>`;
    });
    if (avail.length) h += `<div class="row" style="margin-top:6px;flex-wrap:wrap;gap:6px">${avail.map(([c, i]) => `<button class="btn sec sm" data-wsa="${ui}.${i}">＋ ${esc(WS_SK[c.k][1])}</button>`).join('')}</div>`;
    h += '</div>';
  });
  $('edBody').innerHTML = h;
  const done = () => { saveDraft(); wsEditor(); };
  $('edBody').querySelectorAll('[data-wsu]').forEach((x) => { x.onclick = async () => { const ui = +x.dataset.wsu; const un = E.ws.units[ui]; const u = C[m.grade].units.find((q) => q.u === un.u); E.ws.units[ui] = wsUnit(m.grade, u); x.disabled = true; toast('جارٍ التوليد…', 30000); await wsFillAI({ ws: { units: [E.ws.units[ui]] } }, m); done(); }; });
  $('edBody').querySelectorAll('[data-wsr]').forEach((x) => { x.onclick = async () => { const [ui, bi] = x.dataset.wsr.split('.').map(Number); const b = E.ws.units[ui].blocks[bi]; const c = wsBlkCfg(m.grade, E.ws.units[ui].u, b); if (c) { x.disabled = true; const u = C[m.grade].units.find((q) => q.u === E.ws.units[ui].u); const cfg = u && WS_AI_K.has(c.k) ? await wsAiCfg(c, u, m) : null; E.ws.units[ui].blocks[bi] = { ...wsMake(cfg || c), ci: b.ci }; } done(); }; });
  $('edBody').querySelectorAll('[data-wsd]').forEach((x) => { x.onclick = () => { const [ui, bi] = x.dataset.wsd.split('.').map(Number); E.ws.units[ui].blocks.splice(bi, 1); done(); }; });
  $('edBody').querySelectorAll('[data-wsa]').forEach((x) => { x.onclick = () => { const [ui, ci] = x.dataset.wsa.split('.').map(Number); const un = E.ws.units[ui]; const c = ((WS_CFG[m.grade] || {})[un.u] || [])[ci]; if (c) { un.blocks.push({ ...wsMake(c), ci }); un.blocks.sort((a, b) => a.ci - b.ci); } done(); }; });
}

// ---------- Word ----------
function wsDocx(D, ka) {
  const K0 = docxKit(D, 22); const { T, P, fixedW } = K0; const E = EXAM; const m = E.meta; const W = 10300;
  const sb = K0.sb; const allB = { top: sb, bottom: sb, left: sb, right: sb };
  const CTR = D.AlignmentType.CENTER; const RED = 'D62828';
  const cell = (children, o = {}) => new D.TableCell({ children: Array.isArray(children) ? children : [children], columnSpan: o.span, width: o.w ? { size: o.w, type: D.WidthType.DXA } : undefined, shading: o.fill ? { type: D.ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined, verticalAlign: D.VerticalAlign.CENTER, borders: o.nb ? undefined : allB });
  const row = (cells) => new D.TableRow({ cantSplit: true, children: cells });
  const tbl = (cols, rows) => new D.Table({ ...fixedW(cols), rows });
  const img = (src, w, h) => (src ? docxImg(D, src, w, h) : P(' ', { after: 0 }));
  const ans = (t) => T(t, { red: true });
  const kids = []; const A = (...x) => kids.push(...x);
  if (ka) A(P([ans('Answer Key — نموذج الإجابة')], { align: CTR, after: 100 }));
  (E.ws.units || []).forEach((un, ui) => {
    if (ui) A(new D.Paragraph({ children: [new D.PageBreak()] }));
    A(P([T('Worksheet', { size: 40, bold: true, color: '1E66C0' })], { align: CTR, after: 0 }), P([T(`for ${m.grade === 'wc2' ? '2nd' : '1st'} grade`, { size: 30, bold: true, color: RED })], { align: CTR, after: 40 }));
    A(P([T(`Unit ${un.u}   `, { size: 32, bold: true }), T(un.title, { size: 32, bold: true, color: '1E66C0' })], { after: 60 }));
    A(P('Name: ......................................................     Class: ..................', { after: 100 }));
    if (un.blocks.length) A(tbl([5200, 5100], [row([cell(P([T('Skill (المهارة)', { bold: true })], { after: 0 }), { fill: 'BFD6F0', w: 5200 }), cell(P([T('ترجمتها', { bold: true, rtl: true })], { after: 0, align: CTR }), { fill: 'BFD6F0', w: 5100 })]), ...un.blocks.map((b) => row([cell(P(WS_SK[b.k][0], { after: 0 })), cell(P([T(WS_SK[b.k][1], { rtl: true })], { after: 0, rtl: true, align: D.AlignmentType.RIGHT }))]))]));
    un.blocks.forEach((b) => {
      A(P(' ', { after: 40 }));
      A(tbl([5600, 4700], [row([cell(P([T('المهارة: ', { bold: true, rtl: true, color: '2E7D32' }), T(WS_SK[b.k][0], { size: 20 })], { after: 0 })), cell(P([T('التقييم:  متفوق ☐   متقدم ☐   متمكن ☐   غير مجتاز ☐', { size: 18, rtl: true })], { after: 0, rtl: true }))])]));
      const N = (t) => A(P([T(t, { italics: true, size: 18 })], { after: 40 }));
      if (b.k === 'qa') { b.items.forEach((it, i) => { const a1 = it.first ? it.ok : it.bad; const b1 = it.first ? it.bad : it.ok; A(P([T(`${i + 1} – ${it.q}`, { bold: true })], { after: 20, keep: true }), P([T(`A. ${a1}`), ...(ka && it.first ? [ans('  ◯')] : []), T('        '), T(`B. ${b1}`), ...(ka && !it.first ? [ans('  ◯')] : [])], { after: 60 })); }); N('Circle the correct answer.'); }
      else if (b.k === 'tick') { A(tbl([5200, 2200, 1450, 1450], b.items.map((it, i) => row([cell(P([T(`${i + 1}. ${it.sent}`, { bold: true })], { after: 0 })), cell([img(it.img, 70, 55)]), cell(P([ka && it.ok ? ans('✓') : T('✓')], { align: CTR, after: 0 })), cell(P([ka && !it.ok ? ans('✗') : T('✗')], { align: CTR, after: 0 }))])))); N('Circle ✓ if the sentence matches the picture, ✗ if it does not.'); }
      else if (b.k === 'picnum') { A(tbl([4100, 2000, 4200], [row([cell(P([T('Word (الكلمة)', { bold: true })], { after: 0 })), cell(P([T('Number (الرقم)', { bold: true })], { after: 0, align: CTR })), cell(P([T('Picture (الصورة)', { bold: true })], { after: 0, align: CTR }))]), ...b.items.map((it, i) => row([cell(P([T(`${i + 1}- ${it.word}`, { bold: true })], { after: 0 })), cell(P([ka ? ans(String(it.num)) : T(' ')], { align: CTR, after: 0 })), cell([img(it.img, 70, 55)])]))])); N('Write the correct number in front of the suitable picture.'); }
      else if (b.k === 'letters') { A(tbl([2500, 2500, 2500, 2800], [row(b.items.map((it) => cell(P([T(it.left ? (ka ? '' : '  ') : it.shown, { size: 36, bold: true }), ka ? ans(it.left ? it.ans + ' ' : it.ans) : T(''), T(it.left ? it.shown : '', { size: 36, bold: true })], { align: CTR, after: 0 }))))])); N('Write the missing upper/lower case letter.'); A(P('..........................................................................................................', { after: 40 })); }
      else if (b.k === 'copy') { b.items.forEach((t) => A(P([T(t, { size: 36, bold: true })], { after: 20 }), P('..........................................................................................', { after: 20 }), P('..........................................................................................', { after: 40 }))); N('Copy.'); }
      else if (b.k === 'trace') { b.lines.forEach((t) => A(P([T(t, { size: 40, bold: true, color: 'BBBBBB' })], { after: 60 }))); N('Trace the sentences, then write them on the line.'); A(P('..........................................................................................................', { after: 40 })); }
      else if (b.k === 'listen') { A(P([T('Listen to the teacher and do the actions:', { bold: true, color: RED })], { after: 40 })); b.lines.forEach((t, i) => A(P([T(`${i + 1}- ${t}`, { size: 28, bold: true })], { after: 20 }))); }
      else if (b.k === 'colors' || b.k === 'numwords' || b.k === 'ordinal' || b.k === 'shapes') {
        const top = (it) => (b.k === 'colors' ? { t: it.c } : b.k === 'numwords' ? { t: String(it.n) } : b.k === 'ordinal' ? { t: WS_ORD[it.i][0] } : { t: it.s });
        const ok = (it) => (b.k === 'colors' ? it.c : b.k === 'numwords' ? WS_NUMW[it.n] : b.k === 'ordinal' ? WS_ORD[it.i][1] : it.s);
        const bad = (it) => (b.k === 'colors' ? it.bad : b.k === 'numwords' ? WS_NUMW[it.bad] : b.k === 'ordinal' ? WS_ORD[it.bad][1] : it.bad);
        const cw = Math.floor(W / b.items.length);
        A(tbl(b.items.map(() => cw), [row(b.items.map((it) => cell(P([T(b.k === 'colors' ? '████' : b.k === 'shapes' ? '' : top(it).t, { size: 32, bold: true, color: b.k === 'colors' ? WS_COLORS[it.c].slice(1).toUpperCase() : undefined })], { align: CTR, after: 0 })))), row(b.items.map((it) => { const a1 = it.first ? ok(it) : bad(it); const b1 = it.first ? bad(it) : ok(it); return cell([P([ka && it.first ? ans(a1) : T(a1)], { align: CTR, after: 0 }), P([ka && !it.first ? ans(b1) : T(b1)], { align: CTR, after: 0 })]); }))]));
        N(b.k === 'shapes' ? 'Circle the correct name of the shape (shape names shown for each box).' : 'Circle the correct word.');
        if (b.k === 'shapes') A(P([T('Shapes: ' + b.items.map((it) => it.s).join(' – '), { size: 18 })], { after: 40 }));
      }
      else if (b.k === 'sounds') { A(tbl([700, 2200, 2400, 2400, 2600], b.items.map((it, i) => row([cell(P([T(`${i + 1} –`)], { after: 0 })), cell([img(it.img, 70, 55)]), ...it.opts.map((L, j) => cell(P([ka && j === it.ans ? ans(L) : T(L, { size: 30, bold: true })], { align: CTR, after: 0 })))])))); N('Listen to the word and match with letters.'); }
      else if (b.k === 'fill') { A(P([T(b.box.join('   ·   '), { bold: true })], { after: 40 })); b.items.forEach((it, i) => A(P([T(`${i + 1}. ` + it.s.replace('____', ka ? '' : '__________'), { size: 26, bold: true }), ...(ka ? [ans(` (${it.a})`)] : [])], { after: 40 }))); N('Complete each sentence with a word from the box.'); }
      else if (b.k === 'opp') { A(tbl([4000, 2300, 4000], b.items.map((it, i) => row([cell(P([T(`${i + 1}. ${it.w}`, { bold: true })], { after: 0 })), cell(P([ka ? ans(it.ans) : T(' ')], { align: CTR, after: 0 })), cell(P([T(`${b.right[i].letter}. ${b.right[i].t}`, { bold: true })], { after: 0 }))])))); N('Match each word with its opposite. Write the letter.'); }
    });
    A(P([T('Good luck' + (m.teacher ? '      T. ' + m.teacher : ''), { bold: true })], { before: 200 }));
  });
  return kids;
}

const PE_CSS = `
.sheet .pe-top{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.sheet .pe-ar{direction:rtl;text-align:right;font-size:11pt;line-height:1.5;order:3}
.sheet .pe-top .logo{height:52px;order:2}
.sheet .pe-book{order:1;font-weight:800;font-size:15pt;line-height:1.2}.sheet .pe-book small{display:block;font-weight:400;font-size:9.5pt}
.sheet .pe-hr{border:0;border-top:2px solid #000;margin:6px 0 10px}
.sheet .pe-cbox{border:1.3px solid #000;margin:6px 8% 10px;padding:6px;text-align:center;line-height:1.9}
.sheet .pe-ibox{border:1.3px solid #000;margin:0 8% 12px;padding:6px 10px;direction:rtl;text-align:right;line-height:2.1}
.sheet table.pe-mt{width:100%;border-collapse:collapse;margin:6px 0 12px}.sheet table.pe-mt th,.sheet table.pe-mt td{border:1px solid #000;padding:9px 6px;text-align:center;font-size:13pt}
.sheet .pe-sig{direction:rtl;text-align:right;line-height:2.3;margin-top:6px}.sheet .pe-tch{text-align:center;margin-top:8px}
.sheet .pe-title{text-align:center;border-bottom:1.5px solid #000;padding-bottom:4px;margin-bottom:12px}
.sheet .pe-inst{border:1.5px solid #000;border-radius:22px;margin:4px 6% 14px;padding:10px 18px;direction:rtl;text-align:right;line-height:2}
.sheet table.pe-st2,.sheet table.pe-mt2{width:100%;border-collapse:collapse;margin-bottom:14px}
.sheet table.pe-st2 td,.sheet table.pe-mt2 td,.sheet table.pe-mt2 th{border:1px solid #000;padding:6px;text-align:right;height:22px}
.sheet table.pe-st2 td.l{background:#eee;width:18%}
.sheet table.pe-mt2 th{background:#ddd;text-align:center}.sheet table.pe-mt2 td{height:34px}.sheet table.pe-mt2 td.q{text-align:center;font-weight:700;font-family:'Times New Roman',serif}
.sheet table.pe-mt2 td.w{vertical-align:top;font-size:9pt}.sheet table.pe-mt2 tr.tot td{background:#ddd;text-align:center}
.sheet table.pe-gt{width:100%;border-collapse:collapse;margin-bottom:4px}.sheet table.pe-gt td{border:1px solid #000;text-align:center;padding:3px;font-size:10pt}.sheet table.pe-gt td.l{background:#eee}.sheet table.pe-gt tr.e td{height:24px}
.sheet .pe-l1{text-align:center;border-bottom:1px solid #000;padding:2px 0}.sheet .pe-l2{text-align:right;direction:rtl;padding:4px 0 8px;border-bottom:1.5px solid #000;margin-bottom:6px}
.sheet .pe-eh{display:flex;justify-content:space-between}.sheet .pe-eh .r{font-size:11.5pt;line-height:1.6}.sheet .pe-ec{text-align:center;font-size:11.5pt}
.sheet .pe-sh{display:flex;justify-content:space-between;align-items:center;font:700 14.5pt/1.3 'Times New Roman',serif;margin:12px 0 4px}
.sheet .pe-st{font-weight:700;margin:6px 0 6px 22px}
.sheet .pe-ct{text-align:center;font-weight:700}.sheet .pe-ct2{text-align:center;font-size:13pt}.sheet .pe-hw{text-align:center;font-weight:700;margin:4px 0 8px}
.sheet .pe-line{border-bottom:1px dotted #000;height:26px;margin:0 6px}
.sheet .pe-dots{letter-spacing:1px}
.sheet table.pe-match{width:100%;border-collapse:collapse}.sheet table.pe-match td,.sheet table.pe-match th{border:1px solid #000;padding:5px 7px;font-family:'Comic Sans MS','Segoe Print',Arial,sans-serif;font-size:11.5pt}.sheet table.pe-match th{background:#ddd}.sheet table.pe-match td.c{text-align:center}
.sheet .pe-rr{margin:8px 0 0 22px;font-size:13pt}.sheet .pe-rra{margin:4px 0 4px 40px}
.sheet table.pe-opp{width:100%;border-collapse:collapse;margin-top:4px}.sheet table.pe-opp td{border:1px solid #000;padding:5px 8px;width:50%}
.sheet .pe-box{border:1.5px solid #000;margin:6px auto 8px;padding:5px 14px;text-align:center;font-weight:700;width:max-content;max-width:90%}
.sheet .pe-para{border:1.5px solid #000;margin:4px 6%;padding:6px 14px;line-height:2}.sheet .pe-para .t{text-align:center;font-weight:700}.sheet .pe-para p{margin:0;text-indent:40px}
.sheet table.pe-ps,.sheet table.pe-pf,.sheet table.pe-vp,.sheet table.pe-sp,.sheet table.pe-sp2{width:100%;border-collapse:collapse;table-layout:fixed}
.sheet table.pe-ps td,.sheet table.pe-pf td,.sheet table.pe-vp td,.sheet table.pe-sp td,.sheet table.pe-sp2 td{border:1px solid #000;text-align:center;padding:4px;vertical-align:middle;font-size:11.5pt}
.sheet td.im img,.sheet .im img{max-width:100%;max-height:92px;object-fit:contain}.sheet .pe-noimg{display:inline-block;width:80px;height:80px;border:1px dashed #999}
.sheet table.pe-pf .im{height:100px;display:flex;align-items:center;justify-content:center}
.sheet table.pe-vp tr.a td{height:28px}.sheet table.pe-vp td.x{border:0}
.sheet table.pe-sp tr.w td{font-size:13pt;letter-spacing:1px}
.sheet .pe-spl{display:flex;align-items:center;gap:24px}.sheet .pe-lb{border:1.5px solid #000;padding:2px 14px;font-weight:700;font-size:14pt}
.sheet table.pe-sp2 .w{font-weight:700;margin-top:2px;letter-spacing:1px}.sheet table.pe-sp2 tr.l td{font-weight:700}
.sheet table.pe-tx{width:100%;border-collapse:collapse}.sheet table.pe-tx td{vertical-align:top;width:50%}.sheet table.pe-tx .qq{margin-top:6px;font-weight:700}.sheet table.pe-tx .oo{margin-left:22px}
.sheet .pe-txt{border:2.5px solid #000;padding:6px 10px;font-size:10.5pt;line-height:1.35}.sheet .pe-txt .tt{text-align:center;font-weight:800;font-size:12pt}
.sheet table.pe-df{width:100%;border-collapse:collapse}.sheet table.pe-df td,.sheet table.pe-df th{border:1px solid #000;padding:5px 8px}.sheet table.pe-df th{background:#eee}
.sheet .pe-g{margin:3px 0 3px 18px;font-size:12.5pt}
.sheet .pe-end{text-align:center;margin-top:18px;line-height:1.6}
`;

// ---------- Word ----------
function peDocx(D, ka) {
  if (EXAM.meta.tmpl === 'pW') return wsDocx(D, ka);
  if (EXAM.meta.tmpl === 'pC') return peDocxC(D, ka);
  const K0 = docxKit(D, 22); const { T, P, fixedW, noB, fracCell } = K0;
  const E = EXAM; const m = E.meta; const A = m.tmpl === 'pA'; const Pr = E.prim || { qa: [], ps: [], pf: [], opp: [], text: null }; const O = peOrders(E);
  const CTR = D.AlignmentType.CENTER; const RIGHT = D.AlignmentType.RIGHT; const W = 10300;
  const sb = K0.sb; const nb = K0.nb; const allB = { top: sb, bottom: sb, left: sb, right: sb }; const NB = { top: nb, bottom: nb, left: nb, right: nb };
  const red = (t, o = {}) => T(t, { ...o, red: true });
  const ar = (t, o = {}) => T(t, { rtl: true, ...o });
  const kids = [];
  const cell = (children, o = {}) => new D.TableCell({ children: Array.isArray(children) ? children : [children], columnSpan: o.span, shading: o.fill ? { type: D.ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined, verticalAlign: D.VerticalAlign.CENTER, borders: o.borders || allB, width: o.w ? { size: o.w, type: D.WidthType.DXA } : undefined });
  const row = (cells, o = {}) => new D.TableRow({ cantSplit: true, height: o.h ? { value: o.h, rule: D.HeightRule.ATLEAST } : undefined, children: cells });
  const tbl = (cols, rows, o = {}) => new D.Table({ ...fixedW(cols), borders: o.borders, visuallyRightToLeft: o.rtl, rows });
  const pAr = (t, o = {}) => P([ar(t, o)], { align: o.align || RIGHT, rtl: true, after: o.after ?? 40 });
  const pC = (runs, o = {}) => P(Array.isArray(runs) ? runs : [T(runs, o)], { align: CTR, after: o.after ?? 40, keep: true });
  const img = (it, w, h) => (it && it.img ? docxImg(D, it.img, w, h) : P(' ', { after: 0 }));
  const dots = '…………………';
  const sh = (i, mark) => kids.push(tbl([W - 760, 760], [row([cell([new D.Paragraph({ keepNext: true, spacing: { before: 160, after: 60 }, children: [new D.TextRun({ text: PE_ROMAN[i] + '. ', font: 'Times New Roman', size: 29, bold: true }), new D.TextRun({ text: PE_QS[i] + ':', font: 'Times New Roman', size: 29, bold: true, underline: {} })] })], { borders: NB }), fracCell(mark)])], { borders: noB }));
  const st = (t) => kids.push(new D.Paragraph({ keepNext: true, spacing: { before: 60, after: 80 }, indent: { left: 300 }, children: [new D.TextRun({ text: t, font: 'Arial', size: 22, bold: true, underline: {} })] }));
  const boxP = (t) => kids.push(tbl([2000, 6300, 2000], [row([cell(P('', { after: 0 }), { borders: NB }), cell(pC([T(t, { bold: true })], { after: 20 })), cell(P('', { after: 0 }), { borders: NB })])], { borders: noB }));
  const gap = () => kids.push(P('', { after: 60 }));
  const g = peGrade(m); const t = peTerm(m); const y = peYear(m) || '144…';
  if (ka) kids.push(P([red(`Answer Key${showForm(m) ? ' — ' + FORM_EN[m.form || 'A'] : ''} — نموذج الإجابة`, { size: 26 })], { align: CTR, after: 100 }));
  else {
    // الغلاف
    kids.push(tbl([3600, 2600, 4100], [row([
      cell([P([T(C[m.grade].name, { bold: true, size: 30 })], { after: 0 }), P([T(m.school || schoolDef(m), { size: 18 })], { after: 0 })], { borders: NB }),
      cell([docxImg(D, LOGO, 104, 56)], { borders: NB }),
      cell([`التاريخ:    /    / ${y}هـ`, `الصف: ${g.ar}`, `الزمن: ${m.time || 'ساعة ونصف'}`, 'المادة: اللغة الإنجليزية'].map((x) => pAr(x, { after: 0, size: 21 })), { borders: NB }),
    ])], { borders: noB }));
    kids.push(P('', { after: 120, border: { bottom: { style: D.BorderStyle.SINGLE, size: 12, color: '000000' } } }));
    if (A) {
      kids.push(tbl([1000, 8300, 1000], [row([cell(P(''), { borders: NB }), cell([`أسئلة اختبار مادة اللغة الإنجليزية للصف ${g.ar}`, `للعام الدراسي ${y} هـ`, `الفصل الدراسي ${t.ar}`, 'عدد الأوراق: ......'].map((x) => pAr(x, { align: CTR, after: 60, bold: true }))), cell(P(''), { borders: NB })])], { borders: noB }));
      gap();
      kids.push(tbl([1000, 8300, 1000], [row([cell(P(''), { borders: NB }), cell(['اسم الطالب: ............................................................................', 'رقم الجلوس: .......................................................................', 'اليوم: ...........................................', `التاريخ: ......... / ......... / ${y} هـ`, 'الزمن: ..............................'].map((x) => pAr(x, { after: 100, bold: true }))), cell(P(''), { borders: NB })])], { borders: noB }));
      gap();
      kids.push(tbl([1200, 4900, 1600, 2600], [row(['', 'Questions', 'Mark', "Student's mark"].map((x) => cell(pC([T(x, { bold: true, size: 26 })], { after: 0 }))), { h: 560 }),
        ...PE_QS.map((q, i) => row([cell(pC(`Q${i + 1}`, { size: 24, after: 0 })), cell(pC(q, { size: 26, after: 0 })), cell(pC([T(String(PE_MK[i]), { bold: true, size: 26 })], { after: 0 })), cell(P(''))], { h: 600 })),
        row([cell(pC([T('Total :', { bold: true, size: 26 })], { after: 0 }), { span: 2 }), cell(pC([T('40', { bold: true, size: 26 })], { after: 0 })), cell(P(''))], { h: 600 })]));
      gap();
      ['المصحح: ..................................................... التوقيع: ...........................', 'المراجع: ..................................................... التوقيع: ...........................'].forEach((x) => kids.push(pAr(x, { after: 160, bold: true })));
      kids.push(pAr('معلم المادة: ' + (m.teacher || '............................'), { align: CTR, bold: true, color: 'C00000' }));
    } else {
      kids.push(pAr(`الاختبار النهائي لمادة اللغة الإنجليزية – الصف ${g.ar} – الفصل الدراسي ${t.ar} (${roundAr(m)}${isAltM(m) ? ' – الاختبار البديل' : ''}) لعام ${y} هـ`, { align: CTR, bold: true, after: 160 }));
      kids.push(tbl([700, 8900, 700], [row([cell(P(''), { borders: NB }), cell(['عزيزي الطالب:', '- استعن بالله ثم أجب عن الأسئلة', '- فضلاً تأكد من كتابة اسمك الرباعي ورقم الجلوس', '- الإجابة باللون الأزرق فقط'].map((x, i) => pAr(x, { after: 60, bold: !i }))), cell(P(''), { borders: NB })])], { borders: noB }));
      gap();
      const L = (x) => cell(pAr(x, { after: 0, bold: true }), { fill: 'EEEEEE' }); const Cc = (x) => cell(pAr(x || '', { after: 0 }));
      kids.push(tbl([1900, 2800, 2800, 2800], [row([L('اسم الطالب رباعياً'), new D.TableCell({ columnSpan: 3, borders: allB, children: [P('')] })], { h: 420 }), row([L('رقم الجلوس:'), Cc(''), Cc('الصف: ' + g.ar), Cc('المادة: اللغة الإنجليزية')], { h: 420 }), row([L('اليوم:'), new D.TableCell({ columnSpan: 3, borders: allB, children: [pAr(`التاريخ: ...... / ...... / ${y} هـ`, { after: 0 })] })], { h: 420 })], { rtl: true }));
      gap();
      const H = (x) => cell(pAr(x, { align: CTR, after: 0, bold: true, size: 20 }), { fill: 'DDDDDD' });
      kids.push(tbl([2300, 1200, 2900, 1300, 1300, 1300], [row(['السؤال', 'الدرجة رقماً', 'الدرجة كتابة', 'المصحح وتوقيعه', 'المراجع وتوقيعه', 'المدقق وتوقيعه'].map(H), { h: 500 }),
        ...PE_QS.map((q) => row([cell(pC([new D.TextRun({ text: q, font: 'Times New Roman', size: 24, bold: true })], { after: 0 })), Cc(''), cell(pAr('فقط', { after: 0, size: 18 })), Cc(''), Cc(''), Cc('')], { h: 620 })),
        row([H('المجموع'), cell(pC([T('40', { bold: true })], { after: 0 }), { fill: 'DDDDDD' }), cell(pAr('فقط', { after: 0, size: 18 }), { fill: 'DDDDDD' }), Cc(''), Cc(''), Cc('')], { h: 620 })], { rtl: true }));
    }
    kids.push(new D.Paragraph({ children: [new D.PageBreak()] }));
    // رأس الصفحة الثانية
    if (A) {
      const L = (x) => cell(pAr(x, { align: CTR, after: 0, bold: true, size: 18 }), { fill: 'EEEEEE' }); const Cc = (x, o) => cell(pAr(x || '', { align: CTR, after: 0, ...o }));
      kids.push(tbl(Array(8).fill(1287), [row([L('الدرجة رقماً'), Cc('40', { bold: true }), L('الدرجة كتابة'), Cc('درجة فقط', { size: 18 }), L('اسم المصحح'), L('توقيعه'), L('اسم المراجع'), L('توقيعه')]), row(Array(8).fill(0).map(() => Cc('')), { h: 420 })], { rtl: true }));
      kids.push(pAr(`اختبار اللغة الإنجليزية نهائي – ${roundAr(m)}${isAltM(m) ? ' (البديل)' : ''} – للصف ${g.ar} – الفصل الدراسي ${t.ar} ${y}هـ`, { align: CTR, after: 40, size: 24 }));
      kids.push(new D.Paragraph({ bidirectional: true, alignment: RIGHT, spacing: { after: 80 }, border: { bottom: { style: D.BorderStyle.SINGLE, size: 10, color: '000000' } }, children: [ar('اسم الطالب: ........................................................   الفصل: ..................', { size: 22 })] }));
    } else {
      kids.push(P([T(g.en), new D.TextRun({ text: 'Time: An hour and a half', font: 'Arial', size: 22, break: 1 }), new D.TextRun({ text: 'Number of papers: ......', font: 'Arial', size: 22, break: 1 })], { align: RIGHT, after: 40 }));
      kids.push(new D.Paragraph({ alignment: CTR, spacing: { after: 100 }, border: { bottom: { style: D.BorderStyle.SINGLE, size: 10, color: '000000' } }, children: [T(`Final Exam – ${t.en} Term – ${y} AH${showForm(m) ? ' — ' + FORM_EN[m.form || 'A'] : ''}`)] }));
    }
  }
  if (coverAny() && !ka) { kids.length = 0; coverDocx(D, kids); }
  // I
  if (Pr.qa.length) {
    sh(0, 7); st('A- Match the questions with the correct answers:');
    kids.push(tbl([5150, 700, 4450], [...(A ? [] : [row(['A', '', 'B'].map((x) => cell(pC([T(x, { bold: true })], { after: 0 }), { fill: 'DDDDDD' })))]), ...Pr.qa.map((q, i) => { const j = O.qa[i]; return row([cell(P(`${i + 1}. ${q.q}`, { after: 0 })), cell(pC(ka ? [red(String(j + 1))] : '', { after: 0 })), cell(P(Pr.qa[j].a, { after: 0 }))], { h: 380 }); })]));
  }
  // II
  const c = E.composition;
  if (c || A) {
    sh(1, 7);
    if (c && c.mode === 'words') {
      kids.push(pC([new D.TextRun({ text: `A. Write a short paragraph about ${c.title || 'yourself'}.`, font: 'Arial', size: 24, bold: true, underline: {} })]));
      kids.push(pC([new D.TextRun({ text: 'Use the helping words to help you :', font: 'Arial', size: 24, underline: {} })]));
      kids.push(pC([T((c.words || []).join(' – '), { bold: true })], { after: 100 }));
      if (ka) kids.push(P([red(c.model || '')], { after: 80 })); else for (let i = 0; i < 6; i++) kids.push(P(''.padEnd(140, '.'), { after: 60, keep: i < 5 }));
    } else if (c) {
      st(`A- Complete the paragraph about ${c.title}. Use the words from the box.`);
      boxP(O.cb.map((k) => c.answers[k]).join(' – '));
      const parts = String(c.paragraph || '').split(/_{2,}/); const runs = [];
      parts.forEach((s, i) => { runs.push(T(s)); if (i < parts.length - 1) runs.push(ka ? red(c.answers[i] || '') : T(dots)); });
      kids.push(tbl([700, 8900, 700], [row([cell(P(''), { borders: NB }), cell([pC([T(c.title || '', { bold: true })], { after: 40 }), new D.Paragraph({ spacing: { line: 400, after: 40 }, indent: { firstLine: 500 }, children: runs })]), cell(P(''), { borders: NB })])], { borders: noB }));
    }
    if (A) {
      const dos = E.grammar.filter((x) => x.kind === 'do');
      if (dos.length) { st('B. Rearrange the words to form sentences:'); dos.forEach((it, i) => { kids.push(P(`${i + 1}- ${(it.chunks || []).join(' – ')}`, { keep: true, indent: 300, after: 60 })); kids.push(ka ? P([red(it.answer)], { indent: 600, after: 80 }) : P(''.padEnd(130, '.'), { after: 100, indent: 300 })); }); }
      if (Pr.opp.length) { st('C. Write the opposite :'); kids.push(tbl([5150, 5150], [row(Pr.opp.map((o, i) => cell(P([T(`${i + 1}- ${o.word} # `), ka ? red(o.opposite) : T(dots)], { after: 0 }))), { h: 380 })])); }
    }
  }
  // III
  if (Pr.ps.length || Pr.pf.length || Pr.text) {
    sh(2, 7);
    if (Pr.ps.length) {
      st('A- Read the sentences then match them with the correct pictures:');
      const n = Pr.ps.length; const cw = Math.floor(W / n);
      kids.push(tbl(Array(n).fill(cw), [row(Pr.ps.map((it) => cell(img(it, 110, 85))), { h: 1400 }), row(Pr.ps.map((it) => cell((it.sents || []).map((s, j) => P([ka && j === it.ans ? red(`${'ab'[j]}- ${s}`) : T(`${'ab'[j]}- ${s}`, { size: 20 })], { align: CTR, after: 20 })))))]));
    }
    if (Pr.pf.length) {
      gap(); st('B- Read and complete. Use the words in the box:');
      const words = [...Pr.pf.map((x) => x.word), O.pfX]; boxP(O.pfBox.map((k) => words[k]).join(' – '));
      const n = Pr.pf.length; const cw = Math.floor(W / n);
      kids.push(tbl(Array(n).fill(cw), [row(Pr.pf.map((it) => cell([img(it, 110, 90), (() => { const ps = String(it.s || '').split(/_{2,}/); const runs = []; ps.forEach((s, i) => { runs.push(T(s, { size: 21 })); if (i < ps.length - 1) runs.push(ka ? red(it.word) : T(dots)); }); return P(runs, { align: CTR, after: 20 }); })()])))]));
    }
    if (Pr.text) {
      const tx = Pr.text; gap(); st('B- Look at the text and choose the best option.');
      const qs = tx.mcq.flatMap((q, i) => [P([T(`${i + 1}- `, { bold: true }), new D.TextRun({ text: q.stem, font: 'Arial', size: 22, bold: true, underline: {} })], { after: 20, keep: true }), ...q.options.map((o, j) => P([ka && j === q.ans ? red(`${'abc'[j]}- ${o}`) : T(`${'abc'[j]}- ${o}`)], { indent: 300, after: 20, keep: true }))]);
      const thick = { style: D.BorderStyle.SINGLE, size: 18, color: '000000' };
      kids.push(tbl([5150, 5150], [row([cell(qs, { borders: NB }), cell([pC([T(tx.title, { bold: true, size: 24 })], { after: 40 }), ...(tx.lines || []).map((l) => P(l, { size: 19, after: 10 }))], { borders: { top: thick, bottom: thick, left: thick, right: thick } })])], { borders: noB }));
    }
  }
  // IV
  const gm = E.grammar.filter((x) => x.kind === 'mcq');
  if (gm.length) {
    sh(3, 7); st('A- Choose the correct answer:');
    gm.forEach((q, i) => {
      const parts = String(q.stem || '').split(/_{2,}/); const opt = [T('(', { bold: true })]; q.options.forEach((o, j) => { if (j) opt.push(T(' – ', { bold: true })); opt.push(ka && j === q.ans ? red(o) : T(o, { bold: true })); }); opt.push(T(')', { bold: true }));
      const runs = [T(`${i + 1}. `, { bold: true })]; if (parts.length > 1) { runs.push(T(parts[0])); runs.push(...opt); runs.push(T(parts.slice(1).join(' '))); } else { runs.push(T(parts[0] + ' ')); runs.push(...opt); }
      kids.push(P(runs, { indent: 300, after: 40 }));
    });
  }
  // V
  const pics = E.vocab.filter((x) => x.kind === 'picture'); const defs = E.vocab.filter((x) => x.kind === 'match');
  if (pics.length) {
    sh(4, 7); st('A- Write the words under the correct pictures:'); boxP(O.vb.map((k) => pics[k].word).join(' – '));
    const per = pics.length > 5 ? 4 : pics.length; const cw = Math.floor(W / per); const rows = [];
    for (let i = 0; i < pics.length; i += per) { const r = pics.slice(i, i + per); const pad = (arr) => arr.concat(Array(per - r.length).fill(0).map(() => cell(P(''), { borders: NB }))); rows.push(row(pad(r.map((it) => cell(img(it, 100, 80)))), { h: 1350 })); rows.push(row(pad(r.map((it) => cell(pC(ka ? [red(it.word)] : '', { after: 0 })))), { h: 420 })); }
    kids.push(tbl(Array(per).fill(cw), rows));
  }
  if (defs.length) {
    gap(); st('B- Fill in the blanks with the words from the box.');
    const words = [...defs.map((x) => x.word), O.dX];
    kids.push(tbl([W], [row([cell(pC([T(O.dBox.map((k) => words[k]).join(' – '), { bold: true })], { after: 0 }), { fill: 'EEEEEE' })]), ...defs.map((d, i) => row([cell(P([T(`${i + 1}- `), ka ? red(d.word) : T(dots), T(` : ${d.meaning}`)], { after: 0 }))], { h: 380 }))]));
  }
  // VI
  const sp = E.spelling;
  if (sp.length) {
    sh(5, 5);
    const gw = (it) => { const s = String(it.gapped || ''); const k = s.indexOf('_'); return k < 0 ? [T(s, { bold: true })] : [T(s.slice(0, k), { bold: true }), ka ? red(it.letter) : T('__', { bold: true }), T(s.slice(k + 1), { bold: true })]; };
    if (A) {
      kids.push(new D.Paragraph({ keepNext: true, spacing: { before: 60, after: 80 }, indent: { left: 300 }, children: [new D.TextRun({ text: 'A- Fill in the missing letters:', font: 'Arial', size: 22, bold: true, underline: {} }), T('          '), T(`  ${O.sp.map((k) => sp[k].letter).join(' – ')}  `, { bold: true, size: 28 })] }));
      const cw = Math.floor(W / sp.length);
      kids.push(tbl(Array(sp.length).fill(cw), [row(sp.map((it) => cell(img(it, 100, 80))), { h: 1350 }), row(sp.map((it) => cell(pC(gw(it), { after: 0 }))), { h: 420 })]));
    } else {
      st('A- Choose the correct missing letters:');
      const rows = []; for (let i = 0; i < sp.length; i += 5) { const r = sp.slice(i, i + 5); rows.push(row(r.map((it) => new D.TableCell({ columnSpan: 2, borders: allB, children: [img(it, 90, 70), pC(gw(it), { after: 0 })] })), { h: 1500 })); rows.push(row(r.flatMap((it) => (it.altFirst ? [it.alt, it.letter] : [it.letter, it.alt]).map((l) => cell(pC(ka && l === it.letter ? [red(l)] : [T(l, { bold: true })], { after: 0 })))))); }
      kids.push(tbl(Array(10).fill(1030), rows));
    }
  }
  if (!ka) { kids.push(P('', { after: 200 })); ['END OF QUESTIONS', 'BEST OF LUCK', ...(m.teacher ? [m.teacher] : [])].forEach((x) => kids.push(pC([T(x, { bold: true })], { after: 20 }))); }
  return kids;
}

document.head.insertAdjacentHTML('beforeend', '<style>' + PE_CSS + PC_CSS + '</style>');


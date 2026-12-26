// ===== ExamDrive: شاشة الرابط + تركيب المنهج المقروء على محرك محك (ثاني ثانوي إنجليزي فقط) =====
(() => {
  const G = 'mg2', BK = 'book_v2';
  const DEF = 'https://drive.google.com/drive/folders/16xC8lw9OYtuYpf-AdfVindrc3vvgn0nZ';
  const TERMS = { 1: [1, 6], 2: [7, 12] };
  let BOOK = null, busy = false, FILE = null;
  const norm1 = (s) => String(s).replace(/ · p\. \d+$/, '');
  const say = (t, cls) => { const m = $('xdMsg'); m.className = 'xd-msg ' + (cls || ''); m.textContent = t; };
  const bar = (k) => { $('xdBar').hidden = k == null; if (k != null) $('xdBar').firstElementChild.style.width = Math.round(k * 100) + '%'; };

  // ----- قراءة الكتاب -----
  const pool = async (list, n, fn) => { const out = []; let i = 0; await Promise.all(Array.from({ length: Math.min(n, list.length) }, async () => { while (i < list.length) { const k = i++; out[k] = await fn(list[k], k); } })); return out; };
  async function openBook(id, file) {
    if (!window.pdfjsLib) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
    if (!window.pdfjsLib.GlobalWorkerOptions.workerSrc) { const w = (await (await fetch('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js')).text()).replace('if(D&&k.getByName(E))break;', 'if(D)break;'); /* النص وحده: لا تُجلب صور الصفحات */ window.pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([w], { type: 'text/javascript' })); }
    const net = (s) => { $('xdNet').textContent = `قُرئ ${(s.bytes / 1e6).toFixed(1)} من ${(s.len / 1e6).toFixed(0)} ميجابايت`; };
    const src = await (file ? XD.openFile(file, net) : XD.openDrive(id, lsGet('key'), net));
    const P = await XD.openPdf(window.pdfjsLib, src); P.src = src; return P;
  }
  async function readIndex(P, id) {
    const n0 = Math.min(P.doc.numPages, 9); const pg = await pool([...Array(n0 - 1).keys()].map((i) => i + 2), 13, (n) => XD.items(P, n)); const at = (n) => pg[n - 2] || [];
    const txt = pg.map((it) => it.map((i) => i.s).join(' ')); const m = /Mega\s*Goal\s*(\d)/i.exec(txt.slice(0, 3).join(' '));
    if (!m) throw new XD.Error('book', ''); if (m[1] !== '2') throw new XD.Error('grade', m[1]);
    const cp = pg.findIndex((it) => XD.contents(it)) + 2; if (cp < 2) throw new XD.Error('index', ''); const c = XD.contents(at(cp));
    let off = null; for (let n = cp + 1; n <= n0 && off == null; n++) { const k = XD.printed(at(n)); if (k) off = n - k; } if (off == null) throw new XD.Error('index', '');
    let sc = {}; for (let n = cp + 1; n < Math.min(cp + 7, n0); n++) sc = { ...sc, ...XD.scope(at(n), at(n + 1)) };
    return { id, off, units: c.units.map((u) => ({ ...u, ...(sc[u.u] || {}) })), vp: c.vocab, vocab: null, gr: {} };
  }
  async function readTerm(P, B, t, step) {
    const [a, z] = TERMS[t]; const us = B.units.filter((u) => u.u >= a && u.u <= z && !B.gr[u.u]); const jobs = [];
    if (!B.vocab) for (let k = 0; k < 8; k++) jobs.push({ v: k, n: B.vp + B.off + k });
    for (const u of us) for (const k of [2, 3, 10, 11]) jobs.push({ u: u.u, k, n: u.page + B.off + k, pr: u.page + k });
    let done = 0; const res = await pool(jobs, 24, async (j) => { const it = await XD.items(P, j.n); step && step(++done / jobs.length); return it; });
    if (!B.vocab) { B.vocab = XD.vocab(jobs.map((j, i) => (j.v != null ? res[i] : null)).filter(Boolean)); B.cat = XD.cat; }
    for (const u of us) { const ix = jobs.map((j, i) => (j.u === u.u ? i : -1)).filter((i) => i >= 0); B.gr[u.u] = XD.grammar(ix.map((i) => res[i]), ix.map((i) => jobs[i].pr)); }
    for (const u of us) if (!B.gr[u.u].length || (B.vocab[u.u] || []).length < 8) throw new XD.Error('unit', String(u.u));
  }
  const WHY = {
    link: 'الرابط ليس رابط Google Drive صحيحًا.', nokey: 'القراءة من الرابط تحتاج مفتاح Google Drive. أضفه من الأسفل، أو اختر ملف الكتاب من جهازك.', many: 'في المجلد أكثر من ملف. اختر الكتاب:', empty: 'لم نجد ملف PDF في هذا المجلد. تأكد أن مشاركته «أي شخص لديه الرابط».',
    key: 'المفتاح غير صحيح. انسخه مرة أخرى من Google.', apioff: 'المفتاح صحيح، لكن Google Drive API غير مفعّل في مشروعك. فعّله ثم انتظر دقائق وحاول.', keyblock: 'قيود المفتاح تمنع هذا الموقع أو Google Drive API. راجع قيود المفتاح عند Google.', quota: 'بلغ الملف حد التنزيل عند Google. حاول لاحقًا أو اختر الكتاب من جهازك.',
    denied: 'رفض Google قراءة الملف. تأكد أن مشاركته «أي شخص لديه الرابط».', missing: 'لم نجد ملفًا في هذا الرابط.', net: 'تعذّر الوصول إلى الملف. تأكد من الرابط ومن أن مشاركته «أي شخص لديه الرابط»، ثم حاول مرة أخرى.', notpdf: 'الملف في هذا الرابط ليس PDF.',
    book: 'لم نتعرف على كتاب Mega Goal في هذا الملف. النسخة التجريبية تقرأ Mega Goal 2 فقط.', index: 'لم نجد فهرس الوحدات في الكتاب.',
  };
  const whyOf = (e) => (e.code === 'grade' ? `هذا كتاب Mega Goal ${e.message}. النسخة التجريبية لثاني ثانوي (Mega Goal 2) فقط.` : e.code === 'unit' ? `لم نتمكن من قراءة قواعد الوحدة ${e.message} أو مفرداتها.` : WHY[e.code] || 'تعذّرت قراءة الكتاب: ' + e.message);
  // من أين نقرأ: ملف اختاره المعلم، أو رابط ملف، أو مجلد نسأل Google عن محتواه
  async function target() {
    if (FILE) return 'local:' + FILE.size + ':' + FILE.name; const L = XD.parseLink($('xdUrl').value); if (!L) throw new XD.Error('link', ''); if (L.file) return L.file;
    const f = lsGet('folder'); if (f && f.k === L.folder) return f.id; if (!lsGet('key')) throw new XD.Error('nokey', '');
    const F = await XD.folder(L.folder, lsGet('key')); if (!F.length) throw new XD.Error('empty', '');
    if (F.length > 1) { $('xdPick').innerHTML = F.map((x) => `<button type="button" class="btn sec" data-id="${esc(x.id)}">${esc(x.name)}</button>`).join(''); $('xdPick').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; lsSet('folder', { k: L.folder, id: b.dataset.id }); $('xdPick').innerHTML = ''; read(false); }; throw new XD.Error('many', ''); }
    lsSet('folder', { k: L.folder, id: F[0].id }); return F[0].id;
  }
  async function read(force) {
    if (busy) return; $('xdPick').innerHTML = '';
    const t = $('term').value || '1'; busy = true; $('xdGo').disabled = $('term').disabled = true; document.body.classList.add('xd-wait'); const t0 = Date.now(); let P = null;
    const tick = setInterval(() => { $('xdSec').textContent = Math.round((Date.now() - t0) / 1000) + ' ث'; }, 500);
    try {
      const id = await target(); let B = !force && BOOK && BOOK.id === id ? BOOK : null; const c = !force && !B ? lsGet(BK) : null; if (c && c.id === id) B = c;
      if (!B || !hasTerm(B, t)) {
        if (!FILE && (/^local:/.test(id) || !lsGet('key'))) throw new XD.Error('nokey', ''); bar(0.03); say(FILE ? 'نفتح الكتاب من جهازك…' : 'نفتح الكتاب من Google Drive…'); P = await openBook(id, FILE);
        if (!B) { bar(0.15); say('نقرأ فهرس الوحدات…'); B = await readIndex(P, id); }
        say('نقرأ صفحات القواعد والمفردات…'); await readTerm(P, B, t, (k) => bar(0.3 + 0.6 * k)); if (FILE) await readTerm(P, B, t === '1' ? '2' : '1'); /* من الجهاز: الفصلان معًا */ B.mb = +(P.src.st.bytes / 1e6).toFixed(1); B.at = Date.now(); lsSet(BK, B);
      }
      BOOK = B; apply(); say(`تمت القراءة: ${B.units.length} وحدة، والقواعد والمفردات جاهزة.`, 'ok');
    } catch (e) { console.error(e); say(whyOf(e), 'bad'); if (BOOK && hasTerm(BOOK, t)) document.body.classList.remove('xd-wait'); } finally { P && P.close(); clearInterval(tick); bar(null); $('xdNet').textContent = $('xdSec').textContent = ''; busy = false; $('xdGo').disabled = $('term').disabled = false; }
  }
  const hasTerm = (B, t) => { const [a] = TERMS[t] || TERMS[1]; return !!(B && B.vocab && B.gr[a]); };

  // ----- تركيب المقروء على شكل المنهج الذي يعرفه المحرك -----
  function apply() {
    SENT = XQ.sentences(Object.values(BOOK.gr).flat());
    const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    C[G].units = BOOK.units.map((u) => { const w = String(u.writing || ''); return { u: u.u, title: u.title, pages: [u.page, u.page + 13], grammar: (BOOK.gr[u.u] || []).map((p) => `${p.title} · p. ${p.page}`), vocab: BOOK.vocab[u.u] || [], func: [], expr: [], topics: [u.topic ? cap(u.topic) : u.reading || u.title, u.title], reading: u.reading || u.title, writing: cap(w.replace(/^Write (about )?/, '')) || u.title }; });
    try { VOCAB_FOR = ''; VOCAB_SET = null; } catch {}
    document.body.classList.remove('xd-wait'); renderUnits(); show();
  }
  function show() {
    const t = $('term').value; const [a, z] = TERMS[t] || TERMS[1];
    $('xdOut').innerHTML = `<div class="xd-h">ما قرأته الأداة من الكتاب</div>` + BOOK.units.filter((u) => u.u >= a && u.u <= z).map((u) => `<details><summary><b>الوحدة ${u.u}</b> <bdi dir="ltr">${esc(u.title)}</bdi><small>${(BOOK.gr[u.u] || []).length} قواعد · ${(BOOK.vocab[u.u] || []).length} كلمة</small></summary><div dir="ltr" class="xd-b">${(BOOK.gr[u.u] || []).map((p) => `<div><b>${esc(p.title)}</b> <i>p. ${p.page}</i><br><span>${esc(XD.rule(p, 220) || XD.example(p))}</span></div>`).join('')}<div><b>Vocabulary</b> <i>p. ${BOOK.vp}+</i><br><span>${esc((BOOK.vocab[u.u] || []).join(', '))}</span></div><div><b>Reading</b> <span>${esc(u.reading || '')}</span></div></div></details>`).join('');
  }
  // قاعدة الكتاب ومثاله يصلان إلى الكاتب والمراجع مع كل سؤال
  const point = (it) => { const l = BOOK && BOOK.gr[it.unit]; const t = norm1(it.target); return l && l.find((p) => p.title === t); };
  const fullRule = (p, max) => { const r = XD.rule(p, max); return r && /[.:…)]$/.test(r) ? r : ''; };
  // سؤال اختيار وصل بلا فراغ والجواب مكتوب في الجملة: يُرد الفراغ مكان الجواب
  const blank = (x) => { if (!x || !Array.isArray(x.options) || x.kind === 'odd' || !x.answer) return x; const st = String(x.stem || ''); if (/_{2,}/.test(st)) return x; const re = new RegExp('\\b' + String(x.answer).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi'); const m = st.match(re); return m && m.length === 1 ? { ...x, stem: st.replace(re, '____') } : { ...x, stem: '', options: [] }; };
  // سؤال قواعد خياراته كلمات لا صيغ (contestant / guest / panel): الجواب ليس أداة نحوية ولا صيغة من كلمة خيار آخر
  const FN = /^(a|an|the|-|–|this|that|these|those|who|whom|whose|which|where|when|why|what|how|if|unless|until|while|before|after|since|for|to|by|with|in|on|at|of|from|and|or|but|nor|so|such|too|enough|very|both|either|neither|none|all|some|any|few|little|much|many|a few|a little|a lot of|not|as|than|did|does|do|is|are|am|was|were|be|been|being|has|have|had|having|will|would|can|could|may|might|must|should|shall|going to|used to|need|needs|get|gets|got|my|his|her|its|their|our|your|he|she|it|they|we|i|me|him|us|them)\b/i;
  const offForm = (x, p) => { if (!x || !Array.isArray(x.options) || x.options.length < 3 || /Time|Adverb|Phrasal|Order|Expression|Sequence|Adjectives$/i.test(p ? p.title : '')) return false; const a = String(x.answer || '').toLowerCase().trim(); if (!a || FN.test(a) || /n't$/.test(a)) return false; const st = (w) => w.split(/\s+/).filter((q) => q.length > 2).map((q) => q.slice(0, 3)); const A = new Set(st(a)); return !x.options.some((o) => { const q = String(o).toLowerCase().trim(); return q !== a && st(q).some((k) => A.has(k)); }) && !/^(went|bought|thought|taught|caught|saw|ate)$/.test(a); };
  XQ.log = [];
  let SENT = [];
  // ما بقي فيه عيب بعد الإعادة يحمل سببه إلى المحرر
  const ng0 = normGrammar; normGrammar = (raw, spec) => { const n = ng0(raw, spec); if (raw && raw._why) { n.warn = true; n.xdWhy = raw._why; } return n; };
  const cg0 = checkGrammar; checkGrammar = async (list, p, cb) => { const L = await cg0(list, p, cb); return L.map((it) => { if (it && it.xdWhy && it.warn) it.why = it.xdWhy; if (it) delete it.xdWhy; const t = it && point(it); return it && it.kind === 'do' ? XQ.accept(it, t ? t.title : '') : it; }); };
  // القراءة: كل سؤال اختيار يُحل على النص، فإن صحّ خياران أُعيد القسم مرة، وما بقي يُعلَّم
  const rdBad = async (rd, p) => {
    const q = (rd && rd.mcq) || []; if (!q.length || !rd.passage) return [];
    const txt = (m) => `BOX: ${m.options.join(' | ')}\nPARAGRAPH: ${String(rd.passage).slice(0, 1700)}\nQUESTION (judge only this; the text itself is not under review): ${m.stem} — according ONLY to the text above, the answer is: ____. If a second BOX choice is also true for this question according to the text, ok is false.\nINTENDED ANSWERS: ${m.options[m.ans]}`;
    const ask = async (ix) => { const G = []; for (let k = 0; k < ix.length; k += 2) G.push(ix.slice(k, k + 2)); const R = await Promise.all(G.map((g) => callSection('composition_review', [{ kind: 'composition', unit: rd.unit, unitTitle: rd.unitTitle, target: '', words: [] }], { review: g.map((i) => txt(q[i])) }, p))); return G.flatMap((g, k) => g.filter((_, j) => { const x = (R[k].items || [])[j]; return x && x.ok === false; })); };
    try { const a = await ask(q.map((_, i) => i)); return a.length ? await ask(a) : []; } catch { return []; }
  };
  // المفردات: يُحل كل سؤال مرتين دون أن يُعرض الجواب، والخيارات مخلوطة؛ جواب مخالف أو خياران صحيحان = يُعاد السؤال
  const AS = { kind: 'mcq', comp: 'kn', lesson: 'مراجعة', obj: 'مراجعة', lv: 'a', mk: 1 }; const eq = (a, b) => String(a || '').toLowerCase().replace(/[^a-z]/g, '') === String(b || '').toLowerCase().replace(/[^a-z]/g, '');
  const HV = '(English vocabulary, Mega Goal 2, second secondary. Put EACH option into the blank and read the whole sentence. If two or more options make a correct, natural and logical sentence, pick must be "". If the only possible option is not natural English in this sentence, pick must be "".)';
  const HM = '(English vocabulary, Mega Goal 2, second secondary. Choose the accurate dictionary meaning of the word. If no option is an accurate meaning, or two options are, pick must be "".)';
  const blind = async (qs, p) => { // qs: {h, stem, opts, a} ← صحيح إن وافق الحل الجواب في المرتين
    if (!qs.length) return []; const one = async () => { const G = []; for (let k = 0; k < qs.length; k += 8) G.push(qs.slice(k, k + 8)); const R = await Promise.all(G.map((g) => callSection('arabic_solve', g.map(() => AS), { solve: g.map((q) => `${q.h} ${q.stem} — options: ${shuffle(q.opts.slice()).join(' | ')}`), grade: '' }, p).then((r) => g.map((q, j) => { const v = (r.items || [])[j]; return !v || eq(v.pick, q.a); }), () => g.map(() => true)))); return R.flat(); };
    const [a, b] = await Promise.all([one(), one()]); return a.map((v, i) => v && b[i]);
  };
  XQ.vocabBad = async (list, p, box0, only) => {
    const ans = (x) => x.options[x.ans]; const has = (x, k) => x && x.kind === k && (k === 'match' ? x.word && x.meaning : /_{2,}/.test(x.stem || '') && ans(x)); const ix = (k) => list.map((x, i) => (has(x, k) ? i : -1)).filter((i) => i >= 0);
    const fl = ix('fill'), mt = ix('match'); const box = [...new Set([...fl.map((i) => ans(list[i])), ...((box0 && box0.fill) || [])])]; const mean = [...new Set([...mt.map((i) => list[i].meaning), ...((box0 && box0.match) || [])])]; // الطالب يختار من الصندوق لا من خيارات خفية
    const Q = [...ix('mcq').map((i) => ({ i, h: HV, stem: list[i].stem, opts: list[i].options, a: ans(list[i]) })), ...fl.map((i) => ({ i, h: HV, stem: list[i].stem, opts: box.length > 1 ? box : list[i].options, a: ans(list[i]) })), ...(mean.length > 1 ? mt.map((i) => ({ i, h: HM, stem: `The word "${list[i].word}" means ____`, opts: mean, a: list[i].meaning })) : [])].filter((q) => !only || only.includes(q.i));
    const ok = await blind(Q, p); return Q.filter((_, k) => !ok[k]).map((q) => q.i);
  };
  const cv0 = checkVocab; checkVocab = async (list, p) => {
    list = await cv0(list, p); if (!BOOK) return list; const E = typeof EXAM !== 'undefined' && EXAM && list.length < 3 ? EXAM.vocab || [] : []; const box0 = { fill: E.filter((x) => x.kind === 'fill' && !eq(x.target, list[0].target)).map((x) => x.options[x.ans]), match: E.filter((x) => x.kind === 'match' && !eq(x.target, list[0].target)).map((x) => x.meaning) };
    try {
      let bad = await XQ.vocabBad(list, p, box0); const n0 = bad.length; let k = 0;
      for (; k < 2 && bad.length; k++) {
        const sp = bad.map((i) => { const o = list[i]; return { kind: o.kind, unit: o.unit, unitTitle: o.unitTitle, target: o.target, words: o.words }; }); const r = await callSection('vocab', sp, { avoid: bad.map((i) => String(list[i].stem || list[i].meaning).slice(0, 190)) }, p);
        bad.forEach((i, j) => { const n = normVocab((r.items || [])[j], sp[j]); if (n && !n.warn) list[i] = n; }); bad = await XQ.vocabBad(list, p, box0, bad);
      }
      bad.forEach((i) => { list[i].warn = true; list[i].why = list[i].kind === 'match' ? 'تحقّق: قد يكون المعنى غير دقيق' : 'تحقّق: قد يصحّ أكثر من خيار'; }); XQ.log.push({ section: 'vocab-blind', first: n0, rounds: k, left: bad.length });
    } catch (e) { console.warn(e); } return list;
  };
  const rd0 = mgRead; mgRead = async (spec, ctx, p) => {
    let r = await rd0(spec, ctx, p); if (!BOOK || !r) return r; const len = (x) => String((x && x.passage) || '').split(/\s+/).length; const need = Math.round(((ctx && ctx.words) || 150) * 0.72); const pts = (x, l) => l.length * 2 + (len(x) < need ? 1 : 0) + (x.why ? 1 : 0);
    let b = await rdBad(r, p); XQ.log.push({ section: 'reading', len: len(r), bad: b.map((i) => r.mcq[i].stem) });
    if (pts(r, b)) try { const r2 = await rd0(spec, ctx, p); const b2 = await rdBad(r2, p); if (r2 && r2.passage && pts(r2, b2) < pts(r, b)) { r = r2; b = b2; } } catch {}
    if (b.length) { r.warn = true; r.why = 'تحقّق: قد يصحّ أكثر من خيار في سؤال القراءة ' + b.map((i) => i + 1).join('، '); }
    else if (len(r) < need) { r.warn = true; r.why = r.why || `النص أقصر من المطلوب (${len(r)} كلمة)`; } return r;
  };
  // التعبير الحر: موضوعان من وحدتين مختلفتين، غير وحدة التعبير الموجّه
  const bp0 = buildBlueprintMG; buildBlueprintMG = (units, p, ex) => {
    const b = bp0(units, p, ex); if (BOOK && b) XQ.spread(b.grammar, BOOK.gr, units, shuffle); const c = b && b.composition; if (!BOOK || !c) return b; const T = (u) => (u.topics || [])[0]; const rest = shuffle(units.filter((u) => u.u !== c.unit && T(u))).sort((x, y) => (x.u === b.reading.unit) - (y.u === b.reading.unit)); const own = units.find((u) => u.u === c.unit);
    const t = [...new Set([...rest.map(T), ...((own && own.topics) || [])])].slice(0, 2); if (t.length === 2) c.topics = t; return b;
  };
  const call0 = callSection;
  callSection = async function (section, items, ctx, meta) {
    // ما وصل بلا فراغ لا يُردّ، أو خرج عن القاعدة، أو نقل جملة الكتاب، أو صحّ فيه خياران: يُطلب وحده مرتين على الأكثر؛ فإن بقي عُلِّم ليراه المعلم
    const isQ = (i) => items[i] && (items[i].kind === 'mcq' || items[i].kind === 'fill'); const isOdd = (i) => section === 'vocab' && BOOK && BOOK.cat && items[i] && items[i].kind === 'odd'; const isDo = (i) => section === 'grammar' && items[i] && items[i].kind === 'do';
    const fix = async (r, sent, c) => {
      if ((section !== 'grammar' && section !== 'vocab') || !r || !Array.isArray(r.items)) return r;
      const why = []; const hits = [];
      const good = (x, i) => {
        why[i] = ''; let y = x; if (!x) return null;
        if (isOdd(i)) return XQ.oddOK(x, BOOK.cat) ? x : null;
        if (isQ(i)) { y = blank(x); if (!y || !y.stem) return null; if (section === 'grammar' && offForm(y, ps0[i])) return null; const t = section === 'grammar' ? XQ.twoRight(y, ps0[i] && ps0[i].title) : XQ.adv2(y); if (t) { why[i] = 'تحقّق: ' + t; return null; } }
        else if (isDo(i)) { x = XQ.split(x); const db = XQ.doBad(x, ps0[i] && ps0[i].title); if (db) { why[i] = 'تحقّق: ' + db; return null; } if (/^\s*(identify|find|name|underline|circle|state)\b/i.test(x.instruction || '')) { why[i] = 'تحقّق: السؤال سهل جدًا، فالجواب ظاهر في الجملة'; return null; } if (/mistake|error/i.test(x.instruction || '') && /_{2,}/.test(x.sentence || '')) { why[i] = 'تحقّق: المطلوب تصحيح خطأ والجملة فيها فراغ'; return null; } y = XQ.underline(XQ.mix(XQ.split(x))); if (!y) { why[i] = 'تحقّق: حدّد الكلمات التي تحتها خط'; return null; } }
        if (section === 'grammar') { const h = XQ.copied(XQ.texts(y), SENT); if (h) { hits.push(h); why[i] = 'تحقّق: الجملة قريبة جدًا من جملة في الكتاب'; return null; } }
        return y;
      };
      const out = r.items.slice(); let bad = []; items.forEach((_, i) => { if ((!isQ(i) && !isDo(i) && !isOdd(i)) || (!out[i] && !isOdd(i))) return; const y = good(out[i], i); if (y) out[i] = y; else bad.push(i); });
      for (let k = 0; k < 2 && bad.length; k++) {
        let q = null; try { q = await call0(section, bad.map((i) => (ps0[i] && (isDo(i) || XQ.hint(ps0[i].title)) ? sent[i] : bare[i])), { ...(c || {}), ...(hits.length ? { avoid: [...((c && c.avoid) || []), ...hits.slice(-12)] } : {}) }, meta); } catch {}
        const left = []; bad.forEach((i, j) => { const n = q && q.items && q.items[j]; const y = n && good(n, i); if (y) out[i] = y; else left.push(i); }); bad = left;
      }
      bad = bad.filter((i) => { if (!isOdd(i)) return true; const o = XQ.oddMake(BOOK, items[i]); if (!o) return true; out[i] = o; return false; }); // تعذّر على الذكاء الاصطناعي: تُركّب من تصنيف الكتاب
      bad.forEach((i) => { out[i] = why[i] ? { ...out[i], _why: why[i] } : { ...out[i], options: (out[i].options || []).slice(0, 2) }; });
      XQ.log.push({ section, n: items.length, bad: bad.length, hits: hits.slice() });
      return { ...r, items: out };
    };
    if (!Array.isArray(items)) return call0(section, items, ctx, meta);
    const bare = items.map((x) => (x && x.target ? { ...x, target: norm1(x.target) } : x)); const ps0 = items.map(point);
    if (section === 'grammar_review') { // القاعدة كما في الكتاب مرفقة مع السؤال نفسه، فيحكم المراجع بها لا بالاستعمال العام
      const review = ((ctx && ctx.review) || []).map((t, i) => { const p = ps0[i]; const r = p && fullRule(p, Math.max(0, 375 - String(t).length - 30)); return r ? `${t} [Textbook rule: ${r}]` : t; });
      return call0(section, bare, { ...ctx, review, ...(ps0.some(Boolean) ? { allowed: [...new Set(ps0.filter(Boolean).map((p) => p.title))].join('; ') } : {}) }, meta);
    }
    if (section === 'composition' && BOOK) { // بلا قائمة مفردات: كانت تُحشر في الأسئلة في غير معناها، والموضوع نفسه من كتابة الوحدة
      const it = bare[0]; if (!ctx || ctx.mode !== 'guided') return call0(section, bare, ctx, meta); const m = /(\d+-\d+) words/.exec(it.target); const t = String(it.target).replace(/\.? IMPORTANT:.*$/, '').slice(0, 60);
      return call0(section, [{ ...it, words: [], target: `${t}. The model answer MUST have ${m ? m[1] : '90-105'} words (8-9 sentences). Ask simple, natural, realistic questions` }], ctx, meta).then((r) => { const d = r && r.data; if (d && d.instructions) d.instructions = String(d.instructions).replace(/,?\s*(?:and\s+)?(?:use|using)\s+(?:the\s+)?(?:words|vocabulary)[^.]*?Unit \d+/i, '').trim(); return r; });
    }
    if (section === 'reading' && BOOK) return call0(section, [{ ...bare[0], words: shuffle((bare[0].words || []).filter((w) => !XQ.adverb(w, BOOK.cat))).slice(0, 12), target: `${String(bare[0].target).slice(0, 90)}; 3 full paragraphs, ${(ctx && ctx.words) || 150}+ words` }], ctx, meta); // قائمة قصيرة: لا تُحشر الكلمات النادرة في النص
    if (section !== 'grammar' || !BOOK) return fix(await call0(section, bare, ctx, meta), bare, ctx);
    const ps = [...new Set(ps0.filter(Boolean))]; let allowed = '';
    for (const room of [170, 140, 110, 90, 0]) { allowed = ps.map((p) => { const r = room && fullRule(p, room); return r ? `${p.title} (${r})` : p.title; }).join('; '); if (allowed.length < 1450) break; }
    const out = bare.map((x, i) => { const hn = ps0[i] && (x.kind === 'do' ? XQ.DO : XQ.hint(ps0[i].title)); if (hn) return { ...x, target: `${x.target} — ${hn}` }; const e = ps0[i] && XD.example(ps0[i]); return e && x.target.length + e.length < 140 ? { ...x, target: `${x.target} — pattern only, never reuse: ${e}` } : x; });
    const c2 = ps.length ? { ...(ctx || {}), allowed } : ctx; return fix(await call0(section, out, c2, meta), out, c2);
  };

  // ----- الشاشة -----
  const setup = $('setup'); const card = document.createElement('div'); card.className = 'card'; card.id = 'xdCard';
  card.innerHTML = `<div class="ch"><span class="n">١</span><div><b>كتاب المنهج من Google Drive</b><small>الصق رابط كتاب Mega Goal 2، فتقرأ الأداة وحداته وقواعده ومفرداته مباشرة.</small></div></div>
    <div class="xd-row"><input type="url" id="xdUrl" dir="ltr" aria-label="رابط الكتاب" placeholder="https://drive.google.com/file/d/…"><button type="button" class="btn" id="xdGo">اقرأ الكتاب</button></div>
    <div id="xdPick" class="xd-row"></div>
    <div class="xd-alt"><button type="button" class="btn sec" id="xdLocal">اختر الكتاب من جهازك</button><button type="button" class="linkbtn" id="xdKeyT" aria-expanded="false"></button><input type="file" id="xdFile" accept="application/pdf,.pdf" hidden></div>
    <div id="xdKeyBox" hidden><div class="xd-row"><input type="password" id="xdKey" dir="ltr" autocomplete="off" aria-label="مفتاح Google Drive" placeholder="AIza…"><button type="button" class="btn sec" id="xdKeyS">حفظ المفتاح</button></div><small class="muted">يُحفظ على هذا الجهاز فقط، ويُرسل إلى Google وحده.</small></div>
    <div id="xdMsg" class="xd-msg" role="status">تُقرأ مرة واحدة، ثم تُحفظ على هذا الجهاز.</div><div id="xdBar" class="xd-bar" hidden><i></i></div><div class="xd-net"><span id="xdNet"></span> <span id="xdSec"></span></div><div id="xdOut"></div><button type="button" class="linkbtn" id="xdRe">إعادة قراءة الكتاب من الرابط</button>`;
  setup.querySelector('.intro').after(card); setup.querySelector('.intro h1').innerHTML = 'اختبار من <u>كتاب المنهج مباشرة</u>'; setup.querySelector('.intro p').innerHTML = 'نسخة تجريبية: اللغة الإنجليزية، ثاني ثانوي. تقرأ الأداة الكتاب من رابطه، ثم تبني الاختبار على ما قرأته.';
  const pick1 = () => { const s = $('subjSel'); if (s.value !== 'en') { s.value = 'en'; s.dispatchEvent(new Event('change', { bubbles: true })); } const g = $('grade'); if (g.value !== G) { g.value = G; g.dispatchEvent(new Event('change', { bubbles: true })); } };
  $('subjSel').closest('.card').classList.add('xd-off'); $('gradeF').classList.add('xd-off');
  $('xdUrl').value = lsGet('url') || DEF; $('xdGo').onclick = () => { FILE = null; lsSet('url', $('xdUrl').value.trim()); read(false); }; $('xdRe').onclick = () => { if (!FILE && BOOK && /^local:/.test(BOOK.id)) return $('xdFile').click(); read(true); };
  const keyUI = () => { $('xdKeyT').textContent = lsGet('key') ? 'تغيير مفتاح Google Drive' : 'إضافة مفتاح Google Drive'; }; keyUI();
  $('xdLocal').onclick = () => $('xdFile').click(); $('xdFile').onchange = () => { const f = $('xdFile').files[0]; $('xdFile').value = ''; if (f) { FILE = f; read(true); } };
  $('xdKeyT').onclick = () => { const b = $('xdKeyBox'); b.hidden = !b.hidden; $('xdKeyT').setAttribute('aria-expanded', String(!b.hidden)); };
  $('xdKeyS').onclick = () => { const k = $('xdKey').value.trim(); if (!/^[\w-]{20,}$/.test(k)) return say(WHY.key, 'bad'); lsSet('key', k); $('xdKey').value = ''; $('xdKeyBox').hidden = true; keyUI(); say('حُفظ المفتاح. اضغط «اقرأ الكتاب».', 'ok'); };
  document.body.classList.add('xd-wait'); pick1();
  $('term').addEventListener('change', () => { if (!BOOK) return; if (hasTerm(BOOK, $('term').value)) apply(); else read(false); });
  const c = lsGet(BK); if (c && hasTerm(c, $('term').value)) { BOOK = c; apply(); say('الكتاب مقروء سابقًا على هذا الجهاز وجاهز.', 'ok'); }
  window.__xd = { read, get book() { return BOOK; } };
})();

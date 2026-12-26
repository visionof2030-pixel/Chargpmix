// ===== ExamDrive: شاشة الرابط + تركيب المنهج المقروء على محرك محك (ثاني ثانوي إنجليزي فقط) =====
(() => {
  const G = 'mg2', BK = 'book_v1';
  // Google لا يسمح للمتصفح بقراءة محتويات مجلد؛ هذا المجلد معروف مسبقًا، وغيره يحتاج رابط الملف نفسه
  const FOLDERS = { '16xC8lw9OYtuYpf-AdfVindrc3vvgn0nZ': '1lRgbz7nfF9fmvuUN6rf7LP-3QBcy7CJ_' };
  const DEF = 'https://drive.google.com/drive/folders/16xC8lw9OYtuYpf-AdfVindrc3vvgn0nZ';
  const TERMS = { 1: [1, 6], 2: [7, 12] };
  let BOOK = null, busy = false;
  const norm1 = (s) => String(s).replace(/ · p\. \d+$/, '');
  const say = (t, cls) => { const m = $('xdMsg'); m.className = 'xd-msg ' + (cls || ''); m.textContent = t; };
  const bar = (k) => { $('xdBar').hidden = k == null; if (k != null) $('xdBar').firstElementChild.style.width = Math.round(k * 100) + '%'; };

  // ----- قراءة الكتاب -----
  const pool = async (list, n, fn) => { const out = []; let i = 0; await Promise.all(Array.from({ length: Math.min(n, list.length) }, async () => { while (i < list.length) { const k = i++; out[k] = await fn(list[k], k); } })); return out; };
  async function openBook(id) {
    if (!window.pdfjsLib) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
    if (!window.pdfjsLib.GlobalWorkerOptions.workerSrc) { const w = (await (await fetch('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js')).text()).replace('if(D&&k.getByName(E))break;', 'if(D)break;'); /* النص وحده: لا تُجلب صور الصفحات */ window.pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([w], { type: 'text/javascript' })); }
    const src = await XD.openBytes(id, null, (s) => { $('xdNet').textContent = `قُرئ ${(s.bytes / 1e6).toFixed(1)} من ${(s.len / 1e6).toFixed(0)} ميجابايت`; });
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
    if (!B.vocab) B.vocab = XD.vocab(jobs.map((j, i) => (j.v != null ? res[i] : null)).filter(Boolean));
    for (const u of us) { const ix = jobs.map((j, i) => (j.u === u.u ? i : -1)).filter((i) => i >= 0); B.gr[u.u] = XD.grammar(ix.map((i) => res[i]), ix.map((i) => jobs[i].pr)); }
    for (const u of us) if (!B.gr[u.u].length || (B.vocab[u.u] || []).length < 8) throw new XD.Error('unit', String(u.u));
  }
  const WHY = {
    link: 'الرابط ليس رابط Google Drive صحيحًا. الصق رابط ملف الكتاب.', folder: 'هذا رابط مجلد، وGoogle لا يسمح للمتصفح بقراءة محتويات المجلدات. افتح المجلد، ثم من قائمة الملف ⋮ اختر «نسخ الرابط» والصقه هنا.',
    denied: 'لم يسمح Google بقراءة الملف. تأكد أن المشاركة «أي شخص لديه الرابط»، وإن كانت كذلك فقد يكون الملف بلغ حد التنزيل اليومي عند Google.', missing: 'لم نجد ملفًا في هذا الرابط.', net: 'تعذّر الوصول إلى الملف. تأكد من الرابط ومن أن مشاركته «أي شخص لديه الرابط»، ثم حاول مرة أخرى.', notpdf: 'الملف في هذا الرابط ليس PDF.',
    book: 'لم نتعرف على كتاب Mega Goal في هذا الملف. النسخة التجريبية تقرأ Mega Goal 2 فقط.', index: 'لم نجد فهرس الوحدات في الكتاب.',
  };
  const whyOf = (e) => (e.code === 'grade' ? `هذا كتاب Mega Goal ${e.message}. النسخة التجريبية لثاني ثانوي (Mega Goal 2) فقط.` : e.code === 'unit' ? `لم نتمكن من قراءة قواعد الوحدة ${e.message} أو مفرداتها.` : WHY[e.code] || 'تعذّرت قراءة الكتاب: ' + e.message);
  async function read(force) {
    if (busy) return; const L = XD.parseLink($('xdUrl').value); if (!L) return say(WHY.link, 'bad'); const id = L.file || FOLDERS[L.folder]; if (!id) return say(WHY.folder, 'bad');
    const t = $('term').value || '1'; busy = true; $('xdGo').disabled = $('term').disabled = true; document.body.classList.add('xd-wait'); const t0 = Date.now(); let P = null;
    const tick = setInterval(() => { $('xdSec').textContent = Math.round((Date.now() - t0) / 1000) + ' ث'; }, 500);
    try {
      let B = !force && BOOK && BOOK.id === id ? BOOK : null; const c = !force && !B ? lsGet(BK) : null; if (c && c.id === id) B = c;
      if (!B || !hasTerm(B, t)) {
        bar(0.03); say('نفتح الكتاب من Google Drive…'); P = await openBook(id);
        if (!B) { bar(0.15); say('نقرأ فهرس الوحدات…'); B = await readIndex(P, id); }
        say('نقرأ صفحات القواعد والمفردات…'); await readTerm(P, B, t, (k) => bar(0.3 + 0.7 * k)); B.mb = +(P.src.st.bytes / 1e6).toFixed(1); B.at = Date.now(); lsSet(BK, B);
      }
      BOOK = B; apply(); say(`تمت القراءة: ${B.units.length} وحدة، وقواعد الفصل ${t === '2' ? 'الثاني' : 'الأول'} ومفرداته جاهزة.`, 'ok');
    } catch (e) { console.error(e); say(whyOf(e), 'bad'); if (BOOK && hasTerm(BOOK, t)) document.body.classList.remove('xd-wait'); } finally { P && P.close(); clearInterval(tick); bar(null); $('xdNet').textContent = $('xdSec').textContent = ''; busy = false; $('xdGo').disabled = $('term').disabled = false; }
  }
  const hasTerm = (B, t) => { const [a] = TERMS[t] || TERMS[1]; return !!(B && B.vocab && B.gr[a]); };

  // ----- تركيب المقروء على شكل المنهج الذي يعرفه المحرك -----
  function apply() {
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
  const offForm = (x, p) => { if (!x || !Array.isArray(x.options) || x.options.length < 3 || /Time|Adverb|Phrasal|Order|Expression|Sequence|Adjectives$/i.test(p ? p.title : '')) return false; const a = String(x.answer || '').toLowerCase().trim(); if (!a || FN.test(a)) return false; const st = (w) => w.split(/\s+/).filter((q) => q.length > 2).map((q) => q.slice(0, 3)); const A = new Set(st(a)); return !x.options.some((o) => { const q = String(o).toLowerCase().trim(); return q !== a && st(q).some((k) => A.has(k)); }) && !/^(went|bought|thought|taught|caught|saw|ate)$/.test(a); };
  const call0 = callSection;
  callSection = async function (section, items, ctx, meta) {
    // ما وصل بلا فراغ لا يُردّ، أو خرج عن القاعدة، يُطلب وحده مرة أخرى فورًا؛ فإن بقي عُلِّم ناقصًا ليراه المعلم
    const isQ = (i) => items[i] && (items[i].kind === 'mcq' || items[i].kind === 'fill');
    const fix = async (r, sent, c) => {
      if ((section !== 'grammar' && section !== 'vocab') || !r || !Array.isArray(r.items)) return r;
      const good = (x, i) => { const y = blank(x); return y && y.stem && !(section === 'grammar' && offForm(y, ps0[i])) ? y : null; };
      const out = r.items.slice(); const bad = []; items.forEach((_, i) => { if (!isQ(i) || !out[i]) return; const y = good(out[i], i); if (y) out[i] = y; else bad.push(i); });
      if (bad.length) { let q = null; try { q = await call0(section, bad.map((i) => sent[i]), c, meta); } catch {} bad.forEach((i, j) => { const y = q && q.items && q.items[j] && good(q.items[j], i); out[i] = y || { ...out[i], options: (out[i].options || []).slice(0, 2) }; }); }
      return { ...r, items: out };
    };
    if (!Array.isArray(items)) return call0(section, items, ctx, meta);
    const bare = items.map((x) => (x && x.target ? { ...x, target: norm1(x.target) } : x)); const ps0 = items.map(point);
    if (section === 'grammar_review') { // القاعدة كما في الكتاب مرفقة مع السؤال نفسه، فيحكم المراجع بها لا بالاستعمال العام
      const review = ((ctx && ctx.review) || []).map((t, i) => { const p = ps0[i]; const r = p && fullRule(p, Math.max(0, 375 - String(t).length - 30)); return r ? `${t} [Textbook rule: ${r}]` : t; });
      return call0(section, bare, { ...ctx, review, ...(ps0.some(Boolean) ? { allowed: [...new Set(ps0.filter(Boolean).map((p) => p.title))].join('; ') } : {}) }, meta);
    }
    if (section !== 'grammar' || !BOOK) return fix(await call0(section, bare, ctx, meta), bare, ctx);
    const ps = [...new Set(ps0.filter(Boolean))]; let allowed = '';
    for (const room of [170, 140, 110, 90, 0]) { allowed = ps.map((p) => { const r = room && fullRule(p, room); return r ? `${p.title} (${r})` : p.title; }).join('; '); if (allowed.length < 1450) break; }
    const out = bare.map((x, i) => { const e = ps0[i] && XD.example(ps0[i]); return e && x.target.length + e.length < 140 ? { ...x, target: `${x.target} — book example: ${e}` } : x; });
    const c2 = ps.length ? { ...(ctx || {}), allowed } : ctx; return fix(await call0(section, out, c2, meta), out, c2);
  };

  // ----- الشاشة -----
  const setup = $('setup'); const card = document.createElement('div'); card.className = 'card'; card.id = 'xdCard';
  card.innerHTML = `<div class="ch"><span class="n">١</span><div><b>كتاب المنهج من Google Drive</b><small>الصق رابط كتاب Mega Goal 2، فتقرأ الأداة وحداته وقواعده ومفرداته مباشرة.</small></div></div>
    <div class="xd-row"><input type="url" id="xdUrl" dir="ltr" aria-label="رابط الكتاب" placeholder="https://drive.google.com/file/d/…"><button type="button" class="btn" id="xdGo">اقرأ الكتاب</button></div>
    <div id="xdMsg" class="xd-msg" role="status">تستغرق القراءة الأولى نحو دقيقة، ثم تُحفظ على هذا الجهاز.</div><div id="xdBar" class="xd-bar" hidden><i></i></div><div class="xd-net"><span id="xdNet"></span> <span id="xdSec"></span></div><div id="xdOut"></div><button type="button" class="linkbtn" id="xdRe">إعادة قراءة الكتاب من الرابط</button>`;
  setup.querySelector('.intro').after(card); setup.querySelector('.intro h1').innerHTML = 'اختبار من <u>كتاب المنهج مباشرة</u>'; setup.querySelector('.intro p').innerHTML = 'نسخة تجريبية: اللغة الإنجليزية، ثاني ثانوي. تقرأ الأداة الكتاب من رابطه، ثم تبني الاختبار على ما قرأته.';
  const pick1 = () => { const s = $('subjSel'); if (s.value !== 'en') { s.value = 'en'; s.dispatchEvent(new Event('change', { bubbles: true })); } const g = $('grade'); if (g.value !== G) { g.value = G; g.dispatchEvent(new Event('change', { bubbles: true })); } };
  $('subjSel').closest('.card').classList.add('xd-off'); $('gradeF').classList.add('xd-off');
  $('xdUrl').value = lsGet('url') || DEF; $('xdGo').onclick = () => { lsSet('url', $('xdUrl').value.trim()); read(false); }; $('xdRe').onclick = () => read(true);
  document.body.classList.add('xd-wait'); pick1();
  $('term').addEventListener('change', () => { if (!BOOK) return; if (hasTerm(BOOK, $('term').value)) apply(); else read(false); });
  const c = lsGet(BK); const L = XD.parseLink($('xdUrl').value); const id = L && (L.file || FOLDERS[L.folder]);
  if (c && c.id === id && hasTerm(c, $('term').value)) { BOOK = c; apply(); say('الكتاب مقروء سابقًا على هذا الجهاز وجاهز.', 'ok'); }
  window.__xd = { read, get book() { return BOOK; } };
})();

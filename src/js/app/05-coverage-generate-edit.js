// ===================== مخطط الشمول =====================
function roundRobin(units, listOf, n, used) {
  const pools = units.map((u) => ({ u, list: shuffle(listOf(u)).filter((x) => !used || !used.has(x.toLowerCase())) }));
  const out = []; let guard = 0;
  while (out.length < n && guard++ < 200) {
    let added = false;
    for (const p of shuffle(pools)) {
      if (out.length >= n) break;
      const x = p.list.shift(); if (!x) continue;
      if (used) { if (used.has(x.toLowerCase())) continue; used.add(x.toLowerCase()); }
      out.push({ unit: p.u.u, unitTitle: p.u.title, target: x, words: shuffle(p.u.vocab) });
      added = true;
    }
    if (!added) { if (used) break; pools.forEach((p) => { p.list = shuffle(listOf(p.u)); }); }
  }
  return out;
}
function buildBlueprint(units, p, exclude) {
  p = p || (EXAM ? EXAM.meta : prefs());
  const auto = p.tmpl === 'auto'; const per = p.tmpl === 'per'; const ect = isEct(p);
  const cust = isEcnt(p);
  const g = roundRobin(units, (u) => u.grammar, per ? enPer(p).g : cust ? +p.eg : auto ? (p.gcount === 18 ? 18 : 9) : ect ? 18 : 14);
  const doIdx = auto || per || ect ? new Set() : new Set([1, 5, 9, 12]);
  const grammar = g.map((s, i) => ({ ...s, kind: doIdx.has(i) ? 'do' : 'mcq' }));
  const used = new Set(exclude || []); // في النموذج البديل: كلمات النموذج أ مستبعدة
  // كلمات الاختبارات الأخيرة تُتجنَّب إن أمكن (وإن نفدت كلمات الوحدات نكمل منها)
  const recentW = recentWords(p.grade);
  const rr = (us, listOf, n) => { const u2 = new Set([...used, ...recentW]); const a = roundRobin(us, listOf, n, u2); a.forEach((x) => used.add(x.target.toLowerCase())); if (a.length < n) { const b = roundRobin(us, listOf, n - a.length, used); return a.concat(b); } return a; };
  const single = (u) => u.vocab.filter((w) => (ect ? ectSpW(w) : /^[a-z]{4,}$/i.test(w)));
  const nSp = per ? enPer(p).s : cust ? +p.es : auto ? 5 : 10;
  let spL = per && (p.grade === 'wc1' || p.grade === 'wc2') ? rr(units, (u) => single(u).filter((w) => libImg(w)), nSp) : []; // الصفان الأول والثاني: كلمات لها صور أولاً
  if (spL.length < nSp) spL = spL.concat(rr(units, single, nSp - spL.length));
  if (ect && spL.length < nSp) spL = spL.concat(rr(units, (u) => u.vocab.filter((w) => /^[a-z]{4}$/.test(w) && ectMis(w).length > 3), nSp - spL.length)); // وحدة قليلة الكلمات الطويلة
  if (ect) { const L4 = (w) => /^[a-z]{4,12}$/.test(w) && ectMis(w).length > 3; if (spL.length < nSp) spL = spL.concat(roundRobin(units, (u) => u.vocab.filter(L4), nSp - spL.length, new Set(spL.map((x) => x.target.toLowerCase())))); if (spL.length < nSp) spL = spL.concat(rr(C[p.grade].units.filter((u) => (u.u > 6) === (units[0].u > 6)), (u) => u.vocab.filter(L4), nSp - spL.length)); } // ثم كلمات الوحدة المستعملة في المفردات، ثم وحدات الفصل
  const spelling = spL.map((s) => ({ ...s, kind: 'spell' }));
  const wsgP = p.grade === 'wc1' || p.grade === 'wc2'; const perPic = per && !wsgP && p.pics === true; // الفتري للمتوسط: خيار «إضافة صور»
  const kinds = per ? (perPic ? [...Array(Math.ceil(enPer(p).v / 2)).fill('picture'), ...Array(enPer(p).v - Math.ceil(enPer(p).v / 2)).fill('mcq')] : Array(enPer(p).v).fill(wsgP ? 'picture' : 'mcq')) : auto ? Array(cust ? +p.ev : 9).fill('picture') : ect ? ECT_V.slice() : [...Array(4).fill('mcq'), ...Array(4).fill('match'), ...Array(6).fill('picture'), ...Array(4).fill('odd')];
  let nPic = kinds.filter((k) => k === 'picture').length;
  // الأولوية لكلمات لها صورة في المكتبة، ثم بقية الكلمات المحسوسة
  PIC_GRADE = p.grade; let pw = rr(units, (u) => u.vocab.filter((w) => picW(w)), nPic);
  if (pw.length < nPic) pw = pw.concat(roundRobin(units, (u) => u.vocab.filter((w) => PICTURABLE.has(w.toLowerCase())), nPic - pw.length, used));
  if (pw.length < nPic) { // وحدات قليلة الكلمات المحسوسة: نكمل من كل وحدات الكتاب
    const all = C[p.grade].units; pw = pw.concat(roundRobin(all, (u) => u.vocab.filter((w) => PICTURABLE.has(w.toLowerCase())), nPic - pw.length, used));
  }
  if (perPic) { // كلمات لها صورة فعلية في المكتبة فقط؛ وما لا يتوفر له صورة يصير سؤال اختيار عادياً
    pw = pw.filter((w) => picW(w.target)); if (pw.length < nPic) pw = pw.concat(roundRobin(C[p.grade].units, (u) => u.vocab.filter((w) => picW(w)), nPic - pw.length, used));
    pw = pw.filter((w) => libImg(w.target)).slice(0, nPic);
    for (let i = kinds.length - 1; i >= 0 && nPic > pw.length; i--) if (kinds[i] === 'picture') { kinds[i] = 'mcq'; nPic--; }
  }
  const mw = ect ? rr(units, (u) => u.vocab.filter((w) => /^[a-z]{5,}$/.test(w) && !/ly$/.test(w)), kinds.filter((k) => k === 'mean').length) : [];
  const vw = rr(units, ect ? ECT_W : (u) => u.vocab, kinds.length - nPic - mw.length); let mi = 0;
  let pi = 0, oi = 0;
  const vocab = kinds.map((k) => ({ ...(k === 'picture' ? (pw[pi++] || vw[oi++ % Math.max(1, vw.length)]) : (ect && k === 'mean' && mw[mi] ? mw[mi++] : vw[oi++] || vw[0])), ...(ect ? { kind: 'mcq', ...(k ? { sub: k } : {}) } : { kind: k }) }));
  const lastR = new Set(histFor(p.grade).slice(0, 2).map((h) => h.ru)); const lastC = new Set(histFor(p.grade).slice(0, 2).map((h) => h.cu));
  const order = shuffle(units).sort((a, b) => (lastR.has(a.u) ? 1 : 0) - (lastR.has(b.u) ? 1 : 0));
  if (order.length > 2 && lastC.has(order[1].u)) { const k = order.findIndex((u, i) => i > 1 && !lastC.has(u.u)); if (k > 1) [order[1], order[k]] = [order[k], order[1]]; }
  const ru = order[0]; const cu = order[1] || order[0];
  return {
    grammar: [...grammar.filter((x) => x.kind === 'mcq'), ...grammar.filter((x) => x.kind === 'do')], vocab, spelling,
    reading: (per && !enPer(p).pres[0]) || (cust && !+p.er) ? null : { kind: 'reading', unit: ru.u, unitTitle: ru.title, target: ru.reading, words: shuffle(ru.vocab) }, custom: cust, wt: cust ? { ...(p.ewt || { g: 1, s: 1, v: 1, r: 1 }) } : null,
    composition: per || (cust && !p.ew) ? null : { kind: 'composition', unit: cu.u, unitTitle: cu.title, target: cu.writing, words: shuffle(cu.vocab) },
  };
}

// ===================== التوليد =====================
// طلب التوليد: إن فشل (رد غير صالح أو انقطاع) نعيده فوراً — كل محاولة يبدأها الخادم بمفتاح مختلف
// لا حدّ على عدد الطلبات المتزامنة (المرحلة التجريبية): كل الطلبات تُرسل معاً كما كانت
const genSlot = async () => () => {};
// فشل قسم واحد لا يعني توقف الخدمة (بقية الأقسام تنجح وتكمل الاختبار): لا نُظهر صفحة «نعود قريبًا»
// إلا إذا تكرّر الفشل ولم ينجح أي طلب خلال ٨ ثوانٍ بعد أول فشل
const KX = { ok: 0, fails: 0, t: 0, timer: null };
function kxFail() {
  const now = Date.now();
  if (!KX.t || now - KX.t > 30000) { KX.fails = 0; KX.t = now; }
  KX.fails++;
  if (KX.timer) return;
  const t0 = KX.t;
  KX.timer = setTimeout(() => { KX.timer = null; if (KX.fails >= 2 && KX.ok < t0) maintOn(10); KX.fails = 0; KX.t = 0; }, 8000);
}
async function genInvoke(body, tries = 4) {
  { const P = prefs(); if (body && body.ctx && body.section === 'reading' && P.simple && P.pat && P.pat.tf) { const sq = tfWantSeq(P.pat, 12); if (sq) body.ctx.tfSeq = sq; } }
  let last = null;
  for (let a = 0; a < tries; a++) {
    if (a) await new Promise((r) => setTimeout(r, 1500 * a + Math.random() * 1500)); // مهلة قصيرة قبل الإعادة
    const rel = await genSlot(); let rr;
    try {
    // إن تأخّر الرد أكثر من ٢٠ ثانية (مفتاح بطيء) نرسل نسخة ثانية معاً ونأخذ أسرع رد ناجح؛ الجودة نفسها
    const call = () => sb.functions.invoke('exam-generate', { body });
    rr = await new Promise((res) => {
      let n = 1; let done = false; let lastR = null;
      const fin = (r) => { n--; if (done) return; if (!r.error && r.data && !r.data.failed) { done = true; clearTimeout(tm); res(r); } else { lastR = r; if (n <= 0) { done = true; clearTimeout(tm); res(lastR); } } };
      const tm = setTimeout(() => { if (!done) { n++; call().then(fin, (e) => fin({ error: e, data: null })); } }, 20000);
      call().then(fin, (e) => fin({ error: e, data: null }));
    });
    } finally { rel(); }
    const { data, error } = rr;
    if (error) {
      let code = ''; try { const j = await error.context.json(); code = j.code || j.detail || ''; } catch {}
      if (code === 'forbidden' || code === 'auth') throw new Error(code === 'forbidden' ? 'غير مسموح' : 'انتهت الجلسة — سجّل الدخول من جديد');
      last = new Error('تعذّر الاتصال'); continue;
    }
    if (data && !data.failed) { KX.ok = Date.now(); return data; }
    if (data && data.reason === 'keys_exhausted') { kxFail(); throw new Error('الخدمة متوقفة مؤقتًا بسبب الإقبال الكبير'); }
    last = new Error('تعذّر التوليد، حاول مرة أخرى');
  }
  throw last;
}
async function callSection(section, items, ctx, meta) {
  const p = meta || (EXAM ? EXAM.meta : prefs());
  items = Array.isArray(items) ? items.map((x) => (x && x.kind === 'fill' ? { ...x, kind: 'mcq' } : x)) : items; // «إكمال من الصندوق» يُولَّد كسؤال اختيار بفراغ
  const body = { section, grade: C[p.grade].name + ' (' + GRADE_EN[p.grade] + ')', term: p.term, difficulty: p.diff, items, ctx: { simple: !!p.simple && p.diff === 'veasy', ...extraCtx(section, p), ...(ctx || {}), nopts: opts3(p.tmpl) ? 3 : 4 } };
  return genInvoke(body);
}
const norm = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
function normMCQ(raw, spec, n = NOPTS()) {
  let options = (Array.isArray(raw?.options) ? raw.options : []).map(norm).filter(Boolean).slice(0, n);
  const ansText = norm(raw?.answer);
  let ans = options.findIndex((o) => o.toLowerCase() === ansText.toLowerCase());
  const ok = options.length === n && ans >= 0 && new Set(options).size === n; // خياران متطابقان: السؤال يُعاد
  if (ok) { const correct = options[ans]; options = shuffle(options); ans = options.indexOf(correct); }
  while (options.length < n) options.push('');
  return { ...spec, stem: norm(raw?.stem || raw?.q), options, ans: Math.max(0, ans), warn: !ok };
}
// «افعل كما هو مطلوب»: التسطير وحده يُقبل من الوسوم، والتعليمة المكتوبة في ذيل الجملة تُنقل إلى مكانها بلا تكرار
const enNoTag = (s) => norm(s).replace(/<(?!\/?u>)[^<>]*>/gi, '').replace(/<(\/?)U>/g, '<$1u>');
const enU = (s) => esc(s).replace(/&lt;(\/?)u&gt;/g, '<$1u>');
const enUruns = (T, s) => String(s ?? '').split(/(<u>.*?<\/u>)/).filter(Boolean).map((t) => { const u = /^<u>(.*)<\/u>$/.exec(t); return u ? T(u[1], { u: 1 }) : T(t); });
function enDoSplit(sent, ins) {
  const m = /^(.*\S)\s*\(((?:use|join|combine|replace|rewrite|change|correct|make|rearrange|choose|complete)\b[^()]*)\)\s*\.?$/i.exec(sent); if (!m) return [sent, ins];
  const w = (t) => (t.toLowerCase().match(/[a-z']+/g) || []).filter((x) => !/^(the|a|an|to|with|of|word|words|using|use)$/.test(x)); const has = new Set(w(ins)); const tail = m[2].trim();
  return [m[1], !ins || w(tail).every((x) => has.has(x)) ? ins || tail : `${ins.replace(/[.:\s]+$/, '')}: ${tail.replace(/^use:\s*/i, 'use ')}`];
}
// إجابة تبدّل اسمًا في الجملة لا تطلب التعليمة تبديله (the desert ← the day): الفقرة غير متسقة فتُعاد
function enDoOff(it) {
  if (it && it.kind === 'do') { // جملة مكررة الكلمة (exhaust) <u>exhaust</u>، سؤال عن اسم موصول، أو جواب so that والتعليمات so
    const q = String(it.sentence || ''); const m = /\(([a-z' ]+)\)\s*<u>([^<]+)<\/u>/i.exec(q); if (m && m[1].trim().toLowerCase() === m[2].trim().toLowerCase()) return true;
    if (/question/i.test(it.instruction) && /<u>\s*(who|which|that|whom|whose|where|when)\s*<\/u>/i.test(q)) return true;
    if (/^\s*(re-?arrange|unscramble)/i.test(it.instruction)) { const ws = (t) => String(t).toLowerCase().match(/[a-z']+/g) || []; const src = ws(q); if (ws(it.answer).some((w) => !src.includes(w))) return true; } // كلمة في الجواب غير معطاة للطالب
    const pl = (t) => String(t).replace(/<[^<>]*>|[()\s.,!?]/g, '').toLowerCase(); if (pl(q) && pl(q) === pl(it.answer) && !/punctuat|capital/i.test(it.instruction)) return true; // الجواب هو السؤال نفسه
    if (/^so that$/i.test(String(it.answer).trim()) && !/so that/i.test(it.instruction)) return true;
  }
  if (!it || it.kind !== 'do' || !/change|join|combine|replace|rewrite|reduce|correct/i.test(it.instruction) || /question|pronoun|opposite|synonym|tag/i.test(it.instruction)) return false;
  const s = it.sentence.replace(/<u>.*?<\/u>/g, ' ').replace(/\([^()]*\)/g, ' ').toLowerCase(); const nouns = (t) => [...t.toLowerCase().matchAll(/\b(?:the|a|an)\s+([a-z]{3,})/g)].map((x) => x[1]);
  if (it.answer.trim().split(/\s+/).length < 5) return false; const an = it.answer.toLowerCase(); const st = (w) => w.slice(0, 4); const inn = (w, t) => (t.match(/[a-z]+/g) || []).some((x) => st(x) === st(w));
  const all = s + ' ' + it.instruction.toLowerCase() + ' ' + it.sentence.toLowerCase();
  return nouns(s).some((w) => !inn(w, an)) && nouns(an).some((w) => !inn(w, all));
}
// سؤال اختيار وصل بلا فراغ: إن كان الجواب مكتوبًا في الجملة مرة واحدة رُدّ الفراغ مكانه، وإلا عُلِّم ليُعاد توليده.
// أما السؤال الصريح (What is the opposite of …? / Choose the correct sentence:) فلا يحتاج فراغًا
const EN_NOBLANK = 'تحقّق: لا يوجد فراغ ____ في الجملة';
function enBlank(q) {
  if (!q || q.warn || (q.kind !== 'mcq' && q.kind !== 'fill') || !Array.isArray(q.options) || /_{2,}/.test(q.stem)) return q;
  const st = q.stem.replace(/\.{4,}|…{2,}|\(\s*\)|(^|\s)_(?=\s|[.,?!]|$)/g, (m, a) => (a || '') + '____'); if (/_{2,}/.test(st)) { q.stem = st; return q; }
  const at = (w) => { const L = [], re = new RegExp(String(w).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'); let m; while (String(w).trim() && (m = re.exec(st))) { const a = st[m.index - 1] || ' ', z = st[m.index + m[0].length] || ' '; if (!/[\w'’-]/.test(a) && !/[\w'’-]/.test(z)) L.push([m.index, m[0].length]); } return L; };
  const asks = /[?؟:]["”']?\s*$/.test(st); const hit = at(q.options[q.ans]);
  if (asks && /\bor\b/i.test(st) && hit.length && q.options.some((o, i) => i !== q.ans && at(o).length)) return q; // Is it a cat or a dog?
  if (!hit.length && (asks || /^(choose|select|which|what|the (opposite|synonym|antonym|meaning|plural|past))\b/i.test(st))) return q;
  if (hit.length === 1) { const [i, n] = hit[0]; q.stem = st.slice(0, i) + '____' + st.slice(i + n); return q; }
  q.warn = true; q.noBlank = true; q.why = EN_NOBLANK; return q;
}
function normGrammar(raw, spec) {
  if (spec.kind === 'tense') return { ...spec, tense: norm(raw?.tense || spec.target), example: norm(raw?.example), warn: !raw?.example };
  if (spec.kind === 'do' && raw && !raw.sentence && /_{2,}/.test(raw.stem || '') && Array.isArray(raw.options) && raw.options.length > 1) { const a = Number.isInteger(raw.answer) ? raw.options[raw.answer] : raw.answer; raw = { sentence: `${norm(raw.stem)} (${raw.options.map(norm).join(' / ')})`, instruction: 'Choose the correct word', answer: a }; } // وصلت بصيغة الاختيار: تُحوَّل ولا تضيع
  if (spec.kind === 'do') { const [sentence, instruction] = enDoSplit(enNoTag(raw?.sentence), norm(raw?.instruction).replace(/<[^<>]*>/g, '')); return { ...spec, sentence, instruction, answer: norm(raw?.answer).replace(/<[^<>]*>/g, ''), warn: !raw?.sentence || !raw?.answer }; }
  return enBlank(normMCQ(raw, spec));
}
function normVocab(raw, spec) {
  if (spec.kind === 'fill') { const q = enBlank(normMCQ(raw, spec)); const nbk = (q.stem.match(/_{2,}/g) || []).length; if (nbk !== 1) { q.warn = true; q.why = nbk ? 'تحقّق: في الجملة أكثر من فراغ ____ والمطلوب فراغ واحد' : 'تحقّق: لا يوجد فراغ ____ في الجملة'; } return q; }
  if (spec.kind === 'match') return { ...spec, word: norm(raw?.word || spec.target), meaning: norm(raw?.meaning), warn: !raw?.meaning };
  if (spec.kind === 'opp') return { ...spec, word: norm(raw?.word || spec.target), opposite: norm(raw?.opposite), warn: !raw?.opposite };
  if (spec.kind === 'picture') {
    const word = libImg(spec.target) ? spec.target : norm(raw?.word || spec.target);
    const img = libImg(word); return { ...spec, word, img, lib: !!img };
  }
  return enBlank(normMCQ(raw, spec));
}
// الأداة (لا الذكاء الاصطناعي) تحذف حرفاً واحداً — ليس الأول — وتختار بديلين من الحروف المتشابهة
function gapWord(word) {
  const w = String(word || '');
  const cand = []; for (let i = 1; i < w.length; i++) { const ch = w[i].toLowerCase(); if (CONF[ch] && w[i - 1].toLowerCase() !== ch && (w[i + 1] || '').toLowerCase() !== ch) cand.push(i); }
  if (!cand.length) return null;
  const mid = cand.filter((i) => i < w.length - 1); const pos = (mid.length ? mid : cand)[Math.floor(Math.random() * (mid.length ? mid : cand).length)];
  const ch = w[pos].toLowerCase(); const ds = CONF[ch].split('').filter((x) => x !== ch).slice(0, 2);
  const choices = shuffle([ch, ...ds]);
  return { gapped: w.slice(0, pos) + '_' + w.slice(pos + 1), choices, ans: choices.indexOf(ch) };
}
function normSpell(raw, spec) {
  const word = norm(raw?.word || spec.target); let sentence = norm(raw?.sentence);
  if (sentence && !/_/.test(sentence)) {
    const re = new RegExp('\\b' + word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
    const mm = sentence.match(re); const g = gapWord(mm ? mm[0] : word);
    if (mm && g) return { ...spec, word, gw: g.gapped, sentence: sentence.replace(re, g.gapped), choices: g.choices, ans: g.ans, warn: false };
  }
  const choices = (Array.isArray(raw?.choices) ? raw.choices : []).map((c) => norm(c).slice(0, 2)).filter(Boolean).slice(0, 3);
  const ans = choices.findIndex((c) => c.toLowerCase() === norm(raw?.answer).toLowerCase());
  const ok = choices.length === 3 && ans >= 0 && /_/.test(raw?.sentence || '');
  while (choices.length < 3) choices.push('');
  return { ...spec, word: norm(raw?.word || spec.target), sentence: norm(raw?.sentence), choices, ans: Math.max(0, ans), warn: !ok };
}
// ===== Orthography (قالب التصحيح الآلي): ثلاثة أنواع من كلمات المنهج نفسها =====
// right: اختر الكلمة الصحيحة · wrong: أي كلمة خاطئة الإملاء · gap: أكمل الكلمة بحرف
const ORTHO_STEM = { right: 'Choose the correctly spelled word.', wrong: 'Which word is misspelled?', gap: 'Complete the word:' };
// أخطاء إملائية شائعة لدى الطلاب، لا أحرف عشوائية
function misspell(word) {
  const w = String(word || '').toLowerCase(); const out = new Set(); const V = 'aeiou'; const isV = (ch) => !!ch && V.includes(ch);
  const add = (x) => { if (x && x !== w && x.length >= 3 && /^[a-z]+$/.test(x)) out.add(x); };
  for (let i = 1; i < w.length - 1; i++) { // حرف علة مفرد بحرف علة قريب (pencil→pincil)
    const sw = { a: 'e', e: 'i', i: 'e', o: 'u', u: 'o' }[w[i]]; if (sw && !isV(w[i - 1]) && !isV(w[i + 1])) add(w.slice(0, i) + sw + w.slice(i + 1));
  }
  for (let i = 1; i < w.length; i++) if (w[i] === w[i - 1] && !isV(w[i])) add(w.slice(0, i) + w.slice(i + 1)); // حرف مضعّف يصير مفرداً (address→adress)
  for (let i = 1; i < w.length - 1; i++) if (!isV(w[i]) && isV(w[i - 1]) && isV(w[i + 1]) && 'lrtnmps'.includes(w[i])) add(w.slice(0, i + 1) + w.slice(i)); // تضعيف خاطئ
  [['ph', 'f'], ['ck', 'k'], ['gh', 'g'], ['wh', 'w'], ['kn', 'n'], ['wr', 'r'], ['ie', 'ei'], ['ei', 'ie'], ['ea', 'ee'], ['ou', 'ow'], ['tion', 'sion']].forEach(([a, b]) => { const k = w.indexOf(a); if (k >= 0) add(w.slice(0, k) + b + w.slice(k + a.length)); });
  for (let i = 1; i < w.length; i++) if (w[i] === 'c' && w[i + 1] !== 'h' && w[i + 1] !== 'k' && w[i - 1] !== 's') add(w.slice(0, i) + ('eiy'.includes(w[i + 1] || 'x') ? 's' : 'k') + w.slice(i + 1)); // c تُكتب بصوتها
  if (/y$/.test(w) && !isV(w[w.length - 2])) add(w.slice(0, -1) + 'i');
  if (/[^e]e$/.test(w) && w.length > 4) add(w.slice(0, -1)); // حذف e الأخيرة
  for (let i = 1; i < w.length - 1; i++) if ('ea'.includes(w[i]) && (isV(w[i - 1]) || isV(w[i + 1]))) add(w.slice(0, i) + w.slice(i + 1)); // حرف علة من تجمّع (restaurant→resturant)
  for (let i = 1; i < w.length - 1; i++) if ((w[i] === 'h' && 'gwr'.includes(w[i - 1])) || (w[i] === 'u' && w[i - 1] === 'g')) add(w.slice(0, i) + w.slice(i + 1)); // حرف صامت (neighborhood→neigborhood)
  return [...out];
}
// خطآن مختلفان النوع، ليسا كلمتين من المنهج
function twoMisspell(word, S) {
  const c = misspell(word).filter((x) => !S.has(x)); if (c.length < 2) return null;
  const a = c[0]; const rest = shuffle(c.slice(1)); const b = rest.find((x) => [...x].filter((ch, i) => ch !== a[i]).length > 0 && x.length !== a.length) || rest[0];
  return shuffle([a, b]);
}
function orthoMix(list, p, pool) {
  const S = vocabSet(p.grade); const used = new Set(list.map((x) => String(x.word || '').toLowerCase()));
  const others = shuffle([...new Set((pool || []).filter((w) => /^[a-z]{4,10}$/.test(w) && !used.has(w)))]); // أسماء العلم (Riyadh) لا تدخل
  const plan = shuffle(['right', 'right', 'gap', 'gap', 'wrong']);
  return list.map((it, i) => {
    const t = plan[i % plan.length]; const w = String(it.word || '');
    if (t === 'gap' || !/^[a-z]{4,}$/.test(w)) return { ...it, ot: 'gap' };
    if (t === 'right') { const m = twoMisspell(w, S); if (!m) return { ...it, ot: 'gap' }; const ch = shuffle([w, ...m]); return { ...it, ot: 'right', choices: ch, ans: ch.indexOf(w) }; }
    const m = misspell(w).filter((x) => !S.has(x)); const o2 = others.splice(0, 2);
    if (!m.length || o2.length < 2) return { ...it, ot: 'gap' };
    const bad = m[Math.floor(Math.random() * Math.min(3, m.length))]; const ch = shuffle([bad, ...o2.map((x) => x.toLowerCase())]);
    return { ...it, ot: 'wrong', choices: ch, ans: ch.indexOf(bad) };
  });
}
// نص سؤال الإملاء في قالب التصحيح الآلي
function orthoStem(q) { return q.ot === 'right' || q.ot === 'wrong' ? ORTHO_STEM[q.ot] : `${ORTHO_STEM.gap} ${spellGap(q).replace(/_+/g, '__')}`; }
function normReading(d, spec) {
  const tm = GEN_META ? GEN_META.tmpl : (EXAM ? EXAM.meta.tmpl : prefs().tmpl); const per = tm === 'per';
  const EP = enPer(GEN_META || (EXAM && EXAM.meta) || prefs());
  const mcq = (d?.mcq || []).slice(0, per ? EP.mcq : 5).map((q) => normMCQ({ ...q, stem: q.q }, {}));
  const auto = tm === 'auto';
  const tf = (d?.tf || []).slice(0, per ? EP.tf : auto ? ((GEN_META || (EXAM && EXAM.meta) || {}).er != null && ecOn(GEN_META || EXAM.meta) ? +(GEN_META || EXAM.meta).er : 9) : 4).map((t) => ({ s: norm(t.s), ans: t.answer === true || String(t.answer).toLowerCase() === 'true' }));
  // قطعة عادية بفقرات (لا أسطر مرقّمة)
  let paras;
  if (Array.isArray(d?.paragraphs)) paras = d.paragraphs.map(norm).filter(Boolean);
  else if (Array.isArray(d?.lines)) paras = [d.lines.map((x) => norm(x).replace(/^line\s*\d+\s*[:.\-]\s*/i, '')).join(' ')];
  else paras = String(d?.passage || '').split(/\n+/).map((x) => norm(x).replace(/^line\s*\d+\s*[:.\-]\s*/i, '')).filter(Boolean);
  return { ...spec, title: norm(d?.title), passage: paras.join('\n'), numbered: false, mcq, tf, warn: auto ? tf.length < 9 : per ? mcq.length < EP.mcq || tf.length < EP.tf : mcq.length < 5 || tf.length < 4 };
}
// فقرة الفراغات: عدد الفراغات = عدد الإجابات = درجات السؤال (nb). إن اختلفت تُصلَح ما أمكن وإلا يُرمى خطأ فيُعاد الطلب
function clozeFix(para, ans, nb, vocab) {
  const BL = /_{2,}/g; let n = (para.match(BL) || []).length; ans = ans.slice();
  if (!n) return { para, ans };
  if (ans.length > n) ans.length = n; // إجابات زائدة لا فراغ لها
  if (n > ans.length) throw new Error('عدد الفراغات في فقرة التعبير لا يطابق إجاباتها');
  if (n > nb) { // فراغات زائدة: تُعاد كلماتها إلى الفقرة (من الأخير) ويُحذف جوابها
    let drop = n - nb; const arr = para.split(BL); let out = arr[0];
    for (let k = 0; k < n; k++) out += (k >= nb ? ans[k] : '____') + arr[k + 1];
    para = out; ans.length = nb; n = nb; drop = 0;
  }
  if (n < nb) { // فراغات ناقصة: نحوّل كلمات من مفردات الوحدة الواردة في الفقرة إلى فراغات
    const words = [...new Set((vocab || []).map((w) => String(w).trim()).filter((w) => /^[A-Za-z' -]{2,}$/.test(w)))];
    const hits = [];
    const arr = para.split(BL); let pos = 0; const segs = arr.map((t, k) => { const st = pos; pos += t.length + (k < arr.length - 1 ? 4 : 0); return { t, st }; });
    segs.forEach((sg, k) => words.forEach((w) => { const re = new RegExp('(?<![A-Za-z])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![A-Za-z])', 'i'); const m = re.exec(sg.t); if (m && !hits.some((h) => h.k === k && h.i < m.index + m[0].length && m.index < h.e)) hits.push({ k, i: m.index, e: m.index + m[0].length, w: m[0] }); }));
    const need = nb - n; const pick = hits.filter((h, x) => hits.findIndex((y) => y.w.toLowerCase() === h.w.toLowerCase()) === x).slice(0, need);
    if (pick.length < need) throw new Error('عدد الفراغات في فقرة التعبير أقل من درجاتها');
    const items = []; arr.forEach((t, k) => { if (k < arr.length - 1) items.push({ k, i: t.length + 1e6, a: ans[k], blank: 1 }); });
    pick.forEach((h) => items.push({ k: h.k, i: h.i, e: h.e, a: h.w }));
    // نعيد بناء الفقرة: مقاطع الفقرة الأصلية مع الفراغات القديمة والجديدة بترتيبها
    const out = []; const newAns = [];
    arr.forEach((t, k) => {
      const mine = pick.filter((h) => h.k === k).sort((x, y) => x.i - y.i); let last = 0;
      mine.forEach((h) => { out.push(t.slice(last, h.i), '\u0001'); newAns.push(h.w); last = h.e; });
      out.push(t.slice(last)); if (k < arr.length - 1) { out.push('\u0001'); newAns.push(ans[k]); }
    });
    para = out.join('').replace(/\u0001/g, '____'); ans = newAns;
  }
  if ((para.match(BL) || []).length !== nb || ans.length !== nb || ans.some((a) => !a)) throw new Error('عدد الفراغات في فقرة التعبير لا يطابق درجاتها');
  return { para, ans };
}
// مراجعة ثانية لفقرة الفراغات (يحلّها الذكاء الاصطناعي كطالب): كل جملة منطقية، ولكل فراغ كلمة واحدة فقط من الصندوق
let CLOZE_REV_OFF = 0; // إن تعذّر الفحص (الخادم لا يدعمه بعد/خطأ) نتجاوزه عشر دقائق ولا نبطئ التوليد
async function clozeReview(c, p) {
  if (Date.now() < CLOZE_REV_OFF) return { ok: true };
  try {
    const box = [...c.answers].sort((x, y) => x.localeCompare(y)).join(' | ');
    const text = `BOX: ${box}\nPARAGRAPH: ${c.paragraph}\nINTENDED ANSWERS (in blank order): ${c.answers.join(' | ')}`;
    const r = await callSection('composition_review', [{ kind: 'composition', unit: c.unit, unitTitle: c.unitTitle, target: c.target, words: [] }], { review: [text] }, p);
    const x = (r.items || [])[0];
    if (!x) { CLOZE_REV_OFF = Date.now() + 600000; return { ok: true }; }
    return x.ok === false ? { ok: false, why: norm(x.why) } : { ok: true };
  } catch { CLOZE_REV_OFF = Date.now() + 600000; return { ok: true }; }
}
// توليد فقرة الفراغات: حتى ٣ محاولات، كل واحدة تُراجَع؛ إن رُفضت الثلاث تُعتمد الأخيرة مع علامة «للمراجعة» ليعدّلها المعلم
async function genCloze(spec, ctx, p, nb) {
  let last = null; let lastErr = null;
  for (let t = 0; t < 3; t++) {
    let c;
    try { const r = await callSection('composition', [spec], ctx, p); c = normComposition(r.data, spec, nb); } catch (e) { lastErr = e; continue; }
    if (c.mode !== 'wordbox') { if (ctx && ctx.mode === 'wordbox') { lastErr = new Error('أعاد النموذج تعبيراً بنمط غير صندوق الكلمات'); continue; } return c; }
    const rv = await clozeReview(c, p);
    if (rv.ok) return c;
    c.warn = true; c.why = 'للمراجعة: ' + (rv.why || 'الفقرة غير منطقية أو لفراغ أكثر من إجابة'); last = c;
  }
  if (last) return last; throw lastErr || new Error('تعذّر توليد الفقرة');
}
function normComposition(d, spec, nb = 8) {
  if (d?.mode === 'words') return { ...spec, mode: 'words', title: norm(d.title), words: (d.words || []).map(norm).filter(Boolean).slice(0, 10), model: norm(d.model) };
  if (d?.mode === 'wordbox') {
    let para = norm(d.paragraph); let ans = (d.answers || []).map(norm).slice(0, 12);
    // إن أعاد النموذج الفقرة كاملة بلا فراغات: نحوّل كلمات الصندوق إلى فراغات بأنفسنا، وترتَّب الإجابات بحسب ظهورها في الفقرة
    if (para && ans.length && !/_{2,}/.test(para)) {
      const hits = []; const taken = [];
      ans.forEach((w) => {
        if (!w) return; const re = new RegExp('(?<![A-Za-z])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+') + '(?![A-Za-z])', 'ig'); let m;
        while ((m = re.exec(para))) { const i = m.index, e = i + m[0].length; if (!taken.some(([x, y]) => i < y && e > x)) { taken.push([i, e]); hits.push({ i, e, w }); break; } }
      });
      if (hits.length >= 3) { hits.sort((x, y) => x.i - y.i); for (let k = hits.length - 1; k >= 0; k--) para = para.slice(0, hits[k].i) + '____' + para.slice(hits[k].e); ans = hits.map((h) => h.w); }
    }
    { const f = clozeFix(para, ans, nb, spec && spec.words); para = f.para; ans = f.ans; }
    return { ...spec, mode: 'wordbox', title: norm(d.title), instructions: norm(d.instructions) || 'Fill in the blanks with a suitable word from the box below', paragraph: para, answers: ans, boxOrder: null };
  }
  return { ...spec, mode: 'guided', title: norm(d?.title), instructions: norm(d?.instructions), questions: (d?.questions || []).map(norm).filter(Boolean).slice(0, 6), model: norm(d?.model) };
}

function setProg(states) {
  const names = { composition: 'التعبير', reading: 'القراءة', grammar: 'القواعد', vocab: 'المفردات', spelling: 'الإملاء' };
  $('prog').innerHTML = Object.entries(states).map(([k, s]) => `<span class="${s}">${names[k]} ${s === 'ok' ? '✓' : s === 'err' ? '✗' : '…'}</span>`).join('');
}
const readingWords = (d) => READ_WORDS[d] || 120;
// يولّد الأقسام الخمسة لنموذج واحد (avoid: نصوص النموذج الآخر حتى لا تتكرر)
async function runSections(ex, bp, units, avoid, onProg) {
  const p = ex.meta; const grammarCtx = units.flatMap((u) => u.grammar).join('; ');
  GEN_META = p;
  const cmode = p.tmpl === 'auto' ? (p.cmode === 'wordbox' ? 'wordbox' : 'words') : p.cmode;
  const av = (k) => (avoid && avoid[k] && avoid[k].length ? { avoid: avoid[k] } : {});
  const st = { composition: '', reading: '', grammar: '', vocab: '', spelling: '' }; onProg && onProg(st);
  const jobs = {
    composition: () => (cmode === 'wordbox' ? genCloze(bp.composition, { mode: cmode, nwords: 0, nblanks: 8, ...av('composition') }, p, 8).then((c) => { ex.composition = c; }) : callSection('composition', [bp.composition], { mode: cmode, nwords: p.tmpl === 'auto' ? 8 : 0, nblanks: 8, ...av('composition') }, p).then((r) => { ex.composition = normComposition(r.data, bp.composition); })),
    reading: () => callSection('reading', [bp.reading], { words: p.tmpl === 'per' ? Math.min(90, readingWords(p.diff)) : readingWords(p.diff), grammar: grammarCtx, tf9: p.tmpl === 'auto', ...av('reading') }, p).then((r) => { ex.reading = normReading(r.data, bp.reading); }),
    grammar: () => callSection('grammar', bp.grammar, av('grammar'), p).then((r) => checkGrammar(bp.grammar.map((s, i) => normGrammar((r.items || [])[i], s)), p, () => { st.grammar = 'rev'; onProg && onProg(st); })).then((l) => { ex.grammar = l; }),
    vocab: () => callSection('vocab', bp.vocab, av('vocab'), p).then((r) => checkVocab(bp.vocab.map((s, i) => normVocab((r.items || [])[i], s)), p)).then((l) => { ex.vocab = l; }),
    spelling: () => callSection('spelling', bp.spelling, av('spelling'), p).then((r) => { const l = bp.spelling.map((s, i) => normSpell((r.items || [])[i], s)); ex.spelling = p.tmpl === 'auto' ? orthoMix(l, p, units.flatMap((u) => u.vocab)) : l; }),
  };
  if (isEct(p)) ectJobs(jobs, ex, bp, units, av, () => { st.grammar = 'rev'; onProg && onProg(st); });
  if (!bp.composition) { delete jobs.composition; st.composition = 'ok'; }
  for (const [k, ok] of [['reading', bp.reading], ['grammar', bp.grammar.length], ['vocab', bp.vocab.length], ['spelling', bp.spelling.length]]) if (!ok) { delete jobs[k]; st[k] = 'ok'; }
  const errors = [];
  await Promise.all(Object.entries(jobs).map(async ([k, fn]) => {
    const maxA = k === 'composition' && cmode === 'wordbox' ? 3 : 2; // فقرة الفراغات تُفحص بدقة (فراغات = درجات) فنمنحها محاولة إضافية
    for (let attempt = 0; attempt < maxA; attempt++) {
      try { await fn(); st[k] = 'ok'; onProg && onProg(st); return; } catch (e) {
        if (attempt === maxA - 1) {
          st[k] = 'err'; onProg && onProg(st); errors.push(e.message);
          // لا نترك مخطط الوحدة الخام (قائمة كلمات الوحدة كلها) بدل التعبير: فقرة فارغة بصندوق كلمات تُعاد توليدها أو تُكتب يدوياً
          if (k === 'composition' && cmode === 'wordbox' && bp.composition) ex.composition = { ...bp.composition, mode: 'wordbox', title: '', instructions: 'Fill in the blanks with a suitable word from the box below', paragraph: '', answers: [], boxOrder: null, warn: true };
          else if (k === 'composition' && bp.composition) ex.composition = { ...bp.composition, mode: 'words', title: '', words: (bp.composition.words || []).slice(0, 8), model: '', warn: true };
        }
      }
    }
  }));
  GEN_META = null;
  return errors;
}
// اختبار التصحيح الآلي خياراته ثلاثة (A/B/C): يزيل خانة رابعة فارغة إن وُجدت (من مسودات سابقة)
function fixOpts(f) {
  if (!f || f.meta.tmpl !== 'auto') return;
  const fx = (q) => { if (q && Array.isArray(q.options) && q.options.length > 3 && !q.options.slice(3).some((o) => String(o || '').trim()) && q.ans < 3) q.options = q.options.slice(0, 3); };
  [...(f.grammar || []), ...(f.vocab || []), ...((f.reading && f.reading.mcq) || [])].forEach(fx);
}
// حارس: ضغطات متكررة على «إعداد الاختبار» لا تبدأ توليداً ثانياً؛ والزر يتعطل فوراً
let GEN_LOCK = false;
async function generate() {
  if (GEN_LOCK) return;
  GEN_LOCK = true; const gb = $('genBtn'); const t0 = gb && gb.textContent; if (gb) { gb.disabled = true; gb.textContent = 'جارٍ الإعداد…'; }
  try { if (gb) gb.textContent = 'جارٍ تجهيز الصور…'; await picsWait(); if (gb) gb.textContent = 'جارٍ الإعداد…'; await generate0(); } finally { GEN_LOCK = false; if (gb) { gb.textContent = t0; gb.disabled = false; } }
}
async function generate0() {
  if (prefs().subject === 'math') return mathGenerate();
  if (prefs().subject === 'ar') return arGenerate();
  if (prefs().subject === 'sc') return scGenerate();
  const units = selectedUnits();
  if (!units.length) { toast('اختر وحدة واحدة على الأقل'); return; }
  const p = prefs(); if (p.subject === 'en' && perOf(p) && !wkOf(p) && Math.abs(enPerSum(p) - perTot(p)) > 1e-9) { toast('مجموع الدرجات ' + ARD(enPerSum(p)) + ' وليس ' + ARD(perTot(p)) + ': عدّل أعداد الفقرات أولاً.', 5000); return; }
  if (!ecOk(p)) { toast('مجموع الدرجات ' + ARD(ecSum()) + ' وليس ' + ARD(EC_TOT) + ': عدّل أعداد الفقرات أولاً.', 5000); return; }
  savePrefs();
  if (isWSG(p.grade) && (!perOf(p) || wkOf(p))) { // أول وثاني ابتدائي: أوراق عمل لا اختبارات
    p.tmpl = 'pW'; p.period = ''; p.bigHead = false; const ex = wsNew(p, units);
    $('genBtn').disabled = true; GV.ws = true; GV.letters = ['A'];
    gvOpen([null], `${C[p.grade].name} · الفصل ${p.term === '2' ? 'الثاني' : 'الأول'} · ${units.length} وحدات · ورقة عمل لكل وحدة تركّز على المهارة`, ['wsq', 'wsb']);
    $('gvTitle').textContent = 'نُعدّ ورقة العمل';
    gvProg(0, { wsq: 'run' });
    const rs = await wsFillAI(ex, p); gvProg(0, { wsq: rs.n && rs.fail === rs.n ? 'err' : 'ok', wsb: 'run' });
    await new Promise((r) => setTimeout(r, 300)); gvProg(0, { wsq: rs.n && rs.fail === rs.n ? 'err' : 'ok', wsb: 'ok' });
    $('genBtn').disabled = false;
    FORMS = [ex]; CUR = 0; EXAM = ex; saveDraft(); renderEditor(); formsUI(); showStep(2); histPush(ex); gvFinish(); return;
  }
  if (lwOf(p)) { // ورقة عمل لدرس/وحدة: نبني إعدادات الفتري الخاصة بها دون المساس بمسار الاختبارات
    p.period = '1'; p.tmpl = 'per'; p.bigHead = false; p.pics = false; p.forms = ['A']; p.ep = { rm: 0, rt: 0, g: +p.lwg || 5, v: +p.lwv || 0, s: +p.lws || 0, wr: 1, wg: 1, wv: 1, ws: 1 }; p.ptot = 20; p.phalf = 'q';
    if (!(p.ep.g + p.ep.v + p.ep.s)) { toast('اختر عدد أسئلة واحداً على الأقل'); return; }
    if (!p.time || /^(1\.5 hours|45 minutes)/i.test(p.time)) p.time = '30 minutes';
  }
  if (perOf(p)) { p.tmpl = 'per'; p.bigHead = false; }
  const pe = isPEnT(p.tmpl); const mg = isMgT(p.tmpl);
  const bp = pe ? buildBlueprintPE(units, p) : mg ? buildBlueprintMG(units, p) : buildBlueprint(units, p);
  const ex = { v: 1, meta: { ...p, units: units.map((u) => u.u), form: 'A' }, grammar: [], vocab: [], spelling: [], reading: null, composition: null, bp };
  $('genBtn').disabled = true;
  const letters = p.forms && p.forms.length ? p.forms : ['A'];
  GV.letters = letters; gvOpen(letters.length > 1 ? letters.map((l) => FORM_LABEL[l]) : [null], genSub(p, units), pe ? PE_SECS : mg ? mgGvSecs(p) : null);
  await (pe ? runPE : mg ? runMG : runSections)(ex, bp, units, null, (st) => gvProg(0, mg ? mgGvSt(st) : st));
  FORMS = [ex]; CUR = 0; EXAM = ex;
  saveDraft(); renderEditor(); formsUI(); showStep(2);
  for (let i = 1; i < letters.length; i++) await generateForm(letters[i], true, i); // كل الاختبارات المطلوبة دفعة واحدة
  FORMS.forEach(histPush);
  $('genBtn').disabled = false;
  gvFinish();
}
// اختبار آخر (البديل / الدور الثاني / بديله): نفس الوحدات والتوزيع، وأسئلة ونصوص وكلمات مختلفة عن كل الاختبارات الموجودة
async function generateForm(letter, auto, gi = 0) {
  const A = FORMS.find((f) => fLetter(f) === 'A') || FORMS[0]; if (!A) return;
  const cur = FORMS.find((f) => fLetter(f) === letter);
  if (!auto && cur && !confirm(`سيُستبدل «${FORM_LABEL[letter]}» الحالي بأسئلة جديدة. متابعة؟`)) return;
  const others = FORMS.filter((f) => fLetter(f) !== letter);
  const p = { ...A.meta, form: letter };
  const units = C[p.grade].units.filter((u) => p.units.includes(u.u));
  const lc = (x) => String(x || '').toLowerCase();
  if (p.tmpl === 'pW') { const ex = wsNew(p, units); await wsFillAI(ex, p); FORMS = [...others, ex]; sortForms(); setForm(FORMS.indexOf(ex)); if (!auto) histPush(ex); return; }
  const pe = isPEnT(p.tmpl); const mg = isMgT(p.tmpl);
  const exclude = others.flatMap((F) => [...F.vocab.map((x) => lc(x.word || x.target)), ...F.vocab.map((x) => lc(x.target)), ...F.spelling.map((x) => lc(x.word)), ...(pe ? peItems(F).map((x) => lc(x.word || x.target)) : [])]).filter(Boolean);
  const bp = pe ? buildBlueprintPE(units, p, exclude) : mg ? buildBlueprintMG(units, p, exclude) : buildBlueprint(units, p, exclude);
  const avoid = {
    grammar: others.flatMap((F) => F.grammar.map((x) => x.stem || x.sentence)).filter(Boolean),
    vocab: others.flatMap((F) => F.vocab.map((x) => x.stem || x.meaning || '')).filter(Boolean),
    spelling: others.flatMap((F) => F.spelling.map((x) => x.sentence)).filter(Boolean),
    reading: others.flatMap((F) => (F.reading ? [F.reading.title, ...passageParas(F.reading).slice(0, 1)] : [])),
    composition: others.flatMap((F) => (F.composition ? [F.composition.title] : [])),
    prim: others.flatMap((F) => (F.prim ? [...F.prim.qa.map((x) => x.q), ...F.prim.ps.flatMap((x) => x.sents || []), ...F.prim.pf.map((x) => x.s), ...F.prim.opp.map((x) => x.word), ...(F.prim.text ? [F.prim.text.title] : [])] : [])).filter(Boolean),
  };
  const ex = { v: 1, meta: p, grammar: [], vocab: [], spelling: [], reading: null, composition: null, bp };
  const btn = $('altBtn'); btn.disabled = true;
  if (!auto) { GV.letters = [letter]; gvOpen([FORM_LABEL[letter]], genSub(p, units), pe ? PE_SECS : mg ? mgGvSecs(p) : null); }
  await (pe ? runPE : mg ? runMG : runSections)(ex, bp, units, avoid, (st) => gvProg(auto ? gi : 0, mg ? mgGvSt(st) : st));
  btn.disabled = false;
  FORMS = [...others, ex]; sortForms();
  setForm(auto ? 0 : FORMS.indexOf(ex));
  if (!auto) { histPush(ex); gvFinish(); }
}
const generateAlt = (auto) => generateForm('B', auto, 1);

async function regen(section, idx) {
  if (isMathF(EXAM)) return mathRegen(section, idx);
  if (isPEnF(EXAM)) return peRegen(section, idx);
  if (isMgF(EXAM)) return mgRegen(section, idx);
  if (isEctF(EXAM)) return ectRegen(section, idx);
  const p = EXAM.meta; const units = C[p.grade].units.filter((u) => p.units.includes(u.u));
  const host = idx != null ? document.querySelector(`.it[data-sec="${section}"][data-i="${idx}"], .pc[data-i="${idx}"]`) : $('sec-' + section);
  rgBusy(host);
  try {
    const f = section === 'grammar' ? normGrammar : section === 'vocab' ? normVocab : normSpell;
    if (section === 'reading' || section === 'composition') {
      const cur = EXAM[section];
      const spec = cur ? { kind: section, unit: cur.unit, unitTitle: cur.unitTitle, target: cur.target, words: cur.words } : (EXAM.bp || buildBlueprint(units, p))[section];
      const cm = p.tmpl === 'auto' ? (p.cmode === 'wordbox' ? 'wordbox' : 'words') : p.cmode; const nbk = /^p/.test(p.tmpl || '') ? 7 : 8;
      if (section === 'composition' && cm === 'wordbox') EXAM[section] = await genCloze(spec, { mode: cm, nwords: 0, nblanks: 8 }, p, nbk);
      else {
        const r = await callSection(section, [spec], section === 'reading' ? { words: readingWords(p.diff), grammar: units.flatMap((u) => u.grammar).join('; '), tf9: p.tmpl === 'auto' } : { mode: cm, nwords: p.tmpl === 'auto' ? 8 : 0, nblanks: 8 }, p);
        EXAM[section] = section === 'reading' ? normReading(r.data, spec) : normComposition(r.data, spec, nbk);
      }
    } else if (idx == null) {
      const src = EXAM[section] && EXAM[section].length ? EXAM[section] : (EXAM.bp || buildBlueprint(units, p))[section];
      const specs = src.map(({ kind, unit, unitTitle, target, words }) => ({ kind, unit, unitTitle, target, words }));
      const r = await callSection(section, specs);
      const old = EXAM[section] || [];
      let fresh = specs.map((s, i) => { const n = f((r.items || [])[i], s); if (old[i]?.img && !old[i].lib && s.kind === 'picture') { n.img = old[i].img; n.word = old[i].word; n.lib = false; } return n; });
      if (section === 'grammar') fresh = await checkGrammar(fresh, p); else if (section === 'vocab') fresh = await checkVocab(fresh, p);
      else if (section === 'spelling' && p.tmpl === 'auto') fresh = orthoMix(fresh, p, units.flatMap((u) => u.vocab));
      EXAM[section] = fresh;
    } else {
      const old = EXAM[section][idx];
      const spec = { kind: old.kind, unit: old.unit, unitTitle: old.unitTitle, target: old.target, words: old.words };
      const r = await callSection(section, [spec]);
      let one = [f((r.items || [])[0], spec)];
      if (section === 'grammar') one = await checkGrammar(one, p); else if (section === 'vocab') one = await checkVocab(one, p);
      else if (section === 'spelling' && p.tmpl === 'auto') { // يبقى نوع السؤال كما هو
        const ot = old.ot || 'gap'; const rest = EXAM.spelling.filter((_, k) => k !== idx).map((x) => String(x.word || '').toLowerCase());
        const base = one; let tries = 0;
        if (ot === 'gap') one = [{ ...base[0], ot: 'gap' }];
        else do { one = orthoMix(base, p, units.flatMap((u) => u.vocab).filter((w) => !rest.includes(w.toLowerCase()))); tries++; } while (one[0].ot !== ot && tries < 12);
      }
      EXAM[section][idx] = one[0];
    }
    patApply(EXAM, true); saveDraft(); renderEditor();
  } catch (e) { toast(e.message); host?.classList.remove('busy'); }
}

// ===================== المرحلة ٢: بطاقات التحرير =====================
const inp = (path, val, ph = '', cls = 'en') => `<input type="text" class="${cls}" data-p="${path}" value="${esc(val)}" placeholder="${esc(ph)}">`;
const area = (path, val, rows = 3) => `<textarea class="en" rows="${rows}" data-p="${path}">${esc(val)}</textarea>`;
const tagOf = (it) => it && it.unit ? `<span class="tag" title="${esc(it.target)}"><b>U${it.unit}</b> · ${esc(it.target)}${it.why ? `<em class="why">${esc(it.why)}</em>` : ''}</span>` : '<span></span>';
const rbtn = (sec, i) => `<button class="iconbtn" data-regen="${sec}"${i != null ? ` data-i="${i}"` : ''} title="إعادة توليد (استبدال السؤال بآخر)">↻</button>${i != null && qCanEdit(sec) ? `<button class="iconbtn" data-qdel="${sec}" data-i="${i}" title="حذف السؤال"><i class="fas fa-trash"></i></button>` : ''}`;
function optsHTML(path, it, uid) {
  return `<div class="opts">${it.options.map((o, j) => `<label class="opt${it.ans === j ? ' ok' : ''}"><input type="radio" name="${uid}" data-ans="${path}" value="${j}"${it.ans === j ? ' checked' : ''} title="الإجابة الصحيحة"><input type="text" data-p="${path}.options.${j}" value="${esc(o)}"></label>`).join('')}</div>`;
}
function secCard(id, title, mark, inner) {
  return `<div class="card" id="sec-${id}"><h2><span>${title}</span><span class="row" style="gap:6px"><span class="mk">${mark} درجات</span>${qCanEdit(id) ? `<button class="btn sec sm" data-qadd="${id}">＋ سؤال</button>` : ''}<button class="btn sec sm" data-regen="${id}">↻ القسم</button></span></h2>${inner}</div>`;
}
const UP_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.8"/><path d="M21 15l-5-5L5 21"/></svg>';

let ENG_NAV = '';

// ===================== نمط مواضع الإجابة (مع التبسيط) =====================
const PAT_L = { 'أ': 0, 'ا': 0, 'إ': 0, 'آ': 0, 'ب': 1, 'ج': 2, 'د': 3, a: 0, b: 1, c: 2, d: 3, A: 0, B: 1, C: 2, D: 3 };
function patSeq(P) {
  if (!P || !P.m) return null;
  if (P.m === 'abcd') return [0, 1, 2, 3];
  if (P.m === 'a5c') return [0, 0, 0, 0, 0, 2];
  if (P.m === 'custom') { const q = [...String(P.c || '')].filter((ch) => ch in PAT_L).map((ch) => PAT_L[ch]); return q.length ? q : null; }
  return null;
}
// نمط أجوبة الصح والخطأ: يعيد مصفوفة (true/false) بطول n بحسب الاختيار، أو null إن كان عشوائيًا
function tfWantSeq(P, n) {
  const m = P && (P.tf === true ? 'alt' : P.tf); if (!m) return null;
  let base;
  if (m === 'alt') base = [true, false]; else if (m === 't1') base = [true, false]; else if (m === 'f1') base = [false, true];
  else if (m === 'custom') { base = [...String(P.tc || '')].map((ch) => ('صت✓tT1').includes(ch) ? true : ('خغ✗fF0').includes(ch) ? false : null).filter((x) => x !== null); if (!base.length) return null; }
  else return null;
  const cyc = m === 'alt' || (m === 'custom' && P.tr);
  return Array.from({ length: n }, (_, i) => (i < base.length ? base[i] : cyc ? base[i % base.length] : base[base.length - 1]));
}
// يضيف «want» لعبارات الصح والخطأ بترتيب ظهورها في الاختبار (تحدده الأداة لا النموذج)
function tfAssign(items, P) {
  const tfs = items.filter((x) => x && x.kind === 'tf'); if (!tfs.length) return false;
  const sq = P && P.simple ? tfWantSeq(P.pat, tfs.length) : null; if (!sq) return false;
  tfs.forEach((x, i) => { x.want = sq[i] ? 'true' : 'false'; }); return true;
}
const PAT_ALL = /كل\s*(ما|ذلك)|جميع\s*(ما|الإجابات|الاجابات)|لا\s*شيء\s*مما|لا\s*أحد|all of the|none of the|both\b|\band\b\s*[abc]\b/i;
function patOrdered(opts) {
  if (opts.some((o) => PAT_ALL.test(String(o)))) return true;
  const nums = opts.map((o) => { const t = String(o).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/,/g, '').match(/-?\d+(\.\d+)?/); return t ? +t[0] : NaN; });
  if (nums.some(isNaN)) return false;
  return nums.every((v, i) => i === 0 || v > nums[i - 1]) || nums.every((v, i) => i === 0 || v < nums[i - 1]);
}
function patCollect(o, out, d = 0) {
  if (!o || typeof o !== 'object' || d > 9) return;
  if (Array.isArray(o)) { o.forEach((x) => patCollect(x, out, d + 1)); return; }
  const key = Array.isArray(o.options) ? 'options' : Array.isArray(o.choices) ? 'choices' : '';
  const ar = key && o[key];
  if (key && ar.length >= 3 && ar.length <= 5 && Number.isInteger(o.ans) && o.ans >= 0 && o.ans < ar.length && ar.every((x) => typeof x === 'string')) { out.push({ o, key }); return; }
  for (const k of Object.keys(o)) { if (k === 'meta' || k === 'bp' || k[0] === '_' || /^(img|pic|g|og)$/.test(k)) continue; patCollect(o[k], out, d + 1); }
}
function patApply(ex, force) {
  if (!ex) return;
  const M = ex.meta || {}; const P = M.simple ? M.pat : null; const seq = patSeq(P);
  const sig = seq ? [P.m, P.c].join('|') : '';
  if (!seq || (!force && ex._pat === sig)) return;
  ex._pat = sig;
  const list = []; patCollect(ex, list);
  list.forEach(({ o, key }, k) => {
    const ar = o[key]; if (o.warn || (!o.bk && patOrdered(ar))) return; // ترتيب أعداد خيارات البنك مصادفة، فلا يمنع النمط
    const t = seq[k % seq.length] % ar.length; const a = o.ans; if (a === t) return;
    [ar[a], ar[t]] = [ar[t], ar[a]]; if (Array.isArray(o.og) && o.og.length === ar.length) [o.og[a], o.og[t]] = [o.og[t], o.og[a]];
    o.ans = t;
  });
}
const patAll = (force) => FORMS.forEach((f) => patApply(f, force));
function renderEditor() {
  if (!EXAM) return;
  patApply(EXAM);
  if (isArF(EXAM)) { arEditor(); qTotBanner(); return; }
  if (isScF(EXAM)) { scEditor(); qTotBanner(); scPicLate(EXAM); return; }
  if (isMathF(EXAM)) { $('secNav').innerHTML = cuOf(EXAM.meta) && !isPrimF(EXAM) ? cuSecs(EXAM).map((k) => `<button data-go="${k}">${MSEC_META[k][0]}</button>`).join('') + '<button data-go="coverage">جدول المواصفات</button>' : '<button data-go="mcq">الاختيار من متعدد</button>' + ((EXAM.mt || []).length ? '<button data-go="mt">التوصيل</button>' : '') + '<button data-go="tf">صح وخطأ</button><button data-go="essay">المقالي</button><button data-go="coverage">جدول المواصفات</button>'; mathEditor(); qTotBanner(); return; }
  if (isPEnF(EXAM)) return peEditor();
  if (isMgF(EXAM)) return mgEditor();
  if (ENG_NAV && $('secNav').innerHTML !== ENG_NAV) $('secNav').innerHTML = ENG_NAV;
  let h = ''; const ect = isEctF(EXAM);
  // التعبير
  const c = EXAM.composition; let ci = '';
  if (!c) ci = '<div class="muted">لم يُولَّد — اضغط «↻ القسم».</div>';
  else {
    if (c.mode === 'words') ci = `<div class="row" style="margin-bottom:6px">${tagOf(c)}</div><label class="f">الموضوع: Write a paragraph about (...)${inp('composition.title', c.title)}</label>
      <label class="f" style="margin-top:6px">الكلمات المساعدة (افصل بينها بفاصلة)<input type="text" class="en" data-words="1" value="${esc((c.words || []).join(', '))}"></label>
      <label class="f" style="margin-top:6px">نموذج إجابة (يظهر في نموذج الإجابة فقط)${area('composition.model', c.model, 3)}</label>`;
    else ci = `<div class="row" style="margin-bottom:6px">${tagOf(c)}</div><div class="two" style="direction:rtl"><label class="f">العنوان${inp('composition.title', c.title)}</label><label class="f">التعليمات${inp('composition.instructions', c.instructions)}</label></div>`;
    if (c.mode === 'words') {}
    else if (c.mode === 'wordbox') ci += `<label class="f" style="margin-top:8px">الفقرة (الفراغ = ____)${area('composition.paragraph', c.paragraph, 4)}</label><div class="sub">كلمات الصندوق (بالترتيب الصحيح)</div><div class="opts">${c.answers.map((a, i) => `<label class="opt"><span class="muted">${i + 1}</span>${inp(`composition.answers.${i}`, a)}</label>`).join('')}</div>`;
    else ci += `<div class="sub">${ect ? 'النقاط الإرشادية' : 'الأسئلة الموجّهة'}</div>${c.questions.map((q, i) => `<div style="margin-bottom:6px">${inp(`composition.questions.${i}`, q)}</div>`).join('')}<label class="f" style="margin-top:6px">نموذج إجابة (يظهر في نموذج الإجابة فقط)${area('composition.model', c.model, 3)}</label>`;
  }
  h += secCard('composition', 'السؤال الأول — التعبير', 8, ci);

  // القراءة
  const r = EXAM.reading; let ri = '';
  if (!r) ri = '<div class="muted">لم يُولَّد — اضغط «↻ القسم».</div>';
  else {
    ri = `<div class="row" style="margin-bottom:6px">${tagOf(r)}</div><label class="f">العنوان${inp('reading.title', r.title)}</label><label class="f" style="margin-top:6px">النص (كل سطر هنا = فقرة)${area('reading.passage', r.passage, 8)}</label>
      ${r.mcq.length ? '<div class="sub">' + (ect ? '' : 'أ) ') + 'اختيار من متعدد — اختر الدائرة عند الإجابة الصحيحة</div>' : ''}
      ${r.mcq.map((q, i) => `<div class="it${q.warn ? ' warn' : ''}">${ect && q.warn && q.why ? `<em class="why">${esc(q.why)}</em>` : ''}${inp(`reading.mcq.${i}.stem`, q.stem)}${optsHTML(`reading.mcq.${i}`, q, 'rq' + i)}</div>`).join('')}
      ${ect ? '' : `<div class="sub">${r.mcq.length ? 'ب) ' : ''}صح أو خطأ</div>`}
      ${r.tf.map((t, i) => `<div class="it tf">${inp(`reading.tf.${i}.s`, t.s)}<div class="seg" data-tf="${i}"><button class="${t.ans ? 'on' : ''}" data-v="1">T</button><button class="${t.ans ? '' : 'on'}" data-v="0">F</button></div></div>`).join('')}`;
  }
  h += secCard('reading', 'السؤال الثاني — القراءة', 9, ri);

  // القواعد
  let gi = '';
  if (!EXAM.grammar.length) gi = '<div class="muted">لم يُولَّد — اضغط «↻ القسم».</div>';
  else {
    gi += `<div class="sub">${isAuto() ? `اختيار من متعدد (${((EXAM.cnt0 && EXAM.cnt0.grammar) || EXAM.grammar.length) === 18 ? '½' : 'درجة'} لكل فقرة)` : ect ? 'اختيار من متعدد (½ لكل فقرة)' : 'أ) اختيار من متعدد (½ لكل فقرة)'}</div>`;
    EXAM.grammar.forEach((it, i) => { if (it.kind === 'mcq') gi += `<div class="it${it.warn ? ' warn' : ''}" data-sec="grammar" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('grammar', i)}</div>${inp(`grammar.${i}.stem`, it.stem)}${optsHTML(`grammar.${i}`, it, 'g' + i)}</div>`; });
    if (EXAM.grammar.some((x) => x.kind === 'do')) gi += '<div class="sub">ب) افعل كما هو مطلوب (درجة لكل فقرة)</div>';
    EXAM.grammar.forEach((it, i) => { if (it.kind === 'do') gi += `<div class="it${it.warn ? ' warn' : ''}" data-sec="grammar" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('grammar', i)}</div><div class="two"><div>${inp(`grammar.${i}.sentence`, it.sentence, 'Sentence')}</div><div>${inp(`grammar.${i}.instruction`, it.instruction, 'Instruction')}</div></div><div style="margin-top:6px"><span class="muted">الإجابة:</span> ${inp(`grammar.${i}.answer`, it.answer)}</div></div>`; });
  }
  h += secCard('grammar', 'السؤال الثالث — القواعد', 9, gi);

  // المفردات
  const V = EXAM.vocab; let vi = '';
  if (!V.length) vi = '<div class="muted">لم يُولَّد — اضغط «↻ القسم».</div>';
  else {
    vi += ect ? '<div class="sub">اختيار من متعدد (½ لكل فقرة)</div>' : '<div class="sub">أ) اختيار من متعدد</div>';
    V.forEach((it, i) => { if (it.kind === 'mcq') vi += `<div class="it${it.warn ? ' warn' : ''}" data-sec="vocab" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('vocab', i)}</div>${inp(`vocab.${i}.stem`, it.stem)}${optsHTML(`vocab.${i}`, it, 'v' + i)}</div>`; });
    if (V.some((x) => x.kind === 'match')) vi += '<div class="sub">ب) توصيل الكلمة بمعناها (تُخلط المعاني تلقائياً في الورقة)</div>';
    V.forEach((it, i) => { if (it.kind === 'match') vi += `<div class="it${it.warn ? ' warn' : ''}" data-sec="vocab" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('vocab', i)}</div><div class="two"><div>${inp(`vocab.${i}.word`, it.word, 'word')}</div><div>${inp(`vocab.${i}.meaning`, it.meaning, 'meaning')}</div></div></div>`; });
    const pics = V.map((x, i) => [x, i]).filter(([x]) => x.kind === 'picture');
    const done = pics.filter(([x]) => x.img).length;
    if (!ect) {
    vi += `<div class="sub">${isAuto() ? 'ب) مطابقة الصورة بالكلمة (A–D)' : 'ج) الصور'} — ارفع صورة لكل كلمة (${done} من ${pics.length})</div><div class="pics">`;
    pics.forEach(([it, i]) => {
      vi += `<div class="pc" data-i="${i}">
        <div class="drop" data-pic="${i}" title="اضغط لاختيار صورة">${it.img ? `<span class="done">${it.lib ? 'من المكتبة' : '✓'}</span><img src="${it.img}" alt="">` : `${UP_SVG}<span class="w">${esc(it.word)}</span><span class="lbl">اضغط لاختيار صورة</span>`}</div>
        <div class="meta"><span class="lbl">الكلمة المطلوبة</span>${inp(`vocab.${i}.word`, it.word, 'word')}
          <div class="row">${it.img ? `<button class="btn sec sm" data-pic="${i}">تغيير</button><button class="btn sec sm" data-delpic="${i}">حذف</button>` : `<button class="btn sm" data-pic="${i}">رفع صورة</button>`}${rbtn('vocab', i)}</div></div></div>`;
    });
    vi += '</div>';
    }
    if (V.some((x) => x.kind === 'odd')) vi += '<div class="sub">د) الكلمة المختلفة — اختر الدائرة عند الكلمة المختلفة</div>';
    V.forEach((it, i) => { if (it.kind === 'odd') vi += `<div class="it${it.warn ? ' warn' : ''}" data-sec="vocab" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('vocab', i)}</div>${optsHTML(`vocab.${i}`, it, 'o' + i)}</div>`; });
  }
  h += secCard('vocab', 'السؤال الرابع — المفردات', 9, vi);

  // الإملاء
  let si = '';
  if (!EXAM.spelling.length) si = '<div class="muted">لم يُولَّد — اضغط «↻ القسم».</div>';
  else EXAM.spelling.forEach((it, i) => {
    si += `<div class="it${it.warn ? ' warn' : ''}" data-sec="spelling" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('spelling', i)}</div>${ect ? inp(`spelling.${i}.stem`, it.stem, 'question') : it.ot ? `<div class="two"><div class="en" dir="ltr" style="font-weight:600;padding:6px 2px">${esc(ORTHO_STEM[it.ot])}</div><div>${it.ot === 'gap' ? inp(`spelling.${i}.gw`, spellGap(it), 'word with _') : inp(`spelling.${i}.word`, it.word, 'full word')}</div></div>` : `<div class="two"><div>${inp(`spelling.${i}.sentence`, it.sentence, 'sentence with _')}</div><div>${inp(`spelling.${i}.word`, it.word, 'full word')}</div></div>`}
      <div class="opts">${it.choices.map((ch, j) => `<label class="opt${it.ans === j ? ' ok' : ''}"><input type="radio" name="s${i}" data-ans="spelling.${i}" value="${j}"${it.ans === j ? ' checked' : ''}><input type="text" data-p="spelling.${i}.choices.${j}" value="${esc(ch)}"></label>`).join('')}</div></div>`;
  });
  h += secCard('spelling', 'السؤال الخامس — الإملاء', 5, si);

  $('edBody').innerHTML = h;
  renderCoverage(); qTotBanner();
}

// ===================== تقرير الشمول =====================
function renderCoverage() {
  if (isMathF(EXAM)) return mathCoverage();
  const m = EXAM.meta; const units = C[m.grade].units.filter((u) => m.units.includes(u.u));
  const rows = units.map((u) => {
    const g = EXAM.grammar.filter((x) => x.unit === u.u).length;
    const v = EXAM.vocab.filter((x) => x.unit === u.u).length + EXAM.spelling.filter((x) => x.unit === u.u).length;
    const extra = [EXAM.reading?.unit === u.u ? 'قراءة' : '', EXAM.composition?.unit === u.u ? 'تعبير' : ''].filter(Boolean).join('، ');
    return `<tr><td>${u.u}. <span dir="ltr">${esc(u.title)}</span></td><td>${g}</td><td>${v}</td><td>${extra || '—'}</td></tr>`;
  }).join('');
  const covered = new Set(EXAM.grammar.map((x) => x.unit + '|' + x.target));
  let pts = ''; let n = 0; let tot = 0;
  for (const u of units) for (const gpt of u.grammar) { tot++; const ok = covered.has(u.u + '|' + gpt); if (ok) n++; pts += `<li class="${ok ? '' : 'no'}">${ok ? '✓' : '○'} U${u.u}: ${esc(gpt)}</li>`; }
  const warns = document.querySelectorAll('#edBody .warn').length;
  const pics = EXAM.vocab.filter((x) => x.kind === 'picture'); const miss = pics.filter((x) => !x.img).length;
  $('coverage').innerHTML = `<h2>تقرير الشمول</h2>
    <table class="cov"><tr><th>الوحدة</th><th>قواعد</th><th>مفردات</th><th>نص</th></tr>${rows}</table>
    <div class="muted" style="margin-top:8px">نقاط القواعد المغطاة: <b>${n}</b> من ${tot}.</div>
    <ul class="pts">${pts}</ul>
    ${warns ? `<div class="muted" style="color:var(--warn);margin-top:8px">⚠ ${warns} فقرة تحتاج مراجعة (بخلفية برتقالية).</div>` : ''}
    ${miss ? `<div class="muted" style="color:var(--warn);margin-top:4px">🖼 ${miss} صورة لم تُرفع بعد.</div>` : ''}`;
}

// ===================== ربط التحرير بالنموذج =====================
function setPath(path, val) {
  const parts = path.split('.'); let o = EXAM;
  for (let i = 0; i < parts.length - 1; i++) { o = o[isNaN(parts[i]) ? parts[i] : +parts[i]]; if (o == null) return; }
  const last = parts[parts.length - 1]; o[isNaN(last) ? last : +last] = val;
}
function getPath(path) { return path.split('.').reduce((o, k) => (o == null ? o : o[isNaN(k) ? k : +k]), EXAM); }
document.addEventListener('input', (e) => {
  const el = e.target;
  if (EXAM && el.dataset && el.dataset.lines && EXAM.prim && EXAM.prim.text) { EXAM.prim.text.lines = el.value.split('\n').map((x) => x.trim()).filter(Boolean); clearTimeout(document._sv); document._sv = setTimeout(saveDraft, 500); return; }
  if (EXAM && el.dataset && el.dataset.words && EXAM.composition) { EXAM.composition.words = el.value.split(/[,،–-]/).map((w) => w.trim()).filter(Boolean); clearTimeout(document._sv); document._sv = setTimeout(saveDraft, 500); return; }
  if (!EXAM || !el.dataset || !el.dataset.p) return;
  setPath(el.dataset.p, el.tagName === 'TEXTAREA' ? el.value : el.value.replace(/\s+/g, ' '));
  // إذا عُدّلت كلمة صورة، يتحدث اسمها في المربع فوراً
  const pc = el.closest('.pc');
  if (pc) {
    const it = pc.dataset.path ? getPath(pc.dataset.path) : EXAM.vocab[+pc.dataset.i]; const li = libImg(el.value);
    if (it && (!it.img || it.lib)) {
      const had = !!it.img; it.img = li; it.lib = !!li;
      if (had !== !!li || li) { clearTimeout(document._rp); document._rp = setTimeout(() => { const pos = el.selectionStart; renderEditor(); const ni = document.querySelector(pc.dataset.path ? `.pc[data-path="${pc.dataset.path}"] input[data-p]` : `.pc[data-i="${pc.dataset.i}"] input[data-p]`); if (ni) { ni.focus(); try { ni.setSelectionRange(pos, pos); } catch {} } }, 400); }
    }
    const w = pc.querySelector('.drop .w'); if (w) w.textContent = el.value;
  }
  clearTimeout(document._sv); document._sv = setTimeout(saveDraft, 500);
});
document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.dataset && el.dataset.ans && EXAM) {
    const it = getPath(el.dataset.ans); it.ans = +el.value; it.warn = false;
    el.closest('.opts').querySelectorAll('.opt').forEach((o, j) => o.classList.toggle('ok', j === it.ans));
    el.closest('.it')?.classList.remove('warn');
    saveDraft(); renderCoverage();
  }
});
document.addEventListener('click', (e) => {
  const qd = e.target.closest('[data-qdel]'); if (qd) { qDel(qd.dataset.qdel, +qd.dataset.i); return; }
  const qa = e.target.closest('[data-qadd]'); if (qa) { qAdd(qa.dataset.qadd); return; }
  const rg = e.target.closest('[data-regen]');
  if (rg) { regen(rg.dataset.regen, rg.dataset.i != null ? +rg.dataset.i : null); return; }
  const tf = e.target.closest('[data-tf] button');
  if (tf) { const i = +tf.parentElement.dataset.tf; EXAM.reading.tf[i].ans = tf.dataset.v === '1'; tf.parentElement.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === tf)); saveDraft(); return; }
  const dp = e.target.closest('[data-delpic]');
  if (dp) { const it = picAt(dp.dataset.delpic); it.img = ''; it.lib = false; saveDraft(); renderEditor(); return; }
  const pic = e.target.closest('[data-pic]');
  if (pic) { $('picFile').dataset.i = pic.dataset.pic; $('picFile').value = ''; $('picFile').click(); }
});
// السحب والإفلات على مربع الصورة
document.addEventListener('dragover', (e) => { const d = e.target.closest?.('.drop'); if (d) { e.preventDefault(); d.classList.add('over'); } });
document.addEventListener('dragleave', (e) => { const d = e.target.closest?.('.drop'); if (d) d.classList.remove('over'); });
document.addEventListener('drop', (e) => {
  const d = e.target.closest?.('.drop'); if (!d) return; e.preventDefault(); d.classList.remove('over');
  const f = e.dataTransfer?.files?.[0]; if (f) setPic(d.dataset.pic, f);
});
$('picFile').addEventListener('change', (e) => { const f = e.target.files?.[0]; if (f) setPic(e.target.dataset.i, f); });
const picAt = (k) => (/^\d+$/.test(String(k)) ? EXAM.vocab[+k] : getPath(String(k)));
async function setPic(i, f) {
  if (!/^image\//.test(f.type)) { toast('اختر ملف صورة'); return; }
  try { const it = picAt(i); it.img = await shrinkImage(f, 500); it.lib = false; saveDraft(); renderEditor(); }
  catch { toast('تعذّر قراءة الصورة'); }
}
function shrinkImage(file, max) {
  return new Promise((res, rej) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const cv = document.createElement('canvas'); cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
      const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url); res(cv.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(); };
    img.src = url;
  });
}


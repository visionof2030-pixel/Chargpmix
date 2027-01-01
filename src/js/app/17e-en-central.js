// ===== نموذج اختبار مركزي (اللغة الإنجليزية، ثالث متوسط، النهائي ٤٠ درجة) =====
// تعبير موجّه ٨ · قراءة ٩ (٩ اختيار) · قواعد ٩ (١٨ × ½) · مفردات ٩ (١٨ × ½) · إملاء ٥ (١٠ × ½) في أربع صفحات، ونموذج إجابة بجدول تصحيح التعبير
/*@@include data/en_central.js@@*/
function isEct(m) { return !!m && m.tmpl === 'ect'; }
function isEctF(f) { return !!f && !f.subj && isEct(f.meta); }
function ectOn() { try { return isEctF(EXAM); } catch { return false; } }
const ECT_V = ['', '', '', '', '', '', 'mean', 'not', '', '', '', 'mean', 'mean', '', '', '', '', 'mean']; // ترتيب أنواع المفردات كما في الورقة
const ECT_W = (u) => u.vocab.filter((w) => !/^(you |I |what |long time|who'?s|everything|congrat|anyway|definitely)/i.test(w));
// ---------- المحتوى ----------
// أسطر التعبير: القاعدة التي يُطلب استعمالها من قواعد الوحدة نفسها
const ECT_HINT = [[/frequency/i, 'adverbs of frequency (always, usually, sometimes, never)'], [/simple present: hab/i, 'the simple present tense'], [/^simple past/i, 'the simple past tense'], [/^used to/i, '"used to" for past habits'], [/going to and will/i, 'the future with "going to" and "will"'], [/progressive for future/i, 'the present progressive for future plans'], [/infinitives of purpose/i, 'infinitives of purpose (to buy, to visit)'], [/^expressions of quantity/i, 'expressions of quantity (a few, a little, a lot of)'], [/^sequence/i, 'sequence words (first, then, after that, finally)'], [/for and since/i, 'the present perfect with "for" and "since"'], [/^comparative/i, 'comparative and superlative adjectives'], [/^suggestions/i, '"should", "can" and "could" for suggestions'], [/^modals: must/i, '"must" and "should"'], [/^adverbs of manner/i, 'adverbs of manner (slowly, carefully, well)'], [/^relative pronouns/i, 'relative pronouns (who, that, which)'], [/when and while/i, '"when" and "while"'], [/already, yet/i, 'the present perfect with "already" and "yet"'], [/verb \+ gerund/i, 'verbs with gerunds (enjoy, miss, can\'t stand)'], [/^conditional.*real/i, 'conditional sentences with "if"'], [/advice with infinitives|adjective \+ infinitive/i, 'expressions of advice (It\'s important to …)']];
const ectHint = (spec, units) => { const u = units.find((x) => x.u === spec.unit) || { grammar: [] }; const L = ECT_HINT.filter(([re]) => u.grammar.some((g) => re.test(g))); return L.length ? pick(L, 1)[0][1] : ''; };
// سؤال مرشد «What do you eat …?» يُكتب نقطةً: «What you eat …»
const ectPoint = (q) => {
  let t = norm(q).replace(/^[-•*\d.)\s]+/, ''); const ask = /\?\s*$/.test(t); t = t.replace(/\s*[?.]+$/, ''); t = t.replace(/,? and (is|are|do|does|will|can) (it|they|you|he|she|there)\b.*$/i, ''); if (t.length > 50) t = t.replace(/,? and (what|how|where|when|why|who|which|is|are|do|does|will|can)\b.*$/i, '').replace(/,? (such as|like) [^,]+(,[^,]+)*?,? and [\w ]+? (?=(you|do|will|should|can)\b)/i, ' ').replace(/, (such as|like) .*?,(?= )/i, ''); const SB = '(you|they|we|people|students)'; let m;
  if ((m = new RegExp(`^((?:what|where|when|why|how|who|which)\\b.*?)\\s+do\\s+${SB}\\s+(.+)$`, 'i').exec(t))) t = `${m[1]} ${m[2]} ${m[3]}`;
  else if ((m = new RegExp(`^((?:what|where|when|why|how|who|which)\\b.*?)\\s+(will|can|should|would|could|are|were|have)\\s+${SB}\\s+(.+)$`, 'i').exec(t))) t = `${m[1]} ${m[3]} ${m[2]} ${m[4]}`;
  else if ((m = /^what (?:is|are|was|were) ((?:your|the)\b.+)$/i.exec(t)) && !/\b(like|called)$/i.test(t)) t = m[1];
  else if (ask && !/^(?:what|where|when|why|how|who|which)\s+(?:\w+\s+)?(?:you|they|we)\s/i.test(t)) t += '?';
  return t.charAt(0).toUpperCase() + t.slice(1);
};
async function ectComp(spec, units, ctx, p) {
  const hint = ectHint(spec, units); const sp = { ...spec, target: `${String(spec.target || '').slice(0, 62)}. Students use ${hint || 'the unit grammar'}. Write each question as a short point like "What you eat", no "?"`.slice(0, 160) };
  let c = null; for (let k = 0; k < 2; k++) { const r = await callSection('composition', [sp], { mode: 'guided', ...ctx }, p); c = normComposition({ ...(r.data || {}), mode: 'guided' }, spec); c.questions = (c.questions || []).filter(Boolean).slice(0, 4).map(ectPoint); if (c.title && c.questions.length === 4) break; }
  c.mode = 'guided'; c.instructions = hint ? `Use ${hint}, and use the guide points below:` : 'Use the guide points below:'; c.warn = !c.title || c.questions.length < 3; return c;
}
// حلّ أعمى مرتين: المراجع لا يعرف الجواب المقصود
async function ectSolve(qs, p, passage) { // qs: {h, stem, opts, a} ← أرقام ما خالف حلُّه الجواب في إحدى المرتين
  if (!qs.length) return []; const SP = { kind: 'mcq', comp: 'kn', lesson: 'مراجعة', obj: 'مراجعة', lv: 'a', mk: 1 };
  const one = () => callSection('arabic_solve', qs.map(() => SP), { solve: qs.map((q) => `${q.h} ${q.stem} — options: ${shuffle(q.opts.slice()).join(' | ')}`), grade: '', ...(passage ? { passage } : {}) }, p).then((r) => qs.map((q, j) => { const v = (r.items || [])[j]; return !v || enSame(v.pick, q.a); }), () => qs.map(() => true));
  const [a, b] = await Promise.all([one(), one()]); return qs.map((_, i) => i).filter((i) => !(a[i] && b[i]));
}
const ectDup = (o) => new Set(o.map((x) => String(x).toLowerCase().trim())).size < o.length;
const ECT_INF = /\b(infer|conclude|conclusion|can we (say|tell|guess))\b/i;
// القراءة: نص من فقرة واحدة، و١١ سؤالًا يُستبعد منها ما لا يوافق الحل الأعمى، والأخير استنتاج
async function ectRead(spec, units, ctx, p) {
  const g = units.flatMap((u) => u.grammar).map((x) => x.replace(/\s*\([^)]*\)/g, '')).join('; ').slice(0, 170);
  const ask = `${g}. Then write EXACTLY 11 multiple-choice questions in "mcq" (4 short options each, max 6 words, only one correct according to the passage): 10 about different details in passage order (where, why, what time, who, what after, how long…), and the LAST one starting with "What can we infer about". Never ask two questions about the same fact, and no option may be partly correct`;
  let best = null; const nb = (L) => L.filter((q) => !q.warn).length;
  for (let k = 0; k < 3; k++) {
    let rd = null; try { const r = await callSection('reading', [spec], { words: readingWords(p.diff), grammar: ask, rmix: { mcq: 0, short: 0, tf: 0 }, ...ctx }, p); rd = normReading({ ...(r.data || {}), mcq: [], tf: [] }, spec); rd.mcq = ((r.data || {}).mcq || []).map((q) => normMCQ({ ...q, stem: q.q || q.stem }, {}, 4)).filter((q) => q.stem && !q.warn && !ectDup(q.options)); } catch (e) { if (k === 2 && !best) throw e; continue; }
    rd.passage = passageParas(rd).join(' '); rd.tf = []; rd.warn = false; if (!rd.title || rd.passage.length < 200) continue;
    const seen = new Set(); rd.mcq = rd.mcq.filter((q) => { const t = q.stem.toLowerCase(); return seen.has(t) ? false : seen.add(t); });
    const H = '(English reading comprehension. Answer ONLY from the passage. If two options are correct, or none is stated or clearly implied, pick must be "".)';
    const bad = await ectSolve(rd.mcq.map((q) => ({ h: H, stem: q.stem, opts: q.options, a: q.options[q.ans] })), p, rd.passage); bad.forEach((i) => { rd.mcq[i].warn = true; rd.mcq[i].why = 'تحقّق من جواب السؤال بالرجوع إلى النص'; });
    const nm = rdNames(rd); if (nm.length) { rd.mcq.forEach((q) => { if (nm.some((n) => q.stem.includes(n))) { q.warn = true; q.why = 'في السؤال اسم لم يرد في النص'; } }); }
    if (!best || nb(rd.mcq) > nb(best.mcq)) best = rd; if (nb(rd.mcq) >= 9) break;
  }
  if (!best) throw new Error('تعذّر توليد نص القراءة');
  const ok = best.mcq.filter((q) => !q.warn); const ly = best.mcq.filter((q) => q.warn); let inf = ok.filter((q) => ECT_INF.test(q.stem)).pop(); const rest = ok.filter((q) => q !== inf); const out = rest.slice(0, inf ? 8 : 9); if (inf) out.push(inf);
  while (out.length < 9) { const q = ly.shift() || { stem: '', options: ['', '', '', ''], ans: 0, warn: true, why: 'أكمل السؤال أو أعد توليد القسم' }; out.splice(Math.max(0, out.length - (inf ? 1 : 0)), 0, q); }
  best.mcq = out; best.warn = out.some((q) => q.warn); return best;
}
// «Which of these is NOT …?»: مجموعات من كلمات الكتاب نفسها، فالجواب محسوم بالبرنامج
function ectNot(units, used) {
  const V = new Set(units.flatMap((u) => u.vocab)); const uo = (w) => units.find((u) => u.vocab.includes(w)); const fresh = (w) => !used || !used.has(w);
  const G = shuffle(ECT_GROUPS.map((g) => ({ ...g, in: g.w.filter((w) => V.has(w)) })).filter((g) => g.in.length >= 3));
  for (const g of G) { const out = shuffle(g.no.filter((w) => V.has(w) && !g.w.includes(w))); const o1 = out.find(fresh) || out[0]; if (!o1) continue; const three = [...shuffle(g.in.filter(fresh)), ...shuffle(g.in.filter((w) => !fresh(w)))].slice(0, 3); const options = shuffle([o1, ...three]); const u = uo(o1); return { kind: 'mcq', sub: 'not', unit: u.u, unitTitle: u.title, target: o1, words: shuffle(u.vocab), stem: `Which of these is NOT ${g.t}?`, options, ans: options.indexOf(o1), warn: false }; }
  return null;
}
async function ectOdd(spec, p) { // لا مجموعة مناسبة في الوحدات المختارة: الكلمة المختلفة بالذكاء الاصطناعي، ويُحل السؤال دون رؤية جوابه
  let q = null;
  for (let k = 0; k < 3; k++) {
    const r = await callSection('vocab', [{ ...spec, kind: 'odd' }], {}, p); q = normMCQ((r.items || [])[0], { ...spec, kind: 'mcq', sub: 'not' }, 4); q.stem = 'Which word does NOT belong to the group?'; if (q.warn || ectDup(q.options)) { q.warn = true; continue; }
    const bad = await ectSolve([{ h: '(English vocabulary. Three words belong to one clear group and one does not. If more than one word could be the odd one, pick must be "".)', stem: q.stem, opts: q.options, a: q.options[q.ans] }], p); if (!bad.length) return q; q.warn = true; q.why = 'تحقّق: قد يصحّ أكثر من خيار';
  }
  return q;
}
// أسئلة المعنى: المعاني يكتبها الذكاء الاصطناعي، والمشتتات معاني كلمات أخرى من الوحدات نفسها
async function ectMean(specs, units, used, p) {
  if (!specs.length) return []; const H = '(English vocabulary, intermediate school. Choose the accurate dictionary answer. If no option is accurate, or two options are, pick must be "".)';
  const big = shuffle(units.flatMap((u) => ECT_W(u).map((w) => ({ kind: 'match', unit: u.u, unitTitle: u.title, target: w, words: [] })))).filter((x, i, A) => /^[a-z]{5,}$/.test(x.target) && !used.has(x.target) && A.findIndex((y) => y.target === x.target) === i); const out = Array(specs.length).fill(null); let todo = specs.map((_, i) => i); let T = specs.slice(); let fall = null;
  for (let k = 0; k < 3 && todo.length; k++) {
    const need = todo.map((i) => ({ ...T[i], kind: 'match' })); const ex = []; need.forEach((s) => { const U = units.find((u) => u.u === s.unit) || units[0]; const at = U.vocab.indexOf(s.target); for (let z = 0; z < 3; z++) { let b = -1, bd = 1e9; big.forEach((x, i) => { const d = x.unit === U.u ? Math.abs(U.vocab.indexOf(x.target) - at) : 500 + i; if (d < bd) { bd = d; b = i; } }); if (b >= 0) ex.push(big.splice(b, 1)[0]); } }); ex.forEach((x) => used.add(x.target)); const r = await callSection('vocab', [...need, ...ex], {}, p); const M = [...need, ...ex].map((s, i) => normVocab((r.items || [])[i], s)).map((x, i) => ({ ...x, target: [...need, ...ex][i].target }));
    const leak = (w, m) => new RegExp('\\b' + w.slice(0, Math.max(4, w.length - 2)).replace(/[^a-z ]/gi, '.'), 'i').test(m); const pool = M.slice(need.length).filter((x) => x.meaning && !leak(x.target, x.meaning));
    const mk = todo.map((i, j) => { const x = M[j]; if (!x.meaning || leak(x.target, x.meaning)) return null; const mine = new Set(ex.slice(j * 3, j * 3 + 3).map((y) => y.target)); const o = pool.filter((y) => mine.has(y.target)).slice(0, 3); while (o.length < 3) { const y = pool.find((v) => !ex.slice(0, need.length * 3).some((e, n) => e.target === v.target && M[Math.floor(n / 3)] && M[Math.floor(n / 3)].meaning) && !o.includes(v)) || pool.find((v) => !o.includes(v)); if (!y) break; o.push(y); } if (o.length < 3) return null; const rev = i % 2 === 1; const f = (y) => (rev ? y.target : y.meaning.replace(/\.$/, '')); const options = shuffle([x, ...o].map(f)); if (ectDup(options)) return null; const a = f(x); return { kind: 'mcq', sub: 'mean', unit: T[i].unit, unitTitle: T[i].unitTitle, target: T[i].target, words: T[i].words, stem: rev ? `Which word means "${x.meaning.replace(/\.$/, '')}"?` : `The word "${x.target}" means ____.`, options, ans: options.indexOf(a), warn: false }; });
    const ix = mk.map((q, j) => (q ? j : -1)).filter((j) => j >= 0); const bad = await ectSolve(ix.map((j) => ({ h: H, stem: mk[j].stem, opts: mk[j].options, a: mk[j].options[mk[j].ans] })), p); ix.forEach((j, z) => { const q = mk[j]; if (!bad.includes(z)) out[todo[j]] = q; else { fall = fall || {}; fall[todo[j]] = { ...q, warn: true, why: 'تحقّق: قد يكون المعنى غير دقيق' }; } });
    todo = todo.filter((i) => !out[i]); todo.forEach((i) => { const n = big.shift(); if (n) { used.add(n.target); const u = units.find((x) => x.u === n.unit); T[i] = { ...n, words: shuffle(u.vocab) }; } });
  }
  todo.forEach((i) => { out[i] = (fall && fall[i]) || { ...specs[i], kind: 'mcq', sub: 'mean', stem: `The word "${specs[i].target}" means ____.`, options: ['', '', '', ''], ans: 0, warn: true, why: 'أكمل الخيارات أو أعد توليد السؤال' }; }); return out;
}
async function ectVocab(L, units, ctx, p) {
  const at = (s) => L.map((x, i) => ((x.sub || '') === s ? i : -1)).filter((i) => i >= 0); const a = at(''), m = at('mean'), n = at('not'); const used = new Set(L.map((x) => x.target)); const out = L.slice(); const S = a.map((i) => { const { sub, ...s } = L[i]; void sub; return { ...s, kind: 'mcq' }; });
  const gap = (Q) => callSection('vocab', Q, ctx, p).then((r) => checkVocab(Q.map((s, i) => normVocab((r.items || [])[i], s)), p));
  // ما بقي محلَّ شك يُستبدل بكلمة أخرى من الوحدات نفسها
  const gaps = async () => {
    const R = await gap(S); for (let k = 0; k < 2; k++) { const bad = R.map((x, i) => (x.warn ? i : -1)).filter((i) => i >= 0); if (!bad.length) break; const P = shuffle(units.flatMap((u) => ECT_W(u).filter((w) => !used.has(w)).map((w) => ({ kind: 'mcq', unit: u.u, unitTitle: u.title, target: w, words: shuffle(u.vocab) })))).slice(0, bad.length); if (!P.length) break; P.forEach((x) => used.add(x.target)); try { const N = await gap(P); N.forEach((x, j) => { if (!x.warn) R[bad[j]] = x; }); } catch { break; } }
    return R;
  };
  await Promise.all([
    a.length ? gaps().then((R) => a.forEach((i, j) => { out[i] = R[j]; })) : 0,
    m.length ? ectMean(m.map((i) => L[i]), units, used, p).then((R) => m.forEach((i, j) => { out[i] = R[j]; })) : 0,
    ...n.map(async (i) => { out[i] = ectNot(units, used) || await ectOdd(L[i], p); }),
  ]);
  return out;
}
// ---------- الإملاء: الأخطاء يصنعها البرنامج، ولا يُقبل خطأ هو كلمة إنجليزية حقيقية ----------
function ectMis(word) {
  const w = String(word).toLowerCase(); const V = 'aeiou'; const S = new Set(misspell(w)); const add = (x) => { if (x !== w && !/(.)\1\1/.test(x)) S.add(x); };
  for (let i = 1; i < w.length; i++) {
    if (i < w.length - 1 && w[i] !== w[i + 1]) add(w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2)); // تقديم حرف
    if (w.length > 5) add(w.slice(0, i) + w.slice(i + 1)); // حذف حرف
    if (!V.includes(w[i]) && !'hwxyjqk'.includes(w[i]) && w[i - 1] !== w[i] && w[i + 1] !== w[i] && (V.includes(w[i - 1]))) add(w.slice(0, i + 1) + w.slice(i)); // تضعيف
    const sw = { a: 'eo', e: 'ai', i: 'ey', o: 'ua', u: 'oa', y: 'i' }[w[i]]; if (sw) [...sw].forEach((c) => add(w.slice(0, i) + c + w.slice(i + 1)));
  }
  return [...S].filter((x) => x.length > 2 && !ECT_REAL.has(x));
}
const ectSpW = (w) => /^[a-z]{5,12}$/.test(w);
function ectSpell(raw, spec, t, p) {
  const W = norm(spec.target).toLowerCase(); const S = vocabSet(p.grade); let s = norm(raw && raw.sentence); const base = { ...spec, word: W, kind: 'spell' };
  if (t === 'miss') { const q = ectMiss(W, S); if (q) return { ...base, ...q, ot: 'miss', sentence: s, warn: false }; t = ''; }
  const first = shuffle(misspell(W)).filter((x) => !S.has(x) && !ECT_REAL.has(x)).slice(0, 2); const rest = shuffle(ectMis(W)).filter((x) => !S.has(x) && !first.includes(x)); const o = [...first, ...rest].slice(0, 3); let ch = shuffle([W, ...o]); const ans = ch.indexOf(W); const re = new RegExp('\\b' + W + '\\b', 'i'); const m = t === 'right' ? null : re.exec(s);
  if (!m || (s.match(new RegExp('\\b' + W + '\\b', 'gi')) || []).length !== 1 || o.length < 3) return { ...base, ot: 'right', stem: 'Choose the correctly spelled word.', sentence: s, choices: ch.concat(['', '', '']).slice(0, 4), ans, warn: o.length < 3 };
  if (/^[A-Z]/.test(m[0])) ch = ch.map((x) => x[0].toUpperCase() + x.slice(1)); return { ...base, ot: 'sent', stem: s.replace(re, '____'), sentence: s, choices: ch, ans, warn: false };
}
function ectMiss(w, S) {
  const C0 = 'bcdfglmnprstv'; const ix = [...w].map((c, i) => (i && C0.includes(c) ? i : -1)).filter((i) => i > 0); const P = shuffle(ix.flatMap((i) => ix.filter((j) => j > i + 1).map((j) => [i, j]))); if (w.length < 6) return null;
  const put = (i, j, a, b) => w.slice(0, i) + a + w.slice(i + 1, j) + b + w.slice(j + 1);
  for (const [i, j] of P) {
    const a = w[i], b = w[j]; const X = shuffle([...C0].filter((c) => c !== a && c !== b)); const c = shuffle([[a, X[0]], [X[1], b], [X[2], X[0]], [X[1], X[3]], [b, X[2]]]).filter(([x, y]) => !(x === a && y === b) && !S.has(put(i, j, x, y)) && !ECT_NEAR.has(put(i, j, x, y))).slice(0, 3); if (c.length < 3) continue;
    const ok = `${a} - ${b}`; const choices = shuffle([ok, ...c.map((x) => x.join(' - '))]); if (ectDup(choices)) continue; return { stem: `The missing letters in (${put(i, j, '_', '_')}) are:`, choices, ans: choices.indexOf(ok) };
  }
  return null;
}
const ectSpT = (n) => { const t = Array(n).fill(''); if (n > 2) { const [a, b] = pick(t.map((_, i) => i).slice(1, -1), 2); t[a] = 'right'; t[b == null ? 0 : b] = 'miss'; } return t; };
async function ectSpells(L, types, ctx, p) {
  { const at = types.indexOf('miss'); const C1 = (w) => (String(w).slice(1).match(/[bcdfglmnprstv]/g) || []).length; if (at >= 0 && L.length > 1) { const ok = L.map((x, i) => [x, i]).filter(([x, i]) => x.target.length > 6 && C1(x.target) > 2 && types[i] !== 'right').map((x) => x[1]); if (ok.length && !ok.includes(at)) { types = types.slice(); types[at] = ''; types[pick(ok, 1)[0]] = 'miss'; } } }
  const r = await callSection('spelling', L, ctx, p); return L.map((s, i) => ectSpell((r.items || []).find((x) => enSame(x && x.word, s.target)) || (r.items || [])[i], s, types[i], p)); }
// الزمن لا يُسأل عنه إلا بقرينة في الجملة: «Lulwa ___ to the library» تقبل went وis going معًا
const ECT_PAST = new Set('went saw bought made took came ate drank wrote read gave got had did was were found left met ran sat slept spoke swam taught told thought wore won drove flew knew lost paid sent sold spent stood built began broke brought chose cut felt forgot grew heard held hurt kept put rode rang sang understood'.split(' '));
const ECT_CLUE = /\b(yesterday|ago|last|in \d{4}|now|nowadays|currently|moment|today|tonight|tomorrow|next|every|each|always|usually|often|sometimes|never|rarely|seldom|hardly|once|twice|times|since|for|lately|recently|already|yet|just|ever|before|when|while|as soon as|until|if|because|so|but|and|then|first|finally|look|listen|later|soon|this|these|those days|used|did|does|do|was|were|has|have|had|will|future|past|on \w+days?|promise|think|hope|sure|maybe|probably|plans?)\b|[?;:!]/i;
function ectTense(q) {
  if (!q || !Array.isArray(q.options)) return false; const st = String(q.stem || ''); if (ECT_CLUE.test(st.replace(/_{2,}/g, ' '))) return false;
  const ty = (o) => { o = String(o).toLowerCase().trim(); return /^(is|are|am) going to \w+/.test(o) || /^(will|'ll) \w+/.test(o) ? 'f' : /^(is|are|am) \w+ing$/.test(o) ? 'g' : /^(has|have) \w+/.test(o) ? 'p' : /^\w+ed$/.test(o) || ECT_PAST.has(o) ? 'd' : ''; };
  const T = q.options.map(ty); const a = T[q.ans]; if (!a) return T.filter(Boolean).length > 1; return T.some((t) => t && t !== a);
}
// القواعد بالمسار المعتاد ومراجعاته، وما بقي محلَّ شك يُستبدل بسؤال عن قاعدة أخرى من الوحدات نفسها بدل أن يصل للمعلم معلَّمًا
async function ectGram(L, units, ctx, p, onRev) {
  const go = (S) => callSection('grammar', S, ctx, p).then((r) => checkGrammar(S.map((s, i) => normGrammar((r.items || [])[i], s)), p, onRev)).then((R) => { R.forEach((q) => { if (!q.warn && ectTense(q)) { q.warn = true; q.why = 'تحقّق: لا قرينة في الجملة تحدّد الزمن، فقد يصحّ أكثر من خيار'; } }); return R; }); const out = await go(L);
  for (let k = 0; k < 2; k++) {
    const bad = out.map((x, i) => (x.warn ? i : -1)).filter((i) => i >= 0); if (!bad.length) break; const tg = new Set(out.filter((x) => x.warn).map((x) => x.target)); const cnt = (t) => out.filter((x) => x.target === t).length;
    const P = shuffle(units.flatMap((u) => u.grammar.filter((g) => !tg.has(g)).map((g) => ({ kind: 'mcq', unit: u.u, unitTitle: u.title, target: g, words: shuffle(u.vocab) })))).sort((x, y) => cnt(x.target) - cnt(y.target)).slice(0, bad.length); if (!P.length) break;
    try { const R = await go(P); R.forEach((x, j) => { if (!x.warn) out[bad[j]] = x; }); } catch { break; }
  }
  return out;
}
// وظائف التوليد الخاصة بالنموذج (القواعد بالمسار المعتاد ومراجعاته)
function ectJobs(jobs, ex, bp, units, av, onRev) {
  const p = ex.meta; jobs.grammar = () => ectGram(bp.grammar, units, av('grammar'), p, onRev).then((l) => { ex.grammar = l; });
  jobs.composition = () => ectComp(bp.composition, units, av('composition'), p).then((c) => { ex.composition = c; });
  jobs.reading = () => ectRead(bp.reading, units, av('reading'), p).then((r) => { ex.reading = r; });
  jobs.vocab = () => ectVocab(bp.vocab, units, av('vocab'), p).then((l) => { ex.vocab = l; });
  jobs.spelling = () => ectSpells(bp.spelling, ectSpT(bp.spelling.length), av('spelling'), p).then((l) => { ex.spelling = l; });
}
async function ectRegen(section, idx) {
  const p = EXAM.meta; const units = C[p.grade].units.filter((u) => p.units.includes(u.u)); const E0 = EXAM; const host = idx != null ? document.querySelector(`.it[data-sec="${section}"][data-i="${idx}"]`) : $('sec-' + section); rgBusy(host); GEN_META = p;
  const cl = ({ kind, sub, unit, unitTitle, target, words }) => ({ kind, ...(sub ? { sub } : {}), unit, unitTitle, target, words });
  try {
    const all = E0[section]; const bp = E0.bp || buildBlueprint(units, p); const usedW = new Set([...(E0.vocab || []).map((x) => x.target), ...(E0.spelling || []).map((x) => x.word)].map((x) => String(x).toLowerCase()));
    const swap = (s, ok) => { const L = shuffle(units.flatMap((u) => ECT_W(u).filter((w) => ok(w) && !usedW.has(w.toLowerCase())).map((w) => ({ ...s, unit: u.u, unitTitle: u.title, target: w, words: shuffle(u.vocab) })))); const same = L.filter((x) => x.unit === s.unit); const r = (same.length ? same : L)[0] || s; usedW.add(String(r.target).toLowerCase()); return r; };
    if (section === 'composition') E0.composition = await ectComp(all && all.target ? { kind: 'composition', unit: all.unit, unitTitle: all.unitTitle, target: all.target, words: all.words } : bp.composition, units, all && all.title ? { avoid: [all.title, ...(all.questions || [])] } : {}, p);
    else if (section === 'reading') E0.reading = await ectRead(all && all.target ? { kind: 'reading', unit: all.unit, unitTitle: all.unitTitle, target: all.target, words: all.words } : bp.reading, units, all && all.title ? { avoid: [all.title, String(all.passage || '').slice(0, 190)] } : {}, p);
    else {
      const src = (all && all.length ? all : bp[section]); const ix = idx == null ? src.map((_, i) => i) : [idx]; const avoid = { avoid: src.map((x) => String(x.stem || '').slice(0, 190)).filter(Boolean) }; let R;
      if (section === 'grammar') { const S = ix.map((i) => cl(src[i])); R = await ectGram(S, units, avoid, p); }
      else if (section === 'vocab') R = await ectVocab(ix.map((i) => swap(cl(src[i]), src[i].sub === 'mean' ? (w) => /^[a-z]{5,}$/.test(w) : () => true)), units, avoid, p);
      else R = await ectSpells(ix.map((i) => swap({ ...cl(src[i]), kind: 'spell' }, ectSpW)), idx == null ? ectSpT(ix.length) : [src[idx].ot === 'sent' ? '' : src[idx].ot || ''], avoid, p);
      if (idx == null) E0[section] = R; else E0[section][idx] = R[0];
    }
    GEN_META = null; patApply(E0, true); saveDraft(); if (EXAM === E0) renderEditor();
  } catch (e) { GEN_META = null; toast(e.message); if (host) host.classList.remove('busy'); }
}
// ---------- الورقة ----------
const ECT_MK = [8, 9, 9, 9, 5];
const ECT_RUB = [['Ideas and Coherence', 3, 'Presents relevant, clear ideas that are logically connected and address the topic.'], ['Vocabulary and Language Accuracy', 3, 'Uses appropriate vocabulary with generally correct grammar.'], ['Punctuation and Capitalization', 1, 'Uses punctuation marks and capital letters correctly.'], ['Spelling', 1, 'Spells words correctly.']];
const ECT_Q = [['Guided Composition', '(Ideas: 3 Marks. - Structure: 3 Marks. - Spelling: 1 Mark. - Punctuation: 1 Mark.)'], ['Reading Comprehension', '(1 point each)'], ['Grammar', '(½ point each)'], ['Vocabulary', '(½ point each)'], ['Orthography', '(½ point each)']];
const ectTime = (t) => { t = String(t || '').trim(); if (hasAr(t)) return t; const m = /^([\d.]+)\s*(h|m)/i.exec(t); if (!m) return ARD(t) || '١:٣٠'; const n = Math.round(+m[1] * (/h/i.test(m[2]) ? 60 : 1)); return ARD(`${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`); };
function ectInfo(m, ka) {
  const y = String(m.year || '').trim().replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)); const yr = /^\d{4}$/.test(y) ? `${ARD(y)} - ${ARD(+y + 1)}` : ARD(y); const r = String(mDir(m)).replace(/^إدارة التعليم في /, '');
  const dir = /\.{4}/.test(r) ? 'الإدارة العامة للتعليم ..................' : /^محافظة /.test(r) ? 'إدارة التعليم ب' + r : /^منطقة /.test(r) ? 'الإدارة العامة للتعليم ب' + r : /^ال/.test(r) ? 'الإدارة العامة للتعليم ب' + r : 'الإدارة العامة للتعليم ' + r;
  return { rows: [['المادة', 'اللغة الإنجليزية'], ['الصف', '٣ م'], ['الزمن', ectTime(m.time)], ['التاريخ', '']], dir, school: String(m.school || '').replace(/^مدرسة\s+/, ''), t: `${ka ? 'نموذج إجابة' : 'أسئلة'} اختبار نهاية الفصل الدراسي ${m.term === '2' ? 'الثاني' : 'الأول'} (${roundAr(m)}) للعام الدراسي ${yr}هـ`, l: showForm(m) ? (m.form || 'A') + '-' : '' };
}
function ectHeaderHTML(m, ka) {
  if (coverAny()) return ka ? `<div class="ectk">نموذج إجابة</div>` : coverHTML(); const I = ectInfo(m, ka); const r = (i) => `<td>${I.rows[i][0]}</td><td>${esc(I.rows[i][1])}</td>`; const A = (n) => ARD(n);
  return `<table class="cth eh"><colgroup><col style="width:16%"><col style="width:16%"><col style="width:37%"><col style="width:17%"><col style="width:14%"></colgroup><tr>${r(0)}<td class="c" rowspan="4"><div>المملكة العربية السعودية</div><div>وزارة التعليم</div><div>${esc(I.dir)}</div><div>اسم المدرسة: ${I.school ? esc(I.school) : ''}</div>${I.school ? '' : '<div class="dt">........................................</div>'}</td><td class="lg" colspan="2" rowspan="3"><img src="${LOGO}" alt=""></td></tr><tr>${r(1)}</tr><tr>${r(2)}</tr><tr>${r(3)}<td>عدد الصفحات</td><td class="ctpg">${A(4)}</td></tr><tr><td colspan="5" class="tt${ka ? ' r' : ''}"><span dir="rtl">${I.l ? `<bdi dir="ltr">${I.l}</bdi> ` : ''}${I.t}</span></td></tr></table>
  <table class="cth eh nm"><tr><td style="width:16%">اسم الطالب/ة</td><td></td><td style="width:9%">اللجنة</td><td style="width:9%"></td><td style="width:13%">رقم الجلوس</td><td style="width:15%"></td></tr></table>
  <table class="cth eh sc"><colgroup>${[13, 8, 7, 21, 18, 16, 17].map((w) => `<col style="width:${w}%">`).join('')}</colgroup><tr><td>السؤال</td><td colspan="2">الدرجة رقماً</td><td>الدرجة كتابة</td><td>المصحح/ة</td><td>المراجع/ة</td><td>المدقق/ة</td></tr>${ECT_MK.map((k, i) => `<tr><td>السـ(${A(i + 1)})ـؤال</td><td>(${k})</td><td></td><td></td><td></td><td></td><td></td></tr>`).join('')}<tr><td>المجموع</td><td>40</td><td></td><td></td><td colspan="3"></td></tr></table>`;
}
const ectGap = (t) => String(t || '').replace(/_{2,}/g, '______');
const ectSt = (t) => { t = ectGap(t); return t; };
// أعمدة الخيارات: أربعة متساوية، أو بنسبة أطوالها، أو سطران للطويلة
function ectCols(o) { const L = o.map((x) => String(x).length + 4); const mx = Math.max(...L); if (mx <= 25) return [[25, 25, 25, 25]]; const s = L.reduce((a, b) => a + b, 0); if (s <= 94) return [L.map((x) => Math.round(x / s * 1000) / 10)]; return [[50, 50], [50, 50]]; }
const ectLoad = (q, bold) => Math.max(1, Math.ceil(String(q.stem || '').length / 92)) + ectCols(q.options || q.choices).length + (bold ? 0 : 0);
// توزيع الصفحات كما في الورقة: ٢ القراءة وأول القواعد · ٣ بقيتها وأول المفردات · ٤ بقيتها والإملاء
function ectSplit(f) {
  const s = (l) => l.reduce((a, q) => a + ectLoad(q), 0); const r = f.reading || { mcq: [], passage: '' }; const G = f.grammar, V = f.vocab; const p2 = 5 + Math.ceil(String(r.passage).length / 92) + s(r.mcq) + 3.5; const q5 = 3.5 + s(f.spelling) + 4; let best = null;
  for (let a = 4; a <= G.length; a++) for (let b = 3; b <= V.length; b++) { const L = [p2 + s(G.slice(0, a)), s(G.slice(a)) + 3.5 + s(V.slice(0, b)), s(V.slice(b)) + q5]; const c = L.reduce((x, y) => x + Math.max(0, y - 52) ** 2 * 50, 0) + Math.abs(a - 10) + Math.abs(b - 13); if (!best || c < best.c) best = { c, a, b, L }; }
  return best || { a: G.length, b: V.length, L: [50, 50, 50] };
}
const ectBox = (i) => `<table class="emb"><tr><td><i></i>${ECT_MK[i]}</td></tr></table>`;
const ectHd = (i) => `<div class="eq${i ? '' : ' f'}">${i ? ectBox(i) : ''}<b>Question (${i + 1}): <u>${ECT_Q[i][0]}</u></b> <b class="pt${i ? '' : ' s'}">${ECT_Q[i][1]}</b></div>${i ? '' : ectBox(0)}`;
function ectQ(q, i, ka) { const o = q.options || q.choices; const C0 = ectCols(o); let k = 0; return `<div class="ei"><div class="s">${i + 1}. ${esc(ectSt(q.stem))}</div>${C0.map((W) => `<table class="eo"><tr>${W.map((w) => { const j = k++; return `<td style="width:${w}%"><span class="${ka && q.ans === j ? 'ok' : ''}">${'abcd'[j]}. ${esc(o[j])}</span></td>`; }).join('')}</tr></table>`).join('')}</div>`; }
function ectBody(ka) {
  const f = EXAM; const m = f.meta; const c = f.composition || { questions: [], title: '' }; const r = f.reading || { mcq: [], passage: '', title: '' }; const S = ectSplit(f); const L = (l, a, b) => l.slice(a, b).map((q, i) => ectQ(q, i + a, ka)).join(''); const cut = '<div class="ect-cut"></div>'; const ab = '<div class="en1">-&nbsp;&nbsp; Choose the correct answer a, b, c, or d.</div>'; const ab2 = '<div class="en1">-&nbsp;&nbsp; Choose the correct answer (a, b, c, or d).</div>';
  const rub = `<div class="erb">Grading Rubric</div><table class="erub"><tr><th style="width:7%">#</th><th style="width:28%">Criterion</th><th style="width:11%">Marks</th><th>Descriptor</th></tr>${ECT_RUB.map((x, i) => `<tr><td class="n">${i + 1}</td><td>${x[0]}</td><td class="n">${x[1]}</td><td>${x[2]}</td></tr>`).join('')}</table>${c.model ? `<div class="emod"><b>A sample answer:</b> ${esc(c.model)}</div>` : ''}`;
  const P = [`${ectHd(0)}<div class="ecw1">Write a paragraph (about 60 words), " <b>${esc(c.title)}</b>". ${esc(c.instructions || 'Use the guide points below:')}</div><ul class="egp">${(c.questions || []).filter(Boolean).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${ka ? rub : `<div class="ett">${esc(c.title)}</div>${'<div class="edl"></div>'.repeat(18)}`}`,
    `${ectHd(1)}<div class="en1">-&nbsp;&nbsp; Read the passage then answer the questions that follow:</div><div class="ett">${esc(r.title)}</div><div class="eps">${passageParas(r).map(esc).join(' ')}</div>${ab}${L(r.mcq, 0, 99)}${cut}${ectHd(2)}${ab}${L(f.grammar, 0, S.a)}`,
    `${L(f.grammar, S.a, 99)}${cut}${ectHd(3)}${ab2}${L(f.vocab, 0, S.b)}`, `${L(f.vocab, S.b, 99)}${cut}${ectHd(4)}${ab2}${L(f.spelling, 0, 99)}<div class="eend"><div dir="rtl">( انتهت الأسئلة )</div><div dir="rtl">مع تمنياتنا لكم بالتوفيق والنجاح</div>${ka ? '' : '<div>Wishing you all the best.</div>'}</div>`];
  return `<div class="ctw ecw${ka ? ' ka' : ''}" dir="rtl">${ectHeaderHTML(m, ka)}${P.map((x, i) => `${i ? '<div class="keypage pgb"></div>' : ''}<div class="azp ecp" dir="ltr"${i ? '' : ' data-p="1"'}>${x}</div>`).join('')}</div>`;
}
// سهم «Turn the page» وتذييل الصفحة
const ECT_AR = 'M3 7 C11 1 21 4 21 11.5 C21 17 16 19.3 11 18.6 L11.2 21.6 L4.5 16.8 L11.6 12.8 L11.4 15.6 C14.8 16 18 14.9 18 11.5 C18 7 10.5 5.2 3 7 Z';
const ectFootHTML = (no, n) => `<div style="position:absolute;bottom:${CT_FR.b + 3}mm;left:0;right:0;text-align:center;font:14px Calibri,Carlito,Arial,sans-serif;direction:ltr;z-index:3">Page <b>${no}</b> of <b>${n}</b></div>${no < n ? `<div style="position:absolute;bottom:${CT_FR.b + 3}mm;right:${CT_FR.x + 5}mm;display:flex;gap:7px;align-items:center;font:12px Calibri,Carlito,Arial,sans-serif;direction:ltr;z-index:3"><span>Turn the page</span><svg width="27" height="27" viewBox="0 0 24 24" style="margin:-6px 0"><path d="${ECT_AR}" fill="#fff" stroke="#000" stroke-width="1"/></svg></div>` : ''}`;
function ectFootCanvas(cx, k, no, n, PW, PH) {
  const y = PH - (CT_FR.b + 5) * k; cx.direction = 'ltr'; cx.textBaseline = 'middle'; cx.textAlign = 'left'; const F = (b) => `${b ? 'bold ' : ''}${3.7 * k}px Calibri, Carlito, Arial, sans-serif`; const T = [['Page ', 0], [no, 1], [' of ', 0], [n, 1]]; let w = 0; T.forEach(([t, b]) => { cx.font = F(b); w += cx.measureText(t).width; }); let x = (PW - w) / 2; T.forEach(([t, b]) => { cx.font = F(b); cx.fillText(t, x, y); x += cx.measureText(t).width; });
  if (no < n) { const s = 7 * k; const ax = PW - (CT_FR.x + 5) * k - s; cx.save(); cx.translate(ax, y - s / 2); cx.scale(s / 24, s / 24); cx.lineWidth = 1; cx.stroke(new Path2D(ECT_AR)); cx.restore(); cx.font = `${3.1 * k}px Calibri, Carlito, Arial, sans-serif`; cx.textAlign = 'right'; cx.fillText('Turn the page', ax - 1.8 * k, y); }
}
// ---------- الواجهة ----------
function ectUI(tb) { const b = tb && tb.querySelector('[data-v=ect]'); if (!b) return; b.hidden = $('grade').value !== 'sg3'; if (b.hidden) b.classList.remove('on'); }
function ectHintUI() { if (!isEct(prefs())) return; $('cmodeBox').hidden = true; $('tmplHint').textContent = 'كالورقة المركزية للثالث المتوسط في أربع صفحات (٤٠ درجة): تعبير موجّه ٨ · قراءة ٩ (٩ أسئلة اختيار) · قواعد ٩ (١٨ سؤالًا) · مفردات ٩ (١٨ سؤالًا) · إملاء ٥ (١٠ أسئلة). كلها اختيار من أربعة عدا التعبير، ونموذج الإجابة بالأحمر ومعه جدول تصحيح التعبير.'; }
// ---------- Word ----------
function ectDocx(D, ka) { // يعيد { a: الصفحات ١–٣، b: الصفحة ٤ }
  const f = EXAM; const m = f.meta; const CEN = D.AlignmentType.CENTER; const LW = 10500; const nb = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' }; const sb = { style: D.BorderStyle.SINGLE, size: 8, color: '000000' }; const db = { style: D.BorderStyle.DOUBLE, size: 6, color: '000000' }; const RED = 'C00000'; const Z = { s: 24, g: 20 };
  const T = (t, o = {}) => new D.TextRun({ text: String(t ?? ''), font: o.ar ? 'Arial' : 'Times New Roman', size: o.size || Z.s, sizeComplexScript: o.size || Z.s, bold: !!o.b, boldComplexScript: !!o.b, color: o.red ? RED : undefined, underline: o.u ? { type: 'single' } : undefined, rightToLeft: !!o.ar }); const P = (ch, o = {}) => new D.Paragraph({ bidirectional: !!o.ar, alignment: o.c ? CEN : undefined, keepNext: !!o.keep, keepLines: true, spacing: { before: o.before || 0, after: o.after || 0 }, tabStops: o.tabs, border: o.border, indent: o.indent, bullet: o.bullet, pageBreakBefore: !!o.pb, children: Array.isArray(ch) ? ch : [T(ch, o)] });
  const C0 = (t, o = {}) => new D.TableCell({ children: Array.isArray(t) ? t : [P(t, { ar: 1, c: 1, size: o.size || 21, red: o.red, b: o.b })], columnSpan: o.span, rowSpan: o.rows, verticalAlign: D.VerticalAlign.CENTER, borders: o.borders, shading: o.fill ? { type: D.ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined, margins: { top: o.pd ?? 30, bottom: o.pd ?? 30, left: 60, right: 60 } }); const R = (cells, h) => new D.TableRow({ children: cells, cantSplit: true, height: h ? { value: h, rule: D.HeightRule.ATLEAST } : undefined });
  const Tb = (cols, rows, o = {}) => new D.Table({ visuallyRightToLeft: !!o.ar, alignment: o.al, layout: D.TableLayoutType.FIXED, width: { size: cols.reduce((a, b) => a + b, 0), type: D.WidthType.DXA }, columnWidths: cols, borders: o.dbl ? { top: db, bottom: db, left: db, right: db, insideHorizontal: sb, insideVertical: sb } : { top: sb, bottom: sb, left: sb, right: sb, insideHorizontal: sb, insideVertical: sb }, rows, float: o.float }); const gap = (h = 60) => new D.Paragraph({ spacing: { before: 0, after: 0, line: h, lineRule: D.LineRuleType.EXACT }, children: [] });
  const k = []; const S = ectSplit(f); const fz = (L) => Math.min(24, Math.floor(2 * 742 / (L * 1.155))); const fg = (L, n) => { const sl = 715 - L * 1.155 * fz(L) / 2; return Math.max(10, Math.min(130, Math.round(sl * 20 / Math.max(1, n)))); }; const A = (n) => ARD(n);
  if (coverAny()) { if (!ka) coverDocx(D, k); else k.push(P('نموذج إجابة', { ar: 1, c: 1, b: 1, red: 1, size: 30 })); } else {
    const I = ectInfo(m, ka); const r = (i) => [C0(I.rows[i][0]), C0(I.rows[i][1])]; const mid = ['المملكة العربية السعودية', 'وزارة التعليم', I.dir, 'اسم المدرسة: ' + I.school, ...(I.school ? [] : ['........................................'])].map((t) => P(t, { ar: 1, c: 1, size: 21 }));
    k.push(Tb([1650, 1650, 4000, 1500, 1700], [R([...r(0), C0(mid, { rows: 4 }), C0([new D.Paragraph({ alignment: CEN, children: [docxImgRun(D, LOGO, 122, 65)] })], { rows: 3, span: 2 })], 400), R(r(1), 400), R(r(2), 400), R([...r(3), C0('عدد الصفحات'), C0(A(4))], 400), R([C0([P([...(I.l ? [T(I.l, { size: 23, red: ka })] : []), T(I.t, { ar: 1, size: 23, red: ka })], { ar: 1, c: 1 })], { span: 5 })], 400)], { ar: 1, dbl: 1 })); k.push(gap(20));
    k.push(Tb([1650, 4100, 950, 950, 1350, 1500], [R([C0('اسم الطالب/ة'), C0(''), C0('اللجنة'), C0(''), C0('رقم الجلوس'), C0('')], 400)], { ar: 1, dbl: 1 })); k.push(gap(70));
    k.push(Tb([1350, 850, 750, 2200, 1900, 1650, 1800], [R([C0('السؤال'), C0('الدرجة رقماً', { span: 2 }), C0('الدرجة كتابة'), C0('المصحح/ة'), C0('المراجع/ة'), C0('المدقق/ة')]), ...ECT_MK.map((x, i) => R([C0(`السـ(${A(i + 1)})ـؤال`), C0(`(${x})`), ...[1, 2, 3, 4, 5].map(() => C0(''))])), R([C0('المجموع'), C0('40'), C0(''), C0(''), C0('', { span: 3 })])], { ar: 1, dbl: 1 }));
  }
  const box = (i) => Tb([900], [R([new D.TableCell({ verticalAlign: D.VerticalAlign.CENTER, margins: { top: 20, bottom: 20, left: 60, right: 60 }, children: [P('', { size: 16 }), new D.Paragraph({ alignment: CEN, indent: { left: 180, right: 180 }, border: { bottom: { style: D.BorderStyle.SINGLE, size: 6, color: '000000', space: 1 } }, children: [T('', { size: 8 })] }), P(String(ECT_MK[i]), { c: 1, b: 1, size: 24 })] })])], { float: { horizontalAnchor: D.TableAnchorType.MARGIN, relativeHorizontalPosition: D.RelativeHorizontalPosition.RIGHT, verticalAnchor: D.TableAnchorType.TEXT, absoluteVerticalPosition: 60, leftFromText: 120, rightFromText: 0, overlap: D.OverlapType.NEVER } });
  const hd = (i, o = {}) => { if (i) K.push(box(i)); K.push(P([T(`Question (${i + 1}): `, { b: 1 }), T(ECT_Q[i][0], { b: 1, u: 1 }), T((i ? '            ' : '   ') + ECT_Q[i][1], { b: 1, size: i ? Z.s : Math.round(Z.s * 0.78) })], { keep: 1, before: 80, after: 60, ...o })); if (!i) K.push(box(0)); }; const nl = (t) => K.push(P(`-   ${t}`, { keep: 1, indent: { left: 360 } }));
  const item = (q, i) => { const o = q.options || q.choices; const C1 = ectCols(o); let j = 0; K.push(P(`${i + 1}. ${ectSt(q.stem)}`, { b: 1, keep: 1 })); C1.forEach((W, z) => { let x = 0; const tabs = W.slice(0, -1).map((w) => { x += w; return { type: D.TabStopType.LEFT, position: Math.round(x / 100 * LW) }; }); const ch = []; W.forEach((_, n) => { const ok = ka && q.ans === j; if (n) ch.push(new D.TextRun({ children: [new D.Tab()] })); ch.push(T(`${'abcd'[j]}. ${o[j]}`, { red: ok, b: ok, u: ok })); j++; }); K.push(P(ch, { tabs, keep: z < C1.length - 1, after: z < C1.length - 1 ? 0 : Z.g })); }); }; const cut = () => K.push(P('', { size: 8, after: 60, border: { bottom: { style: D.BorderStyle.DASHED, size: 8, color: '000000', space: 1 } } })); let K = k;
  const c = f.composition || { title: '', questions: [] }; const r = f.reading || { title: '', passage: '', mcq: [] }; K.push(gap(60)); hd(0);
  K.push(P([T('Write a paragraph (about 60 words), " '), T(c.title, { b: 1 }), T(`". ${c.instructions || 'Use the guide points below:'}`)], { indent: { firstLine: 360 } })); (c.questions || []).filter(Boolean).forEach((x) => K.push(P(`•  ${x}`, { indent: { left: 240 } })));
  if (ka) {
    K.push(P('Grading Rubric', { c: 1, b: 1, red: 1, size: 30, before: 160, after: 80 })); const w = [700, 2700, 1100, 5000]; const X = (t, o = {}) => C0([P(t, { b: o.b, red: !o.b, c: o.c, size: 23 })], { fill: o.fill, pd: 60 });
    K.push(Tb(w, [R(['#', 'Criterion', 'Marks', 'Descriptor'].map((t) => X(t, { b: 1, c: 1, fill: 'EEECE1' }))), ...ECT_RUB.map((x, i) => R([X(String(i + 1), { c: 1 }), X(x[0]), X(String(x[1]), { c: 1 }), X(x[2])]))], { al: CEN })); if (c.model) K.push(P([T('A sample answer: ', { b: 1, red: 1 }), T(c.model, { red: 1 })], { before: 160 }));
  } else { K.push(P(c.title, { c: 1, b: 1, before: 60 })); const n = Math.max(10, (coverAny() ? 26 : 15) - Math.max(0, (c.questions || []).length - 4)); for (let i = 0; i < n; i++) K.push(new D.Paragraph({ spacing: { before: 150, after: 0 }, tabStops: [{ type: D.TabStopType.RIGHT, position: LW, leader: D.LeaderType.DOT }], children: [new D.TextRun({ children: [new D.Tab()], size: 18, font: 'Times New Roman' })] })); }
  const nx = (L, n) => { Z.s = fz(L); Z.g = fg(L, n); K.push(new D.Paragraph({ pageBreakBefore: true, spacing: { before: 0, after: 0, line: 20, lineRule: D.LineRuleType.EXACT }, children: [] })); };
  nx(S.L[0], r.mcq.length + S.a); hd(1, { before: 0 }); nl('Read the passage then answer the questions that follow:'); K.push(P(r.title, { c: 1, b: 1, keep: 1 })); K.push(P(passageParas(r).join(' '), { b: 1, after: 40 })); nl('Choose the correct answer a, b, c, or d.'); r.mcq.forEach(item); cut(); hd(2); nl('Choose the correct answer a, b, c, or d.'); f.grammar.slice(0, S.a).forEach(item);
  nx(S.L[1], f.grammar.length - S.a + S.b); f.grammar.slice(S.a).forEach((q, i) => item(q, i + S.a)); cut(); hd(3); nl('Choose the correct answer (a, b, c, or d).'); f.vocab.slice(0, S.b).forEach(item);
  const b = []; K = b; Z.s = fz(S.L[2]); Z.g = fg(S.L[2], f.vocab.length - S.b + f.spelling.length); f.vocab.slice(S.b).forEach((q, i) => item(q, i + S.b)); cut(); hd(4); nl('Choose the correct answer (a, b, c, or d).'); f.spelling.forEach(item);
  b.push(P('( انتهت الأسئلة )', { ar: 1, c: 1, before: 240, size: 22 }), P('مع تمنياتنا لكم بالتوفيق والنجاح', { ar: 1, c: 1, size: 22 })); if (!ka) b.push(P('Wishing you all the best.', { c: 1, size: 22 })); return { a: k, b };
}
async function ectExportDOCX() {
  busyBtns(true);
  try {
    if (!window.docx) await loadScript('https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js'); const D = gzDocx(null); await bwPrep(); const bd = { style: D.BorderStyle.DOUBLE, size: 6, color: '000000', space: 20 }; const ar = mCanvasPNG(27, 27, (cx) => { cx.scale(27 / 24, 27 / 24); cx.lineWidth = 1; cx.strokeStyle = '#000'; cx.stroke(new Path2D(ECT_AR)); });
    const X = (t, o = {}) => new D.TextRun({ ...(typeof t === 'string' ? { text: t } : { children: t }), font: 'Calibri', size: 22, ...o }); const foot = (more) => new D.Footer({ children: [new D.Paragraph({ tabStops: [{ type: D.TabStopType.CENTER, position: 5250 }, { type: D.TabStopType.RIGHT, position: 10400 }], children: [X([new D.Tab(), 'Page ']), X([D.PageNumber.CURRENT], { bold: true }), X(' of '), X('4', { bold: true }), ...(more ? [X([new D.Tab(), 'Turn the page  '], { size: 18 }), new D.ImageRun({ data: ar.data, transformation: { width: 22, height: 22 } })] : [])] })] }); const none = new D.Footer({ children: [new D.Paragraph({ children: [] })] });
    const sections = exportParts().flatMap((pt) => { const cv = coverOn() && !pt.ka; const Y = withForm(pt.f, () => ectDocx(D, pt.ka)); const pg = (c, st) => ({ size: { width: 11906, height: 16838 }, margin: { top: 640, bottom: 900, left: 700, right: 700, footer: 480 }, borders: { pageBorders: { display: c ? 'notFirstPage' : 'allPages', offsetFrom: 'page' }, pageBorderTop: bd, pageBorderBottom: bd, pageBorderLeft: bd, pageBorderRight: bd }, ...(st ? { pageNumbers: { start: c ? 0 : 1 } } : {}) }); return [{ properties: { titlePage: cv, page: pg(cv, 1) }, footers: { default: foot(true), first: cv ? none : undefined }, children: Y.a }, { properties: { page: pg(false) }, footers: { default: foot(false) }, children: Y.b }]; });
    const blob = await D.Packer.toBlob(new D.Document({ sections })); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = pdfLabel(fileBase()) + '.docx'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('تم تنزيل ملف Word.');
  } catch (e) { console.error(e); toast('تعذّر إنشاء ملف Word.'); } finally { busyBtns(false); }
}
{ const st = document.createElement('style'); st.textContent = `
.msheet .ecw table.eh{border:4px double #000}.msheet .ecw table.eh td{font-family:Calibri,Carlito,Arial,sans-serif;font-weight:400;font-size:11.5pt;height:29px;padding:1px 4px;text-align:center}.msheet .ecw table.eh td.c div{line-height:1.55;font-size:10.5pt;white-space:nowrap}.msheet .ecw table.eh td.c .dt{line-height:1}.msheet .ecw table.eh td.lg img{height:70px}.msheet .ecw table.eh td.tt{font-size:12.5pt}.msheet .ecw td.tt.r{color:#c00}.msheet .ecw table.eh.nm{margin-top:-4px}.msheet .ecw table.eh.nm td{height:32px}.msheet .ecw table.eh.sc{margin-top:8px}.msheet .ecw table.eh.sc td{height:23px}
.msheet .ectk{text-align:center;color:#c00;font-weight:700;font-size:15pt;margin-bottom:6px}
.msheet .ecw .ecp{--g:.5;font-family:'Times New Roman',Tinos,'Liberation Serif',Times,serif;font-size:12pt;line-height:calc(1.16em + var(--g)*.12em);text-align:left;direction:ltr}
.msheet .ecw .eq{margin:calc(3px + var(--g)*4px) 0 calc(2px + var(--g)*5px)}.msheet .ecw .eq.f{white-space:nowrap}.msheet .ecw .eq .pt{margin-left:5em}.msheet .ecw .eq .pt.s{margin-left:.8em;font-size:.76em}
.msheet .ecw table.emb{float:right;width:66px;border-collapse:collapse;margin:0 0 4px 10px}.msheet .ecw table.emb td{border:1.4px solid #000;height:50px;text-align:center;vertical-align:bottom;font:700 13pt/1.25 Calibri,Carlito,Arial,sans-serif;padding:0 4px 1px}.msheet .ecw table.emb i{display:block;border-bottom:1.1px solid #000;margin:0 11px 1px}
.msheet .ecw .ecw1{text-indent:1.6em}.msheet .ecw ul.egp{margin:1px 0;padding:0 0 0 1.1em;list-style:disc}.msheet .ecw ul.egp li{margin:0;padding:0}.msheet .ecw .ett{text-align:center;font-weight:700}.msheet .ecw .edl{height:calc(1.05em + var(--g)*.75em);border-bottom:1.5px dotted #222}
.msheet .ecw .en1{padding-left:1.7em}.msheet .ecw .eps{font-weight:700;margin-bottom:calc(2px + var(--g)*3px)}.msheet .ecw .ei{margin-bottom:calc(var(--g)*3px)}.msheet .ecw .ei .s{font-weight:700}
.msheet .ecw table.eo{width:100%;border-collapse:collapse;table-layout:fixed;direction:ltr}.msheet .ecw table.eo td{border:0!important;padding:0 6px 0 0;text-align:left;vertical-align:top;font-size:1em;line-height:inherit}.msheet .ecw table.eo .ok{color:#c00;font-weight:700;text-decoration:underline;text-underline-offset:2px}
.msheet .ecw .ect-cut{border-top:1.5px dashed #222;margin:calc(4px + var(--g)*5px) 0;clear:both}.msheet .ecw .eend{text-align:center;margin-top:calc(8px + var(--g)*14px);font-family:Calibri,Carlito,Arial,sans-serif}
.msheet .ecw .erb{text-align:center;color:#c00;font-weight:700;font-size:1.3em;margin:18px 0 8px}.msheet .ecw table.erub{width:92%;margin:0 auto;border-collapse:collapse;direction:ltr}.msheet .ecw table.erub td,.msheet .ecw table.erub th{border:1.2px solid #000;padding:7px 8px;text-align:left;font-weight:400;color:#c00;vertical-align:middle;width:auto}.msheet .ecw table.erub th{background:#eeece1;color:#000;font-weight:700;text-align:center}.msheet .ecw table.erub td.n{text-align:center}.msheet .ecw .emod{color:#c00;margin:16px 4% 0;line-height:1.5}`; document.head.appendChild(st); }

// ===== ExamDrive: فحوص البرنامج على ما يكتبه الذكاء الاصطناعي (بعد قراءة الكتاب) =====
const XQ = {};
(() => {
  const words = (s) => String(s || '').replace(/<[^<>]*>/g, ' ').toLowerCase().replace(/[’`]/g, "'").match(/[a-z']+/g) || [];
  const isBlank = /_{2,}/;
  XQ.words = words;

  // ١) جمل الكتاب: كل جملة في صفحات القواعد (شرحًا أو مثالًا) لا تصير سؤالًا ولو بُدّل فيها حرف
  XQ.sentences = (pts) => {
    const out = new Map();
    for (const p of pts) for (const t of [...(p.ex || []), ...(p.bx || []), ...(p.rule || [])]) for (const s of String(t).replace(/\b[A-Z]: /g, '').split(/(?<=[.?!])\s+|\s\/\s/)) { const w = words(s.replace(/\((?:not|to|be \+?)\)/gi, ' ')); if (w.length >= 4) out.set(w.join(' '), w); }
    return [...out.values()];
  };
  const lcs = (a, b) => { let r = new Array(b.length + 1).fill(0); for (const x of a) { const n = [0]; for (let j = 0; j < b.length; j++) n[j + 1] = x === b[j] ? r[j] + 1 : Math.max(r[j + 1], n[j]); r = n; } return r[b.length]; };
  XQ.copied = (texts, book) => {
    for (const t of texts) { const w = words(t); if (w.length < 4) continue; for (const b of book) { const m = Math.max(w.length, b.length); if (Math.min(w.length, b.length) < m * 0.7) continue; const k = lcs(w, b); if (m <= 5 ? k === m : k >= m * 0.8) return b.join(' '); } }
    return '';
  };
  // نصوص الفقرة كما يراها الطالب وكما تصير بعد الحل
  XQ.texts = (x) => (x.options ? [String(x.stem || '').replace(isBlank, x.answer || '')] : [String(x.sentence || '').replace(isBlank, String(x.answer || '').split(' / ')[0]).replace(/\([^()]*\)/g, ' '), x.answer]);

  // ٢) خياران صحيحان بحسب قواعد الكتاب نفسها
  const TIME = /\b(every|always|usually|often|sometimes|never|rarely|seldom|now|right now|today|tonight|currently|these days|this (?:week|month|year|term)|yesterday|ago|last|in \d{4}|when|while|before|after|already|yet|since|for (?:\d+|two|three|four|five|many)|so far|tomorrow|next|later|once|at the moment|used to|but|because|if)\b/i;
  const NOW = /^(do|does|don't|doesn't|is|are|isn't|aren't|am|has|have|hasn't|haven't)$/; const PAST = /^(did|didn't|was|were|wasn't|weren't|had|hadn't)$/;
  const MODALQ = /^(can|could|would|will)$/;
  XQ.TENSE = /^(Auxiliary Verbs|Simple Present Tense|Simple Past Tense)/;
  // الدليل الواجب في الجملة لقواعد لا يحسمها إلا السياق
  XQ.hint = (t) => (XQ.TENSE.test(t) ? 'the sentence MUST contain a clear time word (every day, usually, yesterday, last week…)' : t === 'Articles' ? 'a/an with a job after "is" (My uncle is ____ …), OR "the" with a one-of-a-kind thing or a sea/desert/river name' : t === 'Position of Adjectives' ? 'all options are the SAME words in different orders (a very old house / a house very old)' : t === 'Past Participles as Adjectives' ? 'first say what happened, then the adjective: He dropped his phone. He can\'t use the ____ phone' : t === 'Direct and Indirect Objects' ? 'all options are the SAME words in different orders (it to me / me it / to me it)' : /^Comparative/.test(t) ? '"… is ____ than …" or "the ____ … in/of …"' : '');
  XQ.DO = 'the student must correct, rewrite, join, complete or make a question; NEVER "identify"';
  XQ.twoRight = (x, title) => {
    if (!x || !Array.isArray(x.options)) return ''; const st = String(x.stem || ''); const a = String(x.answer || '').toLowerCase().trim(); const os = x.options.map((o) => String(o).toLowerCase().trim()).filter((o) => o !== a); const plain = st.replace(isBlank, ' ');
    const after = (st.split(isBlank)[1] || '').trim(); const q = /\?/.test(st);
    if (/^(do|does|did)$/.test(a) && !q && !/^not\b/i.test(after) && !/^[.,!]|^$/.test(after) && !/\b(yes|no),/i.test(st)) return 'do في جملة مثبتة ليست من قاعدة الكتاب';
    if (!TIME.test(plain) && ((NOW.test(a) && os.some((o) => PAST.test(o))) || (PAST.test(a) && os.some((o) => NOW.test(o)))) && !(q && /\b(yes|no),/i.test(st))) { const num = (w) => (/^(is|was|has|does|isn't|wasn't|hasn't|doesn't)$/.test(w) ? 's' : /^(are|were|have|do|aren't|weren't|haven't|don't)$/.test(w) ? 'p' : ''); if (os.some((o) => (NOW.test(a) ? PAST : NOW).test(o) && (!num(o) || !num(a) || num(o) === num(a)))) return 'لا دليل على الزمن في الجملة'; }
    { const v = XQ.adv2(x); if (v) return v; }
    if (/^Conditional/.test(title || '') && /\bif\b/i.test(st) && !/\b(will|won't|'ll)\b/i.test(st)) { // spoils / will spoil: كلاهما صحيح في الشرط
      const L = x.options.map((o) => String(o).toLowerCase().trim()); const fu = L.filter((o) => /^(will|won't|can|may|might|should)\b/.test(o)); const inMain = !/\bif\b[^,]*$/i.test(st.split(isBlank)[0]);
      if (inMain && fu.some((f) => { const v = f.replace(/^\S+\s+(not\s+)?/, ''); return L.some((o) => o === v + 's' || o === v + 'es' || o === v.replace(/y$/, 'ies') || (o === v && L.includes(a) && (a === o || a === f) && /\b(you|we|they|I)\s*$/i.test(st.split(isBlank)[0]))); })) return 'المضارع وwill كلاهما صحيح في جواب الشرط';
    }
    if (title === 'Auxiliary Verbs' && !NOW.test(a) && !PAST.test(a)) return 'الجواب ليس فعلًا مساعدًا';
    if (/^Comparative/.test(title || '') && /(er|^more \w+|^less \w+)$/.test(a) && /\b(is|are|was|were|be)\s*$/i.test(st.split(isBlank)[0]) && !/^(than|and|or|for|to|in|at|on|after|before|when|because|if|now|today|every|this|[.,?!]|$)/i.test(after)) return 'تنقص أداة قبل الصفة';
    if (/^Simple (Present|Past) Tense/.test(title || '') && !TIME.test(plain) && !NOW.test(a) && !PAST.test(a)) return 'لا دليل على الزمن في الجملة';
    if (/^(must|have to|has to)$/.test(a) && os.some((o) => /^(must|have to|has to)$/.test(o))) { const pair = [a, ...os].filter((o) => /^(must|have to|has to)$/.test(o)); if (pair.includes('must') && pair.some((o) => o !== 'must' && XQ.agrees(st, o))) return 'must و have to يصحّان معًا'; }
    if (MODALQ.test(a) && /\byou\b/i.test(after.split(/\s+/).slice(0, 2).join(' ')) && os.some((o) => MODALQ.test(o))) return 'صيغ الطلب المهذب كلها صحيحة';
    return '';
  };
  // توافق have to / has to مع الفاعل الذي قبل الفراغ
  XQ.agrees = (st, o) => { const b = words(st.split(isBlank)[0]).pop() || ''; const pl = /^(i|you|we|they)$/.test(b) || (/s$/.test(b) && !/ss$/.test(b)); return o === 'have to' ? pl : !pl; };

  // تعليمة مكررة في أول الجملة: تُنقل إلى مكانها
  XQ.split = (x) => { if (!x || x.options) return x; x = { ...x, instruction: String(x.instruction || '').replace(/^(.{12,}?)[:.\s]+(?=\1)/i, ''), sentence: String(x.sentence || '').replace(/([.?!])\s*_{3,}\s*$/, '$1') }; if (/re-?arrange|unscramble/i.test(x.instruction || '') && /( [–\-\/] .*){3}/.test(String(x.answer)) && !/( [–\-\/] .*){3}/.test(x.sentence)) x = XQ.mix({ ...x, sentence: String(x.answer), answer: x.sentence }); /* الجواب والسؤال معكوسان */ const m = /^((?:correct|rewrite|fill|make|change|re-?arrange|join|combine|complete|use|choose|put|add)\b[^:?!]{3,80}):\s+(\S.*)$/i.exec(String(x.sentence || '')); if (!m) return x; const ins = String(x.instruction || ''); return { ...x, sentence: m[2], instruction: m[1].length > ins.length ? m[1] : ins }; };
  // رتّب الكلمات: إن وصلت مرتبة أصلًا خُلطت
  XQ.mix = (x) => { if (!x || x.options || !/re-?arrange|unscramble/i.test(x.instruction || '')) return x; const m = /^(\s*(?:re-?arrange)?:?\s*)(.*)$/i.exec(String(x.sentence || '')); const c = m[2].replace(/[.?!]\s*$/, '').split(/\s+[–—\-\/]\s+/).filter(Boolean); if (c.length < 3) return x; const an = words(x.answer).join(' '); let o = c, k = 0; while (words(o.join(' ')).join(' ') === an && k++ < 9) { o = c.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } } return o === c ? x : { ...x, sentence: o.join(' – ') }; };

  // ٣) «الكلمات التي تحتها خط»: يُسطَّر المطلوب فعلًا، ويُعرف من التعليمة أو مما غاب عن السؤال المطلوب
  const WH = /^(who|whom|whose|what|which|where|when|why|how|did|do|does|is|are|was|were|much|many|long|often)$/;
  XQ.underline = (x) => {
    if (!x || x.options || !/under-?lined/i.test(x.instruction || '')) return x; let ins = String(x.instruction); let s = String(x.sentence || ''); const tg = /<u>([^<]*[a-z][^<]*)<\/u>/i.exec(s);
    if (tg && /question/i.test(ins) && /\b(of|the|a|an|in|at|to|for|with|and|his|her|their|my)\s*$/i.test(tg[1])) { // خط ناقص (a large portion of): يُكمل إلى آخر العبارة
      const e = tg.index + tg[0].length; const an = words(x.answer); let k = e; for (const m of s.slice(e).matchAll(/\s*([A-Za-z'’]+|[^A-Za-z'’\s])/g)) { const w = m[1].toLowerCase(); if (!/[a-z]/.test(w) || (an.includes(w) && !/^(the|a|an|of|his|her|their|my)$/.test(w))) break; k = e + m.index + m[0].length; }
      s = s.slice(0, tg.index) + '<u>' + tg[1] + s.slice(e, k) + '</u>' + s.slice(k); x = { ...x, sentence: s };
    }
    if (/<u>[^<]*[a-z][^<]*<\/u>/i.test(s)) return { ...x, instruction: ins.replace(/(underlined (?:words?|part|phrase))\s*[:(].*$/i, '$1.') };
    const m = /under-?lined (?:words?|part|phrase)s?\s*(?::|\()?\s*["“'‘]?([^"”’)]+?)["”’)]?\s*\.?$/i.exec(ins); let ph = m && /[a-z]/i.test(m[1]) && s.toLowerCase().includes(m[1].toLowerCase()) ? m[1].trim() : '';
    const tk = [...s.matchAll(/[A-Za-z’']+/g)].map((t) => ({ w: t[0].toLowerCase(), i: t.index, e: t.index + t[0].length })); const an = words(x.answer); const inA = (w) => an.some((q) => q === w || (w.length > 3 && q.length > 3 && q.slice(0, 4) === w.slice(0, 4)));
    if (/question/i.test(ins)) { // أطول كلمات متصلة لم ترد في السؤال: هي الجواب الذي يُسأل عنه
      const runs = []; let r = []; for (const t of tk) { if (!inA(t.w) && !(/^(is|are|was|were|has|have|had)$/.test(t.w))) r.push(t); else { if (r.length) runs.push(r); r = []; } } if (r.length) runs.push(r);
      const pt = (q) => s.slice(q[0].i, q[q.length - 1].e); const hit = ph ? runs.filter((q) => pt(q).toLowerCase().includes(ph.toLowerCase())) : runs.filter((q) => !(q.length === 1 && /ed$/.test(q[0].w))).sort((a, b) => b.length - a.length); if (hit[0]) { let h = hit[0]; const dt = ph ? -1 : h.findIndex((t) => /^(the|a|an|his|her|my|our|their|your|its|some|two|three|many)$/.test(t.w)); if (dt > 0) h = h.slice(dt); const v = ph ? 0 : h.findIndex((t) => /ed$/.test(t.w)); if (v === 0 && h.length > 1 && !ph) h = h.slice(1); ph = pt(h); if (ph.split(' ').length > 7) ph = ''; }
    }
    if (!ph) return null; const k = s.toLowerCase().indexOf(ph.toLowerCase()); if (k < 0) return null;
    return { ...x, sentence: s.slice(0, k) + '<u>' + s.slice(k, k + ph.length) + '</u>' + s.slice(k + ph.length), instruction: ins.replace(/(under-?lined (?:words?|part|phrase)s?).*$/i, '$1.') };
  };

  // ٤) كل الإجابات المقبولة تُكتب في نموذج الإجابة
  const s3 = (v) => (/(?:s|x|z|ch|sh|o)$/.test(v) ? v + 'es' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ies' : v + 's'); const IRR = { have: 'has', be: 'is' };
  const subj3 = (s) => { const w = words(s); const b = w[w.length - 1] || ''; return /^(it|he|she|this|that)$/.test(b) || (!/^(i|you|we|they|and)$/.test(b) && !(/s$/.test(b) && !/ss$/.test(b)) && !/\band\b/.test(w.slice(-3).join(' '))); };
  XQ.accept = (x, title) => {
    if (!x || x.kind !== 'do' || !x.answer || / \/ |accept/i.test(x.answer)) return x; const full = String(x.answer).trim(); let a = full; const ins = String(x.instruction || ''); const s = String(x.sentence || ''); const add = (t) => ({ ...x, answer: `${full}${t}` });
    if (isBlank.test(s)) { const [l, r] = s.split(isBlank).map((t) => t.replace(/\([^()]*\)/g, ' ').replace(/\s+/g, ' ').trim()); if (full.length > l.length + r.length && full.startsWith(l) && full.endsWith(r)) a = full.slice(l.length, full.length - r.length).trim(); } // الجواب جملة كاملة: يُؤخذ ما في الفراغ
    const giv = /\([^()]*[a-z][^()]*\)/i.test(s) || /[:"“]/.test(ins);
    if (isBlank.test(s) && a.split(/\s+/).length <= 3 && !giv && (/\b(suitable|appropriate|any|sentence adverb|adverb of degree|adverb of manner)\b/i.test(ins) || /^(Sentence Adverbs|Adverbs of)/.test(title))) return add(` (accept any suitable ${/adverb/i.test(ins + title) ? (/degree/i.test(ins + title) ? 'adverb of degree' : /manner/i.test(ins + title) ? 'adverb of manner' : 'sentence adverb') : 'word'})`);
    if (/^Conditional Sentences with Present/.test(title) || /^\s*if\b/i.test(s)) {
      const bits = s.split(isBlank); const verb = (/\(([a-z]+)\)/i.exec(s) || [])[1]; const main = bits.length === 2 && verb && !/\bif\b[^,]*$/i.test(bits[0]); // الفراغ في جواب الشرط
      if (main && !/\b(would|had|were)\b/i.test(s)) { const cl = bits[0].split(',').pop(); const v = verb.toLowerCase(); const pr = subj3(cl) ? IRR[v] || s3(v) : v === 'be' ? 'are' : v; if (a.toLowerCase() === 'will ' + v) return add(' / ' + pr); if (a.toLowerCase() === pr) return add(' / will ' + v); }
    }
    const tg = /\b(isn't|is|wasn't|was|doesn't|does|didn't|did|hasn't|has|won't|will|can't|can) (he|she)\??$/i.exec(a); // المهنة لا تحدد: he أو she
    if (/^Tag/.test(title) && tg && /^\s*(the|a|an|this|that|your|my|our)\s+(?:[a-z-]+\s+)?(?:doctor|teacher|surgeon|pediatrician|paramedic|engineer|zoologist|ranger|guide|manager|host|contestant|suspect|burglar|inmate|victim|student|friend|driver|chef|neighbor|patient|telemarketer|arborist|controller)\b/i.test(s) && !/\b(he|she|his|her|him)\b/i.test(s)) return add(` / ${tg[1].toLowerCase()} ${tg[2].toLowerCase() === 'he' ? 'she' : 'he'}`);
    if (/^(can|could|would)$/i.test(a) && /_{2,}\s+you\b/i.test(s) && !giv) return add(' (accept Can / Could / Would)');
    if (/^(must|have to|has to)$/i.test(a) && !giv) { const h = subj3(s.split(isBlank)[0]) ? 'has to' : 'have to'; return add(/^must$/i.test(a) ? ' / ' + h : ' / must'); }
    if (/Relative Pronouns|Adjective Clauses/.test(title) && !/re-?arrange|unscramble/i.test(ins)) { const m = /\b(who|which)\b/i.exec(a); if (m && !new RegExp(',\\s*' + m[1], 'i').test(a) && !new RegExp(',\\s*_{2,}').test(s) && !new RegExp('\\b' + m[1] + '\\b[^/]*$', 'i').test(ins.replace(/who\/which/gi, 'x')) && !/\b(who|which)\b/i.test(ins)) return add(` (accept “that” for “${m[1].toLowerCase()}”)`); }
    return x;
  };

  // ٥) سؤال «افعل كما هو مطلوب» لا عمل فيه للطالب
  const ADV = [['absolutely', 'completely', 'totally', 'entirely', 'utterly', 'quite', 'really'], ['very', 'extremely', 'really', 'so', 'too', 'quite', 'rather', 'relatively'], ['almost', 'nearly'], ['hardly', 'barely', 'scarcely'], ['actually', 'admittedly', 'apparently', 'certainly', 'clearly', 'evidently', 'frankly', 'honestly', 'naturally', 'obviously', 'officially', 'presumably', 'probably', 'undoubtedly', 'fortunately', 'surprisingly']];
  XQ.adv2 = (x) => {
    const L = (x.options || []).map((o) => String(o).toLowerCase().trim()); const a = String(x.answer != null ? x.answer : x.options[x.ans]).toLowerCase().trim(); const same = (o) => o.replace(/\s+speaking$/, '').replace(/\s+/g, ''); /* F rankly / Frankly speaking */
    if (/^cutting$/.test(a) && !/^\s*[-–‑]?\s*(edge|comments?|remarks?|words|jokes?|repl(y|ies)|tone|criticism)\b/i.test(String(x.stem || '').split(isBlank)[1] || '')) return 'cutting لا تصح هنا (cutting comments / cutting-edge)'; if (new Set(L.map(same)).size < L.length) return 'خيار مكرر';
    return ADV.some((S) => S.includes(a) && L.filter((o) => S.includes(o)).length > 1) ? 'ظرفان كلاهما صحيح' : '';
  };
  // جملة «صحّح الخطأ»: موضع خطأ واحد فقط (does not posted: خطآن)
  XQ.faults = (s, a) => {
    const ar = (t) => words(t).filter((w) => !/^(a|an)$/.test(w)).sort().join(); const A = words(s), B = words(a); if (B.length < A.length * 0.6 || ar(s) === ar(a)) return 1;
    const T = A.map(() => B.map(() => 0)); const at = (i, j) => (i < A.length && j < B.length ? T[i][j] : 0); for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) T[i][j] = A[i] === B[j] ? at(i + 1, j + 1) + 1 : Math.max(at(i + 1, j), at(i, j + 1));
    let i = 0, j = 0, n = 0, open = false; while (i < A.length || j < B.length) { if (i < A.length && j < B.length && A[i] === B[j]) { i++; j++; open = false; continue; } if (!open) { n++; open = true; } if (j >= B.length || (i < A.length && at(i + 1, j) >= at(i, j + 1))) i++; else j++; } return n;
  };
  XQ.doBad = (x, title) => {
    const ins = String(x.instruction || ''); const s = String(x.sentence || ''); const a = words(x.answer).join(' '); const q = words(s.replace(/\([^()]*\)/g, ' ')).join(' ');
    if (/\bif (needed|necessary|any|there is)\b|\bor (write|rewrite) correct/i.test(ins) || /^(correct|no (mistake|error|change)s?)\.?$/i.test(String(x.answer).trim())) return 'التعليمة غير محددة';
    if (words(ins.replace(/^[^:.]*[:.]?/, '').replace(/["“'‘(][^"”)]*["”)]?/g, '')).length >= 5) return 'جملة أخرى داخل التعليمة';
    if (/mistake|error/i.test(ins) && (XQ.faults(s, x.answer) > 1 || (/\b(do|does)(n't| not) [a-z]+ed\b/i.test(s) && /\b(yesterday|last|ago)\b/i.test(s)))) return 'في الجملة أكثر من خطأ';
    if (/^Articles/.test(title || '') && /question|negative/i.test(ins)) return 'التعليمة لا تختبر الأدوات';
    if (/<u>/i.test(s) && !/underlin/i.test(ins)) return 'خط تحت كلمات بلا طلب';
    if (isBlank.test(s)) {
      if (/^Articles/.test(title || '')) { const [p, n] = s.split(isBlank).map((t) => words(t).join(' ')); const f = a.startsWith(p) && a.length > p.length + 4 ? a.slice(p.length).trim().split(' ')[0] : a.split(' ')[0]; if (!/^(a|an|the|no|zero)$/.test(f) && f !== n.split(' ')[0]) return 'الفراغ ليس لأداة'; }
      else if (!/\([^()]*[a-z][^()]*\)|["“‘]|(^|\s)'[a-z]|\b(using|choose)\b/i.test(s + ' ' + ins)) return 'فراغ بلا كلمة معطاة';
    } else if (/\b(complete|fill)\b/i.test(ins) && !/\([^()]*[a-z][^()]*\)/i.test(s)) return 'أكمل بلا فراغ';
    { const c = /\(([^()]*\/[^()]*)\)/.exec(s + ' ' + ins); const o = c && c[1].split('/').map((t) => t.trim()).filter(Boolean); const hit = o && o.length > 1 && o.find((t) => words(t).join(' ') === a); if (hit) { const v = XQ.adv2({ stem: s, options: o, answer: hit }); if (v) return v; } }
    if (isBlank.test(s) || !a) return '';
    if (a === q && !/punctuat|capital/i.test(ins)) return 'الجواب هو الجملة نفسها';
    if (!/re-?arrange|unscramble|choose/i.test(ins) && (' ' + q + ' ').includes(' ' + a + ' ')) return 'الجواب مكتوب في الجملة';
    if (/yes ?\/? ?(or|\/)? ?no/i.test(ins) && /question/i.test(ins) && /n't\b|\b(not|never|hardly)\b/i.test(s)) return 'سؤال Yes/No من جملة منفية';
    return '';
  };

  XQ.adverb = (w, C) => ((C && C[String(w).toLowerCase()]) || []).some((c) => /adverb/i.test(c[1]));

  // ٦) الكلمة المختلفة بحسب عناوين مفردات الكتاب (Nouns / Verbs / Jobs…): الثلاث الباقية من مجموعة واحدة
  const head = (h) => h.toLowerCase().replace(/^adjectives? to.*/, 'adjectives').replace(/^(noun|verb|adjective)$/, '$1s'); const catsOf = (w, C) => [...new Set((C[String(w).toLowerCase()] || []).map((c) => head(c[1])))];
  const BOTH = /^(display|charge|decline|hike|wonder|double|sentence|network|feature|post|host|launch|air|plate|course|plot|panel|patent|broadcast|surface|appeal|contact|impact|source|waste|access|associate|monitor|cure|prune|contract|download|upload|urge|encounter|preserve|vacuum|sacrifice|abandon|install|calming|captive|alert|organic|alternative|commercial|remote|treatment|just|so|too|comfort|shelter|lodge|drain|crop|harvest|prompt|script|bond|honor|whistle|gallop|canter|abstract|marine|practice|hurdle|potential|condition|reason|dread|peek|skip|substitute|staple|peak|found|cripple|budget|mood|prop)$/i;
  XQ.oddOK = (x, C) => {
    if (!x || !Array.isArray(x.options) || x.options.length !== 4) return false; const a = String(x.answer || '').toLowerCase().trim(); const R = x.options.filter((o) => String(o).toLowerCase().trim() !== a); if (R.length !== 3) return false;
    const L = R.map((o) => catsOf(o, C)); const sh = L[0].filter((c) => L.every((l) => l.includes(c))); if (!sh.length) return false; const ac = catsOf(a, C); if (!ac.length) return false;
    const same = ac.filter((c) => sh.includes(c)); if (same.length) return !same.every((c) => /^(nouns|adjectives|verbs)$|adverb/.test(c)); // أسماء كلها أو صفات كلها: الفرق في المعنى وحده لا يحسمه الطالب
    return (!BOTH.test(a) && !R.some((o) => BOTH.test(o))); // من القسم نفسه: مجموعة معنى يحكم فيها المراجع
  };
  const mixA = (l) => { const o = l.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  XQ.oddMake = (B, it) => {
    const G = {}; const us = Object.keys(B.gr); for (const u of us) for (const w of B.vocab[u] || []) { if (BOTH.test(w)) continue; const c = catsOf(w, B.cat); if (c.length === 1) (G[u] = G[u] || {})[c[0]] = [...((G[u] || {})[c[0]] || []), w]; }
    const g = G[it.unit]; if (!g) return null; const rank = (c) => (/^(nouns|verbs|adjectives)$/.test(c) || /adverb/.test(c) ? 1 : 0); // المجموعات المسماة أولًا (Jobs، TV programs)
    const t = String(it.target); const tc = catsOf(t, B.cat); const pick = mixA(Object.keys(g).filter((c) => g[c].length >= 3)).sort((x, y) => rank(x) - rank(y)); const adj = (c) => /adjectives|adverb/.test(c);
    for (const c of pick) { const others = Object.keys(g).filter((k) => k !== c && (adj(k) !== adj(c)) && !/verbs/.test(k + c)); let ans = !BOTH.test(t) && tc.length === 1 && others.includes(tc[0]) ? t : ''; if (!ans) { const l = mixA(others.flatMap((k) => g[k])); ans = l[0]; } if (!ans) continue; it.target = ans; return { kind: 'odd', stem: 'Circle the odd word', options: mixA([ans, ...mixA(g[c]).slice(0, 3)]), answer: ans }; }
    return null;
  };

  // ٧) لا تتكرر الفكرة نفسها في الورقة تحت عنوانين
  const FAM = [/^(Direct and Indirect|To and For)/, /Relative Pronouns/, /^Polite/, /^Simple Present/, /^Express (Obligation|Necessity)/, /^Future with/, /^Time Expressions/]; const fam = (t) => { const k = FAM.findIndex((r) => r.test(t)); return k < 0 ? t : k; };
  XQ.spread = (gs, GR, units, sh) => {
    const T = (g) => String(g.target).replace(/ · p\. \d+$/, ''); const used = new Set();
    for (const g of gs) { const f = fam(T(g)); if (!used.has(f)) { used.add(f); continue; }
      const all = units.flatMap((u) => (GR[u.u] || []).map((p) => ({ u, p }))).filter(({ p }) => !used.has(fam(p.title)) && !gs.some((o) => T(o) === p.title)); const c = sh(all).sort((a, b) => (b.u.u === g.unit) - (a.u.u === g.unit))[0]; if (!c) continue;
      g.target = `${c.p.title} · p. ${c.p.page}`; g.unit = c.u.u; g.unitTitle = c.u.title; used.add(fam(c.p.title)); }
    return gs;
  };
})();

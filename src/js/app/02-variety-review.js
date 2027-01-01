// ===================== التنويع والالتزام بالمنهج =====================
const HIST_KEY = 'enjaz_exam_hist_v1';
const LEVELS = [['veasy', 'سهل جداً'], ['easy', 'سهل'], ['medium', 'متوسط'], ['mhard', 'متوسط الصعوبة'], ['hard', 'صعب'], ['vhard', 'صعب جداً']];
const LEVEL_NAME = Object.fromEntries(LEVELS);
const NAMES_M = ['Fahad', 'Saad', 'Omar', 'Khalid', 'Faisal', 'Turki', 'Nawaf', 'Yousef', 'Majed', 'Hamad', 'Sultan', 'Bader', 'Ziyad', 'Rayan', 'Abdullah', 'Nasser', 'Salem', 'Mishal'];
const NAMES_F = ['Noura', 'Sara', 'Reem', 'Lama', 'Hessa', 'Maha', 'Dana', 'Jood', 'Layan', 'Ruba', 'Shahad', 'Amal', 'Huda', 'Lulwa', 'Wafa', 'Joud'];
const SCENES = ['a school trip', 'a family visit on the weekend', 'a desert camp', 'a shopping mall', 'the school canteen', 'a football match', 'a hospital or clinic', 'a trip to AlUla', 'a visit to Riyadh', 'a beach in Jeddah', 'the National Day', 'Eid holiday', 'a science fair', 'a library', 'a farm in Qassim', 'an airport', 'a museum', 'a birthday of a younger brother', 'a cooking competition', 'a park in Abha', 'a sports club', 'a camping trip', 'the classroom', 'a book fair', 'a train trip', 'grandparents\' house'];
const GENRES = ['a short story', 'an email to a friend', 'a diary entry', 'a short magazine article', 'a blog post', 'a short dialogue turned into a narrative', 'a school newsletter article', 'a personal profile', 'a short report', 'a letter'];
const READ_WORDS = { veasy: 70, easy: 90, medium: 120, mhard: 140, hard: 160, vhard: 180 };
const pick = (a, n) => shuffle(a).slice(0, n);
function histAll() { const h = lsGet(HIST_KEY); return Array.isArray(h) ? h : []; }
function histFor(grade) { return histAll().filter((h) => h.grade === grade); }
// يُحفظ ملخص كل اختبار مولَّد (في هذا الجهاز فقط) حتى تكون الاختبارات التالية مختلفة عنه
function histPush(f) {
  if (!f || isMathF(f)) return;
  const m = f.meta;
  const e = {
    grade: m.grade, t: Date.now(),
    grammar: (f.grammar || []).map((x) => x.stem || x.sentence).filter(Boolean).slice(0, 18),
    vocab: (f.vocab || []).map((x) => x.stem || x.meaning || '').filter(Boolean).slice(0, 12),
    words: [...(f.vocab || []).map((x) => x.word || x.target), ...(f.spelling || []).map((x) => x.word || x.target)].filter(Boolean).map((x) => String(x).toLowerCase()),
    spelling: (f.spelling || []).map((x) => x.sentence).filter(Boolean).slice(0, 10),
    reading: f.reading ? [f.reading.title] : [], composition: f.composition ? [f.composition.title] : [],
    ru: f.reading ? f.reading.unit : 0, cu: f.composition ? f.composition.unit : 0,
  };
  lsSet(HIST_KEY, [e, ...histAll()].slice(0, 8));
}
function recentFor(section, grade) {
  const out = []; for (const h of histFor(grade).slice(0, 4)) out.push(...(h[section] || []));
  return out.slice(0, 30);
}
const recentWords = (grade) => new Set(histFor(grade).slice(0, 3).flatMap((h) => h.words || []));
// سياق إضافي لكل طلب: التنويع، والمستوى، وقائمة القواعد المسموحة، ومخزون كلمات المنهج
function extraCtx(section, p) {
  const units = C[p.grade].units.filter((u) => (p.units || []).includes(u.u));
  const x = { level: p.diff, names: [...pick(NAMES_M, 3), ...pick(NAMES_F, 3)], scenes: pick(SCENES, 4) };
  if (section !== 'grammar_review') x.recent = recentFor(section, p.grade);
  if (section === 'grammar' || section === 'grammar_review') x.allowed = units.flatMap((u) => u.grammar.map((g) => `U${u.u}: ${g}`)).join('; ');
  if (section === 'vocab') x.pool = shuffle(units.flatMap((u) => u.vocab)).join(', ');
  if (section === 'reading') x.genre = pick(GENRES, 1)[0];
  return x;
}
// ===== فحص المفردات: كل الخيارات من كلمات المنهج فقط =====
const STOPW = new Set('a an the to of in on at for with and or my your his her its our their is are am be was were do does did not no this that these those some any very it he she we they i you me him us them'.split(' '));
let VOCAB_SET = null; let VOCAB_FOR = '';
function vocabSet(grade) {
  if (VOCAB_SET && VOCAB_FOR === grade) return VOCAB_SET;
  const order = ['sg1', 'sg2', 'sg3']; const s = new Set();
  for (const g of (order.includes(grade) ? order.slice(0, order.indexOf(grade) + 1) : [grade])) for (const u of C[g].units) for (const w of u.vocab) {
    const l = w.toLowerCase().replace(/[^a-z' -]/g, '').trim(); if (!l) continue; s.add(l); l.split(/[\s-]+/).forEach((t) => t.length > 1 && s.add(t));
  }
  VOCAB_SET = s; VOCAB_FOR = grade; return s;
}
function wordOK(w, S) {
  w = w.toLowerCase().replace(/[^a-z' -]/g, '').trim(); if (!w || STOPW.has(w) || S.has(w)) return true;
  const v = [w.replace(/ies$/, 'y'), w.replace(/es$/, ''), w.replace(/s$/, ''), w.replace(/ed$/, ''), w.replace(/d$/, ''), w.replace(/ied$/, 'y'), w.replace(/ing$/, ''), w.replace(/ing$/, 'e'), w.replace(/([a-z])\1(ed|ing)$/, '$1'), w.replace(/er$/, ''), w.replace(/est$/, ''), w.replace(/ly$/, '')];
  return v.some((x) => x && S.has(x));
}
function phraseOK(o, S) { const l = String(o || '').toLowerCase().replace(/[^a-z' -]/g, ' ').replace(/\s+/g, ' ').trim(); return !l || S.has(l) || l.split(/[\s-]+/).every((t) => wordOK(t, S)); }
function vocabBad(it, grade) {
  if (!it || (it.kind !== 'mcq' && it.kind !== 'odd' && it.kind !== 'fill')) return [];
  const S = vocabSet(grade); return (it.options || []).filter((o) => o && !phraseOK(o, S));
}
// ===== المراجعة الثانية للقواعد =====
function reviewText(it) {
  if (it.kind === 'do') return `[target: ${it.target}] (do as shown) instruction: ${it.instruction} — sentence: ${it.sentence} — given answer: ${it.answer}`;
  if (it.kind === 'odd') return `(multiple choice) Three of these four words clearly belong to one group (same kind of thing AND same part of speech); the only word that does NOT belong to that group is ____. — options: ${(it.options || []).join(' | ')} — marked answer: ${(it.options || [])[it.ans] || ''}. Set ok to false if another word could also be the odd one, if the three do not share a clear group, or if one word differs from all the others in part of speech and it is not the marked answer.`;
  return `[target: ${it.target}] (multiple choice) ${it.stem} — options: ${(it.options || []).join(' | ')} — marked answer: ${(it.options || [])[it.ans] || ''}`;
}
// حروف الجر ومفردات المكان: إذا كانت كل الخيارات منها والجملة قصيرة بلا قرينة فأكثر من خيار قد يصح (مثل: The cat is ___ the bed)
const PREP_PL = new Set(['in', 'on', 'under', 'near', 'next to', 'behind', 'between', 'across from', 'far from', 'in front of', 'beside', 'above', 'below', 'over', 'at', 'opposite', 'around', 'inside', 'outside', 'by', 'across', 'along', 'among', 'close to', 'on the corner of', 'at the corner of', 'next', 'far']);
// أداة نكرة وthe معًا بين الخيارات بلا قرينة تحسم (ذكر سابق للاسم، أو صفة تفضيل ونحوها): قد يصح الاثنان (watched ___ documentary)
function ambigArt(it) {
  if (!it || !Array.isArray(it.options)) return false; const ol = it.options.map((o) => String(o || '').toLowerCase().trim());
  if (!ol.includes('the') || !['a', 'an', 'the', 'one'].includes(ol[it.ans])) return false;
  const [pre, aft = ''] = String(it.stem || '').toLowerCase().split(/_{2,}/); const w = aft.trim().match(/[a-z'-]+/g) || []; if (!w.length) return false;
  const vow = /^[aeiou]/.test(w[0]); if (!ol.includes(vow ? 'an' : 'a') && !(ol.includes('one') && !vow)) return false; // الأداة المناسبة لفظًا غير موجودة: the وحدها
  if (/^(most|best|worst|least|first|second|third|last|same|only|sun|moon|earth|world|sky|sea|internet|north|south|east|west)$/.test(w[0]) || /[a-z]{3,}est$/.test(w[0])) return false;
  if (w.slice(0, 3).some((x) => x.length > 3 && pre.includes(x.replace(/s$/, '')))) return false; // ذُكر الاسم قبل الفراغ
  return !/\b(is|are|was|were|am|became|become|as|there)\b[^a-z]*$/.test(pre); // الخبر النكرة: a وحدها
}
// أزواج يصح طرفاها معًا في الموضع نفسه: as if/as though، if/whether بعد السؤال، who|which/that في الصلة المحددة
function ambigPair(it) {
  if (!it || !Array.isArray(it.options)) return false; const ol = it.options.map((o) => String(o || '').toLowerCase().trim()); const has = (a, b) => ol.includes(a) && ol.includes(b) && [a, b].includes(ol[it.ans]);
  const [pre, aft = ''] = String(it.stem || '').toLowerCase().split(/_{2,}/);
  const TIME = ['when', 'as soon as', 'once', 'after'], CONC = ['although', 'even though', 'though']; // روابط يصح بعضها مكان بعض
  if ([TIME, CONC].some((g) => g.includes(ol[it.ans]) && ol.filter((o) => g.includes(o)).length > 1)) return true;
  // أزواج أخرى يصح طرفاها: where/wherever، must/might بلا قرينة يقين، صيغتا الماضي قبل before، المضارع التام وتامه المستمر مع for
  if (has('where', 'wherever') || has('everywhere', 'wherever')) return true;
  // absolutely للصفات القصوى وحدها، وvery للصفات المتدرجة: absolutely dangerous مفتاح خاطئ وvery صحيحة
  const XT = /^(exhausted|freezing|boiling|starving|furious|terrified|delighted|amazed|astonished|astounded|huge|enormous|tiny|ancient|brilliant|perfect|excellent|fantastic|wonderful|awful|terrible|horrible|hilarious|gorgeous|stunning|breathtaking|invaluable|priceless|essential|crucial|impossible|unique|necessary|certain|sure|right|wrong|true|fascinating|magnificent|spectacular|incredible|unbelievable|filthy|devastated|delicious|vital|superb|phenomenal|extraordinary)$/;
  const nx = (aft.trim().match(/^[a-z-]+/) || [''])[0]; const mx = ['absolutely', 'completely', 'totally', 'utterly'], gd = ['very', 'extremely', 'rather', 'quite', 'fairly'];
  if (nx && mx.includes(ol[it.ans]) && ol.some((o) => gd.includes(o)) && !XT.test(nx)) return true;
  if (nx && gd.includes(ol[it.ans]) && ol.filter((o) => gd.includes(o)).length > 1) return true;
  if (/^\s*you\b/.test(aft) && !pre.trim() && ol.filter((o) => /^(could|would|can|will|shouldn't|couldn't|won't|can't)$/.test(o)).length > 1 && /\?\s*$/.test(it.stem)) return true;
  if (has('wishes', 'wished') && !/\b(yesterday|last|ago|now|today|always)\b/.test(pre + ' ' + aft)) return true;
  if (['must', 'might', 'may', 'could'].includes(ol[it.ans]) && ol.includes('must') && ol.some((o) => /^(might|may|could)$/.test(o)) && /^\s*be\b/.test(aft) && !/\b(because|sure|certain|definitely|no other|clearly|obviously)\b/.test(pre + aft)) return true;
  if (['might have', 'may have', 'could have'].filter((o) => ol.includes(o)).length > 1 && /^(might|may|could) have$/.test(ol[it.ans])) return true;
  if (/\bbefore\b/.test(aft)) { const h = /^had (?!been\b)(.+)$/.exec(ol[it.ans] || ''); if (h && ol.includes(h[1])) return true; if (ol.includes('had ' + ol[it.ans])) return true; }
  if (/\bfor\b/.test(aft) && !/\b(still|now)\b/.test(aft)) { const st5 = (x) => x.slice(0, 2), t = ol.map((o) => /^(?:has|have) (been )?([a-z]+)$/.exec(o)); const an = t[it.ans]; if (an && t.some((x) => x && !!x[1] !== !!an[1] && st5(x[2]) === st5(an[2]))) return true; }
  if (ol.filter((o) => /^(really|absolutely|completely|totally)\s/.test(o)).length > 1 && /^(really|absolutely|completely|totally)\s/.test(ol[it.ans])) return true;
  if (has('if', 'though') && /\bas\s*$/.test(pre)) return true; if (has('as if', 'as though')) return true;
  if (has('if', 'whether') && /\b(ask|asked|wonder|wondered|know|knew|sure)\b/.test(pre) && !/\bor not\b/.test(aft)) return true;
  // جملة الشرط: would/could/might بالفعل نفسه كلها تصح (would have been / could have been)
  if (/\bif\b/.test(pre + ' ' + aft)) { const sp = ol.map((o) => /^(would|could|might)\b\s*(.*)$/.exec(o)); const an = sp[it.ans]; if (an && sp.filter((x) => x && x[2] === an[2]).length > 1) return true; }
  const hum = /\b(man|woman|men|women|boy|girl|student|people|person|friend|child|children|[a-z]{2,}(?:er|or|ist|ian))s?\s+$/.test(pre);
  return ((hum && has('who', 'that')) || (!hum && has('which', 'that'))) && /\b(the|a|an|this|these|those)\s+(?:[a-z'-]+\s+){1,3}$/.test(pre) && !/\b(is|are|was|were|said|says|believes?|thinks?|knows?|told|believed|thought|knew)\s+$/.test(pre);
}
// الكلمة نفسها مكررة ملاصقة للفراغ: you ____ could
function dupBlank(it) {
  if (!it || !Array.isArray(it.options) || !/_{2,}/.test(it.stem || '')) return false;
  const a = String(it.options[it.ans] || '').toLowerCase().trim(); const [pre, aft = ''] = String(it.stem).toLowerCase().split(/_{2,}/);
  const w = a.split(/\s+/), l = pre.trim().split(/\s+/).pop(), n = (aft.trim().match(/^[a-z']+/) || [''])[0]; // turn out ____ out
  return !!a && (l === w[0] || n === w[w.length - 1] || (w.length > 1 && n === w[0] && /^(if|that|to|whether)$/.test(n)));
}
function ambigPrep(it) {
  { // «not as … as» و«not more … than» صحيحتان معًا في الجملة المنفية
    const O = (it.options || []).map((x) => String(x).toLowerCase()); const st = String(it.stem || '');
    if (/\bnot\b|n't\b/i.test(st) && /_{2,}/.test(st)) { const T = O.map((o) => { let i = 0; const ps = o.split(/\s*(?:\/|\.{2,}|…|,)\s*/); return st.replace(/_{2,}/g, () => ps[i++] ?? ps[0]).toLowerCase(); }); if (T.some((t) => /(?:\bnot|n't)\s+(?:as|so)\s+(?:[\w-]+\s+){1,3}as\b/.test(t)) && T.some((t) => /(?:\bnot|n't)\s+(?:more\s+[\w-]+|[\w-]+er)\s+than\b/.test(t))) return true; }
  }
  if (ambigArt(it) || ambigPair(it) || dupBlank(it)) return true;
  if (!it || it.kind !== 'mcq' || !Array.isArray(it.options) || it.options.length < 3) return false;
  if (!it.options.every((o) => PREP_PL.has(String(o || '').toLowerCase().trim()))) return false;
  const st = String(it.stem || '').replace(/_+/g, ' ');
  const ol = it.options.map((o) => String(o || '').toLowerCase().trim());
  // «مخفي/hidden» لا يحسم: in وbehind وunder كلها تصلح (القطة في السرير أو خلفه أو تحته)
  if (/\b(hidden|hiding|hides?|can'?t see|cannot see|not see)\b/i.test(st) && ol.filter((o) => ['in', 'inside', 'behind', 'under', 'below', 'beside', 'next to'].includes(o)).length >= 2) return true;
  return st.trim().split(/\s+/).length < 10 && !/[,;]|\b(so|because|but|when|while|which|who|where|can't|cannot|than)\b/i.test(st);
}
// إعادة توليد ما بقي غامضاً (حروف جر أو أدوات أو روابط) حتى مرتين إضافيتين قبل التعليم بـ ⚠
async function regenAmbig(list, p, section) {
  for (let r = 0; r < 2; r++) {
    const bad = list.map((it, i) => (ambigPrep(list[i]) ? i : -1)).filter((i) => i >= 0);
    if (!bad.length) break;
    const specs = bad.map((i) => { const o = list[i]; return { kind: o.kind, unit: o.unit, unitTitle: o.unitTitle, target: o.target, words: o.words }; });
    try { const res = await callSection(section, specs, {}, p); bad.forEach((i, j) => { const f = section === 'vocab' ? normVocab((res.items || [])[j], specs[j]) : normGrammar((res.items || [])[j], specs[j]); if (f && !f.warn) list[i] = f; }); } catch { break; }
  }
  return list;
}
async function grammarReview(items, p, mode) {
  try {
    const specs = items.map(({ kind, unit, unitTitle, target }) => ({ kind, unit, unitTitle, target, words: [] }));
    // مراجعتان مستقلتان للقواعد: الأولى للقاعدة والمنهج، والثانية تجرّب كل خيار في الفراغ
    const mq = items.map((it, i) => (mode ? (it.kind === 'odd' ? i : -1) : it.kind !== 'do' && it.options && it.options.length > 1 && !isPrimG(p.grade) ? i : -1)).filter((i) => i >= 0);
    // الرفض لا يُعتمد إلا بعد تأكيد: يُعرض المرفوض وحده على المراجعة نفسها مرة ثانية (وما تحسمه القواعد البرمجية لا يحتاج تأكيدًا)
    const ask = async (ix, md) => { const q = await callSection('grammar_review', ix.map((i) => specs[i]), { review: ix.map((i) => reviewText(items[i])), ...(md ? { mode: md } : {}) }, p); return ix.filter((_, j) => { const x = (q.items || [])[j]; return x && x.ok === false; }); };
    const sure = async (ix, md) => { if (!ix.length) return []; const no = await ask(ix, md); const c = no.filter((i) => !ambigPrep(items[i])); if (!c.length) return no; const yes = new Set(await ask(c, md).catch(() => c)); return no.filter((i) => !c.includes(i) || yes.has(i)); };
    const [n1, n2] = await Promise.all([sure(items.map((_, i) => i), mode), sure(mq, 'vocab').catch(() => [])]);
    const no = new Set([...n1, ...n2]);
    return items.map((it, i) => !no.has(i) && !ambigPrep(it));
  } catch { return items.map(() => true); } // تعذّر الفحص: لا نُسقط الأسئلة
}
// بعد توليد القواعد: مراجعة ثانية، وإعادة توليد ما يخرج عن المنهج مرة واحدة، وما بقي يُعلَّم للمراجعة
// عبارات الصح والخطأ: يقرأ مراجع مستقل النص ويحكم على كل عبارة. تُعدّ العبارة خاطئة المفتاح إذا رفضها مرتين. يعيد أرقام المرفوض
// اسم شخص في السؤال لم يرد في النص (نص بضمير المتكلم وأسئلته عن «Turki»)
const EN_NAMES = /\b(Salem|Khalid|Turki|Saad|Fahad|Faisal|Nasser|Majed|Omar|Yousef|Ziyad|Bader|Sultan|Rayan|Nawaf|Hamad|Mishal|Abdullah|Noura|Sara|Huda|Maha|Lama|Reem|Hessa|Jood|Joud|Dana|Ruba|Layan|Lulwa|Wafa|Shahad|Amal|Ali|Ahmed|Mohammed|Saud|Tariq|Fatimah|Aisha)\b/g;
const rdNames = (rd) => { const t = String((rd && rd.passage) || '') + ' ' + String((rd && rd.title) || ''); const q = [...((rd && rd.mcq) || []).map((x) => x.stem), ...((rd && rd.tf) || []).filter((x) => x.ans).map((x) => x.s), ...((rd && rd.short) || []).map((x) => x.q + ' ' + x.a)].join(' '); return [...new Set(q.match(EN_NAMES) || [])].filter((n) => !t.includes(n)); };
async function tfReview(rd, p) {
  const tf = (rd && rd.tf) || []; if (!tf.length || !rd.passage) return [];
  const txt = (t) => `BOX: True | False | Not mentioned\nPARAGRAPH: ${String(rd.passage).slice(0, 1900)}\nQUESTION (judge only this; the text itself is not under review): according ONLY to the text above, the statement "${t.s}" is ____.\nINTENDED ANSWERS: ${t.ans ? 'True' : 'False'}`;
  const ask = async (ix) => { const bad = []; for (let k = 0; k < ix.length; k += 3) { const g = ix.slice(k, k + 3); const r = await callSection('composition_review', [{ kind: 'composition', unit: rd.unit, unitTitle: rd.unitTitle, target: '', words: [] }], { review: g.map((i) => txt(tf[i])) }, p); g.forEach((i, j) => { const x = (r.items || [])[j]; if (x && x.ok === false) bad.push(i); }); } return bad; };
  try { const a = await ask(tf.map((_, i) => i)); return a.length ? await ask(a) : []; } catch { return []; }
}
async function checkGrammar(list, p, onReview) {
  const idx = list.map((it, i) => (it.warn ? -1 : i)).filter((i) => i >= 0);
  onReview && onReview();
  const ok = idx.length ? await grammarReview(idx.map((i) => list[i]), p) : []; const good = new Set(idx.filter((i, j) => ok[j] && !enDoOff(list[i])));
  let bad = list.map((_, i) => i).filter((i) => !good.has(i)); // ومنها الفقرة التي وصلت ناقصة
  if (!bad.length) return list;
  for (let round = 0; round < 2 && bad.length; round++) { // جولتا إعادة على الأكثر، وما بقي يُعلَّم للمعلم
    const specs = bad.map((i) => { const o = list[i]; return { kind: o.kind, unit: o.unit, unitTitle: o.unitTitle, target: o.target, words: o.words }; });
    try {
      const r = await callSection('grammar', specs, {}, p);
      const fresh = specs.map((s, j) => normGrammar((r.items || [])[j], s));
      const ok2 = await grammarReview(fresh, p); const left = [];
      bad.forEach((i, j) => {
        const n = fresh[j]; if (n.warn && !list[i].warn && round) { left.push(i); return; } // لا نستبدل فقرة مكتملة بناقصة
        list[i] = n; if (!n.warn && ok2[j] && !enDoOff(n)) return; left.push(i);
      });
      bad = left;
    } catch { break; }
  }
  bad.forEach((i) => { const it = list[i]; it.why = it.warn ? 'الفقرة ناقصة: أعد توليدها' : enDoOff(it) ? 'تحقّق: الإجابة لا تطابق الجملة' : ambigPrep(it) ? 'تحقّق: قد يصحّ أكثر من خيار (حروف جر أو أدوات أو روابط)' : 'تحقّق: قد يختبر قاعدة من خارج المنهج'; it.warn = true; });
  await regenAmbig(list, p, 'grammar');
  list.forEach((it) => { if (ambigPrep(it)) { it.warn = true; it.why = 'تحقّق: قد يصحّ أكثر من خيار (حروف جر أو أدوات أو روابط)'; } });
  return list;
}
// ===== حل المفردات دون رؤية الجواب =====
// يُحل كل سؤال مرتين والخيارات مخلوطة ولا يُذكر الجواب؛ جواب مخالف أو خياران صحيحان = يُعاد السؤال
const EN_BLIND_LOG = [];
const enSame = (a, b) => { const t = (x) => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, ''); return t(a) === t(b); };
async function enBlindSolve(qs, p) { // qs: {h, stem, opts, a} ← صحيح إن وافق الحل الجواب في المرتين
  if (!qs.length) return [];
  const SP = { kind: 'mcq', comp: 'kn', lesson: 'مراجعة', obj: 'مراجعة', lv: 'a', mk: 1 };
  const one = async () => {
    const G = []; for (let k = 0; k < qs.length; k += 8) G.push(qs.slice(k, k + 8));
    const R = await Promise.all(G.map((g) => callSection('arabic_solve', g.map(() => SP), { solve: g.map((q) => `${q.h} ${q.stem} — options: ${shuffle(q.opts.slice()).join(' | ')}`), grade: '' }, p)
      .then((r) => g.map((q, j) => { const v = (r.items || [])[j]; return !v || enSame(v.pick, q.a); }), () => g.map(() => true)))); // تعذّر الحل: لا نُسقط السؤال
    return R.flat();
  };
  const [a, b] = await Promise.all([one(), one()]); return a.map((v, i) => v && b[i]);
}
async function enVocabBad(list, p, box0, only) {
  const bk = `(English vocabulary, ${C[p.grade].name}, ${GRADE_EN[p.grade]}.`;
  const HV = bk + ' Put EACH option into the blank and read the whole sentence. If two or more options make a correct, natural and logical sentence, pick must be "". If the only possible option is not natural English in this sentence, pick must be "".)';
  const HM = bk + ' Choose the accurate dictionary meaning of the word. If no option is an accurate meaning, or two options are, pick must be "".)';
  const ans = (x) => x.options[x.ans]; const has = (x, k) => x && x.kind === k && (k === 'match' ? x.word && x.meaning : /_{2,}/.test(x.stem || '') && ans(x));
  const ix = (k) => list.map((x, i) => (has(x, k) ? i : -1)).filter((i) => i >= 0); const fl = ix('fill'), mt = ix('match');
  // الطالب يختار من الصندوق المطبوع لا من خيارات لا يراها
  const box = [...new Set([...fl.map((i) => ans(list[i])), ...((box0 && box0.fill) || [])])]; const mean = [...new Set([...mt.map((i) => list[i].meaning), ...((box0 && box0.match) || [])])];
  const Q = [
    ...ix('mcq').map((i) => ({ i, h: HV, stem: list[i].stem, opts: list[i].options, a: ans(list[i]) })),
    ...fl.map((i) => ({ i, h: HV, stem: list[i].stem, opts: box.length > 1 ? box : list[i].options, a: ans(list[i]) })),
    ...(mean.length > 1 ? mt.map((i) => ({ i, h: HM, stem: `The word "${list[i].word}" means ____`, opts: mean, a: list[i].meaning })) : [])
  ].filter((q) => !only || only.includes(q.i));
  const ok = await enBlindSolve(Q, p); return Q.filter((_, k) => !ok[k]).map((q) => q.i);
}
async function checkVocab(list, p) {
  list = await checkVocabBase(list, p); if (!list.length || isPrimG(p.grade)) return list;
  // عند إعادة سؤال واحد من المحرر: بقية الصندوق من الورقة نفسها
  const E = typeof EXAM !== 'undefined' && EXAM && list.length < 3 ? EXAM.vocab || [] : []; const oth = (k) => E.filter((x) => x.kind === k && !enSame(x.target, list[0].target));
  const box0 = { fill: oth('fill').map((x) => x.options[x.ans]), match: oth('match').map((x) => x.meaning) };
  try {
    let bad = await enVocabBad(list, p, box0); const n0 = bad.length; let k = 0;
    for (; k < 2 && bad.length; k++) { // جولتا إعادة على الأكثر، ولا يُعاد حل إلا ما استُبدل
      const sp = bad.map((i) => { const o = list[i]; return { kind: o.kind, unit: o.unit, unitTitle: o.unitTitle, target: o.target, words: o.words }; });
      const r = await callSection('vocab', sp, { avoid: bad.map((i) => String(list[i].stem || list[i].meaning).slice(0, 190)) }, p);
      bad.forEach((i, j) => { const n = normVocab((r.items || [])[j], sp[j]); if (n && !n.warn && !vocabBad(n, p.grade).length && !ambigPrep(n)) list[i] = n; });
      bad = await enVocabBad(list, p, box0, bad);
    }
    bad.forEach((i) => { list[i].warn = true; list[i].why = list[i].kind === 'match' ? 'تحقّق: قد يكون المعنى غير دقيق' : 'تحقّق: قد يصحّ أكثر من خيار'; });
    EN_BLIND_LOG.push({ section: 'vocab-blind', first: n0, rounds: k, left: bad.length });
  } catch (e) { console.warn(e); }
  return list;
}
// بعد توليد المفردات: أي خيار من خارج كلمات المنهج يُعاد توليد فقرته مرة، وما بقي يُعلَّم
async function checkVocabBase(list, p) {
  const mi = list.map((it, i) => (it && (it.kind === 'mcq' || it.kind === 'fill' || it.kind === 'odd') && !it.warn ? i : -1)).filter((i) => i >= 0);
  const amb = new Set(mi.filter((i) => ambigPrep(list[i])));
  if (mi.length) { const ok = await grammarReview(mi.map((i) => list[i]), p, 'vocab'); mi.forEach((i, j) => { if (!ok[j]) amb.add(i); }); }
  const lost = (it) => !!it && ((it.kind === 'match' && !it.meaning) || (it.kind === 'opp' && !it.opposite) || !!it.noBlank); // فقرة وصلت بلا معنى أو بلا ضد أو بلا فراغ
  const bad = list.map((it, i) => (vocabBad(it, p.grade).length || amb.has(i) || lost(it) ? i : -1)).filter((i) => i >= 0);
  if (!bad.length) return list;
  const specs = bad.map((i) => { const o = list[i]; return { kind: o.kind, unit: o.unit, unitTitle: o.unitTitle, target: o.target, words: o.words }; });
  try {
    const r = await callSection('vocab', specs, {}, p);
    bad.forEach((i, j) => { list[i] = normVocab((r.items || [])[j], specs[j]); });
    const em = bad.map((i, j) => [i, specs[j]]).filter(([i]) => lost(list[i]));
    if (em.length) { const r2 = await callSection('vocab', em.map((x) => x[1]), {}, p); em.forEach(([i, sp], j) => { list[i] = normVocab((r2.items || [])[j], sp); }); }
  } catch { /* نُبقي الأصل ونعلّمه */ }
  // ما أُعيد توليده يُراجَع كذلك: خيار واحد صحيح لا غير، وإلا أُعيد مرة ثم عُلِّم
  const again = new Set(); const rv = bad.filter((i) => list[i] && !list[i].warn && ['mcq', 'fill', 'odd'].includes(list[i].kind));
  if (rv.length) {
    let ok = await grammarReview(rv.map((i) => list[i]), p, 'vocab'); let left = rv.filter((i, j) => !ok[j]);
    if (left.length) {
      try { const sp = left.map((i) => { const o = list[i]; return { kind: o.kind, unit: o.unit, unitTitle: o.unitTitle, target: o.target, words: o.words }; }); const r3 = await callSection('vocab', sp, {}, p); left.forEach((i, j) => { const n = normVocab((r3.items || [])[j], sp[j]); if (n && !n.warn) list[i] = n; }); ok = await grammarReview(left.map((i) => list[i]), p, 'vocab'); left = left.filter((i, j) => !ok[j]); } catch { /* تُعلَّم */ }
      left.forEach((i) => again.add(i));
    }
  }
  await regenAmbig(list, p, 'vocab');
  bad.forEach((i) => { const w = vocabBad(list[i], p.grade); if (w.length) { list[i].warn = true; list[i].why = 'كلمات من خارج المنهج: ' + w.join('، '); } else if (ambigPrep(list[i])) { list[i].warn = true; list[i].why = 'تحقّق: قد يصحّ أكثر من خيار (حروف جر أو أدوات أو روابط)'; } else if (again.has(i)) { list[i].warn = true; list[i].why = 'تحقّق: قد يصحّ أكثر من خيار'; } });
  return list;
}


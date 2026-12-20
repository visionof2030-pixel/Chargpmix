// ===== فاحص لغتي الآلي (قواعد قطعية فقط؛ لا يعتمد على الذكاء الاصطناعي) =====
// يُرجع نصّ السبب إن كانت الفقرة معيبة، وإلا ''. كل قاعدة هنا تُطلق فقط حين يكون العيب مؤكَّدًا.
const arTash = (s) => String(s || '').replace(/[\u064B-\u065F\u0670\u0640]/g, '');
const arTok = (s) => arTash(s).replace(/[^\u0621-\u064A\s]/g, ' ').split(/\s+/).filter(Boolean);
const arStemHas = (it, re) => re.test(arTash(it.stem || ''));

// 1) إملاء: خياران لا يختلفان إلا في موضع علامة التنوين/التشكيل، أو بدائل مختلَقة لا يكتبها طالب
function arChkSpell(it) {
  if (it.comp !== 'spell' || it.kind !== 'mcq') return '';
  if (!arStemHas(it, /ضبط|حرك|تشكيل|الشكل الصحيح للحرك/)) {
    const seen = new Set();
    for (const o of it.options) { const k = arTash(o).trim(); if (seen.has(k)) return 'خياران لا يختلفان إلا في التشكيل أو موضع علامة التنوين، فهما الكلمة نفسها'; seen.add(k); }
  }
  for (const o of it.options) if (/أء|ءأ|أأ|أا|ئئ|ؤؤ|ئء|ءئ|ءء/.test(arTash(o))) return 'خيار «' + o + '» كلمة مختلَقة لا يقع فيها الطلاب (همزتان متجاورتان)';
  return '';
}

// 2) الأسماء الخمسة: عدّ الخيارات التي استُعمل فيها الاسم بالحرف الصحيح حسب ما قبله
const AR_5N = { 'أبو': 'و', 'أبا': 'ا', 'أبي': 'ي', 'أخو': 'و', 'أخا': 'ا', 'أخي': 'ي', 'ذو': 'و', 'ذا': 'ا', 'ذي': 'ي', 'حمو': 'و', 'حما': 'ا', 'حمي': 'ي' };
const AR_JAR = new Set(['على', 'إلى', 'من', 'عن', 'في', 'ب', 'ل', 'ك', 'مع', 'عند', 'نحو', 'حتى']);
const AR_NASB = new Set(['إن', 'أن', 'لكن', 'كأن', 'ليت', 'لعل', 'لن', 'كي', 'لقد']);
function ar5nUse(opt) {
  const t = arTok(opt); const out = [];
  for (let i = 0; i < t.length; i++) {
    const m5 = t[i].match(/^(أبو|أبا|أبي|أخو|أخا|أخي|حمو|حما|حمي|ذو|ذا|ذي)(ك|ه|ها|هم|هما|كم|كما|نا)?$/);
    if (!m5) continue; const base = m5[1];
    const prev = t[i - 1] || ''; let need = '';
    if (AR_JAR.has(prev)) need = 'ي';
    else if (AR_NASB.has(prev) || /^(رأيت|شاهدت|سمعت|أكرمت|زرت|قابلت|أحببت|احترمت|ناديت|عرفت|رأينا|زرنا|قابلنا)$/.test(prev)) need = 'ا';
    else if (!prev || /^(جاء|حضر|وصل|قام|وقف|قال|يزور|يحب|يساعد|ساعد|هذا|هذه|ها|هو|و|ف)$/.test(prev)) need = 'و';
    if (need) out.push(AR_5N[base] === need);
  }
  return out;
}
function arChk5n(it) {
  if (it.kind !== 'mcq' || !/الأسماء الخمسة/.test(it.lesson || '')) return '';
  const ask = arStemHas(it, /(بشكل|بصورة|بصيغة)?\s*(صحيح|صحيحة|سليم|سليمة)/) && !arStemHas(it, /خاطئ|خطأ|غير صحيح|غير سليم/);
  if (!ask) return '';
  const good = it.options.filter((o) => { const u = ar5nUse(o); return u.length && u.every(Boolean); });
  return good.length >= 2 ? 'أكثر من خيار صحيح: ' + good.map((g) => '«' + g + '»').join(' و') + ' (الأسماء الخمسة مستعملة فيها استعمالًا صحيحًا)' : '';
}

// 3) النفي: «أي صياغة خاطئة؟» لا تقبل أكثر من خيار واحد خاطئ
function arNegBad(o) {
  const t = arTok(o); if (!t.length) return false;
  if (t[0] === 'ليس' && t[1] && /ة$/.test(t[1])) return true; // ليس سارةُ… (تأنيث: ليست)
  if (t[0] === 'لا' && t[1] && !/^ال/.test(t[1]) && /^[\u0621-\u064A]+$/.test(t[1]) && /(ة|ه)$/.test(t[1])) return true;
  return false;
}
function arChkNeg(it) {
  if (it.kind !== 'mcq' || !/المنفية/.test(it.lesson || '')) return '';
  if (!arStemHas(it, /خاطئ|خطأ|غير صحيح|غير سليم/)) return '';
  const bad = it.options.filter(arNegBad);
  return bad.length >= 2 ? 'أكثر من خيار خاطئ: ' + bad.map((g) => '«' + g + '»').join(' و') : '';
}

// 4) الجزم بـ«لم» والنصب بـ«لن»: علامة آخر الفعل في المفتاح
function arChkJazm(it) {
  if (it.kind !== 'mcq') return '';
  const raw = String(it.options[it.ans] || '').split(/\s+/).filter(Boolean);
  const i = raw.findIndex((w) => /^(لم|لن)$/.test(arTash(w))); if (i < 0 || !raw[i + 1]) return '';
  const jaz = arTash(raw[i]) === 'لم'; const v = raw[i + 1]; const plain = arTash(v);
  if (!/^[يتنأ]/.test(plain) || /[وياى]$/.test(plain) || /(ان|ون|ين)$/.test(plain)) return '';
  const tail = v.replace(/[^\u0621-\u064A\u064B-\u0652]/g, '').match(/[\u0621-\u064A]([\u064B-\u0652]*)$/); if (!tail || !tail[1]) return '';
  if (jaz && !/\u0652/.test(tail[1])) return 'الفعل بعد «لم» في المفتاح غير مجزوم (علامته ليست السكون)';
  if (!jaz && !/\u064E/.test(tail[1])) return 'الفعل بعد «لن» في المفتاح غير منصوب';
  return '';
}

// 5) ظروف الزمان والمكان، واسم الفاعل: المفتاح لا بد أن يحوي ما يُسأل عنه
const AR_ZMN = new Set(['صباحا', 'صباح', 'مساء', 'ليلا', 'نهارا', 'ظهرا', 'عصرا', 'فجرا', 'أمس', 'غدا', 'اليوم', 'يوما', 'حين', 'حينئذ', 'إذ', 'إذا', 'بعد', 'قبل', 'أثناء', 'خلال', 'أبدا', 'دائما', 'عام', 'عاما', 'شهرا', 'سنة', 'أسبوعا', 'ساعة', 'ساعات', 'مساءً', 'صباحً']);
const AR_MKN = new Set(['فوق', 'تحت', 'أمام', 'خلف', 'وراء', 'يمين', 'يسار', 'شمال', 'حول', 'بين', 'دون', 'عند', 'لدى', 'هنا', 'هناك', 'ثم', 'قرب', 'بجانب', 'جانب', 'مكان', 'مكانا', 'داخل', 'خارج', 'أسفل', 'أعلى', 'وسط', 'إزاء', 'تجاه', 'قدام']);
function arChkZarf(it) {
  if (it.kind !== 'mcq') return '';
  const z = arStemHas(it, /ظرف\s*(الزمان|زمان)/); const m = arStemHas(it, /ظرف\s*(المكان|مكان)/);
  if (!z && !m) return '';
  if (arStemHas(it, /غير|ليس|عدا|(^|\s)لا\s|لم\s/)) return '';
  const k = arTok(it.options[it.ans] || '').map((w) => w.replace(/[ًٌٍ]/g, ''));
  const hasZ = k.some((w) => AR_ZMN.has(w)); const hasM = k.some((w) => AR_MKN.has(w));
  if (z && !m && !hasZ) return 'المفتاح لا يحوي ظرف زمان معروفًا';
  if (m && !z && !hasM) return 'المفتاح لا يحوي ظرف مكان معروفًا';
  return '';
}
function arChkFa3il(it) {
  if (it.kind !== 'mcq' || !arStemHas(it, /اسم\s+فاعل|اسم الفاعل/) || arStemHas(it, /ليس|غير|خاطئ|ما عدا/)) return '';
  const hit = (s) => arTok(s).some((w) => { const x = w.replace(/^(ال|وال|بال)/, '').replace(/(ون|ين|ان|ات|ة)$/, ''); return /^[\u0621-\u064A]ا[\u0621-\u064A][\u0621-\u064A]$/.test(x) || /^م[\u0621-\u064A]{3,6}$/.test(x); });
  return hit(it.options[it.ans] || '') ? '' : 'المفتاح لا يحوي اسم فاعل';
}

// 6أ) إملاء بفراغ جزئي: خيارات حروف أو أشلاء كلمات لا كلمات كاملة (صياغة مشوّهة)
function arChkFrag(it) {
  if (it.comp !== 'spell' || it.kind !== 'mcq' || !/ـ/.test(it.stem || '')) return '';
  return it.options.every((o) => arTash(o).replace(/[^\u0621-\u064A]/g, '').length <= 3) ? 'الخيارات حروف أو أشلاء كلمات لا كلمات كاملة، فصياغة السؤال مشوّهة؛ اجعل الخيارات كلمات كاملة' : '';
}

// 6) خيارات متكررة عمومًا بعد حذف التشكيل (ما عدا الإعراب/الحركات)
function arChkDup(it) {
  if (it.kind !== 'mcq' || it.comp === 'spell') return '';
  const ex = it.comp === 'gram' || it.comp === 'style' || it.comp === 'cls' || arStemHas(it, /ضبط|حرك|تشكيل|الإعراب|علامة/);
  if (ex) return '';
  const s = new Set(); for (const o of it.options) { const k = arTash(o).trim(); if (k && s.has(k)) return 'خياران متطابقان بعد حذف التشكيل'; s.add(k); }
  return '';
}

// 7) ربط أسئلة الفهم بالنص: الكلمة أو العبارة المقتبسة في السؤال بعد «كلمة/عبارة/يقول/ورد…» لا بد أن تكون من النص
const arLoose = (w) => arTash(w).replace(/^(وال|فال|بال|كال|لل|ال|و|ف|ب|ل|ك|س)(?=.{3,})/, '').replace(/(ها|هم|هما|هن|كم|نا|ون|ين|ان|ات|ة|ه|ي|ا)$/, '');
function arChkGround(it, passage) {
  if (it.comp !== 'read' || it.kind !== 'mcq' || !passage) return '';
  const P = arTok(passage).map(arLoose); const has = (w) => { const l = arLoose(w); return l.length >= 2 && P.some((x) => x === l || (l.length >= 4 && (x.startsWith(l) || l.startsWith(x)) && Math.abs(x.length - l.length) <= 2)); };
  const stem = arTash(it.stem || ''); const lead = '(?:كلمة|كلمات|عبارة|لفظ|لفظة|جملة|قول|يقول|ورد|وردت|جاءت|جاء|الفعل|الاسم|التعبير|قوله)';
  const re = new RegExp(lead + '[^«»"()]{0,14}(?:«([^»]+)»|"([^"]+)"|\\(([^)]+)\\))', 'g'); let m;
  while ((m = re.exec(stem))) {
    const term = m[1] || m[2] || m[3]; const ws = arTok(term); if (!ws.length || ws.length > 8 || /[،,]/.test(term)) continue;
    const hit = ws.filter(has).length;
    if (hit / ws.length < 0.7) return 'الكلمة أو العبارة «' + arTash(term).trim() + '» التي يسأل عنها السؤال لم ترد في النص؛ اجعل السؤال عن كلمة أو جملة وردت في النص نفسه';
  }
  return '';
}

// 8) النفي الاسمي: لا يصح أكثر من خيار اسمي منفي (ليس/ليست، أو «ما» بعدها اسم معرَّف)
function arNomNeg(o) { const t = arTok(o); if (!t.length) return false; if (/^(ليس|ليست|ليسا|ليسوا)$/.test(t[0])) return true; return t[0] === 'ما' && !!t[1] && /^ال/.test(t[1]) && !(t.includes('إلا')); }
function arChkNomNeg(it) {
  if (it.kind !== 'mcq' || !/المنفية/.test(it.lesson || '') || !arStemHas(it, /اسمية/) || arStemHas(it, /فعلية|خاطئ|خطأ|غير صحيح|غير سليم|ليست|لا تعد|لا تعبر/)) return '';
  const g = it.options.filter(arNomNeg); return g.length >= 2 ? 'أكثر من خيار يصح أن يكون جملة اسمية منفية: ' + g.map((x) => '«' + x + '»').join(' و') : '';
}

// 9) إملاء: صور خاطئة شائعة معروفة بصوابها. المفتاح في «اختر الصحيح» لا يكون صورة خاطئة، ولا يكون في «اختر الخطأ» صورة صحيحة إذا وُجدت فيها صورة خاطئة
const AR_HAMZA = { شئون: 'شؤون', شئونه: 'شؤونه', شئونهم: 'شؤونهم', مسئول: 'مسؤول', مسئولية: 'مسؤولية', مسؤل: 'مسؤول', مسئولين: 'مسؤولين', هادء: 'هادئ', بطئ: 'بطيء', تفائل: 'تفاؤل', تفائلا: 'تفاؤلا', شيأ: 'شيئا', جزأ: 'جزءا', مبدئ: 'مبدأ', متأخرا: 'متأخرا', قرائة: 'قراءة', بناْ: 'بناء', سماْ: 'سماء', جزاْ: 'جزاء', هدوْ: 'هدوء', يتبوء: 'يتبوأ', ملئ: 'ملء' };
const AR_HAMZA_OK = new Set(Object.values(AR_HAMZA));
function arChkHamza(it) {
  if (it.kind !== 'mcq' || it.comp !== 'spell') return '';
  const wrongIn = (o) => arTok(o).filter((w) => w in AR_HAMZA && AR_HAMZA[w] !== w && !AR_HAMZA_OK.has(w));
  const askWrong = arStemHas(it, /خاطئ|خطأ|غير صحيح|غير سليم/) && !arStemHas(it, /صوب|صحح/); const key = it.options[it.ans] || '';
  const wk = wrongIn(key);
  if (!askWrong && wk.length && !arStemHas(it, /صوب|صحح/)) return 'المفتاح «' + key + '» يحوي صورة إملائية خاطئة معروفة «' + wk[0] + '» والصواب «' + AR_HAMZA[wk[0]] + '»';
  if (askWrong && !wk.length && it.options.some((o, i) => i !== it.ans && wrongIn(o).length)) return 'السؤال عن الصورة الخاطئة لكن في الخيارات الأخرى صورة خاطئة أيضًا';
  return '';
}

// 10) مطابقة الكلمة المسؤول عنها للجملة المقتبسة في السؤال (إعراب/صنف/أسلوب)
function arChkQuoted(it) {
  if (it.kind !== 'mcq' || it.comp === 'read' || it.comp === 'spell') return '';
  const m = (it.stem || '').match(/[«"]([^»"]{8,})[»"].*?(?:كلمة|لفظ|الكلمة)\s*[«"(]([^»")]+)[»")]/); if (!m) return '';
  const sent = arTok(m[1]); const t = arTok(m[2]); if (t.length !== 1 || sent.length < 2) return '';
  return sent.includes(t[0]) ? '' : 'الكلمة «' + m[2].trim() + '» المسؤول عنها ليست بنصّها في الجملة المقتبسة؛ اكتبها كما وردت في الجملة';
}

// 11) «صوّب/صحّح الخطأ»: المفتاح لا يساوي الجملة المقتبسة نفسها، والخيارات تصوّب تلك الجملة لا شيئًا آخر
const arAskFix = (it) => /صوب|صحح|تصويب/.test(arTash(it.stem || it.ins || ''));
function arQuotedSent(txt) {
  const all = []; const re = /«([^»]+)»|\(([^)]+)\)/g; let m;
  while ((m = re.exec(String(txt || '')))) { const q = m[1] || m[2]; if (arTok(q).length >= 3) all.push(q); }
  return all.length ? all[0] : '';
}
function arChkFix(it) {
  if (it.kind === 'do') {
    const sT = arTash(it.s || ''); const iT = arTash(it.ins || '');
    if (/(^|\s)(صوب|صحح)\s/.test(sT) && !/صوب|صحح|تصويب/.test(iT)) return 'نص الفقرة يقول «صوّب/صحّح» لكن المطلوب (' + (it.ins || '') + ') شيء آخر؛ اجعل التعليمة واحدة والجملة المعروضة هي المعيبة فقط';
    if (!/صوب|صحح|تصويب/.test(iT)) return '';
    const a = String(it.answer || '').trim(); const t = String(it.s || '').trim();
    return a && t && a.replace(/[.\s]+$/g, '') === t.replace(/[.\s]+$/g, '') ? 'إجابة التصويب هي الجملة نفسها بلا أي تغيير' : '';
  }
  if (it.kind !== 'mcq' || !arAskFix(it)) return '';
  const S = arQuotedSent(it.stem); if (!S || /_{2,}|ـ|\.{3}|…/.test(S)) return '';
  const norm = (x) => String(x).replace(/[.؟?!،\s]+$/g, '').replace(/\s+/g, ' ').trim(); const sN = norm(S);
  const key = norm(it.options[it.ans] || '');
  if (key === sN) return 'المفتاح هو الجملة المقتبسة نفسها بلا تصويب؛ اجعل المفتاح هو الجملة بعد إصلاح الخطأ';
  const toks = arTok(S).map(arLoose);
  const overlap = (o) => { const ot = arTok(o).map(arLoose); return toks.filter((w) => ot.includes(w)).length / toks.length; };
  if (it.options.some((o) => /تصحيح|تصويب|لا يوجد|لتصبح|تصبح/.test(arTash(o)))) return '';
  const avgT = it.options.reduce((a, o) => a + arTok(o).length, 0) / it.options.length;
  if (Math.max(...it.options.map(overlap)) < (avgT >= 4 ? 0.6 : 0.01)) return 'الخيارات لا تصوّب الجملة المقتبسة (ليست صيغًا منها)؛ اجعل كل خيار الجملة نفسها بتصويب مختلف';
  const same = it.options.filter((o) => norm(o) === sN).length; if (same >= 2) return 'أكثر من خيار يطابق الجملة المقتبسة';
  return '';
}

// 12) مقعد الهمزة: ما يذكره السؤال («على ياء/نبرة، على واو، على ألف، على السطر») يوافق الحرف في المفتاح
function arChkSeat(it) {
  if (it.comp !== 'spell' || it.kind !== 'mcq') return '';
  const st = arTash(it.stem || ''); if (/خاطئ|خطأ|غير صحيح|غير سليم|صوب|صحح/.test(st) || !/الهمزة/.test(st)) return '';
  if (/إذا كانت|اذا كانت|لأن|متى|ما قبلها|ما حركة/.test(st)) return ''; // أسئلة قاعدة أو تعليل لا كلمات
  const key = arTash(it.options[it.ans] || '');
  const need = /على\s+(ال)?(ياء|نبرة)/.test(st) ? ['ئ', 'ياء'] : /على\s+(ال)?واو/.test(st) ? ['ؤ', 'واو'] : /على\s+(ال)?ألف/.test(st) ? ['[أإآ]', 'ألف'] : /على\s+السطر/.test(st) ? ['ء', 'السطر'] : null;
  if (!need) return '';
  if (!it.options.some((o) => /[ءأإؤئ]/.test(arTash(o)))) return ''; // خيارات تعليلات لا كلمات
  return new RegExp(need[0]).test(key) ? '' : 'السؤال عن همزة مكتوبة على ' + need[1] + ' لكن المفتاح «' + (it.options[it.ans] || '') + '» ليس فيه ذلك؛ اجعل المفتاح كلمة همزتها على ' + need[1];
}

// 13) الهمزة: (أ) أكثر من كلمة مختلفة تحقق مقعد الهمزة المطلوب، (ب) المفتاح يحوي همزة في الموضع المسؤول عنه (متطرفة/متوسطة)
const arSkel = (o) => arTash(o).replace(/[أإؤئء]/g, 'ء').replace(/[آا]/g, 'ا').replace(/[^\u0621-\u064A]/g, '');
const arHamEnd = (w) => /[ءأإؤئ](ا)?$/.test(w.replace(/[ةهي]$/, (m) => m === 'ة' ? '' : m).replace(/ً/g, ''));
function arChkHamzaPos(it) {
  if (it.comp !== 'spell' || it.kind !== 'mcq') return '';
  const st = arTash(it.stem || ''); if (!/الهمزة/.test(st) || /إذا كانت|لأن|متى|ما قبلها|ما حركة/.test(st)) return '';
  const key = arTok(it.options[it.ans] || '').filter((w) => /[ءأإؤئ]/.test(w));
  const ex = it.options.map(arSkel); const distinct = new Set(ex).size === ex.length;
  const end = /المتطرفة/.test(st); const mid = /المتوسطة/.test(st);
  if ((end || mid) && key.length) {
    const ok = key.some((w) => { const h = [...w].map((c, i) => (/[ءأإؤئ]/.test(c) ? i : -1)).filter((i) => i >= 0); return h.some((i) => { const tail = w.slice(i + 1); const atEnd = tail === '' || tail === 'ا'; return end ? atEnd : !atEnd; }); });
    if (!ok) return 'السؤال عن الهمزة ' + (end ? 'المتطرفة' : 'المتوسطة') + ' لكن المفتاح «' + (it.options[it.ans] || '') + '» همزته ليست ' + (end ? 'في آخر الكلمة' : 'وسط الكلمة');
  }
  if (distinct && !/خاطئ|خطأ|غير صحيح|غير سليم|صوب|صحح/.test(st)) {
    const need = /على\s+(ال)?(ياء|نبرة)/.test(st) ? /ئ/ : /على\s+(ال)?واو/.test(st) ? /ؤ/ : /على\s+(ال)?ألف/.test(st) ? /[أإ]/ : /على\s+السطر/.test(st) ? /ء/ : null;
    if (need) { const g = it.options.filter((o) => need.test(arTash(o))); if (g.length >= 2) return 'أكثر من خيار تتحقق فيه الصفة المطلوبة للهمزة: ' + g.map((x) => '«' + x + '»').join(' و'); }
  }
  return '';
}

// 14) «اختر الخطأ»: المفتاح لا يكون استعمالًا صحيحًا معروفًا (أسماء خمسة، توكيد لفظي، نفي مؤنث…)
function arChkWrongAsk(it) {
  if (it.kind !== 'mcq' || !arStemHas(it, /خاطئ|خطأ|غير صحيح|غير سليم|لا تعد صحيح/) || arStemHas(it, /صوب|صحح|تصويب/)) return '';
  const key = it.options[it.ans] || ''; const kt = arTok(key);
  if (/التوكيد/.test(it.lesson || '')) { for (let i = 1; i < kt.length; i++) if (kt[i] === kt[i - 1] && kt[i].length >= 3) return 'المفتاح «' + key + '» فيه توكيد لفظي صحيح (تكرار الكلمة نفسها)، فليس خطأً'; }
  if (/الأسماء الخمسة/.test(it.lesson || '')) { const u = ar5nUse(key); if (u.length && u.every(Boolean)) return 'المفتاح «' + key + '» يستعمل الاسم من الأسماء الخمسة استعمالًا صحيحًا، فليس خطأً'; }
  if (/المنفية/.test(it.lesson || '') && /^(ليس|لم|لن)$/.test(kt[0] || '') && !arNegBad(key) && kt[0] !== 'ليس') return 'المفتاح «' + key + '» صياغة نفي صحيحة، فليس خطأً';
  return '';
}

function arDetCheck(it, passage) {
  if (!it) return '';
  if (it.kind === 'do') { for (const f of [arChkFix, (typeof arChkDo === 'function' ? arChkDo : () => ''), (typeof arChkUl === 'function' ? arChkUl : () => '')]) { try { const w = f(it); if (w) return w; } catch (e) { /* لا شيء */ } } return ''; }
  if (it.kind !== 'mcq' || !Array.isArray(it.options)) return '';
  for (const f of [arChkGround, arChkWrongAsk, arChkFix, arChkSeat, arChkHamzaPos, arChkFrag, arChkHamza, arChkNomNeg, arChkQuoted, arChkSpell, arChk5n, arChkNeg, arChkJazm, arChkZarf, arChkFa3il, arChkDup, ...(typeof AR_EXTRA === 'undefined' ? [] : AR_EXTRA)]) { try { const w = f(it, passage); if (w) return w; } catch (e) { /* لا يُعطِّل التوليد */ } }
  return '';
}

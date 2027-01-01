// ===================== إدارة التعليم: يكتب المستخدم المدينة فقط =====================
// المناطق: «الإدارة العامة للتعليم بمنطقة …»، والمحافظات: «… بمحافظة …»، وبالإنجليزي «Education Directorate in …»
const DIR_PLACES = [
  ['Riyadh', 'الرياض', 'r', 'riyadh riyad الرياض رياض'], ['Makkah', 'مكة المكرمة', 'r', 'makkah makka mecca mekkah مكة مكه المكرمة'],
  ['Madinah', 'المدينة المنورة', 'r', 'madinah madina medina almadinah المدينة المنورة'], ['Eastern Province', 'المنطقة الشرقية', 'e', 'eastern eastern province sharqiyah dammam الشرقية الدمام'],
  ['Qassim', 'القصيم', 'r', 'qassim qaseem gassim القصيم'], ['Asir', 'عسير', 'r', 'asir aseer abha عسير أبها ابها'], ['Tabuk', 'تبوك', 'r', 'tabuk tabouk تبوك'],
  ['Hail', 'حائل', 'r', "hail ha'il haeel حائل حايل"], ['Northern Borders', 'الحدود الشمالية', 'r', 'northern borders arar الحدود الشمالية عرعر'], ['Jazan', 'جازان', 'r', 'jazan jizan gizan جازان جيزان'],
  ['Najran', 'نجران', 'r', 'najran نجران'], ['Al-Baha', 'الباحة', 'r', 'baha albaha الباحة'], ['Al-Jouf', 'الجوف', 'r', 'jouf aljouf jawf الجوف'],
  ['Jeddah', 'جدة', 'g', 'jeddah jedda jiddah jidda جدة جده'], ['Taif', 'الطائف', 'g', 'taif altaif الطائف طائف'], ['Al-Ahsa', 'الأحساء', 'g', 'ahsa alahsa hasa alhasa الأحساء الاحساء'],
  ['Hafr Al-Batin', 'حفر الباطن', 'g', 'hafr albatin hafr al batin حفر الباطن'], ['Al-Kharj', 'الخرج', 'g', 'kharj alkharj الخرج'], ['Al-Qunfudhah', 'القنفذة', 'g', 'qunfudhah qunfudah القنفذة'],
  ['Bisha', 'بيشة', 'g', 'bisha bishah بيشة'], ['Al-Qurayyat', 'القريات', 'g', 'qurayyat alqurayyat القريات'], ['Al-Majmaah', 'المجمعة', 'g', 'majmaah almajmaah المجمعة'],
  ['Shaqra', 'شقراء', 'g', 'shaqra شقراء'], ['Wadi Al-Dawasir', 'وادي الدواسر', 'g', 'wadi aldawasir dawasir وادي الدواسر'], ['Al-Zulfi', 'الزلفي', 'g', 'zulfi alzulfi الزلفي'],
  ['Al-Mikhwah', 'المخواة', 'g', 'mikhwah المخواة'], ['Muhayil', 'محايل', 'g', 'muhayil mahayel محايل'], ['Sabya', 'صبيا', 'g', 'sabya صبيا'], ['Yanbu', 'ينبع', 'g', 'yanbu ينبع'],
  ['Al-Laith', 'الليث', 'g', 'laith allaith الليث'], ['Rabigh', 'رابغ', 'g', 'rabigh رابغ'], ['Unaizah', 'عنيزة', 'g', 'unaizah onaizah عنيزة'], ['Al-Rass', 'الرس', 'g', 'rass alrass الرس'],
];
const dirNorm = (v) => String(v || '').toLowerCase().replace(/[ًٌٍَُِّْـ]/g, '').replace(/^(al[-\s]?|the\s+)/, '').replace(/[-']/g, ' ').replace(/\s+/g, ' ').trim();
function dirCity(v) {
  return String(v || '').trim()
    .replace(/^(the\s+)?(general\s+)?(administration|directorate)\s+(of\s+)?(education\s+)?(in|of|at)\s+/i, '').replace(/^education\s+(directorate|department|office)\s+(in|of|at)\s+/i, '')
    .replace(/^(الإدارة العامة للتعليم|الادارة العامة للتعليم|إدارة التعليم|ادارة التعليم|إدارة تعليم|ادارة تعليم)\s*/, '').replace(/^(في\s+)?(بمنطقة|بمحافظة|منطقة|محافظة|ب)\s*/, '').replace(/^في\s+/, '').trim();
}
function dirPlace(city) {
  const n = dirNorm(city); if (!n) return null;
  return DIR_PLACES.find(([en, ar, k, al]) => dirNorm(en) === n || dirNorm(ar) === n || al.split(' ').some((a) => dirNorm(a) === n) || al.includes(n) && n.length > 3) || null;
}
function dirPhrase(city, subj) {
  city = String(city || '').trim(); if (!city) return '';
  const p = dirPlace(city);
  if (subj === 'math' || subj === 'ar' || subj === 'sc') { // ورقة عربية: لا كلمة إنجليزية في الرأس
    if (!p) return /[؀-ۿ]/.test(city) ? 'إدارة التعليم في ' + (/^(ال|منطقة|محافظة)/.test(city) ? '' : 'منطقة ') + city : '';
    return 'إدارة التعليم في ' + (p[2] === 'e' ? p[1] : p[2] === 'g' ? 'محافظة ' + p[1] : 'منطقة ' + p[1]);
  }
  return 'Education Directorate in ' + (p ? p[0] : city);
}
function dirUI() {
  const c = dirCity($('directorate').value); const el = $('dirPrev'); if (!el) return;
  const ph = dirPhrase(c, prefs().subject);
  el.textContent = c && ph !== $('directorate').value.trim() ? 'في الورقة: ' + ph : '';
}

// ===================== التذكير والتأنيث =====================
// صيغة الورقة تتبع المعلم/المعلمة (في المدارس السعودية الطلاب من جنس المعلم): تُكتشف تلقائياً من اسم المعلم أو المدرسة،
// ويمكن تغييرها يدوياً. لا تُغيَّر إلا عبارات القالب (اسم الطالب، المصحح، معلم المادة…)، لا نصوص الأسئلة.
const F_AR = new Set('نورة نوره سارة ساره فاطمة فاطمه مريم عائشة عايشة خديجة هند ريم ليلى ليلي هدى منى سلمى أمل امل أسماء اسماء شهد جود لمى لما رهف دانة دانه غادة هيفاء وفاء نجلاء عبير مها منيرة لطيفة حصة الجوهرة جواهر بشرى رنا رنيم روان ريما رزان شيماء عفاف ابتسام انتصار تهاني تهانى حنان حلا دلال رحاب سميرة سعاد صفاء فوزية مشاعل نوف هيا وعد أريج اريج بدور ندى نوال سحر سلوى عهود مرام منال هالة أماني اماني خلود أبرار ابرار أفنان افنان ميار شذى غدير لولوة رقية سمية زينب حياة جميلة نادية نجود ديما غلا جنى العنود عنود البندري موضي نجد بسمة هاجر آمنة امنة أروى اروى'.split(' '));
const F_LAT = new Set('noura nourah nora norah sarah sara fatima fatimah maryam mariam aisha aysha khadija khadijah hind reem layla laila leila huda hoda muna mona salma amal asma asmaa shahad joud jood lama rahaf dana ghada haifa wafa najla abeer maha munira muneera latifa hessa jawaher bushra rana raneem rawan rima reema razan shaima afaf ibtisam tahani hanan hala dalal rehab samira suad safa fawzia mashael nouf haya waad areej budoor nada nawal sahar salwa ohoud maram manal amani kholoud abrar afnan mayar shatha ghadeer ruqaya sumaya zainab zaynab hayat jamila nadia nujood lulwa deema dima ghala jana anoud alanoud bandari modhi hajar amna arwa'.split(' '));
const M_TA = new Set('حمزة اسامة أسامة طلحة عبيدة معاوية عروة قتيبة عكرمة حذيفة جبلة'.split(' '));
function detectGender(teacher, school) {
  const t = String(teacher || '').trim(); const sc = String(school || '');
  if (/بنات|girls/i.test(sc)) return { g: 'f', why: 'من اسم المدرسة' };
  if (/بنين|boys/i.test(sc)) return { g: 'm', why: 'من اسم المدرسة' };
  if (/^(ms|mrs|miss)\b/i.test(t) || /^(الأستاذة|الاستاذة|المعلمة|أ\.?\s*\/?\s*ة)/.test(t)) return { g: 'f', why: 'من لقب المعلمة' };
  if (/^mr\b/i.test(t) || /^(الأستاذ|الاستاذ|المعلم)\s/.test(t)) return { g: 'm', why: 'من لقب المعلم' };
  const first = t.replace(/^(ms|mrs|miss|mr|dr|teacher|t)\.?\s+/i, '').replace(/^(أ|د)\.?\s*\/?\s*/, '').split(/\s+/)[0] || '';
  if (!first) return null;
  if (F_AR.has(first) || F_LAT.has(first.toLowerCase())) return { g: 'f', why: 'من اسم المعلمة' };
  if (/[؀-ۿ]/.test(first)) return /ة$/.test(first) && !M_TA.has(first) ? { g: 'f', why: 'من اسم المعلمة' } : { g: 'm', why: 'من اسم المعلم' };
  return { g: 'm', why: 'من اسم المعلم' };
}
function setGender(g, man) {
  $('gender').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.v === g));
  if (man != null) $('gender').dataset.man = man ? '1' : '';
  if (EXAM) { FORMS.forEach((f) => { f.meta.gender = g; }); saveDraft(); if ($('pv').classList.contains('open')) renderPreview(); }
}
function genderAuto() {
  const d = detectGender($('teacher').value, $('school').value); const man = $('gender').dataset.man === '1';
  if (!man && d) setGender(d.g);
  const g = document.querySelector('#gender .on')?.dataset.v || 'm';
  $('genderHint').textContent = man ? 'اخترتها يدوياً.' : d ? `حُدِّدت تلقائياً ${d.why}: ${g === 'f' ? 'معلمة وطالبات' : 'معلم وطلاب'} — يمكنك تغييرها.` : 'تُحدَّد تلقائياً من اسم المعلم/ة أو المدرسة، ويمكنك تغييرها.';
}
const GZ = [[/عزيزي الطالب(?!ة)/g, 'عزيزتي الطالبة'], [/اسم الطالب(?![ةا/])/g, 'اسم الطالبة'], [/المصحح(?![ة/])/g, 'المصححة'], [/المراجع(?![ةي/])/g, 'المراجعة'], [/المدقق(?![ة/])/g, 'المدققة'], [/توقيعه(?!ا)/g, 'توقيعها'], [/معلم المادة/g, 'معلمة المادة'], [/مدير المدرسة/g, 'مديرة المدرسة'], [/المعلم:/g, 'المعلمة:'], [/استعن بالله ثم أجب/g, 'استعيني بالله ثم أجيبي'], [/تأكد من/g, 'تأكدي من'], [/أجب عن/g, 'أجيبي عن'], [/أجب عمّا/g, 'أجيبي عمّا'], [/يا أبطال/g, 'يا بطلات']];
const isFemF = (f) => !!(f && f.meta && f.meta.gender === 'f');
const gz = (t) => (isFemF(EXAM) && typeof t === 'string' ? GZ.reduce((x, [a, b]) => x.replace(a, b), t) : t);
// Word: نسخة من مكتبة docx يمر فيها كل نص بالتأنيث عند الحاجة
// lv: مستوى الضغط لتحديد عدد الصفحات (تقريبي في Word): نصغّر الخط والمسافات بنسبة المستوى
async function dxLevel() {
  try {
    const pt = exportParts()[0]; const h = withForm(pt.f, () => bodyOf(pt.ka));
    const html = isMathF(pt.f) || isEctF(pt.f) ? `<div class="msheet${isPrimF(pt.f) ? ' prim' : ''}">${h}</div>` : `<div class="sheet exp${isAuto() ? ' auto' : ''}" dir="ltr">${arabicToImages(h)}</div>`;
    return await pgPick(html, PGN);
  } catch (e) { console.error(e); return null; }
}
function gzDocx(lv) {
  const D0 = window.docx; const B = D0.TextRun; const P0 = D0.Paragraph;
  const z = lv && lv.z < 1 ? lv.z : 1; const cm = lv && lv.cmp ? 1 : 0; const sf = z * (cm ? 0.78 : 1); const lf = cm ? 0.92 : 1;
  const sz = (o) => (o && typeof o.size === 'number' && z < 1 ? { ...o, size: Math.max(14, Math.round(o.size * z)) } : o);
  class GTextRun extends B { constructor(o) { super(typeof o === 'string' ? gz(o) : o && typeof o.text === 'string' ? sz({ ...o, text: gz(o.text) }) : sz(o)); } }
  const out = Object.assign({}, D0, { TextRun: GTextRun });
  if (cm || z < 1) {
    class GPara extends P0 { constructor(o) { if (o && o.spacing) { const sp = { ...o.spacing }; if (typeof sp.before === 'number') sp.before = Math.round(sp.before * sf); if (typeof sp.after === 'number') sp.after = Math.round(sp.after * sf); if (typeof sp.line === 'number' && sp.line > 240) sp.line = Math.max(240, Math.round(sp.line * lf)); o = { ...o, spacing: sp }; } super(o); } }
    out.Paragraph = GPara;
  }
  return out;
}


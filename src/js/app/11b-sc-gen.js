// ============================================================
// التوليد من بنك الحقائق: البنك يحدد الفكرة والإجابة والمشتتات المُراجَعة، والذكاء الاصطناعي يبتكر السؤال، ثم فحوص مستقلة.
// - الاختيار من متعدد: نص السؤال مولَّد، والخيارات من مشتتات البنك المُراجَعة، ويُحكم على كل خيار وحده
// - صح وخطأ والمقالي: يعيد صياغة عبارة أو سؤال من البنك، وتبقى الإجابة والتصويب من البنك
// - التوصيل والمصطلح: وصف جديد للمصطلح نفسه، ويُفحص أنه لا ينطبق على بقية مصطلحات المجموعة
// - ما لا يجتاز الفحص تبقى مكانه صياغة البنك، فلا يتعطل الاختبار أبدًا
// ============================================================
const SC_GEN = ['b1-1', 'b2-1', 'c1-1', 'c2-1', 'c3-1', 'e3-1', 'x2-1', 'x3-1', 'm1-1', 'm1-2', 'm2-1', 'm2-2', 'm3-1', 'm3-2', 'so1-1', 'so1-2', 'dg1-1', 'dg1-2', 'is1-1', 'is1-2']; // مفاتيح المقررات المفعَّل لها التوليد
const scGenOn = (p) => SC_GEN.includes(scKey(p)) && !!scBankOf(p); // في كل مستويات الصعوبة، ومنها المبسَّط
const SCG = (() => {
  const nz = (s) => String(s || '').replace(/[\u064B-\u0652«»"'؟?.,،؛:()]/g, ' ').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim();
  const tri = (s) => { s = nz(s); const r = new Set(); for (let i = 0; i < s.length - 2; i++) r.add(s.slice(i, i + 3)); return r; };
  const sim = (x, y) => { let n = 0; x.forEach((t) => { if (y.has(t)) n++; }); return n / (x.size + y.size - n || 1); };
  let WHO = 'علوم'; // مادة المدقق في نصوص المراجعة
  const SOCW = 'دراسات اجتماعية'; const ISLW = 'دراسات إسلامية'; const ISL = () => WHO === ISLW; const SOC = () => WHO === SOCW || ISL(); const NSC = () => SOC() || WHO === 'مهارات رقمية'; // المواد غير العلمية ذات البنك
  const secG = (p) => /^[bcex]/.test(p.sgrade); // المقررات الثانوية أرقامها ورموزها لاتينية
  const DGT = () => WHO === 'مهارات رقمية'; const CODE = /[A-Za-z_)\]"]\s*(\*\*|[+*\/-]?=|[+*])|#|print|\*\*/;
  // المقاطع البرمجية في نص السؤال: تبقى كما هي حرفًا حرفًا
  const codes = (t) => { SC_DGT = true; return scLtrSplit(t).filter((z) => z[1] && /[=()*+"#]/.test(z[0])).map((z) => z[0].replace(/\s+/g, '')); };
  const dgNum = (n, src) => { if (/[0-9]/.test(src)) return n.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)); SC_DGT = true; return scLtrSplit(n).map(([t, l]) => (l && /[A-Za-z=*+]/.test(t) ? t : t.replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]))).join(''); };
  const HD = /[٠-٩0-9]/; const arr = (x) => [].concat(x);
  const phr = (x) => [...(x.D || []), ...(x.t || []), ...(x.f || []).map((v) => v[0]), ...(x.q || []).flatMap((v) => v[0]), ...(x.e || []).flatMap((v) => v[0]), ...(x.xp || []).flatMap((v) => v[0]), ...(x.ex || []).flatMap((v) => v[0])];
  const facts = (x) => [...(x.T && x.D ? [x.T + ': ' + x.D.join(' / ')] : []), ...(x.t || []), ...(x.f || []).map((v) => `خطأ شائع: «${v[0]}» والصواب: ${v[1]}`), ...(x.e || []).map((v) => v[1])].join(' • ');
  const F = { mcq: 'stem', tf: 's', match: 'b', term: 's', essay: 'q' }; const text = (i) => i[F[i.kind]] || '';
  const pairs = (t) => (DGT() ? (String(t).match(/[٠-٩]+|[0-9]+/g) || []).sort().join() : (String(t).replace(/([0-9])\.(?=[0-9])/g, '$1٫').match(/[٠-٩0-9٫]+ ?[^\s٠-٩0-9،؟.)]*/g) || []).map(nz).sort().join()); // كل عدد مع وحدته، بأرقام الصف كما هي
  const LT = (t) => String(t).match(/[A-Za-zΑ-ωµ°Ω][A-Za-zΑ-ωµ°Ω₀-₉⁰¹²³⁴-⁹⁺⁻/·]*|[⁰¹²³⁴-⁹⁺⁻]+/g) || []; // رموز ووحدات وأسس
  const ban = (a) => { const w = nz(a).split(' ').map((z) => z.replace(/^ال/, '')).filter((z) => z.length > 3); return w.length && w.length < 4 ? ` كلمات ممنوع كتابتها في النص بأي صورة: ${w.join('، ')}.` : ''; };
  const ANG = ['تنبؤ بما يحدث إذا تغير عامل', 'تفسير ملاحظة واقعية', 'استنتاج السبب من النتيجة', 'اختيار الإجراء المناسب', 'تمييز بين مفهومين متقاربين', 'مشاهدة في البيت أو المدرسة إن ناسبت الفكرة', 'نتيجة تجربة بسيطة', 'سؤال مباشر قصير بصياغة جديدة'];
  const ANGL = ['استنتاج المصطلح أو النوع من وصفه', 'موقف قصير لكاتب أو قارئ أو متحدث إن ناسب الفكرة', 'تمييز بين مفهومين متقاربين', 'السؤال عن السبب أو الفائدة إن كانت الإجابة سببًا', 'اختيار المثال المناسب', 'سؤال مباشر قصير بصياغة جديدة', 'سؤال مباشر قصير بصياغة جديدة'];
  const ANGS = ['استنتاج الاسم أو المفهوم من وصفه', 'السؤال عن السبب أو النتيجة إن كانت الإجابة كذلك', 'تمييز بين مفهومين أو مكانين أو حدثين متقاربين', 'صياغة تذكر معلومة من الحقائق ثم تسأل عن المطلوب', 'سؤال مباشر قصير بصياغة جديدة', 'سؤال مباشر قصير بصياغة جديدة'];
  const ANGI = ['استنتاج الاسم أو الحكم من وصفه', 'السؤال عن السبب أو الحكمة إن كانت الإجابة كذلك', 'تمييز بين مفهومين أو حكمين متقاربين', 'سؤال مباشر قصير بصياغة جديدة', 'سؤال مباشر قصير بصياغة جديدة', 'سؤال مباشر قصير بصياغة جديدة'];
  const ANGD = ['موقف قصير لمستخدم أمام الحاسب إن ناسب الفكرة', 'اختيار الأداة أو الإجراء المناسب', 'تمييز بين أداتين أو مفهومين متقاربين', 'توقع نتيجة خطوة', 'سؤال مباشر قصير بصياغة جديدة', 'سؤال مباشر قصير بصياغة جديدة'];
  const holy = (i) => ISL() && ((i.kind === 'tf' && !i.ans && /النبي|الرسول|رسول الله|صحاب|رضي الله|عليه السلام|آل البيت|أهل السنة|لقمان/.test(text(i))) /* عبارة خاطئة فيها نبي أو صحابي: لا يصوغها إلا البنك */ || /[﴿﴾«»]/.test([text(i), i.a, i.answer, i.fix, ...(i.options || [])].join(' ')) || /[،.] ?(فما|ما|فماذا|ماذا|فهل|هل) [^؟]*؟$/.test(text(i))); /* موقف فقهي: تغيير تفاصيله قد يغيّر حكمه */ // ما فيه آية أو حديث يبقى نصه كما هو من البنك، وكذلك التعريفات ومعاني الكلمات (التوصيل)
  const can = (i) => !!(!i.map && !holy(i) && !(ISL() && i.kind === 'match') && i.bk && !i.pic && F[i.kind] && !(i.kind === 'essay' && (i.table || !['explain', 'calc', 'experiment', 'example'].includes(i.form))));
  const isNum = (i) => HD.test(i.kind === 'mcq' ? i.options[i.ans] : i.kind === 'essay' && i.form === 'calc' ? i.answer : '') || (i.kind === 'mcq' && HD.test(i.stem)) || (DGT() && i.kind === 'mcq' && (CODE.test(i.stem) || CODE.test(i.options[i.ans])));
  function spec(i, x) {
    let r = (WHO === 'علوم' ? '' : `المادة ${WHO} لا علوم؛ لا تذكر اسم المادة أو المقرر أو الكتاب${NSC() ? '' : ' أو البلد'} في النص، واجعل النص مكتفيًا بنفسه يعرف الطالب منه وحده عمّ يُسأل. ${ISL() ? 'ممنوع كتابة آية أو حديث أو جزء منهما أو ذكر أن الله أو النبي ﷺ قال كذا، وممنوع تخيّل موقف أو حوار للنبي ﷺ أو نبي أو صحابي. الحكم الشرعي (واجب، سنة، مكروه، محرم، مباح…) وشرطه ومن يتعلق به والأعداد والأوقات والمواضع تبقى كما هي حرفيًا دون زيادة ولا نقص ولا تعميم، ولا تضف حكمًا ولا خلافًا ولا دليلًا من خارج الحقائق. اكتب بلغة محترمة واضحة، ولا تبدأ بطالب يدرس أو يقرأ، ولا تستعمل «ما هو» و«ما هي» و«من هم»، وسمِّ الشيء المسؤول عنه باسمه لا بضمير، واختم سؤال الاختيار بعلامة استفهام. ' : WHO === SOCW ? 'ممنوع كتابة آية أو حديث أو قول منسوب إلى أحد، وممنوع تخيّل حوار أو موقف أو تفصيل للنبي ﷺ أو الصحابة أو أي شخصية تاريخية؛ اكتف بما في الحقائق، ولا تغيّر اسمًا ولا سنة ولا عددًا، ولا تكتب كلمة «الشخص» بل الوصف الوارد في السؤال الأصلي، ولا تبدأ بطالب يدرس أو يقرأ. ' : DGT() ? 'الأوامر والدوال وأسماء المتغيرات والرموز والأعداد التي فيها تُكتب حرفيًا كما وردت، ولا تكتب أمرًا برمجيًا من عندك. ' : ''}`) + 'حقائق معتمدة: ' + facts(x).slice(0, 720) + ' • '; const a = i.kind === 'mcq' ? i.options[i.ans] : ''; const same = 'بالمعنى نفسه تمامًا، مع إبقاء كل الأعداد والوحدات والشروط كما هي: ';
    if (i.kind === 'mcq') r += isNum(i) ? `أعد صياغة هذا السؤال ${same}«${i.stem}»، والإجابة: ${a}` : `ابتكر سؤالًا جديدًا مبنيًا على هذه الحقائق وحدها، ولا تنسخ عباراتها ولا تضف معلومة علمية ليست فيها. كل تفصيل يجب أن يخدم الفكرة ويكون صحيحًا وواقعيًا؛ لا مكان ولا شخص للزينة ولا تشبيهات. سمِّ المواد والأشياء بأسمائها ولا تكتب «مادة» أو «عضو» مبهمًا إلا إن كان اسمها هو الإجابة. الإجابة الصحيحة حرفيًا: «${a}»، فاجعل السؤال تجيب عنه هذه العبارة وحدها تمامًا، وإن كان فيها ضمير (مثل: حمايته، وزنه، لأنها) فاذكر في السؤال الشيء الذي يعود عليه الضمير باسمه، ولا تغيّر موضوع الفكرة، واجعل صيغته تناسبها (لماذا: سبب، ماذا يحدث: نتيجة، ما اسم: اسم). والخيارات الأخرى حرفيًا: «${i.options.filter((_, k) => k !== i.ans).join('»، «')}». جملة أو جملتان لا تزيدان على ٢٥ كلمة، ولا تذكر الإجابة في النص.${ban(a)}`;
    if (i.kind === 'tf') r += `أعد صياغة هذه العبارة ${i.ans ? 'الصحيحة' : 'الخاطئة عمدًا'} بأسلوب جديد${SOC() ? '' : ' أو في موقف تطبيقي قصير'}، ${same}«${i.s}»${i.ans ? '' : ` (تصويبها: ${i.fix}) وتبقى خاطئة بالخطأ نفسه`}. لا تزيد على ١٨ كلمة، ولا تضف فكرة أخرى.`;
    if (i.kind === 'match' || i.kind === 'term') { const t = i.kind === 'match' ? i.a : i.answer; r += `المصطلح المطلوب حرفيًا: «${t}». اكتب وصفًا جديدًا مختصرًا له (لا يزيد على ١٤ كلمة) من وظيفته أو موقعه أو أثره أو مثال حقيقي عليه، بلا تشبيه ولا مكان مقحم، ينطبق عليه وحده. ابدأ بنوعه كما ورد في الحقائق حرفيًا، فإن لم يرد فيها نوعه فابدأ بـ«ما» أو «الذي/التي» ولا تخمّنه (لا تقل بروتين أو عضو أو تركيب أو جهاز من عندك)، ولا تذكر المصطلح ولا كلمة منه.${ban(t)}`; }
    if (i.kind === 'essay') r += `أعد صياغة هذا السؤال بأسلوب جديد ${same}«${i.q}»، بحيث تبقى إجابته النموذجية: ${i.answer}. جملتان على الأكثر، ولا تضف تجربة أو نتيجة ليست فيه.`;
    return { kind: i.kind === 'term' ? 'match' : i.kind, form: i.form || '', n: 0, ch: i.ch, chTitle: i.chTitle, lesson: i.lesson, obj: i.obj, lv: i.lv, mk: i.mk, ref: (WHO !== 'علوم' && i.kind === 'mcq' ? r.replace(' • ابتكر', ` • السؤال الأصلي: «${i.stem}»، فأبقِ أداة الاستفهام ونوع المطلوب كما هما وغيّر الصياغة والموقف. ابتكر`) : r).slice(0, 1490), pic: '', want: i.kind === 'tf' ? String(!!i.ans) : '', angle: i.kind === 'mcq' && !isNum(i) ? shuffle(WHO === 'علوم' ? ANG : ISL() ? ANGI : WHO === SOCW ? ANGS : WHO === 'مهارات رقمية' ? ANGD : ANGL)[0] + ' (إن لم تناسب الفكرة فاختر غيرها)' : '' };
  }
  // الكفايات: أداة السؤال تحدد نوع الإجابة، فلا يغيّرها الذكاء الاصطناعي (سبب، موضع، كيفية…)، وسؤال التعريف يبقى سؤال تعريف
  const ASK = [['why', /لماذا|لِ?مَ |سبب|تعليل|يعلل|فس[ّ]?ر/], ['on', /عل(ا|ى )مَ?|يدل/], ['in', /فيمَ?(?=\s)/], ['by', /بمَ?(?=\s)|بماذا/], ['how', /كيف/], ['where', /(^|[\s،؛:])ف?أين(?=\s)/], ['when', /(^|[\s،؛:])ف?متى(?=\s)/], ['cnt', /(^|[\s،؛:])ف?كم(?=\s)/], ['mada', /ماذا/]];
  const askOf = (t) => { const f = ASK.find(([, r]) => r.test(t)); return f ? f[0] : ''; };
  const askBad = (i, x, n) => { const a = i.options[i.ans]; if ((x.D || []).includes(a)) return !nz(n).includes(nz(x.T)) || !/المقصود|تعريف|معنى|المراد|يراد|يُراد|مفهوم/.test(n); if (a === x.T) return ['why', 'on', 'how', 'where', 'when', 'cnt'].includes(askOf(n)); return askOf(i.stem) !== askOf(n); };
  // الدراسات الإسلامية: لا يظهر حكم ليس في الأصل أو حقائقه ولا يسقط حكم من العبارة، وتبقى أداة السؤال موافقة لصيغة الخيارات
  const HK = [/(^|\s)(و|ف)?(ال)?(تجب|يجب|واجب|واجبة|واجبا|يوجب|توجب|وجب|وجبت|اوجب|اوجبت|وجوب|يلزم|تلزم|ملزم|الزام|فرض|فرضا|فريضة|تفرض|يفرض|يفترض|لا بد)(?=\s|$)/, /(^|\s)(و|ف)?(ال)?(يستحب|تستحب|مستحب|مستحبة|استحباب|يسن|تسن|سنة|سنن|سنية|مندوب|يندب|يفضل|ينبغي)(?=\s|$)/, /(^|\s)(و|ف)?(ال)?(يكره|تكره|مكروه|مكروهة|كراهة)(?=\s|$)/, /(^|\s)(و|ف)?(ال)?(يحرم|تحرم|محرم|محرمة|حرام|حرمة|تحريم|يمنع|ممنوع|لا يحل)(?=\s|$)/, /(^|\s)(و|ف)?(ال)?(يجوز|تجوز|جائز|جائزة|يباح|تباح|مباح|مباحة|يصح|تصح)(?=\s|$)/, /(^|\s)(و|ف)?(ال)?(ركن|ركنا|اركان)(?=\s|$)/, /(^|\s)(و|ف)?(ال)?(شرط|شرطا|شروط|يشترط)(?=\s|$)/];
  const hn = (t) => String(t || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[«»"'؟?.,،؛:()]/g, ' ').replace(/[أإآ]/g, 'ا').replace(/\s+/g, ' ').trim(); /* يحذف التشكيل دون فصل الكلمة ويبقي التاء المربوطة */
  // محاكاة آية أو حديث بلا أقواس: ثلاث كلمات متتابعة من نص في البنك لم تكن في السؤال الأصلي
  let QG = null;
  const qn = (t) => hn(t).replace(/\u0670/g, '').replace(/ٱ/g, 'ا').split(' ').filter(Boolean);
  const grams = (t) => { const w = qn(t), r = []; for (let k = 0; k + 2 < w.length; k++) r.push(w.slice(k, k + 3).join(' ')); return r; };
  const quoted = (o, n) => { if (!QG) { QG = new Set(); if (typeof SC_BANKS !== 'undefined') Object.keys(SC_BANKS).filter((k) => /^is/.test(k)).forEach((k) => (JSON.stringify(SC_BANKS[k].ideas).match(/﴿[^﴾]+﴾|«[^»]+»/g) || []).forEach((s) => grams(s.replace(/[﴿﴾«»]/g, '')).filter((g) => !/^((الله|لله|عز|وجل|تعالى|سبحانه|رسول|النبي|صلى|عليه|وسلم) ?){3}$/.test(g)).forEach((g) => QG.add(g)))); } const has = new Set(grams(o)); return /العصبة|تنوء|اولي القوة/.test(hn(n)) && !/العصبة/.test(hn(o)) || grams(n).some((g) => QG.has(g) && !has.has(g)); };
  const islBad = (i, x, n) => {
    const S0 = hn(text(i)), N0 = hn(n); if (quoted(`${text(i)} . ${facts(x)}`, n)) return 'نص منسوب'; if (/(^| )(لكون|لكونها|لكونه|بسبب|نظرا|لذلك|وعليه|وبالتالي|لتتحقق|ليتحقق|لتحقيق|لكي)( |$)/.test(N0) && !/(^| )(لكون|لكونها|لكونه|بسبب|نظرا|لذلك|وعليه|وبالتالي|لتتحقق|ليتحقق|لتحقيق|لكي)( |$)/.test(S0)) return 'زيادة'; /* تعليل لم يرد في الأصل */ if (/(^| )(لل|بال|من ال|الى ال|على ال|في ال|عن ال)[ء-ي]+ ال[ء-ي]{2,}ون( |$)/.test(N0) || /(ي|ت)جزيء/.test(N0)) return 'أسلوب'; /* نعت مرفوع بعد مجرور */ if (/(^| )اثنين من (ال)?(سنن|صفات|وصايا|علامات|فوائد|ثمرات|عبادات|ايات|نتائج|صور|حالات|خصال|مبطلات|حكم)( |$)/.test(N0) || /(^| )(اثنتين|اثنتان) من (ال)?(اداب|اسباب|اركان|شروط|واجبات|مظاهر|انواع|اثار|حقوق|مكروهات)( |$)/.test(N0)) return 'أسلوب'; /* مطابقة العدد للمعدود */
    if (/مقارنة ب|في افعاله|دراسات/.test(N0) && !/مقارنة ب|في افعاله|دراسات/.test(S0)) return 'أسلوب';
    { const st = (w) => w.replace(/[ؤئ]/g, 'ا').replace(/^[وف]?(ال|لل|ل|ب)?/, '').replace(/^[يت](?=...)/, '').replace(/(ها|هم|هما|ه|ة|ات|ين|ون|ا)$/, ''); const stop = /^(علل|اذكر|عدد|استنتج|بين|مثل|اثن|سبب|على|الى|كما|عند|الذي|التي|التى|هذا|هذه|ذلك|قول|ماذا|لماذا|كيف|علام|يدل|تدل|الله|مما|ياتي|مثال|سنت|ادب|صفت)/; const a = [...new Set(S0.split(' ').filter((w) => w.length > 2 && !stop.test(w)).map(st).filter((w) => w.length > 1))]; const b = new Set(N0.split(' ').map(st)); if (i.kind === 'essay' && a.length > 1 && a.filter((w) => b.has(w)).length < a.length / 2) return 'صيغة'; if (i.kind === 'tf' && a.length > 1 && !a.some((w) => b.has(w))) return 'صيغة'; } /* يبقى موضوع السؤال كما هو حتى تطابقه إجابته النموذجية */
    if (i.kind === 'tf') { const own = /^و(قت|عد|جه|جو|جب|رد|فق|صي|صا|صف|الد|ضع|ضو|حد|تر|سي|سع|سط|اح|اج|هو|هي|تعد|يعد|تعتبر|ليس|قع|قو|را|حي|لد|لي|ثن|ك[اي]ل)/; const st = (w) => w.replace(/^[وف]?(ال|لل|ل|ب)?/, '').replace(/(ها|هم|هما|ه|ة|ات|ين|ون|ا)$/, ''); const has = new Set(S0.split(' ').map(st)); if (N0.split(' ').some((w) => w.length > 4 && w[0] === 'و' && !own.test(w) && !has.has(st(w)))) return 'زيادة'; if (/(^| )(جميع|كافة|كل|سائر|دائما|ابدا|لاهلها|المخرج|يخرج)( |$)/.test(N0) && !/(^| )(جميع|كافة|كل|سائر|دائما|ابدا|لا|لم|لن|المخرج|يخرج)( |$)/.test(S0)) return 'زيادة'; } /* عطف أو تعميم لم يرد في العبارة الأصلية يغيّر حكمها */
    if (i.kind === 'essay' || i.kind === 'mcq') { const st = (w) => w.replace(/^[وفبلك]?(ال|لل)/, '').replace(/(ها|هم|هما|ه|ة|ات|ين|ون|ا)$/, ''); const ws = (t) => hn(t).split(' ').map(st).filter((w) => w.length > 2 && !/^(على|الى|كما|عند|بعد|قبل|غير|دون|هذا|هذه|ذلك|الذي|التي|الل|لله|مما|عليه|في)$/.test(w)); const old = new Set(ws(text(i))); const oth = new Set(i.kind === 'mcq' ? ws(i.options.filter((o, k) => k !== i.ans).join(' ')) : []); const an = new Set(ws(i.kind === 'mcq' ? i.options[i.ans] : i.answer)); if (new Set(ws(n).filter((w) => !old.has(w) && an.has(w) && !oth.has(w))).size >= (i.kind === 'mcq' ? 1 : 2)) return 'كشف الإجابة'; } /* كلمة أُدخلت في السؤال من نص الإجابة */
    const o = hn(text(i)); const m = hn(n); const src = `${o} ${hn(facts(x))} ${hn(i.answer || '')}`; if (/(^|\s)(التربوي|الروحي|النفسي|المعتمدة?|الكبد)|وجه الدلالة الشرعية|خاتميت|سبب اعتبار/.test(n) && !/التربوي|الروحي|النفسي/.test(text(i))) return 'زيادة'; if (i.kind === 'essay') { const V = /^(علل|اذكر|عدد|استنتج|استنبط|استخرج|قارن|بين|مثل|فسر|سم|وضح|اشرح|حدد)(?=\s|:|$)/; const a = (o.match(V) || [])[1]; const b = (m.match(V) || [])[1]; const same = (y) => (/^(استنتج|استنبط|استخرج)$/.test(y) ? 'f' : /^(اذكر|عدد|سم)$/.test(y) ? 'l' : y); if (!(b && o.split(' ').includes(b)) && (((a || b) && same(a) !== same(b)) || (/^(كم|ما|كيف|لماذا|متى|هل)\s/.test(o) && b))) return 'صيغة'; } if (m.split(' ').length > o.split(' ').length * 1.6 + 3) return 'زيادة'; if (HK.some((r) => (r.test(m) && !r.test(src)) || (i.kind === 'tf' && r.test(o) && !r.test(m)))) return 'حكم';
    if (/(^|\s)(ما|من) (هو|هي|هما|هم) |(وض[ّ]?ح|بي[ّ]?ن|اذكر) (ما|من) |(^|\s)من (الجهة|الشيء|الأمر|الفعل)|المتمثلة? في|الهداية النبوية|بمثابة|إجمالي|^من صف/.test(n)) return 'أسلوب';
    if (/لا |ليس|غير|إلا|دون|فقط/.test(text(i)) && i.kind === 'tf' && !/لا |ليس|غير|إلا|دون|بلا|فقط|عدم|وحد|يمنع|يقتصر|حصر/.test(n)) return 'صيغة';
    if (i.kind !== 'mcq') return ''; if (/(^|[\s،])ف?من (?!أمثلة|شروط|سنن)[^،]*؟$/.test(text(i)) && !/^(ما|أي|كم|بم|علام|لماذا|كيف|متى|أين)\s/.test(text(i)) && !/(^|[\s،])(ف?من|لمن|ف?أي) /.test(n)) return 'صيغة'; if (!/؟$/.test(n.trim())) return 'صيغة';
    const st = (c) => i.options.filter((z) => new RegExp('^' + c).test(z) && !/^(لا |ليس|بر |بول|بيت|باب|بلال|بسم)/.test(z)).length > 2; if (st('ب') && !/(^|\s)[وف]?(بم|بمَ|بماذا|كيف|بأي)(\s|$)/.test(n)) return 'صيغة'; if (st('ل') && !/(^|\s)[وف]?(لمن|لماذا|لم|لمَ|لأي)(\s|$)|سبب|حكمة|علة|فائدة|غاية/.test(n)) return 'صيغة';
    return '';
  };
  // فحص البرنامج قبل المراجعة: يعيد سبب الرفض أو ''
  function pre(i, x, o, n, seen, sec) {
    if (n.length < 10) return 'فارغ'; if (ISL()) { const w = islBad(i, x, n); if (w) return w; } if (NSC() && (i.kind === 'term' || i.kind === 'match') && /^(الذي|التي|الذين|اللذان|هو|هي) /.test(n)) return 'أسلوب'; /* وصف بلا اسم في أوله */ if (ISL() && /[«»]|(الله|النبي|الرسول|رسول الله|القرآن|الحديث|الآية)( ﷺ| تعالى| الكريم)? (يقول|قال|ذكر|أخبر)|(تعالى|ﷺ):/.test(n)) return 'نص منسوب'; if (SOC() && /[﴿﴾]|قال (الله|تعالى|رسول|النبي)|قوله (تعالى|ﷺ)|رواه|«[^»]{25,}»/.test(n)) return 'نص منسوب'; if (SOC() && (/الشخص|شخصية|(أثناء|خلال|عند) (دراس|قراء|مراجع|بحث)|طالب(ة)? (يقرأ|تقرأ|يدرس|تدرس)|التوجيه النبوي/.test(n) || (/النبي/.test(text(i)) && !/النبي|الرسول|رسول الله/.test(n)))) return 'أسلوب'; if (NSC() && i.kind === 'mcq' && i.options.some((o, k) => k !== i.ans && o.length > 5 && n.includes(o))) return 'صيغة'; /* مشتت مذكور في السؤال نفسه */ if (NSC() && i.kind === 'mcq' && (x.q || []).some((v) => Array.isArray(v[1]) && v[1].includes(i.options[i.ans])) && !/(^|\s)[فو]?أي(ٌّ|ّ)?(\s|$)|مما يأتي/.test(n)) return 'صيغة'; /* إجابة من عدة أمثلة: يبقى السؤال «أي مما يأتي» */ if (WHO !== 'علوم' && i.kind === 'mcq' && (/^لأن |الإجراء العلمي/.test(n) || askBad(i, x, n))) return 'صيغة'; if (DGT() ? /المهارات الرقمية|المقرر|(الصورة|الشكل|الرسم|النافذة|الجدول|المخطط|الكود|المقطع البرمجي) (المجاورة?|الآتية?|التالية?|أدناه|أعلاه)/.test(n) : NSC() ? /الدراسات الاجتماعية|المهارات الرقمية|الدراسات الإسلامية|المقرر|صور[ةه]|الشكل المجاور|الرسم المجاور|الخريطة المجاورة/.test(n) : WHO !== 'علوم' ? /الكفايات|المقرر|بمقرر|المملكة|(وفق|حسب|في) (ال)?(دروس|درس|منهج)/.test(n) : /صور[ةه]|الشكل المجاور|الرسم/.test(n)) return 'صورة';
    if ((i.kind === 'match' || i.kind === 'term') && /^«?ما (هو|هي) /.test(n)) return 'صيغة'; // وصف المصطلح ليس سؤالًا
    if (n.split(/\s+/).length > { mcq: 28, tf: 22, match: 17, term: 17, essay: 45 }[i.kind]) return 'طويل';
    if (i.kind === 'mcq' && /(زميلك|زميله|طالب) (أن|إن)|يدعي|يزعم|يعتقد|يظن/.test(n)) return 'ادعاء';
    if ((isNum(i) || i.kind === 'tf' || i.kind === 'essay') && pairs(text(i)) !== pairs(n)) return 'أعداد';
    // الرموز والوحدات والصيغ اللاتينية تبقى كما هي في المسائل وصح وخطأ والمقالي
    if ((isNum(i) || i.kind === 'tf' || i.kind === 'essay') && LT(text(i)).some((z) => !LT(n).includes(z))) return 'رموز';
    if (DGT()) { const z = n.replace(/\s+/g, ''); const c0 = isNum(i) || i.kind === 'tf' || i.kind === 'essay' ? codes(text(i)) : []; if (c0.some((c) => !z.includes(c)) || codes(n).some((c) => /[=*+"#]/.test(c) && !text(i).replace(/\s+/g, '').includes(c))) return 'رموز'; }
    const t = tri(n); const near = Math.max(0, ...seen.map((s) => sim(s, t))); if (near > (isNum(i) || i.kind === 'essay' ? 0.8 : ISL() ? 0.7 : 0.6)) return 'تكرار';
    const a = i.kind === 'mcq' ? i.options[i.ans] : i.kind === 'match' ? i.a : i.kind === 'term' ? i.answer : '';
    if (a && !isNum(i)) { const w = nz(a).split(' ').map((z) => z.replace(/^ال/, '')).filter((z) => z.length > 3); const oth = i.kind === 'mcq' ? nz(i.options.filter((_, k) => k !== i.ans).join(' ')) : ''; if (w.length < 4 && w.some((z) => !oth.includes(z) && nz(n).includes(z))) return 'كشف الإجابة'; }
    if (i.kind === 'mcq' && i.options[i.ans] === x.T && /(^|[\s،؛:])(لماذا|لمَ|علل|كيف) /.test(n)) return 'صيغة'; // إجابته مصطلح فلا يُسأل عنه بـ«لماذا» أو «كيف»
    if (i.kind === 'mcq' && /(^|[\s،؛:])(لماذا|لمَ) /.test(n) && !/^(ل(?!ا )|بسبب|حتى|كي|نتيجة)/.test(a)) return 'صيغة'; // «لماذا» يُجاب عنها بسبب لا باسم
    if (i.kind === 'mcq' && !isNum(i)) { const oth = nz(i.options.filter((_, k) => k !== i.ans).join(' ')); const w = nz(a).split(' ').map((z) => z.replace(/^ال/, '')).filter((z) => z.length > 3 && !oth.includes(z)); if (w.length > 1 && w.filter((z) => nz(n).includes(z)).length / w.length > 0.5) return 'كشف الإجابة'; } // إجابة طويلة تتكرر كلماتها في السؤال
    if (sec && i.kind === 'mcq') {
      const z = (t) => String(t).replace(/\s+/g, ''); const nn = z(n); const has = (t) => /[A-Za-z]/.test(t) && (z(t).length > 3 ? nn.includes(z(t)) : LT(n).includes(z(t)));
      if (has(a) && !i.options.some((q, k) => k !== i.ans && has(q))) return 'كشف الإجابة'; // صيغة كيميائية أو علاقة مكتوبة في نص السؤال
      if (/^(لأن|بسبب|ل[تي](?!س|ر )\S{2,})/.test(a) && !/لماذا|لمَ|سبب|علل|فس[ّ]?ر|تفسير|يجعل|تعليل|هدف|غاية|الغرض|فائدة|لأي/.test(n)) return 'صيغة'; // إجابة تعليلية لسؤال لا يطلب سببًا
    }
    return i.kind === 'tf' && typeof o.answer === 'boolean' && o.answer !== !!i.ans ? 'حكم' : '';
  }
  const pool = (i, x) => { const a = i.options[i.ans]; if (isNum(i)) return i.options.filter((_, k) => k !== i.ans); const l = (x.q || []).filter((v) => arr(v[1]).includes(a)).flatMap((v) => v[2]); return shuffle([...new Set([...l, ...((x.w || {})[a] || []), ...i.options])].filter((z) => z !== a)).slice(0, 5); };
  // الدراسات الاجتماعية: الصياغة الجديدة لا تقلب الواقعة (من فعل ماذا، ولمن، ومتى)
  const fidel = (o, n) => `النص الأصلي الموثوق: «${o}» | الصياغة الجديدة: «${n}» | المهمة: حدد في كل نص من الفاعل، وماذا فعل، ولمن أو بمن، ومتى وأين. ok=false إن تغيّر نوع المطلوب (مثل «ما التصرف» إلى «ماذا يحدث»)، أو انقلب الفاعل والمفعول (مثل البائع والمشتري، أو المرسِل والمرسَل إليه، أو الفاتح والمفتوح)، أو نُسب فعل أو قول إلى غير صاحبه، أو تغيّر زمن أو مكان، أو زادت الصياغة الجديدة واقعة عن شخصية لم ترد في الأصل. اختلاف الأسلوب والكلمات مقبول.`;
  // الدراسات الإسلامية: لا يتغير الحكم ولا شرطه ولا من يتعلق به
  const fidelI = (o, n) => `النص الأصلي الموثوق: «${o}» | الصياغة الجديدة: «${n}» | المهمة: حدد في كل نص: نوع المطلوب (حكم، سبب، تعريف، مثال، عدد، وقت…)، والحكم الشرعي إن ذُكر، والشرط أو القيد، ومن يتعلق به، والأعداد والأوقات والمواضع. ok=false إن تغيّر واحد منها، أو سقط قيد (مثل «في غير البنيان» أو «لغير عذر» أو «المقيم»)، أو عُمّم خاص أو خُصص عام، أو زيد حكم أو دليل أو خبر لم يرد في الأصل، أو نُسب قول أو فعل إلى الله تعالى أو نبي أو صحابي لم يُنسب إليه في الأصل، أو صار الأمر أو المشروعية وجوبًا أو العكس (يؤمر الصغير بالصلاة ليست: تجب عليه)، أو زيد وصف أو قيد لم يذكره الأصل، أو كان في الصياغة الجديدة ضمير (مثل: إقامتها، فعله) لا يذكر النص نفسه ما يعود عليه. اختلاف الأسلوب والكلمات مقبول.`;
  // المهارات الرقمية: لا يتغير الشرط ولا البرنامج ولا النتيجة المطلوبة
  const fidelD = (o, n) => `النص الأصلي الموثوق: «${o}» | الصياغة الجديدة: «${n}» | المهمة: حدد في كل نص: البرنامج أو الجهاز المقصود، والمهمة المطلوبة، والشرط أو الوقت (متى، إلى متى، قبل، بعد)، والأعداد. ok=false إن تغيّر نوع المطلوب (مثل «كيف تتصرف» إلى «ماذا يحدث»)، أو تغيّر معنى واحد منها (مثل «حتى الشريحة التالية» إلى «عند الشريحة التالية»، أو نسبة أداة إلى برنامج غير برنامجها)، أو صار الشيء المسؤول عنه مبهمًا أو غير الأصلي. تغيير الأسماء والموقف والأسلوب مقبول ما دام المعنى نفسه.`;
  // أسطر الفحص لفقرة واحدة: [النص، الحكم المتوقع، الخيار]
  function checks(c, mates) {
    const { i, x, n } = c; const L = []; const les = `[${i.lesson}] `; const src = `حقائق البنك: ${facts(x).slice(0, 520)} | ملخص الدرس من الكتاب: ${String(i.ref || '').slice(0, 480)}`; const add = (s, want, o) => L.push({ c, s: les + s, want, o }); const isF = i.kind === 'tf' && !i.ans;
    const ans = i.kind === 'mcq' ? i.options[i.ans] : i.kind === 'match' ? i.a : i.answer;
    add(`${src} | الفقرة: ${n}${i.kind === 'tf' ? (isF ? ' | التصويب: ' + i.fix : '') : ' | الإجابة: ' + ans} | المهمة: ${isF ? 'العبارة خاطئة عمدًا ليحكم عليها الطالب بالخطأ، فلا ترفضها لأنها خاطئة؛ ok=false إن كان التصويب لا يصلح لها، أو أمكن اعتبارها صحيحة.' : 'ok=false إن كان فيها معلومة لا تسندها الحقائق ولا ملخص الدرس، أو تناقض، أو تفصيل خاطئ أو غير واقعي، أو كانت الإجابة لا تجيب عن صيغة السؤال نفسها.'}`, true);
    for (let v = 0; v < (c.sec ? 2 : 1); v++) add(`مهمتك هنا تدقيق لغوي فقط لا علمي${isF ? ' (العبارة خاطئة علميًا عمدًا فتجاهل ذلك)' : ''}: ${n} | ok=false إن وُجد خطأ إملائي أو نحوي، أو كلمة مبتورة أو في غير موضعها، أو تركيب ركيك أو مبهم لا يفهمه الطالب من أول قراءة. اكتب الخطأ في why.`, true); // الثانوي: تدقيقان لغويان مستقلان
    // مطابقة تفصيلية: لا صفة زائدة ولا مصطلح محرَّف، ومعطيات السؤال كافية للوصول إلى الإجابة
    for (let v = 0; v < (c.sec ? 2 : 1); v++) add(`${src} | النص: ${n}${isF ? ` | (عبارة خاطئة عمدًا، والخطأ المقصود الوحيد فيها تصويبه: ${i.fix})` : ' | الإجابة: ' + (i.kind === 'tf' ? 'صح' : ans)} | المهمة: قارن كل صفة وكل مصطلح في النص بالحقائق كلمة كلمة. ok=false إن وُصف الشيء بصفة لا تنطبق عليه أو نوع لم يرد في الحقائق (صلب، سميك، تركيب، عضو، بروتين…)${isF ? ' غير الخطأ المقصود' : ''}، ${i.kind === 'mcq' ? ' أو كان في الإجابة ضمير لا يذكر السؤال ما يعود عليه، أو كان السؤال عن شيء غير الذي تتحدث عنه الحقائق،' : ''} أو كُتب مصطلح علمي محرَّفًا أو بلفظ أعجمي ليس في الحقائق${c.sec ? '، أو نقص اسم كمية أو ثابت كلمة تغيّر معناه (مثل «السرعة» بدل «السرعة الزاوية»)' : ''}${i.kind === 'tf' ? '' : '، أو كان النص مبهمًا لا يذكر ما يكفي ليصل الطالب إلى الإجابة وحدها (مثل قوله «مادة» دون تسميتها وهي المطلوبة)'}.`, true);
    if (i.kind === 'mcq') { c.pool = pool(i, x); c.no = new Set(); add(`احكم على خيار واحد فقط. السؤال: ${n} | الإجابة المعلَّمة: «${ans}» — ok إذا كانت إجابة صحيحة كاملة`, true); c.pool.forEach((p) => add(`احكم على خيار واحد فقط، ولا تفترض أن غيره هو الصحيح. السؤال: ${n} | الإجابة المعلَّمة: «${p}» — ok إذا كانت إجابة صحيحة، أو كان معلم ${WHO} منصف قد يعطي الطالب عليها جزءًا من الدرجة`, false, p)); }
    if (i.kind === 'mcq' && WHO !== 'علوم') add(`سؤال اختيار من متعدد: ${n} | الإجابة: «${ans}» | المهمة: اقرأ نص السؤال وحده دون الخيارات. ok=false إن لم يذكر النص الموضوع أو الفعل الذي تفسره الإجابة، أو كان فيه عطف أو تركيب لا يستقيم معناه، أو كانت الإجابة لا تترتب على ما ذُكر في النص. اكتب السبب في why.`, true);
    if (i.kind === 'tf') { add(`[صح أم خطأ] ${n} | الحكم المعلَّم: صح (true)`, !!i.ans); add(`العبارة: «${n}» | المفتاح: ${i.ans ? 'صح' : 'خطأ'} | المهمة: ok=false إن أمكن لمعلم ${WHO} أن يعترض على المفتاح، أو كان الحكم يتوقف على شرط غير مذكور. ولا ترفضها لمجرد أنها خاطئة عمدًا.`, true); }
    if (isF) for (let v = 0; v < (c.sec ? 2 : 1); v++) add(`عبارة خاطئة عمدًا: «${n}» | تصويبها في نموذج الإجابة: «${i.fix}» | المهمة: حدد موضع الخطأ في العبارة ثم قارنه بالتصويب. ok=true فقط إذا كان التصويب يصحح هذا الخطأ نفسه، وok=false إذا كانت العبارة تقول أصلًا ما يقوله التصويب، أو كان خطؤها في أمر آخر لا يذكره التصويب.`, true);
    if (NSC()) for (let v = 0; v < 2; v++) add((DGT() ? fidelD : ISL() ? fidelI : fidel)(text(i), n), true);
    if (i.kind === 'match' || i.kind === 'term') mates.filter((z) => z.kind === i.kind).forEach((z) => add(`الوصف: «${n}» | المصطلح المعلَّم: «${z.a || z.answer}» — ok إذا كان الوصف ينطبق عليه علميًا`, z === i));
    return L;
  }
  // env: مادة أخرى تستعمل المحرك نفسه (الكفايات اللغوية): { bank, items, grade }
  async function run(ex, slots, onP, env) {
    const p = ex.meta; const bank = env ? env.bank : scBankOf(p); if (!env && !scGenOn(p)) return 0; WHO = env ? 'لغة عربية' : /^so/.test(p.sgrade) ? SOCW : /^dg/.test(p.sgrade) ? 'مهارات رقمية' : isIs(p) ? ISLW : 'علوم'; const latin = !env && secG(p); const dbl = !!env || secG(p) || NSC();
    const by = {}; bank.ideas.forEach((x) => { by[x.g] = x; }); const all = env ? env.items : scItems(ex); const cur = divCur(); cur.gt = cur.gt || []; const stat = { ok: 0, why: {}, calls: 0 }; SCG.stat = stat;
    const t0 = Date.now(); const LIM = 110000; let dead = false; let fails = 0; let on = 0; const q = [];
    const slot = () => new Promise((r) => { if (on < 6) { on++; r(); } else q.push(r); }); const free = () => { const n = q.shift(); if (n) n(); else on--; };
    // طلب هادئ: فشله لا يُظهر صفحة التوقف لأن الاختبار مكتمل من البنك أصلًا
    const api = async (section, items, ctx) => {
      await slot(); try {
        for (let a = 0; a < 2 && !dead && Date.now() - t0 < LIM; a++) {
          stat.calls++; const body = { section, grade: env ? env.grade : scSpecOf(p).grade, term: p.term === '2' ? 'الثاني' : 'الأول', difficulty: p.diff, items, ctx: { diff: p.diff, nopts: 4, simple: !!p.simple && p.diff === 'veasy', ...ctx } };
          const r = await Promise.race([sb.functions.invoke('exam-generate', { body }).catch(() => null), new Promise((z) => setTimeout(() => z(null), 45000))]); const d = r && !r.error && r.data;
          if (d && Array.isArray(d.items)) { fails = -99; return d.items; } if (++fails >= 6) dead = true; // الخدمة متوقفة: نكتفي بالبنك بدل تكرار الطلبات
          if (d && d.reason === 'keys_exhausted') dead = true;
        }
        return [];
      } finally { free(); }
    };
    const chunk = (l, n) => { const o = []; for (let k = 0; k < l.length; k += n) o.push(l.slice(k, k + n)); return o; };
    let todo = slots.map(([pt, k]) => pt.items[k]).filter(can); const total = todo.length; let wrote = 0;
    // حالة الشاشة: كل نص هنا يصف ما يجري فعلًا، ولا تُعلَّم مرحلة «تمّت» قبل نهايتها
    const okT = () => `اعتُمد ${ARD(stat.ok)} من ${ARD(total)}`; const wT = (n) => `كُتب ${ARD(wrote)} من ${ARD(n)}`; const RV = 'التأكد من صحة الإجابات والخيارات';
    const show = (ggen, grev, g, r, fg, fr) => onP && onP({ ggen, grev, txt: { ggen: g, grev: r }, f: { ggen: fg, grev: fr } });
    const said = all.map((i) => tri(text(i)));
    for (let round = 0; round < (ISL() ? 5 : 3) && todo.length && !dead && Date.now() - t0 < LIM * 0.75; round++) {
      const cand = []; const next = []; const miss = (i, w) => { stat.why[w] = (stat.why[w] || 0) + 1; next.push(i); }; const G = {}; todo.forEach((i) => { const k = i.kind === 'term' ? 'match' : i.kind; (G[k] = G[k] || []).push(i); });
      wrote = 0; const nT = todo.length; const genS = () => show('', round ? '' : 'wait', round ? `كتابة بدائل لما لم يجتز المراجعة: ${wT(nT)}` : wT(nT), round ? okT() : RV, round ? 0.9 : 0.8 * wrote / nT, stat.ok / total); genS();
      await Promise.all(Object.values(G).flatMap((l) => chunk(l, 4)).map(async (part) => {
        const tags = new Set(part.map((i) => i.bk)); const old = cur.gt.filter((g) => tags.has(g[0])).map((g) => g[1]);
        const r = await api('science', part.map((i) => spec(i, by[i.bk])), { avoid: [...old, ...part.map(text)].slice(0, 60) });
        part.forEach((i, k) => {
          const o = r[k] || {}; const x = by[i.bk]; let n = arT(i.kind === 'mcq' ? o.q || o.stem : i.kind === 'tf' ? o.s : i.kind === 'essay' ? o.q : o.b); if (ISL()) n = n.replace(/النَّبي/g, 'النبي').replace(/["“]([^"“”]+)["”]/g, '($1)'); n = DGT() ? dgNum(n, text(i)) : n.replace(/[0-9]/g, (d) => (latin ? d : '٠١٢٣٤٥٦٧٨٩'[d])); if (latin) n = n.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/([0-9])٫(?=[0-9])/g, '$1.'); n = n.replace(/\?\s*$/, '؟'); if (latin) n = n.replace(/\?/g, '؟').replace(/ـ/g, '').replace(/(^|\s)و\s+(?=[ء-ي])/g, '$1و'); if (i.kind === 'match' || i.kind === 'term') n = n.replace(/[.»«]+$/, '');
          const w = pre(i, x, o, n, [...phr(x).map(tri), ...cur.gt.filter((g) => g[0] === i.bk).map((g) => tri(g[1])), ...said], dbl); if (w) miss(i, w); else { cand.push({ i, x, n, bad: '', sec: dbl }); said.push(tri(n)); }
        });
        wrote += part.filter((_, k) => r[k]).length; genS();
      }));
      const L = shuffle(cand.flatMap((c) => checks(c, all))); let seenN = 0;
      const revS = () => show('', '', wT(nT), `${RV}: ${ARD(Math.round(100 * seenN / (L.length || 1)))}٪`, 0.9, Math.max(stat.ok / total, 0.8 * seenN / (L.length || 1))); if (L.length) revS();
      await Promise.all(chunk(L, 14).map(async (g) => {
        const r = await api('science_review', [{ kind: 'mcq', ch: 1, lesson: 'مراجعة', obj: 'مراجعة', lv: 'ت' }], { review: g.map((y) => y.s), grade: '' });
        g.forEach((y, k) => { const v = r[k]; const ok = v && typeof v.ok === 'boolean' ? v.ok : null; if (y.o != null) { if (ok !== false) y.c.no.add(y.o); } else if (ok !== y.want) y.c.bad = y.c.bad || 'مراجعة'; });
        seenN += g.length; revS();
      }));
      cand.forEach((c) => {
        const { i, n } = c; let D = null; if (i.kind === 'mcq' && !c.bad) { D = c.pool.filter((z) => !c.no.has(z) && !(NSC() && z.length > 3 && n.includes(z))).slice(0, i.options.length - 1); if (D.length < i.options.length - 1) c.bad = 'خيارات'; }
        if (c.bad) { miss(i, c.bad); return; }
        if (D) { const a = i.options[i.ans]; i.options = shuffle([a, ...D]); i.ans = i.options.indexOf(a); }
        (stat.log = stat.log || []).push([text(i), n]); i[F[i.kind]] = i.kind === 'term' ? `«${n}» وصف للمصطلح ${NSC() ? '' : 'العلمي '}..........` : n; i.gen = true; stat.ok++; cur.gt.unshift([i.bk, n.slice(0, 170)]);
      });
      todo = next;
    }
    show('ok', 'ok', stat.ok ? 'اكتملت كتابة الأسئلة' : 'اكتملت أسئلة الاختبار', stat.ok ? 'اكتملت المراجعة' : 'من الأسئلة المراجَعة مسبقًا');
    cur.gt = cur.gt.slice(0, 450); stat.total = total; stat.ms = Date.now() - t0; if (stat.ok) divSave(); if (!env) scHonAll(p, all); return stat.ok;
  }
  return { run, stat: null, u: { tri, sim } };
})();

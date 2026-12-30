// ============================================================
// بنك الحقائق: أسئلة مبنية من أفكار وصياغات مُراجَعة، والبرنامج يختار الفكرة والصياغة والخيارات والترتيب (بلا صياغة لحظية)
// - لا ترد الفكرة مرتين في الاختبار ما دامت الأفكار تكفي
// - تُقدَّم الصياغة التي لم يستعملها المعلم (سجل حسابه)، ثم الأقل استعمالًا والأقدم بين كل المعلمين (السجل المشترك bank_usage)
// ============================================================
const SC_BANKS = {}; const SC_WP = {}; const SC_PM = {}; // SC_PM: صورة المصطلح في سؤال التوصيل بالصور (11c)
function scBankMake(src) {
  const IDEAS = []; const by = {};
  const I = (ch, li, lv, g, o) => { by[g] = { ch, li, lv, g, ...o }; IDEAS.push(by[g]); }; ['a', 'b', 'c', 'd'].forEach((k) => src[k] && src[k](I));
  (src.v || []).forEach((f) => f((g, v) => {
    const x = by[g]; if (!x) return;
    if (v.D) x.D.push(...v.D); if (v.t) x.t.push(...v.t);
    if (v.f) { const base = x.f.map((y) => y[1]); v.f.forEach(([i, s], k) => x.f.push(typeof i === 'string' ? [i, s] : [s, src.fx[g + '.' + k] || base[i]])); }
    if (v.q) { if (!x.q) x.q = [v.q]; else v.q.forEach((l, i) => x.q[i][0].push(...l)); }
    if (v.e) x.e[0][0].push(...v.e); if (v.ex) { if (typeof v.ex[0] === 'string') x.ex[0][0].push(...v.ex); else x.ex = (x.ex || []).concat(v.ex); }
  }));
  // مشتتات إضافية لكل إجابة: x.w = { الإجابة: [مشتتات] }، ومع wt هي مشتتات المصطلح وحده
  if (src.w) src.w.split('\n').forEach((r) => { const [g, v] = r.split('|'); const x = by[g]; if (!x) return; const A = src.wt ? [x.T] : x.q ? [...new Set(x.q.flatMap((q) => [].concat(q[1])))] : [x.T]; x.w = {}; v.split(' / ').forEach((z, k) => { if (A[k] && z.trim() !== '-') x.w[A[k]] = z.trim().split('، '); }); });
  // مشتتات سؤال «ما المصطلح…» المُراجَعة (من جنس المصطلح)؛ والفكرة التي لها أسئلة ولا مشتتات لمصطلحها يُكتفى بأسئلتها
  if (src.w) IDEAS.forEach((x) => { if (!x.T || !x.D) return; const l = [...new Set([...(x.q || []).filter((v) => [].concat(v[1]).includes(x.T)).flatMap((v) => v[2]), ...((x.w || {})[x.T] || [])])]; if (l.length > 2) x.td = l; else if (x.q) x.nt = true; });
  (src.x || []).forEach((f) => f((g, v) => { const x = by[g]; if (!x) return; if (v.cp) x.cp = (x.cp || []).concat(v.cp); if (v.ne) x.e = (x.e || []).concat(v.ne); })); // جداول «قارن» وأسئلة «علّل» تضاف إلى أفكار قائمة
  if (src.nd) src.nd.split(' ').forEach((g) => { if (by[g]) by[g].nd = true; }); // مصطلحات لا يصلح أول أوصافها تعريفًا
  if (src.def) IDEAS.forEach((x) => { if (x.T && !x.nd) x.def = true; }); // «عرّف»: كل مصطلح أول أوصافه تعريفه
  (src.p || []).forEach((f) => f((pic, g, st, a, d) => { if (by[g]) (by[g].px = by[g].px || {})[pic] = [st, a, d]; }));
  // لا تُستعمل إلا الأفكار المربوطة بهدف في جدول المواصفات
  (src.ob ? src.ob.split(';') : IDEAS.map((x) => x.g + ' ' + x.lv)).forEach((r) => { const [g, o] = r.split(' '); if (by[g]) by[g].ob = o.split(',').map((z) => [z[0], +z.slice(1)]); });
  // المسألة تحتاج قالبًا له خطوات حل
  const st = {}; Object.keys(src.num).forEach((k) => { for (let i = 0; i < 40 && !st[k]; i++) st[k] = !!src.num[k]().st; });
  IDEAS.forEach((x) => { x.calc = !!(x.num && st[x.num]); });
  return { ideas: IDEAS.filter((x) => x.ob), num: src.num, conf: src.conf.split(';').map((x) => x.split(' ')), hint: src.hint.split(';').map((x) => x.split(' ')) };
}
const SCB = (() => {
  const R = (a) => a[Math.floor(Math.random() * a.length)]; const arr = (x) => (Array.isArray(x) ? x : [x]);
  const NAMES = ['سعد', 'نورة', 'خالد', 'ريم', 'فهد', 'سارة', 'تركي', 'هند', 'ناصر', 'لمى', 'عبدالله', 'جواهر']; const FEM = new Set(['نورة', 'ريم', 'سارة', 'هند', 'لمى', 'جواهر']);
  const VF = [['مزج {N}', 'مزجت {N}'], ['يحتاج {N}', 'تحتاج {N}'], ['نتيجة يثق بها', 'نتيجة تثق بها'], ['أذاب {N}', 'أذابت {N}'], ['أضاف {N}', 'أضافت {N}'], ['زاد {N}', 'زادت {N}'], ['خفف {N}', 'خففت {N}'], ['مرّر {N}', 'مرّرت {N}'], ['رجّ {N}', 'رجّت {N}'], ['ثم لاحظ بعد', 'ثم لاحظت بعد'], ['فتح {N}', 'فتحت {N}'], ['طحن {N}', 'طحنت {N}'], ['أراد {N}', 'أرادت {N}'], ['يختار؟', 'تختار؟'], ['وضع {N}', 'وضعت {N}'], ['غمس {N}', 'غمست {N}'], ['عاير {N}', 'عايرت {N}'], ['الذي يريد معرفته', 'الذي تريد معرفته'], ['وزن {N}', 'وزنت {N}'], ['وصل {N}', 'وصلت {N}'], ['نزع {N}', 'نزعت {N}'], ['فحص {N}', 'فحصت {N}'], ['قارن {N}', 'قارنت {N}'], ['عرف {N}', 'عرفت {N}'], ['الذي يحتاج إليه', 'الذي تحتاج إليه'], ['ترك {N}', 'تركت {N}'], ['أخرج {N}', 'أخرجت {N}'], ['يشحن {N} هاتفه', 'تشحن {N} هاتفها'], ['ماذا يجعل الملعقة', 'ماذا تجعل الملعقة'], ['خلط {N}', 'خلطت {N}'], ['حضّر {N}', 'حضّرت {N}'], ['يريد {N}', 'تريد {N}'], ['مللترًا يأخذ', 'مللترًا تأخذ'], ['قاس {N}', 'قاست {N}'], ['استهلك {N}', 'استهلكت {N}'], ['كوّن {N}', 'كوّنت {N}'], ['كيف يقرر أنها', 'كيف تقرر أنها'], ['حكّ {N}', 'حكّت {N}'], ['أي خاصية اختبر؟', 'أي خاصية اختبرت؟'], ['وجد {N}', 'وجدت {N}'], ['كيف يتأكد', 'كيف تتأكد'], ['تتبع {N}', 'تتبعت {N}'], ['فوجد أن', 'فوجدت أن'], ['كسر {N}', 'كسرت {N}'], ['رأى {N}', 'رأت {N}'], ['بحث {N}', 'بحثت {N}'], ['فلم يجدها', 'فلم تجدها'], ['لاحظ {N}', 'لاحظت {N}'], ['رسم {N}', 'رسمت {N}'], ['ليحدد موقع', 'لتحدد موقع'], ['كُلف {N}', 'كُلفت {N}'], ['في مدينته', 'في مدينتها'], ['نظر {N}', 'نظرت {N}'], ['فدوّن:', 'فدوّنت:'], ['درس {N}', 'درست {N}'], ['كيف يصنفه', 'كيف تصنفه'], ['علّق {N}', 'علّقت {N}'], ['حلل {N}', 'حللت {N}'], ['فوجد فيه', 'فوجدت فيه'], ['حصل {N}', 'حصلت {N}'], ['يحتاج إليه {N}', 'تحتاج إليه {N}'], ['يصمم {N}', 'تصمم {N}'], ['أدار {N}', 'أدارت {N}'], ['أزال {N}', 'أزالت {N}'], ['أضاء {N}', 'أضاءت {N}'], ['أعد {N}', 'أعدت {N}'], ['أمسك {N}', 'أمسكت {N}'], ['اصطاد {N}', 'اصطادت {N}'], ['اعترض {N}', 'اعترضت {N}'], ['جرب {N}', 'جربت {N}'], ['جمع {N}', 'جمعت {N}'], ['حاول {N}', 'حاولت {N}'], ['ظنه {N}', 'ظنته {N}'], ['خدش {N}', 'خدشت {N}'], ['دهن {N}', 'دهنت {N}'], ['دوّن {N}', 'دوّنت {N}'], ['راقب {N}', 'راقبت {N}'], ['ربط {N}', 'ربطت {N}'], ['رتب {N}', 'رتبت {N}'], ['رج {N}', 'رجت {N}'], ['رش {N}', 'رشت {N}'], ['رفع {N}', 'رفعت {N}'], ['ركض {N}', 'ركضت {N}'], ['زرع {N}', 'زرعت {N}'], ['سجل {N}', 'سجلت {N}'], ['سخن {N}', 'سخنت {N}'], ['شاهد {N}', 'شاهدت {N}'], ['شبّه {N}', 'شبّهت {N}'], ['شعر {N}', 'شعرت {N}'], ['شق {N}', 'شقت {N}'], ['صمم {N}', 'صممت {N}'], ['صوّر {N}', 'صوّرت {N}'], ['ظن {N}', 'ظنت {N}'], ['عطل {N}', 'عطلت {N}'], ['غطى {N}', 'غطت {N}'], ['كتب {N}', 'كتبت {N}'], ['قام {N}', 'قامت {N}'], ['قضم {N}', 'قضمت {N}'], ['قطع {N}', 'قطعت {N}'], ['لمس {N}', 'لمست {N}'], ['مضغ {N}', 'مضغت {N}'], ['نقل {N}', 'نقلت {N}'], ['هز {N}', 'هزت {N}'], ['وصف {N}', 'وصفت {N}'], ['يبحث {N}', 'تبحث {N}'], ['يخلط {N}', 'تخلط {N}'], ['فانزلقت من يده', 'فانزلقت من يدها'], ['فوجده', 'فوجدته'], ['فوجدها', 'فوجدتها'], ['فوجد ثلاثة', 'فوجدت ثلاثة'], ['وأراد تحديد', 'وأرادت تحديد'], ['سيلاحظ', 'ستلاحظ'], ['فوسفات يرسم؟', 'فوسفات ترسم؟'], ['أثر يتوقع؟', 'أثر تتوقع؟'], ['، ورش به', '، ورشت به'], ['فأصبح تنفسه', 'فأصبح تنفسها'], ['إليه خلاياه؟', 'إليه خلاياها؟'], ['فارتفعت حرارته', 'فارتفعت حرارتها'], ['طاقة غذائه', 'طاقة غذائها'], ['فابتل جلده', 'فابتل جلدها'], ['كيف يصنف هذه', 'كيف تصنف هذه'], ['ثم برده', 'ثم بردته'], ['في عضلاته', 'في عضلاتها'], ['ماذا وجد في', 'ماذا وجدت في'], ['التي قلدها', 'التي قلدتها'], ['تصحح ظنه', 'تصحح ظنها'], ['وأضاءها', 'وأضاءتها'], ['فرأى أنابيب', 'فرأت أنابيب'], ['مشتركة وجد؟', 'مشتركة وجدت؟'], ['أين يجد ما', 'أين تجد ما'], ['استعملها أولًا', 'استعملتها أولًا'], ['وغرسه في', 'وغرسته في'], ['التي يكتبها', 'التي تكتبها'], ['فعلق بإصبعه', 'فعلق بإصبعها'], ['الجزء الذي لمسه', 'الجزء الذي لمسته'], ['في يده؟', 'في يدها؟'], ['تركيب أخذها؟', 'تركيب أخذتها؟'], ['مكان يختار', 'مكان تختار'], ['فحصها فوجد', 'فحصتها فوجد'], ['قاعدتين يلتزم بهما', 'قاعدتين تلتزم بهما'], ['مفصليات وجدها', 'مفصليات وجدتها'], ['تعرق {N}', 'تعرقت {N}'], ['يعمل {N}', 'تعمل {N}'], ['تناول {N}', 'تناولت {N}'], ['توقع {N}', 'توقعت {N}'], ['سقى {N}', 'سقت {N}'], ['داس {N}', 'داست {N}'], ['صنف {N}', 'صنفت {N}'], ['مر {N}', 'مرت {N}'], ['غاص {N}', 'غاصت {N}'], ['أكل {N}', 'أكلت {N}'], ['أنهى {N}', 'أنهت {N}'], ['أجرى {N}', 'أجرت {N}'], ['اشترى {N}', 'اشترت {N}'], ['اقترب {N}', 'اقتربت {N}'], ['ربى {N}', 'ربت {N}'], ['قرأ {N}', 'قرأت {N}'], ['اختار {N}', 'اختارت {N}'], ['استبعد {N}', 'استبعدت {N}'], ['أشار {N}', 'أشارت {N}'], ['أخذ {N}', 'أخذت {N}'], ['يعد {N}', 'تعد {N}'], ['عد {N}', 'عدت {N}'], ['حرارة جسمه ثابتة', 'حرارة جسمها ثابتة'], ['لا يعرف هل', 'لا تعرف هل'], ['ثم صمم تجربة ليتأكد', 'ثم صممت تجربة لتتأكد'], ['نسمي توقعه', 'نسمي توقعها'], ['فوجد ', 'فوجدت '], ['ماذا يستنتج', 'ماذا تستنتج'], ['وكتب ', 'وكتبت '], ['ماذا كتب؟', 'ماذا كتبت؟'], ['وأخطأ في', 'وأخطأت في'], ['قد يجدهما', 'قد تجدهما'], ['فضعف هضمه', 'فضعف هضمها'], ['أين يأخذها', 'أين تأخذها'], ['فرأى ', 'فرأت '], ['ليقرر هل', 'لتقرر هل'], ['صفات يبحث عنها', 'صفات تبحث عنها'], ['أيها يضعه', 'أيها تضعه'], ['ولم ينتبه لها', 'ولم تنتبه لها'], ['التي اعتمد عليها', 'التي اعتمدت عليها'], ['ماذا اعتمد؟', 'ماذا اعتمدت؟'], ['ما الذي يجده في', 'ما الذي تجده في'], ['فأصيب بدودة', 'فأصيبت بدودة'], ['في حديقته', 'في حديقتها'], ['ونباتاته قوية', 'ونباتاتها قوية'], ['ويريد وضع', 'وتريد وضع'], ['جزء يصلها', 'جزء تصلها'], ['يفحصهما ليعرف', 'تفحصهما لتعرف'], ['وأراد التأكد', 'وأرادت التأكد'], ['أي نشاط اختار؟', 'أي نشاط اختارت؟'], ['أي نشاط استبعد؟', 'أي نشاط استبعدت؟'], ['أي وحدة يستعمل؟', 'أي وحدة تستعمل؟'], ['في بحثه', 'في بحثها'], ['ماذا يفعل بعدها', 'ماذا تفعل بعدها'], ['التي أنهاها', 'التي أنهتها'], ['الذي غيّره عن', 'الذي غيّرته عن'], ['الذي قاسه نتيجة', 'الذي قاسته نتيجة'], ['ماذا يكتب', 'ماذا تكتب'], ['يتوقع أن يجد', 'تتوقع أن تجد'], ['يتوقع أن يرى', 'تتوقع أن ترى'], ['كيف يصنف شكلها', 'كيف تصنف شكلها'], ['مجموعة يضعها', 'مجموعة تضعها'], ['عبارة يضعها', 'عبارة تضعها'], ['المرحلة التي يضعها', 'المرحلة التي تضعها'], ['أين يضع', 'أين تضع'], ['حيوان رآه', 'حيوان رأته'], ['أي طبقة اختار؟', 'أي طبقة اختارت؟'], ['وحاول تقسيمها', 'وحاولت تقسيمها'], ['التناظر الذي يجده', 'التناظر الذي تجده'], ['كيف يصف', 'كيف تصف'], ['أين يكتب', 'أين تكتب'], ['طائفة يضع', 'طائفة تضع'], ['مجموعة وضعها؟', 'مجموعة وضعتها؟'], ['زوجًا وجد؟', 'زوجًا وجدت؟'], ['صفة يكتبها', 'صفة تكتبها'], ['ماذا يضع بعد', 'ماذا تضع بعد'], ['أي مثال يذكر؟', 'أي مثال تذكر؟']];
  let BOYS = false; // الدراسات الإسلامية: أسماء مذكرة فقط، فأفعالها كثيرة
  const nm = (s) => { if (!s.includes('{N}')) return s; const n = R(BOYS ? NAMES.filter((z) => !FEM.has(z)) : NAMES); if (FEM.has(n)) VF.forEach(([m, f]) => { s = s.replace(m, (z, i) => (i && 'يتس'.includes(s[i - 1]) ? z : f)); }); return s.replace(/\{N\}/g, n); };
  const PERQ = ['مَن الشخصية التي ينطبق عليها الوصف: {D}؟', 'أي اسم مما يأتي يخص: {D}؟', 'لمن هذا الوصف: {D}؟', 'مَن المقصود بما يأتي: {D}؟']; // المصطلح اسم شخص لا مفهوم
  const isPers = (x) => /^(عالم (?!غيبي)|أديب |خليفة |إمام |ملك |حاكم |مؤسس |أول (من |خلفاء |الخلفاء ))/.test(String(x.D && x.D[0] || '')) || /رضي الله عنه(?:ا|ما)?$/.test(String(x.T || '')); const isIsm = (x) => x.mc === 'ism'; const ISMQ = ['ما اسم الله تعالى الذي معناه: {D}؟', 'أي أسماء الله الحسنى الآتية معناه: {D}؟', 'أي اسم من أسماء الله يدل على هذا المعنى: {D}؟'];
  const TERMQ = ['ما المصطلح العلمي الذي يعني: {D}؟', 'أي مصطلح مما يأتي يصف: {D}؟', '«{D}». إلى ماذا يشير هذا الوصف؟', 'ماذا نسمي ما يأتي: {D}؟', 'أي مما يأتي ينطبق عليه الوصف: {D}؟'];
  const kindOf = (it) => (it.flow ? 'flow' : it.map ? 'map' : it.pm ? 'pmatch' : it.kind === 'essay' ? (['calc', 'explain', 'example', 'compare', 'define', 'experiment'].includes(it.form) ? it.form : '') : it.pc ? 'pcl' : it.kind === 'mcq' && it.pic ? 'pic' : ['mcq', 'tf', 'match', 'term', 'classify', 'order'].includes(it.kind) ? it.kind : '');
  const can = (x, k) => (k === 'mcq' ? !!(x.q || x.num || (x.T && x.D && !x.nt)) : k === 'tf' ? !!x.t : k === 'match' ? !!(x.T && x.D) : k === 'term' ? !!(x.T && x.D) && !(x.nt && x.mc === 'p') : k === 'explain' ? !!x.e : k === 'example' ? !!x.ex : k === 'calc' ? x.calc : k === 'compare' ? !!x.cp : k === 'define' ? !!(x.def && x.T && x.D) : k === 'experiment' ? !!x.xp : k === 'classify' ? !!x.cl : k === 'order' ? !!x.or && !(x.fl && !x.fo) : k === 'flow' ? !!x.fl : k === 'map' ? !!x.mt : k === 'pmatch' ? !!(x.T && x.D && x.px && x.px[SC_PM[x.g]]) : k === 'pcl' ? !!x.pw : k === 'pic' ? !!x.px : false);
  const DEFQ = ['ما المقصود بالمصطلح «{T}»؟', 'عرّف المصطلح الآتي: {T}.', 'اكتب تعريفًا علميًا للمصطلح «{T}».', 'وضّح بعبارة قصيرة معنى المصطلح «{T}».'];
  const LV = { k: 'م', a: 'ت', r: 'س' }; const lvs = (x) => x.ob.map((o) => LV[o[0]]);
  const klv = (x, k) => (k === 'calc' || (k === 'mcq' && x.num && !x.q && !(x.T && x.D)) ? (lvs(x).includes('ت') ? ['ت'] : lvs(x)) : lvs(x)); // المستوى الذي تقيسه الفكرة فعلًا في هذا النوع: المسألة تطبيق
  // معرّفات صياغات الفكرة في هذا النوع، ومنها يُعرف هل بقي لها جديد لم يره المعلم
  const all0 = (gs) => gs.flatMap((v) => v[0]).map(divHash);
  const defId = (x, j) => divHash(x.g + '#d' + j);
  const wids = (x, k, want) => (k === 'mcq' ? [...all0(x.q || []), ...(x.T && x.D && !x.nt ? x.D.map(divHash) : []), ...(x.num ? [0, 1].map((j) => divHash(x.g + '#n' + j)) : [])] : k === 'tf' ? (want === 'true' ? x.t : want === 'false' ? x.f.map((y) => y[0]) : [...x.t, ...x.f.map((y) => y[0])]).map(divHash) : k === 'match' || k === 'term' || k === 'pmatch' ? x.D.map(divHash) : k === 'calc' ? [0, 1].map((j) => divHash(x.g + '#n' + j)) : k === 'define' ? DEFQ.map((_, j) => defId(x, j)) : k === 'order' || k === 'flow' ? all0([x.or]) : k === 'map' ? all0(x.ex) : k === 'classify' || k === 'pcl' ? [divHash(x.g + '#c')] : all0({ explain: x.e, experiment: x.xp, example: x.ex, compare: x.cp }[k] || []));
  const op2 = (s) => s.replace(/[«»]/g, '').split(' ').slice(0, 2).join(' ');
  // درجة الخطوة بأرباع الدرجة، والباقي للخطوة الأخيرة (الناتج)
  const stepMk = (m, n, j) => { const u = Math.floor(m / n * 4) / 4; return Number.isInteger(m / n * 4) ? m / n : u ? (j < n - 1 ? u : m - u * (n - 1)) : j < n - 1 ? 0 : m; };
  const mapN = (x) => x.ex[0][1].split('،').length; // فروع خريطة المفاهيم
  const cmp = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; };
  const least = (list, f) => shuffle(list).map((x) => [f(x), x]).sort((a, b) => cmp(a[0], b[0]))[0][1];
  // slots: [[pt, i]] ؛ C: { bank, chs, off(ch, li), busy:Set, soft:Set, own:{}, all:{} } → يملأ ما يستطيع ويعيد { left, ids }
  function fill(slots, C) {
    const { bank } = C; BOYS = !!C.sec; const tw = (s) => (C.soc ? s.replace('المصطلح العلمي', 'المصطلح').replace('تعريفًا علميًا', 'تعريفًا') : s); /* المواد غير العلمية: بلا كلمة «علمي» */ const clash = (a, b) => bank.conf.some((s) => s.includes(a) && s.includes(b)); const cnt = {}; const opens = {}; const ids = new Set(); const said = new Set(); (C.busy || []).forEach((g) => { cnt[g] = 1; });
    const uses = (id) => [said.has(id) ? 1 : 0, C.own[id] || 0, (C.all[id] || [0])[0], (C.all[id] || [0, 0])[1]];
    const note = (id) => { ids.add(id); said.add(id); };
    const word = (list) => { const s = least(list, (z) => [...uses(divHash(z)), opens[op2(z)] || 0]); return s; };
    const say = (s) => { opens[op2(s)] = (opens[op2(s)] || 0) + 1; note(divHash(s)); return nm(s); };
    const calcOf = (x) => { for (let k = 0; k < 40; k++) { const v = bank.num[x.num](); if (v.st) return v; } return null; };
    const numOf = (x) => { for (let k = 0; k < 60; k++) { const v = bank.num[x.num](); if (v.d.length >= 3) return v; } return null; };
    const numQ = (x, v) => { const j = least(v.q.map((_, i) => i), (i) => uses(divHash(x.g + '#n' + i))); note(divHash(x.g + '#n' + j)); return nm(v.q[j]); };
    // أقل مجموعة صياغات استعمالًا، ثم صياغتها الأقل استعمالًا
    const pickG = (gs) => { const w = word(gs.flatMap((v) => v[0])); const v = gs.find((z) => z[0].includes(w)); return [v, say(w)]; };
    const fresh = (x, k, want) => wids(x, k, want).some((id) => !C.own[id] && !said.has(id));
    const avail = bank.ideas.filter((x) => C.chs.some((c) => c.n === x.ch) && !C.off(x.ch, x.li));
    const tfs = slots.filter(([pt, i]) => pt.items[i].kind === 'tf' && !pt.items[i].want); const mix = new Set(tfs.map((s) => s[0])); const half = shuffle(tfs.map((_, i) => i < tfs.length / 2)); tfs.forEach(([pt, i], j) => { pt.items[i].want = half[j] ? 'true' : 'false'; });
    const pr = { flow: 0, map: 0, pcl: -1, pmatch: 1, calc: 0, compare: 0, classify: 0, order: 0, experiment: 0, pic: 1, explain: 1, example: 1, define: 1, match: 2, term: 2, tf: 3, mcq: 4 }; const left = []; const done = [];
    const todo = slots.filter(([pt, i]) => { const k = kindOf(pt.items[i]); if (!k) left.push([pt, i]); return k; }).sort((a, b) => pr[kindOf(a[0].items[a[1]])] - pr[kindOf(b[0].items[b[1]])]);
    // المقالي والتوصيل أضيق من غيرهما: إن لم يكن في فصله ما يقيس مستوى الخانة تبادل المستوى مع فقرات أخرى من الفصل بالدرجة نفسها، فيبقى توزيع الجدول كما هو
    const lvm = new Map(todo.map(([pt, i]) => [pt.items[i], pt.items[i].lv]));
    // أسئلة المقاطع البرمجية (صندوق متعدد الأسطر): لا تزيد على خُمسي فقرات الاختيار، فلا تطول الورقة
    const cdx = new Map(); const isCd = (x) => { if (!cdx.has(x.g)) cdx.set(x.g, !(x.T && x.D && !x.nt) && !!((x.num && bank.num[x.num]().code) || (x.q && x.q.every((v) => v[3])))); return cdx.get(x.g); };
    const mcN = todo.filter(([pt, i]) => kindOf(pt.items[i]) === 'mcq').length; const cdMax = todo.some(([pt]) => pt.nocd) ? 0 : mcN > 4 ? Math.round(mcN * 0.4) : 99; let cdN = 0;
    todo.forEach(([pt, i]) => {
      const it = pt.items[i]; const kd = kindOf(it); if (['mcq', 'tf', 'pic'].includes(kd)) return;
      const lvIn = (y, k, nw) => new Set(avail.filter((x) => x.ch === y.ch && can(x, k) && (!nw || fresh(x, k, y.want))).flatMap((x) => klv(x, k)));
      const now = lvm.get(it); const F = lvIn(it, kd, true); if (F.has(now)) return; const A = lvIn(it, kd, false); // إن استُهلك مستوى الخانة عند هذا المعلم جُرّب مستوى فيه جديد
      for (const to of F.size ? F : A.has(now) ? [] : A) {
        const got = []; let sum = 0; shuffle(todo.map(([q, j]) => q.items[j])).forEach((y) => { if (y.kind !== 'essay' && y.kind !== it.kind && y.ch === it.ch && lvm.get(y) === to && sum + y.mk <= it.mk && (y.pic || lvIn(y, kindOf(y), true).has(now))) { got.push(y); sum += y.mk; } });
        if (sum === it.mk) { got.forEach((y) => lvm.set(y, now)); lvm.set(it, to); return; }
      }
    });
    const canN = (x, it, k) => can(x, k) && (k !== 'map' || mapN(x) >= (it.map || 2)) && (k !== 'order' || !(it.n > 4) || x.or[1].length >= it.n); // ترتيب خمسة عناصر يحتاج فكرة فيها خمسة
    // وإن لم يبق في الفصل جديد من هذا النوع كله بودل الفصل مع فقرات من فصل آخر بالمستوى والدرجة نفسيهما، فلا يتغير الجدول
    todo.forEach(([pt, i]) => {
      const it = pt.items[i]; const kd = kindOf(it); if (['mcq', 'tf', 'pic', 'match', 'term'].includes(kd) || avail.some((x) => x.ch === it.ch && canN(x, it, kd) && fresh(x, kd, ''))) return; const lv = lvm.get(it);
      for (const strict of [true, false]) for (const ch of shuffle([...new Set(avail.filter((x) => x.ch !== it.ch && (!C.sec || C.sec[x.ch] === C.sec[it.ch]) && canN(x, it, kd) && fresh(x, kd, '') && (!strict || klv(x, kd).includes(lv))).map((x) => x.ch))])) {
        const got = []; let sum = 0; shuffle(todo.map(([q, j]) => q.items[j])).forEach((y) => { const k = kindOf(y); if (['mcq', 'tf', 'match', 'term'].includes(k) && k !== kd && y.ch === ch && (!strict || lvm.get(y) === lv) && sum + y.mk <= it.mk && avail.some((x) => x.ch === it.ch && can(x, k) && (!strict || klv(x, k).includes(lv)) && fresh(x, k, y.want))) { got.push(y); sum += y.mk; } });
        if (sum === it.mk) { got.forEach((y) => { y.ch = it.ch; }); it.ch = ch; return; }
      }
    });
    // الدراسات الإسلامية: قائمة التوصيل من جنس واحد (كلمات آيات، أو كلمات أحاديث، أو أعلام، أو مصطلحات) في قسم واحد
    const cl = new Map(); const pick = new Map();
    if (C.sec) todo.forEach(([pt, i]) => { const it = pt.items[i]; if (it.kind !== 'match' || cl.has(pt)) return; const mine = pt.items.filter((y, j) => y.bk && !todo.some((s) => s[0] === pt && s[1] === j)).map((y) => bank.ideas.find((x) => x.g === y.bk)).filter(Boolean); if (mine.length) { cl.set(pt, cls(mine[0])); return; }
      const n = {}; avail.filter((x) => C.sec[x.ch] === C.sec[it.ch] && can(x, 'match')).forEach((x) => { const k = cls(x); n[k] = (n[k] || 0) + (fresh(x, 'match', '') ? 1 : 0.5); }); const sec = avail.filter((x) => C.sec[x.ch] === C.sec[it.ch] && can(x, 'match')); const need0 = {}; const cap = {}; pt.items.forEach((y) => { need0[y.ch] = (need0[y.ch] || 0) + 1; });
      const sw = todo.map(([q, j]) => q.items[j]).filter((y) => ['mcq', 'tf'].includes(kindOf(y)) && y.mk === it.mk && !y.pic); sw.forEach((y) => { cap[y.ch] = (cap[y.ch] || 0) + 1; });
      // لكل جنس: أقرب مجموعة إلى نصيب كل وحدة في الجدول (بعد ما يمكن أن تعوضه فقرات الاختيار وصح وخطأ)، ثم الأقل تكرارًا عند المعلم
      const best = (cs) => { const P0 = sec.filter((x) => cls(x) === cs); let S = null; let b0 = null; for (let k = 0; k < 25; k++) { const seen = {}; const rk = new Map(shuffle(P0).sort((a, b) => fresh(b, 'match', '') - fresh(a, 'match', '')).map((x) => { seen[x.ch] = (seen[x.ch] || 0) + 1; return [x, (fresh(x, 'match', '') ? 0 : 2) + (seen[x.ch] <= (need0[x.ch] || 0) ? 0 : 1)]; })); const Z = mset(P0, pt.items.length, bank, (x) => rk.get(x)); if (!Z) break; const h = {}; Z.forEach((x) => { h[x.ch] = (h[x.ch] || 0) + 1; }); const ov = (g) => Object.keys(h).reduce((m, z) => m + Math.max(0, h[z] - (need0[z] || 0) - g(z)), 0); const c0 = [ov((z) => cap[z] || 0), Z.filter((x) => !fresh(x, 'match', '')).length, ov(() => 0)]; if (!b0 || cmp(c0, b0) < 0) { b0 = c0; S = Z; } if (!c0[0] && !c0[1] && !c0[2]) break; } return S && [b0, S]; };
      const R0 = Object.keys(n).map((k) => [k, best(k)]).filter((x) => x[1]); if (!R0.length) { cl.set(pt, Object.keys(n).sort((a, b) => n[b] - n[a])[0]); return; }
      const lo = Math.min(...R0.map((x) => x[1][0][0])); const L = R0.filter((x) => x[1][0][0] === lo); let r = Math.random() * L.reduce((a, x) => a + n[x[0]], 0); const [k0, [, S]] = L.find((x) => (r -= n[x[0]]) <= 0) || L[0]; cl.set(pt, k0); pick.set(pt, S);
      // خانات التوصيل تتبع وحدات المجموعة، وما زاد في وحدة تعوضه فقرة اختيار أو صح وخطأ تنتقل إلى الوحدة الناقصة، فيبقى الجدول كما هو
      const need = shuffle(pt.items.map((y) => y.ch)); const got = S.map((x) => x.ch).filter((c) => { const z = need.indexOf(c); if (z >= 0) need.splice(z, 1); return z < 0; }); S.forEach((x, j) => { pt.items[j].ch = x.ch; });
      got.forEach((c) => { for (const d of need) { const y = sw.find((v) => v.ch === c && avail.some((x) => x.ch === d && can(x, kindOf(v)) && !cnt[x.g] && !S.includes(x))); if (y) { y.ch = d; need.splice(need.indexOf(d), 1); return; } } });
    });
    todo.forEach(([pt, i]) => {
      const it = pt.items[i]; let kd = kindOf(it); 
      if (kd === 'pic') {
        const ok = (pic) => avail.some((x) => x.ch === it.ch && x.px && x.px[pic] && !cnt[x.g] && ![...pick.values()].flat().includes(x) && x.px[pic][0].some((z) => !C.own[divHash(z)] && !said.has(divHash(z)))); const taken = new Set(slots.map(([q, j]) => q.items[j]).filter((y) => y !== it).map((y) => y.pic).filter(Boolean));
        if (!ok(it.pic)) { const o2 = shuffle([...new Set(avail.filter((x) => x.ch === it.ch && x.px).flatMap((x) => Object.keys(x.px)))]).filter((z) => !taken.has(z) && ok(z) && (typeof SC_PIC === 'undefined' || SC_PIC.img[z]))[0]; if (o2) { it.pic = o2; it.picName = (typeof SC_PIC !== 'undefined' && SC_PIC.names[o2]) || ''; } else kd = 'mcq'; }
      }
      const want = lvm.get(it); const pend = new Set(slots.filter((s) => s[0] === pt && !done.includes(s)).map((s) => s[1]));
      const inPart = pt.items.filter((x, j) => x.bk && j !== i && !pend.has(j)).map((x) => x.bk);
      let base = avail.filter((x) => can(x, kd) && (kd !== 'pic' || (x.ch === it.ch && x.px[it.pic])) && (kd !== 'map' || mapN(x) >= (it.map || 2)) && (C.force || !inPart.includes(x.g)) && (kd !== 'order' || !(it.n > 4) || x.or[1].length >= it.n || !avail.some((y) => can(y, 'order') && y.or[1].length >= it.n)) && (!['match', 'term', 'pmatch'].includes(kd) || !inPart.some((g) => clash(g, x.g))));
      if (pick.size && kd !== 'match') { const rs = [...pick.values()].flat(); const b2 = base.filter((x) => !rs.includes(x)); if (b2.some((x) => x.ch === it.ch && !cnt[x.g]) || (C.sec && b2.some((x) => C.sec[x.ch] === C.sec[it.ch] && !cnt[x.g]))) base = b2; } let c = []; const homo = C.sec && cl.get(pt) ? base.filter((x) => C.sec[x.ch] === C.sec[it.ch] && cls(x) === cl.get(pt) && (!pick.has(pt) || pick.get(pt).includes(x))) : []; // إن لم تكف وحدة الخانة فمن قسمها نفسه، ثم من غيره
      for (const src of homo.length ? [homo, base] : [base]) { for (const lim of C.force ? [0, 1, 2, 9] : [0, 1]) { const f = src.filter((x) => (cnt[x.g] || 0) <= lim); c = f.filter((x) => x.ch === it.ch); if (!c.length && C.sec) c = f.filter((x) => C.sec[x.ch] === C.sec[it.ch]); if (!c.length && (!C.sec || lim)) c = f; if (c.length) break; } if (c.length) break; }
      if (!c.length) { left.push([pt, i]); return; }
      const ways = (x) => ['mcq', 'tf', 'match', 'explain', 'example', 'calc', 'compare', 'classify', 'order', 'experiment'].filter((k) => can(x, k)).length;
      const x = least(c, (y) => [cnt[y.g] || 0, bank.hint.some((h) => h.includes(y.g) && h.some((z) => z !== y.g && cnt[z])) ? 1 : 0, C.soft && C.soft.has(y.g) ? 1 : 0, kd === 'mcq' && cdN >= cdMax && isCd(y) ? 1 : 0, kd !== 'pic' && !fresh(y, kd, it.want) ? 1 : 0, kd === 'term' && pt.pb && typeof SC_PM !== 'undefined' && !SC_PM[y.g] ? 1 : 0, klv(y, kd).includes(want) ? 0 : 1, ...uses('i' + divHash(y.g)).slice(1, 3), ways(y) + Math.random() * 5]);
      const o = { kind: it.kind, form: it.form || '', n: it.n || 0, mk: it.mk, nopts: it.nopts || 0, ...scFlags(it), want: it.want || '', bk: x.g, warn: false, why: '', gok: false }; let num = false;
      if (kd === 'pic') {
        const v = x.px[it.pic]; o.pic = it.pic; o.picName = it.picName; o.stem = say(word(v[0])); o.options = shuffle([v[1], ...shuffle(v[2]).slice(0, (it.nopts || 4) - 1)]); o.ans = o.options.indexOf(v[1]);
      } else if (kd === 'compare') {
        const [v, q] = pickG(x.cp); o.q = q; o.answer = ''; const rows = shuffle(v[2].map((_, j) => j)).slice(0, Math.max(2, it.mk)).sort((a, b) => a - b).map((j) => v[2][j]);
        o.table = { cols: [...v[1]], rows: rows.map(([aspect, a, b]) => ({ aspect, a, b })) }; o.steps = rows.map((w, j) => ({ t: 'المقارنة من حيث: ' + w[0], mk: stepMk(it.mk, rows.length, j) })); o.calc = null;
      } else if (kd === 'define') {
        const dj = least(DEFQ.map((_, j) => j), (j) => [...uses(defId(x, j)), opens[op2(DEFQ[j])] || 0]); const f = DEFQ[dj]; note(defId(x, dj)); opens[op2(f)] = (opens[op2(f)] || 0) + 1; o.q = tw(f).replace('{T}', x.T); o.answer = x.D[0]; o.steps = [{ t: o.answer, mk: it.mk }]; o.table = null; o.calc = null;
      } else if (kd === 'classify' || kd === 'pcl') {
        const CL = kd === 'pcl' ? x.pw : x.cl.slice(1);
        const n = it.n || 4; note(divHash(x.g + '#c')); o.cats = [x.cl[0][0], x.cl[0][1]]; const half = Math.floor(n / 2); const A = shuffle(CL[0]).slice(0, n % 2 && Math.random() < 0.5 ? n - half : half); const B2 = shuffle(CL[1]).slice(0, n - A.length);
        o.words = shuffle([...A.map((w) => ({ w, cat: o.cats[0] })), ...B2.map((w) => ({ w, cat: o.cats[1] }))]); if (kd === 'pcl') o.words.forEach((z) => { z.pic = x.wp[z.w]; });
      } else if (kd === 'flow') {
        note(divHash(x.or[0][0])); o.head2 = `خوارزمية ${x.fl}`; o.items = [...x.or[1]]; o.perm = o.items.map((_, j) => j);
      } else if (kd === 'map') {
        const v = x.ex[0]; note(divHash(v[0][0])); o.q = `أكمل خريطة المفاهيم: ${x.mt}`; o.mt = x.mt; const l = v[1].split('،').map((t) => t.trim()); o.answer = l.join('، '); o.steps = [{ t: o.answer, mk: it.mk }]; o.table = null; o.calc = null;
      } else if (kd === 'order') {
        const v = x.or; const n = Math.min(it.n || 4, v[1].length); o.head2 = say(word(v[0])); o.items = shuffle(v[1].map((_, j) => j)).slice(0, n).sort((a, b) => a - b).map((j) => v[1][j]);
        o.perm = shuffle(o.items.map((_, j) => j)); if (o.perm.every((z, j) => z === j)) o.perm = [...o.perm.slice(1), o.perm[0]];
      } else if (kd === 'mcq') {
        const W = []; (x.q || []).forEach((v) => v[0].forEach((s) => W.push({ id: divHash(s), s, v }))); if (x.T && x.D && !x.nt) x.D.forEach((d) => W.push({ id: divHash(d), d })); const nv = x.num ? numOf(x) : null; if (nv) nv.q.forEach((s, j) => W.push({ id: divHash(x.g + '#n' + j), s, nv }));
        const w = least(W, (z) => [...uses(z.id), z.d ? 1 : 0, opens[op2(z.s || '')] || 0]); note(w.id); let a; let d;
        if (w.d) { a = x.T; if (x.td) d = [...x.td]; else { const oth = shuffle(bank.ideas.filter((y) => y.T && y.g !== x.g && !clash(y.g, x.g))); d = [...oth.filter((y) => y.ch === x.ch), ...oth.filter((y) => y.ch !== x.ch)].slice(0, Math.max(3, oth.filter((y) => y.ch === x.ch).length)).map((y) => y.T); } const f = least(isIsm(x) ? ISMQ : isPers(x) ? PERQ : C.sec ? TERMQ.filter((z) => z[0] !== '«') : TERMQ, (z) => [opens[op2(z)] || 0]); opens[op2(f)] = (opens[op2(f)] || 0) + 1; o.stem = tw(f).replace('{D}', w.d); if (isIsm(x)) o.lit = 1; }
        else { opens[op2(w.s)] = (opens[op2(w.s)] || 0) + 1; o.stem = nm(w.s); if (w.nv) { a = w.nv.a; d = w.nv.d; if (w.nv.code) o.code = w.nv.code; num = true; } else { if (w.v[3]) o.code = w.v[3]; a = R(arr(w.v[1])); d = [...w.v[2], ...((x.w || {})[a] || [])]; } }
        o.options = shuffle([a, ...shuffle([...new Set(d)].filter((z) => z !== a)).slice(0, (it.nopts || 4) - 1)]); o.ans = o.options.indexOf(a);
      } else if (kd === 'tf') {
        if (it.want === 'true') { o.s = say(word(x.t)); o.ans = true; o.fix = ''; } else { const s = word(x.f.map((y) => y[0])); o.fix = x.f.find((y) => y[0] === s)[1]; o.s = say(s); o.ans = false; }
      } else if (kd === 'match' || kd === 'pmatch') { o.a = x.T; o.b = say(word(x.D)); if (kd === 'pmatch') { o.pic = SC_PM[x.g]; o.picName = x.T; } } else if (kd === 'term') { o.s = `«${say(word(x.D))}» ${C.sec && cls(x) === 'v' ? 'معنى للكلمة القرآنية' : C.sec && cls(x) === 'w' && x.nt ? 'معنى للفظ ورد في الحديث' : isIsm(x) ? 'هذا معنى اسم الله تعالى' : isPers(x) ? 'هو' : /^(adk|dhk)$/.test(x.mc || '') ? 'هذا هو' : `وصف للمصطلح ${C.soc ? '' : 'العلمي'}`.trim()} ..........`; o.answer = x.T; if (/^(adk|dhk|ism)$/.test(x.mc || '')) o.lit = 1; if (C.sec && (cls(x) === 'v' || (cls(x) === 'w' && x.nt))) o.mn = 1; } else if (kd === 'explain' || kd === 'experiment') {
        const [v, q] = pickG(kd === 'explain' ? x.e : x.xp); o.q = q; if (v[2]) o.code = v[2]; o.answer = C.sec ? v[1] : v[1].replace(/^لأن /, ''); o.steps = [{ t: o.answer, mk: it.mk }]; o.table = null; o.calc = null;
      } else if (kd === 'example') {
        const [v, q] = pickG(x.ex); o.q = q; if (v[2]) o.code = v[2]; o.answer = `${v[1]}${((k, n) => (n > k ? ` (يكفي ${k === 4 ? 'أربعة' : k === 3 ? 'ثلاثة' : 'اثنان'})` : ''))(/(^| )أربع/.test(q) ? 4 : /(^| )ثلاث/.test(q) ? 3 : /^(اذكر|عدّد) (شروط|أركان|واجبات|المواقيت|مصادر) /.test(q) ? 99 : 2, v[1].split('،').length)}`; o.steps = [{ t: o.answer, mk: it.mk }]; o.table = null; o.calc = null;
      } else {
        const v = calcOf(x); if (!v) { left.push([pt, i]); return; } num = true;
        o.q = numQ(x, v); o.answer = String(v.a); o.steps = v.st.map((t, j) => ({ t, mk: stepMk(it.mk, v.st.length, j) })); o.table = null; o.calc = null;
      }
      o.gok = num;
      if (kd === 'mcq' && o.code) cdN++;
      // الهدف من جدول المواصفات: بمستوى الخانة إن كانت الفكرة تقيسه، وإلا فمستوى الفكرة نفسه (فيبقى الجدول المحقق صادقًا)
      const ci = C.chs.findIndex((z) => z.n === x.ch); const ch = C.chs[ci]; const L = ch.lessons[x.li]; const ob = (num && x.ob.find((z) => z[0] === 'a')) || x.ob.find((z) => LV[z[0]] === want) || x.ob[0];
      Object.assign(o, { ci, ch: x.ch, chTitle: ch.title, li: x.li, lesson: L.name, page: L.p || 0, ref: L.nt || '', lv: LV[ob[0]], obj: (L[ob[0]] || [])[ob[1]] || L.name });
      cnt[x.g] = (cnt[x.g] || 0) + 1; note('i' + divHash(x.g)); pt.items[i] = o; done.push(slots.find((s) => s[0] === pt && s[1] === i));
    });
    return { left, ids: [...ids], mix };
  }
  // جنس عناصر التوصيل، ومجموعة من n أفكار لا يتداخل وصفها (أو null)
  const cls = (x) => x.mc || (/﴿/.test(x.T) ? 'v' : new RegExp(HON_SAH.source).test(x.T) || /^عائشة/.test(x.T) ? 'p' : x.nd ? 'w' : 't');
  const mset = (l, n, bank, w = () => 0) => { l = l.filter((x) => x.T && x.D); for (let k = 0; k < 40; k++) { const s = []; for (const x of shuffle(l).sort((a, b) => w(a) - w(b))) { if (!s.some((y) => bank.conf.some((c) => c.includes(x.g) && c.includes(y.g)))) s.push(x); if (s.length === n) return s; } } return null; };
  return { fill, can, cls, mset };
})();
const SC_SOON = []; // بنوك مكتوبة لم تُعتمد بعد: لا تُستعمل حتى يُرفع مفتاحها من هنا
const scBankOf = (p) => (p && !SC_SOON.includes(scKey(p)) && SC_BANKS[scKey(p)]) || null;
// ----- ملفات البنوك المنفصلة (bank-*.js بجانب الأداة): يُحمَّل ملف المادة المختارة وحده، والتوليد لا يبدأ قبل اكتماله -----
const SC_PACKS = /*@@packs@@*/; // اسم الملف ← بصمته ومفاتيح مقرراته (يملؤها build.py)
const SC_PACKFN = []; // ما يُكمَّل في بنك كل مقرر بعد وصوله: (مفتاح المقرر، البنك)
const SC_PACKL = {};
const scPackOf = (k) => Object.keys(SC_PACKS).find((n) => SC_PACKS[n].k.includes(k)) || '';
const scHasBank = (p) => !!p && !SC_SOON.includes(scKey(p)) && !!scPackOf(scKey(p)); // للمقرر بنك، حُمِّل أو لم يُحمَّل بعد
function scPackIn(n) { SC_PACKFN.forEach((f) => SC_PACKS[n].k.forEach((k) => { if (SC_BANKS[k]) f(k, SC_BANKS[k]); })); SC_PACKS[n].on = true; }
function scPackLoad(n) {
  if (!n || SC_PACKS[n].on) return Promise.resolve(true);
  return SC_PACKL[n] || (SC_PACKL[n] = (async () => {
    for (let a = 0; a < 3 && !SC_PACKS[n].on; a++) {
      if (a) await new Promise((r) => setTimeout(r, 1200 * a));
      await new Promise((ok) => { const el = document.createElement('script'); el.src = `${n}.js?v=${SC_PACKS[n].v}${a ? '-' + a : ''}`; const tm = setTimeout(ok, 60000); el.onload = el.onerror = () => { clearTimeout(tm); ok(); }; document.head.appendChild(el); });
    }
    delete SC_PACKL[n]; return !!SC_PACKS[n].on;
  })());
}
// قبل أي توليد أو استبدال: بنك المقرر حاضر، وإلا تظهر رسالة ولا يُولَّد اختبار ناقص
async function scBankNeed(p) {
  if (!scHasBank(p) || scBankOf(p)) return true; const n = scPackOf(scKey(p));
  if (await scPackLoad(n) && scBankOf(p)) return true;
  toast(`تعذّر تحميل بنك أسئلة هذه المادة (${n}.js). تحقق من الاتصال ثم أعد المحاولة.`, 7000); return false;
}
// صور الابتدائي داخل ملف بنكها: تُنتظر قبل المعاينة والتنزيل، ويُعاد رسم المحرر إذا فُتح اختبار محفوظ قبل وصولها
const scPicPack = (f) => (f && f.meta && f.meta.subject === 'sc' && /^(p[12]|is9)$/.test(f.meta.sgrade || '') ? scPackOf(scKey(f.meta)) : '');
const scPicNeed = async (f) => { const n = scPicPack(f); if (n && !SC_PACKS[n].on) await Promise.race([scPackLoad(n), new Promise((r) => setTimeout(r, 30000))]); };
function scPicLate(f) {
  const n = scPicPack(f); if (!n || SC_PACKS[n].on) return;
  const go = () => { if (EXAM !== f) return; if (document.activeElement && document.activeElement.closest && document.activeElement.closest('#edBody')) return setTimeout(go, 1500); renderEditor(); };
  scPackLoad(n).then((ok) => ok && go());
}
const scChsOf = (p) => { const s = scSpecOf(p); const o = p.lsx || {}; return s ? s.chapters.filter((c) => p.chs.includes(c.n)).map((c) => (o[c.n] ? { ...c, lessons: c.lessons.map((L, li) => (o[c.n].includes(li) ? { ...L, k: [], a: [], r: [] } : L)) } : c)) : []; };
// ----- مواد تستعمل محرك جدول المواصفات نفسه وليست علومًا: لها اختبارات فترية فقط -----
const scNonSci = (p) => /^(so|dg|is)\d$/.test((p && p.sgrade) || '');
// «ﷺ» و«رضي الله عنه»: تضاف بعد اكتمال النص (لا تتكرر)، وفي الخيارات تضاف إن صلحت لها كلها أو لم يكن فيها غير الصحابة، حتى لا تكشف الإجابة
const HON_SAH = /((?:أبو|أبي|أبا) بكرة(?: الثقفي)?|(?:أبو|أبي|أبا) بكر(?: الصديق)?|ربعي بن عامر|عبدالله بن عمرو|عبدالله بن عمر|عبدالله بن عباس|ابن عباس|عمران بن حصين|النعمان بن بشير|أنس بن مالك|(?:أبو|أبي) شريح العدوي|عقبة بن عامر|معاوية بن جاهمة|ابن أم مكتوم|عمر بن الخطاب|عثمان بن عفان|علي بن أبي طالب|مصعب بن عمير|سلمان الفارسي|نعيم بن مسعود|أسامة بن زيد|خالد بن الوليد|زيد بن حارثة|حمزة بن عبدالمطلب|العباس بن عبدالمطلب|معاوية بن أبي سفيان|عمرو بن العاص|سعد بن أبي وقاص|(?:أبو|أبي|أبا) هريرة|حسان بن ثابت|زيد بن ثابت|(?:أبو|أبي|أبا) عبيدة عامر بن الجراح|النعمان بن مقرن|عقبة بن نافع|عبدالله بن مسعود|حذيفة بن اليمان|طلحة بن عبيدالله|(?:أبو|أبي) موسى الأشعري|(?:أبو|أبي) الدرداء|معاذ بن جبل|بلال بن رباح|مالك بن الحويرث|عبدالله بن زيد|عبد الله بن مسعود|ابن مسعود|(?:أبو|أبي) مالك الأشعري|(?:أبو|أبي) ثعلبة الخشني|ثوبان|الأغر المزني|عبدالله بن قيس|ربيعة بن كعب|(?:أبو|أبي) جحيفة)(?! الصديق| الثقفي| رضي| قبل إسلامه)/g;
const HON_SAA = /(خديجة(?: بنت خويلد)?|عائشة(?: بنت أبي بكر)?|فاطمة(?: الزهراء| بنت النبي(?: ﷺ)?)?|حفصة(?: بنت عمر)?|رقية|أم كلثوم|أم سلمة|أم حبيبة|أم سليم|مارية القبطية)(?! بنت| الزهراء)(?! رضي)(?=$|[\s،؛:.؟»)])/g;
const SAWS = /[ \t]*(?:ﷺ[ \t]*)?ص[\u064b-\u0652\u0670]*ل[\u064b-\u0652\u0670]*[ىي][\u064b-\u0652\u0670]* ا[\u064b-\u0652\u0670]*ل[\u064b-\u0652\u0670]*ل[\u064b-\u0652\u0670]*ه[\u064b-\u0652\u0670]* ع[\u064b-\u0652\u0670]*ل[\u064b-\u0652\u0670]*ي[\u064b-\u0652\u0670]*ه[\u064b-\u0652\u0670]* و[\u064b-\u0652\u0670]*س[\u064b-\u0652\u0670]*ل[\u064b-\u0652\u0670]*م[\u064b-\u0652\u0670]*(?:[ \t]*ﷺ)?/g; // التسليم المكتوب بكلماته يصير «ﷺ» مرة واحدة
const honS0 = (s) => String(s).replace(SAWS, (m, k) => (k ? ' ﷺ' : m)).replace(/ﷺ عليه (?:الصلاة و)?السلام/g, 'ﷺ').replace(/اً/g, 'ًا').replace(/(مثل|من|إلى|عن|قصيدة|معلقة|شعر) امرؤ القيس/g, '$1 امرئ القيس').replace(/((?:^|[\s«(])[وفلبك]*(?:النبي|الرسول|للنبي|رسول الله)(?: محمد)?)(?! محمد)(?! ﷺ)(?=$|[\s،؛:.؟»)])/g, '$1 ﷺ').replace(HON_SAH, (m, a, k, t) => (/[ء-ي]/.test(t[k + m.length] || '') || /بنت $/.test(t.slice(0, k)) ? m : m + (/بن (عمرو?|عباس|بشير)$|^ابن عباس$/.test(m) ? ' رضي الله عنهما' : ' رضي الله عنه'))).replace(HON_SAA, (m, x, k, t) => { const L = (z) => /[ء-ي]/.test(t[z] || ''); if (x === 'رقية' && !/(?:زوجته|ابنته|ابنة النبي ﷺ|لزواجه من|تزوج|زينب|السيدة)[،]? و?$/.test(t.slice(0, k))) return m; /* الرقية الشرعية ليست اسم علم */ return L(k - 1) && (x === 'رقية' || !/[وفلبك]/.test(t[k - 1]) || L(k - 2)) ? m : m + ' رضي الله عنها'; }); // «رقية» داخل كلمة (الورقية، الشرقية) ليست اسمًا
// الدراسات الإسلامية: لا يُمس ما بين ﴿ ﴾ ولا نص الحديث بين « »، ولا نص الشهادة؛ وللأنبياء «عليه السلام» في أول ذكر
const honI = (s) => { const honS = honS0; let seen = {}; return String(s).split(/(﴿[^﴾]*﴾|«[^»]*»)/).map((t, i) => (i % 2 ? t : honS(t).replace(/ﷺ( ﷺ)+/g, 'ﷺ').replace(/محمدًا رسول الله ﷺ/g, 'محمدًا رسول الله').replace(/(^|[^ء-ي])([وفلب]?)(موسى|سليمان|إبراهيم|نوح|عيسى)(?=$|[^ء-ي])/g, (m, a, b, n, k, z) => { if (seen[n]) return m; if (n === 'إبراهيم' && /القاسم|مارية|ابن النبي|إبراهيم بن محمد/.test(String(s))) return m; /* إبراهيم ابن النبي ﷺ */ if (/(أبو|أبي|أبا|أم|أخت|سورة|آل) ?$/.test(z.slice(0, k + a.length)) || /الأشعري/.test(z.slice(k + m.length, k + m.length + 9))) return m; seen[n] = 1; return /^ عليه(ما)? السلام/.test(z.slice(k + m.length)) ? m : m + ' عليه السلام'; }))).join(''); };
const scHonAll = (p, l) => { if (/^so/.test(p.sgrade)) l.forEach((x) => scHon(x)); else if (isIs(p)) l.forEach((x) => scHon(x, honI)); };
function scHon(it, honS = honS0) {
  ['stem', 's', 'fix', 'a', 'b', 'q', 'answer', 'head2', 'mt'].forEach((k) => { if (it[k]) it[k] = honS(it[k]); });
  if (it.items) it.items = it.items.map(honS); if (it.words) it.words = it.words.map((w) => ({ ...w, w: honS(w.w) })); if (it.cats) { const c0 = it.cats; it.cats = c0.map(honS); (it.words || []).forEach((w) => { w.cat = honS(w.cat); }); }
  if (it.steps) it.steps = it.steps.map((x) => ({ ...x, t: honS(x.t) })); if (it.table) it.table = { cols: it.table.cols.map(honS), rows: it.table.rows.map((r) => ({ ...r, aspect: honS(r.aspect), a: honS(r.a), b: honS(r.b) })) };
  if (it.options && /عليه السلام/.test(it.options[it.ans] || '')) it.stem = it.stem.replace(/(النبي|الرسول|رسول الله) ﷺ(?= (?:الذي|الكريم الذي|من |هو ))/g, '$1'); /* السؤال عن نبي آخر */ if (it.options) { const o = it.options.map(honS); if (honS === honI || o.every((z, k) => z !== it.options[k] || / رضي الله عن| ﷺ| عليه السلام/.test(z))) it.options = o; }
  return it;
}
// السجل المشترك: قراءة قبل البناء وتسجيل بعده. بلا اتصال يُبنى الاختبار من سجل الحساب وحده
async function scBankUse(key, add) {
  try { const r = await Promise.race([sb.rpc('bank_usage_sync', add ? { p_bank: key, p_add: add } : { p_bank: key }), new Promise((_, no) => setTimeout(() => no(new Error('t')), 3500))]); return (r && !r.error && r.data) || {}; } catch (e) { return {}; }
}
// يملأ الخانات من البنك ويعيد ما لم يغطه: [[pt, i], …]
async function scBankFill(ex, slots, soft, force) {
  const p = ex.meta; const bank = scBankOf(p); if (!bank) return slots;
  const key = scKey(p); const chs = scChsOf(p); const off = (ch, li) => ((p.lsx || {})[ch] || []).includes(li);
  const mine = new Set(slots.map(([pt, i]) => pt.items[i])); const busy = new Set(scItems(ex).filter((x) => x.bk && !mine.has(x)).flatMap((x) => [x.bk, ...(x.bks || [])]));
  const all = await scBankUse(key); const cur = divCur(); cur.bw = cur.bw || {};
  const { left, ids } = SCB.fill(slots, { bank, chs, off, busy, soft, own: cur.bw, all, soc: scNonSci(p), force, sec: isIs(p) ? Object.fromEntries(chs.map((c) => [c.n, c.sec])) : null }); scHonAll(p, scItems(ex));
  ids.forEach((id) => { cur.bw[id] = (cur.bw[id] || 0) + 1; });
  slots.forEach(([pt, i]) => { const y = pt.items[i]; if (y.kind === 'diag' && y.pic) cur.bw['dg' + y.pic] = (cur.bw['dg' + y.pic] || 0) + 1; }); // تناوب رسوم «اكتب البيانات»
  if (ids.length) { await scBankUse(key, ids); divSave(); }
  return left;
}
// ----- عزل الصيغ والأعداد والوحدات باتجاه يسار–يمين عند العرض، حتى لا تنقلب الشحنات والأقواس داخل السطر العربي -----
const SC_LTR = /[A-Za-z0-9₀-₉ₐ-ₜᵢᵣᵧ⁰¹²³⁴-⁹⁺⁻+−°α-ωΔΣ√∛½|\[(→⇌](?:[A-Za-z0-9₀-₉ₐ-ₜᵢᵣᵧ⁰¹²³⁴-⁹⁺⁻+−°α-ωΔΣ√∛½′÷%|\[\]()→⇌=/×,·\- ]|\.(?! )|[–≡](?=[A-Z]))*/g; // «–» و«≡» رابطتان إذا تلاهما رمز عنصر: H–F
// المهارات الرقمية: أوامر بايثون ودوال إكسل تُعزل كاملة بأقواسها وعلامات تنصيصها
let SC_DGT = false; const DG_LTR = /(?:[A-Za-z0-9_"#=*<>!\[(+$]|'(?=[A-Za-z0-9\\])|\\(?=[a-z])|\.(?=[A-Za-z])|-(?=[0-9=])|\/(?==))(?:[A-Za-z0-9_"'#=+\-*\/\\<>!%&:;^$\[\](){},.@₀-₉ ])*/g;
const dgKeep = (t) => /[A-Za-z0-9]/.test(t) || /^[=+\-*\/<>!]{2,3}$/.test(t);
// يقسم النص إلى مقاطع: [نص، هل هو يسار–يمين]
function scLtrSplit(s) {
  if (SC_DGT && !/[ء-ي]/.test(s) && dgKeep(String(s ?? ''))) return [[String(s), true]];
  const out = []; let at = 0; s = String(s ?? ''); const cn = (t, c) => t.split(c).length - 1;
  s.replace(SC_DGT ? DG_LTR : SC_LTR, (m, k) => {
    let a = 0; let b = m.length;
    for (; a < b;) { const t = m.slice(a, b); const l = t[0]; const e = t[t.length - 1]; if ((SC_DGT ? /[ .,:([]/ : /[ .,=([]/).test(e) || (e === ')' && cn(t, ')') > cn(t, '('))) b--; else if (l === ' ' || (l === '(' && cn(t, '(') > cn(t, ')'))) a++; else break; }
    const t = m.slice(a, b); if (SC_DGT ? !dgKeep(t) : !/[A-Za-z0-9|→]/.test(t)) return m;
    if (k + a > at) out.push([s.slice(at, k + a), false]); out.push([t, true]); at = k + b; return m;
  });
  if (at < s.length) out.push([s.slice(at), false]); return out;
}
const scNb = (t) => (t.length <= 16 ? t.replace(/ /g, '\u00a0') : t); // العدد لا ينفصل عن وحدته في آخر السطر
const scIso = (s) => (typeof s === 'string' ? scLtrSplit(s).map(([t, l]) => (l ? '\u2066' + scNb(t) + '\u2069' : t)).join('') : s);
const scIsoOpt = (s) => scIso(s).replace(/\u2066[^\u2069]*[→⇌][^\u2069]*\u2069/g, (m) => m.replace(/ /g, '\u202f')); // معادلة الخيار لا تنكسر على سطرين
const scIsoOn = (f) => { const g = isScF(f) ? f.meta.sgrade || '' : ''; SC_DGT = /^dg/.test(g); return /^([bcxe]|dg)\d$/.test(g); };
function scIsoExam(f) {
  if (!scIsoOn(f)) return f;
  const one = (it) => { if (it.pic && SC_PIC.img[it.pic]) scImg(it); const o = { ...it }; ['stem', 's', 'fix', 'a', 'b', 'q', 'answer', 'obj', 'lesson'].forEach((k) => { if (o[k]) o[k] = scIso(o[k]); }); if (o.options) o.options = o.options.map(scIsoOpt); if (SC_DGT) { if (o.items) o.items = o.items.map(scIso); if (o.cats) o.cats = o.cats.map(scIso); if (o.words) o.words = o.words.map((w) => ({ ...w, w: scIso(w.w), cat: scIso(w.cat) })); } if (o.steps) o.steps = o.steps.map((x) => ({ ...x, t: scIso(x.t) })); if (o.table) o.table = { cols: o.table.cols.map(scIso), rows: o.table.rows.map((r) => ({ ...r, aspect: scIso(r.aspect), a: scIso(r.a), b: scIso(r.b) })) }; return o; };
  return { ...f, sc: { ...f.sc, Q: f.sc.Q.map((q) => ({ ...q, parts: q.parts.map((pt) => ({ ...pt, bank: pt.bank && pt.bank.map(scIso), items: pt.items.map(one) })) })) } };
}

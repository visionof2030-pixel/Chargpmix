// ===== لغتي: بناء برمجي لدروس الصنف اللغوي والنحو والأسلوب (ثاني متوسط) =====
// الجمل تُركَّب من أجزاء موسومة (فعل، فاعل، مفعول، ظرف...) فيُعرف الجواب من البناء نفسه.

// ---------- مفردات ----------
const ARX_CASE = { n: 'ُ', a: 'َ', j: 'ِ' };
const arxDef = (st, c) => st + ARX_CASE[c]; // معرّف مفرد: الطَّالِب + ُ
const arxDual = (st, c) => st + (c === 'n' ? 'َانِ' : 'َيْنِ');
const arxPlM = (st, c) => st + (c === 'n' ? 'ُونَ' : 'ِينَ');
const arxPlF = (st, c) => st + (c === 'n' ? 'َاتُ' : 'َاتِ');
const arxName = (st, c) => st + (c === 'n' ? 'ٌ' : c === 'a' ? 'ًا' : 'ٍ');
const ARX_PEOPLE = ['الْمُعَلِّم', 'اللَّاعِب', 'الْمُهَنْدِس', 'الْمُسَافِر', 'الْمُتَسَابِق', 'الْمُوَظَّف', 'الْمُشَارِك']; // جمعها مذكر سالم
const ARX_NAMES = ['خَالِد', 'فَهْد', 'سَعْد', 'مَاجِد', 'فَيْصَل', 'نَاصِر', 'عَادِل'];
const ARX_VERBS = [ // ماضٍ، مضارع مرفوع، مجزوم، منصوب، ماضٍ مبني للمجهول، مضارع مبني للمجهول، المفاعيل [جذع، جنس]
  { p: 'كَتَبَ', pr: 'يَكْتُبُ', j: 'يَكْتُبْ', s: 'يَكْتُبَ', pp: 'كُتِبَ', ppr: 'يُكْتَبُ', obj: [['الدَّرْس', 'm'], ['الرِّسَالَة', 'f'], ['التَّقْرِير', 'm']] },
  { p: 'قَرَأَ', pr: 'يَقْرَأُ', j: 'يَقْرَأْ', s: 'يَقْرَأَ', pp: 'قُرِئَ', ppr: 'يُقْرَأُ', obj: [['الْكِتَاب', 'm'], ['الْقِصَّة', 'f']] },
  { p: 'حَفِظَ', pr: 'يَحْفَظُ', j: 'يَحْفَظْ', s: 'يَحْفَظَ', pp: 'حُفِظَ', ppr: 'يُحْفَظُ', obj: [['الدَّرْس', 'm'], ['الْقَصِيدَة', 'f']] },
  { p: 'فَتَحَ', pr: 'يَفْتَحُ', j: 'يَفْتَحْ', s: 'يَفْتَحَ', pp: 'فُتِحَ', ppr: 'يُفْتَحُ', obj: [['الْبَاب', 'm'], ['النَّافِذَة', 'f']] },
  { p: 'رَسَمَ', pr: 'يَرْسُمُ', j: 'يَرْسُمْ', s: 'يَرْسُمَ', pp: 'رُسِمَ', ppr: 'يُرْسَمُ', obj: [['اللَّوْحَة', 'f'], ['الْخَرِيطَة', 'f']] },
  { p: 'حَمَلَ', pr: 'يَحْمِلُ', j: 'يَحْمِلْ', s: 'يَحْمِلَ', pp: 'حُمِلَ', ppr: 'يُحْمَلُ', obj: [['الْحَقِيبَة', 'f'], ['الصُّنْدُوق', 'm']] },
  { p: 'شَرِبَ', pr: 'يَشْرَبُ', j: 'يَشْرَبْ', s: 'يَشْرَبَ', pp: 'شُرِبَ', ppr: 'يُشْرَبُ', obj: [['الْعَصِير', 'm'], ['الْحَلِيب', 'm']] },
];
const ARX_JAR = [['فِي', 'الصَّفِّ'], ['فِي', 'الْمَكْتَبَةِ'], ['فِي', 'الْمَدْرَسَةِ'], ['فِي', 'الْبَيْتِ']];
const ARX_INTR = [ // أفعال لازمة مع جار ومجرور (لا مفعول به)
  ['جَلَسَ', 'فِي الصَّفِّ'], ['ذَهَبَ', 'إِلَى الْمَدْرَسَةِ'], ['حَضَرَ', 'إِلَى الْحَفْلِ'], ['نَجَحَ', 'فِي الِاخْتِبَارِ'], ['خَرَجَ', 'مِنَ الْبَيْتِ'], ['رَجَعَ', 'إِلَى الْبَيْتِ'],
];
const ARX_TIME = ['صَبَاحًا', 'مَسَاءً', 'لَيْلًا', 'ظُهْرًا', 'عَصْرًا', 'فَجْرًا'];
const ARX_PLACE = [['جَلَسَ', 'تَحْتَ', 'الشَّجَرَةِ'], ['وَقَفَ', 'أَمَامَ', 'الْمَدْرَسَةِ'], ['لَعِبَ', 'خَلْفَ', 'الْبَيْتِ'], ['جَلَسَ', 'بَيْنَ', 'أَصْدِقَائِهِ'], ['انْتَظَرَ', 'عِنْدَ', 'الْبَابِ'], ['جَلَسَ', 'وَسَطَ', 'الْحَدِيقَةِ'], ['وَقَفَ', 'فَوْقَ', 'الْمِنَصَّةِ']];
const ARX_PUT = [['وَضَعَ', 'الْكِتَابَ', 'فَوْقَ', 'الطَّاوِلَةِ'], ['وَضَعَ', 'الْحَقِيبَةَ', 'تَحْتَ', 'الْمَكْتَبِ'], ['زَرَعَ', 'الشَّجَرَةَ', 'أَمَامَ', 'الْبَيْتِ'], ['رَكَنَ', 'السَّيَّارَةَ', 'خَلْفَ', 'الْمَسْجِدِ'], ['عَلَّقَ', 'اللَّوْحَةَ', 'فَوْقَ', 'السَّبُّورَةِ']];

// ---------- أدوات ----------
const arxR = (a) => a[Math.floor(Math.random() * a.length)];
const arxS = (...w) => w.filter(Boolean).join(' ') + '.';
const arxQ = (spec, stem, key, wrongs) => { const n = spec.nopts || 4; const o = shuffle([key, ...wrongs.slice(0, n - 1)]); return { ...spec, stem, options: o, ans: o.indexOf(key), warn: false, why: '', gen: 'build' }; };
const arxDo = (spec, s, ins, answer) => ({ ...spec, s, ins, answer, warn: false, why: '', gen: 'build' });
const arxSigV = (x) => String(x).split(' ').find((w) => ARX_VERBS.some((v) => v.p === w || v.pr === w) || ARX_INTR.some((t) => t[0] === w)) || x; // تنويع الأفعال بين الخيارات
const arxDistinct = (gen, n, sig) => { const out = []; const seen = new Set(); for (let t = 0; t < 60 && out.length < n; t++) { const x = gen(); const k = sig(x); if (!seen.has(k)) { seen.add(k); out.push(x); } } return out; };
const arxObj = (v) => arxR(v.obj);
const arxVerbFor = (o, past) => (o[1] === 'f' ? (past ? 'تْ' : '') : ''); // تاء التأنيث للماضي
const arxPassP = (v, o, c = 'n') => v.pp + (o[1] === 'f' ? 'تِ' : '') + ' ' + arxDef(o[0], c); // كُتِبَتِ الرِّسَالَةُ
// فاعل بأنواعه
const arxAgent = (kind) => { const st = arxR(ARX_PEOPLE); return kind === 'd' ? { w: arxDual(st, 'n'), bad: arxDual(st, 'a'), mark: 'الْأَلِفُ؛ لِأَنَّهُ مُثَنًّى', st, kind } : kind === 'p' ? { w: arxPlM(st, 'n'), bad: arxPlM(st, 'a'), mark: 'الْوَاوُ؛ لِأَنَّهُ جَمْعُ مُذَكَّرٍ سَالِمٌ', st, kind } : { w: arxDef(st, 'n'), bad: arxDef(st, 'a'), mark: 'الضَّمَّةُ الظَّاهِرَةُ عَلَى آخِرِهِ', st, kind }; };

// ---------- الفاعل ----------
function arxFa3il(spec) {
  if (spec.kind === 'do') {
    const v = arxR(ARX_VERBS); const o = arxObj(v);
    if (Math.random() < 0.5) { const a = arxAgent(arxR(['s', 'd', 'p'])); return arxDo(spec, arxS(v.p, a.w, arxDef(o[0], 'a')), 'اسْتَخْرِجِ الْفَاعِلَ، وَبَيِّنْ عَلَامَةَ رَفْعِهِ.', `الْفَاعِلُ: (${a.w})، وَعَلَامَةُ رَفْعِهِ ${a.mark}.`); }
    const st = arxR(ARX_PEOPLE); return arxDo(spec, arxS(v.p, arxDef(st, 'n'), arxDef(o[0], 'a')), 'اجْعَلِ الْفَاعِلَ مُثَنًّى، وَغَيِّرْ مَا يَلْزَمُ.', arxS(v.p, arxDual(st, 'n'), arxDef(o[0], 'a')));
  }
  const mode = arbMode('fa3il', 3);
  if (mode === 0) {
    const v = arxR(ARX_VERBS); const o = arxObj(v); const a = arxAgent(arxR(['s', 'd', 'p'])); const jr = arxR(ARX_JAR);
    return arxQ(spec, `مَا الْفَاعِلُ فِي جُمْلَةِ: (${arxS(v.p, a.w, arxDef(o[0], 'a'), jr.join(' ')).slice(0, -1)})؟`, a.w, shuffle([arxDef(o[0], 'a'), v.p, jr[1]]));
  }
  if (mode === 1) {
    const t = arxR(['d', 'p', 'h']); const tl = { d: 'مُثَنًّى', p: 'جَمْعَ مُذَكَّرٍ سَالِمًا', h: 'ضَمِيرًا مُسْتَتِرًا' }[t];
    const mk = (k) => { const v = arxR(ARX_VERBS); const o = arxObj(v); if (k === 'h') { const nm = Math.random() < 0.5 ? arxDef(arxR(ARX_PEOPLE), 'n') : arxName(arxR(ARX_NAMES), 'n'); return arxS(nm, v.pr, arxDef(o[0], 'a')); } return arxS(v.p, arxAgent(k).w, arxDef(o[0], 'a')); };
    const others = ['s', 'd', 'p'].filter((k) => k !== t); const ws = arxDistinct(() => mk(arxR(others)), 3, arxSigV);
    return arxQ(spec, `أَيُّ الْجُمَلِ الْآتِيَةِ جَاءَ فِيهَا الْفَاعِلُ ${tl}؟`, mk(t), ws);
  }
  const rows = arxDistinct(() => { const v = arxR(ARX_VERBS); const o = arxObj(v); const a = arxAgent(arxR(['s', 'd', 'p'])); return { v, o, a }; }, 4, (x) => x.a.st);
  const [k, ...rest] = rows; return arxQ(spec, 'أَيُّ الْجُمَلِ الْآتِيَةِ فِيهَا خَطَأٌ فِي عَلَامَةِ إِعْرَابِ الْفَاعِلِ؟', arxS(k.v.p, k.a.bad, arxDef(k.o[0], 'a')), rest.map((r) => arxS(r.v.p, r.a.w, arxDef(r.o[0], 'a'))));
}

// ---------- نائب الفاعل ----------
function arxNa2ib(spec) {
  if (spec.kind === 'do') {
    const v = arxR(ARX_VERBS); const o = arxObj(v);
    if (Math.random() < 0.5) { const a = arxName(arxR(ARX_NAMES), 'n'); return arxDo(spec, arxS(v.p, a, arxDef(o[0], 'a')), 'حَوِّلِ الْجُمْلَةَ إِلَى الْمَبْنِيِّ لِلْمَجْهُولِ، وَغَيِّرْ مَا يَلْزَمُ.', arxS(arxPassP(v, o))); }
    return arxDo(spec, arxS(v.pp + (o[1] === 'f' ? 'تِ' : ''), `<u>${arxDef(o[0], 'n')}</u>`, arxR(ARX_JAR).join(' ')), 'أَعْرِبْ مَا تَحْتَهُ خَطٌّ.', 'نَائِبُ فَاعِلٍ مَرْفُوعٌ، وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ الظَّاهِرَةُ عَلَى آخِرِهِ.');
  }
  const mode = arbMode('na2ib', 3);
  if (mode === 0) { const v = arxR(ARX_VERBS); const o = arxObj(v); const jr = arxR(ARX_JAR); const vf = v.pp + (o[1] === 'f' ? 'تِ' : ''); return arxQ(spec, `مَا نَائِبُ الْفَاعِلِ فِي جُمْلَةِ: (${vf} ${arxDef(o[0], 'n')} ${jr.join(' ')})؟`, arxDef(o[0], 'n'), shuffle([vf, jr[1], 'ضَمِيرٌ مُسْتَتِرٌ'])); }
  if (mode === 1) {
    const v = arxR(ARX_VERBS); const o = arxObj(v); const key = arxS(arxPassP(v, o), arxR(ARX_JAR).join(' '));
    const ws = arxDistinct(() => { const u = arxR(ARX_VERBS); const ob = arxObj(u); return { t: arxS(u.p, Math.random() < 0.5 ? arxName(arxR(ARX_NAMES), 'n') : arxDef(arxR(ARX_PEOPLE), 'n'), arxDef(ob[0], 'a')), v: u.p }; }, 3, (x) => x.v).map((x) => x.t);
    return arxQ(spec, 'أَيُّ الْجُمَلِ الْآتِيَةِ فِيهَا نَائِبُ فَاعِلٍ؟', key, ws);
  }
  const rows = arxDistinct(() => { const v = arxR(ARX_VERBS); return { v, o: arxObj(v) }; }, 4, (x) => x.o[0]);
  const [k, ...rest] = rows; return arxQ(spec, 'أَيُّ الْجُمَلِ الْآتِيَةِ فِيهَا خَطَأٌ فِي ضَبْطِ نَائِبِ الْفَاعِلِ؟', arxS(arxPassP(k.v, k.o, 'a')), rest.map((r) => arxS(arxPassP(r.v, r.o))));
}

// ---------- المفعول به ----------
const ARX_OV = ['شَكَرَ', 'كَافَأَ', 'سَاعَدَ', 'زَارَ', 'اسْتَقْبَلَ'];
function arxMaf3ul(spec) {
  const objPerson = () => { const st = arxR(ARX_PEOPLE); const t = arxR(['s', 'd', 'p', 'f']); return t === 'd' ? { w: arxDual(st, 'a'), mark: 'الْيَاءُ؛ لِأَنَّهُ مُثَنًّى' } : t === 'p' ? { w: arxPlM(st, 'a'), mark: 'الْيَاءُ؛ لِأَنَّهُ جَمْعُ مُذَكَّرٍ سَالِمٌ' } : t === 'f' ? { w: arxPlF(st, 'a'), mark: 'الْكَسْرَةُ؛ لِأَنَّهُ جَمْعُ مُؤَنَّثٍ سَالِمٌ' } : { w: arxDef(st, 'a'), mark: 'الْفَتْحَةُ الظَّاهِرَةُ عَلَى آخِرِهِ' }; };
  if (spec.kind === 'do') { const ob = objPerson(); return arxDo(spec, arxS(arxR(ARX_OV), 'الْمُدِيرُ', ob.w), 'اسْتَخْرِجِ الْمَفْعُولَ بِهِ، وَبَيِّنْ عَلَامَةَ نَصْبِهِ.', `الْمَفْعُولُ بِهِ: (${ob.w})، وَعَلَامَةُ نَصْبِهِ ${ob.mark}.`); }
  const mode = arbMode('maf3ul', 3);
  if (mode === 0) { const v = arxR(ARX_VERBS); const o = arxObj(v); const a = arxName(arxR(ARX_NAMES), 'n'); const jr = arxR(ARX_JAR); return arxQ(spec, `مَا الْمَفْعُولُ بِهِ فِي جُمْلَةِ: (${v.p} ${a} ${arxDef(o[0], 'a')} ${jr.join(' ')})؟`, arxDef(o[0], 'a'), shuffle([a, v.p, jr[1]])); }
  if (mode === 1) {
    const v = arxR(ARX_VERBS); const o = arxObj(v); const key = arxS(v.p, arxName(arxR(ARX_NAMES), 'n'), arxDef(o[0], 'a'));
    const ws = arxDistinct(() => (Math.random() < 0.7 ? (() => { const it = arxR(ARX_INTR); return arxS(it[0], arxDef(arxR(ARX_PEOPLE), 'n'), it[1]); })() : arxS(arxDef(arxR(ARX_PEOPLE), 'n'), arxR(['مُجْتَهِدٌ', 'نَشِيطٌ', 'مُبْدِعٌ']))), 3, arxSigV);
    return arxQ(spec, 'أَيُّ الْجُمَلِ الْآتِيَةِ اشْتَمَلَتْ عَلَى مَفْعُولٍ بِهِ؟', key, ws);
  }
  const st = arxR(ARX_PEOPLE); const t = arxR(['s', 'd', 'p', 'f']); const w = t === 'd' ? arxDual(st, 'a') : t === 'p' ? arxPlM(st, 'a') : t === 'f' ? arxPlF(st, 'a') : arxDef(st, 'a');
  const key = t === 's' ? 'الْفَتْحَةُ' : t === 'f' ? 'الْكَسْرَةُ' : 'الْيَاءُ';
  return arxQ(spec, `مَا عَلَامَةُ نَصْبِ الْمَفْعُولِ بِهِ فِي جُمْلَةِ: (${arxR(ARX_OV)} الْمُدِيرُ ${w})؟`, key, shuffle(['الْفَتْحَةُ', 'الْكَسْرَةُ', 'الْيَاءُ', 'الْأَلِفُ'].filter((x) => x !== key)));
}

// ---------- الأسماء الخمسة ----------
const ARX_5F = { n: ['حَضَرَ W الْيَوْمَ', 'جَاءَ W مُبْتَسِمًا', 'نَجَحَ W فِي الِاخْتِبَارِ'], a: ['زُرْتُ W فِي بَيْتِهِ', 'شَكَرْتُ W عَلَى مُسَاعَدَتِهِ', 'رَأَيْتُ W فِي السُّوقِ'], j: ['سَلَّمْتُ عَلَى W', 'ذَهَبْتُ إِلَى W', 'اسْتَمَعْتُ إِلَى W'] };
const ARX_5W = [{ n: 'أَبُوكَ', a: 'أَبَاكَ', j: 'أَبِيكَ' }, { n: 'أَخُوكَ', a: 'أَخَاكَ', j: 'أَخِيكَ' }, { n: 'حَمُوهَا', a: 'حَمَاهَا', j: 'حَمِيهَا' }, { n: 'ذُو الْعِلْمِ', a: 'ذَا الْعِلْمِ', j: 'ذِي الْعِلْمِ' }];
const ARX_5M = { n: 'الْوَاوُ نِيَابَةً عَنِ الضَّمَّةِ', a: 'الْأَلِفُ نِيَابَةً عَنِ الْفَتْحَةِ', j: 'الْيَاءُ نِيَابَةً عَنِ الْكَسْرَةِ' };
const ARX_5R = { n: 'فَاعِلٌ مَرْفُوعٌ، وَعَلَامَةُ رَفْعِهِ الْوَاوُ؛ لِأَنَّهُ مِنَ الْأَسْمَاءِ الْخَمْسَةِ', a: 'مَفْعُولٌ بِهِ مَنْصُوبٌ، وَعَلَامَةُ نَصْبِهِ الْأَلِفُ؛ لِأَنَّهُ مِنَ الْأَسْمَاءِ الْخَمْسَةِ', j: 'اسْمٌ مَجْرُورٌ، وَعَلَامَةُ جَرِّهِ الْيَاءُ؛ لِأَنَّهُ مِنَ الْأَسْمَاءِ الْخَمْسَةِ' };
const arx5Sent = (c, w, ul) => { const f = arxR(ARX_5F[c]); return f.replace('W', ul ? `<u>${w[c]}</u>` : w[c]) + '.'; };
function arx5(spec) {
  if (spec.kind === 'do') { const c = arxR(['n', 'a', 'j']); const w = arxR(ARX_5W); return arxDo(spec, arx5Sent(c, w, true), 'أَعْرِبِ الْكَلِمَةَ الَّتِي تَحْتَهَا خَطٌّ.', ARX_5R[c] + '.'); }
  const mode = arbMode('five', 3);
  if (mode === 0) { const c = arxR(['n', 'a', 'j']); const w = arxR(ARX_5W); return arxQ(spec, `مَا عَلَامَةُ إِعْرَابِ (${w[c]}) فِي جُمْلَةِ: (${arx5Sent(c, w).slice(0, -1)})؟`, ARX_5M[c], shuffle([...Object.values(ARX_5M).filter((x) => x !== ARX_5M[c]), 'الضَّمَّةُ الظَّاهِرَةُ'])); }
  const wrongAsk = mode === 2; // جملة واحدة صحيحة/خاطئة، والبقية عكسها؛ كل جملة باسم مختلف
  const ws = arPick(ARX_5W, 4); const rows = ws.map((w, i) => { const c = arxR(['n', 'a', 'j']); const good = wrongAsk ? i !== 0 : i === 0; const cc = good ? c : arxR(['n', 'a', 'j'].filter((x) => x !== c)); const f = arxR(ARX_5F[c]); return f.replace('W', w[cc]) + '.'; });
  return arxQ(spec, wrongAsk ? 'أَيُّ الْجُمَلِ الْآتِيَةِ اسْتُعْمِلَ فِيهَا اسْمٌ مِنَ الْأَسْمَاءِ الْخَمْسَةِ اسْتِعْمَالًا خَاطِئًا؟' : 'أَيُّ الْجُمَلِ الْآتِيَةِ اسْتُعْمِلَ فِيهَا اسْمٌ مِنَ الْأَسْمَاءِ الْخَمْسَةِ اسْتِعْمَالًا صَحِيحًا؟', rows[0], rows.slice(1));
}

// ---------- ظروف الزمان والمكان ----------
function arxZarf(spec) {
  const nm = () => (Math.random() < 0.5 ? arxName(arxR(ARX_NAMES), 'n') : arxR(['الطَّالِبُ', 'الطِّفْلُ', 'الْمُعَلِّمُ']));
  if (spec.kind === 'do') { const pl = arxR(ARX_PLACE); const t = arxR(ARX_TIME); return arxDo(spec, arxS(pl[0], nm(), pl[1], pl[2], t), 'اسْتَخْرِجْ مِنَ الْجُمْلَةِ ظَرْفَ الزَّمَانِ وَظَرْفَ الْمَكَانِ.', `ظَرْفُ الزَّمَانِ: (${t})، وَظَرْفُ الْمَكَانِ: (${pl[1]}).`); }
  const mode = arbMode('zarf', 3);
  if (mode === 0) {
    if (Math.random() < 0.5) { const it = arxR(ARX_INTR); const t = arxR(ARX_TIME); const a = nm(); const words = it[1].split(' '); return arxQ(spec, `مَا ظَرْفُ الزَّمَانِ فِي جُمْلَةِ: (${it[0]} ${a} ${it[1]} ${t})؟`, t, shuffle([a, it[0], words[words.length - 1]])); }
    const pl = arxR(ARX_PLACE); const a = nm(); return arxQ(spec, `مَا ظَرْفُ الْمَكَانِ فِي جُمْلَةِ: (${pl[0]} ${a} ${pl[1]} ${pl[2]})؟`, pl[1], shuffle([pl[2], a, pl[0]]));
  }
  if (mode === 1) {
    const place = Math.random() < 0.5; const key = place ? (() => { const pl = arxR(ARX_PLACE); return arxS(pl[0], nm(), pl[1], pl[2]); })() : (() => { const it = arxR(ARX_INTR); return arxS(it[0], nm(), it[1], arxR(ARX_TIME)); })();
    const ws = arxDistinct(() => { const it = arxR(ARX_INTR); return place ? arxS(it[0], nm(), it[1], Math.random() < 0.5 ? arxR(ARX_TIME) : '') : arxS(it[0], nm(), it[1]); }, 3, arxSigV);
    return arxQ(spec, `أَيُّ الْجُمَلِ الْآتِيَةِ فِيهَا ظَرْفُ ${place ? 'مَكَانٍ' : 'زَمَانٍ'}؟`, key, ws);
  }
  const r = arxR(ARX_PUT); const a = arxName(arxR(ARX_NAMES), 'n'); const t = arxR(ARX_TIME); const which = arxR(['t', 'p', 'o', 'f']);
  const parts = [r[0], which === 'f' ? `<u>${a}</u>` : a, which === 'o' ? `<u>${r[1]}</u>` : r[1], which === 'p' ? `<u>${r[2]}</u>` : r[2], r[3], which === 't' ? `<u>${t}</u>` : t];
  const lab = { t: 'ظَرْفُ زَمَانٍ', p: 'ظَرْفُ مَكَانٍ', o: 'مَفْعُولٌ بِهِ', f: 'فَاعِلٌ' };
  return arxQ(spec, `مَا الْمَوْقِعُ الْإِعْرَابِيُّ لِلْكَلِمَةِ الَّتِي تَحْتَهَا خَطٌّ فِي جُمْلَةِ: (${parts.join(' ')})؟`, lab[which], shuffle(Object.values(lab).filter((x) => x !== lab[which])));
}

// ---------- الأفعال الصحيحة والمعتلة ----------
const ARX_VT = {
  'صَحِيحٌ سَالِمٌ': ['كَتَبَ', 'جَلَسَ', 'شَرِبَ', 'فَتَحَ', 'ذَهَبَ', 'حَفِظَ'], 'صَحِيحٌ مَهْمُوزٌ': ['أَكَلَ', 'سَأَلَ', 'قَرَأَ', 'أَخَذَ', 'بَدَأَ'],
  'صَحِيحٌ مُضَعَّفٌ': ['شَدَّ', 'مَدَّ', 'عَدَّ', 'رَدَّ', 'دَلَّ'], 'مُعْتَلٌّ مِثَالٌ': ['وَصَلَ', 'وَعَدَ', 'وَقَفَ', 'وَجَدَ', 'وَهَبَ'],
  'مُعْتَلٌّ أَجْوَفُ': ['قَالَ', 'نَامَ', 'بَاعَ', 'صَامَ', 'زَارَ', 'عَادَ'], 'مُعْتَلٌّ نَاقِصٌ': ['دَعَا', 'سَعَى', 'رَمَى', 'مَشَى', 'بَنَى'],
};
const ARX_VTW = { 'صَحِيحٌ سَالِمٌ': 'حُرُوفُهُ الْأَصْلِيَّةُ خَلَتْ مِنْ حُرُوفِ الْعِلَّةِ وَالْهَمْزَةِ وَالتَّضْعِيفِ', 'صَحِيحٌ مَهْمُوزٌ': 'أَحَدُ حُرُوفِهِ الْأَصْلِيَّةِ هَمْزَةٌ', 'صَحِيحٌ مُضَعَّفٌ': 'آخِرُهُ حَرْفَانِ مِنْ جِنْسٍ وَاحِدٍ', 'مُعْتَلٌّ مِثَالٌ': 'أَوَّلُهُ حَرْفُ عِلَّةٍ', 'مُعْتَلٌّ أَجْوَفُ': 'وَسَطُهُ حَرْفُ عِلَّةٍ', 'مُعْتَلٌّ نَاقِصٌ': 'آخِرُهُ حَرْفُ عِلَّةٍ' };
function arxVType(spec) {
  const T = Object.keys(ARX_VT);
  if (spec.kind === 'do') { const t = arxR(T); const v = arxFresh(ARX_VT[t]); return arxDo(spec, `الْفِعْلُ: (${v})`, 'بَيِّنْ نَوْعَ الْفِعْلِ، وَعَلِّلْ.', `${t}؛ لِأَنَّ ${ARX_VTW[t]}.`.replace('لِأَنَّ حُرُوفُهُ الْأَصْلِيَّةُ', 'لِأَنَّ حُرُوفَهُ الْأَصْلِيَّةَ').replace('لِأَنَّ أَحَدُ', 'لِأَنَّ أَحَدَ').replace('لِأَنَّ آخِرُهُ', 'لِأَنَّ آخِرَهُ').replace('لِأَنَّ أَوَّلُهُ', 'لِأَنَّ أَوَّلَهُ').replace('لِأَنَّ وَسَطُهُ', 'لِأَنَّ وَسَطَهُ')); }
  const mode = arbMode('vtype', 3);
  if (mode === 0) { const t = arxR(T); const v = arxFresh(ARX_VT[t]); return arxQ(spec, `مَا نَوْعُ الْفِعْلِ (${v})؟`, t, arPick(T.filter((x) => x !== t), 3)); }
  if (mode === 1) { const t = arxR(T); const ot = arPick(T.filter((x) => x !== t), 3); return arxQ(spec, `أَيُّ الْأَفْعَالِ الْآتِيَةِ ${t}؟`, arxFresh(ARX_VT[t]), ot.map((x) => arxR(ARX_VT[x]))); }
  const sah = T.filter((x) => /صحيح|صَحِيح/.test(x)); const mu = T.filter((x) => !sah.includes(x)); const wantS = Math.random() < 0.5;
  const kt = arxR(wantS ? sah : mu); const ot = wantS ? mu : arPick(sah, 3); return arxQ(spec, `أَيُّ الْأَفْعَالِ الْآتِيَةِ ${wantS ? 'صَحِيحٌ' : 'مُعْتَلٌّ'}؟`, arxFresh(ARX_VT[kt]), ot.map((x) => arxR(ARX_VT[x])));
}
const arxFresh = (list) => { const f = list.filter((x) => !arbUsed.has(x)); const v = arxR(f.length ? f : list); arbUsed.add(v); return v; };

// ---------- الجملة الخبرية المنفية ----------
const ARX_NOM = [['الْجَوُّ', 'بَارِدٌ', 'بَارِدًا'], ['الطَّالِبُ', 'مُهْمِلٌ', 'مُهْمِلًا'], ['الدَّرْسُ', 'صَعْبٌ', 'صَعْبًا'], ['الطَّرِيقُ', 'طَوِيلٌ', 'طَوِيلًا'], ['الْكِتَابُ', 'مُمِلٌّ', 'مُمِلًّا'], ['الْعَمَلُ', 'سَهْلٌ', 'سَهْلًا'], ['الْبَيْتُ', 'بَعِيدٌ', 'بَعِيدًا']];
const ARX_NEGV = () => { const v = arxR(ARX_VERBS); const nm = arxR(ARX_NAMES); const o = arxDef(arxObj(v)[0], 'a'); const t = arxR(['lam', 'lan', 'ma', 'la']); return t === 'lam' ? arxS('لَمْ', v.j, arxName(nm, 'n'), o) : t === 'lan' ? arxS('لَنْ', v.s, arxName(nm, 'n'), o) : t === 'ma' ? arxS('مَا', v.p, arxName(nm, 'n'), o) : arxS('لَا', v.pr, arxName(nm, 'n'), o); };
const ARX_NEGN = () => { const e = arxR(ARX_NOM); return arxS(arxR(['لَيْسَ', 'مَا']), e[0], e[2]); };
const ARX_AFFN = () => { const e = arxR(ARX_NOM); return arxS(e[0], e[1]); };
const ARX_AFFV = () => { const v = arxR(ARX_VERBS); return arxS(v.p, arxName(arxR(ARX_NAMES), 'n'), arxDef(arxObj(v)[0], 'a')); };
const ARX_NAHY = () => arxR(['لَا تُهْمِلْ دُرُوسَكَ.', 'لَا تَتَأَخَّرْ عَنِ الْمَدْرَسَةِ.', 'لَا تَرْفَعْ صَوْتَكَ.', 'لَا تَكْذِبْ فِي حَدِيثِكَ.']);
function arxNegNom(spec) {
  if (spec.kind === 'do') { const e = arxR(ARX_NOM); return arxDo(spec, arxS(e[0], e[1]), 'انْفِ الْجُمْلَةَ بِـ(لَيْسَ)، وَغَيِّرْ مَا يَلْزَمُ.', arxS('لَيْسَ', e[0], e[2])); }
  const mode = arbMode('negnom', 3);
  if (mode === 0) return arxQ(spec, 'أَيُّ الْجُمَلِ الْآتِيَةِ جُمْلَةٌ خَبَرِيَّةٌ مَنْفِيَّةٌ اسْمِيَّةٌ؟', ARX_NEGN(), shuffle([ARX_NEGV(), ARX_AFFN(), ARX_NAHY()]));
  if (mode === 1) { const e = arxR(ARX_NOM); return arxQ(spec, `اخْتَرِ الضَّبْطَ الصَّحِيحَ لِخَبَرِ (لَيْسَ): «لَيْسَ ${e[0]} ____.»`, e[2], shuffle([e[1], e[1].replace(/ٌّ?$/, (m) => (m.length > 1 ? 'ٍّ' : 'ٍ')), e[2].replace(/ًا$/, 'َ').replace(/ًّا$/, 'َّ')])); }
  const rows = arPick(ARX_NOM, 4); return arxQ(spec, 'أَيُّ الْجُمَلِ الْآتِيَةِ فِيهَا خَطَأٌ فِي ضَبْطِ خَبَرِ (لَيْسَ)؟', arxS('لَيْسَ', rows[0][0], rows[0][1]), rows.slice(1).map((e) => arxS('لَيْسَ', e[0], e[2])));
}
function arxNegVerb(spec) {
  if (spec.kind === 'do') { const v = arxR(ARX_VERBS); const nm = arxName(arxR(ARX_NAMES), 'n'); const o = arxDef(arxObj(v)[0], 'a'); const lam = Math.random() < 0.5; return arxDo(spec, arxS(v.pr, nm, o), `انْفِ الْجُمْلَةَ بِـ(${lam ? 'لَمْ' : 'لَنْ'})، وَغَيِّرْ مَا يَلْزَمُ.`, arxS(lam ? 'لَمْ' : 'لَنْ', lam ? v.j : v.s, nm, o)); }
  const mode = arbMode('negverb', 3);
  if (mode === 0) return arxQ(spec, 'أَيُّ الْجُمَلِ الْآتِيَةِ جُمْلَةٌ خَبَرِيَّةٌ مَنْفِيَّةٌ فِعْلِيَّةٌ؟', ARX_NEGV(), shuffle([ARX_NEGN(), ARX_AFFV(), ARX_NAHY()]));
  if (mode === 1) { const v = arxR(ARX_VERBS); const nm = arxName(arxR(ARX_NAMES), 'n'); const o = arxDef(arxObj(v)[0], 'a'); const lam = Math.random() < 0.5; const part = lam ? 'لَمْ' : 'لَنْ'; const key = arxS(part, lam ? v.j : v.s, nm, o); const all = [v.pr, v.j, v.s].map((f) => arxS(part, f, nm, o)); return arxQ(spec, `أَيُّ الْجُمَلِ الْآتِيَةِ ضُبِطَ فِيهَا الْفِعْلُ بَعْدَ (${part}) ضَبْطًا صَحِيحًا؟`, key, all.filter((x) => x !== key).concat(arxS(part, v.p, nm, o))); }
  const v = arxR(ARX_VERBS); const nm = arxName(arxR(ARX_NAMES), 'n'); const o = arxDef(arxObj(v)[0], 'a'); const lam = Math.random() < 0.5;
  const eff = { lam: 'لَمْ، وَقَدْ جَزَمَتِ الْفِعْلَ الْمُضَارِعَ', lan: 'لَنْ، وَقَدْ نَصَبَتِ الْفِعْلَ الْمُضَارِعَ' }; const bad = ['لَمْ، وَقَدْ نَصَبَتِ الْفِعْلَ الْمُضَارِعَ', 'لَنْ، وَقَدْ جَزَمَتِ الْفِعْلَ الْمُضَارِعَ', lam ? 'لَمْ، وَلَمْ تُغَيِّرْ حَرَكَةَ الْفِعْلِ' : 'لَنْ، وَلَمْ تُغَيِّرْ حَرَكَةَ الْفِعْلِ'];
  return arxQ(spec, `مَا أَدَاةُ النَّفْيِ فِي جُمْلَةِ: (${arxS(lam ? 'لَمْ' : 'لَنْ', lam ? v.j : v.s, nm, o).slice(0, -1)})، وَمَا أَثَرُهَا فِي الْفِعْلِ؟`, lam ? eff.lam : eff.lan, shuffle(bad.concat(lam ? eff.lan : eff.lam).filter((x) => x !== (lam ? eff.lam : eff.lan))).slice(0, 3));
}

// ---------- التوكيد ----------
const ARX_TK = { // [الجملة دون توكيد بموضع W للمؤكَّد، المؤكَّد، ألفاظ التوكيد المعنوي المناسبة]
  sm: { w: () => arxDef(arxR(ARX_PEOPLE), 'n'), v: 'حَضَرَ', ok: ['نَفْسُهُ', 'عَيْنُهُ'] },
  sf: { w: () => arxR(['الْمُعَلِّمَةُ', 'الْمُدِيرَةُ', 'الطَّبِيبَةُ']), v: 'حَضَرَتِ', ok: ['نَفْسُهَا', 'عَيْنُهَا'] },
  dm: { w: () => arxDual(arxR(ARX_PEOPLE), 'n'), v: 'حَضَرَ', ok: ['كِلَاهُمَا'] },
  pm: { w: () => arxPlM(arxR(ARX_PEOPLE), 'n'), v: 'حَضَرَ', ok: ['كُلُّهُمْ', 'جَمِيعُهُمْ'] },
  pf: { w: () => arxPlF(arxR(ARX_PEOPLE), 'n'), v: 'حَضَرَتِ', ok: ['كُلُّهُنَّ', 'جَمِيعُهُنَّ'] },
};
const ARX_TKP = ['إِلَى الْحَفْلِ', 'إِلَى الْمَدْرَسَةِ', 'فِي الْمَوْعِدِ'];
function arxTawkid(spec) {
  const K = Object.keys(ARX_TK); const mk = (k, type) => { const e = ARX_TK[k]; const w = e.w(); const p = arxR(ARX_TKP); return type === 'm' ? arxS(e.v, w, arxR(e.ok), p) : type === 'l' ? arxS(e.v, w, w, p) : arxS(e.v, w, p); };
  if (spec.kind === 'do') { const k = arxR(K); const e = ARX_TK[k]; const w = e.w(); const p = arxR(ARX_TKP); return arxDo(spec, arxS(e.v, `<u>${w}</u>`, p), 'أَكِّدِ الْكَلِمَةَ الَّتِي تَحْتَهَا خَطٌّ تَوْكِيدًا مَعْنَوِيًّا مُنَاسِبًا.', arxS(e.v, w, e.ok[0], p)); }
  const mode = arbMode('tawkid', 3);
  if (mode === 0) { const t = arxR(['m', 'l']); const ws = arxDistinct(() => mk(arxR(K), arxR([t === 'm' ? 'l' : 'm', 'n'])), 3, (x) => x); return arxQ(spec, `أَيُّ الْجُمَلِ الْآتِيَةِ فِيهَا تَوْكِيدٌ ${t === 'm' ? 'مَعْنَوِيٌّ' : 'لَفْظِيٌّ'}؟`, mk(arxR(K), t), ws); }
  if (mode === 1) { const t = arxR(['m', 'l', 'n']); const lab = { m: 'تَوْكِيدٌ مَعْنَوِيٌّ', l: 'تَوْكِيدٌ لَفْظِيٌّ', n: 'لَيْسَ فِيهَا تَوْكِيدٌ' }; return arxQ(spec, `مَا نَوْعُ التَّوْكِيدِ فِي جُمْلَةِ: (${mk(arxR(K), t).slice(0, -1)})؟`, lab[t], Object.values(lab).filter((x) => x !== lab[t]).concat('تَوْكِيدٌ لَفْظِيٌّ وَمَعْنَوِيٌّ مَعًا')); }
  const k = arxR(K); const e = ARX_TK[k]; const others = arPick(K.filter((x) => x !== k), 3);
  return arxQ(spec, `اخْتَرْ لَفْظَ التَّوْكِيدِ الْمَعْنَوِيِّ الْمُنَاسِبَ: «${e.v} ${e.w()} ____ ${arxR(ARX_TKP)}.»`, arxR(e.ok), others.map((x) => arxR(ARX_TK[x].ok)));
}

// تسجيل في الموزّع
ARB.push(
  [/^الفاعل$/, arxFa3il], [/نائب الفاعل/, arxNa2ib], [/المفعول به/, arxMaf3ul], [/الأسماء الخمسة/, arx5], [/ظروف الزمان والمكان/, arxZarf],
  [/الأفعال الصحيحة والمعتلة/, arxVType], [/المنفية\s*\(\s*الاسمية\s*\)/, arxNegNom], [/المنفية\s*\(\s*الفعلية\s*\)/, arxNegVerb], [/^التوكيد$/, arxTawkid],
);

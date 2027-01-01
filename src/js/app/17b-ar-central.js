// ===== نموذج اختبار مركزي (لغتي الخالدة، ثالث متوسط، الفصل الأول): ٣ أسئلة، ٤٠ درجة، أربع صفحات =====
// البرنامج يختار الكلمة المقصودة ويحسب الجواب والتعليل من جداول الكتاب، والذكاء الاصطناعي يؤلف الجملة الجديدة،
// ثم تُفحص الجملة برمجيًا وتُراجَع؛ وما لا يجتاز الفحص تبقى مكانه جملة مضبوطة من الجدول فلا يطبع المعلم سؤالًا معيبًا.
/*@@include data/ar_central.js@@*/
const arX = (m) => { try { return !!m && arModelOf(m) === 'X'; } catch { return false; } };
const azOn = () => { try { return !!(EXAM && isArF(EXAM) && arX(EXAM.meta)); } catch { return false; } };
const AZ = (() => {
  const H = /[\u064B-\u0652]/g; const nf = (s) => String(s || '').normalize('NFC').replace(/ٱ/g, 'ا').replace(/ـ/g, '');
  const bare = (s) => nf(s).replace(H, ''); const wd = (s) => bare(s).replace(/[^\u0621-\u064A]/g, ''); const tok = (s) => nf(s).split(/\s+/).filter(Boolean);
  const rp = (a) => a[Math.floor(Math.random() * a.length)]; const end = (w, h) => nf(w).replace(/[\u064B-\u0652]+$/, (m) => (m.includes('ّ') ? 'ّ' : '')) + h;
  const fin = (w) => (/[\u064B-\u0652]+$/.exec(nf(w)) || [''])[0].replace('ّ', '');
  // الجملة المشكولة كلها تُخفَّف كما في الورقة الرسمية: تبقى الشدة وحركة آخر الكلمة وضمة أولها، والكلمة المقصودة تبقى بضبطها كاملًا
  const l1 = (w) => nf(w).replace(/^((?:[وفبك][\u064E-\u0650]?)?ا[\u064E]?ل[\u0652]?|لِ?ل[\u0652]?)(\S)([\u064E-\u0650]?)ّ/, '$1$2$3').replace(/^((?:مَ?ع|وَ?|فَ?)?(?:[مع]ِ?َ?ن|لَم|أَن|لَن|كَي)|\S+هُ?ِ?م)ْ$/, '$1').replace(/[\u0621-\u0652]+/g, (x) => x.replace(/[\u064E-\u0650\u0652](?=[\u0621-\u0652]*[\u0621-\u064A])/g, (h, k) => (h === 'ُ' && k <= 1 ? h : '')));
  const light = (s, keep = []) => { const K = keep.map(wd); return tok(s).map((w) => (K.includes(wd(w)) ? w : l1(w))).join(' '); };
  const idx = (t, w) => { const k = wd(w); const a = t.map((x, i) => (wd(x) === k ? i : -1)).filter((i) => i >= 0); return a.length === 1 ? a[0] : -1; };
  const put = (t, i, w) => t.map((x, k) => (k === i ? w : x)).join(' ');
  const BAD = /[؟?:؛…_/()[\]{}|A-Za-z0-9٠-٩«»"]|\.\.|جملة|الفراغ|السؤال|المثال/;
  // جملة واحدة سليمة الشكل: كلمات بالعدد المطلوب، مضبوطة، بلا كلام عن السؤال
  const sent = (s, a = 3, b = 9) => { const t = tok(arT(nf(s)).replace(/^[«"'\s]+|[»"'.\s]+$/g, '').replace(/\s*،\s*/g, '، ')); const x = t.join(' '); if (t.length < a || t.length > b || BAD.test(bare(x))) return null; const L = (bare(x).match(/[\u0621-\u064A]/g) || []).length; return (x.match(H) || []).length < 0.35 * L ? null : t; };
  const jz = (v, nx) => end(v, /^ا/.test(bare(nx || '')) ? 'ِ' : 'ْ');
  const ORD = ['الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة'];
  const q = (s) => `«${s}»`; const mcq = (stem, ok, bad) => { const o = shuffle([ok, ...bad]); return { kind: 'mcq', stem, options: o, ans: o.indexOf(ok), nopts: 4 }; };
  const uq = (a) => new Set(a.map(wd)).size === a.length;
  const WAS = /(^|\s)(و|ف)?(لئلا|ألا|إلا|كيلا|مما|ممن|عما|عمن|فيما|فيمن|بما|بمن|لما|كلما|إنما|أنما|كأنما|ربما|حبذا|أينما|حيثما|مهما|طالما|لكيلا|بم|عم|مم|فيم|\S+ئذ)(?=\s|$)/;
  const RS = { w: (x) => `فعل ثلاثي أصل ألفه واو (${x})؛ فتُكتب ألفًا قائمة (ا)`, y: (x) => `فعل ثلاثي أصل ألفه ياء (${x})؛ فتُكتب على صورة الياء (ى)`, n: () => 'فعل غير ثلاثي لم تُسبق ألفه اللينة بياء؛ فتُكتب على صورة الياء (ى)', yy: () => 'فعل غير ثلاثي سُبقت ألفه اللينة بياء؛ فتُكتب ألفًا قائمة (ا)' };
  const WZ = Object.keys(ARZ.wazn); const HL = { h: 'الحرف (ه)', k: 'الحرفين (ك، م)', l: '(ل، لا)' };
  const neg = (t) => /^(ما|لم|لا|لن|ليس)$/.test(wd(t[0])); const al = (w) => /^ال/.test(wd(w));
  // ---------- الجمل: p جدول المداخل، ask وصف الجملة المطلوبة، mk يبني السؤال من الجملة أو يعيد null ----------
  const G = {
    shart: { c: 'style', l: 'الشرط', lv: 'a', ob: 'ضبط فعل الشرط', p: ARZ.shart, s: 2,
      ask: (e) => `جملتان فعليتان قصيرتان بينهما — كل منهما تبدأ بفعل مضارع مرفوع بالضمة الظاهرة (صحيح الآخر، لا أجوف ولا مضعّف)، والثانية نتيجة للأولى، ويصح ربطهما بأداة الشرط (${bare(e[0])}) الدالة على ${e[1]}، مثل: «${e[2]}»`,
      mk: (e, s) => { const m = nf(s).replace(/[«».]/g, '').split(/\s*[—–|]\s*|\s+-\s+/).map((x) => x.trim()); if (m.length !== 2) return null; const f = m.map((c) => { const t = sent(c, 2, 6); if (!t) return null; const b = wd(t[0]); if (!/^[يتن]/.test(b) || b.length < 4 && !/^(يجد|تجد|تثق|يثق|تصل|يصل|تقف|يقف)$/.test(b) || /[اويىأؤئء]$|[اوي].$/.test(b) || nf(t[0]).slice(-3).includes('ّ') || fin(t[0]) !== 'ُ') return null; return t; }); if (!f[0] || !f[1]) return null; if (e[1] === 'العاقل' && !f.every((t) => /^ي/.test(wd(t[0])))) return null;
        const A = f.map((t) => light([jz(t[0], t[1]), ...t.slice(1)].join(' '), [t[0]])); const S = f.map((t) => light(t.join(' ')));
        return { kind: 'do', s: `${S[0]} — ${S[1]}`, ins: rp([`اربط بين الجملتين بأداة شرط تدل على ${e[1]}، وغيّر ما يلزم`, `كوّن من الجملتين أسلوب شرط بأداة تدل على ${e[1]}، واضبط الفعلين`]), answer: `${e[0]} ${A[0]} ${A[1]} (وتُقبل كل أداة بالمعنى نفسه)` }; } },
    qasam: { c: 'style', l: 'القسم', lv: 'a', ob: 'استخراج مكونات', p: ARZ.qasam, fb: () => rp(ARZ.jawab), s: 1,
      ask: () => `جواب قسم لا غير، بلا لفظ القسم: يبدأ بفعل مضارع للمتكلم متصل بلام القسم ونون التوكيد (على وزن: لَأَفْعَلَنَّ)، من ٣ إلى ٦ كلمات، على أمر حسن يستطيع الطالب الوفاء به، مثل: «${rp(ARZ.jawab)}»`,
      mk: (e, s) => { const t = sent(s, 3, 6); if (!t || !/^ل[أا]\S{2,}ن$/.test(wd(t[0])) || !/نَّ$|نَّ$/.test(nf(t[0])) || /(^|\s)(و|ت|ب)?الله|قسم|حلف/.test(bare(s))) return null; const J = light(t.join(' '), [t[0]]); const Q = e[0]; const full = `${Q} ${J}`; const tail = light(t.slice(-2).join(' ')); const k = rp(['j', 'j', 'm', ...(/^ال/.test(e[1]) ? ['h'] : [])]); const L = rp(['في قولنا', 'في عبارة', 'في الجملة']);
        if (k === 'j') return mcq(`${L}: ${q(full)}، جواب القسم هو:`, J, [Q, t[0], `${Q} ${t[0]}`].map((x, i) => (i === 1 ? tail : x)));
        if (k === 'm') return mcq(`${L}: ${q(full)}، المُقسَم به هو:`, 'لفظ الجلالة (الله)', [`الفعل (${t[0]})`, tail, 'ضمير المتكلم المستتر']);
        return mcq(`${L}: ${q(full)}، حرف القسم هو:`, e[1], shuffle(['الواو', 'التاء', 'الباء'].filter((x) => x !== e[1])).concat('النون')); } },
    tafdil: { c: 'style', l: 'التفضيل', lv: 'r', ob: 'التعبير عن معنى', p: ARZ.tafdil, fb: (e) => `${e[4]} — ${e[5]}`, s: 2,
      ask: (e) => `اسمان فقط بينهما — كل منهما كلمة واحدة معرّفة بأل مفردة مجرورة بالكسرة، يصح قطعًا أن يقال: الأول ${bare(e[3])} من الثاني، ولا يختلف في ذلك اثنان، مثل: «${e[4]} — ${e[5]}». لا تكتب غيرهما`,
      mk: (e, s) => { const t = nf(s).replace(/[«».]/g, '').split(/\s*[—–|]\s*|\s+-\s+/).map((x) => x.trim()); if (t.length !== 2 || t.some((x) => /\s/.test(x) || !al(x) || !/ِ/.test(fin(x)) || /[اىي]$|ات$/.test(wd(x))) || wd(t[0]) === wd(t[1])) return null; const [A, B] = t.map((x) => l1(x)); const v = rp(e[2] ? ['يَفُوقُ', 'يَتَجَاوَزُ', 'يَزِيدُ عَلَى'] : ['تَفُوقُ', 'تَتَجَاوَزُ', 'تَزِيدُ عَلَى']); const m2 = / /.test(v) ? end(e[1], 'ِ') : e[1];
        return { kind: 'do', s: `${l1(e[0])} ${A} ${v.split(' ').map(l1).join(' ')} ${l1(m2)} ${B}`, ins: rp(['عبّر عن هذا المعنى باستعمال اسم تفضيل مناسب', 'اكتب المعنى نفسه في جملة فيها اسم تفضيل']), answer: `${end(A, 'ُ')} ${e[3]} مِنَ ${B}` }; } },
    shfix: { c: 'style', l: 'الشرط', lv: 'r', ob: 'تعليل حذف', p: ARZ.shfix, s: 1,
      ask: (e) => `جملة شرطية صحيحة فيها فعل الشرط «${e[1]}» مجزومًا بعد «${tok(e[3])[0]}» مباشرة، ثم جواب شرط مجزوم، من ٥ إلى ٩ كلمات، بمعنى جديد، مثل: «${e[3]}»`,
      mk: (e, s) => { const t = sent(s, 5, 9); if (!t || !/^(من|إن|متى)$/.test(wd(t[0])) || wd(t[1]) !== wd(e[1]) || t.slice(2).some((w) => /^[يت]\S*([ىوي]|[^و]ا)$/.test(wd(w)) && !/ً/.test(nf(w)) && !al(w) || (/^[يت]/.test(wd(w)) && fin(w) === 'ُ'))) return null; const r = e[2]; const w = r === 'k' ? 'فعل الشرط مجزوم، وعلامة جزمه حذف النون؛ لأنه من الأفعال الخمسة' : r[0] === 'n' ? `فعل الشرط مجزوم، وعلامة جزمه حذف حرف العلة (${r.slice(2)})` : `فعل الشرط مجزوم وعلامة جزمه السكون، وحُذف حرف المد (${{ w: 'الواو', y: 'الياء', a: 'الألف' }[r]}) منعًا لالتقاء ساكنين`;
        return { kind: 'do', z: 'two', lb: ['التصويب', 'التعليل'], s: light(put(t, 1, e[0]), [e[0], t[0]]), ins: 'صوّب فعل الشرط، وعلّل تصويبك', answer: e[1], answer2: w }; } },
    match: { c: 'gram', s: 1, sets: ARZ.match, p: [] },
    hal: { c: 'gram', l: 'الحال', lv: 'a', ob: 'تصنيف الحال', p: ARZ.hal, s: 1,
      ask: (e) => `جملة فعلية فعلها ماضٍ وفاعلها اسم مفرد مذكر معرّف بأل، وفيها الحال المفردة «${e[0]}» تبيّن هيئة الفاعل، من ٤ إلى ٧ كلمات، ويصح أن تُستبدل بها الجملة الفعلية «${e[1]}»، مثل: «${e[3]}»`,
      mk: (e, s) => { const t = sent(s, 3, 7); if (!t) return null; const i = idx(t, e[0]); if (i < 2 || !al(t[1]) || /ة$/.test(wd(t[1])) || fin(t[1]) !== 'ُ') return null; const F = light(t.join(' '), [e[0]]); const V = light(put(t, i, e[1]), [e[1]]); const N = light(put(t, i, 'وَهُوَ ' + e[0].replace(/(ًا|اً)$/, 'ٌ')), [e[0]]); const k = rp(e[2] ? ['v', 'v', 'n', 'b'] : ['v', 'v', 'b']);
        if (k === 'b') return { kind: 'do', s: V, ins: `حوّل الحال الجملة الفعلية إلى حال مفردة، وأعد كتابة الجملة كاملة`, answer: F };
        return { kind: 'do', s: F, ins: `حوّل الحال المفردة «${e[0]}» إلى جملة ${k === 'v' ? 'فعلية' : 'اسمية'}، وأعد كتابة الجملة كاملة`, answer: k === 'v' ? V : N }; } },
    tam: { c: 'gram', l: 'التمييز', lv: 'a', ob: 'تحويل الكلمات', p: ARZ.tam, fb: (e) => e[3], s: 1,
      ask: (e) => `اسم واحد فقط: كلمة واحدة معرّفة بأل مفردة مذكرة مجرورة بالكسرة، يصح معناها في: «${e[0]} ${e[1]} ...»، ويصح أن يقال بعد التحويل: «${e[0]} الـ... ${e[2]}»، مثل: «${e[3]}». لا تكتب غيرها`,
      mk: (e, s) => { const t = tok(nf(s).replace(/[«».]/g, '')); if (t.length !== 1 || !al(t[0]) || !/ِ/.test(fin(t[0])) || /[ةاى]$|ات$/.test(wd(t[0])) || (/ي$/.test(wd(t[0])) && !t[0].slice(-3).includes('ّ'))) return null; const o = l1(t[0]);
        return { kind: 'do', s: `${l1(e[0])} ${l1(e[1])} ${o}`, ins: `حوّل كلمة «${bare(e[1])}» من فاعل إلى تمييز، وغيّر ما يلزم`, answer: `${l1(e[0])} ${end(o, 'ُ')} ${e[2]}` }; } },
    irab: { c: 'gram', l: 'المستثنى', lv: 'r', ob: (e) => (e === 'ghair' || e === 'siwa' ? 'إعراب (غير وسوى)' : 'إعراب المستثنى (بإلا)'), p: ['ghair', 'siwa', 'illa', 'mufr'], s: 1, fb: (e) => rp(ARZ.match.ist.c[e === 'mufr' ? 'f' : 't'][1])[1],
      ask: (e) => (e === 'mufr' ? `جملة استثناء ناقص منفي (مفرغ): تبدأ بـ(ما) أو (لم) ثم فعل ثم (إلّا) ثم فاعل واحد مفرد مرفوع بالضمة الظاهرة، من ٤ إلى ٦ كلمات، مثل: «${ARZ.match.ist.c.f[1][0][1]}»` : `جملة استثناء تام مثبت غير منفية: فعل ماضٍ ثم مستثنى منه جمع معرّف بأل ثم (إلّا) ثم اسم مفرد نكرة منصوب من جنسه، ٤ أو ٥ كلمات تنتهي بالمستثنى، مثل: «${ARZ.match.ist.c.t[1][0][1]}»`),
      mk: (e, s) => { const t = sent(s, 4, 6); if (!t) return null; const i = idx(t, 'إلا'); if (i < 2 || i !== t.length - 2) return null; const x = t[i + 1];
        if (e === 'mufr') { if (!neg(t) || i !== 2 || !/[ٌُ]/.test(fin(x)) || /(ون|ان)$/.test(wd(x))) return null; return { kind: 'do', s: light(t.join(' ')), ins: `أعرب كلمة «${l1(x)}» إعرابًا تفصيليًا`, answer: 'فاعل مرفوع، وعلامة رفعه الضمة الظاهرة؛ لأن الاستثناء ناقص منفي (مفرغ)' }; }
        if (neg(t) || !t.slice(0, i).some(al) || !/(ًا|اً|ةً)$/.test(nf(x))) return null; if (e === 'illa') return { kind: 'do', s: light(t.join(' ')), ins: `أعرب كلمة «${l1(x)}» إعرابًا تفصيليًا`, answer: 'مستثنى منصوب، وعلامة نصبه الفتحة الظاهرة؛ لأن الاستثناء تام مثبت' };
        const g = nf(x).replace(/(ًا|اً)$/, 'ٍ').replace(/ً$/, 'ٍ'); const w = e === 'ghair' ? 'غَيْرَ' : 'سِوَى'; return { kind: 'do', s: light([...t.slice(0, i), w, g].join(' '), [w]), ins: `أعرب كلمة «${wd(w)}» إعرابًا تفصيليًا`, answer: e === 'ghair' ? 'غيرَ: اسم منصوب على الاستثناء، وعلامة نصبه الفتحة الظاهرة، وهو مضاف' : 'سوى: اسم منصوب على الاستثناء، وعلامة نصبه الفتحة المقدّرة على آخره للتعذر، وهو مضاف' }; } },
    cmp: { c: 'gram', l: 'التمييز', lv: 'r', ob: 'المقارنة بين التمييز', p: ARZ.cmp, s: 1, mkk: 2,
      ask: (e) => `جملة من ثلاث كلمات فقط: فعل ماضٍ، ثم فاعل مفرد مذكر عاقل معرّف بأل، ثم الحال «${e[0]}»، مثل: «${e[2]}»`,
      mk: (e, s) => { const t = sent(s, 3, 3); if (!t || idx(t, e[0]) !== 2 || !al(t[1]) || fin(t[1]) !== 'ُ' || /ة$/.test(wd(t[1])) || /ازداد/.test(wd(t[0]))) return null; const sb = t[1]; const S2 = `ازدادَ ${l1(sb)} ${e[1]}`; const n = l1(sb); const c = e[0]; const d = e[1];
        return { kind: 'do', z: 'cmp', ln: 2, s: `${q(light(t.join(' '), [c]))}  —  ${q(S2)}`, raw: 1, ins: rp([`بيّن الفرق في الوظيفة النحوية بين «${c}» و«${d}»، معلّلًا إجابتك بما تؤديه كل كلمة في معنى جملتها.`, `وازن بين «${c}» و«${d}» في الوظيفة النحوية، مع بيان ما أضافته كل كلمة إلى معنى جملتها.`]), answer: `«${c}» حال منصوبة تبيّن هيئة صاحبها (${bare(n)}) وقت وقوع الفعل، و«${d}» تمييز نسبة منصوب يزيل الإبهام عن الشيء الذي ازداد في (${bare(n)}).` }; } },
    owner: { c: 'gram', l: 'الحال', lv: 'k', ob: 'تحديد صاحب', p: ARZ.owner, s: 1,
      ask: (e) => (e[0] === 'o' ? `جملة من ٥ أو ٦ كلمات: فعل ماضٍ متعدٍّ، ثم فاعل مفرد معرّف بأل، ثم مفعول به جمع مذكر معرّف بأل، ثم الحال «${e[1]}» تصف المفعول به وحده، ثم جار ومجرور، مثل: «${e[2]}»` : `جملة من ٥ أو ٦ كلمات: فعل ماضٍ متعدٍّ، ثم فاعل جمع مذكر معرّف بأل، ثم مفعول به مفرد معرّف بأل، ثم الحال «${e[1]}» تصف الفاعل وحده، ثم ظرف أو جار ومجرور، مثل: «${e[2]}»`),
      mk: (e, s) => { const t = sent(s, 5, 7); if (!t || idx(t, e[1]) !== 3 || !al(t[1]) || !al(t[2]) || !/[ُ]/.test(fin(t[1]) + (/ون[َ]?$/.test(nf(t[1])) ? 'ُ' : '')) || !(/[َ]/.test(fin(t[2])))) return null; const pl = (w) => /(ون|ين)$/.test(wd(w)); if (e[0] === 'o' ? pl(t[1]) : pl(t[2])) return null; const o = [t[1], t[2], t[3], t[t.length - 1]].map((w) => l1(w)); if (!uq(o)) return null; const ok = e[0] === 'o' ? o[1] : o[0]; return mcq(`${q(light(t.join(' ')))} صاحب الحال في الجملة السابقة هو:`, ok, o.filter((x) => x !== ok)); } },
    drv: { c: 'cls', l: ['اسم الفاعل', 'اسم المفعول'], lv: 'a', ob: 'الفعل', p: ARZ.drv, s: 1,
      ask: (e) => `جملة اسمية قصيرة (٣–٧ كلمات) يكون فيها ${e[1] === 'f' ? 'اسم الفاعل' : 'اسم المفعول'} «${e[0]}ٌ» خبرًا مرفوعًا منونًا، بمعنى جديد، مثل: «${e[4]}»`,
      mk: (e, s) => { const t = sent(s, 3, 8); if (!t) return null; const i = idx(t, e[0]); if (i < 1 || fin(t[i]) !== 'ٌ') return null; const w = nf(e[0]) + 'ٌ'; const nm = e[1] === 'f' ? 'اسم فاعل' : 'اسم مفعول'; return mcq(`${q(light(put(t, i, w), [w]))} كلمة «${w}» ${nm} مشتق من الفعل:`, e[2], e[3]); }, les: (e) => (e[1] === 'f' ? 'اسم الفاعل' : 'اسم المفعول') },
    wazn: { c: 'cls', l: 'المبالغة', lv: 'k', ob: 'أوزان', p: WZ.flatMap((w) => ARZ.wazn[w].map((x) => [w, x])), s: 0,
      mk: (e) => { const o = shuffle(WZ.filter((x) => x !== e[0])); if (Math.random() < 0.6) return mcq(rp([`الكلمة التي صيغت للمبالغة على وزن «${e[0]}» هي:`, `صيغة المبالغة التي جاءت على وزن «${e[0]}» هي:`]), e[1], o.slice(0, 3).map((x) => rp(ARZ.wazn[x]))); return mcq(`وزن صيغة المبالغة «${e[1]}» هو:`, e[0], o.slice(0, 3)); } },
    fail: { c: 'cls', l: 'اسم الفاعل', lv: 'a', ob: 'صياغة', p: ARZ.fail, s: 1,
      ask: (e) => `جملة فعلية تبدأ بالفعل «${e[0]}» ثم فاعل مفرد مذكر معرّف بأل (كلمة واحدة) ثم حرف الجر نفسه الذي في المثال وما بعده، من ٤ إلى ٧ كلمات، بمعنى جديد، مثل: «${e[2]}»`,
      mk: (e, s) => { const t = sent(s, 3, 7); if (!t || idx(t, e[0]) !== 0 || !al(t[1]) || /ة$|ون$|ات$/.test(wd(t[1])) || fin(t[1]) !== 'ُ') return null; const pr = (w) => wd(w).replace(/^(ب|ل).*/, '$1'); if (pr(t[2]) !== pr(tok(e[2])[2]) || wd(t[1]).slice(2) === wd(e[1])) return null; const n = l1(t[1]);
        return { kind: 'do', br: 1, s: light(t.join(' '), [e[0]]), ins: `أعد كتابة الجملة السابقة بدءًا بكلمة «${n}»، محوّلًا الفعل «${e[0]}» إلى اسم فاعل مناسب، مع ضبطه بالشكل.`, answer: light([t[1], e[1], ...t.slice(2)].join(' '), [e[1]]) }; } },
    maf: { c: 'cls', l: 'اسم المفعول', lv: 'a', ob: 'تحويل الفعل المبني', p: ARZ.maf, s: 1,
      ask: (e) => `جملة اسمية تبدأ بمبتدأ مفرد مذكر معرّف بأل (كلمة واحدة) وخبرها اسم المفعول «${e[1]}» مرفوعًا منونًا، ثم تكملة، من ٤ إلى ٨ كلمات، بمعنى جديد، مثل: «${e[3]}»`,
      mk: (e, s) => { const t = sent(s, 3, 8); if (!t || idx(t, e[1]) !== 1 || !al(t[0]) || /ة$/.test(wd(t[0])) || fin(t[1]) !== 'ٌ') return null; return { kind: 'do', z: 'fill', s: light(put(t, 1, '....'), ['....']).replace('....', '................'), ins: rp([`صُغ اسم المفعول من الفعل «${e[0]}»، ثم ضعه في الفراغ مضبوطًا بالشكل`, `املأ الفراغ باسم المفعول من الفعل «${e[0]}» مضبوطًا بالشكل`]), answer: e[1] }; } },
    mub: { c: 'cls', l: 'المبالغة', lv: 'a', ob: 'صياغة', p: ARZ.mub, s: 1,
      ask: (e) => `جملة على هذا النسق: (هذا) ثم اسم إنسان مفرد مذكر معرّف بأل ثم الفعل «${e[0]}» ثم حرف الجر نفسه الذي في المثال وما بعده ثم كلمة (كثيرًا) في آخرها، بمعنى جديد، مثل: «${e[3]}»`,
      mk: (e, s) => { const t = sent(s, 5, 8); if (!t || wd(t[0]) !== 'هذا' || !al(t[1]) || /ة$/.test(wd(t[1])) || idx(t, e[0]) !== 2 || wd(t[t.length - 1]) !== 'كثيرا') return null; const pr = (w) => wd(w).replace(/^(ب|ل).*/, '$1'); if (pr(t[3]) !== pr(tok(e[3])[3])) return null;
        return { kind: 'do', s: light(t.join(' '), [e[0]]), ins: rp([`أعد صياغة العبارة مستخدمًا صيغة مبالغة من الفعل «${e[0]}» على وزن «${e[2]}»`, `عبّر عن الكثرة بصيغة مبالغة على وزن «${e[2]}» بدلًا من الفعل «${e[0]}»، وأعد كتابة العبارة`]), answer: light([t[0], t[1], e[1], ...t.slice(3, -1)].join(' '), [e[1]]) }; } },
    once: { c: 'cls', l: 'المبالغة', lv: 'r', ob: 'المقارنة بين اسم الفاعل', p: ARZ.once, s: 1, fb: (e) => e[3],
      ask: (e) => `جملة اسمية خبرها اسم الفاعل «${e[1]}» مرفوعًا، تعبّر عن موقف واحد وقع مرة واحدة، وفيها كلمة تدل على ذلك (الآن أو اليوم أو هذه أو هذا)، من ٤ إلى ٨ كلمات، بمعنى جديد، مثل: «${e[3]}»`,
      mk: (e, s) => { const t = sent(s, 4, 9); if (!t) return null; const i = idx(t, e[1]); if (i < 1 || !/(^|\s)(هذا|هذه|الآن|اليوم|أمس|الليلة|الساعة)(?=\s|$)/.test(bare(t.join(' ')))) return null; return { kind: 'do', raw: 1, ln: 2, s: `${s === e[3] ? `أراد أحدهم أن يعبّر عن ${e[2]}، فكتب` : 'كتب أحدهم معبّرًا عن موقف وقع مرة واحدة'}: ${q(light(put(t, i, e[0]), [e[0]]))}.`, br: 1, ins: rp(['صوّب الخطأ الذي وقع فيه بما يناسب المعنى، معلّلًا اختيارك.', 'استبدل بالكلمة غير المناسبة ما يلائم المعنى، وعلّل اختيارك.']), answer: `الصواب: ${e[1]}؛ لأن المقصود حدث وقع مرة واحدة فيناسبه اسم الفاعل، أما صيغة المبالغة «${e[0]}» فتدل على الكثرة.` }; } },
    alif: { c: 'spell', l: ['الأفعال الثلاثية', 'غير الثلاثية'], lv: 'r', ob: 'تصويب', p: ARZ.alif, s: 1, pool: 'alif',
      ask: (e) => `جملة تبدأ بالفعل الماضي «${e[0]}» مسندًا إلى فاعل مفرد مذكر ظاهر، من ٣ إلى ٦ كلمات، بمعنى جديد، مثل: «${e[4]}»`,
      mk: (e, s) => { const t = sent(s, 3, 7); if (!t || idx(t, e[0]) !== 0) return null; return { kind: 'do', z: 'two', lb: ['الصواب', 'التعليل'], s: `<u>${l1(e[1])}</u> ${light(t.slice(1).join(' '))}`, ins: '', answer: e[0], answer2: RS[e[2]](l1(e[3])) }; }, les: (e) => (/^[wy]$/.test(e[2]) ? 'الأفعال الثلاثية' : 'غير الثلاثية') },
    choose: { c: 'spell', l: ['الأفعال الثلاثية', 'غير الثلاثية'], lv: 'a', ob: 'رسم الألف', p: ARZ.alif, s: 1, pool: 'alif',
      ask: (e) => G.alif.ask(e), mk: (e, s) => { const t = sent(s, 3, 7); if (!t || idx(t, e[0]) !== 0) return null; return { kind: 'do', z: 'fill', s: `................ ${light(t.slice(1).join(' '))}`, ins: shuffle([l1(e[0]), l1(e[1])]).join(' — '), answer: l1(e[0]) }; }, les: (e) => G.alif.les(e) },
    wmcq: { c: 'spell', l: 'الموصولة', lv: 'k', ob: 'تحديد الكلمة', p: ARZ.wasl, s: 1, pool: 'wasl', pl: 3,
      ask: (e) => `جملة طبيعية (٤–٨ كلمات) فيها الكلمة الموصولة خطًّا «${e[0]}» في موضعها الصحيح، ولا كلمة موصولة غيرها، بمعنى جديد، مثل: «${e[2]}»`,
      mk: (e, s, cx) => { const t = sent(s, 3, 9); if (!t || idx(t, e[0]) < 0) return null; const pl = shuffle((cx && cx.plain) || []).concat(shuffle(ARZ.plain)).map((x) => sent(x, 4, 10)).filter((x) => x && !WAS.test(bare(x.join(' ')))).slice(0, 3); return mcq(rp(['العبارة التي اشتملت على كلمة موصولة خطًّا:', 'الجملة التي فيها كلمة تُكتب موصولة خطًّا هي:']), light(t.join(' ')), pl.map((x) => light(x.join(' ')))); } },
    pair: { c: 'spell', l: 'الأفعال الثلاثية', lv: 'a', ob: 'إلى أصلها', p: ['y', 'w', 'y', 'w'], s: 0,
      mk: (e) => { const Y = shuffle(ARZ.alif.filter((x) => x[2] === 'y')).map((x) => l1(x[0])); const W = shuffle(ARZ.alif.filter((x) => x[2] === 'w')).map((x) => l1(x[0])); const [A, B] = e === 'y' ? [Y, W] : [W, Y]; return mcq(rp([`أيّ الأزواج الآتية يضم فعلين ثلاثيين أصل الألف اللينة في كلٍّ منهما ${e === 'y' ? 'ياء' : 'واو'}؟`, `الزوج الذي أصل الألف في فعليه كليهما ${e === 'y' ? 'ياء' : 'واو'} هو:`]), `${A[0]} — ${A[1]}`, [`${B[0]} — ${B[1]}`, `${A[2]} — ${B[2]}`, `${B[3]} — ${A[3]}`]); } },
    join: { c: 'spell', l: 'الموصولة', lv: 'a', ob: 'رسم الكلمات', p: ARZ.wasl.filter((x) => !/حب/.test(bare(x[0]))), s: 1, pool: 'wasl',
      ask: (e) => G.wmcq.ask(e), mk: (e, s) => { const t = sent(s, 3, 9); if (!t) return null; const i = idx(t, e[0]); if (i < 1) return null; return { kind: 'do', z: 'fill', s: light(put(t, i, '....')).replace('....', '................'), ins: rp([`صِل الأجزاء (${e[1]})، واكتبها بالرسم الصحيح في الفراغ`, `املأ الفراغ بوصل (${e[1]}) كلمةً واحدة صحيحة الرسم`]), answer: e[0] }; } },
    ruq: { c: 'hand', l: ['ه', 'ك', 'ل'], lv: 'k', ob: 'تحديد', p: ARZ.ruq, s: 0, mk: (e) => mcq(e[1], e[2], e[3]), les: (e) => HL[e[0]] },
    rfix: { c: 'hand', l: ['ك', 'ل'], lv: 'r', ob: 'تصويب', p: ARZ.rfix.flatMap((x) => x[1].map((w) => [x[0], w, x[2], x[3], x[4]])), s: 0, mk: (e) => ({ kind: 'do', raw: 1, s: `كتب طالبٌ كلمة «${e[1]}» بخط الرقعة، ${e[2]}. أعد كتابة الكلمة ${e[3]}.`, ins: '', short: 1, answer: `تُكتب «${e[1]}» بخط الرقعة ${e[4]}.` }), les: (e) => HL[e[0]] },
    copy: { c: 'hand', l: ['ل', 'ك', 'ه'], lv: 'a', ob: 'رسم', p: ARZ.hand, fb: (e) => e, s: 1,
      ask: (e) => `عبارة جميلة ذات معنى تربوي أو وطني لنسخها بخط الرقعة، من ٥ إلى ٨ كلمات، فيها الحروف: اللام والكاف والميم والهاء، بلا اسم شخص وبلا آية أو حديث، مثل: «${e}»`,
      mk: (e, s) => { const t = sent(s, s === e ? 4 : 5, 9); if (!t || !/ل/.test(bare(s)) || !/[كمه]/.test(bare(s))) return null; return { kind: 'hand', s: light(t.join(' ')), gh2: rp(['اكتب العبارة الآتية بخط الرقعة، مراعيًا قواعده، ووضوح الخط، وجمال التنسيق:', 'اكتب العبارة الآتية بخط الرقعة، مع مراعاة قواعد رسم الحروف والاستقرار على السطر وحسن التنسيق:']) }; } },
  };
  const DOM = ['المدرسة', 'السوق', 'المستشفى', 'المطار', 'المزرعة', 'البحر', 'الصحراء', 'الرياضة', 'الأسرة', 'المكتبة', 'المتحف', 'الدفاع المدني', 'العمل التطوعي', 'السفر', 'الجيران', 'المختبر', 'الحج وخدمة الحجاج', 'البناء والهندسة', 'المطبخ', 'الطقس والمطر', 'الخيل والإبل', 'الحي والحديقة', 'المصنع', 'الصحافة', 'الجبال', 'القهوة والضيافة', 'المرور', 'التقنية', 'الفضاء', 'النخيل والتمور', 'الخط العربي', 'الرحلات المدرسية', 'البيئة', 'الأجداد والماضي', 'المسابقات'];
  return { G, bare, wd, tok, rp, light, l1, sent, mcq, idx, fin, end, ORD, DOM, WAS, q };
})();
// ----- المخطط: السؤال الأول ١٣، الثاني ١٧، الثالث ١٠ (درجات جدول المواصفات نفسها) -----
const AZ_REV = 'لا يُعدّ التشكيل الجزئي خطأ. تأكد أن الجملة طبيعية معقولة المعنى، صحيحة الضبط، وأن الإجابة مطابقة للمطلوب.';
function azMeta(p, g, e) {
  const d = AZ.G[g]; const cs = (aspecOf0(p) || {}).comps || {}; const L = (cs[d.c] || {}).lessons || []; const want = [].concat(d.les && e ? d.les(e) : d.l);
  const l = (want.includes('الأفعال الثلاثية') && L.find((x) => /في الأفعال الثلاثية/.test(x.n))) || L.find((x) => want.some((w) => x.n.includes(w))) || L[0] || { n: AR_COMP[d.c] };
  const o = l[d.lv] || []; return { comp: d.c, lesson: l.n, lv: d.lv, obj: o.find((x) => x.includes(typeof d.ob === 'function' ? d.ob(e || 'illa') : d.ob)) || o[0] || (l.k || [])[0] || l.n };
}
function azPlan(p) {
  const S = (g, mk, o = {}) => ({ ...azMeta(p, g === 'match' ? 'hal' : g), kind: 'do', g, mk, ...o });
  const cs = (aspecOf0(p) || {}).comps || {}; const RL = ((cs.read || {}).lessons || []); const F = RL[0] || {}; const okO = (o) => !/اقتراح نهاية|إبداء الرأي|توظيف المفردات|تقديم فهم|خرائط|نوع النص|المتفقة لفظ|وصف الشخصيات|حدث أو شخصية|الشخصيات وأهم|تقييم دوافع/.test(o);
  const pickO = (lv, n) => divSort((F[lv] || []).filter(okO).map((o) => ({ obj: o })), 'Aread' + F.n).slice(0, n).map((x) => ({ comp: 'read', lesson: F.n, obj: x.obj, lv })); const ps = shuffle([0, 1, 2, 3, 4, rnd(0, 4), rnd(0, 4)]);
  const AN = [(o) => `اذكر رقمها في نص السؤال: الفقرة ${o}`, (o) => `موقف قصير جديد يطبّق الطالب عليه ما في الفقرة ${o}`, (o) => `اذكر رقمها في السؤال: الفقرة ${o}`, (o) => `اقتبس عبارة قصيرة من الفقرة ${o} واسأل عن المقصود بها أو دلالتها`, (o) => `قول أحدهم في موضوع الفقرة ${o}، والمطلوب الرد الذي ينسجم مع موقف الكاتب`, (o) => `علاقة الفقرة ${o} بغيرها من الفقرات`, (o) => `الفكرة الرئيسة أو الحكم الأدق في ضوء الفقرة ${o}`];
  let mn = 0; const one = (x) => !/معاني|المفاهيم|المقصود/.test(x.obj) || ++mn <= 2; const pk = [...pickO('k', 2), ...pickO('a', 6).filter(one).slice(0, 3), ...pickO('r', 4)].slice(0, 7); const rd = pk.map((x, i) => ({ ...x, kind: 'mcq', mk: 1, nopts: 4, angle: (/معاني|مواطن الجمال/.test(x.obj) ? AN[3] : AN.filter((_, k) => k !== 3)[i % 6])(AZ.ORD[ps[i]]) }));
  const R = (li, lv, re) => { const l = RL.find((x) => x.n.includes(li)) || F; const o = l[lv] || []; return { comp: 'read', lesson: l.n, lv, obj: o.find((x) => re.test(x)) || o[0] || l.n }; };
  const C1 = 'اختر الإجابة الصحيحة من بين الإجابات التالية:'; const C2 = 'أجب عن الأسئلة الآتية متقيدًا بالمطلوب:';
  const sets = Object.keys(ARZ.match).filter((k) => !((p.alsk || {}).gram || []).length || azLesOn(p, 'gram', ARZ.match[k].les)); const st = AZ.rp(sets.length ? sets : Object.keys(ARZ.match)); const M = ARZ.match[st]; const ck = shuffle(Object.keys(M.c)); const cb = shuffle([...Object.values(M.c).map((x) => x[0]), ...M.x]);
  const mt = [0, 1].map((i) => ({ ...azMeta(p, st === 'tam' ? 'tam' : st === 'hal' ? 'hal' : 'irab'), lv: 'k', obj: `تحديد أنواع ${M.les}`, kind: 'do', g: 'match', mk: 0.5, z: 'match', st, ct: ck[i], cb, gh: `صل كل جملة في العمود (أ) ${M.ask} في العمود (ب):` }));
  const Q = [
    { skill: 'الفهم القرائي', mk: 13, parts: [
      { kind: 'read', head: 'النص القرائي', nopts: 4, items: rd },
      { kind: 'ct', head: 'أسئلة على النص', items: [{ ...R('فهم', 'r', /إصدار الأحكام|إبداء الرأي/), kind: 'do', g: 'disc', mk: 2, raw: 1 }, { ...R('المهارات', 'a', /استيفاء|تطبيق/), kind: 'do', g: 'strat', mk: 1, raw: 1 }] },
      { kind: 'ct', head: 'النص الشعري', items: [{ ...R('الشعرية', 'k', /مفردة/), kind: 'do', g: 'pmean', mk: 1, raw: 1 }, { ...R('الشعرية', 'r', /معاني ضمنية|تعليل/), kind: 'do', g: 'pwhy', mk: 2, raw: 1 }] }] },
    { skill: 'التراكيب اللغوية', mk: 17, parts: [
      { kind: 'ct', head: 'الأسلوب اللغوي', items: [S('shart', 1), S('qasam', 1, { gh: C1 }), S('tafdil', 1), S('shfix', 1)] },
      { kind: 'ct', head: 'الوظيفة النحوية', items: [...mt, S('hal', 1, { gh: C2 }), S('tam', 1, { gh: C2 }), S('irab', 1, { gh: C2 }), S('cmp', 2, { gh: C2 }), S('owner', 1, { gh: C1 })] },
      { kind: 'ct', head: 'الصنف اللغوي', items: [S('drv', 1, { gh: C1 }), S('wazn', 1, { gh: C1 }), S('fail', 1), S('maf', 1), S('mub', 1), S('once', 1)] }] },
    { skill: 'المهارات الكتابية', mk: 10, parts: [
      { kind: 'ct', head: 'الظاهرة الإملائية', items: [S('alif', 1, { gh: 'صوّب الخطأ الإملائي فيما تحته خط، معلّلًا إجابتك في ضوء ما درست:', sub: 't' }), S('alif', 1, { gh: 'صوّب الخطأ الإملائي فيما تحته خط، معلّلًا إجابتك في ضوء ما درست:', sub: 'n' }), S('wmcq', 1, { gh: 'اختر الإجابة الصحيحة فيما يلي:' }), S('pair', 1, { gh: 'اختر الإجابة الصحيحة فيما يلي:' }), S('join', 1), S('choose', 1, { gh: 'املأ الفراغ بالكلمة الصحيحة إملائيًّا مما بين القوسين:', sub: 't' }), S('choose', 1, { gh: 'املأ الفراغ بالكلمة الصحيحة إملائيًّا مما بين القوسين:', sub: 'n' })] },
      { kind: 'ct', head: 'الرسم الكتابي', items: [S('ruq', 1), S('rfix', 1), S('copy', 1)] }] },
  ];
  Q.forEach((q) => q.parts.forEach((pt) => { if (pt.kind === 'ct') pt.items = pt.items.map((it) => azSwap(p, it)); }));
  Q.forEach((q, qi) => { q.t = `السؤال ${AR_ORD[qi]}`; q.parts.forEach((pt) => pt.items.forEach((it) => { it.q = qi; })); });
  return Q;
}
// دروس ألغاها المعلم: تُستبدل فقرتها بفقرة من درس مختار في المكوّن نفسه وبالدرجة نفسها
function azLesOn(p, c, l) { const sp = aspecOf0(p); const L = ((sp && sp.comps[c]) || {}).lessons || []; const off = ((p.alsk || {})[c]) || []; if (!off.length || off.length >= L.length) return true; const i = l === 'الأفعال الثلاثية' ? L.findIndex((x) => /في الأفعال الثلاثية/.test(x.n)) : L.findIndex((x) => x.n.includes(l)); return i < 0 || !off.includes(i); }
const azGenOn = (p, g) => [].concat(AZ.G[g].l).some((l) => azLesOn(p, AZ.G[g].c, l));
function azSwap(p, it) {
  const d = AZ.G[it.g]; if (!d || it.g === 'match' || azGenOn(p, it.g)) return it;
  const alt = shuffle(Object.keys(AZ.G).filter((k) => k !== 'match' && AZ.G[k].c === d.c && azGenOn(p, k) && (it.g === 'copy' || k !== 'copy')))[0]; if (!alt) return it;
  const { sub, ...r } = it; const m = /^(owner|qasam|drv|wazn|wmcq|pair|ruq)$/; return { ...r, ...azMeta(p, alt), g: alt, ...(m.test(alt) === m.test(it.g) ? {} : { gh: m.test(alt) ? 'اختر الإجابة الصحيحة من بين الإجابات التالية:' : undefined }) };
}
// ----- الاختيار: مدخل لم يرد في الاختبار ولا في النموذج الآخر ولا في الاختبارات القريبة -----
const azHist = () => { try { return JSON.parse(localStorage.getItem('mihak-arz') || '[]'); } catch { return []; } };
const azHistAdd = (k) => { try { localStorage.setItem('mihak-arz', JSON.stringify([...new Set([...k, ...azHist()])].slice(0, 150))); } catch { /* لا شيء */ } };
function azEntry(p, it, used) {
  const d = AZ.G[it.g]; const pool = d.pool || it.g; const E = it.g === 'match' ? ARZ.match[it.st].c[it.ct][1] : d.p; const key = (i) => (it.g === 'match' ? `m${it.st}${it.ct}` : pool) + ':' + (E[i] && typeof E[i] === 'object' ? AZ.wd(E[i][it.g === 'wazn' || it.g === 'rfix' ? 1 : it.g === 'ruq' ? 2 : it.g === 'shart' ? 2 : it.g === 'owner' ? 1 : it.g === 'match' ? 1 : 0]) : i);
  let c = E.map((_, i) => i); if (it.sub) c = c.filter((i) => /^[wy]$/.test(E[i][2]) === (it.sub === 't'));
  if (d.les && !it.sub) { const f = c.filter((i) => azLesOn(p, d.c, d.les(E[i]))); if (f.length) c = f; }
  const H = new Set(azHist()); const a = c.filter((i) => !used.has(key(i))); const b = a.filter((i) => !H.has(key(i))); const i = AZ.rp(b.length ? b : a.length ? a : c); used.add(key(i)); return { e: E[i], ek: key(i) };
}
const azMatchMk = (it, e, s) => {
  const t = AZ.sent(s, 3, 7); if (!t) return null; const k = it.ct; const i = AZ.idx(t, 'إلا'); const n = /^(ما|لم|لا|لن)$/.test(AZ.wd(t[0])); const lab = ARZ.match[it.st].c[k][0];
  if (it.st === 'ist') { if (i < 1 || (k === 't' ? n || i < 2 : !n) || (k === 'n' && (i < 3 || !t.slice(1, i).some((w) => /^ال/.test(AZ.wd(w))))) || (k === 'f' && i !== 2)) return null; } else if (e[0] === 'وَهُوَ') { if (!t.some((w) => /^وه(و|ي|م)$/.test(AZ.wd(w)))) return null; } else if (AZ.idx(t, e[0]) < 0) return null;
  return { kind: 'do', s: AZ.light(t.join(' ')), ins: '', answer: lab };
};
const azMatchAsk = (it, e) => { const lab = ARZ.match[it.st].c[it.ct][0]; const w = it.st === 'ist' ? '' : it.st === 'hal' && it.ct === 's' ? ' (وهو ثم خبر)' : ` فيها كلمة «${e[0]}»`; return `جملة قصيرة (٣–٦ كلمات)${w} تشتمل على ${lab} قطعًا بلا وجه آخر، بمعنى جديد، مثل: «${e[1]}»`; };
function azMake(p, it, x, s, cx) { // يبني الفقرة، ويحفظ مكانها ودرجتها
  const d = AZ.G[it.g]; const r = it.g === 'match' ? azMatchMk(it, x.e, s) : d.mk(x.e, s, cx); if (!r) return null;
  if (r.kind === 'mcq' && (r.options.length !== 4 || new Set(r.options.map((o) => o.replace(/\s/g, ''))).size !== 4 || r.ans < 0)) return null;
  const { stem, options, ans, s: s0, ins, answer, answer2, raw, z, lb, ln, br, short, gh2, nopts, warn, why, ...k } = it; void stem; void options; void ans; void s0; void ins; void answer; void answer2; void raw; void lb; void ln; void br; void short; void gh2; void nopts; void warn; void why;
  return { ...k, ...(it.g === 'match' ? { z } : {}), ...(d.les || typeof d.ob === 'function' ? azMeta(p, it.g, x.e) : {}), ...r, ek: x.ek, src: s, warn: false, why: '' };
}
const azStock = (it, x) => { const d = AZ.G[it.g]; return it.g === 'match' ? x.e[1] : d.fb ? d.fb(x.e) : typeof x.e === 'string' ? x.e : x.e.filter((z, i) => i > 0 && typeof z === 'string' && !z.includes('+') && /\s/.test(z) && /[\u064B-\u0652]/.test(z)).pop() || ''; };
// ----- التأليف الحي لجمل القواعد والإملاء والخط -----
const AZ_GUIDE = 'المعنى أولًا: كل جملة يقولها الناس فعلًا عن موقف مألوف يحدث في الواقع، والفاعل يصدر عنه هذا الفعل حقًّا، والوصف يليق بصاحبه، والمكان يلائم الحدث. غيّر أسماء المثال وموقفه بما يناسب الكلمة المطلوبة، ولا تُقحم موضوعًا لا يلائمها. من المرفوض لغرابة معناه: «تسلّق الجبلُ متواضعًا»، «زرع المزارعون الشجر متلهّفين»، «هذا الخطّاط يكذب في رسمه»، «تصنعُ في المصنع — تربحُ في التجارة»، «ازدحام القرية يزيد على ازدحام المدينة». ومن المقبول: «استقبل المديرُ الضيوفَ مبتسمًا»، «هذا الشاهدُ يصدق في كلامه كثيرًا». اضبط أواخر الكلمات كلها ضبطًا صحيحًا.';
// الجملة كما يقرؤها القارئ كاملة، ليحكم «قاضي المعنى» على معناها وحده
const azSense = (it, v) => (it.g === 'shart' ? String(it.answer).split(' (')[0] : it.g === 'tafdil' ? it.answer : it.g === 'tam' ? `${it.s}، ${it.answer}` : it.g === 'cmp' ? it.s.replace(/[«»]/g, '').replace('  —  ', '، ') : it.g === 'qasam' ? 'والله ' + v : v).replace(/<\/?u>/g, '');
async function azSenseBad(p, L) { // قاضيان مستقلان لا يريان السؤال ولا القاعدة: أيّ اعتراض من أحدهما يُسقط الجملة
  const bad = Array(L.length).fill(''); const N = 11; const jobs = []; for (let i = 0; i < L.length; i += N) jobs.push(i); const sp = { kind: 'mcq', comp: 'gram', lesson: 'سلامة المعنى', obj: 'سلامة المعنى', lv: 'r', mk: 1, nopts: 3 };
  const A = ['معناها طبيعي معقول يقوله الناس في الواقع', 'معناها غريب أو غير معقول أو لا يستقيم في الواقع', 'معناها مفهوم لكن فيها كلمة في غير موضعها المألوف'];
  await Promise.all(jobs.flatMap((i) => { const part = L.slice(i, i + N); return [
    (async () => { try { const r = await arCall('arabic_solve', part.map(() => sp), { solve: part.map((x) => `احكم على معنى الجملة وحده لا على إعرابها، وكن صارمًا: «${x}». هذه الجملة: | الخيارات: أ) ${A[0]} ، ب) ${A[1]} ، ج) ${A[2]}`) }, p); part.forEach((_, k) => { const v = arT(((r.items || [])[k] || {}).pick || ''); if (!v.includes(A[0])) bad[i + k] = bad[i + k] || 'معنى غريب أو متكلف'; }); } catch { part.forEach((_, k) => { bad[i + k] = 'تعذّر فحص المعنى'; }); } })(),
    (async () => { try { const r = await arCall('arabic_review', part.map(() => sp), { diff: '', review: part.map((x) => `[فحص المعنى فقط] «${x}» — هل هي جملة يقولها الناس عن موقف يحدث في الواقع، وكل كلمة فيها في موضعها المألوف؟ ok=false إن كان المعنى غريبًا أو متكلفًا، أو كان الفعل لا يصدر عن فاعله، أو الوصف لا يليق بصاحبه، أو النتيجة لا تترتب على سببها`) }, p); part.forEach((_, k) => { const v = (r.items || [])[k]; if (!v || v.ok !== true) bad[i + k] = arT((v && v.why) || 'معنى غير مألوف'); }); } catch { part.forEach((_, k) => { bad[i + k] = 'تعذّر فحص المعنى'; }); } })()]; }));
  return bad;
}
async function azFill(p, slots, used, onStage) {
  const S = slots.map(([pt, j]) => { const it = pt.items[j]; const x = azEntry(p, it, used); const st = azStock(it, x); pt.items[j] = azMake(p, it, x, st) || { ...it, warn: true, why: 'تعذّر بناء الفقرة' }; return { pt, j, it, x, st }; });
  const D = shuffle(AZ.DOM); let dk = 0; const plain = []; const sp = S.some((s) => s.it.g === 'wmcq'); const dom = () => [0, 1, 2].map(() => D[dk++ % D.length]).join(' أو ');
  const base = { comp: 'gram', lesson: 'بناء الجمل', lv: 'a', kind: 'do', mk: 1 };
  const askOne = (s, why) => ({ ...base, comp: s.it.comp, lesson: s.it.lesson, obj: ('اكتب في s فقط، مضبوطًا بالشكل التام وبلا سؤال ولا شرح: ' + (s.it.g === 'match' ? azMatchAsk(s.it, s.x.e) : AZ.G[s.it.g].ask(s.x.e))).slice(0, 298), angle: why ? `موقف مألوف آخر. عيب المحاولة السابقة: ${String(why).slice(0, 110)}` : `موقف مألوف يلائم الكلمة المطلوبة، مثل ما يحدث في ${dom()} إن ناسبها، وإلا فاختر ما يناسبها` });
  let todo = S.filter((s) => s.it.g === 'match' || AZ.G[s.it.g].s);
  for (let round = 0; round < 2 && todo.length; round++) {
    const extra = !round && sp ? [0, 1, 2, 3].map(() => ({ ...base, comp: 'spell', lesson: 'جمل عامة', obj: 'اكتب في s فقط، مضبوطًا بالشكل التام: جملة فعلية طبيعية (٥–٨ كلمات) ليس فيها أي كلمة موصولة بـ(ما) أو (من) أو (لا) أو (إذٍ)، وليس فيها استثناء', angle: `موقف مألوف في ${D[dk++ % D.length]}` })) : [];
    const two = [...todo, ...todo]; const list = [...two.map((s) => askOne(s, s.why)), ...extra]; const out = Array(list.length).fill(null); const N = 10; const jobs = []; for (let i = 0; i < list.length; i += N) jobs.push(i); // مرشّحان مستقلان لكل جملة يُؤخذ أصلحهما
    await Promise.all(jobs.map(async (i) => { try { const part = list.slice(i, i + N); const r = await arCall('arabic', part.map(arPSpecOut), { avoid: divStems(20), curr: AZ_GUIDE, scenes: [], names: [] }, p); const its = (r.items || []).length > part.length ? r.items.filter((x) => x && x.kind === 'do') : r.items || []; part.forEach((_, k) => { const v = its[k] || {}; out[i + k] = arT(typeof v === 'string' ? v : v.s || v.q || v.text || ''); }); } catch (e) { /* تبقى الجملة المضبوطة */ } }));
    const cand = []; const seen = new Set();
    two.forEach((s, k) => { const v = out[k]; if (!v || /قران|قرءان|النبي|الرسول|الصحاب|سوره |حديث شريف|قلم حبر/.test(AZ.bare(v).replace(/[آأإ]/g, 'ا').replace(/ة/g, 'ه')) && s.it.g !== 'qasam') return; const key = s.j + '|' + s.pt.head + '|' + AZ.wd(v); if (seen.has(key)) return; seen.add(key); const same = AZ.wd(v) === AZ.wd(s.st); const c = same ? null : azMake(p, s.it, s.x, v, { plain }); if (c) cand.push({ s, c, v }); else s.why = s.why || (same ? 'نقل المثال كما هو' : 'مخالفة القالب المطلوب'); });
    const ex = extra.map((_, k) => out[two.length + k]).filter((v) => v && AZ.sent(v, 4, 10));
    onStage && onStage('rev'); const [bad, sb] = await Promise.all([azJudge(p, cand.map((x) => x.c)), azSenseBad(p, [...cand.map((x) => azSense(x.c, x.v)), ...ex])]);
    ex.forEach((v, k) => { if (!sb[cand.length + k]) plain.push(v); });
    const won = new Set(); cand.forEach(({ s, c, v }, k) => { const w = bad[k] || sb[k]; if (w) { if (!won.has(s)) s.why = w; return; } if (won.has(s)) return; won.add(s); s.pt.items[s.j] = { ...(s.it.g === 'wmcq' ? azMake(p, s.it, s.x, v, { plain }) || c : c), ai: 1 }; });
    todo = todo.filter((s) => !won.has(s));
  }
  azHistAdd(S.map((s) => s.x.ek));
}
// المراجعة: مدقق لغوي للجملة وجوابها، وحلّال لا يرى الجواب لأسئلة الاختيار؛ وتعذّر المراجعة يعني إبقاء الجملة المضبوطة
const azLine = (it) => (it.kind === 'mcq' ? `[اختيار من متعدد] ${it.stem} | الخيارات: ${it.options.map((o, j) => `${MLET[j]}) ${o}`).join(' ، ')} | الإجابة المعلَّمة: ${MLET[it.ans]}) ${it.options[it.ans]}` : it.kind === 'hand' ? `[عبارة للنسخ] «${it.s}» — ok=true إن كانت سليمة اللغة والمعنى جميلة` : it.z === 'match' ? `[تصنيف] «${it.s}» — النوع المعلَّم: ${it.answer}` : `[أجب حسب المطلوب] ${String(it.s).replace(/<\/?u>/g, '')} (${it.ins || (it.lb ? 'صوّب الكلمة الأولى إملائيًّا وعلّل' : '')}) | الإجابة المعلَّمة: ${it.answer}${it.answer2 ? ' — ' + it.answer2 : ''}`) + ` | الدرس: ${it.lesson}. ${AZ_REV}`;
async function azJudge(p, its, passage) {
  const bad = Array(its.length).fill(''); if (!its.length) return bad; const N = 10; const jobs = []; for (let i = 0; i < its.length; i += N) jobs.push(i); const fake = { kind: 'mcq', items: its };
  await Promise.all([...jobs.map(async (i) => { const part = its.slice(i, i + N); try { const r = await arCall('arabic_review', part.map(arSpecOut), { review: part.map(azLine), passage: passage || '' }, p); part.forEach((_, k) => { const v = (r.items || [])[k]; if (!v || v.ok !== true) bad[i + k] = arT((v && v.why) || 'لم تُراجع'); }); } catch { part.forEach((_, k) => { bad[i + k] = 'تعذّرت المراجعة'; }); } }),
    (async () => { const m = its.map((x, j) => (x.kind === 'mcq' ? j : -1)).filter((j) => j >= 0); if (!m.length) return; (await arSolveFail(m.map((j) => [fake, j]), '', p)).forEach(([x, why]) => { bad[x[1]] = bad[x[1]] || why; }); })()]);
  return bad;
}
// ----- أسئلة النص والشعر -----
const azOrd = (i) => AZ.ORD[i] || AZ.ORD[0];
function azReadStock(it, cx) {
  const n = cx.n || 5; const a = it.g === 'disc' ? n - 1 : rnd(0, n - 1); const P = cx.poem; const o = azOrd(a); const B = { ...it, warn: false, why: '' };
  if (it.g === 'disc') return { ...B, pa: a, ln: 2, s: `قال أحدهم: «ما يدعو إليه الكاتب في الفقرة ${o} واجب غيري، ولا أثر لما أفعله وحدي». ناقش هذا الرأي في ضوء الفقرة ${o}، مستدلًّا بسلوكين يبيّنان دور الفرد.`, ins: '', answer: `رأي غير صحيح: ما ورد في الفقرة ${o} مسؤولية مشتركة، ويُقبل كل سلوكين مناسبين مستمدين من الفقرة (درجة لكل سلوك).` };
  if (it.g === 'strat') { const k = AZ.rp(['ask', 'sum', 'tree']); const st = { ask: ['من إستراتيجية زيادة التركيز والفهم: الأسئلة.', `اقرأ الفقرة ${o}، ثم صُغ سؤالًا تكون إجابته الفكرة الرئيسة فيها.`, 'يُقبل كل سؤال سليم الصياغة تكون إجابته الفكرة الرئيسة في الفقرة.'], sum: ['من مهارات القراءة المتعمقة: التلخيص.', `لخّص الفقرة ${o} في جملة واحدة بأسلوبك.`, 'يُقبل كل تلخيص صحيح في جملة واحدة يشمل الفكرة الرئيسة في الفقرة.'], tree: ['من إستراتيجية زيادة التركيز والفهم: مخطط شجرة الذاكرة.', `اكتب الفكرة الرئيسة في الفقرة ${o} وفكرة فرعية تتفرع منها كما تكتبهما في المخطط.`, 'تُقبل كل فكرة رئيسة صحيحة وفكرة فرعية تابعة لها من الفقرة.'] }[k]; return { ...B, pa: a, sk: k, top: st[0], ln: 1, s: st[1], ins: '', answer: st[2] }; }
  if (it.g === 'pmean') { const w = P.mean[it.wi == null ? rnd(0, P.mean.length - 1) : (it.wi + 1) % P.mean.length]; return { ...B, wi: P.mean.indexOf(w), ln: 1, s: AZ.rp([`ما المقصود بقول الشاعر: «${w[0]}»؟`, `فسّر قول الشاعر: «${w[0]}» وفق سياق البيت.`]), ins: '', answer: w[1] }; }
  const w = AZ.rp(P.why); return { ...B, ln: 2, s: w[0], ins: '', answer: w[1] };
}
function azPoem(used) { const all = ARZ_POEM.flatMap((P, i) => P.p.map((x, k) => ({ key: `poem:${i}-${k}`, who: P.who, t: P.t, b: [P.b[x[0]], P.b[x[1]]], mean: x[2], why: x[3] }))); const H = new Set(azHist()); const a = all.filter((x) => !used.has(x.key)); const f = a.filter((x) => !H.has(x.key)); const r = AZ.rp(f.length ? f : a.length ? a : all); used.add(r.key); azHistAdd([r.key]); return r; }
async function azReadQs(p, rd, slots, poem) { // slots: [[pt, j]…] من disc وstrat وpmean وpwhy
  const n = (rd.paras || []).length || 5; const cx = { n, poem }; slots.forEach(([pt, j]) => { pt.items[j] = azReadStock(pt.items[j], cx); });
  const txt = [rd.title, ...(rd.paras || []).map((x, i) => `(${azOrd(i)}) ${x}`)].join('\n'); const vs = poem ? poem.b.map((b) => b.join(' ... ')).join('\n') : ''; let todo = slots.filter(([pt, j]) => /^(disc|strat|pwhy)$/.test(pt.items[j].g));
  for (let round = 0; round < 2 && todo.length; round++) {
    const ask = todo.map(([pt, j]) => { const it = pt.items[j]; const o = azOrd(it.pa || 0);
      const t = it.g === 'disc' ? `سؤال رأي من درجتين: اكتب في q قولًا قصيرًا لشخص عادي يبدأ بـ«قال أحدهم:» فيه رأي ناقص أو خاطئ يخالف الفقرة ${o}، ثم اطلب مناقشته في ضوء الفقرة ${o} مع الاستدلال بسلوكين منها. وفي answer حكم مختصر والسلوكان من الفقرة` : it.g === 'strat' ? (it.sk === 'ask' ? `اكتب في q سؤالًا واحدًا قصيرًا تجيب عنه الفقرة ${o} وحدها، وفي answer اكتب موضوع السؤال فقط: عبارة اسمية معرفة من ٣ إلى ٧ كلمات تصف ما يحدده جواب السؤال، مثل: «الإجراءات التي يتبعها السائق عند الحادث»` : it.sk === 'sum' ? `اكتب في q: لخّص الفقرة ${o} في جملة واحدة. وفي answer تلخيص نموذجي للفقرة ${o} في جملة واحدة` : `اكتب في q: ما الفكرة الرئيسة في الفقرة ${o} وما فكرة فرعية منها؟ وفي answer: «الرئيسة: … ، والفرعية: …» من الفقرة`) : `سؤال تذوق أو استنتاج أو تعليل واحد من درجتين على البيتين المعطيين وحدهما، يستند جوابه إليهما ولا يسأل عن معنى مفردة ولا عن اسم الشاعر، وليس نقلًا لهذا: «${it.s.slice(0, 70)}». وفي answer جواب نموذجي في سطر أو سطرين`;
      return { spec: { ...it, kind: 'qa', obj: t.slice(0, 298), angle: it.g !== 'pwhy' ? 'من الفقرة المذكورة وحدها، بصياغة قصيرة واضحة' : AZ.rp(['تعليل', 'موازنة', 'استنتاج صفة مع الدليل', 'توضيح صورة جميلة', 'علاقة البيتين أحدهما بالآخر']) }, poem: it.g === 'pwhy' }; });
    const got = await Promise.all(ask.map(async (a) => { try { const r = await arCall('arabic', [1, 2, 3].map(() => arPSpecOut(a.spec)), { passage: a.poem ? `بيتان للشاعر ${poem.who} (من كتاب الطالب):\n${vs}\nمعانيهما: ${poem.mean.map((x) => x.join(': ')).join('، ')}. ومن مضمونهما: ${poem.why[0][1]}` : txt }, p); return (r.items || []).filter((x) => x && (!x.kind || x.kind === 'qa') && x.q); } catch { return null; } }));
    const cand = []; const fail = [];
    todo.forEach((z, k) => { const it = z[0].items[z[1]]; const o = azOrd(it.pa || 0); let c = null; for (const v of got[k] || []) { if (c) break; const q1 = (it.g === 'pwhy' ? (x) => x : azPlainT)(arT(v.q || v.s || '')); const an = azPlainT(arT(v.answer || ''));
      if (q1 && an && an.length < 420) {
        if (it.g === 'disc') { const m = /[«"“']([^»"”']{18,170})[»"”']/.exec(q1) || /قال أحدهم\s*[:،]\s*([^.؟«»"]{18,150})[.؟]/.exec(q1); if (m && an.length > 60) c = { ...it, s: `قال أحدهم: «${m[1].replace(/[.\s]+$/, '')}». ناقش هذا الرأي في ضوء الفقرة ${o}، مستدلًّا بسلوكين يبيّنان دور الفرد.`, answer: an }; }
        else if (it.g === 'strat') { if (it.sk === 'ask') { const w = an.replace(/[.«»؟]/g, '').trim(); const nw = w.split(' ').length; if (/؟/.test(q1) && !/\sو\S+.*\sو\S+/.test(w) && nw >= 2 && nw <= 9 && /^(ال|أ|دور|أثر|سبب|صفات|خطوات|طرق|فوائد|نتائج|إجراءات|مظاهر|واجب)/.test(w)) c = { ...it, s: `اقرأ الفقرة ${o}، ثم صُغ سؤالًا تساعد إجابته على تحديد ${w}.`, answer: `مثل: ${q1} (ويُقبل كل سؤال صحيح الصياغة يحقق المطلوب)` }; } else c = { ...it, answer: `مثل: ${an}` }; }
        else if (!/الفقرة|النص القرائي|المعطي|المعطا/.test(q1) && q1.length < 200) c = { ...it, s: q1, answer: an };
      }
      } if (c) cand.push({ z, c }); else fail.push(z); });
    const jd = async (l, ps) => { if (!l.length) return; const b = await azJudge(p, l.map((x) => x.c), ps); l.forEach((x, k) => { if (b[k]) fail.push(x.z); else x.z[0].items[x.z[1]] = { ...x.c, ai: 1 }; }); };
    await Promise.all([jd(cand.filter((x) => x.c.g !== 'pwhy'), txt), jd(cand.filter((x) => x.c.g === 'pwhy'), vs)]); todo = fail;
  }
}
const AZ_TXT = 'النص لطلاب الثالث المتوسط (١٥ سنة): مقال معرفي رصين من خمس فقرات بالضبط، وكل فقرة ثلاث جمل أو أربع مترابطة طولها ٤٥ كلمة تقريبًا (والمجموع ٢٢٠ كلمة أو أكثر). اكتبه بلا تشكيل كما في الصحف والكتب، ولا تكتبه كنصوص الأطفال. الفقرة الأولى تمهيد يبيّن أهمية الموضوع في الحياة اليومية، والثانية جهود ومن يقوم بها، والثالثة تكامل أدوار المجتمع، والرابعة مشكلة أو خطر وأسبابه، والخامسة إجراءات عملية محددة يفعلها الفرد وخاتمة. في كل فقرة أفكار محددة وأسباب ونتائج، لا عبارات وعظية عامة ولا تكرار. لا شخصيات ولا قصة، ولا إحصاءات أو أسماء أو وقائع محددة، ولا آيات أو أحاديث.';
const AZ_ASK = 'أسئلة لطلاب الثالث المتوسط. اجعل المشتتات قريبة من ألفاظ النص ومعقولة لمن قرأه سريعًا، لكنها تخالفه في موضع محدد، ومن جنس الإجابة وفي مثل طولها؛ لا مشتت مضحك أو بدهي البطلان، ولا تكن الإجابة الصحيحة أطول الخيارات. اكتب بلا تشكيل. لا تنقل الإجابة من النص حرفيًا إذا ظهرت ألفاظها في السؤال، ولا تسأل السؤال نفسه مرتين. مثال للجودة المطلوبة: «كيف يسهم الأمن في التنمية؟» الصحيح: يتيح توجيه القدرات إلى العمل. والمشتتات: يقلّل حاجة المؤسسات إلى التخطيط، يحصر مسؤولية الإنتاج في الجهات الحكومية، يجعل استمرار الخدمات دليلًا على اكتمال التنمية. ومن المرفوض: «يحملون أضواء كاشفة»، «يبنون أسوارًا عالية»، «يخرجونهم بالقوة».';
const azPlainT = (s) => String(s || '').normalize('NFC').replace(/[\u064C-\u0650\u0652]/g, '').replace(/ا\u064B/g, '\u064Bا').replace(/(^|[\s:(])['"“‘]([^'"“”‘’]{2,160})['"”’]/g, '$1«$2»').replace(/\u064B(?!\s|[.،؛:؟!»)]|$|ا)/g, '');
const azW = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;
const azKeyQ = (s) => { const m = /«([^»]+)»/.exec(s); return AZ.bare(m ? m[1] : s); }; // سؤالان عن العبارة نفسها سؤال واحد
async function azText(p, pt, avoid) {
  const pool = ARZ_TOPIC.filter((t) => !(avoid || []).some((a) => String(a).includes(t.split(' ')[0]))); const th = shuffle(pool.length ? pool : ARZ_TOPIC); let best = null;
  const clean = (d) => { const ps = (d.paragraphs || []).map((x) => azPlainT(arT(x)).replace(/^[(（]?[\d٠-٩]+[)）]?\s*[-.–)]?\s*/, '')).filter(Boolean); return { title: azPlainT(arPT(d.title)), ps, n: ps.reduce((a, x) => a + azW(x), 0) }; };
  const good = (x) => x.ps.length === 5 && x.n >= 150 && x.n <= 330 && x.ps.every((y) => azW(y) >= 24);
  for (let k = 0; k < 2 && !best; k++) {
    const got = (await Promise.all([0, 1, 2].map(async (i) => { try { const r = await arCall('arabic_read', [{ ...arSpecOut(pt.items[0]) }], { theme: `${th[(k * 3 + i) % th.length]} (مقال من خمس فقرات طويلة، ٢٢٠ كلمة فأكثر، بلا تشكيل)`, nq: 1, nopts: 4, avoid, curr: AZ_TXT, scenes: [], names: [] }, p); return clean(r.data || {}); } catch { return null; } }))).filter((x) => x && good(x)).sort((a, b) => b.n - a.n);
    const chk = async (l) => { const r = await arCall('arabic_review', l.map(() => arSpecOut(pt.items[0])), { diff: '', review: l.map((y) => `[تدقيق فقرة من نص قراءة، وليست سؤالًا] ${y} — ok=true إن خلت من أي خطأ إملائي أو نحوي أو طباعي أو كلمة مبتورة أو معلومة خاطئة. تركُ التشكيل ليس خطأ، والأسلوب المألوف في الصحف مقبول، ولا يُطلب سؤال ولا إجابة`) }, p); return l.filter((_, i) => ((r.items || [])[i] || {}).ok !== true); };
    for (const x of got) { try { let l = await chk(x.ps); if (l.length && l.length < 3) l = await chk(l); if (!l.length) { best = x; break; } } catch { /* النص التالي */ } } // الفقرة المعترَض عليها تُفحص مرة ثانية، فإن أكّد المدقق العيب رُفض النص
  }
  if (!best) { const av = (avoid || []).map(String); const f = ARZ_TEXT.filter((x) => !av.some((a) => a.includes(x.t))); const x = AZ.rp(f.length ? f : ARZ_TEXT); best = { title: x.t, ps: x.p }; }
  pt.title = best.title; pt.paras = best.ps.slice(); pt.book = false;
  const txt = [pt.title, ...pt.paras.map((x, i) => `(الفقرة ${azOrd(i)}) ${x}`)].join('\n').slice(0, 2990);
  // مجموعتان مستقلتان من الأسئلة، ثم مدقق جودة يختار لكل موضع أصلح السؤالين
  const norm = (m, sp) => { const c = arNorm(m && { ...m, q: azPlainT(m.q), options: (m.options || []).map((o) => azPlainT(o).replace(/[.\s]+$/, '')), answer: azPlainT(m.answer).replace(/[.\s]+$/, '') }, sp); return c; };
  const got = pt.items.map(() => null); const stems = []; const back = [];
  for (let k = 0; k < 2; k++) {
  const at = pt.items.map((_, j) => j).filter((j) => !got[j]); if (!at.length) break; const sl = at.map((j) => pt.items[j]);
  const sets = (await Promise.all([0, 1].map(async () => { try { const r = await arCall('arabic_read', sl.map(arSpecOut), { passage: txt, nq: sl.length, nopts: 4, avoid: [...(avoid || []), ...Object.values(got).filter(Boolean).map((x) => x.stem), ...back.map((x) => x.c.stem)].slice(-60), curr: AZ_ASK, scenes: [] }, p); return ((r.data || {}).mcq || []); } catch { return []; } }))).filter((x) => x.length);
  const C = sl.flatMap((sp, n) => sets.map((x) => ({ j: at[n], c: norm(x[n], sp) }))).filter((x) => x.c && !x.c.warn && x.c.stem);
  const sc = await Promise.all([azJudge(p, C.map((x) => x.c), txt), (async () => { const out = Array(C.length).fill(1); await Promise.all([0, 7, 14].map(async (i) => { const part = C.slice(i, i + 7); if (!part.length) return; try { const r = await arCall('arabic_review', part.map((x) => arSpecOut(x.c)), { diff: '', passage: txt, review: part.map((x) => `[جودة سؤال فهم] ${x.c.stem} | ${x.c.options.map((o, k) => `${MLET[k]}) ${o}`).join(' ، ')} | الصحيح: ${x.c.options[x.c.ans]} — ok=true إن تحقق كل ما يلي: المعلومة في الفقرة المذكورة في السؤال نفسها لا في غيرها، والإجابة ليست مجرد إعادة لألفاظ العبارة، وثلاثة المشتتات معقولة قريبة من النص يحتاج ردّها إلى قراءته، وليس فيها ما هو بدهي البطلان أو نفي ساذج للنص`) }, p); part.forEach((_, k) => { out[i + k] = ((r.items || [])[k] || {}).ok === true ? 0 : 1; }); } catch { /* الحكم اللغوي يكفي */ } })); return out; })()]);
  C.forEach((x, i) => { const w = azKeyQ(x.c.stem); const v = (sc[0][i] ? 2 : 0) + sc[1][i]; if (v) back.push({ ...x, v }); else if (!got[x.j] && !stems.some((z) => z.includes(w) || w.includes(z))) { got[x.j] = x.c; stems.push(w); } });
  }
  back.sort((a, b) => a.v - b.v).forEach((x) => { const w = azKeyQ(x.c.stem); if (!got[x.j] && !stems.some((z) => z.includes(w) || w.includes(z))) { got[x.j] = x.c; stems.push(w); } });
  if (got.every((x) => !x)) throw new Error('تعذّر توليد أسئلة النص');
  pt.items = pt.items.map((sp, j) => got[j] || { ...arNorm(null, sp), warn: true });
}
const azUsed = (skip) => new Set(FORMS.filter((f) => isArF(f) && f !== skip && arX(f.meta)).flatMap((f) => [...arItems(f).map((x) => x.ek), ...f.ar.Q.flatMap((q) => q.parts.map((pt) => pt.poem && pt.poem.key))]).filter(Boolean));
async function azRun(ex, avoid, onProg) {
  const p = ex.meta; const Q = ex.ar.Q; const st = { aread: '', alang: '', aext: '', areview: '' }; const errors = []; const up = (k, v) => { st[k] = v; onProg && onProg(st); }; up('aread', ''); arbReset();
  const used = avoid ? azUsed(ex) : new Set(); const [rd, dq, pm] = Q[0].parts; pm.poem = azPoem(used); const cs = (qs) => qs.flatMap((q) => q.parts.filter((x) => x.kind === 'ct').flatMap((pt) => pt.items.map((_, j) => [pt, j])));
  const lang = [...cs(Q.slice(1))].filter(([pt, j]) => pt.items[j].comp !== 'hand'); const hand = cs(Q.slice(1)).filter(([pt, j]) => pt.items[j].comp === 'hand'); const av = [...((avoid && avoid.read) || []), ...divCur().titles.slice(0, 20)];
  await Promise.all([
    (async () => { try { await azText(p, rd, av); up('aread', 'ok'); } catch (e) { errors.push(e.message); if (!(rd.paras || []).length) { const x = AZ.rp(ARZ_TEXT); rd.title = x.t; rd.paras = x.p.slice(); } up('aread', 'err'); }
      try { await Promise.all([azReadQs(p, rd, [[dq, 0], [dq, 1], [pm, 0], [pm, 1]], pm.poem), arReview(ex, p)]); } catch (e) { errors.push(e.message); } })(),
    (async () => { try { await azFill(p, lang, used, () => up('areview', 'rev')); up('alang', 'ok'); } catch (e) { errors.push(e.message); up('alang', 'err'); } })(),
    (async () => { try { await azFill(p, hand, used); up('aext', 'ok'); } catch (e) { errors.push(e.message); up('aext', 'err'); } })(),
  ]);
  up('areview', 'ok'); return errors;
}
async function azRegen(pt, idx) {
  const p = EXAM.meta; const Q = EXAM.ar.Q; const rd = Q[0].parts.find((x) => x.kind === 'read'); const sl = (idx == null ? pt.items.map((_, i) => i) : [idx]).map((i) => [pt, i]);
  if (/^(disc|strat|pmean|pwhy)$/.test((pt.items[sl[0][1]] || {}).g)) { const pp = Q[0].parts.find((x) => x.poem); if (idx == null && pt.poem) pt.poem = azPoem(new Set([pt.poem.key, ...azUsed(EXAM)])); await azReadQs(p, rd, sl, (pt.poem || (pp && pp.poem))); return; }
  const used = azUsed(null); const old = sl.map(([a, i]) => a.items[i].src); await azFill(p, sl, used); void old;
}
// ----- الورقة: وصف واحد للصفحات يُرسم منه HTML وWord معًا -----
const AZ_L = ['أ', 'ب', 'ج', 'د', 'هـ', 'و'];
const azSum = (l) => Math.round(l.reduce((a, x) => a + (+x.mk || 0), 0) * 100) / 100;
function azItems(items, B, ka, o = {}) {
  let n = 0; let gh = null;
  items.forEach((it, i) => {
    let lead = ''; let sub = false;
    if (o.bul) lead = '•'; else if (it.gh) { if (it.gh !== gh) { n++; B.push({ t: 'row', lead: `${ARD(n)}-`, h: it.gh, b: 1, keep: 1 }); } lead = '•'; sub = true; } else { n++; lead = `${ARD(n)}-`; }
    const first = it.gh !== gh; gh = it.gh || null;
    if (it.z === 'match') { if (!first) return; const rows = []; for (let k = i; k < items.length && items[k].z === 'match' && items[k].gh === it.gh; k++) rows.push(items[k]); B.push({ t: 'match', rows, cb: it.cb || [] }); return; }
    if (it.kind === 'mcq') { B.push({ t: 'row', lead, h: it.stem, sub, keep: 1 }); B.push({ t: 'opts', it }); return; }
    if (it.kind === 'hand') { B.push({ t: 'row', lead, h: it.gh2 || 'اكتب العبارة الآتية بخط الرقعة:', sub, keep: 1 }); B.push({ t: 'copy', s: it.s }); B.push({ t: 'dots', n: 2, big: 1 }); return; }
    const s = String(it.s || ''); const ins = it.ins || '';
    if (it.z === 'fill') { B.push({ t: 'row', lead, h: '«' + (ka ? s.replace(/\.{6,}/, `\u0001${it.answer}\u0002`) : s) + '»', ins, sub, fill: 1 }); return; }
    if (it.top) B.push({ t: 'row', lead, h: it.top, b: 1, keep: 1 });
    B.push({ t: 'row', lead: it.top ? '' : lead, h: it.raw ? s : `«${s}»`, ins: it.br || it.z === 'cmp' ? '' : ins, br: it.br || it.z === 'cmp' ? ins : '', sub, keep: 1 });
    if (it.z === 'two') B.push({ t: 'two', lb: it.lb || ['الصواب', 'التعليل'], a: [it.answer, it.answer2 || ''] }); else B.push({ t: 'dots', n: it.ln || 1, a: it.answer, short: it.short });
  });
}
// صيغة الطالبات: أفعال التعليمات خارج علامتي التنصيص فقط، فلا تمس الأمثلة
const AZ_FEM = [['اختر', 'اختاري'], ['أجب', 'أجيبي'], ['صوّب', 'صوّبي'], ['أعد', 'أعيدي'], ['اكتب', 'اكتبي'], ['اكتبها', 'اكتبيها'], ['صِل', 'صِلي'], ['صل', 'صلي'], ['اربط', 'اربطي'], ['غيّر', 'غيّري'], ['كوّن', 'كوّني'], ['اضبط', 'اضبطي'], ['علّل', 'علّلي'], ['حوّل', 'حوّلي'], ['أعرب', 'أعربي'], ['بيّن', 'بيّني'], ['وازن', 'وازني'], ['قارن', 'قارني'], ['صُغ', 'صوغي'], ['ضعه', 'ضعيه'], ['املأ', 'املئي'], ['استبدل', 'استبدلي'], ['عبّر', 'عبّري'], ['ناقش', 'ناقشي'], ['اقرأ', 'اقرئي'], ['لخّص', 'لخّصي'], ['فسّر', 'فسّري'], ['وضّح', 'وضّحي'], ['استدل', 'استدلّي'], ['مستدلًّا', 'مستدلّةً'], ['معلّلًا', 'معلّلةً'], ['مستخدمًا', 'مستخدمةً'], ['محوّلًا', 'محوّلةً'], ['متقيدًا', 'متقيدةً'], ['مراعيًا', 'مراعيةً'], ['مصوّبًا', 'مصوّبةً'], ['مستندًا', 'مستندةً'], ['كتب طالبٌ', 'كتبت طالبةٌ'], ['أضاف', 'أضافت'], ['أنزل', 'أنزلت'], ['رسم الميم', 'رسمت الميم']].map(([a, b]) => [new RegExp('(^|[\\s(]|(?:^|[\\s(])و)' + a + '(?=[\\s:،.]|$)', 'g'), '$1' + b]);
const azFem = (s) => String(s).split(/(«[^»]*»)/).map((x, i) => (i % 2 ? x : AZ_FEM.reduce((t, [a, b]) => (a.source.includes('رسم الميم') ? t.replace(/، ورسم الميم/g, '، ورسمت الميم') : t.replace(a, b)), x))).join('');
function azBlocks(ka) {
  const Q = EXAM.ar.Q; const B = [];
  Q.forEach((q, qi) => {
    if (qi === 1) B.push({ t: 'page' });
    if (qi !== 2) B.push({ t: 'qh', i: qi, h: q.skill, mk: q.mk });
    if (!qi) {
      const [rd, dq, pm] = q.parts; B.push({ t: 'sec', h: '(أ) النص القرائي' }); (rd.paras || []).forEach((x, i) => B.push({ t: 'para', n: i + 1, h: x })); B.push({ t: 'page' });
      B.push({ t: 'lead', h: 'بعد قراءة النص السابق قراءة متعمقة، أجب عن الأسئلة الآتية:' }); B.push({ t: 'sec', h: '(١) اختر الإجابة الصحيحة من بين الإجابات التالية:', mk: azSum([...rd.items, ...((dq && dq.items) || [])]) }); azItems(rd.items.map((x) => ({ ...x, kind: 'mcq', gh: '' })), B, ka, { bul: 1 });
      ((dq && dq.items) || []).forEach((it, i) => { if (i) B.push({ t: 'hr' }); azItems([it], B, ka, { bul: 1 }); });
      if (pm) { B.push({ t: 'hr' }); B.push({ t: 'sec', h: '(٢) النص الشعري', mk: azSum(pm.items) }); if (pm.poem) B.push({ t: 'poem', p: pm.poem }); azItems(pm.items, B, ka); }
      return;
    }
    if (qi === 2) B.push({ t: 'qh', i: qi, h: q.skill, mk: q.mk });
    q.parts.forEach((pt, pi) => {
      if (pi) B.push({ t: 'hr' }); B.push({ t: 'sec', h: `(${AZ_L[pi]}) ${pt.head}`, mk: azSum(pt.items) });
      const cls = qi === 1 && pi === 2; if (!cls) { azItems(pt.items, B, ka, { bul: pt.items.every((x) => x.comp === 'hand') }); return; }
      const T = []; azItems(pt.items, T, ka); const c = T.findIndex((x, k) => k && x.t === 'row' && !x.sub && T[k].lead !== '١-'); if (c > 0) B.push(...T.slice(0, c), { t: 'page' }, ...T.slice(c)); else B.push(...T);
    });
  });
  B.push({ t: 'end' }); if (EXAM.meta.gender === 'f') B.forEach((b) => { if (b.t === 'row' || b.t === 'lead' || b.t === 'sec') ['h', 'ins', 'br'].forEach((k) => { if (b[k]) b[k] = azFem(b[k]); }); }); return B;
}
const azU = (s) => escU(s).replace(/\u0001/g, '<b class="azk">').replace(/\u0002/g, '</b>').replace(/\.{6,}/g, '<span class="azf"></span>');
const azCols = (it) => { const m = Math.max(...it.options.map((o) => AZ.bare(o).length)); return m <= 15 ? 4 : 2; };
const azQH = (b) => `<table class="ctqh"><tr><td class="t" rowspan="2">السؤال ${AR_ORDS[b.i]}: ${esc(b.h)}</td><td class="d" rowspan="2">درجة السؤال ${AR_ORDS[b.i]}</td><td class="m"></td></tr><tr><td class="m">${ARD(b.mk)}</td></tr></table>`;
function azBody(ka) {
  const m = EXAM.meta; const D = (n, c = '') => `<div class="azd${c}"></div>`.repeat(n); let h = `<div class="ctw${ka ? ' ka' : ''}">${ctHeaderHTML(m, ka)}<div class="azw azp" data-p="1">`;
  azBlocks(ka).forEach((b) => {
    if (b.t === 'page') { h += ka ? '</div><div class="azw azp">' : '</div><div class="keypage pgb"></div><div class="azw azp">'; return; }
    if (b.t === 'qh') h += azQH(b);
    else if (b.t === 'sec') h += `<div class="azs keep">${b.mk ? `<table class="azm"><tr><td></td></tr><tr><td>${ARD(b.mk).replace('.', '٫')}</td></tr></table>` : ''}<b>${esc(b.h)}</b></div>`;
    else if (b.t === 'lead') h += `<div class="azl"><u>${esc(b.h)}</u></div>`;
    else if (b.t === 'para') h += `<p class="azt keep"><b>${ARD(b.n)}</b> ${esc(b.h)}</p>`;
    else if (b.t === 'hr') h += '<div class="azh"></div>';
    else if (b.t === 'row') h += `<div class="azi keep${b.sub ? ' azsb' : ''}${b.b ? ' b' : ''}"><span class="ld">${b.lead}</span><div>${azU(b.h)}${b.ins ? ` <span class="in">(${esc(b.ins)}).</span>` : ''}${b.br ? `<div>${esc(b.br)}</div>` : ''}</div></div>`;
    else if (b.t === 'opts') { const n = azCols(b.it); const c = b.it.options.map((o, j) => `<td class="${ka && b.it.ans === j ? 'azy' : ''}">${MLET[j]}- <span>${esc(o)}</span></td>`); h += `<table class="azo keep">${n === 4 ? `<tr>${c.join('')}</tr>` : `<tr>${c[0]}${c[1]}</tr><tr>${c[2]}${c[3]}</tr>`}</table>`; }
    else if (b.t === 'match') { const R = b.cb.length || 1; const N = b.rows.length; h += `<table class="azg keep"><tr><th style="width:5%">م</th><th style="width:52%">العمود (أ)</th><th style="width:14%">الاختيار</th><th>العمود (ب)</th></tr>${b.cb.map((c, i) => { const r = b.rows[i]; const sp = i === N - 1 ? R - N + 1 : 1; const k = b.rows.findIndex((x) => x.answer === c); return `<tr>${r ? `<td rowspan="${sp}">${ARD(i + 1)}</td><td rowspan="${sp}">${esc(r.s)}</td>` : ''}<td>${ka && k >= 0 ? `<b class="azk">${ARD(k + 1)}</b>` : ''}</td><td>${esc(c)}</td></tr>`; }).join('')}</table>`; }
    else if (b.t === 'two') h += `<div class="az2 keep">${b.lb.map((l, i) => `<span class="${i ? 'w' : ''}">${l}: ${ka ? `<b class="azk">${esc(b.a[i])}</b>` : '<i></i>'}</span>`).join('')}</div>`;
    else if (b.t === 'poem') h += `<table class="azq keep">${b.p.b.map((x, i) => `<tr><td class="w">${i ? '' : 'قال الشاعر:'}</td><td>${esc(x[0])}</td><td>${esc(x[1])}</td></tr>`).join('')}</table>`;
    else if (b.t === 'copy') h += `<div class="azc keep">${esc(b.s)}.</div>`;
    else if (b.t === 'dots') h += ka ? (b.a ? `<div class="azka"><b class="azk">${esc(b.a)}</b></div>` : '') : D(b.n, (b.short ? ' sh' : '') + (b.big ? ' bg' : ''));
    else if (b.t === 'end') h += '<div class="aze">انتهت الأسئلة<br>مع تمنياتنا لكم بالتوفيق والنجاح</div>';
  });
  return `${h}</div>${ka ? arReference() : ''}</div>`;
}
// كل صفحة تملأ ورقتها: تتسع المسافات أو تضيق، ثم يصغر الخط قليلًا عند الحاجة
function azFit(root, pageH) {
  root.querySelectorAll('.ctw:not(.ka) .azp, .ecw.ka .azp:not([data-p])').forEach((p) => {
    const w = p.closest('.ctw'); const top = p.dataset.p && !w.querySelector('.covpg') ? p.getBoundingClientRect().top - w.getBoundingClientRect().top : 0; const av = pageH - top - 14; const H = () => p.getBoundingClientRect().height; const set = (g, f) => { p.style.setProperty('--g', g); p.style.fontSize = f + 'pt'; };
    let lo = 0; let hi = 2.6; let f = 12; set(lo, f); while (H() > av && f > 8.5) { f -= 0.25; set(lo, f); } if (H() > av) return; set(hi, f); if (H() <= av) return;
    for (let k = 0; k < 9; k++) { const g = (lo + hi) / 2; set(g, f); if (H() <= av) lo = g; else hi = g; } set(lo, f);
  });
}
{ const st = document.createElement('style'); st.textContent = `
.msheet .azw{--g:.6;font-size:12pt;line-height:calc(1.32em + var(--g)*.2em);text-align:right}
.msheet .azw::after{content:'';display:table;clear:both}
.msheet .azw .azs{margin:calc(.15em + var(--g)*.45em) 0 calc(var(--g)*.25em)}.msheet .azw .azl{font-weight:700;margin:.2em 0}
.msheet .azw table.azm{float:left;width:62px;border-collapse:collapse;margin:0 6px 2px 0}.msheet .azw table.azm td{border:1.3px solid #000;height:21px;text-align:center;font-weight:700;font-size:10.5pt;line-height:1.2;padding:0}
.msheet .azw p.azt{margin:0 0 calc(.3em + var(--g)*.9em);text-align:justify;line-height:calc(1.5em + var(--g)*.35em)}
.msheet .azw .azh{border-top:1.5px solid #000;margin:calc(.25em + var(--g)*.45em) 0 0;clear:both}
.msheet .azw .azi{display:flex;gap:7px;margin:calc(.08em + var(--g)*.42em) 0 0 72px}.msheet .azw .azi .ld{flex:0 0 1.3em;font-weight:700}.msheet .azw .azi.azsb{padding-right:1.2em}.msheet .azw+.keypage+.azw{padding-top:5px}.msheet .azw table.ctqh td.d{width:19%;white-space:nowrap;font-size:10.5pt}.msheet .ctw table.cth.nm td.k{white-space:nowrap}.msheet .azw .azi.b{font-weight:700}.msheet .azw .azi .in{margin-right:1.1em}
.msheet .azw table.azo{width:calc(100% - 2.4em - 72px);margin:calc(var(--g)*.16em) 2.4em 0 72px;border-collapse:collapse;table-layout:fixed}.msheet .azw table.azo td{border:0!important;padding:calc(var(--g)*.1em) 4px;vertical-align:top;line-height:1.35;text-align:right}
.msheet .azw td.azy span{color:#c00;font-weight:700;border:1.4px solid #c00;border-radius:4px;padding:0 5px}.msheet .azk{color:#c00;font-weight:700}.msheet .azw .azka{padding:2px 2.2em 2px 72px}
.msheet .azw .azd{height:calc(1.15em + var(--g)*.75em);border-bottom:1.6px dotted #222;margin:0 1.9em 0 72px}.msheet .azw .azd.sh{width:32%;margin-left:auto}.msheet .azw .azd.bg{height:calc(1.5em + var(--g)*1.1em)}
.msheet .azw .az2{display:flex;gap:18px;margin:calc(.15em + var(--g)*.45em) 1.9em 0 0}.msheet .azw .az2 span{flex:1;display:flex;gap:5px;align-items:flex-end}.msheet .azw .az2 span.w{flex:2}.msheet .azw .az2 i{flex:1;border-bottom:1.6px dotted #222;margin-bottom:.3em}
.msheet .azw .azf{display:inline-block;width:6.2em;border-bottom:1.6px dotted #222;margin:0 3px}
.msheet .azw table.azg{width:calc(100% - 100px);margin:calc(.25em + var(--g)*.3em) 1.9em 0 72px;border-collapse:collapse}.msheet .azw table.azg td,.msheet .azw table.azg th{border:1.2px solid #000;text-align:center;padding:calc(1px + var(--g)*2px) 5px;font-weight:400}.msheet .azw table.azg th{font-weight:700}
.msheet .azw table.azq{width:calc(100% - 80px);margin:calc(.2em + var(--g)*.3em) 0 0 80px;border-collapse:collapse}.msheet .azw table.azq td{border:0!important;text-align:center;font-weight:700;padding:calc(1px + var(--g)*2.5px) 4px}.msheet .azw table.azq td.w{width:17%;text-align:right;white-space:nowrap}
.msheet .azw .azc{text-align:center;font-weight:700;font-size:1.1em;margin:calc(.2em + var(--g)*.3em) 0 0}.msheet .azw .aze{text-align:center;font-weight:700;margin:calc(.5em + var(--g)*.5em) 0 0;line-height:1.5}`; document.head.appendChild(st); }
// زر النموذج يظهر للثالث المتوسط في الفصل الأول والاختبار النهائي فقط، وزمنه ساعة ونصف كما في الورقة الرسمية
function arxUI() {
  const mb = $('amodel'); const x = mb && mb.querySelector('[data-v=X]'); if (!x) return; const p = prefs(); const ok = p.subject === 'ar' && arXok(p); x.hidden = !ok;
  if (!ok && x.classList.contains('on') && p.subject === 'ar') { mb.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.v === 'A')); savePrefs(); }
  const t = $('time'); if (!t || p.subject !== 'ar') return; const on = ok && x.classList.contains('on'); const v = t.value.trim(); if (on && v === 'ساعتان') { t.value = 'ساعة ونصف'; savePrefs(); } else if (!on && v === 'ساعة ونصف' && arxUI.on) { t.value = 'ساعتان'; savePrefs(); } arxUI.on = on;
}
// ----- Word -----
function azDocx(D, ka, k, X) {
  const { T, P, Cc, Tb, R, gap, CEN, NONE, sb } = X; const Z = 23; const RTL = D.TabStopType; const tw = 10400;
  const rn = (s, o = {}) => String(s ?? '').split(/(<u>.*?<\/u>|\u0001.*?\u0002)/).filter(Boolean).map((x) => (/^<u>/.test(x) ? new D.TextRun({ text: x.slice(3, -4), font: 'Arial', size: o.size || Z, sizeComplexScript: o.size || Z, bold: o.b, boldComplexScript: o.b, underline: { type: 'single' }, rightToLeft: true }) : x[0] === '\u0001' ? T(x.slice(1, -1), { size: o.size || Z, b: true, red: true }) : T(x, { size: Z, ...o })));
  const pa = (ch, o = {}) => new D.Paragraph({ bidirectional: true, alignment: o.align || D.AlignmentType.RIGHT, keepNext: !!o.keep, keepLines: true, spacing: { before: o.before ?? 50, after: o.after ?? 0, line: o.line }, indent: { start: o.ind || 0, hanging: o.hang || 0, end: o.end || 0 }, tabStops: o.tabs, children: ch });
  const dots = (n, w = tw, bf = 150) => Array.from({ length: n }, () => pa([new D.TextRun({ children: [new D.Tab()], size: 20, font: 'Arial' })], { before: bf, tabs: [{ type: RTL.RIGHT, position: w, leader: D.LeaderType.DOT }] }));
  azBlocks(ka).forEach((b) => {
    if (b.t === 'page') { k.push(ka ? gap(140) : { brk: 1 }); return; }
    if (b.t === 'qh') { k.push(gap(60)); k.push(Tb([6900, 1800, 1800], [R([Cc(P([T(`السؤال ${AR_ORDS[b.i]}: ${b.h}`, { b: true, size: 24 })], { after: 0, keep: true }), { rows: 2 }), Cc(P([T(`درجة السؤال ${AR_ORDS[b.i]}`, { b: true, size: 21 })], { align: CEN, after: 0 }), { rows: 2 }), Cc(P('', { after: 0 }))]), R([Cc(P([T(ARD(b.mk), { b: true, size: 21 })], { align: CEN, after: 0 }))])])); } else if (b.t === 'sec') {
      if (!b.mk) { k.push(pa(rn(b.h, { b: true }), { before: 80, after: 40, keep: 1 })); return; }
      const c = (t) => Cc(P([T(t, { b: true, size: 20 })], { align: CEN, after: 0 }), { pd: 10 }); k.push(new D.Paragraph({ spacing: { before: 0, after: 0, line: 60, lineRule: D.LineRuleType.EXACT }, children: [] })); k.push(Tb([9600, 900], [R([Cc(pa(rn(b.h, { b: true }), { before: 0, keep: 1 }), { rows: 2, borders: NONE }), c('')]), R([c(ARD(b.mk).replace('.', '٫'))])]));
    } else if (b.t === 'lead') k.push(pa([new D.TextRun({ text: b.h, font: 'Arial', size: 24, sizeComplexScript: 24, bold: true, boldComplexScript: true, underline: { type: 'single' }, rightToLeft: true })], { before: 40 }));
    else if (b.t === 'para') k.push(pa([T(ARD(b.n) + '  ', { b: true, size: Z }), T(b.h, { size: Z })], { align: D.AlignmentType.JUSTIFIED, after: 110, line: 320, before: 0 }));
    else if (b.t === 'hr') k.push(new D.Paragraph({ spacing: { before: 40, after: 60, line: 100, lineRule: D.LineRuleType.EXACT }, border: { bottom: { style: D.BorderStyle.SINGLE, size: 10, color: '000000', space: 1 } }, children: [] }));
    else if (b.t === 'row') { k.push(pa([...rn(b.lead ? b.lead + '  ' : '', { b: true }), ...rn(b.h, { b: !!b.b }), ...(b.ins ? rn(`     (${b.ins}).`) : [])], { ind: b.sub ? 560 : 320, hang: b.lead ? 320 : 0, keep: b.keep, before: 70 })); if (b.br) k.push(pa(rn(b.br), { ind: b.sub ? 560 : 320, keep: 1, before: 40 })); } else if (b.t === 'opts') {
      const n = azCols(b.it); const c = b.it.options.map((o, j) => { const ok = ka && b.it.ans === j; return Cc(P([T(`${MLET[j]}- `, { size: 22, b: ok, red: ok }), T(o, { size: 22, b: ok, red: ok })], { after: 0 }), { borders: NONE, pd: 8 }); }); k.push(Tb(n === 4 ? [2550, 2550, 2550, 2550] : [5150, 5150], n === 4 ? [R(c)] : [R([c[0], c[1]]), R([c[2], c[3]])]));
    } else if (b.t === 'match') { const c = (t, o = {}) => Cc(P([T(t, { size: 22, b: o.b, red: o.red })], { align: CEN, after: 0 }), { rows: o.rows, pd: 15 }); const N = b.rows.length; const L = b.cb.length; k.push(Tb([600, 5000, 1500, 2700], [R(['م', 'العمود (أ)', 'الاختيار', 'العمود (ب)'].map((t) => c(t, { b: true }))), ...b.cb.map((z, i) => { const r = b.rows[i]; const sp = i === N - 1 ? L - N + 1 : 1; const kx = b.rows.findIndex((x) => x.answer === z); return R([...(r ? [c(ARD(i + 1), { rows: sp > 1 ? sp : undefined }), c(r.s, { rows: sp > 1 ? sp : undefined })] : []), c(ka && kx >= 0 ? ARD(kx + 1) : '', { red: true, b: true }), c(z)]); })])); } else if (b.t === 'two') {
      if (ka) k.push(pa(b.lb.flatMap((l, i) => [T(`${l}: `, { size: Z }), T(b.a[i] + '     ', { size: Z, b: true, red: true })]), { ind: 320 }));
      else k.push(pa([T(b.lb[0] + ': ', { size: Z }), new D.TextRun({ children: [new D.Tab()], size: 20, font: 'Arial' }), T('  ' + b.lb[1] + ': ', { size: Z }), new D.TextRun({ children: [new D.Tab()], size: 20, font: 'Arial' })], { before: 110, ind: 320, tabs: [{ type: RTL.RIGHT, position: 3700, leader: D.LeaderType.DOT }, { type: RTL.RIGHT, position: tw, leader: D.LeaderType.DOT }] }));
    } else if (b.t === 'poem') { const c = (t, o = {}) => Cc(P([T(t, { b: true, size: 24 })], { align: o.r ? undefined : CEN, after: 0 }), { borders: NONE, pd: 25 }); k.push(Tb([1700, 4300, 4300], b.p.b.map((x, i) => R([c(i ? '' : 'قال الشاعر:', { r: 1 }), c(x[0]), c(x[1])])))); } else if (b.t === 'copy') k.push(pa(rn(b.s + '.', { b: true, size: 26 }), { align: CEN, before: 70, keep: 1 }));
    else if (b.t === 'dots') { if (ka) { if (b.a) k.push(pa(rn('\u0001' + b.a + '\u0002'), { ind: 320 })); } else k.push(...dots(b.n, b.short ? 3700 : tw, b.big ? 230 : 130)); } else if (b.t === 'end') { k.push(pa(rn('انتهت الأسئلة', { b: true }), { align: CEN, before: 160 })); k.push(pa(rn('مع تمنياتنا لكم بالتوفيق والنجاح', { b: true }), { align: CEN, before: 20 })); }
  });
  void sb;
}
function azDocxAll(D, ka, k, X) {
  const T = (t, o = {}) => new D.TextRun({ text: String(t ?? ''), font: 'Arial', size: o.size || 23, sizeComplexScript: o.size || 23, bold: o.b, boldComplexScript: o.b, color: o.red ? 'C00000' : undefined, rightToLeft: true });
  const Cc = (ch, o = {}) => new D.TableCell({ children: Array.isArray(ch) ? ch : [ch], columnSpan: o.span, rowSpan: o.rows, verticalAlign: D.VerticalAlign.CENTER, borders: o.borders || X.ALL, margins: { top: o.pd ?? 40, bottom: o.pd ?? 40, left: 80, right: 80 } });
  const P = (r, o = {}) => new D.Paragraph({ bidirectional: true, alignment: o.align || D.AlignmentType.RIGHT, keepNext: !!o.keep, keepLines: true, spacing: { before: o.before || 0, after: o.after ?? 60 }, children: Array.isArray(r) ? r : [T(r, o)] });
  const gap = (h = 120) => new D.Paragraph({ spacing: { before: 0, after: 0, line: h, lineRule: D.LineRuleType.EXACT }, children: [new D.TextRun({ text: '', size: 2 })] }); const Y = { ...X, T, P, Cc, gap }; if (coverAny() && !ka) { k.length = 0; coverDocx(D, k); } else ctHeadDocx(D, ka, k, Y); azDocx(D, ka, k, Y);
}

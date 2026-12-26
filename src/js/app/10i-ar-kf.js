// ============================================================
// الكفايات اللغوية: النحو والإملاء يبنيهما البرنامج من بنك الجمل (الإجابة محسومة فيه)،
// والقراءة والكتابة والتواصل وأعراف الكتابة من بنك الحقائق ثم يبتكر الذكاء الاصطناعي صياغتها وتُراجَع عليه (SCG)
// - تُقدَّم الجملة أو الفكرة التي لم يستعملها المعلم، ثم الأقل استعمالًا بين كل المعلمين (السجل المشترك)
// ============================================================
/*@@include data/kf_gram.js@@*/
/*@@include data/kf_gram_x.js@@*/
/*@@include data/kf_bank.js@@*/
/*@@include data/kf_bank_x.js@@*/
const kfKey = (p) => `${p.agrade}-${p.term}`;
const kfOn = (p) => !!p && arKG(p.agrade) && !!KF_B[kfKey(p)];
const KFB = (() => {
  const R = (a) => a[Math.floor(Math.random() * a.length)];
  const U = (s) => s.replace(/\{([^}]+)\}/, '<u>$1</u>'); const B = (s) => s.replace(/\{([^}]+)\}/, '($1)'); const W = (s) => (/\{([^}]+)\}/.exec(s) || [])[1] || '';
  const SG = { D: 'الضمة', F: 'الفتحة', K: 'الكسرة', A: 'الألف', Y: 'الياء', W: 'الواو', S: 'السكون', N: 'حذف النون', T: 'ثبوت النون', H: 'حذف حرف العلة' };
  const WH = { 2: 'لأنه مثنى', m: 'لأنه جمع مذكر سالم', f: 'لأنه جمع مؤنث سالم', 5: 'لأنه من الأفعال الخمسة', x: 'لأنه من الأسماء الخمسة', s: 'لأنه ممنوع من الصرف', l: 'لأنه معتل الآخر' };
  const sg = (c) => SG[c[0]] + (c[1] ? ' ' + WH[c[1]] : '');
  const ST = { م: ['مرفوع', 'رفع'], ن: ['منصوب', 'نصب'], ج: ['مجرور', 'جر'], ز: ['مجزوم', 'جزم'] };
  const SW = { م: ['D', 'A2', 'Wm', 'Wx'], ن: ['F', 'Ax', 'Y2', 'Ym', 'Kf'], ج: ['K', 'Y2', 'Ym', 'Yx', 'Fs'], ز: ['S', 'N5', 'Hl', 'F'] }; const SV = { م: ['D', 'T5', 'N5', 'S'], ن: ['F', 'N5', 'S', 'T5'], ز: ['S', 'N5', 'Hl', 'T5'] };
  const irab = (P, x) => { const [l, st] = P.L[x[1]]; const f = l === 'حال' ? 'ة' : ''; const w = ST[st]; return `${l}${l.includes(w[0]) ? '' : ' ' + w[0] + f}، وعلامة ${w[1]}${f ? 'ها' : 'ه'} ${f ? sg(x[2]).replace('لأنه ', 'لأنها ') : sg(x[2])}`; };
  const topics = (les) => { const l = KF_L.find(([re]) => re.test(les)); return l ? l[1] : []; };
  const ideasOf = {}; const ideas = (k) => ideasOf[k] || (ideasOf[k] = KF_B[k].map(([c, les, o], i) => ({ ...o, comp: c, les, g: `${k}.${i}`, q: (o.q || []).map((v) => [[v[0]], v[1], v[2]]) })));
  const lessonsOf = (p, c) => { const s = aspecOf(p); return s && s.comps[c] ? s.comps[c].lessons : []; };
  const onLes = (p, c, les) => lessonsOf(p, c).find((L) => L.n.startsWith(les));
  const ideasFor = (p, c) => ideas(kfKey(p)).filter((x) => x.comp === c && onLes(p, c, x.les));
  const E = (p) => KF_E[kfKey(p)] || { li: [], sq: [], cs: [] };
  // تصنيف قصير: [الدرس، الفئتان، كلمات الأولى، كلمات الثانية]
  const CL = [
    [/^الابتداء/, ['ناسخ فعلي', 'ناسخ حرفي'], ['كان', 'أصبح', 'ليس', 'صار', 'ظلّ', 'ما زال', 'أمسى'], ['إنّ', 'ليت', 'لعلّ', 'كأنّ', 'لكنّ', 'أنّ'], 'النواسخ الآتية إلى فعلية وحرفية'],
    [/^إعراب الفعل المضارع/, ['مرفوع', 'منصوب'], ['يكتبُ', 'يزرعون', 'تسمعين', 'يشرحُ', 'يلعبان', 'أقرأُ'], ['لن يتأخرَ', 'أن تجتهدوا', 'كي أنجحَ', 'لن تندمي', 'أن يسافرا', 'لن نهملَ'], 'الأفعال المضارعة الآتية إلى مرفوعة ومنصوبة'],
    [/^إعراب الفعل المضارع/, ['منصوب', 'مجزوم'], ['لن يتأخرَ', 'أن تجتهدوا', 'كي أنجحَ', 'لن تندمي', 'أن يسافرا', 'لن نهملَ'], ['لم يحضرْ', 'لا تسرفوا', 'لم يسعَ', 'لا ترمِ', 'لم يهملا', 'لا تتأخرْ'], 'الأفعال المضارعة الآتية إلى منصوبة ومجزومة'],
    [/^الفاعل ونائب/, ['مبني للمعلوم', 'مبني للمجهول'], ['كَتَبَ', 'شاهدَ', 'يَزرعُ', 'فَتَحَ', 'أكرمَ', 'يَحترمُ'], ['كُتِبَ', 'شُوهِدَ', 'يُزرَعُ', 'فُتِحَ', 'أُكرِمَ', 'يُحترَمُ'], 'الأفعال الآتية إلى مبنية للمعلوم ومبنية للمجهول'],
    [/^الممنوع من الصرف/, ['ممنوع من الصرف', 'مصروف'], ['عمر', 'صحراء', 'مساجد', 'إبراهيم', 'زينب', 'عصافير', 'أحمد'], ['كتاب', 'بيت', 'محمد', 'رجل', 'مدرسة', 'جبال', 'قلم'], 'الأسماء الآتية إلى ممنوعة من الصرف ومصروفة'],
    [/^المجرور بحرف الجر/, ['مجرور بالكسرة', 'مجرور بالياء'], ['في البيت', 'من الكتب', 'على الطالبات', 'بالصدق', 'إلى الميدان'], ['من أخيك', 'إلى القريتين', 'على العاملِين', 'بالقلمين', 'عن أبيك'], 'الأسماء المجرورة الآتية بحسب علامة جرها'],
    [/^المفعول فيه/, ['ظرف زمان', 'ظرف مكان'], ['صباحًا', 'ليلًا', 'مساءً', 'ساعةً', 'أسبوعًا'], ['فوقَ', 'تحتَ', 'أمامَ', 'خلفَ', 'بجانب'], 'الظروف الآتية إلى ظرف زمان وظرف مكان'],
    [/^المجرور بالإضافة/, ['تركيب إضافي', 'تركيب وصفي'], ['كتاب النحو', 'باب المدرسة', 'قلم أخي', 'ثوب حرير'], ['كتاب مفيد', 'المدرسة الكبيرة', 'قلم أسود', 'ثوب أبيض'], 'التراكيب الآتية إلى إضافية ووصفية'],
  ];
  // سجل الاستعمال: said داخل الاختبار، own للمعلم، all لكل المعلمين
  const mkS = (own, all) => ({ said: new Set(), own: own || {}, all: all || {}, ids: new Set(), idea: {}, form: {}, top: {} });
  const id = (t) => divHash('kf' + t);
  const cost = (S, t) => { const h = id(t); return (S.said.has(h) ? 1e6 : 0) + (S.own[h] || 0) * 1e3 + Math.min(900, (S.all[h] || [0])[0]) + Math.random() * 0.9; };
  const use = (S, ...ts) => ts.forEach((t) => { const h = id(t); S.said.add(h); S.ids.add(h); });
  const best = (S, l, f) => { let b = null; let bc = Infinity; l.forEach((x) => { const c = cost(S, f ? f(x) : x); if (c < bc) { bc = c; b = x; } }); return b; };
  const isNew = (S, t) => !S.said.has(id(t));
  const T4 = (s) => s.split('|');
  const Cbad = (c) => c[0].replace(/[()]/g, ''); const Cok = (c) => c[0].replace(/\([^)]*\)/, c[1]); const Cclean = (c) => !/وهو فعل|وفعله|والخطاب|أحدهما/.test(c[0]);
  const TR_X = { '،': ['؛', '-', '...'], '؛': ['،', '.', ':', '...'], '.': ['!', '...', '؛'], '!': ['.', '...'], ':': ['،', '-', '...'], '؟': ['...'] };
  const mName = (m) => { const x = KF_G.trq.M.find((y) => y[0] === m); return `${x[1]} (${m})`; };
  const Pn = (P) => P.N || 'إعراب الكلمة التي تحتها خط';
  // خيارات: الإجابة ومشتتاتها المختلفة عنها
  const opt = (o, a, d, n) => { const l = [...new Set(d)].filter((x) => x !== a); if (l.length < n - 1) return null; o.options = shuffle([a, ...shuffle(l).slice(0, n - 1)]); o.ans = o.options.indexOf(a); return o; };
  const FM = {
    mcq: {
      id(t, G, S, n) { const P = R(G.P || []); if (!P) return null; const rows = P.S ? P.S.map(T4) : P.Q.map(T4); const x = best(S, rows, (z) => z[0]); const q = `ما ${Pn(P)} في: «${U(x[0])}»؟`; const o = { stem: q, k: [x[0]] }; return P.S ? opt(o, P.L[x[1]][0], [...Object.values(P.L).map((z) => z[0]), ...(P.X || [])], n) : opt(o, x[1], x.slice(2), n); },
      sign(t, G, S, n) { const P = (G.P || [])[0]; if (!P || !P.S) return null; const l = P.S.map(T4).filter((x) => x[2] && P.L[x[1]][1]); if (!l.length) return null; const x = best(S, l, (z) => z[0]); const st = P.L[x[1]][1]; const nm = t === 'mud' ? SV : SW; if (!nm[st]) return null; return opt({ stem: `ما علامة ${ST[st][1]} ${t === 'mud' ? 'الفعل الذي تحته خط' : 'الكلمة التي تحتها خط'} في: «${U(x[0])}»؟`, k: [x[0]] }, sg(x[2]), nm[st].filter((c) => c !== x[2]).map(sg), n); },
      irab(t, G, S, n) { const P = (G.P || [])[0]; if (!P || !P.S) return null; const l = P.S.map(T4).filter((x) => x[2] && P.L[x[1]][1]); if (!l.length) return null; const x = best(S, l, (z) => z[0]); const st = P.L[x[1]][1]; const nm = t === 'mud' ? SV : SW; const w = nm[st].filter((c) => c !== x[2]).map((c) => irab(P, [0, x[1], c])); const w2 = Object.keys(P.L).filter((k) => k !== x[1] && P.L[k][1] === st).map((k) => irab(P, [0, k, x[2]])); return opt({ stem: `ما الإعراب الصحيح ${t === 'mud' ? 'للفعل الذي تحته خط' : 'للكلمة التي تحتها خط'} في: «${U(x[0])}»؟`, k: [x[0]] }, irab(P, x), [...shuffle(w).slice(0, w2.length ? 2 : 4), ...shuffle(w2).slice(0, 2)], n); },
      fill(t, G, S, n) { const l = (G.B || []).map(T4).filter((x) => x.length - 1 >= n); if (!l.length) return null; const x = best(S, l, (z) => z[0]); return opt({ stem: `أيُّ الكلمات الآتية تكمل الجملة إكمالًا صحيحًا: «${x[0].replace('____', '..........')}»؟`, k: [x[0]] }, x[1], x.slice(2), n); },
      err(t, G, S, n) { const l = (G.C || []).map(T4).filter(Cclean); if (l.length < n) return null; const x = best(S, l, (z) => z[0]); const d = shuffle(l.filter((z) => z !== x)).sort((a, b) => isNew(S, b[0]) - isNew(S, a[0])).slice(0, n - 1); return opt({ stem: `أيُّ الجمل الآتية تشتمل على خطأ ${G.sp ? 'إملائي' : 'نحوي'}؟`, k: [x[0], ...d.map((z) => z[0])] }, Cbad(x), d.map(Cok), n); },
      ok(t, G, S, n) { const l = (G.C || []).map(T4).filter(Cclean); if (l.length < n) return null; const x = best(S, l, (z) => z[0]); const d = shuffle(l.filter((z) => z !== x)).sort((a, b) => isNew(S, b[0]) - isNew(S, a[0])).slice(0, n - 1); return opt({ stem: `أيُّ الجمل الآتية ${G.sp ? 'صحيحة إملائيًا' : 'صحيحة نحويًا'}؟`, k: [x[0], ...d.map((z) => z[0])] }, Cok(x), d.map(Cbad), n); },
      rule(t, G, S, n) { if (G.F.length < n - 1) return null; const x = best(S, G.R); const d = shuffle(G.F).slice(0, n - 1); return opt({ stem: 'أيُّ العبارات الآتية صحيحة؟', k: [x, ...d.map((z) => z[0])] }, x, d.map((z) => z[0]), n); },
      mark(t, G, S, n) { if (!G.D) return null; const x = best(S, G.D.map(T4), (z) => z[0]); return opt({ stem: `ما علامة الترقيم المناسبة بين القوسين في: «${x[0]}»؟`, k: [x[0]] }, mName(x[1]), G.M.map((z) => z[0]).filter((z) => z !== x[1] && !TR_X[x[1]].includes(z) && z !== '«»').map(mName), n); },
      where(t, G, S, n) { if (!G.W) return null; const x = best(S, G.W, (z) => z[1]); const near = ['الشرطتان', 'القوسان']; const oth = G.W.filter((z) => z[0] !== x[0] && !(near.includes(z[0]) && near.includes(x[0]))); return Math.random() < 0.5 ? opt({ stem: `أين توضع ${x[0]}؟`, k: [x[1]] }, x[1], oth.map((z) => z[1]), n) : opt({ stem: `أيُّ علامات الترقيم الآتية توضع ${x[1]}؟`, k: [x[1]] }, x[0], oth.map((z) => z[0]), n); },
    },
    tf: {
      rule(t, G, S, n, want) { if (want) { const x = best(S, G.R); return { s: x, ans: true, fix: '', k: [x] }; } const x = best(S, G.F, (z) => z[0]); return { s: x[0], ans: false, fix: x[1], k: [x[0]] }; },
      say(t, G, S, n, want) { const P = R((G.P || []).filter((z) => z.S)); if (!P) return null; const x = best(S, P.S.map(T4), (z) => z[0]); const a = P.L[x[1]][0]; const w = R(Object.values(P.L).map((z) => z[0]).filter((z) => z !== a)); const v = want ? a : w; return { s: `${Pn(P)} في «${U(x[0])}»: ${v}.`, ans: want, fix: want ? '' : a, k: [x[0]] }; },
      word(t, G, S, n, want) { if (!G.C) return null; const x = best(S, G.C.map(T4), (z) => z[0]); return { s: `الكلمة التي بين القوسين في «${want ? x[0].replace(/\(([^)]*)\)/, `(${x[1]})`) : x[0]}» ${G.sp ? 'مكتوبة كتابة صحيحة' : 'صحيحة نحويًا'}.`, ans: want, fix: want ? '' : `${x[1]}؛ ${x[2]}`, k: [x[0]] }; },
      mark(t, G, S, n, want) { if (!G.D) return null; const x = best(S, G.D.map(T4), (z) => z[0]); const w = R(G.M.map((z) => z[0]).filter((z) => z !== x[1] && !TR_X[x[1]].includes(z) && z !== '«»')); return { s: `علامة الترقيم المناسبة بين القوسين في «${x[0]}» هي ${mName(want ? x[1] : w)}.`, ans: want, fix: want ? '' : mName(x[1]), k: [x[0]] }; },
    },
    do: {
      word(t, G, S) { if (!G.C) return null; const x = best(S, G.C.map(T4), (z) => z[0]); return { s: x[0] + (/[!؟.]$/.test(x[0]) ? '' : '.'), ins: '', answer: `${x[1]}؛ ${x[2]}`, k: [x[0]] }; },
      mark(t, G, S) { if (!G.D) return null; const x = best(S, G.D.map(T4), (z) => z[0]); return { s: x[0], ins: '', answer: `${mName(x[1])}؛ ${x[2]}`, k: [x[0]] }; },
    },
  };
  const LVF = { id: 'k', where: 'k', rule: 'k', sign: 'a', irab: 'a', fill: 'a', mark: 'a', err: 'r', ok: 'r', say: 'k', word: 'r' };
  const setObj = (o, p, c, les, lv) => { const L = onLes(p, c, les) || lessonsOf(p, c)[0]; o.lesson = L.n; o.lv = lv; o.obj = (L[lv] || L.k || [])[0] || L.n; return o; };
  // سؤال نحوي أو إملائي: الموضوع الأقل ورودًا في الاختبار ثم صورة سؤال لم تتكرر
  const nbsp = (o) => { ['stem', 's'].forEach((z) => { if (o[z]) o[z] = o[z].replace(/\( +\)/g, '(\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0)'); }); return o; };
  // بناء الفقرة نفسها من صفوف ألّفها الذكاء الاصطناعي واجتازت المراجعة (10j)
  const make = (kind, f, t, G, n, want) => { const o = FM[kind][f](t, G, mkS(), n, want); if (o) { delete o.k; nbsp(o); } return o; };
  function gram(it, p, S) {
    const kind = it.kind; const F = FM[kind]; if (!F) return null; const L = lessonsOf(p, it.comp).filter((l) => topics(l.n).length); if (!L.length) return null;
    let T = L.flatMap((l) => topics(l.n).map((t) => ({ l, t }))); if (kind === 'do') T = T.filter(({ t }) => (it.kf === 'punct' ? KF_G[t].D : KF_G[t].C)); if (!T.length) return null;
    const lesN = (l) => S.top['L' + l.n] || 0; T = shuffle(T).sort((a, b) => (S.top[a.t] || 0) - (S.top[b.t] || 0) || lesN(a.l) - lesN(b.l)); const n = it.nopts || 4; const want = it.want === 'true' ? true : it.want === 'false' ? false : null; let fb = null;
    for (const { l, t } of T) {
      const G = KF_G[t]; const w = want == null ? Math.random() < 0.5 : want;
      const fs = shuffle(Object.keys(F)).sort((a, b) => (S.form[kind + a] || 0) * (a === 'rule' ? 2 : 1) - (S.form[kind + b] || 0) * (b === 'rule' ? 2 : 1));
      for (const f of fs) {
        const o = F[f](t, G, S, n, w); if (!o) continue; const dup = !isNew(S, o.k[0]); if (dup) { fb = fb || [o, l, t, f]; continue; }
        return done(o, l, t, f);
      }
    }
    return fb ? done(...fb) : null;
    function done(o, l, t, f) { use(S, ...o.k); const src = { t, f, k: o.k }; delete o.k; S.form[kind + f] = (S.form[kind + f] || 0) + 1; S.top[t] = (S.top[t] || 0) + 1; S.top['L' + l.n] = (S.top['L' + l.n] || 0) + 1; nbsp(o); // فراغ ثابت العرض لكتابة العلامة
      const y = { ...it, ...o, src, gen: 'build', bk: '', warn: false, why: '' }; return setObj(y, p, it.comp, l.n, LVF[f] || 'a'); }
  }
  // سؤال من فكرة في بنك الحقائق
  function idea(it, p, S) {
    if (it.kind !== 'mcq' && it.kind !== 'tf') return null; const l = ideasFor(p, it.comp); if (!l.length) return null; const n = it.nopts || 4; const want = it.want === 'true' ? true : it.want === 'false' ? false : null;
    const lesN = (x) => S.top['L' + x.les] || 0; const own = (x) => S.own[id('#' + x.g)] || 0;
    const ord = shuffle(l).sort((a, b) => (S.idea[a.g] || 0) - (S.idea[b.g] || 0) || lesN(a) - lesN(b) || own(a) - own(b)); let o = null; let x = null; let fb = null; let fx = null; let lv = 'k';
    for (x of ord) {
      const c = []; const y = x;
      if (it.kind === 'mcq') { x.q.forEach((q) => c.push([q[0][0], q[1], q[2], 'a'])); if (x.T && x.D) { const oth = ideas(kfKey(p)).filter((z) => z.T && z.D && z.g !== y.g && z.comp === y.comp && !z.T.includes(y.T) && !y.T.includes(z.T)); const same = oth.filter((z) => z.les === y.les); const src = same.length >= n - 1 ? same : oth; if (src.length >= n - 1) c.push([`ماذا يُسمى الآتي: «${x.D[0]}»؟`, x.T, src.map((z) => z.T), 'k'], [`ما المقصود بـ«${x.T}»؟`, x.D[0], src.map((z) => z.D[0]), 'k']); } const b = best(S, c, (z) => z[0]); if (!b) continue; o = opt({ stem: b[0], k: b[0] }, b[1], b[2], n); lv = b[3]; } else { const w = want == null ? Math.random() < 0.5 : want; if (w) { const s = best(S, x.t); o = { s, ans: true, fix: '', k: s }; } else { const s = best(S, x.f, (z) => z[0]); o = { s: s[0], ans: false, fix: s[1], k: s[0] }; } }
      if (!o) continue; if (isNew(S, o.k)) break; fb = fb || o; fx = fx || x; o = null;
    }
    if (!o) { o = fb; x = fx; } if (!o) return null; use(S, o.k, '#' + x.g); delete o.k; S.idea[x.g] = (S.idea[x.g] || 0) + 1; S.top['L' + x.les] = lesN(x) + 1;
    return setObj({ ...it, ...o, src: null, gen: 'build', bk: x.g, warn: false, why: '' }, p, x.comp, x.les, lv);
  }
  const NW = { m: [, 'واحدًا', 'اثنين', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة'], f: [, 'واحدة', 'اثنتين', 'ثلاثًا', 'أربعًا', 'خمسًا', 'ستًا', 'سبعًا'] };
  const liL = (p, comps, n) => E(p).li.filter((x) => comps.includes(x[0]) && onLes(p, x[0], x[1]) && x[4].length >= n);
  const sqL = (p, n) => E(p).sq.filter((x) => onLes(p, x[0], x[1]) && x[3].length === n);
  const clL = (p) => CL.filter((x) => lessonsOf(p, 'kn').some((l) => x[0].test(l.n)));
  const csL = (p) => E(p).cs.filter((x) => onLes(p, x[0], x[1]));
  const irL = (p) => lessonsOf(p, 'kn').flatMap((l) => topics(l.n).flatMap((t) => { const P = KF_G[t].P && KF_G[t].P[0]; return P && P.S ? P.S.map(T4).filter((x) => x[2] && P.L[x[1]][1]).map((x) => ({ l, P, x, t })) : []; }));
  // المطابقة: كلمة في جملة وإعرابها، بلا تكرار إعراب
  function stL(p, S, n) {
    const rows = []; const got = new Set(); lessonsOf(p, 'kn').forEach((l) => topics(l.n).forEach((t) => (KF_G[t].P || []).filter((P) => P.S && !P.N || (P.S && t === 'mud')).forEach((P) => Object.keys(P.L).forEach((k) => { const lab = P.L[k][0]; if (lab === 'مفعول فيه' || got.has(lab)) return; const c = P.S.map(T4).filter((x) => x[1] === k); if (!c.length) return; got.add(lab); const x = best(S, c, (z) => z[0]); rows.push({ s: x[0], style: lab, l: l.n, src: { t, P, x } }); }))));
    return rows.length >= n ? shuffle(rows).slice(0, n) : null;
  }
  const can = (p, it) => { const S = mkS(); const k = it.kf; return k === 'li' ? liL(p, it.cs || AR_KC, it.mk).length > 0 : k === 'seq' ? sqL(p, it.n).length > 0 : k === 'cl' ? clL(p).length > 0 : k === 'cs' ? csL(p).length > 0 : k === 'irab' ? irL(p).length > 0 : k === 'sty' ? !!stL(p, S, it.n) : k === 'punct' || k === 'corr' ? ['kn', 'ki'].some((c) => !!gram({ ...it, kind: 'do', comp: c }, p, S)) : k === 'mcq' ? true : false; };
  function essay(it, p, S) {
    const base = { ...it, src: null, gen: 'build', warn: false, why: '' };
    if (it.kf === 'li') { const l = liL(p, it.cs || AR_KC, it.mk); const pl = l.filter((x) => isNew(S, 'li' + x[2])); const x = best(S, pl.length ? pl : l, (z) => 'li' + z[2]); if (!x) return null; use(S, 'li' + x[2]); const all = x[4].length === it.mk && x[5] !== 'o'; const f = x[3]; const df = { m: { 2: 'الاثنين', 3: 'الثلاثة', 4: 'الأربعة', 5: 'الخمسة', 6: 'الستة' }, f: { 2: 'الاثنتين', 3: 'الثلاث', 4: 'الأربع', 5: 'الخمس', 6: 'الست' } }[f][it.mk]; return setObj({ ...base, src: { f: 'li', x, num: all && df ? df : NW[f][it.mk] }, comp: x[0], qq: all ? `عدّد ${x[2]}${/ /.test(x[2]) && df ? ` (${df})` : ''}.` : `اذكر ${NW[f][it.mk]} من ${x[2]}.`, answer: (all ? '' : 'يُكتفى بالعدد المطلوب مما يأتي: ') + (x[4].join('، ') + '.').replace(/؟[،.]/g, '؟') }, p, x[0], x[1], 'k'); }
    if (it.kf === 'seq') { const x = best(S, sqL(p, it.n), (z) => z[3][0]); if (!x) return null; use(S, x[3][0]); let perm = shuffle(x[3].map((_, i) => i)); for (let t = 0; t < 9 && perm.every((v, i) => v === i); t++) perm = shuffle(perm); return setObj({ ...base, src: { f: 'seq', x }, comp: x[0], sents: x[3].slice(), perm, headK: `رتّب ${x[2]}، بوضع الأرقام (١–${ARD(it.n)}) أمامها:` }, p, x[0], x[1], 'a'); }
    if (it.kf === 'cl') { const x = best(S, clL(p), (z) => 'cl' + z[4]); if (!x) return null; use(S, 'cl' + x[4]); const w = [0, 1].flatMap((i) => shuffle(x[2 + i]).slice(0, it.n / 2).map((t) => ({ w: t, cat: x[1][i] }))); const l = lessonsOf(p, 'kn').find((z) => x[0].test(z.n)); return setObj({ ...base, src: { f: 'cl', x }, comp: 'kn', cats: x[1].slice(), words: shuffle(w), headK: `صنّف ${x[4]}:` }, p, 'kn', l.n, 'a'); }
    if (it.kf === 'cs') { const x = best(S, csL(p), (z) => z[2]); if (!x) return null; use(S, x[2]); const fn = kfKey(p) === 'k2-2'; return setObj({ ...base, src: { f: 'cs', x }, comp: x[0], qq: `«${x[2]}» — ${fn ? 'نوع النص' : 'الموضوع'}: ....................  ${fn ? 'الجزء' : 'الخطوة'}: ....................`, answer: `${fn ? 'نوع النص' : 'الموضوع'}: ${x[3]}، ${fn ? 'الجزء' : 'الخطوة'}: ${x[4]}`, headK: fn ? 'من خلال النص الوظيفي الآتي حدّد نوع النص والجزء الذي يمثله:' : 'من خلال النص العلمي الآتي حدّد موضوع الوصف العلمي والخطوة التي يمثلها:' }, p, x[0], x[1], 'r'); }
    if (it.kf === 'irab') { const l = irL(p); const x = best(S, l, (z) => z.x[0]); if (!x) return null; use(S, x.x[0]); return setObj({ ...base, src: { f: 'irab', t: x.t, P: x.P, x: x.x }, comp: 'kn', qq: `أعرب ما بين القوسين إعرابًا كاملًا: «${B(x.x[0])}».`, answer: `«${W(x.x[0])}»: ${irab(x.P, x.x)}.` }, p, 'kn', x.l.n, 'a'); }
    if (it.kf === 'sty') { const rows = stL(p, S, it.n); if (!rows) return null; use(S, ...rows.map((r) => r.s)); const cats = shuffle(rows.map((r) => r.style)); let perm = shuffle(cats.map((_, i) => i)); for (let t = 0; t < 30 && rows.some((r, i) => cats[perm[i]] === r.style); t++) perm = shuffle(perm); return setObj({ ...base, src: { f: 'sty', rows: rows.map((r) => r.src) }, comp: 'kn', cats, perm, rows: rows.map((r) => ({ s: B(r.s), style: r.style })) }, p, 'kn', rows[0].l, 'a'); }
    return null;
  }
  function one(it, p, S) {
    if (it.kf && it.kf !== 'punct' && it.kf !== 'corr') return essay(it, p, S);
    if (it.kf) { const cs = it.comp === 'ki' ? ['ki', 'kn'] : ['kn', 'ki']; for (const c of it.kf === 'punct' ? ['ki'] : cs) { const y = gram({ ...it, comp: c }, p, S); if (y) return y; } return null; }
    const g = topics(it.lesson || '').length || lessonsOf(p, it.comp).some((l) => topics(l.n).length); const hasI = ideasFor(p, it.comp).some((x) => !g || !S.idea[x.g]);
    if (g && hasI) { const other = lessonsOf(p, it.comp).filter((l) => !topics(l.n).length).length; return Math.random() < (other ? 0.45 : 0.15) || !lessonsOf(p, it.comp).some((l) => topics(l.n).length) ? idea(it, p, S) || gram(it, p, S) : gram(it, p, S) || idea(it, p, S); }
    return g ? gram(it, p, S) : idea(it, p, S);
  }
  // يملأ الفقرات slots: [[pt, i]] ويعيد عدد ما لم يُبنَ
  async function fill(ex, slots) {
    const p = ex.meta; const cur = divCur(); cur.kw = cur.kw || {}; const all = await scBankUse(kfKey(p)); const S = mkS(cur.kw, all); const mine = new Set(slots.map(([pt, i]) => pt.items[i]));
    arItems(ex).forEach((x) => { if (!mine.has(x) && x.uid) x.uid.forEach((h) => S.said.add(h)); if (!mine.has(x) && x.bk) S.idea[x.bk] = (S.idea[x.bk] || 0) + 1; }); slots.forEach(([pt, i]) => (pt.items[i].uid || []).forEach((h) => S.said.add(h)));
    let left = 0; const tfs = slots.filter(([pt, i]) => pt.items[i].kind === 'tf' && !pt.items[i].want); const half = shuffle(tfs.map((_, i) => i < tfs.length / 2)); tfs.forEach(([pt, i], j) => { pt.items[i].want = half[j] ? 'true' : 'false'; });
    slots.forEach(([pt, i]) => { const b4 = new Set(S.said); const y = one(pt.items[i], p, S); if (!y) { left++; pt.items[i].warn = true; return; } y.uid = [...S.said].filter((h) => !b4.has(h)); if (y.headK) pt.head = y.headK; pt.items[i] = y; });
    const ids = [...S.ids]; ids.forEach((h) => { cur.kw[h] = (cur.kw[h] || 0) + 1; }); if (ids.length) { await scBankUse(kfKey(p), ids); divSave(); }
    return left;
  }
  const env = (ex) => ({ bank: { ideas: ideas(kfKey(ex.meta)) }, items: arItems(ex), grade: (ex.meta.agrade === 'k1' ? 'الأول' : 'الثاني') + ' الثانوي — الكفايات اللغوية' });
  return { can, fill, env, ideas, make, irab, sig: (c) => (c ? sg(c) : ''), pn: Pn, mn: mName, trx: TR_X, sq: sqL, cs: csL, onLes };
})();
// ----- المخطط: نماذج الكفايات للاختبار النهائي (٤٠) والفتري (٢٠ أو ١٠)، ودرجات الوحدة الملغاة تُوزَّع على الباقي -----
const KF_PLAN = { // [متعدد، صح وخطأ، [المقالي: نوع، درجة، …]]
  K1: { 40: [18, 12, [['cl', 2, 4], ['seq', 3, 3], ['punct', 5]]], 20: [10, 5, [['cl', 2, 4], ['punct', 3]]], 10: [5, 2, [['punct', 3]]] },
  K2: { 40: [12, 20, [['sty', 8, 8]]], 20: [6, 10, [['sty', 4, 4]]], 10: [3, 4, [['sty', 3, 3]]] },
  K3: { 40: [20, 10, [['li', 4, 0, 'kk'], ['li', 3, 0, 'kq'], ['irab', 3]]], 20: [10, 5, [['li', 3, 0, 'kk'], ['li', 2, 0, 'kq']]], 10: [5, 2, [['li', 3]]] },
  K4: { 40: [18, 12, [['corr', 4], ['seq', 4, 4], ['cs', 2]]], 20: [10, 5, [['corr', 3], ['cs', 2]]], 10: [5, 2, [['corr', 3]]] },
  K5: { 40: [31, 0, [['li', 5, 0, 'kq'], ['li', 4, 0, 'ks']]], 20: [15, 0, [['li', 5]]], 10: [7, 0, [['li', 3]]] },
};
const KF_HEAD = { cl: 'صنّف الكلمات الآتية:', seq: 'رتّب الجمل الآتية:', punct: 'ضع علامة الترقيم المناسبة بين القوسين في كل جملة:', corr: 'صوّب الخطأ النحوي أو الإملائي فيما بين القوسين في كل جملة:', cs: 'من خلال النص الآتي أجب عن المطلوب:', li: 'أجب عن المطلوب:', irab: 'أجب عن المطلوب:', sty: 'طابق بين العمود (أ) والعمود (ب) بوضع رقم الإعراب الصحيح لما بين القوسين:' };
function arPlanKf(p) {
  const spec = aspecOf(p); if (!spec) return null; const pick = arPicker(spec); const model = arModelOf(p); const tot = perTot(p); const hm = perHalf(p) === 'm';
  const [nm0, nt0, es] = KF_PLAN[model][tot] || KF_PLAN[model][40]; const no = model === 'K1' || model === 'K3' ? 4 : 3; const wt = hm ? 0.5 : 1; let nm = nm0 / wt; const nt = nt0 / wt;
  const parts = []; const add = (kf, items, kind) => { const L = parts[parts.length - 1]; if (L && L.kf === (kf === 'irab' ? 'li' : kf) && ['li', 'corr', 'punct'].includes(L.kf)) L.items.push(...items); else parts.push({ kind, kf: kf === 'irab' ? 'li' : kf, head: KF_HEAD[kf], items }); };
  const mk = (kf, m, n, c) => { const K = { cl: 'cl', seq: 'seq', sty: 'sty', punct: 'do', corr: 'do' }[kf] || 'qa'; const b = { comp: c || { punct: 'ki', seq: 'kk', cs: 'kk', li: 'kq' }[kf] || 'kn', kind: K, kf, own: 1, lesson: '', obj: '', lv: 'a' }; return K === 'do' ? Array.from({ length: m }, (_, i) => ({ ...b, comp: kf === 'corr' && i % 2 ? 'ki' : b.comp, mk: 1 })) : [{ ...b, mk: m, n: n || 0, ...(kf === 'li' && c ? { cs: [c] } : {}) }]; };
  // إدارة الأعمال: درجة الكتابة ٥ (ترتيب ٤ + الموضوع والخطوة ١) والفرق درجة في التصويب
  const es1 = model === 'K4' && tot === 40 && kfDist(p) && p.kfd === 'mkb' ? [['corr', 5], ['seq', 4, 4], ['cs', 1]] : es;
  es1.map((z) => (z[3] === 'ks' && !spec.comps.ks ? [z[0], z[1], z[2], 'kk'] : z)).forEach(([kf, m, n, c]) => { // إن ألغيت الوحدة التي يعتمد عليها السؤال جُعل مكانه سؤال من الوحدات الباقية بالدرجة نفسها
    const alts = [[kf, m, n, c], ...(kf === 'li' ? [['li', m]] : []), ['corr', m], ['punct', m], ['li', m], ...(m > 5 ? [['li', 5]] : [])]; const a = alts.find((z) => KFB.can(p, mk(z[0], z[1], z[2], z[3])[0]));
    if (!a) { nm += m / wt; return; } add(a[0], mk(a[0], a[1], a[2], a[3]), mk(a[0], a[1])[0].kind); if (a[1] < m) nm += (m - a[1]) / wt;
  });
  // توزيع مكة: يُطرح نصيب الأسئلة المقالية من درجة كل كفاية، والباقي للاختيار وصح وخطأ، فيطابق المجموع الجدول
  let quota = null; if (kfDist(p) && nm + nt) { const g = arSplit(spec, AR_KC, tot / wt); parts.forEach((x) => x.items.forEach((y) => { g[y.comp] = (g[y.comp] || 0) - y.mk / wt; })); AR_KC.forEach((c) => { g[c] = Math.max(0, g[c] || 0); }); const of = (n) => arSplit({ comps: Object.fromEntries(AR_KC.map((c) => [c, { mk: g[c] }])) }, AR_KC, n); const all = of(nm + nt); AR_KC.forEach((c) => { g[c] = all[c]; }); const mc = of(nm); quota = { mcq: mc, tf: Object.fromEntries(AR_KC.map((c) => [c, all[c] - mc[c]])) }; }
  const many = (n, kind, nopts) => { const m = quota ? quota[kind] : arSplit(spec, AR_KC, n); const its = []; AR_KC.forEach((c) => { for (let i = 0; i < m[c]; i++) its.push({ ...pick(c, null), kind, mk: wt, nopts }); }); return shuffle(its); };
  const Q = []; const MC = { skill: 'اختيار الإجابة الصحيحة', mk: nm * wt, parts: [{ kind: 'mcq', head: 'اختر الإجابة الصحيحة فيما يلي:', nopts: no, items: many(nm, 'mcq', no) }] };
  const TF = nt ? { skill: 'صواب أم خطأ', mk: nt * wt, parts: [{ kind: 'tf', head: 'ضع علامة ( ✓ ) أمام العبارة الصحيحة وعلامة ( ✗ ) أمام العبارة الخاطئة:', items: many(nt, 'tf') }] } : null;
  Q.push(...(model === 'K2' ? [TF, MC] : [MC, TF]).filter(Boolean));
  if (parts.length) Q.push({ skill: parts.length === 1 && parts[0].kf === 'sty' ? 'المطابقة' : 'أجب عن المطلوب', mk: parts.reduce((a, x) => a + x.items.reduce((b, y) => b + y.mk, 0), 0), parts });
  Q.forEach((q, qi) => { q.t = `السؤال ${AR_ORD[qi]}`; q.parts.forEach((pt) => pt.items.forEach((it) => { it.q = qi; })); }); return Q;
}
const kfSlots = (ex) => ex.ar.Q.flatMap((q) => q.parts.flatMap((pt) => pt.items.map((_, i) => [pt, i])));
const KT = 'من الوحدات والدروس التي حددتها';
async function kfRun(ex, onProg) {
  const p = ex.meta; const say = (o) => onProg && onProg(o); say({ gpick: '', ggen: 'wait', grev: 'wait', txt: { gpick: KT } }); tfAssign(arItems(ex), p);
  await KFB.fill(ex, kfSlots(ex)); say({ gpick: 'ok', ggen: '', grev: 'wait', f: { ggen: 0 } });
  await kfLive(ex, kfSlots(ex), say); say({ gpick: 'ok', ggen: 'ok', grev: 'ok', txt: { ggen: 'اكتملت كتابة الأسئلة', grev: 'اكتملت المراجعة' } }); return [];
}
// صياغة حية لما كان من بنك الحقائق (لا يمس النحو والإملاء المبنيين)
async function kfLive(ex, slots, onP) {
  // تقدّم واحد من المسارين: أسئلة المعرفة وأسئلة القواعد، بنسبة ما أُنجز فعلًا، ولا يتراجع
  const w = slots.filter(([pt, i]) => pt.items[i].bk).length; const at = { a: [0, 0], b: [0, 0] }; let G = 0; let R = 0; const t0 = Date.now(); const up = (k, g, r) => { if (k) at[k] = [g, r]; const cap = (v, c) => (v >= 0.995 ? v : Math.min(v, 0.97 * (1 - Math.exp(-(Date.now() - t0) / c)))); // كتابة البدائل ومراجعتها تأخذ أكثر الوقت، فلا تسبقها النسبة
    const t = slots.length || 1; const mix = (z) => (w * at.a[z] + (t - w) * at.b[z]) / t; G = Math.max(G, cap(Math.min(1, mix(0)), 22000)); R = Math.max(R, cap(Math.min(1, mix(1)), 45000)); const pc = (v) => ARD(Math.round(100 * v)) + '٪'; if (onP) onP({ gpick: 'ok', ggen: G >= 0.995 ? 'ok' : '', grev: R > 0 ? '' : 'wait', f: { ggen: G, grev: R }, txt: { gpick: KT, ggen: G >= 0.995 ? 'اكتملت كتابة الأسئلة' : `أسئلة جديدة لكل اختبار: ${pc(G)}`, grev: R > 0 ? `التأكد من صحة الإجابات والخيارات: ${pc(R)}` : 'التأكد من صحة الإجابات والخيارات' } }); };
  const pa = (s) => up('a', s.ggen === 'ok' ? 1 : (s.f && s.f.ggen) || 0, s.grev === 'ok' ? 1 : (s.f && s.f.grev) || 0); const iv = onP && setInterval(() => up(), 1500); const end = (k) => (z) => { up(k, 1, 1); return z; };
  await Promise.all([SCG.run(ex, slots.filter(([pt, i]) => pt.items[i].bk), pa, KFB.env(ex)).catch(() => 0).then(end('a')), KFG.run(ex, slots, (g, r) => up('b', g, r)).catch(() => 0).then(end('b'))]); clearInterval(iv); // ما تعذّر يبقى نص البنك
  arItems(ex).forEach((x) => { if (x.gen === true) { x.gen = 'build'; ['stem', 's'].forEach((k) => { if (x[k]) x[k] = x[k].replace(/اً/g, 'ًا'); }); } }); }

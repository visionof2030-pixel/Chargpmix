// ===== نموذج اختبار مركزي (رياضيات المتوسط، النهائي ٤٠ درجة): اختيار ٢٠ · تمثيلات ٤ · صح وخطأ ٨ · مقالي ٨ في أربع صفحات =====
/*@@include data/font_amiri.js@@*/
const isCt = (m) => mtOf(m) === 'ct';
const ctOn = () => { try { return !!(EXAM && EXAM.meta && (EXAM.subj === 'math' ? isCt(EXAM.meta) : azOn() || szOn() || ectOn())); } catch { return false; } };
// ----- أسئلة التمثيلات: الأداة ترسم الشكل من أعداد تختارها وتحسب جوابه منها، فلا يُقرأ الرسم بالذكاء الاصطناعي -----
const CT_KINDS = [
  ['slope', /معدل التغير|^ميل المستقيم|للتغير/], ['fn', /^(العلاقات|الدوال)$/], ['cut', /تمثيل المعادلات الخطية|حل المعادلات الخطية بياني|تمثيل الدوال الخطية/], ['val', /التمثيل البياني للدوال|تمثيل الدوال الخطية/],
  ['eq', /بصيغة الميل/], ['perp', /المستقيمات المتعامدة/], ['ineq', /المتباينات/], ['sys', /نظام من معادلتين خطيتين بياني/], ['abs', /المعادلات التي تتضمن القيمة المطلقة/],
  ['par', /(الدوال|المعادلات) التربيعية بياني/], ['pyth', /فيثاغورس/], ['dist', /المسافة بين نقطتين|الأبعاد في المستوى/], ['area', /مساحة المثلث|مساحة الدائرة|محيط الدائرة/], ['ang', /الزوايا المتتامة|العلاقات بين الزوايا|علاقات الزوايا/],
  ['vol', /حجم (المنشور|الأسطوانة|الاسطوانة)/], ['stem', /بالساق/], ['dot', /التمثيل بالنقاط/], ['box', /التمثيل بالصندوق/], ['quad', /^المستوى الا?حداثي$/],
];
const ctPool = (c) => (c.lessons || []).flatMap((l, li) => CT_KINDS.filter(([, re]) => re.test(l.name || '')).map(([k]) => {
  const a = [...(l.a || []), ...(l.k || []), ...(l.r || [])]; return { k, li, lesson: l.name, page: l.p || 0, ref: l.nt || '', obj: a.find((o) => /بياني|تمثيل|الرسم|ميل/.test(o)) || a[0] || l.name };
}));
function ctItem(spec, used) {
  const pool = spec.ctp || []; const un = pool.filter((x) => !(used || []).includes(x.k)); const x = shuffle(un.length ? un : pool)[0] || { k: 'cut' }; if (used) used.push(x.k);
  const { mk, ...z } = spec; const d = ctMake(x.k, x, spec); const S = d.steps; const per = (mk || 2) / S.length;
  return { ...z, ...(x.lesson ? { lesson: x.lesson, li: x.li, page: x.page, ref: x.ref, obj: x.obj } : {}), mk: mk || 2, kind: 'gfill', gk: x.k, q: d.q, g: d.g, fl: [], ex: [], answer: d.a, steps: S.map((t) => ({ t, mk: per })), warn: false, why: '', gok: true, fixed: false, nl: false };
}
function ctMake(k, x, spec) {
  const rp = figRp; const coin = (v = 0.5) => Math.random() < v; const N = (v) => (v < 0 ? '-' : '') + ARD(String(Math.abs(v))); const NP = (v) => (v < 0 ? `(${N(v)})` : N(v)); const pair = (a, b) => `( ${N(a)} ، ${N(b)} )`;
  const fr = (a, b) => { const d = s2Gcd(a, b); const u = Math.abs(a / d); const w = Math.abs(b / d); return (a * b < 0 ? '-' : '') + (w === 1 ? ARD(u) : `\\frac{${ARD(u)}}{${ARD(w)}}`); };
  const pl = (items, r) => ({ type: 'plane', range: r || [-5, 5, -5, 5], items }); const co = (m) => (m === 1 ? '' : m === -1 ? '-' : N(m)); const pm = (b) => (b ? (b < 0 ? ' − ' : ' + ') + ARD(Math.abs(b)) : ''); const lin = (m, b) => `${co(m)}س${pm(b)}`;
  const why = rp(['موضحًا خطوات الحل', 'مبينًا خطوات حلك', 'مع كتابة خطوات الحل']); const see = rp(['من التمثيل البياني المجاور', 'اعتمادًا على الشكل المجاور', 'مستعينًا بالتمثيل البياني المجاور']);
  if (k === 'slope') {
    let P; let dx; let dy; do { P = [[rnd(-4, 5), rnd(-4, 5)], [rnd(-4, 5), rnd(-4, 5)]].sort((a, b) => a[0] - b[0]); dx = P[1][0] - P[0][0]; dy = P[1][1] - P[0][1]; } while (dx < 2 || dx > 6 || !dy || Math.abs(dy) > 7 || dx * dx + dy * dy < 13);
    const w = /معدل|للتغير/.test(x.lesson || '') && coin() ? 'معدل التغير الذي يمثله المستقيم' : 'ميل المستقيم المار بالنقطتين الموضحتين';
    return { q: `${see} أوجد ${w}، ${why}.`, g: pl([{ k: 'line', m: dy / dx, b: P[0][1] - (dy / dx) * P[0][0] }, { k: 'pts', p: P, lab: true }]), a: fr(dy, dx), steps: [`النقطتان ${pair(...P[0])} و ${pair(...P[1])}، والميل = فرق الصادات ÷ فرق السينات`, `الميل = \\frac{${N(P[1][1])} − ${NP(P[0][1])}}{${N(P[1][0])} − ${NP(P[0][0])}} = \\frac{${N(dy)}}{${ARD(dx)}}${fr(dy, dx) === `\\frac{${N(dy)}}{${ARD(dx)}}` || (dy < 0 && s2Gcd(dy, dx) === 1) ? '' : ` = ${fr(dy, dx)}`}`] };
  }
  if (k === 'fn') {
    let a; let b; do { a = rnd(-3, 4); b = rnd(-4, 3); } while (Math.abs(a - b) < 2); const h = rnd(-2, 2); const v = rnd(-2, 2); const c = rnd(-1, 2); const t = rp(['jump', 'jump', 'abs', 'parab', 'both', 'side', 'circ']); let I; let ok = true; let r;
    if (t === 'jump') { const o = coin(); I = [{ k: 'ray', p: [c, a], v: rp([[1, 0], [1, 0], [1, 1], [2, -1]]), open: o }, { k: 'ray', p: [c, b], v: rp([[-1, 0], [-1, 0], [-1, 1], [-2, -1]]), open: !o }]; r = `أي خط رأسي يقطع الرسم في نقطة واحدة على الأكثر، وعند س = ${N(c)} توجد نقطة واحدة مغلقة`; }
    else if (t === 'both') { I = [{ k: 'ray', p: [c, a], v: [1, 0], open: false }, { k: 'ray', p: [c, b], v: [-1, 0], open: false }]; ok = false; r = `الخط الرأسي س = ${N(c)} يقطع الرسم في نقطتين مغلقتين، فللعدد ${N(c)} صورتان ${N(a)} و ${N(b)}`; }
    else if (t === 'side') { const s = rp([1, -1]); I = [{ k: 'ray', p: [h, v], v: [s, 1] }, { k: 'ray', p: [h, v], v: [s, -1] }]; ok = false; r = `الخط الرأسي س = ${N(h + s)} يقطع الرسم في نقطتين مختلفتين`; }
    else if (t === 'circ') { I = [{ k: 'circle', c: [h, v], r: rnd(2, 3) }]; ok = false; r = `الخط الرأسي س = ${N(h)} يقطع الرسم في نقطتين مختلفتين`; }
    else if (t === 'abs') { I = [{ k: 'abs', a: rp([1, -1]), h, v }]; r = 'أي خط رأسي يقطع الرسم في نقطة واحدة فقط'; }
    else { const s = rp([1, -1]); I = [{ k: 'parab', a: s, b: -2 * s * h, c: s * h * h + v }]; r = 'أي خط رأسي يقطع الرسم في نقطة واحدة فقط'; }
    return { q: rp([`${see}: هل العلاقة الممثلة دالة؟ برّر إجابتك رياضيًا.`, 'هل تمثل العلاقة المرسومة في الشكل المجاور دالة؟ فسّر إجابتك باستعمال اختبار الخط الرأسي.', 'حدّد ما إذا كانت العلاقة الممثلة في الشكل المجاور دالة أم لا، مع ذكر السبب.']), g: pl(I), a: ok ? 'دالة' : 'ليست دالة', steps: [ok ? 'نعم، العلاقة دالة' : 'لا، العلاقة ليست دالة', 'السبب: ' + r] };
  }
  if (k === 'cut' || k === 'eq' || k === 'val' || k === 'perp') {
    let m; let b; let u; do { m = rp([1, 2, 3, -1, -2, -3]); b = rnd(-4, 4); u = -b / m; } while (!b || (k === 'cut' && !Number.isInteger(u)) || Math.abs(u) > 4); const xs = [-4, -3, -2, -1, 1, 2, 3, 4].filter((z) => Math.abs(m * z + b) <= 4 && m * z + b !== 0); if (!xs.length) return ctMake(k, x, spec); const s = rp(xs); const w = m * s + b;
    const L = { k: 'line', m, b }; if (k === 'cut') return { q: rp([`${see} أوجد المقطع السيني والمقطع الصادي للمستقيم.`, `${see} حدّد نقطة تقاطع المستقيم مع محور س، ونقطة تقاطعه مع محور ص.`]), g: pl([L]), a: `المقطع السيني ${N(u)}، والمقطع الصادي ${N(b)}`, steps: [`يقطع المستقيم محور س عند ${pair(u, 0)}، فالمقطع السيني = ${N(u)}`, `ويقطع محور ص عند ${pair(0, b)}، فالمقطع الصادي = ${N(b)}`] };
    if (k === 'val') return { q: `${see} للدالة الخطية: أوجد قيمة ص عندما س = ${N(s)}، ثم اكتب نقطة تقاطع المستقيم مع محور ص.`, g: pl([L]), a: `ص = ${N(w)}، والتقاطع ${pair(0, b)}`, steps: [`عندما س = ${N(s)} فإن ص = ${N(w)}`, `يقطع المستقيم محور ص في النقطة ${pair(0, b)}`] };
    const P = [[0, b], [s, w]]; const G = pl([L, { k: 'pts', p: P, lab: true }]); const sl = `الميل = \\frac{${N(w)} − ${NP(b)}}{${N(s)} − ٠} = ${N(m)}`;
    if (k === 'eq') return { q: rp([`${see} اكتب معادلة المستقيم بصيغة الميل والمقطع، ${why}.`, `اكتب بصيغة الميل والمقطع معادلة المستقيم الممثل في الشكل المجاور، ${why}.`]), g: G, a: `ص = ${lin(m, b)}`, steps: [`${sl} ، والمقطع الصادي = ${N(b)}`, `المعادلة: ص = ${lin(m, b)}`] };
    const par = coin(0.4); return { q: `${see} أوجد ميل المستقيم المرسوم، ثم ميل المستقيم ${par ? 'الموازي' : 'المعامد'} له.`, g: G, a: `${N(m)} ، ${par ? N(m) : fr(-1, m)}`, steps: [sl, par ? `المستقيمان المتوازيان لهما الميل نفسه، فالميل المطلوب = ${N(m)}` : `ميل المعامد هو سالب مقلوب الميل = ${fr(-1, m)}`] };
  }
  if (k === 'ineq') {
    const cp = /المركبة|المطلقة/.test(x.lesson || ''); const a = rnd(-5, cp ? 1 : 4); const c = coin(); let sol; let t; let r;
    if (!cp) { const up = coin(); sol = [up ? { a, b: null, ca: c } : { a: null, b: a, cb: c }]; t = `س ${up ? (c ? '≥' : '>') : c ? '≤' : '<'} ${N(a)}`; r = `الدائرة عند ${N(a)} ${c ? 'مغلقة فالعدد من الحل' : 'مفتوحة فالعدد ليس من الحل'}، والتظليل نحو الأعداد ${up ? 'الأكبر' : 'الأصغر'}`; }
    else { const b = a + rnd(3, 5); const e = coin(); if (coin(0.6)) { sol = [{ a, b, ca: c, cb: e }]; t = `${N(a)} ${c ? '≤' : '<'} س ${e ? '≤' : '<'} ${N(b)}`; r = `التظليل بين العددين ${N(a)} و ${N(b)}، والدائرة ${c ? 'مغلقة' : 'مفتوحة'} عند ${N(a)} و${e ? 'مغلقة' : 'مفتوحة'} عند ${N(b)}`; } else { sol = [{ a: null, b: a, cb: c }, { a: b, b: null, ca: e }]; t = `س ${c ? '≤' : '<'} ${N(a)} أو س ${e ? '≥' : '>'} ${N(b)}`; r = `التظليل خارج العددين ${N(a)} و ${N(b)}، والدائرة ${c ? 'مغلقة' : 'مفتوحة'} عند ${N(a)} و${e ? 'مغلقة' : 'مفتوحة'} عند ${N(b)}`; } }
    return { q: rp([`اكتب المتباينة${cp ? ' المركبة' : ''} التي يمثل خط الأعداد المجاور مجموعة حلها، مع بيان السبب.`, `ما المتباينة${cp ? ' المركبة' : ''} الممثلة على خط الأعداد المجاور؟ وضّح كيف حددتها.`]), g: { type: 'numberline', range: [-7, 7], sol, pts: [] }, a: t, steps: [r, `المتباينة: ${t}`] };
  }
  if (k === 'abs') {
    const h = rnd(-3, 3); const r = rnd(2, 4); return { q: rp(['العددان الممثلان على خط الأعداد المجاور هما حلا معادلة قيمة مطلقة. اكتب هذه المعادلة، مع توضيح خطوات الحل.', 'اكتب معادلة تتضمن القيمة المطلقة، حلاها النقطتان الممثلتان على خط الأعداد المجاور.']), g: { type: 'numberline', range: [-7, 7], sol: [], pts: [{ x: h - r, c: true }, { x: h + r, c: true }] }, a: `|س${pm(-h)}| = ${ARD(r)}`, steps: [`نقطة المنتصف بين ${N(h - r)} و ${N(h + r)} هي ${N(h)}، وبُعد كل منهما عنها ${ARD(r)}`, `المعادلة: |س${pm(-h)}| = ${ARD(r)}`] };
  }
  if (k === 'sys') {
    let m1; let m2; let x0; let y0; let b1; let b2; const none = coin(0.2); do { m1 = rp([1, 2, -1, -2, 3, -3]); m2 = none ? m1 : rp([1, 2, -1, -2, 3, -3]); x0 = rnd(-4, 4); y0 = rnd(-4, 4); b1 = y0 - m1 * x0; b2 = none ? b1 + rp([-4, -3, 3, 4]) : y0 - m2 * x0; } while ((!none && (Math.abs(m1 - m2) < 2 || !x0 || !y0 || x0 === y0)) || Math.abs(b1) > 4 || Math.abs(b2) > 4);
    return { q: rp([`${see} أوجد حل نظام المعادلتين الخطيتين (إن وجد)، ثم حدّد نوع النظام.`, `يمثل الشكل المجاور نظامًا من معادلتين خطيتين. ما عدد حلوله؟ وما الحل إن وجد؟ وما نوع النظام؟`]), g: pl([{ k: 'line', m: m1, b: b1 }, { k: 'line', m: m2, b: b2 }]), a: none ? 'لا يوجد حل، غير متسق' : `${pair(x0, y0)}، متسق ومستقل`, steps: none ? ['المستقيمان متوازيان لا يتقاطعان، فلا يوجد حل للنظام', 'النظام غير متسق'] : [`يتقاطع المستقيمان في نقطة واحدة، فللنظام حل واحد هو ${pair(x0, y0)}`, 'النظام متسق ومستقل'] };
  }
  const A = (v) => ARD(v); const D2 = (v) => ARD((v / 100).toFixed(2).replace(/\.?0+$/, '')).replace('.', '٫'); const T = x.lesson || '';
  if (k === 'quad') {
    let P; do { P = [rnd(-5, 5), rnd(-5, 5)]; } while (!P[0] || !P[1] || Math.abs(P[0]) === Math.abs(P[1])); const w = ['الأول', 'الثاني', 'الثالث', 'الرابع'][P[0] > 0 ? (P[1] > 0 ? 0 : 3) : P[1] > 0 ? 1 : 2];
    return { q: rp(['اكتب الزوج المرتب الذي يمثل النقطة المرسومة في المستوى الإحداثي المجاور، ثم حدّد الربع الذي تقع فيه.', `${see}: ما إحداثيا النقطة المرسومة؟ وفي أي ربع تقع؟`]), g: pl([{ k: 'pts', p: [P] }]), a: `${pair(...P)}، الربع ${w}`, steps: [`الإحداثي السيني ${N(P[0])} والإحداثي الصادي ${N(P[1])}، فالزوج المرتب ${pair(...P)}`, `تقع النقطة في الربع ${w}`] };
  }
  if (k === 'dist') {
    const [u, w] = rp([[3, 4], [4, 3], [6, 8], [8, 6]]); const sy = rp([1, -1]); const a = rnd(-5, 5 - u); const b = sy > 0 ? rnd(-5, 5 - w) : rnd(w - 5, 5); const P = [[a, b], [a + u, b + sy * w]]; const h = Math.hypot(u, w);
    return { q: `${see} أوجد المسافة بين النقطتين الموضحتين، ${why}.`, g: pl([{ k: 'seg', p: P[0], q: P[1] }, { k: 'pts', p: P, lab: true }]), a: `${A(h)} وحدات`, steps: [`فرق السينات = ${A(u)}، وفرق الصادات = ${A(w)}`, `المسافة = √(${A(u)}^٢ + ${A(w)}^٢) = √(${A(h * h)}) = ${A(h)} وحدات`] };
  }
  if (k === 'pyth') {
    const p0 = rp([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25], [15, 20, 25], [10, 24, 26]]); const [a, b, c] = coin() ? p0 : [p0[1], p0[0], p0[2]]; const unk = rp(['c', 'a', 'b']); const v = { a, b, c }[unk]; const o = unk === 'a' ? b : a;
    return { q: unk === 'c' ? rp([`أوجد طول الوتر في المثلث القائم الزاوية المجاور، ${why}.`, `استعمل نظرية فيثاغورس لإيجاد طول الوتر المجهول في الشكل المجاور، ${why}.`]) : rp([`أوجد طول الساق المجهولة في المثلث القائم الزاوية المجاور، ${why}.`, `استعمل نظرية فيثاغورس لإيجاد طول الضلع المجهول في الشكل المجاور، ${why}.`]), g: { type: 'rtri', a, b, c, unk }, a: `${A(v)} سم`, steps: unk === 'c' ? [`مربع الوتر = ${A(a)}^٢ + ${A(b)}^٢ = ${A(a * a)} + ${A(b * b)} = ${A(c * c)}`, `طول الوتر = √(${A(c * c)}) = ${A(c)} سم`] : [`مربع الساق المجهولة = ${A(c)}^٢ − ${A(o)}^٢ = ${A(c * c)} − ${A(o * o)} = ${A(v * v)}`, `طول الساق = √(${A(v * v)}) = ${A(v)} سم`] };
  }
  if (k === 'area') {
    if (/الدائرة/.test(T)) { const r = rnd(2, 10); const P = /محيط/.test(T); const v = P ? 628 * r : 314 * r * r; return { q: `أوجد ${P ? 'محيط' : 'مساحة'} الدائرة في الشكل المجاور، ${why} (استعمل π = ٣٫١٤).`, g: { type: 'poly', shape: 'circ', a: r }, a: `${D2(v)} ${P ? 'سم' : 'سم^٢'}`, steps: P ? ['محيط الدائرة = ٢ × π × نق', `المحيط = ٢ × ٣٫١٤ × ${A(r)} = ${D2(v)} سم`] : ['مساحة الدائرة = π × نق^٢', `المساحة = ٣٫١٤ × ${A(r)} × ${A(r)} = ${D2(v)} سم^٢`] }; }
    const a = rnd(7, 16); let h = rnd(3, 10); if (coin()) { const b = rnd(3, a - 2); if (((a + b) * h) % 2) h += 1; const v = ((a + b) * h) / 2; return { q: `أوجد مساحة شبه المنحرف في الشكل المجاور، ${why}.`, g: { type: 'poly', shape: 'trap', a, b, h }, a: `${A(v)} سم^٢`, steps: ['مساحة شبه المنحرف = \\frac{١}{٢} × الارتفاع × مجموع القاعدتين', `المساحة = \\frac{١}{٢} × ${A(h)} × ( ${A(a)} + ${A(b)} ) = ${A(v)} سم^٢`] }; }
    if ((a * h) % 2) h += 1; return { q: `أوجد مساحة المثلث في الشكل المجاور، ${why}.`, g: { type: 'poly', shape: 'tri', a, b: h }, a: `${A((a * h) / 2)} سم^٢`, steps: ['مساحة المثلث = \\frac{١}{٢} × القاعدة × الارتفاع', `المساحة = \\frac{١}{٢} × ${A(a)} × ${A(h)} = ${A((a * h) / 2)} سم^٢`] };
  }
  if (k === 'ang') { const tot = rp([90, 180]); const a = tot === 90 ? rnd(4, 16) * 5 : rnd(6, 30) * 5; return { q: rp([`في الشكل المجاور زاويتان ${tot === 90 ? 'متتامتان' : 'متكاملتان'}. أوجد قياس الزاوية المجهولة، ${why}.`, `الزاويتان في الشكل المجاور ${tot === 90 ? 'متتامتان' : 'متكاملتان'}. ما قياس الزاوية المجهولة؟ وضّح خطوات الحل.`]), g: { type: 'apair', tot, a }, a: `${A(tot - a)}°`, steps: [`مجموع قياسي الزاويتين ${tot === 90 ? 'المتتامتين' : 'المتكاملتين'} = ${A(tot)}°`, `قياس الزاوية المجهولة = ${A(tot)}° − ${A(a)}° = ${A(tot - a)}°`] }; }
  if (k === 'vol') {
    const cyl = /(الأسطوانة|الاسطوانة)/.test(T) && (!/المنشور/.test(T) || coin()); if (cyl) { const r = rnd(2, 6); const h = rnd(3, 10); const v = 314 * r * r * h; return { q: `أوجد حجم الأسطوانة في الشكل المجاور، ${why} (استعمل π = ٣٫١٤).`, g: { type: 'solid', shape: 'cyl', r, h }, a: `${D2(v)} سم^٣`, steps: ['حجم الأسطوانة = π × نق^٢ × الارتفاع', `الحجم = ٣٫١٤ × ${A(r)} × ${A(r)} × ${A(h)} = ${D2(v)} سم^٣`] }; }
    const l = rnd(3, 12); const w = rnd(2, 8); const h = rnd(2, 8); return { q: `أوجد حجم المنشور الرباعي في الشكل المجاور، ${why}.`, g: { type: 'solid', shape: 'box', l, w, h }, a: `${A(l * w * h)} سم^٣`, steps: ['حجم المنشور = الطول × العرض × الارتفاع', `الحجم = ${A(l)} × ${A(w)} × ${A(h)} = ${A(l * w * h)} سم^٣`] };
  }
  if (k === 'stem') {
    const n = rp([9, 11]); const V = Array.from({ length: n }, () => rnd(11, 58)).sort((a, b) => a - b); const rows = []; V.forEach((v) => { const z = Math.floor(v / 10); let r = rows.find((y) => y.s === z); if (!r) { r = { s: z, l: [] }; rows.push(r); } r.l.push(v % 10); });
    return { q: `${see} بالساق والورقة أوجد وسيط البيانات ومداها، ${why}.`.replace('التمثيل البياني المجاور بالساق', 'التمثيل المجاور بالساق').replace('الشكل المجاور بالساق', 'التمثيل المجاور بالساق'), g: { type: 'stem', rows }, a: `الوسيط ${A(V[(n - 1) / 2])}، والمدى ${A(V[n - 1] - V[0])}`, steps: [`عدد القيم ${A(n)}، فالوسيط هو القيمة التي ترتيبها ${A((n + 1) / 2)} = ${A(V[(n - 1) / 2])}`, `المدى = ${A(V[n - 1])} − ${A(V[0])} = ${A(V[n - 1] - V[0])}`] };
  }
  if (k === 'dot') {
    const s = rnd(1, 6); const C = Array.from({ length: 6 }, () => rnd(1, 4)); C[2] = 5; for (let i = C.length - 1; i > 0; i--) { const z = rnd(0, i); [C[i], C[z]] = [C[z], C[i]]; } if (C.reduce((a, b) => a + b, 0) % 2 === 0) { const i = C.findIndex((c) => c < 4); C[i] += 1; } const V = C.flatMap((c, i) => Array(c).fill(s + i)); const n = V.length; const mo = s + C.indexOf(5);
    return { q: `يبيّن التمثيل بالنقاط المجاور عدد الكتب التي قرأها طلاب أحد الصفوف. أوجد منوال البيانات ووسيطها، ${why}.`, g: { type: 'dotplot', title: '', range: [s, s + 5], data: V }, a: `المنوال ${A(mo)}، والوسيط ${A(V[(n - 1) / 2])}`, steps: [`المنوال هو القيمة الأكثر تكرارًا = ${A(mo)}`, `عدد القيم ${A(n)}، فالوسيط هو القيمة التي ترتيبها ${A((n + 1) / 2)} = ${A(V[(n - 1) / 2])}`] };
  }
  if (k === 'box') {
    const mn = rnd(1, 4) * 5; const q1 = mn + rnd(1, 3) * 5; const md = q1 + rnd(1, 3) * 5; const q3 = md + rnd(1, 3) * 5; const mx = q3 + rnd(1, 3) * 5;
    return { q: `${rp(['من التمثيل بالصندوق وطرفيه المجاور', 'اعتمادًا على التمثيل بالصندوق وطرفيه المجاور'])} أوجد وسيط البيانات والمدى الربيعي لها، ${why}.`, g: { type: 'box', min: mn, q1, med: md, q3, max: mx, axis: Math.ceil((mx + 5) / 10) * 10 }, a: `الوسيط ${A(md)}، والمدى الربيعي ${A(q3 - q1)}`, steps: [`الخط داخل الصندوق عند ${A(md)}، فالوسيط = ${A(md)}`, `المدى الربيعي = ${A(q3)} − ${A(q1)} = ${A(q3 - q1)}`] };
  }
  if (k === 'par') {
    let r1; let r2; let h; let v; const a = rp([1, -1]); do { h = rnd(-3, 3); const d = rnd(1, 2); r1 = h - d; r2 = h + d; v = -a * d * d; } while (h === v); const RT = /حل المعادلات/.test(T); const g = pl([{ k: 'parab', a, b: -a * (r1 + r2), c: a * r1 * r2 }]);
    return RT ? { q: rp([`${see} أوجد حلي المعادلة التربيعية المرتبطة بالدالة الممثلة، مع بيان السبب.`, 'يمثل الشكل المجاور منحنى دالة تربيعية. ما حلا المعادلة التربيعية المرتبطة بها؟ ولماذا؟']), g, a: `${N(r1)} ، ${N(r2)}`, steps: ['حلول المعادلة هي المقاطع السينية لمنحنى الدالة المرتبطة بها', `يقطع المنحنى محور س عند ${N(r1)} و ${N(r2)}، فالحلان هما ${N(r1)} و ${N(r2)}`] } : { q: rp([`${see} حدّد رأس القطع المكافئ ومعادلة محور تماثله.`, 'أوجد إحداثيي رأس القطع المكافئ الممثل في الشكل المجاور، ثم اكتب معادلة محور التماثل.']), g, a: `${pair(h, v)}، س = ${N(h)}`, steps: [`الرأس نقطة ${a > 0 ? 'صغرى' : 'عظمى'} هي ${pair(h, v)}`, `معادلة محور التماثل: س = ${N(h)}`] };
  }
  return ctMake('cut', x, spec);
}
// المقالي: مسألة المتباينة تُحل ثم تُمثَّل على خط أعداد فارغ، كما في النموذج
function ctEssayFix(f) {
  if (!f || !isCt(f.meta)) return; f.essay = f.essay.map((e) => (e.warn && e.kind === 'essay' ? ctEssayAuto(e) : e)); let has = false;
  f.mcq.forEach((q) => { if (q.g && q.g.type === 'plane' && /(حل النظام|حل نظام|إحداثيا|نقطة التقاطع|المقطع)/.test(q.q || '')) q.g.items.forEach((t) => { if (t.k === 'pts' && t.lab) { t.lab = false; } }); }); // لا يُكتب الجواب على الرسم
  f.essay.forEach((e) => { if (!e.nl) return; if (has || !/المتباينات/.test(e.lesson || '')) { e.nl = false; return; } has = true; if (!/(مث[ّ]?ل|تمثيل|خط الأعداد)/.test(e.q)) e.q = e.q.replace(/\s*[.؟:]\s*$/, '') + '، ثم مثّلها بيانيًا على خط الأعداد.'; });
  f.essay.forEach((e) => { if (has || e.kind === 'gfill' || !/المتباينات/.test(e.lesson || '') || !/[<>≤≥]/.test([e.q, ...(e.ex || [])].join(' ')) || /(مث[ّ]?ل|ريال|عمر|كيلو|درجة)/.test(e.q)) return; e.q = e.q.replace(/\s*[.؟:]\s*$/, '') + '، ثم مثّل مجموعة الحل بيانيًا على خط الأعداد:'; if (e.steps.length) e.steps[e.steps.length - 1].t += ' ، ثم التمثيل على خط الأعداد'; e.nl = true; has = true; });
}
// نظام معادلتين (المتوسط): حلّه أعداد صحيحة أو أنصاف، والجواب المكتوب يطابقه، والأسعار والأعداد موجبة
function mCheckSysFit(it) {
  if (it.nocorrect || it.vis || it.kind === 'gfill' || mLat()) return; const q = mfix(it.q || '');
  if (it.kind === 'mcq' && /(المخططات|الجداول|الرسوم|التمثيلات)\s+(?:السهمية\s+|البيانية\s+)?(?:الآتية|التالية)/.test(q) && !it.og) { maBad(it, 'السؤال يسأل عن رسوم في الخيارات وهي غير موجودة: اجعل الخيارات نصية والسؤال عن أزواج أو معادلات'); return; }
  const src = it.kind === 'essay' ? [it.q, ...(it.ex || [])].join(' ، ') : it.kind === 'mcq' && it.options.every((o) => mEqs2(o).length === 2) ? it.options[it.ans] : ''; if (!src) return;
  const E = []; mEqs2(src).filter((e) => Math.abs(e.a) > 1e-12 && Math.abs(e.b) > 1e-12).forEach((e) => { if (!E.some((z) => mCanonEq(z) === mCanonEq(e))) E.push(e); }); if (E.length !== 2) return; const sol = mSolve2(E[0], E[1]); if (!sol) return;
  const half = (z) => Math.abs(z * 2 - Math.round(z * 2)) < 1e-9; const ctx = /(ريال|سعر|ثمن|تذكر|اشترى|اشترت|عدد|عمر|طالب|كتاب|قلم)/.test(q); const t = `(${+sol.x.toFixed(2)} ، ${+sol.y.toFixed(2)})`;
  if ((it.kind === 'essay' && !(half(sol.x) && half(sol.y))) || (ctx && !(half(sol.x) && half(sol.y) && sol.x > 0 && sol.y > 0))) { maBad(it, 'حل النظام ليس أعدادًا منطقية ' + t); return; }
  if (it.kind === 'essay' && /(حل|أوجد|قيمتي)/.test(q)) { const T = mfix([it.answer, ...(it.steps || []).map((x) => x.t)].join(' ، ')); const N = gNums(T); if (![sol.x, sol.y].every((v) => N.some((n) => Math.abs(n - v) < 1e-6))) maBad(it, 'جواب النظام لا يطابق حله ' + t); }
}
// احتياط أخير للمقالي المركزي: فقرة لم تجتز المراجعة بعد كل المحاولات تحل محلها مسألة من الدرس نفسه تبنيها الأداة وتحسب خطواتها
function ctEssayAuto(e) {
  const L = e.lesson || ''; const N = (v) => (v < 0 ? '-' : '') + ARD(Math.abs(v)); const co = (m) => (m === 1 ? '' : m === -1 ? '-' : N(m)); const pm = (b) => (b ? (b < 0 ? ' − ' : ' + ') + ARD(Math.abs(b)) : ''); const tm = (m, v) => `${m < 0 ? ' − ' : ' + '}${Math.abs(m) === 1 ? '' : ARD(Math.abs(m))}${v}`; let q; let ex; let S; let a;
  if (/نظام|النظام/.test(L)) {
    const x = rnd(1, 7); const y = rnd(1, 7); const sub = /التعويض/.test(L); let A; let B; let C; let D; if (sub) { A = rnd(2, 4); B = rnd(2, 5); const m = rnd(2, 3); const n = y - m * x; const c = A * x + B * y; q = 'حل نظام المعادلتين الآتي بالتعويض:'; ex = [`ص = ${co(m)}س${pm(n)}`, `${co(A)}س${tm(B, 'ص')} = ${N(c)}`]; S = [`بالتعويض عن ص في المعادلة الثانية: ${co(A)}س + ${ARD(B)}(${co(m)}س${pm(n)}) = ${N(c)} ، أي ${co(A + B * m)}س = ${N(c - B * n)} ، فإن س = ${N(x)}`, `ص = ${N(m)} × ${N(x)}${pm(n)} = ${N(y)} ، والحل ( ${N(x)} ، ${N(y)} )`]; }
    else if (/الضرب/.test(L)) { const k = rnd(2, 3); B = rnd(1, 3); A = rnd(2, 4); C = rnd(1, 5); D = -k * B; if (D === -1) D = -2; const c1 = A * x + B * y; const c2 = C * x - k * B * y; q = 'حل نظام المعادلتين الآتي بالحذف باستعمال الضرب:'; ex = [`${co(A)}س${tm(B, 'ص')} = ${N(c1)}`, `${co(C)}س${tm(-k * B, 'ص')} = ${N(c2)}`]; S = [`بضرب المعادلة الأولى في ${ARD(k)}: ${co(A * k)}س${tm(B * k, 'ص')} = ${N(c1 * k)} ، ثم بالجمع: ${co(A * k + C)}س = ${N(c1 * k + c2)} ، فإن س = ${N(x)}`, `بالتعويض في المعادلة الأولى: ص = ${N(y)} ، والحل ( ${N(x)} ، ${N(y)} )`]; }
    else { A = rnd(2, 5); C = rnd(1, 4); B = rnd(1, 4); const c1 = A * x + B * y; const c2 = C * x - B * y; q = 'حل نظام المعادلتين الآتي بالحذف باستعمال الجمع:'; ex = [`${co(A)}س${tm(B, 'ص')} = ${N(c1)}`, `${co(C)}س${tm(-B, 'ص')} = ${N(c2)}`]; S = [`بجمع المعادلتين: ${co(A + C)}س = ${N(c1 + c2)} ، فإن س = ${N(x)}`, `بالتعويض في المعادلة الأولى: ص = ${N(y)} ، والحل ( ${N(x)} ، ${N(y)} )`]; } a = `( ${N(x)} ، ${N(y)} )`;
  } else if (/المطلقة/.test(L) && !/المتباينات/.test(L)) { const h = rnd(1, 9) * (Math.random() < 0.5 ? 1 : -1); const r = rnd(2, 9); q = 'حل المعادلة الآتية، موضحًا الخطوات:'; ex = [`|س${pm(h)}| = ${ARD(r)}`]; S = [`س${pm(h)} = ${ARD(r)} أو س${pm(h)} = ${N(-r)}`, `س = ${N(r - h)} أو س = ${N(-r - h)}`]; a = `${N(r - h)} ، ${N(-r - h)}`; }
  else if (/المتباينات/.test(L) && !/المركبة|المطلقة/.test(L)) { const m = rnd(2, 6); const x = rnd(-4, 4); const b = rnd(1, 9); const g = Math.random() < 0.5; q = 'حل المتباينة الآتية:'; ex = [`${ARD(m)}س + ${ARD(b)} ${g ? '>' : '≤'} ${N(m * x + b)}`]; S = [`بطرح ${ARD(b)} من الطرفين: ${ARD(m)}س ${g ? '>' : '≤'} ${N(m * x)}`, `بقسمة الطرفين على ${ARD(m)}: س ${g ? '>' : '≤'} ${N(x)}`]; a = `س ${g ? '>' : '≤'} ${N(x)}`; }
  else if (/المعادلات (ذات الخطو|المتعددة|التي تحتوي)|معادلات ذات خطوتين|معادلات تتضمن/.test(L)) { const x = rnd(-6, 9) || 3; const two = /طرفي/.test(L); const m = rnd(4, 8); const n = two ? rnd(2, m - 2) : 0; const b = rnd(1, 9); const c = (m - n) * x + b; q = 'حل المعادلة الآتية، ثم تحقق من صحة حلك:'; ex = [`${ARD(m)}س + ${ARD(b)} = ${n ? `${ARD(n)}س${pm(c)}` : N(c)}`]; S = [`${n ? `بطرح ${ARD(n)}س ثم ` : 'ب'}طرح ${ARD(b)} من الطرفين: ${co(m - n)}س = ${N(c - b)}`, `س = ${N(x)} ، والتحقق بالتعويض في المعادلة الأصلية`]; a = `س = ${N(x)}`; }
  else return e; const per = (e.mk || 2) / S.length;
  return { ...e, q, ex, exh: [], sys: [], steps: S.map((t) => ({ t, mk: per })), answer: a, nl: false, warn: false, why: '', gok: true };
}
// ----- الورقة -----
const ctInk = (s) => s.replace(/#1f6fd1|#d1342b|#1d8a4e|#8a4fd1/g, '#111');
const ctG = (g, w, t) => { const s = gSVG(g, { w }); return /(أحمر|الأزرق|أزرق|أخضر|ملوّ?ن|البنفسجي)/.test(t || '') || gWide(g) ? s : ctInk(s); };
const ctGW = (g) => (g.type === 'numberline' ? 330 : gWide(g) ? Math.min(230, gW(g)) : g.type === 'plane' ? 112 : Math.round(gW(g) * 0.72)); // مقاس رسم سؤال الاختيار
const ctGWq = (g) => (g.type === 'numberline' ? 290 : gWide(g) ? 250 : g.type === 'plane' ? 180 : Math.min(230, gW(g))); // مقاس رسم سؤال التمثيلات
const ctNL = (e) => { // خط أعداد فارغ يتسع للحل المحسوب، ولا يقع الحل في منتصفه فينكشف
  const N = [...new Set(gNums(mfix(e.answer || '')).filter(Number.isInteger))]; const lo = Math.min(...N); const hi = Math.max(...N); if (!N.length || hi - lo > 10) return numberLineSVG(null, e.q + ' ' + (e.ex || []).join(' '));
  let a = -6; if (lo < -5 || hi > 5) a = Math.floor((lo + hi) / 2) - 6 + (Math.abs(lo) % 2 ? 1 : -1); return ctInk(gSVG({ type: 'numberline', range: [a, a + 12], sol: [], pts: [] }, { w: 440 }));
};
const ctForm = (m) => (/[BD]/.test(m.form || 'A') ? 'الثاني' : 'الأول');
const ctDir = (m) => { const d = String(mDir(m)); const r = d.replace(/^إدارة التعليم في /, ''); return /\.{4}/.test(d) ? 'الإِدَارَةُ العَامَّةُ لِلتَّعْلِيمِ ..................' : /^محافظة /.test(r) ? 'إِدَارَةُ التَّعْلِيمِ بِمُحَافَظَةِ ' + r.slice(7) : /^منطقة /.test(r) ? 'الإِدَارَةُ العَامَّةُ لِلتَّعْلِيمِ بِمِنْطَقَةِ ' + r.slice(6).replace(/^مكة المكرمة$/, 'مَكَّةَ المُكَرَّمَةِ').replace(/^المدينة المنورة$/, 'المَدِينَةِ المُنَوَّرَةِ') : 'الإِدَارَةُ العَامَّةُ لِلتَّعْلِيمِ بِ' + r; };
const ctHead = (m) => ['المَمْلَكَةُ العَرَبِيَّةُ السُّعُودِيَّةُ', 'وِزَارَةُ التَّعْلِيمِ', ctDir(m)];
const ctInfo = (m) => { const az = azOn(); const s = MATH_SPECS[mspecKey(m)] || {}; const yr = ARD(String(m.year || '').trim()); return { rows: [['المادة', az ? arSubjName(m.agrade) : 'رياضيات'], ['الصف', az ? 'الثالث متوسط' : s.grade || ''], ['الزمن', hasAr(m.time) ? m.time : az ? 'ساعة ونصف' : 'ساعتان ونصف'], ['التاريخ', `..../..../${yr}هـ`], ['النموذج', ctForm(m)]], title: `أسئلة اختبار نهاية الفصل الدراسي ${m.term === '2' ? 'الثاني' : 'الأول'} (${roundAr(m)}) للعام ${yr}هـ` }; };
const ctSecs = () => { if (azOn()) return EXAM.ar.Q.map((q) => ({ s: 'ar', mk: q.mk })); const sum = (l) => l.reduce((a, x) => a + (+x.mk || 0), 0); return mSecOrder(EXAM).map((s) => ({ s, mk: sum(s === 'gf' ? EXAM.essay.filter((x) => x.kind === 'gfill') : s === 'essay' ? EXAM.essay.filter((x) => x.kind !== 'gfill') : EXAM[s]) })); };
const CT_T = { mcq: 'اختر الإجابة الصحيحة لكل مما يلي:', gf: 'استعمل التمثيلات أدناه للإجابة عن المطلوب لكل تمثيل:', tf: 'ضع كلمة صح أمام العبارة الصحيحة وكلمة خطأ أمام العبارة الخاطئة في كل مما يلي:', essay: 'أجب عن الفقرات الآتية موضحًا خطوات الحل:' };
const ctNo = (n) => `<b class="cn">${ARD(n)}</b>`;
const ctWord = (n) => (azOn() && n === 40 ? 'أربعون درجة' : '');
function ctHeaderHTML(m, ka) {
  const key = ka ? '<div class="mkey">نموذج الإجابة</div>' : ''; if (coverAny()) return ka ? key : coverHTML();
  const I = ctInfo(m); const H = ctHead(m); const Q = ctSecs(); const tot = Q.reduce((a, x) => a + x.mk, 0); const r = (i) => `<td class="k">${I.rows[i][0]}</td><td class="v">${esc(I.rows[i][1])}</td>`;
  return `${key}<table class="cth"><colgroup><col style="width:11%"><col style="width:16.5%"><col style="width:36.5%"><col style="width:20%"><col style="width:16%"></colgroup>
  <tr>${r(0)}<td class="ct3" rowspan="5">${H.map((x) => `<div>${esc(x)}</div>`).join('')}</td><td class="lg" colspan="2" rowspan="3"><img src="${LOGO}" alt=""></td></tr><tr>${r(1)}</tr><tr>${r(2)}</tr><tr>${r(3)}<td class="k">عدد الصفحات</td><td class="ctpg">${ARD(4)}</td></tr><tr>${r(4)}<td class="k">عدد الأسئلة</td><td>${ARD(Q.length)}</td></tr>
  <tr><td colspan="5" class="tt">${I.title}</td></tr></table>
  <table class="cth nm"><tr><td class="k" style="width:14%">اسم الطالب/ة</td><td></td><td class="k" style="width:14%">رقم الجلوس</td><td style="width:11%"></td><td class="k" style="width:9%">اللجنة</td><td style="width:11%"></td></tr></table>
  <table class="cth sc"><tr><td style="width:13%">السؤال</td><td style="width:18%">الدرجة رقماً</td><td style="width:20%">الدرجة كتابة</td><td style="width:16.5%">المصحح/ة</td><td style="width:16.5%">المراجع/ة</td><td style="width:16%">المدقق/ة</td></tr>
  ${Q.map((x, i) => `<tr><td>السـ(${ARD(i + 1)})ـؤال</td><td></td><td></td>${i ? '' : `<td rowspan="${Q.length + 2}"></td>`.repeat(3)}</tr>`).join('')}<tr><td rowspan="2">المجموع</td><td></td><td rowspan="2">${ctWord(tot)}</td></tr><tr><td>${fmtN(tot)}</td></tr></table>`;
}
const ctQH = (i, s, mk) => `<table class="ctqh"><tr><td class="t" rowspan="2"><u>السؤال ${AR_ORDS[i]}:</u> ${CT_T[s]}</td><td class="d" rowspan="2">درجة السـ(${ARD(i + 1)})ـؤال</td><td class="m"></td></tr><tr><td class="m">${mDeg(mk)}</td></tr></table>`;
const ctLines = (w) => `<div class="ctdl" data-w="${w}">${'<i></i>'.repeat(4)}</div>`;
const ctSteps = (e) => `<div class="mka st">${e.steps.map((x) => `${mHTML(x.t)} ← ${ARD(x.mk).replace('.', '٫')}`).join('<br>')}</div>`;
const CT_LONG = 15;
const ctIsLong = (q) => !q.og && q.options.some((o) => mText(o).length > CT_LONG);
function ctBody(ka) {
  const m = EXAM.meta; const Q = ctSecs(); let h = `<div class="ctw${ka ? ' ka' : ''}">` + ctHeaderHTML(m, ka); const open = {}; let pg = false;
  const page = () => { if (pg) h += '</div>'; h += ka ? '<div class="ctp">' : '<div class="keypage pgb"></div><div class="ctp">'; pg = true; };
  Q.forEach(({ s, mk }, i) => {
    if (s === 'mcq') {
      h += ctQH(i, s, mk);
      EXAM.mcq.forEach((q, n) => {
        const cell = (j) => `<td class="l">${MLET[j]}</td><td class="o${ka && q.ans === j ? ' ok' : ''}"><span style="unicode-bidi:isolate">${mHTML(q.options[j])}</span>${q.og ? `<div class="og">${ctG(q.og[j], 84, q.q)}</div>` : ''}</td>`;
        const side = q.g && !gWide(q.g) && q.g.type !== 'numberline'; const two = side || ctIsLong(q); const cols = two ? 4 : 8;
        h += `<table class="mq ctq"><colgroup>${(two ? (side ? [4.5, 33, 4.5, 33, 25] : [4.5, 45.5, 4.5, 45.5]) : [4, 21, 4, 21, 4, 21, 4, 21]).map((w) => `<col style="width:${w}%">`).join('')}</colgroup><tr><td class="st" colspan="${cols}">${ctNo(n + 1)} ${mHTML(q.q)}${q.g && !side ? `<div class="og">${ctG(q.g, ctGW(q.g), q.q)}</div>` : ''}</td>${side ? `<td class="gc" rowspan="3">${ctG(q.g, ctGW(q.g), q.q)}</td>` : ''}</tr>`;
        h += two ? `<tr>${cell(0)}${cell(1)}</tr><tr>${cell(2)}${cell(3)}</tr></table>` : `<tr>${[0, 1, 2, 3].map(cell).join('')}</tr></table>`;
      });
    } else if (s === 'gf') {
      page(); h += ctQH(i, s, mk);
      EXAM.essay.filter((x) => x.kind === 'gfill').forEach((e, n) => { const wd = e.g.type === 'numberline'; const g = `<div class="gr">${ctG(e.g, ctGWq(e.g), e.q)}</div>`; const L = ka ? ctSteps(e) : ctLines(2); h += `<table class="ctb"><tr><td class="n">${ctNo(n + 1)}</td><td><div class="t">${mHTML(e.q)}</div>${wd ? g.replace('"gr"', '"gr w"') + L : `<div class="fx"><div class="ln">${L}</div>${g}</div>`}</td></tr></table>`; });
    } else if (s === 'tf') {
      if (!pg) page(); else h += '<div class="ctcut"></div>'; h += ctQH(i, s, mk);
      h += `<table class="mtf cttf">${EXAM.tf.map((t, n) => `<tr><td class="n">${ctNo(n + 1)}</td><td>${mHTML(t.s)}${ka && !t.ans && t.fix ? ` <span class="mka">( الصواب: ${mHTML(t.fix)} )</span>` : ''}</td><td class="a${ka ? ' mka' : ''}">${ka ? (t.ans ? 'صح' : 'خطأ') : '(&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;)'}</td></tr>`).join('')}</table>`;
    } else {
      page(); h += ctQH(i, s, mk);
      EXAM.essay.filter((x) => x.kind !== 'gfill').forEach((e, n) => { h += `<table class="ctb"><tr><td class="n">${ctNo(n + 1)}</td><td><div class="t">${mHTML(e.q)}</div>${e.ex.length ? `<div class="ex">${e.ex.map(mHTML).join('<br>')}</div>` : ''}${ka ? ctSteps(e) : ctLines(Math.max(1, e.steps.length))}${e.nl ? `<div class="c">${ctNL(e)}</div>` : ''}</td></tr></table>`; });
    }
  });
  h += `<div class="ctend">** انتهت الأسئلة، تمنياتنا لكم بالتوفيق **</div>${pg ? '</div>' : ''}`; void open;
  return h + (ka ? mathReference() : '') + '</div>';
}
// أسطر الإجابة المنقّطة تملأ ما بقي من صفحتها بالضبط، ثم يُكتب عدد الصفحات الفعلي في الكليشة
function ctFit(root, pageH) {
  azFit(root, pageH);
  root.querySelectorAll('.ctw:not(.ka) .ctp').forEach((p) => {
    const D = [...p.querySelectorAll('.ctdl')]; if (!D.length) return; const lh = D[0].firstElementChild.getBoundingClientRect().height || 25; const H = () => p.getBoundingClientRect().height; const av = pageH - 12; const tf = [...p.querySelectorAll('.cttf td')];
    const bag = D.flatMap((d) => Array(+d.dataset.w || 1).fill(d)); let i = 0; for (let g = 0; g < 90 && H() + lh <= av; g++, i++) { const d = bag[i % bag.length]; if (tf.length && d.children.length >= 8) { if (D.every((z) => z.children.length >= 8)) break; continue; } const l = document.createElement('i'); d.appendChild(l); if (H() > av) { l.remove(); break; } }
    if (tf.length) { let h = 25; while (h < 48 && H() < av - 8) { h += 1; tf.forEach((t) => { t.style.setProperty('height', h + 'px', 'important'); }); } if (H() > av) tf.forEach((t) => { t.style.setProperty('height', h - 1 + 'px', 'important'); }); for (let y = lh; y < 34 && H() < av; ) { y += 1; D.forEach((d) => [...d.children].forEach((e) => { e.style.height = y + 'px'; })); if (H() > av) { D.forEach((d) => [...d.children].forEach((e) => { e.style.height = y - 1 + 'px'; })); break; } } }
    for (let g = 0; g < 30 && H() > av; g++) { const d = D.filter((z) => z.children.length > 2).sort((a, b) => b.children.length - a.children.length)[0]; if (!d) break; d.lastElementChild.remove(); }
  });
}
function ctCount(root, pageH) {
  const b0 = root.getBoundingClientRect().top; root.querySelectorAll('.ctw:not(.ka)').forEach((w) => { const r = w.getBoundingClientRect(); const cv = w.querySelector('.covpg') ? 1 : 0; const n = Math.max(1, Math.ceil((r.bottom - b0 - 14) / pageH) - Math.floor((r.top - b0 + 14) / pageH) - cv); w.querySelectorAll('.ctpg').forEach((e) => { e.textContent = ARD(n); }); });
}
const ctN = (html) => (html.match(/class="ctw"/g) || []).length * (4 + (coverOn() ? 1 : 0)) + (html.match(/class="ctw szw"/g) || []).length * (5 + (coverOn() ? 1 : 0)) + (html.match(/class="ctw ecw"/g) || []).length * (4 + (coverOn() ? 1 : 0)); // أربع صفحات لكل نموذج: تُضغط الورقة قليلًا عند الحاجة
// إطار الصفحة المزدوج وفي أسفله داخل الإطار رقم الصفحة بين قوسين و«يتبع»
const CT_FR = { x: 9, y: 8, b: 8 };
function ctFrameHTML(i, n, starts, cover) {
  if (!ctOn()) return null; const t = pgNoTxt(i, cover, starts); if (!t) return ''; const nx = (starts || [0]).find((z) => z > i); const last = i === (nx == null ? n : nx) - 1;
  if (ectOn()) { let e = nx == null ? n : nx; return `<div style="position:absolute;top:${CT_FR.y}mm;left:${CT_FR.x}mm;right:${CT_FR.x}mm;bottom:${CT_FR.b}mm;border:4px double #000;pointer-events:none;z-index:2"></div>${ectFootHTML(+t, +t + e - 1 - i)}`; }
  return `<div style="position:absolute;top:${CT_FR.y}mm;left:${CT_FR.x}mm;right:${CT_FR.x}mm;bottom:${CT_FR.b}mm;border:4px double #000;pointer-events:none;z-index:2"></div><div style="position:absolute;bottom:${CT_FR.b + 2}mm;left:0;right:0;text-align:center;font:bold 13px Arial,sans-serif;direction:rtl;z-index:3">(${t})</div>${last || azOn() || szOn() ? '' : `<div style="position:absolute;bottom:${CT_FR.b + 2}mm;left:${CT_FR.x + 5}mm;font:bold 13px Arial,sans-serif;direction:rtl;z-index:3">يتبع ←</div>`}`;
}
function ctFrameCanvas(cx, k, no, last, PW, PH, all) { // k: بكسل لكل مم
  const { x, y, b } = CT_FR; cx.save(); cx.strokeStyle = '#000'; cx.fillStyle = '#000'; cx.lineWidth = 0.32 * k; [0, 0.85].forEach((d) => cx.strokeRect((x + d) * k, (y + d) * k, PW - 2 * (x + d) * k, PH - (y + b + 2 * d) * k));
  if (ectOn()) { ectFootCanvas(cx, k, no, all || no, PW, PH); cx.restore(); return; }
  cx.font = `bold ${3.5 * k}px Arial, sans-serif`; cx.textBaseline = 'middle'; cx.direction = 'rtl'; cx.textAlign = 'center'; cx.fillText(`(${ARD(no)})`, PW / 2, PH - (b + 4) * k); if (!last && !azOn() && !szOn()) { cx.textAlign = 'left'; cx.fillText('يتبع ←', (x + 5) * k, PH - (b + 4) * k); } cx.restore();
}
const CT_CSS = `
@font-face{font-family:CtAmiri;font-weight:700;src:url(${FONT_AMIRI}) format('woff2')}
.msheet .ctw{font-size:12pt;line-height:1.35}
.msheet .ctw table.cth td{text-align:center;padding:2px 5px;font-weight:700;font-size:11pt;height:27px}.msheet .ctw table.cth td.ct3{font-family:CtAmiri,'Traditional Arabic',serif;font-size:15.5pt;line-height:1.75;padding:0 2px}.msheet .ctw table.cth td.ct3 div:last-child{font-size:12.5pt;white-space:nowrap}
.msheet .ctw table.cth td.lg img{height:66px;max-width:96%;object-fit:contain}.msheet .ctw table.cth td.tt{font-size:13pt;height:32px}.msheet .ctw table.cth.nm{margin-top:-1.2px}.msheet .ctw table.cth.nm td{height:34px}.msheet .ctw table.cth.sc{margin-top:6px}.msheet .ctw table.cth.sc td{height:23px;padding:0 5px}
.msheet .ctw table.ctqh{margin:9px 0 3px;break-inside:avoid}.msheet .ctw table.ctqh td{font-weight:700;padding:2px 8px}.msheet .ctw table.ctqh td.t{font-size:12.5pt}.msheet .ctw table.ctqh td.d{width:17%;text-align:center;font-size:10.5pt}.msheet .ctw table.ctqh td.m{width:18%;text-align:center;height:21px;font-size:10.5pt}
.msheet .cn{display:inline-block;width:21px;height:21px;line-height:19px;border:1.3px solid #000;border-radius:50%;text-align:center;font-size:10.5pt;font-weight:700}
.msheet .ctw table.ctq{table-layout:fixed;margin-bottom:2px}.msheet .ctw table.ctq td.st{padding:3px 6px;font-size:12pt}.msheet .ctw table.ctq td.l{text-align:center;padding:1px 2px;font-weight:700}.msheet .ctw table.ctq td.o{width:auto;text-align:center;padding:2px 5px}.msheet .ctw table.ctq td.gc{width:auto;padding:2px}
.msheet .ctw table.ctb{margin-bottom:3px;break-inside:avoid}.msheet .ctw table.ctb td{vertical-align:top;padding:5px 9px}.msheet .ctw table.ctb td.n{width:44px;vertical-align:middle;text-align:center}.msheet .ctb .t{font-weight:700}.msheet .ctb .ex{text-align:center;font-size:13.5pt;font-weight:700;margin:3px 0}.msheet .ctb .st{margin:5px 4px;line-height:1.8}
.msheet .ctb .fx{display:flex;gap:10px;align-items:center}.msheet .ctb .ln{flex:1;min-width:0}.msheet .ctb .gr{flex:0 0 auto;padding-top:4px}.msheet .ctb .gr.w{text-align:center}
.msheet .ctdl i{display:block;height:25px;border-bottom:1.6px dotted #222}
.msheet .ctw table.cttf td{height:34px}.msheet .ctw table.cttf td.n{width:44px}.msheet .ctw table.cttf td.a{width:92px;font-size:12pt}
.msheet .ctcut{border-top:1.6px dashed #222;margin:9px 0}.msheet .ctend{text-align:center;font-weight:700;margin:8px 0 0;font-family:CtAmiri,'Traditional Arabic',serif;font-size:13pt}
.msheet .cmpx .ctq td.st,.msheet.cmpx .ctq td.st,.msheet.cmpx .ctq td.o{padding-top:1px;padding-bottom:1px}`;
// ----- Word -----
function ctCircle(n) { const k = 'cn' + n; if (MIMG.has(k)) return MIMG.get(k); const r = mCanvasPNG(20, 20, (cx) => { cx.lineWidth = 1.2; cx.strokeStyle = cx.fillStyle = '#000'; cx.beginPath(); cx.arc(10, 10, 8.8, 0, 7); cx.stroke(); cx.font = 'bold 12px Arial'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(ARD(n), 10, 10.8); }); MIMG.set(k, r); return r; }
function ctHeadImg(m) { const L = ctHead(m); const k = 'cth' + L.join('|'); if (MIMG.has(k)) return MIMG.get(k); const r = mCanvasPNG(262, 112, (cx) => { cx.fillStyle = '#000'; cx.direction = 'rtl'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; L.forEach((t, i) => { let z = i === 2 ? 17 : 21; do { cx.font = `bold ${z}px CtAmiri, Arial`; z -= 0.5; } while (cx.measureText(t).width > 256 && z > 9); cx.fillText(t, 131, 20 + i * 36); }); }); MIMG.set(k, r); return r; }
const ctSvgs = (f) => (f.subj === 'math' && f.meta && isCt(f.meta) ? [...f.mcq.flatMap((q) => [...(q.g ? [ctG(q.g, ctGW(q.g), q.q)] : []), ...(q.og || []).map((g) => ctG(g, 84, q.q))]), ...f.essay.flatMap((e) => [...(e.kind === 'gfill' ? [ctG(e.g, ctGWq(e.g), e.q)] : []), ...(e.nl ? [ctNL(e)].filter((x) => /^<svg/.test(x)) : [])])] : []);
function ctHeadDocx(D, ka, k, X) {
  const { T, P, Cc, Tb, R, gap, CEN } = X; const m = EXAM.meta; const Q = ctSecs(); const c = (t, o = {}) => Cc(P([T(t, { b: true, size: o.size || 22 })], { align: CEN, after: 0 }), o); const im = (z) => new D.ImageRun({ data: z.data, transformation: { width: Math.round(z.w), height: Math.round(z.h) } });
  if (!coverAny()) {
    k.length = 0; if (ka) k.push(P([T('نموذج الإجابة', { b: true, red: true, size: 30 })], { align: CEN, after: 80 })); const I = ctInfo(m); const r = (i) => [c(I.rows[i][0]), c(I.rows[i][1])];
    k.push(Tb([1150, 1750, 3950, 2050, 1600], [
      R([...r(0), Cc(new D.Paragraph({ alignment: CEN, children: [im(ctHeadImg(m))] }), { rows: 5 }), Cc(new D.Paragraph({ alignment: CEN, children: [docxImgRun(D, LOGO, 122, 65)] }), { rows: 3, span: 2 })]), R(r(1)), R(r(2)), R([...r(3), c('عدد الصفحات'), c(ARD(4))]), R([...r(4), c('عدد الأسئلة'), c(ARD(Q.length))]), R([c(I.title, { span: 5, size: 26 })], { h: 440 })]));
    k.push(gap(20)); k.push(Tb([1450, 4350, 1450, 1150, 950, 1150], [R([c('اسم الطالب/ة'), c(''), c('رقم الجلوس'), c(''), c('اللجنة'), c('')], { h: 480 })])); k.push(gap(90)); const tot = Q.reduce((a, x) => a + x.mk, 0); const big = () => c('', { rows: Q.length + 3 - 1 });
    k.push(Tb([1400, 1900, 2100, 1700, 1700, 1700], [R(['السؤال', 'الدرجة رقماً', 'الدرجة كتابة', 'المصحح/ة', 'المراجع/ة', 'المدقق/ة'].map((t) => c(t))), ...Q.map((x, i) => R([c(`السـ(${ARD(i + 1)})ـؤال`), c(''), c(''), ...(i ? [] : [big(), big(), big()])])), R([c('المجموع', { rows: 2 }), c(''), c(ctWord(tot), { rows: 2 })]), R([c(fmtN(tot))])]));
  }
}
function ctDocx(D, ka, k, X) { // يعيد فقرات الورقة، و{ brk: 1 } حيث تبدأ صفحة (قسم) جديدة
  const { T, runs, P, Cc, Tb, R, gap, CEN, ALL, sb } = X; const m = EXAM.meta; const Q = ctSecs(); const W = 10500; const c = (t, o = {}) => Cc(P([T(t, { b: true, size: o.size || 22 })], { align: CEN, after: 0 }), o); const im = (z, w) => new D.ImageRun({ data: z.data, transformation: { width: Math.round(z.w * (w || 1)), height: Math.round(z.h * (w || 1)) } });
  const PD = 14; const no = (n, w) => im(ctCircle(n), w); const svg = (s, mx) => { const z = GPNG.get(s); return z ? im(z, Math.min(1, (mx || 1e4) / z.w)) : T(''); }; const pic = (s, mx) => new D.Paragraph({ alignment: CEN, spacing: { before: 20, after: 20 }, children: [svg(s, mx)] });
  ctHeadDocx(D, ka, k, X);
  const head = (i, s, mk) => { k.push(gap(110)); k.push(Tb([6900, 1800, 1800], [R([Cc(P([new D.TextRun({ text: `السؤال ${AR_ORDS[i]}:`, bold: true, boldComplexScript: true, size: 24, sizeComplexScript: 24, font: 'Arial', rightToLeft: true, underline: {} }), T(' ' + CT_T[s], { b: true, size: 24 })], { after: 0, keep: true }), { rows: 2 }), c(`درجة السـ(${ARD(i + 1)})ـؤال`, { rows: 2, size: 20 }), c('')]), R([c(mDeg(mk), { size: 20 })])])); k.push(new D.Paragraph({ keepNext: true, spacing: { before: 0, after: 0, line: 60, lineRule: D.LineRuleType.EXACT }, children: [] })); };
  const dl = (w) => new D.Paragraph({ bidirectional: true, spacing: { before: 170, after: 0 }, tabStops: [{ type: D.TabStopType.RIGHT, position: w, leader: D.LeaderType.DOT }], children: [new D.TextRun({ children: [new D.Tab()], size: 20, font: 'Arial' })] });
  const dls = (n, w = 9450) => Array.from({ length: n }, () => dl(w)); const steps = (e) => e.steps.map((st) => P([...runs(st.t, { red: true, b: true }), T(`  ← ${ARD(st.mk).replace('.', '٫')}`, { red: true, b: true })], { after: 40 })); let pg = false; const page = () => { pg = true; k.push(ka ? gap(160) : { brk: 1 }); };
  Q.forEach(({ s, mk }, i) => {
    if (s === 'mcq') {
      head(i, s, mk);
      EXAM.mcq.forEach((q, n) => {
        const side = q.g && !gWide(q.g) && q.g.type !== 'numberline'; const two = side || ctIsLong(q); const opt = (j) => { const ok = ka && q.ans === j; return [c(MLET[j], { size: 21, pd: PD }), Cc([P(runs(q.options[j], { red: ok, b: ok, size: 22 }), { align: CEN, after: 0 }), ...(q.og ? [pic(ctG(q.og[j], 84, q.q))] : [])], { pd: PD, fill: ok ? 'FDE2E2' : undefined })]; };
        const stem = [P([no(n + 1, 0.85), T(' '), ...runs(q.q, { b: true, size: 23 })], { after: 0, keep: true }), ...(q.g && !side ? [pic(ctG(q.g, ctGW(q.g), q.q))] : [])];
        if (two) { const w = side ? [450, 3450, 450, 3450, 2700] : [450, 4800, 450, 4800]; k.push(Tb(w, [R([Cc(stem, { span: 4, pd: PD }), ...(side ? [Cc(pic(ctG(q.g, ctGW(q.g), q.q), 112), { rows: 3, pd: PD })] : [])]), R([...opt(0), ...opt(1)]), R([...opt(2), ...opt(3)])])); }
        else k.push(Tb([425, 2200, 425, 2200, 425, 2200, 425, 2200], [R([Cc(stem, { span: 8, pd: PD })]), R([0, 1, 2, 3].flatMap(opt))]));
        k.push(gap(10));
      });
    } else if (s === 'gf') {
      page(); head(i, s, mk);
      EXAM.essay.filter((x) => x.kind === 'gfill').forEach((e, n) => {
        const g = pic(ctG(e.g, ctGWq(e.g), e.q)); const nN = Cc(new D.Paragraph({ alignment: CEN, children: [no(n + 1)] }), {}); const q = P(runs(e.q, { b: true }), { after: 60, keep: true }); const nb = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
        if (e.g.type === 'numberline') k.push(Tb([700, 9800], [R([nN, Cc([q, g, ...(ka ? steps(e) : dls(6)), P('', { after: 0 })])])]));
        else { const nbs = { top: nb, bottom: nb, left: nb, right: nb }; k.push(Tb([700, 9800], [R([nN, Cc([q, Tb([6100, 3450], [R([Cc(ka ? steps(e) : dls(8, 5850), { borders: nbs }), Cc(g, { borders: nbs })])]), P('', { after: 0, size: 8 })])])])); } k.push(gap(50));
      });
    } else if (s === 'tf') {
      if (!pg) page(); else k.push(new D.Paragraph({ spacing: { before: 0, after: 0, line: 160, lineRule: D.LineRuleType.EXACT }, border: { bottom: { style: D.BorderStyle.DASHED, size: 8, color: '000000', space: 1 } }, children: [] })); head(i, s, mk);
      k.push(Tb([700, 8300, 1500], EXAM.tf.map((t, n) => R([Cc(new D.Paragraph({ alignment: CEN, children: [no(n + 1)] })), Cc(P([...runs(t.s), ...(ka && !t.ans && t.fix ? [T('  ( الصواب: ', { red: true, size: 20 }), ...runs(t.fix, { red: true, size: 20 }), T(' )', { red: true, size: 20 })] : [])], { after: 0 })), Cc(P([T(ka ? (t.ans ? 'صح' : 'خطأ') : '(            )', { b: true, red: ka })], { align: CEN, after: 0 }))], { h: 600 }))));
    } else {
      page(); head(i, s, mk); const E = EXAM.essay.filter((x) => x.kind !== 'gfill'); const tw = E.reduce((a, e) => a + Math.max(1, e.steps.length), 0); const room = 33 - E.reduce((a, e) => a + 1 + (e.ex || []).length + (e.nl ? 2 : 0), 0);
      E.forEach((e, n) => { k.push(Tb([700, 9800], [R([Cc(new D.Paragraph({ alignment: CEN, children: [no(n + 1)] })), Cc([P(runs(e.q, { b: true }), { after: 50, keep: true }), ...e.ex.map((x) => P(runs(x, { b: true, size: 26 }), { align: CEN, after: 40, keep: true })), ...(ka ? steps(e) : dls(Math.max(2, Math.floor((room * Math.max(1, e.steps.length)) / tw)))), ...(e.nl ? [GPNG.get(ctNL(e)) ? pic(ctNL(e), 440) : new D.Paragraph({ alignment: CEN, spacing: { before: 60, after: 20 }, children: [im(mNumberLineImg())] })] : []), P('', { after: 0, size: 8 })])])])); k.push(gap(50)); });
    }
  });
  k.push(P([T('** انتهت الأسئلة، تمنياتنا لكم بالتوفيق **', { b: true })], { align: CEN, before: 60, after: 0 }));
}
function ctSections(D, x) { // أقسام Word: كل صفحة تبدأ قسمًا، و«يتبع» في تذييل كل قسم عدا الأخير، والترقيم متصل
  const parts = [[]]; x.kids.forEach((z) => { if (z && z.brk) parts.push([]); else parts[parts.length - 1].push(z); });
  const bd = { style: D.BorderStyle.DOUBLE, size: 6, color: '000000', space: 20 }; const foot = (more) => new D.Footer({ children: [new D.Paragraph({ bidirectional: true, tabStops: [{ type: D.TabStopType.CENTER, position: 5250 }, { type: D.TabStopType.RIGHT, position: 10400 }], children: [new D.TextRun({ children: ['\t(', D.PageNumber.CURRENT, ')'], bold: true, size: 22, font: 'Arial', rightToLeft: true }), ...(more && !azOn() && !szOn() ? [new D.TextRun({ text: '\tيتبع ←', bold: true, boldComplexScript: true, size: 22, sizeComplexScript: 22, font: 'Arial', rightToLeft: true })] : [])] })] });
  return parts.map((kids, i) => { const cv = x.cv && !i; const pg = docxPg(D, { size: { width: 11906, height: 16838 }, margin: { top: 640, bottom: 900, left: 700, right: 700, footer: 480 }, borders: { pageBorders: { display: cv ? 'notFirstPage' : 'allPages', offsetFrom: 'page' }, pageBorderTop: bd, pageBorderBottom: bd, pageBorderLeft: bd, pageBorderRight: bd } }, x.cv); if (i) delete pg.pageNumbers.start; return { properties: { titlePage: cv, page: pg }, footers: { default: foot(i < parts.length - 1), first: cv ? new D.Footer({ children: [new D.Paragraph({ children: [] })] }) : undefined }, children: kids }; });
}
{ const st = document.createElement('style'); st.textContent = CT_CSS; document.head.appendChild(st); }

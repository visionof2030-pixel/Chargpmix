// ===================== الصفوف الأولية (الأول والثاني الابتدائي) =====================
// قالب الصفوف الأولية: السؤال الأول ١٥ اختيار (دائرة حول الإجابة) · الثاني ٣ صح وخطأ · الثالث أكمل ·
// الرابع والخامس جمع وطرح رأسي (تولّدها الأداة وتحسب إجابتها) · السادس مسألة لفظية (درجتان). المجموع ٤٠.
const isPrimP = (p) => /^p\d/.test((p && p.mgrade) || '');
const isPrimF = (f) => !!f && f.subj === 'math' && isPrimP(f.meta);
const isPrim = () => (EXAM ? isPrimF(EXAM) : isPrimP(prefs()) && prefs().subject === 'math');
const P_ADD = /جمع/; const P_SUB = /طرح/;
function mathBlueprintP(chs, p) {
  const cells = mathCells(chs, perTot(p));
  const toks = []; cells.forEach((x) => { for (let i = 0; i < x.v; i++) toks.push({ ci: x.ci, lv: x.lv }); });
  const chTxt = (ci) => chs[ci].title + ' ' + chs[ci].lessons.map((l) => l.name).join(' ');
  const addCh = chs.map((c, ci) => ci).filter((ci) => P_ADD.test(chs[ci].title) && !P_SUB.test(chs[ci].title));
  const subCh = chs.map((c, ci) => ci).filter((ci) => P_SUB.test(chs[ci].title));
  const take = (filter, n = 1) => { const out = []; for (const lv of ['ت', 'س', 'م']) for (const t of toks) { if (out.length >= n) break; if (!t.used && t.lv === lv && filter(t)) { t.used = true; out.push(t); } } return out; };
  // الجمع والطرح الرأسي: من درجات فصول الجمع والطرح نفسها (درجتان لكل فقرة)، حتى ٤ لكل منهما
  const cap = (list) => toks.filter((t) => list.includes(t.ci)).length;
  const PM = !!perOf(p); let nAdd = Math.min(PM ? 1 : 4, Math.floor(cap(addCh) / 2)); let nSub = Math.min(PM ? 1 : 4, Math.floor(cap(subCh) / 2));
  const calc = [];
  const mkCalc = (op, ci) => { const ts = take((t) => t.ci === ci, 2); return ts.length === 2 ? { kind: 'calc', op, ci, lv: ts[0].lv, mk: 2 } : null; };
  for (let i = 0; i < nAdd; i++) { const c = mkCalc('+', addCh[i % addCh.length]); if (c) calc.push(c); }
  for (let i = 0; i < nSub; i++) { const c = mkCalc('-', subCh[i % subCh.length]); if (c) calc.push(c); }
  // المسألة اللفظية: درجتان، يُفضَّل من فصل جمع أو طرح
  const wf = [...addCh, ...subCh]; let w = take((t) => wf.includes(t.ci), 2); if (w.length < 2) { w.forEach((t) => { t.used = false; }); w = take(() => true, 2); }
  const word = w.length === 2 ? [{ kind: 'word', ci: w[0].ci, lv: w.find((t) => t.lv === 'س') ? 'س' : w[0].lv, mk: 2 }] : [];
  // صح وخطأ (٣) من المعرفة، ثم الاختيار من متعدد (١٥)، والباقي «أكمل» بدرجتين
  const custom = isMcnt(p); const W = custom ? mcWof(p) : { mc: 1, tf: 1 }; const nTf = custom ? Math.round(+p.mtf * W.tf) : PM ? 2 : 3; const nMc = custom ? Math.round(+p.mmc * W.mc) : PM ? 8 : 15; let tf = take((t) => t.lv === 'م', nTf); if (tf.length < nTf) tf.push(...take(() => true, nTf - tf.length));
  tf = wfy(tf, W.tf);
  let mcq = []; const byCh = {}; toks.filter((t) => !t.used).forEach((t) => { (byCh[t.ci] = byCh[t.ci] || []).push(t); });
  while (mcq.length < nMc) { let added = false; for (const ci of Object.keys(byCh)) { if (mcq.length >= nMc) break; const t = byCh[ci].find((x) => !x.used); if (t) { t.used = true; mcq.push(t); added = true; } } if (!added) break; }
  const rest = toks.filter((t) => !t.used); const fill = [];
  while (rest.length >= 2) { const a = rest.shift(); let j = rest.findIndex((t) => t.ci === a.ci); if (j < 0) j = 0; const b = rest.splice(j, 1)[0]; fill.push({ kind: 'fill', ci: a.ci, lv: a.lv === 'م' ? b.lv : a.lv, mk: 2 }); }
  mcq = wfy(mcq, W.mc);
  if (rest.length) mcq.push(rest[0]); // لا يحدث عادة
  // الأهداف: بالتناوب على الدروس
  const queues = {};
  const queue = (ci, lv) => {
    const k = ci + lv; if (queues[k] && queues[k].length) return queues[k];
    const key = { 'م': 'k', 'ت': 'a', 'س': 'r' }[lv]; const ls = chs[ci].lessons.map((l, li) => divSort(shuffle(l[key].map((o) => ({ li, obj: o }))), chs[ci].n));
    const out = []; let more = true; while (more) { more = false; for (const L of shuffle(ls)) { const x = L.shift(); if (x) { out.push(x); more = true; } } }
    queues[k] = out; return out;
  };
  const objFor = (ci, lv, re) => {
    if (re) { const ls = chs[ci].lessons.map((l, li) => ({ l, li })).filter(({ l }) => re.test(l.name)); if (ls.length) { const { l, li } = ls[Math.floor(Math.random() * ls.length)]; return { li, obj: (l.a[0] || l.k[0] || l.name) }; } }
    for (const l2 of [lv, 'ت', 'م', 'س']) { const q = queue(ci, l2); if (q.length) return q.shift(); }
    return { li: 0, obj: chs[ci].title };
  };
  const mk = (kind) => (t) => {
    const c = chs[t.ci]; const re = t.kind === 'calc' ? (t.op === '+' ? /رأسي|إعادة التجميع|جمع عدد|جمع العشرات|جمع ثلاثة|جمع الأعداد/ : /طرح عدد|إعادة التجميع|طرح العشرات|الطرح بدون|طرح الأعداد|الأصفار/) : t.kind === 'word' ? /المسألة|جملة عددية|قصص/ : null;
    const o = objFor(t.ci, t.lv, re); const L = c.lessons[o.li] || {};
    return { kind: t.kind || kind, op: t.op, ci: t.ci, ch: c.n, chTitle: c.title, lesson: L.name || '', li: o.li, page: L.p || 0, ref: L.nt || '', lv: t.lv, obj: o.obj, mk: t.mk || 1 };
  };
  const byPos = (a, b) => a.ch - b.ch || a.li - b.li;
  const M = mcq.map(mk('mcq')).sort(byPos);
  const want = p.mgraphs == null ? 2 : +p.mgraphs; const G_RE = /الإشارات|بالصور|الأعمدة|البيانات|التمثيل/;
  const cand = shuffle(M.filter((it) => G_RE.test(it.obj + ' ' + it.lesson)));
  for (const it of cand) { if (M.filter((x) => x.graph).length >= want) break; it.graph = true; }
  // رسوم تولّدها الأداة (الأول: عدّ ومقارنة وجمع بالصور · الثاني: قطع القيمة المنزلية)
  const pg = p.mgrade; const free = () => M.filter((x) => !x.graph && !x.vis);
  const setVis = (kind, test, n) => { for (const it of shuffle(free().filter(test))) { if (n <= 0) break; it.vis = kind; n--; } };
  if (pg === 'p1') {
    M.forEach((it) => { if (/^(فوق|أعلى|قبل) ،/.test(it.lesson || '')) { it.vis = 'pos'; it.graph = false; } }); // أسئلة المواضع بصورة دائمًا: بلا صورة تصح أكثر من إجابة
    const CN = (it) => /الأعداد حتى/.test(it.chTitle) && /الأعداد|قراءة|العدد/.test(it.lesson);
    const plan = [['count', CN], ['compare', (it) => /أكثر من|يساوي|مقارنة الأعداد/.test(it.lesson)], ['addpic', (it) => /الجمع/.test(it.chTitle) && /قصص|تمثيل|جمل|تكوين/.test(it.lesson)],
      ['shape', (it) => /التصنيف/.test(it.lesson)], ['nline', (it) => /الأعداد حتى/.test(it.chTitle) && /ترتيب|الترتيبي|مقارنة|الأعداد/.test(it.lesson)], ['tframe', (it) => /الأعداد حتى|الجمع/.test(it.chTitle) && /تكوين|الأعداد/.test(it.lesson)]];
    const nv = PM ? 3 : 6; let have = 0;
    for (const [k, t] of shuffle(plan)) { if (have >= nv) break; const before = M.filter((x) => x.vis).length; setVis(k, t, 1); if (M.filter((x) => x.vis).length > before) have++; }
    if (have < nv) setVis('count', CN, nv - have);
    have = M.filter((x) => x.vis).length; if (have < nv) setVis('count', () => true, nv - have);
  } else if (pg === 'p3') {
    const nv = PM ? 2 : 4; let have = 0; const used = new Set();
    const plan = [['qarr', /الضرب|الشبكات/, /الضرب/], ['qgrp', /معنى الضرب|الضرب/, /الضرب/], ['qpv', /القيمة المنزلية/, /القيمة المنزلية/], ['qrnd', /التقريب/, /القيمة المنزلية/], ['qbar', /الجمع|الطرح|جمع|طرح/, /الجمع|الطرح/]];
    for (const pass of [0, 1]) for (const [k, reL, reC] of shuffle(plan)) { if (have >= nv) break; const c = shuffle(M.filter((x) => !x.graph && !x.vis && !used.has(x.ch + k) && (pass === 0 ? reL.test(x.lesson) : reC.test(x.chTitle)))); if (!c.length) continue; c[0].vis = k; used.add(c[0].ch + k); have++; }
  } else if (pg === 'p2') setVis('tens', (it) => /القيمة المنزلية/.test(it.chTitle) && /الآحاد|القيمة|قراءة|ترتيب|مقارنة/.test(it.lesson), PM ? 1 : 3);
  return {
    cells: cells.map((x) => ({ ch: chs[x.ci].n, lv: x.lv, req: x.req, act: x.act })),
    mcq: M, tf: tf.map(mk('tf')).sort(byPos),
    essay: [...fill.map(mk('fill')).sort(byPos), ...calc.map(mk('calc')), ...word.map(mk('word'))], custom,
  };
}
// الجمع والطرح الرأسي: الأداة تولّد الأعداد بنفسها حسب الصف والدرس، فالإجابة صحيحة دائماً
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function primCalc(spec, p, used) {
  const g1 = p.mgrade === 'p1'; const g3 = p.mgrade === 'p3'; const L = spec.lesson || '';
  let a; let b; let guard = 0;
  do {
    if (g3) { // الثالث: أعداد من رقمين أو ثلاثة أرقام مع إعادة التجميع، والطرح مع وجود الأصفار
      const three = /ثلاث|٣ أرقام|الأصفار/.test(L) || Math.random() < 0.6;
      if (spec.op === '+') { if (three) { a = rnd(105, 689); b = rnd(106, 999 - a); } else { a = rnd(15, 79); b = rnd(16, 99 - a > 16 ? 99 - a : 16); } }
      else if (/الأصفار/.test(L)) { a = rnd(2, 9) * 100 + (Math.random() < 0.5 ? 0 : rnd(1, 9)); b = rnd(101, a - 50); }
      else if (three) { a = rnd(300, 980); b = rnd(110, a - 60); }
      else { a = rnd(40, 98); b = rnd(12, a - 8); }
      guard++; continue;
    }
    if (spec.op === '+') {
      if (g1) { a = rnd(1, 9); b = rnd(0, Math.min(9, 12 - a)); }
      else if (/العشرات/.test(L)) { a = rnd(1, 7) * 10; b = rnd(1, 9 - a / 10) * 10; }
      else if (/ثلاثة/.test(L)) { a = rnd(11, 39); b = rnd(11, 39); }
      else if (/رقم واحد بإعادة/.test(L)) { a = rnd(1, 8) * 10 + rnd(2, 9); b = rnd(Math.max(2, 10 - (a % 10)), 9); }
      else if (/عددين مكونين من رقمين بإعادة|إعادة التجميع/.test(L)) { a = rnd(15, 69); b = rnd(15, 99 - a); }
      else { a = rnd(10, 88); b = Math.random() < 0.5 ? rnd(1, 9 - (a % 10) || 1) : rnd(10, 99 - a); }
      if (a + b > (g1 ? 12 : 99)) continue;
    } else {
      if (g1) { a = rnd(3, 12); b = rnd(0, a); }
      else if (/العشرات/.test(L)) { a = rnd(3, 9) * 10; b = rnd(1, a / 10 - 1) * 10; }
      else if (/رقم واحد/.test(L)) { a = rnd(21, 98); b = rnd(1, 9); }
      else if (/بدون/.test(L)) { const t = rnd(3, 9); const u = rnd(2, 9); a = t * 10 + u; b = rnd(1, t - 1) * 10 + rnd(0, u); }
      else { a = rnd(30, 98); b = rnd(11, a - 5); }
    }
    guard++;
  } while ((a < 0 || b < 0 || (spec.op === '-' && b > a) || used.has(a + spec.op + b)) && guard < 50);
  used.add(a + spec.op + b);
  return { ...spec, kind: 'calc', a, b, answer: spec.op === '+' ? a + b : a - b, gok: true, warn: false, why: '' };
}

// ===== رسوم الصفوف الأولية (الأول والثاني): أشياء للعدّ والمقارنة وقطع القيمة المنزلية — تُرسم بالكود فتطابق الإجابةُ الصورةَ دائماً =====
const OBJ_ICON = {
  apple: '<path d="M32 20c-8-6-22-2-22 14 0 14 10 26 18 26 3 0 3-2 4-2s1 2 4 2c8 0 18-12 18-26 0-16-14-20-22-14z" fill="#e53935"/><path d="M32 20c0-6 1-11 5-14" stroke="#6d4c41" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M36 14c6-6 14-4 14-4s-1 9-8 11c-4 1-6-1-6-7z" fill="#43a047"/><ellipse cx="22" cy="32" rx="4" ry="7" fill="#fff" opacity=".35"/>',
  banana: '<path d="M10 14c4 22 20 40 46 34-4 6-26 8-40-8C8 30 6 20 10 14z" fill="#fdd835" stroke="#c9a400" stroke-width="2"/><path d="M10 14l-2-5" stroke="#6d4c41" stroke-width="4" stroke-linecap="round"/>',
  star: '<path d="M32 4l8 18 20 2-15 13 5 20-18-10-18 10 5-20L4 24l20-2z" fill="#ffc107" stroke="#e09f00" stroke-width="2" stroke-linejoin="round"/>',
  ball: '<circle cx="32" cy="32" r="26" fill="#1e88e5"/><path d="M8 24c14 6 34 6 48 0M8 42c14-6 34-6 48 0" stroke="#fff" stroke-width="3" fill="none"/><path d="M32 6v52" stroke="#fff" stroke-width="3"/>',
  fish: '<path d="M6 32c12-18 30-18 40 0-10 18-28 18-40 0z" fill="#fb8c00"/><path d="M44 32l16-14v28z" fill="#ef6c00"/><circle cx="18" cy="28" r="3" fill="#fff"/><circle cx="18" cy="28" r="1.5" fill="#000"/>',
  flower: '<g fill="#ec407a"><circle cx="32" cy="14" r="10"/><circle cx="50" cy="28" r="10"/><circle cx="43" cy="49" r="10"/><circle cx="21" cy="49" r="10"/><circle cx="14" cy="28" r="10"/></g><circle cx="32" cy="34" r="9" fill="#ffd54f"/>',
  car: '<path d="M6 40v-8l8-2 8-12h20l10 12 6 2v8z" fill="#e53935"/><path d="M24 20h8v10H18zM36 20h6l6 10H36z" fill="#bbdefb"/><circle cx="20" cy="42" r="7" fill="#333"/><circle cx="46" cy="42" r="7" fill="#333"/><circle cx="20" cy="42" r="3" fill="#ccc"/><circle cx="46" cy="42" r="3" fill="#ccc"/>',
  balloon: '<path d="M32 4c-14 0-20 12-20 22s8 20 20 20 20-10 20-20S46 4 32 4z" fill="#8e24aa"/><path d="M32 46l-4 6h8z" fill="#8e24aa"/><path d="M32 52c-6 4 6 6 0 10" stroke="#666" stroke-width="2" fill="none"/><ellipse cx="22" cy="20" rx="4" ry="7" fill="#fff" opacity=".35"/>',
  pencil: '<path d="M10 54l4-12 32-32 8 8-32 32z" fill="#fdd835"/><path d="M46 10l8 8 4-4-8-8z" fill="#ec407a"/><path d="M10 54l4-12 8 8z" fill="#ffe0b2"/><path d="M10 54l2-6 4 4z" fill="#333"/>',
};
const OBJ_NAME = { apple: 'تفاحة', banana: 'موزة', star: 'نجمة', ball: 'كرة', fish: 'سمكة', flower: 'زهرة', car: 'سيارة', balloon: 'بالونة', pencil: 'قلم' };
function gP1SVG(g) {
  let s = ''; let W = 300; let H = 100;
  const wrap = () => `<svg class="mg" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="direction:ltr"><rect width="${W}" height="${H}" fill="#fff"/>${s}</svg>`;
  if (g.type === 'shape') {
    W = 150; H = 110; const c = '#42a5f5'; const e = '#1565c0'; const k = `fill="${c}" stroke="${e}" stroke-width="3" stroke-linejoin="round"`;
    s = { circle: `<circle cx="75" cy="55" r="42" ${k}/>`, square: `<rect x="33" y="13" width="84" height="84" ${k}/>`, triangle: `<polygon points="75,10 123,100 27,100" ${k}/>`, rect: `<rect x="15" y="25" width="120" height="60" ${k}/>` }[g.shape];
    return wrap();
  }
  if (g.type === 'pos') { // مواضع الأشياء: طاولة · ثلاثة رفوف · صف مرتب من اليمين
    const pic = (k, x, y, sz) => `<g transform="translate(${x},${y}) scale(${sz / 64})">${OBJ_ICON[k]}</g>`; const wood = 'fill="#c98f5a" stroke="#7a4f27" stroke-width="2"';
    if (g.mode === 'shelf') { W = 160; H = 150; g.ics.forEach((k, i) => { s += pic(k, 63, 6 + i * 47, 34) + `<rect x="30" y="${41 + i * 47}" width="100" height="6" ${wood}/>`; }); s += `<rect x="24" y="4" width="6" height="142" ${wood}/><rect x="130" y="4" width="6" height="142" ${wood}/>`; } else if (g.mode === 'row') {
      W = 230; H = 74; g.ics.forEach((k, i) => { const x = W - 58 - i * 74; s += pic(k, x, 6, 42) + gT(x + 21, 68, ARD(i + 1), { fs: 14, b: 1 }); if (i < 2) s += `<path d="M${x - 8} 28 H${x - 24} m6 -5 l-6 5 l6 5" fill="none" stroke="#555" stroke-width="2.2"/>`; });
    } else { W = 160; H = 130; s += `<rect x="22" y="50" width="116" height="9" ${wood}/><rect x="30" y="59" width="8" height="66" ${wood}/><rect x="122" y="59" width="8" height="66" ${wood}/>` + pic(g.ics[0], 59, g.up ? 6 : 78, 42); }
    return wrap();
  }
  if (g.type === 'tframe') { // إطار العشرة: صفّان × ٥ خانات
    const cell = 30; const frames = g.frames; const gap = 16; W = frames.length * (5 * cell + 4) + (frames.length - 1) * gap + 12; H = 2 * cell + 16;
    frames.forEach((n, fi) => {
      const x0 = W - 6 - (fi + 1) * (5 * cell + 4) - fi * gap; s += `<rect x="${x0}" y="6" width="${5 * cell + 4}" height="${2 * cell + 4}" fill="#fff" stroke="#333" stroke-width="2"/>`;
      for (let i = 0; i < 10; i++) { const cx = x0 + 2 + (i % 5) * cell; const cy = 8 + Math.floor(i / 5) * cell; s += `<rect x="${cx}" y="${cy}" width="${cell}" height="${cell}" fill="none" stroke="#333" stroke-width="1.3"/>`; if (i < n) s += `<circle cx="${cx + cell / 2}" cy="${cy + cell / 2}" r="${cell / 2 - 5}" fill="#e53935"/>`; }
    });
    return wrap();
  }
  // pnl: خط أعداد من ٠ إلى max، والعدد المطلوب مخفي (سهم أحمر) أو ملوّن
  const mx = g.max; W = 300; H = 78; const x0 = 18; const dx = (W - 36) / mx; const y = 44;
  s += `<line x1="8" y1="${y}" x2="${W - 8}" y2="${y}" stroke="#333" stroke-width="2.5"/><polygon points="${W - 4},${y} ${W - 12},${y - 5} ${W - 12},${y + 5}" fill="#333"/>`;
  for (let i = 0; i <= mx; i++) { const x = x0 + i * dx; s += `<line x1="${x}" y1="${y - 7}" x2="${x}" y2="${y + 7}" stroke="#333" stroke-width="2"/>`; const hid = g.mode === 'next' ? g.n + 1 : g.n; if (i !== hid && (mx <= 12 || i % 2 === 0 || i === g.n)) s += gT(x, y + 24, ARD(i), { fs: mx > 12 ? 12 : 14, b: i === g.n ? 1 : 0 }); }
  const xn = x0 + g.n * dx; s += `<line x1="${xn}" y1="6" x2="${xn}" y2="${y - 9}" stroke="#e53935" stroke-width="3"/><polygon points="${xn},${y - 4} ${xn - 6},${y - 15} ${xn + 6},${y - 15}" fill="#e53935"/>`;
  return wrap();
}
function gObjSVG(g, opt = {}) {
  const sz = g.sz || 34; const gp = 5; const per = g.per || 5; let s = ''; let x = 4; let H = 0;
  if (g.type === 'blocks') { // القيمة المنزلية: عشرات (أعمدة من ١٠ مربعات) وآحاد
    const u = 12; const rodH = u * 10; const tens = g.tens; const ones = g.ones;
    const W0 = Math.max(60, tens * (u + 8) + 24 + (ones ? Math.ceil(ones / 5) * (u + 4) + 10 : 0) + 8); H = rodH + 10;
    let xr = 6;
    for (let t = 0; t < tens; t++) { for (let j = 0; j < 10; j++) s += `<rect x="${xr}" y="${5 + j * u}" width="${u}" height="${u}" fill="#64b5f6" stroke="#1565c0" stroke-width="1"/>`; xr += u + 8; }
    xr += 16;
    for (let o = 0; o < ones; o++) { const c = Math.floor(o / 5); const r = o % 5; s += `<rect x="${xr + c * (u + 4)}" y="${5 + r * (u + 3)}" width="${u}" height="${u}" fill="#ffb74d" stroke="#e65100" stroke-width="1"/>`; }
    const W = opt.w ? Math.max(opt.w, W0) : W0;
    return `<svg class="mg" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="direction:ltr"><rect width="${W}" height="${H}" fill="#fff"/>${s}</svg>`;
  }
  const groups = g.groups; const boxes = groups.map((gr) => { const n = gr.n; const cols = Math.min(n, per); const rows = Math.max(1, Math.ceil(n / per)); return { cols, rows, w: cols * (sz + gp) + 8, h: rows * (sz + gp) + 8 }; });
  const gap = g.op ? 34 : 18; const maxH = Math.max(...boxes.map((b) => b.h)); const lab = g.labels ? 20 : 0; H = maxH + lab + 4;
  const W = boxes.reduce((a, b) => a + b.w, 0) + gap * (boxes.length - 1) + 8;
  x = W - 4; // المجموعة الأولى على اليمين (قراءة من اليمين إلى اليسار)
  groups.forEach((gr, gi) => {
    const b = boxes[gi]; x -= b.w; const y0 = 2 + (maxH - b.h) / 2; const ic = OBJ_ICON[gr.icon || g.icon];
    s += `<rect x="${x}" y="${y0}" width="${b.w}" height="${b.h}" rx="10" fill="#fff" stroke="#666" stroke-width="1.4"/>`;
    for (let i = 0; i < gr.n; i++) { const c = i % per; const r = Math.floor(i / per); s += `<g transform="translate(${x + 4 + c * (sz + gp) + gp / 2},${y0 + 4 + r * (sz + gp) + gp / 2}) scale(${sz / 64})">${ic}</g>`; }
    if (g.labels) s += gT(x + b.w / 2, maxH + 16, g.labels[gi], { fs: 13, b: 1 });
    if (gi < groups.length - 1) { if (g.op) s += gT(x - gap / 2, 2 + maxH / 2 + 8, g.op, { fs: 26, b: 1 }); x -= gap; }
  });
  return `<svg class="mg" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="direction:ltr"><rect width="${W}" height="${H}" fill="#fff"/>${s}</svg>`;
}
// رسوم الأسئلة للصفوف الرابع–السادس: كسور مظللة · أشكال بأبعادها · زوايا (تولّدها الأداة فتطابق الإجابة الرسم)
function gGeoSVG(g) {
  let s = ''; let W = 150; let H = 130; const K = 'stroke="#1565c0" stroke-width="2.5" stroke-linejoin="round"'; const F = 'fill="#90caf9"'; const U = (n) => ARD(n) + ' سم';
  const wrap = () => `<svg class="mg" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="direction:ltr"><rect width="${W}" height="${H}" fill="#fff"/>${s}</svg>`;
  const ra = (x, y, sz = 9, dx = 1, dy = 1) => `<path d="M${x + dx * sz} ${y} L${x + dx * sz} ${y + dy * sz} L${x} ${y + dy * sz}" fill="none" stroke="#333" stroke-width="1.5"/>`;
  if (g.type === 'fcirc') {
    W = 140; H = 140; const cx = 70; const cy = 70; const r = 58; const d = g.d;
    for (let i = 0; i < d; i++) { const a0 = -Math.PI / 2 + (2 * Math.PI * i) / d; const a1 = -Math.PI / 2 + (2 * Math.PI * (i + 1)) / d; const big = a1 - a0 > Math.PI ? 1 : 0; const pt = (a) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`; s += d === 1 ? '' : `<path d="M${cx} ${cy} L${pt(a0)} A${r} ${r} 0 ${big} 1 ${pt(a1)} Z" fill="${i < g.n ? '#64b5f6' : '#fff'}" stroke="#1565c0" stroke-width="2"/>`; }
    return wrap();
  }
  if (g.type === 'fbar') {
    W = 230; H = 60; const w = 210 / g.d;
    for (let i = 0; i < g.d; i++) s += `<rect x="${10 + i * w}" y="10" width="${w}" height="40" fill="${i < g.n ? '#64b5f6' : '#fff'}" stroke="#1565c0" stroke-width="2"/>`;
    return wrap();
  }
  if (g.type === 'fgrid') {
    W = 140; H = 140; const c = 12;
    for (let i = 0; i < 100; i++) { const col = Math.floor(i / 10); const row = i % 10; s += `<rect x="${10 + col * c}" y="${10 + row * c}" width="${c}" height="${c}" fill="${i < g.n ? '#64b5f6' : '#fff'}" stroke="#78909c" stroke-width="1"/>`; }
    s += '<rect x="10" y="10" width="120" height="120" fill="none" stroke="#1565c0" stroke-width="2.5"/>';
    return wrap();
  }
  if (g.type === 'angle') {
    W = 200; H = 110; const vx = 100; const vy = 95; const th = (g.deg * Math.PI) / 180; const L = 90; const ex = vx + L * Math.cos(th); const ey = vy - L * Math.sin(th);
    s += `<line x1="${vx}" y1="${vy}" x2="${vx + L + 10}" y2="${vy}" stroke="#1565c0" stroke-width="3" stroke-linecap="round"/><line x1="${vx}" y1="${vy}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="#1565c0" stroke-width="3" stroke-linecap="round"/><circle cx="${vx}" cy="${vy}" r="3.5" fill="#1565c0"/>`;
    if (g.deg === 90) s += ra(vx, vy - 14, 14, 1, 1); else s += `<path d="M${vx + 26} ${vy} A26 26 0 0 0 ${(vx + 26 * Math.cos(th)).toFixed(1)} ${(vy - 26 * Math.sin(th)).toFixed(1)}" fill="none" stroke="#e53935" stroke-width="2.5"/>`;
    if (g.show) s += gT(vx + 46 * Math.cos(th / 2) + 4, vy - 46 * Math.sin(th / 2) + 4, ARD(g.deg) + '°', { fs: 13, b: 1 });
    return wrap();
  }
  if (g.type === 'tri3') {
    W = 210; H = 120; const a = (g.a * Math.PI) / 180; const b = (g.b * Math.PI) / 180; const AC = Math.sin(b) / Math.sin(a + b); const cx = AC * Math.cos(a); const cy = AC * Math.sin(a);
    const k = Math.min(170 / Math.max(1, cx), 90 / cy);
    const A = [20, 105]; const B = [20 + k, 105]; const C = [20 + cx * k, 105 - cy * k];
    s += `<polygon points="${A} ${B} ${C.map((v) => v.toFixed(1))}" fill="#e3f2fd" ${K}/>`;
    s += gT(A[0] + 22, A[1] - 6, ARD(g.a) + '°', { fs: 12, b: 1 }) + gT(B[0] - 22, B[1] - 6, ARD(g.b) + '°', { fs: 12, b: 1 }) + gT(C[0], C[1] + 22, '؟', { fs: 16, b: 1 });
    return wrap();
  }
  if (g.type === 'parr') { // مصفوفة: صفوف × أعمدة
    const c = 22; W = g.c * c + 24; H = g.r * c + 20;
    for (let i = 0; i < g.r; i++) for (let j = 0; j < g.c; j++) s += `<circle cx="${W - 12 - c / 2 - j * c}" cy="${10 + c / 2 + i * c}" r="7.5" fill="#e53935"/>`;
    s += `<rect x="4" y="3" width="${W - 8}" height="${H - 6}" rx="8" fill="none" stroke="#999" stroke-width="1.4"/>`;
    return wrap();
  }
  if (g.type === 'pv') { // قطع القيمة المنزلية: ألوف ومئات وعشرات وآحاد
    const defs = [['th', 28, 28, 3, '#1565c0', '#0d47a1', 1000], ['h', 22, 22, 3, '#42a5f5', '#1565c0', 100], ['t', 8, 26, 5, '#66bb6a', '#2e7d32', 10], ['o', 9, 9, 3, '#ffb74d', '#e65100', 1]]; let x = 0; const gp = 5; const cols = []; let maxH = 0;
    defs.forEach(([k, w, h, per, f, st]) => { const n = g[k]; if (!n) return; const cc = Math.min(n, per); const rr = Math.ceil(n / per); const bw = cc * (w + gp); const bh = rr * (h + gp); cols.push({ k, w, h, per, f, st, n, bw, bh }); maxH = Math.max(maxH, bh); x += bw + 18; });
    W = Math.max(300, x + 10); H = maxH + 70; let xr = W - 8;
    cols.forEach((c) => { xr -= c.bw; for (let i = 0; i < c.n; i++) { const cx = xr + (i % c.per) * (c.w + gp); const cy = 8 + Math.floor(i / c.per) * (c.h + gp); s += `<rect x="${cx}" y="${cy}" width="${c.w}" height="${c.h}" fill="${c.f}" stroke="${c.st}" stroke-width="1.3"/>`; } xr -= 18; });
    const lg = [['th', 1000, 16, 16], ['h', 100, 14, 14], ['t', 10, 6, 18], ['o', 1, 7, 7]]; let lx = W - 20;
    s += `<line x1="8" y1="${H - 50}" x2="${W - 8}" y2="${H - 50}" stroke="#ddd"/>`;
    lg.forEach(([k, v, w, h]) => { const d = defs.find((z) => z[0] === k); s += `<rect x="${lx - w}" y="${H - 42}" width="${w}" height="${h}" fill="${d[4]}" stroke="${d[5]}"/>` + gT(lx - w / 2 - 34, H - 30, ARD(v), { fs: 13, b: 1 }); lx -= 76; });
    return wrap();
  }
  if (g.type === 'rline') { // خط أعداد بعلامات (عشرات أو مئات) ونقطة بينها
    W = 300; H = 84; const t = g.ticks; const a = t[0]; const b = t[t.length - 1]; const X = (v) => 20 + ((v - a) / (b - a)) * 260; const y = 52;
    s += `<line x1="8" y1="${y}" x2="${W - 8}" y2="${y}" stroke="#333" stroke-width="2.5"/>`;
    t.forEach((v) => { s += `<line x1="${X(v)}" y1="${y - 7}" x2="${X(v)}" y2="${y + 7}" stroke="#333" stroke-width="2"/>` + gT(X(v), y + 24, ARD(v), { fs: 13, b: 1 }); });
    s += `<line x1="${X(g.n)}" y1="26" x2="${X(g.n)}" y2="${y - 6}" stroke="#e53935" stroke-width="2.5"/><polygon points="${X(g.n)},${y - 2} ${X(g.n) - 6},${y - 12} ${X(g.n) + 6},${y - 12}" fill="#e53935"/>` + gT(X(g.n), 18, ARD(g.n), { fs: 14, b: 1 });
    return wrap();
  }
  if (g.type === 'bmodel') { // نموذج شريطي: الكل وجزآن
    W = 250; H = 92; const wa = Math.max(40, Math.min(160, 210 * g.a / g.t)); const wb = 210 - wa; const lab = (k, v) => (g.unk === k ? '؟' : ARD(v));
    s += `<rect x="20" y="8" width="210" height="28" fill="#ffe0b2" stroke="#e65100" stroke-width="2"/>` + gT(125, 28, lab('t', g.t), { fs: 15, b: 1 });
    s += `<rect x="20" y="48" width="${wa}" height="28" fill="#bbdefb" stroke="#1565c0" stroke-width="2"/><rect x="${20 + wa}" y="48" width="${wb}" height="28" fill="#c8e6c9" stroke="#2e7d32" stroke-width="2"/>` + gT(20 + wa / 2, 68, lab('a', g.a), { fs: 15, b: 1 }) + gT(20 + wa + wb / 2, 68, lab('b', g.b), { fs: 15, b: 1 });
    return wrap();
  }
  if (g.type === 'rtri') { // مثلث قائم: الضلعان القائمان أ ، ب والوتر ج (المجهول ؟)
    W = 236; H = 134; const k = Math.min(140 / g.a, 85 / g.b); const x0 = 62; const y1 = 114; const B = [x0 + g.a * k, y1]; const C = [x0, y1 - g.b * k]; const lab = (key, v) => (g.unk === key ? '؟' : U(v));
    const fsOf = (t) => (t === '؟' ? 17 : 13);
    // الوتر: يُوضع نصّه خارج المثلث على العمود الموازي للوتر حتى لا يقطعه الخط
    const dx = B[0] - C[0]; const dy = B[1] - C[1]; const L = Math.hypot(dx, dy); const nx = dy / L; const ny = -dx / L; const tc = lab('c', g.c); const off = 12 + (tc === '؟' ? 4 : 22) * Math.abs(nx);
    const mx = (B[0] + C[0]) / 2 + nx * off; const my = (B[1] + C[1]) / 2 + ny * off + 5;
    s += `<polygon points="${x0},${y1} ${B} ${C}" ${F} ${K}/>` + ra(x0, y1 - 11, 11, 1, 1) + gT((x0 + B[0]) / 2, y1 + 17, lab('a', g.a), { fs: fsOf(lab('a', g.a)), b: 1 }) + gT(x0 - 8, (y1 + C[1]) / 2 + 5, lab('b', g.b), { fs: fsOf(lab('b', g.b)), b: 1, a: 'end' }) + gT(mx, my, tc, { fs: fsOf(tc), b: 1 });
    return wrap();
  }
  if (g.type === 'apair') { // زاويتان على مستقيم (متكاملتان) أو عند زاوية قائمة (متتامتان)
    W = 200; H = 115; const vx = 100; const vy = 100; const L = 85; const th = (g.a * Math.PI) / 180; const ex = vx + L * Math.cos(th); const ey = vy - L * Math.sin(th);
    const line = (x2, y2) => `<line x1="${vx}" y1="${vy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#1565c0" stroke-width="3" stroke-linecap="round"/>`;
    s += line(vx + L, vy) + line(g.tot === 180 ? vx - L : vx, g.tot === 180 ? vy : vy - L) + line(ex, ey) + `<circle cx="${vx}" cy="${vy}" r="3.5" fill="#1565c0"/>`;
    if (g.tot === 90) s += ra(vx, vy - 14, 14, 1, 1);
    const mid1 = th / 2; const rest = ((g.tot * Math.PI) / 180 - th); const mid2 = th + rest / 2;
    s += gT(vx + 46 * Math.cos(mid1) + 4, vy - 46 * Math.sin(mid1) + 4, ARD(g.a) + '°', { fs: 12, b: 1 }) + gT(vx + 44 * Math.cos(mid2), vy - 44 * Math.sin(mid2) + 4, '؟', { fs: 16, b: 1 });
    return wrap();
  }
  if (g.type === 'trans') { // مستقيمان متوازيان وقاطع: زوايا مرقمة ١–٨ (أو قيم/عبارات على زاويتين)
    W = 260; H = 150; const y1 = 44; const y2 = 108; const P = [148, y1]; const Q = [93, y2];
    const ln = (x1, ya, x2, yb, c = '#1565c0') => `<line x1="${x1}" y1="${ya}" x2="${x2}" y2="${yb}" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/>`;
    const arr = (y) => `<path d="M196 ${y - 5} L205 ${y} L196 ${y + 5}" fill="none" stroke="#1565c0" stroke-width="2"/><path d="M200 ${y - 5} L209 ${y} L200 ${y + 5}" fill="none" stroke="#1565c0" stroke-width="2"/>`;
    s += ln(12, y1, 248, y1) + ln(12, y2, 248, y2) + ln(172, 12, 69, 140, '#c62828') + arr(y1) + arr(y2);
    const lg = !!g.lab && g.nums === false && Object.values(g.lab).some((t) => String(t).length > 2); const o1 = lg ? 40 : 26; const o2 = lg ? 40 : 24;
    const pos = { 1: [P[0] - o1, y1 - 9], 2: [P[0] + o2 + 4, y1 - 9], 3: [P[0] - o1 + 2, y1 + 21], 4: [P[0] + o2, y1 + 21], 5: [Q[0] - o1, y2 - 9], 6: [Q[0] + o2 + 4, y2 - 9], 7: [Q[0] - o1 + 2, y2 + 21], 8: [Q[0] + o2, y2 + 21] };
    const lx = (y) => 172 - (y - 12) * (103 / 128); // موضع القاطع عند ارتفاع y
    for (let k = 1; k <= 8; k++) { const t = g.lab && g.lab[k] != null ? g.lab[k] : g.nums === false ? '' : ARD(k); if (t === '') continue; const fs = g.lab && g.lab[k] != null ? 13 : 14;
      if (lg && g.lab && g.lab[k] != null) { const left = k % 2 === 1; const yy = pos[k][1]; s += gT(left ? lx(yy - 4) - 9 : lx(yy - 4) + 9, yy, t, { fs, b: 1, a: left ? 'end' : 'start' }); } else s += gT(pos[k][0], pos[k][1], t, { fs, b: 1 }); }
    const hasL = (k) => !!(g.lab && g.lab[k] != null); const nm = (t, yy, kL, kR) => (!lg ? gT(20, yy - 8, t, { fs: 15, b: 1 }) : !hasL(kR) ? gT(238, yy - 8, t, { fs: 15, b: 1 }) : !hasL(kL) ? gT(20, yy - 8, t, { fs: 15, b: 1 }) : gT(238, yy + 20, t, { fs: 15, b: 1 }));
    s += nm('ℓ', y1, 1, 2) + nm('m', y2, 5, 6);
    return wrap();
  }
  if (g.type === 'venn2') { // مخطط فن لمجموعتين مع أعداد المناطق
    W = 250; H = 135; const cA = [97, 78]; const cB = [153, 78]; const r = 46;
    s += `<rect x="4" y="4" width="242" height="127" fill="none" stroke="#555" stroke-width="1.5"/><circle cx="${cA[0]}" cy="${cA[1]}" r="${r}" fill="#90caf9" fill-opacity="0.55" stroke="#1565c0" stroke-width="2.5"/><circle cx="${cB[0]}" cy="${cB[1]}" r="${r}" fill="#ffcc80" fill-opacity="0.55" stroke="#e65100" stroke-width="2.5"/>`;
    s += gT(70, 15, g.A, { fs: 12, b: 1 }) + gT(180, 15, g.B, { fs: 12, b: 1 }) + gT(76, 83, ARD(g.a), { fs: 15, b: 1 }) + gT(125, 83, ARD(g.ab), { fs: 15, b: 1 }) + gT(174, 83, ARD(g.b), { fs: 15, b: 1 });
    if (g.out != null) s += gT(232, 122, ARD(g.out), { fs: 13, b: 1, a: 'end' });
    return wrap();
  }
  if (g.type === 'solid') {
    W = 230; H = 150;
    if (g.shape === 'cyl') {
      const cx = 80; const rx = 48; const ry = 13; const top = 44; const hh = 78;
      s += `<path d="M${cx - rx} ${top} L${cx - rx} ${top + hh} A${rx} ${ry} 0 0 0 ${cx + rx} ${top + hh} L${cx + rx} ${top} Z" ${F} ${K}/><ellipse cx="${cx}" cy="${top}" rx="${rx}" ry="${ry}" fill="#bbdefb" ${K}/><line x1="${cx}" y1="${top}" x2="${cx + rx}" y2="${top}" stroke="#e53935" stroke-width="2.5"/>`;
      s += gT(cx + 4, top - 18, 'نق = ' + U(g.r), { fs: 12, b: 1, a: 'end' }) + gT(cx + rx + 6, top + hh / 2 + 4, 'ع = ' + U(g.h), { fs: 12, b: 1, a: 'end' });
      return wrap();
    }
    const sx = Math.min(95 / g.l, 55 / g.h); const fw = g.l * sx; const fh = g.h * sx; const dx = 34; const dy = -24; const x0 = 42; const y0 = 150 - 22 - fh; // الأمام
    s += `<polygon points="${x0},${y0} ${x0 + fw},${y0} ${x0 + fw + dx},${y0 + dy} ${x0 + dx},${y0 + dy}" fill="#bbdefb" ${K}/><polygon points="${x0 + fw},${y0} ${x0 + fw + dx},${y0 + dy} ${x0 + fw + dx},${y0 + fh + dy} ${x0 + fw},${y0 + fh}" fill="#64b5f6" ${K}/><rect x="${x0}" y="${y0}" width="${fw}" height="${fh}" ${F} ${K}/>`;
    s += gT(x0 + fw / 2, y0 + fh + 15, 'الطول ' + U(g.l), { fs: 12, b: 1 }) + gT(x0 - 5, y0 + fh / 2 + 4, U(g.h), { fs: 12, b: 1, a: 'start' }) + gT(x0 + fw / 2 + dx / 2 + 30, y0 + dy - 6, 'العرض ' + U(g.w), { fs: 12, b: 1, a: 'end' });
    return wrap();
  }
  if (g.type === 'stem') {
    const rows = g.rows; W = 200; H = 30 + rows.length * 20 + 24; s += gT(100, 16, 'الساق | الورقة', { fs: 13, b: 1 });
    rows.forEach((r, i) => { const y = 40 + i * 20; s += gT(88, y, ARD(r.s), { fs: 14, b: 1, a: 'start' }) + `<line x1="94" y1="${y - 14}" x2="94" y2="${y + 5}" stroke="#333" stroke-width="2"/>` + r.l.map((lf, j) => gT(110 + j * 15, y, ARD(lf), { fs: 14 })).join(''); });
    s += gT(100, H - 6, `مفتاح: ${ARD(rows[0].s)} | ${ARD(rows[0].l[0])} تعني ${ARD(rows[0].s * 10 + rows[0].l[0])}`, { fs: 11 });
    return wrap();
  }
  if (g.type === 'box') {
    W = 270; H = 96; const mx = g.axis; const X = (v) => 15 + (v / mx) * 240; const y = 36;
    s += `<line x1="${X(0)}" y1="70" x2="${X(mx)}" y2="70" stroke="#222" stroke-width="1.6"/>`;
    for (let v = 0; v <= mx; v += 5) { s += `<line x1="${X(v)}" y1="${v % 10 ? 67 : 64}" x2="${X(v)}" y2="73" stroke="#222" stroke-width="1.4"/>`; if (v % 10 === 0) s += gT(X(v), 87, ARD(v), { fs: 11 }); }
    s += `<line x1="${X(g.min)}" y1="${y}" x2="${X(g.q1)}" y2="${y}" stroke="#1565c0" stroke-width="2.5"/><line x1="${X(g.q3)}" y1="${y}" x2="${X(g.max)}" y2="${y}" stroke="#1565c0" stroke-width="2.5"/><line x1="${X(g.min)}" y1="${y - 9}" x2="${X(g.min)}" y2="${y + 9}" stroke="#1565c0" stroke-width="2.5"/><line x1="${X(g.max)}" y1="${y - 9}" x2="${X(g.max)}" y2="${y + 9}" stroke="#1565c0" stroke-width="2.5"/>`;
    s += `<rect x="${X(g.q1)}" y="${y - 15}" width="${X(g.q3) - X(g.q1)}" height="30" fill="#bbdefb" ${K}/><line x1="${X(g.med)}" y1="${y - 15}" x2="${X(g.med)}" y2="${y + 15}" stroke="#e53935" stroke-width="3"/>`;
    return wrap();
  }
  // poly
  W = 210; H = 130; const a = g.a; const b = g.b || g.a;
  if (g.shape === 'circ') {
    s += `<circle cx="100" cy="62" r="48" ${F} ${K}/><line x1="100" y1="62" x2="148" y2="62" stroke="#e53935" stroke-width="2.5"/><circle cx="100" cy="62" r="3" fill="#333"/>${gT(124, 50, 'نق = ' + U(a), { fs: 12, b: 1 })}`;
    return wrap();
  }
  const sc = Math.min(150 / (g.shape === 'para' ? a * 1.3 : a), 80 / (b || 1)); const w = a * sc; const h = b * sc; const x0 = 25; const y0 = 14;
  if (g.shape === 'rect' || g.shape === 'square') {
    s += `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" ${F} ${K}/>` + gT(x0 + w / 2, y0 + h + 18, U(a), { fs: 13, b: 1 }) + gT(x0 + w + 6, y0 + h / 2 + 4, U(b), { fs: 13, b: 1, a: 'end' });
  } else if (g.shape === 'tri') {
    const ax = x0 + w * 0.35; s += `<polygon points="${x0},${y0 + h} ${x0 + w},${y0 + h} ${ax},${y0}" ${F} ${K}/><line x1="${ax}" y1="${y0}" x2="${ax}" y2="${y0 + h}" stroke="#e53935" stroke-width="2" stroke-dasharray="5 4"/>` + ra(ax, y0 + h - 10, 10, 1, 1) + gT(x0 + w / 2, y0 + h + 18, U(a), { fs: 13, b: 1 }) + gT(ax + 5, y0 + h / 2 + 4, U(b), { fs: 13, b: 1, a: 'end' });
  } else if (g.shape === 'trap') {
    const sc2 = Math.min(150 / g.a, 70 / g.h); const w1 = g.a * sc2; const w2 = g.b * sc2; const hh = g.h * sc2; const off = (w1 - w2) / 2 + 8; const yy = 24;
    s += `<polygon points="${x0},${yy + hh} ${x0 + w1},${yy + hh} ${x0 + off + w2},${yy} ${x0 + off},${yy}" ${F} ${K}/><line x1="${x0 + off}" y1="${yy}" x2="${x0 + off}" y2="${yy + hh}" stroke="#e53935" stroke-width="2" stroke-dasharray="5 4"/>` + ra(x0 + off, yy + hh - 10, 10, 1, 1) + gT(x0 + w1 / 2, yy + hh + 18, U(g.a), { fs: 13, b: 1 }) + gT(x0 + off + w2 / 2, yy - 6, U(g.b), { fs: 13, b: 1 }) + gT(x0 + off + 5, yy + hh / 2 + 4, U(g.h), { fs: 13, b: 1, a: 'end' });
  } else { // para
    const o = w * 0.28; s += `<polygon points="${x0 + o},${y0} ${x0 + o + w},${y0} ${x0 + w},${y0 + h} ${x0},${y0 + h}" ${F} ${K}/><line x1="${x0 + o}" y1="${y0}" x2="${x0 + o}" y2="${y0 + h}" stroke="#e53935" stroke-width="2" stroke-dasharray="5 4"/>` + ra(x0 + o, y0 + h - 10, 10, 1, 1) + gT(x0 + w / 2 + o / 2, y0 + h + 18, U(a), { fs: 13, b: 1 }) + gT(x0 + o + 5, y0 + h / 2 + 4, U(b), { fs: 13, b: 1, a: 'end' });
  }
  return wrap();
}
const visOpts = (v, cands, fmt, neg) => { const rp = (a) => a[Math.floor(Math.random() * a.length)]; const out = [v]; for (const c of shuffle(cands)) { if (out.length >= 4) break; if ((neg || c > 0) && !out.includes(c)) out.push(c); } let k = 1; while (out.length < 4) { const c = v + k++; if ((neg || c > 0) && !out.includes(c)) out.push(c); } const o = shuffle(out); void rp; return { opts: o.map(fmt), ans: o.indexOf(v) }; };
function geoVisItem(spec) {
  const kind = spec.vis; const rp = (a) => a[Math.floor(Math.random() * a.length)]; const title = (spec.chTitle || '') + ' ' + (spec.lesson || ''); const gr = spec.grade || '';
  let q; let opts; let ans; let g;
  if (kind === 'gfrac') { const title = /(كسر|كسور|عشري|الأعشار|الاجزاء|الأجزاء|المئوية)/.test(spec.lesson || '') ? spec.lesson : (spec.chTitle || '') + ' ' + (spec.lesson || ''); // الدرس أولى من عنوان الفصل: لا شبكة عشرية في درس كسور اعتيادية
    if (/المئوية/.test(title)) { const n = rnd(1, 19) * 5; g = { type: 'fgrid', n }; q = 'ما النسبة المئوية للجزء المظلل من الشبكة؟'; const r = visOpts(n, [100 - n, n + 5, n - 5, n + 10, n * 2, n / 2 | 0], (x) => ARD(x) + '٪'); opts = r.opts; ans = r.ans; }
    else if (/العشرية|الأعشار|الاجزاء من مئة|الأجزاء من مئة/.test(title)) {
      const hund = /مئة|المئوية|العشرية/.test(title) && !/الأعشار/.test(title); const dec = (v, d) => ARD((v / d).toFixed(d === 10 ? 1 : 2)).replace('.', '٫');
      if (hund) { const n = rnd(3, 97); g = { type: 'fgrid', n }; q = 'ما الكسر العشري الذي يمثله الجزء المظلل من الشبكة؟'; const r = visOpts(n, [100 - n, n + 10, n - 10, n + 1, n - 1, (n % 10) * 10 + (n / 10 | 0)], (x) => dec(x, 100)); opts = r.opts; ans = r.ans; }
      else { const n = rnd(1, 9); g = { type: 'fbar', n, d: 10 }; q = 'ما الكسر العشري الذي يمثله الجزء المظلل؟'; const r = visOpts(n, [10 - n, n + 1, n - 1, n + 2], (x) => dec(x, 10)); opts = r.opts; ans = r.ans; }
    } else {
      const d = rnd(3, 10); const n = rnd(1, d - 1); const circ = d <= 8 && Math.random() < 0.55; g = circ ? { type: 'fcirc', n, d } : { type: 'fbar', n, d };
      q = 'ما الكسر الذي يمثله الجزء المظلل في الصورة؟'; const fr = (a, b) => `\\frac{${ARD(a)}}{${ARD(b)}}`; const set = [fr(n, d)]; [fr(d - n, d), fr(n, d - 1 > n ? d - 1 : d + 1), fr(n + 1 < d ? n + 1 : n - 1 || 2, d), fr(n, d + 1), fr(d, n)].forEach((x) => { if (set.length < 4 && !set.includes(x)) set.push(x); });
      const o = shuffle(set); opts = o; ans = o.indexOf(fr(n, d));
    }
  } else if (kind === 'gperim') {
    const sq = Math.random() < 0.3; const a = rnd(3, 14); const b = sq ? a : rnd(2, 12); const v = 2 * (a + b); g = { type: 'poly', shape: sq ? 'square' : 'rect', a, b };
    q = sq ? 'ما محيط المربع في الصورة؟' : 'ما محيط المستطيل في الصورة؟'; const r = visOpts(v, [a * b, a + b, 2 * a + b, a + 2 * b, v + 2, v - 2, 4 * a], (x) => ARD(x) + ' سم'); opts = r.opts; ans = r.ans;
  } else if (kind === 'gcirc') {
    const rr = rnd(2, 10); const v = Math.round(6.28 * rr * 100); g = { type: 'poly', shape: 'circ', a: rr }; q = 'ما محيط الدائرة في الصورة؟ (π = ٣٫١٤)'; const f = (x) => ARD((x / 100).toFixed(2).replace(/\.?0+$/, '')).replace('.', '٫') + ' سم';
    const r = visOpts(v, [Math.round(3.14 * rr * 100), Math.round(3.14 * rr * rr * 100), Math.round(6.28 * rr * 100) + 628, Math.round(6.28 * (rr + 1) * 100)], f); opts = r.opts; ans = r.ans;
  } else if (kind === 'garea') {
    const tri = /^g6/.test(gr) ? rp(['tri', 'para']) : rp(['rect', 'square', 'rect']); const a = rnd(3, 14); let b = tri === 'square' ? a : rnd(2, 12);
    if (tri === 'tri' && (a * b) % 2) b += 1; const v = tri === 'tri' ? (a * b) / 2 : a * b; g = { type: 'poly', shape: tri, a, b };
    const nm = { tri: 'المثلث', para: 'متوازي الأضلاع', rect: 'المستطيل', square: 'المربع' }[tri]; q = `ما مساحة ${nm} في الصورة؟`;
    const r = visOpts(v, [a * b, tri === 'tri' ? a + b : 2 * (a + b), v + a, v - b, tri === 'tri' ? a * b : (a * b) / 2 | 0, 2 * (a + b)], (x) => ARD(x) + ' سم٢'); opts = r.opts; ans = r.ans;
  } else if (kind === 'gangle') {
    const T = { 'حادة': rnd(2, 8) * 10, 'قائمة': 90, 'منفرجة': rnd(11, 16) * 10, 'مستقيمة': 180 }; const k = rp(['حادة', 'قائمة', 'منفرجة', 'حادة', 'منفرجة']); g = { type: 'angle', deg: T[k], show: false };
    q = 'ما نوع الزاوية في الصورة؟'; const o = ['حادة', 'قائمة', 'منفرجة', 'مستقيمة']; opts = o; ans = o.indexOf(k);
  } else { // gtri
    const a = rnd(3, 11) * 5; const b = rnd(3, 11) * 5; const v = 180 - a - b; g = { type: 'tri3', a, b }; q = 'ما قياس الزاوية المجهولة (؟) في المثلث؟'; const r = visOpts(v, [a + b, 90 - a, 180 - a, 180 - b, v + 10, v - 10, v + 5], (x) => ARD(x) + '°'); opts = r.opts; ans = r.ans;
  }
  return { ...spec, kind: 'mcq', q, options: opts, ans, g, og: null, verify: '', gok: true, warn: false, why: '', fixed: false, vis: kind, nocorrect: false };
}
// رسوم المتوسط: مثلث قائم · مساحات · زوايا · حجوم · ساق وورقة · صندوق · ميل · نظام · قطع مكافئ · نقطة
function mVisItem(spec) {
  const kind = spec.vis; const rp = (a) => a[Math.floor(Math.random() * a.length)]; const title = spec.lesson || '';
  const sg = (v) => (v < 0 ? '-' : '') + ARD(Math.abs(v)); const dec = (x) => ARD((x / 100).toFixed(2).replace(/\.?0+$/, '')).replace('.', '٫');
  const pair = (a, b) => `( ${sg(a)} ، ${sg(b)} )`; let q; let opts; let ans; let g;
  if (kind === 'mpyth') {
    const T = rp([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [9, 40, 41], [12, 16, 20], [7, 24, 25]]); const [a, b, c] = Math.random() < 0.5 ? T : [T[1], T[0], T[2]]; const unk = rp(['c', 'c', 'a', 'b']);
    g = { type: 'rtri', a, b, c, unk }; const v = { a, b, c }[unk]; q = unk === 'c' ? 'ما طول الوتر (؟) في المثلث القائم الزاوية؟' : 'ما طول الضلع المجهول (؟) في المثلث القائم الزاوية؟';
    const r = visOpts(v, [a + b, Math.abs(a - b), v + 1, v - 1, a * a + b * b, c - 1], (x) => ARD(x) + ' سم'); opts = r.opts; ans = r.ans;
  } else if (kind === 'marea') {
    const t = /شبة|المنحرف/.test(title) ? 'trap' : /مساحة الدائرة/.test(title) ? 'circA' : /محيط الدائرة/.test(title) ? 'circP' : /المثلث/.test(title) ? 'tri' : rp(['trap', 'circA', 'tri']);
    if (t === 'trap') { const a = rnd(8, 16); const b = rnd(3, a - 2); let h = rnd(3, 10); if (((a + b) * h) % 2) h += 1; const v = ((a + b) * h) / 2; g = { type: 'poly', shape: 'trap', a, b, h }; q = 'ما مساحة شبه المنحرف في الصورة؟'; const r = visOpts(v, [(a + b) * h, a * h, v + h, v - b, a + b + h], (x) => ARD(x) + ' سم٢'); opts = r.opts; ans = r.ans; }
    else if (t === 'tri') { const a = rnd(4, 16); let b = rnd(3, 12); if ((a * b) % 2) b += 1; const v = (a * b) / 2; g = { type: 'poly', shape: 'tri', a, b }; q = 'ما مساحة المثلث في الصورة؟'; const r = visOpts(v, [a * b, a + b, v + a, v - b], (x) => ARD(x) + ' سم٢'); opts = r.opts; ans = r.ans; }
    else { const rr = rnd(2, 10); const A = Math.round(314 * rr * rr); const P = Math.round(628 * rr); const circA = t === 'circA'; g = { type: 'poly', shape: 'circ', a: rr }; q = circA ? 'ما مساحة الدائرة في الصورة؟ (π = ٣٫١٤)' : 'ما محيط الدائرة في الصورة؟ (π = ٣٫١٤)'; const v = circA ? A : P; const r = visOpts(v, circA ? [P, Math.round(314 * rr), Math.round(314 * 2 * rr * rr), Math.round(314 * (rr + 1) * (rr + 1))] : [A, Math.round(314 * rr), Math.round(628 * (rr + 1)), Math.round(314 * rr * rr)], (x) => dec(x) + (circA ? ' سم٢' : ' سم')); opts = r.opts; ans = r.ans; }
  } else if (kind === 'mapair') {
    const tot = /المتتامة/.test(title) || (/العلاقات|المستقيمات/.test(title) && Math.random() < 0.4) ? 90 : 180; const a = tot === 90 ? rnd(2, 8) * 10 : rnd(3, 15) * 10; const v = tot - a; g = { type: 'apair', tot, a };
    q = tot === 90 ? 'ما قياس الزاوية المجهولة (؟) إذا كانت الزاويتان متتامتين؟' : 'ما قياس الزاوية المجهولة (؟) إذا كانت الزاويتان متكاملتين؟'; const r = visOpts(v, [a, tot === 90 ? 180 - a : 90 - a, v + 10, v - 10, 360 - a, 90 + a], (x) => ARD(x) + '°'); opts = r.opts; ans = r.ans;
  } else if (kind === 'msolid') {
    if (/الاسطوانة|الأسطوانة/.test(title) && Math.random() < 0.7 || Math.random() < 0.3) { const rr = rnd(2, 6); const h = rnd(3, 10); const v = Math.round(314 * rr * rr * h); g = { type: 'solid', shape: 'cyl', r: rr, h }; q = 'ما حجم الأسطوانة في الصورة؟ (π = ٣٫١٤)'; const r = visOpts(v, [Math.round(314 * rr * h), Math.round(628 * rr * h), Math.round(314 * rr * rr), Math.round(314 * rr * rr * h * 2)], (x) => dec(x) + ' سم٣'); opts = r.opts; ans = r.ans; }
    else { const l = rnd(3, 12); const w = rnd(2, 8); const h = rnd(2, 8); const v = l * w * h; g = { type: 'solid', shape: 'box', l, w, h }; q = 'ما حجم المنشور الرباعي في الصورة؟'; const r = visOpts(v, [2 * (l * w + l * h + w * h), l * w + h, l + w + h, l * w, v + l], (x) => ARD(x) + ' سم٣'); opts = r.opts; ans = r.ans; }
  } else if (kind === 'mtrans1' || kind === 'mtrans2' || kind === 'mtrans3') {
    // مستقيمان متوازيان وقاطع: زاويتا القياس بالموضع (٢ و٣ و٦ و٧ حادتان، و١ و٤ و٥ و٨ منفرجتان)
    const REL = [['متناظرتان', [[1, 5], [2, 6], [3, 7], [4, 8]], 1], ['متبادلتان خارجياً', [[1, 8], [2, 7]], 1], ['متبادلتان داخلياً', [[3, 6], [4, 5]], 1], ['متحالفتان', [[3, 5], [4, 6]], 0]];
    const R = rp(REL); let pr = rp(R[1]); if (Math.random() < 0.5) pr = [pr[1], pr[0]];
    const acute = (k) => [2, 3, 6, 7].includes(k);
    if (kind === 'mtrans1') {
      g = { type: 'trans', lab: null }; q = `في الشكل المقابل ℓ ∥ m، الزاويتان ${ARD(pr[0])} و ${ARD(pr[1])} هما:`;
      const names = ['متناظرتان', 'متبادلتان داخلياً', 'متبادلتان خارجياً', 'متحالفتان']; const o = shuffle(names); opts = o; ans = o.indexOf(R[0]);
    } else if (kind === 'mtrans2') {
      const al = rp([40, 50, 55, 60, 65, 70, 75, 80]); const val = (k) => (acute(k) ? al : 180 - al); const v = val(pr[1]);
      g = { type: 'trans', lab: { [pr[0]]: ARD(val(pr[0])) + '°', [pr[1]]: '؟' }, nums: false }; q = `في الشكل المقابل ℓ ∥ m، فإن قياس الزاوية (؟) يساوي:`;
      const r = visOpts(v, [al, 180 - al, 90 - (al % 90), 90, 2 * al, v + 10, v - 10], (x) => ARD(x) + '°'); opts = r.opts; ans = r.ans;
    } else {
      const eq = R[2]; let x = rnd(8, 30); let a1 = rp([2, 3, 4]); let a2 = rp([1, 2, 3, 5].filter((z) => z !== a1)); let b1 = rnd(1, 20) * 2; let b2 = eq ? b1 + (a1 - a2) * x : 180 - a1 * x - b1 - a2 * x;
      for (let t = 0; t < 40; t++) { const bad = (v) => v <= 15 || v >= 165; const v1 = a1 * x + b1; const v2 = a2 * x + b2; if (!(bad(v1) || bad(v2)) && (eq ? true : true) && Number.isInteger(b2)) break; x = rnd(8, 30); a1 = rp([2, 3, 4]); a2 = rp([1, 2, 3, 5].filter((z) => z !== a1)); b1 = rnd(1, 20) * 2; b2 = eq ? b1 + (a1 - a2) * x : 180 - a1 * x - b1 - a2 * x; }
      const cf = (a) => (a === 1 ? '' : ARD(a)); const ex = (a, b) => (b === 0 ? `${cf(a)}س` : `(${cf(a)}س ${b < 0 ? '−' : '+'} ${ARD(Math.abs(b))})°`);
      g = { type: 'trans', lab: { [pr[0]]: ex(a1, b1), [pr[1]]: ex(a2, b2) }, nums: false }; q = 'في الشكل المقابل ℓ ∥ m، فإن قيمة س تساوي:';
      const r = visOpts(x, [x + 5, x - 5, x + 10, x - 10, 2 * x, Math.round(x / 2)], ARD); opts = r.opts; ans = r.ans;
    }
  } else if (kind === 'mvenn') {
    const NM = rp([['الرياضيات', 'الكيمياء'], ['الأحياء', 'الفيزياء'], ['القراءة', 'الرياضة']]); const a = rnd(3, 15); const ab = rnd(2, 12); const b = rnd(3, 15); const out = Math.random() < 0.5 ? rnd(2, 9) : null;
    g = { type: 'venn2', A: NM[0], B: NM[1], a, ab, b, out };
    const T = rp([['عدد من اشترك في النشاطين معاً', ab, [a, b, a + b, a + ab, ab + b]], ['عدد من اشترك في ' + NM[0] + ' فقط', a, [a + ab, ab, b, a + b, a + ab + b]], ['عدد من اشترك في ' + NM[0] + ' أو ' + NM[1] + ' (أو كليهما)', a + ab + b, [a + b, a + ab, ab + b, a + ab + b + 5, a + 2 * ab + b]], ['عدد من اشترك في ' + NM[1] + ' (بما فيه من اشترك في الاثنين)', ab + b, [b, a + b, ab, a + ab, a + ab + b]]]);
    q = `يبين مخطط فن المجاور عدد الطلاب المشاركين في نشاطين: ${T[0]} يساوي:`; const r = visOpts(T[1], T[2], ARD); opts = r.opts; ans = r.ans;
  } else if (kind === 'mstat') {
    if (/الساق/.test(title) || Math.random() < 0.5) {
      const n = rp([9, 11, 13]); const vals = Array.from({ length: n }, () => rnd(11, 58)).sort((x, y) => x - y); const rows = []; vals.forEach((v) => { const st = Math.floor(v / 10); let r = rows.find((z) => z.s === st); if (!r) { r = { s: st, l: [] }; rows.push(r); } r.l.push(v % 10); });
      g = { type: 'stem', rows }; const med = vals[(n - 1) / 2]; const rng = vals[n - 1] - vals[0]; const askMed = Math.random() < 0.5; q = askMed ? 'ما وسيط البيانات الممثلة بالساق والورقة؟' : 'ما مدى البيانات الممثلة بالساق والورقة؟'; const v = askMed ? med : rng;
      const r = visOpts(v, askMed ? [vals[0], vals[n - 1], vals[(n - 1) / 2 + 1], vals[(n - 1) / 2 - 1], Math.round(vals.reduce((x, y) => x + y, 0) / n)] : [vals[n - 1], rng + 10, rng - 10, rng + 1, med], ARD); opts = r.opts; ans = r.ans;
    } else {
      const mn = rnd(1, 4) * 5; const q1 = mn + rnd(1, 3) * 5; const med = q1 + rnd(1, 3) * 5; const q3 = med + rnd(1, 3) * 5; const mxv = q3 + rnd(1, 3) * 5; g = { type: 'box', min: mn, q1, med, q3, max: mxv, axis: Math.ceil((mxv + 5) / 10) * 10 };
      const t = rp(['med', 'rng', 'iqr']); q = { med: 'ما وسيط البيانات الممثلة بالتمثيل بالصندوق وطرفيه؟', rng: 'ما مدى البيانات الممثلة بالتمثيل بالصندوق وطرفيه؟', iqr: 'ما المدى الربيعي للبيانات الممثلة بالتمثيل بالصندوق وطرفيه؟' }[t]; const v = { med, rng: mxv - mn, iqr: q3 - q1 }[t];
      const r = visOpts(v, [mn, q1, q3, mxv, mxv - mn, q3 - q1, med, v + 5, v - 5], ARD); opts = r.opts; ans = r.ans;
    }
  } else if (kind === 'mslope') {
    let m; let b; let x1; let dx; let x2; for (let t = 0; t < 40; t++) { m = rp([-2, -1, 1, 2]); b = rp([-1, 0, 1]); x1 = rnd(-3, -1); dx = rp([2, 3]); x2 = x1 + dx; if (!mMax5() || (Math.abs(m * x1 + b) <= 5 && Math.abs(m * x2 + b) <= 5)) break; } const P = [[x1, m * x1 + b], [x2, m * x2 + b]];
    g = { type: 'plane', range: mMax5() ? [-5, 5, -5, 5] : [-7, 7, -7, 7], items: [{ k: 'line', m, b }, { k: 'pts', p: P, lab: true }] }; q = 'ما ميل المستقيم الممثل في الرسم؟'; const r = visOpts(m, [-m, m + 1, m - 1, 2 * m, -2 * m, m + 2], sg, true); opts = r.opts; ans = r.ans;
  } else if (kind === 'msys') {
    let m1 = rp([1, 2, -1, -2]); let m2 = rp([1, 2, -1, -2, 0.5]); while (m2 === m1) m2 = rp([1, 2, -1, -2, 0.5]); let x0 = rnd(-3, 3); let y0 = rnd(-3, 3); while (x0 === y0 || !x0 || !y0) { x0 = rnd(-3, 3); y0 = rnd(-3, 3); }
    if (m2 === 0.5) { if (x0 % 2) x0 += x0 < 3 ? 1 : -1; if (!x0 || x0 === y0) { x0 = 2; y0 = -1; } }
    g = { type: 'plane', range: mMax5() ? [-5, 5, -5, 5] : [-7, 7, -7, 7], items: [{ k: 'line', m: m1, b: y0 - m1 * x0 }, { k: 'line', m: m2, b: y0 - m2 * x0 }] }; q = 'ما حل نظام المعادلتين الممثل بالمستقيمين في الرسم؟ (س ، ص)'; const set = [pair(x0, y0)]; [pair(y0, x0), pair(-x0, y0), pair(x0, -y0), pair(-x0, -y0), pair(x0 + 1, y0)].forEach((z) => { if (set.length < 4 && !set.includes(z)) set.push(z); }); const o = shuffle(set); opts = o; ans = o.indexOf(pair(x0, y0));
  } else if (kind === 'mpar') {
    let r1 = rnd(-3, 3); let r2 = rnd(-3, 3); while (r1 === r2 || r1 + r2 === 0 || (mMax5() && Math.abs(r1 - r2) > 4)) { r1 = rnd(-3, 3); r2 = rnd(-3, 3); } const lo = Math.min(r1, r2); const hi = Math.max(r1, r2); g = { type: 'plane', range: mMax5() ? [-5, 5, -5, 5] : [-6, 6, -9, 5], items: [{ k: 'parab', a: 1, b: -(r1 + r2), c: r1 * r2 }] };
    q = 'ما حلا المعادلة التربيعية الممثلة بالمنحنى في الرسم (نقطتا تقاطعه مع محور س)؟'; const f = (a, b) => `${sg(a)} ، ${sg(b)}`; const set = [f(lo, hi)]; [f(-hi, -lo), f(-lo, hi), f(lo, -hi), f(lo + 1, hi + 1)].forEach((z) => { if (set.length < 4 && !set.includes(z)) set.push(z); }); const o = shuffle(set); opts = o; ans = o.indexOf(f(lo, hi));
  } else if (/^m6/.test(kind)) { // رسوم الثالث الثانوي: الدوال الأسية واللوغاريتمية والتحويلات والقطوع المخروطية
    const mn = (v) => (v < 0 ? '−' : '') + ARD(Math.abs(v));
    const SUB = { 2: '₂', 3: '₃', 4: '₄', 5: '₅', 10: '₁₀' };
    const uniq = (arr) => { const o = []; arr.forEach((z) => { if (!o.includes(z)) o.push(z); }); return o; };
    const sh = (h) => (h === 0 ? 'س' : `(س ${h > 0 ? '−' : '+'} ${ARD(Math.abs(h))})`);
    if (kind === 'm6exp') {
      if (Math.random() < 0.5) {
        const b = rp([2, 3, 4]); const dec = Math.random() < 0.5;
        g = { type: 'plane', range: [-4, 4, -2, 8], items: [{ k: 'exp', a: 1, base: dec ? 1 / b : b }, { k: 'pts', p: dec ? [[-1, b]] : [[1, b]], lab: true }] };
        q = 'ما معادلة الدالة الأسية الممثلة في الشكل؟'; const f = (v, inv) => (inv ? `ص = (١/${ARD(v)})^س` : `ص = ${ARD(v)}^س`); const other = b === 2 ? 3 : 2;
        const set = uniq([f(b, dec), f(b, !dec), f(other, dec), f(other, !dec)]); const o = shuffle(set); opts = o; ans = o.indexOf(f(b, dec));
      } else {
        const v = rp([-1, 1, 2, -2]); const b = rp([2, 3]);
        g = { type: 'plane', range: [-4, 4, -4, 8], items: [{ k: 'exp', a: 1, base: b, v }, { k: 'hline', y: v }] };
        q = 'ما معادلة الخط المقارب الأفقي لمنحنى الدالة الأسية الممثلة في الشكل (المستقيم المتقطع)؟'; const f = (n) => `ص = ${mn(n)}`; const set = uniq([f(v), f(-v), f(0), f(v + 1), f(v - 1)]).slice(0, 4); if (!set.includes(f(v))) set[0] = f(v); const o = shuffle(set); opts = o; ans = o.indexOf(f(v));
      }
    } else if (kind === 'm6log') {
      const b = rp([2, 3, 4]); g = { type: 'plane', range: [-1, 9, -4, 4], items: [{ k: 'log', a: 1, base: b }, { k: 'pts', p: [[1, 0], [b, 1]], lab: true }] };
      q = 'ما معادلة الدالة اللوغاريتمية الممثلة في الشكل؟'; const f = (v) => `ص = لو${SUB[v]} س`; const set = uniq([f(b), f(2), f(3), f(4), f(5)].filter((z, i, a) => a.indexOf(z) === i)).slice(0, 5); const rest = set.filter((z) => z !== f(b)); const o = shuffle([f(b), ...rest.slice(0, 3)]); opts = o; ans = o.indexOf(f(b));
    } else if (kind === 'm6trans') {
      const T = rp(['parab', 'abs']); let h = rnd(-3, 3); let v = rnd(-3, 3); while (!h || !v) { h = rnd(-3, 3); v = rnd(-3, 3); }
      const a = 1; g = { type: 'plane', range: [-6, 6, -4, 6], items: [T === 'parab' ? { k: 'parab', a, b: -2 * a * h, c: a * h * h + v } : { k: 'abs', a, h, v }, { k: 'pts', p: [[h, v]], lab: true }] };
      q = `الشكل يمثل انسحاباً للدالة الرئيسة ص = ${T === 'parab' ? 'س²' : '|س|'}. أي المعادلات الآتية تمثل الدالة الممثلة في الشكل؟`;
      const eq = (hh, vv) => (T === 'parab' ? `ص = ${sh(hh)}² ${vv < 0 ? '−' : '+'} ${ARD(Math.abs(vv))}` : `ص = |${sh(hh).replace(/^\(|\)$/g, '')}| ${vv < 0 ? '−' : '+'} ${ARD(Math.abs(vv))}`);
      const o = shuffle([eq(h, v), eq(-h, v), eq(h, -v), eq(-h, -v)]); opts = o; ans = o.indexOf(eq(h, v));
    } else { // m6conic
      const t = rp(['ell', 'hyp', 'par', 'circ']); const A = rp([3, 4]); const B = A === 4 ? rp([2, 3]) : 2;
      const it = t === 'ell' ? { k: 'ell', c: [0, 0], a: A, b: B } : t === 'hyp' ? { k: 'hyp', c: [0, 0], a: 2, b: 2, ori: rp(['h', 'v']) } : t === 'par' ? { k: 'parab', a: rp([0.5, -0.5]), b: 0, c: 0 } : { k: 'circle', c: [0, 0], r: rp([2, 3]) };
      g = { type: 'plane', range: [-6, 6, -6, 6], items: [it] }; q = 'ما نوع القطع المخروطي الممثل في الشكل؟';
      const nm = { ell: 'قطع ناقص', hyp: 'قطع زائد', par: 'قطع مكافئ', circ: 'دائرة' }; const o = shuffle(Object.values(nm)); opts = o; ans = o.indexOf(nm[t]);
    }
  } else if (/^m5/.test(kind)) {
    const mn = (v) => (v < 0 ? '−' : '') + ARD(Math.abs(v));
    const lin = (m, b) => { const t = m === 1 ? 'س' : m === -1 ? '−س' : mn(m) + 'س'; return b === 0 ? t : t + (b < 0 ? ' − ' : ' + ') + ARD(Math.abs(b)); };
    const uniq = (arr) => { const o = []; arr.forEach((z) => { if (!o.includes(z)) o.push(z); }); return o; };
    if (kind === 'm5func') {
      const t = rp(['circ', 'parab', 'abs', 'abs', 'parab', 'circ']); let it; let isF = true;
      if (t === 'circ') { it = { k: 'circle', c: [rnd(-1, 1), rnd(-1, 1)], r: rnd(2, 3) }; isF = false; } else if (t === 'parab') it = { k: 'parab', a: rp([1, -1]), b: rp([0, 2, -2]), c: rnd(-2, 2) }; else it = { k: 'abs', a: rp([1, -1, 2]), h: rnd(-2, 2), v: rnd(-2, 2) };
      g = { type: 'plane', range: [-5, 5, -5, 5], items: [it] }; q = 'ما نوع العلاقة الممثلة بيانياً في الشكل؟';
      const o = shuffle(['دالة', 'ليست دالة', 'دالة خطية', 'دالة ثابتة']); opts = o; ans = o.indexOf(isF ? 'دالة' : 'ليست دالة');
    } else if (kind === 'm5abs') {
      const a = rp([1, -1, 2, -2]); let h = rnd(-3, 3); let v = rnd(-3, 3); while (h === v) v = rnd(-3, 3);
      g = { type: 'plane', range: [-5, 5, -5, 5], items: [{ k: 'abs', a, h, v }, { k: 'pts', p: [[h, v]], lab: true }] };
      if (Math.random() < 0.5) { q = 'ما مدى دالة القيمة المطلقة الممثلة في الشكل؟'; const ge = a > 0; const fx = (op, n) => `ص ${op} ${mn(n)}`; const o = shuffle([fx('≥', v), fx('≤', v), fx('≥', h), fx('≤', h)]); opts = o; ans = o.indexOf(fx(ge ? '≥' : '≤', v)); }
      else { q = 'ما إحداثيا رأس منحنى دالة القيمة المطلقة الممثلة في الشكل؟'; const set = uniq([pair(h, v), pair(v, h), pair(-h, v), pair(h, -v), pair(h + 1, v), pair(h, v + 1)]).slice(0, 4); const o = shuffle(set); opts = o; ans = o.indexOf(pair(h, v)); g.items.pop(); }
    } else if (kind === 'm5poly') {
      const t = rp(['zeros', 'zeros', 'ends']);
      if (t === 'zeros') {
        const T = rp([[1, 3], [1, 1], [-1, 3], [-1, 1], [1, 0], [1, 2], [-1, 2]]); let co; let k;
        if (T[1] === 3) { const r = shuffle([-3, -2, -1, 0, 1, 2, 3]).slice(0, 3).sort((x, y) => x - y); const a = T[0] * 0.5; co = [a, -a * (r[0] + r[1] + r[2]), a * (r[0] * r[1] + r[0] * r[2] + r[1] * r[2]), -a * r[0] * r[1] * r[2]]; k = 3; }
        else if (T[1] === 1) { const r = rnd(-2, 2); const a = T[0] * 0.5; co = [a, -a * r, a, -a * r]; k = 1; }
        else if (T[1] === 0) { const h = rnd(-2, 2); const v = rnd(1, 3); co = [T[0] > 0 ? 1 : -1, 0, 0].length ? [T[0], -2 * T[0] * h, T[0] * (h * h + v)] : null; co = [T[0], -2 * T[0] * h, T[0] * h * h + T[0] * v]; k = 0; }
        else { const r1 = rnd(-3, -1); const r2 = rnd(1, 3); co = [T[0], -T[0] * (r1 + r2), T[0] * r1 * r2]; k = 2; }
        g = { type: 'plane', range: [-5, 5, -6, 6], items: [{ k: 'poly', co }] }; q = 'ما عدد الأصفار الحقيقية للدالة الممثلة بيانياً في الشكل؟'; const r = visOpts(k, [0, 1, 2, 3, 4], ARD, true); opts = r.opts; ans = r.ans;
        if (k === 0) { /* قطع مكافئ لا يقطع المحور س */ }
      } else {
        const odd = Math.random() < 0.5; const pos = Math.random() < 0.5; let co;
        if (odd) { const r = shuffle([-2, -1, 0, 1, 2]).slice(0, 3).sort((x, y) => x - y); const a = (pos ? 1 : -1) * 0.5; co = [a, -a * (r[0] + r[1] + r[2]), a * (r[0] * r[1] + r[0] * r[2] + r[1] * r[2]), -a * r[0] * r[1] * r[2]]; } else { const a = (pos ? 1 : -1) * 0.25; co = [a, 0, -2 * a * 4, 0, 0].slice(0, 5); co = [a, 0, -5 * a, 0, 4 * a]; }
        g = { type: 'plane', range: [-5, 5, -6, 6], items: [{ k: 'poly', co }] }; q = 'أي العبارات الآتية تصف الدالة الممثلة بيانياً في الشكل؟';
        const lab = (od, ps) => `درجتها ${od ? 'فردية' : 'زوجية'} ومعاملها الرئيس ${ps ? 'موجب' : 'سالب'}`; const o = shuffle([lab(true, true), lab(true, false), lab(false, true), lab(false, false)]); opts = o; ans = o.indexOf(lab(odd, pos));
      }
    } else if (kind === 'm5ineq') {
      const m = rp([-2, -1, 1, 2, 1, -1]); const b = rnd(-2, 2); const dir = rp([1, -1]); const strict = Math.random() < 0.5;
      g = { type: 'plane', range: [-5, 5, -5, 5], items: [{ k: 'half', m, b, dir, dash: strict }] }; q = 'أي المتباينات الآتية يمثل منطقة حلها الشكل المظلل؟';
      const txt = (up, st) => `ص ${up ? (st ? '>' : '≥') : st ? '<' : '≤'} ${lin(m, b)}`; const o = shuffle([txt(dir > 0, strict), txt(dir < 0, strict), txt(dir > 0, !strict), txt(dir < 0, !strict)]); opts = o; ans = o.indexOf(txt(dir > 0, strict));
    } else if (kind === 'm5sqrt') {
      const h = rnd(-3, 2); const v = rnd(-2, 3); const dom = Math.random() < 0.5;
      g = { type: 'plane', range: [-5, 5, -5, 5], items: [{ k: 'sqrt', h, v, a: 1 }] };
      if (dom) { q = 'ما مجال دالة الجذر التربيعي الممثلة في الشكل؟'; const t = (op, n) => `س ${op} ${mn(n)}`; const alt = v === h ? h + 1 : v; const o = shuffle([t('≥', h), t('≤', h), t('>', h), t('≥', alt)]); opts = o; ans = o.indexOf(t('≥', h)); }
      else { q = 'ما مدى دالة الجذر التربيعي الممثلة في الشكل؟'; const t = (op, n) => `ص ${op} ${mn(n)}`; const alt = v === h ? v + 1 : h; const o = shuffle([t('≥', v), t('≤', v), t('>', v), t('≥', alt)]); opts = o; ans = o.indexOf(t('≥', v)); }
    } else { // m5lp
      let P; for (let t = 0; t < 50; t++) { P = [[rnd(0, 2), rnd(0, 2)], [rnd(4, 8), rnd(0, 2)], [rnd(1, 6), rnd(4, 8)]]; const ar = (P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[2][0] - P[0][0]) * (P[1][1] - P[0][1]); if (Math.abs(ar) >= 12) break; }
      const a = rnd(1, 4); const b = rnd(1, 4); const val = P.map((z) => a * z[0] + b * z[1]); const mx = Math.max(...val); const mnv = Math.min(...val); const mxs = val.filter((z) => z === mx).length;
      if (mxs > 1) return mVisItem(spec);
      g = { type: 'plane', range: [-1, 9, -1, 9], items: [{ k: 'polyg', p: P }, { k: 'pts', p: P, lab: true }] }; const fx = `${a === 1 ? '' : ARD(a)}س + ${b === 1 ? '' : ARD(b)}ص`;
      q = `يمثل الشكل منطقة الحلول الممكنة لنظام متباينات. ما القيمة العظمى للدالة ه(س ، ص) = ${fx} في هذه المنطقة؟`; const r = visOpts(mx, [mnv, ...val.filter((z) => z !== mx), mx + a, mx + b, mx - a, a + b], ARD); opts = r.opts; ans = r.ans;
    }
  } else { // mpt
    let x = rnd(-4, 4); let y = rnd(-4, 4); while (!x || !y || x === y) { x = rnd(-4, 4); y = rnd(-4, 4); } g = { type: 'plane', range: [-5, 5, -5, 5], items: [{ k: 'pts', p: [[x, y]] }] }; q = 'ما إحداثيا النقطة المرسومة في المستوى الإحداثي؟'; const set = [pair(x, y)]; [pair(y, x), pair(-x, y), pair(x, -y), pair(-x, -y)].forEach((z) => { if (set.length < 4 && !set.includes(z)) set.push(z); }); const o = shuffle(set); opts = o; ans = o.indexOf(pair(x, y));
  }
  return { ...spec, kind: 'mcq', q, options: opts, ans, g, og: null, verify: '', gok: true, warn: false, why: '', fixed: false, vis: kind, nocorrect: false };
}
// رسوم الثالث الابتدائي: مصفوفات ومجموعات متساوية · قطع القيمة المنزلية · خط أعداد للتقريب · نموذج شريطي
function q3VisItem(spec) {
  const kind = spec.vis; const rp = (a) => a[Math.floor(Math.random() * a.length)]; const title = spec.lesson || ''; let q; let opts; let ans; let g;
  const fd = (t) => { const m = t.match(/في ([٠-٩]+)/); return m ? +m[1].replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)) : 0; };
  if (kind === 'qarr') {
    const c = fd(title) >= 2 && fd(title) <= 9 ? fd(title) : rnd(2, 9); const r = rnd(2, 6); const P = r * c; g = { type: 'parr', r, c };
    if (Math.random() < 0.5) { q = 'كم نقطة في المصفوفة الممثلة بالصورة؟'; const o = visOpts(P, [r + c, P + c, P - c, P + r, P - 1, P + 2], ARD); opts = o.opts; ans = o.ans; }
    else { q = 'أيُّ جملة ضرب تمثل المصفوفة في الصورة؟'; const t = [`${ARD(r)} × ${ARD(c)} = ${ARD(P)}`, `${ARD(r)} + ${ARD(c)} = ${ARD(r + c)}`, `${ARD(r)} × ${ARD(c)} = ${ARD(P + c)}`, `${ARD(r + 1)} × ${ARD(c)} = ${ARD((r + 1) * c)}`]; const o = shuffle(t); opts = o; ans = o.indexOf(t[0]); }
  } else if (kind === 'qgrp') {
    const icons = Object.keys(OBJ_ICON); const ic = rp(icons); const gs = rnd(2, 5); const n = rnd(2, 5); g = { type: 'objs', icon: ic, groups: Array.from({ length: gs }, () => ({ n })), per: 2, sz: 20 };
    q = `في الصورة ${ARD(gs)} مجموعات متساوية، في كل مجموعة ${ARD(n)} ${OBJ_NAME[ic]}${n > 2 ? '' : ''}. كم ${OBJ_NAME[ic]} في الصورة كلها؟`; const o = visOpts(gs * n, [gs + n, gs * n + n, gs * n - n, gs * (n + 1), gs * n + 2], ARD); opts = o.opts; ans = o.ans;
  } else if (kind === 'qpv') {
    const th = rnd(1, 5); const h = rnd(0, 9); const t = rnd(0, 9); const o2 = rnd(0, 9); const n = th * 1000 + h * 100 + t * 10 + o2; g = { type: 'pv', th, h, t, o: o2 };
    q = 'ما العدد الذي تمثله القطع في الصورة؟ (انظر قيمة كل قطعة أسفل الصورة)'; const o = visOpts(n, [th * 1000 + o2 * 100 + t * 10 + h, n + 100, n - 100, n + 10, n - 10, n + 1000, h * 1000 + th * 100 + t * 10 + o2], ARD); opts = o.opts; ans = o.ans;
  } else if (kind === 'qrnd') {
    const hund = /مئة|ألف/.test(title) && Math.random() < 0.5; let n;
    if (hund) { n = rnd(2, 9) * 100 + rnd(1, 9) * 10 + rnd(0, 9); while (n % 100 === 50) n += 1; const b = Math.floor(n / 100) * 100; g = { type: 'rline', ticks: [b - 100, b, b + 100, b + 200].filter((v) => v >= 0), n }; if (g.ticks[0] > b) g.ticks.unshift(b); const v = Math.round(n / 100) * 100; q = 'إلى أقرب مئة، يُقرَّب العدد الذي يشير إليه السهم إلى:'; const o = visOpts(v, [v + 100, v - 100, b, b + 100, v + 10], ARD); opts = o.opts; ans = o.ans; }
    else { n = rnd(12, 98) * 10 + rnd(1, 9); while (n % 10 === 5) n += 1; const b = Math.floor(n / 10) * 10; g = { type: 'rline', ticks: [b - 20, b - 10, b, b + 10, b + 20, b + 30], n }; const v = Math.round(n / 10) * 10; q = 'إلى أقرب عشرة، يُقرَّب العدد الذي يشير إليه السهم إلى:'; const o = visOpts(v, [v + 10, v - 10, b, b + 10, v + 100], ARD); opts = o.opts; ans = o.ans; }
  } else { // qbar
    const a = rnd(12, 480); const b = rnd(12, 480); const t = a + b; const unk = rp(['t', 't', 'b', 'a']); g = { type: 'bmodel', a, b, t, unk }; const v = { t, a, b }[unk];
    q = unk === 't' ? 'ما العدد المجهول (؟) في النموذج الشريطي (الكل = الجزء + الجزء)؟' : 'ما العدد المجهول (؟) في النموذج الشريطي (الجزء = الكل − الجزء الآخر)؟'; const o = visOpts(v, [unk === 't' ? Math.abs(a - b) : a + b, v + 10, v - 10, v + 100, v - 100, a + b + 10], ARD); opts = o.opts; ans = o.ans;
  }
  return { ...spec, kind: 'mcq', q, options: opts, ans, g, og: null, verify: '', gok: true, warn: false, why: '', fixed: false, vis: kind, nocorrect: false };
}
// فقرة اختيار برسم تولّدها الأداة بنفسها: عدّ · مقارنة · جمع بالصور · قيمة منزلية
function primVisItem(spec) {
  if (/^s[456]/.test(spec.vis)) return s2VisItem(spec);
  if (/^g[a-z]/.test(spec.vis)) return geoVisItem(spec);
  if (/^m[a-z0-9]/.test(spec.vis)) return mVisItem(spec);
  if (/^q[a-z]/.test(spec.vis)) return q3VisItem(spec);
  const kind = spec.vis; const icons = Object.keys(OBJ_ICON); const rp = (a) => a[Math.floor(Math.random() * a.length)]; const ic = rp(icons); const T4 = (c, w) => { const out = new Set([c]); let g = 0; while (out.size < 4 && g++ < 60) { const v = c + rp([-2, -1, 1, 2, 3, -3]); if (v >= 0 && v <= w) out.add(v); } let k = 0; while (out.size < 4) out.add(c + 4 + k++); return shuffle([...out]); };
  const title = spec.chTitle || ''; let q; let opts; let ans; let g;
  const LN = /حتى/.test(spec.lesson || '') ? [] : ((spec.lesson || '').match(/[٠-٩]+/g) || []).map((t) => +t.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))).filter((v) => v > 0 && v <= 20); // أعداد الدرس نفسه
  if (kind === 'count') {
    const [lo, hi] = /٢٠/.test(title) ? [11, 20] : /١٠/.test(title) ? [4, 10] : /٥/.test(title) ? [1, 5] : [1, 10]; const n = LN.length ? rp(LN) : rnd(lo, hi);
    g = { type: 'objs', icon: ic, groups: [{ n }], per: 5, sz: n > 10 ? 28 : 36 }; q = `كم ${ic === 'pencil' ? 'قلمًا' : OBJ_NAME[ic]} في الصورة؟`; const o = T4(n, hi + 3); opts = o.map((v) => ARD(v)); ans = o.indexOf(n);
  } else if (kind === 'compare') {
    const a = rnd(1, 10); let b = Math.random() < 0.2 ? a : rnd(1, 10); const more = Math.random() < 0.5;
    g = { type: 'objs', icon: ic, groups: [{ n: a }, { n: b }], per: 5, sz: 26, labels: ['المجموعة ( أ )', 'المجموعة ( ب )'] };
    q = more ? 'أيُّ المجموعتين فيها عدد أكبر؟' : 'أيُّ المجموعتين فيها عدد أقل؟';
    const right = a === b ? 2 : (more ? (a > b ? 0 : 1) : (a < b ? 0 : 1)); const right2 = a === b ? 2 : right;
    opts = ['المجموعة ( أ )', 'المجموعة ( ب )', 'المجموعتان متساويتان', 'لا شيء مما سبق']; ans = right2;
  } else if (kind === 'addpic') {
    const a = rnd(1, 8); const b = rnd(1, Math.min(8, 12 - a)); g = { type: 'objs', icon: ic, groups: [{ n: a }, { n: b }], op: '+', per: 5, sz: 28 };
    q = `كم ${ic === 'pencil' ? 'قلمًا' : OBJ_NAME[ic]} يوجد في المجموعتين معاً؟`; const o = T4(a + b, 14); opts = o.map((v) => ARD(v)); ans = o.indexOf(a + b);
  } else if (kind === 'shape') {
    const NM = { circle: 'دائرة', square: 'مربع', triangle: 'مثلث', rect: 'مستطيل' }; const ks = Object.keys(NM); const k = rp(ks); g = { type: 'shape', shape: k };
    q = 'ما اسم الشكل في الصورة؟'; const o = shuffle(ks); opts = o.map((x) => NM[x]); ans = o.indexOf(k);
  } else if (kind === 'tframe') {
    const big = /٢٠/.test(title); const n0 = LN.filter((v) => (big ? v > 10 : v <= 10)); const n = n0.length ? rp(n0) : big ? rnd(11, 20) : rnd(1, 10); g = { type: 'tframe', frames: big ? [10, n - 10] : [n] };
    const empty = !big && !LN.length && Math.random() < 0.4; const v = empty ? 10 - n : n;
    q = big ? 'كم عدد النقاط الحمراء في الإطارين معاً؟' : empty ? 'كم خانة فارغة في إطار العشرة؟' : 'كم عدد النقاط الحمراء في إطار العشرة؟';
    const o = T4(v, big ? 23 : 12); if (empty && !o.includes(v)) o[0] = v; opts = o.map((x) => ARD(x)); ans = o.indexOf(v);
  } else if (kind === 'nline') {
    const mx = /٢٠/.test(title) ? 20 : 10; const mode = Math.random() < 0.5 ? 'point' : 'next'; const n1 = LN.filter((v) => v <= mx).map((v) => (mode === 'next' ? v - 1 : v)); const n = n1.length ? rp(n1) : mode === 'next' ? rnd(1, mx - 1) : rnd(1, mx);
    g = { type: 'pnl', max: mx, n, mode }; const v = mode === 'next' ? n + 1 : n;
    q = mode === 'next' ? 'ما العدد الذي يأتي بعد العدد الذي يشير إليه السهم الأحمر مباشرة؟' : 'ما العدد الذي يشير إليه السهم الأحمر على خط الأعداد؟';
    const o = T4(v, mx + 2); opts = o.map((x) => ARD(x)); ans = o.indexOf(v);
  } else if (kind === 'pos') { // المواضع: فوق/تحت · أعلى/أوسط/أسفل · قبل/بعد
    const les = spec.lesson || ''; const ic3 = shuffle(icons).slice(0, 4); const AL = (k) => 'ال' + OBJ_NAME[k];
    if (/أعلى/.test(les)) { const j = rnd(0, 2); g = { type: 'pos', mode: 'shelf', ics: ic3.slice(0, 3) }; q = `ما الشيء الذي في الرف ${['الأعلى', 'الأوسط', 'الأسفل'][j]}؟`; opts = shuffle(ic3).map(AL); ans = opts.indexOf(AL(ic3[j])); } else if (/قبل/.test(les)) {
      const aft = Math.random() < 0.5; const j = aft ? rnd(0, 1) : rnd(1, 2); g = { type: 'pos', mode: 'row', ics: ic3.slice(0, 3) }; q = `ما الشيء الذي يأتي ${aft ? 'بعد' : 'قبل'} ${AL(ic3[j])} مباشرة؟`; opts = shuffle(ic3).map(AL); ans = opts.indexOf(AL(ic3[aft ? j + 1 : j - 1]));
    } else { const up = Math.random() < 0.5; g = { type: 'pos', mode: 'table', ics: [ic], up }; q = `أين ${AL(ic)} في الصورة؟`; opts = shuffle(['فوق الطاولة', 'تحت الطاولة', 'بجانب الطاولة', 'خلف الطاولة']); ans = opts.indexOf(up ? 'فوق الطاولة' : 'تحت الطاولة'); }
  } else { // tens
    const t = rnd(1, 9); const u = rnd(0, 9); const n = t * 10 + u; g = { type: 'blocks', tens: t, ones: u };
    q = 'ما العدد الذي تمثله القطع في الصورة؟ (العمود = ١٠ ، المربع = ١)'; const sw = u * 10 + t; const set = new Set([n]); [sw, n + 10, n - 10, n + 1, n - 1, n + 2].forEach((v) => { if (set.size < 4 && v > 0 && v < 100) set.add(v); }); const o = shuffle([...set]); opts = o.map((v) => ARD(v)); ans = o.indexOf(n);
  }
  return { ...spec, kind: 'mcq', q, options: opts, ans, g, og: null, verify: '', gok: true, warn: false, why: '', fixed: false, vis: kind, nocorrect: false };
}
function primFillCalc(list, p) { const used = new Set(); return list.map((it) => (it.kind === 'calc' ? primCalc(it, p, used) : it)); }
// المسألة اللفظية: الأداة تتحقق من (العدد الأول ○ العدد الثاني = الناتج)
function primWordFix(it) {
  if (it.kind !== 'word') return it;
  const a = +it.a; const b = +it.b; const ok = Number.isFinite(a) && Number.isFinite(b) && (it.op === '+' || it.op === '-');
  if (!ok) return { ...it, warn: true, why: 'راجِع المسألة: لم تُحدَّد العملية والأعداد' };
  const r = it.op === '+' ? a + b : a - b;
  if (r < 0) return { ...it, warn: true, why: 'راجِع المسألة: ناتج الطرح سالب' };
  return { ...it, answer: r, gok: true, fixed: +it.answer !== r };
}

// ----- الورقة: قالب الصفوف الأولية -----
function mathBodyP(ka) {
  const m = EXAM.meta; let h = mathHeaderHTML(m, ka);
  const E = EXAM.essay; const fill = E.filter((x) => x.kind === 'fill'); const add = E.filter((x) => x.kind === 'calc' && x.op === '+'); const sub = E.filter((x) => x.kind === 'calc' && x.op === '-'); const word = E.filter((x) => x.kind === 'word');
  const sum = (l) => l.reduce((a, x) => a + x.mk, 0); let qn = 0; const QN = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع'];
  const head = (t, mk) => `<div class="pqh"><span><b>السؤال ${QN[qn++]}:</b> ${t}</span><span class="pmk"><span>${ARD(mk)}</span><span></span></span></div>`;
  if (EXAM.mcq.length) {
    h += head('اقرأ كلَّ سؤال بعناية، ثمَّ ضع دائرة حول الإجابة الصحيحة :', sum(EXAM.mcq));
    EXAM.mcq.forEach((q, i) => {
      h += `<div class="pq"><div class="pst">${ARD(i + 1)} – ${mHTML(q.q)}${q.g ? `<div class="pgr">${gSVG(q.g, { w: gW(q.g) })}</div>` : ''}</div><div class="pops">${q.options.map((o, j) => `<div class="pop${ka && q.ans === j ? ' ok' : ''}">${q.og ? gSVG(q.og[j], { w: gWo(q.og[j]) }) : mHTML(o)}</div>`).join('')}</div></div>`;
    });
  }
  if (EXAM.tf.length) {
    h += head('ضع علامة ( ✓ ) أمام العبارة الصحيحة وعلامة ( ✗ ) أمام العبارة الخاطئة :', sum(EXAM.tf));
    h += `<table class="ptf">${EXAM.tf.map((t, i) => `<tr><td>${ARD(i + 1)} – ${mHTML(t.s)}${ka && !t.ans && t.fix ? ` <span class="mka">( الصواب: ${mHTML(t.fix)} )</span>` : ''}</td><td class="a${ka ? ' mka' : ''}">( ${ka ? (t.ans ? '✓' : '✗') : '&nbsp;&nbsp;&nbsp;'} )</td></tr>`).join('')}</table>`;
  }
  if (fill.length) {
    h += head('أجب عن الأسئلة التالية :', sum(fill));
    h += fill.map((f) => `<div class="pfl">■ ${mHTML(f.q).replace(/\.{3,}|…+|_{3,}/g, '<span class="pdots">..........</span>')}${ka ? ` <span class="mka">← ${mHTML(f.answer)}</span>` : ''}</div>`).join('');
  }
  const vert = (l, sign) => `<div class="pvs">${l.map((c) => { const w = Math.max(String(c.a).length, String(c.b).length, String(c.answer).length); const col = (n) => ARD(String(n).padStart(w, ' ')).split('').map((d) => `<span>${d === ' ' ? '&nbsp;' : d}</span>`).join('');
    return `<div class="pcv"><div class="r">${col(c.a)}<i></i></div><div class="r">${col(c.b)}<i>${sign}</i></div><div class="ln"></div><div class="r ans">${ka ? `<b class="mka">${col(c.answer)}</b>` : '&nbsp;'}<i></i></div></div>`; }).join('')}</div>`;
  if (add.length) h += head('أوجد ناتج الجمع فيما يلي :', sum(add)) + vert(add, '+');
  if (sub.length) h += head('أوجد ناتج الطرح :', sum(sub)) + vert(sub, '−');
  word.forEach((w) => {
    h += head(mHTML(w.q), w.mk);
    h += `<div class="pwd">${ka ? `<span class="mka">${ARD(w.a)} ${w.op === '+' ? '+' : '−'} ${ARD(w.b)} = ${ARD(w.answer)}</span>` : '<span class="pdots">..........</span> ◯ <span class="pdots">..........</span> = <span class="pdots">..........</span>'} ${esc(w.unit || '')}</div>`;
  });
  h += `<div class="pend"><span>معلم المادة<br>${m.teacher && hasAr(m.teacher) ? esc(m.teacher) : '..................'}</span><b>انتهت الأسئلة يا أبطال</b><span></span></div>`;
  if (ka) h += mathReference();
  return h;
}
const PRIM_CSS = `
.msheet.prim{border:0}
.mframe.dbl{border:3px double #000}
.msheet .pqh{display:flex;justify-content:space-between;align-items:center;margin:12px 0 8px;break-after:avoid;page-break-after:avoid}
.msheet .pqh>span:first-child b{background:#e6e6e6;padding:0 4px}
.msheet .pmk{display:inline-flex;flex-direction:column;border:1.3px solid #000;border-radius:8px;min-width:58px;text-align:center;font-weight:700;flex-shrink:0}
.msheet .pmk span:first-child{border-bottom:1.3px solid #000;padding:0 6px}.msheet .pmk span:last-child{height:20px}
.msheet .pq{break-inside:avoid;page-break-inside:avoid;margin-bottom:8px}
.msheet .pst{font-weight:700;margin-bottom:5px}
.msheet .pgr{text-align:center;margin:4px 0}
.msheet .pops{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.msheet .pop{border:1.3px solid #000;border-radius:12px;text-align:center;padding:5px 4px;min-height:34px;display:flex;align-items:center;justify-content:center}
.msheet .pop.ok{border:2.5px solid #c00000;color:#c00000;font-weight:700}
.msheet table.ptf{width:92%;margin:0 auto}.msheet table.ptf tr{break-inside:avoid}.msheet table.ptf td{height:32px}.msheet table.ptf td.a{width:80px;text-align:center;font-weight:700}
.msheet .pfl{margin:8px 6px 12px;line-height:2}
.msheet .pdots{letter-spacing:1px;color:#333}
.msheet .pvs{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin:4px 8px 10px;break-inside:avoid;page-break-inside:avoid}
.msheet .pcv{border:1.3px solid #000;padding:10px 6px 8px;direction:ltr;font-size:17pt;font-weight:700;display:flex;flex-direction:column;align-items:center;min-height:120px}
.msheet .pcv .r{display:flex;gap:0;align-items:center;height:30px}.msheet .pcv .r span{width:22px;text-align:center}.msheet .pcv .r i{width:22px;font-style:normal;text-align:center}
.msheet .pcv .ln{width:78%;border-top:2px solid #000;margin:2px 0}
.msheet .pwd{margin:6px 30px 10px;font-size:14pt;line-height:2.2}
.msheet .pend{display:flex;justify-content:space-between;align-items:center;margin-top:18px;border-top:2px solid #000;padding-top:10px}
.msheet .pend b{border:1.5px solid #000;padding:6px 16px;font-size:14pt}
.msheet .pend span{width:120px;text-align:center}
`;
// ----- Word: قالب الصفوف الأولية (يُستدعى من mathDocx بعد الرأس) -----
function mathDocxPrim(D, ka, k, h) {
  const { T, runs, P, Cc, Tb, R, gap, CEN, W, NONE } = h;
  const E = EXAM.essay; const fill = E.filter((x) => x.kind === 'fill'); const add = E.filter((x) => x.kind === 'calc' && x.op === '+'); const sub = E.filter((x) => x.kind === 'calc' && x.op === '-'); const word = E.filter((x) => x.kind === 'word');
  const sum = (l) => l.reduce((a, x) => a + x.mk, 0); let qn = 0; const QN = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع'];
  const head = (t, mk) => { k.push(gap(200)); k.push(Tb([9400, 1300], [R([Cc(P([T(`السؤال ${QN[qn++]}: `, { b: true }), ...(Array.isArray(t) ? t : [T(t, { b: true })])], { after: 0, keep: true }), { borders: NONE }), Cc([P([T(ARD(mk), { b: true })], { align: CEN, after: 0 }), P('', { after: 0 })])])])); k.push(gap(80)); };
  const ow = Math.floor(W / 4); const red = { style: D.BorderStyle.SINGLE, size: 18, color: 'C00000' };
  const gImg = (g, w0) => { const im = GPNG.get(gSVG(g, { w: w0 })); return im ? new D.ImageRun({ data: im.data, transformation: { width: Math.round(im.w * 0.9), height: Math.round(im.h * 0.9) } }) : T(''); };
  if (EXAM.mcq.length) {
    head('اقرأ كلَّ سؤال بعناية، ثمَّ ضع دائرة حول الإجابة الصحيحة :', sum(EXAM.mcq));
    EXAM.mcq.forEach((q, i) => {
      k.push(P([T(`${ARD(i + 1)} – `, { b: true }), ...runs(q.q, { b: true })], { after: 60, before: 80, keep: true }));
      if (q.g) k.push(new D.Paragraph({ alignment: CEN, keepNext: true, children: [gImg(q.g, gW(q.g))] }));
      k.push(Tb([ow, ow, ow, ow], [R(q.options.map((o, j) => { const ok = ka && q.ans === j; return Cc(q.og ? [new D.Paragraph({ alignment: CEN, children: [gImg(q.og[j], gWo(q.og[j]))] })] : [P(runs(o, { red: ok, b: ok }), { align: CEN, after: 0 })], { borders: ok ? { top: red, bottom: red, left: red, right: red } : undefined }); }), { h: 460 })]));
    });
  }
  if (EXAM.tf.length) {
    head('ضع علامة ( ✓ ) أمام العبارة الصحيحة وعلامة ( ✗ ) أمام العبارة الخاطئة :', sum(EXAM.tf));
    k.push(Tb([8900, 1300], EXAM.tf.map((t, i) => R([Cc(P([T(`${ARD(i + 1)} – `), ...runs(t.s), ...(ka && !t.ans && t.fix ? [T('  ( الصواب: ', { red: true, size: 20 }), ...runs(t.fix, { red: true, size: 20 }), T(' )', { red: true, size: 20 })] : [])], { after: 0 })), Cc(P([T(ka ? `( ${t.ans ? '✓' : '✗'} )` : '(       )', { b: true, red: ka })], { align: CEN, after: 0 }))], { h: 480 }))));
  }
  if (fill.length) {
    head('أجب عن الأسئلة التالية :', sum(fill));
    fill.forEach((f) => k.push(P([T('■ '), ...runs(String(f.q).replace(/\.{3,}|…+|_{3,}/g, '..........')), ...(ka ? [T('  ← ', { red: true }), ...runs(f.answer, { red: true, b: true })] : [])], { after: 140, before: 60 })));
  }
  const vert = (l, sign) => {
    const box = (c) => { const L2 = (t, o = {}) => new D.Paragraph({ alignment: D.AlignmentType.RIGHT, spacing: { after: 0 }, children: [new D.TextRun({ text: t, font: 'Arial', size: 34, bold: true, color: o.red ? 'C00000' : undefined })], border: o.border, indent: { right: 300 } });
      return Cc([L2(ARD(c.a)), L2(`${sign}  ${ARD(c.b)}`, { border: { bottom: { style: D.BorderStyle.SINGLE, size: 12, color: '000000', space: 2 } } }), L2(ka ? ARD(c.answer) : ' ', { red: true })], { w: ow }); };
    k.push(Tb(l.map(() => ow), [R(l.map(box), { h: 1500 })]));
  };
  if (add.length) { head('أوجد ناتج الجمع فيما يلي :', sum(add)); vert(add, '+'); }
  if (sub.length) { head('أوجد ناتج الطرح :', sum(sub)); vert(sub, '−'); }
  word.forEach((w) => {
    head(runs(w.q, { b: true }), w.mk);
    k.push(P(ka ? [T(`${ARD(w.a)} ${w.op === '+' ? '+' : '−'} ${ARD(w.b)} = ${ARD(w.answer)} ${w.unit || ''}`, { red: true, b: true, size: 28 })] : [T(`..........  ◯  ..........  =  ..........  ${w.unit || ''}`, { size: 28 })], { indent: { right: 600 }, after: 120 }));
  });
  k.push(gap(240));
  k.push(new D.Table({ visuallyRightToLeft: true, layout: D.TableLayoutType.FIXED, width: { size: 10700, type: D.WidthType.DXA }, columnWidths: [3000, 4700, 3000],
    float: { horizontalAnchor: 'margin', verticalAnchor: 'margin', relativeHorizontalPosition: 'center', relativeVerticalPosition: 'bottom', overlap: 'never' }, rows: [R([Cc([P([T('معلم المادة', { b: true })], { align: CEN, after: 0 }), P(EXAM.meta.teacher && hasAr(EXAM.meta.teacher) ? EXAM.meta.teacher : '..................', { align: CEN, after: 0 })], { borders: NONE }), Cc(P([T('انتهت الأسئلة يا أبطال', { b: true, size: 28 })], { align: CEN, after: 0 })), Cc(P('', { after: 0 }), { borders: NONE })])] }));
  k.push(P('', { after: 0 })); // فقرة مرساة للجدول العائم في الصفحة نفسها
  return k;
}

// ورقة الرياضيات: نفس القالب في المعاينة والطباعة
const MATH_SHEET_CSS = `
.nf{line-height:1.5}.nf .c{text-align:center}.nf u{text-underline-offset:3px}.nf .n1{width:38px}.nf .n2{width:56px}.nf .n3{width:84px}.nf .n4{width:80px}.nf .nk{color:#c00000;font-weight:700}.nf table{table-layout:fixed}.nf table.up{margin-top:-1.2px}.nf .nsp{margin-top:14px}
pre.pyc{direction:ltr;text-align:left;unicode-bidi:isolate;font:700 13px/1.55 'Courier New',Consolas,monospace;white-space:pre-wrap;background:#fff;color:#000;border:1px solid #777;border-radius:4px;padding:5px 10px;margin:5px 0 3px;clear:none}
.nf .nlg{height:58px}.nf .nqp{float:left;max-height:120px;max-width:200px;margin:2px 0 2px 6px}.nf .npm{height:56px;max-width:130px;object-fit:contain;display:block;margin:auto}
.nf .nci{display:inline-block;width:14px;height:14px;border:1.4px solid #000;border-radius:50%;vertical-align:-2px}.nf .nci.on{background:#c00000;border-color:#c00000}
.nf .nbx{border:1.4px solid #000;width:60px;text-align:center;line-height:1.3}.nf .nbx i{display:block;height:26px;border-bottom:1.2px solid #000}.nf .nbx b{display:block;padding:2px}.nf .nbx.mid{margin:4px auto 12px;border-radius:8px}.nf .nbx.lft{margin:0 auto 0 0}.nf .nbx.w{width:96px}
.nf .nen{text-align:center;font-weight:700;margin-top:18px}.nf .nen.sm{font-weight:400;font-size:.88em;margin-top:2px}.nf .nen.big{font-size:1.2em}.nf .nen.bl2{color:#2a6ebb}.nf .nsg{display:flex;justify-content:space-around;margin-top:14px;font-weight:700}
.nf .nfg th{background:#ececec}.nf .ngy{background:#f1f1f1}.nf .nfb{font-weight:700;margin:7px 4px}.nf-d1 .nfg td,.nf-d1 .nfg th{padding:6px 8px;text-align:right}.nf-d1 .nfg .c{text-align:center}.nf .ntt{text-align:center;font-weight:700;font-size:1.12em;margin-bottom:10px}.nf .nnm{margin:0 6px 12px;font-weight:700}.nf .nfl{float:left}
.nf .nst{border:1.2px solid #000;border-radius:9px;padding:7px;text-align:center;margin:12px 6px;font-weight:700}.nf .ndr{height:270px;padding:8px}.nf-d2 .ndr{vertical-align:top}.nf .nsh{width:230px;margin:0 auto;border:1.4px solid #223344;padding:4px 14px;text-align:center}.nf .nsh.ov{border-radius:18px;background:#eceaf6}.nf .nsh.pa{transform:skewX(-16deg);background:#e6f1e8}.nf .nsh.pa span{display:inline-block;transform:skewX(16deg)}.nf .nsh.re{background:#fbeedd}.nf .nar{line-height:17px;font-family:Arial,sans-serif;font-size:13px}
.nf .nbar{color:#fff;display:flex;justify-content:space-between;padding:6px 12px;font-weight:700}.nf .nbar span{flex:1;text-align:center}.nf-d2 .nbar{background:#17694a}.nf-d4 .nbar{background:#1d3f6e}.nf .nhd{margin-bottom:10px}.msheet .nf .nhd td,.msheet .nf .nfs td{border:1px solid #c3cec8;padding:6px 10px}.msheet .nf .nhd td{padding:4px 6px}.nf .nlb{font-weight:700;text-align:center;width:15%}.nf-d2 .nlb,.nf-d2 .nz td,.nf-d2 .nz2,.nf-d2 .nzl{background:#e9f3ec}.nf-d4 .nlb,.nf-d4 .nz td,.nf-d4 .nz2,.nf-d4 .nzl{background:#e8edf6}.nf .nz2{width:42%}.nf .nz2 p{margin:7px 0}.nf .nzl{padding:6px 10px;border:1px solid #c3cec8;border-bottom:0}
.msheet .nf .nh3 td{border:0;font-weight:700}.nf .nt3{text-align:center;font-weight:700;border-bottom:1.3px solid #000;padding:3px}.nf .nn3{border-bottom:1.3px solid #000;padding:6px 8px;margin-bottom:12px;font-weight:700}.nf .ntp{display:flex;align-items:center;justify-content:space-between;margin:0 6px 12px}.nf .nb3{border:5px double #000;padding:12px 8px;font-size:1.1em;font-weight:700;text-align:center;width:250px}.nf table.nbb{width:165px;border:1.2px solid #555566;background:#f7f8fc}.msheet .nf .nbb td,.msheet .nf .nbb th{border:0;padding:0 2px;text-align:center;font-size:.8em;line-height:18px}.nf .nbb .nci{width:17px;height:11px}.nf .nq3{margin-bottom:6px}.nf .ngq{background:#dedede;font-weight:700;padding:2px 8px;overflow:hidden}.nf table.no3{width:96%;margin:3px auto}.nf .no3 th{width:28px;background:#c9c9c9;text-align:center}
.nf .nti{text-align:center;color:#6b5a10;font-weight:700;font-size:1.12em;margin:4px 0 10px}.nf .nti span,.nf .nrd{color:#b00020}.nf .nrd{font-weight:700;margin:8px 0}.nf .nrd span{color:#000}.nf .nhb th{width:120px;text-align:center}.nf .nhb .nbl th,.nf .nhb .nbl td{background:#8db4e2;color:#fff;font-weight:700}.nf .nqh{display:flex;justify-content:space-between;align-items:center;font-weight:700;margin:8px 0}
.nf .nns{display:flex;justify-content:space-between;align-items:center;margin:6px 0}.nf .npl{border:1.4px solid #000;border-radius:16px;padding:6px 14px;font-weight:700}.nf .nhr{border-top:2px solid #000;margin:6px 0 10px}.nf .nqs{display:flex;justify-content:space-between;font-weight:700;margin:6px 2px}.nf .nqs span:last-child{white-space:nowrap}.nf .nbe .ngy{background:#eeebdd}.msheet .nf .nbe .nlx{width:28px;padding:3px 1px}.nf .nod{margin:5px 4px}.nf .nov{display:inline-block;width:38px;height:24px;border:1.8px solid #e08a2e;border-radius:50%;text-align:center;line-height:20px;vertical-align:middle;margin-left:6px}
.nf .nms{display:flex;justify-content:space-between}.nf .nmp{text-align:center;padding:0 8px}.nf .nnd{display:inline-block;border:2px solid #3a6ea5;padding:4px 14px;font-weight:700;border-radius:4px}.nf .nln{height:10px;width:2px;background:#3a6ea5;margin:auto}.nf .nlv{display:flex;border-top:2px solid #3a6ea5;padding-top:9px}.nf .nlf{flex:1;border:2px solid #3a6ea5;border-radius:7px;min-height:46px;margin:0 4px;padding:8px 3px;background:#f4f8fd;overflow:hidden}.nf .nor .nnd,.nf .nor .nlf{border-color:#e08a2e}.nf .nor .nlv{border-top-color:#e08a2e}.nf .nor .nln{background:#e08a2e}.nf .nor .nlf{background:#fff}
.nf table.nhb{table-layout:fixed}.nf col.nlx{width:28px}
.n6{line-height:1.45}.n6 .gy,.n6-gry .st,.n6-map .st{background:#efefef}.n6 .rd{color:#c00000}.n6 table{table-layout:fixed}.msheet .n6 .n6z td,.msheet .n6 .n6one td{border:0}
.n6 .n6h{border:1.2px solid #000;text-align:center;width:100%;background:#fff;line-height:1.35}.n6 .n6h i{display:block;height:22px;border-bottom:1.2px solid #000}.n6 .n6h b{display:block}.n6 .n6v .n6h{width:64px;display:inline-block;vertical-align:middle}
.n6 .n6k{margin-bottom:10px;font-weight:700}.n6 .n6k.thick{border:3px solid #000}.msheet .n6 .n6k.sm td{padding:6px 8px}.n6 .n6c{text-align:center;font-weight:700;font-size:1.12em;margin:8px 0}.n6 .n6v{display:flex;justify-content:space-between;align-items:center;margin:8px 6px}.n6 .n6hr{border-top:1.6px solid #000;margin:8px -4px}
.n6 .n6y{display:flex;justify-content:space-between;align-items:flex-end;font-weight:700}.n6 .n6y span,.n6 .n6y b{background:#fff9c4;border:1.2px solid #000;border-bottom:0;border-radius:7px 7px 0 0;padding:5px 12px}.n6 .n6y b{font-size:.92em}
.msheet .n6 .n6g td{background:#fff3a8;border:2px solid #000;font-weight:700;padding:6px 12px}.msheet .n6 .n6g.frm td{background:#fff;font-size:1.1em}.msheet .n6 .n6g .n6gb{width:92px;padding:3px}.n6 .n6g{margin-bottom:10px}
.n6 .n6q{display:flex;justify-content:space-between;font-weight:700;margin:6px 2px}.n6 .n6q span:last-child{white-space:nowrap}.n6 .n6q.red u{color:#c00000}
.n6 .n6n .no{background:#efefef;width:40px}.n6 .n6n.map .no{background:#bdd7ee}.n6 .n6n.gry .st,.n6 .n6n.frm .st{text-align:center}.n6 .n6n.frm .no{background:#fff}.n6 .n6n.bub .no{background:#fff}.n6 .n6n .bl{background:#e3effb}.n6 .n6n .yl{background:#fff9e0}.msheet .n6 .n6n.gry td{padding:5px 6px}
.n6-bub .n6b,.n6-frm .n6n,.n6-bub .n6n{border:2.4px solid #000}.msheet .n6 .n6b .nlx{padding:3px 1px}.msheet .n6 .n6f td{padding:4px 8px}.msheet .n6 .n6n.ntf td{padding:2px 6px}.n6 .n6one{line-height:1.3}.msheet .n6 .n6one.up td{padding:0 6px}.msheet .n6 .n6b.bub td{padding:1px 4px}.n6 .n6f .hd td{background:#fff3cf;font-weight:700;padding:3px}.n6 .n6one{border:1.2px solid #999}.msheet .n6 .n6one td{border:1px solid #999}
.msheet .n6 .n6a td{padding:1px 6px}
.n6 .n6s{margin:7px 4px}.n6 .n6i{margin:9px 26px 9px 4px;overflow:hidden;white-space:nowrap}.n6 .n6w{text-align:center;font-weight:700;margin:6px 4px 10px}.n6 .n6d{color:#2a49b0;font-size:.85em;margin-top:8px}.n6 .n6p{border-bottom:1.4px dotted #555;height:27px;margin:0 8px}.n6 .n6e{margin-bottom:6px}.n6 .n6u{border-bottom:1.2px solid #000;height:25px;width:60%;margin:0 auto 4px}
.n6 .n6m{text-align:left;margin-top:12px}.n6 .n6m span{border:1.5px solid #000;padding:3px 18px;font-weight:700}.n6 .n6end{background:#efefef;padding:5px}.n6 .n6d2{font-weight:700;margin:8px 4px 0}
.n6 .n6map{text-align:center;margin:4px 0 16px}.n6 .n6map .hd{display:inline-block;border:2px solid #000;font-weight:700;padding:5px 20px}.n6 .n6map .ln{width:1.6px;height:14px;background:#000;margin:auto}.n6 .n6map .lv{display:flex}.n6 .n6map .lv>div{flex:1}.n6 .n6map .bx{margin:0 7px}.n6 .n6map .hz{height:0;border-top:1.6px solid #000}.n6 .n6map .lv>div:first-child .hz{margin-right:50%}.n6 .n6map .lv>div:last-child .hz{margin-left:50%}.n6 .n6map i{display:block;font-style:normal;font-size:11px;line-height:13px}.n6 .n6map .bx{border:1.3px solid #000;min-height:46px;padding:7px 3px}
.n6 .n6t{display:flex;justify-content:space-between;font-weight:700;border:1.4px solid #000;border-radius:8px;padding:5px 14px;margin:4px 0 8px;background:#d9d9d9}.n6 .n6t.orn,.n6 .n6k.orn .hb{background:#f8cbad}.n6 .n6t.blu,.n6 .n6k.blu .hb{background:#bdd7ee}.n6 .n6t.gld,.n6 .n6k.gld .hb{background:#ffe08a}.n6 .n6t.gld,.n6 .n6k.gld td{border-color:#b98a00}.n6 .n6t.pnk,.n6 .n6k.pnk .hb{background:#f6d9f7}.n6 .n6n.gld td.no{background:#fff3cd}.n6 .n6n.pnk td.no{background:#f6d9f7}.n6 .n6sc{text-align:center;color:#c00000;font-weight:700;font-size:18px;margin:12px 0 6px}.n6 .n6s.ds{margin-top:9px;overflow:hidden}.n6 .n6s.ds .nqp{max-height:62px;max-width:110px}.n6 .n6z.ds td{padding:4px 6px 8px;vertical-align:bottom}.n6 .n6t.tea,.n6 .n6k.tea .hb{background:#b7e1dc}.n6 .n6k.skl .hb{background:#d9d9d9}.n6 .n6ph{margin:10px 4px 6px}.n6 .n6n.nm{margin:4px 0 8px}.n6 .n6nm{margin-top:4px;font-weight:700;overflow:hidden;white-space:nowrap}.nf .npm.n6bg{height:92px;max-width:160px}.nf .npm.n6md{height:64px}.nf .npm.n6op{height:62px;max-width:120px;margin-bottom:3px}
.n6 .n6r{margin:9px 24px;font-weight:700}.n6 .n6r .sq{display:inline-block;width:32px;height:28px;border:1.6px solid #000;text-align:center;line-height:24px;vertical-align:middle;margin-left:12px}
.n6 .n6o{display:inline-block;min-width:21px;height:21px;border:1.1px solid #000;border-radius:11px;font-size:10px;line-height:18px;text-align:center;margin:0 2px;background:#fff}.n6 .n6o.w{min-width:32px}.n6 .n6o.on{background:#c00000;border-color:#c00000;color:#fff}
.n6 .n6sheet{position:relative;width:480px;margin:8px auto 0;line-height:1.3;border:2.4px solid #000;padding:12px 14px}.n6 .n6sheet .k1,.n6 .n6sheet .k2{position:absolute;top:8px;width:15px;height:15px;background:#000}.n6 .n6sheet .k1{right:8px}.n6 .n6sheet .k2{left:8px}.n6 .n6sheet .nm{display:flex;margin:0 24px 8px;font-weight:700;align-items:center}.n6 .n6sheet .nm b{flex:1;border:1.3px solid #000;height:26px;margin-right:8px}.n6 .n6sheet .id{text-align:center;border-bottom:1.4px solid #000;padding-bottom:7px;margin-bottom:7px}.n6 .n6sheet .id u{display:inline-block;width:24px;height:20px;border:1.2px solid #000;margin-left:8px;vertical-align:middle}.n6 .n6sheet .id>div{line-height:25px}.n6 .n6sheet .cs{display:flex;justify-content:space-around}.n6 .n6sheet .cs+.cs{border-top:1.4px solid #000;margin-top:7px;padding-top:7px}.n6 .n6sheet table{width:auto}.msheet .n6 .n6sheet td{border:0;padding:1px 3px;white-space:nowrap}.n6 .n6sheet .q{width:26px;font-weight:700}
.mh.pn td{padding:6px 8px}.mh.pn td.pgc{text-align:center;border:1.5px solid #000}
.mframe{position:fixed;top:0;left:0;right:0;bottom:0;border:1.6px solid #000;pointer-events:none}
.msheet{direction:rtl;text-align:right;color:#000;background:#fff;font-family:'Traditional Arabic','Simplified Arabic',Arial,Tahoma,sans-serif;font-size:12.5pt;line-height:1.55;border:0;padding:8px 10px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.msheet *{box-sizing:border-box}
.msheet table{border-collapse:collapse;width:100%}
.msheet td,.msheet th{border:1.2px solid #000;padding:3px 6px;vertical-align:middle}
.msheet .c{text-align:center}
.msheet table.mh td{font-weight:700;font-size:11.5pt;line-height:1.7}
.msheet table.mg{margin-top:-1.2px}.msheet table.mg td{width:12.5%;height:30px}
.msheet table.mn{margin-top:8px}.msheet table.mn td{height:30px}
.msheet .mkey{text-align:center;font-weight:700;font-size:15pt;color:#c00000;border:2px solid #c00000;border-radius:8px;padding:2px;margin-bottom:6px}
.msheet .mqh{display:flex;justify-content:space-between;align-items:center;margin:12px 0 6px;font-weight:700;break-after:avoid;page-break-after:avoid}
.msheet .mmk{border:1.3px solid #000;display:flex;font-weight:700;flex-shrink:0}.msheet .mmk span{padding:2px 10px}.msheet .mmk span:first-child{border-left:1.3px solid #000;min-width:56px}
.msheet table.mq{margin-bottom:-1.2px;break-inside:avoid;page-break-inside:avoid}
.msheet table.mq td.st{font-weight:700;padding:5px 8px}.msheet table.mq td.st .qpic{float:left;height:78px;width:78px;object-fit:contain;margin:0 8px 0 0}.msheet table.mq td.st .qpic.qbk{height:112px;width:auto;max-width:190px}.msheet table.mq td.st .qpic.qwd{height:150px;max-width:270px}
.msheet .sdg{text-align:center;margin:4px 0}.msheet .sdg svg,.msheet .sdg img.bwsvg{width:100%;max-width:150mm;height:auto}
.msheet table.dlb{width:100%;margin:4px 0 8px}.msheet table.dlb td{border:0;width:50%;padding:6px 8px;font-size:13pt;font-weight:700}.msheet table.dlb .dl{display:inline-block;width:70%;border-bottom:1.2px dotted #000;height:18px}
.msheet table.mq td.o{width:25%;padding:4px 8px}.msheet table.mq td.o b{margin-left:5px}
.msheet table.mq td.ok{background:#fde2e2;color:#c00000;font-weight:700;border:2px solid #c00000;border-bottom:3px solid #c00000}
.msheet table.mq td.gc{width:25%;text-align:center;padding:4px}
.msheet .og{text-align:center;margin-top:3px}
.msheet svg.mg,.mgp svg.mg{max-width:100%;height:auto}
.mgp{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-start;margin:6px 0}.mgp>div{background:#fff;border:1px solid var(--line);border-radius:8px;padding:4px;text-align:center;font-size:12px}
.msheet table.mtf tr{break-inside:avoid;page-break-inside:avoid}.msheet table.mtf td{height:34px}
.msheet table.mtf td.n{width:38px;text-align:center;font-weight:700}.msheet table.mtf td.a{width:60px;text-align:center;font-size:15pt;font-weight:700}
.msheet .mes{border-top:1.2px solid #000;padding:8px 4px 6px;break-inside:avoid;page-break-inside:avoid}
.msheet .mes:first-of-type{border-top:0}
.msheet .mes .t{font-weight:700}.msheet .gfx{display:flex;gap:14px;align-items:flex-start;margin:6px 8px}.msheet .gfx .gr{flex:0 0 auto}.msheet .gfx .gr svg{max-width:100%;height:auto;display:block}.msheet .gfx .bl{flex:1;min-width:0;font-size:13pt;line-height:2}.msheet .gfx .bl i{display:inline-block;width:90px;border-bottom:1.2px dotted #000;height:1em}.msheet .gfq{break-inside:avoid}
.msheet .mes .t small{font-weight:400;font-size:10pt}
.msheet .mes .ex{font-size:14pt;margin:8px 30px;line-height:1.8}
.msheet .mes .sp{height:118px}.msheet .mes .sp.s{height:64px}
.msheet .c23w .mh td{padding:2px 6px;font-size:10pt;line-height:1.35}.msheet .c23w .mh img{height:42px!important}
.msheet .c23w table.mg tr:nth-child(2){display:none}.msheet .c23w table.mn td{height:24px}
.msheet .c23w .mqh{margin:8px 0 4px}.msheet .c23w table.mq td.st{padding:3px 8px;font-size:12pt}.msheet .c23w table.mq td.o{padding:3px 8px;font-size:12pt}
.msheet .c23w.c2 table.mq td.st,.msheet .c23w.c2 table.mq td.o{padding:1px 8px;font-size:11pt}.msheet .c23w.c2 .mqh{margin:5px 0 3px}.msheet .c23w.c2 table.mtf td{height:26px}
.msheet .mgrid{display:grid;grid-template-columns:1fr 1fr;border:1.3px solid #000;margin-top:6px}
.msheet .mgrid .mes{border:0;border-left:1.3px solid #000;border-bottom:1.3px solid #000;padding:8px 10px;min-height:150px}
.msheet .mgrid .mes:nth-child(2n){border-left:0}.msheet .mgrid .mes:nth-last-child(-n+2){border-bottom:0}
.msheet .mes.c2{border:0;padding:6px 4px 4px}
.msheet .mes.c2 .nb2{display:inline-block;background:#dfe9f7;border:1.3px solid #2f5d9e;border-radius:6px;min-width:22px;text-align:center;font-weight:800;margin-left:4px}
.msheet .dl{background:#eee;border-radius:12px;padding:8px 14px;margin:6px 28px 4px}.msheet .dl i{display:block;border-bottom:1.5px dotted #333;height:26px}
.msheet .pgb{height:0}
.msheet .sacw{font-size:11.5pt;line-height:1.4}.msheet .sacw .mqh{margin:8px 0 4px}.msheet .sacw .ahd{margin:3px 0}
.msheet .sacw table.mq{border-collapse:collapse;width:100%;margin-bottom:-1px}
.msheet .sacw table.mq td{border:1px solid #000}
.msheet .sacw table.mq td.st{background:#e7e6e6;padding:2px 7px}.msheet .sacw table.mq td.o{padding:2px 7px}
.msheet .sacw table.mq td.st .qpic{height:58px;width:58px}.msheet .sacw table.mq td.st .qpic.qbk{height:104px;width:auto}
.msheet .sacw table.sact{border-collapse:collapse;width:100%}.msheet .sacw table.sact th{background:#e7e6e6;border:1px solid #000;padding:1px 6px}
.msheet .sacw table.sact td{border:1px solid #000;padding:1px 7px}.msheet .sacw table.sact td.n{width:42px;text-align:center;font-weight:700}
.msheet .sacw table.sact td.a,.msheet .sacw table.sact th.a{width:78px;text-align:center}
.msheet .sacw table.mtf.sact td{height:27px;font-size:11.5pt}.msheet .sacw table.mmt.sact td{height:31px}
.msheet .sacw .ado{margin:5px 0 6px}.msheet .sacw .aln{height:28px}
.msheet .mka{color:#c00000;font-weight:700;border:1.5px solid #c00000;border-radius:2px;padding:0 3px}.msheet td.mka{padding:2px 6px}.msheet .mes .st{margin:4px 18px;line-height:1.9}
.msheet .mend{text-align:center;font-weight:700;margin:16px 0 4px}
.mend.cmp,.pend.cmp,.endsig.cmp{font-size:.82em;margin-top:2px;margin-bottom:0;padding-top:0;padding-bottom:0}.mend.cmp br{display:none}
.msheet sup.xn,.mpv sup.xn{direction:ltr;unicode-bidi:isolate}
.msheet .ng{display:inline-flex;flex-direction:row;direction:ltr;unicode-bidi:isolate;align-items:baseline}.msheet .ng .sg{font-style:normal}.msheet .ng .nb{direction:ltr;unicode-bidi:isolate}
.msheet sub.sb,.mpv sub.sb{font-size:.76em;font-weight:700;vertical-align:baseline;position:relative;top:.3em;margin-inline-start:1px;unicode-bidi:isolate;direction:ltr}
.msheet .fr,.mpv .fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.05;font-size:.92em;margin:0 2px}
.msheet .fr>span:first-child,.mpv .fr>span:first-child{border-bottom:1.3px solid currentColor;padding:0 3px}
.mpv .ng{display:inline-flex;flex-direction:row;direction:ltr;unicode-bidi:isolate;align-items:baseline}.mpv .ng .sg{font-style:normal}.mpv .ng .nb{direction:ltr;unicode-bidi:isolate}
.msheet .mqx,.mpv .mqx{unicode-bidi:isolate;direction:rtl}
.msheet .mql .rt,.mpv .mql .rt{display:inline-flex;flex-direction:row-reverse;align-items:flex-end}.msheet .mql .rt .rk,.mpv .mql .rt .rk{transform:none;margin:0 1px 0 0}.msheet .mql .rt>span,.mpv .mql .rt>span{direction:ltr;margin-right:0}.msheet .rt .ri,.mpv .rt .ri{order:3;font-size:.6em;align-self:flex-start;margin:0 -4px 0 0;line-height:1}
.msheet em.intg,.mpv em.intg{display:inline-flex;align-items:center;vertical-align:middle;font-style:normal;unicode-bidi:isolate;direction:ltr;margin:0 2px}.msheet em.intg i,.mpv em.intg i{font-style:normal;font-size:1.5em;line-height:1}.msheet em.intg b,.mpv em.intg b{display:inline-flex;flex-direction:column;justify-content:space-between;font-size:.66em;line-height:1.1;height:2.7em;margin-left:3px}.msheet em.intg s,.mpv em.intg s{text-decoration:none}.msheet em.lim,.mpv em.lim{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;font-style:normal;line-height:1.1;margin:0 2px;unicode-bidi:isolate;direction:ltr}.msheet em.lim i,.mpv em.lim i{font-style:normal}.msheet em.lim u,.mpv em.lim u{text-decoration:none;font-size:.72em}
/* المصفوفة: صفوف وأعمدة بين قوسين، والمحددة بين خطين */
.mx{display:inline-block;position:relative;vertical-align:middle;direction:ltr;unicode-bidi:isolate;padding:2px 7px;margin:2px 3px;white-space:nowrap}
.mx:before,.mx:after{content:'';position:absolute;top:0;bottom:0;width:4px;border:1.6px solid currentColor}.mx:before{left:0;border-right:0}.mx:after{right:0;border-left:0}
.mxd:before,.mxd:after{width:0;border-top:0;border-bottom:0}.mx+sup,.mx+em{position:relative;top:-1.1em}
.mxg{display:inline-grid;gap:2px 13px;text-align:center;align-items:center;line-height:1.35;vertical-align:middle}
.msheet .nw,.mpv .nw{white-space:nowrap}
.msheet .mql,.mpv .mql,.msheet .mql .pw,.mpv .mql .pw{direction:ltr} /* دوال لاتينية وθ وπ والأزواج المرتبة: ترتيب يسار-يمين */
.mixn{display:inline-flex;align-items:center;gap:3px;direction:ltr;unicode-bidi:isolate;white-space:nowrap}
.mixn .mw{font-weight:inherit}
.msheet .ngf,.mpv .ngf{align-items:center}
.msheet .ngi,.mpv .ngi{font-weight:inherit;display:inline-flex;direction:ltr;unicode-bidi:isolate}.msheet .ngi .sg,.mpv .ngi .sg{font-style:normal}
.msheet .rt .rk,.mpv .rt .rk{font-style:normal;display:inline-block;transform:scaleX(-1);margin-right:-1px;line-height:1.25}
.msheet .rt,.mpv .rt{unicode-bidi:isolate;direction:ltr;display:inline-block;white-space:nowrap}.msheet .rt>span,.mpv .rt>span{display:inline-block;direction:rtl;unicode-bidi:isolate;border-top:1.3px solid currentColor;padding:0 1px 0 2px;margin-right:-1px;line-height:1.25}
.msheet table.mmt td,.msheet table.mmt th{height:32px}.msheet table.mmt th{background:#eef2f7}.msheet table.mmt .n{width:42px;text-align:center;font-weight:700}.msheet table.mmt .a{width:64px;text-align:center;font-weight:700}.msheet table.mmt tr{break-inside:avoid;page-break-inside:avoid}
.msheet sup{font-size:.7em}
.msheet .pw,.mpv .pw{font-style:normal;unicode-bidi:isolate;direction:rtl;white-space:nowrap}.msheet .pb,.mpv .pb{unicode-bidi:isolate;direction:ltr}
${PRIM_CSS}
.msheet .mref{break-before:page;page-break-before:always;padding-top:4px}
.msheet .mref h3{text-align:center;font-size:14pt;margin:4px 0 8px}
.msheet .mref p{font-size:10pt;margin:0 0 8px}
.msheet .mref td,.msheet .mref th{font-size:9.5pt;padding:2px 4px;text-align:center}
.msheet .mref th{background:#e9eef6}.msheet .mref td.r{text-align:right}
`;

gate();

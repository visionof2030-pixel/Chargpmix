// «أكمل الفراغات مع رسم» — للمرحلة الثانوية: الأداة ترسم منحنى معلوم المعادلة وتحسب الإجابات (لا ذكاء اصطناعي، فلا خطأ في القراءة)
const GF_KINDS = ['quad', 'abs', 'cubic', 'rat', 'sqrt', 'exp', 'log', 'step', 'jump', 'hole'];
function gfBuild(kind) {
  const rp = (a) => a[Math.floor(Math.random() * a.length)]; const sg = (v) => (v < 0 ? '\u2212' : '') + Math.abs(v);
  const iv = (a, b, lo, hi) => `${lo ? '[' : '('} ${a} , ${b} ${hi ? ']' : ')'}`; const INF = '∞'; const NINF = '\u2212∞';
  const Rm = (v) => `ℝ − { ${sg(v)} }`;
  let g; let c = []; const rng = [-5, 5, -5, 5];
  if (kind === 'quad' || kind === 'abs') {
    const h = rnd(-3, 3); const k = rnd(-3, 3); const a = rp([1, -1]); const up = a > 0;
    const it = kind === 'quad' ? { k: 'parab', a, b: -2 * a * h, c: a * h * h + k } : { k: 'abs', a, h, v: k };
    g = { type: 'plane', range: rng, items: [it, { k: 'pts', p: [[h, k]] }] };
    c = [{ t: 'نقطة ' + (up ? 'الصغرى' : 'العظمى') + ' (الرأس) :', a: `( ${sg(h)} , ${sg(k)} )` }, { t: 'مجال الدالة :', a: 'ℝ' }, { t: 'مدى الدالة :', a: up ? iv(sg(k), INF, 1, 0) : iv(NINF, sg(k), 0, 1) },
      { t: 'الدالة متزايدة على الفترة :', a: up ? iv(sg(h), INF, 1, 0) : iv(NINF, sg(h), 0, 1) }, { t: 'الدالة متناقصة على الفترة :', a: up ? iv(NINF, sg(h), 0, 1) : iv(sg(h), INF, 1, 0) },
      { t: 'القيمة ' + (up ? 'الصغرى' : 'العظمى') + ' للدالة :', a: sg(k) }];
    if (kind === 'quad') c.push({ t: 'معادلة محور التماثل :', e: 'x =', a: sg(h) });
  } else if (kind === 'cubic') {
    let r; do { r = [rnd(-3, 3), rnd(-3, 3), rnd(-3, 3)].sort((x, y) => x - y); } while (r[1] - r[0] < 1 || r[2] - r[1] < 1);
    const a = rp([1, -1]); const y0 = -a * r[0] * r[1] * r[2]; const pos = a > 0; const co = [a, -a * (r[0] + r[1] + r[2]), a * (r[0] * r[1] + r[0] * r[2] + r[1] * r[2]), y0];
    g = { type: 'plane', range: [-5, 5, -6, 6], items: [{ k: 'poly', co }, { k: 'pts', p: r.map((x) => [x, 0]) }] };
    c = [{ t: 'أصفار الدالة :', e: 'x =', a: r.map(sg).join(' , ') }, { t: 'سلوك الطرف الأيمن :', e: 'x → ∞ ⟹ f(x) →', a: pos ? INF : NINF }, { t: 'سلوك الطرف الأيسر :', e: 'x → −∞ ⟹ f(x) →', a: pos ? NINF : INF }, { t: 'مجال الدالة :', a: 'ℝ' }, { t: 'مدى الدالة :', a: 'ℝ' }];
    if (Math.abs(y0) <= 6) c.push({ t: 'المقطع y للمنحنى :', e: 'f(0) =', a: sg(y0) });
  } else if (kind === 'rat') {
    const h = rnd(-3, 3); const v = rnd(-2, 2); const a = rp([1, -1, 2, -2]);
    g = { type: 'plane', range: rng, items: [{ k: 'rat', a, h, v }, { k: 'vdash', x: h }, { k: 'hline', y: v }] };
    c = [{ t: 'خط التقارب الرأسي :', e: 'x =', a: sg(h) }, { t: 'خط التقارب الأفقي :', e: 'y =', a: sg(v) }, { t: 'مجال الدالة :', a: Rm(h) }, { t: 'مدى الدالة :', a: Rm(v) }, { t: 'سلوك الدالة في الطرف الأيمن :', e: 'x → ∞ ⟹ f(x) →', a: sg(v) }, { t: 'هل الدالة متصلة عند x = ' + sg(h) + ' ؟', a: 'لا' }];
  } else if (kind === 'sqrt') {
    const h = rnd(-3, 2); const v = rnd(-3, 2); const a = rp([1, -1]); const up = a > 0;
    g = { type: 'plane', range: rng, items: [{ k: 'sqrt', a, h, v }] };
    c = [{ t: 'مجال الدالة :', a: iv(sg(h), INF, 1, 0) }, { t: 'مدى الدالة :', a: up ? iv(sg(v), INF, 1, 0) : iv(NINF, sg(v), 0, 1) }, { t: 'نقطة بداية المنحنى :', a: `( ${sg(h)} , ${sg(v)} )` }, { t: 'الدالة ' + '( متزايدة / متناقصة ) على مجالها :', a: up ? 'متزايدة' : 'متناقصة' }, { t: 'هل للدالة معكوس ؟ ( نعم / لا )', a: 'نعم' }];
  } else if (kind === 'exp') {
    const b = rp([2, 3, 0.5]); const v = rnd(-2, 2); const inc = b > 1;
    g = { type: 'plane', range: [-4, 4, -4, 6], items: [{ k: 'exp', a: 1, base: b, v }, { k: 'hline', y: v }] };
    c = [{ t: 'خط التقارب الأفقي :', e: 'y =', a: sg(v) }, { t: 'مدى الدالة :', a: iv(sg(v), INF, 0, 0) }, { t: 'مجال الدالة :', a: 'ℝ' }, { t: 'المقطع y للمنحنى :', e: 'f(0) =', a: sg(1 + v) }, { t: 'الدالة ( متزايدة / متناقصة ) على ℝ :', a: inc ? 'متزايدة' : 'متناقصة' }, { t: 'هل للدالة معكوس ؟ ( نعم / لا )', a: 'نعم' }];
  } else if (kind === 'log') {
    const b = rp([2, 3]); const h = rnd(-2, 2);
    g = { type: 'plane', range: [-4, 8, -4, 4], items: [{ k: 'log', a: 1, base: b, h }, { k: 'vdash', x: h }] };
    c = [{ t: 'خط التقارب الرأسي :', e: 'x =', a: sg(h) }, { t: 'مجال الدالة :', a: iv(sg(h), INF, 0, 0) }, { t: 'مدى الدالة :', a: 'ℝ' }, { t: 'المقطع x للمنحنى :', e: 'x =', a: sg(h + 1) }, { t: 'قيمة الدالة عند x = ' + sg(h + b) + ' :', e: 'f(' + sg(h + b) + ') =', a: '1' }];
  } else if (kind === 'step') {
    const sh = rnd(-1, 1); const items = []; for (let i = -3; i <= 2; i++) items.push({ k: 'seg', p: [i, i + sh], q: [i + 1, i + sh], op: false, oq: true });
    const xs = [-1.5, -0.5, 0.5, 1.5, 2.5, -2.5]; const x0 = rp(xs); const x1 = rp([-1, 0, 1, 2]); const fl = (x) => Math.floor(x) + sh;
    g = { type: 'plane', range: rng, items };
    c = [{ t: 'قيمة الدالة عند x = ' + sg(x0) + ' :', e: 'f(' + sg(x0) + ') =', a: sg(fl(x0)) }, { t: 'قيمة الدالة عند x = ' + sg(x1) + ' :', e: 'f(' + sg(x1) + ') =', a: sg(fl(x1)) }, { t: 'قيمة الدالة عند اقتراب x من ' + sg(x1) + ' من اليسار :', a: sg(fl(x1) - 1) }, { t: 'قيمة الدالة عند اقتراب x من ' + sg(x1) + ' من اليمين :', a: sg(fl(x1)) }, { t: 'نوع عدم الاتصال عند x = ' + sg(x1) + ' :', a: 'قفزي' }, { t: 'مدى الدالة :', a: 'ℤ' }];
  } else if (kind === 'jump') {
    const cc = rnd(-1, 1); const p1 = rnd(-2, 2); let p2 = rnd(-2, 2); while (p2 === p1) p2 = rnd(-2, 2); const s1 = rp([-1, 0, 1]); const s2 = rp([-1, 0, 1]);
    g = { type: 'plane', range: rng, items: [{ k: 'seg', p: [cc - 3, p1 - 3 * s1], q: [cc, p1], op: false, oq: true }, { k: 'seg', p: [cc, p2], q: [cc + 3, p2 + 3 * s2], op: false, oq: false }] };
    c = [{ t: 'قيمة الدالة عند اقتراب x من ' + sg(cc) + ' من اليسار :', a: sg(p1) }, { t: 'قيمة الدالة عند اقتراب x من ' + sg(cc) + ' من اليمين :', a: sg(p2) }, { t: 'قيمة الدالة عند x = ' + sg(cc) + ' :', e: 'f(' + sg(cc) + ') =', a: sg(p2) }, { t: 'هل نهاية الدالة موجودة عند x = ' + sg(cc) + ' ؟ ( نعم / لا )', a: 'لا' }, { t: 'هل الدالة متصلة عند x = ' + sg(cc) + ' ؟ ( نعم / لا )', a: 'لا' }, { t: 'نوع عدم الاتصال :', a: 'قفزي' }];
  } else { // hole
    const cc = rnd(-1, 1); const L = rnd(-2, 2); const m = rp([1, -1]); const withPt = Math.random() < 0.5; let F = rnd(-3, 3); while (F === L) F = rnd(-3, 3);
    g = { type: 'plane', range: rng, items: [{ k: 'seg', p: [cc - 3, L - 3 * m], q: [cc, L], op: false, oq: true }, { k: 'seg', p: [cc, L], q: [cc + 3, L + 3 * m], op: true, oq: false }, ...(withPt ? [{ k: 'pts', p: [[cc, F]] }] : [])] };
    c = [{ t: 'نهاية الدالة عند x = ' + sg(cc) + ' :', a: sg(L) }, { t: 'قيمة الدالة عند x = ' + sg(cc) + ' :', e: 'f(' + sg(cc) + ') =', a: withPt ? sg(F) : 'غير معرّفة' }, { t: 'هل الدالة متصلة عند x = ' + sg(cc) + ' ؟ ( نعم / لا )', a: 'لا' }, { t: 'نوع عدم الاتصال :', a: 'قابل للإزالة' }];
  }
  if (['step', 'jump', 'hole'].includes(kind)) g.items.forEach((it) => { it.col = 0; }); // كل أجزاء الدالة بلون واحد
  return { g, c };
}
// عنصر «أكمل مع رسم»: يحمل الرسم والفراغات والإجابات، ويُحتسب كسؤال مقالي بدرجته
function gfItem(spec, usedKinds) {
  if (spec.ct) return ctItem(spec, usedKinds);
  const pool = GF_KINDS.filter((k) => !(usedKinds || []).includes(k)); const kind = shuffle(pool.length ? pool : GF_KINDS)[0]; usedKinds && usedKinds.push(kind);
  const { g, c } = gfBuild(kind); const mk = spec.mk || 2; const n = Math.max(2, Math.min(c.length, Math.round(mk * 2)));
  const idx = shuffle(c.map((_, i) => i)).slice(0, n).sort((a, b) => a - b); const fl = idx.map((i) => c[i]);
  const per = mk / fl.length; const ansT = (x) => (x.e ? x.e + ' ' : '') + x.a; const base = { ...spec, kind: 'gfill', gk: kind, g, fl, ex: [], q: 'من الرسم المقابل للدالة f أكمل ما يأتي :', answer: fl.map((x) => x.t + ' ' + ansT(x)).join(' ؛ '), steps: fl.map((x) => ({ t: x.t + ' ' + ansT(x), mk: per })), warn: false, why: '', gok: true, fixed: false, nl: false };
  return base;
}
const gfPlan = (bpEssay) => { const used = []; return bpEssay.filter((x) => x.gf).map((x) => gfItem(x, used)); };

// سطر فراغ واحد: النص عربي، والمعادلة والإجابة في كتلة لاتينية (LTR) حتى لا تنقلب الأقواس والإشارات
const gfLine = (x, ka) => `${mHTML(x.t)} <span class="gfa" dir="ltr" style="unicode-bidi:isolate;white-space:nowrap">${x.e ? x.e + ' ' : ''}${ka ? `<b class="mka">${x.a}</b>` : '<i></i>'}</span>`;

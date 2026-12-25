// أسئلة القيم المتغيرة: الناتج يحسبه البرنامج نفسه
module.exports = (() => {
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); const pk = (a) => a[r(0, a.length - 1)]; const mix = (a) => a.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const ar = (n) => String(n).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const mk = (q, a, d) => { a = String(a); return { q, a, d: mix([...new Set(d.map(String))].filter((x) => x !== a && x !== '')).slice(0, 4) }; };
  const OP = [['أكبر من', (a, b) => a > b], ['أصغر من', (a, b) => a < b], ['يساوي', (a, b) => a === b]];
  return {
    kb: () => { const n = r(2, 5); const b = n * 1024; return mk([`حجم ملف ${n === 2 ? 'كيلوبايتان' : `${ar(n)} كيلوبايت`}، فكم بايت يساوي؟`, `كم بايت في ${n === 2 ? 'كيلوبايتين' : `${ar(n)} كيلوبايت`}؟`], `${ar(b)} بايت`, [n * 100, n * 1000, 1024, b + 1024, n * 10].filter((x) => x !== b).map((x) => `${ar(x)} بايت`)); },
    shart: () => { const [o, f] = pk(OP); const L = r(10, 40); const v = pk([L - r(1, 6), L, L + r(1, 6)]); const S = pk(['أحسنت', 'مرحبًا', 'حاول مرة أخرى', 'لقد فزت']); const ok = f(v, L); return mk([`في مقطع برمجي: إذا (الإجابة ${o} ${ar(L)}) ثم قل «${S}». أدخل المستخدم العدد ${ar(v)}، فماذا يحدث؟`], ok ? `يقول الكائن «${S}»` : 'لا يقول الكائن شيئًا', [`يقول الكائن «${S}»`, 'لا يقول الكائن شيئًا', 'يحذف الكائن من المنصة', 'تتغير خلفية المنصة', 'يتكرر السؤال بلا توقف']); },
    muqarana: () => { const [o, f] = pk(OP); const b = r(12, 60); const T = []; const F = []; const add = (v) => (f(v, b) ? T : F).push(v); [b, b - r(1, 4), b - r(5, 9), b + r(1, 4), b + r(5, 9), b - 10, b + 10].forEach((v) => { if (!T.includes(v) && !F.includes(v)) add(v); }); const a = pk(T); return mk([`أي قيمة تجعل الشرط (القيمة ${o} ${ar(b)}) صحيحًا؟`], ar(a), F.map(ar)); },
    ittijah: () => { const n = r(3, 9); const s = pk([5, 10, 15, 20]); const kh = (x) => `${ar(x)} ${x < 11 ? 'خطوات' : 'خطوة'}`; return mk([`يتحرك الكائن ${ar(s)} خطوات في كل مرة، وكُرر الأمر ${ar(n)} مرات، فكم خطوة تحرك؟`].map((x) => (s > 10 ? x.replace('خطوات في', 'خطوة في') : x)), kh(n * s), [n + s, n * s + s, n * s - s, s, n * s + 10].filter((x) => x > 0 && x !== n * s).map(kh)); }
  };
})();

// أسئلة القيم المتغيرة: الناتج يحسبه البرنامج نفسه
module.exports = (() => {
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); const pk = (a) => a[r(0, a.length - 1)]; const mix = (a) => a.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const ar = (n) => String(n).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const mk = (q, a, d) => { a = String(a); return { q, a, d: mix([...new Set(d.map(String))].filter((x) => x !== a && x !== '')).slice(0, 4) }; };
  const kh = (x) => `${ar(x)} ${x % 100 >= 3 && x % 100 <= 10 ? 'خطوات' : 'خطوة'}`; const mr = (x) => `${ar(x)} ${x < 11 ? 'مرات' : 'مرة'}`;
  return {
    masafa: () => { const n = r(3, 9); const s = pk([5, 10, 20, 30]); return mk([`وضعنا لبنة «تحرك ${kh(s)}» داخل لبنة «كرّر ${mr(n)}»، فكم خطوة يتحرك الكائن؟`, `يكرر القط لبنة «تحرك ${kh(s)}» ${mr(n)}، فكم خطوة يقطع؟`], kh(n * s), [n + s, n * s + s, n * s - s, s, n * s + 10].filter((x) => x > 0 && x !== n * s).map(kh)); },
    khatawat: () => { const a = 10 * r(1, 9); const b = 10 * r(1, 9) + 5; return mk([`في مقطع برمجي لبنة «تحرك ${kh(a)}» وبعدها لبنة «تحرك ${kh(b)}»، فكم خطوة يتحرك الكائن؟`], kh(a + b), [a, b, a + b + 10, a + b - 10, a + b + 5].filter((x) => x > 0 && x !== a + b).map(kh)); },
    adad: () => { const n = r(3, 9); const s = pk([10, 20]); return mk([`يبعد الكائن عن الحافة ${kh(n * s)}، ويتحرك ${kh(s)} في كل تكرار، فكم مرة نكرر الحركة ليصل إليها؟`], mr(n), [n + 1, n - 1, n + 2, s, n + 4].filter((x) => x > 2 && x !== n).map(mr)); },
    murabba: () => { const s = 10 * r(3, 12); return mk([`رسم الكائن مربعًا طول ضلعه ${kh(s)}، فكم خطوة تحرك في رسمه كله؟`], kh(4 * s), [3 * s, 2 * s, s, 4 * s + 10, 5 * s].map(kh)); }
  };
})();

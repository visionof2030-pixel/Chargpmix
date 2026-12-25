// القيم تتغير في كل اختبار والناتج يحسبه البرنامج
module.exports = (() => {
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); const pk = (a) => a[r(0, a.length - 1)]; const mix = (a) => a.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const ar = (n) => String(n).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const mk = (q, a, d) => { a = String(a); return { q, a, d: mix([...new Set(d.map(String))].filter((x) => x !== a)).slice(0, 5) }; };
  return { miqyas: () => { const c = pk([5, 10, 20, 50, 100]); const n = r(3, 9); const k = (x) => `${ar(x)} كم`; return mk([`في خريطة كل ١ سم يمثل ${ar(c)} كم على الطبيعة، فكم المسافة الحقيقية بين مدينتين بينهما ${ar(n)} سم على الخريطة؟`], k(c * n), [c * (n + 1), c * (n - 1), c + n, c * n * 10, c].map(k)); } };
})();

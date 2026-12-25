// الكثافة السكانية والميزان التجاري: الأعداد تتغير في كل اختبار والناتج يحسبه البرنامج
module.exports = (() => {
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); const pk = (a) => a[r(0, a.length - 1)]; const mix = (a) => a.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const ar = (n) => String(n).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const mk = (q, a, d) => { a = String(a); return { q, a, d: mix([...new Set(d.map(String))].filter((x) => x !== a)).slice(0, 5) }; };
  return {
    kathafa: () => { const s = pk([10, 20, 50, 100]); const k = 10 * r(2, 12); const n = s * k; const P = pk(['قرية', 'بلدة', 'مدينة صغيرة']); const u = (x) => ar(x) + ' نسمة لكل كم²'; return mk([`${P} عدد سكانها ${ar(n)} نسمة ومساحتها ${ar(s)} كم²، فكم كثافتها السكانية؟`], u(k), [k + 10, k * 10, k + 20, k * 2, n + s, k + 50].map(u)); },
    mizan: () => { const b = 10 * r(3, 20); const v = 10 * r(1, 9); const a = b + v; const u = (x) => ar(x) + ' مليون ريال'; return mk([`بلغت قيمة صادرات دولة ${u(a)} وقيمة وارداتها ${u(b)}، فكم يبلغ الميزان التجاري لها؟`], u(v), [a + b, a, b, v + 10, v + 20, v + 40].map(u)); },
  };
})();

// القيم والاتجاهات تتغير في كل اختبار والناتج يحسبه البرنامج
module.exports = (() => {
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); const pk = (a) => a[r(0, a.length - 1)]; const mix = (a) => a.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const ar = (n) => String(n).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]); const Y = (n) => ar(n) + (n % 100 >= 3 && n % 100 <= 10 ? ' سنوات' : ' سنة'); const R = (n) => ar(n) + (n % 100 >= 3 && n % 100 <= 10 ? ' ريالات' : ' ريالًا').replace(/^(.*)$/, '$1');
  const mk = (q, a, d) => { a = String(a); return { q, a, d: mix([...new Set(d.map(String))].filter((x) => x !== a)).slice(0, 5) }; };
  const D = ['الشمال', 'الشرق', 'الجنوب', 'الغرب']; const S = [['أمامك', 0], ['عن يمينك', 1], ['خلفك', 2], ['عن يسارك', 3]];
  return {
    jiha: () => { const [s, k] = pk(S); const [t, j] = pk(S.filter((x) => x[1] !== k)); const face = (1 - k + 4) % 4; const z = D[(face + j) % 4]; return mk([`إذا كانت الشمس ${s} وقت الشروق، فأي جهة تكون ${t}؟`, `وقفت في الصباح والشمس ${s}، فما الجهة التي ${t}؟`], z, D); },
    faraq: () => { const E = [['استرداد الرياض', 1319], ['توحيد المملكة العربية السعودية', 1351], ['وفاة الملك عبدالعزيز', 1373], ['تولي الملك سلمان الحكم', 1436]]; const i = r(0, 2); const j = r(i + 1, 3); const v = E[j][1] - E[i][1]; return mk([`كم سنة هجرية بين ${E[i][0]} عام ${ar(E[i][1])}هـ و${E[j][0]} عام ${ar(E[j][1])}هـ؟`], Y(v), [v + 1, v - 2, v + 5, v + 10, v - 5].filter((x) => x > 2).map(Y)); },
    iddikhar: () => { const a = r(3, 9); const w = r(4, 10); const v = a * w; const k = (n) => `${ar(n)} ${n % 100 >= 3 && n % 100 <= 10 ? 'ريالات' : n % 100 > 10 ? 'ريالًا' : 'ريال'}`; return mk([`يدخر سعد ${k(a)} كل أسبوع، فكم يدخر في ${ar(w)} أسابيع؟`], k(v), [v + a, v - a, a + w, v + 10, v + 1].map(k)); }
  };
})();

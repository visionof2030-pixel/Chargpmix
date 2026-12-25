// أسئلة القيم المتغيرة: الناتج يحسبه البرنامج نفسه
module.exports = (() => {
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); const pk = (a) => a[r(0, a.length - 1)]; const mix = (a) => a.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const ar = (n) => String(n).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const mk = (q, a, d) => { a = String(a); return { q, a, d: mix([...new Set(d.map(String))].filter((x) => x !== a && x !== '')).slice(0, 4) }; };
  const MD = [['المثلث المتساوي الأضلاع', 3], ['المضلع السداسي المنتظم', 6], ['المضلع الخماسي المنتظم', 5], ['المضلع الثماني المنتظم', 8], ['المربع', 4]];
  return {
    dala: () => { const F = [['المجموع (SUM)', (v) => v.reduce((a, b) => a + b, 0)], ['الحد الأقصى (MAX)', (v) => Math.max(...v)], ['الحد الأدنى (MIN)', (v) => Math.min(...v)], ['المتوسط (AVERAGE)', (v) => v.reduce((a, b) => a + b, 0) / v.length]]; let v; do { v = [r(2, 15), r(2, 15), r(2, 15)]; } while (new Set(v).size < 3 || v.reduce((a, b) => a + b, 0) % 3); const o = pk(F); const all = F.map((x) => x[1](v)); return mk([`في ثلاث خلايا القيم: ${v.map(ar).join('، ')}. ما ناتج دالة ${o[0]} لهذه الخلايا؟`, `ما نتيجة دالة ${o[0]} للقيم الآتية: ${v.map(ar).join('، ')}؟`], ar(o[1](v)), [...all, ...v, all[0] + 2].map(ar)); },
    siyagha: () => { const [f, n] = pk([['SUM', 'مجموع'], ['MAX', 'أكبر قيمة في'], ['MIN', 'أصغر قيمة في'], ['AVERAGE', 'متوسط']]); const c = pk('BCDEFG'.split('')); const a = r(2, 5); const b = a + r(3, 6); const R = `${c}${a}:${c}${b}`; const o = pk(['SUM', 'MAX', 'MIN', 'AVERAGE'].filter((x) => x !== f)); return mk([`ما الصيغة الصحيحة لإيجاد ${n} الخلايا من ${c}${a} إلى ${c}${b}؟`, `أي صيغة نكتبها في إكسل لإيجاد ${n} الخلايا من ${c}${a} إلى ${c}${b}؟`], `=${f}(${R})`, [`${f}(${R})`, `=(${R})`, `=${o}(${R})`, `=${f}(${c}${a}`]); },
    dawaran: () => { const [n, k] = pk(MD); const t = 360 / k; return mk([`كم درجة ينعطف الروبوت عند كل رأس ليرسم ${n}؟`, `ما مقدار الانعطاف الذي نضبطه في لبنة الانعطاف لرسم ${n}؟`], `${ar(t)} درجة`, [120, 90, 72, 60, 45, 30, 180].map((x) => `${ar(x)} درجة`)); },
    takrar: () => { const [n, k] = pk(MD); return mk([`كم مرة نكرر أمري القيادة والانعطاف ليرسم الروبوت ${n}؟`, `ما العدد الذي نكتبه في لبنة التكرار لرسم ${n} بتكرار ضلع واحد؟`], ar(k), [2, 3, 4, 5, 6, 8, 10].map(ar)); },
    milli: () => { const s = r(2, 9); const w = (x) => `${ar(x)} مللي ثانية`; return mk([`نريد أن تظهر الرسالة على شاشة الروبوت ${s === 2 ? 'ثانيتين' : `${ar(s)} ثوانٍ`}، فما القيمة التي نضبطها في لبنة الانتظار؟`], w(s * 1000), [s * 10, s * 100, s, s * 10000].map(w)); }
  };
})();

// أسئلة القيم المتغيرة: الناتج يحسبه البرنامج نفسه
module.exports = (() => {
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); const pk = (a) => a[r(0, a.length - 1)]; const mix = (a) => a.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const ar = (n) => String(n).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const mk = (q, a, d) => { a = String(a); return { q, a, d: mix([...new Set(d.map(String))].filter((x) => x !== a && x !== '')).slice(0, 4) }; };
  const L = 'ABCDEFG'; const cell = () => [r(1, 5), r(3, 8)]; const nm = ([c, w]) => L[c] + w;
  const op = (s, f, bad) => () => { const w = r(2, 6); const [a, b] = f.pick(); const v = f.v(a, b); return mk([`القيمة في الخلية B${w} تساوي ${ar(a)}، وفي الخلية C${w} تساوي ${ar(b)}، فما ناتج الصيغة =B${w}${s}C${w}؟`], ar(v), bad(a, b, v).filter((x) => x >= 0 && x !== v).map(ar)); };
  return {
    unwan: () => { const [c, w] = cell(); return mk([`ما عنوان الخلية التي تقع في العمود ${L[c]} والصف ${w}؟`], nm([c, w]), [`${w}${L[c]}`, nm([c, w + 1]), nm([c + 1, w]), nm([c - 1, w]), nm([c, w - 1])]); },
    tanaqqul: () => { const [c, w] = cell(); const n = r(1, 2); const k = n === 1 ? 'خلية واحدة' : 'خليتين'; const [t, z] = pk([['إلى الأسفل', [c, w + n]], ['إلى الأعلى', [c, w - n]]]); return mk([`الخلية النشطة هي ${nm([c, w])}، فإذا تحركنا ${k} ${t} فإلى أي خلية نصل؟`], nm(z), [nm([c, w + n]), nm([c, w - n]), nm([c + 1, w]), nm([c - 1, w]), nm([c, w])]); },
    jam: op('+', { pick: () => [r(5, 40), r(5, 40)], v: (a, b) => a + b }, (a, b, v) => [Math.abs(a - b), v + 10, v - 1, v + 1, a]),
    tarh: op('-', { pick: () => { const b = r(3, 20); return [b + r(5, 30), b]; }, v: (a, b) => a - b }, (a, b, v) => [a + b, v + 1, v + 10, v - 1, b]),
    darb: op('*', { pick: () => [r(3, 9), r(3, 9)], v: (a, b) => a * b }, (a, b, v) => [a + b, v + a, v - b, v + 1, Math.abs(a - b)]),
    dawaran: () => { const n = r(2, 4); const g = n * 90; const k = { 2: 'مرتين', 3: 'ثلاث مرات', 4: 'أربع مرات' }[n]; return mk([`ضغط خالد على زر تدوير الصورة ${k}، فكم درجة دارت الصورة؟`, `ضغطنا على زر التدوير ${k}، فكم درجة تدور الصورة في المجموع؟`], `${ar(g)} درجة`, [90, 180, 270, 360, 45].filter((x) => x !== g).map((x) => `${ar(x)} درجة`)); },
    masafarobot: () => { const a = 10 * r(5, 15); const b = 10 * r(2, 4); const d = a - b; return mk([`تحرك الروبوت إلى الأمام ${ar(a)} سم ثم إلى الخلف ${ar(b)} سم، فكم يبعد عن نقطة البداية؟`], `${ar(d)} سم`, [a + b, a, b, d + 10, d - 10].filter((x) => x > 0 && x !== d).map((x) => `${ar(x)} سم`)); },
    inaataf: () => { const lo = 10 * r(1, 4); const hi = 10 * r(6, 10); const c = r(0, 2); const [l, rr] = c === 0 ? [hi, lo] : c === 1 ? [lo, hi] : [hi, hi]; const A = c === 0 ? 'ينعطف إلى اليمين' : c === 1 ? 'ينعطف إلى اليسار' : 'يتحرك في خط مستقيم'; return mk([`سرعة المحرك الأيسر ${ar(l)} وسرعة المحرك الأيمن ${ar(rr)}، فكيف يتحرك الروبوت؟`], A, ['ينعطف إلى اليمين', 'ينعطف إلى اليسار', 'يتحرك في خط مستقيم', 'يرجع إلى الخلف']); }
  };
})();

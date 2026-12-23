// فحص بنوك الحقائق كما تُبنى في الأداة:  node tools/banks/check.js
const fs = require('fs'); const path = require('path'); const SRC = path.join(__dirname, '../../src/');
const inc = (t) => t.replace(/\/\*@@include ([\w/.\-]+)@@\*\//g, (_, p) => inc(fs.readFileSync(SRC + p, 'utf8')));
const code = inc(fs.readFileSync(SRC + 'js/app/11a-sc-bank.js', 'utf8'));
const { B, S, scLtrSplit } = new Function('shuffle', 'divHash', inc(fs.readFileSync(SRC + 'data/sc_specs.js', 'utf8')) + ';' + inc(fs.readFileSync(SRC + 'data/sc_specs_sec.js', 'utf8')) + ';' + code + ';return { B: SC_BANKS, S: SC_SPECS, scLtrSplit };')((a) => a, String);
let bad = 0; const no = (...x) => { bad++; if (bad < 30) console.log('✗', ...x); };
for (const key in B) {
  const { ideas, num, conf, hint } = B[key]; const tags = new Set(ideas.map((x) => x.g)); if (tags.size !== ideas.length) no('وسم مكرر', key); conf.concat(hint).flat().forEach((g) => { if (g && !tags.has(g)) no('وسم غير موجود', key, g); }); const sp = S[key]; let n = 0; const seen = new Set();
  const uniq = (s, g) => { if (seen.has(s)) no('صياغة مكررة', g, s); seen.add(s); if (/undefined|NaN(?![O₃])/.test(s) || scLtrSplit(s).map((x) => x[0]).join('') !== s) no('نص', g, s); };
  for (const k in num) for (let i = 0; i < 3000; i++) { const v = num[k](); n++; const all = [v.a, ...v.d]; if (new Set(all).size !== all.length || all.concat(v.q, v.st || []).some((x) => /NaN(?![O₃])|undefined|Infinity/.test(x))) no('قالب', k, v.a, v.d.join(' / ')); }
  ideas.forEach((x) => {
    const c = sp.chapters.find((z) => z.n === x.ch); const L = c && c.lessons[x.li]; if (!L) return no('درس', x.g);
    x.ob.forEach(([o, i]) => { if (!L[o] || !L[o][i]) no('هدف', x.g, o + i); }); if (x.num && !num[x.num]) no('قالب مفقود', x.g);
    (x.t || []).forEach((s) => uniq(s, x.g)); (x.f || []).forEach(([s, f]) => { uniq(s, x.g); if (!f) no('بلا تصويب', x.g, s); }); if (x.t && !(x.f || []).length) no('بلا عبارات خاطئة', x.g); if (x.T) x.D.forEach((s) => uniq(s, x.g)); (x.e || []).concat(x.ex || []).forEach((v) => v[0].forEach((s) => uniq(s, x.g)));
    (x.q || []).forEach((v) => { v[0].forEach((s) => uniq(s, x.g)); const a = [].concat(v[1]); if (v[2].length < 3 || a.some((z) => v[2].includes(z)) || new Set(v[2]).size !== v[2].length) no('خيارات', x.g, v[0][0]); });
  });
  console.log(key, 'أفكار', ideas.length, '· صياغات', seen.size, '· قوالب مجرّبة', n);
}
console.log(bad ? 'أخطاء: ' + bad : 'سليم'); process.exit(bad ? 1 : 0);

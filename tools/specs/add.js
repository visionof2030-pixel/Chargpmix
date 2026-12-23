// يضيف منهجًا (tools/specs/<مفتاح>.js) إلى src/data/sc_specs.js بعد فحصه: node tools/specs/add.js m1-2
const fs = require('fs'), path = require('path'); const F = path.join(__dirname, '../../src/data/sc_specs.js');
const S = new Function(fs.readFileSync(F, 'utf8') + ';return SC_SPECS')();
for (const key of process.argv.slice(2)) {
  const d = require('./' + key + '.js'); const err = []; const tot = [0, 0, 0];
  d.chapters.forEach((c) => {
    c.off.forEach((v, i) => { tot[i] += v; }); c.cnt = ['k', 'a', 'r'].map((l) => c.lessons.reduce((n, x) => n + x[l].length, 0));
    c.cnt.forEach((v, i) => { if (!v && c.off[i]) err.push(`فصل ${c.n}: مستوى بلا أهداف`); });
    c.lessons.forEach((l) => { if (!l.nt || l.nt.length < 400 || l.nt.length > 1500) err.push('طول الملخص (الخادم يقبل 1500): ' + l.name); if (/[0-9](?![A-Z])/.test(l.nt)) err.push('أرقام غير عربية: ' + l.name); if (/[\u064B-\u0652]/.test(l.name)) err.push('تشكيل في الاسم'); });
  });
  if (tot[0] + tot[1] + tot[2] !== 40) err.push('المجموع ' + tot); if (err.length) { console.log(key, err); process.exit(1); }
  const { key: _k, ...rest } = d; rest.chapters = rest.chapters.map(({ n, title, periods, cnt, lessons, off }) => ({ n, title, periods, cnt, lessons, off }));
  S[key] = rest; console.log(key, 'فصول', d.chapters.length, 'دروس', d.chapters.flatMap((c) => c.lessons).length, 'أهداف', d.chapters.reduce((a, c) => a + c.cnt[0] + c.cnt[1] + c.cnt[2], 0), 'مستويات', tot.join('/'));
}
const src = fs.readFileSync(F, 'utf8'); const tail = src.slice(src.lastIndexOf('}') + 1); fs.writeFileSync(F, 'const SC_SPECS = ' + JSON.stringify(S) + tail);

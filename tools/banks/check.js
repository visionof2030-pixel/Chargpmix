// فحص بنوك الحقائق كما تُبنى في الأداة:  node tools/banks/check.js
const fs = require('fs'); const path = require('path'); const SRC = path.join(__dirname, '../../src/');
const inc = (t) => t.replace(/\/\*@@include ([\w/.\-]+)@@\*\//g, (_, p) => inc(fs.readFileSync(SRC + p, 'utf8')));
// البنوك في ملفات src/packs المنفصلة: تُضم هنا بلا صورها
const packs = fs.readdirSync(SRC + 'packs').flatMap((f) => fs.readFileSync(SRC + 'packs/' + f, 'utf8').match(/\/\*@@include data\/bank_\w+\.js@@\*\//g)).join('\n');
const code = inc(fs.readFileSync(SRC + 'js/app/11a-sc-bank.js', 'utf8')).replace('/*@@packs@@*/', '{}') + inc(packs);
const { B, S, scLtrSplit } = new Function('shuffle', 'divHash', inc(fs.readFileSync(SRC + 'data/sc_specs.js', 'utf8')) + ';' + inc(fs.readFileSync(SRC + 'data/sc_specs_sec.js', 'utf8')) + ';' + inc(fs.readFileSync(SRC + 'data/so_specs.js', 'utf8')) + ';' + inc(fs.readFileSync(SRC + 'data/dg_specs.js', 'utf8')) + ';' + inc(fs.readFileSync(SRC + 'data/is_specs.js', 'utf8')) + ';' + inc(fs.readFileSync(SRC + 'data/p2_specs.js', 'utf8')) + ';' + inc(fs.readFileSync(SRC + 'data/p1_specs.js', 'utf8')) + ';' + code + ';return { B: SC_BANKS, S: SC_SPECS, scLtrSplit };')((a) => a, String);
// الدراسات الإسلامية: كل ما بين ﴿ ﴾ مقطع حرفي من المصحف الرقمي (بالرسم المعروض نفسه)، ولا آية خارج القوسين مشكولة
const quran = (() => { const { show } = require('./is_make.js'); const Q = JSON.parse(require('zlib').gunzipSync(fs.readFileSync(path.join(__dirname, 'quran.json.gz')))); const by = {}; Object.entries(Q).forEach(([r, t]) => { const s = r.split(':')[0]; (by[s] = by[s] || []).push(show(t.replace(/^\uFEFF/, '').split(' ').filter((w) => /[ء-يٱ]/.test(w)).join(' '))); }); return Object.values(by).map((x) => ' ' + x.join(' ') + ' '); })();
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
  ideas.forEach((x) => Object.entries(x.w || {}).forEach(([a, l]) => { if (!x.q || (a === x.T && !x.q.some((z) => [].concat(z[1]).includes(a)))) { if (a !== x.T || l.length < 3 || new Set(l).size !== l.length || l.includes(a)) no('مشتت مصطلح', x.g, a); return; } const v = x.q.filter((z) => [].concat(z[1]).includes(a)); if (!v.length || new Set(l).size !== l.length || l.some((d) => !d || d === a || v.some((z) => z[2].includes(d) || [].concat(z[1]).includes(d)))) no('مشتت إضافي', x.g, a); }));
  ideas.forEach((x) => { // أسئلة المتوسط: قارن، صنّف، رتّب، تجربة، صور
    (x.cp || []).forEach((v) => { v[0].forEach((s) => uniq(s, x.g)); if (v[1].length !== 2 || v[2].length < 2 || v[2].some((w) => w.length !== 3 || w.some((z) => !z) || w[1] === w[2])) no('قارن', x.g); });
    (x.xp || []).forEach((v) => { v[0].forEach((s) => uniq(s, x.g)); if (!v[1]) no('تجربة', x.g); });
    if (x.cl && (x.cl[0].length !== 2 || x.cl[1].length < 3 || x.cl[2].length < 3 || new Set([...x.cl[1], ...x.cl[2]]).size !== x.cl[1].length + x.cl[2].length)) no('صنّف', x.g);
    if (x.or) { x.or[0].forEach((s) => uniq(s, x.g)); if (x.or[1].length < 4 || new Set(x.or[1]).size !== x.or[1].length) no('رتّب', x.g); }
    Object.entries(x.px || {}).forEach(([p, v]) => { v[0].forEach((s) => { uniq(s, x.g); if (!/الصورة/.test(s)) no('سؤال الصورة لا يذكرها', x.g, s); }); if (v[2].length < 3 || v[2].includes(v[1]) || new Set(v[2]).size !== v[2].length) no('خيارات الصورة', p); });
    if (/^(m[1-3]|so\d|is\d|p1)-/.test(key) && /[0-9]/.test(JSON.stringify([x.T, x.D, x.t, x.f, x.q, x.e, x.ex, x.cp, x.xp, x.cl, x.or, x.px && Object.values(x.px)]).replace(/[A-Za-z₀-₉]+[0-9]*/g, ''))) no('أرقام لاتينية', x.g);
    if (/^dg/.test(key)) [...(x.D || []), ...(x.t || []), ...(x.f || []).map((v) => v[0]), ...(x.q || []).flatMap((v) => v[0]), ...(x.e || []).flatMap((v) => v[0]), ...(x.ex || []).flatMap((v) => v[0])].forEach((s) => { if (/[0-9]/.test(s) && (/[٠-٩]/.test(s) || !/[A-Za-z]|1 و0|بايثون|إكسل|=5|القيمة|1\.65|\*|\//.test(s))) no('خلط أرقام', x.g, s); }); // العدد اللاتيني في سؤال فيه مقطع برمجي فقط
  });
  if (/^is/.test(key)) { const seenV = new Set((JSON.stringify(ideas).match(/﴿[^﴾]*﴾/g) || [])); seenV.forEach((v) => { if (!quran.some((q) => q.includes(' ' + v.slice(1, -1) + ' '))) no('آية لا تطابق المصحف', key, v); }); console.log(key, 'مقاطع آيات مطابقة للمصحف', seenV.size); }
  console.log(key, 'أفكار', ideas.length, '· صياغات', seen.size, '· قوالب مجرّبة', n);
}
console.log(bad ? 'أخطاء: ' + bad : 'سليم'); process.exit(bad ? 1 : 0);

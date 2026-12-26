// بناء بنوك الدراسات الإسلامية من tools/banks/is_src إلى src/data/bank_is1a وbank_is1b (ملفات الصف الأول 1a..2d، والصف الثاني 21a..22d، والصف الثالث 31a..32d، والرابع الابتدائي 41a..42c، والخامس الابتدائي 51a..52d، والسادس الابتدائي 61a..62d، والثالث الابتدائي 71a..72b: مفتاحه is7، والثاني الابتدائي 81a..82b: مفتاحه is8، والأول الابتدائي 91a..92b: مفتاحه is9)
// الآية تُكتب في المصدر بلا تشكيل بين ﴿ ﴾ (أو ﴿سورة:آية|كلمات﴾ أو ﴿سورة|كلمات﴾)، وهذا الملف يضع مكانها نص المصحف حرفيًا من quran.json.gz ويتوقف إن لم يجدها
// التشغيل: node tools/banks/is_make.js  ويكتب أيضًا is_verses.json (الآيات المستعملة) ليطابقها check.js
const fs = require('fs'); const path = require('path'); const zlib = require('zlib'); const D = __dirname; const OUT = path.join(D, '../../src/data/');
const Q = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(D, 'quran.json.gz'))));
// رسم المصحف نفسه بحروف تعرضها كل الخطوط: تُحذف علامات التجويد الصغيرة وحدها
const show = (t) => t.replace(/نۢ/g, 'نْ').replace(/ٔ([ًٌٍَُِّْ]+)/g, '$1ٔ').replace(/ـًٔ/g, 'ئً').replace(/ـَٔا/g, 'آ').replace(/ـَٔ/g, 'أَ').replace(/ـِٔ/g, 'ئِ').replace(/ـُٔ/g, 'ؤُ').replace(/ءَا/g, 'آ').replace(/ۦ(?=[ء-ي])/g, 'ي').replace(/ۥ(?=[ء-ي])/g, 'و').replace(/ۧ/g, 'ي').replace(/[ٓۖ-ۭ]/g, '').replace(/ٱ/g, 'ا').replace(/ى(?=[ًٌٍَُِّْ])/g, 'ي').replace(/ِى(?!ٰ)/g, 'ِي').replace(/ِّى(?!ٰ)/g, 'ِّي');
const sk = (t) => t.replace(/[^ء-يٱ]/g, '').replace(/[اأإآٱىيءئؤوـ]/g, '').replace(/ة/g, 'ه').replace(/ت$/, 'ه');
const W = {}; const all = []; Object.entries(Q).forEach(([ref, t]) => { const ws = t.replace(/^﻿/, '').split(' ').filter((w) => /[ء-يٱ]/.test(w)); const s = ws.map(sk); W[ref] = { ws, s }; all.push(ref); });
const used = {}; const memo = {}; const warn = [];
function verse(x) {
  if (memo[x]) return memo[x]; const m0 = x.match(/^(\d+(?::\d+)?)\|(.*)$/); const m = m0 && m0[1].includes(':') ? m0 : null; const su = m0 && !m ? m0[1] + ':' : ''; const txt = m0 ? m0[2] : x; const ws = txt.split(' '); const key = ws.map(sk).join(''); const hits = new Map();
  (m ? [m[1]] : su ? all.filter((r) => r.startsWith(su)) : all).forEach((ref) => {
    const g = Number(ref.split(':')[1]); const next = `${ref.split(':')[0]}:${g + 1}`; const a = W[ref]; const b = !m && W[next]; const S = b ? a.s.concat(b.s) : a.s; const T = b ? a.ws.concat(b.ws) : a.ws; // قد يمتد المقطع إلى الآية التالية
    for (let i = 0; i < a.s.length; i++) { let k = ''; for (let j = i; j < T.length && k.length <= key.length; j++) { k += S[j]; if (k === key) { const n = j - i + 1; const o = show(T.slice(i, j + 1).join(' ')); const d = Math.abs(n - ws.length); const f = T[i].replace(/[^ء-يٱ]/g, '').replace('ٱ', 'ا')[0] === ws[0][0] ? 0 : 1; const e = hits.get(o); if (!e || e.d > d) hits.set(o, { d, f, refs: j < a.s.length ? [ref] : [ref, next] }); } } }
  });
  if (!hits.size) throw new Error('آية غير موجودة: ' + x); const best = [...hits.entries()].sort((p, q) => p[1].d + p[1].f - q[1].d - q[1].f); const c = best.filter((z) => z[1].d + z[1].f === best[0][1].d + best[0][1].f);
  if (c.length > 1) throw new Error('آية تحتاج إلى رقمها: ' + x + ' ← ' + c.map((z) => z[1].refs + ' ' + z[0]).join(' / ')); if (c[0][1].d + c[0][1].f) warn.push(x + ' ← ' + c[0][0]);
  c[0][1].refs.forEach((r) => { used[r] = W[r].ws.join(' '); }); return (memo[x] = c[0][0]);
}
const fix = (v) => (typeof v === 'string' ? v.replace(/﴿([^﴾]*)﴾/g, (_, x) => `﴿${verse(x)}﴾`) : Array.isArray(v) ? v.map(fix) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, z]) => [k, fix(z)])) : v);
const js = (v) => (typeof v === 'string' ? `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'` : Array.isArray(v) ? `[${v.map(js).join(',')}]` : v && typeof v === 'object' ? `{${Object.entries(v).map(([k, z]) => `${/^\w+$/.test(k) ? k : js(k)}:${js(z)}`).join(',')}}` : String(v));
if (require.main === module) {
const HEAD = '// ملف مولَّد: يُعدَّل مصدره tools/banks/is_src ثم يُشغَّل tools/banks/is_make.js\nmodule.exports = (I) => {\n';
const tags = {}; const errs = [];
for (const t of ['1', '2', '21', '22', '31', '32', '41', '42', '51', '52', '61', '62', '71', '72', '81', '82', '91', '92']) for (const f of ['a', 'b', 'c', 'd']) {
  const src = path.join(D, 'is_src', t + f + '.js'); if (!fs.existsSync(src)) continue; const rows = [];
  const I = (ch, li, lv, g, o) => { if (tags[t + g]) throw new Error('وسم مكرر: ' + g); tags[t + g] = 1; try { rows.push(`I(${ch},${li},'${lv}','${g}',${js(fix(o))});`); } catch (e) { errs.push(`${t}${f} ${g}: ${e.message}`); } };
  // معنى كلمة قرآنية: سؤال وتوصيل وصح وخطأ وبيان معنى
  const Wd = (ch, li, lv, g, ref, w, v, m, d, o = {}) => { const k = `﴿${ref}|${w}﴾`; const ay = `﴿${ref.split(':')[0]}|${v}﴾`; I(ch, li, lv, g, { T: k, nd: true, nt: true, D: [m], t: [`معنى ${k} في قوله تعالى: ${ay}: ${m}.`], f: [[`معنى ${k} في قوله تعالى: ${ay}: ${o.f || d[0]}.`, `معناها: ${m}.`]], q: [[[`ما معنى ${k} في قوله تعالى: ${ay}؟`, `قال تعالى: ${ay}، فما المراد بقوله: ${k}؟`], m, d]], e: [[[`وضّح معنى ${k} في قوله تعالى: ${ay}.`, `فسّر الكلمة ${k} الواردة في قوله تعالى: ${ay}.`], m + '.']] }); };
  // معنى كلمة في حديث: نص الحديث بين « » من الكتاب
  const Hd = (ch, li, lv, g, w, v, m, d, o = {}) => { const k = `(${w})`; const h = `«${v}»`; const by = o.by || 'قول النبي'; const as = o.by ? `ورد في ${o.by}` : 'قال النبي'; I(ch, li, lv, g, { T: w, nd: true, nt: true, D: [m], t: [`معنى ${k} في ${by}: ${h}: ${m}.`], f: [[`معنى ${k} في ${by}: ${h}: ${o.f || d[0]}.`, `معناها: ${m}.`]], q: [[[`ما معنى ${k} في ${by}: ${h}؟`, `${as}: ${h}، فما المراد بكلمة ${k}؟`], m, d]], e: [[[`وضّح معنى كلمة ${k} الواردة في ${by}: ${h}.`], m + '.']] }); };
  require(src)(I, Wd, Hd); const dir = OUT + 'bank_is' + (t.length > 1 ? t[0] : '1') + (t.slice(-1) === '1' ? 'a' : 'b'); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(`${dir}/${f}.js`, HEAD + rows.join('\n') + '\n};\n'); console.log(t + f, rows.length);
}
if (errs.length) { console.log(errs.join('\n')); process.exit(1); }
fs.writeFileSync(path.join(D, 'is_verses.json'), JSON.stringify(used, null, 0)); console.log('آيات', Object.keys(used).length); if (process.argv[2]) console.log(warn.join('\n'));
}
module.exports = { show };

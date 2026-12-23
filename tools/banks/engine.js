// محرّك التركيب: يملأ خانات الاختبار (فصل × مستوى × نوع) من بنك الحقائق؛ فكرة واحدة لا ترد مرتين في الاختبار
const NUM = require('./c3_num.js'); const IDEAS = []; const I = (ch, li, lv, g, o) => IDEAS.push({ ch, li, lv, g, ...o }); require('./c3_a.js')(I); require('./c3_b.js')(I);
// دمج الصياغات الإضافية المُراجَعة
const FX = require('./c3_fx.js'); const BY = Object.fromEntries(IDEAS.map((x) => [x.g, x])); const V = (g, v) => { const x = BY[g]; if (!x) throw new Error('V ' + g); if (v.D) x.D.push(...v.D); if (v.t) x.t.push(...v.t); if (v.f) { const base = x.f.map((y) => y[1]); v.f.forEach(([i, s], k) => x.f.push([s, FX[g + '.' + k] || base[i]])); }
  if (v.q) { if (!x.q) x.q = [v.q]; else v.q.forEach((l, i) => x.q[i][0].push(...l)); } if (v.e) x.e[0][0].push(...v.e); }; require('./c3_v1.js')(V); require('./c3_v2.js')(V);
const sh = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }; const R = (a) => a[Math.floor(Math.random() * a.length)];
const NAMES = ['سعد', 'نورة', 'خالد', 'ريم', 'فهد', 'سارة', 'تركي', 'هند', 'ناصر', 'لمى', 'عبدالله', 'جواهر']; const FEM = new Set(['نورة', 'ريم', 'سارة', 'هند', 'لمى', 'جواهر']);
const VF = [['أذاب {N}', 'أذابت {N}'], ['أضاف {N}', 'أضافت {N}'], ['زاد {N}', 'زادت {N}'], ['خفف {N}', 'خففت {N}'], ['مرّر {N}', 'مرّرت {N}'], ['رجّ {N}', 'رجّت {N}'], ['ثم لاحظ بعد', 'ثم لاحظت بعد'], ['فتح {N}', 'فتحت {N}'], ['طحن {N}', 'طحنت {N}'], ['أراد {N} أن', 'أرادت {N} أن'], ['أراد {N}', 'أرادت {N}'], ['يختار؟', 'تختار؟'], ['وضع {N}', 'وضعت {N}'], ['غمس {N}', 'غمست {N}'], ['عاير {N}', 'عايرت {N}'], ['الذي يريد معرفته', 'الذي تريد معرفته'], ['وزن {N}', 'وزنت {N}'], ['وصل {N}', 'وصلت {N}'], ['نزع {N}', 'نزعت {N}'], ['فحص {N}', 'فحصت {N}'], ['قارن {N}', 'قارنت {N}'], ['عرف {N}', 'عرفت {N}'], ['الذي يحتاج إليه', 'الذي تحتاج إليه'], ['ترك {N}', 'تركت {N}'], ['أخرج {N}', 'أخرجت {N}'], ['يشحن {N} هاتفه', 'تشحن {N} هاتفها'], ['ماذا يجعل الملعقة', 'ماذا تجعل الملعقة'], ['خلط {N}', 'خلطت {N}'], ['حضّر {N}', 'حضّرت {N}'], ['يريد {N}', 'تريد {N}'], ['مللترًا يأخذ', 'مللترًا تأخذ'], ['قاس {N}', 'قاست {N}'], ['استهلك {N}', 'استهلكت {N}'], ['كوّن {N}', 'كوّنت {N}']];
const nm = (s) => { if (!s.includes('{N}')) return s; const n = R(NAMES); if (FEM.has(n)) VF.forEach(([m, f]) => { s = s.replace(m, f); }); return s.replace(/\{N\}/g, n); };
const TERMQ = ['ما المصطلح العلمي الذي يعني: {D}؟', 'أي مصطلح مما يأتي يصف: {D}؟', '«{D}». إلى ماذا يشير هذا الوصف؟', 'ماذا نسمي ما يأتي: {D}؟', 'أي مما يأتي ينطبق عليه الوصف: {D}؟'];
// أزواج يتداخل وصفها: لا تجتمع في توصيل واحد ولا في خيارات سؤال مصطلح
const CONF = [['second', 'lead', 'lith', 'primary', 'drycell'], ['galv', 'fuel', 'drycell', 'lead'], ['protic', 'strong', 'arrh', 'bl', 'lewis'], ['weak', 'ka', 'strong'], ['oxid', 'redag', 'anode'], ['reduc', 'oxag', 'cathode'], ['boil', 'freeze', 'vapor', 'osmo', 'collig'], ['henry', 'solub'], ['homog', 'solv', 'solvation'], ['tyndall', 'coll', 'brown'], ['susp', 'homog', 'coll'], ['conc', 'molarity', 'molality', 'molfrac', 'pctmass'], ['elyt', 'nacl', 'water', 'plating', 'alum'], ['titr', 'equiv', 'indic'], ['neut', 'salthyd'], ['ph', 'poh', 'kw'], ['saturated', 'unsat', 'supersat']];
const clash = (a, b) => CONF.some((s) => s.includes(a) && s.includes(b)); const arr = (x) => (Array.isArray(x) ? x : [x]);
const kinds = (x) => { const k = []; if (x.q || x.num || (x.T && x.D)) k.push('mcq'); if (x.t) k.push('tf'); if (x.T && x.D) k.push('match'); if (x.e) k.push('explain'); if (x.num) k.push('calc'); return k; };
const open2 = (s) => s.replace(/[«»]/g, '').split(' ').slice(0, 2).join(' ');
// عزل الصيغ والأعداد والوحدات باتجاه يسار–يمين حتى لا تنقلب الشحنات والأقواس داخل السطر العربي
const RUN = /[A-Za-z0-9₀-₉⁰¹²³⁴-⁹⁺⁻+−°α-ωΔ|\[(→⇌][A-Za-z0-9₀-₉⁰¹²³⁴-⁹⁺⁻+−°α-ωΔ|\[\]()→⇌=/×.,·\- ]*/g;
const iso = (s) => (typeof s === 'string' ? s.replace(RUN, (m) => {
  let a = 0, b = m.length; const cnt = (t, c) => t.split(c).length - 1;
  for (;;) { const t = m.slice(a, b); const l = t[0], e = t[t.length - 1]; if (!t) return m; if (/[ .,]/.test(e) || ((e === '(' || e === '[')) || (e === ')' && cnt(t, ')') > cnt(t, '('))) b--; else if (/[ ]/.test(l) || (l === '(' && cnt(t, '(') > cnt(t, ')'))) a++; else break; }
  const t = m.slice(a, b); return /[A-Za-z0-9|→]/.test(t) ? m.slice(0, a) + '\u2066' + t + '\u2069' + m.slice(b) : m; }) : s);
const isoItem = (o) => { ['stem', 's', 'fix', 'a', 'b', 'q', 'answer'].forEach((k) => { if (o[k]) o[k] = iso(o[k]); }); if (o.options) o.options = o.options.map((x) => iso(x).replace(/\u2066[^\u2069]*[→⇌][^\u2069]*\u2069/g, (m) => m.replace(/ /g, '\u202f'))); if (o.steps) o.steps = o.steps.map((x) => ({ ...x, t: iso(x.t) })); return o; };
function fill(ex, opt = {}) {
  const used = new Set(); const opens = {}; const seen = opt.seen || new Set(); const log = [];
  const stem = (list, f = (x) => x) => { const c = sh(list).map((s) => [s, (opens[open2(s)] || 0) + (seen.has(s) ? 5 : 0)]).sort((a, b) => a[1] - b[1])[0][0]; opens[open2(c)] = (opens[open2(c)] || 0) + 1; seen.add(c); return f(nm(c)); };
  const Q = ex.sc.Q; const slots = []; Q.forEach((q) => q.parts.forEach((pt) => pt.items.forEach((it, i) => slots.push([pt, i, it]))));
  const pr = (it) => (it.form === 'calc' ? 0 : it.kind === 'essay' ? 1 : it.kind === 'match' ? 2 : it.kind === 'tf' ? 3 : 4);
  const tfs = slots.filter((s) => s[2].kind === 'tf'); const half = sh(tfs.map((_, i) => i < tfs.length / 2)); tfs.forEach((s, i) => { if (!s[2].want) s[2].want = half[i] ? 'true' : 'false'; });
  slots.sort((a, b) => pr(a[2]) - pr(b[2])).forEach(([pt, i, it]) => {
    const kd = it.kind === 'essay' ? (it.form === 'calc' ? 'calc' : 'explain') : it.kind; const inPart = pt.items.filter((x) => x.bk).map((x) => x.bk);
    let c = IDEAS.filter((x) => !used.has(x.g) && kinds(x).includes(kd) && (kd !== 'match' || !inPart.some((g) => clash(g, x.g))));
    const chs = new Set(slots.map((s) => s[2].ch)); c = c.filter((x) => chs.has(x.ch)); const inCh = c.filter((x) => x.ch === it.ch); if (inCh.length) c = inCh; else if (kd !== 'calc') log.push('ch' + it.ch + ' ' + kd);
    if (kd === 'calc') c = c.filter((x) => { for (let k = 0; k < 6; k++) if (NUM[x.num]().st) return true; return false; });
    // الأفكار التي لا تصلح إلا لهذا النوع أولى، ثم موافقة المستوى
    c = sh(c).sort((a, b) => (b.lv === it.lv) - (a.lv === it.lv) || (seen.has('#' + a.g) - seen.has('#' + b.g)) || kinds(a).length - kinds(b).length); const x = c[0]; if (!x) { log.push('EMPTY ' + it.ch + kd); return; }
    used.add(x.g); seen.add('#' + x.g); const o = { ...it, bk: x.g, li: x.li, ch: x.ch, warn: false, why: '', gok: true };
    if (kd === 'mcq') {
      const src = []; if (x.q) src.push('q', 'q'); if (x.num) src.push('n', 'n'); if (x.T && x.D && (!x.q || Math.random() < .3)) src.push('t'); const s = R(src); let st, a, d;
      if (s === 'q') { const v = R(x.q); a = R(arr(v[1])); d = v[2]; st = stem(v[0]); } else if (s === 'n') { let v; do v = NUM[x.num](); while (v.d.length < 3); a = v.a; d = v.d; st = stem(v.q); o.num = 1; } else { const D = R(x.D); a = x.T; d = sh(IDEAS.filter((y) => y.T && y.ch === x.ch && y.g !== x.g && !clash(y.g, x.g))).slice(0, 4).map((y) => y.T); const tpl = stem(TERMQ); st = tpl.replace('{D}', D); }
      const opts = sh([a, ...sh(d.filter((z) => z !== a)).slice(0, 3)]); o.stem = st; o.options = opts; o.ans = opts.indexOf(a); if (opts.length < 3 || new Set(opts).size !== opts.length) log.push('OPT ' + x.g);
    } else if (kd === 'tf') { const w = it.want === 'true'; if (w) { o.s = stem(x.t); o.ans = true; o.fix = ''; } else { const s0 = stem(x.f.map((y) => y[0])); const f = x.f.find((y) => y[0] === s0); o.s = s0; o.ans = false; o.fix = f[1]; } }
    else if (kd === 'match') { o.a = x.T; o.b = stem(x.D); }
    else if (kd === 'explain') { const v0 = R(x.e); const v = [v0[0], v0[1].replace(/^لأن /, '')]; o.form = 'explain'; o.q = stem(v[0]); o.answer = v[1]; o.steps = [{ t: v[1], mk: it.mk }]; o.table = null; o.calc = null; }
    else { let v; do v = NUM[x.num](); while (!v.st); o.q = stem(v.q); o.answer = v.a; const hf = it.mk / v.st.length; o.steps = v.st.map((t) => ({ t, mk: hf })); o.table = null; o.calc = null; o.num = 1; }
    pt.items[i] = isoItem(o); });
  // ترتيب جديد للفقرات في كل قسم
  Q.forEach((q) => q.parts.forEach((pt) => { if (pt.items[0] && pt.items[0].kind !== 'essay') pt.items = sh(pt.items); if (pt.kind === 'match') pt.perm = sh(pt.items.map((_, i) => i)); }));
  return log;
}
module.exports = { iso, IDEAS, NUM, fill, sh, R, kinds };

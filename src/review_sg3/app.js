// ===== البيانات: المنهج C والمعاني W والشرح G =====
/*@@DATA@@*/
const SUPABASE_URL = 'https://exulmefyudxtvybadnds.supabase.co';
const SUPABASE_ANON_KEY = '@@ANON@@';
const EXAM = null;
const UN = [['نمط الحياة', '🏃'], ['قصص حياة', '🏅'], ['السفر', '✈️'], ['التسوق والطعام', '🛒'], ['اختراعات', '💡'], ['مدن وأماكن', '🌉'], ['صفقات ومصادفات', '🏷️'], ['القيادة والمرور', '🚗'], ['أنواع الناس', '👥'], ['شكاوى ومضايقات', '😤'], ['خيارات وقرارات', '🛣️'], ['صدمة ثقافية', '🌍']];
const US = C.sg3.units; const DIFF = [['easy', 'سهل'], ['medium', 'متوسط'], ['hard', 'صعب']]; const KIND = { w: 'اختبار الكلمات', g: 'اختبار القواعد', b: 'الكلمات والقواعد معًا' };
const gk = (u, t) => { const x = US.find((v) => v.u === u); return x ? u + '.' + x.grammar.indexOf(t) : ''; };
const RULES = US.flatMap((u) => u.grammar.map((t, i) => ({ k: u.u + '.' + i, u: u.u, t, title: u.title })));

// ===== الحفظ في الجهاز =====
const KEY = 'sg3-review-v1'; let D = { cur: '', st: {}, term: 1, opt: null, q: null };
try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.st) D = { ...D, ...x }; } catch { /* جديد */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch { /* مساحة ممتلئة */ } };
const has = (n) => !!n && Object.prototype.hasOwnProperty.call(D.st, n);
const ANON = { log: [], g: {}, w: {}, seen: [] }; const me = () => (has(D.cur) ? D.st[D.cur] : ANON);

// ===== الدخول: حساب محك أو إنجاز. المفاتيح في الخادم ولا توجد في هذا الملف =====
const AK = 'mihak-auth-v1';
const sess = () => { try { const s = JSON.parse(localStorage.getItem(AK)); return s && s.refresh_token ? s : null; } catch { return null; } };
const setSess = (s) => { try { if (s) localStorage.setItem(AK, JSON.stringify({ ...s, expires_at: s.expires_at || Math.floor(Date.now() / 1000) + (s.expires_in || 3600) })); else localStorage.removeItem(AK); } catch { /* */ } };
const api = (path, body, tok) => fetch(SUPABASE_URL + path, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + (tok || SUPABASE_ANON_KEY) }, body: JSON.stringify(body) });
class AuthErr extends Error {}
let refr = null;
async function token() {
  const s = sess(); if (!s) throw new AuthErr('سجّل الدخول أولًا'); if (s.expires_at * 1000 > Date.now() + 90000) return s.access_token;
  refr = refr || (async () => { const r = await api('/auth/v1/token?grant_type=refresh_token', { refresh_token: s.refresh_token }); if (r.ok) { const n = await r.json(); setSess(n); return n.access_token; } const z = sess(); if (z && z.refresh_token !== s.refresh_token) return z.access_token; if (r.status < 500) { setSess(null); throw new AuthErr('انتهت الجلسة. سجّل الدخول من جديد'); } throw new Error('تعذر الاتصال بالخادم'); })().finally(() => { refr = null; });
  return refr;
}
async function signIn(id, pw) {
  const mail = id.includes('@'); const r = await api(mail ? '/auth/v1/token?grant_type=password' : '/functions/v1/login-username', mail ? { email: id, password: pw } : { username: id, password: pw }); const d = await r.json().catch(() => null); const s = mail ? d : d && d.ok && d.session;
  if (d && d.code === 'too_many') throw new Error('محاولات كثيرة. انتظر ربع ساعة ثم حاول مجددًا'); if (!r.ok && r.status >= 500) throw new Error('تعذر الاتصال بالخادم. حاول مرة أخرى'); if (!s || !s.access_token || !s.refresh_token) throw new Error('بيانات الدخول غير صحيحة'); setSess(s);
}

// ===== محرك التوليد والمراجعة (من مصادر محك) =====
const NOPTS = () => 4; const isPrimG = () => false; const libImg = () => ''; let CANCEL = 0;
async function genInvoke(body) {
  const my = CANCEL; let last = null;
  for (let a = 0; a < 4; a++) {
    if (my !== CANCEL) throw new Error('أُلغي'); if (a) await new Promise((r) => setTimeout(r, 1500 * a + Math.random() * 1000)); let r, d;
    const tok = await token();
    const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), 60000);
    try { r = await fetch(SUPABASE_URL + '/functions/v1/exam-generate', { method: 'POST', signal: ac.signal, headers: { 'Content-Type': 'application/json', apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + tok }, body: JSON.stringify(body) }); d = await r.json(); } catch { last = new Error('تعذر الاتصال. تأكد من الإنترنت ثم حاول مرة أخرى'); continue; } finally { clearTimeout(tm); }
    if (r.status === 401) { const s = sess(); if (s && !a) { setSess({ ...s, expires_at: 1 }); continue; } setSess(null); throw new AuthErr('انتهت الجلسة. سجّل الدخول من جديد'); }
    if (r.ok && d && !d.failed) return d; if (d && d.reason === 'keys_exhausted') throw new Error('الذكاء الاصطناعي مشغول الآن. حاول بعد دقائق'); last = new Error('تعذر توليد الأسئلة. حاول مرة أخرى');
  }
  throw last;
}
const recentFor = () => shuffle(me().seen || []).slice(0, 30).map((x) => String(x).slice(0, 150));
function extraCtx(section, p) {
  const units = US.filter((u) => p.units.includes(u.u)); const x = { level: p.diff, names: [...pick(NAMES_M, 3), ...pick(NAMES_F, 3)], scenes: pick(SCENES, 4) };
  if (section !== 'grammar_review') x.recent = recentFor(); if (/^grammar/.test(section)) x.allowed = units.flatMap((u) => u.grammar.map((g) => `U${u.u}: ${g}`)).join('; '); if (section === 'vocab') x.pool = shuffle(units.flatMap((u) => u.vocab)).join(', '); return x;
}
let REVFAIL = 0;
const callSection = (section, items, ctx, p) => genInvoke({ section, grade: 'Super Goal 3 (Third Intermediate Grade)', term: p.term, difficulty: p.diff, items, ctx: { simple: false, ...extraCtx(section, p), ...(ctx || {}), nopts: 4 } }).catch((e) => { if (/review|solve/.test(section)) REVFAIL++; throw e; });
/*@@ENGINE@@*/

// ===== بناء الاختبار =====
const chunk = (a, n) => { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; };
// الأولوية لما أخطأ فيه الطالب، ثم لما لم يُختبر فيه، مع التوزيع على الوحدات
const need = (m, k) => { const x = m[k]; return x ? (x.bad ? 3 : 0) - x.n * 0.5 : 1; };
const spread = (L, m, key, n) => { const P = Object.values(L.reduce((o, x) => ((o[x.unit] ||= []).push(x), o), {})).map((z) => shuffle(z).sort((a, b) => need(m, key(b)) - need(m, key(a)))); const out = []; while (out.length < n && P.some((z) => z.length)) for (const z of shuffle(P)) if (z.length && out.length < n) out.push(z.shift()); return out; };
const wSpec = (u, w) => ({ kind: 'mcq', unit: u.u, unitTitle: u.title, target: w, words: shuffle(u.vocab) });
const gSpec = (r) => ({ kind: 'mcq', unit: r.u, unitTitle: r.title, target: r.t, words: shuffle(US[r.u - 1].vocab) });
const baseOf = (() => { const M = new Map(); Object.keys(W).forEach((w) => M.set(w.toLowerCase(), w)); return (o) => { const l = String(o || '').toLowerCase().trim(); const t = [l, l.replace(/ies$/, 'y'), l.replace(/ied$/, 'y'), l.replace(/es$/, ''), l.replace(/s$/, ''), l.replace(/ed$/, ''), l.replace(/d$/, ''), l.replace(/ing$/, ''), l.replace(/ing$/, 'e'), l.replace(/([a-z])\1(ed|ing)$/, '$1'), l + 's']; return M.get(t.find((x) => M.has(x))) || ''; }; })();
const arOf = (o) => { const b = baseOf(o); return b ? W[b][0] : ''; };
async function makeGrammar(o, p, units) {
  const st = me(); let R = RULES.filter((r) => (o.rule ? r.k === o.rule : o.rules ? o.rules.includes(r.k) : p.units.includes(r.u))).map((r) => ({ ...r, unit: r.u })); if (!R.length) return [];
  const n = o.ng + Math.max(2, Math.ceil(o.ng * 0.15)); let L = []; while (L.length < n) L = L.concat(spread(R, st.g, (r) => r.k, n - L.length)); const S = L.map(gSpec); const only = new Set(R.map((r) => r.t));
  const out = (await Promise.all(chunk(S, 12).map((c) => ectGram(c, units, {}, p)))).flat(); const seen = new Set();
  return out.filter((q) => !q.warn && q.stem && (!(o.rule || o.rules) || only.has(q.target)) && !seen.has(q.stem.toLowerCase()) && seen.add(q.stem.toLowerCase())).slice(0, o.ng).map((q) => ({ t: 'g', s: q.stem, o: q.options, a: q.ans, k: gk(q.unit, q.target), u: q.unit }));
}
async function makeWords(o, p, units) {
  const st = me(); const all = o.words ? US.flatMap((u) => u.vocab.filter((w) => o.words.includes(w)).map((w) => wSpec(u, w))) : []; const pool = [...all, ...units.flatMap((u) => ECT_W(u).map((w) => wSpec(u, w)))].filter((x, i, A) => A.findIndex((y) => y.target === x.target) === i);
  const order = [...all, ...spread(pool.filter((x) => !o.words || !o.words.includes(x.target)), st.w, (x) => x.target, pool.length)].filter((x, i, A) => A.findIndex((y) => y.target === x.target) === i);
  const nSp = Math.round(o.nw * 0.2), nNot = o.nw >= 8 ? 1 : 0, nMe = Math.round(o.nw * 0.25), nGap = o.nw - nSp - nNot - nMe; const take = (n, ok) => { const r = []; for (let i = 0; i < order.length && r.length < n;) if (ok(order[i].target)) r.push(order.splice(i, 1)[0]); else i++; return r; };
  const sp = take(nSp + 1, (w) => ectSpW(w) && ectMis(w).length > 3), mean = take(nMe + 1, (w) => /^[a-z]{5,}$/.test(w) && !/ly$/.test(w)), gap = take(nGap + 2, () => true), not = take(nNot, () => true);
  const [V, O] = await Promise.all([ectVocab([...gap, ...mean.map((x) => ({ ...x, sub: 'mean' })), ...not.map((x) => ({ ...x, sub: 'not' }))], units, {}, p), sp.length ? ectSpells(sp, ectSpT(sp.length), {}, p) : []]);
  const ok = V.filter((q) => !q.warn && q.stem && !ectDup(q.options)); const by = (s) => ok.filter((q) => (q.sub || '') === s); const so = O.filter((q) => !q.warn).slice(0, nSp);
  const main = [...by('').slice(0, nGap), ...by('mean').slice(0, nMe), ...by('not')]; const miss = o.nw - main.length - so.length; if (miss > 0) main.push(...ok.filter((q) => !main.includes(q)).slice(0, miss));
  return [...shuffle(main).map((q) => ({ t: 'w', s: q.stem, o: q.options, a: q.ans, w: q.target, u: q.unit, m: q.sub || 'gap' })), ...so.map((q) => ({ t: 'w', s: q.stem, o: q.choices, a: q.ans, w: q.target, u: q.unit, m: q.ot === 'miss' ? 'miss' : 'sp', full: q.sentence }))];
}
async function build(o, onStep) {
  const units = US.filter((u) => o.units.includes(u.u)); const p = { grade: 'sg3', term: o.units.some((u) => u > 6) ? '2' : '1', diff: o.diff, units: o.units, tmpl: 'ect' };
  const [g, w] = await Promise.all([o.ng ? makeGrammar(o, p, units).then((x) => (onStep('g'), x)) : [], o.nw ? makeWords(o, p, units).then((x) => (onStep('w'), x)) : []]); const l = [...g, ...w]; if (l.length < Math.min(3, o.ng + o.nw)) throw new Error('لم تجتز الأسئلة المراجعة هذه المرة. حاول مرة أخرى'); return l;
}
const ansT = (x) => x.o[x.a]; const fillT = (x) => (/_{2,}/.test(x.s) ? (() => { const P = String(ansT(x)).split(/\s*\/\s*/); let i = 0; return x.s.replace(/_{2,}/g, () => P[i++] ?? P[0]); })() : x.m === 'miss' || x.m === 'sp' ? x.full || x.w : ansT(x));
// شرح شخصي لكل خطأ: لماذا الجواب صحيح ولماذا لا يصح ما اختاره الطالب
async function explain(l) {
  const bad = l.filter((x) => x.got !== x.a && !x.ai && x.m !== 'sp' && x.m !== 'miss'); const p = { grade: 'sg3', term: '1', diff: 'medium', units: [1] }; const SP = { kind: 'mcq', comp: 'kn', lesson: 'شرح', obj: 'شرح', lv: 'a', mk: 1 };
  await Promise.all(chunk(bad, 6).map(async (c) => {
    try {
      const r = await callSection('arabic_solve', c.map(() => SP), { grade: '', recent: [], solve: c.map((x) => { const R = x.t === 'g' ? G[x.k] : null; return `(سؤال لغة إنجليزية لطالب في الثالث المتوسط. الجواب الصحيح محسوم: «${ansT(x)}»، اكتبه كما هو في pick. ${x.got == null ? 'ترك الطالب السؤال بلا إجابة.' : `اختار الطالب «${x.o[x.got]}» وهو خطأ.`} المطلوب دائمًا أن تكتب في why شرحًا بالعربية الفصحى السهلة من جملتين أو ثلاث تخاطب به الطالب مباشرة: ما القرينة في هذه الجملة التي تدل على الجواب الصحيح${x.got == null ? '' : '، ولماذا لا يصح اختياره هو'}. لا تستخدم نداءً مثل «يا بني»، ولا تذكر كلمة «محسوم» ولا تكرر نص السؤال.${R ? ` القاعدة المعتمدة: ${R.t}: ${R.x}` : ''}) السؤال: ${x.s} — الخيارات: ${x.o.join(' | ')}`.slice(0, 1190); }) }, p);
      c.forEach((x, i) => { const v = (r.items || [])[i]; const y = v && norm(v.why).replace(/^(يا|أيها|عزيزي)( (بني|بنيّ|بنتي|ابني|طالب|الطالب|بطل|عزيزي))?\s*[،,]?\s*/, ''); if (y && y.length > 20 && y.length < 700 && /[\u0600-\u06ff]{3}/.test(y) && enSame(v.pick, ansT(x))) x.ai = y; });
    } catch (e) { if (e instanceof AuthErr) throw e; }
  }));
}

// ===== أدوات الواجهة =====
const app = document.getElementById('app'); const q1 = (s) => document.querySelector(s); let S = { v: 'home', u: 1, s: 'w', hide: 0, del: '', msg: '', err: '', next: null };
const dt = (t) => new Date(t).toLocaleDateString('ar-SA-u-nu-latn-ca-gregory', { day: 'numeric', month: 'short' });
const opt = () => { const o = D.opt || (D.opt = { kind: 'b', units: [], n: 20, diff: 'medium', now: true }); if (!o.units.length) o.units = US.filter((u) => (u.u > 6) === (D.term === 2)).map((u) => u.u); return o; };
const NS = { w: [10, 18], g: [10, 18], b: [10, 20, 36] };
// النطق
const synth = window.speechSynthesis; let run = 0; let live; if (synth) synth.getVoices();
const voice = () => { const v = synth.getVoices().filter((x) => /^en/i.test(x.lang)); return v.find((x) => /en.US/i.test(x.lang) && /samantha|google|aria|jenny|natural/i.test(x.name)) || v.find((x) => /en.US/i.test(x.lang)) || v[0]; };
const say = (t) => new Promise((ok) => { if (!synth) return ok(); const u = live = new SpeechSynthesisUtterance(t.replace(/_+/g, ', blank, ')); u.lang = 'en-US'; const v = voice(); if (v) u.voice = v; u.rate = 0.85; u.onend = u.onerror = () => ok(); synth.speak(u); });
const quiet = () => { run++; if (synth) synth.cancel(); }; const speak = (t) => { quiet(); return say(t); };
const ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const sp = (t) => `<button class="spk" data-a="say" data-t="${esc(t)}" aria-label="استمع: ${esc(t)}">${ICO}</button>`; const say1 = (t) => `<div class="say1">${sp(t)}<p class="en">${esc(t)}</p></div>`;
const en = (t) => `<bdi class="en" dir="ltr">${esc(t)}</bdi>`; // نص عربي فيه كلمات إنجليزية: نعزل كل مقطع لاتيني
const mix = (t) => esc(t).replace(/[A-Za-z][A-Za-z0-9'’ .,?…/+-]*[A-Za-z0-9?]|[A-Za-z]/g, (m) => `<bdi dir="ltr">${m}</bdi>`);
const press = (a, v, on, t, c = '') => `<button data-a="${a}" data-v="${v}" aria-pressed="${!!on}"${c}>${t}</button>`;
const nameF = (b = 'إضافة الاسم') => `<input id="nm" maxlength="40" placeholder="اسم الطالب" aria-label="اسم الطالب" autocomplete="off"><button class="b" data-a="add">${b}</button>`;
const ruleCard = (k, open) => { const g = G[k]; return `<article class="card" id="r${k.replace('.', '-')}"><h2>${mix(g.t)}</h2><p class="en f">${esc(g.f)}</p><p>${mix(g.x)}</p>${g.c ? `<p style="margin-top:8px"><b>قرينة تساعدك:</b> ${mix(g.c)}</p>` : ''}${g.m ? `<p class="bad" style="margin-top:8px">${mix(g.m)}</p>` : ''}<div style="margin-top:10px">${g.e.map(([e, r]) => `<div class="x">${sp(e)}<div><p class="en"><b>${esc(e)}</b></p><p class="mute">${esc(r)}</p></div></div>`).join('')}</div>${open ? '' : `<button class="b" style="margin-top:12px" data-a="drill" data-k="${k}">تدرب على هذه القاعدة</button>`}</article>`; };
const uStat = (u) => { const z = US[u - 1]; const a = z.grammar.map((_, i) => u + '.' + i), s = me(); let n = 0, k = 0; [[s.g, a], [s.w, z.vocab]].forEach(([m, L]) => L.forEach((x) => { if (m[x]) { n += m[x].n; k += m[x].ok; } })); return n ? Math.round(k / n * 100) : null; };
const weakOf = (s) => ({ g: Object.keys(s.g).filter((k) => s.g[k].bad && G[k]), w: Object.keys(s.w).filter((k) => s.w[k].bad && W[k]) });

// ===== الشاشات =====
const V = {
  home() {
    const wk = weakOf(me()); const nw = wk.g.length + wk.w.length;
    return `<section class="hero"><div class="w"><h1>مراجعة Super Goal 3</h1><p>الصف الثالث المتوسط. راجع الكلمات والقواعد، ثم اطلب اختبارًا جديدًا يكتبه لك الذكاء الاصطناعي.</p><div class="row" style="margin-top:14px"><button class="b cta" data-a="make">اختبار جديد</button>${D.q && !D.q.done ? '<button class="g cta" data-a="resume">أكمل اختبارك</button>' : ''}</div>
<div class="chips" style="margin-top:20px">${[1, 2].map((t) => press('term', t, D.term === t, t === 1 ? 'الفصل الأول' : 'الفصل الثاني')).join('')}</div>
<div class="path p6">${US.filter((u) => (u.u > 6) === (D.term === 2)).map((u) => { const t = uStat(u.u); return `<button data-a="unit" data-u="${u.u}"><i>${UN[u.u - 1][1]}</i><b>${UN[u.u - 1][0]}</b><small class="en" style="text-align:center">Unit ${u.u}</small><div class="bar"><u style="width:${t || 0}%"></u></div><small>${t === null ? 'لم يبدأ' : 'إتقان ' + t + '%'}</small></button>`; }).join('')}</div></div>
<svg class="dune" viewBox="0 0 1000 110" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60Q180 5 400 55T760 45T1000 30V110H0Z" fill="#f08a24"/><path d="M0 85Q250 40 520 82T1000 62V110H0Z" fill="#c92f45"/></svg></section>
<div class="w">${D.cur ? `<div class="card"><h2>${esc(D.cur)}</h2><p>${nw ? `عليك مراجعة ${nw === 1 ? 'نقطة واحدة' : nw === 2 ? 'نقطتين' : nw < 11 ? nw + ' نقاط' : nw + ' نقطة'} أخطأت فيها.` : me().log.length ? 'لا توجد أخطاء تنتظر المراجعة.' : 'لم تبدأ أي اختبار بعد.'}</p>${nw ? '<button class="b" style="margin-top:12px" data-a="weak">اختبار على أخطائي</button>' : ''}</div>` : `<div class="card"><h2>من الطالب؟</h2><p class="mute">أضف الاسم لتُحفظ الدرجات ونقاط المراجعة.</p><div class="row" style="margin-top:12px">${nameF()}</div></div>`}</div>`;
  },
  unit() {
    const u = US[S.u - 1]; const s = S.s; const h = s === 'w' ? `<div class="row" style="margin-top:14px"><button class="b" data-a="all">استمع إلى الكل</button><button class="g" data-a="stop">إيقاف</button><button class="g" data-a="hide" aria-pressed="${!!S.hide}">${S.hide ? 'إظهار المعاني' : 'إخفاء المعاني'}</button></div>${synth ? '' : '<p class="card">النطق غير متاح في هذا المتصفح. افتح الصفحة في Chrome أو Safari.</p>'}<div class="voc ${S.hide ? 'hide' : ''}">${u.vocab.map((w, i) => `<button class="v" id="w${i}" data-a="say" data-t="${esc(w)}"><span class="spk">${ICO}</span><span class="en">${esc(w)}</span><span class="ar">${W[w][0]}</span><em>${W[w][1] || ''}</em></button>`).join('')}</div>` : u.grammar.map((_, i) => ruleCard(u.u + '.' + i)).join('');
    return `<header class="uh"><div class="w"><i>${UN[u.u - 1][1]}</i><div><p>الوحدة ${u.u}</p><h1>${UN[u.u - 1][0]}</h1><p class="en" style="text-align:right">${esc(u.title)}</p></div></div></header><div class="w"><div class="tabs">${[['w', 'الكلمات', u.vocab.length + ' كلمة'], ['g', 'شرح القواعد', u.grammar.length + ' قواعد']].map(([k, t, c]) => `<button data-a="tab" data-v="${k}" class="${s === k ? 'on' : ''}" aria-current="${s === k}">${t}<small>${c}</small></button>`).join('')}</div>${h}
<section class="go"><h2>اختبر نفسك في هذه الوحدة</h2><p>10 أسئلة جديدة في كل مرة.</p><div class="row">${['w', 'g', 'b'].map((k) => `<button class="b" data-a="quick" data-v="${k}">${KIND[k]}</button>`).join('')}</div></section></div>`;
  },
  make() {
    const o = opt(); const T = D.term === 2; return `<header class="uh"><div class="w"><div><h1>اختبار جديد</h1><p>اختر ما تريد، وسيكتب الذكاء الاصطناعي أسئلة جديدة من المنهج.</p></div></div></header><div class="w"><div class="card">
<div class="fl"><h3>نوع الاختبار</h3><div class="pick3">${press('kind', 'w', o.kind === 'w', 'الكلمات<small>معانٍ وجمل وإملاء</small>')}${press('kind', 'g', o.kind === 'g', 'القواعد<small>اختيار من أربعة</small>')}${press('kind', 'b', o.kind === 'b', 'الاثنان معًا<small>كاختبار المدرسة</small>')}</div></div>
<div class="fl"><h3>الوحدات</h3><div class="chips">${[1, 2].map((t) => press('term', t, D.term === t, t === 1 ? 'الفصل الأول' : 'الفصل الثاني')).join('')}</div><div class="chips">${US.filter((u) => (u.u > 6) === T).map((u) => press('un', u.u, o.units.includes(u.u), `${u.u}. ${UN[u.u - 1][0]}`)).join('')}</div></div>
<div class="fl"><h3>عدد الأسئلة</h3><div class="chips">${NS[o.kind].map((n) => press('n', n, o.n === n, n === 36 ? '36 (كالاختبار المركزي)' : n)).join('')}</div></div>
<div class="fl"><h3>المستوى</h3><div class="chips">${DIFF.map(([k, t]) => press('df', k, o.diff === k, t)).join('')}</div></div>
<div class="fl"><h3>التصحيح</h3><div class="chips">${press('now', 1, o.now, 'بعد كل سؤال')}${press('now', '', !o.now, 'في نهاية الاختبار')}</div></div>
<button class="b cta" style="margin-top:24px" data-a="start">ابدأ الاختبار</button><p class="bad" role="alert" style="margin-top:10px">${esc(S.err)}</p></div></div>`;
  },
  login() { return `<div class="w"><div class="card" style="margin-top:30px"><h2 style="text-align:center">تسجيل الدخول</h2><p style="text-align:center">الاختبارات تحتاج إلى حساب في محك أو إنجاز. يكفي الدخول مرة واحدة على هذا الجهاز.</p><form class="lg" id="lf"><label>البريد أو اسم المستخدم<input id="lu" dir="ltr" autocomplete="username" autocapitalize="off" required></label><label>كلمة المرور<input id="lp" type="password" dir="ltr" autocomplete="current-password" required></label><button class="b cta" id="lb">دخول</button><p class="bad" id="le" role="alert">${esc(S.err)}</p></form></div></div>`; },
  busy() { const o = S.o; const st = S.st; return `<div class="w"><div class="card" style="text-align:center;margin-top:30px" role="status"><div class="spin"></div><h2>يكتب الذكاء الاصطناعي أسئلتك</h2><p class="mute">يستغرق ذلك نصف دقيقة غالبًا، لأن كل سؤال يُراجع قبل عرضه.</p><div class="steps">${o.ng ? `<p class="${st.g ? 'ok' : ''}">أسئلة القواعد ومراجعتها</p>` : ''}${o.nw ? `<p class="${st.w ? 'ok' : ''}">أسئلة الكلمات ومراجعتها</p>` : ''}</div><button class="g" style="margin-top:18px" data-a="cancel">إلغاء</button></div></div>`; },
  quiz() {
    const Q = D.q; const x = Q.l[Q.i]; const d = Q.now && x.got !== undefined; const last = Q.i + 1 === Q.l.length; const lab = x.t === 'g' ? 'قواعد' : x.m === 'sp' || x.m === 'miss' ? 'إملاء' : 'كلمات';
    return `<div class="w" style="max-width:720px"><div class="row" style="margin-top:16px"><b>السؤال ${Q.i + 1} من ${Q.l.length}</b><span class="mute">${lab}</span>${Q.now ? `<span style="margin-inline-start:auto">الدرجة: ${Q.l.filter((y) => y.got === y.a).length}</span>` : '<span style="margin-inline-start:auto"></span>'}<button class="g" data-a="home">خروج</button></div><div class="bar" style="margin-top:8px;background:var(--soft)"><u style="width:${(Q.i + (x.got !== undefined ? 1 : 0)) / Q.l.length * 100}%"></u></div>
${Q.rf ? '<p class="mute" style="margin-top:8px">انقطع الاتصال أثناء المراجعة، فقد تجد سؤالًا لم يُراجع كاملًا.</p>' : ''}<div class="card"><p class="q en" style="text-align:center">${esc(x.s.replace(/_{2,}/g, '______'))}</p><div class="opt" dir="ltr">${x.o.map((t, j) => `<button data-a="an" data-n="${j}" ${d ? 'disabled' : ''} aria-pressed="${!d && x.got === j}" class="${d ? (j === x.a ? 'y' : j === x.got ? 'n' : '') : ''}">${esc(t)}</button>`).join('')}</div>
${d ? `<p role="status" style="margin-top:14px" class="${x.got === x.a ? 'good' : 'bad'}">${x.got === x.a ? 'إجابة صحيحة' : 'الصحيح: ' + en(ansT(x))}</p>${fb(x)}` : ''}
<div class="row" style="margin-top:18px">${!Q.now && Q.i ? '<button class="g" data-a="prev">السابق</button>' : ''}<button class="b" id="nx" style="margin-inline-start:auto" data-a="next" ${Q.now && !d ? 'disabled' : ''}>${last ? 'عرض النتيجة' : 'السؤال التالي'}</button></div><p class="bad" role="alert">${esc(S.err)}</p></div></div>`;
  },
  done() {
    const Q = D.q; const l = Q.l, k = l.filter((x) => x.got === x.a).length, m = l.length, r = k / m; const bad = l.filter((x) => x.got !== x.a); const part = (t, n) => { const z = l.filter((x) => x.t === t); return z.length ? `<span>${n}</span><div class="bar"><u style="width:${z.filter((x) => x.got === x.a).length / z.length * 100}%"></u></div><span>${z.filter((x) => x.got === x.a).length} من ${z.length}</span>` : ''; };
    const rk = [...new Set(bad.filter((x) => x.t === 'g').map((x) => x.k))], wk = [...new Set(bad.filter((x) => x.t === 'w').map((x) => x.w))];
    return `<div class="w"><div class="card" style="text-align:center;margin-top:20px" role="status"><h2>${r === 1 ? 'ممتاز! إجاباتك كلها صحيحة' : r >= 0.8 ? 'أحسنت! بقي القليل' : r >= 0.5 ? 'جيد، راجع الأخطاء ثم أعد المحاولة' : 'ابدأ بمراجعة الشرح أدناه'}</h2><p class="big">${k} <span style="font-size:28px">من ${m}</span></p><div class="det" style="max-width:460px;margin:10px auto">${part('g', 'القواعد')}${part('w', 'الكلمات')}</div><p class="mute">${D.cur ? 'حُفظت النتيجة باسم ' + esc(D.cur) : 'أضف اسمًا في صفحة الدرجات لتُحفظ نتائجك القادمة.'}</p><div class="row" style="justify-content:center;margin-top:14px">${bad.length ? '<button class="b" data-a="again">اختبار جديد على أخطائي</button>' : ''}<button class="${bad.length ? 'g' : 'b'}" data-a="make">اختبار آخر</button></div><p class="bad" role="alert">${esc(S.err)}</p></div>
${rk.length || wk.length ? `<div class="card"><h2>ما تحتاج إلى مراجعته</h2>${rk.length ? `<h3 style="margin-top:12px">القواعد</h3><div class="chips">${rk.map((x) => `<button data-a="rule" data-k="${x}">${mix(G[x].t)}</button>`).join('')}</div>` : ''}${wk.length ? `<h3 style="margin-top:14px">الكلمات</h3><div class="voc">${wk.map((w) => `<button class="v" data-a="say" data-t="${esc(w)}"><span class="spk">${ICO}</span><span class="en">${esc(w)}</span><span>${W[w][0]}</span><em>${W[w][1] || ''}</em></button>`).join('')}</div>` : ''}</div>` : ''}
${bad.length ? `<div class="card"><h2>شرح أخطائك</h2>${S.ex ? '<p class="mute" role="status">يكتب الذكاء الاصطناعي شرحًا لكل خطأ…</p>' : ''}${bad.map((x) => `<div class="rv"><p class="en" style="font-weight:700;font-size:19px">${esc(x.s.replace(/_{2,}/g, '______'))}</p><p style="margin-top:6px"><span class="bad">${x.got == null ? 'تركته بلا إجابة' : 'إجابتك: ' + en(x.o[x.got])}</span></p><p><span class="good">الصحيح: ${en(ansT(x))}</span></p>${x.ai ? `<div class="fb ai"><p>${mix(x.ai)}</p></div>` : ''}${fb(x, 1)}</div>`).join('')}</div>` : ''}
${l.length > bad.length ? `<details class="card"><summary style="min-height:44px;padding-top:8px;cursor:pointer;font-weight:700">إجاباتك الصحيحة (${l.length - bad.length})</summary>${l.filter((x) => x.got === x.a).map((x) => `<div class="rv">${say1(fillT(x))}<p class="mute">${x.t === 'g' ? mix(G[x.k].t) : en(x.w) + ': ' + W[x.w][0]}</p></div>`).join('')}</details>` : ''}</div>`;
  },
  rule() { return `<div class="w"><button class="g" style="margin-top:16px" data-a="back">رجوع</button>${ruleCard(S.k)}</div>`; },
  grades() {
    const N = Object.keys(D.st); const c = has(D.cur) ? D.st[D.cur] : null; const wk = c ? weakOf(c) : null; const avg = (s) => { let a = 0, b = 0; s.log.forEach((x) => { a += x.ok; b += x.n; }); return b ? Math.round(a / b * 100) + '%' : '-'; };
    return `<header class="uh"><div class="w"><div><h1>سجل الدرجات</h1><p>نتائج كل اختبار ونقاط الضعف التي ظهرت فيه.</p></div></div></header><div class="w"><div class="card"><h2>إضافة طالب</h2><div class="row" style="margin-top:10px">${nameF()}</div></div>
${N.length ? `<div class="card"><div class="scroll"><table><thead><tr><th class="name">الطالب</th><th>الاختبارات</th><th>المتوسط</th><th>آخر نتيجة</th></tr></thead><tbody>${N.map((n) => { const s = D.st[n], z = s.log[0]; return `<tr><td class="name"><button data-a="pickst" data-t="${esc(n)}"${n === D.cur ? ' aria-current="true"' : ''}>${esc(n)}</button></td><td>${s.log.length}</td><td>${avg(s)}</td><td>${z ? z.ok + ' من ' + z.n : '-'}</td></tr>`; }).join('')}</tbody></table></div><p class="mute" style="margin-top:8px">اضغط على الاسم لتُحفظ النتائج له وتظهر تفاصيله.</p></div>` : ''}
${c ? `<div class="card"><h2>${esc(D.cur)}</h2>${c.log.length ? `<div class="scroll"><table><thead><tr><th>التاريخ</th><th>الاختبار</th><th>الوحدات</th><th>الدرجة</th></tr></thead><tbody>${c.log.slice(0, 20).map((x) => `<tr><td>${dt(x.t)}</td><td>${KIND[x.k]}</td><td>${x.u.length > 5 ? x.u[0] + ' إلى ' + x.u[x.u.length - 1] : x.u.join('، ')}</td><td><b>${x.ok} من ${x.n}</b></td></tr>`).join('')}</tbody></table></div><div class="row" style="margin-top:12px"><button class="b" data-a="csv">تنزيل لبرنامج Excel</button></div>` : '<p class="mute">لا توجد اختبارات بعد.</p>'}
${wk.g.length || wk.w.length ? `<h3 style="margin-top:18px">تحتاج إلى مراجعة</h3><div class="chips">${wk.g.map((k) => `<button data-a="rule" data-k="${k}">${mix(G[k].t)}</button>`).join('')}</div><p style="margin-top:10px">${wk.w.map((w) => en(w) + ' (' + W[w][0] + ')').join(' • ')}</p><button class="b" style="margin-top:12px" data-a="weak">اختبار على الأخطاء</button>` : ''}
<button class="g" style="margin-top:20px;color:var(--pop);display:block" data-a="del">${S.del === D.cur ? 'اضغط مرة أخرى لتأكيد الحذف' : 'حذف الطالب ودرجاته'}</button></div>` : ''}
${sess() ? `<div class="card"><p class="mute">الحساب المستخدم في هذا الجهاز مسجل دخوله. الخروج منه هنا يخرجه من محك على هذا المتصفح أيضًا إن كانا في الموقع نفسه.</p><button class="g" style="margin-top:10px" data-a="out">تسجيل الخروج</button></div>` : ''}</div>`;
  },
};
// التغذية الراجعة الفورية: القاعدة أو معاني الخيارات
function fb(x, full) {
  if (x.t === 'g') { const g = G[x.k]; return `<div class="fb">${say1(fillT(x))}<p><b>${mix(g.t)}</b></p><p class="en f">${esc(g.f)}</p><p>${mix(g.x)}</p>${g.c ? `<p>${mix(g.c)}</p>` : ''}${full ? `<button class="g" style="background:var(--card);margin-top:8px" data-a="drill" data-k="${x.k}">تدرب على هذه القاعدة</button>` : ''}</div>`; }
  if (x.m === 'sp' || x.m === 'miss') return `<div class="fb">${say1(x.w)}<p>المعنى: ${W[x.w][0]}</p>${x.full ? `<p class="en">${esc(x.full)}</p>` : ''}</div>`;
  const gl = x.o.map((o) => [o, arOf(o)]).filter((z) => z[1]); return `<div class="fb">${/_{2,}/.test(x.s) ? say1(x.m === 'mean' ? x.w : fillT(x)) : say1(x.w)}${gl.length ? `<p><b>معاني الخيارات</b></p><div class="gl">${gl.map(([o, a]) => `<div>${en(o)}<span>${a}</span></div>`).join('')}</div>` : `<p>معنى ${en(x.w)}: ${W[x.w][0]}</p>`}</div>`;
}
const draw = (top) => { app.innerHTML = V[S.v](); q1('#who').textContent = D.cur || 'أضف طالبًا'; q1('#n-home').className = S.v === 'home' ? 'on' : ''; q1('#n-make').className = S.v === 'make' ? 'on' : ''; q1('#n-grades').className = S.v === 'grades' ? 'on' : ''; if (top) scrollTo(0, 0); };
const go = (v) => { S.v = v; S.err = ''; S.del = ''; draw(1); };

// ===== سير الاختبار =====
async function start(o) {
  if (!sess()) { S.next = o; go('login'); return; } const my = ++CANCEL; REVFAIL = 0; S.o = o; S.st = {}; const from = S.v === 'login' || S.v === 'busy' ? 'make' : S.v; go('busy');
  try {
    const l = await build(o, (k) => { if (my !== CANCEL) return; S.st[k] = 1; if (S.v === 'busy') draw(); }); if (my !== CANCEL) return;
    D.q = { i: 0, rf: REVFAIL ? 1 : 0, now: o.now, kind: o.kind, units: o.rule || o.rules || o.words ? [...new Set(l.map((x) => x.u))].sort((a, b) => a - b) : o.units, diff: o.diff, l }; const s = me(); s.seen = [...l.map((x) => x.s), ...(s.seen || [])].slice(0, 120); save(); go('quiz');
  } catch (e) { if (my !== CANCEL) return; if (e instanceof AuthErr) { S.next = o; S.v = 'login'; } else S.v = from === 'quiz' ? 'home' : from; if (S.v === 'done' && !D.q) S.v = 'make'; if (!['make', 'done', 'login'].includes(S.v)) S.v = 'make'; S.err = e.message || 'حدث خطأ. حاول مرة أخرى'; console.warn(e); draw(1); }
}
const sizes = (k, n) => (k === 'w' ? { nw: n, ng: 0 } : k === 'g' ? { nw: 0, ng: n } : { nw: n / 2, ng: n / 2 });
const mk = (k, units, n) => { const o = opt(); return { kind: k, units: units.slice().sort((a, b) => a - b), diff: o.diff, now: o.now, ...sizes(k, n) }; };
function weakTest(g, w) { if (!g.length && !w.length) return; const units = [...new Set([...g.map((k) => +k.split('.')[0]), ...w.map((x) => US.find((u) => u.vocab.includes(x)).u)])]; const ng = g.length ? Math.min(12, Math.max(5, g.length * 2)) : 0, nw = w.length ? Math.min(12, Math.max(5, w.length)) : 0; start({ ...mk('b', units, 2), kind: ng && nw ? 'b' : ng ? 'g' : 'w', ng, nw, rules: g, words: w }); }
function finish() {
  const Q = D.q; Q.done = 1; const s = me(); Q.l.forEach((x) => { const m = x.t === 'g' ? s.g : s.w, k = x.t === 'g' ? x.k : x.w; const z = m[k] || (m[k] = { n: 0, ok: 0, bad: 0 }); const ok = x.got === x.a; z.n++; if (ok) z.ok++; x.ok1 = ok; });
  // النقطة تبقى للمراجعة إن أخطأ فيها في هذا الاختبار، وتزول إن أجاب عنها كلها صحيحة
  const gr = {}; Q.l.forEach((x) => { const k = x.t + (x.t === 'g' ? x.k : x.w); (gr[k] ||= []).push(x); }); Object.values(gr).forEach((z) => { const x = z[0]; (x.t === 'g' ? s.g : s.w)[x.t === 'g' ? x.k : x.w].bad = z.some((y) => !y.ok1) ? 1 : 0; });
  if (has(D.cur)) { s.log.unshift({ t: Date.now(), k: Q.kind, u: Q.units, n: Q.l.length, ok: Q.l.filter((x) => x.ok1).length }); s.log = s.log.slice(0, 200); }
  save(); S.ex = Q.l.some((x) => !x.ok1 && x.m !== 'sp' && x.m !== 'miss'); go('done'); if (S.ex) explain(Q.l).catch(() => {}).finally(() => { S.ex = 0; save(); if (S.v === 'done' && D.q === Q) draw(); });
}
const seq = async (list, id) => { quiet(); const my = run; for (let i = 0; i < list.length; i++) { if (my !== run) break; const e = document.getElementById(id(i)); if (e) { e.classList.add('now'); e.scrollIntoView({ block: 'nearest' }); } await say(list[i]); if (e) e.classList.remove('now'); if (!synth) break; await new Promise((r) => setTimeout(r, 350)); } };
const A = {
  home() { go('home'); }, make() { go('make'); }, grades() { go('grades'); }, resume() { go('quiz'); },
  term(d) { D.term = +d.v; if (D.opt) D.opt.units = []; opt(); save(); draw(); }, unit(d) { S.u = +d.u; S.s = 'w'; go('unit'); }, tab(d) { S.s = d.v; draw(); }, hide() { S.hide = !S.hide; draw(); }, all() { seq(US[S.u - 1].vocab, (i) => 'w' + i); }, stop() {}, say(d) { speak(d.t); },
  kind(d) { const o = opt(); o.kind = d.v; if (!NS[d.v].includes(o.n)) o.n = o.n > 10 ? NS[d.v][1] : 10; save(); draw(); }, un(d) { const o = opt(); const u = +d.v; const z = o.units.includes(u) ? o.units.filter((x) => x !== u) : [...o.units, u]; if (z.length) o.units = z; save(); draw(); }, n(d) { opt().n = +d.v; save(); draw(); }, df(d) { opt().diff = d.v; save(); draw(); }, now(d) { opt().now = !!d.v; save(); draw(); },
  start() { const o = opt(); start(mk(o.kind, o.units, o.n)); }, quick(d) { start(mk(d.v, [S.u], 10)); }, drill(d) { start({ ...mk('g', [+d.k.split('.')[0]], 5), rule: d.k }); }, cancel() { CANCEL++; go('make'); },
  weak() { const w = weakOf(me()); weakTest(shuffle(w.g).slice(0, 6), shuffle(w.w).slice(0, 12)); }, again() { const b = D.q.l.filter((x) => x.got !== x.a); weakTest([...new Set(b.filter((x) => x.t === 'g').map((x) => x.k))], [...new Set(b.filter((x) => x.t === 'w').map((x) => x.w))]); },
  rule(d) { S.k = d.k; S.bk = S.v; go('rule'); }, back() { go(S.bk || 'home'); },
  an(d) { const Q = D.q, x = Q.l[Q.i]; if (Q.now && x.got !== undefined) return; x.got = +d.n; save(); draw(); if (Q.now) { const b = q1('#nx'); b.focus({ preventScroll: true }); if (x.got === x.a) speak(x.m === 'sp' || x.m === 'miss' ? x.w : fillT(x)); } },
  prev() { D.q.i--; save(); draw(1); }, next() { const Q = D.q; if (Q.i + 1 < Q.l.length) { Q.i++; save(); draw(1); return; } const m = Q.l.findIndex((x) => x.got === undefined); if (m >= 0 && S.err === '') { S.err = `بقي ${Q.l.filter((x) => x.got === undefined).length} بلا إجابة. اضغط مرة أخرى لإنهاء الاختبار.`; draw(); return; } S.err = ''; finish(); },
  add() { const e = q1('#nm'); const n = e.value.trim().replace(/\s+/g, ' '); if (!n) { e.focus(); return; } if (!has(n)) Object.defineProperty(D.st, n, { value: { log: [], g: {}, w: {}, seen: [] }, enumerable: true, writable: true, configurable: true }); D.cur = n; save(); draw(); }, pickst(d) { D.cur = d.t; S.del = ''; save(); draw(); },
  del() { if (S.del !== D.cur) { S.del = D.cur; draw(); return; } delete D.st[D.cur]; D.cur = Object.keys(D.st)[0] || ''; S.del = ''; save(); draw(); }, async out() { try { const t = await token(); await api('/auth/v1/logout?scope=local', {}, t); } catch { /* يكفي المحلي */ } setSess(null); draw(); },
  csv() { const q = (v) => '"' + String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""') + '"'; const T = [['الطالب', 'التاريخ', 'الاختبار', 'الوحدات', 'الدرجة', 'من'], ...me().log.map((x) => [D.cur, new Date(x.t).toISOString().slice(0, 10), KIND[x.k], x.u.join(' '), x.ok, x.n])]; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + T.map((r) => r.map(q).join(',')).join('\r\n')], { type: 'text/csv' })); a.download = 'super-goal-3-grades.csv'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); },
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a; if (!['say', 'an'].includes(a)) quiet(); A[a](b.dataset); });
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'nm') A.add(); });
document.addEventListener('submit', async (e) => { if (e.target.id !== 'lf') return; e.preventDefault(); const b = q1('#lb'), m = q1('#le'); b.disabled = true; m.textContent = ''; try { await signIn(q1('#lu').value.trim(), q1('#lp').value); const o = S.next; S.next = null; if (o) start(o); else go('make'); } catch (x) { m.textContent = x instanceof TypeError ? 'تعذر الاتصال. تأكد من الإنترنت' : x.message; b.disabled = false; } });
draw();

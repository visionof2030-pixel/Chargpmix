// ===== البيانات: المنهج C والمعاني W والشرح G =====
/*@@DATA@@*/
const SUPABASE_URL = 'https://exulmefyudxtvybadnds.supabase.co';
const SUPABASE_ANON_KEY = '@@ANON@@';
const EXAM = null;
// ===== الكتب: الصف يُختار من الرئيسية. s آخر وحدة في الفصل الأول، mix نسب أسئلة الكلمات (صور، معنى عربي، معنى إنجليزي، إملاء، والباقي جمل) =====
const BKS = {
  tg3: { n: 'Top Goal 3', g: 'السادس الابتدائي', s: 4, mix: [0.2, 0.1, 0.1, 0.2], df: 'medium', un: [['الدرس التمهيدي', '🎒'], ['الكائنات الحية', '🐪'], ['أنماط الحياة', '🍓'], ['الاهتمامات', '🎻'], ['المهن', '🚀'], ['رياضات العالم', '⚽'], ['البيئات', '🏞️'], ['الأزياء', '🧤'], ['أحداث حديثة', '📰']] },
  wc3: { n: 'We Can! 3', g: 'الثالث الابتدائي', s: 6, mix: [0.3, 0.2, 0, 0.1], df: 'easy', un: [['سعيد بلقائك', '👋'], ['حيوانات البحر', '🐬'], ['الرياضات والأنشطة', '⚽'], ['أعمال المنزل', '🧹'], ['أمس واليوم', '⏰'], ['المهن', '👨‍🚒'], ['مرح العطلة', '🎉'], ['أفراح وأحزان', '🌈'], ['مدرستي رائعة', '🏫'], ['حياة صحية', '🥗'], ['في المدينة', '🏙️'], ['رحلة أحلامي', '✈️']] },
  sg3: { n: 'Super Goal 3', g: 'الثالث المتوسط', s: 6, mix: [0.2, 0, 0.2, 0.2], df: 'medium', un: [['نمط الحياة', '🏃'], ['قصص حياة', '🏅'], ['السفر', '✈️'], ['التسوق والطعام', '🛒'], ['اختراعات', '💡'], ['مدن وأماكن', '🌉'], ['صفقات ومصادفات', '🏷️'], ['القيادة والمرور', '🚗'], ['أنواع الناس', '👥'], ['شكاوى ومضايقات', '😤'], ['خيارات وقرارات', '🛣️'], ['صدمة ثقافية', '🌍']] },
};
const LV = { veasy: 'سهل جدًا', easy: 'سهل', medium: 'متوسط', hard: 'صعب' }; const DIFF = () => (BK === 'wc3' ? ['veasy', 'easy', 'medium'] : ['easy', 'medium', 'hard']).map((k) => [k, LV[k]]); const KIND = { w: 'اختبار الكلمات', g: 'اختبار القواعد', b: 'الكلمات والقواعد معًا' };
let BK = '', US = [], RULES = [], W = {}; // الكتاب المختار ووحداته وقواعده ومعاني كلماته
const uOf = (u) => US.find((v) => v.u === +u); const un = (u) => BKS[BK].un[US.indexOf(uOf(u))]; const t2 = (u) => u > BKS[BK].s; const nOf = (u, i) => US.filter((x) => t2(x.u) === t2(u) && x.u < u).reduce((n, x) => n + x.vocab.length, i + 1); /* رقم الكلمة في الفصل، وبه تُسمّى ملفات الصوت */ const inBook = (w) => US.some((u) => u.vocab.includes(w));
const gk = (u, t) => { const x = uOf(u); const r = x && RULES.find((z) => z.u === x.u && z.t === t); return r ? r.k : ''; };
function setBook(b) { BK = BKS[b] ? b : 'tg3'; US = C[BK].units; W = Object.assign({}, ...Object.keys(WB).filter((x) => x !== BK).map((x) => WB[x]), WB[BK]); RULES = US.flatMap((u) => u.grammar.map((t, i) => ({ k: PFX[BK] + u.u + '.' + i, u: u.u, t, title: u.title }))); }




// ===== الحفظ في الجهاز =====
const KEY = 'sg3-review-v1'; let D = { cur: '', st: {}, term: 1, opt: null, q: null };
try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.st) D = { ...D, ...x }; } catch { /* جديد */ }
{ const b = /[#&]b=(\w+)/.exec(location.hash); if (b && BKS[b[1]] && b[1] !== D.bk) { D.bk = b[1]; D.opt = null; } setBook(D.bk); if (D.bk !== BK) D.opt = null; D.bk = BK; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch { /* مساحة ممتلئة */ } };
const has = (n) => !!n && Object.prototype.hasOwnProperty.call(D.st, n);
const ANON = { log: [], g: {}, w: {}, seen: [] }; const me = () => (has(D.cur) ? D.st[D.cur] : ANON);

// ===== الدخول: رمز في الرابط (طالب s، مشرف p، أصحاب f). حساب المالك لتأكيد حذف الاختبارات المحفوظة فقط. المفاتيح في الخادم ولا توجد في هذا الملف =====
const AK = 'mihak-auth-v1';
const sess = () => { try { const s = JSON.parse(localStorage.getItem(AK)); return s && s.refresh_token ? s : null; } catch { return null; } };
const setSess = (s) => { try { if (s) localStorage.setItem(AK, JSON.stringify({ ...s, expires_at: s.expires_at || Math.floor(Date.now() / 1000) + (s.expires_in || 3600) })); else localStorage.removeItem(AK); } catch { /* */ } };
const api = (path, body, tok) => fetch(SUPABASE_URL + path, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + (tok || SUPABASE_ANON_KEY) }, body: JSON.stringify(body) });
class AuthErr extends Error {}
let refr = null;
const MSG = { link: 'هذا الرابط لم يعد صالحًا. اطلب رابطًا جديدًا ممن أرسله لك', ended: 'انتهت فترة الاختبارات. ما زال بإمكانك مراجعة الكلمات والقواعد', cap: 'اكتمل عدد الاختبارات المتاح اليوم. حاول غدًا', owner: 'هذا الحساب ليس حساب المالك', ticket: 'انتهت مهلة هذا الطلب. اطلب اختبارًا جديدًا', gone: 'حُذف هذا الاختبار من السجل', room: 'رمز الغرفة غير صحيح، أو انتهت مدتها', tries: 'محاولات كثيرة. انتظر دقيقة ثم حاول' };
class Stop extends Error { constructor(c) { super(MSG[c] || 'تعذر تنفيذ الطلب'); this.code = c; } }
const CK = 'sg3-code'; const lg = (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } }; const ls = (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch { /* */ } };
const hk = (/[#&]k=([spf][0-9a-f]{32})\b/.exec(location.hash) || [])[1]; if (hk) ls(CK, hk); const DEF = '@@OPEN@@'.replace(/^@.*/, ''); /* دخول مفتوح بلا رابط، يوضع في نسخة النشر وحدها */ let CODE = hk || lg(CK) || DEF; let ROLE = ''; let ENDED = false;
let RM = null; const RK = 'sg3-room'; try { RM = JSON.parse(sessionStorage.getItem(RK)); } catch { /* */ } // الغرفة المفتوحة على هذا الجهاز للمشاهدة (الدور r)
ROLE = RM ? 'r' : CODE[0] || ''; const sup = () => ROLE === 'p' || ROLE === 'r'; const stu = () => ROLE === 's' || ROLE === 'f'; const canGen = () => stu() && !ENDED;
async function gate(a, b, ms) {
  const own = a === 'delete'; const t = own ? await token() : ''; const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), ms || 15000); let r, d;
  try { r = await fetch(SUPABASE_URL + '/functions/v1/sg3-gate', { method: 'POST', signal: ac.signal, headers: { 'Content-Type': 'application/json', apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + (t || SUPABASE_ANON_KEY) }, body: JSON.stringify({ a, ...(own ? {} : RM && ROLE === 'r' ? { key: RM.key } : { code: CODE }), ...b }) }); d = await r.json(); } catch { throw new Error('تعذر الاتصال. تأكد من الإنترنت ثم حاول مرة أخرى'); } finally { clearTimeout(tm); }
  if (d && d.ok === false && d.code) { if (d.code === 'auth') { setSess(null); throw new AuthErr('انتهت الجلسة. سجّل الدخول من جديد'); } if (d.code === 'ended') ENDED = true; if (MSG[d.code]) throw new Stop(d.code); throw new Error('تعذر الاتصال بالخادم. حاول مرة أخرى'); }
  return d;
}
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
const NOPTS = () => 4; const isPrimG = () => false; const libImg = () => ''; let CANCEL = 0; let TICKET = '';
async function genInvoke(body) {
  const my = CANCEL; let last = null;
  for (let a = 0; a < 4; a++) {
    if (my !== CANCEL) throw new Error('أُلغي'); if (a) await new Promise((r) => setTimeout(r, 1500 * a + Math.random() * 1000)); let d;
    try { d = await gate('ai', { t: TICKET, body }, 60000); } catch (e) { if (e instanceof Stop) throw e; last = e; continue; }
    if (d && !d.failed && (d.items || d.data)) return d; if (d && d.reason === 'keys_exhausted') throw new Error('الذكاء الاصطناعي مشغول الآن. حاول بعد دقائق'); last = new Error('تعذر توليد الأسئلة. حاول مرة أخرى');
  }
  throw last;
}
const recentFor = () => shuffle(me().seen || []).slice(0, 30).map((x) => String(x).slice(0, 150));
function extraCtx(section, p) {
  const units = C[p.grade].units.filter((u) => p.units.includes(u.u)); const x = { level: p.diff, names: [...pick(NAMES_M, 3), ...pick(NAMES_F, 3)], scenes: pick(SCENES, 4) };
  if (section !== 'grammar_review') x.recent = recentFor(); if (/^grammar/.test(section)) x.allowed = units.flatMap((u) => u.grammar.map((g) => `U${u.u}: ${g}`)).join('; '); if (section === 'vocab') x.pool = shuffle(units.flatMap((u) => u.vocab)).join(', '); return x;
}
// عند البناء (FAST) تُؤجل مراجعات الذكاء الاصطناعي إلى ما بعد بدء الاختبار، وتبقى فحوص البرنامج
let FAST = false;
// تنويع القواعد: كل سؤال يُبنى على وجه من أوجه القاعدة (مفرد، جمع، اسم، ضمير، نفي، سؤال…) بالدور، فلا تتكرر الصورة نفسها
const faceOf = (s) => { const k = gk(s.unit, s.target); if (!k) return s; const E = G[k].e, f = (me().f ||= {}), i = Number.isInteger(f[k]) ? (f[k] + 1) % E.length : Math.floor(Math.random() * E.length); f[k] = i; const x = E[i][0], pr = (/^(?:(?:How long|What|Where|When|How) )?(?:(?:Do|Does|Did|Is|Are|Am|Was|Were|Have|Has|Will|Can|Should) )?(I|you|he|she|it|we|they)\b/i.exec(x) || [])[1]; const t = ` [new sentence, same pattern as "${x.slice(0, 62)}"; subject ${pr ? `"${pr}", not a name` : 'of the same type'}]`; return { ...s, target: s.target.slice(0, 160 - t.length) + t }; };
const callSection = (section, items, ctx, p) => (FAST && /review|solve/.test(section) ? Promise.resolve({ items: [] }) : genInvoke({ section, grade: C[p.grade].name + ' (' + GRADE_EN[p.grade] + ')', term: p.term, difficulty: p.diff, items: section === 'grammar' ? items.map(faceOf) : items, ctx: { simple: false, ...extraCtx(section, p), ...(ctx || {}), nopts: 4 } }));
/*@@ENGINE@@*/

// ===== بناء الاختبار =====
const chunk = (a, n) => { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; };
// الأولوية لما أخطأ فيه الطالب، ثم لما لم يُختبر فيه، مع التوزيع على الوحدات
const need = (m, k) => { const x = m[k]; return x ? (x.bad ? 3 : 0) - x.n * 0.5 : 1; };
const spread = (L, m, key, n) => { const P = Object.values(L.reduce((o, x) => ((o[x.unit] ||= []).push(x), o), {})).map((z) => shuffle(z).sort((a, b) => need(m, key(b)) - need(m, key(a)))); const out = []; while (out.length < n && P.some((z) => z.length)) for (const z of shuffle(P)) if (z.length && out.length < n) out.push(z.shift()); return out; };
const wSpec = (u, w) => ({ kind: 'mcq', unit: u.u, unitTitle: u.title, target: w, words: shuffle(u.vocab) });
const gSpec = (r) => ({ kind: 'mcq', unit: r.u, unitTitle: r.title, target: r.t, words: shuffle(uOf(r.u).vocab) });
// أسئلة الصور: من صور محك للكلمات التي لها صورة واضحة. المشتتات كلمات لا تتقارب صورها مع الصورة المعروضة
const PX = () => window.SG3PICS || { img: {}, w: {}, g: [] }; const pe = (w) => { const P = PX().w, h = (k) => Object.prototype.hasOwnProperty.call(P, k); return h(BK + ':' + w) ? P[BK + ':' + w] : h(w) ? P[w] : null; }; const picOf = (w) => { const P = PX(), e = pe(w); return e && P.img[e[0]] ? 'data:image/webp;base64,' + P.img[e[0]] : ''; };
const picI = (w, c = 'pi') => { const u = picOf(w); return u ? `<img class="${c}" src="${u}" alt="${/^pq/.test(c) ? 'صورة السؤال' : ''}">` : ''; }; const picQ = (w) => (pe(w) || [])[1] === 1;
const near = (a, b) => PX().g.some((z) => z.includes(a) && z.includes(b));
// المعنى بالعربية: من معاني الصفحة نفسها، والمشتتات كلمات أخرى لا تتقارب معانيها
const arTok = (w) => String(W[w][0]).replace(/[()،؟!]/g, ' ').split(/\s+/).map((t) => t.replace(/^(ال|بال|لل|ب|ي)(?=.{3})/, '').slice(0, 3)).filter((t) => t.length > 2);
function makeAr(specs, units) {
  return specs.map((x, i) => { const w = x.target, o = [w]; const clash = (a, b) => near(a, b) || arTok(a).some((t) => arTok(b).includes(t)); for (const z of [shuffle(units.flatMap((u) => u.vocab)), shuffle(US.flatMap((u) => u.vocab))]) for (const y of z) if (o.length < 4 && !o.includes(y) && !o.some((v) => clash(v, y)) && / /.test(y) === / /.test(w)) o.push(y); const k = shuffle(o); const rev = i % 2 === 1; return { t: 'w', s: rev ? `Which word means "${W[w][0]}"?` : `"${w}" means ____.`, o: rev ? k : k.map((y) => W[y][0]), a: k.indexOf(w), w, u: x.unit, m: 'ar' }; }).filter((q) => q.o.length === 4);
}
function makePics(specs, units) {
  const own = units.flatMap((u) => u.vocab).filter(picQ), all = US.flatMap((u) => u.vocab).filter(picQ);
  return specs.map((x) => { const w = x.target, o = [w]; for (const z of [shuffle(own), shuffle(all)]) for (const y of z) if (o.length < 4 && !o.some((v) => v === y || near(v, y))) o.push(y); const k = shuffle(o); return { t: 'w', s: 'Which word matches the picture?', o: k, a: k.indexOf(w), w, u: x.unit, m: 'pic' }; });
}
const baseOf = (() => { let M, at; return (o) => { if (at !== W) { at = W; M = new Map(Object.keys(W).map((w) => [w.toLowerCase(), w])); } const l = String(o || '').toLowerCase().trim(); const t = [l, l.replace(/ies$/, 'y'), l.replace(/ied$/, 'y'), l.replace(/es$/, ''), l.replace(/s$/, ''), l.replace(/ed$/, ''), l.replace(/d$/, ''), l.replace(/ing$/, ''), l.replace(/ing$/, 'e'), l.replace(/([a-z])\1(ed|ing)$/, '$1'), l + 's']; return M.get(t.find((x) => M.has(x))) || ''; }; })();
const arOf = (o) => { const b = baseOf(o); return b ? W[b][0] : ''; };
let SPARE = [];
// الشرط: «If Dana cuts her finger, she ____» تقبل puts وwill put معًا ما لم تحسم قرينة زمن
const ifAmb = (q) => { if (!/\bif\b/i.test(q.stem) || /\b(tomorrow|tonight|next|later|soon|always|every|usually|never|in \d{4}|this (?:evening|afternoon|weekend))\b/i.test(q.stem)) return false; const o = q.options.map((x) => String(x).toLowerCase().trim()); const w = o.map((x) => (/^(?:will|'ll|won't)\s+(?:not\s+)?(\w+)/.exec(x) || [])[1]).filter(Boolean); const st = (x) => x.replace(/^(?:don't|doesn't)\s+/, '').replace(/(ies|es|s|y)$/, ''); return w.some((v) => o.some((x) => !/^(will|'ll|won't)/.test(x) && /^(?:(?:don't|doesn't)\s+)?\w+$/.test(x) && !/(ing|ed)$/.test(x) && (st(x) === st(v) || (v === 'be' && /^(is|are|am)$/.test(x))) && [x, ...o.filter((y) => /^(will|'ll|won't)/.test(y))].includes(o[q.ans]))); };
// «asked me ____ I wanted» تقبل if وwhy وwhen معًا، و«has ____ finished» تقبل just وalready وnever معًا ما لم تُذكر قرينة
const repAmb = (q) => { const o = q.options.map((x) => String(x).toLowerCase().trim()), a = o[q.ans], n = (S) => o.filter((x) => S.includes(x)).length; const Q = ['if', 'whether', 'when', 'why', 'where', 'how'], J = ['just', 'already', 'never'];
  if (Q.includes(a) && n(Q) > 1 && /\b(ask|asks|asked|wonders?|wants? to know|know)\b[^.?!]*_{2,}/i.test(q.stem) && !/["“”?]|'[A-Z][^']*\?'/.test(q.stem)) return true;
  return J.includes(a) && n(J) > 1 && !/\b(ago|before|again|life|yet|so|because|but|now|minute|moment|first time|need)\b/i.test(q.stem); };
// «____ not» مع خيار فيه n't نفي مزدوج، و«My mother ____ the dishes» تقبل washes وwashed معًا بلا قرينة زمن
const negAmb = (q) => /_{2,} not\b/i.test(q.stem) && q.options.some((x) => /n't$/i.test(String(x).trim()));
const PASTI = { goes: 'went', eats: 'ate', takes: 'took', comes: 'came', gets: 'got', does: 'did', has: 'had', is: 'was', are: 'were', sees: 'saw', makes: 'made', buys: 'bought', wins: 'won', writes: 'wrote', drinks: 'drank', runs: 'ran', gives: 'gave', sleeps: 'slept', wears: 'wore', feeds: 'fed', rides: 'rode', reads: 'read', sets: 'set', speaks: 'spoke', drives: 'drove', finds: 'found', leaves: 'left', thinks: 'thought', teaches: 'taught', catches: 'caught', meets: 'met', tells: 'told', says: 'said', keeps: 'kept', pays: 'paid', sells: 'sold', sends: 'sent', spends: 'spent', builds: 'built', brings: 'brought', swims: 'swam', sings: 'sang', begins: 'began', breaks: 'broke', chooses: 'chose', flies: 'flew', draws: 'drew', grows: 'grew', knows: 'knew', loses: 'lost', feels: 'felt', stands: 'stood', cuts: 'cut', puts: 'put', hits: 'hit' };
const pstAmb = (q) => { const o = q.options.map((x) => String(x).toLowerCase().trim()), a = o[q.ans], ps = (v) => [PASTI[v], PASTI[v + 's'], PASTI[v + 'es'], v.replace(/ies$|y$/, 'ied'), v.replace(/es$|s$/, '') + 'ed', v.replace(/e?s$/, '') + 'd', v.replace(/s$/, '') + 'd'].filter(Boolean);
  const pl = /\b(?:I|you|we|they|\w+ and \w+|(?:my|the|his|her|our|their|your) \w+s|children|people)(?: (?:often|really))? _{2,}/i.test(q.stem), f1 = (v) => v.split(' ')[0], bs = (v, z) => pl && !/(s|ing|ed)$/.test(f1(v)) && v !== z && v.slice(f1(v).length) === z.slice(f1(z).length) && ps(f1(v)).includes(f1(z));
  if (!o.some((v) => v !== a && (bs(a, v) || bs(v, a) || (/s$/.test(a) && ps(a).includes(v)) || (/s$/.test(v) && ps(v).includes(a))))) return false;
  return !/\b(every|always|usually|often|sometimes|never|now|today|moment|yesterday|last|ago|in \d{4}|(?:when|while|before|after) (?:I|you|he|she|it|we|they)|once|twice|daily|weekly|on \w+days|weekends?|(?:was|were|did|went|is|are|do|does|has|have|said|says|asks?|tells?|if|because|but|than|by|who|which|that|where))\b/i.test(q.stem); };
// لا يُقبل سؤال منسوخ من مثال في الشرح
const isEx = (q) => { const z = (x) => x.toLowerCase().replace(/[^a-z' ]/g, '').split(' ').filter(Boolean), a = z(q.stem.replace(/_{2,}/, q.options[q.ans])), k = gk(q.unit, q.target); return !!k && G[k].e.some(([e]) => { const b = z(e); return b.length > 3 && b.filter((w) => a.includes(w)).length / Math.max(a.length, b.length) > 0.85; }); };
async function makeGrammar(o, p, units) {
  const st = me(); let R = RULES.filter((r) => (o.rule ? r.k === o.rule : o.rules ? o.rules.includes(r.k) : p.units.includes(r.u))).map((r) => ({ ...r, unit: r.u })); if (!R.length) return [];
  const n = o.ng + Math.max(3, Math.ceil(o.ng * 0.4)); let L = []; while (L.length < n) L = L.concat(spread(R, st.g, (r) => r.k, n - L.length)); const S = L.map(gSpec); const only = new Set(R.map((r) => r.t));
  const out = (await Promise.all(chunk(S, 12).map((c) => ectGram(c, units, {}, p)))).flat(); const seen = new Set();
  return out.filter((q) => !q.warn && q.stem && !ifAmb(q) && !repAmb(q) && !isEx(q) && !negAmb(q) && !pstAmb(q) && (!(o.rule || o.rules) || only.has(q.target)) && !seen.has(q.stem.toLowerCase()) && seen.add(q.stem.toLowerCase())).map((q) => ({ raw: q, t: 'g', s: q.stem, o: q.options, a: q.ans, k: gk(q.unit, q.target), u: q.unit }));
}
async function makeWords(o, p, units) {
  const st = me(); const all = o.words ? US.flatMap((u) => u.vocab.filter((w) => o.words.includes(w)).map((w) => wSpec(u, w))) : []; const pool = [...all, ...units.flatMap((u) => ECT_W(u).map((w) => wSpec(u, w)))].filter((x, i, A) => A.findIndex((y) => y.target === x.target) === i);
  const order = [...all, ...spread(pool.filter((x) => !o.words || !o.words.includes(x.target)), st.w, (x) => x.target, pool.length)].filter((x, i, A) => A.findIndex((y) => y.target === x.target) === i);
  const X = BKS[BK].mix.map((k) => Math.round(o.nw * k)); const nSp = X[3], nNot = BK === 'sg3' && o.nw >= 8 ? 1 : 0, nMe = X[2]; const take = (n, ok) => { const r = []; for (let i = 0; i < order.length && r.length < n;) if (ok(order[i].target)) r.push(order.splice(i, 1)[0]); else i++; return r; };
  const pc = [...makePics(take(X[0], picQ), units), ...makeAr(take(X[1], (w) => !/[!']/.test(w)), units)], nGap = o.nw - nSp - nNot - nMe - pc.length;
  const sp = take(nSp + 1, (w) => ectSpW(w) && ectMis(w).length > 3), mean = take(nMe + 1, (w) => /^[a-z]{5,}$/.test(w) && !/ly$/.test(w)), gap = take(nGap + 2, (w) => !/!/.test(w)), not = take(nNot, () => true);
  const [V, O] = await Promise.all([ectVocab([...gap, ...mean.map((x) => ({ ...x, sub: 'mean' })), ...not.map((x) => ({ ...x, sub: 'not' }))], units, {}, p), sp.length ? ectSpells(sp, ectSpT(sp.length), {}, p) : []]);
  const ok = V.filter((q) => !q.warn && q.stem && !ectDup(q.options)); const by = (s) => ok.filter((q) => (q.sub || '') === s); const so = O.filter((q) => !q.warn).slice(0, nSp);
  const main = [...by('').slice(0, nGap), ...by('mean').slice(0, nMe), ...by('not')]; const miss = o.nw - main.length - so.length - pc.length; if (miss > 0) main.push(...ok.filter((q) => !main.includes(q)).slice(0, miss));
  const W1 = (q) => ({ raw: q, t: 'w', s: q.stem, o: q.options, a: q.ans, w: q.target, u: q.unit, m: q.sub || 'gap' }); SPARE.push(...ok.filter((q) => !main.includes(q)).map(W1));
  return [...shuffle([...main.map(W1), ...pc]), ...so.map((q) => ({ t: 'w', s: q.stem, o: q.choices, a: q.ans, w: q.target, u: q.unit, m: q.ot === 'miss' ? 'miss' : 'sp', full: q.sentence }))];
}
async function build(o, onStep) {
  SPARE = []; FAST = true; try { return await build1(o, onStep); } finally { FAST = false; }
}
async function build1(o, onStep) {
  const units = US.filter((u) => o.units.includes(u.u)); const p = { grade: BK, term: o.units.some(t2) ? '2' : '1', diff: o.diff, units: o.units, tmpl: 'ect' };
  const [g, w] = await Promise.all([o.ng ? makeGrammar(o, p, units).then((x) => (onStep('g'), x)) : [], o.nw ? makeWords(o, p, units).then((x) => (onStep('w'), x)) : []]); SPARE.push(...g.splice(o.ng)); const l = [...g, ...w]; if (l.length < Math.min(3, o.ng + o.nw)) throw new Error('لم تكتمل الأسئلة هذه المرة. حاول مرة أخرى'); return l;
}
const okx = (x) => (typeof x.mk === 'boolean' ? x.mk : x.got === x.a); const ansT = (x) => x.o[x.a]; const fillT = (x) => (/_{2,}/.test(x.s) ? (() => { const P = String(ansT(x)).split(/\s*\/\s*/); let i = 0; return x.s.replace(/_{2,}/g, () => P[i++] ?? P[0]); })() : x.m === 'miss' || x.m === 'sp' ? x.full || x.w : ansT(x));
// مراجعة في الخلفية والطالب يختبر: كل سؤال يشك فيه المراجع يُستبدل بسؤال احتياطي سليم أو يُحذف ولا يُحسب. السؤال المعروض الآن لا يتغير
let RV = null;
async function review(Q, spare) {
  const p = { grade: Q.b || 'sg3', term: Q.units.some((u) => u > BKS[Q.b || 'sg3'].s) ? '2' : '1', diff: Q.diff, units: Q.units, tmpl: 'ect' }; const all = [...Q.l, ...spare]; const raw = (f) => all.filter((x) => x.raw && f(x)); const bad = new Set(); const ok = (e) => console.warn(e);
  const g = raw((x) => x.t === 'g'), w = raw((x) => x.m === 'gap'), m = raw((x) => x.m === 'mean'); RV = Q;
  await Promise.all([...chunk(g, 12).map((c) => grammarReview(c.map((x) => x.raw), p).then((R) => R.forEach((v, i) => { if (!v) bad.add(c[i]); }), ok)), ...chunk(w, 10).map((c) => enVocabBad(c.map((x) => x.raw), p).then((R) => R.forEach((i) => bad.add(c[i])), ok)),
    m.length ? ectSolve(m.map((x) => ({ h: '(English vocabulary, intermediate school. Choose the accurate dictionary answer. If no option is accurate, or two options are, pick must be "".)', stem: x.s, opts: x.o, a: ansT(x) })), p).then((R) => R.forEach((i) => bad.add(m[i])), ok) : 0]);
  if (RV === Q) RV = null; if (D.q !== Q || Q.done) return;
  const cur = Q.l[Q.i]; const sp = spare.filter((x) => !bad.has(x)); const out = [];
  for (const t of ['g', 'w']) { const z = Q.l.filter((x) => x.t === t); const keep = z.filter((x) => !bad.has(x) || x === cur); const add = sp.filter((x) => x.t === t).slice(0, z.length - keep.length); if (bad.has(cur) && cur.t === t) cur.dq = 1; out.push(...keep, ...add); }
  Q.l = out; Q.i = out.indexOf(cur); out.forEach((x) => { delete x.raw; }); save(); if (S.v === 'quiz') draw(); if (stu()) tick();
}
const NOEX = ['sp', 'miss', 'pic', 'ar'];
// شرح شخصي لكل خطأ: لماذا الجواب صحيح ولماذا لا يصح ما اختاره الطالب
async function explain(l, b = 'sg3') {
  const bad = l.filter((x) => !okx(x) && x.got !== x.a && !x.ai && !NOEX.includes(x.m)); const p = { grade: b, term: '1', diff: 'medium', units: [1] }; const SP = { kind: 'mcq', comp: 'kn', lesson: 'شرح', obj: 'شرح', lv: 'a', mk: 1 };
  await Promise.all(chunk(bad, 6).map(async (c) => {
    try {
      const r = await callSection('arabic_solve', c.map(() => SP), { grade: '', recent: [], solve: c.map((x) => { const R = x.t === 'g' ? G[x.k] : null; return `(سؤال لغة إنجليزية لطالب في الصف ${BKS[b].g}. الجواب الصحيح محسوم: «${ansT(x)}»، اكتبه كما هو في pick. ${x.got == null ? 'ترك الطالب السؤال بلا إجابة.' : `اختار الطالب «${x.o[x.got]}» وهو خطأ.`} المطلوب دائمًا أن تكتب في why شرحًا بالعربية الفصحى السهلة من جملتين أو ثلاث تخاطب به الطالب مباشرة: ما القرينة في هذه الجملة التي تدل على الجواب الصحيح${x.got == null ? '' : '، ولماذا لا يصح اختياره هو'}. لا تستخدم نداءً مثل «يا بني»، ولا تذكر كلمة «محسوم» ولا تكرر نص السؤال.${R ? ` القاعدة المعتمدة: ${R.t}: ${R.x}` : ''}) السؤال: ${x.s} — الخيارات: ${x.o.join(' | ')}`.slice(0, 1190); }) }, p);
      c.forEach((x, i) => { const v = (r.items || [])[i]; const y = v && norm(v.why).replace(/^(يا|أيها|عزيزي)( (بني|بنيّ|بنتي|ابني|طالب|الطالب|بطل|عزيزي))?\s*[،,]?\s*/, ''); if (y && y.length > 20 && y.length < 700 && /[\u0600-\u06ff]{3}/.test(y) && enSame(v.pick, ansT(x))) x.ai = y; });
    } catch { /* يبقى الشرح الثابت */ }
  }));
}

// ===== أدوات الواجهة =====
const app = document.getElementById('app'); const q1 = (s) => document.querySelector(s); let S = { v: 'home', u: 1, s: 'w', hide: 0, del: '', err: '', next: null, dr: {}, si: null, T: null };
const dt = (t) => new Date(t).toLocaleDateString('ar-SA-u-nu-latn-ca-gregory', { day: 'numeric', month: 'short' });
const opt = () => { const o = D.opt || (D.opt = { kind: 'b', units: [], n: 20, diff: BKS[BK].df, now: true }); if (!o.units.length) o.units = US.filter((u) => t2(u.u) === (D.term === 2)).map((u) => u.u); return o; };
const NS = { w: [10, 18], g: [10, 18], get b() { return [10, 20, BK === 'sg3' ? 36 : 30]; } };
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
const ruleCard = (k, open) => { const g = G[k]; return `<article class="card" id="r${k.replace('.', '-')}"><h2>${mix(g.t)}</h2><p class="en f">${esc(g.f)}</p><p>${mix(g.x)}</p>${g.c ? `<p style="margin-top:8px"><b>قرينة تساعدك:</b> ${mix(g.c)}</p>` : ''}${g.m ? `<p class="bad" style="margin-top:8px">${mix(g.m)}</p>` : ''}<div style="margin-top:10px">${g.e.map(([e, r, h], i) => `${h ? `<p class="fc">${mix(h)}</p>` : ''}<div class="x${h ? ' x0' : ''}">${sp(e)}<div><p class="en"><b>${esc(e)}</b></p><p class="mute">${esc(r)}</p></div></div>`).join('')}</div>${open ? '' : `<button class="b" style="margin-top:12px" data-a="drill" data-k="${k}">تدرب على هذه القاعدة</button>`}</article>`; };
const uStat = (u) => { const z = uOf(u); const a = RULES.filter((x) => x.u === u).map((x) => x.k), s = me(); let n = 0, k = 0; [[s.g, a], [s.w, z.vocab]].forEach(([m, L]) => L.forEach((x) => { if (m[x]) { n += m[x].n; k += m[x].ok; } })); return n ? Math.round(k / n * 100) : null; };
const weakOf = (s) => ({ g: Object.keys(s.g).filter((k) => s.g[k].bad && RULES.some((z) => z.k === k)), w: Object.keys(s.w).filter((k) => s.w[k].bad && inBook(k)) });

// ===== الشاشات =====
const V = {
  home() {
    const wk = weakOf(me()); const nw = wk.g.length + wk.w.length;
    return `${S.bad || ENDED ? `<p class="w bad" role="alert" style="padding-block:12px">${esc(S.bad || MSG.ended)}</p>` : ''}<section class="hero"><div class="w"><h1>مراجعة ${BKS[BK].n}</h1><p>راجع الكلمات والقواعد، ثم اطلب اختبارًا جديدًا يكتبه لك الذكاء الاصطناعي.</p><div class="row gen" style="margin-top:14px">${D.q && !D.q.done ? '<button class="b cta" data-a="resume">أكمل اختبارك</button>' : ''}</div><div class="gen"><h2 style="margin-top:6px">اضغط لتبدأ الاختبار الآن</h2><div class="one">${['w', 'g', 'b'].map((k) => `<button class="b" data-a="one" data-v="${k}">${KIND[k]}</button>`).join('')}</div><button class="opts" data-a="make">خيارات أخرى: الوحدات وعدد الأسئلة والمستوى</button></div>
<div class="chips" style="margin-top:20px">${[1, 2].map((t) => press('term', t, D.term === t, t === 1 ? 'الفصل الأول' : 'الفصل الثاني')).join('')}</div>
<div class="path p6">${US.filter((u) => t2(u.u) === (D.term === 2)).map((u) => { const t = uStat(u.u); return `<button data-a="unit" data-u="${u.u}"><i>${un(u.u)[1]}</i><b>${un(u.u)[0]}</b><small class="en" style="text-align:center">${u.u ? 'Unit ' + u.u : 'Welcome'}</small><div class="bar"><u style="width:${t || 0}%"></u></div><small>${t === null ? 'لم يبدأ' : 'إتقان ' + t + '%'}</small></button>`; }).join('')}</div></div>
<svg class="dune" viewBox="0 0 1000 110" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60Q180 5 400 55T760 45T1000 30V110H0Z" fill="#f08a24"/><path d="M0 85Q250 40 520 82T1000 62V110H0Z" fill="#c92f45"/></svg></section>
<div class="w gen">${D.cur ? `<div class="card"><h2>${esc(D.cur)}</h2><p>${nw ? `عليك مراجعة ${nw === 1 ? 'نقطة واحدة' : nw === 2 ? 'نقطتين' : nw < 11 ? nw + ' نقاط' : nw + ' نقطة'} أخطأت فيها.` : me().log.length ? 'لا توجد أخطاء تنتظر المراجعة.' : 'لم تبدأ أي اختبار بعد.'}</p>${nw ? '<button class="b" style="margin-top:12px" data-a="weak">اختبار على أخطائي</button>' : ''}</div>` : `<div class="card"><h2>من الطالب؟</h2><p class="mute">أضف الاسم لتُحفظ الدرجات ونقاط المراجعة.</p><div class="row" style="margin-top:12px">${nameF()}</div></div>`}</div>${ROLE === 'r' || ENDED ? '' : `<div class="w">${joinH()}</div>`}`;
  },
  unit() {
    const u = uOf(S.u) || US[0]; const s = S.s; const h = s === 'w' ? `<div class="row" style="margin-top:14px"><button class="b" data-a="all">استمع إلى الكل</button><button class="g" data-a="stop">إيقاف</button><button class="g" data-a="hide" aria-pressed="${!!S.hide}">${S.hide ? 'إظهار المعاني' : 'إخفاء المعاني'}</button></div>${synth ? '' : '<p class="card">النطق غير متاح في هذا المتصفح. افتح الصفحة في Chrome أو Safari.</p>'}<div class="voc ${S.hide ? 'hide' : ''}">${u.vocab.map((w, i) => `<button class="v" id="w${i}" data-a="say" data-t="${esc(w)}"><span class="spk">${ICO}</span><span class="en"><small class="no">${nOf(u.u, i)}</small> ${esc(w)}</span><span class="ar">${W[w][0]}</span><em>${picI(w) || W[w][1] || ''}</em></button>`).join('')}</div>` : RULES.filter((x) => x.u === u.u).map((x) => ruleCard(x.k)).join('');
    return `<header class="uh"><div class="w"><i>${un(u.u)[1]}</i><div><p>${BKS[BK].g}${u.u ? '، الوحدة ' + u.u : ''}</p><h1>${un(u.u)[0]}</h1><p class="en" style="text-align:right">${esc(u.title)}</p></div></div></header><div class="w"><div class="tabs">${[['w', 'الكلمات', u.vocab.length + ' كلمة'], ['g', 'شرح القواعد', u.grammar.length + ' قواعد']].map(([k, t, c]) => `<button data-a="tab" data-v="${k}" class="${s === k ? 'on' : ''}" aria-current="${s === k}">${t}<small>${c}</small></button>`).join('')}</div>${h}
<section class="go"><h2>اختبر نفسك في هذه الوحدة</h2><p>10 أسئلة جديدة في كل مرة.</p><div class="row">${['w', 'g', 'b'].map((k) => `<button class="b" data-a="quick" data-v="${k}">${KIND[k]}</button>`).join('')}</div></section></div>`;
  },
  make() {
    const o = opt(); const T = D.term === 2; return `<header class="uh"><div class="w"><div><h1>اختبار جديد</h1><p>اختر ما تريد، وسيكتب الذكاء الاصطناعي أسئلة جديدة من المنهج.</p></div></div></header><div class="w"><div class="card">
<div class="fl"><h3>نوع الاختبار</h3><div class="pick3">${press('kind', 'w', o.kind === 'w', 'الكلمات<small>معانٍ وجمل وإملاء</small>')}${press('kind', 'g', o.kind === 'g', 'القواعد<small>اختيار من أربعة</small>')}${press('kind', 'b', o.kind === 'b', 'الاثنان معًا<small>كاختبار المدرسة</small>')}</div></div>
<div class="fl"><h3>الوحدات</h3><div class="chips">${[1, 2].map((t) => press('term', t, D.term === t, t === 1 ? 'الفصل الأول' : 'الفصل الثاني')).join('')}</div><div class="chips">${US.filter((u) => t2(u.u) === T).map((u) => press('un', u.u, o.units.includes(u.u), (u.u ? u.u + '. ' : '') + un(u.u)[0])).join('')}</div></div>
<div class="fl"><h3>عدد الأسئلة</h3><div class="chips">${NS[o.kind].map((n) => press('n', n, o.n === n, n === 36 ? '36 (كالاختبار المركزي)' : n)).join('')}</div></div>
<div class="fl"><h3>المستوى</h3><div class="chips">${DIFF().map(([k, t]) => press('df', k, o.diff === k, t)).join('')}</div></div>
<div class="fl"><h3>التصحيح</h3><div class="chips">${press('now', 1, o.now, 'بعد كل سؤال')}${press('now', '', !o.now, 'في نهاية الاختبار')}</div></div>
<button class="b cta" style="margin-top:24px" data-a="start">ابدأ الاختبار</button><p class="bad" role="alert" style="margin-top:10px">${esc(S.err)}</p></div></div>`;
  },
  login() { return `<div class="w"><div class="card" style="margin-top:30px"><h2 style="text-align:center">تأكيد الحذف</h2><p style="text-align:center">الحذف نهائي، ولا يتم إلا بحساب المالك في محك.</p><form class="lg" id="lf"><label>البريد أو اسم المستخدم<input id="lu" dir="ltr" autocomplete="username" autocapitalize="off" required></label><label>كلمة المرور<input id="lp" type="password" dir="ltr" autocomplete="current-password" required></label><button class="b cta" id="lb">احذف</button><button class="g" type="button" data-a="rec">إلغاء</button><p class="bad" id="le" role="alert">${esc(S.err)}</p></form></div></div>`; },
  lock() { return `<div class="w"><div class="card" style="text-align:center;margin-top:30px"><h2>${ENDED ? 'انتهت فترة الاختبارات' : 'الاختبارات تفتح من رابط خاص'}</h2><p>${ENDED ? 'ما زال بإمكانك مراجعة الكلمات وشرح القواعد.' : 'افتح الصفحة من الرابط الذي وصلك. الكلمات وشرح القواعد متاحة للجميع.'}</p><button class="b" style="margin-top:14px" data-a="home">راجع الكلمات والقواعد</button></div></div>`; },
  live() {
    const leave = '<button class="g" data-a="leave" style="margin-top:12px">خروج من الغرفة</button>'; const T = S.T; if (!T) return `<div class="w"><div class="card" style="text-align:center;margin-top:30px" role="status"><h2>${RM ? 'أنت في الغرفة ' + code3(RM.code) : 'لا يوجد اختبار الآن'}</h2><p>عندما يبدأ الطالب اختبارًا سيظهر هنا تلقائيًا. اترك هذه الصفحة مفتوحة.</p>${RM ? leave : ''}<p class="bad" role="alert">${esc(S.err)}</p></div></div>`;
    const l = T.l, cur = Math.min(T.st.i || 0, l.length - 1), i = S.si == null ? cur : S.si, n = l.filter((x) => x.got !== undefined).length, k = l.filter((x) => x.got !== undefined && okx(x)).length, auto = T.sv.auto !== false;
    return `<div class="w" style="max-width:760px">${RM ? `<div class="row" style="margin-top:14px"><span>الغرفة ${code3(RM.code)}</span><span style="margin-inline-start:auto"></span>${leave.replace('margin-top:12px', '')}</div>` : ''}<div class="row" style="margin-top:16px"><h2>${esc(T.student || 'الطالب')}</h2><span class="${T.on ? 'good' : 'mute'}">${T.done ? 'أنهى الاختبار' : T.on ? 'متصل الآن' : 'غير متصل'}</span><span style="margin-inline-start:auto"><b>${k} صحيحة</b> من ${n} أجاب عنها</span></div>
${T.done ? '' : `<div class="chips">${press('auto', '', !auto, 'أصحح بنفسي')}${press('auto', '1', auto, 'تصحيح البرنامج')}</div><p class="mute">${auto ? 'تظهر النتيجة للطالب فورًا، ويمكنك تعديلها.' : 'لا تظهر النتيجة للطالب حتى تضغط صح أو خطأ.'}</p>`}
<div class="nums">${l.map((x, j) => `<button data-a="si" data-v="${j}" aria-pressed="${j === i}" aria-label="السؤال ${j + 1}" class="${x.got === undefined ? '' : okx(x) ? 'y' : 'n'}${j === cur && !T.done ? ' c' : ''}">${j + 1}</button>`).join('')}</div>
${S.si != null && S.si !== cur && !T.done ? `<div class="row" style="margin-top:10px"><button class="b" data-a="cmd" data-i="${i}" data-v="go">انقل الطالب إلى السؤال ${i + 1}</button><button class="g" data-a="follow">ارجع إلى سؤاله الآن</button></div>` : ''}${supCard(T, i)}
${T.done ? '' : `<div class="card"><h3>التحكم في الاختبار</h3><div class="row" style="margin-top:10px"><button class="g" data-a="cmd" data-v="prev">السؤال السابق</button><button class="g" data-a="cmd" data-v="next">السؤال التالي</button><button class="g" data-a="cmd" data-v="finish" style="color:var(--pop)">${S.del === 'fin' ? 'اضغط مرة أخرى للإنهاء' : 'إنهاء الاختبار'}</button></div></div>`}<p class="bad" role="alert">${esc(S.err)}</p></div>`;
  },
  rec() {
    const L = S.L; return `<header class="uh"><div class="w"><div><h1>سجل الاختبارات</h1><p>الاختبارات المحفوظة في السحابة بأسئلتها وإجاباتها وتصحيحها.</p></div></div></header><div class="w">${!L ? `<p class="card" role="status">${S.err ? esc(S.err) : 'جارٍ التحميل…'}</p>` : !L.length ? '<p class="card">لا توجد اختبارات محفوظة بعد.</p>' : `<div class="card">${L.map((x) => `<div class="rv row"><button class="g" data-a="old" data-v="${x.id}">عرض</button><div><b>${esc(x.student || 'الطالب')}: ${x.ok} من ${x.n}</b><p class="mute">${dtt(x.t)} • ${KIND[x.k] || ''} • ${x.u.length > 5 ? 'الوحدات ' + x.u[0] + ' إلى ' + x.u[x.u.length - 1] : 'الوحدات ' + x.u.join('، ')}${x.done ? '' : ' • لم يكتمل'}</p></div>${sup() ? `<button class="g" style="margin-inline-start:auto;color:var(--pop)" data-a="rm" data-v="${x.id}">${S.del === x.id ? 'تأكيد الحذف' : 'حذف'}</button>` : ''}</div>`).join('')}</div>${sup() ? `<div class="row" style="margin-top:14px"><button class="b" data-a="csvall">تنزيل السجل كاملًا</button>${`<button class="g" style="color:var(--pop)" data-a="rm" data-v="all">${S.del === 'all' ? 'اضغط مرة أخرى لحذف كل الاختبارات نهائيًا' : 'حذف السجل كله'}</button>`}</div>` : ''}<p class="bad" role="alert">${esc(S.err)}</p>`}</div>`;
  },
  old() {
    const T = S.O; return `<div class="w" style="max-width:760px"><button class="g" style="margin-top:16px" data-a="rec">رجوع إلى السجل</button>${!T ? `<p class="card">${S.err ? esc(S.err) : 'جارٍ التحميل…'}</p>` : `<div class="card"><h2>${esc(T.student || 'الطالب')}: ${T.l.filter(okx).length} من ${T.l.length}</h2><p class="mute">${dtt(Date.parse(T.started_at))} • ${KIND[T.kind] || ''}</p></div>${T.l.map((x, i) => (sup() ? supCard(T, i) : `<div class="card">${x.m === 'pic' ? picI(x.w, 'pq sm') : ''}<p class="en" style="font-weight:700;font-size:19px">${i + 1}. ${esc(x.s.replace(/_{2,}/g, '______'))}</p><p>${x.got === undefined ? 'تركته بلا إجابة' : 'إجابتك: ' + en(x.o[x.got])}</p><p class="${okx(x) ? 'good' : 'bad'}">${verdict(x)}</p>${noteH(x)}${okx(x) ? '' : fb(x)}</div>`)).join('')}`}<p class="bad" role="alert">${T ? esc(S.err) : ''}</p></div>`;
  },
  busy() { const o = S.o; const st = S.st; return `<div class="w"><div class="card" style="text-align:center;margin-top:30px" role="status"><div class="spin"></div><h2>يكتب الذكاء الاصطناعي أسئلتك</h2><p class="mute">يبدأ الاختبار خلال ثوانٍ.</p><div class="steps">${o.ng ? `<p class="${st.g ? 'ok' : ''}">أسئلة القواعد</p>` : ''}${o.nw ? `<p class="${st.w ? 'ok' : ''}">أسئلة الكلمات</p>` : ''}</div><button class="g" style="margin-top:18px" data-a="cancel">إلغاء</button></div></div>`; },
  quiz() {
    const Q = D.q; const x = Q.l[Q.i]; const an = Q.now && x.got !== undefined; const wt = an && waiting(Q, x); const d = an && !wt; const last = Q.i + 1 === Q.l.length; const lab = x.t === 'g' ? 'قواعد' : x.m === 'sp' || x.m === 'miss' ? 'إملاء' : x.m === 'pic' ? 'صورة' : 'كلمات';
    return `<div class="w" style="max-width:720px"><div class="row" style="margin-top:16px"><b>السؤال ${Q.i + 1} من ${Q.l.length}</b><span class="mute">${lab}</span>${Q.now ? `<span style="margin-inline-start:auto">الدرجة: ${Q.l.filter((y) => okx(y) && !(y === x && wt)).length}</span>` : '<span style="margin-inline-start:auto"></span>'}<button class="g" data-a="home">خروج</button></div>${roomH(Q)}<div class="nums">${Q.l.map((y, j) => `<button data-a="jump" data-v="${j}" aria-pressed="${j === Q.i}" aria-label="السؤال ${j + 1}" class="${y.got === undefined ? '' : !Q.now || waiting(Q, y) ? 'a' : okx(y) ? 'y' : 'n'}">${j + 1}</button>`).join('')}</div>
${x.dq ? '<p class="mute" style="margin-top:8px">تنبيه: قد يصح في هذا السؤال أكثر من خيار.</p>' : ''}<div class="card">${x.m === 'pic' ? picI(x.w, 'pq') : ''}<p class="q en" style="text-align:center">${esc(x.s.replace(/_{2,}/g, '______'))}</p><div class="opt" dir="ltr">${x.o.map((t, j) => `<button data-a="an" data-n="${j}" ${an ? 'disabled' : ''} aria-pressed="${!d && x.got === j}" class="${d ? (j === x.a ? 'y' : j === x.got ? 'n' : '') : ''}">${esc(t)}</button>`).join('')}</div>
${wt ? '<p role="status" style="margin-top:14px"><b>وصلت إجابتك إلى المشرف، وسيصححها الآن.</b></p>' : ''}${d ? `<p role="status" style="margin-top:14px" class="${okx(x) ? 'good' : 'bad'}">${verdict(x)}</p>${noteH(x)}${fb(x)}` : noteH(x)}
<div class="row" style="margin-top:18px">${!Q.now && Q.i ? '<button class="g" data-a="prev">السابق</button>' : ''}<button class="b" id="nx" style="margin-inline-start:auto" data-a="next" ${Q.now && !an ? 'disabled' : ''}>${last ? 'عرض النتيجة' : 'السؤال التالي'}</button></div><p class="bad" role="alert">${esc(S.err)}</p></div></div>`;
  },
  done() {
    const Q = D.q; const l = Q.l, k = l.filter(okx).length, m = l.length, r = k / m; const bad = l.filter((x) => !okx(x)); const part = (t, n) => { const z = l.filter((x) => x.t === t); return z.length ? `<span>${n}</span><div class="bar"><u style="width:${z.filter(okx).length / z.length * 100}%"></u></div><span>${z.filter(okx).length} من ${z.length}</span>` : ''; };
    const rk = [...new Set(bad.filter((x) => x.t === 'g').map((x) => x.k))], wk = [...new Set(bad.filter((x) => x.t === 'w').map((x) => x.w))];
    return `<div class="w"><div class="card" style="text-align:center;margin-top:20px" role="status"><h2>${r === 1 ? 'ممتاز! إجاباتك كلها صحيحة' : r >= 0.8 ? 'أحسنت! بقي القليل' : r >= 0.5 ? 'جيد، راجع الأخطاء ثم أعد المحاولة' : 'ابدأ بمراجعة الشرح أدناه'}</h2><p class="big">${k} <span style="font-size:28px">من ${m}</span></p><div class="det" style="max-width:460px;margin:10px auto">${part('g', 'القواعد')}${part('w', 'الكلمات')}</div><p class="mute">${D.cur ? 'حُفظت النتيجة باسم ' + esc(D.cur) + (ROLE === 's' ? (S.syn ? '، وفي السجل السحابي' : '، وستُرفع إلى السجل السحابي') : '') : 'أضف اسمًا في صفحة الدرجات لتُحفظ نتائجك القادمة.'}</p><div class="row" style="justify-content:center;margin-top:14px">${bad.length ? '<button class="b" data-a="again">اختبار جديد على أخطائي</button>' : ''}<button class="${bad.length ? 'g' : 'b'}" data-a="make">اختبار آخر</button></div><p class="bad" role="alert">${esc(S.err)}</p></div>
${rk.length || wk.length ? `<div class="card"><h2>ما تحتاج إلى مراجعته</h2>${rk.length ? `<h3 style="margin-top:12px">القواعد</h3><div class="chips">${rk.map((x) => `<button data-a="rule" data-k="${x}">${mix(G[x].t)}</button>`).join('')}</div>` : ''}${wk.length ? `<h3 style="margin-top:14px">الكلمات</h3><div class="voc">${wk.map((w) => `<button class="v" data-a="say" data-t="${esc(w)}"><span class="spk">${ICO}</span><span class="en">${esc(w)}</span><span>${W[w][0]}</span><em>${picI(w) || W[w][1] || ''}</em></button>`).join('')}</div>` : ''}</div>` : ''}
${bad.length ? `<div class="card"><h2>شرح أخطائك</h2>${S.ex ? '<p class="mute" role="status">يكتب الذكاء الاصطناعي شرحًا لكل خطأ…</p>' : ''}${bad.map((x) => `<div class="rv">${x.m === 'pic' ? picI(x.w, 'pq sm') : ''}<p class="en" style="font-weight:700;font-size:19px">${esc(x.s.replace(/_{2,}/g, '______'))}</p><p style="margin-top:6px"><span class="bad">${x.got == null ? 'تركته بلا إجابة' : 'إجابتك: ' + en(x.o[x.got])}</span></p><p><span class="good">الصحيح: ${en(ansT(x))}</span></p>${x.got === x.a ? '<p>عدّها المشرف خطأ.</p>' : ''}${noteH(x)}${x.ai ? `<div class="fb ai"><p>${mix(x.ai)}</p></div>` : ''}${fb(x, 1)}</div>`).join('')}</div>` : ''}
${l.length > bad.length ? `<details class="card"><summary style="min-height:44px;padding-top:8px;cursor:pointer;font-weight:700">إجاباتك الصحيحة (${l.length - bad.length})</summary>${l.filter(okx).map((x) => `<div class="rv">${say1(x.m === 'ar' ? x.w : fillT(x))}<p class="mute">${x.t === 'g' ? mix(G[x.k].t) : en(x.w) + ': ' + W[x.w][0]}</p>${noteH(x)}</div>`).join('')}</details>` : ''}</div>`;
  },
  rule() { return `<div class="w"><button class="g" style="margin-top:16px" data-a="back">رجوع</button>${ruleCard(S.k)}</div>`; },
  grades() {
    const N = Object.keys(D.st); const c = has(D.cur) ? D.st[D.cur] : null; const wk = c ? weakOf(c) : null; const avg = (s) => { let a = 0, b = 0; s.log.forEach((x) => { a += x.ok; b += x.n; }); return b ? Math.round(a / b * 100) + '%' : '-'; };
    return `<header class="uh"><div class="w"><div><h1>سجل الدرجات</h1><p>نتائج كل اختبار ونقاط الضعف التي ظهرت فيه.</p></div></div></header><div class="w">${ROLE === 's' ? '<div class="card"><h2>الاختبارات السابقة</h2><p class="mute">افتح أي اختبار أنهيته وشاهد تصحيحه وملاحظات المشرف.</p><button class="b" style="margin-top:12px" data-a="rec">فتح السجل</button></div>' : ''}<div class="card"><h2>إضافة طالب</h2><div class="row" style="margin-top:10px">${nameF()}</div></div>
${N.length ? `<div class="card"><div class="scroll"><table><thead><tr><th class="name">الطالب</th><th>الاختبارات</th><th>المتوسط</th><th>آخر نتيجة</th></tr></thead><tbody>${N.map((n) => { const s = D.st[n], z = s.log[0]; return `<tr><td class="name"><button data-a="pickst" data-t="${esc(n)}"${n === D.cur ? ' aria-current="true"' : ''}>${esc(n)}</button></td><td>${s.log.length}</td><td>${avg(s)}</td><td>${z ? z.ok + ' من ' + z.n : '-'}</td></tr>`; }).join('')}</tbody></table></div><p class="mute" style="margin-top:8px">اضغط على الاسم لتُحفظ النتائج له وتظهر تفاصيله.</p></div>` : ''}
${c ? `<div class="card"><h2>${esc(D.cur)}</h2>${c.log.length ? `<div class="scroll"><table><thead><tr><th>التاريخ</th><th>الاختبار</th><th>الوحدات</th><th>الدرجة</th></tr></thead><tbody>${c.log.slice(0, 20).map((x) => `<tr><td>${dt(x.t)}</td><td>${KIND[x.k]}</td><td>${x.u.length > 5 ? x.u[0] + ' إلى ' + x.u[x.u.length - 1] : x.u.join('، ')}</td><td><b>${x.ok} من ${x.n}</b></td></tr>`).join('')}</tbody></table></div><div class="row" style="margin-top:12px"><button class="b" data-a="csv">تنزيل لبرنامج Excel</button></div>` : '<p class="mute">لا توجد اختبارات بعد.</p>'}
${wk.g.length || wk.w.length ? `<h3 style="margin-top:18px">تحتاج إلى مراجعة</h3><div class="chips">${wk.g.map((k) => `<button data-a="rule" data-k="${k}">${mix(G[k].t)}</button>`).join('')}</div><p style="margin-top:10px">${wk.w.map((w) => en(w) + ' (' + W[w][0] + ')').join(' • ')}</p><button class="b" style="margin-top:12px" data-a="weak">اختبار على الأخطاء</button>` : ''}
<button class="g" style="margin-top:20px;color:var(--pop);display:block" data-a="del">${S.del === D.cur ? 'اضغط مرة أخرى لتأكيد الحذف' : 'حذف الطالب ودرجاته'}</button></div>` : ''}
</div>`;
  },
};
const dtt = (t) => new Date(t).toLocaleString('ar-SA-u-nu-latn-ca-gregory', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const waiting = (Q, x) => stu() && Q.now && !Q.done && Q.on && !Q.auto && x.got !== undefined && typeof x.mk !== 'boolean';
const verdict = (x) => (typeof x.mk === 'boolean' && x.mk !== (x.got === x.a) ? (x.mk ? 'عدّها المشرف صحيحة. الجواب الأصلي: ' + en(ansT(x)) : 'عدّها المشرف خطأ') : okx(x) ? 'إجابة صحيحة' : 'الصحيح: ' + en(ansT(x)));
const noteH = (x) => (x.note ? `<div class="fb nt"><p><b>ملاحظة المشرف:</b> ${mix(x.note)}</p></div>` : '');
const code3 = (c) => `<b class="code" dir="ltr">${c.slice(0, 3)} ${c.slice(3)}</b>`;
const roomH = (Q) => (Q.room ? `<div class="room"><div><small>رمز الغرفة</small>${code3(Q.room)}</div><p>${Q.on ? '<b class="good">يشاهدك الآن مشرف من جهاز آخر</b>' : 'من يكتب هذا الرمز في جهازه يشاهد إجاباتك مباشرة ويتنقل معك.'}</p><button class="b" data-a="share">${S.shr || 'مشاركة'}</button></div>` : '');
const joinH = () => `<form class="card" id="jf"><h2>دخول غرفة اختبار</h2><p class="mute">اكتب الرمز الظاهر في جهاز الطالب لتشاهد إجاباته مباشرة وتتنقل معه.</p><div class="row" style="margin-top:12px"><input id="jc" inputmode="numeric" autocomplete="off" maxlength="9" placeholder="6 أرقام" aria-label="رمز الغرفة" dir="ltr" style="max-width:170px;text-align:center"><button class="b">دخول</button></div><p class="bad" role="alert">${esc(S.je || '')}</p></form>`;
// بطاقة السؤال عند المشرف: الجواب الصحيح والقاعدة والتصحيح والملاحظة
function supCard(T, i) {
  const x = T.l[i]; const a = x.got !== undefined; const dr = S.dr[T.id + i]; const g = x.t === 'g' ? G[x.k] : null;
  return `<div class="card"><p class="mute">السؤال ${i + 1}${g ? ' • ' + mix(g.t) : ' • ' + en(x.w) + ': ' + W[x.w][0]}</p>${x.m === 'pic' ? picI(x.w, 'pq') : ''}<p class="q en" style="text-align:center">${esc(x.s.replace(/_{2,}/g, '______'))}</p><div class="opt ro" dir="ltr">${x.o.map((t, j) => `<span class="${j === x.a ? 'y' : j === x.got ? 'n' : ''}">${esc(t)}${j === x.got ? ' <small dir="rtl">(اختياره)</small>' : ''}</span>`).join('')}</div>
${a ? `<p style="margin-top:14px">${typeof x.mk === 'boolean' ? `صححتها: <b class="${x.mk ? 'good' : 'bad'}">${x.mk ? 'صحيحة' : 'خطأ'}</b>` : `البرنامج يقترح: <b class="${x.got === x.a ? 'good' : 'bad'}">${x.got === x.a ? 'صحيحة' : 'خطأ'}</b>`}</p><div class="row" style="margin-top:8px"><button class="b" style="background:var(--ok);color:light-dark(#fff,#0c1f18)" data-a="mk" data-i="${i}" data-v="1">صح</button><button class="b" style="background:#c92f45;color:#fff" data-a="mk" data-i="${i}" data-v="">خطأ</button>${!T.done && S.v === 'live' ? `<button class="g" data-a="cmd" data-i="${i}" data-v="retry">أعد له المحاولة</button>` : ''}</div>` : `<p class="mute" style="margin-top:14px">${T.done ? 'تركه بلا إجابة' : 'لم يجب بعد'}</p>`}
${g ? `<p style="margin-top:12px">${mix(g.x)}</p>` : ''}<div class="row" style="margin-top:14px"><input id="nt${i}" data-nt="${T.id + i}" maxlength="300" placeholder="اكتب ملاحظة تظهر عنده" aria-label="ملاحظة على السؤال ${i + 1}" value="${esc(dr == null ? x.note || '' : dr)}" autocomplete="off" style="flex:1 1 200px;max-width:none"><button class="g" data-a="nt" data-i="${i}">${x.note && (dr == null || dr === x.note) ? 'أُرسلت' : 'إرسال'}</button></div></div>`;
}
// التغذية الراجعة الفورية: القاعدة أو معاني الخيارات
function fb(x, full) {
  if (x.t === 'g') { const g = G[x.k]; return `<div class="fb">${say1(fillT(x))}<p><b>${mix(g.t)}</b></p><p class="en f">${esc(g.f)}</p><p>${mix(g.x)}</p>${g.c ? `<p>${mix(g.c)}</p>` : ''}${full ? `<button class="g" style="background:var(--card);margin-top:8px" data-a="drill" data-k="${x.k}">تدرب على هذه القاعدة</button>` : ''}</div>`; }
  if (x.m === 'sp' || x.m === 'miss') return `<div class="fb">${say1(x.w)}<p>المعنى: ${W[x.w][0]}</p>${x.full ? `<p class="en">${esc(x.full)}</p>` : ''}</div>`;
  const gl = x.o.map((o) => [o, arOf(o)]).filter((z) => z[1]); return `<div class="fb">${x.m === 'pic' ? '' : picI(x.w, 'pf')}${/_{2,}/.test(x.s) ? say1(x.m === 'mean' || x.m === 'ar' ? x.w : fillT(x)) : say1(x.w)}${gl.length ? `<p><b>معاني الخيارات</b></p><div class="gl">${gl.map(([o, a]) => `<div>${en(o)}<span>${a}</span></div>`).join('')}</div>` : `<p>معنى ${en(x.w)}: ${W[x.w][0]}</p>`}</div>`;
}
const draw = (top) => {
  const f = document.activeElement; const k = f && f.tagName === 'INPUT' && f.id && !top ? [f.id, f.value, f.type === 'text' ? f.selectionStart : null] : null; app.innerHTML = V[S.v]();
  if (k) { const e = document.getElementById(k[0]); if (e) { e.value = k[1]; e.focus({ preventScroll: true }); if (k[2] != null) e.setSelectionRange(k[2], k[2]); } }
  document.body.dataset.r = ROLE || 'n'; q1('#bk').innerHTML = Object.keys(BKS).map((b) => press('book', b, b === BK, BKS[b].g.replace(/ال(?=[^ ]{4})/g, ''))).join(''); q1('#who').textContent = D.cur || 'أضف طالبًا'; [['home'], ['make'], ['grades'], ['live'], ['rec', 'old']].forEach((v) => { q1('#n-' + v[0]).className = v.includes(S.v) ? 'on' : ''; }); if (top) scrollTo(0, 0);
};
const go = (v) => { S.v = v; S.err = ''; S.del = ''; draw(1); };

// ===== سير الاختبار =====
async function start(o) {
  if (!canGen()) { go('lock'); return; } const my = ++CANCEL; S.o = o; S.st = {}; const from = S.v === 'busy' || S.v === 'lock' ? 'make' : S.v; go('busy');
  try {
    const tk = await gate('ticket', { prev: D.tk }); TICKET = D.tk = tk.t;
    const l = await build(o, (k) => { if (my !== CANCEL) return; S.st[k] = 1; if (S.v === 'busy') draw(); }); if (my !== CANCEL) return;
    if (D.q && D.q.cid && stu() && lastSent.get(D.q) !== stOf(D.q)) D.out = [...(D.out || []), D.q].slice(-5);
    D.q = { b: BK, cid: ROLE === 's' || tk.room ? uuid() : '', room: tk.room || '', tk: TICKET,  i: 0, now: o.now, kind: o.kind, units: o.rule || o.rules || o.words ? [...new Set(l.map((x) => x.u))].sort((a, b) => a - b) : o.units, diff: o.diff, l }; const s = me(); s.seen = [...l.map((x) => x.s), ...(s.seen || [])].slice(0, 120); save(); go('quiz'); review(D.q, SPARE).catch((e) => console.warn(e)).finally(() => { RV = null; if (stu()) tick(); });
  } catch (e) { if (my !== CANCEL) return; S.v = from === 'quiz' ? 'home' : from; if (S.v === 'done' && !D.q) S.v = 'make'; if (!['make', 'done'].includes(S.v)) S.v = 'make'; S.err = e.message || 'حدث خطأ. حاول مرة أخرى'; console.warn(e); draw(1); }
}
const sizes = (k, n) => (k === 'w' ? { nw: n, ng: 0 } : k === 'g' ? { nw: 0, ng: n } : { nw: n / 2, ng: n / 2 });
const mk = (k, units, n) => { const o = opt(); return { kind: k, units: units.slice().sort((a, b) => a - b), diff: o.diff, now: o.now, ...sizes(k, n) }; };
function weakTest(g, w) { if (!g.length && !w.length) return; const units = [...new Set([...g.map((k) => G[k].u), ...w.map((x) => US.find((u) => u.vocab.includes(x)).u)])]; const ng = g.length ? Math.min(12, Math.max(5, g.length * 2)) : 0, nw = w.length ? Math.min(12, Math.max(5, w.length)) : 0; start({ ...mk('b', units, 2), kind: ng && nw ? 'b' : ng ? 'g' : 'w', ng, nw, rules: g, words: w }); }
function finish() {
  const Q = D.q; Q.done = 1; const s = me(); Q.l.forEach((x) => { const m = x.t === 'g' ? s.g : s.w, k = x.t === 'g' ? x.k : x.w; const z = m[k] || (m[k] = { n: 0, ok: 0, bad: 0 }); const ok = okx(x); z.n++; if (ok) z.ok++; x.ok1 = ok; });
  // النقطة تبقى للمراجعة إن أخطأ فيها في هذا الاختبار، وتزول إن أجاب عنها كلها صحيحة
  const gr = {}; Q.l.forEach((x) => { const k = x.t + (x.t === 'g' ? x.k : x.w); (gr[k] ||= []).push(x); }); Object.values(gr).forEach((z) => { const x = z[0]; (x.t === 'g' ? s.g : s.w)[x.t === 'g' ? x.k : x.w].bad = z.some((y) => !y.ok1) ? 1 : 0; });
  if (has(D.cur)) { Q.lt = Date.now(); s.log.unshift({ t: Q.lt, k: Q.kind, u: Q.units, n: Q.l.length, ok: Q.l.filter((x) => x.ok1).length }); s.log = s.log.slice(0, 200); }
  save(); S.ex = Q.l.some((x) => !x.ok1 && !NOEX.includes(x.m)); if (ROLE === 's') Q.cid = Q.cid || uuid(); if (stu()) tick(); go('done'); if (S.ex) explain(Q.l, Q.b).catch(() => {}).finally(() => { S.ex = 0; save(); if (stu()) tick(); if (S.v === 'done' && D.q === Q) draw(); });
}
// ===== المزامنة: الطالب يرفع إجاباته ويستلم التصحيح، والمشرف يتابع =====
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16)));
const lastSent = new WeakMap(); const QF = ['t', 's', 'o', 'a', 'k', 'w', 'u', 'm', 'full']; const stOf = (Q) => JSON.stringify({ i: Q.i, got: Q.l.map((x) => (x.got === undefined ? null : x.got)), ai: Object.fromEntries(Q.l.map((x, i) => [i, x.ai]).filter((z) => z[1])), done: !!Q.done });
const applySv = (l, sv) => { l.forEach((x, i) => { const m = (sv.marks || {})[i], n = (sv.notes || {})[i]; if (m && m.g === (x.got === undefined ? null : x.got)) x.mk = !!m.v; else delete x.mk; if (n) x.note = String(n); else delete x.note; }); };
async function push(Q) {
  const st = stOf(Q); const ch = lastSent.get(Q) !== st; let d;
  try { d = await gate('sync', { id: Q.cid, ...(ch ? { st: JSON.parse(st) } : {}) }); } catch (e) { if (!(e instanceof Stop) || e.code !== 'gone' || Q.up) throw e; d = await gate('sync', { id: Q.cid, st: JSON.parse(st), test: { t: Q.tk, student: D.cur, kind: Q.kind, units: Q.units, diff: Q.diff, qs: Q.l.map((x) => Object.fromEntries(QF.filter((k) => x[k] !== undefined).map((k) => [k, x[k]]))) } }); }
  Q.up = 1; lastSent.set(Q, st); return d;
}
async function syncS() {
  for (const o of [...(D.out || [])]) { try { await push(o); } catch (e) { if (!(e instanceof Stop)) throw e; } D.out = D.out.filter((x) => x !== o); save(); }
  const Q = D.q; if (Q && RV === Q && Q.cid && !Q.done) return 1; if (!Q || !Q.cid || (Q.done && !['done', 'quiz'].includes(S.v) && lastSent.get(Q) === stOf(Q))) return 0;
  let d; try { d = await push(Q); } catch (e) { if (e instanceof Stop && e.code === 'gone') { Q.cid = ''; save(); return 0; } throw e; } if (D.q !== Q) return 1;
  const sig = () => JSON.stringify([Q.on, Q.auto, Q.l.map((x) => [x.mk, x.note]), S.syn]); const a = sig(); const sv = d.sv || {}; Q.on = d.on; Q.auto = sv.auto !== false; applySv(Q.l, sv); S.syn = lastSent.get(Q) === stOf(Q); let top = false; const ch = a !== sig();
  const c = sv.cmd; if (c && c.n > (Q.cn || 0)) { Q.cn = c.n; if (!Q.done) { if (c.op === 'next' && Q.i + 1 < Q.l.length) { Q.i++; top = true; } else if (c.op === 'prev' && Q.i) { Q.i--; top = true; } else if (c.op === 'go' && Q.l[c.i]) { Q.i = c.i; top = true; } else if (c.op === 'retry' && Q.l[c.i]) { Q.i = c.i; delete Q.l[c.i].got; delete Q.l[c.i].mk; top = true; } else if (c.op === 'finish') { save(); if (S.v === 'quiz') { finish(); } else { const v = S.v; finish(); S.v = v; draw(); } return 1; } } }
  if (ch && Q.done && Q.lt && has(D.cur)) { const z = D.st[D.cur].log.find((y) => y.t === Q.lt); if (z) z.ok = Q.l.filter(okx).length; }
  if (ch || top) { save(); if (S.v === 'quiz' || S.v === 'done') draw(top); } if (top) tick(); return Q.on ? 1 : 2;
}
const safeQ = (l) => (Array.isArray(l) ? l : []).filter((x) => x && typeof x.s === 'string' && Array.isArray(x.o) && x.o.length && x.o[x.a] != null && (x.t === 'g' ? G[x.k] : W[x.w])).map((x) => ({ ...x, o: x.o.map(String) }));
const hydrate = (T) => { const got = (T.st && T.st.got) || []; T.st = T.st || {}; T.sv = T.sv || {}; T.l.forEach((x, i) => { const v = got[i]; if (Number.isInteger(v) && x.o[v] != null && !(S.rt && S.rt.id === T.id && S.rt.i === i && S.rt.g === v && Date.now() < S.rt.t)) x.got = v; else delete x.got; if (T.st.ai && typeof T.st.ai[i] === 'string') x.ai = T.st.ai[i]; }); applySv(T.l, T.sv); return T; };
async function syncP() {
  if (S.v !== 'live') return 0; const ep = S.ep; const d = await gate('live', { have: S.T ? S.T.id : '' }); if (S.v !== 'live' || ep !== S.ep) return 1; const T = d.test; const a = S.T && JSON.stringify([S.T.id, S.T.st, S.T.sv, S.T.on, S.T.done]);
  if (!T) { if (S.T || S.err) { S.T = null; S.err = ''; draw(); } return 2; } if (T.qs) { T.l = safeQ(T.qs); S.si = null; } else T.l = S.T.l; delete T.qs; const er = S.err; S.err = ''; if (a !== JSON.stringify([T.id, T.st, T.sv, T.on, T.done]) || er) { S.T = hydrate(T); draw(); } return T.done ? 2 : 1;
}
const out1 = (m) => { RM = null; try { sessionStorage.removeItem(RK); } catch { /* */ } ROLE = CODE[0] || ''; S.T = null; S.je = m || ''; go(sup() ? 'live' : 'home'); tick(); };
async function join(c) { c = String(c).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, ''); try { if (c.length !== 6) throw new Stop('room'); const d = await gate('join', { room: c }); RM = { key: d.key, code: c }; try { sessionStorage.setItem(RK, JSON.stringify(RM)); } catch { /* */ } ROLE = 'r'; S.je = ''; S.T = null; S.si = null; S.bad = ''; go('live'); tick(); } catch (e) { S.je = e.code === 'link' ? 'الغرف غير مفعّلة بعد' : e.message; if (S.v === 'home') draw(); } }
let tmr = 0, busyT = false, again = false; // نبضة واحدة في كل مرة
async function tick() {
  clearTimeout(tmr); if (busyT) { again = true; return; } const f = stu() ? syncS : sup() ? syncP : null; if (!f || document.hidden) return; busyT = true; let n = 2;
  try { n = await f(); } catch (e) { if (sup() && S.v === 'live') { S.err = e.message; draw(); } else if (stu() && D.q && D.q.on) { D.q.on = false; if (S.v === 'quiz') draw(); } if (e instanceof Stop) { n = 0; if (e.code === 'room' && ROLE === 'r') out1(e.message); } } finally { busyT = false; }
  if (again) { again = false; tick(); return; } if (n) tmr = setTimeout(tick, n === 1 ? 900 : sup() ? 2000 : 4000);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
const svOp = async (T, op, i, v) => { try { S.ep = (S.ep || 0) + 1; const d = await gate('sv', { id: T.id, op, i, v }); T.sv = d.sv; S.ep++; hydrate(T); S.err = ''; } catch (e) { S.err = e.message; } draw(); };
const load = async (v, k, a, b, f) => { S[k] = null; go(v); try { const d = await gate(a, b); S[k] = f(d); S.err = ''; } catch (e) { S.err = e.message; } if (S.v === v ) draw(); };
const fullOf = (t) => hydrate({ ...t, l: safeQ(t.qs) });
const seq = async (list, id) => { quiet(); const my = run; for (let i = 0; i < list.length; i++) { if (my !== run) break; const e = document.getElementById(id(i)); if (e) { e.classList.add('now'); e.scrollIntoView({ block: 'nearest' }); } await say(list[i]); if (e) e.classList.remove('now'); if (!synth) break; await new Promise((r) => setTimeout(r, 350)); } };
const csvOut = (T, name) => { const q = (v) => '"' + String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""') + '"'; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + T.map((r) => r.map(q).join(',')).join('\r\n')], { type: 'text/csv' })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
// الحذف من السجل: بحساب المالك وحده، والخادم يتحقق منه
const remove = async () => { const v = S.next; await gate('delete', v === 'all' ? { all: true } : { id: v }); S.next = null; S.L = v === 'all' ? [] : (S.L || []).filter((x) => x.id !== v); S.T = null; S.err = ''; S.v = 'rec'; };
const A = {
  home() { go('home'); },  lock() { go('lock'); }, live() { S.si = null; go('live'); tick(); }, rec() { load('rec', 'L', 'list', {}, (d) => d.list); }, old(d) { load('old', 'O', 'get', { id: d.v }, (x) => { if (!x.list.length) throw new Stop('gone'); return fullOf(x.list[0]); }); },
  si(d) { S.si = +d.v; draw(); }, follow() { S.si = null; draw(); }, auto(d) { svOp(S.T, 'auto', 0, !!d.v); }, mk(d) { const T = S.v === 'old' ? S.O : S.T; const x = T.l[+d.i]; svOp(T, 'marks', +d.i, { v: !!d.v, g: x.got }); }, nt(d) { const T = S.v === 'old' ? S.O : S.T; const k = T.id + d.i; const v = q1('#nt' + d.i).value; svOp(T, 'notes', +d.i, v).then(() => { if (!S.err) { delete S.dr[k]; draw(); } }); },
  jump(d) { const Q = D.q; if (+d.v === Q.i) return; Q.i = +d.v; S.err = ''; save(); draw(1); if (stu()) tick(); }, leave() { out1(); },
  async share() { const Q = D.q; const u = location.href.split('#')[0] + '#r=' + Q.room; const t = 'رمز غرفة الاختبار: ' + Q.room; try { if (navigator.share) { await navigator.share({ title: 'غرفة الاختبار', text: t, url: u }); return; } await navigator.clipboard.writeText(t + '\n' + u); S.shr = 'نُسخ الرابط'; } catch (e) { if (e.name === 'AbortError') return; S.shr = 'أرسل الرمز'; } draw(); setTimeout(() => { S.shr = ''; if (S.v === 'quiz') draw(); }, 2500); },
  cmd(d) { if (d.v === 'finish' && S.del !== 'fin') { S.del = 'fin'; draw(); return; } S.del = ''; S.si = null; if (d.v === 'retry') S.rt = { id: S.T.id, i: +d.i, g: S.T.l[+d.i].got, t: Date.now() + 8000 }; svOp(S.T, 'cmd', +(d.i || 0), { op: d.v }); },
  async rm(d) { if (S.del !== d.v) { S.del = d.v; draw(); return; } S.del = ''; S.next = d.v; if (!sess()) { go('login'); return; } try { await remove(); } catch (e) { S.err = e.message; if (e instanceof AuthErr || e.code === 'owner') S.v = 'login'; } draw(); },


  async csvall() { try { const d = await gate('all', {}, 40000); const T = [['التاريخ', 'الطالب', 'الاختبار', 'رقم السؤال', 'الوحدة', 'السؤال', 'إجابته', 'الجواب الصحيح', 'النتيجة', 'ملاحظة المشرف']]; d.list.map(fullOf).forEach((t) => t.l.forEach((x, i) => T.push([dtt(Date.parse(t.started_at)), t.student, KIND[t.kind] || '', i + 1, x.u, x.s, x.got === undefined ? '' : x.o[x.got], ansT(x), okx(x) ? 'صحيحة' : 'خطأ', x.note || '']))); csvOut(T, 'english-tests.csv'); } catch (e) { S.err = e.message; draw(); } },
  make() { go(canGen() ? 'make' : 'lock'); }, grades() { go('grades'); }, resume() { go('quiz'); },
  book(d) { if (d.v === BK) return; CANCEL++; setBook(d.v); D.bk = BK; D.opt = null; opt(); save(); go(S.v === 'make' ? 'make' : 'home'); },
  term(d) { D.term = +d.v; if (D.opt) D.opt.units = []; opt(); save(); draw(); }, unit(d) { S.u = +d.u; S.s = 'w'; go('unit'); }, tab(d) { S.s = d.v; draw(); }, hide() { S.hide = !S.hide; draw(); }, all() { seq(uOf(S.u).vocab, (i) => 'w' + i); }, stop() {}, say(d) { speak(d.t); },
  kind(d) { const o = opt(); o.kind = d.v; if (!NS[d.v].includes(o.n)) o.n = o.n > 10 ? NS[d.v][1] : 10; save(); draw(); }, un(d) { const o = opt(); const u = +d.v; const z = o.units.includes(u) ? o.units.filter((x) => x !== u) : [...o.units, u]; if (z.length) o.units = z; save(); draw(); }, n(d) { opt().n = +d.v; save(); draw(); }, df(d) { opt().diff = d.v; save(); draw(); }, now(d) { opt().now = !!d.v; save(); draw(); },
  start() { const o = opt(); start(mk(o.kind, o.units, o.n)); }, one(d) { opt(); start(mk(d.v, US.filter((u) => t2(u.u) === (D.term === 2)).map((u) => u.u), 10)); }, quick(d) { start(mk(d.v, [S.u], 10)); }, drill(d) { start({ ...mk('g', [G[d.k].u], 8), rule: d.k }); }, cancel() { CANCEL++; go('make'); },
  weak() { const w = weakOf(me()); weakTest(shuffle(w.g).slice(0, 6), shuffle(w.w).slice(0, 12)); }, again() { const b = D.q.l.filter((x) => !okx(x)); weakTest([...new Set(b.filter((x) => x.t === 'g').map((x) => x.k))], [...new Set(b.filter((x) => x.t === 'w').map((x) => x.w))]); },
  rule(d) { S.k = d.k; S.bk = S.v; go('rule'); }, back() { go(S.bk || 'home'); },
  an(d) { const Q = D.q, x = Q.l[Q.i]; if (Q.now && x.got !== undefined) return; x.got = +d.n; save(); draw(); if (Q.now) { const b = q1('#nx'); b.focus({ preventScroll: true }); if (stu()) tick(); if (x.got === x.a && !waiting(Q, x)) speak(['sp', 'miss', 'ar', 'pic'].includes(x.m) ? x.w : fillT(x)); } },
  prev() { D.q.i--; save(); draw(1); }, next() { const Q = D.q; S.fin = S.fin === Q && Q.i + 1 === Q.l.length ? Q : null; if (Q.i + 1 < Q.l.length) { Q.i++; save(); draw(1); if (stu()) tick(); return; } const m = Q.l.findIndex((x) => x.got === undefined); if (m >= 0 && Q.now && S.fin !== Q) { S.fin = Q; const n = Q.l.filter((x) => x.got === undefined).length; Q.i = m; save(); draw(1); S.err = `بقي ${n} بلا إجابة. أجب عنها أو اضغط رقم آخر سؤال ثم «عرض النتيجة».`; draw(); tick(); return; } if (m >= 0 && !Q.now && S.err === '') { S.err = `بقي ${Q.l.filter((x) => x.got === undefined).length} بلا إجابة. اضغط مرة أخرى لإنهاء الاختبار.`; draw(); return; } S.err = ''; finish(); },
  add() { const e = q1('#nm'); const n = e.value.trim().replace(/\s+/g, ' '); if (!n) { e.focus(); return; } if (!has(n)) Object.defineProperty(D.st, n, { value: { log: [], g: {}, w: {}, seen: [] }, enumerable: true, writable: true, configurable: true }); D.cur = n; save(); draw(); }, pickst(d) { D.cur = d.t; S.del = ''; save(); draw(); },
  del() { if (S.del !== D.cur) { S.del = D.cur; draw(); return; } delete D.st[D.cur]; D.cur = Object.keys(D.st)[0] || ''; S.del = ''; save(); draw(); },
  csv() { csvOut([['الطالب', 'التاريخ', 'الاختبار', 'الوحدات', 'الدرجة', 'من'], ...me().log.map((x) => [D.cur, new Date(x.t).toISOString().slice(0, 10), KIND[x.k], x.u.join(' '), x.ok, x.n])], 'english-grades.csv'); },
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a; if (!['say', 'an'].includes(a)) quiet(); A[a](b.dataset); });
document.addEventListener('keydown', (e) => { if (e.key !== 'Enter') return; if (e.target.id === 'nm') A.add(); else if (e.target.dataset.nt) A.nt({ i: e.target.id.slice(2) }); });
document.addEventListener('input', (e) => { if (e.target.dataset.nt) S.dr[e.target.dataset.nt] = e.target.value; });
document.addEventListener('submit', async (e) => { if (e.target.id === 'jf') { e.preventDefault(); join(q1('#jc').value); return; } if (e.target.id !== 'lf') return; e.preventDefault(); const b = q1('#lb'), m = q1('#le'); b.disabled = true; m.textContent = ''; try { await signIn(q1('#lu').value.trim(), q1('#lp').value); await remove(); draw(1); } catch (x) { if (x.code === 'owner') setSess(null); m.textContent = x instanceof TypeError ? 'تعذر الاتصال. تأكد من الإنترنت' : x.message; b.disabled = false; } });
// المشرف يبدأ من المتابعة، والطلاب من الرئيسية
async function enter() { if (sup()) { S.v = 'live'; S.err = ''; } else { S.v = 'home'; if (stu()) tick(); } draw(1); if (!ROLE || ROLE === 'r') { if (RM) tick(); return; } try { const h = await gate('hello'); ENDED = !!h.ended; if (sup()) tick(); else if (ENDED) draw(); } catch (e) { if (e instanceof Stop && e.code === 'link' && CODE !== DEF) { ls(CK, ''); CODE = DEF; ROLE = CODE[0] || ''; if (CODE) { enter(); return; } } if (e instanceof Stop) { ROLE = ''; CODE = ''; S.v = 'home'; S.bad = e.message; draw(1); } else if (sup()) tick(); } }
addEventListener('hashchange', () => { if (/[#&][krb]=/.test(location.hash)) location.reload(); });
const hr = (/[#&]r=(\d{6})\b/.exec(location.hash) || [])[1]; if (hr) history.replaceState(null, '', location.pathname + location.search);
if (hr) { S.v = 'home'; draw(1); join(hr).then(() => { if (!RM) enter(); }); } else enter();
addEventListener('pics', () => { if (['unit', 'quiz', 'live', 'done', 'old'].includes(S.v)) draw(); });

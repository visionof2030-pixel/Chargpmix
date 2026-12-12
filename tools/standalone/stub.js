/* ===== محك الاختبارات — نسخة بلا Gemini: لا Supabase ولا مفاتيح خادم.
   التوليد والمراجعة يتمّان مباشرة من المتصفح مع Groq (الافتراضي) أو DeepSeek بمفتاحك أنت ===== */
(function () {
/*@@CORE@@*/
window.__dsGenerate = dsGenerate;
const LS = {
  get(k) { try { return (localStorage.getItem(k) || '').trim(); } catch (e) { return ''; } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
};
const PROV_K = 'mihak-prov', DS_KEY = 'mihak-ds-key', GQ_KEY = 'mihak-groq-key', GQ_MODEL = 'mihak-groq-model';
const GQ_DEFAULT = 'llama-3.3-70b-versatile';
const prov = () => (LS.get(PROV_K) === 'deepseek' ? 'deepseek' : 'groq');
window.__prov = prov;
const mkErr = (code, msg) => ({ message: msg, context: { json: async () => ({ code, detail: msg }) } });

/* ---------- Groq (متوافق مع OpenAI) ---------- */
const GQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
let gqActive = 0; const gqQ = [];
const gqAcq = async () => { while (gqActive >= 2) await new Promise((r) => gqQ.push(r)); gqActive++; };
const gqRel = () => { gqActive--; const w = gqQ.shift(); if (w) w(); };
const gqErr = (m) => { window.__lastErr = m; try { window.__gqErr && window.__gqErr(m); } catch (_e) {} };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// «Please try again in 7.5s» / «in 2m3.5s» / «in 350ms» → ثوانٍ
function gqWaitFrom(msg, h) {
  const ra = parseFloat(h && h.get && h.get('retry-after')); if (isFinite(ra)) return ra;
  const m = /try again in\s+(?:(\d+)h)?(?:(\d+)m(?!s))?(?:([\d.]+)s)?(?:([\d.]+)ms)?/i.exec(msg || '');
  if (m) return (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) + (+m[4] || 0) / 1000;
  return 8;
}
const GQ_PREF = ['openai/gpt-oss-120b', 'llama-3.3-70b-versatile', 'meta-llama/llama-4-maverick-17b-128e-instruct', 'qwen/qwen3-32b', 'meta-llama/llama-4-scout-17b-16e-instruct', 'openai/gpt-oss-20b', 'llama-3.1-8b-instant'];
const gqPick = (ids) => GQ_PREF.find((m) => ids.includes(m)) || ids[0] || '';
async function gqModels(key) {
  const r = await fetch('https://api.groq.com/openai/v1/models', { headers: { Authorization: 'Bearer ' + key } });
  if (!r.ok) return [];
  const j = await r.json();
  return ((j && j.data) || []).map((m) => m.id).filter((id) => !/whisper|guard|tts|orpheus|playai|embed|safeguard/i.test(id)).sort();
}
window.__gqPick = gqPick;
async function groqCall(prompt, temp, key) {
  let model = LS.get(GQ_MODEL) || GQ_DEFAULT; let swapped = false;
  await gqAcq();
  try {
    let json = true; let maxTok = +LS.get('mihak-groq-max') || 4096;
    for (let i = 0; i < 7; i++) {
      const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 120000);
      let r;
      try {
        r = await fetch(GQ_URL, {
          method: 'POST', signal: ctl.signal,
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key },
          body: JSON.stringify({
            model, ...(/gpt-oss/i.test(model) ? { reasoning_effort: 'low' } : {}), temperature: Math.min(Math.max(temp, 0), 1.3), max_completion_tokens: maxTok, stream: false,
            messages: [
              { role: 'system', content: 'You write school exam questions. Reply with ONE valid JSON value only (no markdown fences, no commentary).' },
              { role: 'user', content: prompt },
            ],
            ...(json ? { response_format: { type: 'json_object' } } : {}),
          }),
        });
      } catch (_e) { clearTimeout(tm); if (i >= 2) { gqErr('تعذّر الاتصال بـ Groq: ' + (_e && _e.message || '')); throw { code: 'network', msg: 'تعذّر الاتصال بـ Groq' }; } await sleep(1500); continue; }
      clearTimeout(tm);
      if (r.status === 401) { gqErr('مفتاح Groq غير صالح (401)'); throw { code: 'ds_key', msg: 'مفتاح Groq غير صالح' }; }
      let j = null; try { j = await r.json(); } catch (_e) {}
      const em = (j && j.error && j.error.message) || '';
      if (r.status === 404 && !swapped) { // النموذج غير موجود/غير متاح لحسابك: نختار تلقائيًا أفضل نموذج متاح
        swapped = true; let ids = []; try { ids = await gqModels(key); } catch (_e) {}
        const nm = gqPick(ids.filter((x) => x !== model));
        if (nm) { model = nm; LS.set(GQ_MODEL, nm); gqErr('النموذج السابق غير متاح لحسابك، تم التحويل إلى ' + nm); continue; }
      }
      if (r.status === 404) { gqErr('النموذج ' + model + ' غير متاح لحسابك: ' + em); throw { code: 'ds_key', msg: 'النموذج غير متاح لحسابك — اختر نموذجًا من قائمة «المفتاح» بعد الفحص' }; }
      if (r.status === 403) { gqErr('رفض Groq الطلب (403): ' + em); } if (r.status === 403) throw { code: 'ds_key', msg: 'Groq رفض الطلب (403): ' + (em || 'تحقق من المفتاح وحسابك') };
      // Groq يحتسب max_completion_tokens ضمن حد الرموز في الدقيقة (TPM): نخفّضه تلقائيًا إن كان الطلب لا يتّسع أصلًا
      const lim = /Limit\s+(\d+),\s*(?:Used\s+\d+,\s*)?Requested\s+(\d+)/i.exec(em);
      if ((r.status === 413 || (r.status === 429 && lim && +lim[2] > +lim[1])) && lim && +lim[2] > +lim[1]) {
        const nm = maxTok - (+lim[2] - +lim[1]) - 150;
        if (nm >= 1200) { maxTok = nm; try { LS.set('mihak-groq-max', String(nm)); } catch (_e) {} continue; }
        gqErr('حجم الطلب أكبر من حد الرموز لهذا النموذج (' + lim[1] + ' رمز/دقيقة) — اختر نموذجًا آخر من «المفتاح»');
        throw { code: 'too_big', msg: 'حجم الطلب أكبر من حد الرموز لهذا النموذج — اختر نموذجًا آخر من «المفتاح»' };
      }
      if (r.status === 413) { gqErr('الطلب أكبر من حد Groq لهذا النموذج: ' + em); throw { code: 'too_big', msg: 'الطلب أكبر من حد الرموز لهذا النموذج — اختر نموذجًا آخر من «المفتاح»' }; }
      if (r.status === 400 && json) { json = false; continue; }
      if (r.status === 429) {
        const w = gqWaitFrom(em, r.headers);
        if (/per day|\(TPD\)|\(RPD\)/i.test(em) && w > 180) { gqErr('الحد اليومي: ' + em); throw { code: 'ds_limit', msg: 'بلغتَ الحد اليومي في Groq. ينفتح بعد نحو ' + Math.ceil(w / 60) + ' دقيقة، أو بدّل النموذج.' }; }
        if (w > 90) { gqErr('حد المعدل: ' + em); } if (w > 90) throw { code: 'ds_limit', msg: 'حد المعدل في Groq يحتاج انتظار ' + Math.ceil(w) + ' ثانية — أعد المحاولة بعد قليل أو بدّل النموذج.' };
        try { window.__gqWait && window.__gqWait(w); } catch (_e) {}
        await sleep(Math.min(w + 0.7, 90) * 1000); continue;
      }
      if (r.status >= 500) { await sleep(2000 * (i + 1)); continue; }
      if (!r.ok) gqErr('خطأ من Groq (' + r.status + '): ' + em);
      if (!r.ok) throw { code: 'http_' + r.status, msg: 'خطأ من Groq (' + r.status + ')' + (em ? ': ' + em : '') };
      try { window.__gqAcc && window.__gqAcc(j && j.usage, r.headers, model); } catch (_e) {}
      let t = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
      if (typeof t === 'string') t = t.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
      if (t) return t;
    }
    gqErr('Groq مزدحم أو لم يُرجع ردًا صالحًا'); throw { code: 'busy', msg: 'Groq مزدحم، حاول بعد قليل' };
  } finally { gqRel(); }
}
window.__groqCall = groqCall;
window.__groqProbe = async function (key, model) { // فحص المفتاح + قراءة حدود المعدل من ترويسات الرد
  const out = { ok: false, models: [], limits: null, status: 0, msg: '' };
  const r1 = await fetch('https://api.groq.com/openai/v1/models', { headers: { Authorization: 'Bearer ' + key } });
  out.status = r1.status;
  if (r1.status === 401) { out.msg = 'المفتاح غير صالح'; return out; }
  if (!r1.ok) { out.msg = 'تعذّر الفحص (' + r1.status + ')'; return out; }
  const j1 = await r1.json();
  out.models = ((j1 && j1.data) || []).map((m) => m.id).filter((id) => !/whisper|guard|tts|orpheus|playai|embed|safeguard/i.test(id)).sort();
  out.ok = true;
  let m = model || LS.get(GQ_MODEL) || GQ_DEFAULT;
  if (out.models.length && !out.models.includes(m)) { m = gqPick(out.models); LS.set(GQ_MODEL, m); out.switched = m; }
  try {
    const r2 = await fetch(GQ_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key }, body: JSON.stringify({ model: m, max_completion_tokens: 1, messages: [{ role: 'user', content: 'hi' }] }) });
    const g = (k) => r2.headers.get(k);
    out.limits = { model: m, status: r2.status, reqLimit: g('x-ratelimit-limit-requests'), reqLeft: g('x-ratelimit-remaining-requests'), tokLimit: g('x-ratelimit-limit-tokens'), tokLeft: g('x-ratelimit-remaining-tokens'), reqReset: g('x-ratelimit-reset-requests'), tokReset: g('x-ratelimit-reset-tokens') };
    if (!r2.ok) { let em = ''; try { em = ((await r2.json()).error || {}).message || ''; } catch (_e) {} out.msg = 'طلب الاختبار الصغير رجع ' + r2.status + (em ? ': ' + em.slice(0, 200) : ''); }
  } catch (e) { out.msg = 'تعذّر قراءة الحدود'; }
  return out;
};

/* ---------- موزّع المزوّد: dsCall الأصلي = DeepSeek ---------- */
const dsCallDeepSeek = dsCall;
dsCall = function (prompt, temp, key) { return prov() === 'groq' ? groqCall(prompt, temp, key) : dsCallDeepSeek(prompt, temp, key); };

async function dsInvoke(body) {
  if (body && body.section === 'probe') return { data: { ok: true }, error: null };
  const p = prov(); const key = LS.get(p === 'groq' ? GQ_KEY : DS_KEY);
  if (!key) return { data: null, error: mkErr('ds_nokey', p === 'groq' ? 'أدخل مفتاح Groq أولًا (زر «المفتاح» أعلى الصفحة)' : 'أدخل مفتاح DeepSeek أولًا (زر «المفتاح» أعلى الصفحة)') };
  try {
    const r = await dsGenerate(body, key);
    if (r.error) { window.__lastErr = r.error.msg; return { data: null, error: mkErr(r.error.code, r.error.msg) }; }
    return { data: r.data, error: null };
  } catch (e) { window.__lastErr = (e && (e.msg || e.message)) || 'تعذّر الاتصال'; return { data: null, error: mkErr((e && e.code) || 'network', window.__lastErr) }; }
}
window.__selfTest = async function () { // طلب توليد حقيقي صغير لتشخيص المزوّد
  const r = await dsInvoke({ section: 'grammar', grade: 'Super Goal 3', term: '1', difficulty: 'medium', items: [{ kind: 'mcq', unit: 1, topic: 'Simple present: habitual activities' }], ctx: {} });
  if (r.error) return { ok: false, msg: r.error.message };
  const it = r.data && r.data.items; if (r.data && r.data.failed) return { ok: false, msg: window.__lastErr || 'ردّ غير صالح' };
  return { ok: !!(it && it.length), msg: it && it.length ? 'وصل سؤال: ' + JSON.stringify(it[0]).slice(0, 160) : 'لم يصل سؤال' };
};
const USER = { id: 'local-user', email: 'local@mihak.local', user_metadata: {} };
const SESSION = { access_token: 'local', user: USER };
const chain = (res) => { const o = {}; ['select','eq','neq','order','limit','in','gte','lte','ilike','like','is','match','range','not','or'].forEach((k) => { o[k] = () => o; }); o.single = o.maybeSingle = async () => res; o.then = (f, r) => Promise.resolve(res).then(f, r); return o; };
const table = () => ({ select: () => chain({ data: [], error: null }), insert: async () => ({ data: null, error: null }), upsert: async () => ({ data: null, error: null }), update: () => chain({ data: null, error: null }), delete: () => chain({ data: null, error: null }) });
const client = {
  auth: {
    getSession: async () => ({ data: { session: SESSION }, error: null }),
    getUser: async () => ({ data: { user: USER }, error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    signOut: async () => ({ error: null }), signUp: async () => ({ error: null }), signInWithPassword: async () => ({ error: null }),
    signInWithOAuth: async () => ({ error: null }), verifyOtp: async () => ({ error: null }), setSession: async () => ({ error: null }),
  },
  from: table, rpc: async () => ({ data: null, error: null }),
  functions: { invoke: async (name, opts) => (name === 'exam-generate' ? dsInvoke((opts && opts.body) || {}) : { data: null, error: mkErr('offline', 'غير متاح في هذه النسخة') }) },
};
window.supabase = { createClient: () => client };
})();

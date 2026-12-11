// ===================== الدخول =====================
// الحساب نفسه (نفس مشروع Supabase) لكن الجلسة منفصلة: من دخل إنجاز يدخل محك تلقائياً عبر جسر آمن، والعكس لا يحدث.
const ENJAZ_KEY = 'sb-exulmefyudxtvybadnds-auth-token';
const VIA_KEY = 'mihak-via-enjaz'; const OUT_KEY = 'mihak-signed-out';
function lsFlag(k, v) { try { if (v) localStorage.setItem(k, '1'); else localStorage.removeItem(k); } catch {} }
function lsHas(k) { try { return localStorage.getItem(k) === '1'; } catch { return false; } }
function showBack() { const a = $('backEnj'); if (a) a.hidden = !(lsHas(VIA_KEY) || lsHas('portal-via')); }
// يأخذ جلسة إنجاز (إن وُجدت) ويحوّلها إلى جلسة محك مستقلة دون نسخ الرموز (حتى لا يُلغي أحدهما الآخر)
async function adoptFromEnjaz() {
  try {
    const fromParam = /[?&]from=enjaz\b/.test(location.search);
    if (lsHas(OUT_KEY) && !fromParam) return false;
    const raw = localStorage.getItem(ENJAZ_KEY); if (!raw) return false;
    const o = JSON.parse(raw); const at = o && (o.access_token || (o.currentSession && o.currentSession.access_token)); if (!at) return false;
    const r = await fetch(SUPABASE_URL + '/functions/v1/mihak-bridge', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + at }, body: '{}' });
    const j = await r.json(); if (!j || !j.ok || !j.token_hash) return false;
    const { error } = await sb.auth.verifyOtp({ token_hash: j.token_hash, type: 'magiclink' }); if (error) return false;
    lsFlag(VIA_KEY, true); lsFlag(OUT_KEY, false); return true;
  } catch { return false; }
}
// ===== وضع «نعود قريبًا»: يدوي (جدول mihak_status) أو تلقائي عند توقف المفاتيح =====
const MAINT_KEY = 'mihak-maint-until';
function maintOn(min) { try { if (min) localStorage.setItem(MAINT_KEY, String(Date.now() + min * 60000)); } catch {} $('maint').classList.add('on'); }
function maintOff() { try { localStorage.removeItem(MAINT_KEY); } catch {} $('maint').classList.remove('on'); }
async function maintCheck() {
  let auto = false; try { auto = +localStorage.getItem(MAINT_KEY) > Date.now(); } catch {}
  let manual = false;
  try { const { data } = await sb.from('mihak_status').select('maintenance').eq('id', 1).maybeSingle(); manual = !!(data && data.maintenance); } catch {}
  if (manual) {
    try { const { data } = await sb.auth.getSession(); const em = String(data?.session?.user?.email || '').toLowerCase(); if (em === 'ifahadenglish@gmail.com') manual = false; } catch {}
  }
  MAINT_MANUAL = manual;
  if (manual || auto) { $('maint').classList.add('on'); if (!manual) maintProbe(); } else $('maint').classList.remove('on');
}
let MAINT_MANUAL = false, PROBING = false;
// أثناء ظهور الصفحة (توقف المفاتيح) نسأل الدالة كل ٢٠ ثانية؛ فإن عادت المفاتيح اختفت الصفحة فورًا
async function maintProbe() {
  if (PROBING || MAINT_MANUAL || !$('maint').classList.contains('on')) return;
  PROBING = true;
  try { const { data } = await sb.functions.invoke('exam-generate', { body: { section: 'probe' } }); if (data && data.ok) maintOff(); } catch {} finally { PROBING = false; }
}
setInterval(maintProbe, 20000);
$('maintRetry').onclick = async () => { try { localStorage.removeItem(MAINT_KEY); } catch {} $('maint').classList.remove('on'); await maintCheck(); };
maintCheck(); setInterval(maintCheck, 60000);
let UI_READY = false;
async function gate() {
  let { data } = await sb.auth.getSession();
  if (!data?.session && await adoptFromEnjaz()) ({ data } = await sb.auth.getSession());
  showBack();
  if (!data?.session) { $('gate').hidden = true; $('app').hidden = true; $('signOut').hidden = true; $('fbOpen').hidden = true; $('admOpen').hidden = true; authUI(); return; }
  if (!C) { $('gate').textContent = 'تعذّر تحميل المنهج — حدّث الصفحة.'; return; }
  $('auth').hidden = true; $('gate').hidden = true; $('app').hidden = false; $('signOut').hidden = false; $('fbOpen').hidden = false; $('admOpen').hidden = String((data.session.user && data.session.user.email) || '').toLowerCase() !== 'ifahadenglish@gmail.com';
  if (!UI_READY) { UI_READY = true; initUI(); }
}
function aMsg(t, cls) { const el = $('aMsg'); el.textContent = t || ''; el.className = 'amsg' + (cls ? ' ' + cls : ''); }
let AUTH_WIRED = false;
function authUI() {
  $('auth').hidden = false;
  if (AUTH_WIRED) return; AUTH_WIRED = true;
  $('authTabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $('authTabs').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); $('loginF').hidden = b.dataset.v !== 'login'; $('signupF').hidden = b.dataset.v !== 'signup'; aMsg(''); });
  document.querySelectorAll('#auth [data-eye]').forEach((b) => b.addEventListener('click', () => { const i = $(b.dataset.eye); const show = i.type === 'password'; i.type = show ? 'text' : 'password'; b.querySelector('i').className = show ? 'fas fa-eye-slash' : 'fas fa-eye'; }));
  const busy = (id, on, txt) => { const b = $(id); b.disabled = on; if (on) { b.dataset.t = b.textContent; b.textContent = txt; } else if (b.dataset.t) b.textContent = b.dataset.t; };
  $('loginF').addEventListener('submit', async (e) => {
    e.preventDefault(); const id = $('aId').value.trim(); const pw = $('aPw').value;
    if (!id || !pw) { aMsg('أدخل البريد الإلكتروني أو اسم المستخدم وكلمة المرور', 'err'); return; }
    busy('aGo', true, 'جارٍ الدخول…'); aMsg('');
    try {
      if (!id.includes('@')) { // باسم المستخدم: الدخول على الخادم فلا يصل البريد للمتصفح
        const { data, error } = await sb.functions.invoke('login-username', { body: { username: id, password: pw } });
        if (error || !data || !data.ok || !data.session) { aMsg(data && data.code === 'too_many' ? 'محاولات كثيرة. انتظر ربع ساعة ثم حاول مجدداً' : error ? 'تعذّر الاتصال، حاول مجدداً' : 'بيانات الدخول غير صحيحة', 'err'); return; }
        lsFlag(VIA_KEY, false); lsFlag(OUT_KEY, false); const { error: se } = await sb.auth.setSession(data.session); if (se) { aMsg('بيانات الدخول غير صحيحة', 'err'); return; }
      } else {
        lsFlag(VIA_KEY, false); lsFlag(OUT_KEY, false); const { data, error } = await sb.auth.signInWithPassword({ email: id, password: pw });
        if (error || !data?.session) { aMsg('بيانات الدخول غير صحيحة', 'err'); return; }
      }
      gate();
    } finally { busy('aGo', false); }
  });
  $('signupF').addEventListener('submit', async (e) => {
    e.preventDefault(); const email = $('sEmail').value.trim(); const username = $('sUser').value.trim(); const pw = $('sPw').value;
    if (!email || !username || !pw) { aMsg('عبّئ جميع الحقول', 'err'); return; }
    if (pw.length < 6) { aMsg('كلمة المرور يجب ألا تقل عن ٦ أحرف', 'err'); return; }
    busy('sGo', true, 'جارٍ إنشاء الحساب…'); aMsg('');
    try {
      lsFlag(VIA_KEY, false); lsFlag(OUT_KEY, false); const { data, error } = await sb.auth.signUp({ email, password: pw, options: { data: { username } } });
      if (error) { aMsg(/already|exists|registered/i.test(error.message) ? 'هذا البريد الإلكتروني مسجّل بالفعل — سجّل الدخول' : /username/i.test(error.message) ? 'اسم المستخدم مستخدم بالفعل، اختر اسماً آخر' : 'تعذّر إنشاء الحساب', 'err'); return; }
      if (data?.session) { gate(); return; }
      aMsg('تم إنشاء الحساب. إن وصلك بريد تأكيد فافتح الرابط ثم سجّل الدخول.', 'ok');
      $('authTabs').querySelector('[data-v=login]').click(); $('aId').value = email;
    } finally { busy('sGo', false); }
  });
  const rShow = (on) => { $('resetF').hidden = !on; $('authTabs').hidden = on; $('loginF').hidden = on; $('signupF').hidden = true; aMsg(''); if (on) $('rId').value = $('aId').value.trim(); else $('authTabs').querySelector('[data-v=login]').click(); };
  $('aForgot').addEventListener('click', () => rShow(true));
  $('rBack').addEventListener('click', () => rShow(false));
  $('resetF').addEventListener('submit', async (e) => {
    e.preventDefault(); const ident = $('rId').value.trim(); const code = $('rCode').value.replace(/\D/g, ''); const pw = $('rPw').value;
    if (!ident || code.length !== 6) { aMsg('أدخل البريد أو اسم المستخدم والرمز المكوّن من ٦ أرقام', 'err'); return; }
    if (pw.length < 6) { aMsg('كلمة المرور يجب ألا تقل عن ٦ أحرف', 'err'); return; }
    busy('rGo', true, 'جارٍ التعيين…'); aMsg('');
    try {
      const { data, error } = await sb.functions.invoke('mihak-reset', { body: { action: 'redeem', ident, code, password: pw } });
      if (error || !data) { aMsg('تعذّر الاتصال، حاول مجدداً', 'err'); return; }
      if (!data.ok) { aMsg(data.code === 'weak' ? 'كلمة المرور يجب ألا تقل عن ٦ أحرف' : data.code === 'error' ? 'تعذّر التعيين، حاول مجدداً' : 'الرمز غير صحيح أو منتهي. اطلب رمزاً جديداً من المدير', 'err'); return; }
      aMsg('تم تعيين كلمة المرور. سجّل الدخول بها الآن.', 'ok');
      $('rCode').value = ''; $('rPw').value = ''; const id = ident; rShow(false); $('aId').value = id; $('aPw').value = ''; aMsg('تم تعيين كلمة المرور. سجّل الدخول بها الآن.', 'ok');
    } finally { busy('rGo', false); }
  });
  $('aGoogle').addEventListener('click', async () => {
    aMsg('');
    lsFlag(VIA_KEY, false); lsFlag(OUT_KEY, false); const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.href.split('#')[0].split('?')[0], queryParams: { prompt: 'select_account' } } });
    if (error) aMsg('تعذّر بدء الدخول عبر Google', 'err');
  });
}
sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_IN' && $('app').hidden) gate(); if (ev === 'SIGNED_OUT') { $('app').hidden = true; $('signOut').hidden = true; $('fbOpen').hidden = true; $('admOpen').hidden = true; authUI(); } });
document.addEventListener('click', async (e) => { if (e.target.closest('#signOut')) { lsFlag(OUT_KEY, true); lsFlag(VIA_KEY, false); try { localStorage.removeItem(DRAFT_KEY); } catch {} await sb.auth.signOut({ scope: 'local' }); } });

// ===== رأيك: تقييم المستخدم لمحك =====
const FB_STARS = ['ease_of_use', 'question_quality', 'spec_alignment', 'layout_print', 'answer_key', 'speed'];
function fbReset() {
  document.querySelectorAll('#fbModal .fbs').forEach((c) => { c.dataset.v = '0'; c.querySelectorAll('i').forEach((i) => i.classList.remove('on')); });
  document.querySelectorAll('#fbModal .fbch').forEach((c) => { c.dataset.v = ''; c.querySelectorAll('button').forEach((b) => b.classList.remove('on')); });
  ['fbLiked', 'fbImp', 'fbIssue'].forEach((id) => { $(id).value = ''; });
  $('fbMsg').textContent = ''; $('fbSend').disabled = false; $('fbForm').hidden = false; $('fbDone').hidden = true;
}
(function fbInit() {
  document.querySelectorAll('#fbModal .fbs').forEach((c) => { c.dataset.v = '0'; for (let n = 1; n <= 5; n++) { const i = document.createElement('i'); i.className = 'fas fa-star'; i.dataset.n = n; c.appendChild(i); } });
  $('fbModal').addEventListener('click', (e) => {
    const st = e.target.closest('.fbs i'); if (st) { const c = st.parentElement; c.dataset.v = st.dataset.n; c.querySelectorAll('i').forEach((i) => i.classList.toggle('on', +i.dataset.n <= +st.dataset.n)); return; }
    const ch = e.target.closest('.fbch button'); if (ch) { const g = ch.parentElement; g.dataset.v = ch.dataset.v; g.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === ch)); return; }
    if (e.target === $('fbModal')) $('fbModal').hidden = true;
  });
  $('fbClose').onclick = $('fbDoneClose').onclick = () => { $('fbModal').hidden = true; };
  $('fbOpen').onclick = () => { fbReset(); $('fbModal').hidden = false; };
  $('admOpen').onclick = () => {
    const ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px';
    ov.innerHTML = '<div class="card" style="max-width:380px;width:100%;background:#fff;padding:18px;border-radius:14px;direction:rtl"><b style="font-size:17px">لوحة المالك</b><div style="font-size:14px;margin-top:8px"><b>رمز استعادة كلمة المرور</b></div><small class="muted" style="display:block;margin:6px 0 10px;line-height:1.7">اكتب بريد المعلم أو اسم مستخدمه، وأعطه الرمز بعد توليده. الرمز صالح ١٥ دقيقة ولمرة واحدة.</small><input id="admId" type="text" dir="auto" placeholder="بريد المعلم أو اسم المستخدم" style="width:100%;padding:10px;border:1px solid #ccc;border-radius:8px;font:inherit"><div id="admOut" style="text-align:center;font-size:30px;font-weight:800;letter-spacing:6px;direction:ltr;margin:12px 0;min-height:38px"></div><div style="display:flex;gap:8px"><button class="btn" type="button" id="admGo" style="flex:1">ولّد رمزاً</button><button class="btn sec" type="button" id="admX">إغلاق</button></div><div id="admDs" style="margin-top:14px;padding-top:12px;border-top:1px dashed #ccc;font-size:14px;line-height:1.9"><b>استعمال مفتاح DeepSeek (احتياطي)</b><div id="admDsB" class="muted">جارٍ التحميل…</div></div></div>';
    document.body.appendChild(ov); const q = (i) => ov.querySelector(i);
    (async() => {
      const box = ov.querySelector('#admDsB');
      try {
        const { data, error } = await sb.functions.invoke('exam-generate', { body: { section: 'ds_stats' } });
        if (error || !data || !data.ok) { box.textContent = 'تعذّر جلب الإحصاء'; return; }
        const n = (x) => Number(x || 0).toLocaleString('ar-EG');
        box.innerHTML = (data.configured ? '' : '<span style="color:#a33">المفتاح غير مضاف بعد (DEEPSEEK_API_KEY)</span><br>') +
          'اليوم: <b>' + n(data.today) + '</b> · آخر ٧ أيام: <b>' + n(data.week) + '</b> · الإجمالي: <b>' + n(data.total) + '</b><br>' +
          'طلبات فاشلة: <b>' + n(data.failed) + '</b> · رموز الدخل/الخرج: <b>' + n(data.prompt_tokens) + ' / ' + n(data.output_tokens) + '</b><br>' +
          'الكلفة التقديرية: <b dir="ltr">$' + (data.est_usd || 0) + '</b>' + (data.last ? '<br>آخر استعمال: <b>' + new Date(data.last).toLocaleString('ar-SA') + '</b>' : '');
      } catch (e) { box.textContent = 'تعذّر جلب الإحصاء'; }
    })();
    q('#admX').onclick = () => ov.remove();
    q('#admGo').onclick = async () => {
      const ident = q('#admId').value.trim(); if (!ident) return; q('#admGo').disabled = true; q('#admOut').textContent = '…';
      try {
        const { data, error } = await sb.functions.invoke('mihak-reset', { body: { action: 'issue', ident } });
        q('#admOut').style.fontSize = '30px';
        if (error || !data) q('#admOut').textContent = 'تعذّر الاتصال';
        else if (data.ok) q('#admOut').textContent = data.code;
        else { q('#admOut').style.fontSize = '15px'; q('#admOut').style.letterSpacing = '0'; q('#admOut').textContent = data.code === 'not_found' ? 'لا يوجد حساب بهذا البريد أو الاسم' : 'غير مصرّح'; }
      } finally { q('#admGo').disabled = false; }
    };
  };
  $('fbSend').onclick = async () => {
    const row = {};
    for (const f of FB_STARS) { const v = +(document.querySelector(`#fbModal .fbs[data-f="${f}"]`).dataset.v || 0); if (!v) { $('fbMsg').textContent = 'قيّم كل الأسئلة بالنجوم قبل الإرسال'; return; } row[f] = v; }
    for (const f of ['editing_needed', 'reuse_intent']) { const v = document.querySelector(`#fbModal .fbch[data-f="${f}"]`).dataset.v; if (!v) { $('fbMsg').textContent = 'اختر إجابة لكل سؤال قبل الإرسال'; return; } row[f] = v; }
    row.liked_most = $('fbLiked').value.trim().slice(0, 1500) || null; row.improvement_suggestion = $('fbImp').value.trim().slice(0, 1500) || null; row.technical_issue = $('fbIssue').value.trim().slice(0, 1500) || null;
    const { data } = await sb.auth.getSession(); const u = data && data.session && data.session.user;
    if (!u) { $('fbMsg').textContent = 'انتهت الجلسة، سجّل الدخول من جديد'; return; }
    // المادة والصف والقالب من الاختبار الحالي أو من آخر إعدادات المعلم
    const m = (EXAM && EXAM.meta) || {}; const pr = prefs();
    row.subject = EXAM ? (EXAM.subj || pr.subject || null) : (pr.subject || null);
    row.grade = m.sgrade || m.agrade || m.mgrade || m.grade || null; row.template = m.stmpl || m.mtmpl || m.tmpl || null;
    row.user_id = u.id; row.user_email = u.email || null;
    $('fbSend').disabled = true; $('fbMsg').textContent = '';
    const { error } = await sb.from('mihak_feedback').insert(row);
    if (error) { $('fbSend').disabled = false; $('fbMsg').textContent = 'تعذّر الإرسال، تحقق من الاتصال وحاول مجدداً'; return; }
    $('fbForm').hidden = true; $('fbDone').hidden = false;
  };
})();


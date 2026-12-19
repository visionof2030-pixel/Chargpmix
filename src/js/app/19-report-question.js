/* ===== بلاغات الأسئلة: زر «أبلغ عن خطأ في هذا السؤال» في محرر الأسئلة (مجهول) ===== */
(function reportQuestion() {
  const SKIP = '.rpbar, button, .iconbtn, .tg, .tag';
  let CUR = null;
  function qText(card) {
    const c = card.cloneNode(true); c.querySelectorAll(SKIP).forEach((x) => x.remove());
    c.querySelectorAll('input,textarea,select').forEach((el) => { const v = el.tagName === 'SELECT' ? (el.selectedOptions[0] || {}).textContent : el.value; el.replaceWith(document.createTextNode(' ' + (v || '') + ' ')); });
    return (c.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 3800);
  }
  function addBars() {
    document.querySelectorAll('#edBody .it[data-sec]:not([data-rp])').forEach((card) => {
      card.dataset.rp = '1';
      const b = document.createElement('div'); b.className = 'rpbar';
      b.innerHTML = '<button type="button" class="rpbtn" data-rp-open="1"><i class="fas fa-flag"></i> أبلغ عن خطأ في هذا السؤال</button>';
      card.appendChild(b);
    });
  }
  let q = false;
  new MutationObserver(() => { if (q) return; q = true; requestAnimationFrame(() => { q = false; try { addBars(); } catch {} }); }).observe(document.body, { childList: true, subtree: true });
  function ctx(card) {
    const m = (typeof EXAM !== 'undefined' && EXAM && EXAM.meta) || {}; const sj = m.subject || 'en';
    const grade = sj === 'math' ? m.mgrade : sj === 'ar' ? m.agrade : sj === 'sc' ? m.sgrade : m.grade;
    const sec = card.dataset.sec; const i = +card.dataset.i; let js = null;
    try { const arr = typeof EXAM !== 'undefined' && EXAM && EXAM[sec]; const it = Array.isArray(arr) ? arr[i] : null; if (it) js = JSON.parse(JSON.stringify(it, (k, v) => (typeof v === 'string' && v.length > 600 && /^data:/.test(v) ? undefined : v))); } catch {}
    return { subject: sj, grade: grade || '', term: String(m.term || ''), section: String(sec || ''), form: typeof fLetter === 'function' && EXAM ? fLetter(EXAM) : '', json: js };
  }
  function openRp(card) {
    CUR = { card, text: qText(card), c: ctx(card), reason: '' };
    $('rpPv').textContent = CUR.text; $('rpNote').value = ''; $('rpMsg').textContent = ''; $('rpSend').disabled = false;
    document.querySelectorAll('#rpReasons button').forEach((b) => b.classList.remove('on'));
    $('rpForm').hidden = false; $('rpDone').hidden = true; $('rpModal').hidden = false;
  }
  document.addEventListener('click', (e) => {
    const o = e.target.closest('[data-rp-open]'); if (o) { const card = o.closest('.it[data-sec]'); if (card) openRp(card); return; }
    const r = e.target.closest('#rpReasons button'); if (r) { CUR && (CUR.reason = r.dataset.v); document.querySelectorAll('#rpReasons button').forEach((b) => b.classList.toggle('on', b === r)); return; }
    if (e.target === $('rpModal') || e.target.closest('#rpClose') || e.target.closest('#rpDoneClose')) $('rpModal').hidden = true;
  });
  $('rpSend').onclick = async () => {
    if (!CUR) return; if (!CUR.reason) { $('rpMsg').textContent = 'اختر سبب البلاغ أولاً.'; return; }
    $('rpSend').disabled = true; $('rpMsg').textContent = '';
    try {
      const { error } = await sb.rpc('report_question', { p_reason: CUR.reason, p_note: $('rpNote').value.trim() || null, p_subject: CUR.c.subject, p_grade: CUR.c.grade, p_term: CUR.c.term, p_section: CUR.c.section, p_form: CUR.c.form, p_q_text: CUR.text, p_q_json: CUR.c.json, p_app_version: ((document.querySelector('footer span') || {}).textContent || '').replace(/[^\d.]/g, '').slice(0, 20) });
      if (error) throw error;
      $('rpForm').hidden = true; $('rpDone').hidden = false;
    } catch (e) { $('rpSend').disabled = false; $('rpMsg').textContent = /rate limit/.test(String(e && e.message)) ? 'أرسلت بلاغات كثيرة خلال الساعة الأخيرة، حاول لاحقاً.' : 'تعذّر إرسال البلاغ، حاول مرة أخرى.'; }
  };
})();

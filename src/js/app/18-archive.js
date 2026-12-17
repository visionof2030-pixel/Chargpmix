// ===================== أرشيف الاختبارات للمراجعة والتطوير =====================
// صامت تمامًا بالنسبة للمعلم: نسخة «أصلية» عند اكتمال التوليد، ونسخة «نهائية» عند التصدير/الطباعة.
// يقرؤه المالك وحده (سياسة RLS) من لوحة التحكم، ويُفتح بوضع المراجعة: exam-test.html?review=<id>
let ARCH_REVIEW = false;
const ARCH_MAX = 1400000; const ARCH_LAST = {};
function archPack(f) {
  try {
    const s = JSON.stringify(f, (k, v) => (k === '_aid' ? undefined : typeof v === 'string' && v.length > 300 && /^data:/.test(v) ? '' : v));
    return s && s.length < ARCH_MAX ? JSON.parse(s) : null;
  } catch (e) { return null; }
}
function archMeta(f) {
  const m = (f && f.meta) || {}; const sj = m.subject || 'en';
  const grade = sj === 'math' ? m.mgrade : sj === 'ar' ? m.agrade : sj === 'sc' ? m.sgrade : m.grade;
  const type = isWSF(f) ? 'worksheet' : lwOf(m) ? 'lesson_worksheet' : perOf(m) ? 'short' : 'final';
  return { subject: sj, grade: grade || null, term: String(m.term || ''), doc_type: type, template: String(m.tmpl || m.mtmpl || m.stmpl || m.amodel || ''), form: fLetter(f) };
}
const archUuid = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === 'x' ? r : (r & 3) | 8).toString(16); }));
async function archGen(forms) {
  if (ARCH_REVIEW) return;
  try {
    const rows = [];
    forms.forEach((f) => { if (!f) return; const g = archPack(f); if (!g) return; f._aid = f._aid || archUuid(); rows.push({ id: f._aid, ...archMeta(f), gen: g }); });
    if (rows.length) await sb.from('exam_archive').insert(rows);
  } catch (e) {}
}
async function archFinal() {
  if (ARCH_REVIEW) return;
  try {
    for (const f of FORMS) {
      if (!f) continue; const g = archPack(f); if (!g) continue;
      const h = JSON.stringify(g).length + ':' + JSON.stringify(g).slice(-40); // بصمة خفيفة تمنع تكرار الرفع لنفس المحتوى
      if (f._aid && ARCH_LAST[f._aid] === h) continue;
      if (f._aid) { const r = await sb.from('exam_archive').update({ final: g, final_at: new Date().toISOString() }).eq('id', f._aid); if (!r.error) ARCH_LAST[f._aid] = h; }
      else { f._aid = archUuid(); const r = await sb.from('exam_archive').insert({ id: f._aid, ...archMeta(f), gen: g, final: g, final_at: new Date().toISOString() }); if (!r.error) ARCH_LAST[f._aid] = h; }
    }
  } catch (e) {}
}
// ---- وضع المراجعة (للمالك) ----
async function archReviewBoot() {
  const q = new URLSearchParams(location.search); const id = q.get('review'); if (!id) return;
  ARCH_REVIEW = true; saveDraft = function () {}; // لا نلمس مسوّدة المالك
  for (let i = 0; i < 40 && $('app').hidden; i++) await new Promise((r) => setTimeout(r, 250));
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99999;background:#2b4639;color:#fff;padding:8px 14px;font:700 14px Tajawal,Arial,sans-serif;direction:rtl;display:flex;gap:12px;align-items:center;flex-wrap:wrap';
  document.body.appendChild(bar); document.body.style.paddingTop = '44px';
  const say = (h) => { bar.innerHTML = h; };
  try {
    const { data, error } = await sb.from('exam_archive').select('id,created_at,subject,grade,form,gen,final,final_at,note').eq('id', id).maybeSingle();
    if (error || !data) { say('وضع المراجعة: تعذّر فتح الاختبار (لا صلاحية أو حُذف).'); return; }
    const show = (v) => {
      const f = v === 'final' && data.final ? data.final : data.gen;
      if (!loadDraft({ v: 2, forms: [JSON.parse(JSON.stringify(f))], cur: 0 })) { say('وضع المراجعة: تعذّر قراءة الاختبار.'); return; }
      renderEditor(); formsUI(); showStep(2);
      const d = new Date(data.created_at).toLocaleString('ar-SA');
      say(`<span>وضع المراجعة — للقراءة فقط (لا تُحفظ تعديلاتك) · ${v === 'final' && data.final ? 'النسخة النهائية (بعد تعديل المعلم)' : 'النسخة الأصلية (كما ولّدتها الأداة)'} · ${d}</span>` +
        (data.final ? `<button id="archSw" style="background:#c9a45c;border:0;border-radius:8px;padding:4px 12px;font:inherit;cursor:pointer">${v === 'final' ? 'عرض الأصلية' : 'عرض النهائية'}</button>` : '<span>(لم يُصدَّر بعد)</span>') +
        (data.note ? `<span style="background:#fff2;border-radius:8px;padding:2px 10px">ملاحظة: ${String(data.note).replace(/[<>&]/g, '')}</span>` : ''));
      const b = document.getElementById('archSw'); if (b) b.onclick = () => show(v === 'final' ? 'gen' : 'final');
    };
    show(q.get('v') === 'final' ? 'final' : 'gen');
  } catch (e) { console.error(e); say('وضع المراجعة: حدث خطأ.'); }
}
archReviewBoot();

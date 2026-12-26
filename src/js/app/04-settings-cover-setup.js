// ===================== الإعدادات =====================
// توزيع أسئلة اختبار رياضيات المتوسط (الفترة ٢٠ درجة · النهائي ٤٠ درجة): عدد فقرات الاختيار والصح والخطأ ودرجات المقالي
const MCS = { per10: { mc: 5, tf: 2, es: 3 }, per10m: { mc: 10, tf: 4, es: 3 }, pper10: { mc: 3, tf: 1, es: 0 }, pper10m: { mc: 6, tf: 2, es: 0 }, per: { mc: 10, tf: 5, es: 5 }, std: { mc: 20, tf: 10, es: 10 }, pper: { mc: 8, tf: 2, es: 0 }, pstd: { mc: 15, tf: 3, es: 0 } };
const ECS = { g: 9, s: 5, v: 9, r: 9, w: 1, wt: { g: 1, s: 1, v: 1, r: 1 } }; const EC_MAX = { g: 20, s: 15, v: 9, r: 9 }; const EC_TOT = 40;
const ecOn = (p) => !!p && p.subject === 'en' && p.tmpl === 'auto' && !perOf(p);
const isEcnt = (p) => ecOn(p) && p.eg != null && p.ew != null;
const ecSum = (c) => { c = c || ECS; const t = c.wt || ECS.wt; return c.g * t.g + c.s * t.s + c.v * t.v + c.r * t.r + (c.w ? 8 : 0); };
const MCW = { per10: { mc: 1, tf: 1 }, per10m: { mc: 0.5, tf: 0.5 }, pper10: { mc: 1, tf: 1 }, pper10m: { mc: 0.5, tf: 0.5 }, per: { mc: 1, tf: 1 }, std: { mc: 1, tf: 1 }, pper: { mc: 1, tf: 1 }, pstd: { mc: 1, tf: 1 } }; // درجة الفقرة: ½ أو ١ أو ٢
const MCWcur = () => MCW[mcMode()] || MCW.per;
const mcWof = (p) => { const w = (p && p.mwt) || MCW[mcModeOf(p.subject, p.mgrade, perK(p), p.mtmpl)] || {}; return { mc: [0.5, 1, 2].includes(+w.mc) ? +w.mc : 1, tf: [0.5, 1, 2].includes(+w.tf) ? +w.tf : 1 }; };
const fmtN = (n) => ARD(String(Math.round(n * 100) / 100)).replace('.', '٫');
// توسيع وحدات الدرجة إلى فقرات بوزنها: ½ = وحدة واحدة لفقرتين، ٢ = وحدتان لفقرة (من الفصل نفسه ما أمكن)
const wfy = (list, w) => {
  if (w === 0.5) return list.flatMap((t) => [{ ...t, mk: 0.5 }, { ...t, mk: 0.5 }]);
  if (w === 2) { const L = [...list].sort((a, b) => a.ci - b.ci); const out = []; for (let i = 0; i + 1 < L.length; i += 2) out.push({ ...L[i], mk: 2 }); if (L.length % 2) out.push({ ...L[L.length - 1], mk: 1 }); return out; }
  return list;
};
const MC_FIXP = { pper10: 6, pper10m: 6, pper: 6, pstd: 18 }; // الابتدائي: الجمع والطرح الرأسي + المسألة اللفظية ثابتان، و«أكمل» يأخذ الباقي (درجتان لكل فقرة)
const MC_ES = { per10: { 3: [3], 2: [2], 0: [] }, per10m: { 3: [3], 2: [2], 0: [] }, pper10: { 0: [] }, pper10m: { 0: [] }, pper: { 0: [] }, pstd: { 0: [] }, per: { 5: [3, 2], 3: [3], 2: [2], 0: [] }, std: { 10: [3, 3, 2, 2], 8: [3, 3, 2], 6: [3, 3], 5: [3, 2], 3: [3], 0: [] } };
const MC_TOT = { per10: 10, per10m: 10, pper10: 10, pper10m: 10, per: 20, std: 40, pper: 20, pstd: 40 };
const mcModeOf = (subj, grade, per, tm) => (subj === 'math' && /^p\d/.test(grade || '') ? (per ? 'pper' + perSfx(per) : 'pstd') : subj === 'math' && /^m\d/.test(grade || '') ? (per ? 'per' + perSfx(per) : (tm || 'std') === 'std' ? 'std' : '') : '');
const mcMode = () => mcModeOf(document.querySelector('#subj .on')?.dataset.v, $('mgrade') ? $('mgrade').value : '', perKUI(), document.querySelector('#mtmpl .on')?.dataset.v);
const MCcur = () => MCS[mcMode()] || MCS.per;
const isMcnt = (p) => !!p && !!mcModeOf(p.subject, p.mgrade, perK(p), p.mtmpl) && p.mtf != null && p.mess != null;
const mcSum = () => { const c = MCcur(); const w = MCWcur(); return c.mc * w.mc + c.tf * w.tf + c.es + (MC_FIXP[mcMode()] || 0); };
const mcKey = (p) => mcModeOf(p.subject, p.mgrade, perK(p), p.mtmpl);
// عدّادات العلوم: الفتري (٢٠) والنهائي «المتوسط — التصحيح الآلي» (٤٠): اختيار وصح وخطأ ومقالي، والبقية ثابتة (رسم/توصيل/مصطلحات)
const SCS = { per10: { mc: 3, tf: 2, es: 3 }, per10m: { mc: 6, tf: 4, es: 3 }, pprim10: { mc: 4, tf: 2, es: 0 }, pprim10m: { mc: 8, tf: 4, es: 0 }, per: { mc: 6, tf: 4, es: 6 }, pprim: { mc: 7, tf: 4, es: 0 }, auto: { mc: 15, tf: 10, es: 5 }, so30: { mc: 12, tf: 8, es: 5 }, so20: { mc: 8, tf: 5, es: 3 }, dg20: { mc: 8, tf: 6, es: 2 }, is20: { mc: 8, tf: 5, es: 3 } };
const SC_ES = { per10: { 3: [['compare', 2], ['define', 1]], 2: [['explain', 2]], 0: [] }, per10m: { 3: [['compare', 2], ['define', 1]], 2: [['explain', 2]], 0: [] }, pprim10: { 0: [] }, pprim10m: { 0: [] }, per: { 6: [['compare', 2], ['explain', 2], ['define', 1], ['calc', 1]], 4: [['compare', 2], ['explain', 2]], 3: [['compare', 2], ['define', 1]], 2: [['explain', 2]], 0: [] }, pprim: { 0: [] }, auto: { 5: [['compare', 2], ['calc', 1], ['explain', 1], ['define', 1]], 3: [['compare', 2], ['define', 1]], 2: [['compare', 2]], 0: [] }, so30: { 5: [['mix', 2], ['explain', 1], ['explain', 1], ['example', 1]], 4: [['mix', 2], ['explain', 1], ['example', 1]], 3: [['mix', 2], ['explain', 1]], 2: [['explain', 1], ['example', 1]], 0: [] }, so20: { 5: [['mix', 2], ['explain', 1], ['explain', 1], ['example', 1]], 4: [['mix', 2], ['explain', 1], ['example', 1]], 3: [['mix', 2], ['explain', 1]], 2: [['explain', 1], ['example', 1]], 0: [] }, dg20: { 4: [['mix', 2], ['explain', 1], ['example', 1]], 3: [['mix', 2], ['explain', 1]], 2: [['explain', 1], ['example', 1]], 0: [] }, is20: { 5: [['mix', 2], ['explain', 1], ['explain', 1], ['example', 1]], 4: [['mix', 2], ['explain', 1], ['example', 1]], 3: [['mix', 2], ['explain', 1]], 2: [['explain', 1], ['example', 1]], 0: [] } };
const SCW = { per10: { mc: 1, tf: 1 }, per10m: { mc: 0.5, tf: 0.5 }, pprim10: { mc: 1, tf: 1 }, pprim10m: { mc: 0.5, tf: 0.5 }, per: { mc: 1, tf: 1 }, pprim: { mc: 1, tf: 1 }, auto: { mc: 1, tf: 1 }, so30: { mc: 1, tf: 1 }, so20: { mc: 1, tf: 1 }, dg20: { mc: 1, tf: 1 }, is20: { mc: 1, tf: 1 } };
const SCWcur = () => SCW[scMode()] || SCW.per;
const scWof = (p) => { const w = (p && p.swt) || SCW[scModeOf(p.subject, p.sgrade, perK(p), p.stmpl)] || {}; return { mc: [0.5, 1, 2].includes(+w.mc) ? +w.mc : 1, tf: [0.5, 1, 2].includes(+w.tf) ? +w.tf : 1 }; };
const SC_FIX = { per10: 2, per10m: 2, pprim10: 4, pprim10m: 4, per: 4, pprim: 9, auto: 10, so30: 5, so20: 4, dg20: 4, is20: 4 }; const SC_TOT = { so30: 30, so20: 20, dg20: 20, is20: 20, per10: 10, per10m: 10, pprim10: 10, pprim10m: 10, per: 20, pprim: 20, auto: 40 };
// الجزء الثابت في فتري العلوم يمكن حذفه كله أو إبقاء التوصيل فقط/المصطلحات فقط (الابتدائي): الخيار sfix = all | m | t | none
const SCFX = {}; const SC_FPARTS = { pprim: { m: 4, t: 5 }, pprim10: { m: 2, t: 2 }, pprim10m: { m: 2, t: 2 } };
const scFixSel = (md) => SCFX[md] || 'all';
const scFixOf = (md, sel) => { sel = sel || 'all'; const fp = SC_FPARTS[md]; if (fp) return (sel === 'all' || sel === 'm' ? fp.m : 0) + (sel === 'all' || sel === 't' ? fp.t : 0); if (/^(per|so|dg|is)/.test(md) && sel === 'none') return 0; return SC_FIX[md]; };
const SC_PREF = { compare: ['ت', 'س'], explain: ['س', 'ت'], define: ['م', 'ت'], calc: ['ت', 'س'], analyze: ['س', 'ت'], discuss: ['س', 'ت'], example: ['م', 'ت'], mix: ['ت', 'س'], classify: ['ت', 'م'], order: ['ت', 'س'] };
const SCET = { per: [], auto: [] }; // نوع كل فقرة مقالية يحدده المعلم (يتجاوز الافتراضي)
const scEtOf = (p) => { const md = scModeOf(p.subject, p.sgrade, perK(p), p.stmpl); return Array.isArray(p.sset) && p.sset.length ? p.sset : (SCET[md] || []); };
const scModeOf = (subj, g, per, tm) => (subj === 'sc' ? (/^so/.test(g || '') ? (/t$/.test(per) ? 'so30' : 'so20') : /^dg/.test(g || '') ? 'dg20' : /^is/.test(g || '') ? 'is20' : /^[gp]/.test(g || '') ? (per ? 'pprim' + perSfx(per) : '') : per ? 'per' + perSfx(per) : (tm || 'auto') === 'auto' ? 'auto' : '') : '');
const scMode = () => scModeOf(document.querySelector('#subj .on')?.dataset.v, $('sgrade') ? $('sgrade').value : '', perKUI(), document.querySelector('#stmpl .on')?.dataset.v);
const SCcur = () => SCS[scMode()] || SCS.per;
const isScCnt = (p) => !!p && !!scModeOf(p.subject, p.sgrade, perK(p), p.stmpl) && p.smc != null && p.ses != null && !nfOf(p);
// القيم الافتراضية للتوزيع (لزر «إعادة ضبط التوزيع»)
const DEF = JSON.parse(JSON.stringify({ MCS, MCW, SCS, SCW, ECS }));
const resetObj = (cur, def) => { if (!cur || !def) return; for (const k of Object.keys(cur)) delete cur[k]; Object.assign(cur, JSON.parse(JSON.stringify(def))); };
function distReset(which) {
  try {
    if (which === 'mc') { const md = mcMode(); resetObj(MCS[md], DEF.MCS[md]); resetObj(MCW[md], DEF.MCW[md]); }
    else if (which === 'sc') { const md = scMode(); resetObj(SCS[md], DEF.SCS[md]); resetObj(SCW[md], DEF.SCW[md]); if (SCET[md]) SCET[md] = []; delete SCFX[md]; }
    else if (which === 'ec') resetObj(ECS, DEF.ECS);
    else if (which === 'ep') delete EPS[epK()];
    else if (which === 'ac') { const k = acKeyDom(); delete ACS[k]; delete ACW[k]; }
    savePrefs(); mcntUI(); scntUI(); ecntUI(); epntUI(); acntUI(); toast('أُعيد التوزيع إلى الوضع الافتراضي.');
  } catch (e) { console.error(e); }
}
function prefs() {
  return {
    grade: $('grade').value, term: $('term').value, dirCity: dirCity($('directorate').value), directorate: dirPhrase(dirCity($('directorate').value), document.querySelector('#subj .on')?.dataset.v || 'en'), school: $('school').value.trim(), teacher: $('teacher').value.trim(),
    year: $('year').value.trim(), time: $('time').value.trim(), simple: !!$('simpleMode')?.checked, pat: { m: $('patMcq') ? $('patMcq').value : '', c: $('patCustom') ? $('patCustom').value : '', tf: $('patTf') ? $('patTf').value : '', tc: $('patTfC') ? $('patTfC').value : '', tr: !!$('patTfR')?.checked, p: $('patPic') ? $('patPic').value : '' },
    diff: document.querySelector('#diff .on')?.dataset.v || 'medium', cmode: document.querySelector('#cmode .on')?.dataset.v || 'guided',
    tmpl: ((v) => (v === 'autoL' ? 'auto' : v))(document.querySelector('#tmpl .on')?.dataset.v || 'ministry'), bigHead: document.querySelector('#tmpl .on')?.dataset.v === 'autoL', gcount: +(document.querySelector('#gcount .on')?.dataset.v || 9),
    forms: ['A', ...['B', 'C', 'D'].filter((l) => $('f' + l)?.checked)], twoForms: !!$('fB')?.checked, gender: document.querySelector('#gender .on')?.dataset.v || 'm', gman: !!($('gender') && $('gender').dataset.man === '1'),
    period: document.querySelector('#ptype .on')?.dataset.v || '', wk: document.querySelector('#pkind .on')?.dataset.v || '', lw: document.querySelector('#lw .on')?.dataset.v || '', pics: $('perPics') ? $('perPics').checked : true, ...picPref(), lwg: +($('lwG') || {}).value || 5, lwv: +($('lwV') || {}).value || 0, lws: +($('lwS') || {}).value || 0, ep: { ...EPcur() }, ptot: +(document.querySelector('#ptot .on')?.dataset.v || 20), phalf: document.querySelector('#phalf .on')?.dataset.v === 'm' ? 'm' : 'q', subject: document.querySelector('#subj .on')?.dataset.v || 'en', mgraphs: +(document.querySelector('#mgraphs .on')?.dataset.v ?? 3), acm: ACS[acKeyDom()] ? { ...ACS[acKeyDom()] } : null, acw: ACW[acKeyDom()] ? { ...ACW[acKeyDom()] } : null, eg: ECS.g, es: ECS.s, ev: ECS.v, er: ECS.r, ew: ECS.w ? 1 : 0, ewt: { ...ECS.wt }, alsk: arSkipNow(), mmc: MCcur().mc, mtf: MCcur().tf, mess: MCcur().es, mwt: { ...MCWcur() }, smc: SCcur().mc, swt: { ...SCWcur() }, sset: [...(SCET[scMode()] || [])], stf2: SCcur().tf, ses: SCcur().es, mtmpl: document.querySelector('#mtmpl .on')?.dataset.v || 'std', mgrade: $('mgrade') ? $('mgrade').value : 'm3', agrade: $('agrade') ? $('agrade').value : 'm1', kfd: document.querySelector('#kfd .on')?.dataset.v || '', sgrade: $('sgrade') ? $('sgrade').value : 'm2', stmpl: document.querySelector('#stmpl .on')?.dataset.v || 'auto', pform: NFSEL[nfG($('sgrade') ? $('sgrade').value : '')] || '', pforms: { ...NFSEL }, stf: !!($('stf') && $('stf').checked), sfix: scFixSel(scMode()), snoess: !!($('snoess') && $('snoess').checked), snocmp: !!($('scNoCmp') && $('scNoCmp').checked), snoblank: !!($('scNoBlank') && $('scNoBlank').checked), sdiag: scPerOn() ? $('perPics').checked : (!$('sdiag') || $('sdiag').checked), spic: scPerOn() ? $('perPics').checked : (!$('spic') || $('spic').checked), model: document.querySelector('#amodel .on')?.dataset.v || 'A',
  };
}
function termUnits(g, t) { const b = C[g]; const r = b.terms[t] || b.terms[1]; const [a, z] = r; return b.units.filter((u) => u.u >= a && u.u <= z); }
// الصفان الأول والثاني: الفصل الأول فقط حالياً (الجزء الثاني من الكتاب يُضاف لاحقاً)
function fixTerm() { const g = $('grade').value; const sj = (typeof prefs === 'function' && prefs().subject) || ''; const has2 = ['ar', 'math', 'sc'].includes(sj) || !!(C[g] && C[g].terms[2]); const o = $('term').querySelector('option[value="2"]'); if (o) o.disabled = !has2; if (!has2 && $('term').value === '2') $('term').value = '1'; }
function renderUnits() {
  const p = prefs(); const box = $('units'); box.innerHTML = '';
  for (const u of termUnits(p.grade, p.term).slice().sort((a, b) => a.u - b.u)) {
    const l = document.createElement('label');
    const sk = (lsSkip(`en|${p.grade}|${p.term}`)[u.u]) || [];
    l.innerHTML = `<input type="checkbox" checked value="${u.u}"><span class="un">الوحدة ${u.u}</span><bdi dir="ltr">${esc(u.title)}</bdi><button type="button" class="lsb-t" data-u="${u.u}">القواعد <span class="lsn"></span> ▾</button>`; l.title = u.title;
    box.appendChild(l);
    const pn = document.createElement('div'); pn.className = 'lsp'; pn.hidden = true; pn.dataset.u = u.u;
    pn.innerHTML = `<button type="button" class="lsx all" data-u="${u.u}">كل النقاط</button>` + u.grammar.map((g, gi) => `<button type="button" class="lsx${sk.includes(gi) ? '' : ' on'}" data-u="${u.u}" data-gi="${gi}"><bdi>${esc(g)}</bdi></button>`).join('');
    box.appendChild(pn);
  }
  perApply('units', termUnits(p.grade, p.term).slice().sort((a, b) => a.u - b.u).map(() => 1));
  unitsUI(); enLsCount();
}
function unitsUI() {
  const all = [...document.querySelectorAll('#units input')]; const on = all.filter((x) => x.checked).length;
  $('uCount').textContent = `(${on} من ${all.length})`;
  $('uAll').textContent = on === all.length ? 'إلغاء الكل' : 'تحديد الكل';
}
function enLsCount() {
  document.querySelectorAll('#units .lsp').forEach((pn) => { const all = pn.querySelectorAll('.lsx[data-gi]'); const on = pn.querySelectorAll('.lsx.on[data-gi]'); const t = document.querySelector(`#units .lsb-t[data-u="${pn.dataset.u}"] .lsn`); if (t) t.textContent = on.length === all.length ? '(الكل)' : `(${ARD(on.length)} من ${ARD(all.length)})`; });
}
function selectedUnits() {
  const p = prefs(); const ids = [...document.querySelectorAll('#units input:checked')].map((i) => +i.value); const sk = lsSkip(`en|${p.grade}|${p.term}`);
  // نقاط القواعد غير المختارة تُستبعد (نقطة واحدة على الأقل تبقى دائماً)
  return C[p.grade].units.filter((u) => ids.includes(u.u)).map((u) => { const off = sk[u.u] || []; if (!off.length) return u; const g = u.grammar.filter((_, gi) => !off.includes(gi)); return g.length ? { ...u, grammar: g } : u; });
}
// ===================== الكليشة (صفحة غلاف) =====================
const COV_K = 'enjaz_cover_v1'; const COV_SEL_K = 'enjaz_cover_sel_v2';
/*@@include data/cov_img.js@@*/
const CV = Object.assign({ sel: '', me: false }, lsGet(COV_SEL_K) || {});
const saveCV = () => lsSet(COV_SEL_K, CV);
function coverGet() { const c = lsGet(COV_K); return c && c.img ? c : null; }
const coverBuilt = () => CV.sel === 'b1' || CV.sel === 'b2';
const coverOn = () => coverBuilt() || (CV.sel === 'up' && !!coverGet());
const coverNone = () => !coverOn() && CV.sel === 'none';
const coverAny = () => coverOn() || coverNone();
// بيانات الكليشة من الاختبار (أو من الإعدادات الحالية قبل التوليد)
let COV_ALT = null; // null: يُحدَّد من النموذج الحالي؛ true/false: لتجهيز صورة كليشة Word لكل نوع
function covData() {
  const ex = EXAM; const m = ex ? ex.meta : prefs(); const sk = ex ? (ex.subj || 'en') : (document.querySelector('#subj .on')?.dataset.v || 'math');
  const sum = (l) => (l || []).reduce((a, x) => a + (+x.mk || 0), 0);
  let grade = ''; let subj = 'رياضيات'; let secs = [];
  try {
    if (sk === 'ar') { grade = (aspecOf(m) || {}).grade; subj = arSubjName(m.agrade); secs = ex ? ((ex.ar && ex.ar.Q) || []).map((q) => +q.mk || 0) : []; }
    else if (sk === 'en') {
      const pr = /^(wc1|wc2|wc3|tg1|tg2|tg3)$/.test(m.grade || ''); grade = pr ? peGrade(m).ar : (AR_GRADE_EN[m.grade] || ''); subj = 'اللغة الإنجليزية';
      secs = perOf(m) ? enPer(m).mk.filter((x, i) => enPer(m).pres[i]) : pr ? (m.tmpl === 'pC' ? PC_MK : PE_MK).slice() : m.tmpl === 'auto' ? [9, 5, 9, 9, 8] : [8, 9, 9, 9, 5];
    }
    else if (sk === 'sc') { grade = (scSpecOf(m) || {}).grade; subj = scSubjName(m); secs = ex ? ((ex.sc && ex.sc.Q) || []).map((q) => +q.mk || 0) : []; }
    else { grade = (MATH_SPECS[mspecKey(m)] || {}).grade; subj = 'رياضيات'; secs = ex && isMathF(ex) ? mSecOrder(ex).map((k) => (k === 'gf' ? sum(ex.essay.filter((x) => x.kind === 'gfill')) : k === 'essay' ? sum(ex.essay.filter((x) => x.kind !== 'gfill')) : sum(ex[k]))) : []; }
  } catch {}
  if (!secs.length) secs = [25, 15];
  const hs = (s0) => (sk === 'en' ? String(s0 || '') : hasAr(s0) ? s0 : '');
  return { alt: COV_ALT == null ? isAltM(m) : COV_ALT, school: hs(m.school), teacher: hs(m.teacher), dir: mDir(m), yr: ARD(String(m.year || '').trim() || '١٤٤٨'), period: perOf(m), term: m.term === '2' ? 'الثاني' : 'الأول', round: roundAr(m).replace('الدور ', ''), grade: grade || '', subj, time: perOf(m) ? perTimeAr(m) : hasAr(m.time) ? m.time : (sk === 'math' ? 'ساعتان ونصف' : sk === 'en' ? (/^\s*(2|two)\b/i.test(m.time || '') ? 'ساعتان' : /^\s*1\b(?!\.5)/.test(m.time || '') ? 'ساعة' : 'ساعة ونصف') : 'ساعتان'), secs, total: secs.reduce((a, b) => a + b, 0), form: ARD({ A: 1, B: 2, C: 3, D: 4 }[(m.form || 'A')] || 1), qp: window.__qp ? ARD(window.__qp) : '٤' };
}
const cvE = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function cov1HTML(v) {
  const me = CV.me && v.teacher ? cvE(v.teacher) : '';
  const rh = (100 / (v.secs.length + 5.6)).toFixed(2) + '%';
  const rows = v.secs.map((mk, i) => `<tr style="height:${rh}"><td class="q">${ARD(i + 1)}<small>(${ARD(mk)})</small></td><td></td><td></td><td class="nm">${me}</td><td></td><td></td><td></td></tr>`).join('');
  return `<div class="cv cv1">
  <div class="c1top"><div class="r">المملكة العربية السعودية<br>وزارة التعليم<br>${cvE(v.dir)}<br>الشؤون التعليمية<br>إدارة الاختبارات والقبول</div><div class="c"><img src="${LOGO}" alt=""></div><div class="l">${cvE(v.school) || 'مدرسة ....................'}<br>العام الدراسي ${v.yr}هـ<br>الفصل الدراسي (${v.term}) الدور (${v.round})</div></div>
  <div class="c1band"><span class="a">اسم النموذج</span><span class="b">${v.period ? `البيانات الأولية لورقة أسئلة ${v.period === '2' ? 'الفترة الثانية' : 'الفترة الأولى'}` : (v.alt ? 'البيانات الأولية لورقة أسئلة الاختبار البديل' : 'البيانات الأولية لورقة الأسئلة')}</span><span class="a">رقم نموذج</span><span class="n">( ${v.form} )</span></div>
  <table class="c1t"><tr><td class="k">العام الدراسي</td><td>${v.yr}هـ</td></tr><tr><td class="k">الفصل الدراسي</td><td>${v.term}</td></tr><tr><td class="k">الدور</td><td>${v.round}</td></tr><tr><td class="k">الصف / المستوى</td><td><b>${cvE(v.grade)}</b></td></tr><tr><td class="k">المسار</td><td><b>انتظام</b></td></tr><tr><td class="k">المادة</td><td><b>${cvE(v.subj)}</b></td></tr><tr><td class="k">الزمن</td><td><b>${cvE(v.time)}</b></td></tr><tr><td class="k">عدد الأسئلة</td><td><b>${ARD(v.secs.length)}</b></td></tr><tr><td class="k">عدد الأوراق</td><td><b class="cvqp">${v.qp}</b></td></tr></table>
  <table class="c1n"><tr><td class="k">اسم الطالب</td><td></td><td class="k s">رقم الجلوس</td><td class="sv"></td></tr></table>
  <table class="c1m"><tr style="height:1px"><td colspan="7" class="h">بيان تقدير الدرجات</td></tr>
  <tr style="height:1px"><td rowspan="2" class="q h">رقم السؤال<small>(الدرجة)</small></td><td colspan="2" class="h">الدرجة المستحقة</td><td colspan="2" class="h">المصحح</td><td colspan="2" class="h">المراجع</td></tr>
  <tr style="height:1px"><td class="h">رقماً</td><td class="h">كتابة</td><td class="h">الاسم</td><td class="h">التوقيع</td><td class="h">الاسم</td><td class="h">التوقيع</td></tr>
  ${rows}<tr style="height:${rh}"><td class="q">المجموع<small>(${ARD(v.total)})</small></td><td></td><td></td><td class="l" colspan="2">جمعه: ${me}</td><td class="l" colspan="2">راجعه:</td></tr>
  <tr style="height:${rh}"><td class="q">الدرجة بعد المراجعة</td><td colspan="2"></td><td class="l" colspan="4">التوقيع:</td></tr></table></div>`;
}
function cov2HTML(v) {
  const me = CV.me && v.teacher ? cvE(v.teacher) : '';
  const ord = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن'];
  const rh = (100 / (v.secs.length + 3.2)).toFixed(2) + '%';
  const rows = v.secs.map((mk, i) => `<tr style="height:${rh}"><td class="q">${ord[i] || ARD(i + 1)}<small>(${ARD(mk)} درجة)</small></td><td></td><td></td><td class="nm">${me}</td><td></td></tr>`).join('');
  return `<div class="cv cv2">
  <div class="c2b"><img src="${COV_IMG.bsm}" alt=""></div>
  <div class="c2box"><div class="r"><img class="kg" src="${COV_IMG.kg}" alt=""><br>وزارة التعليم<br>${cvE(v.dir)}<br><b>${cvE(v.school) || '....................'}</b></div><div class="c"><img src="${LOGO}" alt=""></div><div class="l"><img src="${COV_IMG.v30}" alt=""></div></div>
  <table class="c2n"><tr><td class="k">اسم الطالب</td><td></td></tr></table>
  <table class="c2i"><tr><td class="k">الصف الدراسي</td><td class="k">المادة</td><td class="k">عدد صفحات الأسئلة</td><td class="k">زمن الاختبار</td><td class="k">التاريخ</td></tr><tr><td>${cvE(v.grade)}</td><td>${cvE(v.subj)}</td><td class="cvqp">${v.qp}</td><td>${cvE(v.time)}</td><td>&nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;/ ${v.yr}هـ</td></tr></table>
  <div class="c2m"><div class="t">${v.period ? `أسئلة اختبار ${v.period === '2' ? 'الفترة الثانية' : 'الفترة الأولى'} – الفصل الدراسي ${v.term} لعام ${v.yr}هـ` : v.alt ? `أسئلة الاختبار البديل للدور ${v.round} – الفصل الدراسي ${v.term} لعام ${v.yr}هـ` : `أسئلة اختبار الفصل الدراسي ${v.term} (الدور ${v.round}) لعام ${v.yr}هـ`}</div>
  <div class="bd"><table><tr style="height:1px"><td rowspan="2" class="k">الأسئلة</td><td colspan="2" class="k">الدرجة</td><td rowspan="2" class="k">المعلم المصحح وتوقيعه</td><td rowspan="2" class="k">المراجع وتوقيعه</td></tr><tr style="height:1px"><td class="k">رقماً</td><td class="k">كتابة</td></tr>${rows}<tr style="height:${rh}"><td class="q">المجموع<small>(${ARD(v.total)})</small></td><td></td><td></td><td></td><td></td></tr></table>
  <ul><li>استفتح بالبسملة والدعاء بالتيسير والتوفيق من الله.</li><li>ثق بنفسك وعقلك وأنك قادر على الحل.</li><li>الكتابة بالقلم لون أزرق في ورقة الإجابة.</li></ul></div></div></div>`;
}
const COV_CSS = `.cv{direction:rtl;font-family:inherit;color:#000;box-sizing:border-box;padding:6px 4px;height:100%;display:flex;flex-direction:column;gap:12px}
.cv table{border-collapse:collapse;width:100%}.cv td{border:1.4px solid #000;padding:5px 8px;text-align:center;font-size:14px;line-height:1.5}.cv small{display:block;font-size:11px;color:#333;font-weight:400}
.cv1{gap:12px;border:3px solid #000;padding:12px 14px;height:calc(100% - 8px)}.cv1 td{font-size:15px}.c1top{display:flex;align-items:center;justify-content:space-between;border-bottom:1.4px solid #000;padding:6px 10px 12px}.c1top .r,.c1top .l{font-size:14px;line-height:1.9;width:36%}.c1top .r{text-align:right}.c1top .l{text-align:right}.c1top .c{text-align:center}.c1top img{height:84px}
.c1band{display:flex;border:1.4px solid #000;background:#c6e0b4;font-weight:700;font-size:15px}.c1band span{padding:6px 10px;border-left:1.4px solid #000;text-align:center}.c1band .b{flex:1;font-weight:700}.c1band .a{color:#c00000}.c1band .n{width:90px;border-left:0}
.c1t td.k{width:50%;font-weight:600}.c1t td{height:34px}.c1n td{height:44px}.c1n td.k{width:15%;font-weight:600}.c1n td.s{width:15%}.c1n td.sv{width:20%}
.c1m{flex:1}.c1m td.h{font-weight:600;background:#fff;padding:7px 8px}.c1m td.q{width:11%;font-weight:600}.c1m tr.sp{display:none}.c1m td.l{text-align:right}.c1m td.nm{font-size:15px;font-weight:700}
.cv2{gap:10px;border:4px double #000;padding:10px 12px;height:calc(100% - 6px)}.c2b{text-align:center}.c2b img{height:62px}.c2box{display:flex;align-items:center;justify-content:space-between;border:1.4px solid #000;padding:8px 12px}.c2box .r{font-size:13px;line-height:1.9;width:38%;text-align:right}.c2box .kg{height:22px}.c2box .c img{height:60px}.c2box .l{width:32%;text-align:left}.c2box .l img{height:72px}
.c2n td{height:42px}.c2n td.k{width:16%;font-weight:700;font-size:16px}.c2i td.k,.c2m td.k{background:#dbe5f1;font-weight:700}.c2i td{height:34px}
.c2m{border:1.4px solid #000;flex:1;display:flex;flex-direction:column}.c2m .t{background:#dbe5f1;font-weight:800;font-size:16px;text-align:center;padding:10px;border-bottom:1.4px solid #000}.c2m .bd{display:flex;gap:10px;padding:10px;flex:1}.c2m .bd table{width:66%;align-self:stretch}.c2m .bd td{height:44px}.c2m .bd td.q{font-weight:700}.c2m .bd td.nm{font-size:15px;font-weight:700}.c2m ul{flex:1;margin:0;padding:10px 14px 0 0;font-size:13px;line-height:2;text-align:right}`;
function coverHTML() {
  if (!coverOn()) return '';
  const g = pvGeom();
  const wrap = (inner) => `<div class="covpg" style="height:${g.pageH}px;overflow:hidden;break-inside:avoid;page-break-inside:avoid">${inner}</div>`;
  if (coverBuilt()) { const v = covData(); return wrap(CV.sel === 'b1' ? cov1HTML(v) : cov2HTML(v)); }
  const c = coverGet(); return wrap(`<div style="height:100%;display:flex;align-items:center;justify-content:center"><img src="${c.img}" alt="" style="max-width:100%;max-height:100%;object-fit:contain"></div>`);
}
// عدد صفحات الأسئلة يُحدَّث بعد الترتيب (الكليشة صفحة مستقلة قبلها)
function covFixPages(root, n, pageH) {
  // لكل كليشة عدد صفحات أسئلة نموذجها هو (الأساسي والبديل قد يختلفان)؛ صفحات نموذج الإجابة لا تُحسب: نقطع العدّ عند أول صفحة إجابة بعدها
  try {
    const b0 = root.getBoundingClientRect().top; const pg = (e) => Math.round((e.getBoundingClientRect().top - b0) / pageH);
    const ks = pageH ? [...root.querySelectorAll('.keypage')].filter((e) => e.textContent.trim().length > 0).map(pg).sort((x, y) => x - y) : [];
    root.querySelectorAll('.cvqp').forEach((e) => {
      const cv = e.closest('.covpg'); const p0 = cv && pageH ? pg(cv) : 0; const nx = ks.find((k) => k >= p0 + 2);
      const end = nx != null ? Math.min(nx, n) : n; const q = Math.max(1, end - p0 - 1); e.textContent = ARD(q); window.__qp = q;
    });
  } catch (e) {}
}
// ملف Word: الكليشة صورة تُرسَم مسبقاً (قبل بناء الملف)
const COV_DX = { k: '', u: '', w: 0, h: 0, ua: '', wa: 0, ha: 0 };
async function coverPrep() {
  if (!coverOn()) return;
  if (CV.sel === 'up') { const c = coverGet(); COV_DX.u = c.img; COV_DX.w = c.w; COV_DX.h = c.h; COV_DX.k = ''; COV_DX.ua = ''; return; }
  const g = pvGeom(); const key = coverHTML() + g.iw;
  if (COV_DX.k === key) return;
  if (!window.html2canvas) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
  const shot = async (alt) => { // كليشة الاختبار الأساسي والبديل (يُكتب عليها «اختبار بديل» تحت اسم المدرسة)
    COV_ALT = alt; let html; try { html = coverHTML(); } finally { COV_ALT = null; }
    const host = document.createElement('div'); host.style.cssText = `position:fixed;left:0;top:0;z-index:-1;background:#fff;width:${g.iw}px`; host.innerHTML = `<div class="msheet">${html}</div>`; document.body.appendChild(host);
    try {
      await Promise.race([Promise.all([...host.querySelectorAll('img')].map((im) => (im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; })))), new Promise((r) => setTimeout(r, 3000))]);
      const cv = await window.html2canvas(host.firstElementChild.firstElementChild, { scale: 2, backgroundColor: '#ffffff', useCORS: true });
      return { u: cv.toDataURL('image/jpeg', 0.93), w: cv.width, h: cv.height };
    } finally { host.remove(); }
  };
  const n = await shot(false); COV_DX.u = n.u; COV_DX.w = n.w; COV_DX.h = n.h;
  const a = await shot(true); COV_DX.ua = a.u; COV_DX.wa = a.w; COV_DX.ha = a.h;
  COV_DX.k = key;
}
function coverDocx(D, k) {
  if (!coverOn() || !COV_DX.u) return;
  const alt = !!(COV_DX.ua && CV.sel !== 'up' && typeof EXAM !== 'undefined' && EXAM && isAltM(EXAM.meta)); const U = alt ? COV_DX.ua : COV_DX.u; const W = alt ? COV_DX.wa : COV_DX.w; const H = alt ? COV_DX.ha : COV_DX.h;
  const u8 = b64u8(U); const mw = 640, mh = 930; const r = Math.min(mw / W, mh / H);
  k.push(new D.Paragraph({ alignment: D.AlignmentType.CENTER, spacing: { before: 0, after: 0 }, children: [new D.ImageRun({ data: u8, transformation: { width: Math.round(W * r), height: Math.round(H * r) } }), new D.PageBreak()] }));
}
function covImgToDataUrl(src, maxW) {
  return new Promise((res, rej) => { const im = new Image(); im.onload = () => { const k = Math.min(1, maxW / im.naturalWidth); const cv = document.createElement('canvas'); cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k); const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height); res({ img: cv.toDataURL('image/jpeg', 0.9), w: cv.width, h: cv.height }); }; im.onerror = rej; im.src = src; });
}
async function covFromPdf(file) {
  if (!window.pdfjsLib) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
  try { const w = await (await fetch('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js')).text(); window.pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([w], { type: 'text/javascript' })); } catch { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'; }
  const doc = await window.pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const pg = await doc.getPage(1); const v0 = pg.getViewport({ scale: 1 }); const vp = pg.getViewport({ scale: Math.min(3, 1500 / v0.width) });
  const cv = document.createElement('canvas'); cv.width = Math.round(vp.width); cv.height = Math.round(vp.height);
  const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);
  await pg.render({ canvasContext: cx, viewport: vp }).promise;
  return { img: cv.toDataURL('image/jpeg', 0.9), w: cv.width, h: cv.height };
}
async function covFromDocx(file) {
  if (!window.JSZip) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js');
  if (!window.docx || !window.docx.renderAsync) await loadScript('https://cdn.jsdelivr.net/npm/docx-preview@0.3.3/dist/docx-preview.min.js');
  if (!window.html2canvas) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
  const host = document.createElement('div'); host.style.cssText = 'position:fixed;left:0;top:0;z-index:-1;background:#fff';
  document.body.appendChild(host);
  try {
    await window.docx.renderAsync(await file.arrayBuffer(), host, null, { breakPages: true, ignoreLastRenderedPageBreak: false, inWrapper: false });
    await new Promise((r) => setTimeout(r, 300));
    const pg = host.querySelector('section.docx') || host.firstElementChild;
    const cv = await window.html2canvas(pg, { scale: 1.6, backgroundColor: '#ffffff', useCORS: true });
    return { img: cv.toDataURL('image/jpeg', 0.9), w: cv.width, h: cv.height };
  } finally { host.remove(); }
}
// ----- واجهة الإعداد -----
function covUI() {
  const c = coverGet();
  document.querySelectorAll('#covSeg button').forEach((b) => b.classList.toggle('on', b.dataset.v === CV.sel));
  $('covBuiltBox').style.display = coverBuilt() ? 'block' : 'none';
  $('covUpBox').style.display = CV.sel === 'up' ? 'block' : 'none';
  $('covMe').checked = !!CV.me;
  $('covHint').textContent = { '': 'تُطبع ترويسة الورقة المدمجة كما هي.', none: 'تُطبع الأسئلة فقط لتضع كليشة مدرستك عند التصوير.', b1: '', b2: '', up: '' }[CV.sel] || '';
  const th = $('covThumb'); th.style.display = c ? '' : 'none'; if (c) th.src = c.img;
  $('covDel').style.display = c ? '' : 'none';
  $('covMsg').textContent = c ? 'الكليشة: ' + (c.name || '') : 'لم ترفع كليشة بعد.';
  if (typeof pvCovSync === 'function') pvCovSync();
}
function covPreviewModal() {
  if (!coverOn()) return;
  const g = pvGeom(); const ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(20,25,20,.75);overflow:auto;padding:12px;direction:rtl';
  const sc = Math.min(1, (Math.min(window.innerWidth, 820) - 40) / g.iw);
  ov.innerHTML = `<div style="max-width:860px;margin:0 auto"><div style="display:flex;justify-content:space-between;align-items:center;color:#fff;margin-bottom:8px"><b>معاينة الكليشة ${CV.sel === 'b1' ? '١' : CV.sel === 'b2' ? '٢' : ''}</b><button type="button" class="btn" id="covPvX">إغلاق</button></div><div style="width:${Math.round(g.iw * sc)}px;height:${Math.round(g.pageH * sc)}px;margin:0 auto;background:#fff;box-shadow:0 4px 30px rgba(0,0,0,.4);overflow:hidden;position:relative"><div class="msheet" style="width:${g.iw}px;transform:scale(${sc});transform-origin:top right;position:absolute;right:0;top:0">${coverHTML()}</div></div><div style="color:#ddd;font-size:12px;text-align:center;margin-top:8px">هكذا تظهر الصفحة الأولى، وتُحدَّث بياناتها تلقائياً مع كل اختبار.</div></div>`;
  document.body.appendChild(ov); ov.querySelector('#covPvX').onclick = () => ov.remove();
}

// ----- توزيع اختبار الفترة وعدّاداته ومعاينة شكل الورقة -----
function mcntUI() {
  const md = mcMode(); const box = $('mcnt'); if (!box) return;
  box.hidden = !md; if (!md) return;
  const C = MCS[md]; const T = MC_TOT[md]; const esOpts = Object.keys(MC_ES[md]).map(Number).sort((a, b) => b - a); const PF = MC_FIXP[md];
  if ($('mcEsRow')) $('mcEsRow').hidden = PF != null;
  if ($('mcFix')) { $('mcFix').hidden = PF == null; if (PF != null) $('mcFix').textContent = `ثابت في النموذج: الجمع والطرح الرأسي والمسألة اللفظية (${ARD(PF)} درجات)، وما يتبقى يملؤه قسم «أكمل» (درجتان لكل فقرة).`; }
  $('mcTitle').textContent = `(المجموع ${ARD(T)} درجة)`;
  const sel = $('mcEs'); const sig = esOpts.join(',');
  if (sel.dataset.sig !== sig) { sel.dataset.sig = sig; sel.innerHTML = esOpts.map((v) => `<option value="${v}">${v === 0 ? 'بدون مقالي' : v === 2 ? 'درجتان' : ARD(v) + ' درجات (' + MC_ES[md][v].map(ARD).join(' + ') + ')'}</option>`).join(''); }
  $('mcV_mc').textContent = ARD(C.mc); $('mcV_tf').textContent = ARD(C.tf); sel.value = String(C.es); const W = MCWcur(); for (const k of ['mc', 'tf']) { const ws = box.querySelector(`[data-wt="${k}"]`); if (ws) ws.value = String(W[k]); }
  if (PF != null) { const rem = T - C.mc * W.mc - C.tf * W.tf - PF; const el0 = $('mcSum'); const ok0 = rem >= 0 && rem % 2 === 0; el0.className = 'mcsum ' + (ok0 ? 'ok' : 'no'); el0.textContent = ok0 ? `المجموع ${ARD(T)} / ${ARD(T)} ✓ — قسم «أكمل»: ${rem / 2 === 0 ? 'بدون فقرات' : rem / 2 === 1 ? 'فقرة واحدة' : rem / 2 === 2 ? 'فقرتان' : ARD(rem / 2) + ' فقرات'} (${ARD(rem)} درجات)` : rem < 0 ? `زاد ${ARD(-rem)} درجات عن ${ARD(T)}، احذف بعض الفقرات` : `يتبقى ${ARD(rem)} درجات لقسم «أكمل» وهي فردية، زد أو انقص فقرة واحدة`; return; }
  const sum = C.mc * W.mc + C.tf * W.tf + C.es; const el = $('mcSum'); const odd = (C.mc * W.mc) % 1 || (C.tf * W.tf) % 1; const ok = sum === T && !odd; const d = Math.abs(T - sum);
  el.className = 'mcsum ' + (ok ? 'ok' : 'no');
  el.textContent = odd ? 'عدد الفقرات بدرجة ½ يجب أن يكون زوجياً حتى يكون مجموع درجات القسم صحيحاً.' : ok ? `المجموع ${fmtN(sum)} / ${ARD(T)} ✓` : sum < T ? `المجموع ${fmtN(sum)} / ${ARD(T)} — أضف ${fmtN(d)} ${d === 1 ? 'درجة' : 'درجات'} (فقرات اختيار أو صح وخطأ)` : `المجموع ${fmtN(sum)} / ${ARD(T)} — زاد ${fmtN(d)} ${d === 1 ? 'درجة' : 'درجات'}، احذف بعض الفقرات`;
}
function mcntInit() {
  const box = $('mcnt'); if (!box) return;
  box.addEventListener('click', (e) => { const b = e.target.closest('.mcst button'); if (!b) return; const C = MCcur(); const k = b.dataset.k; const w = MCWcur()[k]; const st = w === 0.5 ? 2 : 1; C[k] = Math.max(k === 'mc' ? st : 0, Math.min(Math.round(MC_TOT[mcMode()] / w), C[k] + (+b.dataset.d) * st)); savePrefs(); });
  box.addEventListener('change', (e) => { const ws = e.target.closest('[data-wt]'); if (!ws) return; const C = MCcur(); const k = ws.dataset.wt; MCWcur()[k] = +ws.value; if (+ws.value === 0.5 && C[k] % 2) C[k] += 1; savePrefs(); });
  $('mcEs').onchange = () => { MCcur().es = +$('mcEs').value; savePrefs(); };
  $('mcPv').onclick = mcPreviewModal; setTimeout(mcntUI, 0);
  for (const id of ['subjSel', 'mgrade', 'ptype', 'mtmpl']) $(id)?.addEventListener('click', () => setTimeout(mcntUI, 0));
  for (const id of ['subjSel', 'mgrade']) $(id)?.addEventListener('change', () => setTimeout(mcntUI, 0));
}
const mcOk = (p) => { if (!isMcnt(p)) return true; const k = mcKey(p); const w = mcWof(p); const a = (+p.mmc) * w.mc; const b = (+p.mtf) * w.tf; if (a % 1 || b % 1) return false; const r = MC_TOT[k] - a - b - (+p.mess) - (MC_FIXP[k] || 0); return MC_FIXP[k] != null ? r >= 0 && r % 2 === 0 : r === 0; };
function mcPreviewModal() {
  const p = prefs(); const chs = selectedChapters(); const md = mcMode(); const C = MCcur(); const T = MC_TOT[md];
  const ph = '…………………………………………';
  const ess = MC_ES[md][C.es] || []; const PF = MC_FIXP[md]; const W = MCWcur();
  const ex = { v: 1, subj: 'math', meta: { ...p, tmpl: 'math', chs: chs.map((c) => c.n), form: 'A' }, mcq: [], tf: [], essay: [], mt: [], bp: { custom: true } };
  for (let i = 0; i < C.mc; i++) ex.mcq.push({ kind: 'mcq', q: 'نص السؤال يظهر هنا ' + ph, options: ['الخيار الأول', 'الخيار الثاني', 'الخيار الثالث', 'الخيار الرابع'], ans: 0, mk: W.mc });
  for (let i = 0; i < C.tf; i++) ex.tf.push({ kind: 'tf', s: 'نص العبارة يظهر هنا ' + ph, ans: true, mk: W.tf });
  ess.forEach((mk) => ex.essay.push({ kind: 'essay', q: 'نص السؤال المقالي يظهر هنا ' + ph, ex: [], steps: [], mk }));
  if (PF != null) { const nA = /^pper/.test(md) ? 1 : 4; const rem = Math.max(0, T - C.mc * W.mc - C.tf * W.tf - PF); for (let i = 0; i < Math.floor(rem / 2); i++) ex.essay.push({ kind: 'fill', q: 'أكمل ... ' + ph.slice(0, 8), answer: '', mk: 2 }); for (const op of ['+', '-']) for (let i = 0; i < nA; i++) ex.essay.push({ kind: 'calc', op, a: op === '+' ? 25 : 48, b: op === '+' ? 13 : 16, answer: op === '+' ? 38 : 32, mk: md === 'pper' ? 2 : 2 }); ex.essay.push({ kind: 'word', q: 'مسألة لفظية تظهر هنا ' + ph, op: '+', a: 10, b: 5, answer: 15, mk: 2 }); }
  let html = ''; try { html = withForm(ex, () => (PF != null ? mathBodyP(false) : mathBody(false))); } catch (e) { console.error(e); toast('تعذّر عرض معاينة الشكل.'); return; }
  const sum = PF != null && mcOk(p) ? T : mcSum();
  return skelModal(sum === T ? '' : ' — المجموع ' + ARD(sum) + ' من ' + ARD(T), html, `<div class="msheet${PF != null ? ' prim' : ''}">`, PF != null ? 'dbl' : 'one');
}


// معاينة شكل الورقة (قبل التوليد): كل صفحة منفصلة بإطارها، مع خيار تحديد عدد الصفحات
function skelModal(note, html, wrapOpen, frame) {
  const g = pvGeom(); const ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(20,25,20,.88);overflow:auto;padding:12px;direction:rtl';
  ov.innerHTML = `<div style="max-width:860px;margin:0 auto"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;color:#fff;margin-bottom:8px"><b>معاينة شكل الورقة${note}<span id="skN" style="font-weight:400;font-size:12.5px"></span></b><span style="display:flex;gap:8px;align-items:center"><label style="font-size:13px">الصفحات <select id="skPg" style="padding:4px"><option value="0">تلقائي</option><option value="1">١</option><option value="2">٢</option><option value="3">٣</option><option value="4">٤</option></select></label><button type="button" class="btn" id="skX">إغلاق</button></span></div><div id="skBody"></div><div style="color:#ddd;font-size:12px;margin:8px 0;text-align:center">عيّنة لشكل الورقة: النصوص مؤقتة، والأسئلة الحقيقية تُولَّد بعد الضغط على «إعداد الاختبار».</div></div>`;
  document.body.appendChild(ov); const body = ov.querySelector('#skBody'); const sel = ov.querySelector('#skPg'); sel.value = String(PGN);
  let seq = 0;
  const draw = async () => {
    const my = ++seq; body.innerHTML = '<div class="pvn" style="color:#fff">جارٍ ترتيب الصفحات…</div>';
    const fit = await pgFit(g, PGN, async (gz) => {
      const meas = document.createElement('div'); meas.className = 'pvmeasure'; meas.style.width = gz.iw + 'px'; meas.innerHTML = wrapOpen + html + '</div>'; pgCmp(meas, gz); document.body.appendChild(meas);
      await Promise.race([Promise.all([...meas.querySelectorAll('img')].map((im) => (im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; })))), new Promise((r) => setTimeout(r, 2500))]);
      try { negFix(meas); } catch {} paginate(meas, gz.pageH);
      const n = Math.max(1, Math.ceil((meas.scrollHeight - 24) / gz.pageH)); const inner = meas.innerHTML; meas.remove(); return { n, inner };
    });
    if (my !== seq || !fit) return;
    body.innerHTML = pgPagesHTML(fit.inner, fit.n, g, fit.gz, () => (frame ? `<div class="pgfr${frame === 'dbl' ? ' dbl' : ''}"></div>` : ''));
    ov.querySelector('#skN').textContent = ` · ${fit.n === 1 ? 'صفحة واحدة' : fit.n === 2 ? 'صفحتان' : fit.n + ' صفحات'}${pgNote(fit, PGN)}`;
    const sc = Math.min(1, (Math.min(window.innerWidth, 860) - 40) / A4W);
    body.querySelectorAll('.pvp').forEach((pp) => { pp.style.width = Math.round(A4W * sc) + 'px'; pp.style.height = Math.round(A4H * sc) + 'px'; pp.firstElementChild.style.transform = sc < 1 ? `scale(${sc})` : ''; });
  };
  sel.onchange = () => { pgSet(sel.value); draw(); };
  ov.querySelector('#skX').onclick = () => ov.remove(); draw();
}

// ----- عدّادات العلوم ومعاينة شكل الورقة -----
function scntUI() {
  const md = scMode(); const box = $('scnt'); if (!box) return;
  box.hidden = !md || !!nfOf(prefs()); if (box.hidden) return;
  const C = SCS[md]; const T = SC_TOT[md]; const F = scFixOf(md, scFixSel(md)); const esOpts = Object.keys(SC_ES[md]).map(Number).sort((a, b) => b - a);
  $('scTitle').textContent = `(المجموع ${ARD(T)} درجة)`;
  $('scEsRow').hidden = esOpts.length < 2;
  const sel = $('scEs'); const sig = esOpts.join(',') + (C.es === 0 ? 'z' : '');
  if (sel.dataset.sig !== sig) { sel.dataset.sig = sig; sel.innerHTML = esOpts.filter((v) => v !== 0 || C.es === 0).map((v) => `<option value="${v}">${v === 0 ? 'بدون مقالي' : v === 2 ? 'درجتان' : ARD(v) + ' درجات (' + SC_ES[md][v].map((x) => ARD(x[1])).join(' + ') + ')'}</option>`).join(''); }
  { const slots = SC_ES[md][C.es] || []; const bx = $('scEsTypes'); const cur = SCET[md] || (SCET[md] = []); bx.hidden = !slots.length;
    const OPT = [['compare', 'قارن'], ['explain', 'علّل / فسّر'], ['define', 'عرّف'], ['calc', 'مسألة'], ['analyze', 'حلّل'], ['discuss', 'ناقش'], ['example', 'اذكر'], ['mix', /^is/.test(md) ? 'متنوع (قارن أو عدّد أو صنّف أو رتّب)' : 'متنوع (قارن أو صنّف أو رتّب)'], ['classify', 'صنّف'], ['order', 'رتّب']].filter(([v]) => !/^(so|dg|is)/.test(md) ? !['example', 'mix', 'classify', 'order'].includes(v) : !['calc', 'analyze', 'discuss'].includes(v));
    bx.innerHTML = slots.length ? `<div class="muted" style="font-size:12.5px;margin-bottom:4px">نوع كل فقرة مقالية (يمكنك تغييره):</div>` + slots.map(([f, mk], i) => `<div class="mcrow"><span>الفقرة ${ARD(i + 1)} <small class="muted">(${ARD(mk)} ${mk === 1 ? 'درجة' : 'درجات'})</small></span><select data-et="${i}">${OPT.map(([v, t]) => `<option value="${v}"${(SC_PREF[cur[i]] ? cur[i] : f) === v ? ' selected' : ''}>${t}</option>`).join('')}</select></div>`).join('') : ''; }
  $('scV_mc').textContent = ARD(C.mc); $('scV_tf').textContent = ARD(C.tf); sel.value = String(C.es); const W = SCWcur(); for (const k of ['mc', 'tf']) { const ws = box.querySelector(`[data-wt="${k}"]`); if (ws) ws.value = String(W[k]); }
  { const fr = $('scFixRow'); const prim = !!SC_FPARTS[md]; const opts = prim ? [['all', 'توصيل ومصطلحات'], ['m', 'توصيل فقط (بدون مصطلحات)'], ['t', 'مصطلحات فقط (بدون توصيل)'], ['none', 'بدون الجزء الثابت']] : /^(so|dg|is)/.test(md) ? [['all', /^(so|is)/.test(md) ? 'توصيل' : 'أكمل الفراغات'], ['none', 'بدون (احذف هذا السؤال)']] : /^per/.test(md) ? [['all', 'رسم علمي أو توصيل'], ['none', 'بدون (احذف هذا السؤال)']] : [];
    fr.hidden = !opts.length; if (opts.length) { const sg = opts.map((o) => o[0]).join(','); if ($('scFixSel').dataset.sig !== md + sg) { $('scFixSel').dataset.sig = md + sg; $('scFixSel').innerHTML = opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join(''); } $('scFixSel').value = scFixSel(md); } }
  $('scFix').textContent = `جزء ثابت في النموذج: ${ARD(F)} درجات (${/^(so|is)/.test(md) ? 'توصيل' : /^dg/.test(md) ? 'أكمل الفراغات' : /^pprim10/.test(md) ? 'توصيل ٢ ومصطلحات ٢' : md === 'pprim' ? 'توصيل ٤ ومصطلحات ٥' : /^per10/.test(md) ? 'رسم علمي أو توصيل (درجتان)' : md === 'per' ? 'رسم علمي أو توصيل' : 'توصيل ٥ ورسم أو مصطلحات ٥'}).`;
  const sum = C.mc * W.mc + C.tf * W.tf + C.es + F; const el = $('scSum'); const odd = (C.mc * W.mc) % 1 || (C.tf * W.tf) % 1; const ok = sum === T && !odd; const d = Math.abs(T - sum);
  el.className = 'mcsum ' + (ok ? 'ok' : 'no');
  el.textContent = odd ? 'عدد الفقرات بدرجة ½ يجب أن يكون زوجياً حتى يكون مجموع درجات القسم صحيحاً.' : ok ? `المجموع ${fmtN(sum)} / ${ARD(T)} ✓` : sum < T ? `المجموع ${fmtN(sum)} / ${ARD(T)} — أضف ${fmtN(d)} ${d === 1 ? 'درجة' : 'درجات'} (فقرات اختيار أو صح وخطأ)` : `المجموع ${fmtN(sum)} / ${ARD(T)} — زاد ${fmtN(d)} ${d === 1 ? 'درجة' : 'درجات'}، احذف بعض الفقرات`;
}
function scntInit() {
  const box = $('scnt'); if (!box) return;
  box.addEventListener('click', (e) => { const b = e.target.closest('.mcst button'); if (!b) return; const C = SCcur(); const k = b.dataset.k; const w = SCWcur()[k]; const st = w === 0.5 ? 2 : 1; C[k] = Math.max(0, Math.min(Math.round(SC_TOT[scMode()] / w), C[k] + (+b.dataset.d) * st)); savePrefs(); });
  box.addEventListener('change', (e) => { const ws = e.target.closest('[data-wt]'); if (!ws) return; const C = SCcur(); const k = ws.dataset.wt; SCWcur()[k] = +ws.value; if (+ws.value === 0.5 && C[k] % 2) C[k] += 1; savePrefs(); });
  $('scFixSel').onchange = () => { SCFX[scMode()] = $('scFixSel').value; savePrefs(); scntUI(); };
  $('scEs').onchange = () => { SCcur().es = +$('scEs').value; SCET[scMode()] = []; savePrefs(); };
  $('scEsTypes').addEventListener('change', (e) => { const sl = e.target.closest('[data-et]'); if (!sl) return; const md = scMode(); const slots = SC_ES[md][SCcur().es] || []; const cur = SCET[md] || (SCET[md] = []); slots.forEach(([f], i) => { if (!SC_PREF[cur[i]]) cur[i] = f; }); cur[+sl.dataset.et] = sl.value; savePrefs(); });
  $('scPv').onclick = scPreviewModal; setTimeout(scntUI, 0);
  for (const id of ['subjSel', 'sgrade', 'ptype', 'stmpl']) $(id)?.addEventListener('click', () => setTimeout(scntUI, 0));
  for (const id of ['subjSel', 'sgrade']) $(id)?.addEventListener('change', () => setTimeout(scntUI, 0));
}
const scOk = (p) => { if (!isScCnt(p)) return true; const md = scModeOf(p.subject, p.sgrade, perK(p), p.stmpl); const w = scWof(p); const a = (+p.smc) * w.mc; const b = (+p.stf2) * w.tf; return !(a % 1) && !(b % 1) && a + b + (+p.ses) + scFixOf(md, p.sfix) === SC_TOT[md]; };
function scPreviewModal() {
  const p = prefs(); const md = scMode(); const C = SCcur(); const T = SC_TOT[md];
  const ph = '…………………………………………';
  const L = scLayout(p, []);
  const Q = L.map((q, qi) => ({ t: `السؤال ${AR_ORD[qi]}`, skill: q.skill, parts: q.parts.map((pt) => {
    const items = pt.items.map((it) => {
      const base = { kind: it.kind, form: it.form || '', mk: it.mk, ci: 0, ch: 0, lv: 'م', li: 0, lesson: '', obj: '', warn: false };
      if (it.kind === 'mcq') return { ...base, stem: 'نص السؤال يظهر هنا ' + ph, options: ['الخيار الأول', 'الخيار الثاني', 'الخيار الثالث', 'الخيار الرابع'].slice(0, pt.nopts || 4), ans: 0 };
      if (it.kind === 'tf') return { ...base, s: 'نص العبارة يظهر هنا ' + ph, ans: true };
      if (it.kind === 'match') return { ...base, a: 'العمود (أ) ' + ph.slice(0, 8), b: 'العمود (ب) ' + ph.slice(0, 8) };
      if (it.kind === 'term') return { ...base, s: 'جملة بها مصطلح علمي ..........', answer: 'مصطلح' };
      if (it.kind === 'essay') return { ...base, q: 'نص السؤال المقالي يظهر هنا ' + ph, answer: '', table: null };
      return { ...base, kind: 'essay', q: 'رسم علمي يُرسم عند التوليد: اكتب البيانات المشار إليها بالأرقام ' + ph, answer: '' };
    });
    return { kind: pt.kind === 'diag' ? 'essay' : pt.kind, head: pt.head, nopts: pt.nopts, items };
  }) }));
  Q.forEach((q) => { q.mk = q.parts.reduce((a, pt) => a + pt.items.reduce((b, x) => b + x.mk, 0), 0); });
  const ex = { v: 1, subj: 'sc', meta: { ...p, tmpl: 'sc', chs: [], form: 'A' }, sc: { Q }, bp: { cells: [] }, mcq: [], tf: [], essay: [] };
  let html = ''; try { html = withForm(ex, () => scBody(false)); } catch (e) { console.error(e); toast('تعذّر عرض معاينة الشكل.'); return; }
  const W = SCWcur(); const sum = C.mc * W.mc + C.tf * W.tf + C.es + scFixOf(md, scFixSel(md));
  return skelModal(sum === T ? '' : ' — المجموع ' + ARD(sum) + ' من ' + ARD(T), html, '<div class="msheet">', 'one');
}

// ----- عدّادات الإنجليزي (قالب التصحيح الآلي) -----
function ecntUI() {
  const box = $('ecnt'); if (!box) return;
  const on = ecOn(prefs()); box.hidden = !on; if (!on) return;
  for (const k of ['g', 's', 'v', 'r']) { $('ecV_' + k).textContent = ARD(ECS[k]); const w = box.querySelector(`[data-wt="${k}"]`); if (w) w.value = String(ECS.wt[k]); }
  $('ecW').value = String(ECS.w);
  const sum = ecSum(); const d = Math.abs(EC_TOT - sum); const el = $('ecSum'); const ok = sum === EC_TOT;
  el.className = 'mcsum ' + (ok ? 'ok' : 'no');
  el.textContent = ok ? `المجموع ${ARD(sum)} / ${ARD(EC_TOT)} ✓` : sum < EC_TOT ? `المجموع ${ARD(sum)} / ${ARD(EC_TOT)} — أضف ${ARD(d)} ${d === 1 ? 'درجة' : 'درجات'}` : `المجموع ${ARD(sum)} / ${ARD(EC_TOT)} — زاد ${ARD(d)} ${d === 1 ? 'درجة' : 'درجات'}، احذف بعض الفقرات`;
}
function epntUI() {
  const box = $('epcnt'); if (!box) return;
  const p = prefs(); const on = p.subject === 'en' && !!perOf(p); box.hidden = !on; if (!on) return;
  const e = EPcur(); const T = perTot(p);
  for (const k of ['rm', 'rt', 'g', 'v', 's']) $('epV_' + k).textContent = ARD(e[k]);
  for (const k of ['r', 'g', 'v', 's']) { const w = box.querySelector(`[data-wt="${k}"]`); if (w) w.value = String(e['w' + k]); }
  $('epTitle').textContent = `(المجموع ${ARD(T)} درجة · اختر درجة الفقرة ½ أو ١ أو ٢)`;
  const sum = enPerSum(p); const d = Math.abs(T - sum); const el = $('epSum'); const ok = Math.abs(sum - T) < 1e-9;
  el.className = 'mcsum ' + (ok ? 'ok' : 'no');
  el.textContent = ok ? `المجموع ${ARD(sum)} / ${ARD(T)} ✓` : sum < T ? `المجموع ${ARD(sum)} / ${ARD(T)} — أضف ${ARD(d)} درجات` : `المجموع ${ARD(sum)} / ${ARD(T)} — زاد ${ARD(d)} درجات، احذف بعض الفقرات`;
}
function epntInit() {
  const box = $('epcnt'); if (!box) return;
  box.addEventListener('click', (e) => { const b = e.target.closest('.mcst button'); if (!b) return; const k = b.dataset.k; const c = EPcur(); c[k] = Math.max(0, Math.min(k === 'rt' || k === 'rm' ? 12 : 20, (+c[k] || 0) + (+b.dataset.d))); savePrefs(); epntUI(); });
  box.addEventListener('change', (e) => { const w = e.target.closest('[data-wt]'); if (!w) return; EPcur()['w' + w.dataset.wt] = +w.value; savePrefs(); epntUI(); });
  $('epPv').onclick = epPreviewModal; setTimeout(epntUI, 0);
  for (const id of ['subjSel', 'ptype', 'ptot', 'phalf']) $(id)?.addEventListener('click', () => setTimeout(epntUI, 0));
  for (const id of ['subjSel', 'grade']) $(id)?.addEventListener('change', () => setTimeout(epntUI, 0));
}
function epPreviewModal() {
  const p = prefs(); const ph = '…………………………………………'; const E = enPer(p);
  const mcq = (n) => Array.from({ length: n }, () => ({ kind: 'mcq', stem: 'Question text appears here ' + ph.slice(0, 6), options: ['option one', 'option two', 'option three'], ans: 0 }));
  const ex = { v: 1, meta: { ...p, tmpl: 'per', form: 'A', units: [], grade: p.grade || 'sg1' }, grammar: mcq(E.g), vocab: mcq(E.v), spelling: Array.from({ length: E.s }, () => ({ sentence: 'sample sentence', ot: 'gap', gw: 'w_rd', choices: ['a', 'b', 'c'], ans: 0 })),
    reading: E.pres[0] ? { title: 'Reading passage', passage: 'The passage appears here after generation. ' + ph + '\n' + ph, numbered: false, mcq: mcq(E.mcq), tf: Array.from({ length: E.tf }, () => ({ s: 'Statement text appears here ' + ph.slice(0, 6), ans: true })) } : null,
    composition: null, bp: {}, matchOrder: [], picBox: [] };
  let html = ''; try { html = withForm(ex, () => { ensureOrders(); return ministryBody(false); }); } catch (e) { console.error(e); toast('تعذّر عرض معاينة الشكل.'); return; }
  return skelModal('', html, '<div class="sheet exp" dir="ltr">', '');
}
function ecntInit() {
  const box = $('ecnt'); if (!box) return;
  box.addEventListener('click', (e) => { const b = e.target.closest('.mcst button'); if (!b) return; const k = b.dataset.k; ECS[k] = Math.max(0, Math.min(EC_MAX[k], ECS[k] + (+b.dataset.d))); savePrefs(); });
  $('ecW').onchange = () => { ECS.w = +$('ecW').value; savePrefs(); };
  box.addEventListener('change', (e) => { const w = e.target.closest('[data-wt]'); if (!w) return; ECS.wt[w.dataset.wt] = +w.value; savePrefs(); });
  $('ecPv').onclick = ecPreviewModal; setTimeout(ecntUI, 0);
  for (const id of ['subjSel', 'tmpl', 'ptype']) $(id)?.addEventListener('click', () => setTimeout(ecntUI, 0));
  for (const id of ['subjSel', 'grade']) $(id)?.addEventListener('change', () => setTimeout(ecntUI, 0));
}
const ecOk = (p) => !isEcnt(p) || ecSum({ g: +p.eg, s: +p.es, v: +p.ev, r: +p.er, w: p.ew, wt: p.ewt || ECS.wt }) === EC_TOT;
function ecPreviewModal() {
  const p = prefs(); const ph = '…………………………………………';
  const mcq = (n) => Array.from({ length: n }, () => ({ kind: 'mcq', stem: 'Question text appears here ' + ph.slice(0, 6), options: ['option one', 'option two', 'option three'], ans: 0 }));
  const ex = { v: 1, meta: { ...p, tmpl: 'auto', form: 'A', units: [] }, grammar: mcq(ECS.g), vocab: Array.from({ length: ECS.v }, (_, i) => ({ kind: 'picture', word: 'word' + (i + 1), img: '' })),
    spelling: Array.from({ length: ECS.s }, () => ({ sentence: 'sample sentence', ot: 'gap', gw: 'w_rd', choices: ['a', 'b', 'c'], ans: 0 })),
    reading: ECS.r ? { title: 'Reading passage', passage: 'The passage appears here after generation. ' + ph + '\n' + ph, mcq: [], tf: Array.from({ length: ECS.r }, () => ({ s: 'Statement text appears here ' + ph.slice(0, 6), ans: true })) } : null,
    composition: ECS.w ? { mode: 'words', title: '', words: ['word1', 'word2', 'word3', 'word4', 'word5', 'word6', 'word7', 'word8'], model: '' } : null, bp: { custom: true, wt: { ...ECS.wt } }, matchOrder: [] };
  let html = ''; try { html = withForm(ex, () => { ensureOrders(); return autoBody(false); }); } catch (e) { console.error(e); toast('تعذّر عرض معاينة الشكل.'); return; }
  const sum = ecSum();
  return skelModal(sum === EC_TOT ? '' : ' — المجموع ' + ARD(sum) + ' من ' + ARD(EC_TOT), html, '<div class="sheet exp auto" dir="ltr">', '');
}

// ----- عدّادات لغتي ومعاينة شكل الورقة -----
function acntUI() {
  const box = $('acnt'); if (!box) return;
  const p = prefs(); const on = acOn(p) && !!aspec0({ ...p, acm: null }); box.hidden = !on; if (!on) return;
  const c = acCur(); if (!c) { box.hidden = true; return; }
  $('acTitle').textContent = `(المجموع ${ARD(c.tot)} درجة)`;
  $('acRows').innerHTML = Object.keys(c.base.comps).map((k) => `<div class="mcrow"><span>${esc(AR_COMP[k])}</span><span class="mcst"><button type="button" data-k="${k}" data-d="-1">−</button><b>${ARD(c.m[k])}</b><button type="button" data-k="${k}" data-d="1">+</button>${k === 'hand' ? '' : `<select data-wt="${k}" title="درجة الفقرة" style="margin-inline-start:8px"><option value="0.5">½</option><option value="1">١</option><option value="2">٢</option></select>`}</span></div>`).join('');
  { const W0 = acwCur(); $('acRows').querySelectorAll('[data-wt]').forEach((w) => { w.value = String(W0[w.dataset.wt] || (perHalf(p) === 'm' ? 0.5 : 1)); }); }
  const sum = acSum(c.m); const d = Math.abs(c.tot - sum); const el = $('acSum'); const ok = sum === c.tot;
  el.className = 'mcsum ' + (ok ? 'ok' : 'no');
  el.textContent = ok ? `المجموع ${ARD(sum)} / ${ARD(c.tot)} ✓` : sum < c.tot ? `المجموع ${ARD(sum)} / ${ARD(c.tot)} — أضف ${ARD(d)} ${d === 1 ? 'درجة' : 'درجات'}` : `المجموع ${ARD(sum)} / ${ARD(c.tot)} — زاد ${ARD(d)} ${d === 1 ? 'درجة' : 'درجات'}، احذف بعض الفقرات`;
}
function acntInit() {
  const box = $('acnt'); if (!box) return;
  box.addEventListener('click', (e) => { const b = e.target.closest('.mcst button'); if (!b) return; const c = acCur(); if (!c) return; const k = b.dataset.k; c.m[k] = Math.max(k === 'read' ? 1 : 0, Math.min(c.tot, c.m[k] + (+b.dataset.d))); savePrefs(); });
  box.addEventListener('change', (e) => { const w = e.target.closest('[data-wt]'); if (!w) return; acwCur()[w.dataset.wt] = +w.value; savePrefs(); });
  $('acPv').onclick = acPreviewModal; setTimeout(acntUI, 0);
  for (const id of ['subjSel', 'amodel', 'ptype']) $(id)?.addEventListener('click', () => setTimeout(acntUI, 0));
  for (const id of ['subjSel', 'agrade', 'term']) $(id)?.addEventListener('change', () => setTimeout(acntUI, 0));
}
const acOk = (p) => { if (!acOn(p) || !p.acm) return true; return acSum(p.acm) === perTot(p); };
function acPreviewModal() {
  const p = prefs(); const ph = '…………………………………………'; let ex;
  try { ex = arNewExam(p, 'A'); } catch (e) { console.error(e); toast('تعذّر عرض معاينة الشكل.'); return; }
  const fx = { mcq: (it) => { it.stem = 'نص السؤال يظهر هنا ' + ph; it.options = ['الخيار الأول', 'الخيار الثاني', 'الخيار الثالث', 'الخيار الرابع'].slice(0, it.nopts || 4); it.ans = 0; }, tf: (it) => { it.s = 'نص العبارة يظهر هنا ' + ph; it.ans = true; }, do: (it) => { it.s = 'الجملة تظهر هنا ' + ph.slice(0, 12); it.ins = 'المطلوب'; it.answer = ''; }, hand: (it) => { it.s = 'عبارة الخط تظهر هنا'; }, dict: (it) => { it.text = ''; } };
  ex.ar.Q.forEach((q) => q.parts.forEach((pt) => { if (pt.kind === 'read') { pt.title = 'عنوان النص'; pt.paras = ['يظهر نص القراءة هنا بعد التوليد. ' + ph + ph]; } pt.items.forEach((it) => { (fx[it.kind] || (() => {}))(it); }); }));
  let html = ''; try { html = withForm(ex, () => arBody(false)); } catch (e) { console.error(e); toast('تعذّر عرض معاينة الشكل.'); return; }
  const c = acCur(); const sum = c ? acSum(c.m) : 0;
  return skelModal(c && sum !== c.tot ? ' — المجموع ' + ARD(sum) + ' من ' + ARD(c.tot) : '', html, '<div class="msheet">', 'one');
}
function covInit() {
  { const st = document.createElement('style'); st.textContent = COV_CSS; document.head.appendChild(st); }
  covUI();
  $('covSeg').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; CV.sel = b.dataset.v; saveCV(); covUI(); if (CV.sel === 'up' && !coverGet()) $('coverFile').click(); });
  $('covMe').onchange = () => { CV.me = $('covMe').checked; saveCV(); };
  $('covPv').onclick = covPreviewModal;
  $('covUp').onclick = () => $('coverFile').click();
  $('covDel').onclick = () => { try { localStorage.removeItem(COV_K); } catch {} if (CV.sel === 'up') CV.sel = ''; saveCV(); covUI(); toast('حُذفت الكليشة.'); };
  $('coverFile').onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    const n = f.name || ''; const ext = (n.split('.').pop() || '').toLowerCase();
    if (ext === 'doc') { toast('صيغة .doc القديمة غير مدعومة؛ احفظ الملف بصيغة .docx أو PDF ثم ارفعه.', 6000); return; }
    toast('جارٍ تجهيز الكليشة…', 20000);
    try {
      let r;
      if (ext === 'pdf' || f.type === 'application/pdf') r = await covFromPdf(f);
      else if (ext === 'docx') r = await covFromDocx(f);
      else { const u = URL.createObjectURL(f); try { r = await covImgToDataUrl(u, 1500); } finally { URL.revokeObjectURL(u); } }
      if (!lsSet(COV_K, { img: r.img, w: r.w, h: r.h, name: n })) { toast('تعذّر حفظ الكليشة على الجهاز (المساحة ممتلئة).', 5000); return; }
      CV.sel = 'up'; saveCV(); covUI(); toast('تمت إضافة كليشتك وستظهر كأول صفحة.');
    } catch (err) { console.error(err); toast('تعذّر قراءة الملف. جرّب صورة أو PDF آخر.', 5000); }
  };
}
function renderPreviewIfOpen() { try { if ($('pv').classList.contains('open')) renderPreview(); } catch {} }
// ----- عند الطباعة دون كليشة: يختار المعلم ما يناسبه -----
function coverGateNeeded() { return false; } // الاختيار صار مسبقاً من أزرار الكليشة
function coverGate() {
  if (!coverGateNeeded()) return Promise.resolve(true);
  return new Promise((res) => {
    const ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(20,25,20,.6);display:flex;align-items:center;justify-content:center;padding:14px;direction:rtl;overflow:auto';
    const opt = (id, ttl, dsc) => `<button type="button" id="${id}" style="display:block;width:100%;text-align:right;border:1.5px solid #cfd8cf;background:#fff;border-radius:12px;padding:12px 14px;margin-top:10px;cursor:pointer"><b style="display:block;font-size:15px;color:#164f3a">${ttl}</b><span style="display:block;font-size:13px;color:#666;line-height:1.7;margin-top:3px">${dsc}</span></button>`;
    ov.innerHTML = `<div style="max-width:440px;width:100%;background:#fffdf8;border-radius:16px;padding:18px;box-shadow:0 10px 50px rgba(0,0,0,.35)">
      <div style="font-weight:800;font-size:18px;color:#164f3a">قبل الطباعة: ماذا نفعل بكليشة الورقة؟</div>
      <div style="font-size:13px;color:#666;line-height:1.7;margin-top:4px">لم تختر كليشة لهذا الاختبار. اختر ما يناسبك:</div>
      ${opt('cgKeep', 'الإبقاء على الكليشة الحالية', 'تبقى ترويسة الورقة المدمجة (الوزارة والمدرسة والاسم وجدول الدرجات) في أعلى الصفحة الأولى.')}
      ${opt('cgNone', 'حذف الكليشة وإضافتها لاحقاً في المدرسة', 'تُطبع الأسئلة فقط وتبدأ من أعلى الصفحة الأولى، لتضع كليشة مدرستك عند التصوير.')}
      ${opt('cgAdd', 'إضافة كليشة الآن', 'اختر كليشة جاهزة (١ أو ٢) تتحدّث بياناتها تلقائياً، أو ارفع كليشتك من ملف.<br><small style="color:#a15a00">تنبيه: قد تختلف بيانات الكليشة (توزيع الأسئلة والدرجات وغيرها) عن هذا الاختبار، فراجعها بعد إضافتها.</small>')}
      <div style="text-align:left;margin-top:12px"><button type="button" id="cgCancel" style="border:0;background:none;color:#777;cursor:pointer;font-size:13px">إلغاء</button></div></div>`;
    document.body.appendChild(ov);
    const done = (ok) => { ov.remove(); res(ok); };
    ov.querySelector('#cgKeep').onclick = () => { EXAM.cvMode = 'keep'; saveDraft(); done(true); };
    ov.querySelector('#cgNone').onclick = () => { EXAM.cvMode = 'none'; saveDraft(); renderPreviewIfOpen(); done(true); };
    ov.querySelector('#cgAdd').onclick = () => {
      ov.querySelector('div').innerHTML = `<div style="font-weight:800;font-size:18px;color:#164f3a">اختر الكليشة</div>
        ${opt('cg1', 'كليشة ١', 'بيانات أولية لورقة الأسئلة مع جدول تقدير الدرجات.')}${opt('cg2', 'كليشة ٢', 'بالبسملة وشعار الرؤية، وجدول الدرجات بجانب التعليمات.')}${opt('cgUp', 'كليشتي (ملف من عندي)', 'PDF أو Word أو صورة؛ تنسيقها على مسؤوليتك.')}
        <div style="font-size:13px;color:#666;margin-top:10px"><label><input type="checkbox" id="cgMe"${CV.me ? ' checked' : ''}> اكتب اسمي مكان المصحح</label></div>
        <div style="text-align:left;margin-top:12px"><button type="button" id="cgCancel2" style="border:0;background:none;color:#777;cursor:pointer;font-size:13px">إلغاء</button></div>`;
      const pick = (sel) => { CV.sel = sel; CV.me = ov.querySelector('#cgMe').checked; saveCV(); covUI(); ov.remove(); res(false); renderPreviewIfOpen(); covPreviewModal(); toast('عاينتَ الكليشة؟ اضغط التنزيل مرة أخرى لاعتمادها.', 6000); };
      ov.querySelector('#cg1').onclick = () => pick('b1'); ov.querySelector('#cg2').onclick = () => pick('b2');
      ov.querySelector('#cgUp').onclick = () => { CV.me = ov.querySelector('#cgMe').checked; saveCV(); const f = $('coverFile'); ov.remove(); res(false); f.click(); };
      ov.querySelector('#cgCancel2').onclick = () => done(false);
    };
    ov.querySelector('#cgCancel').onclick = () => done(false);
  });
}
function initUI() {
  const sp = lsGet(PREF_KEY) || {};
  covInit();
  $('simpleMode').checked = !!sp.simple; $('simpleMode').onchange = savePrefs;
  if (sp.pat) { $('patMcq').value = sp.pat.m || ''; $('patCustom').value = sp.pat.c || ''; $('patTf').value = sp.pat.tf === true ? 'alt' : (sp.pat.tf || ''); $('patTfC').value = sp.pat.tc || ''; $('patTfR').checked = !!sp.pat.tr; $('patPic').value = sp.pat.p || ''; }
  ['patMcq', 'patCustom', 'patTf', 'patTfC', 'patTfR', 'patPic'].forEach((k) => { $(k).onchange = savePrefs; $(k).oninput = savePrefs; });
  for (const k of ['grade', 'term', 'directorate', 'school', 'teacher', 'year', 'time', 'mgrade']) if (sp[k]) $(k).value = sp[k];
  if (sp.subject) document.querySelectorAll('#subj button').forEach((b) => b.classList.toggle('on', b.dataset.v === sp.subject));
  if (sp.ptot) document.querySelectorAll('#ptot button').forEach((b) => b.classList.toggle('on', b.dataset.v === String(sp.ptot)));
  if (sp.phalf) document.querySelectorAll('#phalf button').forEach((b) => b.classList.toggle('on', b.dataset.v === String(sp.phalf)));
  $('perPics').checked = sp.picsG != null ? !!sp.picsG : sp.pics !== false; $('perPics').dataset.n = sp.picsN ? '1' : '';
  if (sp.lw) document.querySelectorAll('#lw button').forEach((b) => b.classList.toggle('on', b.dataset.v === String(sp.lw)));
  if (sp.lwg) $('lwG').value = String(sp.lwg); if (sp.lwv != null) $('lwV').value = String(sp.lwv); if (sp.lws != null) $('lwS').value = String(sp.lws);
  if (sp.wk) document.querySelectorAll('#pkind button').forEach((b) => b.classList.toggle('on', b.dataset.v === String(sp.wk)));
  if (sp.pforms) Object.keys(NFSEL).forEach((k) => { if (sp.pforms[k] === '' || nfIn(sp.pforms[k], k)) NFSEL[k] = sp.pforms[k]; }); nfInit();
  if (sp.period) document.querySelectorAll('#ptype button').forEach((b) => b.classList.toggle('on', b.dataset.v === String(sp.period)));
  for (const id of ['subjSel', 'agrade', 'mgrade', 'sgrade', 'grade']) $(id)?.addEventListener('change', () => setTimeout(perUI, 0));
  for (const id of ['ptot', 'phalf']) $(id).addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $(id).querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); savePrefs(); try { renderUnits(); renderChapters(); } catch {} subjUI(); perUI(); try { mcntUI(); scntUI(); ecntUI(); epntUI(); acntUI(); } catch {} });
  $('lw').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $('lw').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); if (b.dataset.v === 'w') document.querySelectorAll('#ptype button').forEach((x) => x.classList.toggle('on', x.dataset.v === '')); savePrefs(); try { renderUnits(); renderChapters(); } catch {} subjUI(); perUI(); });
  $('perPics').addEventListener('change', savePrefs);
  for (const id of ['lwG', 'lwV', 'lwS']) $(id).addEventListener('change', () => { savePrefs(); perUI(); });
  $('pkind').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $('pkind').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); savePrefs(); renderUnits(); renderChapters(); subjUI(); perUI(); });
  $('ptype').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $('ptype').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); savePrefs(); renderUnits(); renderChapters(); subjUI(); perUI(); });
  $('subjSel').value = document.querySelector('#subj .on')?.dataset.v || 'en';
  $('subjSel').addEventListener('change', () => { document.querySelector(`#subj button[data-v="${$('subjSel').value}"]`)?.click(); });
  if (sp.dirCity != null) $('directorate').value = sp.dirCity; else if (sp.directorate) $('directorate').value = dirCity(sp.directorate);
  ENG_NAV = $('secNav').innerHTML;
  $('subj').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; document.querySelectorAll('#subj button').forEach((x) => x.classList.toggle('on', x === b)); savePrefs(); subjUI(); perUI(); });
  $('mgrade').onchange = () => { renderChapters(); savePrefs(); };
  if (sp.agrade && !$('agrade').querySelector(`option[value="${sp.agrade}"]`)?.disabled) $('agrade').value = sp.agrade;
  $('agrade').onchange = () => { savePrefs(); subjUI(); };
  if (sp.sgrade && !$('sgrade').querySelector(`option[value="${sp.sgrade}"]`)?.disabled) $('sgrade').value = sp.sgrade;
  $('sgrade').onchange = () => { savePrefs(); subjUI(); };
  if (sp.stmpl) document.querySelectorAll('#stmpl button').forEach((b) => b.classList.toggle('on', b.dataset.v === sp.stmpl));
  $('stf').checked = !!sp.stf; $('stf').onchange = savePrefs;
  $('sdiag').checked = sp.sdiag !== false; $('sdiag').onchange = savePrefs; $('spic').checked = sp.spic !== false; $('spic').onchange = savePrefs; $('snoess').checked = !!sp.snoess; $('snoess').onchange = savePrefs;
  $('stmpl').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $('stmpl').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); savePrefs(); subjUI(); });
  if (sp.kfd) document.querySelectorAll('#kfd button').forEach((b) => b.classList.toggle('on', b.dataset.v === sp.kfd));
  $('kfd').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $('kfd').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); savePrefs(); });
  $('ptype')?.addEventListener('click', () => setTimeout(kfdUI, 0)); $('term').addEventListener('change', () => setTimeout(kfdUI, 0));
  if (sp.model) document.querySelectorAll('#amodel button').forEach((b) => b.classList.toggle('on', b.dataset.v === sp.model));
  $('amodel').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $('amodel').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); if (b.dataset.v === 'C' && !coverOn()) { CV.sel = 'b2'; saveCV(); covUI(); } savePrefs(); });
  $('units').addEventListener('click', (e) => {
    const t = e.target.closest('.lsb-t'); if (t) { e.preventDefault(); const pn = document.querySelector(`#units .lsp[data-u="${t.dataset.u}"]`); if (pn) pn.hidden = !pn.hidden; return; }
    const b = e.target.closest('.lsx'); if (!b) return; const pn = b.closest('.lsp'); const p = prefs();
    if (b.classList.contains('all')) pn.querySelectorAll('.lsx[data-gi]').forEach((x) => x.classList.add('on'));
    else { const left = pn.querySelectorAll('.lsx.on[data-gi]').length; if (b.classList.contains('on') && left <= 1) { toast('اترك نقطة قواعد واحدة على الأقل في الوحدة.'); return; } b.classList.toggle('on'); }
    lsSave(pn.dataset.u, [...pn.querySelectorAll('.lsx[data-gi]:not(.on)')].map((x) => +x.dataset.gi), `en|${p.grade}|${p.term}`); enLsCount();
  });
  $('mchs').addEventListener('change', mchsUI);
  $('mchs').addEventListener('click', (e) => {
    const sb0 = e.target.closest('.msec-b'); if (sb0) { e.preventDefault(); const l = secInputs(sb0.dataset.sec); const v = !l.some((x) => x.checked); l.forEach((x) => { x.checked = v; }); mchsUI(); return; }
    const t = e.target.closest('.lsb-t'); if (t) { e.preventDefault(); const pn = document.querySelector(`#mchs .lsp[data-ch="${t.dataset.ch}"]`); if (pn) pn.hidden = !pn.hidden; return; }
    const b = e.target.closest('.lsx'); if (!b) return; const ch = b.dataset.ch; const pn = b.closest('.lsp');
    if (b.classList.contains('all')) pn.querySelectorAll('.lsx[data-li]').forEach((x) => x.classList.add('on')); else b.classList.toggle('on');
    const off = [...pn.querySelectorAll('.lsx[data-li]:not(.on)')].map((x) => +x.dataset.li); lsSave(ch, off); lsCount();
    const inp = document.querySelector(`#mchs input[value="${ch}"]`); if (inp && off.length >= pn.querySelectorAll('.lsx[data-li]').length) { toast('اخترتَ عدم تضمين أي درس من هذا الفصل، فسيُستبعد.'); }
  });
  $('mAll').onclick = () => { const all = [...document.querySelectorAll('#mchs input')]; const v = !all.every((x) => x.checked); all.forEach((x) => { x.checked = v; }); mchsUI(); };
  { const st = document.createElement('style'); st.textContent = MATH_SHEET_CSS; document.head.appendChild(st); }
  { const fs = Array.isArray(sp.forms) ? sp.forms : sp.twoForms ? ['A', 'B'] : ['A']; ['B', 'C', 'D'].forEach((l) => { $('f' + l).checked = fs.includes(l); $('f' + l).onchange = savePrefs; }); }
  if (sp.gender) setGender(sp.gender, !!sp.gman);
  $('gender').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; setGender(b.dataset.v, true); savePrefs(); genderAuto(); });
  for (const k of ['teacher', 'school']) $(k).addEventListener('input', () => { genderAuto(); savePrefs(); });
  genderAuto();
  $('diff').innerHTML = LEVELS.map(([v, n], i) => `<button data-v="${v}"${v === 'medium' ? ' class="on"' : ''}><span class="bars">${[0, 1, 2, 3, 4, 5].map((j) => `<i class="${j <= i ? 'f' : ''}" style="height:${4 + j * 2}px"></i>`).join('')}</span>${n}</button>`).join('');
  if (sp.mmc != null) { const md = mcModeOf(sp.subject, sp.mgrade, perK(sp), sp.mtmpl); const c = MCS[md]; if (c && sp.mmc >= 1 && sp.mtf >= 0 && Object.prototype.hasOwnProperty.call(MC_ES[md], sp.mess)) { c.mc = +sp.mmc; c.tf = +sp.mtf; c.es = +sp.mess; if (sp.mwt && MCW[md]) { for (const k of ['mc', 'tf']) if ([0.5, 1, 2].includes(+sp.mwt[k])) MCW[md][k] = +sp.mwt[k]; } } }
  for (const [id, w] of [['mcReset', 'mc'], ['scReset', 'sc'], ['ecReset', 'ec'], ['epReset', 'ep'], ['acReset', 'ac']]) $(id) && ($(id).onclick = () => distReset(w));
  mcntInit(); scntInit(); ecntInit(); epntInit(); acntInit(); arLsInit();
  { const sync = (v) => { try { localStorage.setItem(BW_K, v ? '1' : '0'); } catch {} $('bwOpt').checked = v; $('pvBW').checked = v; if (!v) { try { localStorage.setItem(LN_K, '0'); } catch {} } lnUI(); try { MIMG.clear(); GPNG.clear(); SCPNG.clear(); BWC.clear(); } catch {} };
    const lnUI = () => { const l = lnOn(); $('lnOpt').checked = l; $('pvLN').checked = l; $('lnOptw').hidden = $('pvLNw').hidden = !bwOn(); };
    const syncLn = (v) => { try { localStorage.setItem(LN_K, v ? '1' : '0'); } catch {} if (v && !bwOn()) sync(true); else { lnUI(); try { MIMG.clear(); GPNG.clear(); SCPNG.clear(); BWC.clear(); } catch {} } };
    sync(bwOn()); $('bwOpt').onchange = () => sync($('bwOpt').checked); $('pvBW').onchange = () => { sync($('pvBW').checked); renderPreview(); };
    $('lnOpt').onchange = () => syncLn($('lnOpt').checked); $('pvLN').onchange = () => { syncLn($('pvLN').checked); renderPreview(); }; }
  if (sp.ep && perOf(sp)) { EPS[perK(sp) + (sp.grade === 'wc1' || sp.grade === 'wc2' ? 'w' : '')] = { ...EPD(perHalf(sp), sp.grade), ...sp.ep }; }
  if (sp.acw && sp.agrade) { try { ACW[`${sp.agrade}-${sp.term}-${sp.period || 'f'}${perK(sp).replace(/^\d/, '')}`] = { ...sp.acw }; } catch {} }
  if (sp.acm && sp.agrade) { try { ACS[`${sp.agrade}-${sp.term}-${sp.period || 'f'}${perK(sp).replace(/^\d/, '')}`] = { ...sp.acm }; } catch {} }
  if (sp.eg != null && sp.ew != null) { for (const k of ['g', 's', 'v', 'r']) { const v = +sp['e' + k]; if (v >= 0 && v <= EC_MAX[k]) ECS[k] = v; } ECS.w = sp.ew ? 1 : 0; if (sp.ewt) for (const k of ['g', 's', 'v', 'r']) if ([0.5, 1, 2].includes(+sp.ewt[k])) ECS.wt[k] = +sp.ewt[k]; }
  if (sp.sfix) { const md0 = scModeOf(sp.subject, sp.sgrade, perK(sp), sp.stmpl); if (md0) SCFX[md0] = sp.sfix; }
  if (sp.smc != null) { const md = scModeOf(sp.subject, sp.sgrade, perK(sp), sp.stmpl); const c = SCS[md]; if (c && sp.smc >= 0 && sp.stf2 >= 0 && Object.prototype.hasOwnProperty.call(SC_ES[md], sp.ses)) { c.mc = +sp.smc; c.tf = +sp.stf2; c.es = +sp.ses; if (Array.isArray(sp.sset) && SCET[md]) SCET[md] = sp.sset.filter((x) => SC_PREF[x]).length === sp.sset.length ? [...sp.sset] : []; if (sp.swt && SCW[md]) { for (const k of ['mc', 'tf']) if ([0.5, 1, 2].includes(+sp.swt[k])) SCW[md][k] = +sp.swt[k]; } } }
  for (const id of ['diff', 'cmode', 'tmpl', 'gcount', 'mgraphs', 'mtmpl']) {
    const v = id === 'tmpl' && sp.bigHead && sp.tmpl === 'auto' ? 'autoL' : sp[id] != null ? String(sp[id]) : '';
    if (v) document.querySelectorAll('#' + id + ' button').forEach((b) => b.classList.toggle('on', b.dataset.v === v));
    $(id).addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $(id).querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); savePrefs(); tmplUI(); if (id === 'mtmpl') mtHint(); });
  }
  fixTerm(); tmplUI(); diffUI();
  renderUnits();
  $('grade').onchange = () => { fixTerm(); renderUnits(); tmplUI(); savePrefs(); };
  $('term').onchange = () => { renderUnits(); renderChapters(); savePrefs(); };
  subjUI(); perUI();
  for (const k of ['directorate', 'school', 'teacher', 'year', 'time']) $(k).addEventListener('input', () => { savePrefs(); if (EXAM) { FORMS.forEach((f) => { f.meta[k] = k === 'directorate' ? dirPhrase(dirCity($(k).value), isMathF(f) ? 'math' : 'en') : $(k).value.trim(); }); saveDraft(); } if (k === 'directorate') dirUI(); });
  $('directorate').addEventListener('blur', () => { const c = dirCity($('directorate').value); if (c) $('directorate').value = dirPhrase(c, prefs().subject); dirUI(); });
  dirUI();
  $('genBtn').onclick = generate;
  $('units').addEventListener('change', unitsUI);
  $('uAll').onclick = () => { const all = [...document.querySelectorAll('#units input')]; const v = !all.every((x) => x.checked); all.forEach((x) => { x.checked = v; }); unitsUI(); };
  $('secNav').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const el = $(b.dataset.go === 'coverage' ? 'coverage' : 'sec-' + b.dataset.go); if (!el) return; const tb = getComputedStyle(document.querySelector('.toolbar')).position === 'sticky' ? document.querySelector('.toolbar').offsetHeight + 70 : 70; window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - tb, behavior: 'smooth' }); });
  gvInit(); setTimeout(navInit, 0);
  $('backEdit').onclick = () => showStep(2);
  $('newBtn').onclick = () => showStep(1);
  $('pvBtn').onclick = openPreview;
  $('pvClose').onclick = closePreview;
  // «الرئيسية» = صفحة إعداد الاختبار (بداية محك نفسها) لا بوابة إنجليزي/إنجاز؛ المسوّدة تبقى محفوظة ويمكن متابعتها من زر «متابعة تحرير الاختبار الحالي»
  $('pvHome').href = location.pathname; $('pvHome').onclick = (e) => { e.preventDefault(); closePreview(); showStep(1); };
  $('pvCov').onchange = () => { const v = $('pvCov').value; if (v === 'up' && !coverGet()) { toast('ارفع كليشتك أولاً من خيارات «كليشة الغلاف» في صفحة الإعداد.', 4500); pvCovSync(); return; } CV.sel = v; saveCV(); covUI(); renderPreview(); };
  const gated = (fn) => async () => { if (!(await coverGate())) return; try { await coverPrep(); } catch (e) { console.error(e); } fn(); setTimeout(() => { try { archFinal(); } catch (e) {} }, 5000); };
  // PDF: لا يحتاج صورة الكليشة (تُرسم نصاً مع الصفحة)، فنبدأ فوراً بإشعار وتعطيل الزر ثم نترك المتصفح يرسمهما قبل العمل الثقيل؛ صورة الكليشة لملف Word فقط
  const gatedPdf = async () => { if (!EXAM) return; busyBtns(true); toast('جارٍ تجهيز ملف PDF…', 8000); await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 30))); let ok = true; try { ok = await coverGate(); } catch (e) { ok = false; } if (!ok) { busyBtns(false); return; } try { await exportPDF(); } finally { busyBtns(false); } setTimeout(() => { try { archFinal(); } catch (e) {} }, 5000); };
  $('pdfBtn').onclick = $('pvPdf').onclick = gatedPdf;
  $('docBtn').onclick = $('pvDoc').onclick = gated(exportDOCX);
  $('copyBtn').onclick = $('pvCopy').onclick = copyExam;
  $('withKey').onchange = () => { $('pvKey').checked = $('withKey').checked; if ($('pv').classList.contains('open')) renderPreview(); };
  $('pvKey').onchange = () => { $('withKey').checked = $('pvKey').checked; renderPreview(); };
  $('pvPages').onchange = () => { pgSet($('pvPages').value); renderPreview(); };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('pv').classList.contains('open')) closePreview(); });
  if (loadDraft(lsGet(DRAFT_KEY))) { renderEditor(); formsUI(); showStep(1); toast('آخر اختبار محفوظ — اضغط «متابعة تحرير الاختبار الحالي» لفتحه.', 4500); }
  $('altBtn').onclick = (e) => { e.stopPropagation(); formMenu(); };
  $('formTabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setForm(+b.dataset.i); });
}
function savePrefs() { lsSet(PREF_KEY, prefs()); diffUI(); try { mcntUI(); scntUI(); ecntUI(); acntUI(); } catch (e) { console.error(e); } }
const DIFF_HINT = { veasy: 'جمل قصيرة جداً وكلمات مألوفة ومشتتات واضحة، ونص قراءة نحو ٧٠ كلمة.', easy: 'جمل قصيرة ومشتتات واضحة، ونص قراءة نحو ٩٠ كلمة.', medium: 'مستوى نهاية الفصل المعتاد، ونص قراءة نحو ١٢٠ كلمة.', mhard: 'جمل أطول ومشتتات قريبة وسؤال استنتاج، ونص نحو ١٤٠ كلمة.', hard: 'جمل مركّبة ومشتتات قريبة جداً واستنتاج ومعنى من السياق، ونص نحو ١٦٠ كلمة.', vhard: 'أصعب ما يسمح به المنهج: مشتتات من عائلة الكلمة نفسها واستنتاج وفكرة رئيسة، ونص نحو ١٨٠ كلمة.' };
function diffUI() { const d = document.querySelector('#diff .on')?.dataset.v || 'medium'; if ($('simpleWrap')) $('simpleWrap').hidden = false; if ($('patBox')) { const on = !!$('simpleMode').checked; $('patBox').hidden = !on; $('patBox').style.display = on ? 'flex' : 'none'; $('patCustom').hidden = $('patMcq').value !== 'custom'; $('patTfC').hidden = $('patTf').value !== 'custom'; $('patTfRw').hidden = $('patTf').value !== 'custom'; } const h = $('diffNote') || Object.assign(document.createElement('div'), { id: 'diffNote', className: 'hint' }); h.textContent = DIFF_HINT[d] + ' والأسئلة كلها من المنهج في كل المستويات.'; $('diff').after(h); }
function tmplUI() {
  const prim = isPrimG($('grade').value); const tb = $('tmpl');
  const g34 = isG34($('grade').value);
  tb.querySelector('[data-v=ministry]').hidden = prim; const wsg = isWSG($('grade').value); tb.querySelector('[data-v=pA]').hidden = !prim || wsg; tb.querySelector('[data-v=pB]').hidden = !prim || wsg; tb.querySelector('[data-v=pC]').hidden = !g34 || wsg; tb.querySelector('[data-v=pW]').hidden = !wsg; { const au = tb.querySelector('[data-v=auto]'); if (au) au.style.display = wsg ? 'none' : ''; } tb.querySelector('[data-v=autoL]').hidden = prim;
  if (g34 && tb.dataset.g34 !== $('grade').value) { tb.dataset.g34 = $('grade').value; tb.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.v === (wsg ? 'pW' : 'pC'))); } else if (!g34) delete tb.dataset.g34;
  { const sec = isSecG($('grade').value); tb.querySelectorAll('[data-g]').forEach((x) => { x.hidden = !sec || x.dataset.g !== $('grade').value; });
    if (sec) { ['ministry', 'auto', 'autoL', 'pA', 'pB', 'pC', 'pW'].forEach((v) => { const x = tb.querySelector(`[data-v=${v}]`); if (x) { x.hidden = true; x.style.display = 'none'; } }); }
    else { ['ministry', 'autoL', ...(wsg ? [] : ['auto'])].forEach((v) => { const x = tb.querySelector(`[data-v=${v}]`); if (x) x.style.display = ''; }); const au2 = tb.querySelector('[data-v=auto]'); if (au2) au2.hidden = false; } }
  const cur = tb.querySelector('.on');
  if (!cur || cur.hidden || cur.style.display === 'none') { const want = isSecG($('grade').value) ? ({ mg2: 'mh1', mg3: 'mi1' }[$('grade').value] || 'mg1') : wsg ? 'pW' : g34 ? 'pC' : prim ? 'pA' : 'ministry'; tb.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.v === want)); }
  if (prefs().subject !== 'math') $('school').placeholder = prim ? '... Primary School' : isSecG($('grade').value) ? '... Secondary School' : '... Intermediate School';
  const auto = prefs().tmpl === 'auto';
  $('gcountBox').hidden = true; $('cmodeBox').hidden = false;
  { const g1 = document.querySelector('#cmode [data-v=guided]'); if (g1) g1.textContent = auto ? 'فقرة بكلمات مساعدة' : 'أسئلة موجّهة'; }
  if (prefs().subject === 'math') { $('gcountBox').hidden = true; $('cmodeBox').hidden = true; }
  if ($('mgcnt')) { $('mgcnt').hidden = !isMgT(prefs().tmpl); $('mgPv').onclick = mgPreviewModal; }
  if (isMgT(prefs().tmpl)) { $('cmodeBox').hidden = true; $('tmplHint').textContent = ({ mg5: 'نموذج ٥ (٤٠ درجة) وفق جدول مواصفات تعليم مكة المكرمة: تعبير ١٦ (موجّه ٨ + حر ٨) · قراءة ٨ (اختيار ٤ + إجابة قصيرة ٢ + صح/خطأ ٢) · قواعد ٨ (اختيار ١٠ + افعل كما هو مطلوب ٦) · مفردات ٨ (اختيار ٤ + إكمال من الصندوق ٤ + توصيل ٦ + كلمة مختلفة ٢).', mh5: 'نموذج ٥ (٤٠ درجة) وفق جدول مواصفات تعليم مكة المكرمة: تعبير ١٦ (موجّه ٨ + حر ٨) · قراءة ٨ (اختيار ٤ + إجابة قصيرة ٢ + صح/خطأ ٢) · قواعد ٨ (اختيار ١٠ + افعل كما هو مطلوب ٦) · مفردات ٨ (اختيار ٤ + إكمال من الصندوق ٤ + توصيل ٦ + كلمة مختلفة ٢).', mi5: 'نموذج ٥ (٤٠ درجة) وفق جدول مواصفات تعليم مكة المكرمة: تعبير ١٦ (موجّه ٨ + حر ٨) · قراءة ٨ (اختيار ٤ + إجابة قصيرة ٢ + صح/خطأ ٢) · قواعد ٨ (اختيار ١٠ + افعل كما هو مطلوب ٦) · مفردات ٨ (اختيار ٤ + إكمال من الصندوق ٤ + توصيل ٦ + كلمة مختلفة ٢).', mg1: 'نموذج ١ (٣٠ درجة): قراءة ٦ (اختيار ٢ + إجابة قصيرة ٢ + صح/خطأ ٢) · مفردات ٦ (إكمال من الصندوق ٤ + توصيل ٤ + صور ٤) · قواعد ٦ (اختيار ٨ + افعل كما هو مطلوب ٤) · تعبير ١٢ (موجّه ٦ + حر ٦).', mg2: 'نموذج ٢ (٣٠ درجة): تعبير ٨ (موجّه ٤ + حر ٤) · قواعد ٦ (اختيار ٦ + افعل كما هو مطلوب ٦) · مفردات ٦ (صور ٤ + توصيل ٤ + كلمة مختلفة ٢ + أضداد ٢) · قراءة ١٠ (اختيار ٢ + إجابة قصيرة ٤ + صح/خطأ ٤).', mg3: 'نموذج ٣ (٣٠ درجة): تعبير ١٢ (موجّه ٦ + حر ٦) · قواعد ٦ (اختيار ١٢) · مفردات ٦ (اختيار ١٢) · قراءة ٦ (صح/خطأ ٦).', mg4: 'نموذج ٤ (٣٠ درجة): تعبير ١٢ (كلمات مساعدة ٦ + حر ٦) · مفردات ٦ (اختيار ٤ + توصيل ٤ + إكمال من القائمة ٤) · قواعد ٦ (اختيار ١٢) · قراءة ٦ (إجابة قصيرة ٢ + صح/خطأ ٤).', mh1: 'نموذج ١ — الثاني الثانوي (٣٠ درجة): قراءة ٦ (إجابة قصيرة ٢ + اختيار ١ + صح/خطأ ٣) · مفردات ٦ (إكمال ٤ + توصيل ٤ + صور ٤) · قواعد ٦ (اختيار ٨ + افعل كما هو مطلوب ٤) · تعبير ١٢ (موجّه ٦ + حر ٦).', mh2: 'نموذج ٢ — الثاني الثانوي (٣٠ درجة): تعبير ١٢ بكلمات مساعدة · قراءة ٦ (اختيار ٨ + صح/خطأ ٤ بنصف درجة) · قواعد ٦ (اختيار ١٢) · مفردات ٦ (اختيار ٤ + توصيل ٨).', mh3: 'نموذج ٣ — على نسق Q1–Q4 (٣٠ درجة): قراءة ٦ (صح/خطأ ٦) · قواعد ٦ (اختيار ١٢) · مفردات ٦ (اختيار ١٢) · تعبير ١٢ (كلمات مساعدة ٦ + حر ٦).', mi1: 'نموذج ١ — الثالث الثانوي (٣٠ درجة): تعبير ١٢ (موجّه ٦ + حر ٦) · قراءة ٦ (اختيار ٦) · مفردات ٦ (إكمال ٤ + توصيل بالمعنى ٤ + توصيل بالضد ٤) · قواعد ٦ (اختيار ٤ + توصيل الأزمنة ٤ + افعل كما هو مطلوب ٢ بدرجة لكل منهما).', mh4: 'نموذج ٢ (٣٠ درجة): تعبير ٨ (موجّه ٤ + حر ٤) · قواعد ٦ (اختيار ٦ + افعل كما هو مطلوب ٦) · مفردات ٦ (صور ٤ + توصيل ٤ + كلمة مختلفة ٢ + أضداد ٢) · قراءة ١٠ (اختيار ٢ + إجابة قصيرة ٤ + صح/خطأ ٤).', mi3: 'نموذج ٣ — قراءة ٦ (اختيار ٢ + إجابة قصيرة ٢ + صح/خطأ ٢) · مفردات ٦ (إكمال ٤ + توصيل ٤ + كلمة تحت الصورة ٤) · قواعد ٦ (اختيار ٨ + افعل ٤) · تعبير موجّه وحرّ ١٢.', mi4: 'نموذج ٢ (٣٠ درجة): تعبير ٨ (موجّه ٤ + حر ٤) · قواعد ٦ (اختيار ٦ + افعل كما هو مطلوب ٦) · مفردات ٦ (صور ٤ + توصيل ٤ + كلمة مختلفة ٢ + أضداد ٢) · قراءة ١٠ (اختيار ٢ + إجابة قصيرة ٤ + صح/خطأ ٤).', mi2: 'نموذج ٢ — على نسق Q1–Q4 (٣٠ درجة): قراءة ٦ (صح/خطأ ٦) · قواعد ٦ (اختيار ١٢) · مفردات ٦ (اختيار ١٢) · تعبير ١٢ (كلمات مساعدة ٦ + حر ٦).' })[prefs().tmpl]; return; }
  if (isPEnT(prefs().tmpl)) { $('cmodeBox').hidden = true; $('tmplHint').textContent = prefs().tmpl === 'pW' ? 'ورقة عمل لكل وحدة مختارة، تركّز على المهارة فقط بأسئلة بسيطة جداً (إجابة أسئلة، حروف، نسخ، تتبّع، ألوان، أضداد، إكمال جمل…) تُولَّد بالذكاء الاصطناعي، بلا جدول مواصفات ولا توزيع للمنهج، ولكل مهارة جدول تقييم. تتنوع الأسئلة في كل مرة، ويمكنك حذف مهارة أو إضافتها أو إعادة توليدها.' : prefs().tmpl === 'pC' ? 'نموذج الصفين الثالث والرابع (ورقة واحدة): أسئلة عامة ٨ (توصيل ٨ أسئلة بإجاباتها) · كتابة موجّهة ٧ (فقرة بكلمات مساعدة ٥ + ترتيب جملتين ٢) · قراءة جمل قصيرة ٥ (جملة الصورة ٢ + إكمال من صندوق ٣) · قواعد ٧ · مفردات ٨ (كلمات تحت الصور) · إملاء ٥. في الكليشة: شعار الوزارة وإدارة التعليم والمدرسة والزمن والعام الدراسي.' : prefs().tmpl === 'pA' ? 'نموذج ١: أسئلة عامة ٧ (توصيل) · تعبير موجّه ٧ (فقرة بكلمات مساعدة + ترتيب كلمات + أضداد) · قراءة جمل قصيرة ٧ (جمل وصور + إكمال من صندوق) · قواعد ٧ (اختيار من ثلاثة) · مفردات ٧ (كلمات تحت الصور) · إملاء ٥ (حروف ناقصة). مع صفحة غلاف وجدول الدرجات.' : 'نموذج ٢: أسئلة عامة ٧ (توصيل) · تعبير موجّه ٧ (إكمال فقرة من صندوق) · قراءة جمل قصيرة ٧ (جمل وصور + نص قصير وسؤالان) · قواعد ٧ (اختيار من ثلاثة) · مفردات ٧ (صور + تعريفات) · إملاء ٥ (اختيار الحرف الناقص، ½ لكل كلمة). مع صفحة غلاف وجدول الدرجات.'; return; }
  $('tmplHint').textContent = auto
    ? 'وفق نموذجك: قواعد 9 (a/b/c) · إملاء 5 (الحرف الناقص) · مفردات 9 (صور وكلمات) · قراءة 9 (صح وخطأ) · كتابة 8 (فقرة بثماني كلمات). كل الأسئلة تُصحَّح آلياً عدا الكتابة (وتصبح آلية أيضاً إن اخترتَ «إكمال من صندوق كلمات» لسؤال التعبير).' + (prefs().bigHead ? ' والرأس كليشة عربية كبيرة: بيانات الاختبار وجدول درجات لكل سؤال وتعليمات للطالب.' : '')
    : 'نموذج الوزارة المعتاد: تعبير 8 · قراءة 9 · قواعد 9 (اختيار + افعل كما هو مطلوب) · مفردات 9 · إملاء 5.';
  if (lwOf(prefs())) { $('tmplWrap').hidden = true; $('gcountBox').hidden = true; $('cmodeBox').hidden = true; }
}
const isAuto = () => (EXAM ? EXAM.meta.tmpl : prefs().tmpl) === 'auto';
let GEN_META = null; // أثناء التوليد: إعدادات الاختبار الجاري توليده (لا المعروض)
const NOPTS = () => (opts3(GEN_META ? GEN_META.tmpl : EXAM ? EXAM.meta.tmpl : prefs().tmpl) ? 3 : 4);
function saveDraft() {
  if (!EXAM) return;
  const pack = JSON.parse(JSON.stringify({ v: 2, forms: FORMS, cur: CUR }));
  pack.forms.forEach((f) => peItems(f).forEach((it) => { if (it.lib) it.img = ''; })); // صور المكتبة تُستعاد منها
  if (!lsSet(DRAFT_KEY, pack)) {
    pack.forms.forEach((f) => peItems(f).forEach((it) => { if (it.img) it.img = ''; }));
    lsSet(DRAFT_KEY, pack);
    toast('الصور كبيرة على الحفظ التلقائي — ستبقى في الصفحة حتى تغلقها.');
  }
}
function loadDraft(d) {
  if (!d) return false;
  const forms = d.v === 2 ? d.forms : d.v === 1 ? [d] : null;
  if (!forms || !forms.length) return false;
  forms.forEach((f, i) => { f.meta.form = f.meta.form || 'ABCD'[i]; peItems(f).forEach((it) => { if (it.lib && !it.img) it.img = libImg(it.word); }); });
  forms.forEach(fixOpts);
  FORMS = forms; CUR = Math.min(d.cur || 0, forms.length - 1); EXAM = FORMS[CUR];
  return true;
}
function setForm(i) {
  if (!FORMS[i]) return;
  CUR = i; EXAM = FORMS[i]; saveDraft(); renderEditor(); formsUI();
  if ($('pv').classList.contains('open')) renderPreview();
}
const PICK = { A: true, B: true, C: true, D: true }; // ما يشمله التنزيل
function formsUI() {
  const many = FORMS.length > 1;
  $('formTabs').hidden = !many;
  $('formTabs').innerHTML = FORMS.map((f, i) => `<button data-i="${i}" class="${i === CUR ? 'on' : ''}">${FORM_SHORT[fLetter(f)]}</button>`).join('');
  $('pickForms').innerHTML = many ? FORMS.map((f) => { const l = fLetter(f); return `<label><input type="checkbox" id="pick${l}" data-l="${l}"${PICK[l] ? ' checked' : ''}> ${FORM_SHORT[l]}</label>`; }).join('') : '';
  $('pickForms').querySelectorAll('input').forEach((x) => { x.onchange = () => { PICK[x.dataset.l] = x.checked; }; });
  $('altBtn').innerHTML = '<i class="fas fa-clone"></i> البديل والدور الثاني';
}
// قائمة: إنشاء أو إعادة توليد اختبار البديل / الدور الثاني / بديل الدور الثاني
function formMenu() {
  let m = $('formMenu'); if (m) { m.remove(); return; }
  m = document.createElement('div'); m.id = 'formMenu'; m.className = 'fmenu';
  m.innerHTML = ['B', 'C', 'D'].map((l) => { const has = FORMS.some((f) => fLetter(f) === l); return `<button type="button" class="btn sec sm" data-l="${l}"><i class="fas fa-${has ? 'rotate' : 'plus'}"></i> ${has ? 'إعادة توليد' : 'إنشاء'} ${FORM_LABEL[l]}</button>`; }).join('');
  document.body.appendChild(m);
  const r = $('altBtn').getBoundingClientRect(); const w = m.offsetWidth;
  m.style.top = Math.min(innerHeight - m.offsetHeight - 8, r.bottom + 6) + 'px'; m.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
  m.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; m.remove(); const l = b.dataset.l; isMath() ? mathGenerateForm(l, false) : generateForm(l, false); };
  setTimeout(() => document.addEventListener('click', function off(e) { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('click', off); } }), 0);
}


// ===================== Word =====================
// ----- صور بالأبيض والأسود للطباعة: تدرج رمادي مع رفع التباين (يشمل المعاينة وPDF وWord) -----
const BW_K = 'enjaz_bw'; const LN_K = 'enjaz_ln'; const BWC = new Map();
const lnOn = () => { try { return bwOn() && localStorage.getItem(LN_K) === '1'; } catch { return false; } };
// تحويل صورة إلى رسم خطي بسيط: تنعيم ← حواف (سوبل على القنوات) ← عتبتان مع ربط ← حذف البقع الصغيرة ← تثخين
function laRun(im, opt) {
  opt = Object.assign({ maxW: 640, detail: 0.5, thick: 1 }, opt || {});
  const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height; const sc = Math.min(1, opt.maxW / iw); const w = Math.max(8, Math.round(iw * sc)); const h = Math.max(8, Math.round(ih * sc));
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); cx.drawImage(im, 0, 0, w, h);
  const src = cx.getImageData(0, 0, w, h).data; const n = w * h;
  // قنوات R,G,B,L مُنعَّمة بتمويه صندوقي مرتين (≈ غاوسي)
  const ch = [0, 1, 2].map((c) => { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = src[i * 4 + c]; return a; });
  const blur = (a, r) => { const t = new Float32Array(n), o = new Float32Array(n); const k = 2 * r + 1;
    for (let y = 0; y < h; y++) { let s = 0; for (let x = -r; x <= r; x++) s += a[y * w + Math.min(w - 1, Math.max(0, x))]; for (let x = 0; x < w; x++) { t[y * w + x] = s / k; s += a[y * w + Math.min(w - 1, x + r + 1)] - a[y * w + Math.max(0, x - r)]; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += t[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = 0; y < h; y++) { o[y * w + x] = s / k; s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } } return o; };
  const sm = ch.map((a) => blur(blur(a, 1), 1));
  const mag = new Float32Array(n); const GX = new Float32Array(n), GY = new Float32Array(n);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { let m = 0; const i = y * w + x;
    for (let c = 0; c < 3; c++) { const a = sm[c]; const gx = -a[i - w - 1] + a[i - w + 1] - 2 * a[i - 1] + 2 * a[i + 1] - a[i + w - 1] + a[i + w + 1]; const gy = -a[i - w - 1] - 2 * a[i - w] - a[i - w + 1] + a[i + w - 1] + 2 * a[i + w] + a[i + w + 1]; const g = Math.hypot(gx, gy); if (g > m) { m = g; GX[i] = gx; GY[i] = gy; } }
    mag[i] = m; }
  // إبقاء قمم الحواف فقط (خط رفيع نظيف)
  const nm = new Float32Array(n);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; const m = mag[i]; if (!m) continue; const ax = Math.abs(GX[i]), ay = Math.abs(GY[i]); let a, b;
    if (ay <= ax * 0.4142) { a = mag[i - 1]; b = mag[i + 1]; } else if (ay >= ax * 2.4142) { a = mag[i - w]; b = mag[i + w]; } else if (GX[i] * GY[i] > 0) { a = mag[i - w - 1]; b = mag[i + w + 1]; } else { a = mag[i - w + 1]; b = mag[i + w - 1]; }
    if (m >= a && m >= b) nm[i] = m; }
  mag.set(nm);
  // تطبيع بالمئين ٩٨
  const nz = Float32Array.from(mag).filter((v) => v > 0).sort(); const p98 = nz[Math.floor(nz.length * 0.95)] || 1;
  const hi = p98 * (0.55 - 0.35 * opt.detail), lo = hi * 0.4; // detail أعلى ← عتبة أقل ← تفاصيل أكثر
  const st = new Uint8Array(n); const stack = [];
  for (let i = 0; i < n; i++) if (mag[i] >= hi) { st[i] = 2; stack.push(i); }
  while (stack.length) { const i = stack.pop(); const x = i % w, y = (i / w) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; const j = yy * w + xx; if (!st[j] && mag[j] >= lo) { st[j] = 2; stack.push(j); } } }
  // حذف المكوّنات الصغيرة (بقع)
  const minSz = Math.round(n * (0.0009 - 0.0006 * opt.detail)); const lab = new Int32Array(n); let L = 0; const keep = new Uint8Array(n);
  for (let s0 = 0; s0 < n; s0++) { if (st[s0] !== 2 || lab[s0]) continue; L++; const comp = [s0]; lab[s0] = L; for (let k = 0; k < comp.length; k++) { const i = comp[k]; const x = i % w, y = (i / w) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; const j = yy * w + xx; if (st[j] === 2 && !lab[j]) { lab[j] = L; comp.push(j); } } } if (comp.length >= minSz) for (const i of comp) keep[i] = 1; }
  // تثخين
  let cur = keep; for (let t = 0; t < opt.thick; t++) { const nx = new Uint8Array(n); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (cur[i]) { nx[i] = 1; continue; } if ((x > 0 && cur[i - 1]) || (x < w - 1 && cur[i + 1]) || (y > 0 && cur[i - w]) || (y < h - 1 && cur[i + w])) nx[i] = 1; } cur = nx; }
  const out = document.createElement('canvas'); out.width = w; out.height = h; const ox = out.getContext('2d'); const od = ox.createImageData(w, h);
  for (let i = 0; i < n; i++) { const v = cur[i] ? 0 : 255; od.data[i * 4] = od.data[i * 4 + 1] = od.data[i * 4 + 2] = v; od.data[i * 4 + 3] = 255; }
  ox.putImageData(od, 0, 0); return out;
}


let _scls = null; const _scl = () => Object.assign({}, window.SC_PIC_L || {}, window.SC_PIC_LB || {}); const SC_L_SET = () => { const o = _scl(), n = Object.keys(o).length; return _scls && _scls.n === n ? _scls.s : (_scls = { n, s: new Set(Object.values(o)) }).s; }; // صور الخطوط الجاهزة لا تُحوَّل ثانية
let _scdg = null; const SC_DG_SET = () => _scdg || (_scdg = new Set(typeof SC_PIC !== 'undefined' ? Object.keys(SC_PIC.diag).map((k) => SC_PIC.img[k]).filter(Boolean) : [])); // الرسوم ذات الأرقام تبقى رمادية (التحويل الخطي يمحو تفاصيلها)
let _cvs = null; const COV_SET = () => _cvs || (_cvs = new Set(typeof COV_IMG !== 'undefined' ? Object.values(COV_IMG).filter((v) => typeof v === 'string') : [])); // صور الكليشة (بسملة وشعارات) تبقى رمادية: التحويل الخطي يشوّه الخط والشعارات
const bwOn = () => { try { return localStorage.getItem(BW_K) === '1'; } catch { return false; } };
const BW_RE = /data:image\/(?:jpeg|jpg|png);base64,[A-Za-z0-9+\/=]+/g;
async function bwGray(url) {
  if (BWC.has(url)) return BWC.get(url);
  const out = await new Promise((res) => {
    const im = new Image(); im.onload = () => {
      try {
        if (lnOn() && (window.SC_PIC_L || window.SC_PIC_LB) && SC_L_SET().has(url)) return res(url);
        if (lnOn() && url !== LOGO && !COV_SET().has(url) && !SC_DG_SET().has(url) && !(typeof COV_DX !== 'undefined' && COV_DX && (url === COV_DX.u || (COV_DX.ua && url === COV_DX.ua)))) return res(laRun(im, { maxW: Math.min(900, im.naturalWidth), detail: 0.4, thick: 1 }).toDataURL('image/png'));
        const w = im.naturalWidth; const h = im.naturalHeight; if (!w || !h) return res(url);
        const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); cx.drawImage(im, 0, 0);
        const d = cx.getImageData(0, 0, w, h); const a = d.data;
        for (let i = 0; i < a.length; i += 4) { let v = 0.299 * a[i] + 0.587 * a[i + 1] + 0.114 * a[i + 2]; v = (v - 128) * 1.25 + 128 + 6; v = v < 0 ? 0 : v > 255 ? 255 : v; a[i] = a[i + 1] = a[i + 2] = v; }
        cx.putImageData(d, 0, 0); res(cv.toDataURL('image/jpeg', 0.92));
      } catch { res(url); }
    }; im.onerror = () => res(url); im.src = url;
  });
  BWC.set(url, out); return out;
}
function bwCv(cv) { // تحويل لوحة رسم إلى رمادي (متزامن) عند تفعيل الخيار
  if (!bwOn()) return cv;
  try { const cx = cv.getContext('2d'); const d = cx.getImageData(0, 0, cv.width, cv.height); const a = d.data;
    for (let i = 0; i < a.length; i += 4) { let v = 0.299 * a[i] + 0.587 * a[i + 1] + 0.114 * a[i + 2]; v = (v - 128) * 1.25 + 128 + 6; v = v < 0 ? 0 : v > 255 ? 255 : v; a[i] = a[i + 1] = a[i + 2] = v; }
    cx.putImageData(d, 0, 0); } catch {}
  return cv;
}
// أبيض وأسود: خطوط الرسوم (الشبكة الفاتحة وخطوط البيانات الملوّنة) تُظلَّم وتُسمَّك حتى لا تختفي أو تبهت عند الطباعة
function bwLines(svg) {
  const lum = (c) => { let r, g, b; c = String(c).trim(); const h = c.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i); if (h) { let x = h[1]; if (x.length === 3) x = x.replace(/./g, '$&$&'); r = parseInt(x.slice(0, 2), 16); g = parseInt(x.slice(2, 4), 16); b = parseInt(x.slice(4, 6), 16); } else { const m = c.match(/^rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/i); if (!m) return -1; r = +m[1]; g = +m[2]; b = +m[3]; } return 0.299 * r + 0.587 * g + 0.114 * b; };
  return String(svg).replace(/<(line|polyline|polygon|path|rect|circle|ellipse)\b[^>]*>/g, (tag) => {
    const m = tag.match(/\sstroke="([^"]+)"/); if (!m) return tag; const L = lum(m[1]); if (L < 0 || L >= 245) return tag; // بلا لون محسوب أو أبيض (فواصل) = كما هو
    let t = tag.replace(/(\sstroke=")[^"]+(")/, `$1${L >= 170 ? '#777' : '#000'}$2`);
    const w = t.match(/\sstroke-width="([\d.]+)"/);
    const minW = L >= 170 ? 1 : 0; // الشبكة الفاتحة لا تقل عن بكسل واحد
    if (w) { if (+w[1] < minW) t = t.replace(/(\sstroke-width=")[\d.]+(")/, `$1${minW}$2`); } else if (minW) t = t.replace(/^<(\w+)/, `<$1 stroke-width="${minW}"`);
    return t.replace(/\sstroke-opacity="[^"]*"/, '');
  });
}
async function bwInSvg(svg) { // الصورة المضمَّنة داخل SVG تُحوَّل (رمادي أو خطوط) قبل الرسم
  if (!bwOn()) return svg;
  const urls = [...new Set(String(svg).match(BW_RE) || [])]; for (const u of urls) await bwGray(u);
  return String(svg).replace(BW_RE, (m) => BWC.get(m) || m);
}
async function bwSvg(svg) { // رسم SVG مضمَّن ← صورة رمادية (بدل مرشّح CSS الذي لا تدعمه مكتبة PDF)
  const m = svg.match(/<svg[^>]*?\swidth="([\d.]+)(?:px)?"[^>]*?\sheight="([\d.]+)(?:px)?"/); if (!m) return svg;
  const w = +m[1], h = +m[2]; if (!w || !h) return svg;
  const st = (svg.match(/^<svg[^>]*?\sstyle="([^"]*)"/) || [])[1] || '';
  let src = await bwInSvg(bwLines(svg)); if (!/xmlns=/.test(src.slice(0, 200))) src = src.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  const url = await new Promise((res) => { const im = new Image(); im.onload = () => { try { const cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2; const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height); res(cv.toDataURL('image/png')); } catch { res(null); } }; im.onerror = () => res(null); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src); });
  if (url && lnOn() && [...SC_DG_SET()].some((u) => svg.includes(u))) BWC.set(url, url); // رسم مرقَّم: الناتج لا يُحوَّل خطياً ثانية (يمحو الأرقام)
  return url ? `<img class="bwsvg" src="${url}" width="${w}" height="${h}" style="${st}">` : svg;
}
async function bwS(h) { // يحوّل كل صور data: داخل نص HTML
  if (!bwOn() || !h) return h;
  h = String(h); { const sv = [...new Set(h.match(/<svg[\s\S]*?<\/svg>/g) || [])]; for (const x of sv) h = h.split(x).join(await bwSvg(x)); }
  const urls = [...new Set(String(h).match(BW_RE) || [])]; for (const u of urls) await bwGray(u);
  return String(h).replace(BW_RE, (m) => BWC.get(m) || m);
}
async function bwPrep() { // لـ Word: نجهّز نسخ الصور الرمادية مسبقاً ثم يختار b64u8 النسخة الرمادية
  if (!bwOn() || !EXAM) return;
  try {
    const strs = [JSON.stringify(EXAM)]; try { if (COV_DX && COV_DX.u) strs.push(COV_DX.u); if (COV_DX && COV_DX.ua) strs.push(COV_DX.ua); } catch {}
    try { if (isMathF(EXAM)) exportParts().forEach((pt) => strs.push(withForm(pt.f, () => mathBody(pt.ka)))); else strs.push(exportHTML()); } catch {}
    for (const t of strs) { const urls = [...new Set(String(t).match(BW_RE) || [])]; for (const u of urls) await bwGray(u); }
  } catch (e) { console.error(e); }
}
function b64u8(dataUrl) { if (bwOn() && BWC.has(dataUrl)) dataUrl = BWC.get(dataUrl); const bin = atob(dataUrl.split(',')[1]); const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return u8; }
// أدوات مشتركة: keep=true يربط الفقرة بما بعدها (keepNext) ويمنع انقسامها، فتبقى الفقرة مع خياراتها والعنوان مع ما تحته.
function docxKit(D, base) {
  const F = 'Arial';
  const FULLW = 10300;
  const T = (text, o = {}) => new D.TextRun({ text: String(text ?? ''), font: F, size: o.size || base, bold: o.bold || o.red, italics: o.italics, ...(o.u ? { underline: {} } : {}), color: o.red ? RED : o.color, border: o.red && (o.size || base) < 28 ? { style: D.BorderStyle.SINGLE, size: 6, color: 'C00000', space: 1 } : undefined, rightToLeft: o.rtl, shading: o.fill ? { type: D.ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined });
  const P = (runs, o = {}) => new D.Paragraph({ children: Array.isArray(runs) ? runs : [T(runs, o)], alignment: o.align, bidirectional: o.rtl, keepNext: !!o.keep, keepLines: true, spacing: { after: o.after ?? 40, before: o.before ?? 0 }, indent: o.indent ? { left: o.indent } : undefined, border: o.border });
  const fixedW = (cols) => ({ columnWidths: cols, layout: D.TableLayoutType.FIXED, width: { size: cols.reduce((a, b) => a + b, 0), type: D.WidthType.DXA } });
  const nb = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const sb = { style: D.BorderStyle.SINGLE, size: 6, color: '000000' };
  const noB = { top: nb, bottom: nb, left: nb, right: nb, insideHorizontal: nb, insideVertical: nb };
  const shade = { type: D.ShadingType.CLEAR, fill: 'EEEEEE', color: 'auto' };
  // خلية: children نص أو مصفوفة TextRun/فقرات
  const TC = (content, o = {}) => new D.TableCell({
    children: Array.isArray(content) && content.length && content[0] instanceof D.Paragraph ? content : [P(Array.isArray(content) ? content : [T(content, o)], { align: o.align, after: 0, keep: o.keep, rtl: o.rtl })],
    columnSpan: o.span, shading: o.sh ? shade : undefined, width: o.w ? { size: o.w, type: D.WidthType.DXA } : undefined, verticalAlign: D.VerticalAlign.CENTER, borders: o.borders,
  });
  // صفوف لا تنقسم، وكل صف مربوط بالذي يليه (عدا الأخير) فيبقى الجدول كله في صفحة واحدة
  const Rows = (rowsCells, keepAll) => rowsCells.map((cells, i) => new D.TableRow({ cantSplit: true, children: cells(keepAll || i < rowsCells.length - 1) }));
  // كسر البسط: مربع صغير، أعلاه فارغ للمعلم وأسفله الدرجة الكاملة
  const fracCell = (mark) => new D.TableCell({
    width: { size: 760, type: D.WidthType.DXA }, verticalAlign: D.VerticalAlign.CENTER,
    borders: { top: sb, bottom: sb, left: sb, right: sb },
    children: [P(' ', { after: 0, keep: true, border: { bottom: sb }, size: 18 }), P([T(String(mark), { bold: true, size: base })], { align: D.AlignmentType.CENTER, after: 0, keep: true })],
  });
  return { F, FULLW, T, P, fixedW, nb, sb, noB, shade, TC, Rows, fracCell };
}
// ترقيم الصفحات: يبدأ من صفحات الاختبار الفعلية (الكليشة مستثناة)؛ أرقام عربية لغير الإنجليزي ولاتينية للإنجليزي
const pgNumTxt = (k) => (EXAM && isMathF(EXAM) ? ARD(k) : String(k));
function docxFoot(D, cv) { const ar = !!(EXAM && isMathF(EXAM)); const mk = () => new D.Footer({ children: [new D.Paragraph({ alignment: D.AlignmentType.CENTER, bidirectional: ar, children: [new D.TextRun({ children: [D.PageNumber.CURRENT], size: 26, color: '444444', font: 'Arial' })] })] });
  return { default: mk(), first: cv ? new D.Footer({ children: [new D.Paragraph({ children: [] })] }) : undefined }; }
function docxPg(D, o, cv) { const pn = { start: cv ? 0 : 1 }; if (EXAM && isMathF(EXAM) && D.NumberFormat && D.NumberFormat.HINDI_NUMBERS) pn.formatType = D.NumberFormat.HINDI_NUMBERS; return { ...o, pageNumbers: pn }; }
// secs: جزء لكل ورقة/نموذج إجابة في قسم مستقل، فيبدأ ترقيم كلٍّ من ١ (والكليشة بلا رقم)
function docxSave(D, secs, margins, name) {
  const doc = new D.Document({ sections: secs.map((x) => ({ properties: { titlePage: x.cv, page: docxPg(D, { margin: { ...margins, footer: 200 } }, x.cv) }, footers: docxFoot(D, x.cv), children: x.kids })) });
  return D.Packer.toBlob(doc).then((blob) => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = pdfLabel(name); document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  });
}
function docxSig(D, m, size) {
  const runs = [new D.TextRun({ text: 'Best wishes', font: 'Arial', size, italics: true })];
  if (m.teacher) runs.push(new D.TextRun({ text: m.teacher, font: 'Arial', size, italics: true, break: 1 }));
  return new D.Paragraph({
    alignment: D.AlignmentType.CENTER, children: runs,
    frame: { type: 'alignment', width: 6000, height: m.teacher ? 620 : 340, anchor: { horizontal: D.FrameAnchorType.MARGIN, vertical: D.FrameAnchorType.MARGIN }, alignment: { x: D.HorizontalPositionAlign.CENTER, y: D.VerticalPositionAlign.BOTTOM } },
  });
}
// الصورة داخل مربع w×h بنسبة أبعادها الحقيقية (لا تمدّد)
const IMG_DIM = new Map();
function preloadDims(urls) { return Promise.all([...new Set(urls)].filter((u) => u && !IMG_DIM.has(u)).map((u) => new Promise((res) => { const im = new Image(); im.onload = () => { IMG_DIM.set(u, [im.naturalWidth, im.naturalHeight]); res(); }; im.onerror = res; im.src = u; }))); }
function docxImg(D, dataUrl, w, h) {
  const d = IMG_DIM.get(dataUrl); let ww = w; let hh = h;
  if (d && d[0] && d[1]) { const s = Math.min(w / d[0], h / d[1]); ww = Math.round(d[0] * s); hh = Math.round(d[1] * s); }
  return new D.Paragraph({ alignment: D.AlignmentType.CENTER, keepNext: true, children: [new D.ImageRun({ data: b64u8(dataUrl), transformation: { width: ww, height: hh } })] });
}
function docxPassageParas(D, K, r, size) { return passageParas(r).map((p) => K.P(p, { after: 60, align: D.AlignmentType.JUSTIFIED, size, keep: true })); }

function ministryDocx(D, ka) {
  const K = docxKit(D, 24); const { T, P, TC, Rows, fixedW, FULLW, noB, fracCell } = K;
  const m = EXAM.meta; const book = C[m.grade]; const R = D.AlignmentType.RIGHT; const CTR = D.AlignmentType.CENTER;
  const kids = [];
  const red = (t) => T(t, { red: true });
  const optRuns = (it, sep, pre = (j) => '') => it.options.flatMap((o, j) => [...(j ? [T(sep)] : []), ...(pre(j) ? [T(pre(j))] : []), ka && it.ans === j ? red(o) : T(o)]);
  const qh = (n, name, mark) => new D.Table({ ...fixedW([FULLW - 760, 760]), borders: noB, rows: [new D.TableRow({ cantSplit: true, children: [
    TC([P([T(`Q${n} / ${name}`, { bold: true, size: 26 })], { keep: true, after: 0, border: { bottom: K.sb } })], { borders: { top: K.nb, left: K.nb, right: K.nb, bottom: K.nb } }), fracCell(mark)] })] });
  const sub = (t) => P(t, { bold: true, before: 80, keep: true });
  const boxed = (children) => new D.Table({ ...fixedW([FULLW]), rows: [new D.TableRow({ cantSplit: true, children: [new D.TableCell({ children, width: { size: FULLW, type: D.WidthType.DXA } })] })] });
  const dots = (keep) => P('……………………………………………………………………………………………………', { after: 100, keep });
  const termTxt = m.term === '2' ? 'Second' : 'First'; const PER = perOf(m);
  if (ka) kids.push(P([T(`Answer Key${showForm(m) ? ' — ' + FORM_EN[m.form || 'A'] : ''} — نموذج الإجابة`, { red: true, size: 28 })], { align: CTR, after: 120 }));
  kids.push(new D.Table({ ...fixedW([3900, 2500, 3900]), borders: noB, rows: [new D.TableRow({ children: [
    new D.TableCell({ children: [P('Kingdom of Saudi Arabia', { size: 20, after: 0 }), P('Ministry of Education', { size: 20, after: 0 }), ...(m.directorate ? [P(m.directorate, { size: 20, after: 0 })] : []), P(m.school || schoolDef(m), { size: 20, after: 0 })] }),
    new D.TableCell({ children: [docxImg(D, LOGO, 96, 51)] }),
    new D.TableCell({ children: [P(`${book.name} – English Language`, { size: 20, after: 0, align: R }), P(GRADE_EN[m.grade], { size: 20, after: 0, align: R }), P(`${termTxt} Term ${PER ? perEn(m) : 'Final Exam'} ${m.year || ''}`, { size: 20, after: 0, align: R }), P(`Time: ${m.time || ''}`, { size: 20, after: 0, align: R }), ...(showForm(m) ? [P(FORM_EN[m.form || 'A'], { size: 20, after: 0, align: R, bold: true })] : [])] }),
  ] })] }));
  kids.push(P('', { after: 60 }));
  const cell = (text, o = {}) => TC(text, { align: CTR, size: 20, bold: o.bold, w: o.w });
  kids.push(new D.Table({ alignment: CTR, ...fixedW(PER ? [1900, ...EN_PK(m).map(() => Math.floor(5200 / EN_PK(m).length)), 1200] : [1600, 900, 900, 900, 900, 900, 1000]), rows: [
    new D.TableRow({ children: (PER ? ['Question', ...EN_PK(m).map((x, i) => 'Q' + (i + 1)), 'Total'] : ['Question', 'Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Total']).map((x) => cell(x)) }),
    new D.TableRow({ children: (PER ? ['Mark', ...EN_PK(m), String(perTot(m))] : ['Mark', '8', '9', '9', '9', '5', '40']).map((x, i, a) => cell(x, { bold: i === a.length - 1 && i > 0 })) }),
    new D.TableRow({ children: (PER ? ["Student's mark", ...EN_PK(m).map(() => ''), ''] : ["Student's mark", '', '', '', '', '', '']).map((x) => cell(x)) }),
  ] }));
  const arRuns = [[AR_INFO.name, '……………………………………'], [AR_INFO.cls, '……………'], [AR_INFO.seat, '……………']].flatMap(([lbl, dots], i) => [T((i ? '     ' : '') + lbl + ': ', { rtl: true, bold: true }), T(dots, { rtl: true })]);
  kids.push(P(arRuns, { rtl: true, align: R, before: 120, after: 60, border: { bottom: { style: D.BorderStyle.SINGLE, size: 8, color: '000000' } } }));

  if (coverAny() && !ka) { kids.length = 0; coverDocx(D, kids); }
  const c = PER ? null : EXAM.composition;
  if (!PER) kids.push(qh(1, 'Composition', 8));
  if (c) {
    kids.push(P(c.title, { bold: true, align: CTR, keep: true }));
    if (c.mode === 'wordbox') {
      kids.push(sub(c.instructions));
      kids.push(boxed([P(c.boxOrder.map((i) => c.answers[i]).join('  –  '), { align: CTR, after: 40, keep: true })]));
      const parts = c.paragraph.split(/_{2,}/); const runs = [];
      parts.forEach((pt, i) => { runs.push(T(pt)); if (i < parts.length - 1) runs.push(ka ? T(c.answers[i] || '', { red: true }) : T('__________')); });
      kids.push(P(runs, { before: 80, after: 80 }));
    } else {
      kids.push(sub(c.instructions || 'Write a paragraph answering the following questions:'));
      c.questions.forEach((q) => kids.push(P(`${c.questions.indexOf(q) + 1}. ${q}`, { indent: 300, keep: true })));
      if (ka) { kids.push(P([red(c.model || '')], { keep: true })); kids.push(P([T('Marking: vocabulary & language accuracy (3) · punctuation (1) · coherence & sequence of ideas (2) · relevance to the topic (2).', { red: true, size: 20 })])); }
      else for (let i = 0; i < 8; i++) kids.push(dots(i < 7));
    }
  }
  const r = EXAM.reading;
  const EP = PER ? enPer(m) : null; const QI = (i) => (PER ? EP.pres.slice(0, i).filter(Boolean).length + 1 : i + 2); const EPK = (i) => (PER ? String(EP.mk[i]) : 9); const _k1 = kids.length;
  kids.push(qh(QI(0), 'Reading Comprehension', EPK(0)));
  if (r) {
    kids.push(P(r.title, { bold: true, align: CTR, keep: true }));
    kids.push(boxed(docxPassageParas(D, K, r)));
    kids.push(sub('A- Choose the correct answer:'));
    r.mcq.forEach((q, i) => { kids.push(P(`${i + 1}. ${q.stem}`, { keep: true })); kids.push(P(optRuns(q, '      ', (j) => `${L[j]}) `), { indent: 300 })); });
    if (r.tf.length) kids.push(sub('B- Write (T) for true or (F) for false:'));
    r.tf.forEach((t, i) => kids.push(P([T(`${i + 1}. ${t.s}   ( `), ka ? red(t.ans ? 'T' : 'F') : T('    '), T(' )')], { keep: i < r.tf.length - 1 })));
  }
  if (PER && !EP.pres[0]) kids.length = _k1;
  const _k2 = kids.length;
  kids.push(qh(QI(1), 'Grammar', EPK(1)));
  if (EXAM.grammar.length) {
    kids.push(sub('A- Choose the correct answer:'));
    EXAM.grammar.filter((x) => x.kind === 'mcq').forEach((it, n) => kids.push(P([T(`${n + 1}. ${it.stem}  (`), ...optRuns(it, ' – '), T(')')])));
    const gd = EXAM.grammar.filter((x) => x.kind === 'do');
    if (gd.length) {
      kids.push(sub('B- Do as shown between brackets:'));
      gd.forEach((it, n) => { kids.push(P(enUruns(T, `${n + 1}. ${it.sentence}     (${it.instruction})`), { keep: true })); kids.push(ka ? P([red(it.answer)], { after: 100 }) : dots(false)); });
    }
  }
  if (PER && !EP.pres[1]) kids.length = _k2;
  const _k3 = kids.length;
  kids.push(qh(QI(2), 'Vocabulary', EPK(2)));
  if (EXAM.vocab.length) {
    const V = EXAM.vocab;
    const nm = !V.some((x) => x.kind === 'mcq');
    if (!nm) kids.push(sub('A- Choose the correct answer:'));
    V.filter((x) => x.kind === 'mcq').forEach((it, n) => kids.push(P([T(`${n + 1}. ${it.stem}   (`), ...optRuns(it, ' – '), T(')')])));
    const mt = V.filter((x) => x.kind === 'match');
    if (mt.length) {
      kids.push(sub('B- Match the word with its meaning:'));
      kids.push(new D.Table({ ...fixedW([FULLW / 2, FULLW / 2]), borders: noB, rows: Rows(mt.map((it, n) => (keep) => {
        const src = EXAM.matchOrder[n];
        return [TC(`${n + 1}. ${it.word}`, { keep }), TC([T('( '), ka ? red(String(src + 1)) : T('   '), T(` ) ${mt[src].meaning}`)], { keep })];
      })) }));
    }
    const pics = V.filter((x) => x.kind === 'picture');
    if (pics.length) {
      kids.push(sub((nm ? 'A' : 'C') + '- Write the correct word under each picture:'));
      kids.push(boxed([P(EXAM.picBox.map((k) => pics[k].word).join('  –  '), { align: CTR, after: 40, keep: true })]));
      const third = Math.floor(FULLW / 3);
      const picCell = (it, keep) => new D.TableCell({ width: { size: third, type: D.WidthType.DXA }, children: [
        it?.img ? docxImg(D, it.img, 130, 100) : P(' ', { after: 1300, keep: true }),
        it ? (ka ? P([red(it.word)], { align: CTR, after: 40, keep }) : P('……………………', { align: CTR, after: 40, keep })) : P(' ', { keep }),
      ] });
      const groups = []; for (let i = 0; i < pics.length; i += 3) groups.push(pics.slice(i, i + 3));
      kids.push(new D.Table({ ...fixedW([third, third, third]), rows: Rows(groups.map((g) => (keep) => [0, 1, 2].map((k) => picCell(g[k], keep)))) }));
    }
    const od = V.filter((x) => x.kind === 'odd');
    if (od.length) {
      kids.push(sub('D- Circle the odd word:'));
      od.forEach((it, n) => kids.push(P([T(`${n + 1}. `), ...optRuns(it, ' – ')])));
    }
  }
  if (PER && !EP.pres[2]) kids.length = _k3;
  const _k4 = kids.length;
  kids.push(qh(PER ? QI(3) : 5, 'Orthography', PER ? EP.mk[3] : 5));
  if (EXAM.spelling.length) {
    kids.push(sub('Choose the missing letter:'));
    const spPic = PER && (m.grade === 'wc1' || m.grade === 'wc2');
    const sRuns = (it, i) => P([T(`${i + 1}. ${it.sentence}   (`), ...it.choices.flatMap((x, j) => [...(j ? [T(' – ')] : []), ka && it.ans === j ? red(x) : T(x)]), T(')')]);
    if (spPic) { const pw = 1700; kids.push(new D.Table({ ...fixedW([FULLW - pw, pw]), rows: Rows(EXAM.spelling.map((it, i) => (keep) => { const im = libImg(it.word); return [new D.TableCell({ width: { size: FULLW - pw, type: D.WidthType.DXA }, verticalAlign: D.VerticalAlign.CENTER, children: [sRuns(it, i)] }), new D.TableCell({ width: { size: pw, type: D.WidthType.DXA }, children: [im ? docxImg(D, im, 80, 62) : P(' ', { keep })] })]; })) })); }
    else EXAM.spelling.forEach((it, i) => kids.push(sRuns(it, i)));
  }
  if (PER && !EP.pres[3]) kids.length = _k4;
  if (!ka) kids.push(docxSig(D, m, 24));
  return kids;
}

function autoBigHeadDocx(D, kids, m) {
  const I = bigInfo(m); const CTR = D.AlignmentType.CENTER; const RT = D.AlignmentType.RIGHT;
  const sb = { style: D.BorderStyle.SINGLE, size: 6, color: '000000' }; const nb = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const ALL = { top: sb, bottom: sb, left: sb, right: sb }; const NONE = { top: nb, bottom: nb, left: nb, right: nb };
  const R = (t, o = {}) => new D.TextRun({ text: String(t), font: 'Arial', size: o.size || 19, sizeComplexScript: o.size || 19, bold: o.b !== false, boldComplexScript: o.b !== false, rightToLeft: true });
  const Pa = (t, o = {}) => new D.Paragraph({ bidirectional: true, alignment: o.al || CTR, spacing: { after: 0 }, children: Array.isArray(t) ? t : [R(t, o)] });
  const C = (ch, o = {}) => new D.TableCell({ children: Array.isArray(ch) ? ch : [ch], columnSpan: o.span, rowSpan: o.rows, width: o.w ? { size: o.w, type: D.WidthType.DXA } : undefined, verticalAlign: D.VerticalAlign.CENTER, borders: o.borders || ALL, shading: o.fill ? { type: D.ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined, margins: { top: 30, bottom: 30, left: 80, right: 80 } });
  const TB = (cols, rows, o = {}) => new D.Table({ visuallyRightToLeft: true, layout: D.TableLayoutType.FIXED, width: { size: cols.reduce((a, b) => a + b, 0), type: D.WidthType.DXA }, columnWidths: cols, rows, borders: o.borders });
  const Row = (cells, h) => new D.TableRow({ cantSplit: true, children: cells, height: h ? { value: h, rule: D.HeightRule.ATLEAST } : undefined });
  const info = TB([2100, 2200], [['الصف الدراسي', I.grade], ['المادة', 'اللغة الإنجليزية'], ['عدد صفحات الأسئلة', I.np], ['زمن الاختبار', I.time], ['التاريخ', I.date]].map(([a, b]) => Row([C(Pa(a, { size: 18 }), { fill: 'F2F2F2' }), C(Pa(b, { b: false, size: 18 }))], 250)));
  kids.push(TB([3700, 2200, 4400], [Row([
    C([Pa('المملكة العربية السعودية'), Pa('وزارة التعليم'), Pa(I.dir), Pa(I.school)]),
    C([docxImg(D, LOGO, 96, 51), new D.Table({ alignment: CTR, layout: D.TableLayoutType.FIXED, width: { size: 1000, type: D.WidthType.DXA }, columnWidths: [1000], rows: [Row([C(Pa(''), {})], 300), Row([C(Pa('40', { size: 22 }))], 280)] }), Pa('', { b: false, size: 4 })], { borders: NONE }),
    C(info, { borders: NONE }),
  ])], { borders: NONE }));
  kids.push(new D.Paragraph({ bidirectional: true, alignment: CTR, spacing: { before: 60, after: 60 }, children: [R(I.title, { size: 21 })] }));
  const cw = [1350, 950, 1150, 1950, 1650, 3250];
  const H = (t, o = {}) => C(Pa(t), { fill: 'F2F2F2', ...o }); const E = () => C(Pa('', { b: false }));
  const tips = C(BIG_TIPS.map((t) => Pa('• ' + t, { al: RT, b: false, size: 17 })), { rows: 8 });
  kids.push(TB(cw, [
    Row([H('اسم الطالب', { span: 2 }), C(Pa(''), { span: 4 })], 380),
    Row([H('الأسئلة', { rows: 2 }), H('الدرجة', { span: 2 }), H('المعلم المصحح وتوقيعه', { rows: 2 }), H('المراجع وتوقيعه', { rows: 2 }), tips]),
    Row([H('رقمًا'), H('كتابة')]),
    ...[...I.qs, 'المجموع'].map((q) => Row([H(q), E(), E(), E(), E()], 260)),
  ]));
  kids.push(new D.Paragraph({ spacing: { before: 0, after: 0, line: 200, lineRule: D.LineRuleType.EXACT }, children: [] }));
}
function autoDocx(D, ka) {
  const K = docxKit(D, 20); const { T, P, TC, fixedW, noB, fracCell } = K;
  const m = EXAM.meta; const CTR = D.AlignmentType.CENTER; const MK = autoMk(); let qn = 0; const QN = (x = '.') => (++qn) + x;
  const { gm, vm, pics, r, c, sp, mt } = autoParts(); const MGA = isMgF(EXAM);
  const red = (t, o = {}) => T(t, { ...o, red: true });
  const kids = [];
  const W = 10300;
  const sb = K.sb; const nb = K.nb;
  const allB = { top: sb, bottom: sb, left: sb, right: sb };
  const sep = () => kids.push(new D.Paragraph({ keepNext: true, spacing: { before: 0, after: 0, line: 40, lineRule: D.LineRuleType.EXACT }, children: [new D.TextRun({ text: '', size: 2 })] }));
  const shd = (fill) => ({ type: D.ShadingType.CLEAR, fill, color: 'auto' });
  const cellX = (children, o = {}) => new D.TableCell({ children, columnSpan: o.span, rowSpan: o.rowSpan, verticalMerge: o.vm, shading: o.fill ? shd(o.fill) : undefined, verticalAlign: o.va || D.VerticalAlign.CENTER, borders: o.borders, margins: o.margins });
  const It = (t, o = {}) => T(t, { italics: true, ...o });
  const NB = { top: nb, bottom: nb, left: nb, right: nb };
  // سؤال اختيار: سطر السؤال ثم ثلاثة خيارات A) B) C) وخط فاصل خفيف أسفلها؛ الصفان لا ينفصلان
  const lg = { style: D.BorderStyle.SINGLE, size: 6, color: 'D6D6D6' };
  const mcqT = (n, stem, q) => {
    const k = q.options.length; const cw = Math.floor(W / k);
    return new D.Table({ ...fixedW(Array(k).fill(cw)), borders: noB, rows: [
      new D.TableRow({ cantSplit: true, children: [cellX([new D.Paragraph({ keepNext: true, keepLines: true, spacing: { before: 60, after: 0 }, children: [It(`${n}. ${stem}`, { bold: true })] })], { span: k, borders: NB })] }),
      new D.TableRow({ cantSplit: true, children: q.options.map((x, j) => { const ok = ka && q.ans === j; return cellX([new D.Paragraph({ keepLines: true, spacing: { after: 60 }, indent: { left: 300 }, children: [ok ? red(`${LA[j]})  `) : T(`${LA[j]})  `, { bold: true }), ok ? red(x) : T(x)] })], { borders: { top: nb, left: nb, right: nb, bottom: ok ? { style: D.BorderStyle.SINGLE, size: 18, color: 'C00000' } : lg }, fill: ok ? 'FDE8E8' : undefined }); }) }),
    ] });
  };
  const head = (name, n, title, mark) => {
    sep();
    kids.push(new D.Table({ ...fixedW([W - 760, 760]), borders: noB, rows: [new D.TableRow({ cantSplit: true, children: [
      TC([P([T(` ${name} `, { bold: true, color: 'FFFFFF', size: 21, fill: SEC_COL[name].slice(1) })], { keep: true, after: 60 }), new D.Paragraph({ keepNext: true, keepLines: true, spacing: { after: 60 }, children: [new D.TextRun({ text: `${n} ${title}`, font: 'Arial', size: 20, bold: true, italics: true, underline: {} })] })], { borders: { top: nb, left: nb, right: nb, bottom: nb } }), fracCell(mark)] })] }));
  };
  // عنوان القسم صفاً أول داخل جدول القسم نفسه (فلا ينفصل عن الجدول في Word)، وعمود أخير ضيق للدرجة
  const headRow = (name, n, title, mark, span) => new D.TableRow({ cantSplit: true, children: [
    cellX([P([T(` ${name} `, { bold: true, color: 'FFFFFF', size: 21, fill: SEC_COL[name].slice(1) })], { keep: true, after: 60 }), new D.Paragraph({ keepNext: true, keepLines: true, spacing: { after: 60 }, children: [new D.TextRun({ text: `${n} ${title}`, font: 'Arial', size: 20, bold: true, italics: true, underline: {} })] })], { span, borders: NB, va: D.VerticalAlign.BOTTOM }),
    fracCell(mark)] });
  if (ka) kids.push(P([T(`Answer Key${showForm(m) ? ' — ' + FORM_EN[m.form || 'A'] : ''} — نموذج الإجابة`, { red: true, size: 26 })], { align: CTR, after: 100 }));
  if (m.bigHead) autoBigHeadDocx(D, kids, m); else {
  // الرأس: مربع الوزارة (حد أخضر فاتح) · الشعار · مربع المادة (رمادي)
  const lines = (arr) => arr.map((l) => P(l, { align: CTR, after: 0, size: 21 }));
  const gB = { style: D.BorderStyle.SINGLE, size: 8, color: 'A9D18E' };
  kids.push(new D.Table({ ...fixedW([4000, 2300, 4000]), borders: noB, rows: [new D.TableRow({ children: [
    cellX(lines([`Kingdom of Saudi Arabia Ministry of Education${m.directorate ? ', ' + m.directorate : ''}`, m.school || schoolDef(m)]), { borders: { top: gB, bottom: gB, left: gB, right: gB } }),
    cellX([docxImg(D, LOGO, 104, 56)], { borders: { top: nb, bottom: nb, left: nb, right: nb } }),
    cellX(lines(autoHeadLines(m)), { fill: 'EDEDED', borders: { top: nb, bottom: nb, left: nb, right: nb } }),
  ] })] }));
  sep(); kids.push(P('', { after: 60 }));
  // خانات الدرجة والمصحح والمراجع: عناوين رمادية وتحتها مربعات فارغة
  const blue = { style: D.BorderStyle.SINGLE, size: 8, color: '2F5597' };
  const gap = () => cellX([P('', { after: 0 })], { borders: { top: nb, bottom: nb, left: nb, right: nb } });
  const lab = (runs) => cellX([P(runs, { align: CTR, after: 0 })], { fill: 'EDEDED', borders: { top: nb, bottom: nb, left: nb, right: nb } });
  const box = () => cellX([P(' ', { after: 0, size: 20 })], { borders: { top: blue, bottom: blue, left: blue, right: blue } });
  kids.push(new D.Table({ ...fixedW([2350, 300, 2350, 300, 2350, 300, 2350]), borders: noB, rows: [
    new D.TableRow({ children: [lab([T('Written Exam', { bold: true, size: 16 }), new D.TextRun({ text: MGA ? mgMk(MK.tot) : '40', bold: true, size: 16, font: 'Arial', break: 1 })]), gap(), lab([T('Written', { bold: true, size: 18 })]), gap(), lab([T('المصحح', { bold: true, rtl: true })]), gap(), lab([T('المراجع', { bold: true, rtl: true })])] }),
    new D.TableRow({ height: { value: 160, rule: D.HeightRule.EXACT }, children: [gap(), gap(), gap(), gap(), gap(), gap(), gap()] }),
    new D.TableRow({ height: { value: 480, rule: D.HeightRule.ATLEAST }, children: [box(), gap(), box(), gap(), box(), gap(), box()] }),
  ] }));
  sep(); kids.push(P('', { after: 60 }));
  // اسم الطالب ورقم الجلوس (من اليمين إلى اليسار)
  kids.push(new D.Table({ ...fixedW([1400, 4300, 1300, 3300]), visuallyRightToLeft: true, borders: noB, rows: [new D.TableRow({ height: { value: 400, rule: D.HeightRule.ATLEAST }, children: [
    cellX([P([T('اسم الطالب', { bold: true, rtl: true })], { align: CTR, after: 0, rtl: true })], { fill: 'DAE3F3', borders: { top: nb, bottom: nb, left: nb, right: nb } }),
    cellX([P('', { after: 0 })], { fill: 'F2F2F2', borders: { top: nb, bottom: nb, left: { style: D.BorderStyle.SINGLE, size: 24, color: 'FFFFFF' }, right: { style: D.BorderStyle.SINGLE, size: 24, color: 'FFFFFF' } } }),
    cellX([P([T('رقم الجلوس', { bold: true, rtl: true })], { align: CTR, after: 0, rtl: true })], { fill: 'DAE3F3', borders: { top: nb, bottom: nb, left: nb, right: nb } }),
    cellX([P('', { after: 0 })], { fill: 'F2F2F2', borders: { top: nb, bottom: nb, left: { style: D.BorderStyle.SINGLE, size: 24, color: 'FFFFFF' }, right: nb } }),
  ] })] }));
  }
  if (coverAny() && !ka) { kids.length = 0; coverDocx(D, kids); }
  let n = 0;
  if (gm.length) { head('Grammar', QN(), AUTO_TXT.g + (MGA ? ' (½ mark each)' : ''), MK.g); gm.forEach((q) => kids.push(mcqT(++n, q.stem, q))); }
  if (sp.length) { head('Orthography', QN(), AUTO_TXT.g, MK.s); sp.forEach((q) => kids.push(mcqT(++n, orthoStem(q), { options: q.choices, ans: q.ans }))); }
  if (MGA) { // الثانوي: المفردات والقراءة والتعبير (كما في autoSecHTML)
    const spc = mgSpec(m); const E = EXAM; let k = 0; const hb = { style: D.BorderStyle.SINGLE, size: 10, color: '9A9A9A' }; const RB = { top: nb, left: nb, right: nb, bottom: lg };
    const sub = (t) => kids.push(new D.Paragraph({ keepNext: true, keepLines: true, spacing: { before: 160, after: 60 }, children: [new D.TextRun({ text: t, font: 'Arial', size: 20, bold: true, italics: true, underline: {} })] }));
    const tx = (t, o = {}) => [P([T(t, o)], { after: 0, keep: o.keep !== false, align: o.align })]; const th = (t, span) => cellX(tx(t, { bold: true }), { span, borders: { top: nb, left: nb, right: nb, bottom: hb } });
    const matchT = (w, h1, h2, list, ord, left, right, hgt) => kids.push(new D.Table({ ...fixedW(w), borders: noB, rows: [
      new D.TableRow({ cantSplit: true, children: [th(h1, 4), cellX(tx(''), { borders: NB }), th(h2, 2)] }),
      ...list.map((it, i) => { const kp = { keep: i < list.length - 1 }; return new D.TableRow({ cantSplit: true, height: { value: hgt, rule: D.HeightRule.ATLEAST }, children: [
        cellX(tx(`${++k}.`, { bold: true, ...kp }), { borders: RB }), cellX(left(it), { borders: RB }), cellX(tx('Answer:', { color: '444444', ...kp }), { borders: RB }),
        cellX([P([ka ? red(L9[ord.indexOf(i)]) : T(' ')], { align: CTR, after: 0, ...kp, border: { bottom: { style: D.BorderStyle.SINGLE, size: 8, color: '333333' } } })], { borders: RB }),
        cellX(tx('', kp), { borders: NB }), cellX(tx(`(${L9[i]})`, { bold: true, ...kp }), { borders: RB }), cellX(tx(right(list[ord[i]]), kp), { borders: RB })] }); })] }));
    const V = [];
    if (vm.length) V.push([AS_TXT.v[0], () => vm.forEach((q) => kids.push(mcqT(++k, q.stem, q)))]);
    if (mt.length) V.push([AS_TXT.v[1], () => matchT([620, 2100, 1000, 1000, 300, 620, 4660], 'Words', 'Meanings', mt, E.matchOrder, (it) => tx(it.word), (it) => it.meaning, 420)]);
    if (pics.length) V.push([AS_TXT.v[2], () => matchT([620, 1750, 1000, 1650, 600, 820, 3860], 'Pictures', 'Words', pics, E.picBox, (it) => (it.img ? [docxImg(D, it.img, 96, 64)] : tx(' ')), (it) => it.word, 1180)]);
    V.forEach(([t, fn], i) => { const tt = `${V.length > 1 ? LA[i] + ') ' : ''}${t}`; if (i) sub(tt); else head('Vocabulary', QN(), tt + ' (½ mark each)', MK.v); fn(); });
    if (r) {
      const two = r.mcq.length && r.tf.length; let q = 0; head('Reading', QN(), (two ? 'A) ' : '') + (r.mcq.length ? AS_TXT.r[0] : AUTO_TXT.r) + ' (1 mark each)', MK.r);
      if (r.title) kids.push(P(r.title, { bold: true, align: CTR, keep: true }));
      passageParas(r).forEach((p) => kids.push(new D.Paragraph({ alignment: D.AlignmentType.JUSTIFIED, keepLines: true, spacing: { after: 80 }, children: [new D.TextRun({ text: p, font: 'Cambria', size: 23 })] })));
      r.mcq.forEach((x) => kids.push(mcqT(++q, x.stem, x)));
      if (r.tf.length) {
        if (two) sub('B) ' + AS_TXT.r[1]);
        const tfc = (ok, t, last) => cellX([P([ka && ok ? red('☑ ') : T('☐ ', { color: '555555' }), ka && ok ? red(t) : T(t, { bold: true, size: 19 })], { after: 0, keep: !last })], { fill: ka && ok ? 'FDE8E8' : undefined, borders: RB });
        kids.push(new D.Table({ ...fixedW([7300, 1500, 1500]), borders: noB, rows: r.tf.map((t, i) => { const last = i === r.tf.length - 1; return new D.TableRow({ cantSplit: true, height: { value: 480, rule: D.HeightRule.ATLEAST }, children: [cellX(tx(`${++q}. ${t.s}`, { keep: !last }), { borders: RB }), tfc(t.ans, 'True', last), tfc(!t.ans, 'False', last)] }); }) }));
      }
    }
    if (c) {
      const lines = () => { const dl = { style: D.BorderStyle.DOTTED, size: 6, color: '666666' }; kids.push(new D.Table({ ...fixedW([W]), borders: noB, rows: Array.from({ length: 7 }, (_, i) => new D.TableRow({ cantSplit: true, height: { value: 460, rule: D.HeightRule.EXACT }, children: [cellX([P('', { after: 0, keep: i < 6 })], { borders: { top: nb, left: nb, right: nb, bottom: dl } })] })) })); };
      const rub = () => kids.push(P([T(AS_TXT.rub, { red: true, size: 18 })]));
      head('Writing', QN(), `A) Guided composition (${mgMk(spc.cg)} marks): ${c.mode === 'wordbox' ? AUTO_TXT.wb : AS_TXT.w(spc, c)}`, MK.w);
      if (c.mode === 'wordbox') {
        const an = c.answers || []; const bo = c.boxOrder && c.boxOrder.length === an.length ? c.boxOrder : an.map((_, i) => i);
        kids.push(new D.Paragraph({ keepNext: true, alignment: CTR, spacing: { after: 60 }, children: [T(c.title || '', { bold: true })] }));
        kids.push(new D.Table({ ...fixedW([W]), rows: [new D.TableRow({ cantSplit: true, children: [cellX([new D.Paragraph({ alignment: CTR, keepNext: true, spacing: { before: 40, after: 40 }, children: [T(bo.map((i) => an[i]).join('  –  '), { bold: true })] })], { borders: allB })] })] }));
        const parts = String(c.paragraph || '').split(/_{2,}/); const runs = []; parts.forEach((pt, i) => { runs.push(T(pt)); if (i < parts.length - 1) runs.push(ka ? red(an[i] || '') : T('__________')); });
        kids.push(new D.Paragraph({ spacing: { before: 100, after: 80, line: 400 }, children: runs }));
      } else {
        kids.push(new D.Paragraph({ keepNext: true, keepLines: true, spacing: { after: 80 }, children: [new D.TextRun({ text: `(${(c.words || []).slice(0, 10).join(' – ')})`, font: 'Cambria', size: 23 })] }));
        if (ka) { kids.push(P([red(c.model || '')], { keep: true })); rub(); } else lines();
      }
      sub(`B) Free composition (${mgMk(spc.comp - spc.cg)} marks): ${AS_TXT.f(spc)}`); (c.free || []).forEach((t, i) => kids.push(P(`${i + 1}. ${t}`, { indent: 300, keep: true })));
      if (ka) rub(); else lines();
    }
  } else if (vm.length || pics.length) {
    if (!pics.length) head('Vocabulary', QN(), AUTO_TXT.v, MK.v);
    vm.forEach((q, i) => kids.push(mcqT(i + 1, q.stem, q)));
    if (pics.length) {
      sep();
      const hb = { style: D.BorderStyle.SINGLE, size: 10, color: '9A9A9A' };
      const RB = { top: nb, left: nb, right: nb, bottom: lg };
      const tx = (t, o = {}) => [P([T(t, o)], { after: 0, keep: true, align: o.align })];
      const th = (t, span) => cellX(tx(t, { bold: true }), { span, borders: { top: nb, left: nb, right: nb, bottom: hb } });
      kids.push(new D.Table({ ...fixedW([620, 1750, 1000, 1650, 600, 820, 3100, 760]), borders: noB, rows: [
        headRow('Vocabulary', QN(), AUTO_TXT.v, MK.v, 7),
        new D.TableRow({ cantSplit: true, children: [th('Pictures', 4), cellX(tx(''), { borders: NB }), th('Words', 2), cellX(tx(''), { borders: NB })] }),
        ...pics.map((it, k) => new D.TableRow({ cantSplit: true, height: { value: 1180, rule: D.HeightRule.ATLEAST }, children: [
          cellX(tx(`${k + 1}.`, { bold: true }), { borders: RB }),
          cellX(it.img ? [docxImg(D, it.img, 96, 64)] : tx(' '), { borders: RB }),
          cellX(tx('Answer:', { color: '444444' }), { borders: RB }),
          cellX([P([ka ? red(L9[EXAM.picBox.indexOf(k)]) : T(' ')], { align: CTR, after: 0, keep: true, border: { bottom: { style: D.BorderStyle.SINGLE, size: 8, color: '333333' } } })], { borders: RB }),
          cellX(tx(''), { borders: NB }),
          cellX(tx(`(${L9[k]})`, { bold: true }), { borders: RB }),
          cellX(tx(pics[EXAM.picBox[k]].word), { borders: RB }),
          cellX(tx(''), { borders: NB }),
        ] }))] }));
    }
  }
  if (r && !MGA) {
    sep();
    const RB = { top: nb, left: nb, right: nb, bottom: lg };
    const tfc = (ok, tx, last) => cellX([P([ka && ok ? red('☑ ') : T('☐ ', { color: '555555' }), ka && ok ? red(tx) : T(tx, { bold: true, size: 19 })], { after: 0, keep: !last })], { fill: ka && ok ? 'FDE8E8' : undefined, borders: RB });
    const pas = cellX(passageParas(r).map((p) => new D.Paragraph({ alignment: D.AlignmentType.JUSTIFIED, keepNext: true, keepLines: true, spacing: { after: 80 }, children: [new D.TextRun({ text: p, font: 'Cambria', size: 23 })] })), { span: 3, borders: NB });
    const rows = [headRow('Reading', QN(), AUTO_TXT.r, MK.r, 3), new D.TableRow({ cantSplit: true, children: [pas, cellX([P('', { after: 0, keep: true })], { borders: NB })] })];
    r.tf.forEach((tt, i) => { const last = i === r.tf.length - 1; rows.push(new D.TableRow({ cantSplit: true, height: { value: 540, rule: D.HeightRule.ATLEAST }, children: [
      cellX([new D.Paragraph({ keepNext: !last, keepLines: true, spacing: { after: 0 }, children: [T(`${i + 1}. ${tt.s}`)] })], { borders: RB }),
      tfc(tt.ans, 'True', last), tfc(!tt.ans, 'False', last), cellX([P('', { after: 0 })], { borders: NB }),
    ] })); });
    kids.push(new D.Table({ ...fixedW([6740, 1400, 1400, 760]), borders: noB, rows }));
    // اختبارات قديمة فيها أسئلة اختيار للقراءة
    r.mcq.forEach((q, i) => kids.push(mcqT(i + 1, q.stem, q)));
  }
  if (MGA) { /* رُسم التعبير أعلاه */ } else if (c && c.mode === 'wordbox') {
    kids.push(new D.Paragraph({ keepNext: true, spacing: { before: 240, after: 0 }, border: { bottom: { style: D.BorderStyle.SINGLE, size: 8, color: '9A9A9A' } }, children: [T('', { size: 4 })] }));
    head('Writing', QN('-'), AUTO_TXT.wb, MK.w);
    const bo = c.boxOrder && c.boxOrder.length === c.answers.length ? c.boxOrder : c.answers.map((_, i) => i);
    kids.push(new D.Paragraph({ keepNext: true, alignment: CTR, spacing: { after: 60 }, children: [T(c.title || '', { bold: true })] }));
    kids.push(new D.Table({ ...fixedW([W]), rows: [new D.TableRow({ cantSplit: true, children: [cellX([new D.Paragraph({ alignment: CTR, keepNext: true, spacing: { before: 40, after: 40 }, children: [T(bo.map((i) => c.answers[i]).join('  –  '), { bold: true })] })], { borders: allB })] })] }));
    const parts = String(c.paragraph || '').split(/_{2,}/); const runs = [];
    parts.forEach((pt, i) => { runs.push(T(pt)); if (i < parts.length - 1) runs.push(ka ? red(c.answers[i] || '') : T('__________')); });
    kids.push(new D.Paragraph({ spacing: { before: 100, after: 80, line: 400 }, children: runs }));
  } else if (c) {
    kids.push(new D.Paragraph({ keepNext: true, spacing: { before: 240, after: 0 }, border: { bottom: { style: D.BorderStyle.SINGLE, size: 8, color: '9A9A9A' } }, children: [T('', { size: 4 })] }));
    head('Writing', QN('-'), AUTO_TXT.w, MK.w);
    kids.push(new D.Paragraph({ keepNext: true, keepLines: true, spacing: { after: 80 }, children: [new D.TextRun({ text: `(${(c.words || []).slice(0, 10).join(' – ')})`, font: 'Cambria', size: 23 })] }));
    if (ka) { kids.push(P([red(c.model || '')], { keep: true })); kids.push(P([T('Marking: vocabulary & language accuracy (3) · punctuation (1) · coherence & sequence of ideas (2) · relevance to the topic (2).', { red: true, size: 18 })])); }
    else { // خمسة أسطر منقطة (صفوف جدول حتى لا يدمجها Word في حد واحد)
      const dl = { style: D.BorderStyle.DOTTED, size: 6, color: '666666' };
      kids.push(new D.Table({ ...fixedW([W]), borders: noB, rows: Array.from({ length: 5 }, (_, i) => new D.TableRow({ cantSplit: true, height: { value: 500, rule: D.HeightRule.EXACT }, children: [cellX([P('', { after: 0, keep: i < 4 })], { borders: { top: nb, left: nb, right: nb, bottom: dl } })] })) }));
    }
  }
  if (!ka) kids.push(autoSigDocx(D, m));
  if (ka) {
    kids.push(P('Quick key (for the auto-correction system):', { bold: true, before: 160, keep: true }));
    for (const [title, letters, off] of autoKeyRows()) {
      kids.push(P(title, { bold: true, before: 80, keep: true }));
      kids.push(new D.Table({ ...fixedW(letters.map(() => 450)), rows: [new D.TableRow({ cantSplit: true, children: letters.map((_, i) => TC(String(i + 1 + (off || 0)), { align: CTR, keep: true })) }), new D.TableRow({ cantSplit: true, children: letters.map((l) => TC([red(l)], { align: CTR })) })] }));
    }
  }
  return kids;
}
// توقيع قالب التصحيح الآلي: مربع بحد أخضر أسفل يسار الصفحة الأخيرة، بخط يدوي
function autoSigDocx(D, m) {
  const g = { style: D.BorderStyle.SINGLE, size: 8, color: '9BBB59', space: 4 };
  const run = (t, br) => new D.TextRun({ text: t, font: 'Lucida Handwriting', size: 20, italics: true, bold: true, break: br ? 1 : 0 });
  return new D.Paragraph({
    alignment: D.AlignmentType.CENTER, border: { top: g, bottom: g, left: g, right: g },
    children: [run('My best wishes'), ...(m.teacher ? [run('Teacher ' + m.teacher, true)] : [])],
    frame: { type: 'alignment', width: 4200, height: m.teacher ? 700 : 400, anchor: { horizontal: D.FrameAnchorType.MARGIN, vertical: D.FrameAnchorType.MARGIN }, alignment: { x: D.HorizontalPositionAlign.LEFT, y: D.VerticalPositionAlign.BOTTOM } },
  });
}

async function exportDOCX() {
  if (!EXAM) return;
  if (isMathF(EXAM)) return mathExportDOCX();
  if (isEctF(EXAM)) return ectExportDOCX();
  busyBtns(true);
  try {
    if (!window.docx) await loadScript('https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js');
    const D = gzDocx(await dxLevel()); const auto = isAuto(); await bwPrep();
    await preloadDims([LOGO, ...exportForms().flatMap((f) => peItems(f).map((x) => x.img))]);
    const pe = isPEnF(EXAM);
    const build = pe ? peDocx : isMgF(EXAM) ? mgDocx : auto ? autoDocx : ministryDocx;
    const kids = exportParts().map((pt) => ({ kids: withForm(pt.f, () => build(D, pt.ka)), cv: coverOn() && !pt.ka }));
    await docxSave(D, kids, auto ? { top: 700, bottom: 700, left: 760, right: 760 } : { top: 720, bottom: 720, left: 800, right: 800 }, fileBase() + (auto ? ' تصحيح آلي' : pe ? ' ابتدائي' : '') + '.docx');
    toast('تم تنزيل ملف Word.');
  } catch (e) { console.error(e); toast('تعذّر إنشاء ملف Word.'); }
  finally { busyBtns(false); }
}

// ===================== المرحلة ٣: المعاينة =====================
// المعاينة: الورقة تُرسم بعرض A4 الحقيقي ثم تُصغَّر كصورة (transform) لتناسب الشاشة —
// فلا تتغير أحجام الخطوط ولا يعاد ترتيب النصوص على الجوال.
// المعاينة بالصفحات الفعلية: نفس عرض ملف PDF وهوامشه وطريقة تقسيمه (paginate)، ثم تُعرض كل صفحة A4 وحدها
// وتُصغَّر كصورة لتناسب الشاشة — فما يظهر هنا هو ما سيخرج في الملف صفحةً صفحة.
const FOOT_TXT = ''; // الختم محذوف من أسفل الأوراق
function footPNG() { const c = document.createElement('canvas'); c.width = 900; c.height = 40; const x = c.getContext('2d'); x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#8a8a8a'; x.font = '22px Arial, sans-serif'; x.fillText(FOOT_TXT, 450, 21); return c.toDataURL('image/png'); }
const A4W = 210 * 96 / 25.4; const A4H = 297 * 96 / 25.4;
// ----- تحديد عدد الصفحات: ترتيب الورقة على صفحة أعرض قليلاً (سطور وخطوط ومسافات أصغر) حتى يتسع المحتوى -----
const PG_LV = [[1, 0], [1, 1], [0.96, 1], [0.92, 1], [0.88, 1], [0.84, 1], [0.8, 1]]; // [التصغير، ضغط المسافات]: نضغط المسافات أولاً ثم نصغّر الخط
const pgImgs = async (el) => { const ims = [...el.querySelectorAll('img')]; await Promise.race([Promise.all(ims.map((im) => (im.decode ? im.decode().catch(() => 0) : im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; })))), new Promise((r) => setTimeout(r, 3000))]); await new Promise((r) => setTimeout(r, 30)); };
// الورقة بعرض ثابت (١٩٤mm): عند تصغير الخط لتقليل الصفحات يصير الحاوي أعرض منها فتلتصق بيمينه (اتجاه الصفحة RTL) وتظهر مائلة؛ نتركها تملأ الحاوي
const pgCmp = (el, gz) => { const x = el && el.firstElementChild; if (x) { x.classList.toggle('cmpx', !!gz.cmp); if (x.classList.contains('sheet')) x.style.width = 'auto'; } if (el && el.querySelectorAll) { el.querySelectorAll('.sheet').forEach((sh) => { sh.style.width = 'auto'; }); if (gz && gz.pageH) el.querySelectorAll('.covpg').forEach((c) => { c.style.height = gz.pageH + 'px'; }); } };
let PGN = 0; try { PGN = +(localStorage.getItem('mihak_pgn') || 0) || 0; } catch {}
const pgSet = (v) => { PGN = +v || 0; try { localStorage.setItem('mihak_pgn', String(PGN)); } catch {} };
function pgGeom(g, z, cmp) { const iw = Math.round(g.iw / z); return { iw, pageH: Math.floor(2 * iw * (g.pageH / g.iw)) / 2, z: g.iw / iw, m: g.m, cmp: cmp || 0 }; }
// make(gz) يرتّب الورقة بهذا المقاس ويعيد { n, ... }؛ نجرّب مقاسات أصغر تدريجياً حتى n ≤ N
// N=0 («تلقائي»): نقيس الحجم الطبيعي، ثم نبحث عن أقل عدد صفحات ممكن بضغط لا يتجاوز ٩٢٪ (مسافات ثم خط)، وإلا نبقيه طبيعياً
const PG_AUTO_MIN = 0.92;
async function pgFit(g, N, make) {
  let r = null;
  if (!N) {
    const lv = PG_LV.filter(([z]) => z >= PG_AUTO_MIN); const gz0 = pgGeom(g, 1, 0); r = await make(gz0); if (!r) return null; r.gz = gz0; r.ok = true;
    if (r.n <= 1) return r;
    const last = lv[lv.length - 1]; const gzL = pgGeom(g, last[0], last[1]); const rl = await make(gzL); if (!rl) return null;
    if (rl.n >= r.n) return r;
    for (const [z, cmp] of lv.slice(1)) { const gz = pgGeom(g, z, cmp); const rr = (z === last[0] && cmp === last[1]) ? rl : await make(gz); if (!rr) return null; if (rr.n <= rl.n) { rr.gz = gz; rr.ok = true; rr.auto = 1; return rr; } }
    return r;
  }
  for (const [z, cmp] of (N ? PG_LV : [[1, 0]])) { const gz = pgGeom(g, z, cmp); r = await make(gz); if (!r) return null; r.gz = gz; if (!N || r.n <= N) { r.ok = true; return r; } }
  r.ok = false; return r;
}
const pgNote = (r, N) => (!N && r && r.auto && r.gz ? (r.gz.z < 1 ? ` — ضُغطت الورقة تلقائياً لتقلّ الصفحات (${Math.round(r.gz.z * 100)}٪)` : ' — ضُغطت المسافات تلقائياً لتقلّ الصفحات') : N && r && !r.ok ? ` — لا يتسع في ${N === 1 ? 'صفحة' : N === 2 ? 'صفحتين' : N + ' صفحات'} حتى بأصغر خط مقروء` : N && r && r.gz && r.gz.z < 1 ? ` — مضغوطة لتتسع (${Math.round(r.gz.z * 100)}٪)` : '');
// starts: أرقام الصفحات التي يبدأ عندها كل جزء (الأسئلة ثم نموذج الإجابة): الترقيم يبدأ من ١ في كل جزء
// starts = بدايات الأجزاء (ورقة أسئلة كل نموذج وكل نموذج إجابة)؛ starts.cv[k] = الجزء الذي يبدأ بصفحة كليشة (بلا رقم، والترقيم يبدأ بعدها من ١)
const pgNoTxt = (i, cv, starts) => { let s0 = 0; (starts || [0]).forEach((x) => { if (x <= i) s0 = x; }); const hc = s0 === 0 ? !!cv : !!(starts && starts.cv && starts.cv[s0]); if (hc && i === s0) return ''; return pgNumTxt(i - s0 + (hc ? 0 : 1)); };
const pgStartsOf = (root, pageH) => {
  const st = [0]; st.cv = {};
  let host = root; while (host.children.length === 1 && !host.firstElementChild.classList.contains('keypage')) host = host.firstElementChild; // حاويات التغليف (html2pdf وغيرها)
  const b0 = root.getBoundingClientRect().top;
  [...host.children].forEach((e) => { if (e.classList.contains('keypage') && e.textContent.trim()) { const k = Math.round((e.getBoundingClientRect().top - b0) / pageH); if (k > 0 && !st.includes(k)) { st.push(k); const f = e.firstElementChild; if (f && f.classList.contains('covpg')) st.cv[k] = true; } } });
  return st;
};
// صفحات المعاينة: كل صفحة منفصلة بإطارها
function pgPagesHTML(inner, n, g, gz, extra, starts) {
  const extraCover = coverOn();
  return Array.from({ length: n }, (_, i) => `<div class="pvp"><div class="pg"><div class="pgin" style="top:${g.m[0]}mm;left:${g.m[3]}mm;width:${g.iw}px;height:${g.pageH}px"><div style="position:absolute;left:0;top:0;width:${gz.iw}px;height:${gz.pageH}px;overflow:hidden;transform:scale(${gz.z});transform-origin:0 0"><div style="position:absolute;top:${-i * gz.pageH}px;left:0;width:${gz.iw}px">${inner}</div></div>${extra && extra(i) || ''}</div>${ctFrameHTML(i, n, starts, extraCover) ?? `<div class="pgft">${FOOT_TXT}${pgNoTxt(i, extraCover, starts)}</div>`}</div></div><div class="pvn">صفحة ${i + 1} من ${n}</div>`).join('');
}
// مستوى الضغط المناسب لعدد الصفحات المطلوب: نقيسه في عنصر القياس نفسه الذي تستخدمه المعاينة، فيتطابق PDF مع ما تراه
async function pgPick(html, N, nat) {
  const g = pvGeom(); if (nat) return pgGeom(g, 1, 0); if (!N) N = ctN(html);
  const r = await pgFit(g, N, async (gz) => {
    const meas = document.createElement('div'); meas.className = 'pvmeasure'; meas.style.width = gz.iw + 'px'; meas.innerHTML = html; pgCmp(meas, gz); document.body.appendChild(meas);
    try { await pgImgs(meas); try { negFix(meas); } catch {} paginate(meas, gz.pageH); return { n: Math.max(1, Math.ceil((meas.scrollHeight - 24) / gz.pageH)) }; } finally { meas.remove(); }
  });
  return r ? r.gz : pgGeom(g, 1, 0);
}
function pvGeom() {
  const m = ctOn() ? [11, 12, 17, 12] : isMath() ? [10, 11, 10, 11] : isAuto() ? [6, 7, 6, 7] : [8, 8, 8, 8]; const mm = 96 / 25.4;
  const iw = Math.floor((210 - m[1] - m[3]) * mm); const ratio = (297 - m[0] - m[2]) / (210 - m[1] - m[3]);
  return { m, iw, pageH: Math.floor(2 * iw * ratio) / 2 };
}
function fitPreview() {
  const body = $('pvBody'); const s = Math.min(1, (body.clientWidth - 24) / A4W);
  body.querySelectorAll('.pvp').forEach((pp) => { pp.style.width = Math.round(A4W * s) + 'px'; pp.style.height = Math.round(A4H * s) + 'px'; pp.firstElementChild.style.transform = s < 1 ? `scale(${s})` : ''; });
}
let PV_SEQ = 0;
async function renderPreview(again) {
  try { await renderPreview0(); } catch (e) {
    console.error(e); document.querySelectorAll('.pvmeasure').forEach((x) => x.remove());
    // محاولة ثانية تلقائية (أحياناً يفشل أول ترتيب على الجوال بسبب الذاكرة أو تأخر الخطوط)
    if (again !== 'retry') { await new Promise((r) => setTimeout(r, 700)); return renderPreview('retry'); }
    const why = String((e && (e.message || e)) || '').replace(/[<>&]/g, '').slice(0, 160);
    $('pvBody').innerHTML = '<div class="pvn" style="margin-top:30px">تعذّر عرض المعاينة. <button type="button" class="btn sec" id="pvRetry" style="margin-top:10px">إعادة المحاولة</button><br><small>ويمكنك التنزيل مباشرة بزر PDF أو Word.</small><br><small dir="ltr" style="opacity:.7">' + why + '</small></div>';
    $('pvRetry').onclick = () => renderPreview();
  }
}
async function renderPreview0() {
  const seq = ++PV_SEQ; const body = $('pvBody'); const g = pvGeom();
  body.innerHTML = '<div class="pvn" style="margin-top:30px">جارٍ ترتيب الصفحات…</div>'; $('pvCount').textContent = ''; $('pvCount').classList.remove('bad');
  await scPicNeed(EXAM); if (seq !== PV_SEQ) return;
  const mkHtml = (key) => isMath() || ectOn() ? `<div class="msheet${isPrim() ? ' prim' : ''}">${paperHTML(key).replace(/class="pbreak keypage"/g, 'class="keypage"')}</div>` : `<div class="sheet exp${isAuto() ? ' auto' : ''}" dir="ltr">${arabicToImages(paperHTML(key)).replace(/class="pbreak keypage"/g, 'class="keypage" style="break-before:auto;page-break-before:auto"')}</div>`;
  const withKeyP = $('pvKey').checked; const html = await bwS(mkHtml(withKeyP)); const htmlE = withKeyP ? await bwS(mkHtml(false)) : null; const N = PGN || ctN(htmlE || html); if (ctOn()) await document.fonts.load('700 20px CtAmiri', 'المملكة');
  const measureOf = (H) => async (gz) => {
    const meas = document.createElement('div'); meas.className = 'pvmeasure'; meas.style.width = gz.iw + 'px'; meas.innerHTML = H; pgCmp(meas, gz); document.body.appendChild(meas);
    // لا ننتظر الصور أكثر من ٣ ثوانٍ (بعض متصفحات الجوال لا تُبلغ عن تحميل صور العنصر المخفي فتعلق المعاينة)
    const imgs = [...meas.querySelectorAll('img')].map((im) => (im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; })));
    await Promise.race([Promise.all(imgs), new Promise((r) => setTimeout(r, 3000))]);
    if (seq !== PV_SEQ) { meas.remove(); return null; }
    try { negFix(meas); } catch (e) { console.error(e); }
    paginate(meas, gz.pageH);
    // هامش صغير: عبارة الختام أسفل الصفحة لا تفتح صفحة فارغة
    const n = Math.max(1, Math.ceil((meas.scrollHeight - 24) / gz.pageH)); if (coverOn()) covFixPages(meas, n, gz.pageH); const inner = meas.innerHTML; const starts = pgStartsOf(meas, gz.pageH); meas.remove();
    return { n, inner, starts };
  };
  // حدّ الصفحات يخص الأسئلة فقط؛ صفحات نموذج الإجابة تُضاف بعدها ولا تُضغط
  let fit;
  if (htmlE) { const fe = await pgFit(g, N, measureOf(htmlE)); if (!fe) return; fit = await measureOf(html)(fe.gz); if (!fit) return; fit.gz = fe.gz; fit.ok = fe.ok; fit.nExam = fe.n; }
  else fit = await pgFit(g, N, measureOf(html));
  if (!fit) return;
  const { n, inner, gz, starts } = fit;
  body.innerHTML = pgPagesHTML(inner, n, g, gz, (i) => (isMath() && !ctOn() && !(i === 0 && coverOn()) ? `<div class="pgfr${isPrim() ? ' dbl' : ''}"></div>` : ''), starts);
  $('pvCount').classList.toggle('bad', !!(N && fit && !fit.ok)); const pgT = (k) => (k === 1 ? 'صفحة واحدة' : k === 2 ? 'صفحتان' : k <= 10 ? `${k} صفحات` : `${k} صفحة`);
  $('pvCount').textContent = (fit.nExam != null ? `${pgT(fit.nExam)} للأسئلة + ${pgT(Math.max(1, n - fit.nExam))} للإجابات` : pgT(n)) + pgNote(fit, N);
  fitPreview();
}
function pvCovSync() { const e = $('pvCov'); if (e) e.value = CV.sel || ''; }
function openPreview() {
  if (!EXAM) return;
  $('pvKey').checked = $('withKey').checked; $('pvPages').value = String(PGN); pvCovSync();
  $('pv').classList.add('open'); document.body.style.overflow = 'hidden'; navSync();
  setSteps(3);
  $('pvTitle').textContent = 'معاينة الملف' + (FORMS.length > 1 ? ' — ' + FORM_LABEL[fLetter(EXAM)] : '');
  renderPreview();
}
function closePreview() { $('pv').classList.remove('open'); document.body.style.overflow = ''; setSteps(2); navSync(); }
window.addEventListener('resize', () => { if ($('pv').classList.contains('open')) fitPreview(); });

// ===================== التنزيل =====================
function loadScript(src) { // محاولتان: تعثّر الشبكة لحظياً على الجوال لا يُفشل التنزيل
  const one = () => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { s.remove(); rej(new Error('تعذّر تحميل مكتبة من الإنترنت')); }; document.head.appendChild(s); });
  return one().catch(() => new Promise((r) => setTimeout(r, 800)).then(one));
}
function fileBase() {
  const m = EXAM.meta; const fs = FORMS.length > 1 || fLetter(EXAM) !== 'A' ? exportForms().map((f) => FORM_FILE[fLetter(f)]).join('_') : '';
  return safeName(`اللغة الإنجليزية ${C[m.grade].grade || C[m.grade].name} الفصل ${m.term === '2' ? 'الثاني' : 'الأول'}${fs ? ' ' + fs : ''}${$('withKey').checked ? ' مع نموذج الإجابة' : ''}`);
}
// اسم الملف وعنوانه داخل الـPDF: «اسم المعلم - اسم الاختبار» (يظهر عند المشاركة بدل رابط blob الطويل)
const pdfLabel = (base) => { const t = safeName(((typeof EXAM !== 'undefined' && EXAM && EXAM.meta) || {}).teacher || ''); return t ? `${t} - ${base}` : base; };
const pdfMeta = (pdf, label) => { try { pdf.setProperties({ title: label, author: safeName(((EXAM && EXAM.meta) || {}).teacher || '') || undefined, creator: 'Mihak' }); } catch (e) {} };
const safeName = (t) => String(t).replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim();
// مكتبة PDF تترك طبقة شفافة بحجم الشاشة (وحاوية ضخمة) فوق الصفحة بعد التصدير المخصّص: تحجب اللمس فتبدو الصفحة «متجمّدة»
function pdfCleanup() { try { document.querySelectorAll('.html2pdf__overlay, .html2pdf__container').forEach((e) => e.remove()); } catch (e) {} }
window.addEventListener('pageshow', () => { pdfCleanup(); try { busyBtns(false); } catch (e) {} });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { pdfCleanup(); try { busyBtns(false); } catch (e) {} } });
function busyBtns(on) { for (const id of ['pdfBtn', 'docBtn', 'pvPdf', 'pvDoc', 'copyBtn', 'pvCopy']) $(id).disabled = on; }
// نسخ الورقة إلى الحافظة (بتنسيقها وصورها) للصقها في Word أو Google Docs أو غيرهما
async function copyExam() {
  if (!EXAM) return; await scPicNeed(EXAM);
  const withKey = $('pv').classList.contains('open') ? $('pvKey').checked : $('withKey').checked;
  const holder = document.createElement('div');
  holder.style.cssText = 'position:fixed;left:-9999px;top:0;width:210mm;background:#fff';
  holder.innerHTML = isMath() || ectOn() ? `<div class="msheet">${paperHTML(withKey)}</div>` : `<div class="sheet${isAuto() ? ' auto' : ''}" dir="ltr">${paperHTML(withKey)}</div>`;
  document.body.appendChild(holder);
  const css = [...document.querySelectorAll('style')].map((x) => x.textContent).join('\n');
  const html = `<html><head><meta charset="utf-8"><style>${css}</style></head><body>${holder.innerHTML}</body></html>`;
  const text = holder.innerText.replace(/\n{3,}/g, '\n\n');
  let ok = false;
  try {
    if (navigator.clipboard && window.ClipboardItem) {
      await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })]);
      ok = true;
    }
  } catch {}
  if (!ok) { // متصفحات أقدم: تحديد الورقة ونسخها
    try { const r = document.createRange(); r.selectNodeContents(holder); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); ok = document.execCommand('copy'); sel.removeAllRanges(); } catch {}
  }
  holder.remove();
  toast(ok ? 'تم نسخ الاختبار — الصقه في Word أو Google Docs.' + (withKey ? ' (مع نموذج الإجابة)' : '') : 'تعذّر النسخ في هذا المتصفح — استخدم تنزيل Word.', 4000);
}
// يرسم نصاً عربياً على canvas (يدعم الاتجاه والتشكيل) ويعيده صورة بنفس حجم الخط
function arabicToImages(html) {
  const cache = {};
  return html.replace(/<span class="art( red)?">([^<]*)<\/span>/g, (m0, isRed, t) => {
    const key = t + (isRed ? '|r' : '');
    if (!cache[key]) {
      const fs = 40; const cv = document.createElement('canvas'); const cx = cv.getContext('2d');
      const font = `bold ${fs}px Arial, Tahoma, sans-serif`; cx.font = font;
      const w = Math.ceil(cx.measureText(t).width) + 8; cv.width = w; cv.height = Math.ceil(fs * 1.35);
      const c2 = cv.getContext('2d'); c2.font = font; c2.direction = 'rtl'; c2.textAlign = 'right'; c2.textBaseline = 'middle'; c2.fillStyle = isRed ? '#c00000' : '#000';
      c2.fillText(t, w - 4, cv.height / 2 + 1);
      cache[key] = { src: cv.toDataURL('image/png'), ratio: w / cv.height };
    }
    const c = cache[key];
    return `<img src="${c.src}" alt="" style="height:1.15em;width:${(1.15 * c.ratio).toFixed(2)}em;vertical-align:-0.22em">`;
  });
}
// تقسيم الصفحات: يمر على وحدات الورقة بالترتيب؛ أي وحدة (سؤال مع خياراته، كتلة توصيل/صور، عنوان مع أول فقرة)
// تعبر حدّ الصفحة تُنقل كاملة للصفحة التالية، وصفحة نموذج الإجابة تبدأ دائماً بصفحة جديدة.
function paginate(root, pageH) {
  ctFit(root, pageH);
  const sel = '.keypage, .npg, .n6m, .keep, .pi, .ado, .ahd, table.at, table.xq, table.xr, .mqh, table.ctqh, table.ctb, table.mq, table.mtf, .mes, .mend, .match, .passage, .box, .qhead, .ash, table.ak, .kmodel, .endsig, .pend, .pq, .pqh, table.ptf, .pfl, .pvs, .pwd, .mref tr';
  const base = () => root.getBoundingClientRect().top;
  root.querySelectorAll(sel).forEach((el) => {
    const r = el.getBoundingClientRect(); const b0 = base();
    const top = r.top - b0; let bot = r.bottom - b0; const rem = top % pageH;
    // عنوان السؤال لا يبقى وحده أسفل الصفحة: يُحسب مع أول كتلة بعده
    // (كل العناوين تلازم ما بعدها: إن لم تتسع أول كتلة تحتها في الصفحة انتقل العنوان معها)
    if (el.matches('.pqh, .mqh, .ctqh, .qhead, .ash, .ahd')) {
      let nx = el.nextElementSibling;
      for (let k = 0; nx && k < 3; k++) {
        const nb = nx.getBoundingClientRect(); if (nb.bottom - b0 - top > pageH - 14) break;
        bot = Math.max(bot, nb.bottom - b0);
        if (!nx.matches('.xqt, .ash, .ahd, .mqh, .qhead, .pqh')) break; nx = nx.nextElementSibling;
      }
    }
    let pad = 0;
    if (el.classList.contains('n6m')) { if (rem < pageH * 0.35 || rem + r.height > pageH - 4) { el.style.display = 'none'; return; } } // «يتبع» في آخر صفحة السؤال فقط
    else if (el.classList.contains('keypage') || (el.classList.contains('npg') && rem > pageH * 0.35)) { if (rem > 14) pad = pageH - rem + 6; }
    else if (el.classList.contains('endsig') || el.classList.contains('mend') || el.classList.contains('pend')) { // أسفل الصفحة الحالية، أو أسفل التالية إن لم يتسع
      const gap = el.classList.contains('endsig') ? 14 : 18; // هامش أمان حتى لا تنتقل للصفحة التالية عند الطباعة
      let h = r.height + gap;
      if (rem < 40 && top > pageH / 2) { el.style.display = 'none'; return; } // وقعت وحدها في أول صفحة جديدة: تُحذف
      if (rem + h > pageH) { // لا تتسع: نضغطها في سطر واحد، فإن لم تتسع تُحذف بدل صفحة فيها هذا السطر وحده
        el.classList.add('cmp'); h = el.getBoundingClientRect().height + gap;
        if (rem + h > pageH) { el.style.display = 'none'; return; }
      }
      pad = pageH - rem - h;
    }
    else if (bot - top <= pageH - 6 && Math.floor(top / pageH) !== Math.floor((bot - 1) / pageH)) pad = pageH - rem + 6;
    if (pad > 0 && el.tagName === 'TR') { // صف من جدول المرجعية لا ينقسم بين صفحتين
      if (el.querySelector('th')) return;
      const t = document.createElement('tr'); t.innerHTML = `<td colspan="20" style="border-width:1px 0;padding:0;height:${pad}px"></td>`; el.parentNode.insertBefore(t, el);
    } else if (pad > 0) { const d = document.createElement('div'); d.style.height = pad + 'px'; el.parentNode.insertBefore(d, el); }
  });
  ctCount(root, pageH);
}
async function exportPDF() {
  if (!EXAM) return;
  if (isMathF(EXAM) || isEctF(EXAM)) return mathPrint();
  busyBtns(true); toast('جارٍ تجهيز ملف PDF…', 8000);
  try {
    if (!window.html2pdf) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js');
    // فاصل صفحة نموذج الإجابة نضبطه بأنفسنا (مكتبة PDF تضيف صفحة فارغة إذا وقع الفاصل على حد الصفحة تماماً)
    let html = `<div class="sheet exp${isAuto() ? ' auto' : ''}" dir="ltr">${arabicToImages(exportHTML()).replace(/class="pbreak keypage"/g, 'class="keypage" style="break-before:auto;page-break-before:auto"')}</div>`;
    html = await bwS(html);
    let gp = await dxLevel(); if (!gp) gp = await pgPick(html, 0, true); // الحدّ يخص الأسئلة؛ الإجابات بحجمها الطبيعي
    const worker = window.html2pdf().set({
      margin: isAuto() ? [6, 7, 6, 7] : [8, 8, 8, 8], filename: fileBase() + '.pdf',
      image: { type: 'jpeg', quality: 0.95 }, html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff', scrollX: 0, scrollY: 0 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: [] }, // نتولى الفواصل بأنفسنا (paginate) في مرور واحد مرتب
    }).from(html, 'string');
    let needPages = 0; let pgSt = [0];
    // نوحّد ارتفاع الصفحة مع تقطيع الصورة (scale=2) حتى لا يتراكم فرق نصف بكسل في كل صفحة
    await worker.then(() => { const ps = worker.prop.pageSize; ps.inner.px.height = Math.floor(2 * ps.inner.px.width * ps.inner.ratio) / 2; });
    await worker.toContainer().get('container').then(async (c) => {
      // عرض الحاوية بعدد صحيح من البكسل = نفس العرض الذي تُقطَّع به الصفحات، فلا يتراكم انزياح بين الصفحات
      const w0 = worker.prop.pageSize.inner.px.width; const ratio = worker.prop.pageSize.inner.ratio;
      { // تحديد عدد الصفحات: ضغط المسافات ثم عرض أكبر قليلاً (يُصغَّر الخط عند الإخراج)
        pgCmp(c, gp); const Wv = gp.iw; c.style.width = Wv + 'px'; const pageH = Math.floor(2 * Wv * ratio) / 2;
        await pgImgs(c); paginate(c, pageH); needPages = Math.ceil((c.scrollHeight - 8) / pageH); pgSt = pgStartsOf(c, pageH);
      }
      if (coverOn()) covFixPages(c, needPages, Math.floor(2 * gp.iw * ratio) / 2);
      // كل صفحة تُرسم في لوحة صغيرة مستقلة وتُحرَّر فوراً: لوحة واحدة كبيرة لكل الصفحات تتجاوز حدّ ذاكرة آيفون فتخرج الصفحات بيضاء
      if (!window.html2canvas) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
      const SC = 2; const mg = isAuto() ? [6, 7, 6, 7] : [8, 8, 8, 8]; const mm = 96 / 25.4;
      const Wv = gp.iw; const pageH = Math.floor(2 * Wv * ratio) / 2;
      const PW = Math.round(210 * mm * SC), PH = Math.round(297 * mm * SC);
      const ox = Math.round(mg[3] * mm * SC), oy = Math.round(mg[0] * mm * SC);
      const w = Math.round((210 - mg[1] - mg[3]) * mm * SC), h = Math.round((297 - mg[0] - mg[2]) * mm * SC);
      const fi = footPNG(); const fh = Math.min(3.2, mg[2] - 1.6);
      let pdf = null;
      for (let i = 0; i < needPages; i++) {
        toast(`جارٍ تجهيز ملف PDF… (صفحة ${isMathF(EXAM) ? ARD(i + 1) : i + 1} من ${isMathF(EXAM) ? ARD(needPages) : needPages})`, 20000);
        const strip = await window.html2canvas(c, { scale: SC, useCORS: true, backgroundColor: '#ffffff', scrollX: 0, scrollY: 0, x: 0, y: i * pageH, width: Wv, height: pageH, windowWidth: Math.max(window.innerWidth, Wv + 40), windowHeight: Math.ceil(pageH * (needPages + 2)) });
        const pg = document.createElement('canvas'); pg.width = PW; pg.height = PH; const cx = pg.getContext('2d');
        cx.fillStyle = '#fff'; cx.fillRect(0, 0, PW, PH); cx.drawImage(strip, 0, 0, strip.width, strip.height, ox, oy, w, h);
        strip.width = strip.height = 0;
        const img = pg.toDataURL('image/jpeg', 0.95); pg.width = pg.height = 0;
        if (!pdf) { pdf = await window.html2pdf().set({ margin: 0, jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' } }).from('<div style="width:10px;height:10px"></div>', 'string').toPdf().get('pdf'); while (pdf.internal.getNumberOfPages() > 1) pdf.deletePage(pdf.internal.getNumberOfPages()); }
        else pdf.addPage('a4', 'portrait');
        pdf.addImage(img, 'JPEG', 0, 0, 210, 297);
        if (fi) pdf.addImage(fi, 'PNG', (210 - fh * 22.5) / 2, 297 - mg[2] + 0.9, fh * 22.5, fh);
        { const t = pgNoTxt(i, coverOn(), pgSt); if (t) { pdf.setFontSize(13); pdf.setTextColor(68); pdf.text(t, 105, 297 - Math.max(2.2, mg[2] / 2 - 0.5), { align: 'center' }); } }
      }
      { const lb = pdfLabel(fileBase()); pdfMeta(pdf, lb); pdf.save(lb + '.pdf'); }
    });
    toast('تم تنزيل ملف PDF.');
  } catch { toast('تعذّر إنشاء ملف PDF.', 5000); }
  finally { busyBtns(false); pdfCleanup(); }
}



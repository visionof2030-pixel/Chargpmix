// ===== ExamDrive: قراءة كتاب Mega Goal بصيغة PDF من رابط Google Drive مباشرةً =====
// لا يُنزَّل الكتاب كاملًا: تُجلب أجزاء الصفحات المطلوبة فقط (Range)، بطلبات قليلة متوازية.
const XD = {};
class XDError extends Error { constructor(code, msg) { super(msg); this.code = code; } }
XD.Error = XDError;
// الطريق الرسمي: Google Drive API بمفتاح (رابط التنزيل العادي يرفضه Google إذا جاء الطلب من صفحة موقع آخر)
XD.API = 'https://www.googleapis.com/drive/v3/files';
XD.api = async (path, key, opt) => {
  for (let k = 0; ; k++) {
    let r = null; try { r = await fetch(`${XD.API}${path}${path.includes('?') ? '&' : '?'}supportsAllDrives=true&key=${encodeURIComponent(key)}`, opt || {}); } catch {}
    if (r && (r.ok || r.status === 206)) return r; let t = ''; try { t = r ? await r.text() : ''; } catch {} const st = r ? r.status : 0;
    const code = /API_KEY_INVALID/.test(t) ? 'key' : /accessNotConfigured|SERVICE_DISABLED|has not been used/i.test(t) ? 'apioff' : /referer|API_KEY_HTTP_REFERRER_BLOCKED|API_KEY_SERVICE_BLOCKED/i.test(t) ? 'keyblock' : st === 404 ? 'missing' : /downloadQuota|sharingRate/i.test(t) ? 'quota' : st === 403 && !/rateLimit/i.test(t) ? 'denied' : 'net';
    if (code !== 'net' || k >= 2) throw new XDError(code, 'HTTP ' + st); await new Promise((z) => setTimeout(z, 1200 * (k + 1)));
  }
};
XD.folder = async (id, key) => (await (await XD.api(`?q=${encodeURIComponent(`'${id}' in parents and mimeType='application/pdf' and trashed=false`)}&fields=files(id,name,size)&pageSize=50&includeItemsFromAllDrives=true`, key)).json()).files || [];
XD.parseLink = (s) => {
  s = String(s || '').trim(); let m;
  if ((m = /drive\.google\.com\/(?:drive\/(?:mobile\/|u\/\d+\/)*)?folders\/([\w-]{15,})/.exec(s))) return { folder: m[1] };
  if ((m = /\/file\/(?:u\/\d+\/)?d\/([\w-]{15,})/.exec(s)) || (/google(usercontent)?\.com/.test(s) && (m = /[?&]id=([\w-]{15,})/.exec(s)))) return { file: m[1] };
  return null;
};

// ----- النقل: ذاكرة أجزاء + دمج الطلبات المتجاورة -----
XD.CH = 262144;
XD.source = async (len, ask, prog) => {
  const TAIL = Math.min(len, 36 * XD.CH), HEAD = Math.min(len, 9 * XD.CH); const zs = len - TAIL; // ذيل الكتاب: الفهرس وبيانات الصفحات والخطوط دفعةً واحدة
  const [A, Z] = await Promise.all([ask(0, HEAD), ask(zs, len)]); if (String.fromCharCode(...A.subarray(0, 5)) !== '%PDF-') throw new XDError('notpdf', 'not pdf');
  const st = { len, bytes: A.length + Z.length };
  const get = async (s, e) => { if (e <= A.length) return A.slice(s, e); if (s >= zs) return Z.slice(s - zs, e - zs); const u = await ask(s, e); st.bytes += u.length; prog && prog(st); return u; };
  prog && prog(st); return { len, get, st };
};
XD.openDrive = async (id, key, prog) => {
  const m = await (await XD.api(`/${id}?fields=id,name,size,mimeType`, key)).json(); if (m.mimeType !== 'application/pdf' || !+m.size) throw new XDError('notpdf', '');
  return XD.source(+m.size, async (s, e) => { const u = new Uint8Array(await (await XD.api(`/${id}?alt=media`, key, { headers: { Range: `bytes=${s}-${e - 1}` } })).arrayBuffer()); if (u.length === e - s) return u; if (u.length === +m.size) return u.slice(s, e); throw new XDError('net', 'short'); }, prog);
};
XD.openFile = (f, prog) => XD.source(f.size, async (s, e) => new Uint8Array(await f.slice(s, e).arrayBuffer()), prog);
XD.openPdf = async (pdfjs, src) => {
  const tr = new pdfjs.PDFDataRangeTransport(src.len, null); let fail; const bad = new Promise((_, j) => { fail = j; }); bad.catch(() => {});
  tr.requestDataRange = (s, e) => { src.get(s, e).then((u) => tr.onDataRange(s, u), fail); };
  const task = pdfjs.getDocument({ range: tr, rangeChunkSize: XD.CH, disableAutoFetch: true, disableStream: true, verbosity: 0 });
  const doc = await Promise.race([task.promise, bad]);
  return { doc, race: (p) => Promise.race([p, bad]), close: () => { try { task.destroy(); } catch {} } };
};

// ----- من عناصر الصفحة إلى أسطر -----
XD.clean = (s) => String(s || '').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[\u200e\u200f\u202a-\u202e]/g, '').replace(/ﬁ/g, 'fi').replace(/ﬂ/g, 'fl').replace(/\s+/g, ' ').trim();
XD.items = async (P, n) => {
  const pg = await P.race(P.doc.getPage(n)); const t = await P.race(pg.getTextContent());
  return t.items.filter((i) => i.str.trim()).map((i) => ({ s: i.str, x: i.transform[4], y: i.transform[5], h: Math.hypot(i.transform[2], i.transform[3]), w: i.width, f: i.fontName }));
};
XD.lines = (it, tol = 3.2) => {
  const L = []; for (const i of [...it].sort((a, b) => b.y - a.y || a.x - b.x)) { const l = L.find((q) => Math.abs(q.y - i.y) < tol); if (l) l.it.push(i); else L.push({ y: i.y, it: [i] }); }
  return L.map((l) => { l.it.sort((a, b) => a.x - b.x); let s = '', e = null; for (const i of l.it) { if (e != null && i.x - e > 1.2 && !/\s$/.test(s)) s += i.x - e > 22 ? '  ' : ' '; s += i.s; e = i.x + i.w; } return { y: l.y, x: l.it[0].x, h: Math.max(...l.it.map((i) => i.h)), t: s.trim(), it: l.it }; });
};

// ----- الفهرس: الوحدات وأرقام صفحاتها -----
XD.contents = (it) => {
  const L = XD.lines(it.filter((i) => !/^\s*Part \d\s*$/.test(i.s)), 6); const units = []; let vocab = 0;
  for (const l of L) { const t = XD.clean(l.t); let m = /^(?:Part \d\s+)?Unit (\d{1,2}) (.+?) (\d{1,3})$/.exec(t); if (m) { units.push({ u: +m[1], title: m[2], page: +m[3] }); continue; } m = /^(?:Part \d\s+)?Vocabulary (\d{1,3})$/.exec(t); if (m) vocab = +m[1]; }
  return units.length >= 4 && vocab ? { units: units.sort((a, b) => a.u - b.u), vocab } : null;
};
// رقم الصفحة المطبوع في ذيلها ← فرق الترقيم بين الملف والكتاب
XD.printed = (it) => { const lo = it.filter((i) => i.y < 60 && /^\s*\d{1,3}\s*$/.test(i.s)); return lo.length ? +lo[0].s : null; };

// ----- صفحات Vocabulary -----
XD.vocab = (pages) => {
  const out = {}; const exp = {}; let cur = null; const cat = {};
  for (const it of pages) {
    const big = it.filter((i) => i.h >= 17); const heads = XD.lines(big).map((l) => { const t = XD.clean(l.t); let m = /^(\d{1,2})\s+(.+)$/.exec(t); if (m) return { y: l.y, u: +m[1] }; m = /^EXPANSION.*?(\d+)\s*[–-]\s*(\d+)/i.exec(t); return m ? { y: l.y, x: +m[2] } : null; }).filter(Boolean).sort((a, b) => b.y - a.y);
    const secs = [{ y: 1e4, ...(cur || {}) }, ...heads];
    secs.forEach((h, k) => {
      const lo = secs[k + 1] ? secs[k + 1].y + 12 : 45; const z = it.filter((i) => i.y < h.y - 4 && i.y > lo && i.h < 17); if (h.u == null && h.x == null) return;
      const mark = (re) => z.find((i) => i.h > 11.5 && re.test(i.s)); const v = mark(/^\s*VOCABULARY/), e = mark(/^\s*EXPRESSIONS/);
      const top = v ? v.y - 4 : h.y; const bot = e ? e.y + 4 : lo; const all = z.filter((i) => i.y < top && i.h < 11.5);
      const hf = new Set(all.filter((i) => /^(Nouns?|Verbs?|Adjectives?|Adverbs?)\b/.test(i.s.trim())).map((i) => i.f));
      // عمود بدأ عنوانه فوق EXPRESSIONS قد يمتد إلى ما تحتها
      const cs = XD.cells(all).map((l) => ({ x: l[0].x, y: l[0].y, hd: l.every((i) => hf.has(i.f)), t: l.map((i) => i.s).join(' ') }));
      // عنوان العمود في الكتاب (Nouns / Verbs / TV programs…): أقرب صف عناوين فوق الكلمة، وآخر عنوان يبدأ عند عمودها أو قبله
      const hs = []; for (const q of cs.filter((q) => q.hd).sort((a, b) => b.y - a.y)) { const up = hs.find((o) => Math.abs(o.x - q.x) < 4 && o.y1 - q.y > 5 && o.y1 - q.y < 15); if (up) { up.t += ' ' + q.t; up.y1 = q.y; } else hs.push({ x: q.x, y: q.y, y1: q.y, t: q.t }); }
      const catOf = (c) => { const ab = hs.filter((q) => q.y1 > c.y && (c.y > bot || q.y > bot)); if (!ab.length) return ''; const row = Math.min(...ab.filter((q) => q.x <= c.x + 6).map((q) => q.y)); const r = ab.filter((q) => Math.abs(q.y - row) < 14 && q.x <= c.x + 6).sort((a, b) => b.x - a.x)[0]; return r ? XD.clean(r.t) : ''; };
      const words = []; let last = [];
      for (const c of cs) {
        if (c.hd) continue; if (c.y <= bot) { const hh = cs.filter((q) => q.hd && Math.abs(q.x - c.x) < 4 && q.y > c.y).sort((a, b) => a.y - b.y)[0]; if (!hh || hh.y <= bot) continue; }
        const up = last.find((q) => q.y - c.y > 6 && q.y - c.y < 14 && c.x - q.x > 5 && c.x - q.x < 12); if (up) { up.o.t += ' ' + c.t; up.y = c.y; continue; } // سطر تابع بمسافة بادئة
        const o = { t: c.t, c: catOf(c) }; words.push(o); last.push({ x: c.x, y: c.y, o });
      }
      const W = words.map((o) => { const w = XD.word(o.t); if (w && o.c) (cat[w.toLowerCase()] = cat[w.toLowerCase()] || []).push([h.u != null ? h.u : h.x, o.c]); return w; }).filter(Boolean);
      (h.u != null ? (out[h.u] = out[h.u] || []) : (exp[h.x] = exp[h.x] || [])).push(...W);
    });
    if (heads.length) cur = heads[heads.length - 1];
  }
  for (const k in exp) if (out[k]) out[k].push(...exp[k]); for (const k in out) out[k] = [...new Set(out[k])]; XD.cat = cat; return out;
};
XD.cells = (it) => { const C = []; for (const l of XD.lines(it)) { let c = []; let e = null; for (const i of l.it) { if (e != null && i.x - e > 5) { C.push(c); c = []; } c.push(i); e = i.x + i.w; } if (c.length) C.push(c); } return C; };
XD.word = (s) => { s = XD.clean(s).replace(/\s*\([^)]*\)\s*$/, '').replace(/\s*\(.*$/, '').trim(); return s && s.length < 32 && /[a-z]/i.test(s) && !/\d/.test(s) ? s : ''; };

// ----- صفحتا القواعد: عنوان القاعدة + شرح الكتاب + أمثلته -----
XD.grammar = (pages, printed) => {
  const pts = [];
  pages.forEach((it, k) => {
    const L = XD.lines(it).filter((l) => l.y > 48); const bold = XD.boldFonts(it);
    const body = L.filter((l) => l.h < 17); const ex = body.find((l) => /^[A-H]\.\s/.test(l.t) && l.it[0].h < 11.6 && bold.has(l.it[0].f)); const stop = ex ? ex.y : 0;
    let p = null, mx = null; const top = Math.max(0, ...L.filter((l) => l.h >= 17 && /^\d+\s+(Grammar|Form, Meaning)/.test(XD.clean(l.t))).map((l) => l.y)) || 1e4;
    for (const l of body) {
      if (l.y <= stop || l.y > top) continue; const t = XD.clean(l.t); if (!/[a-z]/i.test(t) || /ien\.edu/.test(t)) continue;
      if (l.it.every((i) => i.h >= 11.7 && bold.has(i.f)) || (l.it[0].h >= 11.7 && bold.has(l.it[0].f) && l.it.filter((i) => /[a-z]/i.test(i.s)).every((i) => i.h >= 11.7))) {
        if (mx == null) mx = l.x; if (l.x > mx + 40) continue; // عنوان داخل مربع جانبي (وصفة مثلًا) لا قاعدة
        if (p && !p.rule.length && !p.ex.length && /[,/]$/.test(p.title)) { p.title += ' ' + t; continue; }
        p = { title: t, page: printed[k], rule: [], ex: [], bx: [] }; pts.push(p); continue; }
      if (!p) continue;
      const q = p.last; if (q && q.y - l.y > 0 && q.y - l.y < 15.5 && q.k === k && !/[.?!:)…]$/.test(q.a[q.a.length - 1]) && Math.abs(q.x - l.x) < 16 && !/ {2}/.test(l.t) && !/ {2}/.test(q.t)) { q.a[q.a.length - 1] += ' ' + t; q.y = l.y; q.t = l.t; continue; } // سطر ملتف
      const a = XD.isRule(t) ? p.rule : p.ex; a.push(t); if (l.it.some((i) => bold.has(i.f) && /[a-z]{2}/i.test(i.s)) && l.it.some((i) => !bold.has(i.f) && /[a-z]{2}/i.test(i.s))) p.bx.push(t); // فيه الصيغة بخط عريض p.last = { a, y: l.y, x: l.x, k, t: l.t };
    }
  });
  pts.forEach((p) => { delete p.last; }); return pts.filter((p) => p.title.length < 160 && (p.rule.length || p.ex.length) && !/^(Pasta|Words Connected)/i.test(p.title));
};
XD.isRule = (t) => /\b(we use|use |is used|are used|is formed|to talk about|refers? to|describes?|express(es)?|followed by|comes? (before|after)|past participle|base form|infinitive|gerund|clause|verb|noun|adjective|adverb|pronoun|preposition|object|subject)\b/i.test(t) && !/^\d+\./.test(t);
// الخط العريض: خط عناوين القواعد نفسه (الأكبر حجمًا بين نصوص المتن)
XD.boldFonts = (it) => { const b = new Set(it.filter((i) => i.h >= 11.7 && i.h < 15 && /[A-Za-z]{3}/.test(i.s) && i.y > 48).map((i) => i.f)); for (const i of it) if (/^\s*[A-H]\.\s*$/.test(i.s) && i.h < 11.6) b.add(i.f); const hand = new Set(it.filter((i) => i.h >= 12.8 && /[.?!]\s*$/.test(i.s) && i.s.length > 12).map((i) => i.f)); hand.forEach((f) => b.delete(f)); return b; };
XD.head = (it) => { const m = XD.lines(it.filter((i) => i.h >= 15)).map((l) => XD.clean(l.t)); const h = m.find((t) => /^\d+ (Grammar|Form, Meaning and Function|Reading|Writing)\b/.test(t)); return h ? h.replace(/^\d+ /, '').split(' ')[0] : ''; };
// ----- Scope and Sequence: عنوان القراءة وموضوع الكتابة لكل وحدة (صفحتان متقابلتان على أسطر واحدة) -----
XD.scope = (left, right) => {
  const us = left.filter((i) => i.x < 95 && i.h > 17 && /^\s*\d{1,2}\s*$/.test(i.s)).map((i) => ({ u: +i.s, y: i.y })).sort((a, b) => b.y - a.y); const out = {};
  const hd = (n) => right.find((i) => i.s.trim() === n && i.h > 9.5); const R = hd('Reading'), W = hd('Writing'); if (!R || !W || !us.length) return out;
  const stops = [...us.map((q) => q.y), ...left.filter((i) => i.h > 15 && /^\s*(EXPANSION|Reconnect|Connect\b)/.test(i.s)).map((i) => i.y)];
  for (const q of us) {
    const lo = Math.max(45, ...stops.filter((y) => y < q.y - 5)); const z = right.filter((i) => i.y < q.y + 14 && i.y > lo + 14 && i.h < 9.5);
    const rd = XD.lines(z.filter((i) => i.x >= R.x - 12 && i.x < W.x - 12)).map((l) => l.t).join(' '); const parts = [];
    for (const l of XD.lines(z.filter((i) => i.x >= W.x - 12))) { if (l.x > W.x + 2 && parts.length) parts[parts.length - 1] += ' ' + l.t; else parts.push(l.t); }
    const tp = parts.map(XD.clean).filter((t) => /\(Project\)/.test(t)).map((t) => t.replace(/\s*\(Project\)/, '').replace(/^(Research and )?(write, direct, and film|write|make a poster|research)\s*(about|promoting|on|a presentation on)?\s*(and )?/i, '').split(/;/)[0].replace(/- (?=[a-z])/g, '').trim()).filter((t) => /^[a-z]/i.test(t) && t.length > 8 && t.length < 90);
    out[q.u] = { topic: tp[0] || '', reading: XD.clean(rd), writing: XD.clean((parts.find((t) => /^Write/.test(t) && !/\(Project\)/.test(t)) || parts[0] || '').replace(/- (?=[a-z])/g, '')) };
  }
  return out;
};
// أول شرح للقاعدة وأول مثال كامل لها، كما وردا في الكتاب
XD.rule = (p, max) => { let s = ''; for (const r of p.rule) { if (/^(Q|A):|\?$/.test(r)) continue; const n = s ? s + ' ' + r : r; if (n.length > max) break; s = n; } return s || (p.rule[0] && max > 40 && !/^(Q|A):/.test(p.rule[0]) ? p.rule[0].slice(0, max).replace(/\s\S*$/, '') : ''); };
XD.example = (p) => {
  const cut = (L) => L.flatMap((t) => t.replace(/\b[QA]: /g, '').split(/(?<=[.?!])\s+(?=[A-Z])/)).filter((t) => /^[A-Z].*\s.*[.?!]$/.test(t) && t.length > 14 && t.length < 95 && !/NOT:|exercise|follow|\b(verbs?|nouns?|adjectives?|adverbs?|comparative|superlative|tense|category|speaker|particle|clauses?|placed before)\b/i.test(t));
  const b = cut(p.bx || []), c = cut(p.ex); return b.find((t) => !/\?$/.test(t)) || b[0] || c.find((t) => !/\?$/.test(t)) || c[0] || '';
};

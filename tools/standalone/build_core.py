import re,subprocess,json
src=open('supabase/functions/exam-generate/index.ts').read()
a=src.index('const txt = ')
b=src.index('async function callDeepSeek')
core=src[a:b]
c=src.index('// وضع «التبسيط')
d=src.index('// فحص خفيف')
simple=src[c:d]
assert 'jsonResponse' not in core, 'core uses jsonResponse'
# prompt-building part of handleRequest
h0=src.index('  const section = txt(body.section, 24);')
h1=src.index('  if (!prompt) return jsonResponse')
build=src[h0:h1]
k0=build.index('  if (section === "probe")'); k1=build.index('  let prompt: string | null = null;')
build=build[:k0]+build[k1:]
i0=src.index('  if (ctx.simple === true) prompt +=')
i1=src.index('  if (!GEMINI_KEYS.length && !DEEPSEEK_KEY)')
j0=src.index('  const temp = section ===')
j1=src.index('\n',j0)+1
VERB=src[i0:i1]+src[j0:j1]
ts = core + "\n" + simple + r'''
const DS_URL = "https://api.deepseek.com/chat/completions";
type DsErr = { code: string; msg: string };
async function dsCall(prompt: string, temp: number, key: string): Promise<string> {
  const mk = (json: boolean) => ({
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
    body: JSON.stringify({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: "You write school exam questions. Reply with ONE valid JSON value only (no markdown fences, no commentary)." },
        { role: "user", content: prompt },
      ],
      temperature: Math.min(Math.max(temp, 0), 1.3),
      max_tokens: 8000,
      stream: false,
      ...(json ? { response_format: { type: "json_object" } } : {}),
    }),
  });
  let json = true;
  for (let i = 0; i < 3; i++) {
    const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 110000);
    let r: Response;
    try { r = await fetch(DS_URL, { ...mk(json), signal: ctl.signal }); }
    catch (_e) { clearTimeout(tm); if (i === 2) throw { code: "network", msg: "تعذّر الاتصال بـ DeepSeek" } as DsErr; await new Promise((x) => setTimeout(x, 1500)); continue; }
    clearTimeout(tm);
    if (r.status === 401) throw { code: "ds_key", msg: "مفتاح DeepSeek غير صالح" } as DsErr;
    if (r.status === 402) throw { code: "ds_balance", msg: "رصيد DeepSeek غير كافٍ" } as DsErr;
    if (r.status === 400 && json) { json = false; continue; }
    if (r.status === 429 || r.status >= 500) { await new Promise((x) => setTimeout(x, 2000 * (i + 1))); continue; }
    if (!r.ok) throw { code: "http_" + r.status, msg: "خطأ من DeepSeek (" + r.status + ")" } as DsErr;
    const j = await r.json();
    const t = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
    if (typeof t === "string" && t.trim()) return t;
  }
  throw { code: "busy", msg: "DeepSeek مزدحم، حاول بعد قليل" } as DsErr;
}
async function dsGenerate(body: Record<string, unknown>, key: string): Promise<{ data?: unknown; error?: DsErr }> {
''' + build + r'''
  if (!prompt) return { error: { code: "bad_request", msg: "طلب غير صالح" } };
'''+VERB+r'''
  let v: any = null; let got = false;
  for (let attempt = 0; attempt < 3 && !v; attempt++) {
    const raw = await dsCall(prompt, temp, key);
    got = true; v = parseLoose(raw);
  }
  if (!v) return { data: { failed: true, reason: got ? "unparsable" : "no_answer" } };
  const items = Array.isArray(v) ? v : Array.isArray(v.items) ? v.items : undefined;
  const data = !Array.isArray(v) && v.data && typeof v.data === "object" ? v.data : (!Array.isArray(v) && !v.items && (v.title || v.lines || v.mcq) ? v : undefined);
  return { data: { items, data } };
}
'''
open('tools/standalone/_core.ts','w').write(ts)

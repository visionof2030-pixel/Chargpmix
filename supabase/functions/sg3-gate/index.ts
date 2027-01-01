// بوابة صفحة مراجعة Super Goal 3: تدخلها الصفحة برمز في الرابط بدل الحساب.
// الغرفة: رمز من 6 أرقام يظهر مع كل اختبار، ومن يكتبه يشاهد ذلك الاختبار وحده مباشرة ويتنقل فيه (الدور r).
// الأدوار: s الطالب، p المشرف، f الأصحاب، o المالك (بجلسة دخوله). الحذف والإعدادات للمالك وحده.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
const URL_ = Deno.env.get("SUPABASE_URL")!, ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const opt = { auth: { persistSession: false, autoRefreshToken: false } };
const db = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, opt);
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const out = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const no = (code: string, status = 403) => out({ ok: false, code }, status);
const SECTIONS = new Set(["grammar", "vocab", "spelling", "grammar_review", "arabic_solve"]);
const UUID = /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const today = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10); // الرياض
const size = (v: unknown) => JSON.stringify(v ?? null).length;
const must = <T>(r: { data: T; error: unknown }) => { if (r.error) throw r.error; return r.data; };
type Any = any; // deno-lint-ignore-line
// الإعدادات تُحفظ في الذاكرة ثواني قليلة لتسريع المتابعة المباشرة
let CFG: Any = null, CFG_AT = 0;
async function config(fresh: boolean) {
  if (fresh || !CFG || Date.now() - CFG_AT > 15e3) { CFG = must(await db.from("sg3_config").select("*").eq("id", 1).single()); CFG_AT = Date.now(); }
  return CFG;
}

// حساب الخدمة: جلسته تبقى في الخادم ولا تصل إلى المتصفح
async function svcToken(c: Any, fresh = false) {
  if (!fresh && c.svc_token && Date.parse(c.svc_exp) > Date.now() + 120e3) return c.svc_token;
  const email = "sg3-review@service.enjaz.invalid";
  if (!c.svc_user) {
    const r = await db.auth.admin.createUser({ email, email_confirm: true, user_metadata: { username: "sg3-review" } });
    if (r.data?.user) await db.from("sg3_config").update({ svc_user: r.data.user.id }).eq("id", 1);
  }
  const l = await db.auth.admin.generateLink({ type: "magiclink", email }); if (l.error) throw l.error;
  const v = await createClient(URL_, ANON, opt).auth.verifyOtp({ type: "magiclink", token_hash: l.data.properties.hashed_token });
  if (v.error || !v.data.session) throw v.error || new Error("no session");
  const s = v.data.session; c.svc_token = s.access_token;
  must(await db.from("sg3_config").update({ svc_token: s.access_token, svc_exp: new Date(s.expires_at! * 1000).toISOString() }).eq("id", 1));
  return s.access_token;
}
const mark = (t: Any, i: number) => { const g = t.st?.got?.[i], m = t.sv?.marks?.[i]; return m && m.g === g ? m.v : g != null && g === t.qs[i].a; };
const brief = (t: Any) => ({ id: t.id, t: Date.parse(t.started_at), student: t.student, k: t.kind, u: t.units, n: t.qs.length, ok: t.qs.filter((_: Any, i: number) => mark(t, i)).length, done: t.done });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return no("method", 405);
  try {
    const raw = await req.text(); if (raw.length > 200_000) return no("size", 413);
    let b: Any; try { b = JSON.parse(raw); } catch { return no("json", 400); } if (!b || typeof b !== "object") return no("json", 400);
    let c: Any = await config(b.a === "config" || b.a === "hello" || b.a === "ai");
    let role = "", rid = "";
    if (b.a === "join") {
      if (today() > c.ends_on) return no("ended"); if (!/^\d{6}$/.test(String(b.room))) return no("room");
      const j: Any = must(await db.rpc("sg3_join", { p_code: String(b.room) })); return j?.key ? out({ ok: true, key: j.key }) : no(j?.wait ? "tries" : "room", 429);
    }
    if (typeof b.key === "string" && UUID.test(b.key)) {
      const k: Any = must(await db.from("sg3_tickets").select("test_id").eq("key", b.key).gt("created_at", new Date(Date.now() - 6 * 3600e3).toISOString()).order("created_at", { ascending: false }).limit(1).maybeSingle()); if (!k) return no("room");
      if (b.a === "live" && !k.test_id) return out({ ok: true, test: null, wait: true }); role = "r"; rid = k.test_id || "";
    } else if (typeof b.code === "string" && b.code.length > 30) { const who = () => (b.code === c.code_s ? "s" : b.code === c.code_p ? "p" : b.code === c.code_f ? "f" : ""); role = who(); if (!role) { c = await config(true); role = who(); } }
    else {
      const jwt = (req.headers.get("authorization") || "").replace(/^Bearer /i, "");
      if (jwt && jwt !== ANON) { const { data, error } = await db.auth.getUser(jwt); if (error || !data?.user) return no("auth", 401); if (data.user.id === c.owner_id) role = "o"; else return no("owner"); }
    }
    if (!role) return no("link");
    const ended = today() > c.ends_on, own = role === "o", sup = own || role === "p" || role === "r";
    if (role === "r" && !(b.a === "live" || (b.a === "sv" && rid && b.id === rid))) return no("role");
    if (b.a === "hello") return out({ ok: true, role, ended, ends: c.ends_on });
    if (ended && !own) return no("ended");
    const id = typeof b.id === "string" && UUID.test(b.id) ? b.id : "";

    switch (b.a) {
      case "ticket": {
        if (role !== "s" && role !== "f") return no("role");
        const t: Any = must(await db.rpc("sg3_open", { p_role: role, p_prev: UUID.test(String(b.prev)) ? b.prev : null })); return t ? out({ ok: true, ...t }) : no("cap", 429);
      }
      case "ai": {
        if ((role !== "s" && role !== "f") || !b.body || !SECTIONS.has(b.body.section) || size(b.body) > 60_000) return no("role");
        if (!UUID.test(String(b.t)) || !must(await db.rpc("sg3_spend", { p_id: b.t }))) return no("ticket", 429);
        for (let k = 0; ; k++) {
          const tok = await svcToken(c, k > 0);
          const r = await fetch(URL_ + "/functions/v1/exam-generate", { method: "POST", headers: { "Content-Type": "application/json", apikey: ANON, Authorization: "Bearer " + tok }, body: JSON.stringify(b.body) });
          if (r.status === 401 && !k) { await r.body?.cancel(); continue; }
          if (r.status === 401) return no("service", 502);
          return new Response(await r.text(), { status: r.status, headers: { ...CORS, "Content-Type": "application/json" } });
        }
      }
      // ---- الطالب: حفظ اختباره وقراءة تصحيح المشرف
      case "sync": {
        if ((role !== "s" && role !== "f") || !id) return no("role"); const temp = role === "f";
        const now = new Date().toISOString(); const up: Any = { st_seen: now };
        if (b.st) { if (size(b.st) > 60_000) return no("size", 413); up.st = b.st; up.done = b.st.done === true; }
        let t: Any = must(await db.from("sg3_tests").update(up).eq("id", id).eq("temp", temp).select("sv,sup_seen").maybeSingle());
        if (!t) {
          const q = b.test; if (!q) return no("gone", 404);
          if (!Array.isArray(q.qs) || !q.qs.length || q.qs.length > 60 || size(q.qs) > 90_000) return no("size", 413);
          t = must(await db.from("sg3_tests").insert({ id, temp, student: String(q.student || "").slice(0, 40), kind: String(q.kind).slice(0, 2), units: (Array.isArray(q.units) ? q.units : []).map(Number).filter((x: number) => x >= 1 && x <= 12).slice(0, 12), diff: String(q.diff).slice(0, 10), qs: q.qs, ...up }).select("sv,sup_seen").single());
          if (UUID.test(String(q.t))) must(await db.from("sg3_tickets").update({ test_id: id }).eq("id", q.t).is("test_id", null));
        }
        return out({ ok: true, sv: t.sv, on: !!t.sup_seen && Date.now() - Date.parse(t.sup_seen) < 12e3 });
      }
      // ---- المشرف: متابعة مباشرة وتصحيح
      case "live": {
        if (!sup) return no("role");
        return out({ ok: true, test: must(await db.rpc("sg3_watch", { p_id: rid || null, p_have: typeof b.have === "string" && UUID.test(b.have) ? b.have : null })) });
      }
      case "sv": {
        if (!sup || !id || !["marks", "notes", "auto", "cmd"].includes(b.op)) return no("role");
        const i = Math.max(0, Math.min(59, Number(b.i) | 0)); let v: Any = null;
        if (b.op === "marks") v = b.v ? { v: b.v.v === true, g: Number.isInteger(b.v.g) ? b.v.g : null } : null;
        else if (b.op === "notes") v = String(b.v || "").trim().slice(0, 300) || null;
        else if (b.op === "auto") v = b.v === true;
        else { if (!["next", "prev", "go", "retry", "finish"].includes(b.v?.op)) return no("role"); v = { op: b.v.op }; }
        const sv = must(await db.rpc("sg3_sv", { p_id: id, p_op: b.op, p_i: i, p_v: v })); return sv ? out({ ok: true, sv }) : no("gone", 404);
      }
      // ---- السجل
      case "list": {
        if (role === "f") return no("role");
        let q = db.from("sg3_tests").select("id,started_at,student,kind,units,qs,st,sv,done").eq("temp", false).order("started_at", { ascending: false }).limit(300); if (!sup) q = q.eq("done", true);
        return out({ ok: true, list: (must(await q) as Any[]).map(brief) });
      }
      case "get": case "all": {
        if (role === "f" || (b.a === "all" && !sup) || (b.a === "get" && !id)) return no("role");
        let q = db.from("sg3_tests").select("id,started_at,student,kind,units,diff,qs,st,sv,done").eq("temp", false).order("started_at", { ascending: false }).limit(500); if (b.a === "get") q = q.eq("id", id); if (!sup) q = q.eq("done", true);
        return out({ ok: true, list: must(await q) });
      }
      // ---- المالك وحده
      case "delete": {
        if (!own) return no("role"); if (!id && b.all !== true) return no("role");
        const q = db.from("sg3_tests").delete({ count: "exact" }); const r = id ? await q.eq("id", id) : await q.not("id", "is", null); if (r.error) throw r.error; return out({ ok: true, n: r.count });
      }
      case "config": {
        if (!own) return no("role"); const up: Any = {};
        if (/^20\d\d-\d\d-\d\d$/.test(b.ends || "")) up.ends_on = b.ends;
        if (Number.isInteger(b.cap) && b.cap >= 1 && b.cap <= 200) up.daily_cap = b.cap;
        if (["s", "p", "f"].includes(b.rotate)) up["code_" + b.rotate] = b.rotate + crypto.randomUUID().replaceAll("-", "");
        CFG = null; const n: Any = Object.keys(up).length ? must(await db.from("sg3_config").update(up).eq("id", 1).select("*").single()) : c;
        const u = await db.from("sg3_tickets").select("id", { count: "exact", head: true }).eq("day", today());
        return out({ ok: true, codes: { s: n.code_s, p: n.code_p, f: n.code_f }, ends: n.ends_on, cap: n.daily_cap, used: u.count || 0 });
      }
    }
    return no("action", 400);
  } catch (e) { console.error("sg3-gate", String((e as Any)?.message || e).slice(0, 300)); return no("server", 500); }
});

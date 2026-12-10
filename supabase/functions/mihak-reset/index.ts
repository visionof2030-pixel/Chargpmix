// mihak-reset: استعادة كلمة المرور برمز يولّده المدير (بلا بريد).
// issue  : للمدير فقط (بريده مطابق لـ ADMIN_EMAIL) — يولّد رمزاً من ٦ أرقام صالحاً ١٥ دقيقة لمرة واحدة.
// redeem : للمعلم — بريده أو اسم مستخدمه + الرمز + كلمة المرور الجديدة؛ خمس محاولات خاطئة تُبطل الرمز.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const CORS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ADMIN_EMAIL = "ifahadenglish@gmail.com";
const TTL_MS = 15 * 60 * 1000;
const MAX_TRIES = 5;

const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max) : "");
async function sha(s: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
function newCode() {
  const a = new Uint32Array(1); crypto.getRandomValues(a);
  return String(a[0] % 1000000).padStart(6, "0");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ ok: false, code: "method" }, 405);
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ ok: false, code: "bad_request" }, 400); }
  const action = clean(body.action, 10);
  const ident = clean(body.ident, 120);
  if (!ident) return json({ ok: false, code: "bad_request" }, 400);
  const db = createClient(SUPABASE_URL, SERVICE);
  const { data: uid } = await db.rpc("mihak_find_user", { ident });

  if (action === "issue") {
    const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();
    if (!jwt) return json({ ok: false, code: "auth" }, 401);
    const { data: ud, error: ue } = await createClient(SUPABASE_URL, ANON).auth.getUser(jwt);
    if (ue || !ud?.user || (ud.user.email || "").toLowerCase() !== ADMIN_EMAIL) return json({ ok: false, code: "forbidden" }, 403);
    if (!uid) return json({ ok: false, code: "not_found" });
    await db.from("mihak_reset_codes").update({ used_at: new Date().toISOString() }).eq("user_id", uid).is("used_at", null);
    const code = newCode();
    const { error } = await db.from("mihak_reset_codes").insert({ user_id: uid, code_hash: await sha(code + ":" + uid), expires_at: new Date(Date.now() + TTL_MS).toISOString() });
    if (error) return json({ ok: false, code: "error" }, 500);
    return json({ ok: true, code, minutes: 15 });
  }

  if (action === "redeem") {
    const code = clean(body.code, 12).replace(/\D/g, "");
    const password = typeof body.password === "string" ? body.password : "";
    if (code.length !== 6) return json({ ok: false, code: "invalid" });
    if (password.length < 6 || password.length > 72) return json({ ok: false, code: "weak" });
    if (!uid) { await new Promise((r) => setTimeout(r, 400)); return json({ ok: false, code: "invalid" }); }
    const { data: row } = await db.from("mihak_reset_codes").select("id, code_hash, attempts, expires_at")
      .eq("user_id", uid).is("used_at", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (!row || new Date(row.expires_at).getTime() < Date.now() || row.attempts >= MAX_TRIES) return json({ ok: false, code: "invalid" });
    if (row.code_hash !== (await sha(code + ":" + uid))) {
      await db.from("mihak_reset_codes").update({ attempts: row.attempts + 1 }).eq("id", row.id);
      return json({ ok: false, code: "invalid" });
    }
    await db.from("mihak_reset_codes").update({ used_at: new Date().toISOString() }).eq("id", row.id);
    const { error } = await db.auth.admin.updateUserById(uid as string, { password });
    if (error) return json({ ok: false, code: "error" }, 500);
    return json({ ok: true });
  }
  return json({ ok: false, code: "bad_request" }, 400);
});

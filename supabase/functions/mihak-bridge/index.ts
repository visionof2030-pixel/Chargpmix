// mihak-bridge: يحوّل جلسة إنجاز الصالحة إلى رمز دخول لمرة واحدة لمحك، فتنشأ لمحك جلسة مستقلة
// (لا تُنسخ رموز إنجاز حتى لا يُلغي تدوير refresh token أحد التطبيقين الآخر). الاتجاه الوحيد: إنجاز ← محك.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const CORS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const URL_ = Deno.env.get("SUPABASE_URL")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const reply = (b: Record<string, unknown>) => new Response(JSON.stringify(b), { status: 200, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return reply({ ok: false });
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!jwt) return reply({ ok: false });
  const auth = createClient(URL_, ANON, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: u, error } = await auth.auth.getUser(jwt);
  const email = u?.user?.email;
  if (error || !email) return reply({ ok: false });
  const admin = createClient(URL_, SERVICE, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error: e2 } = await admin.auth.admin.generateLink({ type: "magiclink", email });
  const th = data?.properties?.hashed_token;
  if (e2 || !th) return reply({ ok: false });
  return reply({ ok: true, token_hash: th });
});

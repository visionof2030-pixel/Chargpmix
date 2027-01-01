-- غرفة لكل اختبار: رمز من 6 أرقام يفتحها أي جهاز للمشاهدة المباشرة والتنقل
alter table public.sg3_tickets add column code text, add column key uuid not null default gen_random_uuid(), add column test_id uuid;
create index sg3_tickets_code on public.sg3_tickets (code);
alter table public.sg3_tests add column temp boolean not null default false; -- اختبارات الأصحاب: للغرفة فقط وتُحذف بعد يوم
create table public.sg3_tries (at timestamptz not null default now());
alter table public.sg3_tries enable row level security;
revoke all on public.sg3_tries from anon, authenticated;
grant select, insert, delete on public.sg3_tries to service_role;

-- الاختبار التالي من الجهاز نفسه (p_prev) يبقى في الغرفة نفسها برمزها
create function public.sg3_open(p_role text, p_prev uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare d date := (now() at time zone 'Asia/Riyadh')::date; c int; n int; r uuid; k text; y uuid;
begin
  perform pg_advisory_xact_lock(7303001);
  delete from public.sg3_tests where temp and started_at < now() - interval '1 day';
  select daily_cap into c from public.sg3_config where id = 1;
  select count(*) into n from public.sg3_tickets where day = d;
  if n >= (case when p_role = 'f' and c > 20 then c - 10 else c end) then return null; end if;
  select code, key into k, y from public.sg3_tickets where id = p_prev and role = p_role and created_at > now() - interval '6 hours';
  if k is null then y := gen_random_uuid(); loop k := lpad((floor(random() * 900000) + 100000)::int::text, 6, '0'); exit when not exists (select 1 from public.sg3_tickets where code = k and created_at > now() - interval '1 day'); end loop; end if;
  insert into public.sg3_tickets (day, role, code, key) values (d, p_role, k, y) returning id into r; return jsonb_build_object('t', r, 'room', k);
end $$;
-- دخول الغرفة بالرمز: يعيد مفتاحها. 30 محاولة خاطئة في الدقيقة توقف الدخول مؤقتًا
create function public.sg3_join(p_code text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare k uuid;
begin
  delete from public.sg3_tries where at < now() - interval '1 minute';
  if (select count(*) from public.sg3_tries) >= 30 then return jsonb_build_object('wait', true); end if;
  select key into k from public.sg3_tickets where code = p_code and created_at > now() - interval '6 hours' order by created_at desc limit 1;
  if k is null then insert into public.sg3_tries default values; return '{}'::jsonb; end if;
  return jsonb_build_object('key', k);
end $$;
create function public.sg3_watch(p_have uuid, p_id uuid) returns jsonb language sql security definer set search_path = '' as $$
  with t as (select id, st_seen from public.sg3_tests where case when p_id is null then not temp and st_seen > now() - interval '3 hours' else id = p_id end order by started_at desc limit 1),
  u as (update public.sg3_tests x set sup_seen = now() from t where x.id = t.id returning x.*)
  select jsonb_build_object('id', id, 'started_at', started_at, 'student', student, 'kind', kind, 'units', units, 'diff', diff, 'st', st, 'sv', sv, 'done', done, 'on', st_seen > now() - interval '12 seconds')
    || case when id is distinct from p_have then jsonb_build_object('qs', qs) else '{}'::jsonb end from u $$;
revoke execute on function public.sg3_open(text, uuid), public.sg3_join(text), public.sg3_watch(uuid, uuid) from public, anon, authenticated;
grant execute on function public.sg3_open(text, uuid), public.sg3_join(text), public.sg3_watch(uuid, uuid) to service_role;

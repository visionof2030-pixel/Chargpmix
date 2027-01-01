-- صفحة مراجعة Super Goal 3: روابط مؤقتة بلا حساب، واختبارات الطالب، وعدّ الاختبارات اليومية.
-- الجداول مغلقة أمام الجميع، ولا يصل إليها إلا خدمة sg3-gate.
create table public.sg3_config (
  id int primary key default 1 check (id = 1),
  owner_id uuid not null, code_s text not null, code_p text not null, code_f text not null,
  ends_on date not null, daily_cap int not null default 50 check (daily_cap between 1 and 200),
  svc_user uuid, svc_token text, svc_exp timestamptz);
create table public.sg3_tickets (
  id uuid primary key default gen_random_uuid(), day date not null, role text not null, calls_left int not null default 120, created_at timestamptz not null default now());
create index sg3_tickets_day on public.sg3_tickets (day);
create table public.sg3_tests (
  id uuid primary key, started_at timestamptz not null default now(), student text not null default '', kind text not null, units int[] not null, diff text not null,
  qs jsonb not null, st jsonb not null default '{}', sv jsonb not null default '{}', done boolean not null default false, st_seen timestamptz not null default now(), sup_seen timestamptz);
create index sg3_tests_started on public.sg3_tests (started_at desc);
alter table public.sg3_config enable row level security;
alter table public.sg3_tickets enable row level security;
alter table public.sg3_tests enable row level security;
revoke all on public.sg3_config, public.sg3_tickets, public.sg3_tests from anon, authenticated;
grant select, insert, update, delete on public.sg3_config, public.sg3_tickets, public.sg3_tests to service_role;

-- اختبار جديد ضمن الحد اليومي. للأصحاب حصة أقل بعشرة حتى يبقى للطالب نصيب
create function public.sg3_ticket(p_role text) returns uuid language plpgsql security definer set search_path = '' as $$
declare d date := (now() at time zone 'Asia/Riyadh')::date; c int; n int; r uuid;
begin
  perform pg_advisory_xact_lock(7303001);
  select daily_cap into c from public.sg3_config where id = 1;
  select count(*) into n from public.sg3_tickets where day = d;
  if n >= (case when p_role = 'f' and c > 20 then c - 10 else c end) then return null; end if;
  insert into public.sg3_tickets (day, role) values (d, p_role) returning id into r; return r;
end $$;
create function public.sg3_spend(p_id uuid) returns boolean language sql security definer set search_path = '' as $$
  with u as (update public.sg3_tickets set calls_left = calls_left - 1 where id = p_id and calls_left > 0 and created_at > now() - interval '4 hours' returning 1) select exists (select 1 from u) $$;
-- تصحيح المشرف وملاحظاته: تعديل جزئي في خطوة واحدة فلا يمحو مشرف عمل الآخر
create function public.sg3_sv(p_id uuid, p_op text, p_i int, p_v jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s jsonb; k text := p_i::text;
begin
  select sv into s from public.sg3_tests where id = p_id for update; if not found then return null; end if;
  if p_op in ('marks', 'notes') then
    s := jsonb_set(s, array[p_op], case when p_v is null or p_v = 'null'::jsonb then coalesce(s -> p_op, '{}') - k else coalesce(s -> p_op, '{}') || jsonb_build_object(k, p_v) end, true);
  elsif p_op = 'auto' then s := s || jsonb_build_object('auto', p_v);
  elsif p_op = 'cmd' then
    if p_v ->> 'op' = 'retry' then s := jsonb_set(s, '{marks}', coalesce(s -> 'marks', '{}') - k, true); end if;
    s := s || jsonb_build_object('cmd', p_v || jsonb_build_object('i', p_i, 'n', coalesce((s -> 'cmd' ->> 'n')::int, 0) + 1));
  else return null; end if;
  update public.sg3_tests set sv = s, sup_seen = now() where id = p_id; return s;
end $$;
revoke execute on function public.sg3_ticket(text), public.sg3_spend(uuid), public.sg3_sv(uuid, text, int, jsonb) from public, anon, authenticated;
grant execute on function public.sg3_ticket(text), public.sg3_spend(uuid), public.sg3_sv(uuid, text, int, jsonb) to service_role;

-- المالك هو مدير الأداة الوحيد، والرموز عشوائية تُولَّد هنا ولا تُكتب في أي ملف
insert into public.sg3_config (owner_id, code_s, code_p, code_f, ends_on)
select user_id, 's' || replace(gen_random_uuid()::text, '-', ''), 'p' || replace(gen_random_uuid()::text, '-', ''), 'f' || replace(gen_random_uuid()::text, '-', ''), date '2027-01-31' from public.admin_users;

-- اختبار الطالب الجاري للمشرف في استعلام واحد
create function public.sg3_live(p_have uuid) returns jsonb language sql security definer set search_path = '' as $$
  with t as (select id, st_seen from public.sg3_tests where st_seen > now() - interval '3 hours' order by started_at desc limit 1),
  u as (update public.sg3_tests x set sup_seen = now() from t where x.id = t.id returning x.*)
  select jsonb_build_object('id', id, 'started_at', started_at, 'student', student, 'kind', kind, 'units', units, 'diff', diff, 'st', st, 'sv', sv, 'done', done, 'on', st_seen > now() - interval '12 seconds')
    || case when id is distinct from p_have then jsonb_build_object('qs', qs) else '{}'::jsonb end from u $$;
revoke execute on function public.sg3_live(uuid) from public, anon, authenticated;
grant execute on function public.sg3_live(uuid) to service_role;

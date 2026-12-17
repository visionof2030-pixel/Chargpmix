-- أرشيف الاختبارات المولَّدة للمراجعة والتطوير (يقرؤه المالك فقط)
-- نسختان لكل نموذج: gen = كما ولّدته الأداة، final = كما صُدّر/طُبع بعد تعديل المعلم.
create table if not exists public.exam_archive (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  subject text, grade text, term text, doc_type text, template text, form text,
  gen jsonb not null,
  final jsonb, final_at timestamptz,
  size_bytes integer not null default 0,
  warns integer not null default 0,
  edited boolean not null default false,
  pinned boolean not null default false,
  note text,
  constraint exam_archive_size check (octet_length(gen::text) < 1500000 and (final is null or octet_length(final::text) < 1500000))
);
create index if not exists exam_archive_created_idx on public.exam_archive (created_at desc);
create index if not exists exam_archive_sg_idx on public.exam_archive (subject, grade);
create index if not exists exam_archive_user_idx on public.exam_archive (user_id);

create table if not exists public.archive_settings (
  id integer primary key check (id = 1),
  retention_days integer not null default 60 check (retention_days between 1 and 3650),
  updated_at timestamptz not null default now()
);
insert into public.archive_settings (id) values (1) on conflict do nothing;
alter table public.archive_settings enable row level security; -- بلا سياسات: لا يصل إليها إلا الدوال

alter table public.exam_archive enable row level security;
drop policy if exists exam_archive_insert_own on public.exam_archive;
create policy exam_archive_insert_own on public.exam_archive for insert to authenticated with check (user_id = auth.uid());
drop policy if exists exam_archive_select_own_or_admin on public.exam_archive;
create policy exam_archive_select_own_or_admin on public.exam_archive for select to authenticated
  using (user_id = auth.uid() or exists (select 1 from public.admin_users a where a.user_id = auth.uid()));
drop policy if exists exam_archive_update_own on public.exam_archive;
create policy exam_archive_update_own on public.exam_archive for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- يحسب الحجم والتحذيرات، ويمنع المستخدم من تغيير النسخة الأصلية أو التثبيت أو الملاحظة
create or replace function public._exam_archive_biu() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if tg_op = 'UPDATE' and auth.uid() is not null then
    new.gen := old.gen; new.pinned := old.pinned; new.note := old.note; new.user_id := old.user_id; new.created_at := old.created_at;
    new.subject := old.subject; new.grade := old.grade; new.term := old.term; new.doc_type := old.doc_type; new.template := old.template; new.form := old.form;
  end if;
  new.size_bytes := octet_length(new.gen::text) + coalesce(octet_length(new.final::text), 0);
  new.warns := coalesce(jsonb_array_length(jsonb_path_query_array(new.gen, 'strict $.**.warn ? (@ == true)')), 0);
  new.edited := new.final is not null and new.final is distinct from new.gen;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists exam_archive_biu on public.exam_archive;
create trigger exam_archive_biu before insert or update on public.exam_archive for each row execute function public._exam_archive_biu();

-- ===== دوال المالك (برمز الإدارة، كبقية دوال اللوحة) =====
create or replace function public.admin_archive_stats(p_token text) returns jsonb language plpgsql security definer set search_path to 'public' as $$
begin
  perform public._check_admin_token(p_token);
  return jsonb_build_object(
    'count', (select count(*) from exam_archive), 'bytes', (select coalesce(sum(size_bytes),0) from exam_archive),
    'pinned', (select count(*) from exam_archive where pinned), 'oldest', (select min(created_at) from exam_archive),
    'retention_days', (select retention_days from archive_settings where id = 1),
    'db_bytes', pg_database_size(current_database()));
end $$;

create or replace function public.admin_archive_list(p_token text, p_subject text default null, p_grade text default null, p_days integer default null,
  p_warn_only boolean default false, p_edited_only boolean default false, p_pinned_only boolean default false, p_limit integer default 100, p_offset integer default 0)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare r jsonb;
begin
  perform public._check_admin_token(p_token);
  select coalesce(jsonb_agg(x order by x.created_at desc), '[]') into r from (
    select a.id, a.created_at, a.final_at, coalesce(nullif(p.reporter_name,''), p.username) name, u.email, a.subject, a.grade, a.term, a.doc_type, a.template, a.form,
           a.size_bytes, a.warns, a.edited, (a.final is not null) has_final, a.pinned, a.note
    from exam_archive a left join profiles p on p.id = a.user_id left join auth.users u on u.id = a.user_id
    where (p_subject is null or a.subject = p_subject) and (p_grade is null or a.grade = p_grade)
      and (p_days is null or a.created_at > now() - make_interval(days => p_days))
      and (not p_warn_only or a.warns > 0) and (not p_edited_only or a.edited) and (not p_pinned_only or a.pinned)
    order by a.created_at desc limit greatest(1, least(coalesce(p_limit,100), 500)) offset greatest(0, coalesce(p_offset,0))) x;
  return r;
end $$;

create or replace function public.admin_archive_get(p_token text, p_id uuid) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare r jsonb;
begin
  perform public._check_admin_token(p_token);
  select to_jsonb(a) into r from exam_archive a where a.id = p_id;
  return r;
end $$;

create or replace function public.admin_archive_pin(p_token text, p_id uuid, p_pinned boolean, p_note text default null) returns void language plpgsql security definer set search_path to 'public' as $$
begin
  perform public._check_admin_token(p_token);
  update exam_archive set pinned = p_pinned, note = coalesce(p_note, note) where id = p_id;
end $$;

create or replace function public.admin_archive_delete(p_token text, p_ids uuid[]) returns integer language plpgsql security definer set search_path to 'public' as $$
declare n integer;
begin
  perform public._check_admin_token(p_token);
  delete from exam_archive where id = any(p_ids); get diagnostics n = row_count; return n;
end $$;

-- حذف يدوي بمرشّح: قبل تاريخ، ومادة/صف اختياريان؛ المثبَّت محمي ما لم يُطلب غير ذلك
create or replace function public.admin_archive_purge(p_token text, p_before timestamptz, p_subject text default null, p_grade text default null, p_include_pinned boolean default false)
returns integer language plpgsql security definer set search_path to 'public' as $$
declare n integer;
begin
  perform public._check_admin_token(p_token);
  delete from exam_archive where created_at < p_before and (p_subject is null or subject = p_subject) and (p_grade is null or grade = p_grade) and (p_include_pinned or not pinned);
  get diagnostics n = row_count; return n;
end $$;

create or replace function public.admin_archive_set_retention(p_token text, p_days integer) returns void language plpgsql security definer set search_path to 'public' as $$
begin
  perform public._check_admin_token(p_token);
  update archive_settings set retention_days = p_days, updated_at = now() where id = 1;
end $$;

-- الحذف الدوري
create or replace function public.exam_archive_purge() returns integer language plpgsql security definer set search_path to 'public' as $$
declare n integer;
begin
  delete from exam_archive where not pinned and created_at < now() - make_interval(days => (select retention_days from archive_settings where id = 1));
  get diagnostics n = row_count; return n;
end $$;
revoke all on function public.exam_archive_purge() from public, anon, authenticated;

grant execute on function public.admin_archive_stats(text), public.admin_archive_list(text,text,text,integer,boolean,boolean,boolean,integer,integer),
  public.admin_archive_get(text,uuid), public.admin_archive_pin(text,uuid,boolean,text), public.admin_archive_delete(text,uuid[]),
  public.admin_archive_purge(text,timestamptz,text,text,boolean), public.admin_archive_set_retention(text,integer) to anon, authenticated;

create extension if not exists pg_cron;
select cron.schedule('exam-archive-purge', '17 3 * * *', $$select public.exam_archive_purge()$$);

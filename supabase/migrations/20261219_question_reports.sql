-- بلاغات الأسئلة: زر «أبلغ عن خطأ» داخل الأداة. مجهولة: لا يُخزَّن معرّف المستخدم؛ بصمة مشفّرة فقط للحد من الإساءة.
create table if not exists public.question_reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  reason text not null,
  note text,
  subject text, grade text, term text, section text, form text,
  q_text text not null,
  q_json jsonb,
  app_version text,
  status text not null default 'new' check (status in ('new','fixed','ignored')),
  fixed_at timestamptz,
  rhash text
);
create index if not exists question_reports_created_idx on public.question_reports (created_at desc);
create index if not exists question_reports_rhash_idx on public.question_reports (rhash, created_at desc);
alter table public.question_reports enable row level security; -- بلا سياسات: الوصول عبر الدوال فقط

create or replace function public.report_question(p_reason text, p_note text, p_subject text, p_grade text, p_term text, p_section text, p_form text, p_q_text text, p_q_json jsonb, p_app_version text)
returns boolean language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); h text;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  if coalesce(length(trim(p_q_text)),0) = 0 or coalesce(length(trim(p_reason)),0) = 0 then raise exception 'invalid report'; end if;
  h := md5(uid::text || 'qr-salt-v1');
  if (select count(*) from question_reports where rhash = h and created_at > now() - interval '1 hour') >= 30 then raise exception 'rate limit'; end if;
  insert into question_reports(reason, note, subject, grade, term, section, form, q_text, q_json, app_version, rhash)
  values (left(p_reason,60), left(p_note,1500), left(p_subject,20), left(p_grade,20), left(p_term,10), left(p_section,20), left(p_form,5), left(p_q_text,4000), p_q_json, left(p_app_version,20), h);
  return true;
end; $$;
revoke all on function public.report_question(text,text,text,text,text,text,text,text,jsonb,text) from public, anon;
grant execute on function public.report_question(text,text,text,text,text,text,text,text,jsonb,text) to authenticated;

create or replace function public.admin_list_question_reports(p_token text, p_status text default null, p_limit integer default 300)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
begin
  perform public._check_admin_token(p_token);
  return jsonb_build_object(
    'new', (select count(*) from question_reports where status='new'),
    'rows', (select coalesce(jsonb_agg(x order by x.created_at desc),'[]') from (
       select id, created_at, reason, note, subject, grade, term, section, form, q_text, q_json, app_version, status, fixed_at
       from question_reports where p_status is null or status = p_status
       order by created_at desc limit greatest(1, least(coalesce(p_limit,300), 1000))) x));
end; $$;

create or replace function public.admin_set_question_report(p_token text, p_id uuid, p_status text)
returns boolean language plpgsql security definer set search_path to 'public' as $$
begin
  perform public._check_admin_token(p_token);
  if p_status not in ('new','fixed','ignored') then raise exception 'invalid status'; end if;
  update question_reports set status = p_status, fixed_at = case when p_status='fixed' then now() else null end where id = p_id;
  return found;
end; $$;

create or replace function public.admin_delete_question_report(p_token text, p_id uuid)
returns boolean language plpgsql security definer set search_path to 'public' as $$
begin
  perform public._check_admin_token(p_token);
  delete from question_reports where id = p_id; return found;
end; $$;

revoke all on function public.admin_list_question_reports(text,text,integer) from public;
revoke all on function public.admin_set_question_report(text,uuid,text) from public;
revoke all on function public.admin_delete_question_report(text,uuid) from public;
grant execute on function public.admin_list_question_reports(text,text,integer) to anon, authenticated, service_role;
grant execute on function public.admin_set_question_report(text,uuid,text) to anon, authenticated, service_role;
grant execute on function public.admin_delete_question_report(text,uuid) to anon, authenticated, service_role;

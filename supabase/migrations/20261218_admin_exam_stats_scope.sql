-- عزل توليدات المالك/حسابات التجربة عن المستخدمين في لوحة التحكم.
-- الحسابات المعزولة تُحفظ في جدول صغير يُعدَّل من SQL (أضف بريد أي حساب تجارب).
create table if not exists public.admin_test_emails (email text primary key);
alter table public.admin_test_emails enable row level security; -- بلا سياسات: تُقرأ فقط من الدوال SECURITY DEFINER
insert into public.admin_test_emails(email) values (lower('iFahadEnglish@gmail.com')) on conflict do nothing;

drop function if exists public.admin_exam_stats(text, integer);

create or replace function public.admin_exam_stats(p_token text, p_limit integer default 200, p_scope text default 'others')
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare r jsonb; lim int := greatest(1, least(coalesce(p_limit,200), 1000)); sc text := coalesce(p_scope,'others');
begin
  perform public._check_admin_token(p_token);
  if sc not in ('others','mine','all') then raise exception 'invalid scope'; end if;
  with b0 as (
    select l.*, u.email as u_email,
           (lower(coalesce(u.email,'')) in (select lower(email) from public.admin_test_emails)) as is_test
    from exam_gen_log l left join auth.users u on u.id = l.user_id
  ), b as (
    select * from b0 where sc = 'all' or (sc = 'mine' and is_test) or (sc = 'others' and not is_test)
  )
  select jsonb_build_object(
    'scope', sc,
    'total', (select count(*) from b),
    'ok', (select count(*) from b where ok),
    'users', (select count(distinct user_id) from b),
    'mine_total', (select count(*) from b0 where is_test),
    'others_total', (select count(*) from b0 where not is_test),
    'by_subject', (select coalesce(jsonb_agg(x order by x.n desc),'[]') from (select subject k, count(*) n, count(distinct user_id) u from b group by subject) x),
    'by_grade', (select coalesce(jsonb_agg(x order by x.n desc),'[]') from (select subject||' · '||coalesce(grade,'') k, count(*) n, count(distinct user_id) u from b group by subject, grade) x),
    'by_type', (select coalesce(jsonb_agg(x order by x.n desc),'[]') from (select coalesce(doc_type,'') k, count(*) n, count(distinct user_id) u from b group by doc_type) x),
    'by_user', (select coalesce(jsonb_agg(x order by x.n desc),'[]') from (
        select b.user_id, coalesce(nullif(p.reporter_name,''), p.username) name, b.u_email as email, count(*) n, count(*) filter (where b.ok) ok, max(b.created_at) last
        from b left join profiles p on p.id = b.user_id group by b.user_id, p.reporter_name, p.username, b.u_email) x),
    'recent', (select coalesce(jsonb_agg(x order by x.created_at desc),'[]') from (
        select b.created_at, coalesce(nullif(p.reporter_name,''), p.username) name, b.u_email as email, b.subject, b.grade, b.term, b.doc_type, b.template, b.units, b.forms, b.items, b.ok, b.ms
        from b left join profiles p on p.id = b.user_id order by b.created_at desc limit lim) x)
  ) into r;
  return r;
end; $function$;

revoke all on function public.admin_exam_stats(text, integer, text) from public;
grant execute on function public.admin_exam_stats(text, integer, text) to anon, authenticated, service_role;

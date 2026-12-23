-- سجل استعمال صياغات بنك الحقائق (مشترك بين المعلمين): رقم الصياغة وعدد مرات استعمالها وآخر مرة فقط، بلا أي معرّف للمستخدم.
create table if not exists public.bank_usage (
  bank text not null,
  wid text not null,
  n integer not null default 0,
  last_at timestamptz not null default now(),
  primary key (bank, wid)
);
alter table public.bank_usage enable row level security; -- بلا سياسات: الوصول عبر الدالة فقط
revoke all on table public.bank_usage from anon, authenticated;

-- p_add فارغة: قراءة فقط. وإلا تُسجَّل الصياغات المستعملة. الناتج: { رقم الصياغة: [العدد، آخر مرة بالثواني] }
create or replace function public.bank_usage_sync(p_bank text, p_add text[] default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if p_bank is null or p_bank !~ '^[a-z][a-z0-9]{1,3}-[12]$' then raise exception 'invalid bank'; end if;
  if p_add is not null and cardinality(p_add) > 0 then
    if cardinality(p_add) > 400 or exists (select 1 from unnest(p_add) x where x is null or x !~ '^[0-9a-z]{1,8}$') then raise exception 'invalid ids'; end if;
    insert into bank_usage as b (bank, wid, n, last_at)
      select p_bank, x, 1, now() from (select distinct x from unnest(p_add) x order by x) d
      where (select count(*) from bank_usage where bank = p_bank) < 8000 or exists (select 1 from bank_usage e where e.bank = p_bank and e.wid = d.x)
      on conflict (bank, wid) do update set n = b.n + 1, last_at = now();
    return null;
  end if;
  return (select coalesce(jsonb_object_agg(wid, jsonb_build_array(n, extract(epoch from last_at)::bigint)), '{}'::jsonb) from bank_usage where bank = p_bank);
end $$;
revoke all on function public.bank_usage_sync(text, text[]) from public, anon;
grant execute on function public.bank_usage_sync(text, text[]) to authenticated;

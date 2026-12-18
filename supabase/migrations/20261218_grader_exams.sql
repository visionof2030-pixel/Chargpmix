-- مفاتيح تصحيح «مُصحِّح» المحفوظة لكل معلم. مقصورة على صاحب الحساب (RLS).
-- ملاحظة: لا تُخزَّن هنا بيانات الاختبارات نفسها؛ تُدخل من الأداة أو مباشرة في قاعدة البيانات.
create table if not exists public.grader_exams (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null default '',
  subject text not null default '',
  grade text not null default '',
  questions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint grader_exams_questions_is_array check (jsonb_typeof(questions) = 'array'),
  constraint grader_exams_size check (pg_column_size(questions) < 500000)
);
create index if not exists grader_exams_user_idx on public.grader_exams (user_id, updated_at desc);
alter table public.grader_exams enable row level security;
create policy grader_exams_select_own on public.grader_exams for select to authenticated using (user_id = (select auth.uid()));
create policy grader_exams_insert_own on public.grader_exams for insert to authenticated with check (user_id = (select auth.uid()));
create policy grader_exams_update_own on public.grader_exams for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy grader_exams_delete_own on public.grader_exams for delete to authenticated using (user_id = (select auth.uid()));
revoke all on public.grader_exams from anon;
grant select, insert, update, delete on public.grader_exams to authenticated;

-- TMP Study progress storage: one JSON progress document per authenticated user.
-- This migration is safe to re-run for the same table and policies.
create table if not exists public.study_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

alter table public.study_progress enable row level security;
revoke all on table public.study_progress from anon, authenticated;
grant select, insert, update on table public.study_progress to authenticated;

drop policy if exists "read own study progress" on public.study_progress;
drop policy if exists "insert own study progress" on public.study_progress;
drop policy if exists "update own study progress" on public.study_progress;

create policy "read own study progress"
  on public.study_progress for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "insert own study progress"
  on public.study_progress for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "update own study progress"
  on public.study_progress for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- One private book per student. Paste this into the Supabase SQL editor and run it once.
create table if not exists public.books (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null check (pg_column_size(data) < 2000000),
  updated_at timestamptz not null default now()
);

alter table public.books enable row level security;
revoke all on public.books from anon;
grant select, insert, update, delete on public.books to authenticated;

-- A student can only ever reach their own row.
create policy "read own book"   on public.books for select to authenticated using ((select auth.uid()) = user_id);
create policy "add own book"    on public.books for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "change own book" on public.books for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "delete own book" on public.books for delete to authenticated using ((select auth.uid()) = user_id);

create or replace function public.touch_book() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists touch_book on public.books;
create trigger touch_book before insert or update on public.books for each row execute function public.touch_book();

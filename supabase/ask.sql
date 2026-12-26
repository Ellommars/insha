-- Limits for Ask Wing, so nobody can spend the DeepSeek balance: 20 questions a day each, 500 a day in total.
create table if not exists public.questions_used (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null default current_date,
  n integer not null default 0,
  primary key (user_id, day)
);
alter table public.questions_used enable row level security;
revoke all on public.questions_used from anon, authenticated;

create or replace function public.use_question() returns boolean
language plpgsql security definer set search_path = '' as $$
declare mine integer; everyone integer;
begin
  if auth.uid() is null then raise exception 'sign in first' using errcode = '42501'; end if;
  select coalesce(sum(q.n), 0) into everyone from public.questions_used q where q.day = current_date;
  if everyone >= 500 then return false; end if;
  insert into public.questions_used as q (user_id, day, n) values (auth.uid(), current_date, 1)
    on conflict (user_id, day) do update set n = q.n + 1 where q.n < 20 returning q.n into mine;
  return mine is not null;
end $$;
revoke all on function public.use_question() from public, anon;
grant execute on function public.use_question() to authenticated;

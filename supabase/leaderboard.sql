-- Online leaderboard for Lari Dari Mak!
-- Run this once in the Supabase SQL editor (Dashboard → SQL Editor → New query → Run).

begin;

-- Every finished run that a player chooses to submit.
create table if not exists public.scores (
  id bigint generated always as identity primary key,
  name text not null check (char_length(btrim(name)) between 1 and 16),
  distance integer not null check (distance between 1 and 100000),
  kuih integer not null default 0 check (kuih between 0 and 10000),
  created_at timestamptz not null default now()
);

create index if not exists scores_best_by_name_idx
  on public.scores (lower(btrim(name)), distance desc, created_at, id);

-- Row level security: the game (anon key) may read scores and add new ones,
-- but never change or delete them.
alter table public.scores enable row level security;

drop policy if exists "Anyone can read scores" on public.scores;
create policy "Anyone can read scores" on public.scores
  for select to anon, authenticated using (true);

drop policy if exists "Anyone can add a score" on public.scores;
create policy "Anyone can add a score" on public.scores
  for insert to anon, authenticated
  with check (name = btrim(name) and name !~ '[[:cntrl:]]');

-- Only the database decides the timestamp and ID used to break ties.
revoke all on public.scores from public, anon, authenticated;
grant select, insert (name, distance, kuih) on public.scores to anon, authenticated;

-- The leaderboard: each name's best run only, so one player can't fill the whole board.
create or replace view public.leaderboard with (security_invoker = true) as
  select name, distance, kuih, created_at,
    row_number() over (order by distance desc, created_at, id) as place
  from (
    select distinct on (lower(btrim(name)))
      btrim(name) as name, distance, kuih, created_at, id
    from public.scores
    order by lower(btrim(name)), distance desc, created_at, id
  ) as best;

grant select on public.leaderboard to anon, authenticated;

-- Save and look up the player's best rank in a single transaction.
create or replace function public.ldm_submit_score(p_name text, p_distance integer, p_kuih integer)
returns bigint
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.scores (name, distance, kuih)
  values (btrim(p_name), p_distance, p_kuih);

  return (select place from public.leaderboard where lower(name) = lower(btrim(p_name)));
end;
$$;

revoke all on function public.ldm_submit_score(text, integer, integer) from public;
grant execute on function public.ldm_submit_score(text, integer, integer) to anon, authenticated;
-- Re-running setup should preserve the stricter permissions after verify-runs.sql.
do $$
begin
  if to_regprocedure('public.ldm_start_run()') is not null then
    revoke insert(name,distance,kuih) on public.scores from public, anon, authenticated;
    revoke execute on function public.ldm_submit_score(text,integer,integer) from public, anon, authenticated;
  end if;
end;
$$;
notify pgrst, 'reload schema';
commit;

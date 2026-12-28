-- Run after leaderboard.sql. Existing scores and rankings are preserved.
-- Only updated game clients will be able to submit new runs.
begin;

create schema if not exists ldm_private;
revoke all on schema ldm_private from public, anon, authenticated;
create table if not exists ldm_private.runs (
  token uuid primary key default gen_random_uuid(),
  started timestamptz not null default clock_timestamp(),
  score_id bigint
);
alter table ldm_private.runs enable row level security;
revoke all on ldm_private.runs from public, anon, authenticated;
create index if not exists runs_expire_idx on ldm_private.runs (started);

create or replace function public.ldm_start_run()
returns uuid language plpgsql security definer set search_path = '' as $$
declare ticket uuid;
begin
  delete from ldm_private.runs where started < clock_timestamp() - interval '24 hours';
  insert into ldm_private.runs default values returning token into ticket;
  return ticket;
end;
$$;

create or replace function public.ldm_finish_run(
  p_token uuid, p_name text, p_distance integer, p_kuih integer, p_ms integer
) returns bigint language plpgsql security definer set search_path = '' as $$
declare
  attempt ldm_private.runs;
  inserted_id bigint;
  nick text := btrim(p_name);
begin
  select * into attempt from ldm_private.runs where token=p_token for update;
  if not found or attempt.started < clock_timestamp() - interval '24 hours' then
    raise exception 'Expired run';
  end if;
  if attempt.score_id is not null then
    -- Retry after a dropped response only for the identical score.
    if not exists(select 1 from public.scores where id=attempt.score_id
       and name=nick and distance=p_distance and kuih=p_kuih) then
      raise exception 'Already submitted';
    end if;
  else
    -- Allow five seconds of network latency. Even with teh ais the game caps at 710 units/s.
    if p_ms is null or p_ms < 1 or
       p_ms > extract(epoch from (clock_timestamp()-attempt.started))*1000 + 5000 or
       p_distance > (p_ms::numeric * 710 / 25000) + 1 or
       p_kuih > p_ms::numeric * 18 / 1000 + 12 or nick ~ '[[:cntrl:]]' then
      raise exception 'Invalid run';
    end if;
    insert into public.scores(name,distance,kuih) values(nick,p_distance,p_kuih)
      returning id into inserted_id;
    update ldm_private.runs set score_id=inserted_id where token=p_token;
  end if;
  return (select place from public.leaderboard where lower(name)=lower(nick));
end;
$$;

revoke insert on public.scores from public, anon, authenticated;
revoke insert(name,distance,kuih) on public.scores from public, anon, authenticated;
revoke execute on function public.ldm_submit_score(text,integer,integer) from public, anon, authenticated;
revoke all on function public.ldm_start_run() from public;
revoke all on function public.ldm_finish_run(uuid,text,integer,integer,integer) from public;
grant execute on function public.ldm_start_run() to anon,authenticated;
grant execute on function public.ldm_finish_run(uuid,text,integer,integer,integer) to anon,authenticated;
notify pgrst, 'reload schema';
commit;

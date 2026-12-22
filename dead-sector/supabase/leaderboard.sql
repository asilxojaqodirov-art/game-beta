-- World leaderboard. The table is closed to clients; they can only call the two functions below.
create table public.scores (
  id uuid primary key, key_hash text not null,
  name text not null default '' check (char_length(name) <= 14),
  score integer not null default 0 check (score between 0 and 20000000),
  wave integer not null default 0 check (wave between 0 and 200),
  rp integer not null default 0 check (rp between 0 and 100000),
  day_key integer not null default 0,
  day_score integer not null default 0 check (day_score between 0 and 20000000),
  day_wave integer not null default 0 check (day_wave between 0 and 200),
  updated_at timestamptz not null default now());
alter table public.scores enable row level security;
revoke all on public.scores from anon, authenticated;
create index scores_score_idx on public.scores (score desc);
create index scores_day_idx on public.scores (day_key, day_score desc);

create function public.submit_score(p_id uuid, p_key text, p_name text, p_score integer, p_wave integer, p_rp integer, p_day_key integer, p_day_score integer, p_day_wave integer)
returns boolean language plpgsql security definer set search_path = '' as $$
declare h text := encode(sha256(convert_to(p_key,'UTF8')),'hex'); today integer := to_char(now(),'YYYYMMDD')::integer;
begin
  if p_id is null or char_length(coalesce(p_key,'')) < 16 or char_length(p_key) > 80 then return false; end if;
  -- reject scores that the reached wave cannot produce
  if coalesce(p_score,0) < 0 or coalesce(p_day_score,0) < 0
     or p_score > 9000 * power(coalesce(p_wave,0) + 2, 2)
     or p_day_score > 9000 * power(coalesce(p_day_wave,0) + 2, 2) then return false; end if;
  if p_day_key is null or abs(p_day_key - today) > 8900 or p_day_key > today + 1 and p_day_key < today + 60 then p_day_key := 0; p_day_score := 0; p_day_wave := 0; end if;
  insert into public.scores as s (id,key_hash,name,score,wave,rp,day_key,day_score,day_wave)
  values (p_id,h,left(regexp_replace(coalesce(p_name,''),'[[:cntrl:]]','','g'),14),p_score,p_wave,greatest(p_rp,0),p_day_key,p_day_score,p_day_wave)
  on conflict (id) do update set
    name = excluded.name, score = greatest(s.score,excluded.score), wave = greatest(s.wave,excluded.wave), rp = excluded.rp,
    day_score = case when excluded.day_key > s.day_key then excluded.day_score when excluded.day_key = s.day_key then greatest(s.day_score,excluded.day_score) else s.day_score end,
    day_wave = case when excluded.day_key > s.day_key then excluded.day_wave when excluded.day_key = s.day_key then greatest(s.day_wave,excluded.day_wave) else s.day_wave end,
    day_key = greatest(s.day_key,excluded.day_key), updated_at = now()
  where s.key_hash = h and s.updated_at < now() - interval '3 seconds';
  return found;
end $$;

create function public.top_scores(p_day_key integer default null)
returns table (id uuid, name text, score integer, wave integer, rp integer)
language sql stable security definer set search_path = '' as $$
  select s.id, s.name, case when p_day_key is null then s.score else s.day_score end,
         case when p_day_key is null then s.wave else s.day_wave end, s.rp
  from public.scores s
  where case when p_day_key is null then s.score > 0 else s.day_key = p_day_key and s.day_score > 0 end
  order by 3 desc limit 50 $$;

revoke all on function public.submit_score(uuid,text,text,integer,integer,integer,integer,integer,integer) from public;
revoke all on function public.top_scores(integer) from public;
grant execute on function public.submit_score(uuid,text,text,integer,integer,integer,integer,integer,integer) to anon;
grant execute on function public.top_scores(integer) to anon;

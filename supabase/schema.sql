-- Рейтинг теста. Выполнить один раз в SQL Editor проекта Supabase.
-- Прямого доступа к таблице у посетителей нет: только две функции ниже.

create table if not exists public.quiz_results (
  player_id  uuid primary key,
  name       text not null check (char_length(name) between 1 and 30),
  score      int  not null check (score between 0 and 10),
  seconds    int  not null check (seconds between 1 and 86400),
  created_at timestamptz not null default now()
);

create index if not exists quiz_results_rank_idx
  on public.quiz_results (score desc, seconds, created_at, player_id);
create index if not exists quiz_results_created_idx
  on public.quiz_results (created_at);

alter table public.quiz_results enable row level security;
revoke all on public.quiz_results from public, anon, authenticated;

-- Топ-50 и место текущего участника. player_id других участников не отдаётся.
create or replace function public.quiz_leaderboard(p_player uuid default null)
returns json
language sql
stable
security definer
set search_path = ''
as $$
  with ranked as (
    select player_id, name, score, seconds,
           row_number() over (order by score desc, seconds, created_at, player_id) as place
    from public.quiz_results
  )
  select json_build_object(
    'total', (select count(*) from ranked),
    'top', coalesce((
      select json_agg(json_build_object(
        'place', place, 'name', name, 'score', score, 'seconds', seconds,
        'me', player_id is not distinct from p_player) order by place)
      from ranked where place <= 50), '[]'::json),
    'me', (
      select json_build_object('place', place, 'name', name, 'score', score, 'seconds', seconds)
      from ranked where player_id = p_player)
  );
$$;

-- Баллы считает сервер. В зачёт идёт первая попытка участника.
create or replace function public.quiz_submit(
  p_player uuid, p_name text, p_answers int[], p_seconds int)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_key   constant int[] := array[3,0,1,0,1,1,2,3,0,0];
  v_name  text := btrim(regexp_replace(regexp_replace(coalesce(p_name, ''), '[[:cntrl:]]', ' ', 'g'), '\s+', ' ', 'g'));
  v_score int;
  v_rows  int;
begin
  if p_player is null then
    raise exception 'player is required' using errcode = '22023';
  end if;
  if char_length(v_name) not between 1 and 30 then
    raise exception 'name must be 1-30 characters' using errcode = '22023';
  end if;
  if p_answers is null or array_ndims(p_answers) <> 1
     or cardinality(p_answers) <> cardinality(v_key)
     or array_position(p_answers, null) is not null
     or 0 > any (p_answers) or 3 < any (p_answers) then
    raise exception 'invalid answers' using errcode = '22023';
  end if;
  if (select count(*) from public.quiz_results
      where created_at > now() - interval '1 minute') >= 60 then
    raise exception 'too many results, try again in a minute' using errcode = '54000';
  end if;

  select count(*) into v_score
  from unnest(p_answers, v_key) as t(given, expected)
  where t.given = t.expected;

  insert into public.quiz_results (player_id, name, score, seconds)
  values (p_player, v_name, v_score, least(greatest(coalesce(p_seconds, 86400), 1), 86400))
  on conflict (player_id) do nothing;
  get diagnostics v_rows = row_count;

  return json_build_object(
    'counted', v_rows = 1,
    'board', public.quiz_leaderboard(p_player));
end;
$$;

revoke all on function public.quiz_leaderboard(uuid) from public;
revoke all on function public.quiz_submit(uuid, text, int[], int) from public;
grant execute on function public.quiz_leaderboard(uuid) to anon, authenticated;
grant execute on function public.quiz_submit(uuid, text, int[], int) to anon, authenticated;

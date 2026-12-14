begin;
create function tc.visible(actor uuid) returns setof public.profiles language sql stable security definer set search_path='' as $$
 select p.* from public.profiles p where p.is_public and not p.suspended and p.handle is not null
 and not exists(select 1 from public.hall_actions a where a.kind='block' and
 ((a.user_id=actor and a.target=p.user_id) or (a.user_id=p.user_id and a.target=actor)));
$$;

create function tc.competition(actor uuid,metric text,scope text,first_day date,last_day date,personal uuid default null)
returns table(handle text,faction text,title text,score bigint,place bigint,percentile numeric)
language sql stable security definer set search_path='' as $$
with source as (
 select d.*,p.handle,p.faction,p.title,case metric
 when 'tokens' then tokens when 'cost' then cost when 'prompts' then prompts
 when 'claude' then tokens when 'codex' then tokens when 'gravity' then tokens
 when 'focus' then seconds when 'models' then cardinality(models) end as amount
 from tc.current_days d join tc.visible(actor) p using(user_id)
 where ((personal is null and p.ranking) or personal=p.user_id) and metric=any(p.share) and (scope='All' or (d.provider=scope and 'providers'=any(p.share)))
 and d.day between first_day and last_day and
 case metric when 'claude' then d.provider='Claude Code' when 'codex' then d.provider in ('Codex CLI','Codex Desktop')
 when 'gravity' then d.provider='Antigravity' when 'focus' then d.source='browser' when 'prompts' then d.source='browser' else d.source='agent' end
), totals as (
 select s.handle,s.faction,s.title,case when metric='models' then
 (select count(distinct m) from source x cross join lateral unnest(x.models) m where x.handle=s.handle)
 else sum(s.amount)::bigint end as value
 from source s group by s.handle,s.faction,s.title
 having bool_and(approved and not incomplete and not suspicious and zone='UTC' and amount is not null) and sum(amount)>0
), ranking as (
 select *,rank() over(order by value desc) as pos,count(*) over() as n from totals)
 select r.handle,r.faction,r.title,r.value,r.pos,round(100.0*(n-pos+1)/n,1) from ranking r;
$$;
create function public.hall_board(actor uuid,metric text,scope text,period text,term text,offset_rows int)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare
 today date:=(now() at time zone 'UTC')::date; first_day date; prev date; answer jsonb;
begin
 first_day:=case period when 'day' then today when 'week' then date_trunc('week',today::timestamp)::date when 'month' then date_trunc('month',today::timestamp)::date else date '2000-01-01' end;
 prev:=case period when 'day' then first_day-1 when 'week' then first_day-7 when 'month' then (first_day-interval '1 month')::date else first_day end;
 with scores as materialized (select * from tc.competition(actor,metric,scope,first_day,today)),
 prior as (select * from tc.competition(actor,metric,scope,prev,case when period='all' then today-1 else first_day-1 end)),
 filtered as (select s.*,p.place-s.place as change from scores s left join prior p using(handle) where strpos(s.handle,term)>0),
 page as (select * from filtered order by place,handle collate "C" limit 10 offset offset_rows)
 select jsonb_build_object('asOf',now(),'total',(select count(*) from filtered),
 'mine',(select s.place from scores s join public.profiles p using(handle) where p.user_id=actor),
 'rows',coalesce((select jsonb_agg(to_jsonb(r) order by place,handle collate "C") from page r),'[]')) into answer;
 return answer;
end $$;

create function public.hall_sheet(actor uuid,player text,for_card boolean) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare p public.profiles; answer jsonb; today date:=(now() at time zone 'UTC')::date;
begin
 select * into p from tc.visible(actor) where handle=player and (not for_card or card);
 if not found then return null; end if;
 with qualified as (select * from tc.current_days d where d.user_id=p.user_id and d.approved and not d.incomplete and not d.suspicious and d.zone='UTC' and d.day<=today),
 scores as (
 select k as metric,r.score,case when p.ranking then r.place end as place from unnest(p.share) k cross join lateral tc.competition(actor,k,'All',date '2000-01-01',today,case when not p.ranking then p.user_id end) r
 where k in ('tokens','prompts','cost','claude','codex','gravity','models','focus') and r.handle=p.handle
 )
 select jsonb_build_object('handle',p.handle,'faction',p.faction,'title',p.title,'bio',p.bio,
 'metrics',coalesce((select jsonb_agg(s order by metric) from scores s),'[]'),
 'providers',case when 'providers'=any(p.share) then coalesce((select jsonb_agg(q order by provider) from (
 select provider,case when 'tokens'=any(p.share) and source='agent' and bool_and(tokens is not null) then sum(tokens) end as tokens,
 case when 'prompts'=any(p.share) and source='browser' and bool_and(prompts is not null) then sum(prompts) end as prompts
 from qualified group by provider,source) q),'[]') end,
 'heatmap',case when 'heatmap'=any(p.share) then coalesce((select jsonb_agg(distinct today-day) from qualified where day>today-84),'[]') end,
 'achievements',case when 'achievements'=any(p.share) then coalesce((select jsonb_agg(achievement) from public.user_achievements where user_id=p.user_id),'[]') end) into answer;
 return answer;
end $$;
revoke all on function public.hall_board(uuid,text,text,text,text,int),public.hall_sheet(uuid,text,boolean) from public,anon,authenticated;
grant execute on function public.hall_board(uuid,text,text,text,text,int),public.hall_sheet(uuid,text,boolean) to service_role;
-- Expire raw device rows daily as well as enforcing the cutoff at read time.
create extension if not exists pg_cron;
select cron.schedule('tc-retention','7 0 * * *','select tc.expire()');
notify pgrst,'reload schema';
commit;

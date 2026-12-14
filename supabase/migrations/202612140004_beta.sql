begin;
-- No API roles have usage on tc. The test gate is closed outside isolated tests.
create table tc.rank_gate(singleton boolean primary key default true check(singleton), enabled boolean not null default false);
insert into tc.rank_gate default values;
create table tc.adapters(provider text primary key,supported boolean not null,validated boolean not null default false);
insert into tc.adapters(provider,supported) values ('Claude Code',true),('Codex',false),('Codex CLI',true),('Codex Desktop',true),('Antigravity',true),('ChatGPT',true),('Claude',true),('Gemini',true);
create table tc.pair(
 device uuid primary key,owner uuid not null,kind text not null check(kind in('agent','browser')),
 challenge text unique,expires timestamptz not null default now()+interval '10 minutes',pubkey text unique,
 foreign key(owner,device) references public.devices on delete cascade);
alter table public.hall_days add column lineage text check(lineage ~ '^[a-f0-9]{64}$');
create index hall_owner_provider on public.hall_days(user_id,provider,day);
create index hall_expiry on public.hall_days(day);
-- Anonymous handoff rows lack lineage. Use them only when a native feed is absent.
-- Paired feeds are independent. A cloned signing identity writes to the same device.
create or replace view tc.current_days as
 with candidates as (
 select d.*,row_number() over(partition by d.user_id,d.day,d.provider,coalesce(d.lineage,d.device_id::text) order by d.suspicious,d.incomplete,d.tokens desc nulls last,d.prompts desc nulls last,d.device_id) as mirror,a.device is not null as native,
 bool_or(a.device is not null) over(partition by d.user_id,d.day,d.provider) as has_native,
 row_number() over(partition by d.user_id,d.day,d.provider order by (d.zone='UTC') desc,d.suspicious,d.incomplete,d.tokens desc nulls last,d.prompts desc nulls last,d.device_id) as priority
 from public.hall_days d join public.user_preferences u using(user_id)
 left join tc.pair a on d.device_id=a.device and d.user_id=a.owner
 where u.sync_enabled and d.day>=(now() at time zone 'UTC')::date-coalesce(retention_days,30)+1)
 select user_id,device_id,day,provider,zone,source,tokens,prompts,visible,seconds,edits,retries,starts,completions,cost,models,incomplete,suspicious,approved
 from candidates where (native and mirror=1) or (not has_native and priority=1);
create view tc.eligible as
 select d.* from tc.current_days d join tc.adapters a using(provider)
 where a.supported and a.validated and d.zone='UTC';
-- Pairing codes are random one-time values. Only the digest is persisted.
create function public.hall_pair(actor uuid, kind_name text, digest text, key_value text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare new_device uuid; info jsonb;
begin
 if actor is not null then
 delete from public.devices d using tc.pair k where k.owner=actor and d.user_id=actor and k.device=d.device_id and k.pubkey is null and k.expires<now();
 info:=public.hall_write(actor,'register','{}');
 new_device:=(info->>'device')::uuid;
 insert into tc.pair(owner,device,kind,challenge) values(actor,new_device,kind_name,digest);
 else
 update tc.pair set pubkey=key_value,challenge=null where challenge=digest and pubkey is null and expires>now() and kind=kind_name returning device into new_device;
 if not found then raise exception 'expired'; end if;
 end if;
 return jsonb_build_object('device',new_device);
end $$;
create function public.hall_push(key_value text,kind_name text,payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare who uuid;
begin
 select owner into who from tc.pair where device=(payload->>'device')::uuid and pubkey=key_value and kind=kind_name;
 if who is null or exists(select from jsonb_array_elements(payload->'rows') where value->>'source'<>kind_name or value->>'zone'<>'UTC') then raise exception 'device_denied';end if;
 return public.hall_write(who,'push',payload);
end $$;
revoke all on function public.hall_pair(uuid,text,text,text),public.hall_push(text,text,jsonb) from public,anon,authenticated;
grant execute on function public.hall_pair(uuid,text,text,text),public.hall_push(text,text,jsonb) to service_role;
create or replace function public.hall_write(actor uuid, op text, payload jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 today date:=(now() at time zone 'UTC')::date;
 dev uuid; n bigint; prefs public.user_preferences; prior public.hall_batches; other_id uuid; hits int; stamp text;
begin
 if op='push' and not exists(select 1 from public.profiles where user_id=actor) then raise exception 'device_denied'; end if;
 insert into public.profiles(user_id) values(actor) on conflict do nothing;
 perform 1 from public.profiles where user_id=actor for update;
 insert into public.user_preferences(user_id,retention_days) values(actor,30) on conflict do nothing;
 select * into prefs from public.user_preferences where user_id=actor;
 if op not in ('withdraw','revoke','hide') then
 insert into public.hall_limits as l values(actor,now(),1) on conflict(user_id) do update set
 requests=case when l.started<now()-interval '1 minute' then 1 else l.requests+1 end,
 started=case when l.started<now()-interval '1 minute' then now() else l.started end returning requests into hits;
 if hits>40 then raise exception 'rate_limited'; end if;
 end if;
 if op='settings' then
 update public.profiles set handle=payload->>'handle',bio=payload->>'bio',title=payload->>'title',faction=payload->>'faction',
 is_public=(payload->>'public')::boolean,ranking=(payload->>'ranking')::boolean,card=(payload->>'card')::boolean,
 share=array(select jsonb_array_elements_text(payload->'share')) where user_id=actor;
 update public.user_preferences set retention_days=(payload->>'retention')::int where user_id=actor;
 elsif op='hide' then
 update public.profiles set is_public=false,ranking=false,card=false,share='{}' where user_id=actor;
 elsif op='consent' then
 update public.user_preferences set sync_enabled=true where user_id=actor;
 elsif op='withdraw' then
 update public.user_preferences set sync_enabled=false where user_id=actor;
 update public.profiles set ranking=false where user_id=actor;
 delete from public.devices where user_id=actor;
 delete from public.usage_aggregates where user_id=actor;
 elsif op='register' then
 if not prefs.sync_enabled or (select count(*) from public.devices where user_id=actor)>=12 then raise exception 'device_denied'; end if;
 insert into public.devices(user_id) values(actor) returning device_id into dev;
 elsif op='revoke' then
 delete from public.devices where user_id=actor and device_id=(payload->>'device')::uuid;
 elsif op in ('sync','push') then
 dev:=(payload->>'device')::uuid;
 select revision into n from public.devices where user_id=actor and device_id=dev for update;
 if (op='push') is distinct from exists(select from tc.pair where owner=actor and device=dev)
 or n is null or not prefs.sync_enabled or (payload->>'version')::int is distinct from 1 then raise exception 'device_denied'; end if;
 stamp:=md5(payload::text);
 select * into prior from public.hall_batches where user_id=actor and device_id=dev and batch=(payload->>'batch')::uuid;
 if found then
 if prior.fingerprint<>stamp then raise exception 'batch_conflict'; end if;
 return jsonb_build_object('revision',n,'duplicate',true);
 end if;
 if (payload->>'revision')::bigint is distinct from n+1 then raise exception 'revision_conflict';end if;
 if jsonb_array_length(payload->'rows') not between 1 and 5000 then raise exception 'invalid_size';end if;
 insert into public.hall_batches values(actor,dev,(payload->>'batch')::uuid,n+1,stamp);
 delete from public.hall_days where user_id=actor and device_id=dev and ((op='sync' and source in (select value->>'source' from jsonb_array_elements(payload->'rows'))) or
 (op='push' and (day,provider) in (select (value->>'day')::date,value->>'provider' from jsonb_array_elements(payload->'rows'))));
 if exists(select 1 from jsonb_array_elements(payload->'rows') x where (x->>'day')::date>today+1 or (op='push' and (x->>'day')::date>today) or (x->>'zone') not in (select name from pg_catalog.pg_timezone_names)) then raise exception 'invalid_day';end if;
 insert into public.hall_days(user_id,device_id,day,provider,zone,source,tokens,prompts,visible,seconds,edits,retries,starts,completions,cost,models,incomplete,suspicious,lineage)
 select actor,dev,r.day,r.provider,r.zone,r.source,r.tokens,r.prompts,r.visible,r.seconds,r.edits,r.retries,r.starts,r.completions,r.cost,r.models,r.incomplete,
 coalesce(r.prompts>5000 or r.tokens>100000000 or r.seconds>86400 or r.visible>10000000 or r.edits>5000 or r.retries>5000 or r.starts>10000 or r.completions>10000,false),r.lineage
 from jsonb_to_recordset(payload->'rows') r(day date,provider text,zone text,source text,tokens bigint,prompts int,visible bigint,seconds int,edits int,retries int,starts int,completions int,cost bigint,models int[],incomplete boolean,lineage text)
 where r.day>=today-coalesce(prefs.retention_days,30)+1;
 update public.devices set revision=n+1,last_sync=now() where user_id=actor and device_id=dev;
 return jsonb_build_object('revision',n+1,'duplicate',false);
 elsif op in ('block','spam','inflation','abuse','unblock') then
 select user_id into other_id from public.profiles where handle=payload->>'handle' and is_public;
 if op='unblock' then delete from public.hall_actions where user_id=actor and target=other_id and kind='block';
 else insert into public.hall_actions values(actor,other_id,op) on conflict do nothing; end if;
 elsif op<>'account' then raise exception 'invalid_operation';
 end if;
 delete from public.hall_days d using public.user_preferences p where d.user_id=actor and p.user_id=actor and d.day<today-coalesce(p.retention_days,30)+1;
 return jsonb_build_object('device',dev,
 'profile',(select to_jsonb(p)-'user_id' from public.profiles p where user_id=actor),
 'preferences',(select to_jsonb(p)-'user_id' from public.user_preferences p where user_id=actor),
 'devices',coalesce((select jsonb_agg((to_jsonb(d)-'user_id')||jsonb_build_object('connection',(select kind from tc.pair where device=d.device_id))) from public.devices d where user_id=actor),'[]'),
 'days',coalesce((select jsonb_agg((to_jsonb(d)-'user_id'-'lineage')||jsonb_build_object('supported',v.supported,'validated',v.validated) order by day,provider) from public.hall_days d left join tc.adapters v using(provider) where user_id=actor),'[]'),
 'calendar',coalesce((select jsonb_agg(jsonb_build_object('date',day,'source',source,'provider',provider,'tokens',tokens,'prompts',prompts,'models',models,'cost',cost,'incomplete',incomplete or suspicious) order by day,provider,device_id)
 from tc.current_days where user_id=actor and zone='UTC'),'[]'),
 'combined',coalesce((select jsonb_agg(g order by provider) from (
 select source,provider,case when bool_and(tokens is not null) then sum(tokens) end tokens,
 case when bool_and(prompts is not null) then sum(prompts) end prompts,
 case when bool_and(visible is not null) then sum(visible) end visible
 from tc.current_days where user_id=actor group by source,provider) g),'[]'),
 'achievements',coalesce((select jsonb_agg(achievement) from public.user_achievements where user_id=actor),'[]'),
 'actions',coalesce((select jsonb_agg(jsonb_build_object('handle',p.handle,'kind',a.kind)) from public.hall_actions a join public.profiles p on p.user_id=a.target where a.user_id=actor and p.is_public),'[]'));
end $$;
create or replace function tc.competition(actor uuid,metric text,scope text,first_day date,last_day date,personal uuid default null)
returns table(handle text,faction text,title text,score bigint,place bigint,percentile numeric)
language sql stable security definer set search_path='' as $$
with source as (
 select d.*,p.handle,p.faction,p.title,case metric
 when 'tokens' then tokens when 'cost' then cost when 'prompts' then prompts
 when 'claude' then tokens when 'codex' then tokens when 'gravity' then tokens
 when 'focus' then seconds when 'models' then cardinality(models) end as amount
 from tc.eligible d join tc.visible(actor) p using(user_id)
 where ((personal is null and p.ranking) or personal=p.user_id) and metric=any(p.share) and (scope='All' or (d.provider=scope and 'providers'=any(p.share)))
 and (personal is not null or (select enabled from tc.rank_gate)) and d.day between first_day and last_day and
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
create or replace function public.hall_board(actor uuid,metric text,scope text,period text,term text,offset_rows int)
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

create or replace function public.hall_sheet(actor uuid,player text,for_card boolean) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare p public.profiles; answer jsonb; today date:=(now() at time zone 'UTC')::date;
begin
 select * into p from tc.visible(actor) where handle=player and (not for_card or card);
 if not found then return null; end if;
 with qualified as (select * from tc.eligible d where d.user_id=p.user_id and d.approved and not d.incomplete and not d.suspicious and d.zone='UTC' and d.day<=today),
 scores as (
 select k as metric,r.score,case when p.ranking and (select enabled from tc.rank_gate) then r.place end as place from unnest(p.share) k cross join lateral tc.competition(actor,k,'All',date '2000-01-01',today,case when not p.ranking or not (select enabled from tc.rank_gate) then p.user_id end) r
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
notify pgrst,'reload schema';
commit;

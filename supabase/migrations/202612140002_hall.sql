begin;
alter table public.profiles
 add bio text not null default '' check(length(bio)<=140),
 add faction text not null default 'Neutral' check(faction in ('Neutral','Claude','Codex','Gemini','ChatGPT')),
 add title text not null default 'Rookie' check(title in ('Rookie','Bug Bard','Tab Keeper','Night Owl')),
 add ranking boolean not null default false,
 add card boolean not null default false,
 add share text[] not null default '{}' check(share <@ array['tokens','prompts','cost','claude','codex','gravity','models','focus','providers','heatmap','achievements']),
 add suspended boolean not null default false,
 add check(is_public or not (ranking or card));
alter table public.devices add revision bigint not null default 0, add last_sync timestamptz;
create table public.hall_batches(
 user_id uuid,device_id uuid,batch uuid, revision bigint not null, fingerprint text not null,
 primary key(user_id,device_id,batch),foreign key(user_id,device_id) references public.devices on delete cascade);
create table public.hall_days(
 user_id uuid,device_id uuid,day date, provider text check(provider in ('Codex','Codex CLI','Codex Desktop','Claude Code','Antigravity','ChatGPT','Claude','Gemini')),
 zone text not null,source text not null check(source in ('browser','agent')),
 tokens bigint check(tokens between 0 and 100000000000),
 prompts int check(prompts between 0 and 1000000),
 visible bigint check(visible between 1 and 100000000),
 seconds int check(seconds between 1 and 100800),
 edits int check(edits between 1 and 1000000), retries int check(retries between 1 and 1000000),
 starts int check(starts between 1 and 1000000), completions int check(completions between 1 and 1000000),
 cost bigint check(cost between 0 and 1000000000000),
 models int[] not null check(cardinality(models)<=64 and 0<all(models) and 64>=all(models)),
 incomplete boolean not null, suspicious boolean not null, approved boolean not null default false,
 primary key(user_id,device_id,day,provider),foreign key(user_id,device_id) references public.devices on delete cascade,
 check((source='browser')=(provider in ('ChatGPT','Claude','Gemini'))),
 check(case source when 'agent' then visible is null and seconds is null and edits is null and retries is null and starts is null and completions is null else tokens is null and cost is null end));
create table public.hall_actions(user_id uuid references public.profiles on delete cascade,target uuid references public.profiles on delete cascade,
 kind text check(kind in ('block','spam','inflation','abuse')),primary key(user_id,target,kind),check(target<>user_id));
create table public.hall_limits(user_id uuid primary key references public.profiles on delete cascade, started timestamptz not null, requests int not null);
do $$
declare t text;
begin
 foreach t in array array['hall_batches','hall_days','hall_actions','hall_limits'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from public,anon,authenticated,service_role',t);
 execute format('grant select on public.%I to authenticated',t);
 execute format('create policy own on public.%I for select to authenticated using ((select auth.uid())=user_id)',t);
 end loop;
end $$;
-- Private schema helpers do not belong in the Data API.
create schema tc;
revoke all on schema tc from public,anon,authenticated;
create function tc.expire() returns void language sql security definer set search_path='' as $$
 delete from public.hall_days d using public.user_preferences p where p.user_id=d.user_id and d.day < (now() at time zone 'UTC')::date-coalesce(p.retention_days,30)+1;
$$;
-- Choose one authoritative whole row for overlapping device imports.
create view tc.current_days as
select distinct on(d.user_id,d.day,d.provider) d.*
from public.hall_days d join public.user_preferences u using(user_id)
where u.sync_enabled and d.day>=(now() at time zone 'UTC')::date-coalesce(retention_days,30)+1
order by d.user_id,d.day,d.provider,d.suspicious,d.incomplete,d.tokens desc nulls last,d.prompts desc nulls last,d.device_id;

-- All mutations for an account serialize on its profile. Caller is the trusted HQ route only.
create function public.hall_write(actor uuid, op text, payload jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 today date:=(now() at time zone 'UTC')::date;
 dev uuid; n bigint; prefs public.user_preferences; prior public.hall_batches; other_id uuid; hits int; stamp text;
begin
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
 elsif op='sync' then
 dev:=(payload->>'device')::uuid;
 select revision into n from public.devices where user_id=actor and device_id=dev for update;
 if n is null or not prefs.sync_enabled or (payload->>'version')::int is distinct from 1 then raise exception 'device_denied'; end if;
 stamp:=md5(payload::text);
 select * into prior from public.hall_batches where user_id=actor and device_id=dev and batch=(payload->>'batch')::uuid;
 if found then
 if prior.fingerprint<>stamp then raise exception 'batch_conflict'; end if;
 return jsonb_build_object('revision',n,'duplicate',true);
 end if;
 if (payload->>'revision')::bigint is distinct from n+1 then raise exception 'revision_conflict';end if;
 if jsonb_array_length(payload->'rows') not between 1 and 5000 then raise exception 'invalid_size';end if;
 insert into public.hall_batches values(actor,dev,(payload->>'batch')::uuid,n+1,stamp);
 delete from public.hall_days where user_id=actor and device_id=dev and source in (select value->>'source' from jsonb_array_elements(payload->'rows'));
 if exists(select 1 from jsonb_array_elements(payload->'rows') x where (x->>'day')::date>today+1 or not exists(select from pg_catalog.pg_timezone_names where name=x->>'zone')) then raise exception 'invalid_day';end if;
 insert into public.hall_days(user_id,device_id,day,provider,zone,source,tokens,prompts,visible,seconds,edits,retries,starts,completions,cost,models,incomplete,suspicious)
 select actor,dev,r.day,r.provider,r.zone,r.source,r.tokens,r.prompts,r.visible,r.seconds,r.edits,r.retries,r.starts,r.completions,r.cost,r.models,r.incomplete,
 coalesce(r.prompts>5000 or r.tokens>100000000 or r.seconds>86400 or r.visible>10000000 or r.edits>5000 or r.retries>5000 or r.starts>10000 or r.completions>10000,false)
 from jsonb_to_recordset(payload->'rows') r(day date,provider text,zone text,source text,tokens bigint,prompts int,visible bigint,seconds int,edits int,retries int,starts int,completions int,cost bigint,models int[],incomplete boolean)
 where r.day>=today-coalesce(prefs.retention_days,30)+1;
 update public.devices set revision=n+1,last_sync=now() where user_id=actor and device_id=dev;
 return jsonb_build_object('revision',n+1,'duplicate',false);
 elsif op in ('block','spam','inflation','abuse','unblock') then
 select user_id into other_id from public.profiles where handle=payload->>'handle' and is_public;
 if op='unblock' then delete from public.hall_actions where user_id=actor and target=other_id and kind='block';
 else insert into public.hall_actions values(actor,other_id,op) on conflict do nothing; end if;
 elsif op<>'account' then raise exception 'invalid_operation';
 end if;
 perform tc.expire();
 return jsonb_build_object('device',dev,
 'profile',(select to_jsonb(p)-'user_id' from public.profiles p where user_id=actor),
 'preferences',(select to_jsonb(p)-'user_id' from public.user_preferences p where user_id=actor),
 'devices',coalesce((select jsonb_agg(to_jsonb(d)-'user_id') from public.devices d where user_id=actor),'[]'),
 'days',coalesce((select jsonb_agg(to_jsonb(d)-'user_id' order by day,provider) from public.hall_days d where user_id=actor),'[]'),
 'combined',coalesce((select jsonb_agg(g order by provider) from (
 select source,provider,case when bool_and(tokens is not null) then sum(tokens) end tokens,
 case when bool_and(prompts is not null) then sum(prompts) end prompts,
 case when bool_and(visible is not null) then sum(visible) end visible
 from tc.current_days where user_id=actor group by source,provider) g),'[]'),
 'actions',coalesce((select jsonb_agg(jsonb_build_object('handle',p.handle,'kind',a.kind)) from public.hall_actions a join public.profiles p on p.user_id=a.target where a.user_id=actor and p.is_public),'[]'));
end $$;
revoke all on function public.hall_write(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.hall_write(uuid,text,jsonb) to service_role;
commit;

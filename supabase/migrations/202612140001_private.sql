-- Staging foundation. No public projections or direct aggregate writes.
begin;
create table public.profiles (
 user_id uuid primary key references auth.users on delete cascade,
 handle text unique check(handle ~ '^[a-z0-9_]{3,24}$'),
 is_public boolean not null default false
);
create table public.user_preferences (
 user_id uuid primary key references public.profiles on delete cascade,
 sync_enabled boolean not null default false,
 retention_days int check(retention_days between 1 and 3650)
);
create table public.devices (
 user_id uuid references public.profiles on delete cascade,
 device_id uuid default gen_random_uuid(), primary key(user_id,device_id)
);
create table public.provider_connections (
 user_id uuid references public.profiles on delete cascade,
 provider text, enabled boolean not null default false, primary key(user_id,provider)
);
create table public.usage_aggregates (
 user_id uuid references public.profiles on delete cascade,
 day date, provider text, zone text not null,
 prompts bigint check(prompts>=0), sessions bigint check(sessions>=0),
 primary key(user_id,day,provider)
);
create table public.provider_metrics (
 user_id uuid, day date, provider text, model text,
 input_tokens bigint check(input_tokens>=0), output_tokens bigint check(output_tokens>=0),
 cached bigint check(cached>=0 and cached<=input_tokens),
 reasoning bigint check(reasoning>=0 and reasoning<=output_tokens),
 primary key(user_id,day,provider,model),
 foreign key(user_id,day,provider) references public.usage_aggregates on delete cascade
);
create table public.environmental_factors (version text primary key, methodology jsonb not null);
create table public.achievements (id text primary key, name text not null);
create table public.cosmetics (id text primary key, name text not null);
create table public.seasons (id text primary key, starts date not null, ends date not null check(ends>=starts));
create table public.user_achievements (
 user_id uuid references public.profiles on delete cascade, achievement text references public.achievements,
 earned_at timestamptz default now(), primary key(user_id,achievement)
);
create table public.pets (
 user_id uuid primary key references public.profiles on delete cascade, name text not null default 'Mochi'
);
create table public.user_inventory (
 user_id uuid references public.profiles on delete cascade, cosmetic text references public.cosmetics,
 primary key(user_id,cosmetic)
);
create table public.friendships (
 user_id uuid references public.profiles on delete cascade, friend_id uuid references public.profiles on delete cascade,
 accepted boolean not null default false, primary key(user_id,friend_id), check(user_id<>friend_id)
);
create table public.leaderboard_entries (
 user_id uuid references public.profiles on delete cascade, season text references public.seasons,
 category text, score bigint not null check(score>=0), primary key(user_id,season,category)
);
do $$
declare t text;
begin
 foreach t in array array['profiles','devices','provider_connections','usage_aggregates','provider_metrics','leaderboard_entries','user_achievements','pets','friendships','user_preferences','user_inventory','achievements','cosmetics','seasons','environmental_factors'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from public, anon, authenticated',t);
 execute format('grant select on public.%I to authenticated',t);
 if t in ('achievements','cosmetics','seasons','environmental_factors') then
 execute format('create policy catalog on public.%I for select to authenticated using (true)',t);
 else
 execute format('create policy own on public.%I for select to authenticated using ((select auth.uid()) = user_id)',t);
 end if;
 end loop;
end $$;
commit;

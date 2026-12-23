create table if not exists private.samples (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  ask text not null check (length(ask) between 1 and 4000),
  answer text not null check (length(answer) between 1 and 4000),
  model text not null default '' check (length(model) <= 80),
  language text not null default 'en' check (language in ('en', 'ar')),
  vote smallint not null default 0 check (vote between -1 and 1),
  at timestamptz not null default now()
);
create index if not exists samples_user on private.samples (user_id, at desc);
alter table private.samples enable row level security;

create or replace function private.settings() returns jsonb
language sql stable security definer set search_path = '' as $$
  select '{"trade": true, "explore": true, "themes": true, "passes": false, "edge": "", "tradeName": "", "jarvisName": "", "guide": "", "learning": true, "jarvis": true, "auto": true}'::jsonb || (select config from private.app_status where id = 1)
$$;

create or replace function public.share_samples(p_items jsonb) returns int
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); done int;
begin
  if me is null then raise exception 'SIGNED_OUT' using errcode = '42501'; end if;
  if not exists (select 1 from private.members where id = me and age_group = 'a18' and not blocked) then raise exception 'ADULTS_ONLY' using errcode = '42501'; end if;
  if not (private.settings() ->> 'learning')::boolean then raise exception 'SWITCHED_OFF'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 20 then raise exception 'BAD_USAGE'; end if;
  if (select count(*) from private.samples where user_id = me and at > now() - interval '1 day') > 200 then raise exception 'SHARE_LIMIT'; end if;
  insert into private.samples (user_id, ask, answer, model, language, vote)
    select me, left(x.ask, 4000), left(x.answer, 4000), left(coalesce(x.model, ''), 80), case when x.language = 'ar' then 'ar' else 'en' end, greatest(-1, least(1, coalesce(x.vote, 0)))
    from jsonb_to_recordset(p_items) as x(ask text, answer text, model text, language text, vote int)
    where length(coalesce(x.ask, '')) > 0 and length(coalesce(x.answer, '')) > 0;
  get diagnostics done = row_count;
  return done;
end $$;

create or replace function public.stop_sharing() returns int
language plpgsql security definer set search_path = '' as $$
declare done int;
begin
  if auth.uid() is null then raise exception 'SIGNED_OUT' using errcode = '42501'; end if;
  delete from private.samples where user_id = auth.uid();
  get diagnostics done = row_count;
  return done;
end $$;

create or replace function public.admin_samples(p_from bigint default 0) returns json
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_admin();
  return json_build_object('total', (select count(*) from private.samples), 'people', (select count(distinct user_id) from private.samples), 'good', (select count(*) from private.samples where vote = 1), 'bad', (select count(*) from private.samples where vote = -1),
    'rows', (select coalesce(json_agg(r order by r.id), '[]') from (select id, ask, answer, model, language, vote from private.samples where id > p_from order by id limit 500) r));
end $$;

create or replace function public.admin_config(p_config jsonb default null) returns json
language plpgsql security definer set search_path = '' as $$
declare c jsonb;
begin
  perform private.require_admin();
  if p_config is not null then
    if jsonb_typeof(p_config) <> 'object' then raise exception 'BAD_CONFIG'; end if;
    select coalesce(jsonb_object_agg(key, value), '{}') into c from jsonb_each(p_config) where
      (key in ('trade', 'explore', 'themes', 'passes', 'learning', 'jarvis', 'auto') and jsonb_typeof(value) = 'boolean') or (key in ('edge', 'tradeName', 'jarvisName') and jsonb_typeof(value) = 'string' and length(value #>> '{}') <= 40) or (key = 'guide' and jsonb_typeof(value) = 'string' and length(value #>> '{}') <= 6000);
    update private.app_status set config = config || c, updated_at = now() where id = 1;
    insert into private.admin_log (admin, action, detail) values (auth.uid(), 'config', c - 'guide');
  end if;
  return json_build_object('config', private.settings(), 'online', (select online from private.app_status where id = 1), 'locked', (select require_code from private.app_status where id = 1), 'en', (select message_en from private.app_status where id = 1), 'ar', (select message_ar from private.app_status where id = 1));
end $$;

revoke execute on function public.share_samples(jsonb), public.stop_sharing(), public.admin_samples(bigint) from public, anon, authenticated;
grant execute on function public.share_samples(jsonb), public.stop_sharing(), public.admin_samples(bigint) to authenticated;
revoke execute on function private.settings() from public, anon, authenticated;

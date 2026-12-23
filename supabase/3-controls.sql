alter table private.app_status add column if not exists config jsonb not null default '{}';
alter table private.app_status drop constraint if exists config_size;
alter table private.app_status add constraint config_size check (length(config::text) <= 12000);
alter table private.codes alter column passes set default 2;

create or replace function private.settings() returns jsonb
language sql stable security definer set search_path = '' as $$
  select '{"trade": true, "explore": true, "themes": true, "passes": false, "edge": "", "tradeName": "", "guide": ""}'::jsonb || (select config from private.app_status where id = 1)
$$;

create or replace function public.access(p_device text) returns json
language plpgsql stable security definer set search_path = '' as $$
declare k text := private.key(p_device); s record; st record; ban record; stopped boolean := false; cfg jsonb := private.settings(); live boolean;
begin
  select * into st from private.app_status where id = 1;
  select seat.expires_at, c.id, c.revoked into s from private.seats seat join private.codes c on c.id = seat.code_id where seat.device = k;
  select reason, until into ban from private.bans where device = k and until > now() order by until desc limit 1;
  if auth.uid() is not null then select blocked into stopped from private.members where id = auth.uid(); end if;
  live := s.id is not null and not s.revoked and s.expires_at > now();
  return json_build_object('online', st.online, 'en', st.message_en, 'ar', st.message_ar, 'locked', st.require_code,
    'code', live, 'expired', s.id is not null and not live, 'until', s.expires_at,
    'admin', private.is_admin(), 'blocked', coalesce(stopped, false), 'config', cfg,
    'ban', case when ban.until is null then null else json_build_object('reason', ban.reason, 'until', ban.until) end,
    'passes', case when not live or not (cfg ->> 'passes')::boolean then '[]'::json else (select coalesce(json_agg(json_build_object('code', p.code, 'used', exists (select 1 from private.seats x where x.code_id = p.id)) order by p.id), '[]') from private.codes p where p.parent = s.id and not p.revoked) end);
end $$;

create or replace function public.admin_config(p_config jsonb default null) returns json
language plpgsql security definer set search_path = '' as $$
declare c jsonb;
begin
  perform private.require_admin();
  if p_config is not null then
    if jsonb_typeof(p_config) <> 'object' then raise exception 'BAD_CONFIG'; end if;
    select coalesce(jsonb_object_agg(key, value), '{}') into c from jsonb_each(p_config) where
      (key in ('trade', 'explore', 'themes', 'passes') and jsonb_typeof(value) = 'boolean') or (key in ('edge', 'tradeName') and jsonb_typeof(value) = 'string' and length(value #>> '{}') <= 40) or (key = 'guide' and jsonb_typeof(value) = 'string' and length(value #>> '{}') <= 6000);
    update private.app_status set config = config || c, updated_at = now() where id = 1;
    insert into private.admin_log (admin, action, detail) values (auth.uid(), 'config', c - 'guide');
  end if;
  return json_build_object('config', private.settings(), 'online', (select online from private.app_status where id = 1), 'locked', (select require_code from private.app_status where id = 1), 'en', (select message_en from private.app_status where id = 1), 'ar', (select message_ar from private.app_status where id = 1));
end $$;

revoke execute on all functions in schema private from public, anon, authenticated;
revoke execute on function public.admin_config(jsonb) from public, anon, authenticated;
grant execute on function public.admin_config(jsonb) to authenticated;

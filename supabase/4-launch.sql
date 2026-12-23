create table if not exists private.discounts (
  id bigint generated always as identity primary key,
  code text not null unique,
  percent int not null check (percent between 1 and 100),
  max_uses int not null default 1 check (max_uses between 1 and 100000),
  used int not null default 0,
  ends_at timestamptz not null,
  revoked boolean not null default false,
  created_at timestamptz not null default now()
);
alter table private.discounts enable row level security;

create or replace function public.admin_discounts() returns json
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_admin();
  return (select coalesce(json_agg(d), '[]') from (select * from private.discounts order by id desc limit 200) d);
end $$;

create or replace function public.admin_make_discount(p_code text, p_percent int, p_uses int, p_days int) returns text
language plpgsql security definer set search_path = '' as $$
declare c text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9-]', '', 'g'));
begin
  perform private.require_admin();
  if c = '' then c := replace(private.new_code(), 'ALT-', 'OFF-'); end if;
  if length(c) not between 4 and 40 then raise exception 'BAD_DISCOUNT'; end if;
  if exists (select 1 from private.discounts where code = c) then raise exception 'DISCOUNT_TAKEN'; end if;
  insert into private.discounts (code, percent, max_uses, ends_at) values (c, greatest(1, least(p_percent, 100)), greatest(1, least(p_uses, 100000)), now() + make_interval(days => greatest(1, least(p_days, 3650))));
  insert into private.admin_log (admin, action, detail) values (auth.uid(), 'discount', jsonb_build_object('code', c, 'percent', p_percent));
  return c;
end $$;

create or replace function public.admin_change_discount(p_id bigint, p_revoked boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_admin();
  update private.discounts set revoked = p_revoked where id = p_id;
end $$;

create or replace function public.access(p_device text) returns json
language plpgsql stable security definer set search_path = '' as $$
declare k text := private.key(p_device); s record; st record; ban record; stopped boolean := false; cfg jsonb := private.settings(); live boolean;
begin
  select * into st from private.app_status where id = 1;
  select seat.expires_at, c.id, c.revoked into s from private.seats seat join private.codes c on c.id = seat.code_id where seat.device = k;
  select reason, until into ban from private.bans where device = k and until > now() order by until desc limit 1;
  if auth.uid() is not null then select blocked into stopped from private.members where id = auth.uid(); end if;
  live := s.id is not null and not s.revoked and s.expires_at > now();
  return json_build_object('online', st.online, 'en', st.message_en, 'ar', st.message_ar, 'locked', st.require_code and exists (select 1 from private.admins),
    'code', live, 'expired', s.id is not null and not live, 'until', s.expires_at,
    'admin', private.is_admin(), 'blocked', coalesce(stopped, false), 'config', cfg,
    'ban', case when ban.until is null then null else json_build_object('reason', ban.reason, 'until', ban.until) end,
    'passes', case when not live or not (cfg ->> 'passes')::boolean then '[]'::json else (select coalesce(json_agg(json_build_object('code', p.code, 'used', exists (select 1 from private.seats x where x.code_id = p.id)) order by p.id), '[]') from private.codes p where p.parent = s.id and not p.revoked) end);
end $$;

revoke execute on function public.admin_discounts(), public.admin_make_discount(text, int, int, int), public.admin_change_discount(bigint, boolean) from public, anon, authenticated;
grant execute on function public.admin_discounts(), public.admin_make_discount(text, int, int, int), public.admin_change_discount(bigint, boolean) to authenticated;

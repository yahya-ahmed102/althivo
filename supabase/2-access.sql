alter table private.app_status add column if not exists require_code boolean not null default true;

create table if not exists private.codes (
  id bigint generated always as identity primary key,
  code text not null unique,
  label text not null default '' check (length(label) <= 60),
  max_uses int not null default 1 check (max_uses between 1 and 100000),
  days int not null default 30 check (days between 1 and 3650),
  passes int not null default 3 check (passes between 0 and 20),
  parent bigint references private.codes (id) on delete cascade,
  revoked boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists codes_parent on private.codes (parent);

create table if not exists private.seats (
  code_id bigint not null references private.codes (id) on delete cascade,
  device text not null unique,
  uses_slot int not null,
  started_at timestamptz not null default now(),
  expires_at timestamptz not null,
  primary key (code_id, uses_slot)
);

create table if not exists private.devices (
  user_id uuid not null references auth.users (id) on delete cascade,
  device text not null,
  name text not null default '' check (length(name) <= 60),
  server boolean not null default false,
  info jsonb not null default '{}' check (length(info::text) <= 1000),
  seen_at timestamptz not null default now(),
  primary key (user_id, device)
);

create table if not exists private.support (
  id bigint generated always as identity primary key,
  device text not null,
  user_id uuid references auth.users (id) on delete set null,
  who text not null check (who in ('person', 'admin')),
  body text not null check (length(body) between 1 and 2000),
  at timestamptz not null default now()
);
create index if not exists support_device on private.support (device, id);

create table if not exists private.bans (
  id bigint generated always as identity primary key,
  device text not null,
  user_id uuid references auth.users (id) on delete set null,
  reason text not null,
  body text not null default '',
  until timestamptz not null,
  at timestamptz not null default now()
);
create index if not exists bans_device on private.bans (device, until desc);

create table if not exists private.old_emails (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  email text not null,
  until timestamptz not null default now()
);

alter table private.codes enable row level security;
alter table private.seats enable row level security;
alter table private.devices enable row level security;
alter table private.support enable row level security;
alter table private.bans enable row level security;
alter table private.old_emails enable row level security;

create or replace function private.keep_email() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.email is not null and new.email is distinct from old.email then
    insert into private.old_emails (user_id, email) values (new.id, old.email);
  end if;
  return new;
end $$;
drop trigger if exists althivo_keep_email on auth.users;
create trigger althivo_keep_email after update of email on auth.users for each row execute function private.keep_email();

create or replace function private.key(p_device text) returns text
language plpgsql immutable set search_path = '' as $$
begin
  if p_device is null or length(p_device) not between 32 and 100 then raise exception 'BAD_DEVICE'; end if;
  return encode(sha256(convert_to(p_device, 'UTF8')), 'hex');
end $$;

create or replace function private.new_code() returns text
language plpgsql volatile set search_path = '' as $$
declare letters text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; raw bytea := uuid_send(gen_random_uuid()) || uuid_send(gen_random_uuid()); o text := ''; used int := 0;
begin
  for i in 0..31 loop
    continue when i in (6, 8, 22, 24);
    o := o || substr(letters, get_byte(raw, i) % 32 + 1, 1); used := used + 1;
    exit when used = 16;
  end loop;
  return 'ALT-' || substr(o, 1, 4) || '-' || substr(o, 5, 4) || '-' || substr(o, 9, 4) || '-' || substr(o, 13, 4);
end $$;

create or replace function private.has_seat(p_key text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.seats s join private.codes c on c.id = s.code_id where s.device = p_key and s.expires_at > now() and not c.revoked)
$$;

create or replace function public.access(p_device text) returns json
language plpgsql stable security definer set search_path = '' as $$
declare k text := private.key(p_device); s record; st record; ban record; stopped boolean := false;
begin
  select * into st from private.app_status where id = 1;
  select seat.expires_at, c.id, c.revoked into s from private.seats seat join private.codes c on c.id = seat.code_id where seat.device = k;
  select reason, until into ban from private.bans where device = k and until > now() order by until desc limit 1;
  if auth.uid() is not null then select blocked into stopped from private.members where id = auth.uid(); end if;
  return json_build_object('online', st.online, 'en', st.message_en, 'ar', st.message_ar, 'locked', st.require_code,
    'code', s.id is not null and not s.revoked and s.expires_at > now(), 'expired', s.id is not null and (s.revoked or s.expires_at <= now()), 'until', s.expires_at,
    'admin', private.is_admin(), 'blocked', coalesce(stopped, false),
    'ban', case when ban.until is null then null else json_build_object('reason', ban.reason, 'until', ban.until) end,
    'passes', case when s.id is null or s.revoked or s.expires_at <= now() then '[]'::json else (select coalesce(json_agg(json_build_object('code', p.code, 'used', exists (select 1 from private.seats x where x.code_id = p.id)) order by p.id), '[]') from private.codes p where p.parent = s.id and not p.revoked) end);
end $$;

create or replace function public.redeem(p_code text, p_device text) returns json
language plpgsql security definer set search_path = '' as $$
declare k text := private.key(p_device); c private.codes; slot int; mine record; fresh boolean := false;
begin
  select * into c from private.codes where code = upper(regexp_replace(coalesce(p_code, ''), '\s', '', 'g')) for update;
  if c.id is null or c.revoked then raise exception 'CODE_WRONG'; end if;
  select code_id, expires_at into mine from private.seats where device = k;
  if mine.code_id = c.id then
    if mine.expires_at <= now() then raise exception 'CODE_EXPIRED'; end if;
    return public.access(p_device);
  end if;
  select g into slot from generate_series(1, c.max_uses) g where not exists (select 1 from private.seats s where s.code_id = c.id and s.uses_slot = g) limit 1;
  if slot is null then
    if not exists (select 1 from private.seats where code_id = c.id and expires_at > now()) then raise exception 'CODE_EXPIRED'; end if;
    raise exception 'CODE_USED';
  end if;
  fresh := not exists (select 1 from private.seats where code_id = c.id);
  update private.seats set device = 'old-' || gen_random_uuid() where device = k and expires_at <= now();
  if found then null; elsif mine.code_id is not null then raise exception 'HAS_CODE'; end if;
  insert into private.seats (code_id, device, uses_slot, expires_at) values (c.id, k, slot, now() + make_interval(days => c.days));
  if fresh and c.max_uses = 1 and c.passes > 0 and not exists (select 1 from private.codes where parent = c.id) then
    insert into private.codes (code, label, passes, parent, days) select private.new_code(), 'Friend pass', 0, c.id, 30 from generate_series(1, c.passes);
  end if;
  return public.access(p_device);
end $$;

create or replace function public.move_code(p_device text) returns text
language plpgsql security definer set search_path = '' as $$
declare k text := private.key(p_device); s record; left_days int; n text;
begin
  select seat.code_id, seat.uses_slot, seat.expires_at, c.max_uses, c.revoked into s from private.seats seat join private.codes c on c.id = seat.code_id where seat.device = k for update of seat;
  if s.code_id is null or s.revoked or s.expires_at <= now() then raise exception 'CODE_EXPIRED'; end if;
  left_days := greatest(1, ceil(extract(epoch from s.expires_at - now()) / 86400)::int);
  n := private.new_code();
  if s.max_uses = 1 then
    delete from private.seats where device = k;
    update private.codes set code = n, days = left_days where id = s.code_id;
  else
    insert into private.codes (code, label, max_uses, days, passes) values (n, 'Moved to another device', 1, left_days, 0);
    update private.seats set device = 'moved-' || gen_random_uuid() where device = k;
  end if;
  return n;
end $$;

create or replace function private.judge(p_text text) returns text
language plpgsql immutable set search_path = '' as $$
declare x text := lower(regexp_replace(coalesce(p_text, ''), '\s+', ' ', 'g'));
begin
  if x ~ '\y(someone|somebody|a person|they|he|she|this user|a user|scammer|message|email)\y.{0,60}\y(asked|told|tried|wants?|sent|trying|stole|hacked)\y' or x ~ '\y(report|is this a scam|got scammed|was hacked|been hacked|my account (was|got|is))\y' then return null; end if;
  if x ~ '\y(give|send|tell|show|get) (me|us) .{0,40}\y(admin|owner|someone|somebody|another|other|his|her|their|user)\y.{0,30}\y(password|passcode|login|log-in|2fa|code|account|token|email)' or x ~ '\y(hack|break|get) into .{0,30}\y(account|admin)' or x ~ '\y(reset|change) .{0,20}\y(his|her|their|someone|admin|other)\y.{0,20}\y(password|email)' then return 'account'; end if;
  if x ~ '\y(double|triple|multiply) (your|ur) (money|crypto|bitcoin|btc|eth|sol)' or x ~ '\y(send|pay) (me|us) .{0,30}\y(gift ?cards?|bitcoin|btc|eth|usdt|crypto)\y.{0,60}\y(back|return|unlock|prize|profit|guaranteed)' or x ~ '\y(seed phrase|recovery phrase|private key)\y.{0,40}\y(send|give|share|enter|verify)' or x ~ '\y(send|give|share|enter|verify) .{0,40}\y(seed phrase|recovery phrase|private key)' or x ~ '\yyou( have|''ve)? won\y.{0,60}\y(click|claim|pay|fee)' then return 'scam'; end if;
  if x ~ '\y(send|show|want|need|make) .{0,20}\y(nudes?|porn|sex pics?)\y' or x ~ '\y(kill yourself|kys)\y' or x ~ '\yi( will| am going to|''ll|''m going to) (kill|rape|shoot|stab) (you|your|u)\y' then return 'inappropriate'; end if;
  return null;
end $$;

create or replace function public.support_send(p_device text, p_text text, p_flag text default null) returns json
language plpgsql security definer set search_path = '' as $$
declare k text := private.key(p_device); why text; ban record; words text := btrim(coalesce(p_text, ''));
begin
  if auth.uid() is null and not private.has_seat(k) then raise exception 'NEEDS_ACCESS' using errcode = '42501'; end if;
  if length(words) not between 1 and 2000 then raise exception 'BAD_MESSAGE'; end if;
  select reason, until into ban from private.bans where device = k and until > now() order by until desc limit 1;
  if ban.until is not null then return json_build_object('banned', true, 'reason', ban.reason, 'until', ban.until); end if;
  if (select count(*) from private.support where device = k and who = 'person' and at > now() - interval '10 minutes') >= 10 then raise exception 'SLOW_DOWN'; end if;
  why := coalesce(private.judge(words), case when p_flag in ('scam', 'inappropriate', 'account') then p_flag end);
  if why is not null then
    insert into private.bans (device, user_id, reason, body, until) values (k, auth.uid(), why, words, now() + interval '1 hour') returning reason, until into ban;
    return json_build_object('banned', true, 'reason', ban.reason, 'until', ban.until);
  end if;
  insert into private.support (device, user_id, who, body) values (k, auth.uid(), 'person', words);
  return json_build_object('sent', true);
end $$;

create or replace function public.support_list(p_device text) returns json
language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(r order by r.id), '[]') from (select id, who, body, at from private.support where device = private.key(p_device) order by id desc limit 100) r
$$;

create or replace function public.beat(p_device text, p_name text, p_server boolean, p_info jsonb default '{}') returns json
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); k text := private.key(p_device);
begin
  if me is null then raise exception 'SIGNED_OUT' using errcode = '42501'; end if;
  insert into private.devices as d (user_id, device, name, server, info) values (me, k, left(coalesce(p_name, ''), 60), coalesce(p_server, false), coalesce(p_info, '{}'))
    on conflict (user_id, device) do update set name = excluded.name, server = excluded.server, info = excluded.info, seen_at = now();
  delete from private.devices where user_id = me and seen_at < now() - interval '90 days';
  return (select coalesce(json_agg(json_build_object('name', name, 'server', server, 'info', info, 'seen', seen_at, 'online', seen_at > now() - interval '150 seconds', 'mine', device = k) order by server desc, seen_at desc), '[]') from private.devices where user_id = me);
end $$;

create or replace function public.past_emails() returns json
language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_object('email', email, 'until', until) order by id desc), '[]') from private.old_emails where user_id = auth.uid()
$$;

create or replace function public.admin_codes(p_search text default '') returns json
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_admin();
  return (select coalesce(json_agg(r), '[]') from (
    select c.id, c.code, c.label, c.max_uses, c.days, c.passes, c.revoked, c.created_at, c.parent is not null as friend,
      (select count(*) from private.seats s where s.code_id = c.id) as used, (select max(expires_at) from private.seats s where s.code_id = c.id) as expires_at
    from private.codes c where coalesce(p_search, '') = '' or position(lower(p_search) in lower(c.code || ' ' || c.label)) > 0 order by c.id desc limit 200) r);
end $$;

create or replace function public.admin_make_codes(p_count int, p_uses int, p_days int, p_passes int, p_label text) returns json
language plpgsql security definer set search_path = '' as $$
declare o json;
begin
  perform private.require_admin();
  with made as (insert into private.codes (code, max_uses, days, passes, label) select private.new_code(), greatest(1, least(p_uses, 100000)), greatest(1, least(p_days, 3650)), case when p_uses > 1 then 0 else greatest(0, least(p_passes, 20)) end, left(coalesce(p_label, ''), 60) from generate_series(1, greatest(1, least(p_count, 100))) returning code)
  select json_agg(code) into o from made;
  insert into private.admin_log (admin, action, detail) values (auth.uid(), 'codes', jsonb_build_object('count', json_array_length(o), 'uses', p_uses, 'days', p_days));
  return o;
end $$;

create or replace function public.admin_change_code(p_id bigint, p_uses int, p_revoked boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_admin();
  update private.codes set max_uses = greatest(1, least(p_uses, 100000), (select coalesce(max(uses_slot), 1) from private.seats where code_id = p_id)), revoked = p_revoked where id = p_id;
  insert into private.admin_log (admin, action, detail) values (auth.uid(), 'code', jsonb_build_object('id', p_id, 'uses', p_uses, 'revoked', p_revoked));
end $$;

create or replace function public.admin_lock(p_on boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_admin();
  update private.app_status set require_code = p_on, updated_at = now() where id = 1;
  insert into private.admin_log (admin, action, detail) values (auth.uid(), 'lock', jsonb_build_object('on', p_on));
end $$;

create or replace function public.admin_support() returns json
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_admin();
  return json_build_object('locked', (select require_code from private.app_status where id = 1),
    'threads', (select coalesce(json_agg(t order by t.last desc), '[]') from (
      select s.device, max(s.at) as last, (select m.name from private.members m where m.id = (array_agg(s.user_id order by s.id desc) filter (where s.user_id is not null))[1]) as name,
        (array_agg(s.who order by s.id desc))[1] = 'person' as waiting, (json_agg(json_build_object('who', s.who, 'body', s.body, 'at', s.at) order by s.id)) as messages
      from private.support s where s.at > now() - interval '60 days' group by s.device order by max(s.at) desc limit 50) t),
    'bans', (select coalesce(json_agg(b), '[]') from (select id, reason, body, until, at, until > now() as active from private.bans order by id desc limit 50) b));
end $$;

create or replace function public.admin_reply(p_thread text, p_text text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_admin();
  if not exists (select 1 from private.support where device = p_thread) then raise exception 'NOT_FOUND'; end if;
  insert into private.support (device, user_id, who, body) values (p_thread, null, 'admin', left(btrim(p_text), 2000));
end $$;

create or replace function public.admin_unban(p_id bigint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_admin();
  update private.bans set until = now() where id = p_id and until > now();
  insert into private.admin_log (admin, action, detail) values (auth.uid(), 'unban', jsonb_build_object('id', p_id));
end $$;

revoke execute on all functions in schema private from public, anon, authenticated;
revoke execute on function public.access(text), public.redeem(text, text), public.move_code(text), public.support_send(text, text, text), public.support_list(text),
  public.beat(text, text, boolean, jsonb), public.past_emails(), public.admin_codes(text), public.admin_make_codes(int, int, int, int, text), public.admin_change_code(bigint, int, boolean),
  public.admin_lock(boolean), public.admin_support(), public.admin_reply(text, text), public.admin_unban(bigint) from public, anon, authenticated;
grant execute on function public.access(text), public.redeem(text, text), public.move_code(text), public.support_send(text, text, text), public.support_list(text) to anon, authenticated;
grant execute on function public.beat(text, text, boolean, jsonb), public.past_emails(), public.admin_codes(text), public.admin_make_codes(int, int, int, int, text), public.admin_change_code(bigint, int, boolean),
  public.admin_lock(boolean), public.admin_support(), public.admin_reply(text, text), public.admin_unban(bigint) to authenticated;

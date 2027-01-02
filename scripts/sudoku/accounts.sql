-- V6.6. Legacy slots and the original pairing API are independent.
begin;
create schema if not exists sudoku_private;
create table if not exists sudoku_private.account_saves (
 owner uuid primary key references auth.users on delete cascade,
 rev bigint not null default 0,
 content text check(octet_length(content)<=5000000),
 stamp timestamptz not null default now()
);
create table if not exists sudoku_private.history (
 owner uuid references auth.users on delete cascade,
 rev bigint not null, content text not null, stamp timestamptz not null,
 primary key(owner,rev)
);
alter table sudoku_private.account_saves enable row level security;
alter table sudoku_private.history enable row level security;
revoke all on sudoku_private.account_saves,sudoku_private.history from public, anon, authenticated;
grant usage on schema sudoku_private to authenticated;
-- Owner is derived from the verified Supabase token, never from client input.
create or replace function sudoku_private.sync_account(expected bigint, body text, action text, version_id bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 uid uuid := auth.uid();
 s sudoku_private.account_saves;
 accepted boolean := false;
 last_stamp timestamptz;
begin
 if uid is null or (auth.jwt()->>'is_anonymous')::boolean is true then
  raise exception 'Sign in first' using errcode='42501';
 end if;
 if action='list' then
  return coalesce((select jsonb_agg(jsonb_build_object('rev',rev,'stamp',stamp) order by rev desc)
    from sudoku_private.history where owner=uid),'[]'::jsonb);
 elsif action='preview' then
  return (select jsonb_build_object('rev',rev,'stamp',stamp,'content',content)
    from sudoku_private.history where owner=uid and rev=version_id);
 end if;
 if body is not null then
  if expected is null or expected<0 or octet_length(body)>5000000 or
    jsonb_typeof(body::jsonb->'best') is distinct from 'array' or
    jsonb_typeof(body::jsonb->'games') is distinct from 'object' or
    jsonb_typeof(body::jsonb->'level') is distinct from 'number' then
   raise exception 'Invalid save';
  end if;
  insert into sudoku_private.account_saves(owner) values(uid) on conflict do nothing;
  select * into s from sudoku_private.account_saves where owner=uid for update;
  if s.rev=expected then
   if s.rev>0 then
    select max(stamp) into last_stamp from sudoku_private.history where owner=uid;
    if last_stamp is null or s.stamp-last_stamp>=interval '30 minutes' or action='replace' then
     insert into sudoku_private.history values(uid,s.rev,s.content,s.stamp);
     delete from sudoku_private.history where owner=uid and rev in
      (select rev from sudoku_private.history where owner=uid order by rev desc offset 5);
    end if;
   end if;
   update sudoku_private.account_saves set rev=rev+1,content=body,stamp=clock_timestamp()
    where owner=uid returning * into s;
   accepted:=true;
  end if;
 else
  select * into s from sudoku_private.account_saves where owner=uid;
 end if;
 return jsonb_build_object('owner',uid,'rev',coalesce(s.rev,0),'stamp',s.stamp,'accepted',accepted,
    'content',case when not accepted and s.rev is distinct from expected then s.content end);
end;
$$;
revoke all on function sudoku_private.sync_account(bigint,text,text,bigint) from public,anon,authenticated;
grant execute on function sudoku_private.sync_account(bigint,text,text,bigint) to authenticated;
create or replace function public.sudoku_account_v1(expected bigint, body text, action text, version_id bigint)
returns jsonb language sql security invoker set search_path='' as $$
 select sudoku_private.sync_account(expected,body,action,version_id);
$$;
revoke all on function public.sudoku_account_v1(bigint,text,text,bigint) from public,anon,authenticated;
grant execute on function public.sudoku_account_v1(bigint,text,text,bigint) to authenticated;

-- Only the registration function may consume a registration attempt.
create table if not exists sudoku_private.reg_limits(
 bucket text primary key, hits integer not null, start_at timestamptz not null
);
alter table sudoku_private.reg_limits enable row level security;
revoke all on sudoku_private.reg_limits from public,anon,authenticated;
grant usage on schema sudoku_private to service_role;
grant select,insert,update,delete on sudoku_private.reg_limits to service_role;
create or replace function public.sudoku_signup_limit(bucket_id text)
returns boolean language plpgsql security invoker set search_path='' as $$
declare
 n int;
 b text;
begin
 delete from sudoku_private.reg_limits where start_at<now()-interval '15 minutes';
 foreach b in array array['global',bucket_id] loop
  insert into sudoku_private.reg_limits as r values (b,1,now())
   on conflict(bucket) do update set hits=r.hits+1 returning hits into n;
  if n>(case when b='global' then 120 else 8 end) then return false; end if;
 end loop;
 return true;
end;
$$;
revoke all on function public.sudoku_signup_limit(text) from public,anon,authenticated;
grant execute on function public.sudoku_signup_limit(text) to service_role;
notify pgrst, 'reload schema';
commit;
select has_function_privilege('anon','public.sudoku_account_v1(bigint,text,text,bigint)','execute') as guest,
 has_function_privilege('authenticated','public.sudoku_account_v1(bigint,text,text,bigint)','execute') as player,
 has_table_privilege('authenticated','sudoku_private.account_saves','select') as direct_read,
 has_function_privilege('authenticated','public.sudoku_signup_limit(text)','execute') as alter_limits;

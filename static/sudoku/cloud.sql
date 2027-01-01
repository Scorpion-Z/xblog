-- Run once in your own Supabase SQL Editor. No service key is used by the game.
begin;
create schema if not exists sudoku_private;
revoke all on schema sudoku_private from public, anon, authenticated;
create table if not exists sudoku_private.slots (
 id text primary key check(length(id)=64),
 rev bigint not null default 0,
 content text check(octet_length(content)<=8000000),
 stamp timestamptz not null default now()
);
alter table sudoku_private.slots enable row level security;
revoke all on sudoku_private.slots from public, anon, authenticated;
create or replace function sudoku_private.exchange(ticket text, expected bigint, body text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 slot_id text := encode(sha256(convert_to(ticket,'UTF8')),'hex');
 s sudoku_private.slots;
 accepted boolean := false;
begin
 if ticket is null or ticket !~ '^[a-f0-9]{64}$' or expected is null or expected < -1
    or (body is not null and (expected<0 or octet_length(body)>8000000)) then return null; end if;
 if body is not null then
  update sudoku_private.slots set content=body,rev=rev+1,stamp=clock_timestamp()
    where id=slot_id and rev=expected returning * into s;
  accepted := found;
 end if;
 if not accepted then
  select * into s from sudoku_private.slots where id=slot_id;
  if not found then return null; end if;
 end if;
 return jsonb_build_object('rev',s.rev,'stamp',s.stamp,'accepted',accepted,
  'content',case when not accepted and s.rev<>expected then s.content end);
end;
$$;
revoke all on function sudoku_private.exchange(text,bigint,text) from public,anon,authenticated;
grant usage on schema sudoku_private to anon;
grant execute on function sudoku_private.exchange(text,bigint,text) to anon;
create or replace function public.sudoku_exchange_v1(ticket text, expected bigint, body text)
returns jsonb language sql security invoker set search_path = '' as $$
select sudoku_private.exchange(ticket,expected,body);
$$;
revoke all on function public.sudoku_exchange_v1(text,bigint,text) from public,anon,authenticated;
grant execute on function public.sudoku_exchange_v1(text,bigint,text) to anon;
insert into sudoku_private.slots(id) values ('PAIR_DIGEST') on conflict do nothing;
notify pgrst, 'reload schema';
commit;

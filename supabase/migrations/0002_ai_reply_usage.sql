-- Libo: daily allowance for personal (AI) replies.
-- Only counts are stored here. The note text is never written to the database.

create table if not exists public.ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  count integer not null default 0,
  primary key (user_id, day)
);

alter table public.ai_usage enable row level security;

create policy "Read own AI usage" on public.ai_usage
  for select using (auth.uid() = user_id);
-- no insert/update policies: only the functions below change counts

-- Claims one reply for today. Returns how many are left after this one,
-- or -1 when today's allowance is used up (free: 1 a day, Libo+: 20 a day).
create or replace function public.claim_ai_reply(user_day date default (now() at time zone 'utc')::date)
returns integer language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  allowance integer;
  used integer;
begin
  if uid is null then
    raise exception 'not signed in';
  end if;
  -- the phone sends its local day; never trust one more than a day away from UTC
  if abs(user_day - (now() at time zone 'utc')::date) > 1 then
    user_day := (now() at time zone 'utc')::date;
  end if;

  select case when p.plus_active and (p.plus_expires_at is null or p.plus_expires_at > now())
              then 20 else 1 end
    into allowance
    from public.profiles p where p.id = uid;
  allowance := coalesce(allowance, 1);

  insert into public.ai_usage (user_id, day, count) values (uid, user_day, 0)
    on conflict (user_id, day) do nothing;

  select count into used from public.ai_usage
    where user_id = uid and day = user_day for update;

  if used >= allowance then
    return -1;
  end if;

  update public.ai_usage set count = count + 1 where user_id = uid and day = user_day;
  return allowance - used - 1;
end;
$$;

-- Gives a claimed reply back when the AI call failed, so a network error doesn't cost one.
create or replace function public.refund_ai_reply(user_day date default (now() at time zone 'utc')::date)
returns void language plpgsql security definer set search_path = public as $$
begin
  if abs(user_day - (now() at time zone 'utc')::date) > 1 then
    user_day := (now() at time zone 'utc')::date;
  end if;
  update public.ai_usage set count = greatest(count - 1, 0)
    where user_id = auth.uid() and day = user_day;
end;
$$;

revoke all on function public.claim_ai_reply(date) from public, anon;
revoke all on function public.refund_ai_reply(date) from public, anon;
grant execute on function public.claim_ai_reply(date) to authenticated;
grant execute on function public.refund_ai_reply(date) to authenticated;

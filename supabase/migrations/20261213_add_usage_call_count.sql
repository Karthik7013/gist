drop function if exists public.increment_usage(text, text);

create or replace function public.increment_usage(
  p_provider text,
  p_kind text,
  p_calls int default 1
) returns int
language plpgsql
security definer
set search_path = public
as $$
declare total int;
begin
  if p_calls <= 0 then
    raise exception 'p_calls must be positive';
  end if;

  insert into usage_log (day, provider, kind, calls)
  values (current_date, p_provider, p_kind, p_calls)
  on conflict (day, provider, kind)
  do update set calls = usage_log.calls + p_calls;

  select coalesce(sum(calls), 0)
  into total
  from usage_log
  where day = current_date and provider = p_provider;

  return total;
end $$;

revoke execute on function public.increment_usage(text, text, int) from public, anon, authenticated;
grant execute on function public.increment_usage(text, text, int) to service_role;

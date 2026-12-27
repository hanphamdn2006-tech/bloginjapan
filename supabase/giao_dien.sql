alter table posts add column if not exists tag text not null default 'other'
  check (tag in ('travel','culture','tech','lifestyle','other'));
alter table settings add column if not exists avatar text default '', add column if not exists bio text default '',
  add column if not exists phone text default '', add column if not exists github text default '',
  add column if not exists linkedin text default '', add column if not exists instagram text default '',
  add column if not exists tiktok text default '';
create or replace function hit(p text) returns void language sql security definer set search_path = public as $$
  insert into visits (day, path) select current_date, p
  where p ~ '^/(blog(/[0-9]{1,9})?|contact|about|archive)$'
  on conflict (day, path) do update set n = visits.n + 1
$$;
create or replace function popular() returns table (id bigint, views bigint) language sql security definer set search_path = public as $$
  select substring(path from 7)::bigint, sum(n) from visits where path ~ '^/blog/[0-9]+$' group by 1
$$;
grant execute on function popular() to anon, authenticated;

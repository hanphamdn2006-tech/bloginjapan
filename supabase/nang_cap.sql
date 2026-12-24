-- Chạy MỘT LẦN sau schema.sql
create table folders (id bigint generated always as identity primary key, name text not null unique);
alter table posts add column folder_id bigint references folders on delete set null;
create table settings (id int primary key default 1 check (id = 1), owner text default '', banner text default '', email text default '', facebook text default '');
insert into settings (id) values (1);
create table visits (day date, path text, n int not null default 1, primary key (day, path));
alter table folders enable row level security;
alter table settings enable row level security;
alter table visits enable row level security;
create policy "xem thu muc" on folders for select using (true);
create policy "sua thu muc" on folders for all using (exists (select 1 from admins where user_id = auth.uid()));
create policy "xem cai dat" on settings for select using (true);
create policy "sua cai dat" on settings for update using (exists (select 1 from admins where user_id = auth.uid()));
create policy "xem thong ke" on visits for select using (exists (select 1 from admins where user_id = auth.uid()));
grant select on folders, settings to anon, authenticated;
grant insert, update, delete on folders to authenticated;
grant update on settings to authenticated;
grant select on visits to authenticated;
create function hit(p text) returns void language sql security definer set search_path = public as $$
  insert into visits (day, path) select current_date, p
  where p ~ '^/(blog(/[0-9]{1,9})?|contact)$'
  on conflict (day, path) do update set n = visits.n + 1
$$;
grant execute on function hit(text) to anon, authenticated;

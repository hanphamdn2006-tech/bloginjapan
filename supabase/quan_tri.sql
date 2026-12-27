-- Chạy MỘT LẦN, sau giao_dien.sql
create table topics (key text primary key, name text not null);
insert into topics values ('travel','Du lịch'),('culture','Văn hóa'),('tech','Công nghệ'),('lifestyle','Đời sống'),('other','Khác');
alter table topics enable row level security;
create policy "xem chu de" on topics for select using (true);
create policy "sua chu de" on topics for all using (exists (select 1 from admins where user_id = auth.uid()));
grant select on topics to anon, authenticated;
grant insert, update, delete on topics to authenticated;
alter table posts drop constraint if exists posts_tag_check;
alter table posts add constraint posts_topic foreign key (tag) references topics(key) on delete set default;
alter table posts add column tags text[] not null default '{}';
alter table settings add column site text default 'HanaJournal', add column slogan text default 'Dream bigger, explore more.',
  add column accent text default '#b83260', add column show_author boolean default true, add column default_sort text default 'recent';

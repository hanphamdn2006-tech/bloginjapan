create table posts (
  id bigint generated always as identity primary key,
  title text not null,
  category text not null check (category in ('nhatky','baocao')),
  post_date date not null,
  content text not null default '',
  published boolean not null default false
);
-- Chỉ người có trong bảng admins mới được sửa bài
create table admins (user_id uuid primary key references auth.users on delete cascade);
alter table posts enable row level security;
alter table admins enable row level security;
create policy "xem minh" on admins for select using (user_id = auth.uid());
create policy "doc bai cong khai" on posts for select using (published);
create policy "admin toan quyen" on posts for all
  using (exists (select 1 from admins where user_id = auth.uid()))
  with check (exists (select 1 from admins where user_id = auth.uid()));
-- Kho ảnh và PDF (ai có link đều xem được)
insert into storage.buckets (id, name, public) values ('files','files',true);
create policy "admin tai len" on storage.objects for insert
  with check (bucket_id = 'files' and exists (select 1 from public.admins where user_id = auth.uid()));
-- Dữ liệu mẫu
insert into posts (title, category, post_date, content, published) values
('Bài mẫu: ngày đầu ở Nhật', 'nhatky', '2026-09-01', 'Thay bằng nhật ký thật của bạn.', true);

grant usage on schema public to anon, authenticated;
grant select on public.posts, public.admins to anon;
grant select on public.admins to authenticated;
grant select, insert, update, delete on public.posts to authenticated;

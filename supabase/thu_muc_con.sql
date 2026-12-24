alter table folders add column parent_id bigint references folders on delete set null;

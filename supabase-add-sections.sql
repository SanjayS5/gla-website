-- Only use this if you ALREADY ran supabase-setup.sql before custom sections were added.
-- Paste into Supabase → SQL Editor → New query → Run.
create table sections (id bigint generated always as identity primary key, heading text, body text, image text, image_side text default 'Right', in_menu text default 'No', sort int default 0);
alter table sections enable row level security;
create policy "public read" on sections for select using (true);
create policy "admin write" on sections for all to authenticated using (true) with check (true);

-- Gokarneshwor Light Academy: upgrade for the NEW website design (v2)
-- Supabase → SQL Editor → New query → paste this whole file → Run. Safe to run more than once.
-- It only ADDS new tables and columns. Your existing content is kept.

-- 1. New columns on existing tables
alter table notices    add column if not exists category text default 'General';
alter table notices    add column if not exists title_ne text;
alter table news       add column if not exists tag text;
alter table news       add column if not exists title_ne text;
alter table facilities add column if not exists icon text;
alter table sections   add column if not exists heading_ne text;
alter table sections   add column if not exists body_ne text;
alter table team       add column if not exists show_on_home text default 'Yes';

-- 2. New tables
create table if not exists events       (id bigint generated always as identity primary key, title text, title_ne text, place text, date date, created_at timestamptz default now());
create table if not exists achievements (id bigint generated always as identity primary key, year text, title text, title_ne text, body text, sort int default 0);
create table if not exists memories     (id bigint generated always as identity primary key, image text, title text, body text, date date, featured text default 'No', created_at timestamptz default now());
create table if not exists alerts       (id bigint generated always as identity primary key, message text, message_ne text, link text, expires date, active text default 'Yes', created_at timestamptz default now());
create table if not exists feedback     (id bigint generated always as identity primary key, category text, message text, contact text, created_at timestamptz default now());

-- 3. Security: everyone can read website content, only logged-in admins can change it
do $$ declare t text; begin
  foreach t in array array['events','achievements','memories','alerts'] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists "public read" on %I', t);
    execute format('drop policy if exists "admin write" on %I', t);
    execute format('create policy "public read" on %I for select using (true)', t);
    execute format('create policy "admin write" on %I for all to authenticated using (true) with check (true)', t);
    execute format('grant select on %I to anon, authenticated', t);
    execute format('grant insert, update, delete on %I to authenticated', t);
  end loop;
end $$;

-- Feedback: anyone can send, only admins can read or delete (kept private)
alter table feedback enable row level security;
drop policy if exists "anyone can send" on feedback;
drop policy if exists "admin read" on feedback;
drop policy if exists "admin delete" on feedback;
create policy "anyone can send" on feedback for insert to anon, authenticated with check (true);
create policy "admin read" on feedback for select to authenticated using (true);
create policy "admin delete" on feedback for delete to authenticated using (true);
grant insert on feedback to anon, authenticated;
grant select, delete on feedback to authenticated;

grant usage, select on all sequences in schema public to anon, authenticated;

-- 4. Starting content (only added if the table is empty)
insert into achievements (year, title, body, sort)
select * from (values
 ('', 'First place, national dance festival', 'At the 3rd National Dance Festival of the Dance Directors'' Association Nepal.', 1),
 ('', 'Top 10 of 64 schools', 'Teej song and dance competition organised by PABSON Kathmandu.', 2),
 ('', 'Art and craft exhibition', 'Student work exhibited and celebrated by the school community.', 3)
) v where not exists (select 1 from achievements);

-- New home-page photo: replace the three starter slideshow photos (only those exact starter rows)
delete from slides where image in ('photos/campus-courtyard.jpg','photos/campus-main.jpg','photos/campus-wide.jpg')
  and caption in ('Our courtyard','Block A — our main building','The whole school');
insert into slides (image, caption, sort)
select 'img/hero-school.jpg', 'Gokarneshwor Light Academy', 1 where not exists (select 1 from slides);

-- Home-page headline settings (only added if missing)
insert into settings (key, value) values
 ('hero_kicker','Since 2064 B.S. in Makalbari'),
 ('hero_kicker_ne','२०६४ सालदेखि मकलबारीमा'),
 ('hero_title','Value education for'),
 ('hero_highlight','creativity'),
 ('hero_title_ne','मूल्यमा आधारित शिक्षा,'),
 ('hero_highlight_ne','सिर्जनशीलताका लागि'),
 ('hidden_sections','')
on conflict (key) do nothing;

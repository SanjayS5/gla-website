-- Gokarneshwor Light Academy website: database setup
-- Paste this whole file into Supabase → SQL Editor → New query → Run. Run it once.

create table settings  (key text primary key, value text);
create table slides    (id bigint generated always as identity primary key, image text, caption text, sort int default 0);
create table news      (id bigint generated always as identity primary key, icon text, title text, body text, link text, sort int default 0, created_at timestamptz default now());
create table notices   (id bigint generated always as identity primary key, title text, body text, file_url text, date date default current_date, created_at timestamptz default now());
create table facilities(id bigint generated always as identity primary key, title text, body text, image text, category text default 'Activity', sort int default 0);
create table team      (id bigint generated always as identity primary key, name text, role text, image text, sort int default 0);
create table gallery   (id bigint generated always as identity primary key, image text, caption text, sort int default 0);
create table campus    (key text primary key, title text, body text, image text);
create table sections  (id bigint generated always as identity primary key, heading text, body text, image text, image_side text default 'Right', in_menu text default 'No', sort int default 0);
create table admissions(id bigint generated always as identity primary key, student text, class text, parent text, phone text, message text, created_at timestamptz default now());

-- Security: everyone can read website content, only logged-in admins can change it.
do $$ declare t text; begin
  foreach t in array array['settings','slides','news','notices','facilities','team','gallery','campus','sections'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "public read" on %I for select using (true)', t);
    execute format('create policy "admin write" on %I for all to authenticated using (true) with check (true)', t);
  end loop;
end $$;

-- Admission enquiries: anyone can send one, only admins can read or delete them.
alter table admissions enable row level security;
create policy "anyone can apply" on admissions for insert to anon, authenticated with check (true);
create policy "admin read" on admissions for select to authenticated using (true);
create policy "admin delete" on admissions for delete to authenticated using (true);

-- Photo and file storage
insert into storage.buckets (id, name, public) values ('media', 'media', true);
create policy "public read media" on storage.objects for select using (bucket_id = 'media');
create policy "admin upload media" on storage.objects for insert to authenticated with check (bucket_id = 'media');
create policy "admin update media" on storage.objects for update to authenticated using (bucket_id = 'media');
create policy "admin delete media" on storage.objects for delete to authenticated using (bucket_id = 'media');

-- Current website content
insert into settings (key, value) values
 ('hero_badge','★ Admissions open'),
 ('tagline','An English-medium community school in Gokarneshwor, Kathmandu — value education for creativity, since 2064 B.S.'),
 ('stat_est','2064'),('stat_students','370'),('stat_staff','25'),
 ('address','Gokarneshwor-4, Kathmandu'),('phone','01-5134075'),('email','info@gla.edu.np'),
 ('about_story','Gokarneshwor Light Academy is a community-based private secondary school teaching in English medium. It was founded in 2064 B.S. by local residents of Makalbari, Gokarneshwor, and today serves more than 370 students with a team of 25 teaching and non-teaching staff.'),
 ('about_values','Our theme is value education for creativity: we nurture virtues such as respect for parents, loyalty and courtesy alongside strong academics.'),
 ('about_teach','We follow the CDC curriculum with a self-learning approach, blending eastern cultural values with modern teaching methods and technology.'),
 ('quote','Quality education for creating worldwide competence.'),
 ('principal_name','Mr. Sauryanath Acharya'),
 ('principal_photo','https://gla.edu.np/principal/XIS4USG5ojsgrFkQ5ikJXcdXZT1BxQw3si2mGxQb.jpeg'),
 ('principal_msg1','At Gokarneshwor Light Academy we aim for the all-round development of every child — helping students build their abilities, love learning and grow in character.'),
 ('principal_msg2','We provide the facilities a modern school should offer and keep upgrading our infrastructure towards international standards. We teach our students to respect animals and protect the environment, and our strong academic programme is designed to develop creative, imaginative and dependable young people.'),
 ('principal_msg3','Our teachers and staff are committed to supporting each student''s growth and encouraging them to take part fully in school life.'),
 ('facebook','https://www.facebook.com/glaschool/'),
 ('youtube','https://www.youtube.com/channel/UCK5yh8dvkwIhub4MwgCg59w'),
 ('logo','https://gla.edu.np/setting/277479565.jpg');

insert into slides (image, caption, sort) values
 ('photos/campus-courtyard.jpg','Our courtyard',1),
 ('photos/campus-main.jpg','Block A — our main building',2),
 ('photos/campus-wide.jpg','The whole school',3);

insert into news (icon, title, body, link, sort) values
 ('💃','Top 10 in Teej song & dance competition','Our students placed in the top 10 among 64 schools at the Teej song and dance competition organised by PABSON Kathmandu.','',1),
 ('🏆','First place at national dance festival','GLA won first place at the 3rd National Dance Festival organised by the Dance Directors’ Association Nepal.','',2),
 ('🏛️','Study visit to the Federal Parliament','Students made a study and observation visit to the Federal Parliament building in New Baneshwor.','',3);

insert into facilities (title, body, image, category, sort) values
 ('GLA Dancing Star','Our own dance competition that brings out and builds students’ dancing talent.','https://gla.edu.np/facility/Ot3QNnlmSB2RkxlLE1u3s7UFf7CqYoRepeWSubG5.jpeg','Activity',1),
 ('Interaction with Famous Personalities','Students meet accomplished people from many fields and learn from their journeys.','https://gla.edu.np/facility/ZKettpykgUGx4fFkVnKBPtMbO8Ce1HE1jomPP175.jpeg','Activity',2),
 ('Regular Educational Tours','Trips where students learn by seeing things first-hand — and enjoy a refreshing break.','https://gla.edu.np/facility/2086wyOO33V7f8n8KRKqwNKpoBUygI6BEV20xS1V.jpeg','Learning',3),
 ('Sports','Sports facilities and a wide range of games that keep students active and healthy.','https://gla.edu.np/facility/J7FtWeO6bhc2SrbDJUERk7CYLtL11VTx3NAAryaM.jpeg','Facility',4),
 ('Creative Activities','Regular programmes offering many kinds of creative education.','https://gla.edu.np/facility/m6KhrBXLXppG184SLCqZ7YUJDUH8r0uu2DkcdBKu.jpeg','Activity',5),
 ('Music','Musical training and competitions that help students develop their talent.','https://gla.edu.np/facility/xZ2KEFkD6MpykZ6KDgog4dZFlQOejnqi2TSPLusl.jpeg','Facility',6),
 ('Happy Rishi Panchami','Festival wishes from the GLA family.','https://gla.edu.np/facility/Nt3xbJTQsHnxVpnbNdfN88dmOOEmh558GPN20ijV.jpeg','Festival',7),
 ('घटस्थापनाको हार्दिक मङ्गलमय शुभकामना','Ghatasthapana wishes from the GLA family.','https://gla.edu.np/facility/p93FtzQVpy8ps4sMEqF7ugpNo4K9u625kVTXNhTX.jpeg','Festival',8);

insert into team (name, role, image, sort) values
 ('Kalpana Khanal','Teacher','https://gla.edu.np/team/iNrlUZqQFu6R3ij30x772LIktQ5h0CroJseCP0BB.jpeg',1),
 ('Madhusudan Dhungana','Teacher','https://gla.edu.np/team/rN6osjWB435l99mCH1tlEHp6vHaRzsWrT4hDNrvm.jpeg',2);

insert into gallery (image, caption, sort) values
 ('photos/campus-courtyard.jpg','Our courtyard',1),
 ('photos/campus-main.jpg','Block A',2),
 ('photos/campus-blocka.jpg','Block A and playground',3),
 ('photos/campus-wide.jpg','The whole school',4),
 ('https://gla.edu.np/facility/Ot3QNnlmSB2RkxlLE1u3s7UFf7CqYoRepeWSubG5.jpeg','GLA Dancing Star',5),
 ('https://gla.edu.np/facility/ZKettpykgUGx4fFkVnKBPtMbO8Ce1HE1jomPP175.jpeg','Interaction with Famous Personalities',6),
 ('https://gla.edu.np/facility/2086wyOO33V7f8n8KRKqwNKpoBUygI6BEV20xS1V.jpeg','Regular Educational Tours',7),
 ('https://gla.edu.np/facility/J7FtWeO6bhc2SrbDJUERk7CYLtL11VTx3NAAryaM.jpeg','Sports',8),
 ('https://gla.edu.np/facility/m6KhrBXLXppG184SLCqZ7YUJDUH8r0uu2DkcdBKu.jpeg','Creative Activities',9),
 ('https://gla.edu.np/facility/xZ2KEFkD6MpykZ6KDgog4dZFlQOejnqi2TSPLusl.jpeg','Music',10);

insert into campus (key, title, body, image) values
 ('a','Block A','Our main building with the school name on top — two floors of classrooms with blue corridors, a blue staircase and the children’s playground beside it.','photos/campus-blocka.jpg'),
 ('b','Block B','A two-storey classroom block at the back of the courtyard, in the same blue, yellow and orange school colours.','photos/campus-wide.jpg'),
 ('c','Block C','A two-storey classroom block along the side of the courtyard, next to the stage.','photos/campus-wide.jpg'),
 ('garden','Garden','A green garden between Block A and Block B, with trees and neatly trimmed bushes.','photos/campus-main.jpg'),
 ('stage','Stage','Our open stage between Block B and Block C, with a mountain-and-temple mural — home to assemblies and programmes.','photos/campus-wide.jpg'),
 ('bball','Basketball court','The basketball court in the middle of our paved courtyard.','photos/campus-courtyard.jpg'),
 ('vball','Volleyball court','The volleyball court beside the basketball court, in the centre of the school.','photos/campus-courtyard.jpg');

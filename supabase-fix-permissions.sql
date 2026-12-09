-- Fixes "permission denied for table ..." in the GLA admin panel.
-- Paste into Supabase → SQL Editor → New query → Run. Safe to run more than once.
grant usage on schema public to anon, authenticated;

do $$ declare t text; begin
  foreach t in array array['settings','slides','news','notices','facilities','team','gallery','campus','sections'] loop
    if to_regclass('public.'||t) is not null then
      execute format('grant select on public.%I to anon, authenticated', t);
      execute format('grant insert, update, delete on public.%I to authenticated', t);
    end if;
  end loop;
end $$;

grant insert on public.admissions to anon, authenticated;
grant select, delete on public.admissions to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

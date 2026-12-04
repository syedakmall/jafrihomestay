-- The role the app logs in as. Its password is set outside migrations:
--   alter role jafri_app password '...';
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'jafri_app') then
    create role jafri_app login;
  end if;
end $$;

grant usage on schema public to jafri_app;
grant select, insert, update, delete on all tables in schema public to jafri_app;
grant usage, select, update on all sequences in schema public to jafri_app;

do $$
declare t text;
begin
  foreach t in array array['properties','rooms','images','rate_overrides','blocked_dates','bookings','admins','uploads'] loop
    execute format('create policy app_all on %I for all to jafri_app using (true) with check (true)', t);
  end loop;
end $$;

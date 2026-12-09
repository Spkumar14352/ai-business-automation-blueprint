-- Minimal stand-ins for objects a Supabase project already has, so the
-- migration can be applied to plain PostgreSQL for verification.
create role anon nologin; create role authenticated nologin; create role service_role nologin;
create schema storage;
create table storage.buckets (id text primary key, name text not null, public boolean default false);

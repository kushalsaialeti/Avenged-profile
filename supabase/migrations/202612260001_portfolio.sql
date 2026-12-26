-- Run as the owner of a dedicated Supabase database. Only the Next server connects.
create schema if not exists portfolio;
revoke all on schema portfolio from public;
create table if not exists portfolio.versions (
  id integer generated always as identity primary key,
  created bigint not null, body jsonb not null, kind text not null check(kind in ('draft','publish')), note text not null
);
create index if not exists versions_public on portfolio.versions(id desc) where kind='publish';
create table if not exists portfolio.leads (
  id uuid primary key, created bigint not null, name text not null,email text not null,
  message text not null,topic text not null,budget text not null,brief text not null,
  status text not null default 'New', notified boolean not null default false
);
create index if not exists leads_created on portfolio.leads(created desc);
create table if not exists portfolio.media (
  id uuid primary key,created bigint not null,name text not null,size integer not null check(size between 1 and 12000000),
  type text not null, public_id text unique not null, resource text not null check(resource in ('image','video')),
  url text not null check(url like 'https://res.cloudinary.com/%')
);
create table if not exists portfolio.visits (
  id bigint generated always as identity primary key,created bigint not null,path text not null,
  session uuid not null,action text not null,value integer not null
);
create index if not exists visits_created on portfolio.visits(created);
create table if not exists portfolio.throttle (
  key text primary key,expires bigint not null,hits integer not null
);
create index if not exists throttle_expires on portfolio.throttle(expires);
-- One owner. A verified challenge replaces the active session.
create table if not exists portfolio.challenges (
  singleton boolean primary key default true check(singleton), challenge text not null,
  code_hash text not null, remember boolean not null, expires bigint not null, attempts integer not null default 0
);
create table if not exists portfolio.sessions (
  singleton boolean primary key default true check(singleton),
  digest text not null,expires bigint not null
);
alter table portfolio.sessions enable row level security;
alter table portfolio.challenges enable row level security;
alter table portfolio.throttle enable row level security;
alter table portfolio.leads enable row level security;
alter table portfolio.media enable row level security;
alter table portfolio.versions enable row level security;
alter table portfolio.visits enable row level security;
revoke all on all tables in schema portfolio from public;
do $$
declare role_name text;
begin
  foreach role_name in array array['anon','authenticated'] loop
    if exists (select from pg_roles where rolname=role_name) then
      execute format('revoke all on schema portfolio from %I',role_name);
      execute format('revoke all on all tables in schema portfolio from %I',role_name);
    end if;
  end loop;
end $$;

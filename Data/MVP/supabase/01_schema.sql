-- F1 Grid MVP: Ferrari and Spa-Francorchamps.
-- Run once in the Supabase SQL Editor on an empty project.
begin;

create extension if not exists vector with schema extensions;

create table public.sources (
    id text primary key,
    title text not null,
    url text not null,
    publisher text not null,
    verified_on date not null,
    scope text not null
);

create table public.teams (
    id text primary key,
    name text not null,
    full_name text not null,
    country text not null,
    headquarters text not null,
    founder text,
    founded_year integer,
    first_f1_year integer,
    first_f1_gp text,
    season integer not null,
    chassis text,
    career_gp_wins integer check (career_gp_wins >= 0),
    season_gp_wins integer check (season_gp_wins >= 0),
    season_position integer check (season_position > 0),
    season_points numeric check (season_points >= 0),
    as_of date not null,
    source_id text not null references public.sources(id),
    history_source_id text references public.sources(id),
    debut_source_id text references public.sources(id)
);

create table public.drivers (
    id text primary key,
    name text not null,
    country text,
    career_gp_wins integer check (career_gp_wins >= 0),
    world_championships integer check (world_championships >= 0),
    stats_as_of date,
    source_id text not null references public.sources(id)
);

create table public.circuits (
    id text primary key,
    name text not null,
    location text not null,
    country text not null,
    length_km numeric check (length_km > 0),
    layout_since integer,
    first_f1_gp_year integer,
    history_from integer not null,
    history_to integer not null,
    history_status text not null check (history_status in ('complete', 'partial')),
    coverage_scope text not null,
    as_of date not null,
    source_id text not null references public.sources(id),
    results_source_id text references public.sources(id),
    check (history_from <= history_to)
);

create table public.team_drivers (
    team_id text not null references public.teams(id),
    driver_id text not null references public.drivers(id),
    season integer not null,
    number integer check (number >= 0),
    source_id text not null references public.sources(id),
    primary key (team_id, driver_id, season)
);

create table public.constructor_titles (
    team_id text not null references public.teams(id),
    season integer not null,
    source_id text not null references public.sources(id),
    primary key (team_id, season)
);

create table public.race_results (
    race_id text primary key,
    season integer not null,
    race_date date not null,
    grand_prix_name text not null,
    circuit_id text not null references public.circuits(id),
    winner_driver_id text not null references public.drivers(id),
    winner_constructor text not null,
    source_id text not null references public.sources(id),
    date_source_id text not null references public.sources(id)
);

create table public.knowledge_chunks (
    id text primary key,
    team_id text references public.teams(id),
    circuit_id text references public.circuits(id),
    topic text not null,
    text text not null,
    source_id text not null references public.sources(id),
    embedding extensions.vector(768),
    check ((team_id is null) <> (circuit_id is null))
);

-- Go will connect directly to PostgreSQL. Client-side roles need no table access.
alter table public.sources enable row level security;
alter table public.teams enable row level security;
alter table public.drivers enable row level security;
alter table public.circuits enable row level security;
alter table public.team_drivers enable row level security;
alter table public.constructor_titles enable row level security;
alter table public.race_results enable row level security;
alter table public.knowledge_chunks enable row level security;

revoke all on table public.sources, public.teams, public.drivers,
    public.circuits, public.team_drivers, public.constructor_titles,
    public.race_results, public.knowledge_chunks from anon, authenticated;

commit;

-- Expected values for the initial Ferrari/Spa MVP import.
with checks (check_name, expected, actual) as (
    select 'sources', 17, count(*) from public.sources
    union all select 'teams', 1, count(*) from public.teams
    union all select 'drivers', 30, count(*) from public.drivers
    union all select 'circuits', 1, count(*) from public.circuits
    union all select 'team_drivers', 2, count(*) from public.team_drivers
    union all select 'constructor_titles', 16, count(*) from public.constructor_titles
    union all select 'race_results', 59, count(*) from public.race_results
    union all select 'knowledge_chunks', 20, count(*) from public.knowledge_chunks
    union all select 'Ferrari WCC', 16, count(*) from public.constructor_titles where team_id = 'ferrari'
    union all select 'Ferrari wins at Spa', 14, count(*) from public.race_results where circuit_id = 'spa' and winner_constructor = 'Ferrari'
    union all select 'Missing race dates', 0, count(*) from public.race_results where race_date is null
    union all select 'Embeddings generated (before RAG)', 0, count(*) from public.knowledge_chunks where embedding is not null
)
select check_name, expected, actual,
    case when expected = actual then 'OK' else 'CHECK' end as status
from checks;

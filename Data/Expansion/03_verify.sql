-- Run after the MVP schema, MVP seed/embeddings, and both expansion SQL files.
do $verify$
begin
    if (select count(*) from public.teams) <> 8 then raise exception 'Expected 8 teams'; end if;
    if (select count(*) from public.circuits) <> 20 then raise exception 'Expected 20 circuits'; end if;
    if (select count(*) from public.race_results) <> 702 then raise exception 'Expected 702 main race results'; end if;
    if (select count(*) from public.team_drivers where season=2026) <> 16 then raise exception 'Expected 16 current drivers'; end if;
    if (select count(*) from public.constructor_titles) <> 41 then raise exception 'Expected 41 WCC titles'; end if;
    if (select count(*) from public.constructor_driver_history) <> 201 then raise exception 'Expected 201 historical driver-constructor records'; end if;
    if (select count(*) from public.knowledge_chunks) <> 91 then raise exception 'Expected 91 chunks'; end if;
    if exists (select 1 from public.knowledge_chunks where embedding is null or extensions.vector_dims(embedding)<>768) then
        raise exception 'Missing or invalid embedding';
    end if;
    if exists (select 1 from public.teams t where not exists (select 1 from public.knowledge_chunks k where k.team_id=t.id and k.embedding is not null))
       or exists (select 1 from public.circuits c where not exists (select 1 from public.knowledge_chunks k where k.circuit_id=c.id and k.embedding is not null)) then
        raise exception 'Missing RAG context';
    end if;
    if exists (select 1 from public.teams t where not exists (select 1 from public.constructor_driver_history h where h.team_id=t.id))
       or exists (select 1 from public.circuits c where not exists (select 1 from public.race_results r where r.circuit_id=c.id)) then
        raise exception 'Missing historical data';
    end if;
end;
$verify$;

select 'team' as type, t.id, count(k.id) as chunks, count(k.embedding) as embedded,
       (select count(*) from public.constructor_driver_history h where h.team_id=t.id) as historical_records
from public.teams t left join public.knowledge_chunks k on k.team_id=t.id group by t.id
union all
select 'circuit', c.id, count(k.id), count(k.embedding),
       (select count(*) from public.race_results r where r.circuit_id=c.id)
from public.circuits c left join public.knowledge_chunks k on k.circuit_id=c.id group by c.id
order by type, id;

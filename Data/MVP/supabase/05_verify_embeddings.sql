select
    count(*) as total_chunks,
    count(embedding) as embedded_chunks,
    count(*) filter (where embedding is null) as missing_embeddings,
    min(extensions.vector_dims(embedding)) as min_dimensions,
    max(extensions.vector_dims(embedding)) as max_dimensions
from public.knowledge_chunks;

# F1 Grid RAG expansion

The expansion covers the seven remaining teams and nineteen remaining circuits, plus driver history for Ferrari. It uses the existing MVP tables and adds `constructor_driver_history` for actual GP starts under each constructor identity.

## Source and coverage

- [F1DB v2026.23.0](https://github.com/f1db/f1db/releases/tag/v2026.23.0), by the F1DB contributors, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). F1 Grid filters and normalizes the data to its routes, maps driver IDs and constructor names, and creates Indonesian retrieval chunks. Snapshot: 6 December 2026.
- Existing F1 Grid editorial profiles retain their official Formula 1 and team source references in `sources.csv`.
- Circuit winners cover championship main races at the physical venue, including repeat race dates in a season. Sprint races and a Grand Prix at other venues are excluded. The MVP Spa records are retained.
- Historical drivers cover those who started a GP using the constructor, including historical private entrants. DNS, DNQ, DNPQ, DNP and exclusions before racing are filtered out. Constructor predecessors retain separate identities. Championship seasons indicate the driver won the championship that year and had a start with the named constructor; a driver may have used more than one constructor in that season.
- Current driver lineups are the 2026 season finale. The McLaren and Alpine chassis in the RAG are the actual 2026 chassis; garage assets may depict earlier cars.
- Existing Ferrari team data and verified driver stats are retained. Previously missing driver stats are filled from F1DB. New team and circuit stats use the pinned snapshot.

## Import

After applying the MVP schema and MVP seed/embedding SQL, run `01_import_expansion.sql`, then `02_embeddings.sql`, then `03_verify.sql`. The expansion uses conflict-safe inserts and verifies that every embedded document matches its original text. The vectors were generated with Gemini `gemini-embedding-2`, 768 dimensions, compatible with the existing retrieval model.

`03_verify.sql` expects 8 teams, 20 circuits, 702 race results, 201 constructor-driver records, 41 WCC seasons, 16 current drivers, and 91 complete embeddings. All source attribution stays in the backend dataset.

To regenerate the CSVs and seed, extract `f1db-csv.zip` from the pinned release into a working directory. Export `teamProfiles` from `Frontend/app/tim/team-profiles.ts` as JSON using Node 24, then run `python prepare_expansion.py <project-root> <f1db-csv-directory> <team-profiles.json> <output-directory>`. The script asserts the expected counts and validates the existing driver IDs. Run `python embed_expansion.py <output-directory>` with `GEMINI_API_KEY` in the process environment to recreate the matching embeddings SQL. The embedding script supports resuming interrupted batches with a local checkpoint.

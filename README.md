# F1 Grid

An interactive Formula 1 experience that combines explorable 3D garages, circuit visualizations, championship history, and **Ask Grid**, a context-aware AI assistant powered by retrieval-augmented generation (RAG).

![F1 Grid cinematic homepage](docs/screenshots/home.jpg)

## Features

- **Interactive garages** for eight teams, featuring GLB car models, team-specific interiors, championship trophies, and camera controls.
- **Circuit explorer** with 20 interactive circuits, a rotating 3D selection experience, circuit models, and historical Grand Prix winners.
- **Ask Grid** answers questions about the selected team or circuit using structured Formula 1 data, vector retrieval, and Gemini.
- **Championship history** with constructor and driver rankings, animated statistics, and a curated racing photography gallery.
- **Responsive, bilingual interface** with Indonesian and English language selection, mobile-friendly circuit browsing, and touch-accessible controls.

## Screenshots

| 3D team studio | Ferrari garage |
| :---: | :---: |
| ![Team studio with eight constructor logos](docs/screenshots/team-studio.jpg) | ![Interactive Ferrari garage with championship trophies](docs/screenshots/ferrari-garage.jpg) |
| **Circuit explorer** | **Spa-Francorchamps detail** |
| ![Circuit selection orbit around the 3D F1 logo](docs/screenshots/circuit-explorer.jpg) | ![Three-dimensional Spa-Francorchamps circuit and track profile](docs/screenshots/spa-circuit.jpg) |

| Ask Grid in action | Mobile circuit selector |
| :---: | :---: |
| <img src="docs/screenshots/ask-grid.jpg" alt="Ask Grid answering a question about the driver with the most Spa victories" width="620"> | <img src="docs/screenshots/mobile-circuits.jpg" alt="Mobile circuit selector with clearly labelled rotating circuit outlines" width="190"> |

All screenshots are captured from the running application.

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| 3D rendering and animation | Three.js, GLTF/GLB, Motion |
| Backend | Go, net/http, pgx |
| Database and retrieval | Supabase PostgreSQL, pgvector |
| AI | Gemini 3.1 Flash-Lite, Gemini Embedding 2 |
| Local orchestration | Docker Compose |

## Ask Grid architecture

```mermaid
flowchart LR
    Browser["Browser / Ask Grid"] --> Next["Next.js API route"]
    Next --> Go["Go RAG API"]
    Go --> DB[("Supabase PostgreSQL + pgvector")]
    Go --> Gemini["Gemini API"]
    Go --> Next
    Next --> Browser
```

1. The frontend sends the question, active entity (team or circuit), and selected language to the backend.
2. Go retrieves structured facts for that entity from PostgreSQL.
3. Gemini generates a 768-dimensional query embedding, and pgvector retrieves up to five relevant knowledge chunks within the active context.
4. Gemini receives the retrieved evidence and generates an answer. The backend validates cited source IDs against the evidence.
5. If the retrieved data cannot support a complete answer, a Gemini fallback attempts to fill the missing information while preserving known facts.

### Dataset coverage

| Data | Records |
| --- | ---: |
| Teams | 8 |
| Circuits | 20 |
| Main Grand Prix winner records | 702 |
| Historical driver–constructor records | 201 |
| WCC championship seasons | 41 |
| Embedded knowledge chunks | 91 |

The project uses a pinned 2026 data snapshot, covering main Grand Prix race winners and historical driver starts by constructor. The expanded dataset is derived from [F1DB v2026.23.0](https://github.com/f1db/f1db/releases/tag/v2026.23.0) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), alongside the official Formula 1 and team references recorded in the dataset.

See [dataset details and attribution](Data/Expansion/DATA_NOTES.md) for coverage and regeneration instructions.

## Getting started

### Prerequisites

- Docker and Docker Compose
- A Supabase project with PostgreSQL and pgvector
- A Gemini API key

### 1. Clone the project

```bash
git clone https://github.com/fawwazking/F1Grid.git
cd F1Grid
```

### 2. Initialize Supabase

For a new database, run the following SQL files in the Supabase SQL Editor, in order.

| Order | File |
| --- | --- |
| 1 | [`Data/MVP/supabase/01_schema.sql`](Data/MVP/supabase/01_schema.sql) |
| 2 | [`Data/MVP/supabase/02_import_mvp.sql`](Data/MVP/supabase/02_import_mvp.sql) |
| 3 | [`Data/MVP/supabase/04_embeddings.sql`](Data/MVP/supabase/04_embeddings.sql) |
| 4 | [`Data/Expansion/01_import_expansion.sql`](Data/Expansion/01_import_expansion.sql) |
| 5 | [`Data/Expansion/02_embeddings.sql`](Data/Expansion/02_embeddings.sql) |
| 6 | [`Data/Expansion/03_verify.sql`](Data/Expansion/03_verify.sql) |

The supplied embedding SQL contains the generated vectors, so initialization does not require regenerating every document embedding.

### 3. Configure environment variables

Copy [`.env.example`](.env.example) to `.env` in the repository root and provide your Supabase Session Pooler connection URI and Gemini API key.

```bash
cp .env.example .env
```

On Windows, `setup-docker.ps1` also supports interactive credential configuration. Keep `.env` private.

### 4. Start the application

```bash
docker compose up --build -d
```

Open **[http://127.0.0.1:3000](http://127.0.0.1:3000/)**. The frontend waits for the Go backend health check before starting.

```bash
docker compose ps
docker compose down
```

For additional setup details, see [Docker setup](DOCKER_SETUP.md) and [backend setup](Backend/SETUP.md).

## API example

The Next.js proxy exposes the Go chat API at `POST /api/chat`. The optional language field accepts `id` or `en`.

```json
{
  "question": "Who has won the most Grands Prix at Spa?",
  "context": {
    "type": "circuit",
    "id": "spa"
  },
  "language": "en"
}
```

The response includes `answer`, `answered`, `context`, source metadata, and the answer mode (`rag` or `fallback`).

## Project structure

```text
F1Grid/
├── Frontend/            Next.js application, UI, and 3D assets
├── Backend/             Go API, retrieval, and Gemini integration
├── Data/
│   ├── MVP/             Original Ferrari and Spa dataset
│   └── Expansion/       Full dataset, embeddings, and verification SQL
├── docs/screenshots/    Application screenshots
├── compose.yaml         Docker Compose services
├── DESIGN.md            Design specification
└── PRD.md               Product requirements
```

## Testing

Run the backend unit tests with `go test ./...` from `Backend/`, or build the full frontend with `npm run build` from `Frontend/` after installing its dependencies.

The database verification SQL validates all 28 RAG contexts and their embeddings. The responsive interface has been checked at phone, tablet, and desktop viewport sizes.

## Credits

F1 Grid is an independent fan project built for exploring Formula 1 history and experimenting with 3D web experiences and retrieval-augmented generation. Formula 1, team marks, and racing imagery belong to their respective rights holders.

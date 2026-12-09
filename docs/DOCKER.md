# Docker — MoonWitness Corpus Engine

This directory contains the production-oriented container setup for the corpus
REST API. It uses **Bun 1.4.5** everywhere: dependency installation, SQLite
materialization, and the running server.

## Why Bun

- `package.json` declares `"packageManager": "bun@1.4.5"` and a Bun workspace.
- `bun install --frozen-lockfile` gives deterministic installs from `bun.lock`.
- Bun 1.4.5 provides the Node-compatible `node:sqlite` API used by
  `scripts/build-sqlite-database.ts` and `packages/node/src/sqlite-repository.ts`,
  including FTS5, so no separate Node runtime is needed.
- `apps/web` is excluded from the root workspace and has its own lockfile; it is
  intentionally not built into this API image.

## Files

| File | Purpose |
|---|---|
| `Dockerfile` | Multi-stage Bun image: dependency install → SQLite build → minimal runtime. |
| `docker-compose.yml` | Single production service, named volume, healthcheck, bridge network, resource limits. |
| `.dockerignore` | Keeps build context small; excludes `dist/`, `node_modules/`, `.git/`, local env files and non-build data. |
| `.env.example` | Non-secret defaults. Copy to `.env` to override. |

There is no `docker-compose.dev.yml`: development with hot reload should run
`bun run dev` on the host. The Compose file is intentionally production-like.

## Prerequisites

- Docker Engine / Desktop 29+ with Compose v2 v5+ and BuildKit.
- At least ~2 GB free RAM during the SQLite build and ~4 GB disk for the image,
  build cache, and seeded volume. The generated `dist/corpus.sqlite` is ~733 MB.

The Dockerfile uses BuildKit cache mounts; plain `docker build` without
BuildKit is not supported.

## Build

```bash
cd "$(git rev-parse --show-toplevel)"
cp .env.example .env              # optional; defaults work without it
docker compose config -q
docker compose build
```

`docker compose build` runs:

1. `bun install --frozen-lockfile`
2. `bun run build:sqlite`
3. copies only the API source, workspace packages, `config/`, and the generated
   SQLite file into the runtime stage.

## Run

```bash
docker compose up -d
docker compose ps
```

The service listens on `${PORT:-3030}` (default `3030`). `PORT` is interpolated
from the shell or `.env`, so the published host port always matches the port in
the container.

## Verify

```bash
docker compose ps
docker inspect --format '{{.State.Health.Status}}' \
  "$(docker compose ps -q corpus-engine)"

curl -fsS http://localhost:3030/v1/health
curl -fsS http://localhost:3030/metrics | head -20
curl -fsS http://localhost:3030/v1/traditions
curl -fsS 'http://localhost:3030/v1/search?q=mercy&limit=3'

docker compose logs --tail=100 corpus-engine
```

Expected health JSON contains `"status":"healthy"`. The healthcheck runs inside
the container with Bun, fetches `/v1/health`, and only passes when that field is
present.

## Volume persistence

`corpus-data` is a named volume mounted at `/data`. On first start the
entrypoint copies the image's bundled `/app/dist/corpus.sqlite` to
`/data/corpus.sqlite` atomically. Later starts reuse the volume without
recopying, so container replacement does not lose a custom corpus database.

```bash
# Inspect the volume
docker volume inspect mw-corpus_corpus-data

# Replace the corpus while the stack is running
docker compose cp ./corpus.sqlite corpus-engine:/data/corpus.sqlite
docker compose restart corpus-engine

# Stop but keep the corpus volume
docker compose down

# Delete the corpus volume too (destructive)
docker compose down -v
```

The API opens the database in read-only mode. To use a different path, set
`CORPUS_DB_PATH` in `.env` to an existing file under `/data` before starting.

## Configuration

All settings are non-secret and documented in `.env.example`:

| Variable | Default | Notes |
|---|---:|---|
| `PORT` | `3030` | Published host port and container listen port. |
| `HOST` | `0.0.0.0` | Required for container networking. |
| `NODE_ENV` | `production` | Set to `development` only for debugging. |
| `TZ` | `UTC` | Container timezone. |
| `LOG_LEVEL` | `info` | Fastify logger level; `debug` for troubleshooting. |
| `CORPUS_DB_PATH` | `/data/corpus.sqlite` | Must exist or be under `/data` for seeding. |
| `API_PUBLIC_URL` | derived | Optional; used in Swagger server URL. |

No credentials belong in these files.

## Development vs production

- **Production / integration check:** `docker compose up -d --build`.
- **Host development:** `bun install --frozen-lockfile && bun run dev` gives the
  API and web app with source watching.
- **Debug logs in the container:** set `LOG_LEVEL=debug` in `.env`, then
  `docker compose up -d --force-recreate corpus-engine`.

The runtime container is non-root (`bun`, uid 1000), has a read-only root
filesystem, drops all Linux capabilities, disables privilege escalation, and
uses a 64 MB `tmpfs` for `/tmp`.

## Troubleshooting

| Symptom | Check |
|---|---|
| `docker compose config -q` fails | Verify Compose v5+; check `.env` syntax. |
| Build fails during `bun install` | Confirm `bun.lock` matches `package.json`; do not edit the lock manually. |
| Build runs out of memory | Raise Docker Desktop memory; SQLite ingestion is memory-heavy. |
| Container exits with "corpus database missing" | `CORPUS_DB_PATH` points outside `/data` to a nonexistent file. |
| Healthcheck stays `starting` | `docker compose logs --tail=100 corpus-engine`; check `PORT` alignment. |
| Port already allocated | Change `PORT` in `.env` or stop the competing process. |
| Stale data after replacing the DB | `docker compose restart corpus-engine`; verify with `/v1/health`. |

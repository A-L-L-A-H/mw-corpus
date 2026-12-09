# syntax=docker/dockerfile:1.7

# ---------------------------------------------------------------------------
# deps: install workspace dependencies once from the deterministic Bun lock.
# The root package.json declares workspaces; apps/web is excluded and has its
# own lockfile, so it is intentionally not copied into this image.
# ---------------------------------------------------------------------------
FROM oven/bun:1.4.5-alpine AS deps

WORKDIR /app
ENV BUN_INSTALL_CACHE_DIR=/root/.bun/install/cache

COPY package.json bun.lock tsconfig.json ./
COPY apps/api/package.json ./apps/api/
COPY packages/build/package.json ./packages/build/
COPY packages/cli/package.json ./packages/cli/
COPY packages/core/package.json ./packages/core/
COPY packages/corpus/package.json ./packages/corpus/
COPY packages/ingestion/package.json ./packages/ingestion/
COPY packages/node/package.json ./packages/node/
COPY packages/repository/package.json ./packages/repository/
COPY packages/schema/package.json ./packages/schema/
COPY packages/sdk/package.json ./packages/sdk/
COPY packages/server/package.json ./packages/server/
COPY packages/srgbl/package.json ./packages/srgbl/
COPY packages/validator/package.json ./packages/validator/

RUN --mount=type=cache,target=/root/.bun/install/cache \
    bun install --frozen-lockfile

# ---------------------------------------------------------------------------
# builder: materialise the SQLite corpus from the checked-in JSONL datasets.
# build-sqlite-database.ts only needs config/, datasets/*/manifest.json,
# datasets/registry.json and datasets/**/data/core/**/*.jsonl.
# ---------------------------------------------------------------------------
FROM deps AS builder

COPY apps/api/ ./apps/api/
COPY packages/ ./packages/
COPY scripts/ ./scripts/
COPY config/ ./config/
COPY datasets/ ./datasets/

RUN bun run build:sqlite

# ---------------------------------------------------------------------------
# runtime: Node 22 Alpine (provides native node:sqlite DatabaseSync),
# non-root, read-only root filesystem. Seeds /data from CORPUS_DB_URL or baked DB.
# ---------------------------------------------------------------------------
FROM node:22-alpine AS runtime

WORKDIR /app

# Patch Alpine base packages so the runtime image does not ship known HIGH CVEs.
RUN apk upgrade --no-cache

ENV NODE_ENV=production \
    PORT=3030 \
    HOST=0.0.0.0 \
    TZ=UTC \
    LOG_LEVEL=info \
    CORPUS_DB_PATH=/data/corpus.sqlite

RUN mkdir -p /data /app/dist && chown -R node:node /data /app/dist

COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/bun.lock ./bun.lock
COPY --from=builder /app/tsconfig.json ./tsconfig.json
COPY --from=builder /app/apps/api ./apps/api
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/config ./config
COPY --from=builder /app/dist/corpus.sqlite ./dist/corpus.sqlite

COPY <<'EOF' /usr/local/bin/docker-entrypoint.sh
#!/bin/sh
set -eu

src=/app/dist/corpus.sqlite
dst="${CORPUS_DB_PATH:-/data/corpus.sqlite}"

if [ ! -s "$dst" ]; then
  case "$dst" in
    /data/*)
      mkdir -p "$(dirname "$dst")"
      if [ -n "${CORPUS_DB_URL:-}" ]; then
        node -e "const fs=require('fs'),{Readable}=require('stream'),{pipeline}=require('stream/promises');(async()=>{const r=await fetch(process.env.CORPUS_DB_URL);if(!r.ok||!r.body)throw new Error('HTTP '+r.status);await pipeline(Readable.fromWeb(r.body),fs.createWriteStream(process.argv[1]));})().catch(e=>{console.error(e);process.exit(1);})" "$dst.tmp"
        mv "$dst.tmp" "$dst"
      elif [ -s "$src" ]; then
        cp "$src" "$dst.tmp"
        mv "$dst.tmp" "$dst"
      else
        echo "corpus database missing at $dst and $src; set CORPUS_DB_URL or mount volume" >&2
        exit 1
      fi
      ;;
    *)
      echo "corpus database missing at $dst; mount a file there or use /data/corpus.sqlite" >&2
      exit 1
      ;;
  esac
fi

exec "$@"
EOF

RUN chmod 0755 /usr/local/bin/docker-entrypoint.sh

USER node

EXPOSE 3030

ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
CMD ["./node_modules/.bin/tsx", "apps/api/src/server.ts"]

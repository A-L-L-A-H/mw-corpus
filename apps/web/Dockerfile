# syntax=docker/dockerfile:1.7

# ---------------------------------------------------------------------------
# deps: install web app dependencies from its own lockfile
# ---------------------------------------------------------------------------
FROM oven/bun:1.4.5-alpine AS deps

WORKDIR /app/apps/web
ENV BUN_INSTALL_CACHE_DIR=/root/.bun/install/cache

COPY apps/web/package.json apps/web/bun.lock ./

ARG NEXT_PUBLIC_RGBL_API_URL=http://corpus-engine:3030
ENV NEXT_PUBLIC_RGBL_API_URL=${NEXT_PUBLIC_RGBL_API_URL}

RUN --mount=type=cache,target=/root/.bun/install/cache \
    bun install --frozen-lockfile

# ---------------------------------------------------------------------------
# builder: build the Next.js static export
# ---------------------------------------------------------------------------
FROM deps AS builder

COPY apps/web/ ./

RUN rm -rf .next && \
    mkdir -p public/vendor/sqlite-httpvfs && \
    cp node_modules/sql.js-httpvfs/dist/sqlite.worker.js public/vendor/sqlite-httpvfs/sqlite.worker.js && \
    cp node_modules/sql.js-httpvfs/dist/sql-wasm.wasm public/vendor/sqlite-httpvfs/sql-wasm.wasm && \
    node scripts/ensure-catalog.mjs && \
    ./node_modules/.bin/tsc --noEmit && \
    ./node_modules/.bin/next build

# ---------------------------------------------------------------------------
# runtime: serve static files with a lightweight server
# ---------------------------------------------------------------------------
FROM oven/bun:1.4.5-alpine AS runtime

WORKDIR /app

RUN apk upgrade --no-cache && \
    apk add --no-cache curl

ENV NODE_ENV=production \
    PORT=5174 \
    HOST=0.0.0.0

COPY --from=builder --chown=bun:bun /app/apps/web/out ./out

USER bun

EXPOSE 5174

CMD ["bun", "-e", "const http=require('http'),fs=require('fs'),path=require('path');const root=path.resolve('out');const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.wasm':'application/wasm'};http.createServer((req,res)=>{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/')p='/index.html';let f=path.join(root,p);if(!f.startsWith(root)){res.writeHead(403).end();return;}if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){f=path.join(root,'404.html');if(!fs.existsSync(f)){res.writeHead(404).end('Not found');return;}}res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);}).listen(Number(process.env.PORT||5174),'0.0.0.0');"]
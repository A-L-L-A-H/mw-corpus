# CI/CD Architecture

This document describes the GitHub Actions pipeline for `A-L-L-A-H/mw-corpus`. The pipeline is intentionally split into small, independently readable workflows with one shared safety contract. `release.yml` is owned by the release track and is the only workflow permitted to mutate GitHub state.

## 1. Design rules

- **Approved runners only.** Every job uses either GitHub-hosted `ubuntu-latest` or the organization's self-hosted runners with labels `[self-hosted, Linux, X64, default]`. Unmanaged runners are forbidden.
- **Bun-only installs.** Root dependencies use `bun install --frozen-lockfile` with the tracked root `bun.lock`. `apps/web` is excluded from the root workspace and has its own `apps/web/bun.lock` and frozen install.
- **Pinned actions only.** Every `uses:` is pinned to a 40-character commit SHA. `setup-bun` is pinned at `v2.2.0`; release tooling and scanners are pinned at their reviewed SHAs.
- **Least privilege.** All non-release workflows use `contents: read` and no write scopes. `release.yml` is the sole exception, with protected `contents` and `packages` write scopes.
- **Fail closed.** A pipeline is green only when its aggregation job reports success for every required gate.
- **No duplicate runs.** CI, Docker, and Security collapse PR/push events for the same commit into one concurrency group per commit SHA.

## 2. Workflow map

| Workflow | Trigger | Purpose | Mutation |
|---|---|---|---|
| `ci.yml` | PR to `dev`/`main`, push to `dev`/`main`, dispatch | Safety gate, canonical corpus/application gate, API smoke, web verification | None |
| `docker.yml` | PR to `dev`/`main`, push to `dev`/`main`, dispatch | Compose validation, image build, container startup, health and route smoke | None |
| `security.yml` | PR to `dev`/`main`, push to `dev`/`main`, dispatch | Dependency audit, repository secret scan, image vulnerability scan | None |
| `release.yml` | Tag/dispatch, owned by release track | Protected release build, release creation, image publication | Allowed exception |
| Manual audit workflows | `workflow_dispatch` only | Upstream, materialization, branch-policy, catalog, browser DB, integration rehearsal checks | None |

Read-only browser database verification lives in `publish-browser-db.yml`. It uploads a candidate artifact; release creation is reserved for `release.yml`.

## 3. CI job DAG

```text
workflow_dependency = safety gate (shared contract enforced by script)
                              |
             +----------------+----------------+
             |                                  |
     core gates & API                     web gates
             |                                  |
             +----------------+----------------+
                              |
                         ci-complete
```

### 3.1 `workflow-safety`

Runs before all other CI jobs:

- `node --test scripts/workflow-safety.test.mjs`
- `git diff --check`

The test verifies that:

- every workflow except `release.yml` is read-only and non-mutating;
- `release.yml` uses bun, frozen installs, release scripts, environment protection, and is the only workflow allowed `gh release create`;
- all actions are SHA-pinned;
- all runners use approved labels: GitHub-hosted `ubuntu-latest` or org self-hosted `[self-hosted, Linux, X64, default]`;
- no workflow uses pnpm, `npx`, or `npm ci/install/run/test`;
- dependency installs are frozen;
- Docker and security workflows contain their required scanners and smoke checks;
- primary workflows cache the Bun install store.

### 3.2 `core`

Runs the canonical full gate and then exercises the live Fastify API:

1. `bun install --frozen-lockfile`
2. `bun run check` — this is the repository's full gate. It includes corpus validation, typechecking, the 435-test suite, and the build.
3. Launch `bun run serve` on port `3199`.
4. Wait for `/v1/health` and assert:
   - `/v1/health` reports `"status":"healthy"`;
   - `/metrics` exposes `corpus_indexed_records_total`;
   - `/v1/traditions` reports `"success":true`;
   - `/v1/search?q=mercy&limit=5` reports `"success":true`.

Failure logs are uploaded as `ci-core-failure-<sha>`. The smoke evidence is uploaded as `ci-api-smoke-<sha>` on success.

### 3.3 `web`

Validates the independent web project:

1. `node scripts/export-web-catalog.mjs --check`
2. `node scripts/build-browser-search-db.mjs`
3. `node scripts/chunk-browser-search-db.mjs`
4. `node scripts/prepare-local-browser-db.mjs`
5. In `apps/web`: `bun install --frozen-lockfile`, `bun run typecheck`, `bun run test`, `bun run build`.

The repository has no separate lint or format script; whitespace hygiene is enforced by `git diff --check`, and static analysis is enforced through TypeScript typechecking inside the core and web gates.

### 3.4 `ci-complete`

Always runs after its dependencies and fails unless `workflow-safety`, `core`, and `web` all report `success`. Configure this job as the required branch-protection check.

Current live blocker: the `main` ruleset still requires `verify` and `commitlint`, and the `v*` ruleset requires `security`; this pipeline emits `ci-complete`, `docker`, and `security-complete`. A repository owner must align the required check contexts — without weakening or renaming checks to force green — before `dev → main` promotion and tag creation can pass.

## 4. Docker validation DAG

```text
compose-and-container:
  checkout -> setup bun/node -> restore cache -> frozen root install
           -> docker compose config -> buildx build (gha cache)
           -> docker run -> healthcheck wait -> route smoke
           -> upload logs/evidence -> remove container
```

- `docker compose config --quiet` validates the service definition before any build.
- The image is built with `docker buildx build --load`, `cache-from type=gha`, and `cache-to type=gha,mode=max`.
- The container is published on host port `3198` and must reach Docker `healthy` before route smoke tests run.
- The same health, metrics, traditions, and search assertions as CI are used.
- On failure, Compose config, container logs, and response captures are uploaded as `docker-validation-failure-<sha>`.
- On success, the rendered Compose config and smoke summary are uploaded as `docker-validation-evidence-<sha>`.
- The container is removed with `if: always()` so no runner-local state leaks into later steps.

## 5. Security DAG

```text
dependency-audit  -> bun audit (root) + bun audit (apps/web)
secret-scan       -> Trivy filesystem secret scan
container-scan    -> cached image build + Trivy CRITICAL/HIGH vulnerability scan
                              |
                       security-complete
```

- Dependency audit uses `bun audit --audit-level high` against both lockfiles.
- Secret scanning uses the pinned Trivy action with `scanners: secret` over full checkout history. This is the license-free equivalent of the gitleaks action; the repository is under an organization account, so using the gitleaks GitHub Action would require a `GITLEAKS_LICENSE` secret.
- Container scanning builds the same production image as Docker validation, then runs Trivy with `ignore-unfixed: true`, `vuln-type: os,library`, and `severity: CRITICAL,HIGH`.
- No SARIF upload or `security-events: write` is used; findings fail the job directly.
- A license-check gate is currently N/A: no dependency-license checker is declared in the workspace.

## 6. Cache strategy

| Cache | Key | Restored by |
|---|---|---|
| Bun install store (`~/.bun/install/cache`) | `${{ runner.os }}-bun-${{ hashFiles('bun.lock', 'apps/web/bun.lock') }}` | CI core/web, Docker, Security dependency audit |
| Docker BuildKit layers | GitHub Actions cache backend (`type=gha`) | Docker validation and Security container scan |

Both Bun lockfiles participate in the cache key so a change in either project invalidates the shared install cache. A cache miss never bypasses `bun install --frozen-lockfile`.

## 7. Permissions and secrets

| Surface | Permission |
|---|---|
| Non-release workflows | `contents: read` |
| Artifact upload | GitHub runtime token; no repository write scope |
| `release.yml` | Protected exception; `contents: write`, `packages: write`, environment protection |
| Checkout | `persist-credentials: false` everywhere |

No workflow hardcodes a secret. Existing manual workflows that need upstream or GitHub tokens continue to read them from `secrets.*` or `${{ github.token }}` at runtime.

## 8. Failure handling

- Any failed job uploads the diagnostics defined for that workflow; artifact uploads on failure use `if-no-files-found: warn` so a missing optional log never masks the original failure.
- Aggregation jobs convert skipped or failed dependencies into a failing required check.
- A new commit produces a new SHA and a new concurrency group; stale results never apply.
- Release must not be promoted from a failed or missing CI/Docker/Security/aggregation check. Branch protection and the release environment are the enforcement points; CI itself never publishes.

## 9. Local reproduction

```bash
export BUN_VERSION=1.4.5
bun install --frozen-lockfile
node --test scripts/workflow-safety.test.mjs
git diff --check
bun run check

# API smoke, equivalent to CI
bun run build:sqlite
PORT=3199 HOST=127.0.0.1 bun run serve &
curl --fail http://127.0.0.1:3199/v1/health
curl --fail http://127.0.0.1:3199/metrics
curl --fail http://127.0.0.1:3199/v1/traditions
curl --fail 'http://127.0.0.1:3199/v1/search?q=mercy&limit=5'

# Web gates
(cd apps/web && bun install --frozen-lockfile)
node scripts/export-web-catalog.mjs --check
node scripts/build-browser-search-db.mjs
node scripts/chunk-browser-search-db.mjs
node scripts/prepare-local-browser-db.mjs
(cd apps/web && bun run typecheck && bun run test && bun run build)

# Container gates
docker compose config --quiet
docker buildx build --load --tag mw-corpus-local .
docker run --rm -p 3198:3030 -e PORT=3030 mw-corpus-local

# Security gates
bun audit --audit-level high
(cd apps/web && bun audit --audit-level high)
```

Workflow lint during development:

```bash
actionlint .github/workflows/*.yml
```

## 10. Troubleshooting

| Symptom | Likely cause | Action |
|---|---|---|
| Safety test fails on `pnpm` | A workflow still uses a legacy package manager | Replace with `bun install --frozen-lockfile` or `bun run <script>` |
| Safety test reports release mutation outside `release.yml` | A manual workflow writes refs/releases | Remove mutation and upload an artifact instead |
| `bun install --frozen-lockfile` fails | Root `bun.lock` or `apps/web/bun.lock` is stale | Regenerate the relevant lockfile in its owning track, then rerun |
| Web build fails on missing corpus DB | Browser DB generation was skipped | Run the three `scripts/build-browser-search-db.mjs`, `chunk-browser-search-db.mjs`, and `prepare-local-browser-db.mjs` steps |
| API health times out in CI | `bun run build:sqlite` did not produce `dist/corpus.sqlite`, or port is occupied | Inspect `artifacts/api-smoke.log` and confirm `PORT=3199` |
| Container never becomes healthy | Docker healthcheck cannot reach `/v1/health`, or the app binds the wrong interface | Check `artifacts/docker-container.log` and `PORT=3030` inside the container |
| Trivy image scan fails | High/critical vulnerability with a fixed version available | Upgrade the pinned dependency/image base in its owning track; do not lower severity |
| Trivy secret scan flags a match | Real secret or test fixture resembles one | Rotate if real; if false positive, add a narrowly scoped suppression in the scanner configuration through its owning track |
| Aggregation check fails but all visible jobs look green | A dependency job was skipped or cancelled | Read the aggregation log for `skipped`/`cancelled` results |

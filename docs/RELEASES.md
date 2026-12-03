# Release model

MoonWitness Corpus keeps four version domains separate:

1. **Spec version** — owned by `spec/` and schema/profile contracts (currently `0.1`).
2. **Package version** — SemVer in each package `package.json`.
3. **Dataset version** — SemVer in each dataset `manifest.json`.
4. **Aggregate corpus release version** — SemVer in `release/corpus-release.json`.

Changing one domain never implicitly rewrites another.

## Local release build

After a normal corpus build, using the tracked Bun lockfiles:

```bash
bun install --frozen-lockfile
bun run build:release
```

`build:release` creates deterministic release material under `dist/release/`:

- npm tarballs for packages in `release/package-contract.json`;
- `corpus.jsonld`, `ro-crate-metadata.json`, and the consumer bundle;
- `release-manifest.json` with versions, datasets, and artifact digests;
- `SHA256SUMS`.

Verify determinism and the aggregate gate with:

```bash
bun run release:changelog:check
bun run release:verify
bun run check:release
```

`release:verify` rebuilds twice and requires byte-identical manifest and checksum files. `check:release` is the aggregate release gate; `release:changelog:check` fails when generated `CHANGELOG.md` is stale. Do not hand-edit `CHANGELOG.md`; it is generated from `release/changes/`.

## Automated pipeline

`.github/workflows/release.yml` implements:

`DEV → CI → QUALITY GATES → MERGE MAIN GATE → BUILD → VERSION → RELEASE → DEPLOY → HEALTHCHECK → ROLLBACK`

Triggers:

- `push` of a stable `vMAJOR.MINOR.PATCH` tag;
- `workflow_dispatch` on `main`, with `version` required, optional exact `commit`, and optional `deploy`.

The workflow never triggers on untrusted branch events. It refuses to publish from `dev`. Promotion from `dev` to `main` is a separate approved PR; the workflow only verifies that the exact release commit is the current `main` HEAD. It never force-pushes, retags, merges, or bypasses branch protection.

Gates and artifacts:

1. **Preflight / merge gate:** validates stable SemVer, exact commit, `main` ancestry, release identity, lockfiles, Dockerfile parity, existing tags/releases, and previous stable tag.
2. **CI:** `bun install --frozen-lockfile`, `bun run check`, and `/v1/health`, `/metrics`, `/v1/traditions`, `/v1/search` smoke checks.
3. **Quality:** `bun run release:changelog:check`, `bun run build:release`, `bun run release:verify`, `bun run check:release`, then a reproducible tar.gz plus SHA-256 checksum and release notes.
4. **Version:** creates an annotated `v*` tag only after gates pass; tag pushes skip creation and verify the tag instead.
5. **Build:** pushes GHCR images tagged with version, full commit SHA, and `latest` only for stable SemVer.
6. **Release:** verifies tag and checksums, then creates a GitHub Release with the bundle and checksum.
7. **npm:** publishes only when `release/package-contract.json` enables it and `NPM_TOKEN` exists; otherwise it prints an explicit skip message.
8. **Deploy / health / rollback:** requires the `production` environment credentials, deploys via SSH Docker Compose override, checks health and smoke endpoints, and redeploys the previous immutable stable image on failure. Manual dispatch deploys only with `deploy=true`; stable tag pushes deploy automatically.

Secrets are never echoed. `NPM_TOKEN`, `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_SSH_KEY`, `DEPLOY_APP_DIR`, `DEPLOY_KNOWN_HOSTS`, and `HEALTHCHECK_URL` belong to the `production` environment. GHCR uses `GITHUB_TOKEN` with `packages: write`.

## Procedure

1. Land the change plan, generated changelog, and tests on `dev`.
2. Run local gates above and the CI workflow on the exact `dev` commit.
3. Open an approved PR `dev → main`; required checks must be green on the exact head.
4. After merge, dispatch the release on `main` with the stable version, or push the verified stable tag.
5. Watch all jobs. A failed gate, missing credential, or failed healthcheck is not a release.
6. If deployment fails, verify the rollback job result before declaring recovery.

## Current blockers (observed 2026-12-04)

No production release can honestly proceed yet:

- `dev` is fast-forwardable over `main` (`main` 0 behind, `dev` 129 ahead: `534a218` → `27d72dd`), but active rulesets require `verify` and `commitlint` contexts on `main` and `verify`, `commitlint`, `security` on `v*` tags. Those contexts are not currently produced by the active workflow set.
- Tag creation is blocked by required checks that cannot exist before the tag is pushed; the ruleset must be corrected by an authorized owner. Never bypass it.
- `gh api` reported no repository secrets and no environments. The `production` environment and deployment credentials do not exist yet.
- `git ls-remote --tags origin` returned zero tags. The local `v0.1.0` tag is not published, so no previous stable image exists for automatic rollback.
- The remote default branch has no `release.yml`; the active remote workflow list contains only CI and Promote. The local pipeline must be reviewed, merged, and enabled before it can run remotely.
- The local Bun package-manager migration is incomplete in Git: `bun.lock` and `apps/web/bun.lock` are still untracked, and these workflow/docs changes are not on `main`. Until merged and tracked remotely, CI release jobs cannot install from frozen lockfiles or load this pipeline.

These are infrastructure and authorization blockers, not reasons to weaken a gate.

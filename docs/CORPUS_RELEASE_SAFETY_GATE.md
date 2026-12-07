# Corpus Release Safety Gate — Fail-Closed Policy

> Implementation tracking: [#400 / FIX-005](https://github.com/bjo163/moonwitness-corpus/issues/400). This policy fails closed while branch histories, exact-head evidence, and rights verification are incomplete.

## Current gate

`.github/workflows/release.yml` is a **protected release pipeline**, not a `dev` auto-promoter. It runs only on a stable `v*` tag push or a protected `workflow_dispatch` on `main`. It may publish only after preflight, CI, deterministic release quality gates, and the production environment have all succeeded.

Publication is fail-closed:

- exact SemVer `MAJOR.MINOR.PATCH` and exact commit are required;
- the release commit must equal `main` HEAD;
- root and web `bun.lock` must be tracked and `bun install --frozen-lockfile` must succeed;
- `bun run release:changelog:check`, `bun run build:release`, `bun run release:verify`, and `bun run check:release` must pass;
- tag, GitHub Release, GHCR image, npm publish, deployment, healthcheck, and rollback are separate gated jobs;
- no force-push, retag, direct `dev` push, or untrusted `pull_request` publication is allowed.

`.github/workflows/publish-browser-db.yml` is read-only candidate verification plus artifact upload. `.github/workflows/generate-web-catalog.yml` verifies the committed catalog and never writes to a canonical branch.

## Version policy and changelog

[`docs/RELEASE_VERSION_POLICY.md`](RELEASE_VERSION_POLICY.md) defines the spec/package/dataset/corpus version domains and the change-plan workflow. `CHANGELOG.md` is generated from `release/changes/` by `bun run release:changelog`; release gates fail closed when it is stale via `bun run release:changelog:check`. Regression coverage lives in `scripts/release-gates.test.ts` and CI safety coverage in `scripts/workflow-safety.test.mjs`.

## Rollback

- Published tags (`v*`, `browser-db-*`) are immutable; never retarget or force-update them.
- Consumers pin the immutable tag plus checksum manifest; `dev`, `main`, and `latest` are not stable production identities.
- The release workflow redeploys the previous immutable stable tag when deploy or healthcheck fails; if none exists, rollback fails closed with a manual-recovery message.
- npm publication cannot be deleted safely; a bad npm release requires a new patch version and deprecation, never a retag.

## Requirements before a real release

- Accepted change plan with SemVer impact and reviewed source rights.
- Green exact-head CI and quality gates for the final candidate SHA.
- `main` promotion through PR after required check contexts (`verify`, `commitlint`, `security`) actually exist and pass.
- `production` environment configured with deploy/health secrets; `NPM_TOKEN` only if npm publication is explicitly authorized.
- At least one immutable stable tag published before automatic rollback can resolve a previous version.
- Current blocker evidence: live `dev`/`main` histories do not share a common ancestor; rulesets require checks not currently emitted; no repository secrets, no `production` environment, and no published tags exist. **No production release is approved.**

## Evidence discipline

Historical failed or green actions do not prove the current candidate state. Always re-run checks on the exact final SHA and record command output, commit SHA, and observation time.

Related: [#395](https://github.com/bjo163/moonwitness-corpus/issues/395) corpus integrity, [#399](https://github.com/bjo163/moonwitness-corpus/issues/399) merge inventory, [#398](https://github.com/bjo163/moonwitness-corpus/issues/398) branch protections, [#397](https://github.com/bjo163/moonwitness-corpus/issues/397) CI.

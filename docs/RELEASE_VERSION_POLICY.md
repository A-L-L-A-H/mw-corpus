# Release Version and Changelog Policy

This policy separates the four version domains and defines the only supported way to change them. It implements the [#400 / FIX-005](https://github.com/bjo163/moonwitness-corpus/issues/400) release contract without automatic or time-based bumps.

## Version domains

| Domain | Owner | Bump input | Notes |
|---|---|---|---|
| Spec version | `spec/` and `packages/schema` | Separate spec change process | Release plans cannot modify it. |
| Package version | Each `packages/*/package.json` named in `release/package-contract.json` | `packages` object in a release change plan | Only contract-listed packages. |
| Dataset version | The dataset manifest under `datasets/<id>/` | Dataset/source change process | Release plans cannot modify it. |
| Aggregate corpus release | `release/corpus-release.json` | `corpusRelease` in a release change plan | Identifies the consumer bundle. |

The root package version and the aggregate corpus release version must match the stable release version before a `v*` tag is accepted.

## Change plans

A release is driven by a checked-in JSON change plan in `release/changes/`:

```json
{
  "format": "moonwitness-release-change-v1",
  "summary": "Describe the public change in one sentence.",
  "packages": { "@moonwitness/corpus-core": "patch" },
  "corpusRelease": "patch"
}
```

Rules:

- `summary` is required and is rendered into the human-readable changelog.
- Allowed bumps are exactly `patch`, `minor`, and `major`.
- Empty plans are valid no-ops.
- Invalid plans fail before any version file is written or the plan is consumed.
- Applying a plan moves it to `release/changes/applied/`; replaying the same path cannot bump twice.

Apply with:

```bash
bun run release:version release/changes/<plan>.json
bun run release:changelog
```

## Changelog

`CHANGELOG.md` is generated deterministically from pending and applied plans plus the aggregate corpus version:

```bash
bun run release:changelog         # regenerate
bun run release:changelog:check   # fail closed when stale
```

The release workflow runs `bun run release:changelog:check`, and `build:release` / `check:release` enforce the same gate. The generated file contains no timestamps or environment data, so the same commit always produces byte-identical output. Do not hand-edit `CHANGELOG.md`; workflow release notes embed the generated file instead.

## No-op and failure behavior

- Unchanged source or an empty plan set: no package or corpus version change.
- Invalid plan or failed validator: the command fails before writing versions or consuming the plan.
- Duplicate invocation: the consumed plan is gone, so a second call cannot bump again.
- Same source + lockfiles + plan: `bun run release:verify` rebuilds twice and requires identical hashes.
- Failed gate: zero tags, zero release assets, zero npm publication, and no deployment.

## Promotion and publication

1. Land the change and its plan/changelog through a PR into `dev`.
2. Run `bun run check:release` and the CI workflow on the exact `dev` commit.
3. Promote `dev` to `main` through an approved PR with required checks green.
4. Dispatch the release on `main` with stable SemVer `MAJOR.MINOR.PATCH`, or push the verified `v*` tag.
5. The workflow creates the tag only after CI and quality gates, pushes GHCR version/SHA/`latest` image tags, creates the GitHub Release, and publishes npm packages only if the contract and `NPM_TOKEN` authorize it.
6. Browser database publication remains a separate opt-in manual workflow; it is not implied by a corpus release.

Rollback remains governed by [CORPUS_RELEASE_SAFETY_GATE.md](CORPUS_RELEASE_SAFETY_GATE.md): immutable tags, no retag, previous tag plus `SHA256SUMS`, npm deprecation instead of deletion.

## Current enforcement blockers

As observed on 2026-12-04, the active `v*` tag ruleset requires `verify`, `commitlint`, and `security` checks before tag creation, while the active workflow set does not provide those contexts. Required `verify` and `commitlint` checks also gate `main`. No repository secrets or `production` environment were configured, and no stable tags were published remotely. These blockers must be resolved by authorized repository owners; the workflow fails closed and does not bypass them.

# Branching Contract

This repository uses **exactly two permanent branches**:

- `main`: stable, release-ready state.
- `dev`: active development, data curation, and integration.

Temporary branches may exist only for reviewable PR work and must be deleted after merge. No other permanent branches are used.

## Required flow

1. Develop and validate changes on `dev`.
2. Run local gates and CI on the exact `dev` commit:
   ```bash
   bun install --frozen-lockfile
   bun run check:release
   ```
3. Open a PR `dev → main`. Do not push directly to `main`.
4. Require a maintainer review, resolved review threads, and green `verify` and `commitlint` checks on the exact PR head.
5. Merge with the approved merge/squash path allowed by the active ruleset. Do not rewrite history or force-push.
6. Release only from the resulting `main` HEAD using `.github/workflows/release.yml`.

## Repository enforcement observed 2026-12-04

Classic branch protection endpoints returned 404, but active repository rulesets are authoritative:

- Ruleset `28227410`, `Protect main branch`, targets `refs/heads/main`:
  - pull request required;
  - required status checks `verify` and `commitlint` with strict head policy;
  - review threads must be resolved;
  - configured approving review count is currently **0** — policy still requires human review;
  - deletion and non-fast-forward pushes blocked.
- Ruleset `28227411`, `Protect version tags`, targets `refs/tags/v*`:
  - deletion and non-fast-forward updates blocked;
  - required status checks `verify`, `commitlint`, and `security`.

Verify current rulesets with:

```bash
gh api repos/A-L-L-A-H/mw-corpus/rulesets
gh api repos/A-L-L-A-H/mw-corpus/rulesets/28227410
gh api repos/A-L-L-A-H/mw-corpus/rulesets/28227411
```

If required checks do not exist on the exact head or tag candidate, the operation is blocked. Never disable, rename, or bypass a required check.

## Branch relationship

At audit time:

- `main` = `534a21893728de64b5f28f27ea600e8609d7b8c4`
- `dev` = `27d72dd27420c7d11dd148b179d5515c0ead0a77`
- `git merge-base --is-ancestor main dev` passed.
- `git rev-list --left-right --count main...dev` = `0 129`.

`dev` is therefore fast-forwardable over `main`. This is a Git fact only; it does not override ruleset checks or approval requirements.

## Release workflow boundary

`.github/workflows/release.yml` does **not** merge `dev` into `main`. It fails closed unless the exact release commit is already `main` HEAD. Publication is limited to stable `v*` tags or protected manual dispatch on `main`. Deployment requires the `production` environment and real credentials. Rollback redeploys the previous immutable stable image; it never retags.

## Current blockers

- Required `verify`, `commitlint`, and `security` contexts are not produced by the active remote workflow set.
- The `v*` tag ruleset demands checks before tag creation, so tag publication is blocked until the ruleset is corrected by an authorized owner.
- No `production` environment or deployment secrets were configured.
- No stable tags were published remotely, so automatic rollback has no previous production image.

Related: [FIX-003 / #396](https://github.com/bjo163/moonwitness-corpus/issues/396), [FIX-006 / #398](https://github.com/bjo163/moonwitness-corpus/issues/398), [FIX-001 / #399](https://github.com/bjo163/moonwitness-corpus/issues/399), [FIX-005 / #400](https://github.com/bjo163/moonwitness-corpus/issues/400).

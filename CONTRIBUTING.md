<<<<<<< HEAD
# Contributing to mw-corpus

Thank you for considering contributing to this MoonWitness repository!

## Quick Start

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Make your changes
4. Run verification: `./mw-ws.sh test mw-corpus` (or the repo-specific test command)
5. Submit a pull request

## Commit Convention

We follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` — new feature
- `fix:` — bug fix
- `docs:` — documentation only
- `chore:` — maintenance, build, deps
- `refactor:` — code change without behavior change
- `test:` — adding or fixing tests

## Code Quality

All changes must pass the repository's verification commands (see README.md Quick start / Verify sections).

## Reporting Issues

Use the GitHub issue tracker. Include:
- Steps to reproduce
- Expected vs actual behavior
- Environment details

## Security

For security issues, see [SECURITY.md](SECURITY.md) or email the maintainers directly.
=======
# Contributing

MoonWitness Corpus treats data changes as reviewable scholarly/software artifacts.

## Rules for v0.1

1. Do not add a domain-specific field to the core schema when the concept can be represented as an entity, assertion, vocabulary term, or profile extension.
2. Do not use database IDs as canonical identifiers.
3. Do not add redistributed source text without explicit provenance and rights/license metadata.
4. Do not convert uncertainty, disagreement, or community-specific positions into unqualified booleans.
5. Machine-derived records must retain derivation/provenance and must not silently replace source-preserving records.
6. Generated indexes, embeddings, database projections, and build artifacts are not canonical source data.

Run `bun run check` before opening a pull request.

See [`docs/CURATION_WORKFLOWS.md`](docs/CURATION_WORKFLOWS.md) for the curator/reviewer roles, source and rights review, evidence review, reconciliation policy, and dataset authoring checklist.
>>>>>>> dev

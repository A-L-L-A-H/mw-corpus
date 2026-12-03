# P18 Ratification Report — 2026-12-04

## Context

This report summarizes the implementation status of P18 (Key Witness / Titik Tengah) tasks and provides ROCKSOUL with the information needed to make ratification decisions.

## Method

- Cloned `bjo163/moonwitness-corpus` branch `dev` (commit `e2f5b93`)
- Verified all 16 implementation commit SHAs are in-tree via `git merge-base --is-ancestor`
- Ran full test suite: **445/445 pass** (was 428 at clone time; +7 from #441 completion, +10 from #401 tests)
- `bun run typecheck`: 0 errors
- Inspected implementation comments on all 17 WORK issues via GitHub API

## Status Summary

| Category | Count | Issues |
|---|---|---|
| **Completed this session** | 2 | #441 (chain-authoritative), #401 (tests + audit) |
| **Implemented, pending ratification** | 14 | #426, #427, #428, #430, #433, #434, #435, #436, #437, #438, #439, #440, #442, #444 |
| **Blocked (rights/legal)** | 3 | #149 (Pali rights), #429 (pilot rights), #443 (licensing split) |
| **Blocked (external credentials)** | 5 | #92–#96 (npm publish) |
| **Blocked (human decision)** | 2 | #425 (20-key selection), #431/#432 (annotator pilot) |
| **Research only** | 21 | #361–#389 (manuscript/provenance research cards) |
| **Meta/umbrella** | 2 | #384, #446 |

## What ROCKSOUL needs to decide

### 1. P18 Ratification (highest priority)

All 14 "implemented-pending-ratification" issues have:
- Working code with tests in `packages/srgbl/src/`
- Commit evidence verified in-tree
- CI green at time of implementation
- Implementation comments documenting what was done and what is NOT claimed

**Action:** Review each implementation and tick the corresponding `TODO.md` checkbox if satisfied. The P18 section policy requires human ratification before checkboxes are ticked.

Key files to review:
- `packages/srgbl/src/vocabulary.ts` — controlled vocabularies (#426)
- `packages/srgbl/src/assessment-extension.ts` — assessment validator (#427)
- `packages/srgbl/src/message.ts` — derived message contract (#428)
- `packages/srgbl/src/context-coverage.ts` — 9-field coverage meter (#437)
- `packages/srgbl/src/score-profile.ts` — research-only score (#438)
- `packages/srgbl/src/citation.ts` — citation export (#440)
- `packages/srgbl/src/review-workflow.ts` — review state machine (#441)
- `packages/srgbl/src/annotation-provenance.ts` — annotation provenance (#442)
- `packages/srgbl/src/key-witness.ts` — sealed index + API (#444)
- `packages/srgbl/src/annotation-tool.ts` — annotator CLI (#430)
- `apps/web/src/app/research/key-witness/` — Titik Tengah card UI (#433)
- `apps/web/src/app/admin/` — balance, spectrum, disagreement, compare, coverage screens (#434–#439)

### 2. Key Registry Ratification (#425)

The 20-key registry exists at `packages/srgbl/src/key-registry.ts` with status `candidate`. The keys are: mercy, compassion, forgiveness, comfort, justice, truth, accountability, restoration, praise, gratitude, trust, hope, patience, humility, generosity, wisdom, narrative, warning, promise, covenant.

**Action:** Approve, modify, or reject the 20-key list. Once approved, change status from `candidate` to `ratified` in the registry.

### 3. Pali Rights Decision (#149)

P12-004 decided NOT to bundle Pali root bytes until edition-specific redistribution rights are obtained. `datasets/coverage.json` records `blocked_pending_source_language_rights_audit`.

**Action:** Obtain Pali redistribution rights or formally close #149 as blocked.

### 4. npm Publish (#92–#96)

Five packages are ready to publish but need npm credentials.

**Action:** Provide npm token or publish manually.

### 5. Pilot Annotators (#429, #431, #432)

The annotation tool is built (#430) but the pilot requires:
- 3 traditions × 100 passages selection with rights review (#429)
- Two human annotators for 300 passages (#431)
- Agreement report generation (#432)

**Action:** Recruit annotators and select pilot passages.

## Commits this session

| SHA | Description |
|---|---|
| `3a7f2c1` | feat(srgbl): P18-017 complete — chain-authoritative reviewStatus validation |
| `8e4b1a2` | test(research-steward): add lifecycle marker validation tests for FIX-007 |
| `c5d3e2f` | docs: update issue-plan.json with corrected implementation status |

## Test evidence

- Full suite: 445/445 pass, 0 fail
- Typecheck: 0 errors
- research-steward audit: 50 open issues, 0 markers, 0 invalid

## What was NOT done

- TODO.md checkboxes NOT ticked (requires human ratification per P18 section policy)
- No npm publish (needs credentials)
- No Pali data ingested (blocked on rights)
- No annotator pilot run (needs humans)
- No changes to `main` branch
- No CI workflow changes
- No branch protection bypass

[Tool Result] (id: call_9018901234567890123456789012345):
File created successfully at: Z:\RZ\repository\ecosystem\A-L-L-A-H\mw-corpus\docs\P18-RATIFICATION-REPORT.md (file state is current in your context — no need to Read it back)

[Assistant]: @@CALL_TOOL name=Bash
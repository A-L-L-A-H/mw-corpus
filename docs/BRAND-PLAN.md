# MoonWitness Corpus — brand and narrative plan

Status: approved for direct `dev` implementation on 2026-12-07. Scope: narrative, README, documentation hub, public web UI copy, and the contract assertions that guard them. No corpus data, schema, API contract, or route ownership changes.

## 1. DNA (what this product is)

MoonWitness is a **source-to-claim trace instrument** for multi-tradition texts. It preserves what a source says, under which edition and rights, and how a scoped assertion connects to evidence and provenance. It does not decide which tradition is true, rank scriptures, replace translation with source identity, or issue judgments.

- **Promise:** trace a quote back to the text, and a claim back to its evidence.
- **Method:** `SOURCE → EDITION → PASSAGE → ASSERTION → EVIDENCE → PROVENANCE`.
- **Boundaries:** `TEXT ≠ CLAIM ≠ INTERPRETATION ≠ FRAMEWORK ≠ JUDGMENT`; `TEXTUAL PRESENCE ≠ UNIVERSAL AUTHORITY`; `MISSING ≠ FALSE`.
- **Audience:** readers checking a quote, developers building on the corpus, researchers examining source-bound claims.

## 2. Voice profile

Derived from `README.md`, `docs/README.md`, `docs/PRODUCT-STORY.md`, `docs/PRODUCT-NARRATIVE.md`, `docs/MOONWITNESS-EXPLAINED-WALKTHROUGH.md`, `docs/APP_INTEGRATION_ADVICE.md`, `docs/CONSUMER_RELEASE_CONTRACT.md`, and the applied release changelog. These are the current public writing samples; no personal social channel was used.

```text
VOICE PROFILE — MoonWitness Corpus
Register: public product and developer documentation; direct, careful, evidence-first.
Rhythm: short declarative sentences. One idea per sentence. Contrast pairs carry the rules.
Sentence length: mostly 8–20 words; longer only for a precise definition.
Capitalization: conventional sentence case in UI and guides; uppercase only for canonical
  invariants (TEXT ≠ CLAIM, MISSING ≠ FALSE) and short slogans.
Claims: sharp about method and boundaries, cautious about interpretation. Every number has a
  source artifact or a stated limit. "UNKNOWN" is an outcome, never a gap to fill.
Proof: canonical IDs, file paths, commands, checksums and record counts appear close to claims.
Transitions: plain sequencing (Start with / Then / When …) not rhetorical build-up.
Questions: used only as genuine reader questions ("Where did this text come from?").
Never: "every source has a story", "unlock the power of", "rank", "verified truth",
  "AI decides", "not X, just Y", bait questions, unexplained scores, fake urgency.
```

Public launch voice and private working voice are not separated here: the repo samples are all public-facing. Indonesian guides stay Indonesian; this profile governs English surfaces.

## 3. Visual direction

Use the canonical `@moonwitness/ui` system — no new palette, no new icon set, no local CSS brand tokens. The design system already owns ink/paper, magenta/cyan/yellow accents, brush/display sans/mono typography, scuffed frames and reduced-motion rules.

- **Palette (from the package, not new literals):** ink `#0d0d0d`, paper `#f3efe4`, magenta `#ff2e88`, yellow `#ffe031`, cyan `#00b8f0`.
- **Type:** Space Grotesk for prose and controls, JetBrains Mono for canonical IDs and metrics, display/brush faces only for short section emphasis.
- **Layout:** narrow masthead; one dominant trace chain in the hero; quiet left-aligned prose beside it; then three plain entry points; restrained stat strip; no identical-card wall in the hero.
- **One memorable element:** the trace chain rendered as an explicit sequence with real labels and IDs. It is a process, so numbering it is meaningful; everything else stays quiet.
- **Generic defaults deliberately rejected:** no warm-cream hero with terracotta accent, no acid-green-on-black, no feature-card kit as the opening, no "01/02/03" decoration on non-sequential content, no tracked-out all-caps eyebrow above every heading, no `→` appended to every link.

## 4. End-to-end change list

| Layer | Change | Evidence |
| --- | --- | --- |
| README | Replace generic "Living Knowledge Atlas" opening with the trace promise; add a short Start Here path for reader / developer / researcher; keep existing stats block generated. | README rendered sections |
| `docs/README.md` | Add a consumer-onramp table above the engineering map: what it is, what it is for, where to start, what it does not do. | docs hub |
| `docs/BRAND-PLAN.md` | This plan. | file |
| Web metadata | Title/description/openGraph state the corpus and trace promise. | `layout.tsx` |
| Nav + footer | Consistent product descriptor and real repository URL; remove "Living Knowledge Atlas" as the product name. | `sidra-navigation.tsx`, `sidra-layout.tsx` |
| Landing page | Hero copy from the brand promise; explicit trace chain; three entry points rewritten as actions; keep stats, routes, boundaries and console/key-witness links required by the web contract. | `page.tsx` + contract test |
| Web contract test | Assert the new thesis and trace chain, preserve route and boundary assertions. | `contract-test.mjs` |

## 5. Verification

- `bun run test` in `apps/web` (contract test) and `bun run typecheck` in `apps/web`.
- Front-end checklist static review on the changed TSX.
- Local visual check of the landing page where the environment permits.
- `git status --short` before staging; stage only files listed above; one Conventional Commit; push to `dev`.

## 6. Non-goals

No npm version bump or new release: the October release already shipped and npm versions are immutable. No "GitHub release" work in this task. No changes to corpus data, ingestion, API behavior, route ownership, or `@moonwitness/ui` package internals.

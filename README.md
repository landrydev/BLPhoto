# brandilandryphotography.ca

Astro, static output. Phases 0 to 5 of the build sequence in
[.agents/website-development-plan.md](.agents/website-development-plan.md) Part 8
are done. Phase 6 needs a lawyer, Phase 7 needs photographs, Phase 8 needs a
registered domain. See [.agents/build-roadmap.md](.agents/build-roadmap.md).

**This file owns how to run the build, and nothing else.** Every fact about the
business, the brand, the pricing, or the architecture lives in `.agents/`, and
[.agents/README.md](.agents/README.md) records which document owns which fact.
Restating any of it here would be the drift this project has already paid for.

---

## Commands

```bash
npm run build
```

Runs the source checks, then `astro build`, then the dist checks. A failing
check blocks the build, which blocks deploy. That is deliberate: development
plan §18, *"the build fails, not a reminder to be nicer."*

| | |
|---|---|
| `npm run dev` | dev server |
| `npm run build` | `check:source` → `astro build` → markdown mirrors → `check:dist` |
| `npm run check` | both check stages without rebuilding |
| `npm run check:selftest` | run every gate against a fixture built to break it |
| `npm run check:a11y` | C7b, Lighthouse accessibility. Needs Chrome |
| `npm run facts` | print the facts layer as a page consumes it |
| `npm run mirrors` | write a `.md` twin beside every built page |

**Run `check:selftest` before trusting a green build.** With no pages written,
the dist checks examine nothing and report SKIP rather than PASS. The self-test
is what proves they can fail at all.

---

## Where things are

```
src/data/          the facts layer. Every price, inclusion, and place
src/lib/           the render path from src/data to a page, and JSON-LD
src/styles/        tokens.css is brand-guidelines Part 2, transcribed
src/layouts/       the §12 semantic contract
src/components/    the pieces that put a fact on a page
src/content/       journal posts, as Markdown
src/pages/         nine pages, the journal, robots.txt, llms.txt, the feed
public/_headers    AIPREF Content-Usage per path. §16, layer 2
functions/         the contact handler, which does not exist yet. See its README
scripts/checks/    C1-C10, P1, P2, and the self-test
```

### The four rules that shape all of it

- **N1** — every word is in the initial HTML. Astro ships zero JS by default.
- **N3** — one fact, one source. A price is never typed into a template; C2
  fails the build on a currency symbol or a price literal in one.
- **N5** — URLs are permanent. `src/lib/routes.ts` is the registry, and a path
  is registered before a page file exists.
- **N6** — an undecided fact publishes its reason, never an empty string.

Full set, and the reasoning: run the `blp-site-rules` skill.

---

## Adding a page

1. Register the URL in `src/lib/routes.ts` if it is not already there. N5 makes
   it permanent the moment it ships.
2. Create the file in `src/pages/`. The navigation picks it up automatically:
   `NAV` renders only routes whose page exists, so a link into an unwritten
   page cannot ship and C6 stays meaningful throughout Phase 3.
3. Use `BaseLayout` or `ProseLayout`. The page supplies its own `h1` — §12
   requires exactly one, stating that page's subject.
4. Read facts through `src/lib/facts.ts`. Never retype one.

```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
import Price from '../components/Price.astro';
import { facts, canonical } from '../lib/facts';
---
<BaseLayout title="..." description="..." path="/pricing">
  <h1>...</h1>
  <Price packageId="an-afternoon" />
</BaseLayout>
```

An undecided fact renders through `<UndecidedFact />`, which refuses to render
an internal open item and throws on a blank reason. Only `status:
not-published` reaches a reader; see the note in `src/lib/undecided.ts`.

---

## Decisions taken on document conflicts

Contradictions found while building the scaffold. All but one are now decided;
each is recorded where it matters, in full, with what it cost.

| Where | Conflict | Decision, 2026-08-25 |
|---|---|---|
| tokens.css, **DECISION A** | the category line has two `opsz` values in Part 2 (9 and 24) | both stand, as separate tokens |
| tokens.css, **DECISION C** | Clay on Linen was 4.37:1, under the 4.5:1 AA wants, and scored 94 against C7b's floor of 95 | pairing approved, and **Clay darkened `#8A5F44` → `#875D43`** to earn it. Now 4.51 on Linen and 5.07 on Paper. Lighthouse 100. Changed at the source in brand-guidelines Part 2 |
| routes.ts, **NAV** | four pages had no route into them from the nav | all four added. Nine items |
| checks/lib/config.mjs, §07 | §07 and `business.yml` gave different service-area strings | `Greater Edmonton Area`. §07 updated to match, and its HTML export regenerated |
| turnaround.yml | `reason:` was serving both readers and developers | split into `reason:` (renders) and `note:` (never does) |
| the skill | the C1-C10 table is plan §18; the skill cited §15 | corrected in `blp-site-rules` |

**Still open — tokens.css, FLAG B.** Part 2 specifies no spacing scale, grid,
or breakpoint. Everything derived to fill that gap is individually marked
`[DERIVED]` so it can be found and replaced in one pass.

**One item needs approval:** the `reason:` on `turnaround.reply_to_enquiry` is
draft copy, marked as such in the file. Voice is Brandi's.

## Two standing rules with gates behind them

- **Competitors are never named** in this repo, in copy, data, or a comment.
  P2 fails the build on fifteen names. `.agents/competitor-analysis.md` owns
  the audit and is the only place they appear.
- **A `not-published` reason renders to a reader**, so it is copy, not a
  project note. C10 fails the build on a decision date, a file reference, or
  a document section number inside one.

---

## What is not finished

**The contact form has no handler.** `/contact` posts to `/api/contact` and
nothing serves it, because the handler is host-side code and the host is not
chosen. The page carries the real email address as text twice, so it keeps its
promise regardless. See [functions/README.md](functions/README.md).

**No photographs exist.** `/work` and `/work/[slug]` are not built, and Home
carries two marked gaps where the hero and the proof grid go. C3 and C9 are
dormant until then. Before the first image ships, read the note on
`/images/families/` in the roadmap: Astro's pipeline emits to `/_astro/`, which
the robots.txt reservation does not cover.

**Phase 6 is a legal review**, not code. The fifth consent clause is drafted in
§16 and goes into the Alberta lawyer review already scheduled.

**The domains are not registered.** Nothing in the code changes when they are:
Astro reads the host from `business.yml`.

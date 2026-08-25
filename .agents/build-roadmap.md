# Build Roadmap
## Brandi Landry Photography · updated 2026-08-25

*The operational companion to [website-development-plan.md](website-development-plan.md) Part 8. That document defines the phases and owns them. This one says what to do next, which skill to run when, and what is actually blocking.*

> **Do not restate Part 8 here.** If the phase list and this document ever disagree, Part 8 wins.

---

## Where things actually stand

**Phases 0, 1 and 2 are done, with one exception in Phase 0.** The build is at the top of Phase 3.

| Phase | State |
|---|---|
| **0 · Prerequisites** | Prices decided. **Domains still unregistered.** No host account yet |
| **1 · Facts layer** | Done. `src/data/*.yml`, 3 packages, 9 inclusions, 15 FAQ entries, 14 undecided facts each carrying a reason |
| **2 · Skeleton** | Done. Astro static, layouts, semantic contract, route registry, C1–C10 + FACT + P1 + P2 in CI, 34 fixtures proving each gate fails on its own defect |
| **3 · Text pages** | **Next.** Nothing written |

**What Phase 2 produced**, and where to read about it rather than restating it here: [../README.md](../README.md) has the commands, the layout of `src/`, and how to add a page. The design tokens are `src/styles/tokens.css`, transcribed from [brand-guidelines.md](brand-guidelines.md) Part 2 with every derived value marked.

**Three things block a launch, and only one of them is slow.**

| Blocker | Blocks | Status |
|---|---|---|
| **No portfolio has been shot** | Phase 7, and therefore launch | **Not started. Still the critical path** |
| **Home, Work and Session copy exists only in the design canvas** | Phase 3 | Briefs exist for all three; the words do not |
| **Not a git repository** | CI, and any recovery from a bad edit | See below. Five minutes |

---

## Five decisions to make before Phase 3 writes a page

Each of these is cheap now and expensive once eight pages exist.

### 1 · `git init`, today, before anything else

**This repository is not under version control.** `.github/workflows/ci.yml` exists and nothing runs it, because there is no repository for GitHub to run it against. Every gate described below is currently a local command that a person has to remember to type.

The pre-development checklist already calls for a private GitHub repo (B2). Until that exists there is also no way to undo a bad edit to 60,000 words of brand documents.

### 2 · Which pages are exempt from C1's dollar figure

**This will stop the build on the About page and it is better decided now than discovered then.**

C1 asserts that every built page carries the business name, the service-area string, and a real dollar figure. The footer supplies the first two automatically on every page. The dollar figure it cannot supply: Part 5 bans *"starting at"* and *"packages from"* outright, so a footer cannot carry a price floor without breaking a brand rule.

`C1_PRICE_EXEMPT` in `scripts/checks/lib/config.mjs` is **deliberately empty**, so the decision has to be made rather than absorbed. R1's own note points at the answer: *"the manifesto page does not need to say Edmonton nine times. The pricing page does."*

Likely exempt: `/about`, `/the-in-between`, and journal posts. Each entry needs a written reason, and it will show up in a diff.

### 3 · How the contact form submits

A static site cannot process a form. The options are Cloudflare Pages Functions, Netlify Forms, or a third-party endpoint, and the choice interacts with two rules already settled:

- **N4** forbids anything standing in front of content, which rules out any provider that injects a bot challenge or a consent banner.
- **N1** means the form's success and error states must exist in the HTML, not appear only after a fetch.

Decide with the host account in Phase 0, not in the middle of writing the Contact page.

### 4 · Phase 3 pages do not hand-write JSON-LD

§13 is explicit: schema is *"generated from the facts layer — never hand-written, because hand-written schema is the fastest route to a violation of N3."*

The generator is Phase 5 work and does not exist yet. `BaseLayout` accepts a `jsonLd` prop, which makes it easy to do the wrong thing in the meantime. **Phase 3 pages should pass no `jsonLd` at all** and get it in one pass in Phase 5. C5 only checks schema that is present, so omitting it is clean; hand-writing it is drift.

### 5 · Where client photographs live, decided before any image ships

**Found while building Phase 2, and it is not obvious.** §16's whole first layer rests on every client photograph being served under `/images/families/`, because that is the single path `robots.txt` reserves from training crawlers.

Astro's image pipeline emits to `/_astro/` by default (`build.assets`). **Any client photograph run through `<Image>` or imported from `src/` is served from `/_astro/…` and is not covered by the reservation at all.** C9 catches it, which is the point of C9, but the fix has to be architectural rather than per-image:

> **Client photographs go in `public/images/families/`, pre-sized on export from Lightroom, and never through Astro's asset pipeline.** Astro's pipeline is for the wordmark, diagrams, and photographs of Brandi, which are not reserved.

That fits the workflow already planned: §16 layer 3 puts an IPTC Data Mining preset on the Lightroom export, so the export step exists regardless.

---

## Phase 3 · Text pages

**Order is what teaches you most, not Part 8's alphabetical listing.** Each page below is `src/pages/<name>.astro`, added to the nav automatically once the file exists (`src/lib/routes.ts` resolves `built` from the filesystem, so the nav can never link to a page that is not there).

**Read before writing any of them:** [brand-guidelines.md](brand-guidelines.md) Part 3, then that page's section in [page-briefs.md](page-briefs.md), then [packages-and-pricing.md](packages-and-pricing.md) if a price appears. Authoring rules are Part 3 of the development plan, R1 to R9.

| # | Page | URL | Copy source | Watch for |
|---|---|---|---|---|
| 1 | **Pricing** | `/pricing` | [pricing-page-copy.md](pricing-page-copy.md) — full brief | R8 wants prose *and* table. Every figure through `<Price />` |
| 2 | **What happens** | `/sessions` | [client-experience.md](client-experience.md) — written in substance | The five beats. Needs no new decisions |
| 3 | **FAQ** | `/faq` | `src/data/faq.yml` — **already written** | R9: real page, no accordion. C10 requires the turnaround reason to render |
| 4 | **The in-between** | `/the-in-between` | [the-in-between-manifesto.md](the-in-between-manifesto.md) | The one page where emotional register beats R1. Still define the term (R5). Likely C1 price exemption |
| 5 | **About** | `/about` | [about-page-copy.md](about-page-copy.md) | Third-person name and place in the opening (R4). Likely C1 price exemption |
| 6 | **The first year** | `/the-first-year` | `packages.yml → doorway` | Same product as *a year*, same price. Never a fourth package |
| 7 | **Contact** | `/contact` | [messaging-and-copy.md](messaging-and-copy.md) — form fields and microcopy drafted | Real email as text. **No response-time promise.** Needs decision 3 above |
| 8 | **Home** | `/` | **Brief only** — [page-briefs.md](page-briefs.md) | Last, because it summarises everything above. Writing it first means writing it twice |

**`/work` is Phase 7**, because it needs photographs.

**What the gates will ask of every one of these**, so it is not a surprise:

- one `h1`, headings that descend without skipping (C4)
- no closed word from the guidelines' vocabulary (C8) — including *investment*, *timeless*, *capture*, and *we*
- no competitor named, anywhere (P2)
- no hard-coded price or currency symbol in the template (C2)
- every internal link resolves to a page that exists (C6)
- no colour outside the seven-colour palette, no gradient, no dark mode (P1)

Run `npm run build` after each page. It runs the source gates, then Astro, then the dist gates.

### Two copy notes that are easy to get wrong

**Alternatives are wanted.** [page-briefs.md](page-briefs.md) open item 4 says the existing canvas copy *"leans more analytical than the brand's voice actually is. A warmer execution that hits the same targets would likely be better."* The briefs are purpose-level on purpose. Matching the artboards is not the goal.

**`turnaround.reply_to_enquiry` carries draft copy** written during Phase 2 and marked as such in `src/data/turnaround.yml`. It needs Brandi's approval before the Contact page ships, because voice is hers.

---

## Phase 4 · Journal

Structure and editorial rules are §11 and are not restated here. Operationally:

- `/journal` index and `/journal/[slug]`, **no dates in URLs** (N5)
- Atom feed at `/journal/feed.xml`, full content, already linked from every page head by `BaseLayout`
- **Three posts before launch**, all of the *an answer* type, which need no photographs: what to wear, does the house need tidying, do both parents have to be in the photos. All three are three-quarters written in [client-experience.md](client-experience.md) and overlap `faq.yml`, which is a starting point rather than something to paste
- `ProseLayout` already takes `datePublished` and `dateModified` and renders a real `time datetime=""`
- **A cadence committed in writing.** One a month held beats one a week abandoned. A journal whose newest post is fourteen months old tells every reader the business may have stopped

---

## Phase 5 · Markup and the agent surface

Everything here generates from `src/data`, and none of it exists yet.

| Output | Notes |
|---|---|
| **JSON-LD generator** | `src/lib/schema-org.ts`. One block per page, per the table in §13. Build this first, then retrofit the Phase 3 pages in one pass |
| **`robots.txt`** | Copy the posture in §14 verbatim. **Never block the live-retrieval group** |
| **`Content-Usage` headers** | `train-ai=n` on image paths, `train-ai=y, search=y` on text. Host config, so it depends on Phase 0 |
| **`llms.txt`** | Tier 3. An afternoon. Expect nothing from it for discovery |
| **Markdown mirrors** | `/pricing` → `/pricing.md`. `BaseLayout` already emits the `rel="alternate"` link when passed `markdownMirror` |
| **Sitemap** | Already wired via `@astrojs/sitemap`; it generates as soon as pages exist |

---

## Phase 6 · Consent and the metadata pipeline

Not a coding phase. The fifth consent clause is drafted in §16 and goes into the **Alberta lawyer review already scheduled** in [consent-and-publishing.md](consent-and-publishing.md). The Lightroom IPTC export preset is set once and then applies to every image without a decision. C9 gets verified against real files here, which is also when decision 5 above gets proven right or wrong.

---

## Phase 7 · Portfolio

The critical path, and the only phase that cannot start early.

- Launch selection, then `/work`, then at least three `/work/[slug]` session pages
- **Alt text and captions written during the edit**, by Brandi, while she still remembers what was happening. Retrofitting captions to sixty images six months later is miserable work and it shows in the writing
- `<Figure />` refuses to render without alt text and rejects camera filenames like `IMG_4471.jpg`
- C3 and C9 activate here and have been dormant until now
- A session page is the same content as a journal session write-up. **Build them as one thing, not two** (§11)

---

## Phase 8 · Launch

Google Business Profile matching §07 exactly — `npm run facts` prints the canonical strings for exactly this. Submit the sitemap. Then the baseline eval, **Run A and Run B both**, so there is a pre-launch zero to compare against.

Set the Cloudflare AI-crawler toggles explicitly (§05). The default block is silent and nothing in a browser will ever tell you it is happening.

---

## Phase 9 · Ongoing

Monthly eval, monthly journal post, quarterly fact audit, log review by user-agent. Turnaround windows land here: one file changes and every surface follows, which is the entire point of the facts layer.

---

## Which skill to run, when

| Phase | Run | For |
|---|---|---|
| **Every phase** | **`blp-site-rules`** | **Always. It governs whenever another skill is producing site output** |
| 2 · Skeleton | `web-design-guidelines` | **Carried into Phase 3.** Not yet run — with zero pages there was almost nothing to review. Run it against the first real page |
| 3 · Text pages | `readable-measure` · `visual-hierarchy` · `responsive-design` | Long-form pages read on a phone at 11pm |
| 3 · Text pages | `cro` | **Diagnosis only** — where is the friction, what objection is unanswered. Never voice |
| 3 · Forms | `form-design` · `error-handling-ux` · `feedback-patterns` | Contact is where the promise is kept or broken |
| 4 · Journal | `site-architecture` | Index, routing, feed |
| 5 · Agent surface | `ai-seo` · `schema` | llms.txt, JSON-LD, markdown mirrors. Reconcile against §13 and §14, which are more specific |
| 6 · Consent | — | Legal review, not a skill |
| 7 · Portfolio | `critique-*` set | Reviewing real pages with real photographs in them |
| 8 · Launch | `web-design-guidelines` · `blp-site-rules` | Full pass before it goes public |

**Two standing cautions.** `frontend-design` will want to plan a token system; the system is locked in brand-guidelines Part 2 and transcribed in `src/styles/tokens.css`. And no generic copywriting skill is installed on purpose — the brand's whole position is not sounding like its category, and conversion-copy skills optimise toward category norms.

---

## The thing most likely to go wrong

**Building faster than the portfolio.** Phases 3 to 6 are genuinely enjoyable work and can all be finished while zero photographs exist. Then the site sits at 90% for months waiting on Phase 7.

**The counter is to start shooting now, in parallel with Phase 3.** The 15 shot briefs embedded in the design canvas placeholders are already a shooting list — *"parent in frame: non-negotiable"*, *"newborn, in the actual house"*, *"acreage: boots, dog, chore time"*. They exist nowhere else, which is its own risk.

The first real session also answers the open capacity question — whether the business runs at two sessions a month or four — which is the number that decides how long the portfolio phase lasts and when prices rise.

---

## Open items

1. **Not a git repository.** Blocks CI entirely, and there is no undo on any of the documents.
2. **Domains unregistered.** Blocks nothing technically and everything practically. Astro reads the host from `business.yml`, so registering them changes no code.
3. **The 15 shot briefs live only inside artboard placeholders.** Extract them into a real document before that folder changes.
4. **Contact email and phone are still undecided** in the facts layer. The email address is chosen but not provisioned; the phone is not decided. One decision, five surfaces.
5. **Alberta lawyer review** of the consent policy is scheduled but not done, and Phase 6 depends on it.
6. **`turnaround.reply_to_enquiry` reason is draft copy** awaiting Brandi's approval.
7. **FLAG B in `tokens.css`:** brand-guidelines Part 2 specifies no spacing scale, grid, or breakpoint. Everything derived to fill that gap is marked `[DERIVED]` and can be replaced in one pass if a real scale is ever specified.

---

## Corrections made to this document, 2026-08-25

Recorded rather than silently overwritten, because this project has been bitten by documents drifting apart.

**"Copy briefs for Home, Work, and Session" is no longer outstanding.** The previous version of this document listed writing them as the next content task, describing those three as *"the pages with no document at all."* [page-briefs.md](page-briefs.md) Draft 1 carries full purpose-level briefs for all three, and its own open item 1 states the position accurately: *"These briefs describe the intent; the words still need writing."* The briefs exist. The copy does not.

**The per-page authoring note is still worth writing.** The other half of that section stands: no page brief says what R1 to R9 mean *for that specific page*. A writer reading the Work brief learns what the page is for and nothing about self-contained passages or answer-first structure. That is a content-rules gap rather than a copy gap, and the table in Phase 3 above is a partial stand-in for it.

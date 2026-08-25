# Build Roadmap
## Brandi Landry Photography · updated 2026-08-25

*The operational companion to [website-development-plan.md](website-development-plan.md) Part 8. That document defines the phases and owns them. This one says what to do next, which skill to run when, and what is actually blocking.*

> **Do not restate Part 8 here.** If the phase list and this document ever disagree, Part 8 wins.

---

## Where things actually stand

**Phases 1 to 5 are done. Everything that remains is blocked on something outside the code.**

| Phase | State |
|---|---|
| **0 · Prerequisites** | Prices decided. Repository live at `landrydev/BLPhoto`. **Domains still unregistered, no host account yet** |
| **1 · Facts layer** | Done. 3 packages, 9 inclusions, 15 FAQ entries, 14 undecided facts each carrying a reason |
| **2 · Skeleton** | Done. Astro static, layouts, semantic contract, route registry, C1–C10 + FACT + P1 + P2 in CI, 34 fixtures proving each gate fails on its own defect |
| **3 · Text pages** | Done. Nine pages. Lighthouse accessibility 100 on every one |
| **4 · Journal** | Done. Index, post template, Atom feed, and the three launch posts |
| **5 · Agent surface** | Done. JSON-LD, robots.txt, llms.txt, markdown mirrors, `Content-Usage` headers |
| **6 · Consent** | **Blocked on the Alberta lawyer review**, which is scheduled |
| **7 · Portfolio** | **Blocked on photographs.** Still the critical path |
| **8 · Launch** | Blocked on Phase 0: a domain and a host |

**The one thing not finished that is not blocked:** the contact form posts to
`/api/contact` and nothing serves it, because the handler is host-side code.
[functions/README.md](../functions/README.md) has the constraints. The page carries the real
email address as text twice, so it keeps its promise without one.

**Where to read about what exists** rather than restating it here: [../README.md](../README.md) has the commands, the layout of `src/`, and how to add a page. The design tokens are `src/styles/tokens.css`, transcribed from [brand-guidelines.md](brand-guidelines.md) Part 2 with every derived value marked.

**One thing blocks a launch, and it is the slow one: no portfolio has been shot.** Everything else on the list has either been done or is waiting on a five-minute administrative task. That was true when this document was first written and it is more true now, because there is nothing left to build around it.

---

## The five decisions that were made before Phase 3, and how

Kept as a record, because each one shaped the code and none of them is obvious from reading it.

### 1 · Version control — done

The repository is `git@github.com:landrydev/BLPhoto.git`. Before it existed, `.github/workflows/ci.yml` was a file nothing ran, and there was no way to undo a bad edit to 60,000 words of brand documents.

### 2 · Which pages are exempt from C1's dollar figure — decided

**This will stop the build on the About page and it is better decided now than discovered then.**

C1 asserts that every built page carries the business name, the service-area string, and a real dollar figure. The footer supplies the first two automatically on every page. The dollar figure it cannot supply: Part 5 bans *"starting at"* and *"packages from"* outright, so a footer cannot carry a price floor without breaking a brand rule.

Exempt, each with a written reason in `scripts/checks/lib/config.mjs`: `/about`, `/the-in-between`, `/journal/*`, and `/thank-you`. R1's own note is the principle: *"the manifesto page does not need to say Edmonton nine times. The pricing page does."* A price figure is a factual claim, and on those pages it would be an intrusion into an argument. Every one of them links to pricing.

### 3 · How the contact form submits — still open

A static site cannot process a form. The options are Cloudflare Pages Functions, Netlify Forms, or a third-party endpoint, and the choice interacts with two rules already settled:

- **N4** forbids anything standing in front of content, which rules out any provider that injects a bot challenge or a consent banner.
- **N1** means the form's success and error states must exist in the HTML, not appear only after a fetch.

**Still the one unfinished thing.** The form is built and correct; the handler is not written. See [functions/README.md](../functions/README.md).

### 4 · JSON-LD — built early, deliberately out of order

§13 is explicit: schema is *"generated from the facts layer — never hand-written, because hand-written schema is the fastest route to a violation of N3."*

The plan sequences the generator into Phase 5 and has Phase 3 pass no `jsonLd` at all. Since both phases were built in one pass, `src/lib/schema-org.ts` was written first instead, so no page ever shipped hand-typed schema needing a retrofit. Same destination, one less step.

### 5 · Where client photographs live — decided, and still unproven

**Found while building Phase 2, and it is not obvious.** §16's whole first layer rests on every client photograph being served under `/images/families/`, because that is the single path `robots.txt` reserves from training crawlers.

Astro's image pipeline emits to `/_astro/` by default (`build.assets`). **Any client photograph run through `<Image>` or imported from `src/` is served from `/_astro/…` and is not covered by the reservation at all.** C9 catches it, which is the point of C9, but the fix has to be architectural rather than per-image:

> **Client photographs go in `public/images/families/`, pre-sized on export from Lightroom, and never through Astro's asset pipeline.** Astro's pipeline is for the wordmark, diagrams, and photographs of Brandi, which are not reserved.

That fits the workflow already planned: §16 layer 3 puts an IPTC Data Mining preset on the Lightroom export, so the export step exists regardless.

**Unproven, because no photograph exists yet.** C9 has never had an image to examine. Phase 6 verifies it against real files, and that is the first time this decision gets tested rather than asserted.

---

## Phase 3 · Text pages — done

*Kept as the record of what each page was built from, and what to re-read before editing one.*

**Order was what teaches you most, not Part 8's alphabetical listing.** Each page below is `src/pages/<name>.astro`, added to the nav automatically once the file exists (`src/lib/routes.ts` resolves `built` from the filesystem, so the nav can never link to a page that is not there).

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

## Phase 4 · Journal — done

Structure and editorial rules are §11 and are not restated here. What was built:

- `/journal` index and `/journal/[slug]`, **no dates in URLs** (N5)
- Atom feed at `/journal/feed.xml`, full content, already linked from every page head by `BaseLayout`
- **Three posts before launch**, all of the *an answer* type, which need no photographs: what to wear, does the house need tidying, do both parents have to be in the photos. All three are three-quarters written in [client-experience.md](client-experience.md) and overlap `faq.yml`, which is a starting point rather than something to paste
- `ProseLayout` already takes `datePublished` and `dateModified` and renders a real `time datetime=""`
- **A cadence committed in writing.** One a month held beats one a week abandoned. A journal whose newest post is fourteen months old tells every reader the business may have stopped

---

## Phase 5 · Markup and the agent surface — done

Everything here generates from `src/data`.

| Output | Notes |
|---|---|
| **JSON-LD generator** | `src/lib/schema-org.ts`. One block per page, per the table in §13. Built ahead of Phase 3 so nothing needed retrofitting |
| **`robots.txt`** | Copy the posture in §14 verbatim. **Never block the live-retrieval group** |
| **`Content-Usage` headers** | `public/_headers`, read by both Cloudflare Pages and Netlify. `train-ai=n` on `/images/families/`, `train-ai=y, search=y` on text |
| **`llms.txt`** | Tier 3. Carries the prices and, unusually, the fact that is not published with its reason. Expect nothing from it for discovery |
| **Markdown mirrors** | `npm run mirrors`, between the build and the dist checks. Generated from the BUILT HTML, so a mirror cannot say something its page does not |
| **Sitemap** | `@astrojs/sitemap`. Twelve URLs, with `/thank-you` filtered out |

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

1. **No portfolio has been shot.** The only thing on this list that takes months.
2. **Domains unregistered, and no host account.** Blocks nothing technically and everything practically. Astro reads the host from `business.yml`, so registering them changes no code. The host choice also unblocks the contact form handler.
3. **The 15 shot briefs live only inside artboard placeholders.** Extract them into a real document before that folder changes. They are the shooting list for item 1.
4. **Contact phone is still undecided** in the facts layer, and the email is chosen but not provisioned. One decision, five surfaces.
5. **Alberta lawyer review** of the consent policy is scheduled but not done, and Phase 6 depends on it.
6. **`turnaround.reply_to_enquiry` reason is draft copy** awaiting Brandi's approval. It renders on no page today, but it is in `llms.txt`.
7. **FLAG B in `tokens.css`:** brand-guidelines Part 2 specifies no spacing scale, grid, or breakpoint. Everything derived to fill that gap is marked `[DERIVED]` and can be replaced in one pass if a real scale is ever specified.
8. **Home and Work copy still has no document of its own.** Home is now written, in `src/pages/index.astro`, which makes the page the source rather than a document. That is a change worth being deliberate about: [page-briefs.md](page-briefs.md) open item 1 warned that roughly 70% of the site's words lived only in `website-design/`, and they now live in `src/pages/` instead. Better, but still one place.

---

## Corrections made to this document, 2026-08-25

Recorded rather than silently overwritten, because this project has been bitten by documents drifting apart.

**"Copy briefs for Home, Work, and Session" is no longer outstanding.** The previous version of this document listed writing them as the next content task, describing those three as *"the pages with no document at all."* [page-briefs.md](page-briefs.md) Draft 1 carries full purpose-level briefs for all three, and its own open item 1 states the position accurately: *"These briefs describe the intent; the words still need writing."* The briefs exist. The copy does not.

**The per-page authoring note is still worth writing.** The other half of that section stands: no page brief says what R1 to R9 mean *for that specific page*. A writer reading the Work brief learns what the page is for and nothing about self-contained passages or answer-first structure. That is a content-rules gap rather than a copy gap, and the table in Phase 3 above is a partial stand-in for it.

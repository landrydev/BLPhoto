# Brandi Landry Photography — Document Index

*Start here. Updated 2026-08-24.*

**Cinematic family photography in Greater Edmonton.** Pre-launch. Nothing is public yet.

> **Family photography made for remembering.**

There are 19 documents here and about 53,000 words. **Nobody needs to read all of it.** This page tells you which three to read for your job, and which document owns which fact.

---

## Read this much, depending on what you're doing

| Your job | Read, in this order | Time |
|---|---|---|
| **Writing copy** | [brand-guidelines.md](brand-guidelines.md) → [page-briefs.md](page-briefs.md) → [packages-and-pricing.md](packages-and-pricing.md) | ~2 hrs |
| **Building the website** | [website-development-plan.md](website-development-plan.md) → [page-briefs.md](page-briefs.md) → [brand-guidelines.md](brand-guidelines.md) Part 2 | ~3 hrs |
| **Designing** | [brand-guidelines.md](brand-guidelines.md) Parts 2 and 5 → [page-briefs.md](page-briefs.md) | ~1 hr |
| **Pricing or product decisions** | [packages-and-pricing.md](packages-and-pricing.md) → [competitor-analysis.md](competitor-analysis.md) → [package-restructure-plan.md](package-restructure-plan.md) | ~1.5 hrs |
| **Understanding the brand at all** | [brand-context.md](brand-context.md) → [brand-strategy.md](brand-strategy.md) | ~1.5 hrs |

**If you read one document, read [brand-guidelines.md](brand-guidelines.md).** It is the reference: identity, voice, vocabulary, and application rules.

---

## Who owns which fact

**This table is the point of this page.** Facts were duplicated across many documents and drifted badly, more than once. Each fact now has exactly one owner. **Change it at the owner and nowhere else.** Everything else links.

| Fact | Owner | Do not restate in |
|---|---|---|
| **Banned vocabulary** | [brand-guidelines.md](brand-guidelines.md) Part 3 · Vocabulary | anywhere. It changes whenever the competitor audit closes another word |
| **Voice and tone standards** | [brand-guidelines.md](brand-guidelines.md) Part 3 | brand-context and brand-strategy hold the *reasoning*, not the standard |
| **Mission, vision, values, positioning statement** | [brand-guidelines.md](brand-guidelines.md) Brand Essence | brand-context, brand-strategy |
| **Colour, type, logo, UI rules** | [brand-guidelines.md](brand-guidelines.md) Part 2 | the design canvas is exploratory and does not override this |
| **Prices, packages, inclusions, what's sold separately** | [packages-and-pricing.md](packages-and-pricing.md) | every page, every artboard. Render from the data layer |
| **Competitors, market pricing, closed vocabulary findings** | [competitor-analysis.md](competitor-analysis.md) | brand-strategy §09 summarises it and must stay in sync |
| **What happens in a session, tidying, wardrobe, deliverables** | [client-experience.md](client-experience.md) | supersedes all earlier "don't tidy" guidance |
| **Site architecture, content rules, machine-readability** | [website-development-plan.md](website-development-plan.md) | — |
| **What each page is for** | [page-briefs.md](page-briefs.md) | — |
| **Consent and publishing images of children** | [consent-and-publishing.md](consent-and-publishing.md) | not legal advice; needs an Alberta lawyer before contract |

---

## Everything, by kind

### Foundation — what the brand is
| | |
|---|---|
| [brand-guidelines.md](brand-guidelines.md) | **The reference document.** Identity, voice, vocabulary, application rules. Also exists as `brand-guidelines.html` |
| [brand-context.md](brand-context.md) | The foundation. The core idea, the audience, the founder, the reasoning behind everything |
| [brand-strategy.md](brand-strategy.md) | Vision, mission, values, audience personas, competitors, positioning, taglines, package architecture |
| [the-in-between-manifesto.md](the-in-between-manifesto.md) | The philosophy as a piece of writing |

### Offering — what is sold
| | |
|---|---|
| [packages-and-pricing.md](packages-and-pricing.md) | **Source of truth for the product.** The ladder, the prices, what's included |
| [package-restructure-plan.md](package-restructure-plan.md) | Why the ladder is shaped this way. A decision record — it deliberately quotes the *old* structure to explain the change, so don't "fix" those quotes |
| [client-experience.md](client-experience.md) | The session itself, and what a client receives |
| [print-products-research.md](print-products-research.md) | Book and print formats, lab options |
| [gear-decision.md](gear-decision.md) | Camera and lens reasoning |

### Market
| | |
|---|---|
| [competitor-analysis.md](competitor-analysis.md) | The named Edmonton audit. Read §03 and §04 even if you skip the rest — they hold the two findings the whole strategy rests on |

### Website
| | |
|---|---|
| [website-development-plan.md](website-development-plan.md) | Architecture, stack, the facts layer, content rules, machine-readability |
| [build-roadmap.md](build-roadmap.md) | **What to build first**, which skill to run at each phase, and what is actually blocking. Operational companion to Part 8 of the plan |
| [page-briefs.md](page-briefs.md) | **What each page is for.** Purpose only, so design and copy stay open |
| [pricing-page-copy.md](pricing-page-copy.md) | The one page with its own full brief, because the competitive problem is specific |
| [about-page-copy.md](about-page-copy.md) | Existing About copy and the reasoning behind it |
| [messaging-and-copy.md](messaging-and-copy.md) | Microcopy, email templates, meta descriptions |
| [pre-development-checklist.md](pre-development-checklist.md) | What to settle before building |
| [consent-and-publishing.md](consent-and-publishing.md) | Photographing and publishing images of children |
| `website-design/` | Design canvas. **Exploratory — the layout is expected to change.** See the warning below |

---

## Installed skills

Beyond the 16 brand skills, 28 were added 2026-08-24 for building this site. Invoke by name.

| For | Skills |
|---|---|
| **Every website task** | **`blp-site-rules`** — project-specific. Encodes N1–N6, R1–R9, and C1–C10 from the development plan. **None of the third-party skills below know these rules exist**, so this one governs whenever they are producing site output |
| **Design direction** | `frontend-design` — applies the locked system, does not invent one |
| **Correctness and a11y** | `web-design-guidelines` — reviews code, reports file:line findings |
| **Composing UI** | `visual-hierarchy` · `layout-grid` · `spacing-system` · `typography-scale` · `readable-measure` · `responsive-design` · `aesthetic-usability` |
| **Reviewing a screen** | seven `critique-*` skills, including `critique-brand-consistency` |
| **Interaction** | `form-design` · `loading-states` · `feedback-patterns` · `error-handling-ux` · `navigation-patterns` · `interfaces-that-feel` |
| **Machine readability** | `ai-seo` · `schema` · `site-architecture` |
| **Diagnosis** | `cro` · `customer-research` |

> **No generic copywriting skill is installed, on purpose.** Conversion-copy skills are trained on SaaS landing pages and push toward urgency, social proof, and CTA formulas, several of which this brand explicitly bans. **Use `cro` for diagnosis and structure, never for voice.** Voice comes from [brand-guidelines.md](brand-guidelines.md) Part 3. The full guardrail lives in [../CLAUDE.md](../CLAUDE.md).

**One wiring note:** `critique-brand-consistency` expects `mood.md`, `voice.md`, and `tokens.md`, which don't exist here. `CLAUDE.md` maps them onto the right sections of `brand-guidelines.md`.

---

## Four things that will trip you up

**1 · The design canvas is not the spec.** `website-design/` holds exploratory artboards. The layout will most likely change and you are not bound by it. But **roughly 70% of the site's current copy exists only in that folder** — Home, Work, and Session have no copy document. Treat the folder as fragile until those are written.

**2 · This brand is not documentary, and the word is banned.** It is inaccurate to what she does, and at least four Edmonton photographers position explicitly as documentary. The reference point is film: real moments, deliberately crafted. *"Cinematic"* is also closed as a bare adjective — two local competitors sell it as a look.

**3 · Several ordinary-sounding words are banned because a competitor owns them locally.** *Real life, messy, goofiness, storyteller, unposed, heirloom, legacy.* This is not fussiness. Using them makes this brand sound like the businesses it is trying to be distinguishable from. The list is in [brand-guidelines.md](brand-guidelines.md) Part 3.

**4 · No em dashes, anywhere.** Commas, colons, or a shorter sentence. It is a brand-wide rule and it is easy to break without noticing.

---

## Where the work actually stands

**Settled:** brand foundation, voice, visual identity, the package ladder, prices, the competitive position, site architecture.

**Open, and blocking a launch:**
1. **No portfolio has been shot.** Every image on the site is a placeholder. The 15 shot briefs inside the artboards double as the shooting list.
2. **Home, Work, and Session copy** exists only in the design canvas.
3. **Turnaround windows** are deliberately unpublished until real sessions are measured.
4. **Domains are unregistered.** Both `.ca` and `.com` were still available as of 2026-08-24. `.ca` is intended as canonical.

**Worth knowing:** the competitor audit was re-run on 2026-08-24 against the current offering. Its two findings — that nobody locally delivers an uncounted set, and that everyone sells a highlights album rather than a complete-record book — are what the positioning now rests on.

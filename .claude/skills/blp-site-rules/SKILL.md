---
name: blp-site-rules
description: Enforce Brandi Landry Photography's machine-readability contract when building, editing, or reviewing anything on the website. Use for ANY work on the site — Astro components, page templates, copy that will ship as HTML, data files, JSON-LD, robots.txt, alt text, captions, metadata, or reviewing a built page. Also use when another design, SEO, CRO, or frontend skill is about to produce site output, because those skills do not know this project's rules. Triggers on "build the site", "the homepage", "a page template", "add a page", "review the site", "alt text", "structured data", "facts layer", or any file under src/.
metadata:
  version: 1.0.0
---

# Site Rules — Brandi Landry Photography

**This project's #1 infrastructure requirement is machine readability, ahead of visual design.** It is the business's actual competitive moat: local competitors run image-only site builders with no text layer, and several of their pricing pages cannot be read by a crawler at all. This site exists so an AI assistant can answer *"who does in-home family photography in Edmonton and what does it cost?"*

Full reasoning: [.agents/website-development-plan.md](../../../.agents/website-development-plan.md). This skill is the enforceable subset.

> **Why this skill exists.** Generic design, SEO, CRO, and frontend skills produce good-looking output that silently breaks the rules below. If one of those skills is running, this one governs the result.

---

## N1–N6 · The non-negotiables

Break any of these and the site fails at its stated job no matter how good it looks.

| # | Rule | Check before shipping |
|---|---|---|
| **N1** | **Every word of content is in the initial HTML response.** No client-side fetch, no hydration-dependent text, no content behind a JS tab or accordion that isn't in the DOM on load | View source with JS off. Is the text there? |
| **N2** | **Every price, package name, inclusion, and service-area fact renders as text** — never only inside an image, PDF, carousel, or video | Can you select it with a cursor? |
| **N3** | **One fact has one source.** Prices, turnaround, service area, and inclusions live in a data file and render from it. Nothing is retyped | Is there a hard-coded `$` in a template? That's a defect |
| **N4** | **No consent wall, interstitial, age gate, or bot challenge in front of content** | Cookie banners return a challenge page to crawlers. From outside, the site looks empty |
| **N5** | **URLs are permanent.** Chosen once, never changed. If one must change, the 301 lives forever | Retrieval caches hold stale URLs for a long time |
| **N6** | **A fact that isn't decided is published as undecided, with the reason** — never left silent | Silence reads as an empty slot, and an empty slot gets filled by a guess or a competitor's number |

**N6 in practice:** turnaround windows are deliberately unpublished. The site must say *so*, with the reason, rather than omitting the topic.

---

## R1–R9 · Authoring rules

Every page, every journal post, every caption.

1. **R1 · Self-contained passages.** Anything quoted alone must still make sense. This is how a model will use it.
2. **R2 · Answer first, then elaborate.** The price before the reasoning. Never the reverse.
3. **R3 · Headings are the questions people actually ask.** Not clever labels.
4. **R4 · Name the entity; don't rely on pronouns** across sections. "Brandi Landry Photography", "Edmonton", not "we" and "here".
5. **R5 · Define the brand's invented language, every time.** "The in-between" is never self-explanatory to a first-time reader or a model.
6. **R6 · No fact lives only in a picture.** The constant temptation on a photography site.
7. **R7 · Say the thing nobody else says.** If a competitor could paste the sentence onto their site unchanged, it isn't finished.
8. **R8 · Structure facts as both prose and table.** The package ladder needs both.
9. **R9 · The FAQ is a real page**, not a widget.

---

## C1–C10 · Automated checks

**These belong in CI before the first page is written**, not bolted on later. Full definitions in the development plan §18. They are implemented in `scripts/checks/`, and `npm run check:selftest` runs each one against a fixture built to break it.

The four that catch the most:

- **C1** — fetch each built page with JS disabled; assert the business name, a real dollar figure, and the service-area string are in the raw HTML *(guards N1, N2)*
- **C2** — every price and inclusion string in built output matches `packages.yml`; **fail on any hard-coded `$` in a template** *(guards N3)*
- **C3** — every `img` has non-empty `alt` unless explicitly marked decorative
- **C10** — no fact with `status: not-published` renders as an empty string; each renders its stated reason *(guards N6)*

---

## Alt text and captions are content, not accessibility chores

On a photography site this is the largest gap between what a person sees and what a machine sees.

- **alt** — what is literally in the frame, for someone who cannot see it. 10 to 20 words, concrete nouns, no "photo of". Include the phase object when it is the subject.
- **caption** — carries meaning the image cannot. This is where the brand's specificity lives.
- **Filenames are content.** `race-car-phase-kitchen-edmonton.jpg`, never `IMG_4471.jpg`.

---

## When another skill is driving

| If running | Hold it to |
|---|---|
| `frontend-design` | Apply the **existing** token system from brand-guidelines Part 2. Do not invent tokens, do not add gradients, do not add dark mode |
| `web-design-guidelines` | Good as-is, but it does not check N1–N6. Run this skill's checks too |
| `cro` · `customer-research` | Diagnosis and structure only, **never voice.** Voice is brand-guidelines Part 3 |
| `ai-seo` · `schema` | Aligned in spirit. Reconcile against N1–N6 and the plan's §13 and §14, which are more specific |
| any `critique-*` | Add N1, N2, and R6 to the critique. They review what a person sees, not what a crawler gets |

---

## Before you call anything done

1. Fetch the built page with JS disabled. Is every fact still there?
2. Any hard-coded price in a template? Fix it, it's an N3 defect.
3. Every image: real alt, meaningful filename, caption where it earns one.
4. Any undecided fact: rendered as undecided *with its reason*, not omitted.
5. Could a competitor paste any sentence of this onto their own site unchanged?

**The build sequence is Part 8 of the development plan. Phases 1 to 6 need no photographs**, which is most of the site.

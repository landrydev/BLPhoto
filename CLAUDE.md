# Brandi Landry Photography

Pre-launch brand and website for a family photographer in Greater Edmonton. Nothing is public yet.

**Start with [.agents/README.md](.agents/README.md)** — it routes to the right document for the task and records which document owns which fact.

---

## Before writing any copy

**Read in this order, every time:**

1. **[.agents/brand-guidelines.md](.agents/brand-guidelines.md) Part 3** — voice, and the banned vocabulary
2. **[.agents/page-briefs.md](.agents/page-briefs.md)** — what the page you're touching is *for*
3. **[.agents/packages-and-pricing.md](.agents/packages-and-pricing.md)** — if any price, package, or inclusion appears

The pricing page has its own brief: [.agents/pricing-page-copy.md](.agents/pricing-page-copy.md).

### The rule that matters most

> **Marketing and copywriting skills are for diagnosis and structure. Never for voice.**

`cro`, `customer-research`, and `site-architecture` are installed and useful for *where does the eye go, what objection is unanswered, where is the friction.* They are trained on SaaS landing pages and will push toward urgency, social-proof blocks, benefit-bullet stacks, and CTA formulas.

**This brand's entire competitive position is not sounding like its category.** A skill optimising toward category norms is pointed at the wrong target. Voice comes from the guidelines, always.

No generic `copywriting` skill is installed, deliberately.

### Four ways to get it wrong

1. **"Documentary" is banned.** Inaccurate to what she does, and at least four Edmonton photographers own it. The reference is film: real moments, deliberately crafted. **"Cinematic" is also closed** as a bare adjective, for the same reason.
2. **Ordinary words are banned because competitors own them locally** — *real life, messy, goofiness, storyteller, unposed, heirloom, legacy, precious.* Not fussiness. Using them makes this brand sound like the businesses it exists to be distinguishable from.
3. **No em dashes in anything a client reads.** Commas, colons, or a shorter sentence. Internal documents are exempt.
4. **Never lead with "coffee table book."** A local competitor already uses the phrase. Lead with what the book *contains*.

---

## Before touching the website

**Run the `blp-site-rules` skill.** It encodes the machine-readability contract — N1–N6 non-negotiables, R1–R9 authoring rules, C1–C10 CI checks — from [.agents/website-development-plan.md](.agents/website-development-plan.md).

**This matters because none of the installed design, SEO, CRO, or frontend skills know these rules exist.** They produce good-looking output that silently breaks them: text injected client-side, prices hard-coded into templates, facts that live only inside an image. `blp-site-rules` governs whenever one of them is driving.

Build order is Part 8 of the plan. Operational detail and which skill to run at each phase: [.agents/build-roadmap.md](.agents/build-roadmap.md).

---

## Before designing or building

**Design system is locked** and lives in [.agents/brand-guidelines.md](.agents/brand-guidelines.md) Part 2: palette with hex and roles, type hierarchy, wordmark variable-font settings, UI rules, verified contrast ratios.

**Do not invent tokens.** `frontend-design` will want to plan a token system; its job here is to *apply* the existing one. Colours outside the palette are a defect, including on dark sections.

**`critique-brand-consistency` expects `mood.md`, `voice.md`, and `tokens.md`, which don't exist here.** Map them:

| It expects | Use instead |
|---|---|
| `tokens.md` | brand-guidelines Part 2 — Colour Palette, Typography |
| `voice.md` | brand-guidelines Part 3 |
| `mood.md` | brand-guidelines Part 2 — Imagery |

**Architecture** is settled in [.agents/website-development-plan.md](.agents/website-development-plan.md): Astro, static output, `.ca` canonical.

**Layout is not settled.** `website-design/` holds exploratory artboards. A better structure that hits the page's job beats matching them.

---

## The priority that outranks aesthetics

**Machine readability is the #1 infrastructure requirement**, ahead of visual design. It is the brand's actual moat: competitors run image-only site builders with no text layer, and several of their pricing pages cannot be read by a crawler at all. This site is being built so an AI assistant can answer *"who does in-home family photography in Edmonton and what does it cost?"*

`ai-seo`, `schema`, and `site-architecture` serve this directly. The nine content rules are in the development plan, Part 3. The two that get broken most:

- **No fact may live only inside an image.** On a photography site this is the constant temptation.
- **One fact, one source.** Prices and inclusions render from the data layer, never retyped into prose. This has already caused real drift more than once.

---

## Working conventions

- **Verify before claiming.** This project has repeatedly turned up documents contradicting each other. Check the file, don't trust the summary — including summaries in this file.
- **Flag discrepancies, don't silently resolve them.** When two documents disagree, surface both and ask. Recency does not reliably indicate intent here.
- **`.html` files in `.agents/` are exports.** Four regenerate with `python .agents/build-docs.py all`. **`brand-guidelines.html` is hand-built and must be patched directly.**
- **`website-design/brandi-landry-website.html` is a bundle** embedding every artboard as JSON with `<` escaped. Edit the `.dc.html` files, then re-sync the bundle from them.

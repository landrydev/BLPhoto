# Website Development Plan
## Brandi Landry Photography · Draft 2 · 2026-08-24

*Built from [brand-guidelines.md](brand-guidelines.md) Part 5. The visual design is not settled and this plan does not depend on it — every rule here survives a full redesign.*

**Every decision is made — this plan is ready to build against.** Pricing and packages are decided before development begins · `.ca` canonical with `.com` on a permanent 301 · AI posture is *open text, reserved images* · the site is built in this repo with Claude Code · turnaround times are deliberately not published at launch · there is a journal.

---

## The thesis

**Radical price transparency is the brand's differentiator. It is also, by accident, the thing that makes this business uniquely legible to machines.**

Every competitor in the [competitor analysis](competitor-analysis.md) gates pricing behind an inquiry form, a PDF download, or a call. That is a deliberate tactic aimed at humans. Aimed at an AI assistant it is a self-inflicted wound: a language model asked *"which Edmonton family photographers publish their prices?"* cannot answer with a business whose prices do not exist in retrievable text.

That question — and its dozens of variants — is increasingly how a tired parent starts looking. The audience described in [brand-strategy.md](brand-strategy.md) is fatigued, decision-averse, and browsing at 11pm. That is exactly the person who asks an assistant to narrow the field before opening a single website.

So the goal is not "make the site AI-friendly" as a technical chore bolted on at the end. The goal is:

> **When a parent in the Edmonton area asks any AI assistant a question this business can answer, the answer is correct, specific, attributed, and sourced from this site.**

That is a testable outcome, not a posture. Part 7 turns it into a pass/fail gate.

---

## What the 2026 evidence actually says

Most "AI SEO" advice is wrong in a specific and expensive way: it sells metadata. The measured reality is that metadata is hygiene and **visible text is the product**.

| The common advice | What the evidence shows | What it means here |
|---|---|---|
| "Add JSON-LD schema and AI will cite you" | An Ahrefs study of 1,885 pages adding schema against 4,000 controls found no meaningful citation uplift on AI Overviews, AI Mode, or ChatGPT. A separate retrieval test found that when ChatGPT, Claude, Perplexity, Gemini and AI Mode fetch a page live, **every one of them extracted only visible HTML and ignored JSON-LD entirely.** | Ship schema anyway — it still feeds Google's Knowledge Graph, rich results, and the local pack. But it is **Tier 2**. It is not the lever. |
| "Publish an llms.txt file" | Roughly 10% of domains have one. Across 500M+ monitored AI bot visits, **408 requests touched llms.txt.** No major AI company has committed to reading it; Google has said publicly that it doesn't and won't. | Ship it — an hour's work, genuinely used by IDE agents and MCP tooling. Expect nothing from it for discovery. **Tier 3.** |
| "Modern frameworks are fine, crawlers render JS now" | As of mid-2026, **GPTBot, ClaudeBot and PerplexityBot do not execute JavaScript.** They fetch raw HTML, take what is there, and do not come back. Googlebot renders JS; almost nothing else does. | **Tier 1**, and architectural. It cannot be retrofitted cheaply. It decides the stack. |
| "Write for keywords" | Citation happens at the **passage** level: can the engine lift a clean, self-contained answer out of the visible page? | **Tier 1**, and an authoring discipline rather than a developer task. It decides how every sentence gets written. |

**The resulting priority order, which the rest of this document follows:**

1. **Tier 1 — does the actual work.** Content present in raw HTML with JavaScript off. Passages that answer a question without needing the rest of the page. Unambiguous entity naming. Facts identical everywhere they appear, on-site and off.
2. **Tier 2 — real but indirect.** Semantic HTML, JSON-LD, sitemap, clean stable URLs, alt text, page speed, Google Business Profile.
3. **Tier 3 — cheap and speculative.** llms.txt, markdown mirrors, RSS. Do them because they take an afternoon, not because they are proven.

---

# PART 1 — ARCHITECTURE

## 01 · Non-negotiables

These six are the constitution. Everything else in this document is implementation detail; break any of these and the site fails at its stated job no matter how good it looks.

| # | Rule | Failure it prevents |
|---|---|---|
| **N1** | **Every word of content is in the initial HTML response.** No client-side fetch, no hydration-dependent text, no content behind a JS tab or accordion that isn't in the DOM on load. | ClaudeBot fetches the pricing page and finds an empty shell. The prices effectively do not exist. |
| **N2** | **Every price, package name, inclusion, and service-area fact renders as text** — never only inside an image, PDF, carousel, or video. | The one differentiator the business has is invisible to the systems doing the shortlisting. |
| **N3** | **One fact has one source.** Prices, turnaround windows, service area, and inclusions live in a data file and are rendered from it. Nothing is retyped. | A model reads one number on the homepage and a different one on the pricing page, then confidently quotes the wrong one. Inconsistency is worse than absence — it poisons trust in every other fact on the site. |
| **N4** | **No consent wall, interstitial, age gate, or bot challenge in front of content.** | Cookie banners and aggressive bot protection return a challenge page to crawlers. From the outside the site looks empty. |
| **N5** | **URLs are permanent.** Chosen once, never changed. If one must change, the 301 lives forever. | Training corpora and retrieval caches hold stale URLs for a long time. A dead link is a dead citation. |
| **N6** | **A fact that isn't decided yet is published as undecided, with the reason** — never left silent. | Silence does not read as "unknown"; it reads as an empty slot, and an empty slot gets filled by a model's guess or a competitor's number. An explicit *not published yet, and here is why* is a retrievable, correct, on-brand answer. See §06. |

## 02 · Stack recommendation — Astro, static output

**Recommendation: [Astro](https://astro.build) in static (SSG) mode, content authored in Markdown/MDX, deployed as pre-rendered HTML.** Build it in this repo alongside the brand docs, so the guidelines and the site that implements them stay in one place.

| Requirement | Why Astro answers it |
|---|---|
| N1 — content in raw HTML | Astro renders static HTML at build time and **ships zero JavaScript by default**. The JS-off requirement is the framework's resting state, not a discipline to maintain. |
| N3 — one source of truth | Content Collections give typed, schema-validated content. A `packages` collection with a required `price` field means a package **cannot be published without a price**, and the same object renders the page, the JSON-LD, and the llms.txt. |
| Tier 3 surfaces | Sitemap, RSS, and arbitrary text endpoints (`/llms.txt`, `/pricing.md`) are first-class outputs — a few lines each, generated from the same data. |
| Longevity | Plain Markdown in, plain HTML out. If the framework is abandoned in five years the content survives intact, and Brandi can edit a `.md` file without a developer. |
| Images | Built-in pipeline handles responsive sizes, AVIF/WebP, and width/height attributes without a JS lightbox. |

**Simpler alternative:** [Eleventy](https://11ty.dev) — less machinery, same static output. Choose it if the site will be maintained by hand-editing files and never needs components. **Do not choose Next.js or any React-first framework**: it turns N1 into an ongoing fight rather than a default.

## 03 · What this rules out, and why it matters

Photographers get funnelled toward a specific set of tools. Every one of them fails at least one non-negotiable.

| Platform | Verdict | Reason |
|---|---|---|
| **Showit** | Disqualified | Renders absolutely-positioned `div` soup with no heading hierarchy or semantic structure. Separate desktop and mobile DOMs duplicate or hide content. A crawler gets coordinates, not a document. |
| **Wix and most drag-and-drop builders** | Disqualified | Heavy client-side rendering; core content frequently absent from the initial HTML. |
| **Squarespace** | Survivable, not recommended | Server-renders most text, so it clears N1 for basic pages. But it blocks control over JSON-LD, `robots.txt`, response headers, and `/llms.txt`, and its blocks inject noisy markup. Acceptable only if nobody will ever touch code. |
| **Pixieset / Pic-Time site builders** | Disqualified as the main site | Built for client galleries — JS-driven, image-only, no text layer. Fine for delivery; not for the public site. |
| **WordPress** | Workable | Server-rendered and controllable, but carries plugin bloat, security upkeep, and constant drift risk on N3. Only with a developer maintaining it. |

**The trade being made by rejecting these:** more setup work up front, in exchange for a site that keeps its central promise to machines as well as to people. Given that the promise *is* the business model, it is not a close call.

## 04 · The gallery problem

This is the specific place where photography sites go dark to AI, and it needs a deliberate split.

| Surface | Purpose | Requirement |
|---|---|---|
| **Public portfolio** — Work, Session, homepage proof | Argue the point of view; prove the claim | **Server-rendered `figure` + `figcaption` with real written captions.** No JS-only lightbox as the sole container. A lightbox may enhance the experience, but every image and caption exists in the HTML without it. |
| **Client delivery galleries** | Password-protected download for one family | **May be a JS app** — Pixieset, Pic-Time, whatever works. Nobody should be crawling these. `noindex`, robots-disallowed, ideally on a subdomain. |

To a language model, a photograph is its alt text and its caption and nothing else. A portfolio of sixty uncaptioned images is sixty blank spaces. See §10 — this is the single largest content gap on a typical photography site.

## 05 · Hosting, and the crawler-access trap

**Recommendation: Cloudflare Pages or Netlify.** Both serve static files from a global edge with no server to maintain, and both allow custom response headers — needed in Part 6.

**The trap, and it is live:** from **15 September 2026**, Cloudflare blocks AI crawlers classified as *Training* and *Agent* **by default** — applying to new domains, new sites on existing accounts, and all existing free-tier customers. *Search* crawlers stay allowed. The default block is scoped to pages detected as displaying ads, which this site will not — but the setting is account-level, the classification is theirs, and the failure mode is silent.

**Required action regardless of host:**

1. After launch, open **Security → Bots → AI Scrapers and Crawlers** and explicitly set the per-category toggles (Search / Agent / Training) to match the posture decided in Part 6. Do not leave it on default.
2. Verify from outside using real crawler user-agents — see §18.
3. Turn off Bot Fight Mode and any managed challenge on the public site. It cannot distinguish a scraper from the assistant a prospective client is currently asking about you.

A site that looks perfect in a browser and returns a challenge page to `ClaudeBot` is the exact failure this entire plan exists to prevent, and nothing in the browser will ever tell you it is happening.

---

# PART 2 — THE FACTS LAYER

## 06 · One source of truth

**This is the highest-leverage piece of infrastructure in the plan.** It is also the least visible, which is why it usually gets skipped.

Language models do not read a website the way a person does. They retrieve fragments from different pages, possibly months apart, possibly from a cached copy, and stitch them into one answer. If the homepage says one price and the pricing page says another, the model does not flag a conflict — it picks one and states it with total confidence. The brand's entire position is *the number is the number*. A model quoting a stale number to a prospective client breaks that promise before Brandi ever hears from them.

**Rule: no fact is ever typed twice.** A single directory holds the machine-readable truth, and every human surface, every markup surface, and every agent surface is generated from it.

```
src/data/
  business.yml      # name, contact, service area, hours, domains, socials
  packages.yml      # the ladder: name, scope, price, inclusions, duration
  inclusions.yml    # the constant list repeated under every package
  faq.yml           # question / answer pairs, in Brandi's voice
  turnaround.yml    # gallery and album windows
```

Example, `packages.yml`:

```yaml
- id: an-afternoon
  name: An Afternoon
  anchor: true                     # the default; present it as the obvious middle
  duration_hours: [2, 3]
  scope: A fuller arc of a day — the stretch where a family relaxes into itself.
  price_cad: 0000                  # set before development begins — see Part 8
  inclusions: *standard            # never restated per-package by hand
```

### Deferred facts get a status, not silence

**Turnaround times are deliberately not published at launch** — the portfolio-building stage has to finish before there is an honest window to promise, and the existing note stands: a missed self-imposed deadline damages this brand more than a longer honest one.

That decision needs modelling, not omitting, because a missing fact is the one thing a language model reliably fills in from somewhere else. N6 makes the absence itself a published fact:

```yaml
# turnaround.yml
gallery:
  status: not-published
  reason: >
    I'm still in portfolio-building, and I'm not putting a turnaround
    time on the site until I know it's one I can hold to every time.
album:
  status: not-published
  reason: *same
```

Anywhere a turnaround would render, the site renders the reason instead — on the FAQ page, in the llms.txt, and in the pre-session material. It reads as confidence rather than a gap, it is the same transparency argument the pricing page runs, and it gives an assistant a correct answer to a question it would otherwise guess at.

**When the windows are set, one file changes and every surface follows.** That is the entire point of the facts layer.

**What gets generated from this, automatically:**

| Output | Generated from |
|---|---|
| Pricing page tables and prose | `packages.yml` + `inclusions.yml` |
| Homepage pricing preview | the same objects, rendered smaller |
| `Offer` / `Service` JSON-LD | the same objects |
| `/llms.txt` and `/pricing.md` | the same objects |
| FAQ section and `FAQPage` markup | `faq.yml` |
| Contact details in footer, schema, and llms.txt | `business.yml` |
| Turnaround answers — or the published reason there isn't one | `turnaround.yml` |

**The build fails** if a package has no price, if inclusions differ between packages (they must be identical per the guidelines), or if a hard-coded dollar sign appears anywhere in a template. §18 makes that a CI gate.

## 07 · Off-site consistency

A model's picture of a business is assembled from the site *and* everywhere else it is mentioned. Contradictions off-site are as damaging as contradictions on-site, and are usually where the rot starts.

**One canonical string per fact, used verbatim everywhere:**

| Fact | The one string |
|---|---|
| Business name | `Brandi Landry Photography` — never "Brandi Landry Photo", never "BL Photography" |
| Service area phrase | `Greater Edmonton Area` — **decided 2026-08-25.** The one string, rendered from `business.yml → service_area.primary` and asserted on every page by check C1. It supersedes the earlier `Edmonton area` in this row, which collided with the row below and with the six communities the facts layer actually carries |
| Service area list | `Edmonton, St. Albert, Sherwood Park, Beaumont, Parkland County, Leduc County, and the surrounding acreages` — rendered from `business.yml → service_area.communities`. **Detail, not the canonical phrase.** Use it where naming a community earns its place, such as the FAQ answer on travel and the JSON-LD `areaServed`, never as a substitute for the phrase above |
| A client's location, in a caption or post | `Edmonton area` — unchanged, and a different fact from the two rows above. [consent-and-publishing.md](consent-and-publishing.md) governs it: *"Location is never given as more specific than 'Edmonton area.'"* That rule is about not identifying where a family lives, and naming the communities the business serves does not breach it |
| Canonical URL | `https://brandilandryphotography.ca` — `.com` 301s to it, permanently |

**Surfaces that must match the site exactly, and be checked on the same schedule:** Google Business Profile (highest weight of the off-site set), Instagram and Facebook bios, any local directory listing, any vendor or venue page that lists her. The Google Business description already drafted in [messaging-and-copy.md](messaging-and-copy.md) is written to match — keep it that way when prices change.

**The rule that keeps this from decaying:** when a price changes, it changes in `packages.yml` and in Google Business Profile *in the same sitting*. Nowhere else, because nowhere else has a copy.

---

# PART 3 — AUTHORING GUIDELINES

*This is the part the brief asked for: the strong guidelines that make the site readable, not just a site that happens to be readable. These rules govern how every sentence on the site is written. They are additive to the voice rules in [brand-guidelines.md](brand-guidelines.md) Part 3 and override nothing — a passage that satisfies every rule here and sounds like marketing copy has failed.*

## 08 · The nine content rules

### R1 · The self-contained passage

**Every section must make sense lifted out of the page and read alone**, because that is exactly what happens to it.

A retrieval system chunks a page into passages. The chunk that gets returned carries no memory of the paragraph above it. So a section that opens with *"It usually takes about two weeks"* is useless — **it** refers to nothing, and the passage answers no question.

| Instead of | Write |
|---|---|
| "It's usually about two weeks." | "Galleries from a Brandi Landry Photography session are delivered within two weeks of the session date." |
| "She's a mother of three boys." | "Brandi Landry is a mother of three boys and photographs families across the Edmonton area." |
| "Everything is included." | "Every Brandi Landry Photography package includes the finished set of edited digital files, a print release, a short film of the session, and a coffee table book containing every photograph delivered." |

**The test:** copy any single section into a blank document. Can a stranger tell what business it describes, where it operates, and what it means? If not, rewrite it.

**The tension, stated honestly:** this rule pushes toward repetition, and the brand voice is understated and allergic to marketing throat-clearing. The resolution is that repetition belongs in **factual** sentences — the ones stating prices, inclusions, place, turnaround — and never in the emotional ones. The manifesto page does not need to say "Edmonton" nine times. The pricing page does.

### R2 · Answer first, then elaborate

Every section leads with the answer in the first sentence. Context, reasoning, and the emotional argument follow.

This is not a concession to machines; it is how the audience reads at 11pm anyway. But it is load-bearing for retrieval, because a passage whose answer arrives in sentence five often gets truncated before it lands.

> **Bad:** "I thought a lot about how to price this, because the way most photographers do it never sat right with me, and after a lot of consideration I landed on… "
>
> **Good:** "Every price is on this page. There is no session fee, and nothing to buy afterwards. I priced it this way because being asked to assign a dollar value to a photograph of your own child is a horrible position to put a parent in."

### R3 · Headings are the questions people actually ask

Headings are the strongest structural signal on a page. Write them as the question, in the words a parent would use — not as a category label.

| Weak heading | Strong heading |
|---|---|
| Pricing | What a session costs |
| Investment | *Banned word — see the guidelines* |
| Process | What happens during a session |
| FAQ | Questions I get asked most |
| Coverage area | Where I travel |

Keep them in Brandi's voice. *"What a session costs"* is both a plain heading and a plausible search phrase. *"How much does family photography cost in Edmonton?"* is more machine-optimal and sounds like someone else wrote it — that phrasing belongs in the FAQ entries, where a question is natural, not in the page architecture.

### R4 · Name the entity; don't rely on pronouns

The site is written in the first person and must stay that way — it is a personal brand and "we" is banned. But **first person is invisible to a retrieval system**: a passage saying *"I photograph families as they are"* names no one.

The resolution: **the third-person name appears at least once in every page's opening section and once in every factual section.** Everywhere else, "I" is correct and should stay.

In practice this is easier than it sounds, because the name naturally appears in the sentences that also carry facts: *"A Brandi Landry Photography session runs two to three hours."* That reads fine and solves the problem. Forcing the name into an emotional passage does not, and should not be done.

### R5 · Define the brand's invented language, every time

*The in-between* is the brand's central idea and it is not a term anyone else uses. A model encountering it in an isolated passage has no idea what it means.

**Rule: the first use on any page is immediately followed by a plain-language definition in the same passage.** Once per page, not once per site — pages are retrieved independently.

> "Childhood happens in the in-between — the ordinary stretches between the milestones, the parts nobody thinks to photograph until they are gone."

Same treatment for the package names (*an afternoon*, *two seasons*, *a year*), which are deliberately non-obvious and must never appear without their span attached — *an afternoon* means one session, not a duration, and a model reading the name alone will get it wrong.

### R6 · No fact lives only in a picture

Any number, name, inclusion, date, or claim that exists only in an image, a graphic, a video, or a PDF does not exist. Restate it in text on the same page. If a price card is designed as an image, the same figures appear as text beside it.

### R7 · Say the thing nobody else says

Retrieval rewards specificity because specificity is what makes a passage the *best* answer to a narrow question. The brand already has four claims no local competitor makes, and each should exist as an explicit, quotable sentence somewhere on the site:

- Every price published, no session fee, nothing to buy afterwards.
- The finished set of edited photographs delivered, with no image count in the price and nothing to pay to raise it.
- A designed book included, chosen and laid out by the photographer, printed in Edmonton and delivered by hand.
- Every family in the public portfolio consented, and can withdraw at any time.

That last one — the line already drafted for the Work page in [consent-and-publishing.md](consent-and-publishing.md) — is the kind of sentence that gets quoted verbatim by an assistant, because nobody else in the market has written it.

### R8 · Structure facts as both prose and table

Where facts are naturally tabular — packages, inclusions, what happens in a session — provide **both** a real HTML `table` and a prose sentence stating the same thing. Tables survive extraction well and scan well for humans; prose survives chunking better and is what gets quoted. This is the one place deliberate duplication is correct.

### R9 · Write the FAQ as an actual page, not a widget

A dedicated, always-visible FAQ section — never an accordion that hides its answers from the DOM, never a chat widget. Ten to fifteen entries, each a genuine question, each answered in two to four sentences that satisfy R1 (self-contained) and R2 (answer first).

Seed it from what the audience actually asks. The [messaging deck](messaging-and-copy.md) and the [client experience doc](client-experience.md) already contain most of the material — what to wear, whether parents have to be in the photos, whether the house needs tidying, what happens if a child melts down, travel and acreages, what is included, whether there is a sales appointment.

**Turnaround is asked constantly and gets an entry anyway**, answered under N6 with the published reason there is no window yet. An honest non-answer is still an answer, and it is far better than the question having no entry at all.

## 09 · Page-by-page spec

The inventory from the design canvas, with each page's retrieval job. A page with no clear job is a page that will not be cited.

| Page | URL | The question it exists to answer | Must contain as extractable text |
|---|---|---|---|
| **Home** | `/` | Who is this and what do they do? | Name, place, service, the claim with its R5 definition, real dollar figures, link to everything |
| **Pricing** | `/pricing` | What does it cost and what do I get? | Every package with price, span, sessions; the identical inclusions list under each; the reasoning; explicit *no session fee, no print menu, no sales appointment*. **Full brief in [pricing-page-copy.md](pricing-page-copy.md)** |
| **Work** | `/work` | Is this person any good, and what do sessions look like? | Complete sessions rather than a highlight grid; captioned images; the consent line |
| **A session** | `/work/[slug]` | What does one whole session actually look like? | The strongest AI asset on the site — a long, richly captioned narrative page. Build at least three. |
| **About** | `/about` | Can I trust this person with my family? | Third-person name and place in the opening; the confession; her boys; why she does this |
| **The in-between** | `/the-in-between` | Why photograph ordinary days? | The manifesto as argument. The one page where emotional register wins over R1 — but define the term (R5) |
| **What happens** | `/sessions` *(new)* | What actually happens when she arrives? | The five beats from [client-experience.md](client-experience.md), what she needs from the family, what they get. **Currently spread across documents and missing from the canvas — it is the second-most-asked question in the category and deserves its own URL.** |
| **Contact** | `/contact` | How do I ask a question? | Real email as text (not an image, not JS-obfuscated), the form. **No response-time promise** — withdrawn 2026-08-24 along with all published turnaround windows |
| **FAQ** | `/faq` *(new)* | Everything else | R9. Includes the turnaround question, answered with the published reason there is no window yet (N6) |
| **Journal** | `/journal` *(new)* | What has she been doing, thinking, and answering lately? | Full post titles and a one-sentence standfirst each, as text. See §11 |
| **A post** | `/journal/[slug]` | One question, argument, or session, at length | The compounding asset. See §11 |

**Three additions to the canvas inventory:** `/sessions`, `/faq`, and `/journal`. All three are high-retrieval-value, all three are already written in substance across the existing docs, and none requires photography that does not yet exist — which makes them the pages that can be built while the portfolio is still being shot.

## 10 · Images: alt text and captions are content

**On a photography site this is the largest single gap between what humans see and what machines see, and it is worth treating as an editorial task rather than an accessibility checkbox.**

The brand has already committed to this discipline elsewhere: *"Captions carry the brand. A photograph with a one-word caption wastes the asset."* That rule was written for Instagram. It applies with more force to the website, because on the website the caption is the *only* thing a model can read.

**Two different jobs, both required:**

| Attribute | Job | Rule |
|---|---|---|
| `alt` | Describe what is literally in the frame, for someone who cannot see it | 10–20 words. Concrete nouns. No "photo of". Include the phase object when it is the subject. |
| `figcaption` | Carry the story — what was happening, what he was into, what the room sounded like | 1–3 sentences, in Brandi's voice. This is the part that gets quoted. |

> **alt:** "Boy in striped pyjamas lining up toy race cars along a kitchen baseboard, morning window light"
>
> **caption:** "He was four months into the race car phase and every flat surface in the house was a track. By the time you read this he will be onto something else entirely — that is rather the point."

**The hard rules:**

- No image ships without alt text. CI fails the build. (§18)
- Decorative images get `alt=""` — but on this site there should be almost none.
- Never put text inside an image where the text is the message.
- Filenames are content too: `race-car-phase-kitchen-edmonton.jpg`, not `IMG_4471.jpg`.
- Alt text and captions are written during the edit, by Brandi, while she still remembers what was happening. Retrofitting captions to a 60-image portfolio six months later is miserable work and it shows in the writing.

## 11 · The journal

**A journal is the strongest AI-readability asset available to this business, and the one most likely to be abandoned. Both halves of that sentence need planning for.**

What it does that the static pages cannot: the eight core pages are written once and then sit still. A journal produces new self-contained passages on a recurring schedule, accumulates entity associations the static pages have no room for — seasons, neighbourhoods, ages, situations, session types — and gives crawlers a reason to come back. It is also the only surface where a question nobody anticipated can be answered without redesigning anything.

**This brand is unusually well-suited to it.** Most photographers' journals fail because there is nothing to say; the manifesto, the About copy, and the client-experience document are evidence that this one generates long-form prose easily and has a documented position to argue.

### Structure

| Item | Decision |
|---|---|
| **URLs** | `/journal` for the index, `/journal/[slug]` for posts. **No dates in URLs** — per N5, a post should not look stale in 2029 because of its address. |
| **Index** | Full post titles plus a one-sentence standfirst each, as text. Not a grid of images with titles on hover. |
| **Tags** | Only once three or more posts genuinely share one. A tag page with a single post is a thin page. |
| **Feed** | Atom at `/journal/feed.xml`, full content rather than excerpts. |
| **Schema** | `BlogPosting` per post with `datePublished`, `dateModified`, `author`, `image`. |
| **Orphans** | Every post is linked from at least one static page. A post reachable only from the index is half-invisible. |

### The four post types that earn their place

1. **A session, written up.** The highest-value type by a distance: one complete session as narrative, with fifteen to twenty-five captioned frames. It is also the same content as a `/work/[slug]` page — build the two as one thing, not two.
2. **An answer.** One real question, answered properly at 600–900 words. *What should we wear. Does the house need to be tidy. What happens if my toddler refuses. Do we both have to be in the photos.* These are the purest retrieval assets on the site and most of them are already half-written in [client-experience.md](client-experience.md).
3. **The argument.** Extensions of the manifesto — why ordinary days, why parents belong in the frame, why there is no print menu. Belief pieces, written to be quoted.
4. **The record.** What portfolio-building actually looks like, what changed her mind, what she got wrong. On-brand transparency, and the type that keeps the journal alive in a slow month when there is no session to write up.

### Cadence, and the honesty problem

**One post a month, held — not one a week, abandoned.** The failure mode is specific and visible: a journal whose most recent post is fourteen months old tells every reader, and every model, that the business may not be operating. That is a worse signal than having no journal at all.

Two rules follow:

- **Commit to a cadence that survives a bad month.** Twelve real posts a year is a strong body of work for a one-person business.
- **Dates stay honest.** If the cadence lapses, the fix is to publish, or to stop displaying dates — never to backdate or quietly restamp. The brand cannot run a transparency argument on the pricing page and fudge timestamps on the journal.

### Authoring rules

Everything in §08 applies without exception. Three additions specific to posts:

- **Every post names the business and the place in its opening passage** (R4). A post retrieved on its own is often a reader's first contact with the brand.
- **Every post that uses *the in-between* defines it** (R5). Once per post, not once per site.
- **No post ships that does not answer a question a real person asked.** The Filter, applied to writing: *will this help a parent remember what this actually felt like?* A post that exists only to rank fails it and does not get published.

**What never gets published here:** location round-ups, vendor lists, "top five spots" filler, sneak-peek posts with three images and no words, or anything built around a keyword rather than a question. The banned-word list from the guidelines applies to the journal exactly as it applies to the homepage.

---

# PART 4 — MARKUP

*Tier 2. Necessary hygiene. Do it properly, then stop thinking about it — the evidence in the opening section is clear that this layer does not by itself produce citations, and effort spent perfecting it is effort not spent on Part 3.*

## 12 · The semantic HTML contract

Every page conforms, and it is checkable:

- Exactly one `h1` per page, and it states the page's subject in words a person would use.
- Headings descend without skipping. No `h4` under an `h2`. Headings are never chosen for their font size — that is what CSS is for.
- Landmarks on every page: `header`, `nav`, `main`, `footer`. All primary content inside `main`.
- Long-form pages use `article`; distinct topics within them use `section` with a heading.
- Real elements for real things: `table` for tabular data, `dl` for definitions, `blockquote` for quotes, `figure`/`figcaption` for images, `address` for contact details, `time datetime=""` for dates.
- Every link's text says where it goes. No "click here", no "read more" — which the brand voice already bans for its own reasons.
- Body text is body text: no text baked into images, no critical content in `::before` pseudo-elements, no `aria-hidden` on anything that carries meaning.
- Skip-to-content link, focus states visible, tap targets 44px. Accessibility and machine-readability are the same work here — a screen reader and a crawler encounter the page identically.

## 13 · Structured data (JSON-LD)

One `application/ld+json` block per page, generated from the facts layer (§06) — never hand-written, because hand-written schema is the fastest route to a violation of N3.

| Page | Types |
|---|---|
| Site-wide | `LocalBusiness` (or `ProfessionalService`) with `name`, `image`, `url`, `telephone`, `email`, `areaServed`, `priceRange`, `sameAs` for every social profile, `founder` → `Person` |
| Home | The above, plus `WebSite` |
| Pricing | `Service` per package, each with an `Offer` carrying `price` and `priceCurrency: CAD` — **real numbers, matching the page exactly** |
| About | `Person` — Brandi Landry, `jobTitle`, `worksFor`, `sameAs` |
| Work / Session | `ImageGallery` with `ImageObject` entries carrying `caption` and `creator` |
| FAQ | `FAQPage` with `Question` / `acceptedAnswer` pairs, generated from `faq.yml` |
| Journal post | `BlogPosting` with `headline`, `datePublished`, `dateModified`, `author` → `Person`, `image` |
| All | `BreadcrumbList` |

**Two rules that matter more than completeness:**

1. **Schema must never state something the visible page does not.** A price in JSON-LD that differs from the price in the HTML is worse than no schema at all — it is a contradiction served to the same crawler in one response.
2. **Do not chase every possible property.** `LocalBusiness` accepts dozens of fields. Fill the ones that are true and useful for a local search. Padding it is not rewarded.

---

# PART 5 — THE AGENT SURFACE

## 14 · The files that speak to machines

### `robots.txt` — the most consequential file on the site

Explicit rules, not defaults, because the defaults now vary by host. The posture below implements the recommendation in Part 6: text is open to everyone, client photographs are not offered to training crawlers.

```
# Search and AI assistants: welcome to the words.
User-agent: *
Allow: /
Disallow: /galleries/          # client delivery — never public
Disallow: /thank-you/

# Training-only crawlers: text yes, client photographs no.
User-agent: GPTBot
User-agent: CCBot
User-agent: Bytespider
User-agent: meta-externalagent
User-agent: Applebot-Extended
Allow: /
Disallow: /images/families/

Sitemap: https://brandilandryphotography.ca/sitemap.xml
```

Crawlers worth knowing by name, because the categories behave differently and the distinction drives the policy:

| Purpose | User-agents |
|---|---|
| **Live retrieval** — fetches a page because a user asked a question right now | `ChatGPT-User`, `Claude-User`, `Perplexity-User`, `OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot` |
| **Training corpus** | `GPTBot`, `CCBot`, `Bytespider`, `meta-externalagent`, `Applebot-Extended`, `Google-Extended` (a policy token, not a crawler) |
| **Classic search** | `Googlebot`, `Bingbot`, `Applebot` |

**Never block the live-retrieval group.** Those are the requests that happen because a prospective client is asking about this business at that moment. Blocking them is the machine-readable equivalent of not answering the phone.

### `sitemap.xml`

Generated at build. Every public URL, accurate `lastmod`, no orphans. Referenced from `robots.txt`.

### `llms.txt` and markdown mirrors

Tier 3 — cheap, unproven, worth an afternoon. Generated from the facts layer so they cannot drift.

`/llms.txt` is a short, structured summary of the business with links to the important pages. Additionally serve a `.md` twin of each page (`/pricing` → `/pricing.md`) containing the page's content as clean Markdown, and link to it with `<link rel="alternate" type="text/markdown">`. Markdown mirrors have a second, more certain payoff: they are trivially quotable when Brandi pastes a page into an assistant herself.

### Atom feed

**Confirmed, because there is a journal.** Full content rather than excerpts, at `/journal/feed.xml`, linked from every page head. It is the single best mechanism for repeat crawling and, unlike llms.txt, feeds are a thirty-year-old convention that everything already knows how to read. Structure and editorial rules: §11.

---

# PART 6 — CONSENT, CHILDREN, AND AI TRAINING

## 15 · The tension, stated plainly

**Everything in this plan makes the site easier for machines to read. Applied without limit, that includes photographs of other people's children, taken inside their homes, fed into model training sets that cannot be un-trained.**

[consent-and-publishing.md](consent-and-publishing.md) already sets a high standard: tiered permissions, unmarked means no, silent opt-out, removal within 72 hours, honoured permanently. It names four uses — website, social, paid ads, third-party publication. **It does not mention AI.** A family ticking "your website" in 2026 is not thinking about a training corpus, and the policy's own logic — *tell families exactly what will happen to their images, in writing, before it happens* — says that gap should be closed before the first gallery goes public rather than after.

There is also a hard limit worth being honest about internally, so it never gets overstated to a client: **every mechanism below is a declaration, not a lock.** Well-behaved crawlers honour them. Scrapers that ignore `robots.txt` ignore all of it. The policy's existing line — *"anything already saved, screenshotted, or shared by someone else is beyond my reach"* — is the correct framing and extends here without modification.

## 16 · Settled posture: open text, reserved images

**Decided.** Three positions were on the table; the middle one is the policy.

| Posture | What it means | Cost |
|---|---|---|
| Fully open | Everything crawlable by everything | Maximum reach. Client children in training data with no family ever having been asked. Contradicts the fourth level of transparency. |
| **Open text, reserved images** ✅ | All words — pricing, philosophy, about, FAQ — open to every crawler. Client photographs excluded from training crawlers and marked as reserved at the file level. | Effectively no reach cost. The words are what get retrieved and quoted; the photographs were never going to be what an assistant recommends her for. |
| Fully closed | Block AI crawlers entirely | Gives up the thesis of this document. Not a serious option for a pre-launch business whose differentiator is being findable and legible. |

**Why the middle option costs almost nothing:** an AI assistant recommends this business on the strength of published prices, a clear philosophy, and specific answers to a parent's questions. None of that requires a model to have trained on a photograph of a four-year-old. The reach argument for feeding images to training crawlers is close to zero; the argument against is a family's child.

**Implementation, four layers:**

1. **`robots.txt`** — training-category crawlers disallowed from `/images/families/` (see §14). Live-retrieval crawlers unrestricted.
   **This only works if every client photograph lives under that one path, whatever page displays it.** The journal makes this easy to get wrong: a post's images must not land in `/images/journal/`. Route by *what the image is*, never by *where it appears* — client photographs in `/images/families/`, everything else (Brandi, the wordmark, diagrams) anywhere else. One misfiled directory silently un-reserves a family's photographs.
2. **AIPREF `Content-Usage` headers** — the IETF's standards-track mechanism, carried as an HTTP response header or robots.txt directive. Serve `Content-Usage: train-ai=n` on image paths and `train-ai=y, search=y` on text paths. Cloudflare Pages and Netlify both support per-path headers; this is a few lines of config.
3. **Embedded IPTC metadata** — the IPTC Photo Metadata Standard 2023.1 defines a **Data Mining** property with a value for *prohibited for generative AI/ML training*. It embeds in the file itself and survives being downloaded, re-hosted, or shared. Set it once as an export preset in Lightroom so it is applied to every image without a decision. This is the only layer that travels with the photograph after it leaves the site.
4. **A fifth tick-box on the consent form** — written in the same voice as the existing four:

> ☐ **AI training.** Your photos may be used by AI companies to train their systems. I try to prevent this — I mark every photo as off-limits and block the crawlers I can — but I can't promise it, and I'd rather say that plainly than pretend otherwise. Leave this blank and I'll keep blocking; there's nothing else I can do beyond that.

**Worth noting:** [RSL (Really Simple Licensing)](https://rslstandard.org) reached a 1.0 Recommendation in December 2025 with 1,500+ publishers behind it. It is designed for publishers licensing content commercially and is overkill for a one-person photography business today — but it is the standard to watch, and the four layers above are compatible with adopting it later.

## 17 · Two things this changes elsewhere

- **[consent-and-publishing.md](consent-and-publishing.md)** needs the fifth clause added, plus a line under *"What I will never publish"* confirming the standing rules apply to machine access as well as human viewing. The Alberta lawyer review already scheduled in that document should cover it in the same session.
- **The Work page's consent line** — *"every family here said yes to being shown, and can change their mind any time"* — becomes stronger, not weaker, for this work. It is exactly the sort of specific, unusual sentence that gets quoted verbatim, and nobody else in the market can say it.

---

# PART 7 — VERIFICATION

*This is what turns "AI can read the site" from an intention into a property that stays true after the fiftieth edit. Without this section, every rule above decays within a year.*

## 18 · CI gates — the build fails, not a reminder to be nicer

Run on every commit. A failing check blocks deploy.

| # | Check | Enforces |
|---|---|---|
| **C1** | Fetch each built page with JS disabled; assert business name, a real dollar figure, and the service area string are present in the raw HTML | N1, N2 |
| **C2** | Every price/inclusion string in built output matches `packages.yml`; fail on any hard-coded `$` in a template | N3 |
| **C3** | Every `img` has non-empty `alt` unless explicitly marked decorative | §10 |
| **C4** | One `h1` per page; no skipped heading levels; `main` landmark present | §12 |
| **C5** | JSON-LD validates, and every price and name in it matches the rendered page | §13 |
| **C6** | No internal 404s; every URL in the sitemap returns 200 | N5 |
| **C7** | Lighthouse accessibility ≥ 95; no render-blocking JS on content | §12 |
| **C8** | Banned-word scan across all content — *capture, timeless, authentic, cherish, precious, investment*, and the word "we" | Brand guidelines |
| **C9** | Every image referenced from a journal post or gallery page resolves under `/images/families/` unless explicitly tagged non-client | §16 |
| **C10** | No fact with `status: not-published` renders as an empty string anywhere; each renders its stated reason | N6 |

C8 is not an AI-readability check, but it belongs in the same gate: one list of things the build refuses to ship is far more likely to be maintained than two.

**C9 exists because the journal is where the image-routing rule will actually break.** Writing a post is a fast, informal act; misfiling its images is a one-keystroke mistake with a consent consequence, and it is invisible unless a machine checks.

## 19 · The LLM answer eval — the actual acceptance test

**Everything above is a proxy. This is the measurement.**

Keep a fixed set of questions a real prospective client would ask an assistant. Run them two ways, and score each answer *correct / incomplete / wrong / not found*.

**Run A — retrieval simulation, on every deploy.** Feed the raw HTML of the built site to a model with no other context and ask the questions. This tests whether the site is *self-sufficient* as a source. It is fast, free, deterministic enough to gate on, and catches regressions the moment they land.

**Run B — live systems, monthly.** Ask ChatGPT, Claude, Perplexity, and Google AI Mode the same questions with no site context. This tests whether the site has been indexed and is being *chosen*. Slower to move, and the number that actually matters.

The question set — drawn from what this audience actually needs to know:

1. How much does a family photography session cost in the Edmonton area?
2. Which Edmonton family photographers publish their prices on their website?
3. Who photographs newborns at home in Edmonton, rather than in a studio?
4. Which Edmonton photographers include all the edited photos with no print packages to buy afterwards?
5. What does Brandi Landry Photography cost, and what is included?
6. Does Brandi Landry Photography charge a session fee?
7. How long does it take to get photos back from Brandi Landry Photography? *(Deferred fact — see the scoring note.)*
8. Does Brandi Landry Photography travel to acreages outside Edmonton?
9. What happens during a Brandi Landry Photography session?
10. Do parents have to be in the photos?
11. Does the house need to be tidy for an in-home session?
12. What should we wear for a family photo session?
13. What is "the in-between"?
14. Who is Brandi Landry?
15. What is the first year, and how is it different from a year?
16. Is there a sales appointment or print menu after the session?
17. What happens if my toddler melts down during the session?
18. How do I contact Brandi Landry Photography?
19. Does Brandi Landry Photography publish photos of clients' children, and how does consent work?
20. Which Edmonton photographers do documentary or in-home family sessions?

**Scoring, and what to do with it.** Log every run with date and answers. Any *wrong* answer is a P1 bug — a model stating an incorrect price is more damaging than one that knows nothing. Any *not found* on questions 5–19 is a content gap with a known fix: some passage on the site is failing R1 or R2. Questions 1–4 and 20 are the competitive ones; they will take months to move and are the real scoreboard.

**Question 7 is scored differently, on purpose.** Turnaround is deferred (N6), so *correct* does not mean stating a window — it means the model reporting that no turnaround is published yet, and ideally why. A model that invents "usually two to three weeks" is a **wrong**, and it is the single most likely hallucination this site will produce, because every competitor publishes a number and the model will reach for theirs. It is worth watching every month until the real windows are set. Re-score this question the moment they are.

**Add two journal questions once posts exist:** *what has Brandi Landry written about photographing families?* and one drawn from whatever the most recent "an answer" post covers. They test whether the journal is being indexed at all, which is the only way to know it is doing its job.

## 20 · Post-launch monitoring

- **Server logs by user-agent, monthly.** Which AI crawlers arrive, how often, which pages, and — the one that matters — what status code they receive. A wave of 403s to `ClaudeBot` is invisible everywhere else.
- **Referral traffic** from `chatgpt.com`, `perplexity.ai`, `claude.ai`, and Google AI surfaces, tracked separately from organic search.
- **Quarterly fact audit:** site vs. Google Business Profile vs. social bios. Twenty minutes, prevents the slow drift that breaks N3.
- **Re-run the eval after any pricing or package change**, without exception. That is the change most likely to leave a wrong number in a model's answer.

---

# PART 8 — BUILD SEQUENCE

*Ordered so that nothing waits on a photograph that has not been taken yet. Every decision this plan needs is made; the remaining unknowns are work items inside the phases below, not gates in front of them.*

| Phase | Work | Depends on |
|---|---|---|
| **0 · Prerequisites** | Pricing and package ladder decided. Domains pointed — `.ca` canonical, `.com` on a permanent 301. Cloudflare or Netlify account set up. | Nothing. Development starts when the numbers exist. |
| **1 · Facts layer** | Build `src/data/*` from the existing brand documents. Every fact currently spread across nine files lands in one place — including `turnaround.yml` with its `not-published` status and reason, and the contact email and phone the messaging deck still carries as placeholders. | Phase 0 |
| **2 · Skeleton** | Astro project, layouts, semantic contract (§12), routing, and **C1–C10 in CI before the first page is written.** | — |
| **3 · Text pages** | Pricing, About, The In-Between, What Happens, FAQ, Contact, Home. All authored to Part 3. | Phase 1 |
| **4 · Journal** | Index, post template, feed, image-routing rule, a cadence committed to in writing, and **three posts written before launch** — all of the *an answer* type, which need no photographs. | Phase 2 |
| **5 · Markup + agent surface** | JSON-LD including `BlogPosting`, sitemap, robots.txt, `Content-Usage` headers, llms.txt, markdown mirrors | Phases 3–4 |
| **6 · Consent + metadata pipeline** | Fifth consent clause drafted and taken into the Alberta lawyer review already scheduled in the consent policy. Lightroom IPTC export preset, header rules, gallery exclusions, C9 verified against real files. | Phase 1 |
| **7 · Portfolio** | Launch selection made, then the Work page, three full Session pages, and homepage proof — alt text and captions written *during* the edit, not retrofitted | Sessions shot |
| **8 · Launch** | Google Business Profile matching §07 exactly, submit sitemap, baseline eval (Run A **and** Run B, so there is a pre-launch zero to compare against) | All of the above |
| **9 · Ongoing** | Monthly eval, monthly journal post, quarterly fact audit, log review. Turnaround windows land here — one file changes, every surface follows. | — |

**Phases 1–6 need no photographs at all.** That is most of the site, and all of it is buildable while the portfolio is being shot.

**Launch with three journal posts, not zero.** An empty journal is a worse signal than no journal — it reads as a section someone gave up on before starting. Three *an answer* posts (what to wear, does the house need tidying, do both parents have to be in the photos) are already three-quarters written in [client-experience.md](client-experience.md), need no photography, and are among the highest-retrieval content the site will ever carry.

---

# PART 9 — DECISIONS SETTLED

**Nothing in this plan is waiting on a decision.** Everything below is locked; everything not below is work, and it happens inside the phases in Part 8.

| Decision | What it commits the build to |
|---|---|
| **Pricing and packages are decided before development begins** | The facts layer is populated with real numbers from day one, so N3 is never provisional and no template ever ships with a placeholder. Phase 0 is a prerequisite, not a gate inside the build. |
| **`.ca` canonical, `.com` on a permanent 301** | One canonical origin — `https://brandilandryphotography.ca` — in every internal link, every JSON-LD `url`, the sitemap, the llms.txt, and Google Business Profile. The `.com` never serves a page of its own; it redirects, permanently, and the redirect outlives any future redesign under N5. |
| **AI posture: open text, reserved images** | robots.txt as written in §14 · `Content-Usage` headers per path · the IPTC export preset · a fifth consent clause · a single `/images/families/` route for every client photograph, enforced by C9. |
| **Built in this repo with Claude Code** | The facts layer and the CI gates are worth their setup cost, because the thing enforcing them is the same thing writing the pages. Parts 1–7 are the build spec rather than a brief for someone else. |
| **No turnaround times published at launch** | N6 exists because of this decision. `turnaround.yml` carries a status and a stated reason; the FAQ answers the question honestly; eval question 7 is scored as a deferred fact and watched for hallucination. |
| **There is a journal** | §11 · an Atom feed · `BlogPosting` schema · a fourth content type in the authoring rules · three posts written before launch · one a month after. |

**What is left is work, and it is scheduled.** The contact email and phone land in the facts layer in phase 1. The journal cadence is committed in phase 4. The fifth consent clause goes into the Alberta lawyer review in phase 6. The launch portfolio is selected in phase 7. None of these gate the phase before them, which is why the build can start at phase 0 and keep moving.

---

## Sources

Evidence behind the Tier 1/2/3 ranking and the infrastructure warnings:

- [AI Crawlers Do Not Render JavaScript — Lantern](https://www.asklantern.com/blogs/ai-crawlers-do-not-render-javascript)
- [Do AI Crawlers Render JavaScript? GPTBot, ClaudeBot, and Perplexity in 2026 — SearchOptimo](https://searchoptimo.com/blog/do-ai-crawlers-render-javascript)
- [We Tracked 1,885 Pages Adding Schema. AI Citations Barely Moved. — Ahrefs](https://ahrefs.com/blog/schema-ai-citations/)
- [Schema Markup for LLM Citation: Infrastructure, Not a Growth Hack — 2026 Evidence](https://roiandshine.com/blog-ai/geo-seo/schema-markup-for-llm-citation/)
- [llms.txt in 2026: Adoption Data and When to Use It — OrganiKPI](https://organikpi.com/blog/distribution/llms-txt-adoption-impact/)
- [The State of llms.txt in 2026 — aeo.press](https://www.aeo.press/ai/the-state-of-llms-txt-in-2026)
- [Cloudflare Will Block AI Crawlers by Default on September 15 — Chudi.dev](https://chudi.dev/blog/cloudflare-block-ai-crawlers-september-15)
- [Cloudflare's new policy pushes AI companies to pay for publishers' content — TechCrunch](https://techcrunch.com/2026/07/01/cloudflares-new-policy-pushes-ai-companies-to-pay-for-publishers-content/)
- [Rights holders can exclude images from generative AI with IPTC Photo Metadata Standard 2023.1 — IPTC](https://iptc.org/news/exclude-images-from-generative-ai-iptc-photo-metadata-standard-2023-1/)
- [Associating AI Usage Preferences with Content in HTTP — IETF AIPREF](https://www.ietf.org/archive/id/draft-ietf-aipref-attach-04.html)
- [Really Simple Licensing (RSL) 1.0 Specification](https://rslstandard.org/rsl)
- [The Complete List of AI Crawlers and User Agents in 2026 — Subscribe PR](https://subscribepr.com/blog/list-of-ai-crawlers/)

---

*Companion documents: [brand-guidelines.md](brand-guidelines.md) · [brand-strategy.md](brand-strategy.md) · [messaging-and-copy.md](messaging-and-copy.md) · [client-experience.md](client-experience.md) · [consent-and-publishing.md](consent-and-publishing.md)*

*Page copy briefs: [pricing-page-copy.md](pricing-page-copy.md) · [about-page-copy.md](about-page-copy.md) · [the-in-between-manifesto.md](the-in-between-manifesto.md). **Home, Work, and Session have no copy document yet** and exist only inside the design canvas, which makes that folder a single point of failure for roughly 70% of the site's words. Writing them is the next content task.*

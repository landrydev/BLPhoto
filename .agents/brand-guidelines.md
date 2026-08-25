# Brand Guidelines
## Brandi Landry Photography

*Version 1.1 · 2026-08-24 · Pre-launch*
*Sources: [brand-context.md](brand-context.md) · [brand-strategy.md](brand-strategy.md) · [about-page-copy.md](about-page-copy.md)*

---

# PART 1 — BRAND FOUNDATION

## About This Guide

This document holds every decision made about how Brandi Landry Photography looks, sounds, and behaves. It exists so that a website, a print piece, an Instagram caption, or a client email can be built without guessing — and so that the brand still sounds like one person after a hundred pieces of content.

It is written for Brandi first, and for any designer, developer, or writer she hands work to second. **Parts 2 and 5 are the build spec for the website.** Part 3 is the reference for anyone writing a word in this brand's name.

One caveat worth stating plainly: no logo, palette, or typeface existed before this document. Part 2 is therefore **prescriptive** — a specified system, chosen to serve the strategy, ready to build from or to hand a designer as a brief.

---

## Brand Essence

**Mission**
To photograph families with a film-maker's craft and a mother's attention — shaping the light, the room and the frame, then leaving what happens inside them entirely theirs — and to hand the result back without asking an exhausted parent for one more decision.

*Craft · Notice · Include · Simplify*

**Vision**
To become the photographer Greater Edmonton families trust with the years they are most afraid of forgetting — the one whose work doesn't just record a childhood, but plays it back. Built on noticing what parents are too deep in to see, making it beautiful without ever making it false, and closing the gap between being inside a season and being able to feel it — tonight, not in twenty years.

*Noticed · Whole · Honest · Effortless*

**Values**

| Value | What it means |
|---|---|
| **Specificity Over Sentiment** | The detail does the emotional work; the writing never announces the feeling. |
| **The Whole Story Over the Highlight Reel** | Milestones matter, and so does everything around them. Both belong. |
| **Presence Over Performance** | Families get guided and moved, never asked to become a different family. |
| **Set the Scene, Not the Moment** | The room, the light and the frame are chosen deliberately. What happens inside them is never directed. |
| **Craft in Service of Memory** | Beauty matters, but only when it reveals something true. Beautify the light, never the child. Grade and light are fair game; the child never is. |
| **Carry the Load** | Brandi does the noticing and the deciding. The client's job is to say yes. |

**Brand Personality**
Warm · Observant · Honest · Playful · Understated

**Positioning Statement**
For Greater Edmonton parents too deep in early childhood to see it clearly, Brandi Landry Photography photographs the whole season — the milestones and the ordinary Tuesdays, made with a film-maker's craft rather than a documentarian's restraint — and delivers it without asking a tired family to make a single decision more than necessary.

> **The category line that governs all three:** this is not documentary photography, it's a film about a family. Documentary competes on non-intervention; cinema competes on emotional effect. Every statement above is written from the second position — see Part 2, Imagery.

**The Integrity Test**
Transparency operates at three levels — **pricing** (the number is on the site), **story** (she says the unflattering true thing), and **photography** (the frame is set deliberately, then left alone. Clutter comes out so the story reads; the family is never laundered into a tidier version of itself.). Each makes the others credible. Break one and the other two weaken.

---

# PART 2 — VISUAL IDENTITY

> **Governing principle: the photographs are the content. The brand system is the frame.**
> A photographer's identity fails when it competes with the work. Every choice below is calibrated to recede — warm, quiet, and neutral enough that skin tones stay true and no image ever fights the page around it.

## Logo

**Primary — lowercase wordmark.** No symbol, no camera icon, no script signature. On a personal brand the name *is* the mark, and a wordmark is the only option that stays honest at every size.

```
brandi landry
P H O T O G R A P H Y
```

**Lowercase is not a styling decision — it's how Brandi already writes.** It's her established signature in her own social media, which means the mark performs the brand rather than decorating it: "understated" is one of five personality words, and a lowercase name is a photographer declining to announce herself. It also suits a first-person brand whose promise is *I'll help you see your own family*, not *look at me*.

The category line stays in spaced capitals. That contrast is deliberate — it gives the mark structure and makes the lowercase read as a choice rather than an oversight.

**The mark sits at `opsz 40` at every size.** Unlike running text, a wordmark is a fixed asset — it should look identical large and small, so the optical size stays put and only the weight compensates.

| Use | Size | Settings |
|---|---|---|
| **Display mark** | 32px+ | `opsz 40` · `wght 350` · `SOFT 0` · `WONK 0` · tracking `0.005em` |
| **Small mark** — nav, footer, signature | ~14–20px | `opsz 40` · `wght 450` · `SOFT 0` · `WONK 0` · tracking `0.01em` |
| **Category line** | 38% of name | `opsz 9` · `wght 500` · uppercase · tracking `0.4em` |

```css
.wordmark {
  font-family: 'Fraunces', Georgia, serif;
  font-optical-sizing: none;
  font-variation-settings: 'opsz' 40, 'wght' 350, 'SOFT' 0, 'WONK' 0;
  letter-spacing: 0.005em;
}
```

`opsz 40` keeps the mark steady and matter-of-fact — hairlines thick enough to survive a favicon, curves calm enough to read as understated rather than decorative.

`font-optical-sizing: none` is required — without it the browser auto-sets `opsz` from the font size and overrides the spec.

- Set in **Bark** `#2C2825` on light backgrounds, **Paper** `#F5F1EA` reversed on dark or over imagery.

**Variations**
| Variation | Use |
|---|---|
| **Stacked** (primary) | Website header, print, anywhere with vertical room |
| **Horizontal** — `BRANDI LANDRY PHOTOGRAPHY` on one line | Email signatures, narrow headers, mobile nav |
| **Name only** — `BRANDI LANDRY` | Where context already establishes the category |
| **Monogram** — `BL` | Favicon, social avatar, book debossing, gallery watermark |

**Clear space:** minimum on all sides equal to the cap-height of the "B". Nothing enters that zone.

**Minimum size:** 120px wide (stacked) / 90px wide (horizontal) on screen; 25mm in print. Monogram: 24px.

**Never:**
- Stretch, condense, or distort the proportions
- Add drop shadows, glows, strokes, or bevels
- Rotate or set on an angle
- Place over a busy area of a photograph without a solid or scrimmed container
- Recolor outside Bark, Paper, or Clay
- Enable Fraunces' `WONK` axis — the wobble reads as cute, and this brand is warm, not cute
- Add a camera, aperture, heart, or script flourish

## Color Palette

Warm, earthy, low-saturation. **Confirmed by Brandi and grounded in a specific place: Alberta and BC.** Not generic "earthy" — every colour is drawn from the landscape she actually lives in, which is what makes the palette authored rather than borrowed.

| Colour | Where it comes from |
|---|---|
| **Paper** | Winter light through overcast; dry grass in February |
| **Linen** | Wheat stubble, poplar bark |
| **Stone** | River stone, glacial silt |
| **Bark** | Wet poplar, spruce shadow |
| **Driftwood** | A weathered fence post |
| **Clay** | The exposed riverbank clay of the North Saskatchewan |
| **Sage** | Prairie sage, lichen, spruce |

*Say this out loud when anyone asks why these colours: it's a better answer than "earthy," and it's true.*

### Foundation

| Name | Hex | RGB | Role |
|---|---|---|---|
| **Paper** | `#F5F1EA` | 245, 241, 234 | Default page background. Warm off-white — never `#FFFFFF`, which reads clinical and cools skin tones. |
| **Linen** | `#EAE4D9` | 234, 228, 217 | Alternating sections, cards, quiet blocks. |
| **Stone** | `#D9D2C6` | 217, 210, 198 | Hairlines, dividers, borders, input outlines. |

### Ink

| Name | Hex | RGB | Role |
|---|---|---|---|
| **Bark** | `#2C2825` | 44, 40, 37 | All primary text, headlines, wordmark. Warm near-black — never pure `#000000`. |
| **Driftwood** | `#6B635A` | 107, 99, 90 | Secondary text, captions, metadata, labels. |

### Accent

| Name | Hex | RGB | Role |
|---|---|---|---|
| **Clay** | `#875D43` | 135, 93, 67 | Primary accent. Buttons, links, active states, emphasis. Warm and skin-adjacent — sits beside photographs without clashing. |
| **Sage** | `#5F6552` | 95, 101, 82 | Secondary accent. Used sparingly for contrast in a second section or a print piece. Prairie-adjacent, grounding. |

### Usage rules

- **Paper is the default.** The overwhelming majority of any surface is Paper with Bark text. Accents are punctuation, not paragraphs.
- **Clay is for action.** Buttons, links, and the one thing on a page you want clicked. If everything is Clay, nothing is.
- **Sage is rationed.** At most one Sage element per view. It exists to keep the palette from being purely brown.
- **Never place a saturated color anywhere near a photograph.** No pure white, no black backgrounds, no color the palette doesn't contain.
- **Gradients: none.** Flat color only.

### Accessibility — verified contrast ratios

*Recomputed 2026-08-25 from the hex values above. Two things changed from the previous version of this table: Linen is now covered, because it is a text surface and was never verified as one; and the paired rows were corrected, since contrast ratio is symmetric and Clay-on-Paper cannot differ from Paper-on-Clay.*

**On Paper — the default surface**

| Combination | Ratio | Standard |
|---|---|---|
| Bark on Paper | 12.98:1 | AAA ✅ |
| Sage on Paper *(and Paper on Sage)* | 5.38:1 | AA ✅ |
| Driftwood on Paper | 5.24:1 | AA ✅ |
| Clay on Paper *(and Paper on Clay, buttons)* | 5.07:1 | AA ✅ |

**On Linen — alternating sections, cards, quiet blocks**

| Combination | Ratio | Standard |
|---|---|---|
| Bark on Linen | 11.55:1 | AAA ✅ |
| Sage on Linen | 4.78:1 | AA ✅ |
| Driftwood on Linen | 4.67:1 | AA ✅ |
| Clay on Linen | 4.51:1 | AA ✅ |

**On Stone — hairlines only, never text**

Every ink except Bark falls below 4.5:1 on Stone: Sage 4.03, Driftwood 3.93, Clay 3.80. **Stone carries borders and dividers. It does not carry text.**

Every approved pairing clears WCAG AA for normal body text. **Do not lighten Clay or Sage for text use** — a lighter clay drops below 4.5:1 and fails. Lighter tints are permitted for backgrounds only.

> **Clay was darkened from `#8A5F44` to `#875D43` on 2026-08-25.** At the old value Clay on Linen was 4.367:1, which fails AA for normal text, and a Linen section carrying Clay links scored 94 on Lighthouse against a build gate that requires 95. The change is roughly 2% and is not perceptible beside a photograph. It also lifted Clay on Paper from 4.91 to 5.07. Decided by Brandi after the measurement; the alternative was giving up Clay links on Linen entirely.

## Typography

**Display — Fraunces** (Google Fonts, variable)
Weights 300–700. Set `SOFT 0`, `WONK 0`, optical size matched to use. Warm, slightly old-style, humane without being decorative. Used for the wordmark, headlines, pull quotes, and long-form story passages.

> **Decision settled — do not reopen.** Fraunces was tested against five alternative stacks (Newsreader, Literata, Petrona, Alegreya, Young Serif) and four paid options (Untitled Serif, Tiempos Text, GT Alpina, Canela). It won. Its one real cost is that it's widely used right now and will eventually timestamp as 2020s — accepted knowingly. This brand's differentiation is the point of view, the pricing model, and the writing; the typeface delivers those rather than creating them.

**Making it look owned rather than picked.** Fraunces is variable and nearly everyone runs it at defaults. The axes are set deliberately here:

| Role | `opsz` | Why |
|---|---|---|
| **Hero / page-opening headline** — 46px+ | **144** | The one dramatic moment on any page. Maximum contrast, flared terminals, open curves. |
| **Everything else** — headings, prices, body, wordmark | **40** | Steady and matter-of-fact. Calm enough that the hero reads as an event. |
| **Sub-12px** — category line, fine print | **24** | Hairlines thicken so small text doesn't shimmer. |

**Exactly one element per page gets `opsz 144`.** That restraint is the whole point — spend the boldness in one place and keep everything around it quiet. A page with three dramatic headlines has none.

- **`font-optical-sizing: none` is mandatory** on every Fraunces element. Without it the browser derives `opsz` from the font size and silently overrides all of the above — the settings look right in the CSS and do nothing.
- **`WONK` stays 0, always.** That axis is what makes Fraunces cute, and cute is what tips it into the trend. `SOFT` stays 0 too.
- **Weight 300** at long-form body size reads lighter and more editorial than the 400 most people default to.
- **The wordmark gets tuned, not typed** — the letterspacing and optical size above are locked values, not starting points.

**Body / UI — Work Sans** (Google Fonts, variable)
Weights 400, 500, 600. Friendly humanist sans, highly readable at small sizes, no tech coldness. Used for body copy, navigation, buttons, forms, captions, and pricing.

**Fallback stack**
```css
--font-display: 'Fraunces', 'Iowan Old Style', Georgia, 'Times New Roman', serif;
--font-body: 'Work Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif;
```

### Type hierarchy

| Level | Face | Weight | Size (desktop / mobile) | Line height | Tracking | Use |
|---|---|---|---|---|---|---|
| **Hero** | Fraunces | 400 · **opsz 144** | 64 / 40px | 1.04 | −0.026em | One per page. The page-opening line only. |
| **H1** | Fraunces | 400 · opsz 40 | 48 / 32px | 1.15 | −0.015em | Page titles below the hero |
| **H2** | Fraunces | 400 · opsz 40 | 32 / 26px | 1.25 | −0.01em | Section headings |
| **H3** | Work Sans | 600 | 20 / 18px | 1.35 | 0 | Sub-sections, package names |
| **Body** | Work Sans | 400 | 17 / 16px | 1.7 | 0 | All standard copy |
| **Body Long-form** | Fraunces | 300 · opsz 40 | 20 / 18px | 1.75 | 0 | About page, story passages |
| **Pull quote** | Fraunces | 400 · opsz 40 | 28 / 22px | 1.4 | −0.01em | Emphasis lines, testimonials |
| **Caption** | Work Sans | 400 | 14 / 13px | 1.5 | 0 | Image captions, fine print |
| **Label** | Work Sans | 500 | 12 / 12px | 1.2 | +0.12em, uppercase | Eyebrows, nav, metadata |

> **`opsz 144` never appears below 46px.** At smaller sizes its hairlines thin out and the text shimmers — it's drawn for very large display and gets delicate fast. Long-form body at 144 is the clearest failure case.

### Typography rules

- **Body line length: 60–75 characters.** Non-negotiable for the About page, which is long and emotional — anything wider and people bail.
- **Never centre a paragraph.** Headlines and single lines may centre; running copy is always left-aligned.
- **No italics for emphasis in body copy** — use them only for quoted speech and the *yoyo*-style single-word emphasis the brand voice already uses.
- **No all-caps** except the Label style.
- **Generous whitespace.** Section padding of 96px+ desktop, 56px+ mobile. The brand's calm depends on air, not decoration.

## Imagery

### Photography style — the actual product

> **The governing frame: this is not documentary photography. It's a film about a family.**
> Emotional, artistic storytelling, professionally crafted. *"Documentary"* may describe part of the method in body copy; it is never the headline, the category, or the self-description.
> Documentary competes on non-intervention. Cinema competes on emotional effect. Brandi is doing the second, and every standard below follows from that. Real moments, deliberately crafted — the way a film is.

| Dimension | Standard |
|---|---|
| **Light** | Natural and available — window light, lamps at bedtime, overcast prairie afternoons. But **shaped, not merely accepted**: move a chair, open a curtain, wait for someone to walk into the good light. Directing light is cinematography, not dishonesty. No off-camera flash rigs; no golden-hour-in-a-field default. |
| **Depth of field** | **Shallow and deliberate.** f/1.4–f/2 is a signature, not a low-light accident. Separation and rendering are part of the look and the reason for the lens choice. |
| **Colour grade** | A **consistent, recognisable house grade** — warm, filmic, applied with intent. Skin tones stay accurate; the world around them can be graded. **No** orange-and-teal, no crushed blacks, no trend wash that will date. The look should be hers and still look right in fifteen years. |
| **Composition** | Frames are **composed, not only observed**. Waiting for the moment to enter a good frame is the job. |
| **Directed frames** | **Central, not a concession.** The intentional portrait belongs in every session. Direct the situation; let the behaviour be real. |
| **Subject** | Real family behaviour. The parent is *in the frame* — a brand commitment, not a nice extra. |
| **Clutter out, story in** | Clutter is noise; props are story. Clear the laundry and the dishes so the frame is legible, and leave the objects that say who this child is. A tidy background makes the phases read louder, not quieter. |
| **Phases** | Every gallery includes the objects and obsessions — the doll, the pickles, the shirt he won't take off. The brand's proof, not filler. |
| **Session arc** | Wide (the room), medium (the interaction), tight (the detail). The whole story requires all three. |

### Client-facing expectations

Full spec in [client-experience.md](client-experience.md). The short version:

- **Tidy the main rooms, keep the story objects.** Clutter is noise; props are story.
- **Wear what you feel good in.** Coordinate, don't match. Wardrobe is character.
- **Fill in the intake form properly.** What they're into right now is how the session gets planned before she arrives.
- **Sessions run portraits first, then guided play, then the in-between inside it.**

### The edit's one hard line

> **Beautify the light, never the child.**

Grade, bokeh, composition, colour, contrast — all fair game, all part of the craft. **Never** smooth skin, remove a scraped knee or chapped lips, slim a mother, or erase a birthmark. That boundary is what keeps "an emotional movie" from becoming fantasy — and it's what allows the honesty claim to survive a heavily crafted image.

**Avoid, specifically:**
- Coordinated outfits on seamless backdrops
- Everyone lined up, looking at the lens, in a field at sunset
- White-linen-dress styled sessions in a canola field
- Newborn photography on beanbags with wraps, headbands, and props
- Anything that would look identical with a different family in it

### Iconography

Minimal to none. Where a functional icon is unavoidable (menu, close, arrow), use a 1.5px stroke, rounded caps, Bark or Driftwood, 24px. **No decorative icons, no illustrations, no hand-drawn florals or line-art cameras.**

---

# PART 3 — VERBAL IDENTITY

## Brand Voice

**Voice essence:** Brandi writes like a warm, observant friend who is extremely good at this and too tired to perform — plain words, specific details, and the unflattering truth said out loud.

**Tone dimensions**
- **Warm, not sweet** — likes your kids; isn't selling you a sentiment about them.
- **Specific, not sweeping** — names the chair, the word, the doll.
- **Honest, not confessional** — says the hard true thing, then moves on.
- **Light, not jokey** — leaves room for how ridiculous small children are.

## Voice qualities

**Observant**
- ✅ *"The blanket that can't be washed. The chair he has to sit in."*
- ❌ *"We'll document all the little details that make your family special."*

**Honest**
- ✅ *"Some days I'm counting down to bedtime."*
- ❌ *"Motherhood is a beautiful journey."*

**Quietly emotional**
- ✅ *"One day he'll stop saying it, and I won't notice the day it happens."*
- ❌ *"These are the moments you'll treasure forever."*

**Plain-spoken about money**
- ✅ *"An Afternoon — $X. Everything included."*
- ❌ *"Investment begins at $X. Contact for full pricing guide."*

**First person, always**
- ✅ *"I come into your house during the part of the day you'd never photograph."*
- ❌ *"Brandi Landry Photography provides in-home documentary sessions."*

## Writing style

| Element | Rule |
|---|---|
| **Person** | First person singular. Never "we." Never third-person bio. |
| **Sentence length** | Short. Fragments are fine. Vary rhythm — a three-word sentence after a long one is the brand's signature beat. |
| **Contractions** | Always. "I'm," "you'll," "don't." |
| **Punctuation** | **No em dashes in anything a client reads.** Website copy, emails, captions, print. Use commas, colons, or a shorter sentence instead. Periods over exclamation marks; the brand almost never shouts. *Internal strategy and reference documents are exempt and always have been, which is why this one is full of them.* |
| **Capitalization** | Two registers — see below. Never Title Case On Buttons. |
| **Numbers** | Spell out one through nine; numerals for 10+. Always numerals for prices, ages, and times — *"three boys, ages 5, 3, and 4 months."* |
| **Emoji** | Sparingly in social captions if it's genuinely hers. Never on the website. |

## Lowercase — the two registers

Lowercase is Brandi's own writing signature, carried into the brand. It is a real asset **only if it's systematic** — half-lowercase reads as a mistake, consistent lowercase reads as a choice. So the line is drawn by register, not by mood:

### Display register — all lowercase

The wordmark · page headlines · section headings · navigation · buttons · labels and eyebrows · Instagram captions and bio · email sign-offs.

Proper nouns go lowercase here too — it's a typographic treatment, applied wholesale. *childhood happens in the in-between* · *see pricing* · *two seasons*

### Prose register — standard sentence case

Body copy · the About page · package descriptions · pricing detail · client emails · contracts, invoices, and anything transactional.

Normal capitalization, proper nouns included: *Harrison, Porter, and Rhodes.* *Greater Edmonton.*

### Why the split

Two reasons, and both matter more than the aesthetic:

1. **Readability.** Lowercase running text is measurably harder to parse, and the About page is long and emotionally loaded. A brand whose entire promise is *I won't make you work* cannot make its best page harder to read.
2. **Trust.** Contracts, invoices, and money conversations in all-lowercase read as careless. Transparency about pricing is this brand's central proof — it can't be undercut by looking casual at the exact moment someone is deciding to pay.

**The test:** is this me *speaking*, or me *explaining*? Speaking is lowercase. Explaining is sentence case.

*Practical exception: legal name, Google Business listing, and any government or banking record use standard capitalization regardless.*

---

## Vocabulary

> **This is the single source for banned vocabulary.** Eight other documents used to carry their own copy of this list and three of them had already drifted. They now link here. If a word is closed, close it *here* and nowhere else.

**We say**
the in-between · what they were into · the whole story · phases · the newborn stage · ordinary Tuesday · inside jokes · chaos and quiet · your actual family · survival mode · everything included · nothing to buy afterwards · tonight, not someday · the season you're in

**We don't say — industry wallpaper**
~~capture~~ · ~~timeless~~ · ~~precious moments~~ · ~~cherish~~ · ~~magical~~ · ~~authentic~~ · ~~freezing time~~ · ~~your story, beautifully told~~ · ~~moments that matter most~~ · ~~investment~~ · ~~perfectly imperfect~~ · ~~mama~~ · ~~tribe~~ · ~~journey~~ · ~~we~~

**We don't say — claimed by an Edmonton competitor**
Added 2026-08-24 from the named audit. These were on the approved list until competitors were actually read. See [competitor-analysis.md](competitor-analysis.md).

~~real life~~ *(Paula Gerein: "real life, not performance")* · ~~messy~~ · ~~goofiness~~ *(Paula owns "gloriously messy and goofy")* · ~~storyteller~~ / ~~storytelling~~ · ~~unposed~~ · ~~not picture perfect~~ · ~~the moments you'll miss~~ · ~~documentary~~ *(as a headline self-description — see Part 3)*

**Added 2026-08-24 from the product audit** — the premium tier's shared vocabulary:

~~heirloom~~ *(Timeless, Cynthia Priest, Purple Willow — the most worn word in the category)* · ~~legacy~~ *(Megan Onuferko's collection name)* · ~~fine art album~~ · ~~cinematic~~ *as a bare adjective (IVEIGH, Purple Willow both claim the look)* · ~~coffee table~~ *as a lead phrase with no contents attached (Cynthia Priest already says "the centre-piece of your coffee table")* · ~~precious~~

> **Why these matter more than they look.** Every one of them frames a printed product as something to **preserve**. This brand's book exists to be **used** — left out, picked up, shared. Borrowing the category's preservation vocabulary would sell the opposite of the product. Lead with what the book *contains*, never with its format.

> **The test for any sentence: could a competitor paste this onto their site unchanged? If yes, it isn't finished.**

---

# PART 4 — MESSAGING

## Core message

**Childhood happens in the in-between — and the photographs aren't only for remembering later. They're for loving it tonight.**

## Value proposition

Brandi photographs Greater Edmonton families during the parts of the day nobody thinks to document — what the kids are into right now, how they say it wrong, the thing they carry everywhere — and she puts the parent back in the frame. Pricing is published, everything is included, and she does the choosing, so a family running on no sleep only has to say yes once.

## Tagline

**Primary:** *Childhood happens in the in-between.*
The one line that makes a claim rather than a description. Repeat it until Edmonton can't separate the phrase from her.

**Descriptor (under the logo):** *Family photography made for remembering.*

> **Settled 2026-08-24.** Names the outcome rather than the style, because every available style word is taken or wrong: *documentary* and *storytelling* are claimed by multiple Edmonton competitors, *cinematic* is claimed as a look and fights the muted palette, and *emotional* reads as sad when the target reaction is delight. Remembering needs no adjective.
Tells a stranger what she does inside two seconds. Pairs with, never replaces, the primary.

**Sign-off:** *Through your eyes. Through my camera.*
End of the About page, end of a gallery, end of an email. Never at the top of the site — too abstract to lead with.

### Lockup

```
        BRANDI LANDRY
       P H O T O G R A P H Y
Family photography made for remembering.

        Childhood happens in the in-between.
```

## Key messages

**1. You can't see it while you're inside it.**
*Proof:* Brandi has a five-year-old whose babyhood is already blurring and a four-month-old whose babyhood is happening now. She's living both ends of the forgetting at once.

**2. What you forget first is what they were into.**
*Proof:* Porter calls a soother a "yoyo." He eats pickles dipped in mustard. He carried a cabbage patch doll for a year and diapered it when Rhodes was born. Nobody books a photographer for a cabbage patch doll.

**3. You're not in any of the pictures.**
*Proof:* The only genuinely candid photographs Brandi has of her own motherhood were taken by Porter, age three, when he got into her phone.

**4. Booking should take one decision, not twelve.**
*Proof:* Published pricing. No session fee. The finished set of edited files included. No print menu, no sales appointment. She selects the images and designs the book; the client approves.

---

# PART 5 — BRAND IN USE

## Website — build spec

**Navigation:** `Work · About · Pricing · The In-Between · Contact`
Pricing sits in primary nav. Hiding it would break the brand's central promise on the first click.

### Homepage sequence

| # | Section | Contents |
|---|---|---|
| 1 | **Hero** | One full-bleed photograph — a real in-between frame, never a posed group. Wordmark + descriptor. No carousel, no video, no scroll-prompt animation. |
| 2 | **The claim** | *Childhood happens in the in-between.* Two or three sentences beneath. Paper background, generous air. |
| 3 | **Proof** | 6–9 images showing the full arc — wide, medium, detail — including at least one phase object and one parent in frame. |
| 4 | **Her story, short** | ~120-word cut of the About page, opening on the confession. Links to full page. |
| 5 | **How it works** | Four steps, plainly stated. Ends on *everything included.* |
| 6 | **Pricing preview** | Real dollar figures visible on the homepage. Links to full pricing. |
| 7 | **Contact** | Short form. Name, email, kids' ages, what they're into right now. That last field is on-brand *and* genuinely useful. |

### UI rules

- **Buttons:** Clay fill, Paper text, 4px radius, sentence case. Text says what happens — *"See pricing," "Book an afternoon."* Never "Submit," "Learn more," or "Click here."
- **Links in body copy:** Clay, underlined. No colour-only links.
- **Images:** full-bleed or generous margin. Never a drop shadow, never a rounded corner over 4px, never a border.
- **Motion:** fades and small position shifts only, 200–300ms. No parallax, no reveal-on-scroll choreography.
- **Mobile first.** Most of this audience is browsing one-handed at 11pm while feeding a baby. Tap targets 44px minimum.

### Pricing page — the brand's proof point

- Every price in dollars, on the page, no gate.
- No "starting at." No "packages from." The number is the number.
- State the inclusions identically under every package: *the finished set of edited files · print release · a short film · a book with all of it in it, designed by me.*
- One paragraph explaining *why* it works this way. The reasoning is a differentiator — say it.

## Consent & public galleries

**Galleries are public, with explicit written consent from each family, and a quiet opt-out.** Full policy and draft clauses: [consent-and-publishing.md](consent-and-publishing.md).

**This is the fourth level of transparency.** The integrity test in Part 1 names three — pricing, story, photography. Consent is the fourth: families are told exactly what will happen to their images, in writing, before it happens, and saying no is made painless. Same value, applied to other people's children.

- **Tiered, never blanket.** Website · social · paid ads · third-party publication are four separate permissions. Splitting them produces *more* yeses, because most people are happy to appear on a photographer's site and much less happy to be in a paid ad. **Unmarked means no.**
- **Standing rules that don't depend on permission:** nothing from a bath or undressed, nothing identifying where a family lives, no children's full names, and nothing that would fail the *teenager test* — would this be fine if the child saw it at fifteen?
- **The opt-out is silent.** No follow-up question, no asking why. Down within 72 hours, honoured permanently. Anything else makes the next family hesitate.
- **Never post first and ask after.** Not once, not for something great.
- **Say it on the site.** One quiet line on the Work page — *every family here said yes, and can change their mind any time* — converts a legal necessity into a trust signal nobody else in the market offers. One sentence, no defensiveness.

## Social media

- **Instagram** is the primary channel. Handle and display name: `Brandi Landry Photography`. Bio leads with the tagline, not the service list.
- **Captions carry the brand.** A photograph with a one-word caption wastes the asset. Write the specific thing — what the kid was into, what he said, what the room sounded like.
- Grid is warm and muted. No white borders, no template frames, no branded overlays on images.
- **Never post a Reel with trending audio over a client's family.** It converts the work into content and breaks the honesty promise.

## Email

- Plain text or near-plain. No stock header banner, no multi-column template.
- Signature: horizontal wordmark, name, phone, site. Nothing else.
- Client emails are written in the same voice as the website — a real message from a person, not a system notification.

## Print

- **Business card:** stacked wordmark on Paper, uncoated stock. Reverse side is a single photograph, full bleed. Name, phone, site, Instagram in Work Sans 8pt Driftwood. Nothing more.
- **The book:** the primary physical product and the last touchpoint a client has. Call it a *book*, never an *album* — an album implies a highlights selection, and this is a coffee table volume holding the entire finished set. Natural materials — linen or cloth cover, matte uncoated pages. Blind-deboss the `BL` monogram; never foil, never a full wordmark on the cover.
- **Packaging:** kraft, cloth, and paper tape. No plastic, no ribbon, no tissue-and-sticker unboxing theatre. The brand is natural materials and restraint.

## Brand don'ts — final checklist

- [ ] Never use pure `#FFFFFF` or `#000000` anywhere
- [ ] Never write "we" — this is a one-person brand
- [ ] Never use a banned word: *capture, timeless, authentic, cherish, precious, investment*
- [ ] Never use a locally-claimed word: *real life, messy, goofiness, storyteller, unposed, not picture perfect*
- [ ] Never use the category's preservation words: *heirloom, legacy, fine art album, precious*
- [ ] Never lead with "coffee table book" — lead with *every photograph, in order, in one book*
- [ ] Never use *cinematic* as a bare adjective; say what the craft is in service of
- [ ] Never call the brand *documentary* in a headline — it's inaccurate and it's taken
- [ ] Never call the book an *album*
- [ ] Never publish a turnaround window until real sessions have been measured
- [ ] Never gate a price behind an inquiry, a PDF download, or a call
- [ ] Never add an à la carte print menu or a sales appointment
- [ ] Never let the logo compete with a photograph
- [ ] Never enable Fraunces' `WONK` axis
- [ ] Never publish a gallery without at least one parent in frame
- [ ] Never centre a paragraph of running copy
- [ ] Never publish a frame where clutter competes with a face

---

# PART 6 — OWNERSHIP & ASSETS

**Brand guardian:** Brandi Landry — sole decision-maker on every item in this document. On a personal brand this cannot be delegated; the voice is hers or it isn't the brand.

**Asset location:** *[TBD — set up before launch. Recommended: one cloud folder with `/logo`, `/fonts`, `/palette`, `/templates`, and this document as the index.]*

**Domains:** brandilandryphotography.ca (canonical) · brandilandryphotography.com (301 redirect)

**Review cadence:** revisit six months post-launch. Run `/brand-audit` against real published output to check whether the guidelines are actually being followed.

---

## Still open

1. **Package pricing** — dollar figures against the five-rung ladder in the strategy. Blocks the pricing page.
2. **Portfolio selection** — a launch gallery that proves the arc: wide, medium, detail, phases, and parents in frame.
3. **Porter's photos of Brandi** — locate them. The strongest possible image for the About page.
4. **Logo production** — set the wordmark to spec and export the four variations plus favicon.
5. **Asset folder** — the location above.

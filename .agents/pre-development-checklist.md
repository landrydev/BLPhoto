# Pre-Development Checklist
## Brandi Landry Photography · 2026-08-24

*Everything that needs to exist before phase 0 of the [website development plan](website-development-plan.md). Ordered by urgency, not by importance.*

---

## The three you asked about

| Question | Answer |
|---|---|
| **Do I need the domains?** | **Yes, and it is the urgent item.** Neither one is registered. See A1. |
| **Do I need a Cloudflare account?** | **Yes.** Free tier. It does six separate jobs this plan depends on. See B1. |
| **Do I need to set up a GitHub repo?** | **Yes, but there is nothing for you to do.** The CLI on this machine is already signed in with the right permissions — creating the repo is a build step, not homework. See B2. |

## Already in place on this machine

Checked 2026-08-24, so it isn't on the list below:

| Thing | Status |
|---|---|
| Node.js | v24.18.0 — current LTS, fine for Astro |
| npm | 12.0.1 |
| Git | 2.53.0, identity configured |
| GitHub CLI | 2.97.0, authenticated as `landrydev`, scopes include `repo` and `workflow` |
| Git repository | Not initialised — a build step, nothing for you to do |
| Typefaces | Nothing to buy. Fraunces and Work Sans are both free from Google Fonts |

---

# A · Do this week

## A1 · Register both domains — neither is taken

**Checked 2026-08-24: `brandilandryphotography.ca` and `brandilandryphotography.com` are both unregistered.** Neither name exists in its registry. The brand context, the guidelines, and the messaging deck all list them as the site's addresses, but nothing is actually held.

That is a brand about to launch publicly, with its name already written into four strategy documents, and no domain behind it. It is also the only item on this list that someone else can take from you while you think about it.

- **Register `.ca` first.** It is canonical under the settled decision, and it is the one that matters.
- **`.ca` requires a CIRA-certified registrar** — Cloudflare Registrar does not sell `.ca`. You meet CIRA's Canadian Presence Requirements as an Alberta resident, so this is a formality, not an obstacle.
- **`.com` can be registered anywhere.** Cloudflare Registrar sells at cost with WHOIS privacy included, if you want it consolidated.
- **Turn registrant privacy on for both.** This is not paranoia. You work inside clients' homes, and the consent policy commits to never publishing a location more specific than *Edmonton area*. A public WHOIS record carrying your home address contradicts your own policy. CIRA masks individual registrants by default — confirm it rather than assume it.
- **Auto-renew on, and register for at least two years.** A domain lapsing after launch is the most expensive mistake available on this page.
- **The registrar does not have to run your DNS.** Buy wherever `.ca` is available, then point the nameservers at Cloudflare in B1.

## A2 · Claim the social handles

`Brandi Landry Photography` on Instagram, and a Facebook page — even if nothing gets posted for months.

They are the `sameAs` values in the site's structured data and half of the off-site consistency §07 depends on. They are free, they take ten minutes, and handles get taken by other people.

---

# B · Accounts to create

## B1 · Cloudflare — free tier

One account doing six jobs the plan needs:

| Job | Why it matters here |
|---|---|
| DNS | Both domains, one place, regardless of where each is registered |
| Pages hosting | Static deploys straight from the GitHub repo |
| Redirect rules | The `.com` → `.ca` permanent 301 |
| Email Routing | Free forwarding — see C1 |
| Web Analytics | Cookieless, so no consent banner — see C4 |
| **AI crawler controls** | **Security → Bots → AI Scrapers and Crawlers.** This is the setting §05 warns about, and the reason Cloudflare is worth choosing over alternatives: the control and the hosting are in the same account. |

- Sign up, add both domains, and point each registrar's nameservers at the Cloudflare pair.
- **Turn on 2FA.** This account will control the domain, the DNS, the live site, and the email forwarding. It is the single most valuable credential in the business.

## B2 · GitHub — free, private repository

Deploy source for Cloudflare Pages, and where the C1–C10 gates run as Actions on every commit.

Already authenticated on this machine, so the repo gets created during the build. **One private repo holds both the brand documents and the site** — only the built output is published, so `.agents/` never reaches the web. Private matters: the strategy, the competitor analysis, and the pricing rationale are not public documents.

## B3 · Google Business Profile — start now, it has a queue

The highest-weight off-site surface there is, and the one with real lead time. Verification takes weeks rather than days, so it should be underway well before the site exists.

- **Set it up as a service-area business with the address hidden.** You work in clients' homes; publishing a street address would contradict the same policy A1 does.
- **The description and service area must match §07 word for word.** The draft is already written in the messaging deck.
- Prices go on later, taken from the same numbers as the site — never retyped.

## B4 · Google Search Console — right after DNS moves

Verify the **domain property**, not the URL-prefix property, using the DNS TXT method. It covers every subdomain in one step and is easiest the moment nameservers land on Cloudflare.

---

# C · Decide — cheap, but the build needs the answer

| # | Decision | Recommendation |
|---|---|---|
| **C1** | Email address at the domain | **Cloudflare Email Routing**, free. `hello@brandilandryphotography.ca` forwards to your existing inbox. Move to Google Workspace later only if you want to *send* from it. This address goes on the Contact page, in the structured data, in the llms.txt, and on Google Business Profile — one fact, five surfaces, which is exactly what §06 exists to manage. |
| **C2** | Phone number on the site, or not | Either answer is fine. It goes into the structured data and Google Business Profile, so decide once rather than twice. |
| **C3** | Client gallery platform | **Decided 2026-08-24: Pixieset.** Galleries, downloads, and the wall-print store all run on it. Still needs a subdomain, and §04 requires it be noindexed and robots-disallowed rather than crawlable — so it must be settled before DNS is finalised. Plan: **Pixieset Plus, CA$20/month (100GB)** — at ~1GB per session, Basic's 10GB will not hold a year. |
| **C4** | Analytics | **Cloudflare Web Analytics.** No cookies, so no consent banner — which matters more here than usual, because N4 forbids anything standing in front of the content. GA4 would push you toward exactly the banner the plan bans. |

---

# D · Produce — needed early in the build, not on day one

1. **Logo files.** The wordmark set to spec plus the favicon — open item #4 in the guidelines. Needed by the site header, the favicon, the JSON-LD `image`, and Google Business Profile.
2. **A photograph of you.** The About page needs it, and it is open item #3 — the Porter photos.
3. **Pricing numbers.** The actual gate on phase 0. Every price on every surface renders from them.
4. **An asset folder.** Open item #5. One location the build pulls from, rather than files scattered across a desktop.

---

# E · Start the clock

1. **Book the Alberta lawyer.** Needed at phase 6, and booking has lead time. One session covers the contract, the consent policy, and the new AI clause in §16.
2. **Build the Lightroom export preset** with the IPTC **Data Mining** field set to *prohibited for generative AI/ML training*. Do this before the first client export, so that no photograph ever leaves your machine without the flag. Retrofitting it means re-exporting everything.

---

# What you do not need

- **A paid host.** Cloudflare Pages' free tier is far more than this site will use.
- **Typefaces.** Fraunces and Work Sans are both free from Google Fonts.
- **An SSL certificate.** Cloudflare issues and renews it automatically.
- **Squarespace, Showit, Wix, or any page-builder subscription.** See §03 — each of them fails at least one non-negotiable.
- **A CMS.** Content is Markdown in the repository, editable by hand.
- **pnpm or yarn.** npm is installed and works.
- **A separate SEO tool or plugin.** The verification in Part 7 is the measurement, and it is built rather than bought.

---

**A1 gates B1 and B4 — nothing else on this page waits on anything.** Everything from A2 down can run in parallel, and none of it needs the site to exist first.

*Companion to the [website development plan](website-development-plan.md).*

/**
 * JSON-LD, generated from the facts layer.
 *
 * §13: "One application/ld+json block per page, generated from the facts
 * layer (§06) — never hand-written, because hand-written schema is the
 * fastest route to a violation of N3."
 *
 * And the rule that outranks completeness:
 *   "Schema must never state something the visible page does not. A price in
 *    JSON-LD that differs from the price in the HTML is worse than no schema
 *    at all — it is a contradiction served to the same crawler in one
 *    response."
 *
 * Check C5 enforces exactly that: every `price` in a block has to appear in
 * the rendered text of the same page. Because both come from packages.yml
 * they cannot disagree, which is the point of generating rather than typing.
 *
 * WORTH KNOWING BEFORE SPENDING TIME HERE. The plan's own evidence puts this
 * whole file in Tier 2: an Ahrefs study of 1,885 pages adding schema found no
 * meaningful citation uplift, and a retrieval test found that when ChatGPT,
 * Claude, Perplexity, Gemini and AI Mode fetch a page live, every one of them
 * read the visible HTML and ignored JSON-LD entirely. Ship it because it
 * still feeds Google's Knowledge Graph, rich results, and the local pack.
 * Do not pad it. §13: "Do not chase every possible property."
 */

import { facts, canonical, schemaPrice } from './facts.js';
import { money } from './facts.js';
import { isUndecided, hasValue } from './undecided.js';
import { absoluteUrl } from './routes.js';

const CONTEXT = 'https://schema.org';

/* ------------------------------------------------------------------------ */
/* shared nodes                                                               */
/* ------------------------------------------------------------------------ */

/** A settled contact value, or null. Never a placeholder. */
function contactValue(fact: unknown): string | null {
  if (!hasValue(fact as never)) return null;
  return isUndecided(fact as never) ? ((fact as { value?: string }).value ?? null) : String(fact);
}

const email = contactValue(facts.business.contact.email);
const phone = contactValue(facts.business.contact.phone);

/**
 * The photographer. §13 wants Person on About and as `founder` site-wide.
 */
export function personNode() {
  return {
    '@type': 'Person',
    name: canonical.photographerName,
    jobTitle: 'Photographer',
    worksFor: { '@type': 'ProfessionalService', name: canonical.businessName },
  };
}

/**
 * The business. §13's site-wide node.
 *
 * Properties are included only when the fact is settled. An undecided fact
 * is OMITTED here rather than rendered, and that is not a breach of N6:
 * N6 says publish the reason where the fact would appear to a reader, which
 * is the visible page. Emitting `telephone: "not decided yet"` into schema
 * would be a machine-readable lie, which is the one thing §13 forbids.
 */
export function businessNode() {
  const node: Record<string, unknown> = {
    '@type': 'ProfessionalService',
    '@id': `${canonical.origin}/#business`,
    name: canonical.businessName,
    description: facts.business.short_description.trim(),
    url: absoluteUrl('/'),
    areaServed: facts.business.service_area.communities.map((c) => ({
      '@type': 'City',
      name: c,
    })),
    // Every price on the site, as a range. A reader sees the same figures.
    priceRange: `${money(Math.min(...facts.packages.map((p) => p.price_cad)))} - ${money(
      Math.max(...facts.packages.map((p) => p.price_cad)),
    )}`,
    founder: personNode(),
    knowsLanguage: 'en-CA',
  };

  if (email) node.email = email;
  if (phone) node.telephone = phone;

  // sameAs wants real profiles. The Instagram handle is not chosen yet
  // (business.yml → socials.instagram), so there is nothing honest to list.
  const sameAs = socialProfiles();
  if (sameAs.length > 0) node.sameAs = sameAs;

  return node;
}

function socialProfiles(): string[] {
  const socials = facts.business.socials ?? {};
  return Object.values(socials)
    .map((s) => contactValue(s))
    .filter((v): v is string => typeof v === 'string' && /^https?:\/\//.test(v));
}

/** §13: "BreadcrumbList" on all pages. */
export function breadcrumbs(trail: Array<{ name: string; path: string }>) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((crumb, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

/* ------------------------------------------------------------------------ */
/* page builders                                                              */
/* ------------------------------------------------------------------------ */

interface PageSchemaOptions {
  trail?: Array<{ name: string; path: string }>;
}

function graph(nodes: unknown[]) {
  return { '@context': CONTEXT, '@graph': nodes.filter(Boolean) };
}

/** Any page that needs nothing beyond the business and a breadcrumb. */
export function pageSchema(trail: Array<{ name: string; path: string }>) {
  return graph([businessNode(), breadcrumbs(trail)]);
}

/** Home: the business, plus WebSite. §13. */
export function homeSchema() {
  return graph([
    businessNode(),
    {
      '@type': 'WebSite',
      name: canonical.businessName,
      url: absoluteUrl('/'),
      inLanguage: 'en-CA',
      publisher: { '@id': `${canonical.origin}/#business` },
    },
  ]);
}

/**
 * Pricing: "Service per package, each with an Offer carrying price and
 * priceCurrency: CAD — real numbers, matching the page exactly."
 *
 * The numbers come from packages.yml, the same object the page renders, so
 * "matching the page exactly" is structural rather than a promise. C5 proves
 * it against the built HTML.
 */
export function pricingSchema(trail: Array<{ name: string; path: string }>) {
  const services = facts.packages.map((pkg) => ({
    '@type': 'Service',
    name: pkg.name,
    description: pkg.scope.trim(),
    serviceType: 'Family photography',
    provider: { '@id': `${canonical.origin}/#business` },
    areaServed: canonical.serviceArea,
    offers: {
      '@type': 'Offer',
      price: schemaPrice(pkg.price_cad),
      priceCurrency: facts.currency,
      availability: 'https://schema.org/InStock',
      url: absoluteUrl('/pricing'),
    },
  }));

  return graph([businessNode(), ...services, breadcrumbs(trail)]);
}

/** About: Person. §13. */
export function aboutSchema(trail: Array<{ name: string; path: string }>) {
  return graph([
    businessNode(),
    { ...personNode(), '@id': `${canonical.origin}/#brandi`, url: absoluteUrl('/about') },
    breadcrumbs(trail),
  ]);
}

/**
 * FAQ: "FAQPage with Question / acceptedAnswer pairs, generated from
 * faq.yml." Including the turnaround entry, whose answer is the published
 * reason there is no window yet. N6 reaches the schema too.
 */
export function faqSchema(trail: Array<{ name: string; path: string }>) {
  return graph([
    businessNode(),
    {
      '@type': 'FAQPage',
      mainEntity: facts.faqs.map((entry) => ({
        '@type': 'Question',
        name: entry.q,
        acceptedAnswer: { '@type': 'Answer', text: entry.answer },
      })),
    },
    breadcrumbs(trail),
  ]);
}

/** A journal post. §11 and §13. */
export function postSchema(
  post: { title: string; standfirst: string; datePublished: string; dateModified?: string; path: string },
  trail: Array<{ name: string; path: string }>,
) {
  return graph([
    businessNode(),
    {
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.standfirst,
      datePublished: post.datePublished,
      // §11: "Dates stay honest." Never backdate, never quietly restamp.
      dateModified: post.dateModified ?? post.datePublished,
      author: { '@id': `${canonical.origin}/#brandi`, '@type': 'Person', name: canonical.photographerName },
      publisher: { '@id': `${canonical.origin}/#business` },
      url: absoluteUrl(post.path),
      inLanguage: 'en-CA',
    },
    breadcrumbs(trail),
  ]);
}

export type { PageSchemaOptions };

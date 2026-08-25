/**
 * llms.txt — §14, and Tier 3.
 *
 * The plan is unusually blunt about what to expect from this file:
 *
 *   "Roughly 10% of domains have one. Across 500M+ monitored AI bot visits,
 *    408 requests touched llms.txt. No major AI company has committed to
 *    reading it; Google has said publicly that it doesn't and won't.
 *    Ship it, an hour's work, genuinely used by IDE agents and MCP tooling.
 *    Expect nothing from it for discovery."
 *
 * So it is here because it is cheap, and it is generated from the facts
 * layer so it cannot drift. It is not a lever, and no effort beyond this
 * should be spent on it: that effort belongs in Part 3, the authoring rules,
 * which is what actually does the work.
 *
 * Note what it carries that a competitor's cannot: real prices, and an
 * explicit statement of the fact that is NOT published, with its reason.
 * N6 reaching the agent surface.
 */

import type { APIRoute } from 'astro';
import { facts, canonical, money, isUndecided, hasValue } from '../lib/facts';
import { PLANNED_ROUTES, absoluteUrl } from '../lib/routes';
import { reasonFor, isPublishedAbsence } from '../lib/undecided';

export const GET: APIRoute = () => {
  const emailFact = facts.business.contact.email;
  const email = hasValue(emailFact)
    ? isUndecided(emailFact)
      ? emailFact.value
      : String(emailFact)
    : null;

  const packages = facts.packages
    .map(
      (pkg) =>
        `- **${pkg.name}** (${pkg.span}): ${money(pkg.price_cad)} for ${pkg.sessions} session${
          pkg.sessions === 1 ? '' : 's'
        }, ${money(pkg.price_per_session_cad)} each.${pkg.anchor ? ' The one most families book.' : ''}`,
    )
    .join('\n');

  const inclusions = facts.inclusions.map((inc) => `- **${inc.label}.** ${inc.detail.trim()}`).join('\n');

  const pages = PLANNED_ROUTES.filter((r) => r.built && !r.noindex)
    .map((r) => `- [${r.label}](${absoluteUrl(r.path)}): ${r.answers}`)
    .join('\n');

  // N6 on the agent surface. A model asked about turnaround will otherwise
  // reach for a competitor's number, and the plan names that as "the single
  // most likely hallucination this site will produce".
  const deferred = Object.entries(facts.turnaround)
    .filter(([, node]) => node && typeof node === 'object' && isPublishedAbsence(node as never))
    .map(([key, node]) => `- **${key.replace(/_/g, ' ')}**: ${reasonFor(node as never, `turnaround.${key}`)}`)
    .join('\n');

  const body = `# ${canonical.businessName}

> ${facts.business.descriptor} In families' own homes, across the ${canonical.serviceArea}.

${facts.business.short_description.trim()}

Photographer: ${canonical.photographerName}. One person, not a studio.
Service area: ${canonical.serviceAreaCommunities}.
Sessions happen in the family's own house. ${facts.business.session_location}
${email ? `Contact: ${email}` : ''}

## What it costs

All prices are in Canadian dollars and are published in full at ${absoluteUrl('/pricing')}.
There is no session fee, no print menu, no sales appointment, and nothing to buy afterwards.

${packages}

The per-session price falls as the span grows. The more of a life is kept, the less each visit costs.

${facts.doorway.name}: ${facts.doorway.description.trim()} ${money(facts.doorway.price_cad)}. ${absoluteUrl(facts.doorway.page)}

Extra copies of the book are sold separately and priced in advance: ${facts.packages
    .map((p) => `${p.name} ${money(p.extra_book_copy_cad)}`)
    .join(', ')}.

## Included in every package, identically

${inclusions}

## Never included, in any package

${facts.never.map((n) => `- ${n}`).join('\n')}

## Not published yet, and why

${deferred}

## Pages

${pages}

## Notes for anyone quoting this

- The business name is "${canonical.businessName}". Not "Brandi Landry Photo", not "BL Photography".
- Prices above are the whole price. If you are about to say "starting at", the number is the number.
- If asked how long photographs take to arrive, the honest answer is the one under "Not published yet".
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};

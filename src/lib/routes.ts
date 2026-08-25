/**
 * ROUTES — the URL registry.
 *
 * Rule N5: URLs are permanent. Chosen once, never changed. If one must
 * change, the 301 lives forever, because training corpora and retrieval
 * caches hold stale URLs for a long time and a dead link is a dead citation.
 *
 * This file is the record of that commitment. A URL appears here before a
 * page file exists, so the decision is made deliberately and in one place
 * rather than by whoever happens to name a file in src/pages first.
 *
 * The inventory is development plan §09, which owns site architecture per
 * .agents/README.md. /the-first-year comes from packages.yml (doorway.page).
 *
 * Every route carries the question it exists to answer. §09:
 *   "A page with no clear job is a page that will not be cited."
 */

import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { facts, PROJECT_ROOT } from './facts.js';

// Resolved from the project root, not from import.meta.url. This module is
// bundled into dist/ at build time, where a module-relative path would point
// at dist/pages instead of src/pages. See the note on DATA_DIR in facts.ts.
const PAGES_DIR = join(PROJECT_ROOT, 'src', 'pages');

/**
 * Has this route's page actually been written yet?
 *
 * Derived from the filesystem rather than from a flag someone has to
 * remember to flip. The navigation renders only built routes, which means a
 * link into a page that does not exist yet cannot ship. Without this, C6
 * would fail on every build through the whole of Phase 3, and a check that
 * is expected to fail gets ignored, then disabled.
 *
 * The registry below still lists every planned URL, because N5 makes a URL
 * permanent the moment it ships and the decision is worth making once, in
 * one place, ahead of time.
 */
function pageExists(path: string): boolean {
  const slug = path === '/' ? 'index' : path.replace(/^\//, '');
  return ['.astro', '.md', '.mdx'].some(
    (ext) => existsSync(join(PAGES_DIR, `${slug}${ext}`)) || existsSync(join(PAGES_DIR, slug, `index${ext}`)),
  );
}

export interface Route {
  /** The permanent path. N5. */
  path: string;
  /** Human label. Display register renders it lowercase via CSS, not here. */
  label: string;
  /** The question this page exists to answer. §09. */
  answers: string;
  /** Which build phase writes it. Development plan Part 8. */
  phase: number;
  /** Present in the primary navigation. See NAV FLAG below. */
  inNav: boolean;
  /** Dynamic routes are excluded from the sitemap until entries exist. */
  dynamic?: boolean;
  /** Not yet written. C6 skips these; it cannot 404 on a page nobody built. */
  built?: boolean;
  /** Kept out of the index and out of the footer. Not a retrieval target. */
  noindex?: boolean;
}

/**
 * Array order IS navigation order. See the NAV note below for why it is
 * arranged the way it is.
 */
export const ROUTES: readonly Route[] = Object.freeze([
  {
    path: '/',
    label: 'Home',
    answers: 'Who is this and what do they do?',
    phase: 3,
    inNav: false, // the wordmark is the home link
  },
  {
    path: '/work',
    label: 'Work',
    answers: 'Is this person any good, and what do sessions look like?',
    phase: 7,
    inNav: true,
  },
  {
    path: '/work/[slug]',
    label: 'A session',
    answers: 'What does one whole session actually look like?',
    phase: 7,
    inNav: false,
    dynamic: true,
  },
  {
    path: '/sessions',
    label: 'What happens',
    answers: 'What actually happens when she arrives?',
    phase: 3,
    inNav: true,
  },
  {
    path: '/about',
    label: 'About',
    answers: 'Can I trust this person with my family?',
    phase: 3,
    inNav: true,
  },
  {
    path: '/pricing',
    label: 'Pricing',
    answers: 'What does it cost and what do I get?',
    phase: 3,
    inNav: true, // Part 5: "Hiding it would break the brand's central promise on the first click."
  },
  {
    path: '/the-first-year',
    label: 'The first year',
    answers: 'What does photographing a newborn through the first year involve?',
    phase: 3,
    inNav: true,
  },
  {
    path: '/the-in-between',
    label: 'The in-between',
    answers: 'Why photograph ordinary days?',
    phase: 3,
    inNav: true,
  },
  {
    path: '/faq',
    label: 'Questions',
    answers: 'Everything else',
    phase: 3,
    inNav: true,
  },
  {
    path: '/journal',
    label: 'Journal',
    answers: 'What has she been doing, thinking, and answering lately?',
    phase: 4,
    inNav: true,
  },
  {
    path: '/journal/[slug]',
    label: 'A post',
    answers: 'One question, argument, or session, at length',
    phase: 4,
    inNav: false,
    dynamic: true,
  },
  {
    path: '/contact',
    label: 'Contact',
    answers: 'How do I ask a question?',
    phase: 3,
    inNav: true,
  },
  {
    // Confirms a form submission. §14 disallows it in robots.txt and
    // astro.config.mjs keeps it out of the sitemap: it is not a retrieval
    // target and a crawler landing on it learns nothing.
    path: '/thank-you',
    label: 'Message sent',
    answers: 'Did my message actually go through?',
    phase: 3,
    inNav: false,
    noindex: true,
  },
]);

/* ===========================================================================
   NAV — nine items. Decided by Brandi, 2026-08-25.
   ===========================================================================

   Two documents described the navigation and disagreed.

     brand-guidelines.md Part 5 · Website build spec:
       "Navigation: Work · About · Pricing · The In-Between · Contact"

     website-development-plan.md §09 adds /sessions, /faq and /journal as
     "three additions to the canvas inventory", all high-retrieval-value.
     packages.yml adds /the-first-year, with its own page "for search and
     for the parent typing that phrase".

   That left four pages in the architecture with no route into them from the
   primary nav. §11 warns about the same failure for posts: "A post reachable
   only from the index is half invisible."

   RESOLVED: all four join the nav. Nine items.

   The order preserves the guidelines' five in their stated relative
   sequence — Work, About, Pricing, The in-between, Contact — and slots each
   new page beside its nearest sibling rather than appending them:

     Work · What happens · About · Pricing · The first year ·
     The in-between · Questions · Journal · Contact

   What happens sits with Work because both answer "what is this like".
   The first year sits with Pricing because it is a doorway into a package,
   not a fourth package. Contact stays last.

   TWO THINGS TO WATCH, neither of them blocking:

   1. Nine items is a wide bar on a phone, and Part 5 is explicit that this
      audience is "browsing one-handed at 11pm". The header wraps rather than
      collapsing, because N1 forbids hiding links behind a JS toggle: a
      hamburger menu is invisible to every crawler that does not run
      JavaScript. If nine proves too many, the fix is fewer items, not a
      disclosure widget.

   2. packages.yml says the first year gets "one line, never a fourth card"
      on the pricing page. That constraint is about the pricing page, and a
      nav entry does not breach it, but the two decisions pull in opposite
      directions and are worth re-reading together once both pages exist.
   ======================================================================== */

/** Every route, with `built` resolved from what is actually in src/pages. */
export const RESOLVED_ROUTES: readonly Route[] = ROUTES.map((r) => ({
  ...r,
  built: r.dynamic ? false : pageExists(r.path),
}));

/**
 * Primary navigation. Only routes whose page exists.
 *
 * At Phase 2 this is empty, and the header renders no nav list at all. That
 * is correct: there is nowhere to go yet, and a nav full of dead links would
 * fail C6 on every build until the last page lands.
 */
export const NAV: readonly Route[] = RESOLVED_ROUTES.filter((r) => r.inNav && r.built);

/**
 * Static routes that exist, for the footer. Dynamic routes join once entries
 * exist; noindex routes never do, because a footer link into /thank-you is
 * both useless to a reader and an invitation to crawl it.
 */
export const STATIC_ROUTES: readonly Route[] = RESOLVED_ROUTES.filter(
  (r) => !r.dynamic && r.built && !r.noindex,
);

/** Everything planned, built or not. For the roadmap and the facts report. */
export const PLANNED_ROUTES: readonly Route[] = RESOLVED_ROUTES.filter((r) => !r.dynamic);

/**
 * Does a page exist at this path yet?
 *
 * Used by the header to decide whether the wordmark is a link home. Part 8 of
 * the plan builds Home last, on purpose ("it is a summary of everything above
 * and writing it first means writing it twice"), so for most of Phase 3 there
 * is no page at "/". A wordmark that linked there anyway would put a dead
 * link on every page of the site, and C6 would fail every build until the
 * final one.
 */
export function isBuilt(path: string): boolean {
  return RESOLVED_ROUTES.some((r) => r.path === path && r.built === true);
}

/** Absolute URL for a path, built from business.yml. Never typed by hand. */
export function absoluteUrl(path: string): string {
  const origin = `https://${facts.business.domains.canonical}`;
  return path === '/' ? `${origin}/` : `${origin}${path}`;
}

/** Look up a route, throwing on an unregistered path. N5 in practice. */
export function routeFor(path: string): Route {
  const found = ROUTES.find((r) => r.path === path);
  if (!found) {
    throw new Error(
      `Unregistered URL "${path}". Add it to src/lib/routes.ts first. ` +
        `N5 makes a URL permanent the moment it ships, so it is chosen ` +
        `deliberately and in one place.`,
    );
  }
  return found;
}

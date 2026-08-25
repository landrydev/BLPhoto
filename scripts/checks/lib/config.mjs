/**
 * Shared configuration for the C1-C10 gates.
 *
 * Development plan §18: "CI gates — the build fails, not a reminder to be
 * nicer. Run on every commit. A failing check blocks deploy."
 *
 * One principle runs through this file: a check's parameters come from
 * src/data wherever they can, so a fact change updates the check that
 * guards it. A price list typed into a check file is the same N3 defect as
 * a price typed into a template.
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

export const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
export const DATA_DIR = join(ROOT, 'src', 'data');
export const DIST_DIR = join(ROOT, 'dist');
export const SRC_DIR = join(ROOT, 'src');
export const AGENTS_DIR = join(ROOT, '.agents');

/** Files a template author writes. C2 and C8 scan these. */
export const TEMPLATE_EXTENSIONS = ['.astro', '.md', '.mdx', '.html'];

/**
 * Directories excluded from source scans.
 *
 * src/lib is excluded from C2's currency-symbol scan and nothing else: it is
 * where the facts layer lives, and money.ts is the sanctioned formatter.
 * Note that money.ts contains no currency symbol either. It gets the symbol
 * from Intl.NumberFormat, so C2 needs no exception for it and none is given.
 */
export const SOURCE_SCAN_IGNORE = [
  'node_modules',
  'dist',
  '.astro',
  '.git',
  '.claude',
  'website-design', // exploratory artboards, not shipped
];

/* ------------------------------------------------------------------------ */
/* the facts layer, for checks                                                */
/* ------------------------------------------------------------------------ */

function loadData(file) {
  return parse(readFileSync(join(DATA_DIR, file), 'utf8'));
}

export const business = loadData('business.yml');
export const packages = loadData('packages.yml');
export const inclusions = loadData('inclusions.yml');
export const turnaround = loadData('turnaround.yml');
export const faq = loadData('faq.yml');

/** Every price integer in the facts layer. C2 forbids these as literals. */
export function allPriceValues() {
  const found = new Set();
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    for (const [key, value] of Object.entries(node)) {
      if (typeof value === 'number' && /_cad$|^price$/.test(key)) found.add(value);
      else walk(value);
    }
  };
  walk(packages);
  return [...found].sort((a, b) => b - a);
}

/** The canonical service-area sentence, built the way src/lib/facts.ts builds it. */
export function serviceAreaString() {
  const items = [...business.service_area.communities];
  if (business.service_area.includes_acreages) items.push('the surrounding acreages');
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
}

/* ------------------------------------------------------------------------ */
/* C1 — what every page must prove                                            */
/* ------------------------------------------------------------------------ */

/**
 * C1: "Fetch each built page with JS disabled; assert business name, a real
 * dollar figure, and the service area string are present in the raw HTML."
 *
 * THE SERVICE AREA STRING is "Greater Edmonton Area". Decided by Brandi
 * 2026-08-25, resolving a conflict between two documents:
 *
 *   §07 "Location phrase":     Edmonton area
 *   §07 "Service area list":   Edmonton, St. Albert, Sherwood Park,
 *                              and surrounding acreages          (3 named)
 *   business.yml primary:      Greater Edmonton Area
 *   business.yml communities:  six named
 *
 * business.yml wins, and §07 has been updated to match so the two documents
 * no longer disagree.
 *
 * Asserted verbatim, not case-insensitively and not as a loose match on
 * "Edmonton". §07's whole point is that one string is used everywhere,
 * including on the Google Business Profile, and a check that accepted
 * variants would let exactly the drift it guards against back in. The site
 * footer renders it on every page, so no page has to remember.
 */
export const C1_SERVICE_AREA = business.service_area.primary;

/**
 * Pages exempt from the dollar-figure half of C1.
 *
 * C1 as written applies to every page and the plan does not scope it, so
 * every entry here is a deliberate narrowing that has to be written down and
 * reviewed in a diff. A trailing * matches a prefix.
 *
 * The principle, from R1's own note: "this rule pushes toward repetition, and
 * the brand voice is understated and allergic to marketing throat-clearing.
 * The resolution is that repetition belongs in FACTUAL sentences and never in
 * the emotional ones. The manifesto page does not need to say Edmonton nine
 * times. The pricing page does."
 *
 * A price figure is a factual claim. On the three pages below it would be an
 * intrusion into an argument, and each has a plain route to the number.
 */
export const C1_PRICE_EXEMPT = Object.freeze({
  '/about':
    'The About page answers "can I trust this person with my family". A dollar figure in the middle of that answers a question nobody is asking there, and the page links to pricing.',
  '/the-in-between':
    'The manifesto is the one page where emotional register wins over R1, and the plan says so in §09. A price mid-argument breaks it. The page links to pricing.',
  '/journal/*':
    'A journal post answers one question at length. Forcing a price into a post about what to wear would make every post read like an advertisement, which §11 explicitly bans: "No post ships that does not answer a question a real person asked."',
  '/thank-you':
    'Not a content page. It confirms a form submission, is robots-disallowed per §14, and is never a retrieval target.',
});

/** Look up an exemption, honouring a trailing * as a prefix match. */
export function priceExemptReason(urlPath) {
  if (C1_PRICE_EXEMPT[urlPath]) return C1_PRICE_EXEMPT[urlPath];
  for (const [pattern, reason] of Object.entries(C1_PRICE_EXEMPT)) {
    if (pattern.endsWith('*') && urlPath.startsWith(pattern.slice(0, -1))) return reason;
  }
  return null;
}

/* ------------------------------------------------------------------------ */
/* C8 — the banned vocabulary                                                 */
/* ------------------------------------------------------------------------ */

/**
 * The list is PARSED from brand-guidelines.md, never copied here.
 *
 * That document says so itself, in Part 3 · Vocabulary:
 *   "This is the single source for banned vocabulary. Eight other documents
 *    used to carry their own copy of this list and three of them had already
 *    drifted. They now link here."
 *
 * A copy in this file would be the ninth. Terms are the ~~struck~~ spans in
 * the Vocabulary section, which is exactly how that document marks a closed
 * word.
 *
 * FLAG — the development plan §18 states C8's list inline as "capture,
 * timeless, authentic, cherish, precious, investment, and the word we",
 * which is six terms plus one. The guidelines carry about thirty and claim
 * sole ownership. This check follows the guidelines, because §18's own
 * "Enforces" column points at "Brand guidelines" rather than at its own list.
 */
export function bannedVocabulary() {
  const md = readFileSync(join(AGENTS_DIR, 'brand-guidelines.md'), 'utf8');

  const start = md.indexOf('## Vocabulary');
  if (start === -1) {
    throw new Error(
      'C8 cannot find the "## Vocabulary" section in .agents/brand-guidelines.md. ' +
        'That section is the single source for banned vocabulary. If it moved, ' +
        'update this parser rather than pasting a copy of the list into the check.',
    );
  }
  const after = md.indexOf('\n# PART', start);
  const section = md.slice(start, after === -1 ? undefined : after);

  const terms = new Set();
  for (const match of section.matchAll(/~~([^~]+)~~/g)) {
    const term = match[1].trim().toLowerCase();
    if (term) terms.add(term);
  }

  if (terms.size === 0) {
    throw new Error('C8 parsed zero banned terms. The parser is broken, not the copy.');
  }

  return [...terms].sort();
}

/**
 * Terms the guidelines themselves qualify rather than close outright.
 *
 * Each of these is banned in a specific use and permitted in another, and
 * the guidelines say so explicitly:
 *
 *   documentary   banned "as a headline self-description". Part 2 · Imagery
 *                 allows it to "describe part of the method in body copy".
 *   cinematic     banned "as a bare adjective".
 *   coffee table  banned "as a lead phrase with no contents attached".
 *                 business.yml already uses it correctly, with the contents
 *                 attached: "a coffee table book containing all of them".
 *   we            banned as the brand's own voice. A client quoted in a
 *                 testimonial saying "we" is that client speaking.
 *
 * A regular expression cannot tell those apart. So these fail like any other
 * term, but can be waived on a specific line with an explicit marker:
 *
 *     <!-- blp-allow: documentary — body copy, per guidelines Part 2 -->
 *
 * The marker must name the term and give a reason. It is deliberately ugly
 * and deliberately visible in a diff.
 */
export const C8_QUALIFIED_TERMS = ['documentary', 'cinematic', 'coffee table', 'we'];

export const C8_ALLOW_PATTERN = /blp-allow:\s*([^—\-\n]+)\s*[—\-]\s*(.+)/i;

/* ------------------------------------------------------------------------ */
/* P2 — no competitor names anywhere in the site or its source               */
/* ------------------------------------------------------------------------ */

/**
 * Competitors are never named in this repo. Not in copy, not in data, not in
 * a comment explaining a decision.
 *
 * The named audit lives in .agents/competitor-analysis.md, which owns it.
 * A name that leaks from there into src/ can reach a page, and a page naming
 * a competitor hands them the citation.
 *
 * WHY THIS LIST IS CURATED RATHER THAN PARSED, unlike C8's vocabulary:
 * brand-guidelines Part 3 declares itself the single source for banned words
 * and marks every one with ~~strikethrough~~, so parsing it is exact.
 * competitor-analysis.md has no equivalent. Names appear as headings, as bold
 * prose, inside table cells, and in a middot-separated run. Parsing that
 * would be guesswork, and a wrong guess here means either a name slips
 * through or ordinary copy fails the build.
 *
 * The drift risk of a copy is handled by checkCompetitorListIsCurrent below,
 * which fails if a name here has disappeared from the audit document.
 *
 * Deliberately EXCLUDED as too generic to match safely: "Timeless" on its own
 * (already closed by C8, which catches it anyway) and any bare first name.
 */
export const COMPETITOR_NAMES = [
  '3Haus',
  'Baby Bee',
  'Cynthia Priest',
  'Edmonton Family Photos',
  'Everlast Photography',
  'Fiddle Leaf',
  'Gerein',
  'Hobbs',
  'IVEIGH',
  'Kelly Marleau',
  'Kristen J Photography',
  'Onuferko',
  'Purple Willow',
  'Shalene Dawn',
  'Timeless Photography Studios',
];

/**
 * Has a name dropped out of the audit document?
 *
 * The competitive set has already changed once (competitor-analysis.md opens
 * with a warning saying so). This does not fail the build; it reports, so the
 * list above can be pruned when the audit is next re-run.
 */
export function competitorListDrift() {
  let audit;
  try {
    audit = readFileSync(join(AGENTS_DIR, 'competitor-analysis.md'), 'utf8');
  } catch {
    return ['.agents/competitor-analysis.md is missing; the list cannot be verified'];
  }
  return COMPETITOR_NAMES.filter((name) => !audit.includes(name)).map(
    (name) => `"${name}" is no longer in competitor-analysis.md and may be prunable`,
  );
}

/* ------------------------------------------------------------------------ */
/* P1 — palette guard (project addition, not one of C1-C10)                   */
/* ------------------------------------------------------------------------ */

/**
 * CLAUDE.md: "Colours outside the palette are a defect, including on dark
 * sections." And brand-guidelines Part 2: "Never use pure #FFFFFF or
 * #000000 anywhere", "Gradients: none. Flat colour only."
 *
 * Numbered P1 rather than C11 on purpose. C1-C10 are the plan's list and
 * renumbering someone else's contract is how a contract stops being one.
 */
export const PALETTE = Object.freeze({
  '#F5F1EA': 'Paper',
  '#EAE4D9': 'Linen',
  '#D9D2C6': 'Stone',
  '#2C2825': 'Bark',
  '#6B635A': 'Driftwood',
  '#875D43': 'Clay',
  '#5F6552': 'Sage',
});

/* ------------------------------------------------------------------------ */
/* file walking                                                               */
/* ------------------------------------------------------------------------ */

export function walkFiles(dir, extensions = null, ignore = SOURCE_SCAN_IGNORE) {
  const out = [];
  const visit = (current) => {
    let entries;
    try {
      entries = readdirSync(current);
    } catch {
      return;
    }
    for (const entry of entries) {
      if (ignore.includes(entry)) continue;
      const full = join(current, entry);
      let stats;
      try {
        stats = statSync(full);
      } catch {
        continue;
      }
      if (stats.isDirectory()) visit(full);
      else if (!extensions || extensions.includes(extname(full))) out.push(full);
    }
  };
  visit(dir);
  return out;
}

export function rel(path) {
  return relative(ROOT, path).split('\\').join('/');
}

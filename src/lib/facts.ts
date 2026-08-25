/**
 * FACTS — the render path from src/data/*.yml to a page.
 *
 * Rule N3: one fact, one source. Every price, package name, inclusion, and
 * service-area string on this site comes through this module. Nothing is
 * retyped into a template, ever.
 *
 * From the build roadmap:
 *   "Retyping a price into a template is not a shortcut, it is a future bug
 *    with a customer attached."
 *
 * Usage in a page or component:
 *
 *     ---
 *     import { facts, price } from '../lib/facts';
 *     const { packages } = facts;
 *     ---
 *     {packages.map((p) => <li>{p.name}: {price(p)}</li>)}
 *
 * The files are read once, validated once, and cached for the build.
 * A validation failure throws, which fails `astro build`, which fails CI.
 */

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { z } from 'zod';

import {
  businessSchema,
  faqFileSchema,
  inclusionsFileSchema,
  packagesFileSchema,
  turnaroundFileSchema,
  type Business,
  type FaqEntry,
  type Inclusion,
  type Package,
} from './schema.js';
import { formatPrice, schemaPrice, type CurrencyCode } from './money.js';
import { isUndecided, render, reasonFor, hasValue, type Fact, type Undecided } from './undecided.js';

/**
 * The data directory, resolved by walking up to the project root.
 *
 * Deliberately NOT `new URL('../data/', import.meta.url)`. This module gets
 * bundled, and the bundle does not sit where the source sits: Astro emits it
 * to dist/pages/, where "../data" is dist/data and nothing is there. That
 * failure only appears once a page exists, so at Phase 2 it would have been
 * invisible until the first page of Phase 3 went to build.
 *
 * Walking up to the nearest package.json is stable under every consumer this
 * has: the Astro dev server, the production bundle in dist/, and the esbuild
 * bundle the CI facts gate loads.
 */
function findProjectRoot(from: string): string {
  let dir = from;
  for (let i = 0; i < 10; i += 1) {
    if (existsSync(join(dir, 'package.json'))) return dir;
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  throw new Error(
    `Facts layer: could not find the project root above "${from}". ` +
      `The data directory is resolved relative to package.json.`,
  );
}

export const PROJECT_ROOT = findProjectRoot(dirname(fileURLToPath(import.meta.url)));
export const DATA_DIR = join(PROJECT_ROOT, 'src', 'data');

/* ------------------------------------------------------------------------ */
/* loading                                                                    */
/* ------------------------------------------------------------------------ */

function loadYaml<T extends z.ZodTypeAny>(file: string, schema: T): z.infer<T> {
  let raw: string;
  try {
    raw = readFileSync(join(DATA_DIR, file), 'utf8');
  } catch {
    throw new Error(
      `Facts layer: src/data/${file} is missing. Every fact on this site ` +
        `renders from src/data. A page cannot be built without it.`,
    );
  }

  const parsed = parse(raw);
  const result = schema.safeParse(parsed);

  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `  - ${i.path.join('.') || '(root)'}: ${i.message}`)
      .join('\n');
    throw new Error(`Facts layer: src/data/${file} failed validation.\n${issues}`);
  }
  return result.data;
}

const businessData = loadYaml('business.yml', businessSchema);
const inclusionsData = loadYaml('inclusions.yml', inclusionsFileSchema);
const packagesData = loadYaml('packages.yml', packagesFileSchema);
const turnaroundData = loadYaml('turnaround.yml', turnaroundFileSchema);
const faqData = loadYaml('faq.yml', faqFileSchema);

/* ------------------------------------------------------------------------ */
/* cross-file resolution                                                      */
/* ------------------------------------------------------------------------ */

/**
 * packages.yml says `inclusions: standard`. inclusions.yml defines the list
 * under the key `standard`. YAML anchors do not cross files, so the join
 * happens here rather than in the data.
 *
 * The result is the SAME array object on every package, not a copy. Identity
 * is the guarantee: the guidelines require inclusions to be stated
 * identically under every package, and two packages holding one array cannot
 * drift from each other.
 */
const STANDARD_INCLUSIONS: readonly Inclusion[] = Object.freeze(inclusionsData.standard);

export interface ResolvedPackage extends Package {
  /** The shared list, identical across every package by construction. */
  readonly inclusionList: readonly Inclusion[];
}

const packages: readonly ResolvedPackage[] = Object.freeze(
  packagesData.packages.map((p) => ({ ...p, inclusionList: STANDARD_INCLUSIONS })),
);

/**
 * The ladder's argument, in the data rather than in prose: the per-session
 * price descends as the span grows. packages.yml states it as a comment
 * ("1400, 1250, 1100 ... that is the ladder's argument and it should be
 * visible wherever the prices render"). Asserting it here means a future
 * price change that breaks the argument fails the build instead of quietly
 * shipping a ladder that no longer makes sense.
 */
(function assertDescendingPerSession() {
  const bySpan = [...packages].sort((a, b) => a.sessions - b.sessions);
  for (let i = 1; i < bySpan.length; i += 1) {
    const prev = bySpan[i - 1];
    const curr = bySpan[i];
    if (curr.price_per_session_cad >= prev.price_per_session_cad) {
      throw new Error(
        `Facts layer: the ladder's argument is broken. "${curr.name}" covers more ` +
          `sessions than "${prev.name}" but does not cost less per session ` +
          `(${curr.price_per_session_cad} vs ${prev.price_per_session_cad}). ` +
          `Either the prices are wrong, or the argument has changed and ` +
          `packages-and-pricing.md needs updating first.`,
      );
    }
  }
})();

/**
 * The FAQ turnaround entry carries `a_from: turnaround.yml` instead of an
 * answer, because the answer is the published reason there is no window yet.
 * N6 in practice. C10 fails the build if this renders blank.
 */
export interface ResolvedFaqEntry extends FaqEntry {
  /** Always a non-empty string. There is no code path that returns ''. */
  readonly answer: string;
  /** True when the answer is the reason a fact is unpublished, not the fact. */
  readonly isDeferred: boolean;
}

const DEFERRED_ANSWER_SOURCES: Record<string, Undecided> = {
  'turnaround.yml': turnaroundData.gallery,
};

const faqs: readonly ResolvedFaqEntry[] = Object.freeze(
  faqData.faqs.map((entry) => {
    if (entry.a) {
      return { ...entry, answer: entry.a.trim(), isDeferred: false };
    }
    const source = DEFERRED_ANSWER_SOURCES[entry.a_from ?? ''];
    if (!source) {
      throw new Error(
        `Facts layer: FAQ entry "${entry.id}" points at a_from "${entry.a_from}", ` +
          `which is not a known deferred-answer source. ` +
          `Known sources: ${Object.keys(DEFERRED_ANSWER_SOURCES).join(', ')}`,
      );
    }
    return {
      ...entry,
      answer: reasonFor(source, `turnaround.gallery (via faq.${entry.id})`),
      isDeferred: true,
    };
  }),
);

/* ------------------------------------------------------------------------ */
/* the public surface                                                         */
/* ------------------------------------------------------------------------ */

export const facts = Object.freeze({
  business: businessData as Business,
  packages,
  doorway: packagesData.doorway,
  inclusions: STANDARD_INCLUSIONS,
  soldSeparately: inclusionsData.separate,
  never: inclusionsData.never,
  turnaround: turnaroundData,
  faqs,
  currency: packagesData.currency as CurrencyCode,
  pricesIncludeGst: packagesData.prices_include_gst,
  bookFormat: packagesData.book_format,
});

/* ------------------------------------------------------------------------ */
/* render helpers — the only sanctioned way to put a fact on a page           */
/* ------------------------------------------------------------------------ */

/** The package price, formatted. `{price(pkg)}` in a template. */
export function price(pkg: ResolvedPackage | { price_cad: number }): string {
  return formatPrice(pkg.price_cad, facts.currency);
}

/** The per-session price, formatted. The ladder's argument, made visible. */
export function perSession(pkg: ResolvedPackage): string {
  return formatPrice(pkg.price_per_session_cad, facts.currency);
}

/** The price of an extra copy of the book, formatted. */
export function extraBookCopy(pkg: ResolvedPackage): string {
  return formatPrice(pkg.extra_book_copy_cad, facts.currency);
}

/** Any whole-dollar amount already read out of the facts layer. */
export function money(amount: number): string {
  return formatPrice(amount, facts.currency);
}

/** The bare number for JSON-LD. Same integer as the visible page. §13. */
export { schemaPrice };

/** The lowest published price. Used where a page needs a floor figure. */
export function priceFloor(): string {
  return formatPrice(Math.min(...facts.packages.map((p) => p.price_cad)), facts.currency);
}

/** The anchor package, the one presented as the obvious middle. */
export function anchorPackage(): ResolvedPackage {
  const anchor = facts.packages.find((p) => p.anchor === true);
  if (!anchor) throw new Error('Facts layer: no anchor package. schema.ts should have caught this.');
  return anchor;
}

/** A package by id, throwing rather than returning undefined. */
export function packageById(id: string): ResolvedPackage {
  const found = facts.packages.find((p) => p.id === id);
  if (!found) {
    throw new Error(
      `Facts layer: no package with id "${id}". ` +
        `Known ids: ${facts.packages.map((p) => p.id).join(', ')}`,
    );
  }
  return found;
}

/* ------------------------------------------------------------------------ */
/* §07 — the canonical strings                                                */
/* ------------------------------------------------------------------------ */

/**
 * "One canonical string per fact, used verbatim everywhere." §07.
 *
 * These are what C1 asserts is present in the raw HTML of every built page,
 * and what the Google Business Profile has to match exactly.
 */
export const canonical = Object.freeze({
  /** "Brandi Landry Photography". Never "Brandi Landry Photo", never "BL". */
  businessName: facts.business.name,

  /** The photographer, for R4 and for Person schema. */
  photographerName: facts.business.photographer.name,

  /**
   * The location phrase. ONE string, used verbatim everywhere. §07.
   *
   * Decided by Brandi 2026-08-25: "Greater Edmonton Area", from
   * business.yml. It supersedes the two competing forms that were in play —
   * §07's "Edmonton area" as the location phrase, and its three-community
   * list "Edmonton, St. Albert, Sherwood Park, and surrounding acreages"
   * against the six communities business.yml carries.
   *
   * This is what C1 asserts on every page, and what the Google Business
   * Profile has to match character for character.
   */
  serviceArea: facts.business.service_area.primary,

  /**
   * The communities, spelled out. NOT the canonical phrase.
   *
   * Still needed: JSON-LD areaServed wants the list, and the FAQ answer to
   * "where do you travel" names them because a parent in Beaumont searches
   * for Beaumont. Use it where the detail earns its place, never as a
   * substitute for the phrase above.
   */
  serviceAreaCommunities: buildServiceArea(),

  /** https origin, from business.yml. Never typed into a template. §07, N5. */
  origin: `https://${facts.business.domains.canonical}`,
  canonicalDomain: facts.business.domains.canonical,
  redirectDomain: facts.business.domains.redirect_301,
});

function buildServiceArea(): string {
  const items = [...facts.business.service_area.communities];
  // Acreages join the list as a final item rather than being appended after
  // it, so the sentence reads "..., Leduc County, and the surrounding
  // acreages" instead of "..., and Leduc County, and the surrounding
  // acreages". They are a brand asset, not a logistics footnote.
  if (facts.business.service_area.includes_acreages) {
    items.push('the surrounding acreages');
  }
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
}

/* ------------------------------------------------------------------------ */
/* N6 re-exports, so a page never imports the raw module by mistake           */
/* ------------------------------------------------------------------------ */

export { isUndecided, render, reasonFor, hasValue };
export type { Fact, Undecided, Business, Package, Inclusion, FaqEntry };

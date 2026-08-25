/**
 * FACTS — the facts layer loads, validates, and resolves.
 *
 * Development plan §06: "The build fails if a package has no price, if
 * inclusions differ between packages (they must be identical per the
 * guidelines), or if a hard-coded dollar sign appears anywhere in a
 * template." §18 turns the third into C2. The first two are enforced by the
 * zod schemas in src/lib/schema.ts, which throw at load.
 *
 * This gate exists because of a gap that only shows up at Phase 2: with zero
 * pages written, nothing imports the facts layer, so nothing would ever run
 * those schemas. The validation would sit dormant until the first page, which
 * is exactly the retrofitting the plan warns against. Running it here means
 * a bad price fails the build today.
 *
 * Not numbered as a C-check. C1-C10 is the plan's list and renumbering
 * someone else's contract is how a contract stops being one.
 */

import { join } from 'node:path';
import { ROOT } from './lib/config.mjs';
import { loadTs } from './lib/load-ts.mjs';
import { CheckResult } from './lib/report.mjs';

export async function factsGate() {
  const r = new CheckResult(
    'FACT',
    'the facts layer loads, validates, and resolves cross-file references',
    'N3 (one fact, one source), N6 (undecided facts carry a reason), §06',
  );

  let mod;
  try {
    mod = await loadTs(join(ROOT, 'src', 'lib', 'facts.ts'));
  } catch (error) {
    r.examine();
    r.fail('src/data', 'the facts layer failed to load.', error.message);
    return r;
  }

  const { facts, price, perSession, canonical, packageById, anchorPackage } = mod;

  // Every package resolves to a real price through the render path a page
  // would use. This is the path, not a reimplementation of it.
  for (const pkg of facts.packages) {
    r.examine();
    const rendered = price(pkg);
    if (!/\d/.test(rendered)) {
      r.fail(`packages.yml → ${pkg.id}`, `price rendered as "${rendered}", which contains no figure.`);
    }
    if (!/\d/.test(perSession(pkg))) {
      r.fail(`packages.yml → ${pkg.id}`, 'per-session price rendered with no figure.');
    }

    // Identical inclusions under every package, by object identity rather
    // than by comparison. Two packages hold one array, so they cannot drift.
    if (pkg.inclusionList !== facts.inclusions) {
      r.fail(
        `packages.yml → ${pkg.id}`,
        'this package does not share the standard inclusion list.',
        'The guidelines require the inclusions to be stated identically under every package.',
      );
    }
  }

  // The canonical strings §07 requires, all present and non-empty.
  for (const [key, value] of Object.entries(canonical)) {
    r.examine();
    if (typeof value !== 'string' || value.trim() === '') {
      r.fail(`canonical.${key}`, 'resolved to an empty string.', '§07: one canonical string per fact.');
    }
  }

  // The anchor and the lookup path both work.
  r.examine();
  try {
    const anchor = anchorPackage();
    packageById(anchor.id);
  } catch (error) {
    r.fail('packages.yml', 'anchor or lookup failed.', error.message);
  }

  // N6: every FAQ entry resolves to a non-empty answer, including the
  // turnaround entry whose answer is the reason there is no window yet.
  for (const entry of facts.faqs) {
    r.examine();
    if (!entry.answer || entry.answer.trim() === '') {
      r.fail(`faq.yml → ${entry.id}`, 'resolved to an empty answer.', 'N6, and C10 would catch it on the page.');
    }
  }

  const deferred = facts.faqs.filter((f) => f.isDeferred);
  r.note(
    `${facts.packages.length} packages, ${facts.inclusions.length} inclusions, ` +
      `${facts.faqs.length} FAQ entries (${deferred.length} answered with a published reason per N6)`,
  );

  return r;
}

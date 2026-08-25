#!/usr/bin/env node
/**
 * `npm run facts` — print the facts layer as a page would consume it.
 *
 * This is the data-render path, exercised end to end without a page. It
 * exists for two reasons:
 *
 *   - to show that src/data actually renders, at Phase 2, before any page
 *     is written;
 *   - as the answer to "what does the site currently claim?", which is the
 *     question the quarterly fact audit in §20 asks, and the one that has
 *     to match the Google Business Profile exactly.
 *
 * Every value below is read through src/lib/facts.ts. Nothing is retyped.
 */

import { join } from 'node:path';
import { ROOT } from './checks/lib/config.mjs';
import { loadTs } from './checks/lib/load-ts.mjs';

const { facts, canonical, price, perSession, extraBookCopy, priceFloor, anchorPackage } =
  await loadTs(join(ROOT, 'src', 'lib', 'facts.ts'));

const line = (s = '') => console.log(s);
const rule = () => line('  ' + '-'.repeat(66));

line();
line(`  ${canonical.businessName}`);
line(`  ${facts.business.descriptor}`);
rule();

line();
line('  §07 · the canonical strings — these must match Google Business Profile');
line();
for (const [key, value] of Object.entries(canonical)) {
  line(`    ${key.padEnd(20)} ${value}`);
}

line();
rule();
line('  the ladder');
line();
const anchor = anchorPackage();
for (const pkg of facts.packages) {
  const mark = pkg.id === anchor.id ? ' (anchor)' : '';
  line(`    ${pkg.name}${mark}`);
  line(`      ${price(pkg)} · ${pkg.sessions} session${pkg.sessions === 1 ? '' : 's'} · ${perSession(pkg)} each`);
  line(`      span: ${pkg.span}`);
  line(`      extra copy of the book: ${extraBookCopy(pkg)}`);
  line();
}
line(`    the doorway: ${facts.doorway.name} — ${facts.doorway.page}`);
line(`      same product as "${facts.doorway.same_product_as}", at the same price`);
line();
line(`    floor: ${priceFloor()}`);

line();
rule();
line(`  included under every package, identically (${facts.inclusions.length} items)`);
line();
for (const inc of facts.inclusions) {
  line(`    ${inc.label}`);
}

line();
line('  never included, ever:');
for (const item of facts.never) line(`    ${item}`);

line();
rule();
line('  N6 · facts published as undecided, with the reason');
line();
for (const [key, node] of Object.entries(facts.turnaround)) {
  if (!node || typeof node !== 'object' || node.status !== 'not-published') continue;
  line(`    turnaround.${key} [${node.status}]`);
  const reason = String(node.reason).replace(/\s+/g, ' ').trim();
  for (const chunk of reason.match(/.{1,64}(\s|$)/g) ?? [reason]) {
    line(`      ${chunk.trim()}`);
  }
  line();
}

line(`  ${facts.faqs.length} FAQ entries, ${facts.faqs.filter((f) => f.isDeferred).length} answered with a published reason.`);
line();

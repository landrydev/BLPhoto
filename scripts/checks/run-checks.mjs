#!/usr/bin/env node
/**
 * The gate. Exits non-zero on any failure, which fails `npm run build`,
 * which fails CI.
 *
 * Development plan §18: "A failing check blocks deploy."
 *
 * Two stages, because they need different things to exist:
 *
 *   --stage=source   runs BEFORE astro build, against src/. Catches the
 *                    defects that should never reach a build at all: a
 *                    hard-coded price, a closed word, an off-palette colour.
 *                    Failing here means Astro is never invoked.
 *
 *   --stage=dist     runs AFTER astro build, against the HTML a crawler
 *                    will actually receive.
 */

import { c1, c2, c3, c4, c5, c6, c7a, c8, c9, c10, p1, p2 } from './checks.mjs';
import { factsGate } from './facts-gate.mjs';
import { printResult, printSummary } from './lib/report.mjs';
import { loadPages, distExists } from './lib/pages.mjs';

const stage = (process.argv.find((a) => a.startsWith('--stage=')) ?? '--stage=all').split('=')[1];

function banner(text) {
  console.log('');
  console.log('  ' + '='.repeat(66));
  console.log(`  ${text}`);
  console.log('  ' + '='.repeat(66));
  console.log('');
}

let ok = true;

if (stage === 'source' || stage === 'all') {
  banner('C1-C10 · source stage — runs before astro build');
  const results = [await factsGate(), c2(), c8('source'), p1(), p2()];
  results.forEach(printResult);
  ok = printSummary(results, 'source stage') && ok;
}

if (stage === 'dist' || stage === 'all') {
  banner('C1-C10 · dist stage — runs against the built HTML');

  if (!distExists()) {
    console.log('  dist/ does not exist. Run astro build first.');
    console.log('');
    process.exit(1);
  }

  const pages = loadPages();

  if (pages.length === 0) {
    console.log('  0 pages built.');
    console.log('');
    console.log('  This is expected at Phase 2: the skeleton and the gates are in place');
    console.log('  and the first page has not been written yet. Build order is Part 8 of');
    console.log('  the development plan, and §18 is explicit that the gates come first:');
    console.log('');
    console.log('      "C1-C10 in CI before the first page is written."');
    console.log('');
    console.log('  The dist checks below report SKIP rather than PASS. A check that');
    console.log('  examined nothing has proven nothing. Run `npm run check:selftest` to');
    console.log('  see each gate fail against a fixture built to break it.');
    console.log('');
  }

  const results = [
    c1(pages),
    c3(pages),
    c4(pages),
    c5(pages),
    c6(pages),
    c7a(pages),
    c8('dist', pages),
    c9(pages),
    c10(pages),
    p2(undefined, pages),
  ];
  results.forEach(printResult);
  ok = printSummary(results, 'dist stage') && ok;

  if (pages.length > 0) {
    console.log('  C7b (Lighthouse accessibility >= 95) runs separately: npm run check:a11y');
    console.log('');
  }
}

process.exit(ok ? 0 : 1);

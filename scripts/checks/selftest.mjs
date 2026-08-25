#!/usr/bin/env node
/**
 * SELF-TEST — prove every gate fails on the thing it claims to catch.
 *
 * This exists because of a specific, quiet failure mode. At Phase 2 there
 * are zero pages, so every dist-stage check examines nothing. A suite that
 * printed ten passes in that state would be reporting a perfect score for
 * having looked at nothing, and the first person to read the log would
 * reasonably believe the gates were protecting them.
 *
 * So: each check is handed a fixture built specifically to break it, and
 * this asserts the check FAILS. A check that has never failed is not a
 * check, it is a decoration with a green tick next to it.
 *
 * Fixtures go through the same parsers and the same functions as the real
 * build. They test the actual gates, not a second implementation of them.
 */

import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { c1, c2, c3, c4, c5, c6, c7a, c8, c9, c10, p1, p2 } from './checks.mjs';
import { pagesFromHtml } from './lib/pages.mjs';
import { ROOT } from './lib/config.mjs';

const FIXTURES = join(ROOT, 'tests', 'fixtures', '.generated');

/* ------------------------------------------------------------------------ */
/* a page that passes everything, used as the control                         */
/* ------------------------------------------------------------------------ */

const GOOD_PAGE = `<!doctype html>
<html lang="en-CA"><head><title>What a session costs</title></head>
<body>
<a class="skip-link" href="#main">Skip to the content</a>
<header><nav aria-label="Primary"><ul><li><a href="/pricing">Pricing</a></li></ul></nav></header>
<main id="main">
  <h1>What a session costs</h1>
  <h2>An afternoon</h2>
  <p>An afternoon with Brandi Landry Photography is $1,400. It runs about three
  hours in your own home, and every price is on this page. There is no session
  fee and nothing to buy afterwards.</p>
  <h2>Where I travel</h2>
  <p>Brandi Landry Photography photographs families in the Greater Edmonton Area,
  including Edmonton, St. Albert, Sherwood Park, and the surrounding acreages.
  Acreage sessions are some of my favourites, and travel inside that area is
  included in the price.</p>
  <figure><img src="/images/families/race-car-phase-kitchen.jpg"
    alt="Boy in striped pyjamas lining up toy cars along a kitchen baseboard"
    width="800" height="600">
    <figcaption>He was four months into the race car phase.</figcaption></figure>
</main>
<footer><p>Brandi Landry Photography, Edmonton.</p></footer>
</body></html>`;

/* ------------------------------------------------------------------------ */
/* the cases                                                                  */
/* ------------------------------------------------------------------------ */

const cases = [];

const dist = (id, rule, breaks, html, run) =>
  cases.push({ id, rule, breaks, run: () => run(pagesFromHtml(html)) });

// --- C1 ------------------------------------------------------------------
dist(
  'C1',
  'N1, N2',
  'a page with no price figure in the raw HTML',
  {
    '/pricing': GOOD_PAGE.replace('is $1,400.', 'is available on request.'),
  },
  c1,
);
dist(
  'C1',
  'R4',
  'a page that never names the business',
  { '/pricing': GOOD_PAGE.replaceAll('Brandi Landry Photography', 'I') },
  c1,
);
dist(
  'C1',
  'N1, §07',
  'a page that never states the canonical service-area string',
  { '/pricing': GOOD_PAGE.replaceAll('Greater Edmonton Area', 'area') },
  c1,
);
dist(
  'C1',
  '§07',
  'a page that says "Edmonton area" instead of the canonical phrase',
  { '/pricing': GOOD_PAGE.replaceAll('Greater Edmonton Area', 'Edmonton area') },
  c1,
);

// --- C3 ------------------------------------------------------------------
dist('C3', '§10', 'an img with no alt attribute', {
  '/work': GOOD_PAGE.replace(/alt="[^"]*"/, ''),
}, c3);
dist('C3', '§10', 'an img with empty alt, not marked decorative', {
  '/work': GOOD_PAGE.replace(/alt="[^"]*"/, 'alt=""'),
}, c3);

// --- C4 ------------------------------------------------------------------
dist('C4', '§12', 'two h1 elements on one page', {
  '/pricing': GOOD_PAGE.replace('<h2>An afternoon</h2>', '<h1>An afternoon</h1>'),
}, c4);
dist('C4', '§12', 'no main landmark', {
  '/pricing': GOOD_PAGE.replace('<main id="main">', '<div id="main">').replace('</main>', '</div>'),
}, c4);
dist('C4', '§12', 'a heading level skipped from h2 to h4', {
  '/pricing': GOOD_PAGE.replace('<h2>Where I travel</h2>', '<h4>Where I travel</h4>'),
}, c4);
dist('C4', '§12', 'a "read more" link that says nothing', {
  '/pricing': GOOD_PAGE.replace('<a href="/pricing">Pricing</a>', '<a href="/pricing">Read more</a>'),
}, c4);

// --- C5 ------------------------------------------------------------------
dist('C5', '§13', 'JSON-LD stating a price the page does not', {
  '/pricing': GOOD_PAGE.replace(
    '</head>',
    '<script type="application/ld+json">{"@context":"https://schema.org","@type":"Service","offers":{"@type":"Offer","price":"1950","priceCurrency":"CAD"}}</script></head>',
  ),
}, c5);
dist('C5', '§13', 'JSON-LD that does not parse', {
  '/pricing': GOOD_PAGE.replace(
    '</head>',
    '<script type="application/ld+json">{"@context": broken,}</script></head>',
  ),
}, c5);

// --- C6 ------------------------------------------------------------------
dist('C6', 'N5', 'an internal link to a page that was not built', {
  '/pricing': GOOD_PAGE.replace('href="/pricing"', 'href="/investment"'),
}, c6);

// --- C7a -----------------------------------------------------------------
dist('C7a', 'N1', 'a render-blocking script in the document', {
  '/pricing': GOOD_PAGE.replace('</head>', '<script src="/app.js"></script></head>'),
}, c7a);
dist('C7a', 'N1', 'a page whose content is not in the initial HTML', {
  '/pricing': `<!doctype html><html lang="en-CA"><head><title>Pricing</title></head>
   <body><header><nav><a href="/">Home</a></nav></header><main id="main"><h1>Pricing</h1>
   <div id="app"></div></main><footer><p>x</p></footer></body></html>`,
}, c7a);
dist('C7a', 'N1', 'content hidden inside noscript', {
  '/pricing': GOOD_PAGE.replace('<footer>', '<noscript><p>The prices live here.</p></noscript><footer>'),
}, c7a);
dist('C7a', 'C7', 'an off-origin stylesheet', {
  '/pricing': GOOD_PAGE.replace(
    '</head>',
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces"></head>',
  ),
}, c7a);

// --- C8 (dist) -----------------------------------------------------------
dist('C8d', 'guidelines Part 3', 'a closed word in the rendered text', {
  '/pricing': GOOD_PAGE.replace('every price is on this page', 'your investment is on this page'),
}, (pages) => c8('dist', pages));
dist('C8d', 'guidelines Part 3', 'a locally-claimed word in the rendered text', {
  '/pricing': GOOD_PAGE.replace('It runs about three', 'It is timeless. It runs about three'),
}, (pages) => c8('dist', pages));

// --- C9 ------------------------------------------------------------------
dist('C9', '§16', 'a client photograph misfiled outside /images/families/', {
  '/journal/what-to-wear': GOOD_PAGE.replace('/images/families/', '/images/journal/'),
}, c9);

// --- C10 -----------------------------------------------------------------
dist('C10', 'N6', 'an undecided fact rendering as an empty string', {
  '/faq': GOOD_PAGE.replace(
    '</main>',
    '<p class="undecided" data-fact-status="not-published" data-fact-path="turnaround.gallery"></p></main>',
  ),
}, c10);

// The reason on a not-published fact is rendered to a reader, so a project
// note in that field ships internal notes onto the site. This is the exact
// shape turnaround.reply_to_enquiry carried before it was split into
// reason: and note:.
cases.push({
  id: 'C10',
  rule: 'N6',
  breaks: 'a published reason that is really an internal project note',
  run: () =>
    c10(
      [],
      [
        [
          'fixture.yml',
          {
            thing: {
              status: 'not-published',
              reason:
                'Withdrawn 2026-08-24. See packages-and-pricing.md Part 7. Open item until the numbers land.',
            },
          },
        ],
      ],
    ),
});
cases.push({
  id: 'C10',
  rule: 'N6',
  breaks: 'a not-published fact with a blank reason',
  run: () => c10([], [['fixture.yml', { thing: { status: 'not-published', reason: '' } }]]),
});

// --- P2 ------------------------------------------------------------------
dist('P2', 'no competitor names', 'a competitor named in the rendered text', {
  '/pricing': GOOD_PAGE.replace('There is no session', 'Unlike Purple Willow, there is no session'),
}, (pages) => p2(undefined, pages));

/* ------------------------------------------------------------------------ */
/* source-stage fixtures, written to disk                                     */
/* ------------------------------------------------------------------------ */

function sourceCase(id, rule, breaks, files, run) {
  cases.push({
    id,
    rule,
    breaks,
    run: () => {
      const dir = join(FIXTURES, `${id}-${cases.length}`);
      rmSync(dir, { recursive: true, force: true });
      mkdirSync(dir, { recursive: true });
      for (const [name, content] of Object.entries(files)) {
        writeFileSync(join(dir, name), content, 'utf8');
      }
      const result = run(dir);
      rmSync(dir, { recursive: true, force: true });
      return result;
    },
  });
}

// --- C2 ------------------------------------------------------------------
sourceCase(
  'C2',
  'N3',
  'a currency symbol typed into a template',
  { 'bad.astro': '<p>An afternoon is $1,400. Everything included.</p>\n' },
  (dir) => c2(dir),
);
sourceCase(
  'C2',
  'N3',
  'a price integer typed into a template without a symbol',
  { 'bad.astro': '<p>An afternoon is 1400 dollars.</p>\n' },
  (dir) => c2(dir),
);
sourceCase(
  'C2',
  'N3',
  'a price typed into markdown copy',
  { 'bad.md': 'Two seasons costs 2500 and includes everything.\n' },
  (dir) => c2(dir),
);

// --- C8 (source) ---------------------------------------------------------
sourceCase(
  'C8',
  'guidelines Part 3',
  'a closed word in a data file',
  { 'bad.yml': 'a: >\n  Your investment starts here and these moments are precious.\n' },
  (dir) => c8('source', [], dir),
);
sourceCase(
  'C8',
  'guidelines Part 3',
  'a qualified word with no blp-allow marker',
  { 'bad.yml': 'a: >\n  A coffee table volume.\n' },
  (dir) => c8('source', [], dir),
);
sourceCase(
  'C8',
  'guidelines Part 3',
  'a blp-allow marker naming a different term than the one used',
  {
    'bad.yml': '# blp-allow: cinematic — this marker names the wrong word\na: >\n  A coffee table volume.\n',
  },
  (dir) => c8('source', [], dir),
);

// --- P1 ------------------------------------------------------------------
sourceCase(
  'P1',
  'Part 2 · Usage rules',
  'a colour outside the palette',
  { 'bad.css': '.thing { color: #3366FF; }\n' },
  (dir) => p1(dir),
);
sourceCase('P1', 'Part 2', 'a gradient', { 'bad.css': '.x { background: linear-gradient(#F5F1EA, #EAE4D9); }\n' }, (dir) =>
  p1(dir),
);
sourceCase('P1', 'Part 2', 'a dark-mode block', { 'bad.css': '@media (prefers-color-scheme: dark) { :root { color: red; } }\n' }, (dir) =>
  p1(dir),
);
sourceCase('P1', 'Part 2', 'pure white as a background', { 'bad.css': '.x { background-color: white; }\n' }, (dir) =>
  p1(dir),
);

/* ------------------------------------------------------------------------ */
/* the control — the good page must PASS every dist check                     */
/* ------------------------------------------------------------------------ */

const controls = [
  ['C1', c1],
  ['C3', c3],
  ['C4', c4],
  ['C7a', c7a],
  ['C9', (p) => c9(p)],
  ['C10', (p) => c10(p)],
  ['C8d', (p) => c8('dist', p)],
  ['P2', (p) => p2(undefined, p)],
];

/* ------------------------------------------------------------------------ */
/* run                                                                        */
/* ------------------------------------------------------------------------ */

console.log('');
console.log('  ' + '='.repeat(72));
console.log('  SELF-TEST · each gate, run against a fixture built to break it');
console.log('  ' + '='.repeat(72));
console.log('');
console.log('  Every line below must FAIL. A check that cannot fail is not a check.');
console.log('');

let broken = 0;
let checked = 0;

for (const c of cases) {
  checked += 1;
  let result;
  try {
    result = c.run();
  } catch (error) {
    console.log(`  ERROR  ${c.id.padEnd(5)} ${c.breaks}`);
    console.log(`         the check threw: ${error.message}`);
    broken += 1;
    continue;
  }

  const caught = result.failures.length > 0;
  if (!caught) broken += 1;

  console.log(
    `  ${caught ? 'caught ' : 'MISSED '} ${c.id.padEnd(5)} ${c.breaks}` +
      `\n          enforces ${c.rule}` +
      (caught ? ` · ${result.failures.length} violation${result.failures.length === 1 ? '' : 's'}` : ''),
  );
}

console.log('');
console.log('  ' + '-'.repeat(72));
console.log('  control: a page that satisfies every rule must pass cleanly');
console.log('');

const goodPages = pagesFromHtml({ '/pricing': GOOD_PAGE });
for (const [id, fn] of controls) {
  checked += 1;
  const result = fn(goodPages);
  const ok = result.failures.length === 0;
  if (!ok) broken += 1;
  console.log(`  ${ok ? 'clean  ' : 'FALSE+ '} ${id.padEnd(5)} a compliant page`);
  if (!ok) {
    for (const f of result.failures) console.log(`          ${f.where}: ${f.message}`);
  }
}

rmSync(FIXTURES, { recursive: true, force: true });

console.log('');
console.log('  ' + '-'.repeat(72));
if (broken === 0) {
  console.log(`  ${cases.length} gates proven to fail on their own defect, and clean on a good page.`);
  console.log('');
  process.exit(0);
}
console.log(`  ${broken} of ${checked} did not behave correctly.`);
console.log('');
process.exit(1);

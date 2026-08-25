/**
 * C1-C10 — the CI gates from development plan §18, plus P1.
 *
 *   "CI gates — the build fails, not a reminder to be nicer.
 *    Run on every commit. A failing check blocks deploy."
 *
 * Wired before the first page is written, which is the whole point:
 *   "Retrofitting these is how sites end up with forty hard-coded prices
 *    nobody can find."
 *
 * Every check here has a matching fixture in tests/fixtures proving it fails
 * on the thing it claims to catch. `npm run check:selftest` runs them. A
 * check that has never failed is not a check.
 *
 * The C1-C10 table is plan §18, in Part 7. The blp-site-rules skill used to
 * cite §15, which is "The tension, stated plainly" in Part 6 on consent;
 * corrected 2026-08-25.
 */

import { readFileSync } from 'node:fs';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

import {
  ROOT,
  SRC_DIR,
  DIST_DIR,
  TEMPLATE_EXTENSIONS,
  PALETTE,
  C1_SERVICE_AREA,
  priceExemptReason,
  C8_QUALIFIED_TERMS,
  C8_ALLOW_PATTERN,
  business,
  packages,
  turnaround,
  allPriceValues,
  bannedVocabulary,
  COMPETITOR_NAMES,
  competitorListDrift,
  walkFiles,
  rel,
} from './lib/config.mjs';
import { CheckResult } from './lib/report.mjs';
import { stripComments } from './lib/strip.mjs';
import { loadPages, jsonLdBlocks, walkJsonLd, normalise, hasAttr } from './lib/pages.mjs';

/* ========================================================================= */
/* C1 · content in the raw HTML                                              */
/* ========================================================================= */

export function c1(pages) {
  const r = new CheckResult(
    'C1',
    'business name, a real dollar figure, and the service area in raw HTML',
    'N1 (content in the initial HTML response), N2 (facts render as text)',
  );

  const name = business.name;

  for (const page of pages) {
    r.examine();

    if (!page.text.includes(name)) {
      r.fail(
        page.urlPath,
        `the business name "${name}" is not in the visible text.`,
        'R4: a passage retrieved on its own must name the entity. First person is invisible to a retrieval system.',
      );
    }

    // A real dollar figure, not a placeholder. Matches a currency symbol
    // followed by a digit, in the rendered text a crawler receives.
    const hasPrice = /[$¤€£]\s?\d/.test(page.text);
    const exemptReason = priceExemptReason(page.urlPath);
    if (!hasPrice && !exemptReason) {
      r.fail(
        page.urlPath,
        'no dollar figure in the visible text.',
        'N2: published pricing is the one differentiator this business has. A page that states no number is a page an assistant cannot quote a price from.',
      );
    } else if (!hasPrice && exemptReason) {
      r.note(`${page.urlPath} exempt from the price assertion: ${exemptReason}`);
    }

    if (!page.text.includes(C1_SERVICE_AREA)) {
      r.fail(
        page.urlPath,
        `the service area string "${C1_SERVICE_AREA}" is not in the visible text.`,
        '§07: one canonical string per fact, used verbatim everywhere, including on the Google Business Profile. The footer renders it on every page.',
      );
    }
  }

  return r;
}

/* ========================================================================= */
/* C2 · no hard-coded price anywhere in a template                           */
/* ========================================================================= */

export function c2(dir = SRC_DIR) {
  const r = new CheckResult(
    'C2',
    'no hard-coded currency symbol or price literal in a template',
    'N3 (one fact, one source)',
  );

  const priceValues = allPriceValues();
  const files = walkFiles(dir, TEMPLATE_EXTENSIONS);

  for (const file of files) {
    r.examine();
    const source = readFileSync(file, 'utf8');
    const raw = source.split(/\r?\n/);
    // A comment is a note to a developer, never copy. Explaining why a price
    // must not be typed here requires naming one. See lib/strip.mjs.
    const lines = stripComments(source, file).split(/\r?\n/);

    lines.forEach((line, i) => {
      const where = `${rel(file)}:${i + 1}`;

      // A currency symbol, except JS template-literal interpolation (${...}),
      // which is syntax rather than money.
      for (const m of line.matchAll(/\$(?!\{)/g)) {
        const before = line.slice(0, m.index);
        // Skip $ inside an identifier, e.g. a variable named foo$bar.
        if (/[A-Za-z0-9_]$/.test(before)) continue;
        r.fail(
          where,
          'hard-coded currency symbol in a template.',
          `${raw[i].trim()}\nPrices render from packages.yml through <Price /> or src/lib/facts.ts. There is no case where a template types one.`,
        );
      }

      // A price integer typed as a literal, even without a symbol. "1400" in
      // a template is the same defect as "$1,400" and is easier to miss.
      for (const value of priceValues) {
        const pattern = new RegExp(`(?<![\\d.])${value}(?![\\d.])`, 'g');
        if (pattern.test(line)) {
          r.fail(
            where,
            `the literal ${value} is a price from packages.yml.`,
            `${raw[i].trim()}\nRead it through the facts layer instead: <Price packageId="..." />`,
          );
        }
      }
    });
  }

  return r;
}

/* ========================================================================= */
/* C3 · alt text on every image                                              */
/* ========================================================================= */

export function c3(pages) {
  const r = new CheckResult(
    'C3',
    'every img has non-empty alt unless explicitly decorative',
    '§10 (alt text and captions are content, not an accessibility checkbox)',
  );

  for (const page of pages) {
    for (const img of page.dom.querySelectorAll('img')) {
      r.examine();
      const alt = img.getAttribute('alt');
      const src = img.getAttribute('src') ?? '(no src)';

      if (alt === undefined || alt === null) {
        r.fail(
          `${page.urlPath} → ${src}`,
          'img has no alt attribute at all.',
          '§10: "No image ships without alt text." 10-20 words, concrete nouns, no "photo of".',
        );
        continue;
      }

      // alt="" is legal, and §10 permits it for decorative images while
      // noting "on this site there should be almost none". The empty value
      // has to be deliberate, so it is only accepted with the marker.
      if (alt.trim() === '' && !hasAttr(img, 'data-decorative')) {
        r.fail(
          `${page.urlPath} → ${src}`,
          'img has empty alt and is not marked decorative.',
          'Pass decorative to <Figure /> if it genuinely carries no meaning. Otherwise describe the frame.',
        );
      }
    }
  }

  return r;
}

/* ========================================================================= */
/* C4 · the semantic HTML contract                                           */
/* ========================================================================= */

export function c4(pages) {
  const r = new CheckResult(
    'C4',
    'one h1 per page, no skipped heading levels, main landmark present',
    '§12 (the semantic HTML contract)',
  );

  for (const page of pages) {
    r.examine();

    const h1s = page.dom.querySelectorAll('h1');
    if (h1s.length !== 1) {
      r.fail(
        page.urlPath,
        `${h1s.length} h1 elements. §12 requires exactly one.`,
        'The h1 states the page subject in words a person would use. It is the strongest structural signal on the page.',
      );
    }

    if (page.dom.querySelectorAll('main').length !== 1) {
      r.fail(page.urlPath, 'missing or duplicated main landmark.', '§12: all primary content inside main.');
    }
    for (const landmark of ['header', 'footer', 'nav']) {
      if (page.dom.querySelectorAll(landmark).length === 0) {
        r.fail(page.urlPath, `no ${landmark} landmark.`, '§12: landmarks on every page.');
      }
    }

    // Headings descend without skipping. "No h4 under an h2."
    const headings = page.dom
      .querySelectorAll('h1, h2, h3, h4, h5, h6')
      .map((h) => ({ level: Number(h.tagName.slice(1)), text: normalise(h.text).slice(0, 60) }));

    let previous = 0;
    for (const h of headings) {
      if (previous !== 0 && h.level > previous + 1) {
        r.fail(
          page.urlPath,
          `heading level jumps from h${previous} to h${h.level}.`,
          `at "${h.text}" — §12: "Headings are never chosen for their font size. That is what CSS is for."`,
        );
      }
      previous = h.level;
    }

    // §12: "Every link's text says where it goes. No click here, no read more."
    for (const a of page.dom.querySelectorAll('a')) {
      const label = normalise(a.text) || a.getAttribute('aria-label') || '';
      if (/^(click here|read more|learn more|more|here|this)$/i.test(label.trim())) {
        r.fail(
          page.urlPath,
          `link text "${label}" says nothing about where it goes.`,
          '§12, and the brand voice bans it separately.',
        );
      }
      if (label.trim() === '') {
        r.fail(page.urlPath, 'a link with no accessible text.', '§12, and a screen reader reads it as "link".');
      }
    }
  }

  return r;
}

/* ========================================================================= */
/* C5 · JSON-LD agrees with the page                                         */
/* ========================================================================= */

export function c5(pages) {
  const r = new CheckResult(
    'C5',
    'JSON-LD parses, and every price and name in it matches the rendered page',
    '§13 (structured data generated from the facts layer)',
  );

  for (const page of pages) {
    const blocks = jsonLdBlocks(page);
    if (blocks.length === 0) continue;

    // Every number in the visible text, with thousands separators removed so
    // "$1,400" on the page matches "1400" in the JSON-LD. Without this the
    // check reads "$1,400" as the two numbers 1 and 400 and reports a
    // contradiction that is not there.
    const pageNumbers = new Set(
      (page.text.replace(/(\d)[,  \s](?=\d{3}(?!\d))/g, '$1').match(/\d+/g) ?? []).map(String),
    );

    for (const block of blocks) {
      r.examine();

      if (!block.ok) {
        r.fail(page.urlPath, `JSON-LD does not parse: ${block.error}`, block.raw.slice(0, 200));
        continue;
      }

      const data = block.data;
      if (!data['@context']) {
        r.fail(page.urlPath, 'JSON-LD block has no @context.');
      }
      if (!data['@type'] && !data['@graph']) {
        r.fail(page.urlPath, 'JSON-LD block has neither @type nor @graph.');
      }

      // §13 rule 1: "Schema must never state something the visible page does
      // not. A price in JSON-LD that differs from the price in the HTML is
      // worse than no schema at all — it is a contradiction served to the
      // same crawler in one response."
      walkJsonLd(data, (key, value, path) => {
        if (key === 'price' && (typeof value === 'string' || typeof value === 'number')) {
          const digits = String(value).replace(/[^\d]/g, '');
          if (digits && !pageNumbers.has(digits)) {
            r.fail(
              `${page.urlPath} → ${path}`,
              `JSON-LD states price ${value}, which is not in the visible text of the page.`,
              '§13: a contradiction served to the same crawler in one response.',
            );
          }
        }
        if (key === 'name' && typeof value === 'string' && value === business.name) {
          if (!page.text.includes(business.name)) {
            r.fail(
              `${page.urlPath} → ${path}`,
              `JSON-LD names the business but the visible page does not.`,
            );
          }
        }
      });
    }
  }

  return r;
}

/* ========================================================================= */
/* C6 · no internal 404s, every sitemap URL resolves                         */
/* ========================================================================= */

export function c6(pages) {
  const r = new CheckResult(
    'C6',
    'no internal 404s; every URL in the sitemap resolves to a built page',
    'N5 (URLs are permanent; a dead link is a dead citation)',
  );

  const built = new Set(pages.map((p) => p.urlPath));
  const origin = `https://${business.domains.canonical}`;

  for (const page of pages) {
    for (const a of page.dom.querySelectorAll('a[href]')) {
      const href = a.getAttribute('href');
      if (!href) continue;
      if (/^(https?:|mailto:|tel:|#)/i.test(href)) continue;

      r.examine();
      const target = href.split('#')[0].split('?')[0].replace(/\/$/, '') || '/';

      // A link target is valid if it is a built page, or any other file that
      // actually shipped: the Atom feed, robots.txt, an image, a markdown
      // mirror. Checking only the HTML set would fail on /journal/feed.xml,
      // which exists and is linked on purpose.
      const isBuiltPage = built.has(target);
      const isShippedFile = existsSync(join(DIST_DIR, target.replace(/^\//, '')));

      if (!isBuiltPage && !isShippedFile) {
        r.fail(
          `${page.urlPath} → ${href}`,
          'internal link points at a page that was not built.',
          'N5: a dead link is a dead citation. Retrieval caches hold stale URLs for a long time.',
        );
      }
    }
  }

  // Every URL in the sitemap must resolve.
  const sitemapPath = join(DIST_DIR, 'sitemap-0.xml');
  if (existsSync(sitemapPath)) {
    const xml = readFileSync(sitemapPath, 'utf8');
    for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      r.examine();
      const url = m[1].replace(origin, '').replace(/\/$/, '') || '/';
      if (!built.has(url)) {
        r.fail(`sitemap → ${m[1]}`, 'sitemap lists a URL that was not built.', 'N5, and §14: "no orphans".');
      }
    }
  }

  return r;
}

/* ========================================================================= */
/* C7a · no render-blocking JavaScript on content                            */
/* ========================================================================= */

export function c7a(pages) {
  const r = new CheckResult(
    'C7a',
    'no render-blocking JavaScript, and no content that depends on it',
    '§12, and N1 (GPTBot, ClaudeBot and PerplexityBot do not execute JavaScript)',
  );

  for (const page of pages) {
    r.examine();

    for (const script of page.dom.querySelectorAll('script')) {
      const type = script.getAttribute('type') ?? '';
      // JSON-LD is data, not behaviour. C5 checks it.
      if (type === 'application/ld+json') continue;

      const isDeferred = hasAttr(script, 'defer') || hasAttr(script, 'async') || type === 'module';

      if (!isDeferred) {
        r.fail(
          page.urlPath,
          'render-blocking script in the document.',
          'Astro ships zero JavaScript by default. A blocking script is a deliberate act and needs a reason.',
        );
      }
    }

    // An off-origin stylesheet or font blocks rendering and reaches a third
    // party. Both fonts are self-hosted precisely so this stays empty.
    for (const link of page.dom.querySelectorAll('link[rel="stylesheet"], link[rel="preconnect"]')) {
      const href = link.getAttribute('href') ?? '';
      if (/^https?:\/\//i.test(href)) {
        r.fail(page.urlPath, `off-origin stylesheet or preconnect: ${href}`, 'Render-blocking and off-origin.');
      }
    }

    // N1, stated as a positive: a page whose body has almost no text is a
    // shell, whatever the reason. This is the failure the whole plan exists
    // to prevent: "ClaudeBot fetches the pricing page and finds an empty
    // shell. The prices effectively do not exist."
    if (page.text.length < 200) {
      r.fail(
        page.urlPath,
        `only ${page.text.length} characters of visible text in the built HTML.`,
        'N1: every word of content is in the initial HTML response.',
      );
    }

    // <noscript> carrying content means the content is not in the DOM by
    // default, which is the N1 failure wearing a disguise.
    if (page.dom.querySelectorAll('noscript').some((n) => normalise(n.text).length > 0)) {
      r.fail(page.urlPath, 'content inside <noscript>.', 'N1: it belongs in the document, not in a fallback.');
    }
  }

  return r;
}

/* ========================================================================= */
/* C8 · the banned vocabulary                                                */
/* ========================================================================= */

/**
 * @param {'source'|'dist'} stage
 *   source — scans src/data and every template. Qualified terms can be
 *            waived on a line with an explicit blp-allow marker.
 *   dist   — scans the visible text of built pages, which is what a client
 *            reads. Qualified terms are not evaluated here: the marker lives
 *            in source and does not survive into the HTML, so evaluating
 *            them twice would report the same waived use as a failure.
 */
export function c8(stage, pages = [], dir = null) {
  const terms = bannedVocabulary();
  const hard = terms.filter((t) => !C8_QUALIFIED_TERMS.includes(t));

  const r = new CheckResult(
    stage === 'source' ? 'C8' : 'C8d',
    stage === 'source'
      ? `banned vocabulary in source (${terms.length} closed terms)`
      : `banned vocabulary in rendered text (${hard.length} closed terms)`,
    'brand-guidelines Part 3 · Vocabulary, the single source for closed words',
  );

  r.note(`list parsed from .agents/brand-guidelines.md, never copied into this repo`);

  const matcher = (term) =>
    new RegExp(`(?<![\\w-])${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w-])`, 'gi');

  if (stage === 'dist') {
    for (const page of pages) {
      r.examine();
      for (const term of hard) {
        const m = page.text.match(matcher(term));
        if (m) {
          r.fail(
            page.urlPath,
            `closed word "${term}" is in the rendered text.`,
            'The test for any sentence: could a competitor paste this onto their site unchanged? If yes, it is not finished.',
          );
        }
      }
    }
    return r;
  }

  // Source stage: templates and the data layer, which renders.
  const files = dir
    ? [...walkFiles(dir, ['.yml', '.yaml', ...TEMPLATE_EXTENSIONS])]
    : [
        ...walkFiles(join(ROOT, 'src', 'data'), ['.yml', '.yaml']),
        ...walkFiles(SRC_DIR, TEMPLATE_EXTENSIONS),
      ];

  for (const file of files) {
    r.examine();
    const source = readFileSync(file, 'utf8');
    // The blp-allow marker deliberately lives in a comment, so violations are
    // scanned in the stripped text and markers in the original lines.
    const lines = source.split(/\r?\n/);
    const stripped = stripComments(source, file).split(/\r?\n/);

    stripped.forEach((content, i) => {
      if (!content.trim()) return;

      for (const term of terms) {
        if (!matcher(term).test(content)) continue;

        const qualified = C8_QUALIFIED_TERMS.includes(term);
        if (qualified && hasAllowMarker(lines, i, term, file)) continue;

        r.fail(
          `${rel(file)}:${i + 1}`,
          qualified
            ? `"${term}" is closed in this use and carries no blp-allow marker.`
            : `closed word "${term}".`,
          qualified
            ? `${content.trim()}\nThe guidelines qualify this term rather than closing it outright. If this use is the permitted one, say so:\n  blp-allow: ${term} — why this use is the permitted one`
            : content.trim(),
        );
      }
    });
  }

  return r;
}

/**
 * A blp-allow marker covering this line.
 *
 * In a template the window is the line itself plus the three above it, which
 * is close enough to be unambiguous.
 *
 * In YAML the window is the whole block the line belongs to, because most
 * copy in src/data sits inside a folded scalar (`a: >`) where a `#` is
 * literal text rather than a comment. There is nowhere inside such a block
 * to put a marker, so the search runs up to the start of the current list
 * item or top-level key. A marker on an FAQ entry covers that entry and
 * stops at the next one.
 */
function hasAllowMarker(lines, index, term, file = '') {
  const isYaml = /\.ya?ml$/.test(file);
  let from = Math.max(0, index - 3);

  if (isYaml) {
    from = 0;
    for (let i = index; i >= 0; i -= 1) {
      // A list item (`  - id: ...`) or a top-level key starts a new block.
      if (/^\s*-\s/.test(lines[i]) || /^[A-Za-z_]/.test(lines[i])) {
        from = i;
        break;
      }
    }
    // Markers sit in the comment lines immediately above the block opener.
    while (from > 0 && /^\s*#/.test(lines[from - 1])) from -= 1;
  }

  for (let i = from; i <= index; i += 1) {
    const m = lines[i].match(C8_ALLOW_PATTERN);
    if (m && m[1].trim().toLowerCase() === term.toLowerCase() && m[2].trim().length > 0) {
      return true;
    }
  }
  return false;
}

/* ========================================================================= */
/* C9 · client photographs live under /images/families/                      */
/* ========================================================================= */

export function c9(pages) {
  const r = new CheckResult(
    'C9',
    'every image on a journal or gallery page resolves under /images/families/ unless tagged non-client',
    '§16 (open text, reserved images) — one misfiled directory un-reserves a family’s photographs',
  );

  // §16: "Route by what the image is, never by where it appears."
  const CLIENT_PATH = '/images/families/';

  for (const page of pages) {
    const isGalleryOrJournal = /^\/(work|journal)(\/|$)/.test(page.urlPath);
    if (!isGalleryOrJournal) continue;

    for (const img of page.dom.querySelectorAll('img')) {
      r.examine();
      const src = img.getAttribute('src') ?? '';
      const taggedNonClient =
        img.closest('[data-client-photo="false"]') !== null || hasAttr(img, 'data-non-client');

      if (taggedNonClient) continue;
      if (src.startsWith(CLIENT_PATH)) continue;
      if (/^https?:/i.test(src)) {
        r.fail(`${page.urlPath} → ${src}`, 'off-origin image on a gallery or journal page.');
        continue;
      }

      r.fail(
        `${page.urlPath} → ${src}`,
        `client photograph is not under ${CLIENT_PATH}.`,
        '§16: robots.txt reserves that one path from training crawlers. An image outside it is offered to them. ' +
          'If this is not a client photograph, tag it data-non-client.',
      );
    }
  }

  return r;
}

/* ========================================================================= */
/* C10 · undecided facts render their reason, never an empty string          */
/* ========================================================================= */

/**
 * Signs that a "reason" is a note to a developer rather than copy for a
 * reader. Deliberately narrow: each pattern is something that has no place
 * in a sentence a parent reads, so a false positive is unlikely and a
 * genuine one is always worth fixing.
 */
const INTERNAL_NOTE_TELLS = [
  [/\b\d{4}-\d{2}-\d{2}\b/, 'a decision date'],
  [/\b[a-z-]+\.(md|yml|yaml)\b/i, 'a file reference'],
  [/\bOpen item\b/i, 'a project-tracking phrase'],
  [/\bPart \d+\b/, 'a document section reference'],
  [/\b(pre-development-checklist|packages-and-pricing|brand-guidelines|competitor-analysis)\b/i, 'a document name'],
];

export function c10(
  pages,
  sources = [
    ['turnaround.yml', turnaround],
    ['business.yml', business],
    ['packages.yml', packages],
  ],
) {
  const r = new CheckResult(
    'C10',
    'no fact with status not-published renders as an empty string; each renders its reason',
    'N6 (an undecided fact is published as undecided, with the reason)',
  );

  // Collect every not-published fact and its reason from the facts layer.
  const deferred = [];
  const walk = (node, path, file) => {
    if (!node || typeof node !== 'object') return;
    if (!Array.isArray(node) && node.status === 'not-published') {
      deferred.push({ file, path, reason: String(node.reason ?? '').trim() });
    }
    for (const [k, v] of Object.entries(node)) walk(v, path ? `${path}.${k}` : k, file);
  };
  for (const [file, data] of sources) walk(data, '', file);

  // Half of C10 is checkable without a single page: a not-published fact
  // with a blank reason renders as an empty string wherever it appears.
  for (const fact of deferred) {
    r.examine();
    if (fact.reason === '') {
      r.fail(
        `${fact.file} → ${fact.path}`,
        'status is not-published but the reason is empty.',
        'N6: silence reads as an empty slot, and an empty slot gets filled by a guess or a competitor’s number.',
      );
      continue;
    }

    // A not-published reason RENDERS. So it has to read as copy, not as a
    // note to whoever is building the site.
    //
    // This is not hypothetical: turnaround.reply_to_enquiry carried
    // "Withdrawn 2026-08-24 ... Contact copy says ..." in its reason field,
    // which N6 would have published verbatim onto the site. Internal
    // reasoning belongs in `note:`, which never renders.
    for (const [pattern, what] of INTERNAL_NOTE_TELLS) {
      const hit = fact.reason.match(pattern);
      if (!hit) continue;
      r.fail(
        `${fact.file} → ${fact.path}`,
        `the published reason contains ${what}: "${hit[0]}".`,
        `A not-published reason is rendered to a reader. Move the project note to "note:" and leave a reason that reads as copy.\n${fact.reason.replace(/\s+/g, ' ').slice(0, 120)}`,
      );
    }
  }

  // The other half needs pages: anything rendered with a not-published
  // status must carry non-empty text.
  for (const page of pages) {
    for (const node of page.dom.querySelectorAll('[data-fact-status]')) {
      r.examine();
      const status = node.getAttribute('data-fact-status');
      const factPath = node.getAttribute('data-fact-path') ?? '(unnamed)';
      const rendered = normalise(node.text);

      if (rendered === '') {
        r.fail(
          `${page.urlPath} → ${factPath}`,
          `a fact with status "${status}" rendered as an empty string.`,
          'N6: the reason is the answer. An empty element is the failure this rule exists to prevent.',
        );
      }
    }

    // A deferred fact must actually appear somewhere it is relevant. The
    // FAQ turnaround entry is the case the plan calls out by name.
    if (page.urlPath === '/faq') {
      const galleryReason = String(turnaround?.gallery?.reason ?? '').trim();
      if (galleryReason && !page.text.includes(galleryReason.split('\n')[0].slice(0, 40))) {
        r.fail(
          page.urlPath,
          'the FAQ does not carry the published reason there is no turnaround window.',
          'R9 and N6: "Turnaround is asked constantly and gets an entry anyway." Eval question 7 depends on it.',
        );
      }
    }
  }

  return r;
}

/* ========================================================================= */
/* P2 · no competitor names (project addition)                               */
/* ========================================================================= */

/**
 * Scans source AND, when pages exist, the rendered text.
 *
 * Comments are NOT stripped here, which is the one place this repo scans
 * them. C8 strips comments because explaining why a word is closed requires
 * writing it. A competitor's name has no such need: the reasoning can always
 * be stated without it, and "payment plans are already offered locally" says
 * everything the named version said.
 */
export function p2(dir = SRC_DIR, pages = []) {
  const r = new CheckResult(
    'P2',
    `no competitor names in source or rendered text (${COMPETITOR_NAMES.length} names)`,
    'competitors are never named in this repo; .agents/competitor-analysis.md owns the audit',
  );

  for (const drift of competitorListDrift()) r.note(drift);

  const matcher = (name) =>
    new RegExp(`(?<![\\w-])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w-])`, 'i');

  const files = [
    ...walkFiles(dir, ['.yml', '.yaml', ...TEMPLATE_EXTENSIONS, '.ts', '.css']),
  ];

  for (const file of files) {
    r.examine();
    const lines = readFileSync(file, 'utf8').split(/\r?\n/);
    lines.forEach((line, i) => {
      for (const name of COMPETITOR_NAMES) {
        if (matcher(name).test(line)) {
          r.fail(
            `${rel(file)}:${i + 1}`,
            `names a competitor: "${name}".`,
            `${line.trim()}\nSay the thing without the name. The audit in .agents/competitor-analysis.md owns who they are.`,
          );
        }
      }
    });
  }

  for (const page of pages) {
    r.examine();
    for (const name of COMPETITOR_NAMES) {
      if (matcher(name).test(page.text)) {
        r.fail(page.urlPath, `the rendered page names a competitor: "${name}".`);
      }
    }
  }

  return r;
}

/* ========================================================================= */
/* P1 · palette guard (project addition)                                     */
/* ========================================================================= */

export function p1(dir = SRC_DIR) {
  const r = new CheckResult(
    'P1',
    'no colour outside the seven-colour palette, no gradients, no pure black or white',
    'brand-guidelines Part 2 · Usage rules; CLAUDE.md ("colours outside the palette are a defect")',
  );

  const allowed = new Set(Object.keys(PALETTE).map((h) => h.toLowerCase()));
  const files = [...walkFiles(dir, ['.css', '.astro'])];
  const TOKENS_FILE = 'src/styles/tokens.css';

  for (const file of files) {
    r.examine();
    const relPath = rel(file);
    const source = readFileSync(file, 'utf8');
    const raw = source.split(/\r?\n/);
    // Comments are where the palette rules are explained, and explaining
    // "never use pure white" requires writing the hex value.
    const lines = stripComments(source, file).split(/\r?\n/);

    lines.forEach((line, i) => {
      const where = `${relPath}:${i + 1}`;

      for (const m of line.matchAll(/#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/g)) {
        let hex = `#${m[1]}`.toLowerCase();
        if (hex.length === 4) {
          hex = `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`;
        }

        // tokens.css is where the palette is defined. Everywhere else reads it.
        if (relPath === TOKENS_FILE && allowed.has(hex)) continue;

        if (relPath === TOKENS_FILE) {
          r.fail(where, `${hex} is not one of the seven palette colours.`, raw[i].trim());
        } else {
          r.fail(
            where,
            `raw hex ${hex} outside tokens.css.`,
            `${raw[i].trim()}\nUse a role token: var(--text), var(--surface), var(--accent). The palette is defined once.`,
          );
        }
      }

      // "Never use pure #FFFFFF or #000000 anywhere."
      if (/\b(white|black)\b/.test(line) && /(color|background|fill|stroke|border)/.test(line)) {
        r.fail(
          where,
          'the CSS keyword white or black.',
          `${raw[i].trim()}\nPart 2: pure white "reads clinical and cools skin tones". Use Paper and Bark.`,
        );
      }

      // "Gradients: none. Flat colour only."
      if (/(linear|radial|conic)-gradient/.test(line)) {
        r.fail(where, 'a gradient.', `${raw[i].trim()}\nPart 2 · Usage rules: "Gradients: none. Flat colour only."`);
      }

      // No dark mode. Adding one would require inventing colours.
      if (/prefers-color-scheme/.test(line)) {
        r.fail(
          where,
          'a prefers-color-scheme block.',
          `${raw[i].trim()}\nThere is one palette and it is warm and light. A dark section uses --surface-inverse, which is Bark.`,
        );
      }
    });
  }

  return r;
}

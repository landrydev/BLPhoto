#!/usr/bin/env node
/**
 * MARKDOWN MIRRORS — §14.
 *
 * "Additionally serve a .md twin of each page (/pricing → /pricing.md)
 *  containing the page's content as clean Markdown, and link to it with
 *  <link rel="alternate" type="text/markdown">. Markdown mirrors have a
 *  second, more certain payoff: they are trivially quotable when Brandi
 *  pastes a page into an assistant herself."
 *
 * Tier 3 in the plan's own ranking: "cheap, unproven, worth an afternoon."
 * Which is the right expectation. This is forty lines and it runs after the
 * build, so it costs nothing to keep and nothing to remove.
 *
 * Generated from the BUILT HTML rather than from the source templates, on
 * purpose. The mirror is then guaranteed to say what the page says, which is
 * the same argument §13 makes about JSON-LD: a twin that drifts from its
 * page is worse than no twin, because it is a second answer to the same
 * question. Everything the mirror contains has already passed C1 through C10.
 *
 * Runs between `astro build` and the dist checks. See package.json.
 */

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parse } from 'node-html-parser';
import TurndownService from 'turndown';
import { DIST_DIR, walkFiles, rel, business } from './checks/lib/config.mjs';

const turndown = new TurndownService({
  headingStyle: 'atx',
  bulletListMarker: '-',
  codeBlockStyle: 'fenced',
  emDelimiter: '_',
});

// Tables survive extraction well and are half of R8, so they are worth
// keeping rather than flattening into prose. Turndown drops them by default.
turndown.addRule('table', {
  filter: ['table'],
  replacement: (_content, node) => {
    // getElementsByTagName rather than querySelectorAll: turndown parses with
    // its own minimal DOM, whose NodeList is not spreadable.
    const rows = Array.from(node.getElementsByTagName('tr'));
    if (rows.length === 0) return '';
    const cells = (row) =>
      [...Array.from(row.getElementsByTagName('th')), ...Array.from(row.getElementsByTagName('td'))].map(
        (c) => c.textContent.replace(/\s+/g, ' ').trim().replace(/\|/g, '\\|'),
      );
    const head = cells(rows[0]);
    const body = rows.slice(1).map(cells);
    const line = (c) => `| ${c.join(' | ')} |`;
    return [
      '',
      line(head),
      `| ${head.map(() => '---').join(' | ')} |`,
      ...body.map(line),
      '',
    ].join('\n');
  },
});

const origin = `https://${business.domains.canonical}`;
let written = 0;

for (const file of walkFiles(DIST_DIR, ['.html'], [])) {
  const html = readFileSync(file, 'utf8');
  const dom = parse(html);

  // Only the content. The header, nav and footer repeat on every page and
  // would make every mirror 80% identical, which is the opposite of useful
  // to anything chunking them.
  const main = dom.querySelector('main');
  if (!main) continue;

  for (const node of main.querySelectorAll('script, style')) node.remove();

  const title = dom.querySelector('title')?.textContent?.trim() ?? '';
  const description = dom.querySelector('meta[name="description"]')?.getAttribute('content') ?? '';
  const urlPath = toUrlPath(file);

  const body = turndown
    .turndown(main.innerHTML)
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  // A small header so the mirror is self-describing when pasted somewhere
  // with no other context. R1, applied to the file rather than the passage.
  const markdown = `# ${title}\n\n${description}\n\nSource: ${origin}${urlPath === '/' ? '/' : urlPath}\n\n---\n\n${body}\n`;

  const out = file.replace(/\.html$/, '.md');
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, markdown, 'utf8');
  written += 1;
}

function toUrlPath(file) {
  const r = rel(file).replace(/^dist\//, '');
  if (r === 'index.html') return '/';
  return '/' + r.replace(/\.html$/, '').replace(/\/index$/, '');
}

console.log(`  markdown mirrors: ${written} written`);

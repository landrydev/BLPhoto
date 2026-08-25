#!/usr/bin/env node
/**
 * C7b — Lighthouse accessibility >= 95.
 *
 * Development plan §18, C7: "Lighthouse accessibility >= 95; no render-
 * blocking JS on content". The second half is C7a, which runs natively on
 * every build because it needs nothing but the HTML. This half needs a real
 * browser, so it runs as its own step.
 *
 * §12: "Accessibility and machine-readability are the same work here. A
 * screen reader and a crawler encounter the page identically." That is why
 * an accessibility score is in a machine-readability gate at all.
 *
 * Behaviour when it cannot run: this script EXITS NON-ZERO rather than
 * skipping. A quality gate that quietly disables itself when Chrome is
 * missing is worse than no gate, because the CI log still says green. Set
 * BLP_SKIP_LIGHTHOUSE=1 to opt out deliberately and visibly.
 */

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { DIST_DIR } from './lib/config.mjs';
import { loadPages, distExists } from './lib/pages.mjs';

const THRESHOLD = 95;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
};

async function serveDist() {
  const server = createServer(async (req, res) => {
    const url = (req.url ?? '/').split('?')[0];
    const candidates =
      url === '/' ? ['index.html'] : [url.slice(1), `${url.slice(1)}.html`, join(url.slice(1), 'index.html')];

    for (const candidate of candidates) {
      const file = join(DIST_DIR, candidate);
      try {
        if (!(await stat(file)).isFile()) continue;
        const body = await readFile(file);
        res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' });
        res.end(body);
        return;
      } catch {
        /* try the next candidate */
      }
    }
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('not found');
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { server, port: server.address().port };
}

async function main() {
  if (process.env.BLP_SKIP_LIGHTHOUSE === '1') {
    console.log('  C7b SKIPPED by BLP_SKIP_LIGHTHOUSE=1. This is a deliberate opt-out.');
    process.exit(0);
  }

  if (!distExists()) {
    console.error('  C7b: dist/ does not exist. Run astro build first.');
    process.exit(1);
  }

  const pages = loadPages();
  if (pages.length === 0) {
    console.log('');
    console.log('  C7b  Lighthouse accessibility >= 95');
    console.log('       0 pages built, so there is nothing to audit.');
    console.log('       Reported as SKIP, not PASS. Phase 2 has no pages yet by design.');
    console.log('');
    process.exit(0);
  }

  let lighthouse;
  let chromeLauncher;
  try {
    lighthouse = (await import('lighthouse')).default;
    chromeLauncher = await import('chrome-launcher');
  } catch (error) {
    console.error('  C7b: lighthouse or chrome-launcher failed to load.');
    console.error(`  ${error.message}`);
    process.exit(1);
  }

  const { server, port } = await serveDist();
  let chrome;
  let failures = 0;

  try {
    chrome = await chromeLauncher.launch({ chromeFlags: ['--headless=new', '--no-sandbox'] });

    for (const page of pages) {
      const url = `http://127.0.0.1:${port}${page.urlPath}`;
      const result = await lighthouse(url, {
        port: chrome.port,
        output: 'json',
        logLevel: 'error',
        onlyCategories: ['accessibility'],
      });

      const score = Math.round((result.lhr.categories.accessibility.score ?? 0) * 100);
      const ok = score >= THRESHOLD;
      if (!ok) failures += 1;

      console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${page.urlPath}  accessibility ${score}`);

      // Print the failing audits even on a pass. 95 is the floor, not the
      // target, and a page sitting exactly on it has no margin for the next
      // edit. Knowing what is costing the points is the whole value here.
      const audits = Object.values(result.lhr.audits).filter(
        (a) => a.score !== null && a.score < 1 && a.details?.items?.length,
      );
      for (const audit of audits) {
        console.log(`          ${audit.id}: ${audit.title}`);
        for (const item of audit.details.items.slice(0, 3)) {
          const snippet = item.node?.snippet ?? item.node?.selector ?? '';
          if (snippet) console.log(`            ${String(snippet).slice(0, 110)}`);
        }
      }
    }
  } catch (error) {
    console.error('  C7b: Lighthouse could not run.');
    console.error(`  ${error.message}`);
    console.error('  Install Chrome, or set BLP_SKIP_LIGHTHOUSE=1 to opt out deliberately.');
    failures += 1;
  } finally {
    // chrome-launcher removes its own temp profile on kill, and on Windows
    // that regularly throws EPERM because Chrome has not fully released the
    // directory yet. It is cleanup, not the check. Letting it escape would
    // fail CI on a run whose audits all passed.
    try {
      if (chrome) await chrome.kill();
    } catch (error) {
      console.log(`  (chrome cleanup: ${error.code ?? error.message}. The audit above still stands.)`);
    }
    server.close();
  }

  console.log('');
  process.exit(failures === 0 ? 0 : 1);
}

await main();

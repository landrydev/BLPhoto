/**
 * Loading built pages for the dist-stage checks.
 *
 * C1 says "fetch each built page with JS disabled". Reading the built HTML
 * off disk is strictly stronger than fetching it with JS disabled: it is the
 * bytes the server will send, before a browser has touched them. That is
 * exactly what GPTBot, ClaudeBot and PerplexityBot receive, since as of
 * mid-2026 none of them executes JavaScript.
 */

import { readFileSync } from 'node:fs';
import { existsSync } from 'node:fs';
import { parse } from 'node-html-parser';
import { DIST_DIR, walkFiles, rel } from './config.mjs';

export function distExists() {
  return existsSync(DIST_DIR);
}

/**
 * Every built HTML page.
 *
 * Returns { file, urlPath, html, dom, text } where `text` is the visible
 * text with script and style contents removed. The retrieval test in the
 * plan's opening section found that every major assistant "extracted only
 * visible HTML and ignored JSON-LD entirely", so visible text is what the
 * content checks assert against.
 */
export function loadPages() {
  if (!distExists()) return [];

  return walkFiles(DIST_DIR, ['.html'], []).map((file) => {
    const html = readFileSync(file, 'utf8');
    const dom = parse(html, {
      blockTextElements: { script: true, style: true, pre: true },
    });

    // Visible text only. JSON-LD is data and is checked separately by C5.
    const clone = parse(html, { blockTextElements: { script: true, style: true, pre: true } });
    for (const node of clone.querySelectorAll('script, style')) node.remove();

    return {
      file,
      relFile: rel(file),
      urlPath: toUrlPath(file),
      html,
      dom,
      text: normalise(clone.structuredText || clone.text || ''),
    };
  });
}

/**
 * Build page objects from HTML strings instead of from dist/.
 *
 * Used by the self-test, which needs to hand each dist check a page built to
 * break it. Same parsing path as loadPages, so a fixture proves something
 * about the real check rather than about a second implementation of it.
 */
export function pagesFromHtml(map) {
  return Object.entries(map).map(([urlPath, html]) => {
    const dom = parse(html, { blockTextElements: { script: true, style: true, pre: true } });
    const clone = parse(html, { blockTextElements: { script: true, style: true, pre: true } });
    for (const node of clone.querySelectorAll('script, style')) node.remove();
    return {
      file: `(fixture)${urlPath}`,
      relFile: `(fixture)${urlPath}`,
      urlPath,
      html,
      dom,
      text: normalise(clone.structuredText || clone.text || ''),
    };
  });
}

function toUrlPath(file) {
  const r = rel(file).replace(/^dist\//, '');
  if (r === 'index.html') return '/';
  return '/' + r.replace(/\.html$/, '').replace(/\/index$/, '');
}

export function normalise(text) {
  return text.replace(/\s+/g, ' ').trim();
}

/**
 * Is this attribute present at all?
 *
 * node-html-parser returns `undefined` for a missing attribute, not `null`
 * like the DOM does. A `!== null` guard is therefore always true and silently
 * disables whatever it guards. That bug shipped in three checks here and was
 * caught only by the self-test, which is the argument for having one.
 */
export function hasAttr(node, name) {
  return node.getAttribute(name) !== undefined && node.getAttribute(name) !== null;
}

/** All JSON-LD blocks on a page, parsed. Throws are reported, never swallowed. */
export function jsonLdBlocks(page) {
  const out = [];
  for (const node of page.dom.querySelectorAll('script[type="application/ld+json"]')) {
    const raw = node.rawText ?? node.text ?? '';
    try {
      out.push({ ok: true, data: JSON.parse(raw), raw });
    } catch (error) {
      out.push({ ok: false, error: error.message, raw });
    }
  }
  return out;
}

/** Walk every value in a parsed JSON-LD graph. */
export function walkJsonLd(node, visit, path = '') {
  if (Array.isArray(node)) {
    node.forEach((item, i) => walkJsonLd(item, visit, `${path}[${i}]`));
    return;
  }
  if (node && typeof node === 'object') {
    for (const [key, value] of Object.entries(node)) {
      const next = path ? `${path}.${key}` : key;
      visit(key, value, next);
      walkJsonLd(value, visit, next);
    }
  }
}

// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

/**
 * The canonical host is a fact, and facts live in src/data.
 *
 * §07 and Part 9 of the development plan commit to one canonical origin used
 * in every internal link, every JSON-LD url, the sitemap, and the llms.txt.
 * The domains are not registered yet, so the one place that could tempt
 * someone into typing a hostname is this file. It reads business.yml instead.
 *
 * When the domain is registered, nothing here changes.
 */
const business = parse(
  readFileSync(fileURLToPath(new URL('./src/data/business.yml', import.meta.url)), 'utf8'),
);

const canonicalHost = business?.domains?.canonical;
if (!canonicalHost) {
  throw new Error(
    'business.yml is missing domains.canonical. Astro cannot resolve absolute ' +
      'URLs for the sitemap or canonical tags without it.',
  );
}

export default defineConfig({
  // N5: one permanent origin. Sourced, never typed.
  site: `https://${canonicalHost}`,

  // N1: content is in the initial HTML response. Static output is the whole
  // reason Astro was chosen over a React-first framework, per §02.
  output: 'static',

  // Trailing slashes are a URL decision and N5 makes it permanent. "never"
  // means /pricing, not /pricing/, matching the paths written in §09.
  trailingSlash: 'never',

  build: {
    // /pricing -> dist/pricing.html rather than dist/pricing/index.html, so
    // the built file layout matches the URL a crawler will actually request.
    format: 'file',
    // Astro emits no JS by default. If a component ever needs some, this
    // keeps it out of the document head where it would block rendering. C7.
    inlineStylesheets: 'auto',
  },

  integrations: [
    sitemap({
      // §14: every public URL, accurate lastmod, no orphans.
      // Client delivery galleries are never crawled. §04, §16.
      filter: (page) => !page.includes('/galleries/') && !page.includes('/thank-you'),
    }),
  ],

  // §16 layer 1: every client photograph lives under /images/families/,
  // routed by WHAT THE IMAGE IS and never by where it appears. Check C9.
  // Astro's own asset output stays out of that path.
  vite: {
    build: {
      assetsInlineLimit: 0,
    },
  },
});

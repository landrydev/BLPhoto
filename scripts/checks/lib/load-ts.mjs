/**
 * Load a TypeScript module from a plain .mjs script.
 *
 * Why this exists: the facts layer and its zod schemas are TypeScript,
 * because pages consume them and Astro wants types. The check scripts are
 * plain Node. Without this, verifying "a package cannot be published without
 * a price" from CI would mean a second copy of the schema in JavaScript,
 * which is the N3 defect the schema exists to prevent, aimed at itself.
 *
 * esbuild is already present as an Astro dependency, so this adds nothing to
 * the install. The bundle goes to a temp file and is deleted afterwards.
 */

import { build } from 'esbuild';
import { mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from './config.mjs';

/**
 * The bundle is written to src/.blp-tmp/ rather than the OS temp directory,
 * and the depth matters. facts.ts resolves the data directory relative to its
 * own module URL (`new URL('../data/', import.meta.url)`), so the bundle has
 * to sit one level under src/ for that to still land on src/data. Writing it
 * to a system temp folder would make the facts layer look missing, and would
 * also put it outside the tree Node walks to resolve node_modules.
 */
export async function loadTs(entryPath) {
  const dir = join(ROOT, 'src', '.blp-tmp');
  const outfile = join(dir, 'bundle.mjs');
  mkdirSync(dir, { recursive: true });

  try {
    await build({
      entryPoints: [entryPath],
      outfile,
      bundle: true,
      format: 'esm',
      platform: 'node',
      target: 'node20',
      // Keep node builtins and real dependencies external; only the project's
      // own TypeScript needs transpiling.
      packages: 'external',
      logLevel: 'silent',
    });

    return await import(pathToFileURL(outfile).href + `?t=${Date.now()}`);
  } finally {
    try {
      rmSync(dir, { recursive: true, force: true });
    } catch {
      /* the temp dir is disposable */
    }
  }
}

/**
 * Blank out comments before scanning a file for content defects.
 *
 * Why this exists: C2 and C8 look for things that must not reach a reader.
 * A comment never reaches a reader. It is a note to whoever is building the
 * site, and the reasoning behind avoiding a word very often has to name the
 * word. brand-guidelines.md itself is written that way, and so is this repo.
 *
 * Without this, the checks make the codebase undocumentable: you could not
 * write "never hard-code a price like $1,400 here" in a comment without
 * failing the gate that comment exists to explain.
 *
 * Comments are BLANKED, not removed, so line numbers still point at the
 * right line in the real file.
 *
 * The blp-allow marker deliberately lives in comments, so callers scan the
 * ORIGINAL lines for markers and the STRIPPED lines for violations.
 */

import { extname } from 'node:path';

const SPACES = (n) => ' '.repeat(n);

/** Blank every comment in `source`, preserving line count and offsets. */
export function stripComments(source, file) {
  const ext = extname(file);
  if (ext === '.yml' || ext === '.yaml') return stripHash(source);
  if (ext === '.css') return stripBlock(source, false);
  if (ext === '.astro') return stripAstro(source);
  if (ext === '.md' || ext === '.mdx') return stripHtmlComments(source);
  if (ext === '.html') return stripHtmlComments(source);
  return source;
}

/** YAML: # to end of line, unless inside a quoted scalar. */
function stripHash(source) {
  return source
    .split('\n')
    .map((line) => {
      let inSingle = false;
      let inDouble = false;
      for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (ch === "'" && !inDouble) inSingle = !inSingle;
        else if (ch === '"' && !inSingle) inDouble = !inDouble;
        else if (ch === '#' && !inSingle && !inDouble) {
          // A # only starts a comment at the start of a line or after space.
          if (i === 0 || /\s/.test(line[i - 1])) {
            return line.slice(0, i) + SPACES(line.length - i);
          }
        }
      }
      return line;
    })
    .join('\n');
}

/** Block and line comments, tracked across lines. */
function stripBlock(source, allowLineComments = true) {
  let out = '';
  let inBlock = false;
  let inLine = false;
  let inString = null;

  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    const next = source[i + 1];

    if (ch === '\n') {
      inLine = false;
      inString = null;
      out += ch;
      continue;
    }

    if (inBlock) {
      if (ch === '*' && next === '/') {
        inBlock = false;
        out += '  ';
        i += 1;
      } else {
        out += ' ';
      }
      continue;
    }

    if (inLine) {
      out += ' ';
      continue;
    }

    if (inString) {
      if (ch === '\\') {
        out += source.slice(i, i + 2);
        i += 1;
        continue;
      }
      if (ch === inString) inString = null;
      out += ch;
      continue;
    }

    if (ch === '"' || ch === "'" || ch === '`') {
      inString = ch;
      out += ch;
      continue;
    }

    if (ch === '/' && next === '*') {
      inBlock = true;
      out += '  ';
      i += 1;
      continue;
    }

    if (allowLineComments && ch === '/' && next === '/') {
      inLine = true;
      out += '  ';
      i += 1;
      continue;
    }

    out += ch;
  }

  return out;
}

/** HTML comments, tracked across lines. */
function stripHtmlComments(source) {
  let out = '';
  let inComment = false;

  for (let i = 0; i < source.length; i += 1) {
    if (source[i] === '\n') {
      out += '\n';
      continue;
    }
    if (!inComment && source.startsWith('<!--', i)) {
      inComment = true;
      out += '    ';
      i += 3;
      continue;
    }
    if (inComment && source.startsWith('-->', i)) {
      inComment = false;
      out += '   ';
      i += 2;
      continue;
    }
    out += inComment ? ' ' : source[i];
  }

  return out;
}

/**
 * Astro: JS comments in the frontmatter and in every expression, plus HTML
 * comments in the template. Astro also supports {/* ... *\/} in markup,
 * which the JS pass already handles because it is a JS block comment.
 */
function stripAstro(source) {
  return stripHtmlComments(stripBlock(source, true));
}

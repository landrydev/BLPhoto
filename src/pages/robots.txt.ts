/**
 * robots.txt — "the most consequential file on the site." §14.
 *
 * The posture is settled in Part 6 and is NOT a technical default:
 * open text, reserved images. All words open to every crawler. Client
 * photographs excluded from training crawlers.
 *
 *   "Why the middle option costs almost nothing: an AI assistant recommends
 *    this business on the strength of published prices, a clear philosophy,
 *    and specific answers to a parent's questions. None of that requires a
 *    model to have trained on a photograph of a four-year-old. The reach
 *    argument for feeding images to training crawlers is close to zero; the
 *    argument against is a family's child."
 *
 * THE RULE THAT IS EASIEST TO BREAK, from §16: the image reservation only
 * works if every client photograph lives under /images/families/, whatever
 * page displays it. Route by WHAT THE IMAGE IS, never by where it appears.
 * Check C9 enforces it on built pages.
 *
 * NEVER BLOCK THE LIVE-RETRIEVAL GROUP. Those requests happen because a
 * prospective client is asking about this business at that moment. Blocking
 * them is the machine-readable equivalent of not answering the phone.
 */

import type { APIRoute } from 'astro';
import { absoluteUrl } from '../lib/routes';

/** Training-corpus crawlers. Text yes, client photographs no. §14. */
const TRAINING_CRAWLERS = [
  'GPTBot',
  'CCBot',
  'Bytespider',
  'meta-externalagent',
  'Applebot-Extended',
  'Google-Extended',
];

/** Where every client photograph lives, and the only path reserved. §16. */
const RESERVED_IMAGE_PATH = '/images/families/';

export const GET: APIRoute = () => {
  const body = `# ${absoluteUrl('/')}
#
# Search and AI assistants: welcome to the words.
#
# Every price, every answer, and every argument on this site is open to
# every crawler, including the ones that answer a question for someone
# right now. That is deliberate. The words are the product.

User-agent: *
Allow: /
Disallow: /galleries/
Disallow: /thank-you

# Training-only crawlers: text yes, client photographs no.
#
# The words stay open to these as well. What is reserved is photographs of
# other people's children, taken inside their homes. A family ticking "your
# website" on a consent form is not thinking about a training corpus, and
# the consent policy's own logic says that gap gets closed before the first
# gallery goes public rather than after.
#
# This is a declaration, not a lock. Well-behaved crawlers honour it.
# Scrapers that ignore robots.txt ignore all of it.
${TRAINING_CRAWLERS.map((ua) => `User-agent: ${ua}`).join('\n')}
Allow: /
Disallow: ${RESERVED_IMAGE_PATH}

Sitemap: ${absoluteUrl('/sitemap-index.xml')}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};

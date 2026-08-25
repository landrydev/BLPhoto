/**
 * Content collections.
 *
 * §11: the journal is "the strongest AI-readability asset available to this
 * business, and the one most likely to be abandoned. Both halves of that
 * sentence need planning for."
 *
 * The schema below is the planning half. A post cannot be published without
 * a standfirst, because the index renders "full post titles plus a
 * one-sentence standfirst each, as text", and without one the index degrades
 * into a list of links.
 */

import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const journal = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/journal' }),
  schema: z.object({
    /** Written as the question a parent actually asks. R3. */
    title: z.string().trim().min(1),

    /**
     * One sentence, for the index and for the feed. Required: §11 says the
     * index carries "full post titles plus a one-sentence standfirst each,
     * as text. Not a grid of images with titles on hover."
     */
    standfirst: z.string().trim().min(1),

    /**
     * §11: "Dates stay honest. If the cadence lapses, the fix is to publish,
     * or to stop displaying dates, never to backdate or quietly restamp.
     * The brand cannot run a transparency argument on the pricing page and
     * fudge timestamps on the journal."
     */
    datePublished: z.coerce.date(),
    dateModified: z.coerce.date().optional(),

    /**
     * §11's four types. Recorded so a run of six "the record" posts and no
     * answers is visible rather than something noticed a year later.
     */
    type: z.enum(['an answer', 'the argument', 'a session', 'the record']),

    /**
     * §11: "Every post is linked from at least one static page. A post
     * reachable only from the index is half-invisible."
     */
    linkedFrom: z.array(z.string().startsWith('/')).min(1),

    draft: z.boolean().default(false),
  }),
});

export const collections = { journal };

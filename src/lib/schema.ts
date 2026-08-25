/**
 * SCHEMA — the shape of the facts layer, and the invariants that fail a build.
 *
 * Development plan §06 names three build-failing conditions:
 *   "The build fails if a package has no price, if inclusions differ between
 *    packages (they must be identical per the guidelines), or if a
 *    hard-coded dollar sign appears anywhere in a template."
 *
 * The first two are enforced here, at load. The third is check C2, which runs
 * against source before Astro is invoked at all.
 *
 * Schemas are permissive about EXTRA keys and strict about REQUIRED ones.
 * src/data is written by a person and carries a lot of prose and reasoning
 * that no template consumes; rejecting a file for holding a useful note would
 * push facts back out into templates, which is the failure N3 exists to stop.
 */

import { z } from 'zod';
import { UNDECIDED_STATUSES } from './undecided.js';

/* ------------------------------------------------------------------------ */
/* N6 — the undecided node                                                    */
/* ------------------------------------------------------------------------ */

/**
 * An undecided fact. The reason is REQUIRED and must be non-empty: N6 is
 * violated by silence, and an empty reason renders as silence.
 */
export const undecidedSchema = z
  .object({
    status: z.enum(UNDECIDED_STATUSES),
    /**
     * WHY THIS FACT IS UNDECIDED. On a not-published fact this RENDERS, so it
     * is client-facing copy in Brandi's voice. Never a project note.
     */
    reason: z
      .string()
      .trim()
      .min(1, 'N6: an undecided fact must publish the reason it is undecided'),
    /**
     * Internal reasoning. NEVER rendered, on any surface.
     *
     * Exists because `reason` was doing two jobs. Most undecided nodes in
     * src/data carry a note to whoever is building the site: a decision date,
     * a document cross-reference, once a competitor's name. On an internal
     * status that is harmless, because nothing renders it. On a
     * not-published fact it is a live hazard, since the whole point of N6 is
     * that the reason reaches the reader. Put the project note here and keep
     * `reason` publishable.
     */
    note: z.string().trim().min(1).optional(),
    value: z.string().trim().min(1).optional(),
  })
  .passthrough();

/** A fact that is either settled or an undecided node. */
export const factOf = <T extends z.ZodTypeAny>(inner: T) => z.union([undecidedSchema, inner]);

/* ------------------------------------------------------------------------ */
/* business.yml                                                               */
/* ------------------------------------------------------------------------ */

export const businessSchema = z
  .object({
    name: z.string().trim().min(1),
    descriptor: z.string().trim().min(1),
    short_description: z.string().trim().min(1),
    directory_description: z.string().trim().min(1),
    legal_name: factOf(z.string()),

    photographer: z
      .object({
        name: z.string().trim().min(1),
      })
      .passthrough(),

    contact: z
      .object({
        email: factOf(z.string()),
        phone: factOf(z.string()),
      })
      .passthrough(),

    // §07: one canonical origin, in every internal link, every JSON-LD url,
    // the sitemap, the llms.txt, and the Google Business Profile.
    domains: z
      .object({
        canonical: z.string().trim().min(1),
        redirect_301: z.string().trim().min(1),
        status: z.string().optional(),
        reason: z.string().optional(),
      })
      .passthrough(),

    service_area: z
      .object({
        primary: z.string().trim().min(1),
        communities: z.array(z.string().trim().min(1)).min(1),
        includes_acreages: z.boolean().optional(),
        travel: z.record(z.unknown()).optional(),
      })
      .passthrough(),

    session_location: z.string().trim().min(1),
    hours: factOf(z.string()),
    platforms: z.record(z.unknown()).optional(),
    socials: z.record(z.unknown()).optional(),
    capacity: z.record(z.unknown()).optional(),
  })
  .passthrough();

export type Business = z.infer<typeof businessSchema>;

/* ------------------------------------------------------------------------ */
/* inclusions.yml                                                             */
/* ------------------------------------------------------------------------ */

export const inclusionSchema = z
  .object({
    id: z.string().trim().min(1),
    label: z.string().trim().min(1),
    detail: z.string().trim().min(1),
  })
  .passthrough();

export const inclusionsFileSchema = z
  .object({
    // The constant list under every package. R8 renders it as prose and table.
    standard: z.array(inclusionSchema).min(1),
    // Sold separately, published in advance rather than sprung at delivery.
    separate: z.array(inclusionSchema).default([]),
    // Commitments, not omissions.
    never: z.array(z.string().trim().min(1)).default([]),
  })
  .passthrough();

export type Inclusion = z.infer<typeof inclusionSchema>;

/* ------------------------------------------------------------------------ */
/* packages.yml                                                               */
/* ------------------------------------------------------------------------ */

/** A whole-dollar price. Fails the build if absent, zero, or fractional. */
const priceCad = z
  .number()
  .int('prices are whole dollars')
  .positive('a package price must be a real number, not a placeholder');

export const packageSchema = z
  .object({
    id: z.string().trim().min(1),
    name: z.string().trim().min(1),
    span: z.string().trim().min(1),
    sessions: z.number().int().positive(),
    scope: z.string().trim().min(1),
    role: z.string().trim().min(1).optional(),

    // §06: "a package cannot be published without a price".
    price_cad: priceCad,
    price_per_session_cad: priceCad,
    extra_book_copy_cad: priceCad,

    // Every package points at the same named list in inclusions.yml.
    // A per-package literal list is rejected: the guidelines require the
    // inclusions to be identical under every package, and the only way to
    // guarantee that is for there to be one list.
    inclusions: z.literal('standard'),

    anchor: z.boolean().optional(),
    duration_hours: z.number().optional(),
    duration_label: z.string().optional(),
    duration_is_approximate: z.boolean().optional(),
    session_spacing: z.string().optional(),
    calendar_locked: z.boolean().optional(),
    book: z
      .object({
        images: z.tuple([z.number(), z.number()]),
        pages: z.tuple([z.number(), z.number()]),
      })
      .passthrough()
      .optional(),
  })
  .passthrough();

export const packagesFileSchema = z
  .object({
    currency: z.literal('CAD'),
    prices_include_gst: z.boolean(),
    packages: z.array(packageSchema).min(1),

    // The newborn doorway. Explicitly NOT a fourth package: it is `a year`
    // entered at birth, and it must never render as a fourth card.
    doorway: z
      .object({
        id: z.string().trim().min(1),
        name: z.string().trim().min(1),
        same_product_as: z.string().trim().min(1),
        page: z.string().trim().startsWith('/'),
        price_cad: priceCad,
        description: z.string().trim().min(1),
      })
      .passthrough(),

    book_format: z.record(z.unknown()).optional(),
    reconciliation: z.record(z.unknown()).optional(),
    rebooking: z.record(z.unknown()).optional(),
    payment: z.record(z.unknown()).optional(),
    price_increase: z.record(z.unknown()).optional(),
  })
  .passthrough()
  .superRefine((file, ctx) => {
    // Exactly one anchor. §06 and the pricing brief both present the middle
    // rung as the obvious one; two anchors or none is a content bug.
    const anchors = file.packages.filter((p) => p.anchor === true);
    if (anchors.length !== 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['packages'],
        message: `exactly one package must carry anchor: true, found ${anchors.length}`,
      });
    }

    // Ids are used in URLs and JSON-LD. Duplicates would silently collide.
    const ids = file.packages.map((p) => p.id);
    const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
    if (dupes.length > 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['packages'],
        message: `duplicate package id(s): ${[...new Set(dupes)].join(', ')}`,
      });
    }

    // The doorway is the same product as one of the packages, at the same
    // price, by definition. If those drift, the site states two prices for
    // one thing, which is the exact N3 failure the facts layer exists to stop.
    const twin = file.packages.find((p) => p.id === file.doorway.same_product_as);
    if (!twin) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['doorway', 'same_product_as'],
        message: `doorway points at "${file.doorway.same_product_as}", which is not a package id`,
      });
    } else if (twin.price_cad !== file.doorway.price_cad) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['doorway', 'price_cad'],
        message:
          `the doorway "${file.doorway.name}" is the same product as "${twin.name}" ` +
          `but carries a different price (${file.doorway.price_cad} vs ${twin.price_cad})`,
      });
    }
  });

export type Package = z.infer<typeof packageSchema>;

/* ------------------------------------------------------------------------ */
/* turnaround.yml                                                             */
/* ------------------------------------------------------------------------ */

/**
 * Every window here is deliberately unpublished. The schema requires the
 * undecided shape rather than allowing it: publishing a turnaround window is
 * a decision Brandi has to make in the data file, and changing the shape here
 * should be a visible act, not a side effect of someone typing a number.
 */
export const turnaroundFileSchema = z
  .object({
    gallery: undecidedSchema,
    book: undecidedSchema,
    reply_to_enquiry: undecidedSchema,
  })
  .passthrough();

/* ------------------------------------------------------------------------ */
/* faq.yml                                                                    */
/* ------------------------------------------------------------------------ */

export const faqEntrySchema = z
  .object({
    id: z.string().trim().min(1),
    q: z.string().trim().min(1),
    // Either the answer is written here, or it is sourced from another file.
    // R9 forbids an entry with neither: the question still gets an entry even
    // when the honest answer is that the fact is not published yet.
    a: z.string().trim().min(1).optional(),
    a_from: z.string().trim().min(1).optional(),
    renders_prices_from: z.string().optional(),
    links_to: z.string().optional(),
  })
  .passthrough()
  .refine((e) => Boolean(e.a) || Boolean(e.a_from), {
    message: 'R9/N6: an FAQ entry needs an answer, or a_from pointing at one',
    path: ['a'],
  });

export const faqFileSchema = z
  .object({
    // R9: "Ten to fifteen entries, each a genuine question."
    faqs: z.array(faqEntrySchema).min(1),
  })
  .passthrough();

export type FaqEntry = z.infer<typeof faqEntrySchema>;

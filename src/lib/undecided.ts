/**
 * N6 — a fact that is not decided is published as undecided, WITH the reason.
 *
 * From the development plan §06:
 *   "Silence does not read as 'unknown'; it reads as an empty slot, and an
 *    empty slot gets filled by a model's guess or a competitor's number.
 *    An explicit 'not published yet, and here is why' is a retrievable,
 *    correct, on-brand answer."
 *
 * Every undecided fact in src/data carries { status, reason }. This module is
 * the only sanctioned way to read one. It throws rather than returning an
 * empty string, so a missing reason fails the build instead of shipping a
 * blank space. Check C10 catches anything that gets past it in the output.
 */

/**
 * Statuses in use across src/data. There are 14 undecided nodes and the
 * status value splits them into two groups that behave differently.
 *
 * PUBLISHED — the absence is itself a published fact, and the reason is
 * written as client-facing copy in Brandi's voice. Anywhere the fact would
 * render, the reason renders instead. This is N6's headline case and the
 * only group C10 polices.
 *
 * INTERNAL — the fact is a project open item. The reason is a note to
 * whoever is building the site: dates, document cross-references, a
 * competitor's name. Rendering one of these verbatim would ship internal
 * notes to a client. The topic is simply absent from the page until the
 * fact is decided, which is correct: a site does not owe the public an
 * explanation of why its own phone number is not chosen yet.
 *
 * The split is not arbitrary. It follows the status values Phase 1 already
 * assigned, and it is exactly the boundary C10 draws in the plan §18:
 * "No fact with status: not-published renders as an empty string anywhere."
 */
export const PUBLISHED_STATUSES = [
  'not-published', // turnaround.yml — a deliberate editorial decision, in her voice
] as const;

export const INTERNAL_STATUSES = [
  'not-decided', // business.yml, packages.yml — genuinely not settled yet
  'pending-setup', // business.yml — decided, but not provisioned yet
  'unregistered', // business.yml domains — decided, not yet bought
] as const;

export const UNDECIDED_STATUSES = [...PUBLISHED_STATUSES, ...INTERNAL_STATUSES] as const;

export type UndecidedStatus = (typeof UNDECIDED_STATUSES)[number];

/**
 * Is this fact's absence something the site publishes, with its reason?
 *
 * Use it to decide whether a page renders the reason or stays silent on the
 * topic. Getting this backwards is a brand failure in both directions: a
 * silent turnaround invites a model to guess a competitor's number, and a
 * published deposit note tells a client which document the decision is
 * pending in.
 */
export function isPublishedAbsence(fact: Undecided): boolean {
  return (PUBLISHED_STATUSES as readonly string[]).includes(fact.status);
}

export interface Undecided {
  status: UndecidedStatus;
  reason: string;
  /** Some facts are decided but not yet live, and carry a value anyway. */
  value?: string;
}

/** A fact that may be a settled value or an undecided node. */
export type Fact<T> = T | Undecided;

export function isUndecided<T>(fact: Fact<T>): fact is Undecided {
  return (
    typeof fact === 'object' &&
    fact !== null &&
    'status' in fact &&
    (UNDECIDED_STATUSES as readonly string[]).includes((fact as Undecided).status)
  );
}

/**
 * The published sentence for an undecided fact.
 *
 * Throws on an empty reason. That is the point: N6 is violated by silence,
 * and silence is exactly what an empty string produces on the page.
 */
export function reasonFor(fact: Undecided, factPath: string): string {
  const reason = (fact.reason ?? '').trim();
  if (reason === '') {
    throw new Error(
      `N6 violation: "${factPath}" has status "${fact.status}" but no reason. ` +
        `An undecided fact must publish why it is undecided. ` +
        `Add a reason in src/data, or decide the fact.`,
    );
  }
  return reason;
}

/**
 * Resolve a fact to the string a page should render.
 *
 * A settled fact renders itself. An undecided fact renders its reason.
 * Neither renders an empty string, and there is no third branch that could.
 *
 * @param factPath dotted path into the data layer, used in error messages
 *                 and by C10 when it reports which fact rendered blank
 */
export function render<T extends string | number>(fact: Fact<T>, factPath: string): string {
  if (isUndecided(fact)) {
    if (typeof fact.value === 'string' && fact.value.trim() !== '') {
      return fact.value;
    }
    return reasonFor(fact, factPath);
  }
  const out = String(fact).trim();
  if (out === '') {
    throw new Error(
      `N6 violation: "${factPath}" resolved to an empty string. ` +
        `Give it a value, or give it a status and a reason.`,
    );
  }
  return out;
}

/**
 * Does this fact have a usable value right now?
 *
 * Use it to choose which sentence to write, never to decide whether to render
 * anything at all. Omitting the topic is the failure N6 exists to prevent.
 */
export function hasValue<T>(fact: Fact<T>): boolean {
  if (!isUndecided(fact)) return fact !== undefined && fact !== null;
  return typeof fact.value === 'string' && fact.value.trim() !== '';
}

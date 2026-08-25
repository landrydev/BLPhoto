/**
 * MONEY — the only place in this codebase that produces a currency symbol.
 *
 * Rule N3: one fact, one source. Check C2 fails the build on a hard-coded
 * currency symbol or a hard-coded price integer in any template.
 *
 * Note what this file does NOT contain: a currency symbol. The symbol comes
 * out of Intl.NumberFormat, derived from the currency code in packages.yml.
 * That is deliberate. If the symbol were written here as a string literal,
 * C2 would need an exception for this file, and an exception is a hole that
 * grows. There is no exception, because there is nothing to except.
 */

/** The currency code is a fact, and it lives in packages.yml. */
export type CurrencyCode = 'CAD';

/**
 * Format a whole-dollar amount for display.
 *
 * Prices in packages.yml are whole dollars, so fractional digits are
 * suppressed. Part 2 of the brand guidelines wants plain-spoken money:
 * "An Afternoon, $X. Everything included." Not "$1,400.00".
 */
export function formatPrice(amount: number, currency: CurrencyCode = 'CAD'): string {
  if (!Number.isFinite(amount)) {
    throw new Error(`formatPrice received a non-finite amount: ${String(amount)}`);
  }
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(amount);
}

/**
 * The numeric value for JSON-LD, which wants a bare number as a string and
 * carries the currency separately in priceCurrency.
 *
 * Development plan §13, rule 1: "Schema must never state something the
 * visible page does not." Both surfaces read the same integer from
 * packages.yml, so they cannot disagree. C5 verifies it on the built page.
 */
export function schemaPrice(amount: number): string {
  return String(amount);
}

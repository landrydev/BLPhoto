/**
 * Reporting for the C1-C10 gates.
 *
 * Two design decisions worth stating, because both are easy to get wrong in
 * a way that makes a check suite worthless:
 *
 * 1. A check that examined nothing reports SKIP, never PASS.
 *    With zero pages built, every dist check has nothing to look at. If
 *    those printed PASS the suite would report a perfect score while
 *    guaranteeing nothing, and the first person to read that output would
 *    reasonably conclude the gates work.
 *
 * 2. Every failure prints the rule it enforces and the file:line it found.
 *    A gate that says "C2 failed" teaches nobody anything. A gate that says
 *    "N3: one fact, one source" alongside the line is a rule that survives
 *    the person who wrote it.
 */

const SYMBOL = { pass: 'PASS', fail: 'FAIL', skip: 'SKIP' };

export class CheckResult {
  constructor(id, title, enforces) {
    this.id = id;
    this.title = title;
    this.enforces = enforces;
    this.failures = [];
    this.examined = 0;
    this.notes = [];
  }

  /** Record one violation. `where` is file:line or a URL path. */
  fail(where, message, detail = null) {
    this.failures.push({ where, message, detail });
    return this;
  }

  /** Something worth printing that is not a failure. */
  note(message) {
    this.notes.push(message);
    return this;
  }

  /** Count what the check actually looked at. Drives PASS vs SKIP. */
  examine(count = 1) {
    this.examined += count;
    return this;
  }

  get status() {
    if (this.failures.length > 0) return 'fail';
    if (this.examined === 0) return 'skip';
    return 'pass';
  }
}

export function printResult(result) {
  const status = result.status;
  const head = `  ${SYMBOL[status].padEnd(4)}  ${result.id.padEnd(4)} ${result.title}`;
  console.log(head);
  console.log(`        enforces: ${result.enforces}`);

  if (status === 'skip') {
    console.log(`        nothing to examine yet (0 items). Not counted as a pass.`);
  } else {
    console.log(`        examined: ${result.examined}`);
  }

  for (const note of result.notes) {
    console.log(`        note: ${note}`);
  }

  for (const f of result.failures) {
    console.log(`        ${f.where}`);
    console.log(`          ${f.message}`);
    if (f.detail) {
      for (const line of String(f.detail).split('\n')) {
        console.log(`            ${line}`);
      }
    }
  }
  console.log('');
}

export function printSummary(results, stage) {
  const failed = results.filter((r) => r.status === 'fail');
  const skipped = results.filter((r) => r.status === 'skip');
  const passed = results.filter((r) => r.status === 'pass');

  console.log('  ' + '-'.repeat(66));
  console.log(
    `  ${stage}: ${passed.length} passed, ${failed.length} failed, ${skipped.length} skipped (nothing to examine)`,
  );

  if (skipped.length > 0) {
    console.log(`  skipped: ${skipped.map((r) => r.id).join(', ')}`);
  }

  if (failed.length > 0) {
    console.log('');
    console.log('  BUILD BLOCKED. ' + failed.map((r) => r.id).join(', ') + ' failed.');
    const total = failed.reduce((n, r) => n + r.failures.length, 0);
    console.log(`  ${total} violation${total === 1 ? '' : 's'}.`);
  }
  console.log('');

  return failed.length === 0;
}

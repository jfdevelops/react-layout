import { spawnSync } from 'node:child_process';

/**
 * Upper bound on type instantiations for checking this package's source and
 * tests. Raise it deliberately, in the same change that needs the headroom.
 */
// Includes implicit children contracts, schema regressions, render benchmark consumer types,
// resource renderer inference, segment completion / wildcard factory consumer types,
// conditional descendant selectors, display-name mappings, and typed segment consumer tests.
// Schema accessors, include-all inference, chained derivation, and their consumer
// regression tests, including state aliases and display-name inference, measure
// roughly 5.9 million instantiations after avoiding redundant
// shared-contract expansion and metadata traversal. Staged definition builders,
// plain/shell context contracts, and their runtime/consumer fixtures measure
// roughly 6.15 million instantiations. Error state and page config consumer
// fixtures bring that to roughly 6.3 million. Retain roughly 2% headroom.
const instantiationBudget = 6_400_000;

const result = spawnSync('tsc --noEmit --extendedDiagnostics', {
  encoding: 'utf8',
  shell: true,
});
const output = `${result.stdout}${result.stderr}`;

if (result.status !== 0) {
  process.stderr.write(output);
  process.exit(result.status ?? 1);
}

const match = /^Instantiations:\s+(\d+)/m.exec(output);

if (!match) {
  process.stderr.write(output);
  throw new Error('tsc did not report an instantiation count.');
}

const instantiations = Number(match[1]);
const summary = `${instantiations.toLocaleString('en')} of ${instantiationBudget.toLocaleString('en')} type instantiations`;

if (instantiations > instantiationBudget) {
  throw new Error(`Type-check budget exceeded: ${summary}.`);
}

process.stdout.write(`Type-check budget ok: ${summary}.\n`);

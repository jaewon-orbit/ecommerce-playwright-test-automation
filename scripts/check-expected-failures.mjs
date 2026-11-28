// Compares the failed tests in a Playwright JSON report with a list of
// expected failures (one test case ID per line, # starts a comment).
// Exits with 1 when a test fails that is not on the list, or when a test
// on the list does not fail.
//
// Usage: node scripts/check-expected-failures.mjs <results.json> <expected-failures.txt>
import fs from 'node:fs';

const [resultsPath, expectedPath] = process.argv.slice(2);
if (!resultsPath || !expectedPath) {
  console.error('Usage: node scripts/check-expected-failures.mjs <results.json> <expected-failures.txt>');
  process.exit(2);
}

const expected = new Map();
for (const line of fs.readFileSync(expectedPath, 'utf8').split('\n')) {
  const text = line.trim();
  if (!text || text.startsWith('#')) continue;
  const [id, ...note] = text.split(/\s+/);
  expected.set(id, note.join(' '));
}

const data = JSON.parse(fs.readFileSync(resultsPath, 'utf8'));
const failed = new Set();
const flaky = [];
let total = 0;
const walk = (suite) => {
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests ?? []) {
      total++;
      const id = spec.title.split(' ')[0];
      if (test.status === 'unexpected') failed.add(id);
      if (test.status === 'flaky') flaky.push(id);
    }
  }
  for (const child of suite.suites ?? []) walk(child);
};
(data.suites ?? []).forEach(walk);

const failedNotExpected = [...failed].filter((id) => !expected.has(id)).sort();
const expectedNotFailed = [...expected.keys()].filter((id) => !failed.has(id)).sort();
const ok = failedNotExpected.length === 0 && expectedNotFailed.length === 0;

const lines = [
  `Tests: ${total}. Failed: ${failed.size}. Expected failures: ${expected.size}.`,
  `Failed but not expected: ${failedNotExpected.join(', ') || 'none'}`,
  `Expected to fail but did not: ${expectedNotFailed.join(', ') || 'none'}`,
  `Flaky: ${flaky.sort().join(', ') || 'none'}`,
  ok ? 'Result: the failures match the expected list' : 'Result: the failures DO NOT match the expected list',
];
console.log(lines.join('\n'));
if (process.env.GITHUB_STEP_SUMMARY) {
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `\n${lines.map((l) => `- ${l}`).join('\n')}\n`);
}
process.exit(ok ? 0 : 1);

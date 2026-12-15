const test = require('node:test');
const assert = require('node:assert');
const { lint, report, SECTIONS } = require('./engine.js');
const rules = (t) => lint(t).findings.map((f) => f.rule);

const GOOD = `Problem: 38% of new admins call support in week one.
Target user: admins at companies with 50 to 500 staff.
Success metrics
Cut week-one support calls from 38% to 20% by June.
Non-goals: billing settings.
Risks: the checklist is skipped. Mitigation: show it again on day 3.
Rollout: beta with 20 accounts behind a feature flag.
Open questions: who owns the checklist copy? Dana decides by 4 May.`;

test('a specific PRD scores 100', () => {
  const r = lint(GOOD);
  assert.deepStrictEqual(r.findings, []);
  assert.deepStrictEqual(r.missing, []);
  assert.strictEqual(r.score, 100);
});
test('empty text has no score and no findings', () => {
  const r = lint('');
  assert.strictEqual(r.score, null);
  assert.strictEqual(r.missing.length, 0);
});
test('positions point at the exact words', () => {
  const t = 'The page must be intuitive and seamless.';
  for (const f of lint(t).findings) assert.strictEqual(t.slice(f.start, f.end), f.found);
  assert.strictEqual(lint(t).findings.length, 2);
});
test('matches whole words only', () => {
  assert.deepStrictEqual(rules('Breakfast is served. Set up a breakfast menu and fetch it.'), []);
});
test('"improve" is fine when the line has a number', () => {
  assert.deepStrictEqual(rules('Improve activation from 40% to 55%.'), []);
  assert.deepStrictEqual(rules('Improve activation.'), ['vague']);
});
test('an assumption with evidence in the same sentence passes', () => {
  assert.deepStrictEqual(rules('Users want exports: 14 of 20 interviews raised it.'), []);
  assert.deepStrictEqual(rules('Users want exports.'), ['assumption']);
  assert.deepStrictEqual(rules('Agents close 40 tickets a day. Users want exports.'), ['assumption']);
});
test('goals with no number are flagged, non-goals are not', () => {
  assert.ok(rules('# Goals\n- Make admins happier').includes('no-number'));
  assert.ok(!rules('# Non-goals\n- Billing settings').includes('no-number'));
});
test('AI features need an eval plan and a fallback', () => {
  const ids = (t) => lint(t).missing.map((m) => m.id);
  assert.ok(ids('An AI assistant drafts replies.').includes('ai-eval'));
  assert.ok(ids('An AI assistant drafts replies.').includes('ai-fallback'));
  assert.ok(!ids('A form drafts replies.').includes('ai-eval'));
  assert.ok(!ids('An AI assistant. Evals: 200 cases. Fallback: human review.').some((i) => i.startsWith('ai-')));
});
test('undecided items are found', () => {
  assert.deepStrictEqual(rules('Owner: TBD'), ['undecided']);
});
test('score never leaves 0 to 100', () => {
  const s = lint('TBD somehow intuitive seamless robust etc obviously '.repeat(40)).score;
  assert.ok(s >= 0 && s <= 100);
});
test('the report lists every finding and missing section', () => {
  const r = lint('Make it seamless.');
  const text = report(r);
  assert.ok(text.includes('seamless'));
  for (const m of r.missing) assert.ok(text.includes(m.name));
  assert.strictEqual(r.missing.length, SECTIONS.length);
});

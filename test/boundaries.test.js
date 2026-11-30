import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate } from '../src/domain/evaluate.js';

const now = new Date('2026-11-29T12:00:00Z');
function doc(id, paragraphs) {
  return {
    id,
    version: 1,
    blocks: paragraphs.map((text) => ({
      kind: text.startsWith('#') ? 'heading' : 'paragraph',
      text: text.replace(/^#/, ''),
    })),
  };
}
function compare(reason, baseline, latest, status = 'Shortlisted') {
  const notes = [doc('1', ['#Tour 2026-11-02 UTC', '#Vale Press — ' + status, reason])];
  const circular = doc('2', [
    '#UTC',
    '#Effective 2026-11-01',
    baseline,
    '#Effective 2026-11-10',
    latest,
  ]);
  return evaluate({ notes, circular, now })[0];
}
test('A recorded shortlist establishes suitability before a closing-time-only change', () => {
  assert.equal(
    compare(
      'Our truck arrives weekdays at 7 pm.',
      'The weekday dock is open until 8 pm.',
      'The weekday dock closes at 6 pm.',
    ).group,
    'At risk',
  );
  assert.equal(
    compare(
      'Our truck arrives weekdays at 7 pm.',
      'The weekday dock is open until 8 pm.',
      'The weekday dock closes at 7 pm.',
    ).group,
    'At risk',
  );
});
test('An unknown opening time cannot reopen a passed decision', () => {
  assert.equal(
    compare(
      'Our truck arrives Saturday at 3 am.',
      'Saturday dock closed.',
      'Saturday dock closes at noon.',
      'Passed',
    ).group,
    'Needs review',
  );
});
test('An unsupported condition embedded after a floor-area requirement is retained for review', () => {
  assert.equal(
    compare(
      'We need at least 6,400 usable sq ft with refrigeration.',
      'The unit has 3,200 usable sq ft.',
      'The unit has 8,000 usable sq ft.',
      'Passed',
    ).group,
    'Needs review',
  );
});
test('A tour recorded after enrollment uses the dated amendment that applied to that tour', () => {
  const baseline = doc('2', ['#UTC', '#Effective 2026-11-01', 'Monday dock closed.']);
  const circular = doc('2', [
    '#UTC',
    '#Effective 2026-11-01',
    'Monday dock closed.',
    '#Effective 2026-11-05',
    'Monday dock hours run from 1 pm to 6 pm.',
    '#Effective 2026-11-19',
    'Monday dock hours run from 1 pm to 3 pm.',
  ]);
  const notes = [
    doc('1', [
      '#Tour 2026-11-11 UTC',
      '#Briar Mills — Shortlisted',
      'Our delivery truck arrives Monday at 4 pm.',
    ]),
  ];
  assert.equal(evaluate({ notes, circular, baseline, now })[0].group, 'At risk');
});
test('An appointment exception after a comma withholds the dock decision', () => {
  const r = compare(
    'Our truck arrives Saturday at 3 pm.',
    'Saturday dock closed.',
    'Saturday dock is open from noon to 5 pm, except by appointment.',
    'Passed',
  );
  assert.equal(r.group, 'Needs review');
});
test('An invalid date cannot support an action', () => {
  const notes = [
    doc('1', [
      '#Tour 2026-02-30 UTC',
      '#Vale Press — Passed',
      'Our truck arrives Tuesday at 3 pm.',
    ]),
  ];
  const circular = doc('2', [
    '#UTC',
    '#Effective 2026-01-01',
    'Tuesday dock closed.',
    '#Effective 2026-11-01',
    'Tuesday dock runs from noon to 5 pm.',
  ]);
  assert.equal(evaluate({ notes, circular, now })[0].group, 'Needs review');
});

test('A landlord approval condition withholds a callback across sentences and paragraphs', () => {
  const reason = 'Our truck arrives Saturday at 9 am.';
  const opening = 'The Saturday dock is open from 8 am to noon';
  for (const latest of [
    opening + ' if the landlord approves each delivery.',
    opening + '. Prior approval is required.',
    opening + ', subject to written permission.',
  ]) {
    assert.equal(compare(reason, 'Saturday dock closed.', latest, 'Passed').group, 'Needs review');
  }
  const notes = [doc('1', ['#Tour 2026-11-02 UTC', '#Vale Press — Passed', reason])];
  const circular = doc('2', ['#Landlord notice · UTC', '#Effective 2026-11-01', 'Saturday dock closed.',
    '#Effective 2026-11-10', opening + '.', 'Landlord approval required.']);
  assert.equal(evaluate({ notes, circular, now })[0].group, 'Needs review');
  circular.blocks.at(-1).text = 'Requires prior approval.';
  assert.equal(evaluate({ notes, circular, now })[0].group, 'Needs review');
  circular.blocks.push({ kind: 'heading', text: 'Effective 2026-11-12' },
    { kind: 'paragraph', text: opening + '.' });
  assert.equal(evaluate({ notes, circular, now })[0].group, 'Call back');
});

test('A separate parking condition preserves both dock actions and the original quote', () => {
  const opening = 'The Saturday dock is open from 8 am to noon. Parking is by appointment.';
  const callback = compare('Our truck arrives Saturday at 9 am.', 'Saturday dock closed.', opening, 'Passed');
  assert.equal(callback.group, 'Call back');
  assert.equal(callback.evidence[0].after.quote, opening);
  const closing = 'The weekday dock closes at 6 pm. Visitor parking is by appointment.';
  assert.equal(compare('Our truck arrives weekdays at 7 pm.', 'The weekday dock closes at 8 pm.', closing).group, 'At risk');
  const conditional = 'The Saturday dock is open from 8 am to noon. Parking requires approval for dock access.';
  assert.equal(compare('Our truck arrives Saturday at 9 am.', 'Saturday dock closed.', conditional, 'Passed').group, 'Needs review');
});

test('Punctuated square-foot units keep their original quote and minimum-area comparison', () => {
  const row = compare('We need at least 4,000 usable sq. ft.', 'This unit has 3,200 usable sq. ft.',
    'This unit has 4,000 usable sq. ft.', 'Passed');
  assert.equal(row.group, 'Call back');
  assert.equal(row.quotes[0], 'We need at least 4,000 usable sq. ft.');
});

test('A timed closure or unavailable dock cannot clear a rejection', () => {
  for (const terms of [
    'Monday dock is closed from noon to 5 pm.',
    'Monday dock is unavailable between noon and 5 pm.',
    'Monday dock is closed until 5 pm.',
    'No Monday dock access from noon to 5 pm.',
  ]) {
    const row = compare('Our truck arrives Monday at 3 pm.', 'Monday dock closed.', terms, 'Passed');
    assert.equal(row.group, 'Needs review', terms);
  }
});

test('An ordinary between-and opening retains the published quote', () => {
  const quote = 'Monday dock is open between noon and 5 pm.';
  const row = compare('Our truck arrives Monday at 3 pm.', 'Monday dock closed.', quote, 'Passed');
  assert.equal(row.group, 'Call back');
  assert.equal(row.evidence[0].after.quote, quote);
});
